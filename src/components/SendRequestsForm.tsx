"use client";

import { useMemo, useState } from "react";

type Result = { sent: string[]; failed: { contact: string; error: string }[] };

function parseContacts(text: string): string[] {
  const items = text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return Array.from(new Set(items));
}

export function SendRequestsForm({ slug }: { slug: string }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [result, setResult] = useState<Result | null>(null);

  const contacts = useMemo(() => parseContacts(text), [text]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (contacts.length === 0) return;
    setStatus("sending");
    setResult(null);
    try {
      const res = await fetch(`/api/business/${slug}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contacts }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setResult({ sent: [], failed: [{ contact: "", error: data.error ?? "Something went wrong." }] });
        return;
      }
      setResult(data);
      setStatus("idle");
      setText("");
    } catch {
      setStatus("error");
      setResult({ sent: [], failed: [{ contact: "", error: "Something went wrong. Please try again." }] });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm text-zinc-500 dark:text-zinc-400">Send review requests</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="One phone number or email per line (or paste from a spreadsheet)"
          rows={4}
          className="w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {contacts.length} contact{contacts.length === 1 ? "" : "s"} detected
          </span>
          <button
            type="submit"
            disabled={status === "sending" || contacts.length === 0}
            className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
          >
            {status === "sending" ? "Sending..." : "Send requests"}
          </button>
        </div>
      </form>

      {result && (
        <div className="animate-fade-in-up rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800">
          {result.sent.length > 0 && (
            <p className="text-zinc-700 dark:text-zinc-300">
              Sent to {result.sent.length} contact{result.sent.length === 1 ? "" : "s"}.
            </p>
          )}
          {result.failed.length > 0 && (
            <div className="mt-2 flex flex-col gap-1">
              <p className="text-red-600 dark:text-red-400">{result.failed.length} failed:</p>
              {result.failed.map((f, i) => (
                <p key={i} className="text-xs text-zinc-500 dark:text-zinc-400">
                  {f.contact && <span className="font-mono">{f.contact}</span>}
                  {f.contact && " — "}
                  {f.error}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
