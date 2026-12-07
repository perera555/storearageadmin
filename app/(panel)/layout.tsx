import { Logo } from "@/components/logo";
import { IconLogout } from "@/components/icons";
import { logout } from "@/app/actions";
import { adminFetch, getAdmin } from "@/lib/session";
import { PanelNav } from "./nav";
import type { Stats } from "./types";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  const stats = await adminFetch<Stats>("/api/admin/stats");

  return (
    <div className="bg-aurora min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 z-20 flex flex-col gap-6 border-b border-line bg-ink/85 p-4 backdrop-blur lg:h-screen lg:border-b-0 lg:border-r lg:p-5">
        <Logo href="/" />
        <PanelNav pending={stats.pendingRequests} />
        <div className="mt-auto hidden items-center gap-3 rounded-xl border border-line p-3 lg:flex">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-xs font-bold text-slate-950">
            {admin.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{admin.name}</p>
            <p className="truncate text-xs text-slate-500">{admin.email}</p>
          </div>
          <form action={logout}>
            <button className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" title="Sign out" aria-label="Sign out">
              <IconLogout />
            </button>
          </form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-7xl px-5 py-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
