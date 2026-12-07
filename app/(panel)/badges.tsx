export function PlanBadge({ plan }: { plan: string }) {
  const tone: Record<string, string> = {
    FREE: "bg-slate-400/10 text-slate-300 ring-slate-400/25",
    STARTER: "bg-sky-400/10 text-sky-300 ring-sky-400/25",
    GROWTH: "bg-blue-400/10 text-blue-300 ring-blue-400/25",
    PRO: "bg-violet-400/10 text-violet-300 ring-violet-400/25",
    BUSINESS: "bg-teal-400/10 text-teal-300 ring-teal-400/25",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${tone[plan] ?? tone.FREE}`}>{plan}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "ACTIVE" || status === "APPROVED"
      ? "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25"
      : status === "PENDING"
        ? "bg-amber-400/10 text-amber-300 ring-amber-400/25"
        : "bg-rose-400/10 text-rose-300 ring-rose-400/25";
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${tone}`}>{status.toLowerCase()}</span>;
}

export function FreeBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-200 ring-1 ring-amber-300/30">
      FREE · {label}
    </span>
  );
}
