export function QrSection({ slug }: { slug: string }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm text-zinc-500 dark:text-zinc-400">QR code</h2>
      <div className="flex items-center gap-6 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <div className="shrink-0 rounded-lg bg-white p-2 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element -- server-generated QR image, not a static asset */}
          <img
            src={`/api/business/${slug}/qr?format=svg`}
            alt="QR code linking to the rating page"
            className="h-24 w-24"
          />
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <a
            href={`/api/business/${slug}/qr?format=png&download=1`}
            className="text-zinc-700 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
          >
            Download PNG
          </a>
          <a
            href={`/api/business/${slug}/qr?format=svg&download=1`}
            className="text-zinc-700 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
          >
            Download SVG
          </a>
          <a
            href={`/dashboard/${slug}/card`}
            className="text-zinc-700 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
          >
            Printable front-desk card
          </a>
        </div>
      </div>
    </div>
  );
}
