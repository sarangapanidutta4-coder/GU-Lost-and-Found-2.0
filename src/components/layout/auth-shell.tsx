import { Lock } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/navbar";

export function AuthShell({ title, description, children, footer, showLogo = false, authMode }: { title: string; description?: string; children: React.ReactNode; footer?: React.ReactNode; showLogo?: boolean; authMode?: "login" | "register" }) {
  return (
    <div className="container-page flex justify-center py-10 sm:py-16">
      <div className="w-full max-w-lg">
        {showLogo && <div className="mb-6 flex justify-center"><Logo /></div>}
        <div className="rounded-[1.75rem] border border-navy-100 bg-white p-6 shadow-lift sm:p-9">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 ring-1 ring-cyan-100"><Lock className="h-5 w-5" aria-hidden /></span>
          <h1 className="font-display text-2xl font-extrabold text-navy-900">{title}</h1>
          {description && <p className="mt-1 text-sm text-navy-600">{description}</p>}
          {authMode && (
            <nav aria-label="Sign in or create account" className="mt-6 grid grid-cols-2 rounded-xl bg-navy-50 p-1">
              <Link href="/login" aria-current={authMode === "login" ? "page" : undefined} className={`rounded-lg px-3 py-2.5 text-center text-sm font-bold transition ${authMode === "login" ? "bg-white text-navy-900 shadow-sm" : "text-navy-600 hover:text-navy-900"}`}>Log in</Link>
              <Link href="/register" aria-current={authMode === "register" ? "page" : undefined} className={`rounded-lg px-3 py-2.5 text-center text-sm font-bold transition ${authMode === "register" ? "bg-white text-navy-900 shadow-sm" : "text-navy-600 hover:text-navy-900"}`}>Create account</Link>
            </nav>
          )}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="mt-5 text-center text-sm text-navy-600">{footer}</p>}
      </div>
    </div>
  );
}
