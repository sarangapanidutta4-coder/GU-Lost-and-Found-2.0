"use server";

import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";
import { verifyCaptcha } from "@/lib/captcha";
import { fail, ok, formObject } from "@/lib/action-helpers";
import { loginSchema, registerSchema, zodFieldErrors } from "@/lib/validation";
import { safeNext } from "@/lib/utils";
import { SITE } from "@/lib/constants";
import { isConfigured } from "@/lib/env";
import { logError } from "@/lib/logger";
import type { ActionResult } from "@/types";

const NOT_READY = "The site is not configured yet. Add your Supabase keys to .env.local.";

async function domainAllowed(email: string): Promise<boolean> {
  try {
    const { data } = await createClient().from("settings").select("value").eq("key", "allowed_email_domains").maybeSingle();
    const list = Array.isArray(data?.value) ? (data!.value as string[]) : [];
    if (list.length === 0) return true;
    const dom = email.split("@")[1]?.toLowerCase() ?? "";
    return list.some((d) => dom === d.toLowerCase() || dom.endsWith(`.${d.toLowerCase()}`));
  } catch {
    return true; // the database trigger is the authority
  }
}

export async function signUp(fd: FormData): Promise<ActionResult<{ needsVerification: boolean }>> {
  if (!isConfigured()) return fail(NOT_READY);
  if (!rateLimit("signup", 8, 10 * 60_000).ok) return fail("Too many attempts. Please wait a few minutes.");
  if (!(await verifyCaptcha(String(fd.get("cf-turnstile-response") ?? "")))) return fail("Please complete the CAPTCHA check.");

  const parsed = registerSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodFieldErrors(parsed.error));
  const { email, password, full_name } = parsed.data;

  if (!(await domainAllowed(email))) {
    return fail("Registration is limited to approved university email addresses.", { email: "Use your university email address." });
  }
  const { data, error } = await createClient().auth.signUp({
    email,
    password,
    options: { data: { full_name }, emailRedirectTo: `${SITE.url}/auth/callback?next=/dashboard` },
  });
  if (error) {
    await logError(`signUp: ${error.message}`);
    if (/already/i.test(error.message)) return fail("An account with this email already exists. Try logging in.");
    if (/database error|limited/i.test(error.message)) return fail("Registration is limited to approved university email addresses.");
    return fail("We could not create your account. Please try again.");
  }
  return ok({ needsVerification: !data.session });
}

export async function signIn(fd: FormData): Promise<ActionResult<{ redirectTo: string }>> {
  if (!isConfigured()) return fail(NOT_READY);
  if (!rateLimit("login", 12, 10 * 60_000).ok) return fail("Too many attempts. Please wait a few minutes.");
  if (!(await verifyCaptcha(String(fd.get("cf-turnstile-response") ?? "")))) return fail("Please complete the CAPTCHA check.");

  const parsed = loginSchema.safeParse(formObject(fd));
  if (!parsed.success) return fail("Please fix the highlighted fields.", zodFieldErrors(parsed.error));

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (/confirm/i.test(error.message)) return fail("Please verify your email first. Check your inbox for the link.");
    return fail("Incorrect email or password.");
  }
  const next = safeNext(String(fd.get("next") ?? ""), "/dashboard");
  const admin = String(fd.get("admin") ?? "") === "1";
  if (admin) {
    const { data: u } = await supabase.auth.getUser();
    const { data: row } = await supabase.from("admin_users").select("user_id").eq("user_id", u.user?.id ?? "").maybeSingle();
    if (!row) {
      await supabase.auth.signOut();
      return fail("This account does not have administrator access.");
    }
    return ok({ redirectTo: next.startsWith("/admin") ? next : "/admin" });
  }
  return ok({ redirectTo: next });
}

export async function requestPasswordReset(fd: FormData): Promise<ActionResult> {
  if (!isConfigured()) return fail(NOT_READY);
  if (!rateLimit("reset", 5, 15 * 60_000).ok) return fail("Too many attempts. Please wait a few minutes.");
  if (!(await verifyCaptcha(String(fd.get("cf-turnstile-response") ?? "")))) return fail("Please complete the CAPTCHA check.");
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Enter a valid email.", { email: "Enter a valid email." });
  await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${SITE.url}/auth/callback?next=/reset-password` });
  // Same response whether or not the account exists (no account enumeration).
  return ok(undefined, "If an account exists for that email, a reset link is on its way.");
}

export async function updatePassword(fd: FormData): Promise<ActionResult> {
  if (!isConfigured()) return fail(NOT_READY);
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return fail("Use 8+ characters with at least one letter and one number.", { password: "Use 8+ characters with a letter and a number." });
  }
  if (password !== confirm) return fail("Passwords do not match.", { confirm: "Passwords do not match." });
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return fail("Your reset link has expired. Request a new one.");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return fail("We could not update your password. Please try again.");
  return ok(undefined, "Password updated.");
}
