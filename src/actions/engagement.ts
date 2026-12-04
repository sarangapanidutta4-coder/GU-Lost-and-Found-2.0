"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";
import { verifyCaptcha } from "@/lib/captcha";
import { actionContext, dbFail, fail, formObject, ok, requireActionUser } from "@/lib/action-helpers";
import { abuseSchema, contactFormSchema, contactMessageSchema, profileSchema, zodFieldErrors } from "@/lib/validation";
import type { ActionResult } from "@/types";

export async function reportAbuse(fd: FormData): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const parsed = abuseSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Choose a reason.", zodFieldErrors(parsed.error));
  const { error } = await ctx.supabase.from("reports").insert({ ...parsed.data, reporter_id: ctx.user.id });
  if (error) return dbFail("report abuse", error, ctx.user.id);
  return ok(undefined, "Thank you. Our moderators will review this report.");
}

export async function contactReporter(fd: FormData): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const parsed = contactMessageSchema.safeParse({
    item_id: fd.get("item_id"),
    message: fd.get("message"),
    share_contact: fd.get("share_contact") === "on",
  });
  if (!parsed.success) return fail("Please check your message.", zodFieldErrors(parsed.error));
  const { error } = await ctx.supabase.rpc("send_contact_message", {
    p_item: parsed.data.item_id,
    p_message: parsed.data.message,
    p_share_contact: parsed.data.share_contact ?? false,
  });
  if (error) return dbFail("contact reporter", error, ctx.user.id);
  return ok(undefined, "Message sent. The reporter will see it in their notifications.");
}

export async function reportMatch(itemId: string, myItemId: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  if (!myItemId) return fail("Choose one of your reports to link.");
  const { error } = await ctx.supabase.rpc("report_match", { p_item: itemId, p_my_item: myItemId });
  if (error) return dbFail("report match", error, ctx.user.id);
  revalidatePath("/", "layout");
  return ok(undefined, "Match reported. The other reporter has been notified.");
}

export async function markNotificationRead(id: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  await ctx.supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", ctx.user.id);
  revalidatePath("/", "layout");
  return ok();
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  await ctx.supabase.from("notifications").update({ is_read: true }).eq("user_id", ctx.user.id).eq("is_read", false);
  revalidatePath("/", "layout");
  return ok(undefined, "All notifications marked as read.");
}

export async function deleteNotification(id: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  await ctx.supabase.from("notifications").delete().eq("id", id).eq("user_id", ctx.user.id);
  revalidatePath("/", "layout");
  return ok();
}

export async function updateProfile(fd: FormData): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const parsed = profileSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodFieldErrors(parsed.error));
  const v = parsed.data;
  const { error } = await ctx.supabase
    .from("profiles")
    .update({
      full_name: v.full_name,
      department: v.department ?? null,
      programme: v.programme ?? null,
      semester: v.semester ?? null,
      college: v.college ?? null,
      hostel: v.hostel ?? null,
      phone: v.phone ?? null,
    })
    .eq("id", ctx.user.id);
  if (error) return dbFail("update profile", error, ctx.user.id);
  revalidatePath("/", "layout");
  return ok(undefined, "Profile saved.");
}

export async function submitContactForm(fd: FormData): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx.configured) return fail("The site is not configured yet.");
  if (String(fd.get("website") ?? "") !== "") return ok(undefined, "Thanks! We will get back to you."); // honeypot
  if (!rateLimit("contact", 5, 30 * 60_000).ok) return fail("Too many messages. Please try again later.");
  if (!(await verifyCaptcha(String(fd.get("cf-turnstile-response") ?? "")))) return fail("Please complete the CAPTCHA check.");
  const parsed = contactFormSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodFieldErrors(parsed.error));
  const { error } = await createClient()
    .from("contact_messages")
    .insert({ ...parsed.data, user_id: ctx.user?.id ?? null });
  if (error) return dbFail("contact form", error);
  return ok(undefined, "Thanks! We will get back to you.");
}
