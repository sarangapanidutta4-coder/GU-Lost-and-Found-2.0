"use client";

import { useRouter } from "next/navigation";
import { Bell, CheckCheck, CheckCircle2, HandHelping, MessageSquare, ShieldCheck, ShieldX, Sparkles, Trash2, XCircle } from "lucide-react";
import { deleteNotification, markAllNotificationsRead, markNotificationRead } from "@/actions/engagement";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useServerAction } from "@/hooks/use-server-action";
import { cn, timeAgo } from "@/lib/utils";
import type { NotificationRow } from "@/types";

const ICONS: Record<string, { icon: typeof Bell; cls: string }> = {
  report_approved: { icon: CheckCircle2, cls: "bg-green-50 text-green-700" },
  report_rejected: { icon: XCircle, cls: "bg-red-50 text-red-600" },
  possible_match: { icon: Sparkles, cls: "bg-cyan-50 text-cyan-600" },
  claim_submitted: { icon: ShieldCheck, cls: "bg-amber-50 text-amber-700" },
  claim_approved: { icon: CheckCircle2, cls: "bg-green-50 text-green-700" },
  claim_rejected: { icon: ShieldX, cls: "bg-red-50 text-red-600" },
  claim_more_info: { icon: HandHelping, cls: "bg-blue-50 text-blue-700" },
  item_recovered: { icon: CheckCheck, cls: "bg-green-50 text-green-700" },
  message: { icon: MessageSquare, cls: "bg-navy-50 text-navy-700" },
};

export function NotificationPanel({ items, compact = false }: { items: NotificationRow[]; compact?: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const { run, pending } = useServerAction();
  const unread = items.filter((n) => !n.is_read).length;

  if (!items.length) {
    return <EmptyState icon={Bell} title="No notifications yet" description="We’ll let you know when a report is reviewed, a match is found, or someone submits a claim." />;
  }

  const open = (n: NotificationRow) => {
    run(() => markNotificationRead(n.id), () => {
      if (n.link) router.push(n.link);
      else router.refresh();
    });
  };

  return (
    <div>
      {!compact && unread > 0 && (
        <div className="mb-3 flex justify-end">
          <Button size="sm" variant="outline" loading={pending} onClick={() => run(() => markAllNotificationsRead(), (r) => { toast(r.ok ? "All notifications marked as read." : r.error, r.ok ? "success" : "error"); router.refresh(); })}>
            <CheckCheck className="h-4 w-4" aria-hidden />Mark all as read
          </Button>
        </div>
      )}
      <ul className="divide-y divide-navy-100 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-navy-100">
        {items.map((n) => {
          const meta = ICONS[n.type] ?? { icon: Bell, cls: "bg-navy-50 text-navy-700" };
          const Icon = meta.icon;
          const data = n.data as { reply_email?: string; reply_phone?: string; from_name?: string };
          return (
            <li key={n.id} className={cn("flex items-start gap-3 p-4", !n.is_read && "bg-cyan-50/40")}>
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", meta.cls)}><Icon className="h-5 w-5" aria-hidden /></span>
              <button type="button" onClick={() => open(n)} className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:underline">
                <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  {n.title}
                  {!n.is_read && <span className="h-2 w-2 rounded-full bg-cyan-500" aria-label="Unread" />}
                </p>
                {n.body && <p className="mt-0.5 whitespace-pre-line text-sm text-navy-600">{n.body}</p>}
                {(data.reply_email || data.reply_phone) && (
                  <p className="mt-1 text-xs font-medium text-navy-700">Reply to {data.from_name ?? "sender"}: {[data.reply_email, data.reply_phone].filter(Boolean).join(" · ")}</p>
                )}
                <p className="mt-1 text-xs text-navy-400">{timeAgo(n.created_at)}</p>
              </button>
              {!compact && (
                <button type="button" aria-label="Delete notification" onClick={() => run(() => deleteNotification(n.id), () => router.refresh())} className="rounded-lg p-2 text-navy-400 hover:bg-navy-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
