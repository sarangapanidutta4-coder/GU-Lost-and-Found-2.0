import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { ForgotForm } from "@/components/layout/auth-forms";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Forgot your password?" description="Enter your email and we’ll send you a reset link." footer={<Link href="/login" className="font-semibold text-cyan-700 hover:underline">Back to log in</Link>}>
      <ForgotForm />
    </AuthShell>
  );
}
