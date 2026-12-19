import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isConfigured } from "@/lib/env";
import { hasSupabaseAuthCookie } from "@/lib/supabase/cookies";

const PROTECTED = ["/dashboard", "/report", "/admin"];
const PUBLIC_ADMIN = ["/admin/login"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!isConfigured()) return response;
  const path = request.nextUrl.pathname;
  const needsAuth = PROTECTED.some((p) => path === p || path.startsWith(`${p}/`)) && !PUBLIC_ADMIN.includes(path);
  if (!needsAuth) return response;
  if (!hasSupabaseAuthCookie(request.cookies.getAll())) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  // Use the local session only to choose the redirect; protected pages verify claims server-side.
  let hasSession = false;
  try {
    const { data } = await supabase.auth.getSession();
    hasSession = !!data.session?.user;
  } catch {
    hasSession = false;
  }

  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = path.startsWith("/admin") ? "/admin/login" : "/login";
    url.search = "";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  return response;
}
