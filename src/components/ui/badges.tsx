import { CLAIM_META, STATUS_META, TYPE_META } from "@/lib/constants";
import { categoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";
import type { ClaimStatus, ItemStatus, ItemType } from "@/types";

const pill = "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset";

export function TypeBadge({ type, className }: { type: ItemType; className?: string }) {
  const m = TYPE_META[type];
  return <span className={cn(pill, m.className, className)}>{m.label}</span>;
}

export function StatusBadge({ status, className }: { status: ItemStatus; className?: string }) {
  const m = STATUS_META[status];
  return <span className={cn(pill, "normal-case tracking-normal text-xs font-semibold", m.className, className)}>{m.label}</span>;
}

export function ClaimBadge({ status }: { status: ClaimStatus }) {
  const m = CLAIM_META[status];
  return <span className={cn(pill, "normal-case tracking-normal text-xs font-semibold", m.className)}>{m.label}</span>;
}

export function CategoryBadge({ name, icon, className }: { name: string; icon?: string; className?: string }) {
  const Icon = categoryIcon(icon);
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-700", className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {name}
    </span>
  );
}
