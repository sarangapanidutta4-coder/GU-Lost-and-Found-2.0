import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FileSearch } from "lucide-react";
import { adminListItems } from "@/services/admin";
import { PageHeader } from "@/components/ui/misc";
import { EmptyState } from "@/components/ui/states";
import { StatusBadge, TypeBadge } from "@/components/ui/badges";
import { AdminItemActions } from "@/components/items/admin-actions";
import { Pagination } from "@/components/items/pagination";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage Reports" };

type SP = { status?: string; type?: string; q?: string; page?: string };

export default async function AdminReports({ searchParams }: { searchParams: SP }) {
  const res = await adminListItems({ status: searchParams.status, type: searchParams.type, q: searchParams.q, page: Number(searchParams.page) || 1 });
  const params: Record<string, string> = {};
  for (const k of ["status", "type", "q"] as const) if (searchParams[k]) params[k] = searchParams[k]!;
  return (
    <div>
      <PageHeader title="Manage reports" description={`${res.total} report${res.total === 1 ? "" : "s"} match your filters.`} />
      <form method="get" className="mb-5 grid gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100 sm:grid-cols-[1fr_10rem_9rem_auto]" role="search">
        <div><label htmlFor="q" className="sr-only">Search reports</label><Input name="q" id="q" placeholder="Search title, description, place…" defaultValue={searchParams.q ?? ""} maxLength={60} /></div>
        <div><label htmlFor="status" className="sr-only">Status</label>
          <Select name="status" id="status" defaultValue={searchParams.status ?? ""}>
            <option value="">All statuses</option>
            {["pending", "approved", "rejected", "flagged", "hidden", "recovered"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </Select></div>
        <div><label htmlFor="type" className="sr-only">Type</label>
          <Select name="type" id="type" defaultValue={searchParams.type ?? ""}><option value="">Lost &amp; found</option><option value="lost">Lost</option><option value="found">Found</option></Select></div>
        <Button type="submit" variant="primary">Filter</Button>
      </form>

      {res.rows.length === 0 ? (
        <EmptyState icon={FileSearch} title="No reports found." description="Try changing your search or filters." />
      ) : (
        <ul className="space-y-3">
          {res.rows.map((i) => (
            <li key={i.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
              <div className="flex gap-4">
                {i.image_url ? (
                  <a href={i.image_url} target="_blank" rel="noopener noreferrer" aria-label={`Open image for ${i.title}`} className="relative hidden h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-navy-50 sm:block">
                    <Image src={i.image_url} alt="" fill sizes="96px" className="object-cover" />
                  </a>
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2"><TypeBadge type={i.type} /><StatusBadge status={i.status} /><span className="text-xs text-navy-500">{formatDate(i.created_at)}</span></div>
                  <Link href={`/items/${i.id}`} className="font-display text-lg font-bold text-navy-900 hover:underline">{i.title}</Link>
                  <p className="text-sm text-navy-500">{i.category?.name} · {i.location?.name} · by {i.reporter_name}</p>
                </div>
              </div>
              <div className="mt-3"><AdminItemActions id={i.id} status={i.status} /></div>
            </li>
          ))}
        </ul>
      )}
      <Pagination basePath="/admin/reports" params={params} page={res.page} pageCount={res.pageCount} />
    </div>
  );
}
