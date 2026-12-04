"use server";

import { revalidatePath } from "next/cache";
import { dbFail, fail, ok, requireActionAdmin } from "@/lib/action-helpers";
import type { ActionResult, ItemStatus } from "@/types";

const STATUSES: ItemStatus[] = ["pending", "approved", "rejected", "flagged", "recovered", "hidden"];
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const done = (msg: string) => {
  revalidatePath("/", "layout");
  return ok(undefined, msg);
};

export async function adminSetItemStatus(id: string, status: ItemStatus): Promise<ActionResult> {
  if (!STATUSES.includes(status)) return fail("Invalid status.");
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const { error } = await ctx.supabase.from("items").update({ status }).eq("id", id);
  if (error) return dbFail("admin set status", error, ctx.user.id);
  return done(`Report marked as ${status}.`);
}

export async function adminDeleteItem(id: string): Promise<ActionResult> {
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const { data: item } = await ctx.supabase.from("items").select("image_path").eq("id", id).maybeSingle();
  const { error } = await ctx.supabase.from("items").delete().eq("id", id);
  if (error) return dbFail("admin delete item", error, ctx.user.id);
  if (item?.image_path) await ctx.supabase.storage.from("item-images").remove([item.image_path]);
  return done("Report deleted.");
}

export async function adminModerateUser(userId: string, patch: { is_flagged?: boolean; is_suspended?: boolean }): Promise<ActionResult> {
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  if (userId === ctx.user.id) return fail("You cannot moderate your own account.");
  const clean: Record<string, boolean> = {};
  if (typeof patch.is_flagged === "boolean") clean.is_flagged = patch.is_flagged;
  if (typeof patch.is_suspended === "boolean") clean.is_suspended = patch.is_suspended;
  const { error } = await ctx.supabase.from("profiles").update(clean).eq("id", userId);
  if (error) return dbFail("moderate user", error, ctx.user.id);
  return done("User updated.");
}

export async function adminResolveAbuse(reportId: string, status: "reviewed" | "dismissed"): Promise<ActionResult> {
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const { error } = await ctx.supabase.from("reports").update({ status }).eq("id", reportId);
  if (error) return dbFail("resolve abuse", error, ctx.user.id);
  return done(status === "reviewed" ? "Marked as reviewed." : "Report dismissed.");
}

export async function adminResolveMessage(id: string, is_resolved: boolean): Promise<ActionResult> {
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const { error } = await ctx.supabase.from("contact_messages").update({ is_resolved }).eq("id", id);
  if (error) return dbFail("resolve message", error, ctx.user.id);
  return done(is_resolved ? "Message resolved." : "Message re-opened.");
}

export async function adminSaveCategory(fd: FormData): Promise<ActionResult> {
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 60) return fail("Enter a name (2–60 characters).", { name: "Enter a name (2–60 characters)." });
  const icon = String(fd.get("icon") ?? "package").trim().slice(0, 30) || "package";
  const { error } = await ctx.supabase.from("categories").insert({ name, slug: slugify(name), icon });
  if (error) return dbFail("add category", error, ctx.user.id);
  return done("Category added.");
}

export async function adminSaveLocation(fd: FormData): Promise<ActionResult> {
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 80) return fail("Enter a name (2–80 characters).", { name: "Enter a name (2–80 characters)." });
  const { error } = await ctx.supabase.from("locations").insert({ name, slug: slugify(name) });
  if (error) return dbFail("add location", error, ctx.user.id);
  return done("Location added.");
}

export async function adminToggleActive(table: "categories" | "locations", id: string, is_active: boolean): Promise<ActionResult> {
  if (table !== "categories" && table !== "locations") return fail("Invalid request.");
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const { error } = await ctx.supabase.from(table).update({ is_active }).eq("id", id);
  if (error) return dbFail("toggle active", error, ctx.user.id);
  return done(is_active ? "Enabled." : "Disabled.");
}

export async function adminSaveSettings(fd: FormData): Promise<ActionResult> {
  const ctx = await requireActionAdmin();
  if (!ctx.ok) return ctx.error;
  const domains = String(fd.get("allowed_email_domains") ?? "")
    .split(/[\s,]+/)
    .map((d) => d.trim().toLowerCase().replace(/^@/, ""))
    .filter(Boolean);
  if (domains.some((d) => !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d))) {
    return fail("One of the domains looks invalid.", { allowed_email_domains: "Use domains like gauhati.ac.in, separated by commas." });
  }
  const perDay = Math.min(50, Math.max(1, Number(fd.get("max_reports_per_day")) || 5));
  const rows = [
    { key: "allowed_email_domains", value: domains },
    { key: "auto_approve_reports", value: fd.get("auto_approve_reports") === "on" },
    { key: "max_reports_per_day", value: perDay },
  ];
  for (const r of rows) {
    const { error } = await ctx.supabase.from("settings").upsert({ ...r, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) return dbFail("save settings", error, ctx.user.id);
  }
  return done("Settings saved.");
}
