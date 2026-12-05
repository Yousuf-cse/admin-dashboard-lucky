"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/modal";
import type { AdminSession } from "@/lib/types";

interface ScheduleDrawModalProps {
  open: boolean;
  operator: AdminSession;
  onClose: () => void;
  onCreateDraw: (payload: {
    title: string;
    regionCode: string;
    prizePoolUsd: number;
    scheduledAt: string;
  }) => Promise<boolean>;
}

export function ScheduleDrawModal({
  open,
  operator,
  onClose,
  onCreateDraw,
}: ScheduleDrawModalProps) {
  const [title, setTitle] = useState("");
  const [regionCode, setRegionCode] = useState(
    operator.role === "regional" ? operator.regionCode : "IN",
  );
  const [poolUsd, setPoolUsd] = useState("75000");
  const [scheduledAt, setScheduledAt] = useState("Tomorrow · 21:00 IST");
  const [creating, setCreating] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    const ok = await onCreateDraw({
      title,
      regionCode,
      prizePoolUsd: Number(poolUsd),
      scheduledAt,
    });
    setCreating(false);
    if (ok) {
      onClose();
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      titleId="schedule-draw-title"
      title="Schedule new draw cycle"
      closeLabel="Close schedule modal"
    >
      <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">
            Draw Title
          </span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Emerald Sovereign Nightly"
            required
            className="w-full rounded-md bg-surface-container-lowest/90 clay-input border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-accent focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              Region
            </span>
            <select
              value={regionCode}
              disabled={operator.role === "regional"}
              onChange={(e) => setRegionCode(e.target.value)}
              className="w-full rounded-md bg-surface-container-lowest/90 border border-outline-variant px-3 py-2.5 font-mono text-body-md text-on-surface focus:border-accent focus:outline-none disabled:opacity-65"
            >
              <option value="IN">IN</option>
              <option value="EU">EU</option>
              <option value="APAC">APAC</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              Prize Pool (USD)
            </span>
            <input
              type="number"
              min={1000}
              step={500}
              value={poolUsd}
              onChange={(e) => setPoolUsd(e.target.value)}
              required
              className="w-full rounded-md bg-surface-container-lowest/90 clay-input border border-outline-variant px-3 py-2.5 font-mono text-body-md text-on-surface tabular-nums focus:border-accent focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">
            Scheduled Window
          </span>
          <input
            type="text"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            required
            className="w-full rounded-md bg-surface-container-lowest/90 clay-input border border-outline-variant px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-accent focus:outline-none"
          />
        </label>

        <div className="flex items-center justify-end gap-gutter-sm pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-md border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={creating}
            className="px-4 py-2.5 rounded-md bg-accent text-on-accent clay-btn-yellow font-label text-label-md hover:bg-on-accent-container disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {creating ? "Scheduling..." : "Confirm Schedule"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
