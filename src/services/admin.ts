import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/env";
import { ITEM_SELECT } from "@/services/items";
import type { AbuseReport, AdminAnalytics, Claim, Item, ItemStatus, Profile } from "@/types";

const ADMIN_PAGE = 20;
const clean = (v: string) => v.replace(/[%_,()\\*:"'`]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

export interface Paged<T> {
  rows: T[];
  total: number;
  page: number;
  pageCount: number;
}

export const getAnalytics = cache(async (): Promise<AdminAnalytics | null> => {
  if (!isConfigured()) return null;
  const { data, error } = await createClient().rpc("get_admin_analytics");
  if (error) return null;
  return data as AdminAnalytics;
});

export async function adminListItems(opts: { status?: string; type?: string; q?: string; page?: number }): Promise<Paged<Item>> {
  const page = Math.max(1, opts.page ?? 1);
  const empty = { rows: [], total: 0, page, pageCount: 1 };
  if (!isConfigured()) return empty;
  let q = createClient().from("items").select(ITEM_SELECT, { count: "exact" });
  const statuses: ItemStatus[] = ["pending", "approved", "rejected", "flagged", "recovered", "hidden"];
  if (opts.status && statuses.includes(opts.status as ItemStatus)) q = q.eq("status", opts.status);
  if (opts.type === "lost" || opts.type === "found") q = q.eq("type", opts.type);
  for (const w of clean(opts.q ?? "").toLowerCase().split(" ").filter(Boolean).slice(0, 5)) q = q.ilike("search_text", `%${w}%`);
  const { data, count } = await q.order("created_at", { ascending: false }).range((page - 1) * ADMIN_PAGE, page * ADMIN_PAGE - 1);
  const total = count ?? 0;
  return { rows: (data as unknown as Item[]) ?? [], total, page, pageCount: Math.max(1, Math.ceil(total / ADMIN_PAGE)) };
}

export async function adminListUsers(opts: { q?: string; filter?: string; page?: number }): Promise<Paged<Profile & { is_admin: boolean }>> {
  const page = Math.max(1, opts.page ?? 1);
  const empty = { rows: [], total: 0, page, pageCount: 1 };
  if (!isConfigured()) return empty;
  const supabase = createClient();
  let q = supabase.from("profiles").select("*", { count: "exact" });
  const term = clean(opts.q ?? "");
  if (term) q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
  if (opts.filter === "flagged") q = q.eq("is_flagged", true);
  if (opts.filter === "suspended") q = q.eq("is_suspended", true);
  const { data, count } = await q.order("created_at", { ascending: false }).range((page - 1) * ADMIN_PAGE, page * ADMIN_PAGE - 1);
  const { data: admins } = await supabase.from("admin_users").select("user_id");
  const adminIds = new Set((admins ?? []).map((a: { user_id: string }) => a.user_id));
  const total = count ?? 0;
  return {
    rows: ((data as Profile[]) ?? []).map((p) => ({ ...p, is_admin: adminIds.has(p.id) })),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / ADMIN_PAGE)),
  };
}

export async function adminListClaims(status?: string): Promise<Claim[]> {
  if (!isConfigured()) return [];
  let q = createClient().from("claims").select("*, item:items(id,title,type,status,image_url)").order("created_at", { ascending: false }).limit(100);
  if (status === "open") q = q.in("status", ["pending", "more_info"]);
  else if (status && ["approved", "rejected"].includes(status)) q = q.eq("status", status);
  const { data } = await q;
  return (data as unknown as Claim[]) ?? [];
}

export async function adminListAbuse(status: "open" | "all" = "open"): Promise<AbuseReport[]> {
  if (!isConfigured()) return [];
  let q = createClient().from("reports").select("*, item:items(id,title,status,type)").order("created_at", { ascending: false }).limit(100);
  if (status === "open") q = q.eq("status", "open");
  const { data } = await q;
  return (data as unknown as AbuseReport[]) ?? [];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  is_resolved: boolean;
  created_at: string;
}

export async function adminListMessages(onlyOpen = true): Promise<ContactMessage[]> {
  if (!isConfigured()) return [];
  let q = createClient().from("contact_messages").select("*").order("created_at", { ascending: false }).limit(50);
  if (onlyOpen) q = q.eq("is_resolved", false);
  const { data } = await q;
  return (data as ContactMessage[]) ?? [];
}

export interface LogRow {
  id: number;
  created_at: string;
  message?: string;
  action?: string;
  entity_type?: string;
  context?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export async function adminLogs(): Promise<{ errors: LogRow[]; activity: LogRow[] }> {
  if (!isConfigured()) return { errors: [], activity: [] };
  const supabase = createClient();
  const [e, a] = await Promise.all([
    supabase.from("error_logs").select("*").order("created_at", { ascending: false }).limit(15),
    supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(20),
  ]);
  return { errors: (e.data as LogRow[]) ?? [], activity: (a.data as LogRow[]) ?? [] };
}
