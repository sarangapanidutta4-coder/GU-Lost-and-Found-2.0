import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SetupBanner } from "@/components/layout/setup-banner";
import { getCurrentProfile } from "@/lib/auth";

async function SiteChrome() {
  const context = await getCurrentProfile();
  return (
    <>
      <Navbar context={context} />
      <MobileNav loggedIn={!!context.user} unread={context.unreadCount} />
    </>
  );
}

function SiteChromeFallback() {
  return (
    <>
      <header aria-hidden className="sticky top-0 z-40 h-16 border-b border-navy-100 bg-white/95" />
      <nav aria-hidden className="fixed inset-x-0 bottom-0 z-40 h-14 border-t border-navy-100 bg-white md:hidden" />
    </>
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SetupBanner />
      <Suspense fallback={<SiteChromeFallback />}>
        <SiteChrome />
      </Suspense>
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <Footer />
    </>
  );
}
