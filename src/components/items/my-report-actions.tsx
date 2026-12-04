"use client";

import Link from "next/link";
import { CheckCheck, EyeOff, Pencil, Trash2 } from "lucide-react";
import { deleteOwnItem, hideOwnItem, markRecovered } from "@/actions/items";
import { ActionButton } from "@/components/ui/confirm";
import { buttonStyles } from "@/components/ui/button";
import type { ItemStatus } from "@/types";

/** Owner actions for one report. The database enforces which transitions are allowed. */
export function MyReportActions({ id, status, redirectAfterDelete }: { id: string; status: ItemStatus; redirectAfterDelete?: string }) {
  const canRecover = status === "approved";
  const canHide = ["pending", "approved", "rejected"].includes(status);
  return (
    <div className="flex flex-wrap gap-2">
      <Link href={`/dashboard/reports/${id}/edit`} className={buttonStyles({ variant: "outline", size: "sm" })}><Pencil className="h-4 w-4" aria-hidden />Edit</Link>
      {canRecover && (
        <ActionButton variant="success" label={<><CheckCheck className="h-4 w-4" aria-hidden />Mark recovered</>} confirm="Mark this item as recovered? It will be shown as recovered to everyone." action={() => markRecovered(id)} />
      )}
      {canHide && <ActionButton variant="outline" label={<><EyeOff className="h-4 w-4" aria-hidden />Hide</>} confirm="Hide this report from public view?" action={() => hideOwnItem(id)} />}
      <ActionButton
        variant="danger"
        label={<><Trash2 className="h-4 w-4" aria-hidden />Delete</>}
        confirm="Permanently delete this report? This cannot be undone."
        action={() => deleteOwnItem(id)}
        onSuccess={() => { if (redirectAfterDelete) window.location.assign(redirectAfterDelete); }}
      />
    </div>
  );
}
