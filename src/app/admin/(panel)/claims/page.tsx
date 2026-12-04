import type { Metadata } from "next";
import Link from "next/link";
import { ShieldQuestion } from "lucide-react";
import { adminListClaims } from "@/services/admin";
import { signProofs } from "@/services/user";
import { PageHeader } from "@/components/ui/misc";
import { EmptyState } from "@/components/ui/states";
import { ClaimReview } from "@/components/items/claim-review";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage Claims" };

const tabs = [
  { value: "open", label: "Open" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

export default async function AdminClaims({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status && tabs.some((t) => t.value === searchParams.status) ? searchParams.status : "open";
  const claims = await adminListClaims(status);
  const proofs = await signProofs(claims);
  return (
    <div>
      <PageHeader title="Manage claims" description="Review ownership claims. Approving a claim marks the item as recovered and shares contact details." />
      <nav aria-label="Claim filter" className="mb-5 flex gap-2">
        {tabs.map((t) => (
          <Link key={t.value} href={`/admin/claims?status=${t.value}`} aria-current={status === t.value ? "page" : undefined} className={cn("rounded-xl px-4 py-2 text-sm font-semibold", status === t.value ? "bg-navy-900 text-white" : "bg-white text-navy-700 ring-1 ring-navy-100 hover:bg-navy-50")}>{t.label}</Link>
        ))}
      </nav>
      {claims.length === 0 ? (
        <EmptyState icon={ShieldQuestion} title="No claims here." description="New ownership claims will appear in this list." />
      ) : (
        <div className="space-y-5">
          {claims.map((c) => (
            <div key={c.id}>
              <Link href={`/items/${c.item_id}`} className="mb-2 inline-block text-sm font-semibold text-cyan-700 hover:underline">{c.item?.title ?? "Item"}</Link>
              <ClaimReview claim={c} proofUrl={proofs[c.id]} claimantLabel="Claimant" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
