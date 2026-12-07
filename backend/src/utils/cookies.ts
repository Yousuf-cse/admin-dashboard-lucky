import type { CookieOptions, Response } from "express";
import { env } from "../config/env.js";

function buildBaseCookieOptions(): CookieOptions {
  const options: CookieOptions = {
    httpOnly: true,
    path: "/",
    sameSite: env.cookieSameSite,
    secure: env.cookieSecure,
  };

  if (env.cookieDomain) {
    options.domain = env.cookieDomain;
  }

  return options;
}

export function setAuthSessionCookie(
  res: Response,
  rawToken: string,
  expiresAt: Date,
): void {
  const maxAgeMs = Math.max(0, expiresAt.getTime() - Date.now());
  res.cookie(env.cookieName, rawToken, {
    ...buildBaseCookieOptions(),
    maxAge: maxAgeMs,
    expires: expiresAt,
  });
}

export function clearAuthSessionCookie(res: Response): void {
  res.clearCookie(env.cookieName, buildBaseCookieOptions());
}
