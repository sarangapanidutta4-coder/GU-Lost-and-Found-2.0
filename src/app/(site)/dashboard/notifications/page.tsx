import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getNotifications } from "@/services/user";
import { NotificationPanel } from "@/components/items/notification-panel";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Notifications", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const { user } = await requireUser("/dashboard/notifications");
  const items = await getNotifications(user.id, 100);
  return (
    <div className="max-w-2xl">
      <PageHeader title="Notifications" description="Reviews, matches, claims and messages." />
      <NotificationPanel items={items} />
    </div>
  );
}
