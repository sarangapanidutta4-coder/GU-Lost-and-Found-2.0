import { CalendarDays, Clock, Info, Mail, MapPin, Phone, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { ItemActions } from "@/components/items/item-actions";
import { ItemCard } from "@/components/items/item-card";
import { CategoryBadge, StatusBadge, TypeBadge } from "@/components/ui/badges";
import { buttonStyles } from "@/components/ui/button";
import { getItemViewer } from "@/lib/auth";
import { categoryIcon } from "@/lib/category-icons";
import { formatDate, formatTime, itemLocationText, publicName } from "@/lib/utils";
import { getRelatedItems } from "@/services/items";
import { getMatches, getMyClaimStatus, getMyItems, getRevealedContact } from "@/services/user";
import type { Item } from "@/types";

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

export function ItemInformation({ item }: { item: Item }) {
  const Icon = categoryIcon(item.category?.icon);
  return (
    <>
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
        <Detail icon={Info} label="Department" value={item.reporter_department} />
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
    </>
  );
}

export async function ItemContactSection({ itemId, ownerId }: { itemId: string; ownerId: string }) {
  const viewer = await getItemViewer();
  if (!viewer.user || viewer.user.id === ownerId) return null;
  const contact = await getRevealedContact(itemId);
  if (!contact || !(contact.phone || contact.email)) return null;
  return (
    <div className="mt-4 rounded-2xl bg-green-50 p-5 ring-1 ring-green-200" role="status">
      <p className="font-display font-bold text-green-900">{viewer.isAdmin ? "Private contact details (admins only)" : "Your claim was approved — contact details"}</p>
      <div className="mt-2 space-y-1 text-sm text-green-900">
        {contact.name && <p className="flex items-center gap-2"><UserRound className="h-4 w-4" aria-hidden />{contact.name}</p>}
        {contact.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4" aria-hidden />{contact.phone}</p>}
        {contact.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4" aria-hidden />{contact.email}</p>}
        {contact.kept_at && <p className="flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden />Item kept at: {contact.kept_at}</p>}
      </div>
      <p className="mt-3 text-xs text-green-800">Meet in a public campus place, and never share OTPs, passwords or banking details.</p>
    </div>
  );
}

export async function ItemActionSection({ item }: { item: Item }) {
  const { user, profile, isAdmin } = await getItemViewer();
  const isOwner = !!user && user.id === item.user_id;
  const isPublic = ["approved", "recovered"].includes(item.status);

  const [claimStatus, myItems] = user && !isOwner && isPublic && item.type === "found"
    ? await Promise.all([getMyClaimStatus(item.id, user.id), getMyItems(user.id, 50)])
    : [null, []];
  const myMatchable = myItems
    .filter((ownedItem) => ownedItem.type !== item.type && ownedItem.status === "approved")
    .map((ownedItem) => ({ id: ownedItem.id, title: ownedItem.title }));

  return (
    <>
      {!isPublic && (isOwner || isAdmin) && (
        <div role="status" className="mb-5 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>This report is <strong>{item.status === "pending" ? "pending review" : item.status}</strong> and is only visible to you{isAdmin && !isOwner ? " and other admins" : " and the moderators"}.</p>
        </div>
      )}
      {isOwner ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-navy-50 p-4 text-sm text-navy-700">
          <p className="flex-1">This is your report.</p>
          <Link href={`/dashboard/reports/${item.id}`} className={buttonStyles({ variant: "primary", size: "sm" })}>Manage report</Link>
          <ItemActions itemId={item.id} title={item.title} type={item.type} locationName={item.location?.name ?? "campus"} loggedIn isOwner canClaim={false} myItems={[]} />
        </div>
      ) : item.status === "recovered" ? (
        <p className="rounded-2xl bg-green-50 p-4 text-sm font-medium text-green-800 ring-1 ring-green-200">This item has been recovered. 🎉</p>
      ) : !isPublic ? null : (
        <ItemActions
          itemId={item.id}
          title={item.title}
          type={item.type}
          locationName={item.location?.name ?? "campus"}
          loggedIn={!!user}
          isOwner={false}
          canClaim={item.type === "found"}
          claimStatus={claimStatus}
          myItems={myMatchable}
          defaultEmail={user?.email}
          defaultPhone={profile?.phone ?? undefined}
        />
      )}
    </>
  );
}

export async function ItemMatchesSection({ item }: { item: Item }) {
  const { user, isAdmin } = await getItemViewer();
  if (!user || (user.id !== item.user_id && !isAdmin)) return null;
  const matches = await getMatches(user.id, item.id);
  if (matches.length === 0) return null;
  return (
    <section className="mt-12" aria-labelledby="match-heading">
      <div className="rounded-3xl bg-gradient-to-br from-cyan-50 to-white p-6 ring-1 ring-cyan-200">
        <h2 id="match-heading" className="flex items-center gap-2 font-display text-xl font-extrabold text-navy-900"><Sparkles className="h-5 w-5 text-cyan-600" aria-hidden />POSSIBLE MATCH FOUND</h2>
        <p className="mt-1 text-sm text-navy-600">We found a report that may match this item.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <div key={match.other.id} className="space-y-2">
              <ItemCard item={match.other} />
              <p className="text-xs text-navy-500">Match score: {match.score}/100</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function RelatedItemsSection({ item }: { item: Item }) {
  const related = await getRelatedItems(item, 4);
  if (related.length === 0) return null;
  return (
    <section className="mt-14" aria-labelledby="related-heading">
      <h2 id="related-heading" className="mb-4 font-display text-2xl font-extrabold text-navy-900">Similar items</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((relatedItem) => <ItemCard key={relatedItem.id} item={relatedItem} />)}</div>
    </section>
  );
}

export function ItemActionFallback() {
  return (
    <div aria-hidden className="space-y-3">
      <div className="h-11 animate-pulse rounded-xl bg-navy-100" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-11 animate-pulse rounded-xl bg-navy-50" />
        <div className="h-11 animate-pulse rounded-xl bg-navy-50" />
      </div>
    </div>
  );
}
