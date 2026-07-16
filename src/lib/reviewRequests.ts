import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { sendReviewRequestSms } from "@/lib/sms";
import { sendReviewRequestEmail } from "@/lib/email";

export function ratingUrlFor(slug: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${appUrl}/${slug}`;
}

export function trackedRatingUrlFor(slug: string, requestId: string): string {
  return `${ratingUrlFor(slug)}?rid=${requestId}`;
}

type Channel = "sms" | "email";

export async function sendInitialReviewRequest({
  businessId,
  businessName,
  businessSlug,
  channel,
  contact,
}: {
  businessId: string;
  businessName: string;
  businessSlug: string;
  channel: Channel;
  contact: string;
}): Promise<void> {
  const requestId = randomUUID();
  const trackedUrl = trackedRatingUrlFor(businessSlug, requestId);

  if (channel === "sms") {
    await sendReviewRequestSms(
      contact,
      `Hi! ${businessName} would love your feedback. Rate your visit: ${trackedUrl}`
    );
  } else {
    await sendReviewRequestEmail(contact, businessName, trackedUrl);
  }

  await prisma.reviewRequest.create({
    data: { id: requestId, businessId, channel, contact },
  });
}

export async function sendReminderForReviewRequest({
  requestId,
  businessName,
  businessSlug,
  channel,
  contact,
}: {
  requestId: string;
  businessName: string;
  businessSlug: string;
  channel: Channel;
  contact: string;
}): Promise<void> {
  const trackedUrl = trackedRatingUrlFor(businessSlug, requestId);

  if (channel === "sms") {
    await sendReviewRequestSms(
      contact,
      `Just a reminder — ${businessName} would still love your feedback: ${trackedUrl}`
    );
  } else {
    await sendReviewRequestEmail(contact, businessName, trackedUrl, true);
  }

  await prisma.reviewRequest.update({
    where: { id: requestId },
    data: { remindedAt: new Date() },
  });
}
