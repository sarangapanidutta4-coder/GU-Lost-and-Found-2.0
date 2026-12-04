import Link from "next/link";
import { Activity, CalendarDays, CalendarRange, CheckCircle2, FileSearch, Flag, Hourglass, PackageSearch, Percent, ShieldQuestion, ShieldAlert, Users } from "lucide-react";
import { getAnalytics, adminListItems } from "@/services/admin";
import { StatsCard, PageHeader } from "@/components/ui/misc";
import { DonutChart, TrendChart } from "@/components/ui/charts";
import { ErrorState } from "@/components/ui/states";
import { StatusBadge, TypeBadge } from "@/components/ui/badges";
import { AdminItemActions } from "@/components/items/admin-actions";
import { buttonStyles } from "@/components/ui/button";
import { formatDate, itemLocationText } from "@/lib/utils";

export default async function AdminDashboard() {
  const [a, pending] = await Promise.all([getAnalytics(), adminListItems({ status: "pending" })]);
  if (!a) return <ErrorState title="Could not load the dashboard." description="Check that schema.sql has been run in Supabase, then refresh." />;
  return (
    <div className="space-y-8">
      <PageHeader title="Admin dashboard" description="A quick look at activity across the platform." />
      <section aria-label="Key numbers" className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        <StatsCard icon={Users} label="Total Users" value={a.total_users} />
        <StatsCard icon={FileSearch} tone="orange" label="Total Lost Reports" value={a.total_lost} />
        <StatsCard icon={PackageSearch} tone="cyan" label="Total Found Reports" value={a.total_found} />
        <StatsCard icon={CheckCircle2} tone="green" label="Recovered Items" value={a.recovered} />
        <StatsCard icon={Hourglass} tone="amber" label="Pending Reports" value={a.pending_reports} />
        <StatsCard icon={ShieldQuestion} tone="amber" label="Pending Claims" value={a.pending_claims} />
        <StatsCard icon={Flag} tone="red" label="Flagged Reports" value={a.flagged} hint={`${a.open_abuse_reports} open abuse reports`} />
        <StatsCard icon={Percent} tone="green" label="Recovery Rate" value={`${a.recovery_rate}%`} />
        <StatsCard icon={CalendarDays} label="Reports This Week" value={a.this_week} />
        <StatsCard icon={CalendarRange} label="Reports This Month" value={a.this_month} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100" aria-label="Lost versus found">
          <h2 className="mb-4 font-display text-lg font-bold text-navy-900">Lost vs Found</h2>
          <DonutChart data={[{ label: "Lost", value: a.total_lost, color: "#ea580c" }, { label: "Found", value: a.total_found, color: "#0891b2" }]} />
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100" aria-label="Monthly recovery trends">
          <h2 className="mb-4 font-display text-lg font-bold text-navy-900">Monthly recovery trends</h2>
          <TrendChart data={a.monthly} />
        </section>
      </div>

      <section aria-labelledby="queue-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="queue-h" className="flex items-center gap-2 font-display text-xl font-bold text-navy-900"><ShieldAlert className="h-5 w-5" aria-hidden />Waiting for review</h2>
          <Link href="/admin/moderation" className={buttonStyles({ variant: "outline", size: "sm" })}>Open moderation queue</Link>
        </div>
        {pending.rows.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-sm text-navy-600 shadow-card ring-1 ring-navy-100">All caught up — no reports are waiting.</p>
        ) : (
          <ul className="space-y-3">
            {pending.rows.slice(0, 5).map((i) => (
              <li key={i.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
                <div className="mb-2 flex flex-wrap items-center gap-2"><TypeBadge type={i.type} /><StatusBadge status={i.status} /><span className="text-xs text-navy-500">{formatDate(i.created_at)}</span></div>
                <Link href={`/items/${i.id}`} className="font-semibold text-navy-900 hover:underline">{i.title}</Link>
                <p className="mb-3 text-sm text-navy-500">{i.category?.name} · {itemLocationText(i.location, i.location_detail)}</p>
                <AdminItemActions id={i.id} status={i.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
