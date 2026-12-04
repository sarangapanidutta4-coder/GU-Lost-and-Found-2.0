"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Flag, HandHelping, MessageSquare, Share2, ShieldCheck, Link2 } from "lucide-react";
import { contactReporter, reportAbuse, reportMatch } from "@/actions/engagement";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { ClaimForm } from "@/components/items/claim-form";
import { useServerAction } from "@/hooks/use-server-action";
import { REPORT_REASONS } from "@/lib/constants";
import type { ClaimStatus, ItemType } from "@/types";

interface Props {
  itemId: string;
  title: string;
  type: ItemType;
  locationName: string;
  loggedIn: boolean;
  isOwner: boolean;
  canClaim: boolean;
  claimStatus?: ClaimStatus | null;
  myItems: { id: string; title: string }[];
  defaultEmail?: string;
  defaultPhone?: string;
}

type ModalKind = "match" | "contact" | "claim" | "share" | "abuse" | null;

export function ItemActions(p: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [modal, setModal] = useState<ModalKind>(null);
  const [error, setError] = useState<string>();
  const { run, pending } = useServerAction();
  const [copied, setCopied] = useState(false);

  const open = (k: ModalKind) => {
    if (!p.loggedIn && k !== "share") return router.push(`/login?next=${encodeURIComponent(`/items/${p.itemId}`)}`);
    setError(undefined);
    setModal(k);
  };
  const close = () => setModal(null);
  const finish = (r: { ok: boolean; message?: string; error?: string }) => {
    if (r.ok) { toast(r.message ?? "Done."); close(); router.refresh(); }
    else setError(r.error);
  };

  const url = typeof window !== "undefined" ? `${window.location.origin}/items/${p.itemId}` : `/items/${p.itemId}`;
  const shareLine = `${p.title} — GU Lost & Found 2.0`;
  const shareSub = `${p.type === "found" ? "Found" : "Lost"} near ${p.locationName}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { toast("Could not copy the link.", "error"); }
  };

  return (
    <div className="space-y-3">
      {!p.isOwner && (
        <div className="grid gap-3 sm:grid-cols-2">
          {p.canClaim && (
            p.claimStatus ? (
              <p className="flex items-center gap-2 rounded-xl bg-navy-50 px-4 py-3 text-sm font-medium text-navy-700 sm:col-span-2"><ShieldCheck className="h-4 w-4" aria-hidden />You have already claimed this item. Track it under My Claims.</p>
            ) : (
              <Button variant="primary" size="lg" className="sm:col-span-2" onClick={() => open("claim")}><ShieldCheck className="h-5 w-5" aria-hidden />Claim This Item</Button>
            )
          )}
          <Button variant="outline" onClick={() => open("contact")}><MessageSquare className="h-4 w-4" aria-hidden />Contact Reporter</Button>
          <Button variant="outline" onClick={() => open("match")}><HandHelping className="h-4 w-4" aria-hidden />Report a Match</Button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" size="sm" onClick={() => open("share")}><Share2 className="h-4 w-4" aria-hidden />Share</Button>
        {!p.isOwner && <Button variant="ghost" size="sm" onClick={() => open("abuse")}><Flag className="h-4 w-4" aria-hidden />Report a problem</Button>}
      </div>

      <Modal open={modal === "claim"} onClose={close} title="I believe this is mine" description="Answer a few questions so the reporter can verify ownership. Nobody can claim an item without review.">
        <ClaimForm itemId={p.itemId} defaultEmail={p.defaultEmail} defaultPhone={p.defaultPhone} onDone={close} />
      </Modal>

      <Modal open={modal === "contact"} onClose={close} title="Contact the reporter" description="Your message is delivered as a notification. Their phone and email stay private.">
        <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget); run(() => contactReporter(fd), finish); }}>
          <FormMessage error={error} />
          <input type="hidden" name="item_id" value={p.itemId} />
          <Field label="Message" name="message" required><Textarea name="message" rows={4} maxLength={800} required placeholder="Say who you are and why you’re getting in touch." /></Field>
          <label className="flex items-start gap-2.5 text-sm text-navy-800">
            <input type="checkbox" name="share_contact" className="mt-0.5 h-4 w-4 rounded border-navy-300 text-cyan-600 focus:ring-cyan-500" />
            Share my email/phone so they can reply to me
          </label>
          <Button type="submit" variant="accent" className="w-full" loading={pending}>Send message</Button>
        </form>
      </Modal>

      <Modal open={modal === "match"} onClose={close} title="Report a match" description={`Link one of your own approved reports to “${p.title}”. Both reporters will be notified.`}>
        {p.myItems.length === 0 ? (
          <p className="text-sm text-navy-600">You don’t have an approved {p.type === "lost" ? "found" : "lost"} report yet. <a className="font-semibold text-cyan-700 underline" href={`/report/${p.type === "lost" ? "found" : "lost"}`}>Create one</a> and it can be matched here.</p>
        ) : (
          <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); const mine = String(new FormData(ev.currentTarget).get("mine") ?? ""); run(() => reportMatch(p.itemId, mine), finish); }}>
            <FormMessage error={error} />
            <Field label="Your report" name="mine" required>
              <Select name="mine" required defaultValue="">
                <option value="" disabled>Choose a report</option>
                {p.myItems.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
              </Select>
            </Field>
            <Button type="submit" variant="accent" className="w-full" loading={pending}>Report match</Button>
          </form>
        )}
      </Modal>

      <Modal open={modal === "abuse"} onClose={close} title="Report a problem" description="Tell our moderators what’s wrong with this report.">
        <form className="space-y-4" onSubmit={(ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget); run(() => reportAbuse(fd), finish); }}>
          <FormMessage error={error} />
          <input type="hidden" name="item_id" value={p.itemId} />
          <Field label="Reason" name="reason" required>
            <Select name="reason" required defaultValue="">
              <option value="" disabled>Select a reason</option>
              {REPORT_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </Select>
          </Field>
          <Field label="Details (optional)" name="details"><Textarea name="details" rows={3} maxLength={800} /></Field>
          <Button type="submit" variant="danger" className="w-full" loading={pending}>Submit report</Button>
        </form>
      </Modal>

      <Modal open={modal === "share"} onClose={close} title="Share this report" description="Private contact details are never included.">
        <div className="rounded-xl bg-navy-50 p-4">
          <p className="font-display font-bold text-navy-900">{shareLine}</p>
          <p className="text-sm text-navy-600">{shareSub}</p>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <a className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${shareLine}\n${shareSub}\n${url}`)}`}>
            <Link2 className="h-4 w-4" aria-hidden />WhatsApp
          </a>
          <Button variant="outline" onClick={copy}>{copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy link"}</Button>
          <Button variant="outline" onClick={() => { if (navigator.share) navigator.share({ title: shareLine, text: shareSub, url }).catch(() => {}); else copy(); }}><Share2 className="h-4 w-4" />Share</Button>
        </div>
      </Modal>
    </div>
  );
}
