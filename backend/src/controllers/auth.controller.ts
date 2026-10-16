import { Request, Response, NextFunction } from "express";
import { DonorService } from "../services/donor.service";
import { NGOService } from "../services/ngo.service";
import {
  ForgotPasswordDTO,
  VerifyResetCodeDTO,
  ResetPasswordDTO,
} from "../dtos/donor.dto";
import { GoogleLoginDTO, GoogleSignupDTO } from "../dtos/auth.dto";
import { googleAuthService } from "../services/googleAuth.service";
import { ApiResponseHelper } from "../utils/api-response";

const donorService = new DonorService();
const ngoService = new NGOService();

export class AuthController {
  // ── CONTINUE WITH GOOGLE (sign-in to an existing account, any role)
  async googleLogin(req: Request, res: Response) {
    try {
      const parsed = GoogleLoginDTO.safeParse(req.body);
      if (!parsed.success) {
        return ApiResponseHelper.error(
          res,
          parsed.error.issues.map((e) => e.message).join(", "),
          400,
        );
      }

      const result = await googleAuthService.login(parsed.data.credential);
      return ApiResponseHelper.success(
        res,
        result,
        200,
        result.status === "signed_in" ? "Login successful" : "Complete your account",
      );
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Google sign-in failed",
        error.status || 500,
      );
    }
  }

  // ── FINISH A GOOGLE SIGN-UP (creates a donor account)
  async googleSignup(req: Request, res: Response) {
    try {
      const parsed = GoogleSignupDTO.safeParse(req.body);
      if (!parsed.success) {
        return ApiResponseHelper.error(
          res,
          parsed.error.issues.map((e) => e.message).join(", "),
          400,
        );
      }

      const result = await googleAuthService.completeSignup(parsed.data);
      return ApiResponseHelper.success(res, result, 201, "Account created");
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error.message || "Google sign-up failed",
        error.status || 500,
      );
    }
  }

  // ── FORGOT PASSWORD (Donor)
  async forgotPasswordDonor(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = ForgotPasswordDTO.parse(req.body);
      const result = await donorService.forgotPassword(validatedData);
      res.status(200).json(result);
    } catch (error: any) {
      next(error);
    }
  }

  // ── VERIFY RESET CODE (Donor)
  async verifyResetCodeDonor(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = VerifyResetCodeDTO.parse(req.body);
      const result = await donorService.verifyResetCode(validatedData);
      res.status(200).json(result);
    } catch (error: any) {
      next(error);
    }
  }

  // ── RESET PASSWORD (Donor)
  async resetPasswordDonor(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = ResetPasswordDTO.parse(req.body);
      const result = await donorService.resetPassword(validatedData);
      res.status(200).json(result);
    } catch (error: any) {
      next(error);
    }
  }

  // ── FORGOT PASSWORD (NGO)
  async forgotPasswordNGO(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = ForgotPasswordDTO.parse(req.body);
      const result = await ngoService.forgotPassword(validatedData);
      res.status(200).json(result);
    } catch (error: any) {
      next(error);
    }
  }

  // ── VERIFY RESET CODE (NGO)
  async verifyResetCodeNGO(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = VerifyResetCodeDTO.parse(req.body);
      const result = await ngoService.verifyResetCode(validatedData);
      res.status(200).json(result);
    } catch (error: any) {
      next(error);
    }
  }

  // ── RESET PASSWORD (NGO)
  async resetPasswordNGO(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = ResetPasswordDTO.parse(req.body);
      const result = await ngoService.resetPassword(validatedData);
      res.status(200).json(result);
    } catch (error: any) {
      next(error);
    }
  }
}

export default new AuthController();
