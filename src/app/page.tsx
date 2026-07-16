import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getDbStatus() {
  try {
    const businessCount = await prisma.business.count();
    return { connected: true as const, businessCount };
  } catch {
    return { connected: false as const, businessCount: null };
  }
}

export default async function Home() {
  const dbStatus = await getDbStatus();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-50 font-sans dark:bg-black">
      <h1 className="text-4xl font-semibold tracking-tight text-black dark:text-zinc-50">
        RetroActive Reviews
      </h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">
        {dbStatus.connected
          ? `Connected to Postgres — ${dbStatus.businessCount} business(es) registered.`
          : "Database not connected."}
      </p>
    </div>
  );
}
