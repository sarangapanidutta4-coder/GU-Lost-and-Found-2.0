import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";
import { requireUserProfile } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { ProfileForm } from "@/components/items/profile-form";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const [{ user, profile }, settings] = await Promise.all([
    requireUserProfile("/dashboard/profile"),
    getSettings(),
  ]);
  const domain = user.email?.split("@")[1]?.toLowerCase() ?? "";
  const verified = settings.allowed_email_domains.some((d) => domain === d.toLowerCase() || domain.endsWith(`.${d.toLowerCase()}`));
  return (
    <div className="max-w-2xl">
      <PageHeader title="Profile" description="Used to pre-fill your reports. Your phone and email are never shown publicly." />
      <p className="mb-5 flex items-center gap-2 text-sm text-navy-600">
        Signed in as <strong className="text-navy-900">{user.email}</strong>
        {verified && <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800"><BadgeCheck className="h-3.5 w-3.5" aria-hidden />University email</span>}
      </p>
      <ProfileForm profile={profile} />
    </div>
  );
}
