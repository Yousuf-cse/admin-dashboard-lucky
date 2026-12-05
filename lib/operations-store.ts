import crypto from "node:crypto";
import type {
  AuditLogEntry,
  DrawCycle,
  DrawStatus,
  OperationsSnapshot,
  AdminSession,
  PayoutAudit,
  PayoutAuditStatus,
} from "./types";

interface OperationsState {
  draws: DrawCycle[];
  payouts: PayoutAudit[];
  auditLogs: AuditLogEntry[];
}

const globalForOps = globalThis as unknown as {
  __royalDrawOpsState?: OperationsState;
};

function createInitialState(): OperationsState {
  return {
    draws: [
      {
        id: "draw-4092",
        cycleNumber: 4092,
        title: "Emerald Sovereign Jackpot",
        regionCode: "IN",
        prizePoolUsd: 148500,
        ticketCount: 18420,
        scheduledAt: "Today · 21:00 IST",
        status: "Live",
        auditedBy: "SA-0104",
      },
      {
        id: "draw-4093",
        cycleNumber: 4093,
        title: "Midnight Gold Rush",
        regionCode: "EU",
        prizePoolUsd: 92000,
        ticketCount: 11250,
        scheduledAt: "Today · 23:30 CET",
        status: "Scheduled",
      },
      {
        id: "draw-4094",
        cycleNumber: 4094,
        title: "Mumbai Prime Daily",
        regionCode: "IN",
        prizePoolUsd: 46800,
        ticketCount: 7940,
        scheduledAt: "Tomorrow · 18:00 IST",
        status: "Scheduled",
      },
      {
        id: "draw-4091",
        cycleNumber: 4091,
        title: "Royal Crown Classic",
        regionCode: "IN",
        prizePoolUsd: 115000,
        ticketCount: 15810,
        scheduledAt: "Yesterday · 21:00 IST",
        status: "Finalized",
        winningNumber: "777-4091-A8",
        auditedBy: "RA-IN-208",
      },
      {
        id: "draw-4090",
        cycleNumber: 4090,
        title: "Nordic Clover Special",
        regionCode: "EU",
        prizePoolUsd: 84200,
        ticketCount: 9630,
        scheduledAt: "Yesterday · 20:00 CET",
        status: "Finalized",
        winningNumber: "777-4090-E3",
        auditedBy: "RA-EU-112",
      },
    ],
    payouts: [
      {
        id: "pay-901",
        cycleNumber: 4091,
        winnerHandle: "USR-IN-88412",
        regionCode: "IN",
        amountUsd: 42500,
        method: "IMPS Instant Escrow",
        requestedAt: "14m ago",
        status: "Pending",
      },
      {
        id: "pay-902",
        cycleNumber: 4091,
        winnerHandle: "USR-IN-19204",
        regionCode: "IN",
        amountUsd: 18250,
        method: "NEFT Verified Vault",
        requestedAt: "32m ago",
        status: "Pending",
      },
      {
        id: "pay-903",
        cycleNumber: 4090,
        winnerHandle: "USR-EU-54190",
        regionCode: "EU",
        amountUsd: 31000,
        method: "SEPA Instant",
        requestedAt: "2h ago",
        status: "Pending",
      },
      {
        id: "pay-904",
        cycleNumber: 4091,
        winnerHandle: "USR-IN-30911",
        regionCode: "IN",
        amountUsd: 9800,
        method: "UPI Verified",
        requestedAt: "4h ago",
        status: "Approved",
        reviewedBy: "RA-IN-208",
      },
    ],
    auditLogs: [
      {
        id: "log-1",
        timestamp: "03:10 UTC",
        actorId: "SA-0104",
        actorRole: "super",
        regionCode: "GLOBAL",
        action: "POOL_LOCK",
        detail: "Verified Cycle #4092 active pool ($148,500) checksum.",
      },
      {
        id: "log-2",
        timestamp: "02:54 UTC",
        actorId: "RA-IN-208",
        actorRole: "regional",
        regionCode: "IN",
        action: "PAYOUT_APPROVE",
        detail: "Cleared payout #pay-904 ($9,800) for USR-IN-30911.",
      },
      {
        id: "log-3",
        timestamp: "02:40 UTC",
        actorId: "RA-EU-112",
        actorRole: "regional",
        regionCode: "EU",
        action: "CYCLE_FINALIZE",
        detail: "Sealed Cycle #4090 winning ticket 777-4090-E3.",
      },
    ],
  };
}

function getState(): OperationsState {
  if (!globalForOps.__royalDrawOpsState) {
    globalForOps.__royalDrawOpsState = createInitialState();
  }
  return globalForOps.__royalDrawOpsState;
}

