import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function GET(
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

  const url = new URL(request.url);
  const format = url.searchParams.get("format") === "svg" ? "svg" : "png";
  const download = url.searchParams.get("download") === "1";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const targetUrl = `${appUrl}/${business.slug}`;

  const headers = new Headers();
  if (download) {
    headers.set("Content-Disposition", `attachment; filename="${business.slug}-qr.${format}"`);
  }

  if (format === "svg") {
    const svg = await QRCode.toString(targetUrl, { type: "svg", margin: 1, width: 512 });
    headers.set("Content-Type", "image/svg+xml");
    return new NextResponse(svg, { headers });
  }

  const png = await QRCode.toBuffer(targetUrl, { type: "png", margin: 1, width: 512 });
  headers.set("Content-Type", "image/png");
  return new NextResponse(new Uint8Array(png), { headers });
}
