import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { PrintButton } from "@/components/PrintButton";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const business = await prisma.business.findUnique({ where: { slug } });
  if (!business) {
    notFound();
  }

  const cookieStore = await cookies();
  const authenticated = isValidSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!authenticated) {
    return <LoginForm heading={`${business.name} dashboard`} />;
  }

  const brandColor = business.brandColor ?? "#111827";

  return (
    <div className="flex min-h-screen flex-col items-center gap-8 bg-zinc-100 px-4 py-12 print:bg-white print:py-0 dark:bg-zinc-950 print:dark:bg-white">
      <Link
        href={`/dashboard/${slug}`}
        className={cn(buttonVariants({ variant: "link", size: "sm" }), "self-start print:hidden")}
      >
        ← Back to dashboard
      </Link>
      <div
        style={{ borderColor: brandColor }}
        className="flex w-full max-w-sm flex-col items-center gap-6 rounded-2xl border-4 bg-white p-10 text-center shadow-sm print:w-[4in] print:shadow-none"
      >
        {business.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary per-business logo URL
          <img src={business.logoUrl} alt={business.name} className="h-16 w-auto" />
        )}
        <h1 className="text-2xl font-semibold text-zinc-900">{business.name}</h1>
        <p className="text-lg text-zinc-700">Enjoyed your visit?</p>
        <p className="text-base text-zinc-500">Scan below to tell us about it.</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- server-generated QR image */}
        <img
          src={`/api/business/${slug}/qr?format=svg`}
          alt="QR code linking to the rating page"
          className="h-56 w-56"
        />
        <p className="text-xs text-zinc-400">Powered by RetroActive Reviews</p>
      </div>
      <PrintButton />
    </div>
  );
}
