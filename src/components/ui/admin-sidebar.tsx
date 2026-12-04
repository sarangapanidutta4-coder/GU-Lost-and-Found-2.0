"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FileSearch, LayoutDashboard, ShieldAlert, ShieldCheck, Settings, Users, ExternalLink, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Admin dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/moderation", label: "Moderation Queue", icon: ShieldAlert },
  { href: "/admin/reports", label: "Manage Reports", icon: FileSearch },
  { href: "/admin/claims", label: "Manage Claims", icon: ShieldCheck },
  { href: "/admin/users", label: "Manage Users", icon: Users },
  { href: "/admin/analytics", label: "Reports & Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ badges = {} }: { badges?: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="lg:sticky lg:top-6">
      <ul className="-mx-4 flex gap-1 overflow-x-auto border-y border-navy-100 bg-white px-4 py-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:rounded-3xl lg:border lg:p-3 lg:shadow-card">
        {links.map((l) => {
          const active = l.exact ? path === l.href : path.startsWith(l.href);
          const badge = badges[l.href];
          return (
            <li key={l.href} className="shrink-0">
              <Link href={l.href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition", active ? "bg-navy-900 text-white" : "text-navy-700 hover:bg-white hover:shadow-sm")}>
                <l.icon className="h-4 w-4" aria-hidden />
                <span className="whitespace-nowrap">{l.label}</span>
                {!!badge && badge > 0 && <span className="ml-auto rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white" aria-label={`${badge} pending`}>{badge}</span>}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0 lg:mt-3">
          <Link href="/dashboard" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-navy-600 hover:bg-white hover:text-navy-900"><UserRound className="h-4 w-4" aria-hidden /><span className="whitespace-nowrap">User dashboard</span></Link>
        </li>
        <li className="shrink-0 lg:mt-3 lg:border-t lg:border-navy-200 lg:pt-3">
          <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-navy-500 hover:text-navy-900"><ExternalLink className="h-4 w-4" aria-hidden /><span className="whitespace-nowrap">View site</span></Link>
        </li>
      </ul>
    </nav>
  );
}
