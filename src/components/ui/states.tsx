import { AlertTriangle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon, title, description, children, className }: { icon: LucideIcon; title: string; description?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-14 text-center", className)}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-500">
        <Icon className="h-7 w-7" aria-hidden />
      </div>
      <h3 className="font-display text-lg font-bold text-navy-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-navy-600">{description}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong.", description = "Please try again.", children }: { title?: string; description?: string; children?: React.ReactNode }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl bg-red-50 px-6 py-14 text-center ring-1 ring-red-100">
      <AlertTriangle className="mb-3 h-9 w-9 text-red-500" aria-hidden />
      <h3 className="font-display text-lg font-bold text-navy-900">{title}</h3>
      <p className="mt-1 text-sm text-navy-600">{description}</p>
      {children && <div className="mt-5 flex gap-3">{children}</div>}
    </div>
  );
}
