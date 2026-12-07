"use client";

import { useActionState, useState } from "react";
import { grantCapacity } from "@/app/actions";

type Quotas = { storageGb: number; transferGb: number; projectLimit: number; buildMinutes: number };

const PRESETS: Record<string, { title: string; desc: string; q: Quotas }> = {
  FULL: { title: "Full capacity", desc: "Largest free allocation", q: { storageGb: 5120, transferGb: 16384, projectLimit: 5000, buildMinutes: 50000 } },
  BUSINESS: { title: "Business", desc: "Same as $99 plan", q: { storageGb: 2560, transferGb: 8192, projectLimit: 2500, buildMinutes: 20000 } },
  PRO: { title: "Pro", desc: "Same as $39 plan", q: { storageGb: 750, transferGb: 3072, projectLimit: 1000, buildMinutes: 8000 } },
  GROWTH: { title: "Growth", desc: "Same as $15 plan", q: { storageGb: 200, transferGb: 1024, projectLimit: 500, buildMinutes: 4000 } },
  CUSTOM: { title: "Custom", desc: "Set your own numbers", q: { storageGb: 100, transferGb: 500, projectLimit: 500, buildMinutes: 2000 } },
};

export function GrantForm({ userId, userName }: { userId: string; userName: string }) {
  const [state, action, pending] = useActionState(grantCapacity, undefined);
  const [label, setLabel] = useState("FULL");
  const [q, setQ] = useState<Quotas>(PRESETS.FULL.q);

  function choose(key: string) {
    setLabel(key);
    setQ(PRESETS[key].q);
  }

  const fields: { key: keyof Quotas; label: string; unit: string }[] = [
    { key: "storageGb", label: "Storage", unit: "GB" },
    { key: "transferGb", label: "Transfer / month", unit: "GB" },
    { key: "projectLimit", label: "Projects", unit: "" },
    { key: "buildMinutes", label: "Build minutes / month", unit: "min" },
  ];

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="label" value={label} />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {Object.entries(PRESETS).map(([key, p]) => (
          <button
            type="button"
            key={key}
            onClick={() => choose(key)}
            className={`rounded-xl border p-3 text-left transition ${
              label === key ? "border-amber-300/60 bg-amber-400/10 ring-2 ring-amber-400/20" : "border-line bg-white/[0.02] hover:border-slate-500/50"
            }`}
          >
            <p className={`text-sm font-semibold ${label === key ? "text-amber-200" : "text-white"}`}>{p.title}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">{p.desc}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={f.key}>{f.label}</label>
            <div className="relative">
              <input
                id={f.key}
                name={f.key}
                type="number"
                min={f.key === "buildMinutes" ? 0 : 1}
                required
                value={q[f.key]}
                onChange={(e) => {
                  setLabel("CUSTOM");
                  setQ({ ...q, [f.key]: Number(e.target.value) });
                }}
                className="input pr-12"
              />
              {f.unit && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500">{f.unit}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <div>
          <label className="label" htmlFor="reason">Reason (internal)</label>
          <input id="reason" name="reason" required minLength={3} maxLength={300} className="input" placeholder="e.g. Design partner, pilot customer, staff" />
        </div>
        <div>
          <label className="label" htmlFor="expiresAt">Expires (optional)</label>
          <input id="expiresAt" name="expiresAt" type="date" className="input" />
        </div>
      </div>

      {state?.error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">{state.error}</p>}
      {state?.success && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-200">{state.success}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">Applies only to {userName}. Replaces any free capacity they already have. Leave expiry empty for no end date.</p>
        <button disabled={pending} className="btn h-11 bg-gradient-to-r from-amber-300 to-amber-500 px-5 text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110">
          {pending ? "Granting…" : "Give free capacity"}
        </button>
      </div>
    </form>
  );
}