function formatUtcNow(): string {
  const d = new Date();
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} UTC`;
}

export function appendAuditLog(
  operator: Pick<AdminSession, "userId" | "role" | "regionCode">,
  action: string,
  detail: string,
) {
  const state = getState();
  state.auditLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: formatUtcNow(),
    actorId: operator.userId,
    actorRole: operator.role,
    regionCode: operator.regionCode,
    action,
    detail,
  });
  if (state.auditLogs.length > 25) {
    state.auditLogs = state.auditLogs.slice(0, 25);
  }
}

export function getOperationsSnapshot(
  operator: AdminSession,
): OperationsSnapshot {
  const state = getState();
  const isSuper = operator.role === "super";

  const draws = isSuper
    ? state.draws
    : state.draws.filter((d) => d.regionCode === operator.regionCode);

  const payouts = isSuper
    ? state.payouts
    : state.payouts.filter((p) => p.regionCode === operator.regionCode);

  const auditLogs = isSuper
    ? state.auditLogs
    : state.auditLogs.filter(
        (l) =>
          l.regionCode === operator.regionCode || l.regionCode === "GLOBAL",
      );

  const activeDraws = draws.filter(
    (d) => d.status === "Live" || d.status === "Scheduled",
  );
  const activePoolUsd = activeDraws.reduce((sum, d) => sum + d.prizePoolUsd, 0);
  const liveCyclesCount = draws.filter((d) => d.status === "Live").length;
  const pendingPayouts = payouts.filter((p) => p.status === "Pending");
  const pendingPayoutsUsd = pendingPayouts.reduce(
    (sum, p) => sum + p.amountUsd,
    0,
  );

  return {
    operator,
    metrics: {
      activePoolUsd,
      liveCyclesCount,
      pendingPayoutsCount: pendingPayouts.length,
      pendingPayoutsUsd,
      auditPassRate: "99.8%",
    },
    draws,
    payouts,
    auditLogs,
  };
}

export type OperationResult<T> =
  | ({ ok: true } & T)
  | { ok: false; status: 400 | 403 | 404; error: string };

const VALID_REGION_CODES = new Set(["IN", "EU", "APAC"]);

export function createDrawCycle(
  operator: AdminSession,
  input: {
    title: string;
    regionCode: string;
    prizePoolUsd: number;
    scheduledAt: string;
  },
): OperationResult<{ draw: DrawCycle }> {
  const state = getState();
  const regionCode =
    operator.role === "regional"
      ? operator.regionCode
      : input.regionCode.trim().toUpperCase();

  if (!VALID_REGION_CODES.has(regionCode)) {
    return {
      ok: false,
      status: 400,
      error: "Region must be one of IN, EU, or APAC.",
    };
  }
  if (!input.title.trim()) {
    return { ok: false, status: 400, error: "Draw title is required." };
  }
  if (!Number.isFinite(input.prizePoolUsd) || input.prizePoolUsd < 1000) {
    return {
      ok: false,
      status: 400,
      error: "Prize pool must be at least $1,000.",
    };
  }

  const maxCycle = state.draws.reduce(
    (max, d) => Math.max(max, d.cycleNumber),
    4094,
  );
  const newDraw: DrawCycle = {
    id: `draw-${maxCycle + 1}`,
    cycleNumber: maxCycle + 1,
    title: input.title.trim(),
    regionCode,
    prizePoolUsd: Math.round(input.prizePoolUsd),
    ticketCount: 0,
    scheduledAt: input.scheduledAt.trim() || "Upcoming · Scheduled",
    status: "Scheduled",
    auditedBy: operator.userId,
  };

  state.draws.unshift(newDraw);
  appendAuditLog(
    operator,
    "CYCLE_CREATE",
    `Scheduled Cycle #${newDraw.cycleNumber} (${newDraw.title}) with $${newDraw.prizePoolUsd.toLocaleString()} pool in ${regionCode}.`,
  );

  return { ok: true, draw: newDraw };
}

export function updateDrawCycleStatus(
  operator: AdminSession,
  drawId: string,
  nextStatus: DrawStatus,
): OperationResult<{ draw: DrawCycle }> {
  const state = getState();
  const draw = state.draws.find((d) => d.id === drawId);
  if (!draw) {
    return { ok: false, status: 404, error: "Draw cycle not found." };
  }
  if (operator.role === "regional" && draw.regionCode !== operator.regionCode) {
    return {
      ok: false,
      status: 403,
      error: "Regional Admin cannot modify cycles outside assigned region.",
    };
  }
  if (draw.status === "Finalized") {
    return {
      ok: false,
      status: 400,
      error: "Finalized draw cycles cannot be modified.",
    };
  }

  draw.status = nextStatus;
  draw.auditedBy = operator.userId;

  if (nextStatus === "Finalized" && !draw.winningNumber) {
    const code = crypto.randomInt(10, 99).toString();
    draw.winningNumber = `777-${draw.cycleNumber}-${draw.regionCode[0] ?? "X"}${code}`;
  }

  appendAuditLog(
    operator,
    "CYCLE_STATUS",
    `Updated Cycle #${draw.cycleNumber} status to ${nextStatus}${draw.winningNumber ? ` (${draw.winningNumber})` : ""}.`,
  );

  return { ok: true, draw };
}

export function reviewPayoutAudit(
  operator: AdminSession,
  payoutId: string,
  status: PayoutAuditStatus,
): OperationResult<{ payout: PayoutAudit }> {
  const state = getState();
  const payout = state.payouts.find((p) => p.id === payoutId);
  if (!payout) {
    return { ok: false, status: 404, error: "Payout audit record not found." };
  }
  if (
    operator.role === "regional" &&
    payout.regionCode !== operator.regionCode
  ) {
    return {
      ok: false,
      status: 403,
      error: "Regional Admin cannot audit payouts outside assigned region.",
    };
  }

  payout.status = status;
  payout.reviewedBy = operator.userId;

  appendAuditLog(
    operator,
    status === "Approved" ? "PAYOUT_APPROVE" : "PAYOUT_FLAG",
    `Marked payout ${payout.id} ($${payout.amountUsd.toLocaleString()} · ${payout.winnerHandle}) as ${status}.`,
  );

  return { ok: true, payout };
}
