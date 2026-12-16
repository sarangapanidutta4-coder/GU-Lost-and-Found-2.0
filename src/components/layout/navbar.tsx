import Link from "next/link";
import Image from "next/image";
import { Bell, ChevronDown, FileSearch, LayoutDashboard, LogOut, PackageSearch, Plus, Search, ShieldCheck, User, UserRound } from "lucide-react";
import type { CurrentProfileContext } from "@/lib/auth";
import { buttonStyles } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/misc";
import { DesktopLinks } from "@/components/layout/nav-links";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" prefetch className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500" aria-label="Lost & Found, GU home">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-navy-100 bg-white p-0.5 shadow-sm">
        <Image src="/gu-lost-found-logo.png" alt="" aria-hidden width={48} height={48} priority={!light} className="h-full w-full object-contain" />
      </span>
      <span className={`font-display text-[15px] font-extrabold leading-tight tracking-tight ${light ? "text-white" : "text-navy-900"}`}>
        LOST &amp; FOUND, GU
      </span>
    </Link>
  );
}

const menuItem = "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-navy-800 hover:bg-navy-50";

export function Navbar({ context }: { context: CurrentProfileContext }) {
  const { user, profile, isAdmin, unreadCount: unread } = context;
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/85 backdrop-blur-lg">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <DesktopLinks />
        <div className="flex items-center gap-2">
          <Link href="/browse" prefetch aria-label="Search items" className="hidden h-10 w-10 items-center justify-center rounded-xl text-navy-700 hover:bg-navy-50 md:flex">
            <Search className="h-5 w-5" />
          </Link>

          <details className="group relative hidden md:block">
            <summary className={`${buttonStyles({ variant: "accent" })} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
              <Plus className="h-4 w-4" aria-hidden /> Report Item <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden />
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white p-1.5 shadow-lift ring-1 ring-navy-100">
              <Link href="/report/lost" prefetch className={menuItem}><FileSearch className="h-4 w-4 text-orange-600" /> I lost something</Link>
              <Link href="/report/found" prefetch className={menuItem}><PackageSearch className="h-4 w-4 text-cyan-600" /> I found something</Link>
            </div>
          </details>

          {user ? (
            <>
              <Link href="/dashboard/notifications" prefetch aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className="relative flex h-10 w-10 items-center justify-center rounded-xl text-navy-700 hover:bg-navy-50">
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>}
              </Link>
              <details className="group relative hidden md:block">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-1 hover:bg-navy-50 [&::-webkit-details-marker]:hidden" aria-label="Account menu">
                  <UserAvatar name={profile?.full_name} size="sm" />
                </summary>
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white p-1.5 shadow-lift ring-1 ring-navy-100">
                  <div className="border-b border-navy-100 px-3 pb-2 pt-1.5">
                    <p className="truncate text-sm font-semibold text-navy-900">{profile?.full_name || "Your account"}</p>
                    <p className="truncate text-xs text-navy-500">{user.email}</p>
                  </div>
                  <Link href="/dashboard" prefetch className={menuItem}><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
                  <Link href="/dashboard/reports" prefetch className={menuItem}><FileSearch className="h-4 w-4" /> My Reports</Link>
                  <Link href="/dashboard/claims" prefetch className={menuItem}><ShieldCheck className="h-4 w-4" /> My Claims</Link>
                  <Link href="/dashboard/profile" prefetch className={menuItem}><User className="h-4 w-4" /> Profile</Link>
                  {isAdmin && <Link href="/admin" prefetch className={menuItem}><ShieldCheck className="h-4 w-4 text-cyan-600" /> Admin area</Link>}
                  <form action="/auth/signout" method="post">
                    <button type="submit" className={`${menuItem} w-full text-left`}><LogOut className="h-4 w-4" /> Log out</button>
                  </form>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link href="/login" prefetch className={buttonStyles({ variant: "ghost", className: "hidden md:inline-flex" })}>Log in</Link>
              <Link href="/register" prefetch className={buttonStyles({ variant: "primary", size: "sm", className: "md:h-11 md:px-5" })}>
                <UserRound className="h-4 w-4 md:hidden" aria-hidden /> <span>Sign up</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
