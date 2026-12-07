"use client";

import { useActionState, useEffect, useState } from "react";
import { login, verifyMfa } from "@/app/actions";

function ErrorBox({ message }: { message?: string }) {
  return message ? <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">{message}</p> : null;
}

/** Second step, shown only to admins with an authenticator app. Remounted for every new sign-in attempt. */
function MfaStep({ onRestart }: { onRestart: () => void }) {
  const [state, action, pending] = useActionState(verifyMfa, undefined);
  if (state?.mfa === false) {
    return (
      <div className="space-y-4">
        <ErrorBox message={state.error} />
        <button type="button" onClick={onRestart} className="btn-primary h-11 w-full">Start again</button>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <div className="rounded-xl border border-amber-300/25 bg-amber-400/10 p-3 text-sm text-amber-100">
        Enter the 6-digit code from your authenticator app, or one of your recovery codes.
      </div>
      <div>
        <label className="label" htmlFor="code">Authentication code</label>
        <input id="code" name="code" required autoFocus autoComplete="one-time-code" maxLength={20} className="input text-center font-mono text-lg tracking-[0.3em]" placeholder="123456" />
      </div>
      <ErrorBox message={state?.error} />
      <button disabled={pending} className="btn-primary h-11 w-full">{pending ? "Checking…" : "Verify and sign in"}</button>
      <button type="button" onClick={onRestart} className="w-full text-center text-xs text-slate-400 hover:text-white">Start again</button>
    </form>
  );
}

const REMEMBER_KEY = "stl_admin_email";

/** Password / PIN input with a show-hide toggle. */
function SecretInput({ id, label, pin }: { id: string; label: string; pin?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          autoComplete={pin ? "off" : "current-password"}
          {...(pin ? { inputMode: "numeric" as const, pattern: "[0-9]{4,12}", maxLength: 12, placeholder: "••••" } : {})}
          className={`input pr-16 ${pin ? "text-center font-mono text-lg tracking-[0.5em]" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
          className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-2 text-xs font-semibold text-slate-400 hover:bg-white/10 hover:text-white"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

/** One email (username), then sign in with either the password or the PIN — the button pressed decides. */
export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [dismissed, setDismissed] = useState<number>();
  const [email, setEmail] = useState("");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) {
      setEmail(saved);
      setRemember(true);
    }
  }, []);

  if (state?.mfa && state.nonce !== dismissed) {
    return <MfaStep key={state.nonce} onRestart={() => setDismissed(state.nonce)} />;
  }

  const onSubmit = () => {
    if (remember && email) localStorage.setItem(REMEMBER_KEY, email.trim());
    else localStorage.removeItem(REMEMBER_KEY);
  };

  return (
    <form action={action} onSubmit={onSubmit} className="space-y-5">
      <div>
        <label className="label" htmlFor="email">Email (username)</label>
        <input id="email" name="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-slate-400">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-blue-500" />
          Remember my email on this device
        </label>
      </div>

      <section className="space-y-3 rounded-2xl border border-line bg-white/[0.02] p-5">
        <h2 className="text-sm font-semibold text-white">Sign in with password</h2>
        <SecretInput id="password" label="Password" />
        <button name="method" value="password" disabled={pending} className="btn-primary h-11 w-full">{pending ? "Signing in…" : "Sign in with password"}</button>
      </section>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-slate-500">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>

      <section className="space-y-3 rounded-2xl border border-line bg-white/[0.02] p-5">
        <h2 className="text-sm font-semibold text-white">Sign in with PIN</h2>
        <SecretInput id="pin" label="PIN" pin />
        <button name="method" value="pin" disabled={pending} className="btn-ghost h-11 w-full">{pending ? "Signing in…" : "Sign in with PIN"}</button>
      </section>

      <ErrorBox message={state?.error} />
    </form>
  );
}
