"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck } from "lucide-react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { RoyalDrawBrand } from "@/components/RoyalDrawBrand";
import { getCurrentAdmin, logoutAdmin } from "@/lib/auth";
import type { AdminProfile } from "@/lib/types";

export function DashboardSkeleton() {
  return (
    <>
      <AmbientBackdrop />
      <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-page-margin py-gutter-lg gap-gutter-lg">
        <div className="h-14 rounded-xl glass-tile border border-outline-variant/60 animate-pulse" />
        <div className="h-44 rounded-xl glass-panel border border-gold-border/40 animate-pulse" />
      </div>
    </>
  );
}

export function DashboardAuthGate() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [checked, setChecked] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getCurrentAdmin().then((current) => {
      if (cancelled) return;
      if (!current) {
        router.replace("/");
        return;
      }
      setAdmin(current);
      setChecked(true);
    });

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSignOut() {
    setSigningOut(true);
    await logoutAdmin();
    router.replace("/");
    router.refresh();
  }

  if (!checked || !admin) {
    return <DashboardSkeleton />;
  }

  return (
    <>
      <AmbientBackdrop />
      <div className="min-h-screen flex flex-col max-w-7xl mx-auto px-page-margin py-gutter-lg gap-gutter-lg">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant/80">
          <div className="flex items-center gap-gutter-md">
            <Link
              href="/"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <RoyalDrawBrand compact />
            </Link>
            <div className="hidden md:flex items-center gap-2 text-body-md text-on-surface-variant">
              <span>{admin.regionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-mono-sm text-primary">
                {admin.userId}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {admin.role === "super" ? "Super Admin" : "Regional Admin"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md glass-tile border border-outline-variant text-on-surface hover:border-gold-border/70 font-label text-label-md whitespace-nowrap transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span>{signingOut ? "Signing out..." : "Sign out"}</span>
          </button>
        </header>

        <section className="rounded-xl glass-panel border border-gold-border/60 p-gutter-xl flex flex-col gap-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-primary font-label text-label-md">
            <ShieldCheck className="size-5" aria-hidden="true" />
            <span>Authenticated Operations Session</span>
          </div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Welcome, {admin.name}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Signed in as{" "}
            <span className="font-mono text-on-surface">{admin.userId}</span> (
            {admin.role === "super" ? "Super Admin" : "Regional Admin"} ·{" "}
            {admin.regionLabel} · {admin.environmentTag}).
          </p>
        </section>
      </div>
    </>
  );
}
