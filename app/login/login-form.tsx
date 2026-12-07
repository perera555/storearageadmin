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

/** Two tabs: PIN only (default) or email + password. */
export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [dismissed, setDismissed] = useState<number>();
  const [tab, setTab] = useState<"pin" | "password">("pin");
  const [email, setEmail] = useState("");
  const [remember, setRemember] = useState(false);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);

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

  const rememberEmail = () => {
    if (remember && email) localStorage.setItem(REMEMBER_KEY, email.trim());
    else localStorage.removeItem(REMEMBER_KEY);
  };

  return (
    <div className="space-y-6">
      <div role="tablist" className="grid grid-cols-2 rounded-xl border border-line bg-black/20 p-1 text-sm font-semibold">
        {(
          [
            ["pin", "PIN"],
            ["password", "Username & password"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`rounded-lg py-2.5 transition ${tab === k ? "bg-gradient-to-r from-blue-500 to-teal-400 text-slate-950 shadow" : "text-slate-400 hover:text-white"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "pin" ? (
        <form action={action} className="space-y-5">
          <input type="hidden" name="method" value="pin" />
          <div>
            <label htmlFor="pin" className="block text-center text-sm text-slate-300">Enter your admin PIN</label>
            <div className="relative mt-3">
              <input
                id="pin"
                name="pin"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 12))}
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                required
                minLength={4}
                maxLength={12}
                placeholder="• • • •"
                className="h-16 w-full rounded-2xl border border-line bg-white/[0.04] text-center font-mono text-3xl tracking-[0.6em] text-white outline-none transition placeholder:text-slate-600 focus:border-teal-300/60 focus:ring-4 focus:ring-teal-300/10"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? "Hide PIN" : "Show PIN"}
                className="absolute inset-y-0 right-3 my-auto h-8 rounded-lg px-2 text-xs font-semibold text-slate-400 hover:bg-white/10 hover:text-white"
              >
                {showPin ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <ErrorBox message={state?.error} />
          <button disabled={pending || pin.length < 4} className="btn-primary h-12 w-full text-base">{pending ? "Signing in…" : "Unlock admin console"}</button>
          <p className="text-center text-xs text-slate-500">5 tries per hour. Every PIN sign-in is emailed to the admin.</p>
        </form>
      ) : (
        <form action={action} onSubmit={rememberEmail} className="space-y-4">
          <input type="hidden" name="method" value="password" />
          <div>
            <label className="label" htmlFor="email">Username (email)</label>
            <input id="email" name="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </div>
          <SecretInput id="password" label="Password" />
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-blue-500" />
            Remember my email on this device
          </label>
          <ErrorBox message={state?.error} />
          <button disabled={pending} className="btn-primary h-12 w-full text-base">{pending ? "Signing in…" : "Sign in"}</button>
        </form>
      )}
    </div>
  );
}
