import Link from "next/link";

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
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-6 sm:px-10">
        <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          RetroActive
        </span>
        <Link
          href="/admin"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Operator login
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center px-6 pt-16 pb-24 sm:pt-24">
        <div className="flex max-w-2xl flex-col items-center gap-6 text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Turn happy customers into Google reviews.
          </h1>
          <p className="max-w-lg text-lg text-balance text-zinc-500 dark:text-zinc-400">
            A one-tap rating funnel for local businesses. Catch unhappy visits
            privately, before they turn into a public review — never by
            hiding the review link, always by making the happy path faster.
          </p>
        </div>

        <div className="mt-20 grid w-full max-w-4xl gap-8 sm:grid-cols-3 sm:gap-6">
          {steps.map((step) => (
            <div key={step.number} className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-400 dark:text-zinc-600">
                {step.number}
              </span>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {step.title}
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{step.body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-zinc-200 px-6 py-6 text-center text-xs text-zinc-400 sm:px-10 dark:border-zinc-800 dark:text-zinc-600">
        RetroActive Reviews never writes or posts reviews on a customer&apos;s behalf.
      </footer>
    </div>
  );
}
