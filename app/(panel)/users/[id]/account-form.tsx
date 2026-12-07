"use client";

import { useActionState } from "react";
import { updateUser } from "@/app/actions";
import { PLAN_ORDER, PLAN_PRICE } from "../../types";

export function AccountForm({
  userId,
  plan,
  addons,
  status,
  role,
  isSelf,
}: {
  userId: string;
  plan: string;
  addons: { key: string; name: string; qty: number }[];
  status: string;
  role: string;
  isSelf: boolean;
}) {
  const [state, action, pending] = useActionState(updateUser, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="userId" value={userId} />
      <div>
        <label className="label" htmlFor="plan">Paid plan</label>
        <select id="plan" name="plan" defaultValue={plan} className="input">
          {PLAN_ORDER.map((p) => (
            <option key={p} value={p}>
              {p.charAt(0) + p.slice(1).toLowerCase()} — ${PLAN_PRICE[p]}/mo
            </option>
          ))}
        </select>
      </div>
      {addons.length > 0 && (
        <div>
          <p className="label">Purchased add-ons (blocks)</p>
          <div className="grid grid-cols-3 gap-2">
            {addons.map((a) => (
              <div key={a.key}>
                <label className="mb-1 block text-[11px] text-slate-500" htmlFor={`addon_${a.key}`}>{a.name}</label>
                <input id={`addon_${a.key}`} name={`addon_${a.key}`} type="number" min={0} max={50} defaultValue={a.qty} className="input" />
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={status} className="input" disabled={isSelf}>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="role">Role</label>
          <select id="role" name="role" defaultValue={role} className="input" disabled={isSelf}>
            <option value="USER">Customer</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>
      {state?.error && <p className="text-sm text-rose-300">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-300">{state.success}</p>}
      <button disabled={pending} className="btn-primary w-full">{pending ? "Saving…" : "Save changes"}</button>
    </form>
  );
}
