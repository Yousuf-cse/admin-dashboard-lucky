"use client";

//dashboard page

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, LogOut, PlusCircle, Search, X } from "lucide-react";
import { logoutAdmin } from "@/lib/auth";
import type {
  DrawStatus,
  OperationsSnapshot,
  PayoutAuditStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { RoyalDrawBrand } from "./RoyalDrawBrand";
import { AuditLogFeed } from "./dashboard/AuditLogFeed";
import { DrawCyclesTable } from "./dashboard/DrawCyclesTable";
import { KpiMetricsGrid } from "./dashboard/KpiMetricsGrid";
import { PayoutAuditsTable } from "./dashboard/PayoutAuditsTable";
import { ScheduleDrawModal } from "./dashboard/ScheduleDrawModal";
import { SpotlightDrawCard } from "./dashboard/SpotlightDrawCard";

interface OperationsDashboardClientProps {
  initialSnapshot: OperationsSnapshot;
}

type ActiveTab = "draws" | "payouts" | "audit";

export function OperationsDashboardClient({
  initialSnapshot,
}: OperationsDashboardClientProps) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<OperationsSnapshot>(initialSnapshot);
  const [activeTab, setActiveTab] = useState<ActiveTab>("draws");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const { operator, metrics, draws, payouts, auditLogs } = snapshot;

  async function runOperation(
    actionKey: string,
    payload: Record<string, unknown>,
  ): Promise<boolean> {
    setBusyActionId(actionKey);
    setFeedbackError(null);
    try {
      const response = await fetch("/api/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status === 401) {
        router.push("/");
        router.refresh();
        return false;
      }
      const data = (await response.json()) as OperationsSnapshot & {
        error?: string;
      };
      if (!response.ok) {
        setFeedbackError(data.error ?? "Operation could not be completed.");
        return false;
      }
      setSnapshot(data);
      return true;
    } catch {
      setFeedbackError("Network error while updating operations data.");
      return false;
    } finally {
      setBusyActionId(null);
    }
  }

  async function handleDrawStatus(drawId: string, status: DrawStatus) {
    await runOperation(drawId, {
      type: "update_draw_status",
      drawId,
      status,
    });
  }

  async function handlePayoutReview(
    payoutId: string,
    payoutStatus: PayoutAuditStatus,
  ) {
    await runOperation(payoutId, {
      type: "review_payout",
      payoutId,
      payoutStatus,
    });
  }

  async function handleCreateDraw(payload: {
    title: string;
    regionCode: string;
    prizePoolInr: number;
    scheduledAt: string;
  }): Promise<boolean> {
    const ok = await runOperation("create_draw", {
      type: "create_draw",
      ...payload,
    });
    if (ok) {
      setActiveTab("draws");
      setStatusFilter("ALL");
      setSearchQuery("");
    }
    return ok;
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logoutAdmin();
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  function handleTabChange(nextTab: ActiveTab) {
    setActiveTab(nextTab);
    setStatusFilter("ALL");
    setSearchQuery("");
  }

  function handleClearFilters() {
    setStatusFilter("ALL");
    setSearchQuery("");
  }

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredDraws = draws.filter((draw) => {
    const matchesStatus =
      statusFilter === "ALL" || draw.status === statusFilter;
    const matchesQuery =
      !normalizedSearch ||
      draw.title.toLowerCase().includes(normalizedSearch) ||
      String(draw.cycleNumber).includes(normalizedSearch) ||
      draw.regionCode.toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesQuery;
  });

  const filteredPayouts = payouts.filter((payout) => {
    const matchesStatus =
      statusFilter === "ALL" || payout.status === statusFilter;
    const matchesQuery =
      !normalizedSearch ||
      payout.winnerHandle.toLowerCase().includes(normalizedSearch) ||
      payout.id.toLowerCase().includes(normalizedSearch) ||
      String(payout.cycleNumber).includes(normalizedSearch);
    return matchesStatus && matchesQuery;
  });

  const spotlightDraw =
    draws.find((d) => d.status === "Live") ?? draws[0] ?? null;

  const tabs: ReadonlyArray<{ id: ActiveTab; label: string; count: number }> = [
    { id: "draws", label: "Draw Cycles", count: draws.length },
    { id: "payouts", label: "Payout Audits", count: payouts.length },
    { id: "audit", label: "Audit Log", count: auditLogs.length },
  ];

  return (
    <>
      <AmbientBackdrop />

      <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-page-margin py-gutter-lg gap-gutter-lg">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant/80">
          <div className="flex items-center gap-gutter-md">
            <Link
              href="/"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <RoyalDrawBrand compact />
            </Link>
            <div className="hidden md:flex items-center gap-2 text-body-md text-on-surface-variant">
              <span>{operator.regionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-mono-sm text-primary">
                {operator.userId}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {operator.role === "super" ? "Super Admin" : "Regional Admin"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => {
                setFeedbackError(null);
                setScheduleOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-accent text-on-accent clay-btn-yellow font-label text-label-md whitespace-nowrap hover:bg-on-accent-container transition-colors cursor-pointer"
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              <span>Schedule Draw</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md glass-tile border border-outline-variant text-on-surface hover:border-gold-border/70 font-label text-label-md whitespace-nowrap transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>{signingOut ? "Signing out..." : "Sign out"}</span>
            </button>
          </div>
        </header>

        {feedbackError && (
          <div
            role="alert"
            className="rounded-lg bg-error-container border border-error/40 px-gutter-md py-3 flex items-center justify-between gap-3 text-on-error-container"
          >
            <div className="flex items-center gap-2">
              <AlertCircle
                className="size-5 text-error shrink-0"
                aria-hidden="true"
              />
              <span className="font-body text-body-md">{feedbackError}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackError(null)}
              aria-label="Dismiss error"
              className="text-on-error-container hover:text-error cursor-pointer"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Spotlight + KPI Strip */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          {spotlightDraw && (
            <SpotlightDrawCard
              draw={spotlightDraw}
              busy={busyActionId === spotlightDraw.id}
              onStatusChange={handleDrawStatus}
            />
          )}
          <KpiMetricsGrid metrics={metrics} operator={operator} />
        </section>

        {/* Workspace Controls & Data Surface */}
        <section className="rounded-xl glass-panel border border-gold-border/50 p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div
              role="tablist"
              aria-label="Operations sections"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container-lowest/90 border border-outline-variant clay-input"
            >
              {tabs.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleTabChange(tab.id)}
                    className={cn(
                      "px-3.5 py-2 rounded-md font-label text-label-md whitespace-nowrap transition-colors cursor-pointer",
                      selected
                        ? "bg-accent text-on-accent clay-btn-yellow"
                        : "text-on-surface-variant hover:text-on-surface",
                    )}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            {activeTab !== "audit" && (
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <div className="relative flex items-center">
                  <Search
                    aria-hidden="true"
                    className="size-4.5 text-outline absolute left-3 pointer-events-none"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      activeTab === "draws"
                        ? "Search cycle or title..."
                        : "Search winner or payout ID..."
                    }
                    className="rounded-md bg-surface-container-lowest/90 clay-input border border-outline-variant pl-10 pr-3 py-2 font-body text-body-md text-on-surface placeholder:text-outline focus:border-accent focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-md bg-surface-container-lowest/90 border border-outline-variant px-3 py-2 font-label text-label-md text-on-surface focus:border-accent focus:outline-none"
                >
                  <option value="ALL">All statuses</option>
                  {activeTab === "draws" ? (
                    <>
                      <option value="Live">Live</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Paused">Paused</option>
                      <option value="Finalized">Finalized</option>
                    </>
                  ) : (
                    <>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Flagged">Flagged</option>
                    </>
                  )}
                </select>
              </div>
            )}
          </div>

          {activeTab === "draws" && (
            <DrawCyclesTable
              draws={filteredDraws}
              busyActionId={busyActionId}
              onStatusChange={handleDrawStatus}
              onClearFilters={handleClearFilters}
            />
          )}

          {activeTab === "payouts" && (
            <PayoutAuditsTable
              payouts={filteredPayouts}
              busyActionId={busyActionId}
              onReviewPayout={handlePayoutReview}
              onClearFilters={handleClearFilters}
            />
          )}

          {activeTab === "audit" && <AuditLogFeed entries={auditLogs} />}
        </section>
      </div>

      {scheduleOpen && (
        <ScheduleDrawModal
          open={scheduleOpen}
          operator={operator}
          onClose={() => setScheduleOpen(false)}
          onCreateDraw={handleCreateDraw}
        />
      )}
    </>
  );
}
