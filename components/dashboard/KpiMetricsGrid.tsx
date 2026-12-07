import { CheckSquare, Dices, ShieldCheck, Wallet } from "lucide-react";
import type { AdminSession, OperationsSnapshot } from "@/lib/types";
import { formatUsd } from "@/lib/utils";

interface KpiMetricsGridProps {
  metrics: OperationsSnapshot["metrics"];
  operator: AdminSession;
}

export function KpiMetricsGrid({ metrics, operator }: KpiMetricsGridProps) {
  return (
    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
      <div className="rounded-xl glass-tile border border-outline-variant p-gutter-lg flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className="font-label text-label-md">Active Prize Pool</span>
          <Wallet className="size-5 text-accent" aria-hidden="true" />
        </div>
        <div className="font-mono text-display-lg-mobile text-accent tabular-nums">
          {formatUsd(metrics.activePoolInr)}
        </div>
        <span className="font-body text-label-md text-on-surface-variant">
          Across scheduled and live cycles
        </span>
      </div>

      <div className="rounded-xl glass-tile border border-outline-variant p-gutter-lg flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className="font-label text-label-md">Live Draw Engines</span>
          <Dices className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div className="font-mono text-display-lg-mobile text-on-surface tabular-nums">
          {metrics.liveCyclesCount}
        </div>
        <span className="font-body text-label-md text-on-surface-variant">
          Active pools open for entries
        </span>
      </div>

      <div className="rounded-xl glass-tile border border-outline-variant p-gutter-lg flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className="font-label text-label-md">
            Pending Payout Audits
          </span>
          <CheckSquare className="size-5 text-warning" aria-hidden="true" />
        </div>
        <div className="font-mono text-display-lg-mobile text-on-surface tabular-nums">
          {metrics.pendingPayoutsCount}{" "}
          <span className="text-body-lg text-accent">
            ({formatUsd(metrics.pendingPayoutsInr)})
          </span>
        </div>
        <span className="font-body text-label-md text-on-surface-variant">
          Awaiting dual-operator clearance
        </span>
      </div>

      <div className="rounded-xl glass-tile border border-outline-variant p-gutter-lg flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className="font-label text-label-md">Audit Integrity</span>
          <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div className="font-mono text-display-lg-mobile text-primary tabular-nums">
          {metrics.auditPassRate}
        </div>
        <span className="font-body text-label-md text-on-surface-variant">
          {operator.environmentTag} · TLS 1.3 enforced
        </span>
      </div>
    </div>
  );
}
