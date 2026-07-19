import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RatingWidget } from "@/components/RatingWidget";
import { AuroraBackground } from "@/components/ui/aurora-background";

export const dynamic = "force-dynamic";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function BusinessRatingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ rid?: string }>;
}) {
  const { slug } = await params;
  const business = await prisma.business.findUnique({ where: { slug } });

  if (!business) {
    notFound();
  }

  const { rid } = await searchParams;
  if (rid && UUID_PATTERN.test(rid)) {
    // Records that the recipient opened the link — not what they rated. Ratings stay anonymous.
    await prisma.reviewRequest
      .updateMany({
        where: { id: rid, businessId: business.id, clickedAt: null },
        data: { clickedAt: new Date() },
      })
      .catch(() => {});
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-10 overflow-hidden px-4 py-16">
      <AuroraBackground variant="subtle" />
      <div className="flex flex-col items-center gap-4 text-center">
        {business.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary per-business logo URL, not a static asset
          <img src={business.logoUrl} alt={business.name} className="h-16 w-auto" />
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {business.name}
        </h1>
      </div>
      <RatingWidget
        businessSlug={business.slug}
        googleReviewUrl={business.googleReviewUrl}
        brandColor={business.brandColor ?? "#111827"}
      />
    </div>
  );
}
