"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Admin email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="pin">Admin PIN</label>
        <input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={12}
          required
          autoComplete="one-time-code"
          className="input text-center font-mono text-lg tracking-[0.6em]"
          placeholder="••••"
        />
      </div>
      {state?.error && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">{state.error}</p>
      )}
      <button disabled={pending} className="btn-primary h-11 w-full">{pending ? "Verifying…" : "Sign in"}</button>
    </form>
  );
}
