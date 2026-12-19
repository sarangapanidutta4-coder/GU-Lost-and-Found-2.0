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

const getAuthenticatedUser = cache(async (): Promise<CurrentProfileContext["user"]> => {
  if (!isConfigured()) return null;
  if (!hasSupabaseAuthCookie(cookies().getAll())) {
    return null;
  }
  const { data, error } = await createClient().auth.getClaims();
  const id = data?.claims.sub;
  if (error || !data || typeof id !== "string") return null;
  const email = data.claims.email;
  return { id, email: typeof email === "string" ? email : undefined };
});

const getProfileForUser = cache(async (userId: string): Promise<Profile | null> => {
  if (!isConfigured()) return null;
  const { data } = await createClient().from("profiles").select("*").eq("id", userId).maybeSingle();
  return (data as Profile) ?? null;
});

export const isAdminUser = cache(async (userId: string): Promise<boolean> => {
  if (!isConfigured()) return false;
  const { data } = await createClient().from("admin_users").select("user_id").eq("user_id", userId).maybeSingle();
  return !!data;
});

export const getItemViewer = cache(async () => {
  const user = await getAuthenticatedUser();
  if (!user) return { user: null, profile: null, isAdmin: false };

  const [profile, isAdmin] = await Promise.all([
    getProfileForUser(user.id),
    isAdminUser(user.id),
  ]);
  return { user, profile, isAdmin };
});

export const getCurrentProfile = cache(async (): Promise<CurrentProfileContext> => {
  const viewer = await getItemViewer();
  if (!viewer.user) return { ...viewer, unreadCount: 0 };

  const supabase = createClient();
  const unreadCount = Promise.resolve(
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", viewer.user.id)
      .eq("is_read", false)
      .then(({ count }) => count ?? 0)
  ).catch(() => 0);
  return {
    ...viewer,
    unreadCount: await unreadCount,
  };
});

export async function getCurrentUser() {
  return getAuthenticatedUser();
}

export async function requireUser(next = "/dashboard") {
  const user = await getAuthenticatedUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { user };
}

export async function requireUserProfile(next = "/dashboard") {
  const { user } = await requireUser(next);
  const profile = await getProfileForUser(user.id);
  return { user, profile };
}

export async function requireUserContext(next = "/dashboard") {
  const { user } = await requireUser(next);
  const [profile, { data: admin }] = await Promise.all([
    getProfileForUser(user.id),
    createClient().from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle(),
  ]);
  return { user, profile, isAdmin: !!admin };
}

export async function requireAdmin() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/admin/login");
  if (!(await isAdminUser(user.id))) redirect("/admin/login?error=forbidden");
  return { user };
}

