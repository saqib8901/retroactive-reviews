export function QrSection({ slug }: { slug: string }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm text-zinc-500 dark:text-zinc-400">QR code</h2>
      <div className="flex items-center gap-6 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        {/* eslint-disable-next-line @next/next/no-img-element -- server-generated QR image, not a static asset */}
        <img
          src={`/api/business/${slug}/qr?format=svg`}
          alt="QR code linking to the rating page"
          className="h-28 w-28 shrink-0"
        />
        <div className="flex flex-col gap-2 text-sm">
          <a
            href={`/api/business/${slug}/qr?format=png&download=1`}
            className="text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
          >
            Download PNG
          </a>
          <a
            href={`/api/business/${slug}/qr?format=svg&download=1`}
            className="text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
          >
            Download SVG
          </a>
          <a
            href={`/dashboard/${slug}/card`}
            className="text-zinc-700 underline underline-offset-2 dark:text-zinc-300"
          >
            Printable front-desk card
          </a>
        </div>
      </div>
    </div>
  );
}
