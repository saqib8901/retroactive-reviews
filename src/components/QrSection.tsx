import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function QrSection({ slug }: { slug: string }) {
  return (
    <div className="flex flex-col gap-3">
      <SectionHeading>QR code</SectionHeading>
      <Card variant="glass-solid" className="flex items-center gap-6">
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
            className={cn(buttonVariants({ variant: "link", size: "sm" }))}
          >
            Download PNG
          </a>
          <a
            href={`/api/business/${slug}/qr?format=svg&download=1`}
            className={cn(buttonVariants({ variant: "link", size: "sm" }))}
          >
            Download SVG
          </a>
          <a
            href={`/dashboard/${slug}/card`}
            className={cn(buttonVariants({ variant: "link", size: "sm" }))}
          >
            Printable front-desk card
          </a>
        </div>
      </Card>
    </div>
  );
}
