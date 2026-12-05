import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getCurrentSession } from "@/lib/auth";
import { appendAuditLog } from "@/lib/operations-store";

export async function POST(request: NextRequest) {
  const session = await getCurrentSession();
  if (session) {
    appendAuditLog(
      session,
      "OPERATOR_SIGN_OUT",
      "Signed out of Operations Suite.",
    );
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response, request);

  return response;
}
