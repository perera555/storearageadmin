"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api, SESSION_COOKIE } from "@/lib/api";

export type SecState = { error?: string; success?: string; secret?: string; uri?: string; codes?: string[] } | undefined;
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const done = (res: { ok: boolean; error?: string }, success: string): SecState => {
  revalidatePath("/security");
  return res.ok ? { success } : { error: (res as { error: string }).error };
};

export async function startMfaSetup(_p: SecState, f: FormData): Promise<SecState> {
  const res = await api<{ secret: string; otpauthUri: string }>("/api/auth/mfa/setup", { method: "POST", body: { password: s(f, "password") } });
  return res.ok ? { secret: res.data.secret, uri: res.data.otpauthUri } : { error: res.error };
}

export async function enableMfa(_p: SecState, f: FormData): Promise<SecState> {
  const res = await api<{ recoveryCodes: string[] }>("/api/auth/mfa/enable", { method: "POST", body: { code: s(f, "code") } });
  revalidatePath("/security");
  return res.ok ? { codes: res.data.recoveryCodes, success: "Two-factor authentication is on." } : { error: res.error };
}

export async function disableMfa(_p: SecState, f: FormData): Promise<SecState> {
  const v = s(f, "code");
  const second = /^\d{6}$/.test(v) ? { code: v } : { recoveryCode: v };
  return done(await api("/api/auth/mfa/disable", { method: "POST", body: { password: s(f, "password"), ...second } }), "Two-factor authentication is off.");
}

export async function regenerateCodes(_p: SecState, f: FormData): Promise<SecState> {
  const res = await api<{ recoveryCodes: string[] }>("/api/auth/mfa/recovery-codes", { method: "POST", body: { code: s(f, "code") } });
  revalidatePath("/security");
  return res.ok ? { codes: res.data.recoveryCodes, success: "New recovery codes created. The old ones no longer work." } : { error: res.error };
}

export async function setPin(_p: SecState, f: FormData): Promise<SecState> {
  if (s(f, "pin") !== s(f, "confirm")) return { error: "PINs do not match" };
  return done(await api("/api/auth/admin-pin", { method: "POST", body: { currentPassword: s(f, "currentPassword"), pin: s(f, "pin") } }), "PIN saved. You can now use the PIN section on the sign-in page.");
}

export async function removePin(_p: SecState, f: FormData): Promise<SecState> {
  return done(await api("/api/auth/admin-pin", { method: "DELETE", body: { currentPassword: s(f, "currentPassword") } }), "PIN removed.");
}

export async function changeAdminPassword(_p: SecState, f: FormData): Promise<SecState> {
  if (s(f, "newPassword") !== s(f, "confirm")) return { error: "New passwords do not match" };
  return done(
    await api("/api/auth/password/change?audience=admin", { method: "POST", body: { currentPassword: s(f, "currentPassword"), newPassword: s(f, "newPassword") } }),
    "Password changed. Other sessions were signed out.",
  );
}

export async function revokeAdminSession(f: FormData) {
  await api(`/api/auth/sessions/${encodeURIComponent(s(f, "id"))}?audience=admin`, { method: "DELETE" });
  revalidatePath("/security");
}

export async function signOutAllAdmin() {
  await api("/api/auth/sessions/revoke-all?audience=admin", { method: "POST", body: { keepCurrent: false } });
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
