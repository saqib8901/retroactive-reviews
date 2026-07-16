import { cookies } from "next/headers";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const authenticated = isValidSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!authenticated) {
    return <LoginForm heading="RetroActive admin" />;
  }

  const businesses = await prisma.business.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Businesses</h1>
        <Link
          href="/admin/new"
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-50 dark:text-zinc-900"
        >
          Add business
        </Link>
      </div>

      {businesses.length === 0 && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No businesses yet.</p>
      )}

      <div className="flex flex-col gap-3">
        {businesses.map((business) => (
          <div
            key={business.id}
            className="flex items-center justify-between rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                {business.name}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">/{business.slug}</p>
            </div>
            <div className="flex gap-4 text-sm">
              <Link
                href={`/dashboard/${business.slug}`}
                className="text-zinc-600 underline underline-offset-2 dark:text-zinc-400"
              >
                Dashboard
              </Link>
              <Link
                href={`/admin/${business.slug}/edit`}
                className="text-zinc-600 underline underline-offset-2 dark:text-zinc-400"
              >
                Edit
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
