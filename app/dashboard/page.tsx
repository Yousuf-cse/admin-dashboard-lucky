import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { OperationsDashboardClient } from "@/components/OperationsDashboardClient";
import { getCurrentSession } from "@/lib/auth";
import { getOperationsSnapshot } from "@/lib/operations-store";

async function DashboardGate() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/");
  }

  const snapshot = getOperationsSnapshot(session);
  return <OperationsDashboardClient initialSnapshot={snapshot} />;
}

function DashboardSkeleton() {
  return (
    <>
      <AmbientBackdrop />
      <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-page-margin py-gutter-lg gap-gutter-lg">
        <div className="h-14 rounded-xl glass-tile border border-outline-variant/60 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
          <div className="lg:col-span-5 h-72 rounded-xl glass-panel border border-gold-border/40 animate-pulse" />
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="h-34 rounded-xl glass-tile border border-outline-variant animate-pulse" />
            <div className="h-34 rounded-xl glass-tile border border-outline-variant animate-pulse" />
            <div className="h-34 rounded-xl glass-tile border border-outline-variant animate-pulse" />
            <div className="h-34 rounded-xl glass-tile border border-outline-variant animate-pulse" />
          </div>
        </div>
        <div className="h-80 rounded-xl glass-panel border border-gold-border/40 animate-pulse" />
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardGate />
    </Suspense>
  );
}
