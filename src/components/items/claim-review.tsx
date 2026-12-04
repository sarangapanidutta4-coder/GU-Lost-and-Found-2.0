"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { answerClaim, reviewClaim } from "@/actions/claims";
import { ClaimBadge } from "@/components/ui/badges";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/confirm";
import { Field, FormMessage, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { useServerAction } from "@/hooks/use-server-action";
import { timeAgo } from "@/lib/utils";
import type { Claim } from "@/types";

/** Reporter / admin view of one claim, with approve / reject / request-more-info. */
export function ClaimReview({ claim, proofUrl, claimantLabel }: { claim: Claim; proofUrl?: string | null; claimantLabel?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { run, pending } = useServerAction();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const open = claim.status === "pending" || claim.status === "more_info";

  const decide = (d: "approved" | "rejected" | "more_info") =>
    run(() => reviewClaim(claim.id, d, note), (r) => {
      setConfirm(false);
      if (r.ok) { toast(r.message ?? "Done."); setNote(""); router.refresh(); }
      else setError(r.error);
    });

  return (
    <div className="space-y-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-navy-500">{claimantLabel ?? "Claim"} · {timeAgo(claim.created_at)}</p>
        <ClaimBadge status={claim.status} />
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-navy-500">Why they believe it’s theirs</p>
        <p className="mt-1 whitespace-pre-line text-sm text-navy-800">{claim.message}</p>
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-navy-500">Unique identifying feature</p>
        <p className="mt-1 whitespace-pre-line text-sm text-navy-800">{claim.unique_feature}</p>
      </div>
      {proofUrl && (
        <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="block w-fit">
          <Image src={proofUrl} alt="Proof uploaded by the claimant" width={160} height={120} unoptimized className="h-28 w-40 rounded-xl object-cover ring-1 ring-navy-100" />
        </a>
      )}
      <div className="flex flex-wrap gap-4 text-sm text-navy-700">
        <span className="flex items-center gap-1.5"><Mail className="h-4 w-4 text-navy-400" aria-hidden />{claim.contact_email}</span>
        {claim.contact_phone && <span className="flex items-center gap-1.5"><Phone className="h-4 w-4 text-navy-400" aria-hidden />{claim.contact_phone}</span>}
      </div>
      {claim.reviewer_note && <p className="rounded-xl bg-navy-50 p-3 text-sm text-navy-700"><strong>Note:</strong> {claim.reviewer_note}</p>}

      {open && (
        <div className="space-y-3 border-t border-navy-100 pt-4">
          <FormMessage error={error} />
          <Field label="Note to claimant (required to request more info)" name={`note-${claim.id}`}>
            <Textarea name={`note-${claim.id}`} rows={2} maxLength={800} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. What is on the lock screen? What cards are inside?" />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button variant="success" size="sm" onClick={() => setConfirm(true)}>Approve claim</Button>
            <Button variant="outline" size="sm" loading={pending} onClick={() => decide("more_info")}>Request more info</Button>
            <Button variant="danger" size="sm" loading={pending} onClick={() => decide("rejected")}>Reject</Button>
          </div>
          <ConfirmationModal open={confirm} title="Approve this claim?" description="Only approve after you are satisfied they own the item. The item will be marked as recovered and your contact details will be shared with the claimant. Meet in a public place on campus." confirmLabel="Approve & share contact" loading={pending} onConfirm={() => decide("approved")} onCancel={() => setConfirm(false)} />
        </div>
      )}
    </div>
  );
}

/** Claimant's answer to a "more information" request. */
export function ClaimReply({ claimId }: { claimId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { run, pending } = useServerAction();
  const [error, setError] = useState<string>();
  return (
    <form
      className="space-y-3"
      onSubmit={(ev) => {
        ev.preventDefault();
        const reply = String(new FormData(ev.currentTarget).get("reply") ?? "");
        run(() => answerClaim(claimId, reply), (r) => {
          if (r.ok) { toast(r.message ?? "Sent."); router.refresh(); } else setError(r.fieldErrors?.reply ?? r.error);
        });
      }}
    >
      <FormMessage error={error} />
      <Field label="Your answer" name={`reply-${claimId}`} required>
        <Textarea name="reply" id={`reply-${claimId}`} rows={3} maxLength={800} required />
      </Field>
      <Button type="submit" variant="accent" size="sm" loading={pending}>Send answer</Button>
    </form>
  );
}
