"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Values = {
  name: string;
  slug: string;
  googleReviewUrl: string;
  logoUrl: string;
  brandColor: string;
  ownerEmail: string;
};

type Props = {
  mode: "create" | "edit";
  initialValues?: Values;
};

const EMPTY_VALUES: Values = {
  name: "",
  slug: "",
  googleReviewUrl: "",
  logoUrl: "",
  brandColor: "",
  ownerEmail: "",
};

const inputClass =
  "w-full rounded-lg border border-zinc-300 p-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

export function BusinessForm({ mode, initialValues }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(initialValues ?? EMPTY_VALUES);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        mode === "create" ? "/api/admin/business" : `/api/admin/business/${values.slug}`;
      const res = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        Business name
        <input
          required
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        Slug
        <input
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          disabled={mode === "edit"}
          value={values.slug}
          onChange={(e) => update("slug", e.target.value)}
          className={`${inputClass} disabled:opacity-60`}
        />
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Lowercase letters, numbers, hyphens. Used in the rating URL and printed QR codes —
          can&apos;t change after creation.
        </span>
      </label>

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        Google review URL
        <input
          required
          type="url"
          placeholder="https://search.google.com/local/writereview?placeid=..."
          value={values.googleReviewUrl}
          onChange={(e) => update("googleReviewUrl", e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        Owner notification email
        <input
          required
          type="email"
          value={values.ownerEmail}
          onChange={(e) => update("ownerEmail", e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        Logo URL (optional)
        <input
          type="url"
          value={values.logoUrl}
          onChange={(e) => update("logoUrl", e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
        Brand color (optional)
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="#C0392B"
            pattern="#[0-9a-fA-F]{6}"
            value={values.brandColor}
            onChange={(e) => update("brandColor", e.target.value)}
            className={inputClass}
          />
          <span
            className="h-9 w-9 shrink-0 rounded-md border border-zinc-300 dark:border-zinc-700"
            style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(values.brandColor) ? values.brandColor : "transparent" }}
          />
        </div>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="self-start rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900"
      >
        {loading ? "Saving..." : mode === "create" ? "Add business" : "Save changes"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
