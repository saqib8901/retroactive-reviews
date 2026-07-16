import { cookies } from "next/headers";
import { isValidSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { AppHeader } from "@/components/AppHeader";
import { BusinessForm } from "@/components/BusinessForm";

export const dynamic = "force-dynamic";

export default async function NewBusinessPage() {
  const cookieStore = await cookies();
  const authenticated = isValidSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!authenticated) {
    return <LoginForm heading="RetroActive admin" />;
  }

  return (
    <div className="min-h-screen">
      <AppHeader title="Add business" backHref="/admin" backLabel="All businesses" />
      <main className="animate-fade-in-up mx-auto flex max-w-md flex-col gap-6 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Add business
        </h1>
        <BusinessForm mode="create" />
      </main>
    </div>
  );
}
