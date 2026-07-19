import Link from "next/link";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  {
    number: "01",
    title: "Scan",
    body: "A customer taps a link or scans a QR code at checkout — no app, no account, no typing.",
  },
  {
    number: "02",
    title: "Rate",
    body: "One tap on a star is the whole interaction. Nothing to fill out, nothing to think about.",
  },
  {
    number: "03",
    title: "Route",
    body: "Happy customers get a one-tap path to Google. Unhappy ones get a private line to the owner — and the Google link stays visible either way.",
  },
];

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <AuroraBackground variant="full" />

      <header className="flex items-center justify-between px-6 py-6 sm:px-10">
        <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          RetroActive
        </span>
        <Link href="/admin" className={cn(buttonVariants({ variant: "link", size: "sm" }))}>
          Operator login
        </Link>
      </header>

      <main className="animate-fade-in-up flex flex-1 flex-col items-center px-6 pt-16 pb-24 sm:pt-24">
        <div className="flex max-w-2xl flex-col items-center gap-6 text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-6xl dark:text-zinc-50">
            Turn happy customers into Google reviews.
          </h1>
          <p className="max-w-lg text-lg text-balance text-zinc-700 dark:text-zinc-300">
            A one-tap rating funnel for local businesses. Catch unhappy visits
            privately, before they turn into a public review — never by
            hiding the review link, always by making the happy path faster.
          </p>
        </div>

        <div className="mt-20 grid w-full max-w-4xl gap-6 sm:grid-cols-3">
          {steps.map((step) => (
            <Card
              key={step.number}
              variant="glass"
              interactive
              className="flex flex-col gap-2 text-left"
            >
              <span className="text-sm font-semibold text-[var(--aurora-blue-solid)] dark:text-[var(--aurora-cyan)]">
                {step.number}
              </span>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {step.title}
              </h2>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{step.body}</p>
            </Card>
          ))}
        </div>
      </main>

      <footer className="border-t border-zinc-200/60 px-6 py-6 text-center text-xs text-zinc-500 sm:px-10 dark:border-zinc-800/60 dark:text-zinc-500">
        RetroActive Reviews never writes or posts reviews on a customer&apos;s behalf.
      </footer>
    </div>
  );
}
