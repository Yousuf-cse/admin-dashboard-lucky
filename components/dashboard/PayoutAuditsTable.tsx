"use client";

import { PayoutStatusBadge } from "@/components/ui/status-badge";
import type { PayoutAudit, PayoutAuditStatus } from "@/lib/types";
import { formatUsd } from "@/lib/utils";

interface PayoutAuditsTableProps {
  payouts: PayoutAudit[];
  busyActionId: string | null;
  onReviewPayout: (payoutId: string, status: PayoutAuditStatus) => void;
  onClearFilters: () => void;
}

export function PayoutAuditsTable({
  payouts,
  busyActionId,
  onReviewPayout,
  onClearFilters,
}: PayoutAuditsTableProps) {
  if (payouts.length === 0) {
    return (
      <div className="py-12 text-center flex flex-col items-center gap-3">
        <p className="font-body text-body-lg text-on-surface-variant">
          No payout records match your current filter.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="px-4 py-2 rounded-md bg-surface-container border border-outline-variant font-label text-label-md text-on-surface hover:border-gold-border cursor-pointer"
        >
          Clear Filters
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-outline-variant text-on-surface-variant font-label text-label-md">
            <th className="py-3 px-3">Payout ID</th>
            <th className="py-3 px-3">Cycle</th>
            <th className="py-3 px-3">Winner Handle</th>
            <th className="py-3 px-3">Method</th>
            <th className="py-3 px-3 text-right">Amount</th>
            <th className="py-3 px-3">Status</th>
            <th className="py-3 px-3 text-right">Audit Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/50 font-body text-body-md">
          {payouts.map((payout) => {
            const isBusy = busyActionId === payout.id;
            return (
              <tr
                key={payout.id}
                className="hover:bg-surface-container-low/60 transition-colors"
              >
                <td className="py-3 px-3 font-mono text-mono-sm text-on-surface">
                  {payout.id}
                </td>
                <td className="py-3 px-3 font-mono text-mono-sm text-accent tabular-nums">
                  #{payout.cycleNumber} · {payout.regionCode}
                </td>
                <td className="py-3 px-3 font-mono text-mono-sm text-on-surface">
                  {payout.winnerHandle}
                </td>
                <td className="py-3 px-3 text-on-surface-variant">
                  {payout.method} · {payout.requestedAt}
                </td>
                <td className="py-3 px-3 text-right font-mono text-accent tabular-nums whitespace-nowrap">
                  {formatUsd(payout.amountUsd)}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <PayoutStatusBadge status={payout.status} />
                </td>
                <td className="py-3 px-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    {payout.status !== "Approved" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onReviewPayout(payout.id, "Approved")}
                        className="px-2.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-on-primary-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                    {payout.status !== "Flagged" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onReviewPayout(payout.id, "Flagged")}
                        className="px-2.5 py-1.5 rounded border border-error/50 text-error hover:bg-error-container font-label text-label-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Flag
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
