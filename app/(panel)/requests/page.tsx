import type { Metadata } from "next";
import Link from "next/link";
import { decideRequest } from "@/app/actions";
import { adminFetch, fmtDate } from "@/lib/session";
import { PlanBadge, StatusBadge } from "../badges";
import { PLAN_PRICE } from "../types";

export const metadata: Metadata = { title: "Plan requests" };

type Req = {
  id: string;
  requestedPlan: string;
  message: string | null;
  status: string;
  createdAt: string;
  decidedAt: string | null;
  workspace: { id: string; name: string; plan: string };
  requestedBy: { id: string; name: string; email: string };
  decidedBy: { name: string } | null;
};

export default async function RequestsPage() {
  const { requests } = await adminFetch<{ requests: Req[] }>("/api/admin/requests");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Plan requests</h1>
        <p className="mt-1 text-sm text-slate-400">
          Confirm the customer&apos;s payment, then approve to activate the paid plan immediately.
        </p>
      </div>

      {requests.length === 0 && <div className="card px-6 py-16 text-center text-slate-500">No plan requests yet.</div>}

      <div className="grid gap-4 lg:grid-cols-2">
        {requests.map((r) => (
          <div key={r.id} className={`card p-5 ${r.status === "PENDING" ? "border-amber-300/30" : ""}`}>
            <div className="flex items-start justify-between gap-3">
              <Link href={`/users/${r.requestedBy.id}`} className="min-w-0 hover:underline">
                <p className="font-semibold text-white">{r.requestedBy.name}</p>
                <p className="truncate text-xs text-slate-500">{r.requestedBy.email}</p>
              </Link>
              <StatusBadge status={r.status} />
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <PlanBadge plan={r.workspace.plan} />
              <span className="text-slate-500">→</span>
              <PlanBadge plan={r.requestedPlan} />
              <span className="ml-auto font-semibold text-emerald-300">${PLAN_PRICE[r.requestedPlan] ?? 0}/mo</span>
            </div>
            {r.message && <p className="mt-3 rounded-lg bg-white/[0.03] p-3 text-sm text-slate-300">“{r.message}”</p>}
            <p className="mt-3 text-xs text-slate-500">
              Requested {fmtDate(r.createdAt, true)}
              {r.decidedBy && ` · ${r.status.toLowerCase()} by ${r.decidedBy.name} ${fmtDate(r.decidedAt, true)}`}
            </p>
            {r.status === "PENDING" && (
              <div className="mt-4 flex gap-2">
                <form action={decideRequest} className="flex-1">
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="decision" value="APPROVED" />
                  <button className="btn-primary w-full">Approve & activate</button>
                </form>
                <form action={decideRequest}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="decision" value="REJECTED" />
                  <button className="btn-danger">Reject</button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
