"use client";

import Link from "next/link";
import { Check, CheckCheck, EyeOff, Flag, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import { adminDeleteItem, adminModerateUser, adminResolveAbuse, adminResolveMessage, adminSetItemStatus } from "@/actions/admin";
import { ActionButton } from "@/components/ui/confirm";
import { buttonStyles } from "@/components/ui/button";
import type { ItemStatus } from "@/types";

const ico = "h-4 w-4";

export function AdminItemActions({ id, status }: { id: string; status: ItemStatus }) {
  const set = (s: ItemStatus) => () => adminSetItemStatus(id, s);
  return (
    <div className="flex flex-wrap gap-2">
      {["pending", "rejected", "flagged", "hidden"].includes(status) && (
        <ActionButton variant="success" label={<><Check className={ico} aria-hidden />{status === "hidden" ? "Unhide" : "Approve"}</>} action={set("approved")} />
      )}
      {["pending", "approved", "flagged"].includes(status) && (
        <ActionButton variant="outline" label={<><X className={ico} aria-hidden />Reject</>} confirm="Reject this report? The reporter will be notified." action={set("rejected")} />
      )}
      {status === "approved" && <ActionButton variant="outline" label={<><CheckCheck className={ico} aria-hidden />Mark recovered</>} confirm="Mark this item as recovered?" action={set("recovered")} />}
      {status === "recovered" && <ActionButton variant="outline" label={<><RotateCcw className={ico} aria-hidden />Reopen</>} action={set("approved")} />}
      {["approved", "pending", "flagged", "rejected"].includes(status) && <ActionButton variant="outline" label={<><EyeOff className={ico} aria-hidden />Hide</>} confirm="Hide this report from public view?" action={set("hidden")} />}
      {["approved", "pending"].includes(status) && <ActionButton variant="outline" label={<><Flag className={ico} aria-hidden />Flag</>} action={set("flagged")} />}
      <Link href={`/dashboard/reports/${id}/edit`} className={buttonStyles({ variant: "outline", size: "sm" })}><Pencil className={ico} aria-hidden />Edit</Link>
      <ActionButton variant="danger" label={<><Trash2 className={ico} aria-hidden />Delete</>} confirm="Permanently delete this report and its image? This cannot be undone." action={() => adminDeleteItem(id)} />
    </div>
  );
}

export function AdminUserActions({ id, flagged, suspended, isAdmin }: { id: string; flagged: boolean; suspended: boolean; isAdmin: boolean }) {
  if (isAdmin) return <span className="text-xs font-semibold text-cyan-700">Administrator</span>;
  return (
    <div className="flex flex-wrap gap-2">
      <ActionButton variant="outline" label={flagged ? "Unflag" : "Flag user"} action={() => adminModerateUser(id, { is_flagged: !flagged })} />
      <ActionButton
        variant={suspended ? "success" : "danger"}
        label={suspended ? "Reinstate" : "Suspend"}
        confirm={suspended ? "Allow this user to post and claim again?" : "Suspend this user? They will not be able to post, claim or message."}
        action={() => adminModerateUser(id, { is_suspended: !suspended })}
      />
    </div>
  );
}

export function AbuseActions({ id }: { id: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <ActionButton variant="success" label="Mark reviewed" action={() => adminResolveAbuse(id, "reviewed")} />
      <ActionButton variant="outline" label="Dismiss" action={() => adminResolveAbuse(id, "dismissed")} />
    </div>
  );
}

export function MessageActions({ id, resolved }: { id: string; resolved: boolean }) {
  return <ActionButton variant="outline" label={resolved ? "Re-open" : "Mark resolved"} action={() => adminResolveMessage(id, !resolved)} />;
}
