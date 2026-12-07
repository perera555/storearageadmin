import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { IconShield } from "@/components/icons";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in" };

export default function AdminLogin() {
  return (
    <div className="bg-aurora relative grid min-h-screen place-items-center px-6">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="relative w-full max-w-md py-10">
        <div className="mb-8 flex justify-center">
          <Logo href="/login" />
        </div>
        <div className="card p-8 shadow-2xl shadow-black/40">
          <span className="grid size-11 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
            <IconShield className="size-5" />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-white">Admin console</h1>
          <p className="mt-1 text-sm text-slate-400">Restricted to STORLYTIC administrators. Sign in with your PIN or your email and password.</p>
          <div className="mt-7">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
