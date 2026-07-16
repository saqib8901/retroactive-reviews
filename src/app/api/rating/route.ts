import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const businessSlug = body?.businessSlug;
  const stars = body?.stars;

  if (
    typeof businessSlug !== "string" ||
    !Number.isInteger(stars) ||
    stars < 1 ||
    stars > 5
  ) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const business = await prisma.business.findUnique({
    where: { slug: businessSlug },
  });
  if (!business) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  const rating = await prisma.rating.create({
    data: { businessId: business.id, stars },
  });

  return NextResponse.json({ ratingId: rating.id, stars: rating.stars });
}
