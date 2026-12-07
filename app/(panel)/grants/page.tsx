import type { Metadata } from "next";
import Link from "next/link";
import { revokeGrant } from "@/app/actions";
import { adminFetch, fmtDate, fmtGb } from "@/lib/session";
import { StatusBadge } from "../badges";
import type { Grant } from "../types";

export const metadata: Metadata = { title: "Free capacity" };

export default async function GrantsPage() {
  const { grants } = await adminFetch<{ grants: Grant[] }>("/api/admin/grants");
  const active = grants.filter((g) => g.active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Free capacity</h1>
          <p className="mt-1 text-sm text-slate-400">
            {active.length} customer{active.length === 1 ? "" : "s"} currently have free capacity. To give free capacity, open a customer.
          </p>
        </div>
        <Link href="/users" className="btn-primary">Choose a customer</Link>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-medium">Customer</th>
                <th className="px-5 py-3.5 font-medium">Package</th>
                <th className="px-5 py-3.5 font-medium">Capacity</th>
                <th className="px-5 py-3.5 font-medium">Reason</th>
                <th className="px-5 py-3.5 font-medium">Expires</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {grants.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">No free capacity granted yet.</td></tr>
              )}
              {grants.map((g) => (
                <tr key={g.id} className={g.active ? "" : "opacity-60"}>
                  <td className="px-5 py-4">
                    {g.workspace && (
                      <Link href={`/users/${g.workspace.owner.id}`} className="hover:underline">
                        <p className="font-medium text-white">{g.workspace.owner.name}</p>
                        <p className="text-xs text-slate-500">{g.workspace.owner.email}</p>
                      </Link>
                    )}
                  </td>
                  <td className="px-5 py-4 font-semibold text-amber-200">{g.label}</td>
                  <td className="px-5 py-4 text-slate-300">
                    {fmtGb(g.storageGb)} · {fmtGb(g.transferGb)}/mo · {g.projectLimit} proj
                  </td>
                  <td className="max-w-56 truncate px-5 py-4 text-slate-400" title={g.reason}>{g.reason}</td>
                  <td className="px-5 py-4 text-slate-400">{g.expiresAt ? fmtDate(g.expiresAt) : "Never"}</td>
                  <td className="px-5 py-4"><StatusBadge status={g.active ? "ACTIVE" : g.revokedAt ? "REVOKED" : "EXPIRED"} /></td>
                  <td className="px-5 py-4 text-right">
                    {g.active && (
                      <form action={revokeGrant}>
                        <input type="hidden" name="grantId" value={g.id} />
                        <button className="btn-danger h-8 px-3 text-xs">Revoke</button>
                      </form>
                    )}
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
