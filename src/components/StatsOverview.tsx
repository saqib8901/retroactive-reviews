import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

type Distribution = Record<1 | 2 | 3 | 4 | 5, number>;

type Props = {
  totalRatings: number;
  ratingsThisMonth: number;
  averageRating: number | null;
  distribution: Distribution;
  googleClicks: number;
};

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Card variant="glass-solid" className="flex flex-col gap-1.5">
      <span className="text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        {value}
      </span>
    </Card>
  );
}

export function StatsOverview({
  totalRatings,
  ratingsThisMonth,
  averageRating,
  distribution,
  googleClicks,
}: Props) {
  const maxCount = Math.max(1, ...Object.values(distribution));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total ratings" value={String(totalRatings)} />
        <StatTile label="This month" value={String(ratingsThisMonth)} />
        <StatTile
          label="Average rating"
          value={averageRating === null ? "—" : averageRating.toFixed(1)}
        />
        <StatTile label="Google clicks" value={String(googleClicks)} />
      </div>

      <div className="flex flex-col gap-2">
        <SectionHeading>Star distribution</SectionHeading>
        <div className="flex flex-col gap-2">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = distribution[star];
            const widthPct = (count / maxCount) * 100;
            return (
              <div key={star} className="flex items-center gap-3">
                <span className="w-6 shrink-0 text-sm text-zinc-500 dark:text-zinc-400">
                  {star}★
                </span>
                <div className="h-4 flex-1 overflow-hidden rounded-sm bg-zinc-100 dark:bg-zinc-900">
                  <div
                    title={`${count} rating${count === 1 ? "" : "s"}`}
                    className="h-full rounded-sm bg-[var(--chart-series-1)] transition-[width]"
                    style={{ width: count === 0 ? 0 : `${widthPct}%` }}
                  />
                </div>
                <span className="w-6 shrink-0 text-right text-sm text-zinc-500 dark:text-zinc-400">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
