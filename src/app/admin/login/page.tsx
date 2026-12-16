import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { LoginForm } from "@/components/layout/auth-forms";
import { FormMessage } from "@/components/ui/form";
import { SetupBanner } from "@/components/layout/setup-banner";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export default function AdminLoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  return (
    <>
      <SetupBanner />
      <AuthShell showLogo title="Admin sign in" description="Restricted to Lost & Found, GU moderators." footer={<Link href="/" className="font-semibold text-cyan-700 hover:underline">Back to the site</Link>}>
        {searchParams.error === "forbidden" && <div className="mb-4"><FormMessage error="This account does not have administrator access." /></div>}
        <LoginForm admin next={safeNext(searchParams.next, "/admin")} />
      </AuthShell>
    </>
  );
}
