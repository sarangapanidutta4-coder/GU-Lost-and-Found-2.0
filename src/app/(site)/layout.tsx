import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SetupBanner } from "@/components/layout/setup-banner";
import { getCurrentProfile } from "@/lib/auth";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const context = await getCurrentProfile();
  return (
    <>
      <SetupBanner />
      <Navbar context={context} />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <Footer />
      <MobileNav loggedIn={!!context.user} unread={context.unreadCount} />
    </>
  );
}
