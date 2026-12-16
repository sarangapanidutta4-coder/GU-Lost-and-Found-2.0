import type { Metadata } from "next";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/layout/navbar";
import { AdminSidebar } from "@/components/ui/admin-sidebar";
import { SetupBanner } from "@/components/layout/setup-banner";
import { requireAdmin } from "@/lib/auth";
import { getAnalytics } from "@/services/admin";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin · Lost & Found, GU" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function AdminSidebarWithBadges() {
  const a = await getAnalytics();
  const badges: Record<string, number> = {
    "/admin/moderation": (a?.pending_reports ?? 0) + (a?.open_abuse_reports ?? 0) + (a?.flagged ?? 0),
    "/admin/claims": a?.pending_claims ?? 0,
  };
  return <AdminSidebar badges={badges} />;
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-screen bg-[#f6f9fc]">
      <SetupBanner />
      <header className="sticky top-0 z-30 border-b border-navy-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="container-page mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4">
          <div className="flex items-center gap-3"><Logo /><span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-bold text-white">ADMIN</span></div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-navy-500 sm:inline">{user.email}</span>
            <form action="/auth/signout" method="post">
              <button type="submit" className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-semibold text-navy-700 hover:bg-navy-50"><LogOut className="h-4 w-4" aria-hidden />Log out</button>
            </form>
          </div>
        </div>
      </header>
      <div className="container-page mx-auto grid max-w-[1400px] gap-6 py-6 lg:grid-cols-[15rem_1fr]">
        <Suspense fallback={<AdminSidebar />}>
          <AdminSidebarWithBadges />
        </Suspense>
        <main id="main" className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
