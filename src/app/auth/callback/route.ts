import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/env";
import { safeNext } from "@/lib/utils";

/** Email-verification, password-reset and OAuth redirects land here. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"), "/dashboard");
  const flow = url.searchParams.get("flow") === "signup" ? "signup" : "login";
  const failurePage = flow === "signup" ? "/register" : "/login";

  if (url.searchParams.has("error")) {
    return NextResponse.redirect(new URL(`${failurePage}?error=oauth`, url.origin));
  }

  if (code && isConfigured()) {
    const { error } = await createClient().auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
    return NextResponse.redirect(new URL(`${failurePage}?error=oauth`, url.origin));
  }

  if (url.searchParams.has("flow")) {
    return NextResponse.redirect(new URL(`${failurePage}?error=oauth`, url.origin));
  }

  return NextResponse.redirect(new URL("/login?error=link", url.origin));
}
