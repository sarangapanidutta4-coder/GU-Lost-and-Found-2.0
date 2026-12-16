import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin, Mail, Phone, Sparkles, Building2, ShieldAlert, UserRound, Info } from "lucide-react";
import { getItem, getRelatedItems } from "@/services/items";
import { getMatches, getMyClaimStatus, getMyItems, getRevealedContact } from "@/services/user";
import { getCurrentProfile } from "@/lib/auth";
import { CategoryBadge, StatusBadge, TypeBadge } from "@/components/ui/badges";
import { ItemActions } from "@/components/items/item-actions";
import { ItemCard } from "@/components/items/item-card";
import { buttonStyles } from "@/components/ui/button";
import { categoryIcon } from "@/lib/category-icons";
import { cn, formatDate, formatTime, itemLocationText, publicName } from "@/lib/utils";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getItem(params.id);
  if (!item || !["approved", "recovered"].includes(item.status)) return { title: "Item not found", robots: { index: false } };
  const where = item.location?.name ?? "campus";
  const title = `${item.title} — ${SITE.name}`;
  const description = `${item.type === "found" ? "Found" : "Lost"} near ${where}. ${item.description.slice(0, 120)}`;
  return {
    title: item.title,
    description,
    alternates: { canonical: `/items/${item.id}` },
    openGraph: { title, description, type: "article", url: `/items/${item.id}`, images: item.image_url ? [{ url: item.image_url }] : undefined },
    twitter: { card: item.image_url ? "summary_large_image" : "summary", title, description, images: item.image_url ? [item.image_url] : undefined },
  };
}

function Detail({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-600"><Icon className="h-4 w-4" aria-hidden /></span>
      <div>
        <dt className="text-xs font-bold uppercase tracking-wide text-navy-500">{label}</dt>
        <dd className="text-sm font-medium text-navy-900">{value}</dd>
      </div>
    </div>
  );
}

