import type { Metadata } from "next";
import { adminLogs, getAnalytics } from "@/services/admin";
import { PageHeader } from "@/components/ui/misc";
import { BarList, DonutChart, TrendChart } from "@/components/ui/charts";
import { ErrorState } from "@/components/ui/states";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Reports & Analytics" };

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section aria-label={title} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100">
    <h2 className="mb-4 font-display text-lg font-bold text-navy-900">{title}</h2>
    {children}
  </section>
);

export default async function AnalyticsPage() {
  const [a, logs] = await Promise.all([getAnalytics(), adminLogs()]);
  if (!a) return <ErrorState title="Could not load analytics." description="Check that schema.sql has been run in Supabase, then refresh." />;
  return (
    <div className="space-y-6">
      <PageHeader title="Reports & analytics" description={`Recovery rate: ${a.recovery_rate}% of published reports are recovered.`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Lost vs Found"><DonutChart data={[{ label: "Lost", value: a.total_lost, color: "#ea580c" }, { label: "Found", value: a.total_found, color: "#0891b2" }, { label: "Recovered", value: a.recovered, color: "#16a34a" }]} /></Card>
        <Card title="Monthly recovery trends"><TrendChart data={a.monthly} /></Card>
        <Card title="Reports by category"><BarList data={a.by_category} /></Card>
        <Card title="Reports by location"><BarList data={a.by_location} color="#1f4573" /></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Recent activity">
          {logs.activity.length === 0 ? <p className="text-sm text-navy-500">No activity logged yet.</p> : (
            <ul className="divide-y divide-navy-100 text-sm">
              {logs.activity.map((l) => <li key={l.id} className="flex justify-between gap-3 py-2"><span className="text-navy-800">{l.action} <span className="text-navy-400">· {l.entity_type}</span></span><span className="shrink-0 text-navy-400">{timeAgo(l.created_at)}</span></li>)}
            </ul>
          )}
        </Card>
        <Card title="Technical error log">
          {logs.errors.length === 0 ? <p className="text-sm text-navy-500">No errors logged. 🎉</p> : (
            <ul className="divide-y divide-navy-100 text-sm">
              {logs.errors.map((l) => <li key={l.id} className="py-2"><p className="break-words text-red-700">{l.message}</p><p className="text-xs text-navy-400">{timeAgo(l.created_at)}</p></li>)}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
