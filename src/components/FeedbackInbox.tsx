"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type FeedbackItem = {
  id: string;
  comment: string;
  isResolved: boolean;
  createdAt: Date;
  rating: { stars: number };
};

export function FeedbackInbox({ slug, feedback }: { slug: string; feedback: FeedbackItem[] }) {
  const router = useRouter();
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  async function handleResolve(id: string) {
    setResolvingId(id);
    try {
      const res = await fetch(`/api/business/${slug}/feedback/${id}/resolve`, {
        method: "POST",
      });
      if (res.ok) router.refresh();
    } finally {
      setResolvingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm text-zinc-500 dark:text-zinc-400">Private feedback</h2>
      {feedback.length === 0 && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No private feedback yet.</p>
      )}
      {feedback.map((item) => (
        <div
          key={item.id}
          className={`rounded-xl border border-zinc-200 p-4 transition-opacity dark:border-zinc-800 ${
            item.isResolved ? "opacity-50" : ""
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              {item.rating.stars}★
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {new Date(item.createdAt).toLocaleString()}
            </span>
          </div>
          <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">{item.comment}</p>
          {item.isResolved ? (
            <span className="mt-3 inline-block text-xs text-zinc-400 dark:text-zinc-500">
              Resolved
            </span>
          ) : (
            <button
              type="button"
              onClick={() => handleResolve(item.id)}
              disabled={resolvingId === item.id}
              className="mt-3 text-xs font-medium text-zinc-500 underline underline-offset-4 hover:text-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              {resolvingId === item.id ? "Marking..." : "Mark resolved"}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
