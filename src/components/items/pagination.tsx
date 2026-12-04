import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildQuery } from "@/lib/search-params";
import { cn } from "@/lib/utils";

export function Pagination({ basePath, params, page, pageCount }: { basePath: string; params: Record<string, string | string[] | undefined>; page: number; pageCount: number }) {
  if (pageCount <= 1) return null;
  const href = (p: number) => `${basePath}${buildQuery(params, { page: p > 1 ? String(p) : undefined })}`;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter((p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1);
  const cell = "flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold";
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5">
      {page > 1 && <Link href={href(page - 1)} rel="prev" aria-label="Previous page" className={cn(cell, "text-navy-700 hover:bg-navy-50")}><ChevronLeft className="h-4 w-4" /></Link>}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-navy-400">…</span>}
          <Link href={href(p)} aria-current={p === page ? "page" : undefined} className={cn(cell, p === page ? "bg-navy-900 text-white" : "text-navy-700 hover:bg-navy-50")}>{p}</Link>
        </span>
      ))}
      {page < pageCount && <Link href={href(page + 1)} rel="next" aria-label="Next page" className={cn(cell, "text-navy-700 hover:bg-navy-50")}><ChevronRight className="h-4 w-4" /></Link>}
    </nav>
  );
}
