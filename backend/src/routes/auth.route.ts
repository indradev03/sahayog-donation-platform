import { Router } from "express";
import authController from "../controllers/auth.controller";

const router = Router();

// ── Continue with Google: signs in, or starts a donor sign-up
router.post("/google", authController.googleLogin);
// Finish a Google sign-up (phone number) → creates the donor account
router.post("/google/signup", authController.googleSignup);

// ── Donor Forgot Password Routes
router.post("/donor/forgot-password", authController.forgotPasswordDonor);
router.post("/donor/verify-reset-code", authController.verifyResetCodeDonor);
router.post("/donor/reset-password", authController.resetPasswordDonor);

// ── NGO Forgot Password Routes
router.post("/ngo/forgot-password", authController.forgotPasswordNGO);
router.post("/ngo/verify-reset-code", authController.verifyResetCodeNGO);
router.post("/ngo/reset-password", authController.resetPasswordNGO);

export default router;
