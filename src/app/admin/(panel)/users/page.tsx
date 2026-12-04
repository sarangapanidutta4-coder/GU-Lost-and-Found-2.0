import type { Metadata } from "next";
import { Users } from "lucide-react";
import { adminListUsers } from "@/services/admin";
import { PageHeader } from "@/components/ui/misc";
import { EmptyState } from "@/components/ui/states";
import { UserAvatar } from "@/components/ui/misc";
import { AdminUserActions } from "@/components/items/admin-actions";
import { Pagination } from "@/components/items/pagination";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage Users" };

export default async function AdminUsers({ searchParams }: { searchParams: { q?: string; filter?: string; page?: string } }) {
  const res = await adminListUsers({ q: searchParams.q, filter: searchParams.filter, page: Number(searchParams.page) || 1 });
  const params: Record<string, string> = {};
  if (searchParams.q) params.q = searchParams.q;
  if (searchParams.filter) params.filter = searchParams.filter;
  return (
    <div>
      <PageHeader title="Manage users" description={`${res.total} user${res.total === 1 ? "" : "s"}. Contact details here are visible to administrators only.`} />
      <form method="get" role="search" className="mb-5 grid gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100 sm:grid-cols-[1fr_10rem_auto]">
        <div><label htmlFor="q" className="sr-only">Search users</label><Input name="q" id="q" placeholder="Search name or email…" defaultValue={searchParams.q ?? ""} maxLength={60} /></div>
        <div><label htmlFor="filter" className="sr-only">Filter</label>
          <Select name="filter" id="filter" defaultValue={searchParams.filter ?? ""}><option value="">All users</option><option value="flagged">Flagged</option><option value="suspended">Suspended</option></Select></div>
        <Button type="submit" variant="primary">Filter</Button>
      </form>
      {res.rows.length === 0 ? (
        <EmptyState icon={Users} title="No users found." description="Try changing your search or filters." />
      ) : (
        <ul className="space-y-3">
          {res.rows.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar name={u.full_name} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy-900">{u.full_name || "(no name)"}
                    {u.is_flagged && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Flagged</span>}
                    {u.is_suspended && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Suspended</span>}
                  </p>
                  <p className="truncate text-sm text-navy-500">{u.email} · {u.department ?? "—"} · joined {formatDate(u.created_at)}</p>
                </div>
              </div>
              <AdminUserActions id={u.id} flagged={u.is_flagged} suspended={u.is_suspended} isAdmin={u.is_admin} />
            </li>
          ))}
        </ul>
      )}
      <Pagination basePath="/admin/users" params={params} page={res.page} pageCount={res.pageCount} />
    </div>
  );
}
