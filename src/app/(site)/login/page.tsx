import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { LoginForm } from "@/components/layout/auth-forms";
import { FormMessage } from "@/components/ui/form";
import { getCurrentUser } from "@/lib/auth";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = safeNext(searchParams.next, "/dashboard");
  if (await getCurrentUser()) redirect(next);
  return (
    <AuthShell
      authMode="login"
      title="Welcome back"
      description="Log in to report items, track claims and see notifications."
      footer={<>New to Lost &amp; Found, GU? <Link href="/register" className="font-semibold text-cyan-700 hover:underline">Create an account</Link></>}
    >
      {searchParams.error === "link" && <div className="mb-4"><FormMessage error="That link has expired or was already used. Please log in or request a new one." /></div>}
      {searchParams.error === "oauth" && <div className="mb-4"><FormMessage error="Google sign-in was cancelled or failed. Check Google provider and redirect URL settings in Supabase, then try again." /></div>}
      <LoginForm next={next} />
    </AuthShell>
  );
}
