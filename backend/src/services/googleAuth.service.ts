import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import Donor from "../models/donor.model";
import NGO from "../models/ngo.model";
import { HttpException } from "../exceptions/http-exception";
import { googleClientIds, JWT_EXPIRES_IN, SECRET_KEY } from "../config/constant";

// Verifies Google ID tokens offline against Google's public keys (fetched
// and cached by the library). No client secret or API key is involved.
const googleClient = new OAuth2Client();

export interface GoogleIdentity {
  sub: string; // Google's stable account id
  email: string;
  name?: string;
  picture?: string;
}

export const verifyGoogleCredential = async (
  credential: string,
): Promise<GoogleIdentity> => {
  const audience = googleClientIds();
  if (!audience.length) {
    throw new HttpException(503, "Google sign-in is not configured");
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience,
    });
    payload = ticket.getPayload();
  } catch {
    throw new HttpException(401, "Google sign-in failed. Please try again.");
  }

  if (!payload?.sub || !payload.email) {
    throw new HttpException(401, "Google sign-in failed. Please try again.");
  }
  if (!payload.email_verified) {
    throw new HttpException(
      401,
      "Your Google email address isn't verified. Please verify it with Google first.",
    );
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || undefined,
    picture: payload.picture || undefined,
  };
};

const signToken = (id: unknown, email: string, role: string) =>
  jwt.sign({ id, email, role }, SECRET_KEY, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);

// ── Sign-up hand-off
// A new Google user must add a phone number before the account exists. The
// verified Google identity is carried to that step in a short-lived token
// signed by this server; it can't be used as a session (no id/role).
const SIGNUP_PURPOSE = "google-signup";
const SIGNUP_TOKEN_TTL = "15m";

const signSignupToken = (google: GoogleIdentity) =>
  jwt.sign({ purpose: SIGNUP_PURPOSE, ...google }, SECRET_KEY, {
    expiresIn: SIGNUP_TOKEN_TTL,
  } as jwt.SignOptions);

const readSignupToken = (token: string): GoogleIdentity => {
  try {
    const decoded = jwt.verify(token, SECRET_KEY) as jwt.JwtPayload;
    if (decoded.purpose !== SIGNUP_PURPOSE || !decoded.sub || !decoded.email) {
      throw new Error("wrong token");
    }
    return {
      sub: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      picture: decoded.picture,
    };
  } catch {
    throw new HttpException(
      401,
      "Your Google sign-up session has expired. Please continue with Google again.",
    );
  }
};

// Usernames are required and unique; derive one from the email
const uniqueUsername = async (email: string) => {
  const base =
    email
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9._]/g, "")
      .slice(0, 20) || "donor";
  if (!(await Donor.exists({ username: base }))) return base;
  for (let i = 0; i < 10; i++) {
    const candidate = `${base}${crypto.randomInt(1000, 99999)}`;
    if (!(await Donor.exists({ username: candidate }))) return candidate;
  }
  return `${base}${crypto.randomUUID().slice(0, 8)}`;
};

// Account fields that never leave the server
const toSafeUser = (doc: { toObject: () => Record<string, unknown> }) => {
  const { password, resetCode, resetCodeExpires, googleId, ...safe } =
    doc.toObject();
  return safe;
};

// NGOs and admins keep email/password: admin accounts are the most
// privileged, and NGOs have their own registration and verification
const DONORS_ONLY =
  "Google sign-in is only for donor accounts. Please sign in with your email and password.";

/**
 * "Continue with Google" — donor accounts only.
 *
 * - An existing donor with the same (verified) email is signed in. The Google
 *   account is linked on first use; after that only that Google account can
 *   sign in to it.
 * - A new email gets `needs_profile`: the client asks for a phone number and
 *   calls completeSignup, which creates a donor account.
 * - NGO and admin accounts are refused (they sign in with email + password).
 */
export class GoogleAuthService {
  async login(credential: string) {
    const google = await verifyGoogleCredential(credential);

    // Donor and admin accounts share the Donor collection
    const [donor, ngo] = await Promise.all([
      Donor.findOne({ email: google.email }),
      NGO.exists({ email: google.email }),
    ]);

    if (ngo || donor?.role === "admin") {
      throw new HttpException(403, DONORS_ONLY);
    }

    if (!donor) {
      return {
        status: "needs_profile" as const,
        signupToken: signSignupToken(google),
        profile: {
          email: google.email,
          name: google.name || "",
          picture: google.picture || "",
        },
      };
    }

    if (donor.googleId && donor.googleId !== google.sub) {
      throw new HttpException(
        403,
        "This account is linked to a different Google account. Sign in with that Google account or use your password.",
      );
    }

    if (!donor.googleId) {
      // Link atomically so two first sign-ins can't link different accounts
      await Donor.updateOne(
        { _id: donor._id, googleId: { $exists: false } },
        { $set: { googleId: google.sub } },
      );
    }

    return {
      status: "signed_in" as const,
      token: signToken(donor._id, donor.email, "donor"),
      role: "donor" as const,
      user: toSafeUser(donor),
    };
  }

  // ── Finish a Google sign-up: create the donor account and sign in
  async completeSignup(input: {
    signupToken: string;
    fullName: string;
    phoneNumber: string;
  }) {
    const google = readSignupToken(input.signupToken);

    // Someone may have registered this email (or Google account) meanwhile
    const [donorTaken, ngoTaken, googleTaken] = await Promise.all([
      Donor.findOne({ email: google.email }).select("role"),
      NGO.exists({ email: google.email }),
      Donor.exists({ googleId: google.sub }),
    ]);
    if (ngoTaken || donorTaken?.role === "admin") {
      throw new HttpException(403, DONORS_ONLY);
    }
    if (donorTaken || googleTaken) {
      throw new HttpException(
        409,
        "An account with this email already exists. Continue with Google again to sign in.",
      );
    }

    // No password is chosen; a random one keeps the field valid. They can
    // still set one later with "Forgot password".
    const password = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);

    let donor;
    try {
      donor = await Donor.create({
        username: await uniqueUsername(google.email),
        fullName: input.fullName,
        email: google.email,
        password,
        phoneNumber: input.phoneNumber,
        profileImage: google.picture || "",
        role: "donor",
        googleId: google.sub,
      });
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new HttpException(
          409,
          "An account with this email already exists. Continue with Google again to sign in.",
        );
      }
      throw error;
    }

    return {
      status: "signed_in" as const,
      token: signToken(donor._id, donor.email, "donor"),
      role: "donor" as const,
      user: toSafeUser(donor),
      isNew: true,
    };
  }
}

export const googleAuthService = new GoogleAuthService();
