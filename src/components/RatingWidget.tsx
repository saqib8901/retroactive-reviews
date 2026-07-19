"use client";

import { useState } from "react";
import { StarRating } from "@/components/ui/star-rating";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
      style={{ boxShadow: "0 0 28px -6px var(--brand)" }}
      className="inline-flex items-center justify-center rounded-full bg-[var(--brand)] px-7 py-3.5 text-base font-medium text-white transition-transform duration-150 hover:scale-[1.02] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)] active:scale-[0.98]"
    >
      Leave a Google Review
    </a>
  );

  const feedbackForm = (
    <form onSubmit={handleFeedbackSubmit} className="flex w-full flex-col gap-3">
      <Textarea
        value={feedbackText}
        onChange={(e) => setFeedbackText(e.target.value)}
        placeholder="Tell us what happened..."
        rows={4}
        maxLength={2000}
        className="p-3.5 focus:border-[var(--brand)]"
      />
      <button
        type="submit"
        disabled={feedbackStatus === "loading" || feedbackText.trim().length === 0}
        className={cn(buttonVariants({ variant: "secondary" }), "self-start")}
      >
        {feedbackStatus === "loading" ? "Sending..." : "Send private feedback"}
      </button>
      {feedbackStatus === "error" && (
        <p className="text-sm text-red-600 dark:text-red-400">
          Something went wrong sending that. Please try again.
        </p>
      )}
    </form>
  );

  return (
    <Card
      variant="glass-solid"
      style={brandStyle}
      className="flex w-full max-w-sm flex-col items-center gap-7 p-8 text-center"
    >
      {ratingStatus !== "ready" && (
        <div className="animate-fade-in-up flex flex-col items-center gap-7">
          <p className="text-lg text-zinc-600 dark:text-zinc-400">How was your visit?</p>
          <StarRating
            ratingScale={5}
            size="xl"
            readonly={ratingStatus === "loading"}
            onRatingChange={handleStarTap}
            className={ratingStatus === "loading" ? "opacity-50" : undefined}
            buttonClassName="focus-visible:outline-[var(--brand)]"
            starClassName="text-zinc-200 group-hover:text-[var(--brand)] dark:text-zinc-700"
          />
          {ratingStatus === "error" && (
            <p className="text-sm text-red-600 dark:text-red-400">
              Something went wrong. Please tap a star to try again.
            </p>
          )}
        </div>
      )}

      {ratingStatus === "ready" && stars !== null && stars >= 4 && (
        <div className="animate-fade-in-up flex w-full flex-col items-center gap-5">
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Glad to hear it. Would you share that on Google?
          </p>
          {googleButton}
          {feedbackStatus === "sent" ? (
            <p className="text-sm text-zinc-400 dark:text-zinc-500">
              Thanks — we appreciate the feedback.
            </p>
          ) : feedbackOpen ? (
            feedbackForm
          ) : (
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="text-sm text-zinc-400 underline underline-offset-4 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
            >
              Or send us private feedback
            </button>
          )}
        </div>
      )}

      {ratingStatus === "ready" && stars !== null && stars <= 3 && (
        <div className="animate-fade-in-up flex w-full flex-col items-center gap-5">
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Sorry it wasn&apos;t better. Tell us what happened?
          </p>
          {feedbackStatus === "sent" ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Thanks — we&apos;ve got it and will follow up.
            </p>
          ) : (
            feedbackForm
          )}
          <p className="text-sm text-zinc-400 dark:text-zinc-500">
            You can also{" "}
            <a
              href={googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleGoogleClick}
              className="underline underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-300"
            >
              leave a public Google review
            </a>
            .
          </p>
        </div>
      )}
    </Card>
  );
}