export default async function ItemPage({ params }: Props) {
  const [item, { user, profile, isAdmin }] = await Promise.all([
    getItem(params.id),
    getCurrentProfile(),
  ]);
  if (!item) notFound();

  const isOwner = !!user && user.id === item.user_id;
  const isPublic = ["approved", "recovered"].includes(item.status);
  if (!isPublic && !isOwner && !isAdmin) notFound();

  const [related, claimStatus, myItems, matches, contact] = await Promise.all([
    getRelatedItems(item, 4),
    user && !isOwner ? getMyClaimStatus(item.id, user.id) : Promise.resolve(null),
    user && !isOwner ? getMyItems(user.id, 50) : Promise.resolve([]),
    user && (isOwner || isAdmin) ? getMatches(user.id, item.id) : Promise.resolve([]),
    user && !isOwner ? getRevealedContact(item.id) : Promise.resolve(null),
  ]);

  const Icon = categoryIcon(item.category?.icon);
  const oppositeType = item.type === "lost" ? "found" : "lost";
  const myMatchable = myItems.filter((i) => i.type === oppositeType && i.status === "approved").map((i) => ({ id: i.id, title: i.title }));
  const canClaim = item.type === "found" && item.status === "approved";
  const revealed = !!contact && (contact.phone || contact.email);

  return (
    <div className="container-page py-8 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-navy-500">
        <Link href="/browse" className="hover:text-navy-900">Browse</Link> <span aria-hidden>/</span>{" "}
        <Link href={`/${item.type}`} className="hover:text-navy-900">{item.type === "lost" ? "Lost items" : "Found items"}</Link>
      </nav>

      {!isPublic && (isOwner || isAdmin) && (
        <div role="status" className="mb-5 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>This report is <strong>{item.status === "pending" ? "pending review" : item.status}</strong> and is only visible to you{isAdmin && !isOwner ? " and other admins" : " and the moderators"}.</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className={cn("relative aspect-[4/3] overflow-hidden rounded-3xl bg-navy-50 shadow-card ring-1 ring-navy-100", item.status === "recovered" && "ring-green-300")}>
            {item.image_url ? (
              <Image src={item.image_url} alt={`Photo of ${item.title}`} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
            ) : (
              <div className={cn("flex h-full items-center justify-center bg-gradient-to-br", item.type === "found" ? "from-cyan-50 to-navy-100 text-cyan-600" : "from-orange-50 to-navy-100 text-orange-500")}>
                <Icon className="h-24 w-24 opacity-60" aria-hidden />
                <span className="sr-only">No photo provided</span>
              </div>
            )}
            <div className="absolute left-4 top-4 flex gap-2"><TypeBadge type={item.type} className="bg-white/95 text-sm shadow-sm" /></div>
          </div>
          {item.image_url && (
            <p className="mt-3 flex items-start gap-2 text-xs text-navy-500"><ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />See something that exposes private details? Use “Report a problem” and moderators will remove it.</p>
          )}
        </div>

        <section aria-labelledby="item-title" className="h-fit rounded-3xl border border-navy-100 bg-white p-5 shadow-card sm:p-7 lg:sticky lg:top-24">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <TypeBadge type={item.type} />
            <StatusBadge status={item.status} />
            {item.category && <CategoryBadge name={item.category.name} icon={item.category.icon} />}
          </div>
          <h1 id="item-title" className="font-display text-3xl font-extrabold leading-tight text-navy-900 sm:text-4xl">{item.title}</h1>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-navy-700">{item.description}</p>

          <dl className="mt-6 grid gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100 sm:grid-cols-2">
            <Detail icon={MapPin} label={item.type === "found" ? "Found at" : "Lost at"} value={itemLocationText(item.location, item.location_detail)} />
            <Detail icon={CalendarDays} label="Date" value={formatDate(item.event_date)} />
            <Detail icon={Clock} label="Time" value={formatTime(item.event_time)} />
            <Detail icon={UserRound} label="Reported by" value={publicName(item.reporter_name)} />
            <Detail icon={Building2} label="Department" value={item.reporter_department} />
            <Detail icon={Info} label="Brand / Model" value={[item.brand, item.model].filter(Boolean).join(" ")} />
            <Detail icon={Info} label="Colour" value={item.color} />
            <Detail icon={Info} label="Condition" value={item.condition} />
          </dl>
          {(item.identifying_features || item.additional_notes) && (
            <div className="mt-4 space-y-3 rounded-2xl bg-white p-5 text-sm shadow-card ring-1 ring-navy-100">
              {item.identifying_features && <p><strong className="text-navy-900">Identifying features:</strong> <span className="text-navy-700">{item.identifying_features}</span></p>}
              {item.additional_notes && <p><strong className="text-navy-900">Additional information:</strong> <span className="text-navy-700">{item.additional_notes}</span></p>}
            </div>
          )}

          {revealed && (
            <div className="mt-4 rounded-2xl bg-green-50 p-5 ring-1 ring-green-200" role="status">
              <p className="font-display font-bold text-green-900">{isAdmin ? "Private contact details (admins only)" : "Your claim was approved — contact details"}</p>
              <div className="mt-2 space-y-1 text-sm text-green-900">
                {contact?.name && <p className="flex items-center gap-2"><UserRound className="h-4 w-4" aria-hidden />{contact.name}</p>}
                {contact?.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4" aria-hidden />{contact.phone}</p>}
                {contact?.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4" aria-hidden />{contact.email}</p>}
                {contact?.kept_at && <p className="flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden />Item kept at: {contact.kept_at}</p>}
              </div>
              <p className="mt-3 text-xs text-green-800">Meet in a public campus place, and never share OTPs, passwords or banking details.</p>
            </div>
          )}

          <div className="mt-6">
            {isOwner ? (
              <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-navy-50 p-4 text-sm text-navy-700">
                <p className="flex-1">This is your report.</p>
                <Link href={`/dashboard/reports/${item.id}`} className={buttonStyles({ variant: "primary", size: "sm" })}>Manage report</Link>
                <ItemActions itemId={item.id} title={item.title} type={item.type} locationName={item.location?.name ?? "campus"} loggedIn isOwner canClaim={false} myItems={[]} />
              </div>
            ) : item.status === "recovered" ? (
              <p className="rounded-2xl bg-green-50 p-4 text-sm font-medium text-green-800 ring-1 ring-green-200">This item has been recovered. 🎉</p>
            ) : isPublic ? (
              <ItemActions
                itemId={item.id} title={item.title} type={item.type} locationName={item.location?.name ?? "campus"}
                loggedIn={!!user} isOwner={false} canClaim={canClaim} claimStatus={claimStatus} myItems={myMatchable}
                defaultEmail={user?.email} defaultPhone={profile?.phone ?? undefined}
              />
            ) : null}
          </div>
        </section>
      </div>

      {matches.length > 0 && (
        <section className="mt-12" aria-labelledby="match-heading">
          <div className="rounded-3xl bg-gradient-to-br from-cyan-50 to-white p-6 ring-1 ring-cyan-200">
            <h2 id="match-heading" className="flex items-center gap-2 font-display text-xl font-extrabold text-navy-900"><Sparkles className="h-5 w-5 text-cyan-600" aria-hidden />POSSIBLE MATCH FOUND</h2>
            <p className="mt-1 text-sm text-navy-600">We found a report that may match this item.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((m) => (
                <div key={m.other.id} className="space-y-2">
                  <ItemCard item={m.other} />
                  <p className="text-xs text-navy-500">Match score: {m.score}/100</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-4 font-display text-2xl font-extrabold text-navy-900">Similar items</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ItemCard key={r.id} item={r} />)}</div>
        </section>
      )}
    </div>
  );
}
