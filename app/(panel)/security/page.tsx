import type { Metadata } from "next";
import { adminFetch, fmtDate } from "@/lib/session";
import { revokeAdminSession, signOutAllAdmin } from "@/app/security-actions";
import { MfaManage, MfaSetup, PasswordForm, PinForms } from "./forms";

export const metadata: Metadata = { title: "Security" };

type Mfa = { enabled: boolean; enabledAt: string | null; recoveryCodesLeft: number; hasAdminPin: boolean };
type SessionRow = { id: string; audience: string; lastSeenAt: string; ip: string | null; userAgent: string | null; current: boolean };

export default async function SecurityPage() {
  const [mfa, { sessions }] = await Promise.all([
    adminFetch<Mfa>("/api/auth/mfa"),
    adminFetch<{ sessions: SessionRow[] }>("/api/auth/sessions?audience=admin"),
  ]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Security</h1>
        <p className="mt-1 text-sm text-slate-400">Sign-in methods, two-factor authentication and active sessions for your admin account.</p>
      </div>

      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-white">Two-factor authentication (authenticator app)</h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${mfa.enabled ? "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25" : "bg-amber-400/10 text-amber-300 ring-amber-400/25"}`}>
            {mfa.enabled ? `On · ${mfa.recoveryCodesLeft} recovery codes left` : "Off — recommended"}
          </span>
        </div>
        <p className="mb-5 mt-1 text-sm text-slate-400">
          When on, every sign-in (password or PIN) also asks for a 6-digit code from your phone.
        </p>
        {mfa.enabled ? <MfaManage /> : <MfaSetup />}
      </section>

      <section className="card p-6">
        <h2 className="font-semibold text-white">Sign-in PIN</h2>
        <p className="mb-5 mt-1 text-sm text-slate-400">
          {mfa.hasAdminPin ? "A PIN is set. You can sign in with email + PIN instead of your password." : "No PIN set. Set one to use the PIN section of the sign-in page."} After 10
          wrong PINs in 24 hours, PIN sign-in is paused for the day (password sign-in still works).
        </p>
        <PinForms hasPin={mfa.hasAdminPin} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-5 font-semibold text-white">Change password</h2>
          <PasswordForm />
        </section>
        <section className="card p-6">
          <h2 className="font-semibold text-white">Active sessions</h2>
          <ul className="mt-4 divide-y divide-line">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate text-white">
                    {s.audience === "admin" ? "Admin panel" : "Customer site"} · {s.ip ?? "unknown IP"}
                    {s.current && <span className="ml-2 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200">This session</span>}
                  </p>
                  <p className="truncate text-xs text-slate-500">{s.userAgent ?? "Unknown device"} · {fmtDate(s.lastSeenAt, true)}</p>
                </div>
                {!s.current && (
                  <form action={revokeAdminSession}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="btn-ghost h-9 px-3">Sign out</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
          <form action={signOutAllAdmin} className="mt-4">
            <button className="btn-danger h-10 w-full">Sign out everywhere</button>
          </form>
        </section>
      </div>
    </div>
  );
}
