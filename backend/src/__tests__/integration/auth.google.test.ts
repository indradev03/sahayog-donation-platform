import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../../config/constant";
import { OAuth2Client } from "google-auth-library";
import app from "../../index";
import Donor from "../../models/donor.model";
import NGO from "../../models/ngo.model";

/**
 * "Continue with Google" — sign-in, or sign-up for new donors. Google's token check is mocked:
 * each fake credential maps to the payload Google would have verified.
 */
describe("Google Sign-in Integration Tests", () => {
  const CLIENT_ID = "test-client.apps.googleusercontent.com";
  const payloads: Record<string, Record<string, unknown> | "invalid"> = {};
  let verifySpy: jest.SpyInstance;

  // A fake ID token (long enough for validation) bound to a Google payload
  const credentialFor = (payload: Record<string, unknown> | "invalid") => {
    const credential = `google-test-token-${Object.keys(payloads).length}-xxxxxxxx`;
    payloads[credential] = payload;
    return credential;
  };
  const google = (
    email: string,
    sub = `sub-${email}`,
    emailVerified = true,
    extra: Record<string, unknown> = {},
  ) => credentialFor({ sub, email, email_verified: emailVerified, aud: CLIENT_ID, ...extra });
  const finishSignup = (body: Record<string, unknown>) =>
    request(app).post("/api/v1/auth/google/signup").send(body);
  const signIn = (credential?: string) =>
    request(app).post("/api/v1/auth/google").send(credential ? { credential } : {});

  const emails = {
    donor: "google_donor@example.com",
    admin: "google_admin@example.com",
    ngo: "google_ngo@example.com",
    pendingNgo: "google_pending@example.com",
    newcomer: "google_newcomer@gmail.com",
  };

  const cleanup = () =>
    Promise.all([
      Donor.deleteMany({ email: { $in: [emails.donor, emails.admin, emails.newcomer] } }),
      NGO.deleteMany({ email: { $in: [emails.ngo, emails.pendingNgo] } }),
    ]);

  beforeAll(async () => {
    process.env.GOOGLE_CLIENT_ID = CLIENT_ID;
    verifySpy = jest
      .spyOn(OAuth2Client.prototype, "verifyIdToken")
      .mockImplementation(async (options: any) => {
        expect(options.audience).toEqual([CLIENT_ID]);
        const payload = payloads[options.idToken];
        if (!payload || payload === "invalid") throw new Error("Invalid token signature");
        return { getPayload: () => payload } as any;
      });

    await cleanup();
    const password = await bcrypt.hash("password123", 10);
    await Donor.create([
      { username: "google_donor", fullName: "Gita Donor", email: emails.donor, password, phoneNumber: "9800000000", role: "donor" },
      { username: "google_admin", fullName: "Admin", email: emails.admin, password, phoneNumber: "9800000001", role: "admin" },
    ]);
    const ngoBase = {
      yearEstablished: "2015",
      contactPerson: "Ram",
      password,
      impactDescription: "Community support",
    };
    await NGO.create([
      { ...ngoBase, organizationName: "Google NGO", registrationNumber: "REG-GOOGLE-1", email: emails.ngo, isVerified: true },
      { ...ngoBase, organizationName: "Pending NGO", registrationNumber: "REG-GOOGLE-2", email: emails.pendingNgo, isVerified: false },
    ]);
  });

  afterAll(async () => {
    verifySpy.mockRestore();
    delete process.env.GOOGLE_CLIENT_ID;
    await cleanup();
  });

  it("signs a donor in, links the Google account, and the token works", async () => {
    const res = await signIn(google(emails.donor, "google-sub-donor"));

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("signed_in");
    expect(res.body.data.role).toBe("donor");
    expect(res.body.data.user).toMatchObject({ email: emails.donor, fullName: "Gita Donor" });
    // No secrets in the response
    expect(JSON.stringify(res.body)).not.toMatch(/password|googleId|resetCode/);
    expect((await Donor.findOne({ email: emails.donor }))!.googleId).toBe("google-sub-donor");

    // The issued JWT is a normal session token
    const profile = await request(app)
      .get("/api/v1/donor/profile")
      .set("Authorization", `Bearer ${res.body.data.token}`);
    expect(profile.status).toBe(200);
  });

  it("refuses admin and NGO accounts (verified or not) — donors only", async () => {
    for (const email of [emails.admin, emails.ngo, emails.pendingNgo]) {
      const res = await signIn(google(email));
      expect(res.status).toBe(403);
      expect(res.body.message).toBe(
        "Google sign-in is only for donor accounts. Please sign in with your email and password.",
      );
      expect(res.body.data?.token).toBeUndefined();
    }
    // Nothing gets linked to those accounts
    expect((await Donor.findOne({ email: emails.admin }))!.googleId).toBeUndefined();
    expect((await NGO.findOne({ email: emails.ngo }))!.googleId).toBeUndefined();
  });

  it("can't start a donor sign-up with an NGO or admin email", async () => {
    for (const email of [emails.ngo, emails.admin]) {
      const forged = jwt.sign({ purpose: "google-signup", sub: `sub-${email}`, email }, SECRET_KEY, {
        expiresIn: "15m",
      });
      const res = await finishSignup({ signupToken: forged, fullName: "Someone", phoneNumber: "9800000000" });
      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/only for donor accounts/);
    }
    expect(await Donor.countDocuments({ email: emails.ngo })).toBe(0);
  });

  it("matches the email case-insensitively", async () => {
    const res = await signIn(google("Google_Donor@Example.com", "google-sub-donor"));
    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe("donor");
  });

  it("starts a sign-up for a new email without creating anything yet", async () => {
    const before = (await Donor.countDocuments()) + (await NGO.countDocuments());
    const res = await signIn(
      google(emails.newcomer, "sub-newcomer", true, { name: "Nima Sherpa", picture: "https://lh3.googleusercontent.com/a/photo" }),
    );

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      status: "needs_profile",
      profile: { email: emails.newcomer, name: "Nima Sherpa", picture: "https://lh3.googleusercontent.com/a/photo" },
    });
    expect(res.body.data.signupToken).toEqual(expect.any(String));
    expect(res.body.data.token).toBeUndefined();
    expect((await Donor.countDocuments()) + (await NGO.countDocuments())).toBe(before);

    // The sign-up token is not a session token
    const asSession = await request(app)
      .get("/api/v1/donor/profile")
      .set("Authorization", `Bearer ${res.body.data.signupToken}`);
    expect(asSession.status).toBe(401);
  });

  it("creates a donor on sign-up, then signs straight in with Google every time", async () => {
    const start = await signIn(
      google(emails.newcomer, "sub-newcomer", true, { name: "Nima Sherpa", picture: "https://lh3.googleusercontent.com/a/photo" }),
    );
    const { signupToken } = start.body.data;

    // Validation: phone and name are required
    expect((await finishSignup({ signupToken, fullName: "Nima", phoneNumber: "abc" })).status).toBe(400);
    expect((await finishSignup({ signupToken, fullName: " ", phoneNumber: "9800000000" })).status).toBe(400);

    const created = await finishSignup({ signupToken, fullName: "  Nima Sherpa ", phoneNumber: "+977 9812345678" });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ status: "signed_in", role: "donor", isNew: true });
    expect(created.body.data.user).toMatchObject({
      email: emails.newcomer,
      fullName: "Nima Sherpa",
      phoneNumber: "+977 9812345678",
      profileImage: "https://lh3.googleusercontent.com/a/photo",
      role: "donor",
    });
    expect(JSON.stringify(created.body)).not.toMatch(/password|googleId/);

    const stored = await Donor.findOne({ email: emails.newcomer });
    expect(stored!.googleId).toBe("sub-newcomer");
    expect(stored!.username).toBe("google_newcomer");
    // The session works
    const profile = await request(app)
      .get("/api/v1/donor/profile")
      .set("Authorization", `Bearer ${created.body.data.token}`);
    expect(profile.status).toBe(200);

    // The same sign-up session can't create a second account
    expect((await finishSignup({ signupToken, fullName: "Again", phoneNumber: "9800000000" })).status).toBe(409);

    // Next time: Continue with Google signs straight in
    const again = await signIn(google(emails.newcomer, "sub-newcomer"));
    expect(again.status).toBe(200);
    expect(again.body.data).toMatchObject({ status: "signed_in", role: "donor" });
    expect(await Donor.countDocuments({ email: emails.newcomer })).toBe(1);

    // Password login can't be guessed: the stored password is random
    const pwLogin = await request(app)
      .post("/api/v1/donor/login")
      .send({ email: emails.newcomer, password: "" });
    expect(pwLogin.status).toBe(400);
  });

  it("rejects expired, tampered or wrong-purpose sign-up sessions", async () => {
    const expired = jwt.sign(
      { purpose: "google-signup", sub: "x", email: "late@example.com" },
      SECRET_KEY,
      { expiresIn: -10 },
    );
    const forged = jwt.sign({ purpose: "google-signup", sub: "x", email: "forged@example.com" }, "not-the-secret");
    const session = jwt.sign({ id: "abc", role: "donor", email: "x@example.com" }, SECRET_KEY);

    for (const signupToken of [expired, forged, session]) {
      const res = await finishSignup({ signupToken, fullName: "Someone", phoneNumber: "9800000000" });
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/sign-up session has expired/);
    }
    expect(await Donor.exists({ email: { $in: ["late@example.com", "forged@example.com"] } })).toBeNull();
  });

  it("rejects a different Google account once one is linked", async () => {
    // The donor was linked to "google-sub-donor" in the first test
    const res = await signIn(google(emails.donor, "someone-else"));
    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/different Google account/);
  });

  it("rejects unverified Google emails, bad tokens and missing input", async () => {
    expect((await signIn(google(emails.donor, "google-sub-donor", false))).status).toBe(401);
    expect((await signIn(credentialFor("invalid"))).status).toBe(401);
    expect((await signIn(credentialFor({ email_verified: true }))).status).toBe(401);
    expect((await signIn()).status).toBe(400);
    expect((await signIn("short")).status).toBe(400);
  });

  it("reports when Google sign-in isn't configured", async () => {
    delete process.env.GOOGLE_CLIENT_ID;
    try {
      const res = await signIn(google(emails.donor, "google-sub-donor"));
      expect(res.status).toBe(503);
    } finally {
      process.env.GOOGLE_CLIENT_ID = CLIENT_ID;
    }
  });
});
