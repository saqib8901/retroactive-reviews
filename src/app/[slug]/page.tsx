import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RatingWidget } from "@/components/RatingWidget";

export const dynamic = "force-dynamic";

export default async function BusinessRatingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const business = await prisma.business.findUnique({ where: { slug } });

  if (!business) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-4 py-16">
      <div className="flex flex-col items-center gap-3 text-center">
        {business.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary per-business logo URL, not a static asset
          <img src={business.logoUrl} alt={business.name} className="h-16 w-auto" />
        )}
        <h1 className="text-2xl font-semibold text-zinc-900">{business.name}</h1>
      </div>
      <RatingWidget
        businessSlug={business.slug}
        googleReviewUrl={business.googleReviewUrl}
        brandColor={business.brandColor ?? "#111827"}
      />
    </div>
  );
}
