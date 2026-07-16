import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendFeedbackNotification } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const ratingId = body?.ratingId;
  const comment = body?.comment;

  if (
    typeof ratingId !== "string" ||
    typeof comment !== "string" ||
    comment.trim().length === 0
  ) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const rating = await prisma.rating.findUnique({
    where: { id: ratingId },
    include: { business: true },
  });
  if (!rating) {
    return NextResponse.json({ error: "Rating not found" }, { status: 404 });
  }

  const trimmedComment = comment.trim().slice(0, 2000);

  await prisma.feedback.create({
    data: {
      businessId: rating.businessId,
      ratingId: rating.id,
      comment: trimmedComment,
    },
  });

  // Feedback is already stored above; a failed email must not fail the request.
  try {
    await sendFeedbackNotification({
      businessName: rating.business.name,
      businessSlug: rating.business.slug,
      ownerEmail: rating.business.ownerEmail,
      stars: rating.stars,
      comment: trimmedComment,
    });
  } catch (error) {
    console.error("Failed to send feedback notification email:", error);
  }

  return NextResponse.json({ ok: true });
}
