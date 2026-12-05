export type AdminRole = "super" | "regional";

export interface AdminProfile {
  userId: string;
  name: string;
  role: AdminRole;
  regionCode: string;
  regionLabel: string;
  environmentTag: string;
}

export interface AdminSession extends AdminProfile {
  issuedAt: number;
  expiresAt: number;
  keepActive: boolean;
}

export type DrawStatus = "Live" | "Scheduled" | "Paused" | "Finalized";

export interface DrawCycle {
  id: string;
  cycleNumber: number;
  title: string;
  regionCode: string;
  prizePoolUsd: number;
  ticketCount: number;
  scheduledAt: string;
  status: DrawStatus;
  winningNumber?: string;
  auditedBy?: string;
}

export type PayoutAuditStatus = "Pending" | "Approved" | "Flagged";

export interface PayoutAudit {
  id: string;
  cycleNumber: number;
  winnerHandle: string;
  regionCode: string;
  amountUsd: number;
  method: string;
  requestedAt: string;
  status: PayoutAuditStatus;
  reviewedBy?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorRole: AdminRole;
  regionCode: string;
  action: string;
  detail: string;
}

export interface OperationsSnapshot {
  operator: AdminSession;
  metrics: {
    activePoolUsd: number;
    liveCyclesCount: number;
    pendingPayoutsCount: number;
    pendingPayoutsUsd: number;
    auditPassRate: string;
  };
  draws: DrawCycle[];
  payouts: PayoutAudit[];
  auditLogs: AuditLogEntry[];
}
