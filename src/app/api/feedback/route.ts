import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

  const rating = await prisma.rating.findUnique({ where: { id: ratingId } });
  if (!rating) {
    return NextResponse.json({ error: "Rating not found" }, { status: 404 });
  }

  await prisma.feedback.create({
    data: {
      businessId: rating.businessId,
      ratingId: rating.id,
      comment: comment.trim().slice(0, 2000),
    },
  });

  // Stored for the owner's dashboard; email notification lands in M2.
  return NextResponse.json({ ok: true });
}
