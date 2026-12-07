import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import {
  createDrawCycle,
  getOperationsSnapshot,
  reviewPayoutAudit,
  updateDrawCycleStatus,
} from "@/lib/operations-store";

const operationsPayloadSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("create_draw"),
    title: z.string(),
    regionCode: z.string().optional().default("IN"),
    prizePoolInr: z.coerce.number(),
    scheduledAt: z.string().optional().default(""),
  }),
  z.object({
    type: z.literal("update_draw_status"),
    drawId: z.string().min(1),
    status: z.enum(["Live", "Scheduled", "Paused", "Finalized"]),
  }),
  z.object({
    type: z.literal("review_payout"),
    payoutId: z.string().min(1),
    payoutStatus: z.enum(["Approved", "Flagged", "Pending"]),
  }),
]);

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(getOperationsSnapshot(session));
}

export async function POST(request: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody: unknown = await request.json();
    const parsed = operationsPayloadSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid operations payload.",
        },
        { status: 400 },
      );
    }

    const payload = parsed.data;

    if (payload.type === "create_draw") {
      const result = createDrawCycle(session, {
        title: payload.title,
        regionCode: payload.regionCode,
        prizePoolInr: payload.prizePoolInr,
        scheduledAt: payload.scheduledAt,
      });
      if (!result.ok) {
        return NextResponse.json(
          { error: result.error },
          { status: result.status },
        );
      }
      return NextResponse.json(getOperationsSnapshot(session));
    }

    if (payload.type === "update_draw_status") {
      const result = updateDrawCycleStatus(
        session,
        payload.drawId,
        payload.status,
      );
      if (!result.ok) {
        return NextResponse.json(
          { error: result.error },
          { status: result.status },
        );
      }
      return NextResponse.json(getOperationsSnapshot(session));
    }

    const result = reviewPayoutAudit(
      session,
      payload.payoutId,
      payload.payoutStatus,
    );
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    }
    return NextResponse.json(getOperationsSnapshot(session));
  } catch {
    return NextResponse.json(
      { error: "Unable to process operations update." },
      { status: 400 },
    );
  }
}
