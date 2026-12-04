import "server-only";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { logError, userMessage, FRIENDLY_ERROR } from "@/lib/logger";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_MB } from "@/lib/constants";
import { isConfigured } from "@/lib/env";
import type { ActionResult } from "@/types";

export const fail = (error: string, fieldErrors?: Record<string, string>): ActionResult<never> => ({ ok: false, error, fieldErrors });
export const ok = <T = undefined>(data?: T, message?: string): ActionResult<T> => ({ ok: true, data, message });

export async function actionContext() {
  const supabase = createClient();
  if (!isConfigured()) return { supabase, user: null, configured: false as const };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user, configured: true as const };
}

export async function requireActionUser() {
  const ctx = await actionContext();
  if (!ctx.configured) return { ok: false as const, error: fail("The site is not configured yet. Add your Supabase keys first.") };
  if (!ctx.user) return { ok: false as const, error: fail("Please log in to continue.") };
  return { ok: true as const, supabase: ctx.supabase, user: ctx.user };
}

export async function requireActionAdmin() {
  const ctx = await requireActionUser();
  if (!ctx.ok) return ctx;
  const { data } = await ctx.supabase.from("admin_users").select("user_id").eq("user_id", ctx.user.id).maybeSingle();
  if (!data) return { ok: false as const, error: fail("You do not have permission to do that.") };
  return ctx;
}

/** Convert a DB/storage error into a safe message, logging the technical detail for admins. */
export async function dbFail(scope: string, error: { message?: string; code?: string }, userId?: string) {
  const msg = userMessage(error);
  if (msg === FRIENDLY_ERROR) await logError(`${scope}: ${error.message ?? "unknown"}`, { code: error.code, userId });
  return fail(msg);
}

export function formObject(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string") out[k] = v;
  });
  return out;
}

function detectImage(buf: Uint8Array): "jpg" | "png" | "webp" | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) return "webp";
  return null;
}

const CONTENT_TYPE = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

/**
 * Server-side image validation (type, size, and real file signature) + upload.
 * Returns null when no file was provided.
 */
export async function uploadImage(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  file: FormDataEntryValue | null,
  bucket: "item-images" | "claim-proofs"
): Promise<{ path: string; url: string | null } | { error: string } | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (file.size > MAX_IMAGE_BYTES) return { error: `Image must be ${MAX_IMAGE_MB} MB or smaller.` };
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return { error: "Only JPG, PNG or WEBP images are allowed." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectImage(bytes);
  if (!kind) return { error: "That file does not look like a valid JPG, PNG or WEBP image." };

  const path = `${userId}/${randomUUID()}.${kind}`;
  const { error } = await supabase.storage.from(bucket).upload(path, bytes, { contentType: CONTENT_TYPE[kind], upsert: false });
  if (error) {
    await logError(`upload ${bucket}: ${error.message}`, { userId });
    return { error: "We could not upload the image. Please try again." };
  }
  const url = bucket === "item-images" ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : null;
  return { path, url };
}
