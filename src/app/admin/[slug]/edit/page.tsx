import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { BusinessForm } from "@/components/BusinessForm";

export const dynamic = "force-dynamic";

export default async function EditBusinessPage({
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
    return <LoginForm heading="RetroActive admin" />;
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Edit {business.name}
      </h1>
      <BusinessForm
        mode="edit"
        initialValues={{
          name: business.name,
          slug: business.slug,
          googleReviewUrl: business.googleReviewUrl,
          logoUrl: business.logoUrl ?? "",
          brandColor: business.brandColor ?? "",
          ownerEmail: business.ownerEmail,
        }}
      />
    </div>
  );
}
