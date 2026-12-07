import type { Metadata } from "next";
import Link from "next/link";
import { revokeCustomerSessions, revokeGrant } from "@/app/actions";
import { adminFetch, fmtDate, fmtGb, getAdmin } from "@/lib/session";
import { FreeBadge, PlanBadge, StatusBadge } from "../../badges";
import type { AuditEvent, Grant, Meter } from "../../types";
import { AccountForm } from "./account-form";
import { GrantForm } from "./grant-form";

export const metadata: Metadata = { title: "Customer" };

type Detail = {
  user: { id: string; name: string; email: string; role: string; status: string; createdAt: string; lastLoginAt: string | null };
  summary: {
    workspace: { id: string; name: string; slug: string; plan: string };
    entitlements: { storageGb: number; transferGb: number; projectLimit: number; buildMinutes: number; complimentary: boolean };
    usage: { storage: Meter; transfer: Meter; projects: Meter; buildMinutes: Meter };
    grant: { id: string; label: string; expiresAt: string | null } | null;
    addons?: { key: string; name: string; qty: number }[];
  } | null;
  projects: { id: string; name: string; slug: string; framework: string; status: string; createdAt: string }[];
  grants: Grant[];
  events: AuditEvent[];
};

function Bar({ label, m, fmt }: { label: string; m: Meter; fmt: (n: number) => string }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="text-slate-500">{fmt(m.used)} / {fmt(m.limit)}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${m.percent >= 85 ? "from-rose-500 to-amber-400" : "from-blue-500 to-teal-400"}`}
          style={{ width: `${Math.max(m.percent, 1.5)}%` }}
        />
      </div>
    </div>
  );
}

export default async function UserDetail({ params }: PageProps<"/users/[id]">) {
  const { id } = await params;
  const [admin, d] = await Promise.all([getAdmin(), adminFetch<Detail>(`/api/admin/users/${encodeURIComponent(id)}`)]);
  const s = d.summary;

  return (
    <div className="space-y-6">
      <Link href="/users" className="text-sm text-slate-400 hover:text-white">← All customers</Link>

      <div className="card flex flex-wrap items-center gap-5 p-6">
        <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 text-xl font-bold text-slate-950">
          {d.user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-white">{d.user.name}</h1>
            <StatusBadge status={d.user.status} />
            {s && <PlanBadge plan={s.workspace.plan} />}
            {s?.grant && <FreeBadge label={s.grant.label} />}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            {d.user.email} · joined {fmtDate(d.user.createdAt)} · last sign-in {fmtDate(d.user.lastLoginAt, true)}
          </p>
        </div>
      </div>

      {s && (
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <section className="card overflow-hidden">
              <div className="border-b border-amber-300/20 bg-gradient-to-r from-amber-400/15 to-transparent px-6 py-5">
                <h2 className="text-lg font-semibold text-amber-100">Give free capacity</h2>
                <p className="mt-0.5 text-sm text-amber-100/60">
                  Choose how much free capacity {d.user.name} gets. Only this customer receives it — they are not charged.
                </p>
              </div>
              <div className="p-6">
                <GrantForm userId={d.user.id} userName={d.user.name} />
              </div>
            </section>

            <section className="card p-6">
              <h2 className="font-semibold text-white">Free capacity history</h2>
              {d.grants.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No free capacity granted yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {d.grants.map((g) => (
                    <li key={g.id} className={`rounded-xl border p-4 ${g.active ? "border-amber-300/30 bg-amber-400/5" : "border-line opacity-70"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{g.label}</span>
                          <StatusBadge status={g.active ? "ACTIVE" : g.revokedAt ? "REVOKED" : "EXPIRED"} />
                        </div>
                        {g.active && (
                          <form action={revokeGrant}>
                            <input type="hidden" name="grantId" value={g.id} />
                            <button className="btn-danger h-8 px-3 text-xs">Revoke</button>
                          </form>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-slate-300">
                        {fmtGb(g.storageGb)} storage · {fmtGb(g.transferGb)} transfer · {g.projectLimit} projects · {g.buildMinutes.toLocaleString()} build min
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        “{g.reason}” — by {g.grantedBy.name} on {fmtDate(g.createdAt)} · expires {g.expiresAt ? fmtDate(g.expiresAt) : "never"}
                        {g.revokedAt && ` · revoked ${fmtDate(g.revokedAt)}${g.revokedBy ? ` by ${g.revokedBy.name}` : ""}`}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card p-6">
              <h2 className="font-semibold text-white">Projects ({d.projects.length})</h2>
              {d.projects.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No projects.</p>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {d.projects.map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                      <span className="font-medium text-white">{p.name}</span>
                      <span className="font-mono text-xs text-slate-500">{p.framework} · {p.status.toLowerCase()} · {fmtDate(p.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="space-y-6">
            <section className="card space-y-5 p-6">
              <h2 className="font-semibold text-white">Usage this period</h2>
              <Bar label="Storage" m={s.usage.storage} fmt={fmtGb} />
              <Bar label="Transfer" m={s.usage.transfer} fmt={fmtGb} />
              <Bar label="Projects" m={s.usage.projects} fmt={(n) => String(n)} />
              <Bar label="Build minutes" m={s.usage.buildMinutes} fmt={(n) => n.toLocaleString()} />
            </section>

            <section className="card p-6">
              <h2 className="font-semibold text-white">Account</h2>
              <p className="mb-5 mt-1 text-xs text-slate-500">Workspace <span className="font-mono">{s.workspace.slug}</span></p>
              <AccountForm userId={d.user.id} plan={s.workspace.plan} addons={s.addons ?? []} status={d.user.status} role={d.user.role} isSelf={d.user.id === admin.id} />
              {d.user.id !== admin.id && (
                <form action={revokeCustomerSessions} className="mt-5 border-t border-line pt-5">
                  <input type="hidden" name="userId" value={d.user.id} />
                  <button className="btn-ghost h-10 w-full">Sign this customer out everywhere</button>
                </form>
              )}
            </section>

            <section className="card p-6">
              <h2 className="font-semibold text-white">Recent activity</h2>
              <ul className="mt-4 space-y-3">
                {d.events.length === 0 && <li className="text-sm text-slate-500">No activity.</li>}
                {d.events.map((e) => (
                  <li key={e.id} className="text-sm">
                    <p className="font-mono text-xs text-teal-300">{e.action}</p>
                    <p className="text-xs text-slate-500">{e.actor?.name ?? "system"} · {fmtDate(e.createdAt, true)}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
