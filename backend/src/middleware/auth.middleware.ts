import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../config/constant";
import { DonorRepository } from "../repositories/donor.repository";
import { NGORepository } from "../repositories/ngo.repository";
import { HttpException } from "../exceptions/http-exception";
import { ApiResponseHelper } from "../utils/api-response";

export type UserRole = "donor" | "ngo" | "admin";

interface JwtPayload {
  id: string;
  role: UserRole;
  exp?: number;
}

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  email?: string;
  isVerified?: boolean;
  // Token expiry (ms since epoch), when the token carries one
  expiresAt?: number;
}

/**
 * Verifies a raw JWT and loads the account it belongs to.
 * Shared by the HTTP middleware and the Socket.IO handshake so both
 * accept exactly the same tokens.
 */
export const authenticateToken = async (
  token: string | undefined | null,
): Promise<AuthenticatedUser> => {
  if (!token || typeof token !== "string") {
    throw new HttpException(401, "Authorization header missing or malformed");
  }

  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(token, SECRET_KEY) as JwtPayload;
  } catch (error: any) {
    throw new HttpException(
      401,
      error?.name === "TokenExpiredError" ? "Token expired" : "Invalid token",
    );
  }

  if (!decoded?.id || !decoded?.role) {
    throw new HttpException(401, "Invalid token");
  }

  let user = null;

  // donor and admin are stored in Donor collection
  if (decoded.role === "donor" || decoded.role === "admin") {
    user = await DonorRepository.findById(decoded.id);
  }

  // ngo stored in NGO collection
  if (decoded.role === "ngo") {
    user = await NGORepository.findById(decoded.id);
  }

  if (!user) {
    throw new HttpException(401, "User not found");
  }

  return {
    id: user._id.toString(),
    role: decoded.role,
    email: user.email,
    isVerified: (user as any).isVerified ?? true,
    expiresAt: decoded.exp ? decoded.exp * 1000 : undefined,
  };
};

/**
 * Extend Express Request
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
        email?: string;
        isVerified?: boolean;
      };
    }
  }
}

/**
 * Authentication Middleware
 */
export const authorizedMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new HttpException(
        401,
        "Authorization header missing or malformed"
      );
    }

    const token = authHeader.replace("Bearer ", "").trim();

    const { id, role, email, isVerified } = await authenticateToken(token);

    req.user = { id, role, email, isVerified };

    next();
  } catch (error: any) {
    return ApiResponseHelper.error(
      res,
      error?.message || "Unauthorized",
      error?.status || 401
    );
  }
};

/**
 * Generic Role Authorization
 *
 * Usage:
 * authorizeRoles("admin")
 * authorizeRoles("ngo")
 * authorizeRoles("donor")
 * authorizeRoles("admin", "ngo")
 */
export const authorizeRoles =
  (...roles: UserRole[]) =>
  (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        throw new HttpException(
          401,
          "Authentication required"
        );
      }

      if (!roles.includes(req.user.role)) {
        throw new HttpException(
          403,
          "Access denied"
        );
      }

      next();
    } catch (error: any) {
      return ApiResponseHelper.error(
        res,
        error?.message || "Forbidden",
        error?.status || 403
      );
    }
  };