import { cache } from "react";
import { redirect } from "next/navigation";
import { api } from "./api";

export type AdminUser = { id: string; name: string; email: string; role: string };

/** Verifies the admin session against the backend once per request. */
export const getAdmin = cache(async (): Promise<AdminUser> => {
  const res = await api<{ user: AdminUser }>("/api/auth/me?audience=admin");
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) redirect("/login");
    throw new Error(res.error);
  }
  return res.data.user;
});

/** Fetch for admin pages: redirects to login on auth failure, throws otherwise. */
export async function adminFetch<T>(path: string): Promise<T> {
  const res = await api<T>(path);
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) redirect("/login");
    throw new Error(res.error);
  }
  return res.data;
}

export function fmtGb(gb: number) {
  if (gb >= 1024) return `${+(gb / 1024).toFixed(1)} TB`;
  if (gb > 0 && gb < 1) return `${Math.round(gb * 1024)} MB`;
  return `${+gb.toFixed(1)} GB`;
}

export function fmtDate(d: string | null | undefined, withTime = false) {
  if (!d) return "—";
  const date = new Date(d);
  return withTime
    ? date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
    : date.toLocaleDateString(undefined, { dateStyle: "medium" });
}
