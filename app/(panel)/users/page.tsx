import type { Metadata } from "next";
import Link from "next/link";
import { adminFetch, fmtDate, fmtGb } from "@/lib/session";
import { FreeBadge, PlanBadge, StatusBadge } from "../badges";
import type { UserRow } from "../types";

export const metadata: Metadata = { title: "Customers" };

export default async function UsersPage({ searchParams }: PageProps<"/users">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const { users } = await adminFetch<{ users: UserRow[] }>(`/api/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Customers</h1>
          <p className="mt-1 text-sm text-slate-400">Open a customer to change their plan or give them free capacity.</p>
        </div>
        <form className="flex w-full max-w-sm gap-2" action="/users">
          <input name="q" defaultValue={q} placeholder="Search name or email…" className="input" />
          <button className="btn-ghost h-11">Search</button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-medium">Customer</th>
                <th className="px-5 py-3.5 font-medium">Plan</th>
                <th className="px-5 py-3.5 font-medium">Projects</th>
                <th className="px-5 py-3.5 font-medium">Storage used</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Joined</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-500">No customers found.</td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-500/40 to-teal-400/30 text-xs font-bold text-white">
                        {u.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-medium text-white">
                          {u.name}
                          {u.role === "ADMIN" && <span className="text-[10px] font-bold text-amber-300">ADMIN</span>}
                        </p>
                        <p className="truncate text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {u.workspace && <PlanBadge plan={u.workspace.plan} />}
                      {u.workspace?.grant && <FreeBadge label={u.workspace.grant.label} />}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-300">{u.workspace?.projects ?? 0}</td>
                  <td className="px-5 py-4 text-slate-300">{fmtGb((u.workspace?.storageUsedMb ?? 0) / 1024)}</td>
                  <td className="px-5 py-4"><StatusBadge status={u.status} /></td>
                  <td className="px-5 py-4 text-slate-400">{fmtDate(u.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/users/${u.id}`} className="btn-ghost h-8 px-3 text-xs">Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
