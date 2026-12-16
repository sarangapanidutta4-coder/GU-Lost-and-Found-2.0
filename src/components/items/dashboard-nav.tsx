"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/reports", label: "My Reports" },
  { href: "/dashboard/claims", label: "My Claims" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/profile", label: "Profile" },
];

export function DashboardNav() {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="-mx-4 mb-8 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1 rounded-2xl border border-navy-100 bg-white p-1.5 shadow-card">
        {tabs.map((t) => {
          const active = t.href === "/dashboard" ? path === t.href : path.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link href={t.href} prefetch aria-current={active ? "page" : undefined} className={cn("block rounded-xl px-4 py-2 text-sm font-semibold transition", active ? "bg-navy-900 text-white" : "text-navy-700 hover:bg-navy-50")}>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
