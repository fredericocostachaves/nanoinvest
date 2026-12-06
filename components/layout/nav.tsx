"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Visão geral", icon: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" },
  { href: "/dashboard/carteira", label: "Carteira", icon: "M21 7H3v12h18V7zm-9 7h4" },
  { href: "/dashboard/compras", label: "Compras", icon: "M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" },
  { href: "/dashboard/vendas", label: "Vendas", icon: "M12 21V9m0 0l-4 4m4-4l4 4M4 3h16" },
  { href: "/dashboard/dividendos", label: "Dividendos", icon: "M12 8c-2-2-6-2-6 0s3 2 6 4 6 2 6 0-3-2-6-4zm0 0V4m0 4v12" },
  { href: "/dashboard/ativos", label: "Ativos", icon: "M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" },
];

export function SideNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {items.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-emerald-500/10 text-emerald-300"
                : "text-slate-300 hover:bg-white/5 hover:text-white",
            )}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
            </svg>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
