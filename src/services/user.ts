import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/env";
import { ITEM_SELECT } from "@/services/items";
import type { Claim, Item, ItemContact, ItemContactRow, NotificationRow } from "@/types";

const CLAIM_SELECT = "*, item:items(id,title,type,status,image_url)";

export async function getMyItems(userId: string, limit = 100): Promise<Item[]> {
  if (!isConfigured()) return [];
  const { data } = await createClient().from("items").select(ITEM_SELECT).eq("user_id", userId).order("created_at", { ascending: false }).limit(limit);
  return (data as unknown as Item[]) ?? [];
}

export async function getMyClaims(userId: string): Promise<Claim[]> {
  if (!isConfigured()) return [];
  const { data } = await createClient().from("claims").select(CLAIM_SELECT).eq("claimant_id", userId).order("created_at", { ascending: false });
  return (data as unknown as Claim[]) ?? [];
}

/** Claims submitted on the user's own reports. */
export async function getClaimsReceived(userId: string): Promise<Claim[]> {
  if (!isConfigured()) return [];
  const { data } = await createClient()
    .from("claims")
    .select("*, item:items!inner(id,title,type,status,image_url,user_id)")
    .eq("item.user_id", userId)
    .order("created_at", { ascending: false });
  return (data as unknown as Claim[]) ?? [];
}

export async function getClaimsForItem(itemId: string): Promise<Claim[]> {
  if (!isConfigured()) return [];
  const { data } = await createClient().from("claims").select(CLAIM_SELECT).eq("item_id", itemId).order("created_at", { ascending: false });
  return (data as unknown as Claim[]) ?? [];
}

/** Short-lived signed URLs for private claim proofs (RLS decides who may sign). */
export async function signProofs(claims: Claim[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const supabase = createClient();
  await Promise.all(
    claims.filter((c) => c.proof_path).map(async (c) => {
      const { data } = await supabase.storage.from("claim-proofs").createSignedUrl(c.proof_path!, 3600);
      if (data?.signedUrl) out[c.id] = data.signedUrl;
    })
  );
  return out;
}

export async function getMyClaimStatus(itemId: string, userId: string) {
  const { data } = await createClient().from("claims").select("status").eq("item_id", itemId).eq("claimant_id", userId).maybeSingle();
  return (data?.status as Claim["status"]) ?? null;
}

export async function getNotifications(userId: string, limit = 50): Promise<NotificationRow[]> {
  if (!isConfigured()) return [];
  const { data } = await createClient().from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(limit);
  return (data as NotificationRow[]) ?? [];
}

export async function getContactRow(itemId: string): Promise<ItemContactRow | null> {
  const { data } = await createClient().from("item_contacts").select("*").eq("item_id", itemId).maybeSingle();
  return (data as ItemContactRow) ?? null;
}

/** Private contact info; the database only answers for the owner, admins and approved claimants. */
export async function getRevealedContact(itemId: string): Promise<ItemContact | null> {
  const { data, error } = await createClient().rpc("get_item_contact", { p_item: itemId });
  if (error) return null;
  return data as ItemContact;
}

export interface MatchPair { mine: Item; other: Item; score: number }

/** Possible matches between the given user's reports and other approved reports. */
export async function getMatches(userId: string, itemId?: string): Promise<MatchPair[]> {
  if (!isConfigured()) return [];
  const supabase = createClient();
  let q = supabase.from("item_matches").select("lost_item_id,found_item_id,score,status").neq("status", "dismissed").order("created_at", { ascending: false }).limit(20);
  if (itemId) q = q.or(`lost_item_id.eq.${itemId},found_item_id.eq.${itemId}`);
  const { data: rows } = await q;
  if (!rows?.length) return [];
  const ids = Array.from(new Set(rows.flatMap((r) => [r.lost_item_id, r.found_item_id])));
  const { data: items } = await supabase.from("items").select(ITEM_SELECT).in("id", ids).in("status", ["approved", "recovered"]);
  const byId = new Map(((items as unknown as Item[]) ?? []).map((i) => [i.id, i]));
  const pairs: MatchPair[] = [];
  for (const r of rows) {
    const a = byId.get(r.lost_item_id);
    const b = byId.get(r.found_item_id);
    if (!a || !b) continue;
    const mine = a.user_id === userId ? a : b.user_id === userId ? b : null;
    if (!mine) continue;
    pairs.push({ mine, other: mine.id === a.id ? b : a, score: r.score });
  }
  return pairs.slice(0, 6);
}

export async function getMyStats(userId: string) {
  if (!isConfigured()) return { lost: 0, found: 0, pendingClaims: 0, recovered: 0 };
  const supabase = createClient();
  const count = (q: any) => q.then((r: { count: number | null }) => r.count ?? 0);
  const head = { count: "exact" as const, head: true };
  const [lost, found, recovered, mine, received] = await Promise.all([
    count(supabase.from("items").select("id", head).eq("user_id", userId).eq("type", "lost")),
    count(supabase.from("items").select("id", head).eq("user_id", userId).eq("type", "found")),
    count(supabase.from("items").select("id", head).eq("user_id", userId).eq("status", "recovered")),
    count(supabase.from("claims").select("id", head).eq("claimant_id", userId).in("status", ["pending", "more_info"])),
    count(supabase.from("claims").select("id, item:items!inner(user_id)", head).eq("item.user_id", userId).eq("status", "pending")),
  ]);
  return { lost, found, recovered, pendingClaims: mine + received };
}
