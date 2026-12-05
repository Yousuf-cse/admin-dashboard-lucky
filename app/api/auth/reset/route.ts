import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { findOperatorForReset } from "@/lib/auth";
import { appendAuditLog } from "@/lib/operations-store";

const resetSchema = z.object({
  userId: z
    .string()
    .trim()
    .min(1, "Enter your Operator User ID to initiate recovery."),
  recoveryReason: z.string().trim().optional().default(""),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody: unknown = await request.json();
    const parsed = resetSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Enter your Operator User ID to initiate recovery.",
        },
        { status: 400 },
      );
    }

    const userId = parsed.data.userId.toUpperCase();
    const reason = parsed.data.recoveryReason;

    const match = findOperatorForReset(userId);
    if (!match.found) {
      return NextResponse.json(
        { error: "Operator User ID not found in lucky99 directory." },
        { status: 404 },
      );
    }

    appendAuditLog(
      {
        userId,
        role: match.role ?? "regional",
        regionCode: match.regionCode ?? "GLOBAL",
      },
      "CREDENTIAL_RESET_REQUEST",
      `Issued 2FA password reset challenge (${reason || "Operator portal request"}).`,
    );

    return NextResponse.json({
      ok: true,
      message: `Security challenge dispatched to ${match.emailHint}. Complete hardware 2FA approval to rotate your credential.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit recovery request." },
      { status: 400 },
    );
  }
}
