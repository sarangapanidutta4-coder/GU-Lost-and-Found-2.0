import type { Metadata } from "next";
import { getCategories, getLocations } from "@/services/items";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/ui/misc";
import { CategoryEditor, LocationEditor, SettingsForm } from "@/components/items/admin-settings-forms";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const [settings, categories, locations] = await Promise.all([getSettings(), getCategories(true), getLocations(true)]);
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Email domains, moderation rules, categories and campus locations." />
      <SettingsForm domains={settings.allowed_email_domains} autoApprove={settings.auto_approve_reports} perDay={settings.max_reports_per_day} />
      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryEditor rows={categories} />
        <LocationEditor rows={locations} />
      </div>
    </div>
  );
}
