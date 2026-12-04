import type { Metadata } from "next";
import Link from "next/link";
import { adminListAbuse, adminListItems, adminListMessages } from "@/services/admin";
import { PageHeader } from "@/components/ui/misc";
import { EmptyState } from "@/components/ui/states";
import { StatusBadge, TypeBadge } from "@/components/ui/badges";
import { AbuseActions, AdminItemActions, MessageActions } from "@/components/items/admin-actions";
import { REPORT_REASONS } from "@/lib/constants";
import { ShieldCheck } from "lucide-react";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Moderation Queue" };

export default async function ModerationPage() {
  const [pending, flagged, abuse, messages] = await Promise.all([
    adminListItems({ status: "pending" }),
    adminListItems({ status: "flagged" }),
    adminListAbuse("open"),
    adminListMessages(true),
  ]);
  const reason = (v: string) => REPORT_REASONS.find((r) => r.value === v)?.label ?? v;
  const empty = !pending.rows.length && !flagged.rows.length && !abuse.length && !messages.length;

  const itemList = (rows: typeof pending.rows) => (
    <ul className="space-y-3">
      {rows.map((i) => (
        <li key={i.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
          <div className="mb-1 flex flex-wrap items-center gap-2"><TypeBadge type={i.type} /><StatusBadge status={i.status} /><span className="text-xs text-navy-500">{timeAgo(i.created_at)}</span></div>
          <Link href={`/items/${i.id}`} className="font-semibold text-navy-900 hover:underline">{i.title}</Link>
          <p className="mb-1 text-sm text-navy-500">{i.category?.name} · {i.location?.name} · by {i.reporter_name}</p>
          <p className="mb-3 line-clamp-2 text-sm text-navy-700">{i.description}</p>
          {i.image_url && <a href={i.image_url} target="_blank" rel="noopener noreferrer" className="mb-3 inline-block text-xs font-semibold text-cyan-700 hover:underline">Review uploaded image</a>}
          <AdminItemActions id={i.id} status={i.status} />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="space-y-10">
      <PageHeader title="Moderation queue" description="Everything that needs a human decision." />
      {empty && <EmptyState icon={ShieldCheck} title="All clear." description="Nothing is waiting for moderation right now." />}

      {pending.rows.length > 0 && <section aria-labelledby="p-h"><h2 id="p-h" className="mb-3 font-display text-xl font-bold text-navy-900">Pending reports ({pending.total})</h2>{itemList(pending.rows)}</section>}
      {flagged.rows.length > 0 && <section aria-labelledby="f-h"><h2 id="f-h" className="mb-3 font-display text-xl font-bold text-navy-900">Flagged reports ({flagged.total})</h2>{itemList(flagged.rows)}</section>}

      {abuse.length > 0 && (
        <section aria-labelledby="a-h">
          <h2 id="a-h" className="mb-3 font-display text-xl font-bold text-navy-900">Abuse reports ({abuse.length})</h2>
          <ul className="space-y-3">
            {abuse.map((r) => (
              <li key={r.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
                <p className="text-sm"><span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">{reason(r.reason)}</span> <span className="text-navy-500">· {timeAgo(r.created_at)}</span></p>
                <Link href={`/items/${r.item_id}`} className="mt-2 block font-semibold text-navy-900 hover:underline">{r.item?.title ?? "Report"}</Link>
                {r.details && <p className="mt-1 text-sm text-navy-700">“{r.details}”</p>}
                <div className="mt-3 flex flex-wrap items-center gap-3"><AbuseActions id={r.id} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {messages.length > 0 && (
        <section aria-labelledby="m-h">
          <h2 id="m-h" className="mb-3 font-display text-xl font-bold text-navy-900">Contact messages ({messages.length})</h2>
          <ul className="space-y-3">
            {messages.map((m) => (
              <li key={m.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100">
                <p className="text-sm font-semibold text-navy-900">{m.name} <span className="font-normal text-navy-500">· {m.email} · {timeAgo(m.created_at)}</span></p>
                <p className="mt-1 whitespace-pre-line text-sm text-navy-700">{m.message}</p>
                <div className="mt-3"><MessageActions id={m.id} resolved={m.is_resolved} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
