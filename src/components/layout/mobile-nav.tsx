"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, Plus, Search, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileNav({ loggedIn, unread }: { loggedIn: boolean; unread: number }) {
  const path = usePathname();
  const items = [
    { href: "/", label: "Home", icon: Home, active: path === "/" },
    { href: "/browse", label: "Search", icon: Search, active: path.startsWith("/browse") || path.startsWith("/lost") || path.startsWith("/found") },
    { href: "/report", label: "Report", icon: Plus, active: path.startsWith("/report"), primary: true },
    { href: loggedIn ? "/dashboard/notifications" : "/login", label: "Alerts", icon: Bell, active: path.startsWith("/dashboard/notifications"), badge: unread },
    { href: loggedIn ? "/dashboard" : "/login", label: loggedIn ? "Profile" : "Log in", icon: User, active: path === "/dashboard" || path.startsWith("/dashboard/profile") },
  ];
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 border-t border-navy-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5 items-end px-2">
        {items.map((it) => (
          <li key={it.label} className="flex justify-center">
            <Link href={it.href} prefetch aria-current={it.active ? "page" : undefined} className="relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-2 text-[11px] font-semibold">
              {it.primary ? (
                <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-600 text-white shadow-lift ring-4 ring-white">
                  <it.icon className="h-6 w-6" aria-hidden />
                </span>
              ) : (
                <>
                  <it.icon className={cn("h-5 w-5", it.active ? "text-cyan-600" : "text-navy-500")} aria-hidden />
                  {!!it.badge && it.badge > 0 && <span className="absolute right-2 top-1.5 h-2.5 w-2.5 rounded-full bg-red-600" aria-label={`${it.badge} unread`} />}
                </>
              )}
              <span className={cn(it.primary ? "text-cyan-700" : it.active ? "text-navy-900" : "text-navy-500")}>{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
