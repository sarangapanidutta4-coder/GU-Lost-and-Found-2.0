import type { Metadata } from "next";
import { ReportForm } from "@/components/items/report-form";
import { ReportTypeTabs } from "@/components/items/report-type-tabs";
import { PageHeader } from "@/components/ui/misc";
import { requireUserProfile } from "@/lib/auth";
import { reportDefaults } from "@/lib/report-defaults";
import { getCategories } from "@/services/items";

export const metadata: Metadata = { title: "Report a Lost Item" };
export const dynamic = "force-dynamic";

export default async function ReportLostPage() {
  const [{ profile, user }, categories] = await Promise.all([
    requireUserProfile("/report/lost"),
    getCategories(),
  ]);
  return (
    <div className="container-page max-w-3xl py-8 sm:py-10">
      <PageHeader title="Report a lost item" description="The more detail you give, the easier it is to match your item. Required fields are marked *." />
      <ReportTypeTabs current="lost" />
      <ReportForm type="lost" categories={categories} defaults={reportDefaults(profile, user.email)} />
    </div>
  );
}
