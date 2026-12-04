import { DashboardNav } from "@/components/items/dashboard-nav";
import { requireUser } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard");
  return (
    <div className="container-page mx-auto max-w-[1400px] py-8 sm:py-10">
      <DashboardNav />
      {children}
    </div>
  );
}
