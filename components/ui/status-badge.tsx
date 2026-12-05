import type { DrawStatus, PayoutAuditStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const DRAW_STATUS_STYLES: Record<DrawStatus, string> = {
  Live: "bg-primary-container text-on-primary-container",
  Finalized: "bg-surface-container-high text-secondary",
  Paused: "bg-error-container text-on-error-container",
  Scheduled: "bg-accent-container text-on-accent-container",
};

const PAYOUT_STATUS_STYLES: Record<PayoutAuditStatus, string> = {
  Approved: "bg-primary-container text-on-primary-container",
  Flagged: "bg-error-container text-on-error-container",
  Pending: "bg-accent-container text-on-accent-container",
};

export function DrawStatusBadge({
  status,
  className,
}: {
  status: DrawStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-1 rounded text-label-md font-label",
        DRAW_STATUS_STYLES[status],
        className,
      )}
    >
      {status}
    </span>
  );
}

export function PayoutStatusBadge({
  status,
  className,
}: {
  status: PayoutAuditStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded text-label-md font-label",
        PAYOUT_STATUS_STYLES[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
