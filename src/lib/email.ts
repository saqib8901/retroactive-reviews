import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// Resend's shared sandbox sender — works without a verified domain.
// Swap for a verified "noreply@retroactive.app"-style address before real client traffic.
const FROM_ADDRESS = "RetroActive Reviews <onboarding@resend.dev>";

type FeedbackNotification = {
  businessName: string;
  businessSlug: string;
  ownerEmail: string;
  stars: number;
  comment: string;
};

export async function sendFeedbackNotification({
  businessName,
  businessSlug,
  ownerEmail,
  stars,
  comment,
}: FeedbackNotification) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const dashboardUrl = `${appUrl}/dashboard/${businessSlug}`;

  // The Resend SDK resolves with { data, error } rather than throwing on API errors.
  const { error } = await resend.emails.send({
    from: FROM_ADDRESS,
    to: ownerEmail,
    subject: `New ${stars}-star feedback for ${businessName}`,
    text: [
      `Rating: ${stars} star${stars === 1 ? "" : "s"}`,
      "",
      comment,
      "",
      `View your dashboard: ${dashboardUrl}`,
    ].join("\n"),
  });

  if (error) {
    throw new Error(`Resend error (${error.name}): ${error.message}`);
  }
}

export async function sendReviewRequestEmail(to: string, businessName: string, ratingUrl: string) {
  const { error } = await resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: `How was your visit to ${businessName}?`,
    text: [
      `Hi! ${businessName} would love to hear about your recent visit.`,
      "",
      `Tap here to rate your experience: ${ratingUrl}`,
    ].join("\n"),
  });

  if (error) {
    throw new Error(`Resend error (${error.name}): ${error.message}`);
  }
}
