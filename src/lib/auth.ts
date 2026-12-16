import { cache } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseAuthCookie } from "@/lib/supabase/cookies";
import { isConfigured } from "@/lib/env";
import type { Profile } from "@/types";

export interface CurrentProfileContext {
  user: { id: string; email?: string } | null;
  profile: Profile | null;
  isAdmin: boolean;
  unreadCount: number;
}

export const getCurrentProfile = cache(async (): Promise<CurrentProfileContext> => {
  if (!isConfigured()) return { user: null, profile: null, isAdmin: false, unreadCount: 0 };
  if (!hasSupabaseAuthCookie(cookies().getAll())) {
    return { user: null, profile: null, isAdmin: false, unreadCount: 0 };
  }
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null, isAdmin: false, unreadCount: 0 };

  const unreadCount = Promise.resolve(
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false)
      .then(({ count }) => count ?? 0)
  ).catch(() => 0);
  const [{ data: profile }, { data: admin }, unread] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle(),
    unreadCount,
  ]);
  return {
    user: { id: user.id, email: user.email },
    profile: (profile as Profile) ?? null,
    isAdmin: !!admin,
    unreadCount: unread,
  };
});

export async function getCurrentUser() {
  return (await getCurrentProfile()).user;
}

export async function requireUser(next = "/dashboard") {
  const ctx = await getCurrentProfile();
  if (!ctx.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return ctx as typeof ctx & { user: { id: string; email?: string } };
}

export async function requireAdmin() {
  const ctx = await getCurrentProfile();
  if (!ctx.user) redirect("/admin/login");
  if (!ctx.isAdmin) redirect("/admin/login?error=forbidden");
  return ctx as typeof ctx & { user: { id: string; email?: string } };
}

