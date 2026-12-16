import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/env";
import { PAGE_SIZE } from "@/lib/constants";
import type { Category, Item, Location, PublicStats, SearchParams } from "@/types";

export const ITEM_SELECT =
  "id,type,title,description,category_id,location_id,location_detail,event_date,event_time,brand,color,model,identifying_features,condition,additional_notes,image_url,image_path,status,user_id,reporter_name,reporter_department,created_at,updated_at," +
  "category:categories(id,name,slug,icon),location:locations(id,name,slug)";

/** Strip characters that have meaning inside PostgREST filters / LIKE patterns. */
const clean = (v: string) => v.replace(/[%_,()\\*:"'`]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

export async function getCategories(includeInactive = false): Promise<Category[]> {
  if (!isConfigured()) return [];
  try {
    let q = createClient().from("categories").select("*").order("sort_order").order("name");
    if (!includeInactive) q = q.eq("is_active", true);
    const { data } = await q;
    return (data as Category[]) ?? [];
  } catch (e) {
    console.error("getCategories", e);
    return [];
  }
}

export async function getLocations(includeInactive = false): Promise<Location[]> {
  if (!isConfigured()) return [];
  try {
    let q = createClient().from("locations").select("*").order("sort_order").order("name");
    if (!includeInactive) q = q.eq("is_active", true);
    const { data } = await q;
    return (data as Location[]) ?? [];
  } catch (e) {
    console.error("getLocations", e);
    return [];
  }
}

export async function getPublicStats(): Promise<PublicStats> {
  const empty = { lost: 0, found: 0, recovered: 0, users: 0 };
  if (!isConfigured()) return empty;
  try {
    const { data } = await createClient().rpc("get_public_stats");
    return (data as PublicStats) ?? empty;
  } catch {
    return empty;
  }
}

export interface SearchResult {
  items: Item[];
  total: number;
  page: number;
  pageCount: number;
}

export async function searchItems(p: SearchParams, fixedType?: "lost" | "found"): Promise<SearchResult> {
  const page = Math.max(1, Number(p.page) || 1);
  const empty = { items: [], total: 0, page, pageCount: 1 };
  if (!isConfigured()) return empty;
  try {
    const supabase = createClient();
    const [cats, locs] = await Promise.all([
      p.category ? getCategories(true) : Promise.resolve([]),
      p.hostel || p.location ? getLocations(true) : Promise.resolve([]),
    ]);
    const type = fixedType ?? p.type;
    const words = clean(p.q ?? "").toLowerCase().split(" ").filter(Boolean).slice(0, 6);
    const relevance = p.sort === "relevance" && words.length > 0;

    let q = supabase.from("items").select(ITEM_SELECT, { count: "exact" });
    q = p.status === "recovered" ? q.eq("status", "recovered") : p.status === "available" ? q.eq("status", "approved") : q.in("status", ["approved", "recovered"]);
    if (type) q = q.eq("type", type);
    for (const w of words) q = q.ilike("search_text", `%${w}%`);

    if (p.category) {
      const c = cats.find((x) => x.slug === p.category);
      if (c) q = q.eq("category_id", c.id);
    }
    if (p.hostel) {
      const ids = locs.filter((l) => l.slug.includes("hostel")).map((l) => l.id);
      if (ids.length) q = q.in("location_id", ids);
    } else if (p.location) {
      const l = locs.find((x) => x.slug === p.location);
      if (l) q = q.eq("location_id", l.id);
    }
    if (p.department) q = q.ilike("reporter_department", `%${clean(p.department)}%`);
    if (p.since) {
      const days = Number(p.since);
      if ([7, 30, 90].includes(days)) {
        q = q.gte("event_date", new Date(Date.now() - days * 86400000).toISOString().slice(0, 10));
      }
    }

    if (p.sort === "oldest") q = q.order("created_at", { ascending: true });
    else if (p.sort === "updated") q = q.order("updated_at", { ascending: false });
    else q = q.order("created_at", { ascending: false });

    if (relevance) q = q.range(0, 99);
    else q = q.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

    const { data, count, error } = await q;
    if (error) throw error;
    let items = (data as unknown as Item[]) ?? [];
    let total = count ?? items.length;

    if (relevance) {
      const score = (i: Item) =>
        words.reduce((s, w) => s + (i.title.toLowerCase().includes(w) ? 3 : 0) + (i.category?.name.toLowerCase().includes(w) ? 1 : 0) + (i.description.toLowerCase().includes(w) ? 1 : 0), 0);
      items = [...items].sort((a, b) => score(b) - score(a));
      total = items.length;
      items = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    }
    return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  } catch (e) {
    console.error("searchItems", e);
    return empty;
  }
}

export async function getRecentItems(limit = 8): Promise<Item[]> {
  if (!isConfigured()) return [];
  try {
    const { data } = await createClient()
      .from("items")
      .select(ITEM_SELECT)
      .in("status", ["approved", "recovered"])
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data as unknown as Item[]) ?? [];
  } catch {
    return [];
  }
}

export const getItem = cache(async (id: string): Promise<Item | null> => {
  if (!isConfigured() || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const { data } = await createClient().from("items").select(ITEM_SELECT).eq("id", id).maybeSingle();
    return (data as unknown as Item) ?? null;
  } catch {
    return null;
  }
});

export async function getRelatedItems(item: Item, limit = 4): Promise<Item[]> {
  if (!isConfigured()) return [];
  try {
    const { data } = await createClient()
      .from("items")
      .select(ITEM_SELECT)
      .in("status", ["approved", "recovered"])
      .eq("category_id", item.category_id)
      .neq("id", item.id)
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data as unknown as Item[]) ?? [];
  } catch {
    return [];
  }
}
