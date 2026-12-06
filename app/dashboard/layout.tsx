import { redirect } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { loadCounts } from "@/lib/data";
import { SideNav } from "@/components/layout/nav";
import { SignOutButton } from "@/components/layout/sign-out";
import { ClearAllButton } from "@/components/forms/clear-all";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const counts = await loadCounts(session.user.id);

  const initial = (session.user.name ?? "").charAt(0).toUpperCase() || "U";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 flex-col border-r border-slate-800 bg-slate-900 md:flex">
        <div className="flex h-16 items-center gap-2 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
            </svg>
          </span>
          <Link href="/dashboard" className="text-lg font-semibold text-white">
            NanoInvest
          </Link>
        </div>
        <div className="mt-4">
          <SideNav />
        </div>
        <div className="mt-auto border-t border-slate-800 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-semibold text-emerald-300">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {session.user.name ?? "Investidor"}
              </p>
              <p className="truncate text-xs text-slate-400">{session.user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900 md:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
              </svg>
            </span>
            NanoInvest
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:block">{session.user.email}</span>
            <ClearAllButton counts={counts} />
            <SignOutButton />
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
