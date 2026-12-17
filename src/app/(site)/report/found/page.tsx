import type { Metadata } from "next";
import { ReportForm } from "@/components/items/report-form";
import { ReportTypeTabs } from "@/components/items/report-type-tabs";
import { PageHeader } from "@/components/ui/misc";
import { requireUserProfile } from "@/lib/auth";
import { reportDefaults } from "@/lib/report-defaults";
import { getCategories } from "@/services/items";

export const metadata: Metadata = { title: "Report a Found Item" };
export const dynamic = "force-dynamic";

export default async function ReportFoundPage() {
  const [{ profile, user }, categories] = await Promise.all([
    requireUserProfile("/report/found"),
    getCategories(),
  ]);
  return (
    <div className="container-page max-w-3xl py-8 sm:py-10">
      <PageHeader title="Report a found item" description="Thank you for helping a fellow student. Leave out any detail only the real owner would know." />
      <ReportTypeTabs current="found" />
      <ReportForm type="found" categories={categories} defaults={reportDefaults(profile, user.email)} />
    </div>
  );
}
