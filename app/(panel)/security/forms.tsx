"use client";

import { useActionState } from "react";
import type { SecState } from "@/app/security-actions";
import { changeAdminPassword, disableMfa, enableMfa, regenerateCodes, removePin, setPin, startMfaSetup } from "@/app/security-actions";

type Action = (p: SecState, f: FormData) => Promise<SecState>;

function Messages({ state }: { state: SecState }) {
  return (
    <>
      {state?.error && <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{state.error}</p>}
      {state?.success && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{state.success}</p>}
    </>
  );
}

function Field({ name, label, type = "password", ...rest }: { name: string; label: string; type?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} required className="input" {...rest} />
    </div>
  );
}

function Simple({ action, submit, danger, children }: { action: Action; submit: string; danger?: boolean; children: React.ReactNode }) {
  const [state, act, pending] = useActionState(action, undefined);
  return (
    <form action={act} className="space-y-3">
      {children}
      <Messages state={state} />
      {state?.codes && <RecoveryCodes codes={state.codes} />}
      <button disabled={pending} className={`${danger ? "btn-danger" : "btn-primary"} h-10 w-full`}>{pending ? "Please wait…" : submit}</button>
    </form>
  );
}

function RecoveryCodes({ codes }: { codes: string[] }) {
  return (
    <div className="rounded-xl border border-amber-300/30 bg-amber-400/10 p-4">
      <p className="text-sm font-semibold text-amber-100">Save these recovery codes now — they are shown only once.</p>
      <p className="mt-1 text-xs text-amber-100/70">Each code works once if you lose your phone. Store them in a password manager.</p>
      <ul className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-sm text-white">
        {codes.map((c) => <li key={c} className="rounded bg-black/30 px-2 py-1 text-center">{c}</li>)}
      </ul>
    </div>
  );
}

/** Authenticator setup: 1) confirm password → secret shown once, 2) enter first code → recovery codes. */
export function MfaSetup() {
  const [setup, setupAct, setupPending] = useActionState(startMfaSetup, undefined);
  const [enable, enableAct, enablePending] = useActionState(enableMfa, undefined);
  if (enable?.codes) return <div className="space-y-3"><Messages state={enable} /><RecoveryCodes codes={enable.codes} /></div>;
  if (!setup?.secret) {
    return (
      <form action={setupAct} className="space-y-3">
        <Field name="password" label="Confirm your password" autoComplete="current-password" />
        <Messages state={setup} />
        <button disabled={setupPending} className="btn-primary h-10 w-full">{setupPending ? "Please wait…" : "Set up authenticator app"}</button>
      </form>
    );
  }
  return (
    <form action={enableAct} className="space-y-3">
      <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-300">
        <li>Open Google Authenticator, Microsoft Authenticator, Authy or 1Password.</li>
        <li>Add an account → enter a setup key, and paste this key:</li>
      </ol>
      <p className="select-all break-all rounded-lg bg-black/30 px-3 py-2 text-center font-mono text-base tracking-wider text-white">{setup.secret.match(/.{1,4}/g)?.join(" ")}</p>
      <p className="text-xs text-slate-500">
        Or on the phone itself, open <a href={setup.uri} className="text-amber-300 underline">this setup link</a>. Account: STORLYTIC Cloud, time-based.
      </p>
      <Field name="code" label="Enter the 6-digit code shown in the app" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" />
      <Messages state={enable} />
      <button disabled={enablePending} className="btn-primary h-10 w-full">{enablePending ? "Checking…" : "Turn on two-factor authentication"}</button>
    </form>
  );
}

export function MfaManage() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Simple action={regenerateCodes} submit="Create new recovery codes">
        <Field name="code" label="Current authenticator code" type="text" inputMode="numeric" maxLength={6} autoComplete="one-time-code" />
      </Simple>
      <Simple action={disableMfa} submit="Turn off two-factor" danger>
        <Field name="password" label="Your password" autoComplete="current-password" />
        <Field name="code" label="Authenticator or recovery code" type="text" maxLength={20} autoComplete="one-time-code" />
      </Simple>
    </div>
  );
}

export function PinForms({ hasPin }: { hasPin: boolean }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Simple action={setPin} submit={hasPin ? "Change PIN" : "Set PIN"}>
        <Field name="currentPassword" label="Your password" autoComplete="current-password" />
        <Field name="pin" label="New PIN (4–12 digits)" inputMode="numeric" pattern="[0-9]{4,12}" minLength={4} maxLength={12} autoComplete="off" />
        <Field name="confirm" label="Repeat PIN" inputMode="numeric" pattern="[0-9]{4,12}" minLength={4} maxLength={12} autoComplete="off" />
      </Simple>
      {hasPin && (
        <Simple action={removePin} submit="Remove PIN" danger>
          <Field name="currentPassword" label="Your password" autoComplete="current-password" />
        </Simple>
      )}
    </div>
  );
}

export function PasswordForm() {
  return (
    <Simple action={changeAdminPassword} submit="Change password">
      <Field name="currentPassword" label="Current password" autoComplete="current-password" />
      <Field name="newPassword" label="New password" autoComplete="new-password" minLength={8} />
      <Field name="confirm" label="Repeat new password" autoComplete="new-password" minLength={8} />
    </Simple>
  );
}
