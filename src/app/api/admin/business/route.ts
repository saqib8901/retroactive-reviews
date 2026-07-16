import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { SLUG_PATTERN, validateBusinessFields } from "@/lib/businessValidation";
import { Prisma } from "@/generated/prisma/client";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const authenticated = isValidSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const slug = (body as Record<string, unknown> | null)?.slug;

  if (typeof slug !== "string" || !SLUG_PATTERN.test(slug)) {
    return NextResponse.json(
      { error: "Slug must be lowercase letters, numbers, and hyphens." },
      { status: 400 }
    );
  }

  const validated = validateBusinessFields(body);
  if ("error" in validated) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const business = await prisma.business.create({
      data: { slug, ...validated.data },
    });
    return NextResponse.json({ slug: business.slug });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That slug is already taken." }, { status: 409 });
    }
    throw error;
  }
}
