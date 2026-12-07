import type { AuditLogEntry } from "@/lib/types";

export function AuditLogFeed({ entries }: { entries: AuditLogEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="font-body text-body-lg text-on-surface-variant">
          No audit log entries recorded for your scope.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-outline-variant/60">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className="py-3 flex flex-wrap items-center justify-between gap-gutter-sm"
        >
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 font-mono text-mono-sm">
              <span className="text-accent">{entry.action}</span>
              <span className="text-on-surface-variant">·</span>
              <span className="text-primary">{entry.actorId}</span>
              <span className="text-on-surface-variant">·</span>
              <span className="text-on-surface-variant">
                {entry.regionCode}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface">
              {entry.detail}
            </p>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {entry.timestamp}
          </span>
        </div>
      ))}
    </div>
  );
}
