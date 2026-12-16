"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function DesktopLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
      {MAIN_NAV.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} prefetch aria-current={active ? "page" : undefined}
            className={cn("rounded-lg px-3 py-2 text-sm font-semibold transition-colors", active ? "bg-navy-50 text-navy-900" : "text-navy-600 hover:bg-navy-50 hover:text-navy-900")}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
