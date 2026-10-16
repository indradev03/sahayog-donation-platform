import { z } from "zod";

// "Continue with Google": the ID token (JWT) from Google Identity Services
export const GoogleLoginDTO = z.object({
  credential: z
    .string({ error: "Google credential is required" })
    .min(20, "Invalid Google credential")
    .max(4096, "Invalid Google credential"),
});

// Finishing a Google sign-up: the details Google doesn't provide
export const GoogleSignupDTO = z.object({
  signupToken: z.string({ error: "Sign-up session is missing" }).min(20).max(4096),
  fullName: z
    .string({ error: "Full name is required" })
    .trim()
    .min(1, "Full name is required")
    .max(100, "Full name is too long"),
  phoneNumber: z
    .string({ error: "Phone number is required" })
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number"),
});
