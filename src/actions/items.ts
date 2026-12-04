"use server";

import { revalidatePath } from "next/cache";
import { rateLimit } from "@/lib/rate-limit";
import { dbFail, fail, formObject, ok, requireActionUser, uploadImage } from "@/lib/action-helpers";
import { foundItemSchema, lostItemSchema, zodFieldErrors } from "@/lib/validation";
import { ID_WARNING_SLUGS } from "@/lib/constants";
import { publicName } from "@/lib/utils";
import type { ActionResult, ItemType } from "@/types";

/** Create (itemId = null) or update a lost/found report. All validation is repeated server-side. */
export async function saveItem(
  type: ItemType,
  itemId: string | null,
  fd: FormData
): Promise<ActionResult<{ id: string; status: string; created: boolean }>> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const { supabase, user } = ctx;

  if (!itemId && !rateLimit("report", 20, 60 * 60_000).ok) return fail("You are submitting too quickly. Please wait a little.");

  const schema = type === "lost" ? lostItemSchema : foundItemSchema;
  const parsed = schema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodFieldErrors(parsed.error));
  const v = parsed.data as Record<string, any>;

  const { data: profile } = await supabase.from("profiles").select("full_name,department,email,phone,is_suspended").eq("id", user.id).maybeSingle();
  if (profile?.is_suspended) return fail("Your account is restricted. Please contact the administrators.");

  const { data: cat, error: categoryError } = await supabase.from("categories").select("id,slug").eq("slug", v.category_slug).maybeSingle();
  if (categoryError) {
    return fail("Category data is not accessible yet. Run database/report-form-update.sql in the Supabase SQL Editor.", {
      category_slug: "Category lookup is unavailable until the database update is applied.",
    });
  }
  if (!cat) return fail("This category has not been added to the database yet. Run database/report-form-update.sql in the Supabase SQL Editor.", { category_slug: "This category is not available in the database yet." });

  // The form accepts any location text. Keep the existing FK valid by attaching
  // those reports to the generic "other" reference row and storing the text below.
  const { data: otherLocation } = await supabase.from("locations").select("id").eq("slug", "other").maybeSingle();
  if (!otherLocation) return fail("Free-text locations are not configured. Please contact an administrator.", { location_detail: "Location input is unavailable right now." });

  let existing: { id: string; user_id: string; image_url: string | null; image_path: string | null } | null = null;
  if (itemId) {
    const { data } = await supabase.from("items").select("id,user_id,image_url,image_path").eq("id", itemId).maybeSingle();
    if (!data) return fail("Report not found.");
    existing = data;
  }

  const upload = await uploadImage(supabase, user.id, fd.get("image"), "item-images");
  if (upload && "error" in upload) return fail(upload.error, { image: upload.error });
  if (upload && ID_WARNING_SLUGS.includes(cat.slug) && fd.get("confirm_redacted") !== "on") {
    return fail("Please confirm you have hidden sensitive numbers.", { confirm_redacted: "Please confirm before uploading an ID or document photo." });
  }

  const reporterName = publicName(v.reporter_name || profile?.full_name);
  const row = {
    title: v.title,
    description: v.description,
    category_id: cat.id,
    location_id: otherLocation.id,
    location_detail: v.location_detail,
    event_date: v.event_date,
    event_time: v.event_time ?? null,
    brand: v.brand ?? null,
    color: v.color ?? null,
    model: v.model ?? null,
    identifying_features: v.identifying_features ?? null,
    condition: v.condition ?? null,
    additional_notes: v.additional_notes ?? null,
    reporter_name: reporterName,
    reporter_department: v.reporter_department ?? profile?.department ?? null,
    ...(upload && !("error" in upload) ? { image_url: upload.url, image_path: upload.path } : {}),
  };
  const contact = {
    contact_phone: v.contact_phone ?? profile?.phone ?? null,
    contact_email: v.contact_email ?? profile?.email ?? null,
    programme: v.programme ?? null,
    semester: v.semester ?? null,
    college: v.college ?? null,
    hostel: v.hostel ?? null,
    kept_at: v.kept_at ?? null,
    approx_value: v.approx_value ?? null,
  };

  if (!existing) {
    const { data, error } = await supabase.from("items").insert({ ...row, type, user_id: user.id }).select("id,status").single();
    if (error || !data) return dbFail("create item", error ?? {}, user.id);
    const { error: cErr } = await supabase.from("item_contacts").insert({ item_id: data.id, ...contact });
    if (cErr) {
      await supabase.from("items").delete().eq("id", data.id);
      return dbFail("create item_contacts", cErr, user.id);
    }
    revalidatePath("/", "layout");
    return ok({ id: data.id, status: data.status, created: true });
  }

  const { data: upd, error } = await supabase.from("items").update(row).eq("id", existing.id).select("id,status").single();
  if (error || !upd) return dbFail("update item", error ?? {}, user.id);
  const { data: rows } = await supabase.from("item_contacts").update(contact).eq("item_id", existing.id).select("item_id");
  if (!rows?.length) await supabase.from("item_contacts").insert({ item_id: existing.id, ...contact });
  revalidatePath("/", "layout");
  return ok({ id: upd.id, status: upd.status, created: false });
}

export async function markRecovered(itemId: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const { error } = await ctx.supabase.from("items").update({ status: "recovered" }).eq("id", itemId);
  if (error) return dbFail("mark recovered", error, ctx.user.id);
  revalidatePath("/", "layout");
  return ok(undefined, "Marked as recovered.");
}

export async function hideOwnItem(itemId: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const { error } = await ctx.supabase.from("items").update({ status: "hidden" }).eq("id", itemId).eq("user_id", ctx.user.id);
  if (error) return dbFail("hide item", error, ctx.user.id);
  revalidatePath("/", "layout");
  return ok(undefined, "Report hidden from public view.");
}

export async function deleteOwnItem(itemId: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const { data: item } = await ctx.supabase.from("items").select("image_path").eq("id", itemId).eq("user_id", ctx.user.id).maybeSingle();
  if (!item) return fail("Report not found.");
  const { error } = await ctx.supabase.from("items").delete().eq("id", itemId).eq("user_id", ctx.user.id);
  if (error) return dbFail("delete item", error, ctx.user.id);
  if (item.image_path) await ctx.supabase.storage.from("item-images").remove([item.image_path]);
  revalidatePath("/", "layout");
  return ok(undefined, "Report deleted.");
}
