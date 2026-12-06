
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import prisma from "../../config/prismaClient.js";
import { env } from "../../config/env.js";
import { AppError } from "./errorMiddleware.js";
import { cache } from "../../config/redis.js";
import { logger } from "../../utils/logger.js";

const JWT_ACCESS_SECRET = env.JWT_SECRET;

if (!JWT_ACCESS_SECRET) {
  logger.error("FATAL: JWT_SECRET is missing");
  process.exit(1);
}

export type Role = "CUSTOMER" | "VENDOR" | "ADMIN";

interface JwtPayload {
  userId: string;
  role: Role;
  iat?: number;
  exp?: number;
}

interface CachedUser {
  id: string;
  role: Role;
  isActive: boolean;
}

/**
 * Extract token from header or cookie
 */
const extractToken = (req: Request): string | undefined => {
  const header = req.headers.authorization;

  if (header?.startsWith("Bearer ")) {
    return header.split(" ")[1];
  }

  return req.cookies?.access_token;
};

/**
 * Attach user type to request safely
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: Role;
      };
    }
  }
}

/**
 * AUTH PROTECT MIDDLEWARE
 */
export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return next(new AppError("Authentication required", 401, "NO_TOKEN"));
    }

    let decoded: JwtPayload;

    try {
      decoded = jwt.verify(token, JWT_ACCESS_SECRET, {
        issuer: "multivendor-api",
        audience: "multivendor-client",
      }) as JwtPayload;
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        return next(new AppError("Token expired", 401, "TOKEN_EXPIRED"));
      }
      return next(new AppError("Invalid token", 401, "INVALID_TOKEN"));
    }

    const cacheKey = `user:session:${decoded.userId}`;

    let user = await cache.get<CachedUser>(cacheKey);

    if (!user) {
      const dbUser = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          role: true,
          isActive: true,
        },
      });

      if (!dbUser) {
        return next(new AppError("User not found", 401, "USER_NOT_FOUND"));
      }

      user = {
        id: dbUser.id,
        role: dbUser.role,
        isActive: dbUser.isActive,
      };

      await cache.set(cacheKey, user, 300);
    }

    if (!user.isActive) {
      return next(new AppError("Account deactivated", 403, "ACCOUNT_DISABLED"));
    }

    req.user = {
      userId: user.id,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * ROLE BASED ACCESS CONTROL
 */

export const restrictTo = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401, "NO_USER"));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError("Forbidden", 403, "FORBIDDEN"));
    }

    next();
  };
};

/**
 * VENDOR APPROVAL CHECK
 */
export const checkVendorApproval = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401, "NO_USER"));
    }

    const cacheKey = `vendor:status:${req.user.userId}`;

    let status = await cache.get<string>(cacheKey);

    if (!status) {
      const vendor = await prisma.vendor.findUnique({
        where: { userId: req.user.userId },
        select: { status: true },
      });

      if (!vendor) {
        return next(
          new AppError("Vendor not found", 404, "VENDOR_NOT_FOUND")
        );
      }

      status = vendor.status;

      await cache.set(cacheKey, status, 300);
    }

    if (status !== "APPROVED") {
      const messages: Record<string, string> = {
        PENDING: "Vendor approval pending",
        REJECTED: "Vendor rejected",
        SUSPENDED: "Vendor suspended",
      };

      return next(
        new AppError(
          messages[status] || "Vendor not approved",
          403,
          "VENDOR_BLOCKED"
        )
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};