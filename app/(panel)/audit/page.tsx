import type { Metadata } from "next";
import { adminFetch, fmtDate } from "@/lib/session";
import type { AuditEvent } from "../types";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditPage() {
  const { events } = await adminFetch<{ events: AuditEvent[] }>("/api/admin/audit");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Audit log</h1>
        <p className="mt-1 text-sm text-slate-400">The latest 200 security and administrative events.</p>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-medium">When</th>
                <th className="px-5 py-3.5 font-medium">Actor</th>
                <th className="px-5 py-3.5 font-medium">Action</th>
                <th className="px-5 py-3.5 font-medium">Target</th>
                <th className="px-5 py-3.5 font-medium">Workspace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.length === 0 && <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">No events.</td></tr>}
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-400">{fmtDate(e.createdAt, true)}</td>
                  <td className="px-5 py-3 text-slate-200">{e.actor?.name ?? "system"}</td>
                  <td className="px-5 py-3">
                    <span className={`font-mono text-xs ${e.action.startsWith("admin.") ? "text-amber-300" : "text-teal-300"}`}>{e.action}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-400">{e.target ?? "—"}</td>
                  <td className="px-5 py-3 text-slate-500">{e.workspace?.name ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
