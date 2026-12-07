"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCard, IconFolder, IconGift, IconGrid, IconShield } from "@/components/icons";

const LINKS = [
  { href: "/", label: "Overview", icon: IconGrid },
  { href: "/users", label: "Customers", icon: IconFolder },
  { href: "/grants", label: "Free capacity", icon: IconGift },
  { href: "/requests", label: "Plan requests", icon: IconCard },
  { href: "/audit", label: "Audit log", icon: IconShield },
  { href: "/security", label: "Security", icon: IconShield },
] as const;

export function PanelNav({ pending }: { pending: number }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active ? "bg-gradient-to-r from-amber-400/15 to-blue-500/10 text-white ring-1 ring-amber-300/25" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
            }`}
          >
            <Icon className={`size-4 ${active ? "text-amber-300" : ""}`} />
            <span className="whitespace-nowrap">{label}</span>
            {href === "/requests" && pending > 0 && (
              <span className="ml-auto rounded-full bg-amber-400 px-1.5 text-[11px] font-bold text-slate-950">{pending}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
