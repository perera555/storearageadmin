"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api, SESSION_COOKIE } from "@/lib/api";

export type ActionState = { error?: string; success?: string; mfa?: boolean; nonce?: number } | undefined;

const MFA_COOKIE = "stl_admin_mfa";

async function startSession(token: string) {
  const jar = await cookies();
  jar.delete(MFA_COOKIE);
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

/** Step 1: email + password, or email + PIN — whichever sign-in button was pressed. */
export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const method = formData.get("method") === "pin" ? "pin" : "password";
  const secret = String(formData.get(method) ?? "");
  if (!secret) return { error: method === "pin" ? "Enter your PIN, or use the password section." : "Enter your password, or use the PIN section." };
  const res = await api<{ token?: string; mfaRequired?: boolean; challenge?: string }>("/api/auth/login", {
    method: "POST",
    auth: false,
    body: {
      // PIN sign-in may leave the email empty (PIN-only); password sign-in needs it.
      email: String(formData.get("email") ?? "").trim() || undefined,
      audience: "admin",
      method,
      [method]: secret,
    },
  });
  if (!res.ok) return { error: res.error };
  if (res.data.mfaRequired && res.data.challenge) {
    // The short-lived challenge stays in an httpOnly cookie, never in the page.
    (await cookies()).set(MFA_COOKIE, res.data.challenge, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 5 * 60,
    });
    return { mfa: true, nonce: Date.now() };
  }
  if (!res.data.token) return { error: "Sign-in failed" };
  await startSession(res.data.token);
  redirect("/");
}

/** Step 2 (only when the admin has an authenticator app): code or recovery code. */
export async function verifyMfa(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const challenge = (await cookies()).get(MFA_COOKIE)?.value;
  if (!challenge) return { error: "Sign-in step expired. Please start again.", mfa: false };
  const value = String(formData.get("code") ?? "").trim();
  const body = /^\d{6}$/.test(value) ? { challenge, code: value } : { challenge, recoveryCode: value };
  const res = await api<{ token: string }>("/api/auth/admin/verify", { method: "POST", auth: false, body });
  if (!res.ok) return { error: res.error, mfa: !/expired/i.test(res.error) };
  await startSession(res.data.token);
  redirect("/");
}

export async function logout() {
  await api("/api/auth/logout?audience=admin", { method: "POST" });
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function revokeCustomerSessions(formData: FormData) {
  const userId = String(formData.get("userId") ?? "");
  await api(`/api/admin/users/${encodeURIComponent(userId)}/sessions`, { method: "DELETE" });
  revalidatePath(`/users/${userId}`);
}

const num = (v: FormDataEntryValue | null) => Number.parseInt(String(v ?? ""), 10);

/** Give a chosen person free capacity. */
export async function grantCapacity(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const userId = String(formData.get("userId") ?? "");
  const expires = String(formData.get("expiresAt") ?? "");
  const res = await api("/api/admin/grants", {
    method: "POST",
    body: {
      userId,
      label: String(formData.get("label") ?? "CUSTOM"),
      storageGb: num(formData.get("storageGb")),
      transferGb: num(formData.get("transferGb")),
      projectLimit: num(formData.get("projectLimit")),
      buildMinutes: num(formData.get("buildMinutes")),
      reason: String(formData.get("reason") ?? ""),
      expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : null,
    },
  });
  if (!res.ok) return { error: res.error };
  revalidatePath(`/users/${userId}`);
  revalidatePath("/grants");
  return { success: "Free capacity granted. It is active immediately." };
}

export async function revokeGrant(formData: FormData) {
  const id = String(formData.get("grantId") ?? "");
  await api(`/api/admin/grants/${encodeURIComponent(id)}/revoke`, { method: "POST" });
  revalidatePath("/", "layout");
}

export async function updateUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const userId = String(formData.get("userId") ?? "");
  const body: Record<string, unknown> = {};
  for (const key of ["status", "role", "plan"]) {
    const v = formData.get(key);
    if (v) body[key] = String(v);
  }
  if (formData.has("addon_STORAGE")) {
    const n = (k: string) => Math.max(0, Math.min(50, Math.floor(Number(formData.get(`addon_${k}`)) || 0)));
    body.addons = { STORAGE: n("STORAGE"), TRANSFER: n("TRANSFER"), BUILD: n("BUILD") };
  }
  const res = await api(`/api/admin/users/${encodeURIComponent(userId)}`, { method: "PATCH", body });
  if (!res.ok) return { error: res.error };
  revalidatePath("/", "layout");
  return { success: "Saved" };
}

export async function decideRequest(formData: FormData) {
  const id = String(formData.get("requestId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  await api(`/api/admin/requests/${encodeURIComponent(id)}`, { method: "POST", body: { decision } });
  revalidatePath("/", "layout");
}
