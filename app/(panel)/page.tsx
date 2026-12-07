import Link from "next/link";
import { adminFetch, fmtGb } from "@/lib/session";
import { PLAN_ORDER, type Stats } from "./types";

export default async function Overview() {
  const s = await adminFetch<Stats>("/api/admin/stats");
  const maxPlan = Math.max(1, ...Object.values(s.planCounts));
  const paying = PLAN_ORDER.filter((p) => p !== "FREE").reduce((n, p) => n + (s.planCounts[p] ?? 0), 0);

  const tiles = [
    { label: "Estimated MRR", value: `$${s.estimatedMrrUsd.toLocaleString()}`, hint: `${paying} paying workspaces`, accent: "from-emerald-400/20" },
    { label: "Customers", value: s.users.toLocaleString(), hint: `${s.suspended} suspended · ${s.admins} admins`, accent: "from-blue-500/20" },
    { label: "Projects", value: s.projects.toLocaleString(), hint: `${s.workspaces} workspaces`, accent: "from-teal-400/20" },
    { label: "Free capacity grants", value: s.activeGrants.toLocaleString(), hint: "active now", accent: "from-amber-400/20" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Platform overview</h1>
          <p className="mt-1 text-sm text-slate-400">Customers, revenue and capacity across STORLYTIC Cloud.</p>
        </div>
        {s.pendingRequests > 0 && (
          <Link href="/requests" className="btn-primary">
            Review {s.pendingRequests} plan request{s.pendingRequests > 1 ? "s" : ""}
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={`card bg-gradient-to-br ${t.accent} to-transparent p-5`}>
            <p className="text-xs uppercase tracking-wider text-slate-400">{t.label}</p>
            <p className="mt-2 text-3xl font-bold text-white">{t.value}</p>
            <p className="mt-1 text-sm text-slate-500">{t.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-semibold text-white">Workspaces by plan</h2>
          <div className="mt-6 space-y-4">
            {PLAN_ORDER.map((p) => {
              const n = s.planCounts[p] ?? 0;
              return (
                <div key={p} className="grid grid-cols-[90px_1fr_40px] items-center gap-3 text-sm">
                  <span className="text-slate-300">{p.charAt(0) + p.slice(1).toLowerCase()}</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400" style={{ width: `${(n / maxPlan) * 100}%` }} />
                  </div>
                  <span className="text-right font-mono text-slate-400">{n}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-semibold text-white">Capacity in use</h2>
          <p className="mt-1 text-sm text-slate-400">Current billing period, all workspaces.</p>
          <dl className="mt-6 grid grid-cols-3 gap-3">
            {[
              ["Storage", fmtGb(s.usage.storageGb)],
              ["Transfer", fmtGb(s.usage.transferGb)],
              ["Build min", s.usage.buildMinutes.toLocaleString()],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-line bg-white/[0.02] p-4">
                <dt className="text-xs uppercase tracking-wider text-slate-500">{k}</dt>
                <dd className="mt-1.5 text-xl font-semibold text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <Link href="/users" className="btn-ghost mt-6">Manage customers →</Link>
        </section>
      </div>
    </div>
  );
}
