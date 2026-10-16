import { setCookie } from "../cookies";
import {
  googleLoginApi,
  googleSignupApi,
  type GoogleNeedsProfile,
  type GoogleSignedIn,
  donorForgotPasswordApi,
  donorVerifyResetCodeApi,
  donorResetPasswordApi,
  ngoForgotPasswordApi,
  ngoVerifyResetCodeApi,
  ngoResetPasswordApi,
  type ForgotPasswordPayload,
  type VerifyResetCodePayload,
  type ResetPasswordPayload,
} from "../api/auth";

type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; errors: Record<string, string> };

// ── Continue with Google
const errorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data
    ?.message ?? fallback;

// Stores the session the same way as password login
const startSession = (data: GoogleSignedIn) => {
  setCookie("token", data.token);
  setCookie("role", data.role);
  setCookie("userId", String(data.user._id));
};

export type GoogleLoginOutcome =
  | { kind: "signed_in"; role: GoogleSignedIn["role"]; isNew: boolean }
  | { kind: "needs_profile"; signupToken: string; profile: GoogleNeedsProfile["profile"] };

// Signs in to the account using this Google email, or reports that a new
// donor account needs a phone number first
export const googleLoginAction = async (
  credential: string,
): Promise<ActionResult<GoogleLoginOutcome>> => {
  try {
    const { data } = await googleLoginApi(credential);
    if (data.status === "needs_profile") {
      return {
        success: true,
        data: { kind: "needs_profile", signupToken: data.signupToken, profile: data.profile },
      };
    }
    startSession(data);
    return { success: true, data: { kind: "signed_in", role: data.role, isNew: false } };
  } catch (err: unknown) {
    return {
      success: false,
      errors: { root: errorMessage(err, "Google sign-in failed. Please try again.") },
    };
  }
};

// Creates the donor account for a new Google user and signs them in
export const googleSignupAction = async (payload: {
  signupToken: string;
  fullName: string;
  phoneNumber: string;
}): Promise<ActionResult<{ role: GoogleSignedIn["role"] }>> => {
  try {
    const { data } = await googleSignupApi(payload);
    startSession(data);
    return { success: true, data: { role: data.role } };
  } catch (err: unknown) {
    return {
      success: false,
      errors: { root: errorMessage(err, "Couldn't create your account. Please try again.") },
    };
  }
};

// ── Forgot Password Actions

export const forgotPasswordAction = async (
  formData: ForgotPasswordPayload,
  userType: "donor" | "ngo",
): Promise<ActionResult> => {
  try {
    if (userType === "donor") {
      await donorForgotPasswordApi(formData);
    } else {
      await ngoForgotPasswordApi(formData);
    }
    return { success: true, data: undefined };
  } catch (err: unknown) {
    const message =
      (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message ?? "Failed to send reset code. Please try again.";
    return { success: false, errors: { root: message } };
  }
};

export const verifyResetCodeAction = async (
  formData: VerifyResetCodePayload,
  userType: "donor" | "ngo",
): Promise<ActionResult> => {
  try {
    if (userType === "donor") {
      await donorVerifyResetCodeApi(formData);
    } else {
      await ngoVerifyResetCodeApi(formData);
    }
    return { success: true, data: undefined };
  } catch (err: unknown) {
    const message =
      (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message ?? "Invalid or expired code. Please try again.";
    return { success: false, errors: { root: message } };
  }
};

export const resetPasswordAction = async (
  formData: ResetPasswordPayload,
  userType: "donor" | "ngo",
): Promise<ActionResult> => {
  try {
    if (userType === "donor") {
      await donorResetPasswordApi(formData);
    } else {
      await ngoResetPasswordApi(formData);
    }
    return { success: true, data: undefined };
  } catch (err: unknown) {
    const message =
      (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message ?? "Failed to reset password. Please try again.";
    return { success: false, errors: { root: message } };
  }
};
