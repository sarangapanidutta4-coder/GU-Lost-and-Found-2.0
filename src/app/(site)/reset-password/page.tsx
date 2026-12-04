import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { ResetForm } from "@/components/layout/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  const user = await getCurrentUser();
  return (
    <AuthShell title="Choose a new password" description="Pick something you don’t use anywhere else.">
      {user ? (
        <ResetForm />
      ) : (
        <p className="text-sm text-navy-700">
          Your reset link has expired. <Link href="/forgot-password" className="font-semibold text-cyan-700 hover:underline">Request a new one</Link>.
        </p>
      )}
    </AuthShell>
  );
}
