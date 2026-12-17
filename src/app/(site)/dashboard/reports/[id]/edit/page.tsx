import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportForm } from "@/components/items/report-form";
import { PageHeader } from "@/components/ui/misc";
import { requireUserContext } from "@/lib/auth";
import { reportDefaults } from "@/lib/report-defaults";
import { getCategories, getItem } from "@/services/items";
import { getContactRow } from "@/services/user";

export const metadata: Metadata = { title: "Edit Report", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EditReportPage({ params }: { params: { id: string } }) {
  const { profile, user, isAdmin } = await requireUserContext(`/dashboard/reports/${params.id}/edit`);
  const item = await getItem(params.id);
  if (!item || (item.user_id !== user.id && !isAdmin)) notFound();
  const [categories, contact] = await Promise.all([getCategories(true), getContactRow(item.id)]);
  return (
    <div className="container-page max-w-3xl py-8 sm:py-10">
      <PageHeader title="Edit report" description="Changes to a published report are re-checked by moderators before they appear again." />
      <ReportForm
        type={item.type}
        categories={categories}
        defaults={reportDefaults(profile, user.email)}
        item={item}
        contact={contact}
        afterEditHref={item.user_id === user.id ? `/dashboard/reports/${item.id}` : "/admin/reports"}
      />
    </div>
  );
}
