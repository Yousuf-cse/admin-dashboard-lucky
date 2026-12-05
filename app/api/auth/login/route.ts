import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  authenticateOperator,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";
import { appendAuditLog } from "@/lib/operations-store";

const loginSchema = z.object({
  userId: z.string().trim().min(1, "Operator User ID and password are required."),
  password: z.string().min(1, "Operator User ID and password are required."),
  role: z.enum(["super", "regional"]).default("super"),
  keepActive: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody: unknown = await request.json();
    const parsed = loginSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid sign-in payload." },
        { status: 400 },
      );
    }

    const { userId, password, role, keepActive } = parsed.data;
    const result = authenticateOperator(userId, password, role);

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const { token, session } = createSessionToken(result.profile, keepActive);
    appendAuditLog(
      session,
      "OPERATOR_SIGN_IN",
      `Authenticated ${session.role === "super" ? "Super Admin" : "Regional Admin"} session (${keepActive ? "8h" : "2h"} window).`,
    );

    const response = NextResponse.json({ operator: session });
    setSessionCookie(response, request, token, keepActive);

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process sign-in request." },
      { status: 400 },
    );
  }
}
