import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import type { AdminProfile, AdminRole, AdminSession } from "./types";

export const SESSION_COOKIE_NAME = "royaldraw_session";
const SHORT_SESSION_SECONDS = 2 * 60 * 60;
const EXTENDED_SESSION_SECONDS = 8 * 60 * 60;

const globalForSecret = globalThis as unknown as {
  __royalDrawSessionSecret?: string;
};

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (!globalForSecret.__royalDrawSessionSecret) {
    // Ephemeral runtime-generated secret when SESSION_SECRET env var is unset
    globalForSecret.__royalDrawSessionSecret = crypto
      .randomBytes(32)
      .toString("hex");
  }
  return globalForSecret.__royalDrawSessionSecret;
}

interface OperatorRecord extends AdminProfile {
  passwordHash: string;
  salt: string;
  emailHint: string;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

const OPERATOR_DIRECTORY: OperatorRecord[] = [
  {
    userId: "SA-0104",
    name: "Aarav Mehta",
    role: "super",
    regionCode: "GLOBAL",
    regionLabel: "Global Operations",
    environmentTag: "PROD-IN-01",
    salt: "rd_salt_sa0104",
    passwordHash: hashPassword("RoyalDraw#2026", "rd_salt_sa0104"),
    emailHint: "a***@royaldraw.ops",
  },
  {
    userId: "SA-0201",
    name: "Elena Vance",
    role: "super",
    regionCode: "GLOBAL",
    regionLabel: "Global Operations",
    environmentTag: "PROD-EU-02",
    salt: "rd_salt_sa0201",
    passwordHash: hashPassword("RoyalDraw#2026", "rd_salt_sa0201"),
    emailHint: "e***@royaldraw.ops",
  },
  {
    userId: "RA-IN-208",
    name: "Vikram Rao",
    role: "regional",
    regionCode: "IN",
    regionLabel: "India Regional Desk",
    environmentTag: "PROD-IN-01",
    salt: "rd_salt_rain208",
    passwordHash: hashPassword("RegionIN#2026", "rd_salt_rain208"),
    emailHint: "v***@in.royaldraw.ops",
  },
  {
    userId: "RA-EU-112",
    name: "Clara Lindqvist",
    role: "regional",
    regionCode: "EU",
    regionLabel: "Europe Regional Desk",
    environmentTag: "PROD-EU-02",
    salt: "rd_salt_raeu112",
    passwordHash: hashPassword("RegionEU#2026", "rd_salt_raeu112"),
    emailHint: "c***@eu.royaldraw.ops",
  },
];

export function authenticateOperator(
  userIdInput: string,
  passwordInput: string,
  requestedRole: AdminRole,
): { ok: true; profile: AdminProfile } | { ok: false; error: string } {
  const normalizedId = userIdInput.trim().toUpperCase();
  const record = OPERATOR_DIRECTORY.find((op) => op.userId === normalizedId);

  if (!record) {
    return { ok: false, error: "Invalid Operator User ID or password." };
  }

  if (record.role !== requestedRole) {
    const expectedLabel =
      record.role === "super" ? "Super Admin" : "Regional Admin";
    return {
      ok: false,
      error: `Operator ${record.userId} belongs to ${expectedLabel}. Switch role tab to continue.`,
    };
  }

  const candidateHash = hashPassword(passwordInput, record.salt);
  const hashBufA = Buffer.from(candidateHash, "hex");
  const hashBufB = Buffer.from(record.passwordHash, "hex");

  if (
    hashBufA.length !== hashBufB.length ||
    !crypto.timingSafeEqual(hashBufA, hashBufB)
  ) {
    return { ok: false, error: "Invalid Operator User ID or password." };
  }

  return {
    ok: true,
    profile: {
      userId: record.userId,
      name: record.name,
      role: record.role,
      regionCode: record.regionCode,
      regionLabel: record.regionLabel,
      environmentTag: record.environmentTag,
    },
  };
}

export function findOperatorForReset(userIdInput: string): {
  found: boolean;
  emailHint?: string;
  role?: AdminRole;
  regionCode?: string;
} {
  const normalizedId = userIdInput.trim().toUpperCase();
  const record = OPERATOR_DIRECTORY.find((op) => op.userId === normalizedId);
  if (!record) {
    return { found: false };
  }
  return {
    found: true,
    emailHint: record.emailHint,
    role: record.role,
    regionCode: record.regionCode,
  };
}

export function createSessionToken(
  profile: AdminProfile,
  keepActive: boolean,
): { token: string; session: AdminSession } {
  const now = Date.now();
  const ttlSeconds = keepActive
    ? EXTENDED_SESSION_SECONDS
    : SHORT_SESSION_SECONDS;
  const session: AdminSession = {
    ...profile,
    issuedAt: now,
    expiresAt: now + ttlSeconds * 1000,
    keepActive,
  };

  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  return {
    token: `${payload}.${sig}`,
    session,
  };
}

export function verifySessionToken(
  token: string | undefined,
): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<AdminSession>;
    const validRole = parsed.role === "super" || parsed.role === "regional";
    if (
      !parsed.userId ||
      !parsed.name ||
      !validRole ||
      !parsed.regionCode ||
      !parsed.expiresAt ||
      Date.now() > parsed.expiresAt
    ) {
      return null;
    }
    return parsed as AdminSession;
  } catch {
    return null;
  }
}

function isSecureRequest(request: NextRequest): boolean {
  return (
    request.headers.get("x-forwarded-proto") === "https" ||
    request.nextUrl.protocol === "https:"
  );
}

export function setSessionCookie(
  response: NextResponse,
  request: NextRequest,
  token: string,
  keepActive: boolean,
): void {
  const isHttps = isSecureRequest(request);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    path: "/",
    maxAge: keepActive ? EXTENDED_SESSION_SECONDS : SHORT_SESSION_SECONDS,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
  });
}

export function clearSessionCookie(
  response: NextResponse,
  request: NextRequest,
): void {
  const isHttps = isSecureRequest(request);
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
  });
}

export async function getCurrentSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}
