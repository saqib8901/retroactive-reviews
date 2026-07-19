import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { AppHeader } from "@/components/AppHeader";
import { StatsOverview } from "@/components/StatsOverview";
import { FeedbackInbox } from "@/components/FeedbackInbox";
import { QrSection } from "@/components/QrSection";
import { SendRequestsForm } from "@/components/SendRequestsForm";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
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

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [totalRatings, ratingsThisMonth, distributionRows, avgResult, googleClicks, feedback] =
    await Promise.all([
      prisma.rating.count({ where: { businessId: business.id } }),
      prisma.rating.count({
        where: { businessId: business.id, createdAt: { gte: startOfMonth } },
      }),
      prisma.rating.groupBy({
        by: ["stars"],
        where: { businessId: business.id },
        _count: { _all: true },
      }),
      prisma.rating.aggregate({
        where: { businessId: business.id },
        _avg: { stars: true },
      }),
      prisma.googleClick.count({ where: { businessId: business.id } }),
      prisma.feedback.findMany({
        where: { businessId: business.id },
        include: { rating: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>;
  for (const row of distributionRows) {
    distribution[row.stars as 1 | 2 | 3 | 4 | 5] = row._count._all;
  }

  return (
    <div className="min-h-screen">
      <AppHeader title={business.name} backHref="/admin" backLabel="All businesses" />
      <main className="animate-fade-in-up mx-auto flex max-w-2xl flex-col gap-10 px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {business.name}
          </h1>
          <a
            href={`/${business.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "link", size: "sm" }))}
          >
            View rating page ↗
          </a>
        </div>
        <StatsOverview
          totalRatings={totalRatings}
          ratingsThisMonth={ratingsThisMonth}
          averageRating={avgResult._avg.stars}
          distribution={distribution}
          googleClicks={googleClicks}
        />
        <QrSection slug={slug} />
        <SendRequestsForm slug={slug} />
        <FeedbackInbox slug={slug} feedback={feedback} />
      </main>
    </div>
  );
}
