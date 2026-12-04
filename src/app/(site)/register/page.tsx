import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { RegisterForm } from "@/components/layout/auth-forms";
import { FormMessage } from "@/components/ui/form";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Create an account", description: "Join GU Lost & Found 2.0 to report and recover items on the Gauhati University campus." };
export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }: { searchParams: { error?: string } }) {
  if (await getCurrentUser()) redirect("/dashboard");
  const settings = await getSettings();
  return (
    <AuthShell
      authMode="register"
      title="Create your account"
      description="It takes less than a minute. We’ll email you a verification link."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-cyan-700 hover:underline">Log in</Link></>}
    >
      {searchParams.error === "oauth" && <div className="mb-4"><FormMessage error="Google sign-up was cancelled or failed. Check Google provider and redirect URL settings in Supabase, then try again." /></div>}
      <RegisterForm domains={settings.allowed_email_domains} />
    </AuthShell>
  );
}
