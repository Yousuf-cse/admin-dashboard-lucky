"use client";

import { Clock, Radio } from "lucide-react";
import {
  CASINO_HERO_EMBLEM_URL,
  CASINO_TROPHY_JACKPOT_URL,
  CasinoAssetImage,
} from "@/components/CasinoAssetImage";
import type { DrawCycle, DrawStatus } from "@/lib/types";
import { cn, formatUsd } from "@/lib/utils";

interface SpotlightDrawCardProps {
  draw: DrawCycle;
  busy: boolean;
  onStatusChange: (drawId: string, status: DrawStatus) => void;
}

export function SpotlightDrawCard({
  draw,
  busy,
  onStatusChange,
}: SpotlightDrawCardProps) {
  const isLive = draw.status === "Live";

  return (
    <div className="lg:col-span-5 rounded-xl glass-panel border border-gold-border/60 p-gutter-lg flex flex-col justify-between gap-gutter-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-accent tabular-nums">
            CYCLE #{draw.cycleNumber} · {draw.regionCode}
          </span>
          <h1 className="font-headline text-headline-md text-on-surface text-balance">
            {draw.title}
          </h1>
          <span className="font-body text-body-md text-on-surface-variant">
            {draw.scheduledAt} · {draw.ticketCount.toLocaleString()} entries
          </span>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-label text-label-md border shrink-0",
            isLive
              ? "bg-primary-container border-primary/50 text-on-primary-container"
              : "bg-accent-container border-gold-border/60 text-on-accent-container",
          )}
        >
          {isLive ? (
            <Radio className="size-3.5" aria-hidden="true" />
          ) : (
            <Clock className="size-3.5" aria-hidden="true" />
          )}
          <span>{draw.status}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-gutter-sm">
        <div className="rounded-lg overflow-hidden border border-gold-border/50">
          <CasinoAssetImage
            src={CASINO_HERO_EMBLEM_URL}
            alt="Live draw wheel preview"
            variant="wheel"
            className="w-full h-24 object-cover"
          />
        </div>
        <div className="rounded-lg overflow-hidden border border-gold-border/50">
          <CasinoAssetImage
            src={CASINO_TROPHY_JACKPOT_URL}
            alt="Jackpot pool trophy preview"
            variant="jackpot"
            className="w-full h-24 object-cover"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
        <div className="flex flex-col">
          <span className="font-label text-label-sm text-on-surface-variant">
            Locked Pool
          </span>
          <span className="font-mono text-headline-md text-accent tabular-nums">
            {formatUsd(draw.prizePoolUsd)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isLive ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatusChange(draw.id, "Paused")}
              className="px-3 py-2 rounded-md border border-outline-variant bg-surface-container-low text-on-surface hover:border-gold-border font-label text-label-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              Pause
            </button>
          ) : (
            draw.status !== "Finalized" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onStatusChange(draw.id, "Live")}
                className="px-3 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                Go Live
              </button>
            )
          )}
          {draw.status !== "Finalized" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatusChange(draw.id, "Finalized")}
              className="px-3 py-2 rounded-md bg-accent text-on-accent font-label text-label-md hover:bg-on-accent-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              Finalize Draw
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
