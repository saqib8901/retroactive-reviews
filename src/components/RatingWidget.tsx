"use client";

import { useState } from "react";

type Props = {
  businessSlug: string;
  googleReviewUrl: string;
  brandColor: string;
};

type RatingStatus = "idle" | "loading" | "ready" | "error";
type FeedbackStatus = "idle" | "loading" | "sent" | "error";

export function RatingWidget({ businessSlug, googleReviewUrl, brandColor }: Props) {
  const [stars, setStars] = useState<number | null>(null);
  const [ratingId, setRatingId] = useState<string | null>(null);
  const [ratingStatus, setRatingStatus] = useState<RatingStatus>("idle");
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>("idle");

  const brandStyle = { "--brand": brandColor } as React.CSSProperties;

  async function handleStarTap(n: number) {
    setStars(n);
    setRatingStatus("loading");
    try {
      const res = await fetch("/api/rating", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessSlug, stars: n }),
      });
      if (!res.ok) throw new Error("rating failed");
      const data: { ratingId: string } = await res.json();
      setRatingId(data.ratingId);
      setFeedbackOpen(n <= 3);
      setRatingStatus("ready");
    } catch {
      setRatingStatus("error");
    }
  }

  function handleGoogleClick() {
    if (!ratingId) return;
    fetch("/api/google-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ratingId }),
      keepalive: true,
    }).catch(() => {});
  }

  async function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ratingId || feedbackText.trim().length === 0) return;
    setFeedbackStatus("loading");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ratingId, comment: feedbackText }),
      });
      if (!res.ok) throw new Error("feedback failed");
      setFeedbackStatus("sent");
    } catch {
      setFeedbackStatus("error");
    }
  }

  const googleButton = (
    <a
      href={googleReviewUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleGoogleClick}
      className="inline-flex items-center justify-center rounded-full bg-[var(--brand)] px-6 py-3 text-base font-medium text-white transition-opacity hover:opacity-90"
    >
      Leave a Google Review
    </a>
  );

  const feedbackForm = (
    <form onSubmit={handleFeedbackSubmit} className="flex w-full flex-col gap-3">
      <textarea
        value={feedbackText}
        onChange={(e) => setFeedbackText(e.target.value)}
        placeholder="Tell us what happened..."
        rows={4}
        maxLength={2000}
        className="w-full rounded-lg border border-zinc-300 p-3 text-sm text-zinc-900 focus:border-[var(--brand)] focus:outline-none"
      />
      <button
        type="submit"
        disabled={feedbackStatus === "loading" || feedbackText.trim().length === 0}
        className="self-start rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 disabled:opacity-50"
      >
        {feedbackStatus === "loading" ? "Sending..." : "Send private feedback"}
      </button>
      {feedbackStatus === "error" && (
        <p className="text-sm text-red-600">
          Something went wrong sending that. Please try again.
        </p>
      )}
    </form>
  );

  return (
    <div style={brandStyle} className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
      {ratingStatus !== "ready" && (
        <>
          <p className="text-lg text-zinc-700">How was your visit?</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} star${n === 1 ? "" : "s"}`}
                disabled={ratingStatus === "loading"}
                onClick={() => handleStarTap(n)}
                className="text-5xl leading-none text-zinc-300 transition-colors hover:text-[var(--brand)] disabled:opacity-50"
              >
                ★
              </button>
            ))}
          </div>
          {ratingStatus === "error" && (
            <p className="text-sm text-red-600">
              Something went wrong. Please tap a star to try again.
            </p>
          )}
        </>
      )}

      {ratingStatus === "ready" && stars !== null && stars >= 4 && (
        <div className="flex w-full flex-col items-center gap-4">
          <p className="text-lg text-zinc-700">
            Glad to hear it. Would you share that on Google?
          </p>
          {googleButton}
          {feedbackStatus === "sent" ? (
            <p className="text-sm text-zinc-500">Thanks — we appreciate the feedback.</p>
          ) : feedbackOpen ? (
            feedbackForm
          ) : (
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="text-sm text-zinc-500 underline underline-offset-2"
            >
              Or send us private feedback
            </button>
          )}
        </div>
      )}

      {ratingStatus === "ready" && stars !== null && stars <= 3 && (
        <div className="flex w-full flex-col items-center gap-4">
          <p className="text-lg text-zinc-700">Sorry it wasn&apos;t better. Tell us what happened?</p>
          {feedbackStatus === "sent" ? (
            <p className="text-sm text-zinc-500">Thanks — we&apos;ve got it and will follow up.</p>
          ) : (
            feedbackForm
          )}
          <p className="text-sm text-zinc-500">
            You can also{" "}
            <a
              href={googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleGoogleClick}
              className="underline underline-offset-2"
            >
              leave a public Google review
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}
