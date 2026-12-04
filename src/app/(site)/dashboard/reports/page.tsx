import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getMyItems } from "@/services/user";
import { PageHeader } from "@/components/ui/misc";
import { EmptyState } from "@/components/ui/states";
import { StatusBadge, TypeBadge } from "@/components/ui/badges";
import { buttonStyles } from "@/components/ui/button";
import { MyReportActions } from "@/components/items/my-report-actions";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "My Reports", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MyReportsPage() {
  const { user } = await requireUser("/dashboard/reports");
  const items = await getMyItems(user.id);
  return (
    <>
      <PageHeader title="My reports" description="Everything you have reported. Pending reports are reviewed by moderators first.">
        <Link href="/report/lost" className={buttonStyles({ variant: "accent" })}>Report Lost Item</Link>
        <Link href="/report/found" className={buttonStyles({ variant: "primary" })}>Report Found Item</Link>
      </PageHeader>
      {items.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No reports yet" description="When you report an item it will show up here.">
          <Link href="/report/lost" className={buttonStyles({ variant: "accent" })}>Report Lost Item</Link>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {items.map((i) => (
            <li key={i.id} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2"><TypeBadge type={i.type} /><StatusBadge status={i.status} /></div>
                  <Link href={`/dashboard/reports/${i.id}`} className="font-display text-lg font-bold text-navy-900 hover:underline">{i.title}</Link>
                  <p className="text-sm text-navy-500">{i.category?.name} · {i.location?.name} · {formatDate(i.event_date)}</p>
                </div>
              </div>
              <div className="mt-4"><MyReportActions id={i.id} status={i.status} /></div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
