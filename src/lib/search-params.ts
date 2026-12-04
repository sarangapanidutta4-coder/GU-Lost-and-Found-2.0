import type { SearchParams } from "@/types";

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Turns URL query params into a validated SearchParams object. */
export function parseSearchParams(sp: Raw): SearchParams {
  const show = one(sp.show);
  const status = one(sp.status);
  const sort = one(sp.sort);
  return {
    q: one(sp.q).slice(0, 80) || undefined,
    type: show === "lost" || show === "found" ? show : undefined,
    status: show === "recovered" || status === "recovered" ? "recovered" : status === "available" ? "available" : undefined,
    category: one(sp.category) || undefined,
    location: one(sp.location) || undefined,
    department: one(sp.department).slice(0, 80) || undefined,
    hostel: one(sp.hostel) === "1" || undefined,
    since: ["7", "30", "90"].includes(one(sp.since)) ? one(sp.since) : undefined,
    sort: ["newest", "oldest", "updated", "relevance"].includes(sort) ? (sort as SearchParams["sort"]) : undefined,
    page: Math.max(1, Number(one(sp.page)) || 1),
  };
}

/** Builds a query string from the raw params, skipping empty values. */
export function buildQuery(sp: Raw, overrides: Record<string, string | undefined> = {}): string {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...sp, ...overrides })) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val) out.set(k, val);
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}
