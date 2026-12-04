import "server-only";
import { createServiceClient } from "@/lib/supabase/admin";

/**
 * Logs technical errors for administrators (table error_logs, admin-readable only)
 * and returns a friendly message for normal users. Never throws.
 */
export async function logError(message: string, context: Record<string, unknown> = {}) {
  console.error("[GU-LF]", message, context);
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return;
    await createServiceClient()
      .from("error_logs")
      .insert({ message: message.slice(0, 500), context });
  } catch {
    // never let logging break a request
  }
}

export const FRIENDLY_ERROR = "Something went wrong. Please try again.";

/** Postgres/RLS errors we raise on purpose (trigger messages) are safe to show; others are not. */
export function userMessage(error: { message?: string; code?: string } | null | undefined): string {
  if (!error?.message) return FRIENDLY_ERROR;
  const safe = [
    "Daily report limit reached",
    "Daily claim limit reached",
    "You cannot claim your own report",
    "This item is not open for claims",
    "Registration is limited",
    "Too many messages",
    "Contact details are only shared",
    "You cannot change",
    "Message must be",
    "A match needs",
    "Both reports must",
    "You cannot match",
    "This is your own report",
    "Your account is restricted",
    "Please log in",
    "This claim can no longer be edited",
  ];
  if (safe.some((s) => error.message!.includes(s))) return error.message;
  if (error.code === "23505") return "You have already done this.";
  if (error.code === "42501") return "You do not have permission to do that.";
  return FRIENDLY_ERROR;
}
