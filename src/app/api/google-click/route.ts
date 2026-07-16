import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const ratingId = body?.ratingId;

  if (typeof ratingId !== "string") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const rating = await prisma.rating.findUnique({ where: { id: ratingId } });
  if (!rating) {
    return NextResponse.json({ error: "Rating not found" }, { status: 404 });
  }

  await prisma.googleClick.create({
    data: { businessId: rating.businessId, ratingId: rating.id },
  });

  return NextResponse.json({ ok: true });
}
