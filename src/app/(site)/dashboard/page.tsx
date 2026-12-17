import type { Metadata } from "next";
import Link from "next/link";
import { Bell, ClipboardList, FileSearch, PackageSearch, PartyPopper, Plus, Search, ShieldQuestion, ShieldCheck, Sparkles } from "lucide-react";
import { requireUserContext } from "@/lib/auth";
import { getClaimsReceived, getMatches, getMyClaims, getMyItems, getMyStats, getNotifications } from "@/services/user";
import { StatsCard } from "@/components/ui/misc";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { ItemCard } from "@/components/items/item-card";
import { NotificationPanel } from "@/components/items/notification-panel";
import { StatusBadge, TypeBadge, ClaimBadge } from "@/components/ui/badges";
import { formatDate, publicName, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user, profile, isAdmin } = await requireUserContext("/dashboard");
  const [stats, matches, items, notifications, claims, received] = await Promise.all([
    getMyStats(user.id),
    getMatches(user.id),
    getMyItems(user.id, 5),
    getNotifications(user.id, 5),
    getMyClaims(user.id),
    getClaimsReceived(user.id),
  ]);
  const name = publicName(profile?.full_name || user.email?.split("@")[0]);
  const openReceived = received.filter((c) => c.status === "pending" || c.status === "more_info");

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">Welcome, {name}</h1>
          <p className="mt-1 text-navy-600">Here’s what’s happening with your reports.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/report/lost" className={buttonStyles({ variant: "accent" })}><Plus className="h-4 w-4" aria-hidden />Report Lost Item</Link>
          <Link href="/report/found" className={buttonStyles({ variant: "primary" })}><Plus className="h-4 w-4" aria-hidden />Report Found Item</Link>
          <Link href="/browse" className={buttonStyles({ variant: "outline" })}><Search className="h-4 w-4" aria-hidden />Search Items</Link>
          {isAdmin && <Link href="/admin" className={buttonStyles({ variant: "outline" })}><ShieldCheck className="h-4 w-4" aria-hidden />Admin Dashboard</Link>}
        </div>
      </div>

      <section aria-label="Statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatsCard icon={FileSearch} tone="orange" label="My Lost Reports" value={stats.lost} />
        <StatsCard icon={PackageSearch} tone="cyan" label="My Found Reports" value={stats.found} />
        <StatsCard icon={ShieldQuestion} tone="amber" label="Pending Claims" value={stats.pendingClaims} />
        <StatsCard icon={PartyPopper} tone="green" label="Recovered Items" value={stats.recovered} />
      </section>

      {openReceived.length > 0 && (
        <section aria-labelledby="needs-attention" className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <h2 id="needs-attention" className="font-display text-lg font-bold text-amber-900">{openReceived.length} claim{openReceived.length > 1 ? "s" : ""} waiting for your review</h2>
          <ul className="mt-3 space-y-2">
            {openReceived.slice(0, 4).map((c) => (
              <li key={c.id}>
                <Link href={`/dashboard/reports/${c.item_id}`} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm font-medium text-navy-900 shadow-sm hover:bg-navy-50">
                  <span>{c.item?.title ?? "Report"}</span><span className="text-navy-500">{timeAgo(c.created_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {matches.length > 0 && (
        <section aria-labelledby="matches-heading" className="rounded-3xl bg-gradient-to-br from-cyan-50 to-white p-6 ring-1 ring-cyan-200">
          <h2 id="matches-heading" className="flex items-center gap-2 font-display text-xl font-extrabold text-navy-900"><Sparkles className="h-5 w-5 text-cyan-600" aria-hidden />POSSIBLE MATCH FOUND</h2>
          <p className="mt-1 text-sm text-navy-600">We found a report that may match your {matches[0].mine.type === "lost" ? "lost" : "found"} item.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.slice(0, 3).map((m) => (
              <div key={`${m.mine.id}-${m.other.id}`} className="space-y-2">
                <p className="text-xs font-semibold text-navy-600">For your report: {m.mine.title}</p>
                <ItemCard item={m.other} />
                <Link href={`/items/${m.other.id}`} className={buttonStyles({ variant: "accent", size: "sm", className: "w-full" })}>View Possible Match</Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="recent-reports">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="recent-reports" className="font-display text-xl font-bold text-navy-900">Recent activity</h2>
            <Link href="/dashboard/reports" className="text-sm font-semibold text-cyan-700 hover:underline">All reports</Link>
          </div>
          {items.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No reports yet" description="Lost or found something on campus? Report it in two minutes.">
              <Link href="/report/lost" className={buttonStyles({ variant: "accent" })}>Report Lost Item</Link>
              <Link href="/report/found" className={buttonStyles({ variant: "outline" })}>Report Found Item</Link>
            </EmptyState>
          ) : (
            <ul className="space-y-3">
              {items.map((i) => (
                <li key={i.id}>
                  <Link href={`/dashboard/reports/${i.id}`} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100 transition hover:ring-cyan-300">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">{i.title}</p>
                      <p className="text-xs text-navy-500">{formatDate(i.created_at)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2"><TypeBadge type={i.type} /><StatusBadge status={i.status} /></div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="notif-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="notif-heading" className="flex items-center gap-2 font-display text-xl font-bold text-navy-900"><Bell className="h-5 w-5" aria-hidden />Notifications</h2>
            <Link href="/dashboard/notifications" className="text-sm font-semibold text-cyan-700 hover:underline">View all</Link>
          </div>
          <NotificationPanel items={notifications} compact />
        </section>
      </div>

      {claims.length > 0 && (
        <section aria-labelledby="my-claims-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="my-claims-heading" className="font-display text-xl font-bold text-navy-900">My claims</h2>
            <Link href="/dashboard/claims" className="text-sm font-semibold text-cyan-700 hover:underline">Manage</Link>
          </div>
          <ul className="space-y-3">
            {claims.slice(0, 3).map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
                <Link href={`/items/${c.item_id}`} className="truncate font-semibold text-navy-900 hover:underline">{c.item?.title ?? "Item"}</Link>
                <ClaimBadge status={c.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
