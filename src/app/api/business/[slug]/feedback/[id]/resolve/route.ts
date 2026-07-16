import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  const cookieStore = await cookies();
  const authenticated = isValidSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug, id } = await params;

  const feedback = await prisma.feedback.findUnique({
    where: { id },
    include: { business: true },
  });
  if (!feedback || feedback.business.slug !== slug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.feedback.update({
    where: { id },
    data: { isResolved: true },
  });

  return NextResponse.json({ ok: true });
}
