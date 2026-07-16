import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { sendReviewRequestSms } from "@/lib/sms";
import { sendReviewRequestEmail } from "@/lib/email";
import { parseContact } from "@/lib/contactParsing";

const MAX_CONTACTS = 200;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const cookieStore = await cookies();
  const authenticated = isValidSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  const business = await prisma.business.findUnique({ where: { slug } });
  if (!business) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const contacts = (body as Record<string, unknown> | null)?.contacts;
  if (!Array.isArray(contacts) || contacts.length === 0) {
    return NextResponse.json({ error: "No contacts provided." }, { status: 400 });
  }
  if (contacts.length > MAX_CONTACTS) {
    return NextResponse.json(
      { error: `Too many contacts (max ${MAX_CONTACTS} per batch).` },
      { status: 400 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const ratingUrl = `${appUrl}/${business.slug}`;
  const smsBody = `Hi! ${business.name} would love your feedback. Rate your visit: ${ratingUrl}`;

  const parsed = contacts
    .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
    .map((c) => parseContact(c));

  const results = await Promise.allSettled(
    parsed.map(async (contact) => {
      if (contact.channel === "invalid") {
        throw new Error("Doesn't look like a valid phone number or email.");
      }
      if (contact.channel === "sms") {
        await sendReviewRequestSms(contact.value, smsBody);
      } else {
        await sendReviewRequestEmail(contact.value, business.name, ratingUrl);
      }
      await prisma.reviewRequest.create({
        data: { businessId: business.id, channel: contact.channel, contact: contact.value },
      });
    })
  );

  const sent: string[] = [];
  const failed: { contact: string; error: string }[] = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      sent.push(parsed[i].raw);
    } else {
      const reason = result.reason;
      failed.push({
        contact: parsed[i].raw,
        error: reason instanceof Error ? reason.message : "Failed to send.",
      });
    }
  });

  return NextResponse.json({ sent, failed });
}
