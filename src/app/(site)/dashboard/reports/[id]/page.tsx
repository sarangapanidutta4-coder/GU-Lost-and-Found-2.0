import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldQuestion } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getItem } from "@/services/items";
import { getClaimsForItem, getContactRow, getMatches, signProofs } from "@/services/user";
import { StatusBadge, TypeBadge } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/states";
import { ClaimReview } from "@/components/items/claim-review";
import { MyReportActions } from "@/components/items/my-report-actions";
import { ItemCard } from "@/components/items/item-card";
import { buttonStyles } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Report details", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ReportDetailPage({ params }: { params: { id: string } }) {
  const { user } = await requireUser(`/dashboard/reports/${params.id}`);
  const item = await getItem(params.id);
  if (!item || item.user_id !== user.id) notFound();
  const [claims, matches, contact] = await Promise.all([getClaimsForItem(item.id), getMatches(user.id, item.id), getContactRow(item.id)]);
  const proofs = await signProofs(claims);

  return (
    <div className="space-y-8">
      <Link href="/dashboard/reports" className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-700 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden />All reports</Link>

      <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-navy-100">
        <div className="mb-2 flex flex-wrap gap-2"><TypeBadge type={item.type} /><StatusBadge status={item.status} /></div>
        <h1 className="font-display text-2xl font-extrabold text-navy-900">{item.title}</h1>
        <p className="mt-1 text-sm text-navy-500">{item.category?.name} · {item.location?.name} · {formatDate(item.event_date)}</p>
        <p className="mt-3 max-w-2xl whitespace-pre-line text-sm text-navy-700">{item.description}</p>
        {item.status === "pending" && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Waiting for moderator review. You’ll get a notification when it’s approved.</p>}
        {item.status === "rejected" && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">This report was not approved. You can edit it and it will be reviewed again.</p>}
        {contact && (
          <p className="mt-4 text-xs text-navy-500">Private contact on file: {contact.contact_email ?? "—"}{contact.contact_phone ? ` · ${contact.contact_phone}` : ""} (only visible to you and moderators)</p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <MyReportActions id={item.id} status={item.status} redirectAfterDelete="/dashboard/reports" />
          {["approved", "recovered"].includes(item.status) && <Link href={`/items/${item.id}`} className={buttonStyles({ variant: "ghost", size: "sm" })}>View public page</Link>}
        </div>
      </div>

      {matches.length > 0 && (
        <section aria-labelledby="m-h">
          <h2 id="m-h" className="mb-3 font-display text-xl font-bold text-navy-900">Possible matches</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{matches.map((m) => <ItemCard key={m.other.id} item={m.other} />)}</div>
        </section>
      )}

      {item.type === "found" && (
        <section aria-labelledby="c-h">
          <h2 id="c-h" className="mb-3 font-display text-xl font-bold text-navy-900">Claims</h2>
          {claims.length === 0 ? (
            <EmptyState icon={ShieldQuestion} title="No claims yet" description="When someone says this item is theirs, their answers appear here for you to verify." />
          ) : (
            <div className="space-y-4">{claims.map((c, i) => <ClaimReview key={c.id} claim={c} proofUrl={proofs[c.id]} claimantLabel={`Claimant ${i + 1}`} />)}</div>
          )}
        </section>
      )}
    </div>
  );
}
