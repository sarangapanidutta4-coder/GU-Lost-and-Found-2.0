import type { LucideIcon } from "lucide-react";
import { cn, initials } from "@/lib/utils";

const tones = {
  navy: "bg-navy-50 text-navy-700",
  cyan: "bg-cyan-50 text-cyan-600",
  green: "bg-green-50 text-green-700",
  orange: "bg-orange-50 text-orange-600",
  red: "bg-red-50 text-red-600",
  amber: "bg-amber-50 text-amber-700",
};

export function StatsCard({ icon: Icon, label, value, tone = "navy", hint }: { icon: LucideIcon; label: string; value: string | number; tone?: keyof typeof tones; hint?: string }) {
  return (
    <div className="rounded-3xl border border-navy-100 bg-white p-5 shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className={cn("mb-4 flex h-11 w-11 items-center justify-center rounded-2xl", tones[tone])}>
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <p className="font-display text-2xl font-extrabold text-navy-900">{value}</p>
      <p className="text-sm text-navy-600">{label}</p>
      {hint && <p className="mt-1 text-xs text-navy-400">{hint}</p>}
    </div>
  );
}

export function UserAvatar({ name, size = "md" }: { name?: string | null; size?: "sm" | "md" | "lg" }) {
  const s = size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm";
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy-700 to-cyan-600 font-bold text-white", s)}>
      {initials(name)}
    </span>
  );
}

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-navy-600">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
