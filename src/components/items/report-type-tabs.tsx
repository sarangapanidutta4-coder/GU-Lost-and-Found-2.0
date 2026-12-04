import Link from "next/link";
import { cn } from "@/lib/utils";

const options = [
  { type: "lost", label: "I lost something", href: "/report/lost" },
  { type: "found", label: "I found something", href: "/report/found" },
] as const;

export function ReportTypeTabs({ current }: { current: "lost" | "found" }) {
  return (
    <nav aria-label="Choose report type" className="mb-6 rounded-2xl border border-navy-100 bg-white p-1.5 shadow-card">
      <ul className="grid grid-cols-2 gap-1">
        {options.map((option) => {
          const active = option.type === current;
          return (
            <li key={option.type}>
              <Link
                href={option.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-center rounded-xl px-3 text-center text-sm font-bold transition-colors",
                  active ? "bg-navy-900 text-white shadow-sm" : "text-navy-700 hover:bg-navy-50 hover:text-navy-900",
                )}
              >
                {option.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
