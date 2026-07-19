"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  title?: string;
  backHref?: string;
  backLabel?: string;
};

export function AppHeader({ title, backHref, backLabel = "Back" }: Props) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <header className="relative flex items-center justify-between border-b border-zinc-200 px-4 py-4 sm:px-6 dark:border-zinc-800">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[var(--aurora-blue)] via-[var(--aurora-magenta)] to-[var(--aurora-cyan)] opacity-40"
        aria-hidden="true"
      />
      <div className="flex min-w-0 items-center gap-2.5 text-sm">
        <Link
          href="/admin"
          className="font-heading shrink-0 font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          RetroActive
        </Link>
        {title && (
          <>
            <span className="shrink-0 text-zinc-300 dark:text-zinc-700">/</span>
            <span className="truncate text-zinc-500 dark:text-zinc-400">{title}</span>
          </>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-5 text-sm">
        {backHref && (
          <Link href={backHref} className={cn(buttonVariants({ variant: "link", size: "sm" }))}>
            {backLabel}
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className={cn(buttonVariants({ variant: "link", size: "sm" }))}
        >
          Log out
        </button>
      </div>
    </header>
  );
}
