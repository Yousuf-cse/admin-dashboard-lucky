import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentSession } from "@/lib/auth";

export async function ActiveSessionBanner() {
  const session = await getCurrentSession();
  if (!session) {
    return null;
  }

  return (
    <div className="rounded-xl glass-tile border border-primary/50 px-3.5 py-2 lg:px-gutter-md lg:py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
      <div className="flex flex-col">
        <span className="font-label text-label-md text-on-surface">
          Active session: {session.userId}
        </span>
        <span className="font-body text-label-sm text-on-surface-variant">
          {session.name} ·{" "}
          {session.role === "super" ? "Super Admin" : "Regional Admin"}
        </span>
      </div>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 lg:py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap shrink-0 hover:bg-on-primary-container transition-colors duration-150"
      >
        <span>Open Suite</span>
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
