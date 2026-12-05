"use client";

import { DrawStatusBadge } from "@/components/ui/status-badge";
import type { DrawCycle, DrawStatus } from "@/lib/types";
import { formatUsd } from "@/lib/utils";

interface DrawCyclesTableProps {
  draws: DrawCycle[];
  busyActionId: string | null;
  onStatusChange: (drawId: string, status: DrawStatus) => void;
  onClearFilters: () => void;
}

export function DrawCyclesTable({
  draws,
  busyActionId,
  onStatusChange,
  onClearFilters,
}: DrawCyclesTableProps) {
  if (draws.length === 0) {
    return (
      <div className="py-12 text-center flex flex-col items-center gap-3">
        <p className="font-body text-body-lg text-on-surface-variant">
          No draw cycles match your current filter.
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
            <th className="py-3 px-3">Cycle</th>
            <th className="py-3 px-3">Draw Title</th>
            <th className="py-3 px-3">Region</th>
            <th className="py-3 px-3 text-right">Prize Pool</th>
            <th className="py-3 px-3 text-right">Entries</th>
            <th className="py-3 px-3">Schedule / Result</th>
            <th className="py-3 px-3">Status</th>
            <th className="py-3 px-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/50 font-body text-body-md">
          {draws.map((draw) => {
            const isBusy = busyActionId === draw.id;
            return (
              <tr
                key={draw.id}
                className="hover:bg-surface-container-low/60 transition-colors"
              >
                <td className="py-3 px-3 font-mono text-mono-sm text-accent tabular-nums whitespace-nowrap">
                  #{draw.cycleNumber}
                </td>
                <td className="py-3 px-3 font-medium text-on-surface">
                  {draw.title}
                </td>
                <td className="py-3 px-3 font-mono text-mono-sm text-on-surface-variant">
                  {draw.regionCode}
                </td>
                <td className="py-3 px-3 text-right font-mono text-on-surface tabular-nums whitespace-nowrap">
                  {formatUsd(draw.prizePoolUsd)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-on-surface-variant tabular-nums">
                  {draw.ticketCount.toLocaleString()}
                </td>
                <td className="py-3 px-3 text-on-surface-variant">
                  {draw.winningNumber ? (
                    <span className="font-mono text-mono-sm text-primary">
                      Win: {draw.winningNumber}
                    </span>
                  ) : (
                    draw.scheduledAt
                  )}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <DrawStatusBadge status={draw.status} />
                </td>
                <td className="py-3 px-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    {draw.status !== "Live" && draw.status !== "Finalized" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onStatusChange(draw.id, "Live")}
                        className="px-2.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-on-primary-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Activate
                      </button>
                    )}
                    {draw.status === "Live" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onStatusChange(draw.id, "Paused")}
                        className="px-2.5 py-1.5 rounded border border-outline-variant text-on-surface hover:border-gold-border font-label text-label-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Pause
                      </button>
                    )}
                    {draw.status !== "Finalized" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onStatusChange(draw.id, "Finalized")}
                        className="px-2.5 py-1.5 rounded bg-accent text-on-accent font-label text-label-sm hover:bg-on-accent-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                      >
                        Finalize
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
