import Link from "next/link";
import { SearchBar } from "@/components/layout/search-bar";
import { FilterPanel } from "@/components/items/filter-panel";
import { ItemGrid } from "@/components/items/item-grid";
import { Pagination } from "@/components/items/pagination";
import { PageHeader } from "@/components/ui/misc";
import { getCategories, getLocations, searchItems } from "@/services/items";
import { parseSearchParams } from "@/lib/search-params";

type Raw = Record<string, string | string[] | undefined>;

export async function BrowseView({ basePath, fixedType, title, description, searchParams }: { basePath: string; fixedType?: "lost" | "found"; title: string; description: string; searchParams: Raw }) {
  const parsed = parseSearchParams(searchParams);
  const [result, categories, locations] = await Promise.all([searchItems(parsed, fixedType), getCategories(), getLocations()]);

  const values: Record<string, string> = {};
  for (const [k, v] of Object.entries(searchParams)) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val) values[k] = val;
  }
  const activeCount = ["show", "status", "category", "location", "department", "since", "hostel"].filter((k) => values[k]).length;
  const typeTabs = [
    { label: "All items", href: "/browse", active: !fixedType },
    { label: "Lost", href: "/lost", active: fixedType === "lost" },
    { label: "Found", href: "/found", active: fixedType === "found" },
  ];

  return (
    <div className="container-page py-8 sm:py-12">
      <PageHeader title={title} description={description} />
      <nav aria-label="Browse item type" className="mb-5">
        <ul className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-navy-100 bg-white p-1 shadow-sm">
          {typeTabs.map((tab) => (
            <li key={tab.href}>
              <Link href={tab.href} aria-current={tab.active ? "page" : undefined} className={`block whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition-colors ${tab.active ? "bg-navy-900 text-white" : "text-navy-700 hover:bg-navy-50"}`}>
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <SearchBar defaultValue={values.q ?? ""} action={basePath} className="mb-6" />
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <FilterPanel basePath={basePath} fixedType={fixedType} categories={categories} locations={locations} values={values} activeCount={activeCount} />
        <section aria-label="Results">
          <p className="mb-4 rounded-xl border border-navy-100 bg-white px-4 py-3 text-sm text-navy-600" aria-live="polite">
            {result.total} {result.total === 1 ? "item" : "items"} found{values.q ? " for " + values.q : ""}
          </p>
          <ItemGrid items={result.items} emptyTitle={fixedType ? `No ${fixedType} items found.` : "No items found."} clearHref={activeCount || values.q ? basePath : undefined} />
          <Pagination basePath={basePath} params={values} page={result.page} pageCount={result.pageCount} />
        </section>
      </div>
    </div>
  );
}
