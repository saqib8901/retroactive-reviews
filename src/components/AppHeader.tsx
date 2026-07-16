"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
    <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-4 sm:px-6 dark:border-zinc-800">
      <div className="flex min-w-0 items-center gap-2.5 text-sm">
        <Link
          href="/admin"
          className="shrink-0 font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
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
          <Link
            href={backHref}
            className="text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            {backLabel}
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="text-zinc-500 transition-colors hover:text-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
