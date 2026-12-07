"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api, SESSION_COOKIE } from "@/lib/api";

export type ActionState = { error?: string; success?: string } | undefined;

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const res = await api<{ token: string }>("/api/auth/login", {
    method: "POST",
    auth: false,
    body: { email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? ""), pin: String(formData.get("pin") ?? ""), audience: "admin" },
  });
  if (!res.ok) return { error: res.error };
  (await cookies()).set(SESSION_COOKIE, res.data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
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
