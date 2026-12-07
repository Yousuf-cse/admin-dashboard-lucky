import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import {
  authenticateSession,
  type AuthService,
} from "../services/auth.service.js";
import type { AdminRole } from "../types/express.js";
import { clearAuthSessionCookie } from "../utils/cookies.js";

function extractCookieToken(req: Request): string | null {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const raw = cookies?.[env.cookieName];
  return typeof raw === "string" && raw.length > 0 ? raw : null;
}

export function createRequireAuth(
  verifySession: AuthService["authenticateSession"] = authenticateSession,
) {
  return async function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const rawToken = extractCookieToken(req);
      if (!rawToken) {
        res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
        return;
      }

      const authenticated = await verifySession(rawToken);
      if (!authenticated) {
        clearAuthSessionCookie(res);
        res.status(401).json({
          success: false,
          message: "Session is invalid or has expired.",
        });
        return;
      }

      req.admin = authenticated.admin;
      req.authSession = authenticated.session;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export const requireAuth = createRequireAuth();

export function requireRole(...allowedRoles: AdminRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!allowedRoles.includes(req.admin.role)) {
      res.status(403).json({
        success: false,
        message: "Insufficient permissions for this action.",
      });
      return;
    }

    next();
  };
}
