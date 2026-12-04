"use server";

import { revalidatePath } from "next/cache";
import { dbFail, fail, formObject, ok, requireActionUser, uploadImage } from "@/lib/action-helpers";
import { claimSchema, zodFieldErrors } from "@/lib/validation";
import type { ActionResult } from "@/types";

export async function createClaim(fd: FormData): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const { supabase, user } = ctx;

  const parsed = claimSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodFieldErrors(parsed.error));

  const { data: item } = await supabase.from("items").select("id,type,status").eq("id", parsed.data.item_id).maybeSingle();
  if (!item || item.type !== "found") return fail("Only found items can be claimed.");

  const proof = await uploadImage(supabase, user.id, fd.get("proof"), "claim-proofs");
  if (proof && "error" in proof) return fail(proof.error, { proof: proof.error });

  const { error } = await supabase.from("claims").insert({
    ...parsed.data,
    claimant_id: user.id,
    proof_path: proof && !("error" in proof) ? proof.path : null,
  });
  if (error) return dbFail("create claim", error, user.id);
  revalidatePath("/", "layout");
  return ok(undefined, "Claim submitted. The reporter has been notified.");
}

/** Item owner (or admin) decision on a claim. */
export async function reviewClaim(claimId: string, decision: "approved" | "rejected" | "more_info", note?: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const cleanNote = (note ?? "").trim().slice(0, 800);
  if (decision === "more_info" && cleanNote.length < 5) return fail("Tell the claimant what you need to know.", { note: "Add a short question or request." });

  const { data, error } = await ctx.supabase
    .from("claims")
    .update({ status: decision, reviewer_note: cleanNote || null })
    .eq("id", claimId)
    .select("id");
  if (error) return dbFail("review claim", error, ctx.user.id);
  if (!data?.length) return fail("You cannot review this claim.");
  revalidatePath("/", "layout");
  const msg = decision === "approved" ? "Claim approved. The item is now marked as recovered." : decision === "rejected" ? "Claim rejected." : "More information requested.";
  return ok(undefined, msg);
}

/** Claimant answers a "more information" request. */
export async function answerClaim(claimId: string, reply: string): Promise<ActionResult> {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx.error;
  const text = reply.trim();
  if (text.length < 5) return fail("Please add a little more detail.", { reply: "Please add a little more detail." });

  const { data: claim } = await ctx.supabase.from("claims").select("message").eq("id", claimId).eq("claimant_id", ctx.user.id).maybeSingle();
  if (!claim) return fail("Claim not found.");
  const message = `${claim.message}\n\nAdditional information: ${text}`;
  if (message.length > 1500) return fail("That reply is too long. Please shorten it.", { reply: "Too long. Keep it brief." });

  const { error } = await ctx.supabase.from("claims").update({ message }).eq("id", claimId).eq("claimant_id", ctx.user.id);
  if (error) return dbFail("answer claim", error, ctx.user.id);
  revalidatePath("/", "layout");
  return ok(undefined, "Thanks. Your answer was sent to the reporter.");
}
