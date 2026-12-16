import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone, ShieldQuestion } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getClaimsReceived, getMyClaims, getRevealedContact, signProofs } from "@/services/user";
import { PageHeader } from "@/components/ui/misc";
import { EmptyState } from "@/components/ui/states";
import { ClaimBadge, StatusBadge } from "@/components/ui/badges";
import { ClaimReply, ClaimReview } from "@/components/items/claim-review";
import { buttonStyles } from "@/components/ui/button";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "My Claims", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MyClaimsPage() {
  const { user } = await requireUser("/dashboard/claims");
  const [mine, received] = await Promise.all([getMyClaims(user.id), getClaimsReceived(user.id)]);
  const [proofs, contacts] = await Promise.all([
    signProofs(received),
    Promise.all(
      mine.filter((c) => c.status === "approved").map(async (c) => [c.id, await getRevealedContact(c.item_id)] as const)
    ).then(Object.fromEntries),
  ]);

  return (
    <div className="space-y-12">
      <section aria-labelledby="mine-h">
        <PageHeader title="My claims" description="Items you believe are yours. Contact details are shared only after a claim is approved." />
        {mine.length === 0 ? (
          <EmptyState icon={ShieldQuestion} title="No claims yet" description="If you spot your item in the found list, press “Claim This Item” on its page.">
            <Link href="/found" className={buttonStyles({ variant: "accent" })}>Browse found items</Link>
          </EmptyState>
        ) : (
          <ul id="mine-h" className="space-y-4">
            {mine.map((c) => {
              const contact = contacts[c.id];
              return (
                <li key={c.id} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/items/${c.item_id}`} className="font-display text-lg font-bold text-navy-900 hover:underline">{c.item?.title ?? "Item"}</Link>
                    <div className="flex items-center gap-2">{c.item && <StatusBadge status={c.item.status} />}<ClaimBadge status={c.status} /></div>
                  </div>
                  <p className="mt-1 text-xs text-navy-500">Submitted {timeAgo(c.created_at)}</p>
                  {c.reviewer_note && <p className="mt-3 rounded-xl bg-navy-50 p-3 text-sm text-navy-700"><strong>Reviewer:</strong> {c.reviewer_note}</p>}
                  {c.status === "more_info" && <ClaimReply claimId={c.id} />}
                  {c.status === "approved" && contact && (
                    <div className="mt-3 rounded-xl bg-green-50 p-4 text-sm text-green-900 ring-1 ring-green-200">
                      <p className="font-semibold">Approved! Arrange the hand-over:</p>
                      {contact.name && <p className="mt-1">{contact.name}</p>}
                      {contact.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4" aria-hidden />{contact.phone}</p>}
                      {contact.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4" aria-hidden />{contact.email}</p>}
                      {contact.kept_at && <p>Kept at: {contact.kept_at}</p>}
                      <p className="mt-2 text-xs">Meet in a public campus place. Never share OTPs, passwords or banking details.</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {received.length > 0 && (
        <section aria-labelledby="recv-h">
          <h2 id="recv-h" className="mb-4 font-display text-xl font-bold text-navy-900">Claims on my reports</h2>
          <div className="space-y-4">
            {received.map((c, i) => (
              <div key={c.id}>
                <Link href={`/dashboard/reports/${c.item_id}`} className="mb-2 inline-block text-sm font-semibold text-cyan-700 hover:underline">{c.item?.title ?? "Report"}</Link>
                <ClaimReview claim={c} proofUrl={proofs[c.id]} claimantLabel={`Claimant ${i + 1}`} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
