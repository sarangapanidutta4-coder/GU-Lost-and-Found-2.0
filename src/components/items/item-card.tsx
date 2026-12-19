import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { StatusBadge, TypeBadge } from "@/components/ui/badges";
import { buttonStyles } from "@/components/ui/button";
import { categoryIcon } from "@/lib/category-icons";
import { cn, formatDate, itemLocationText } from "@/lib/utils";
import type { Item } from "@/types";

export function ItemCard({ item, priority = false }: { item: Item; priority?: boolean }) {
  const Icon = categoryIcon(item.category?.icon);
  const recovered = item.status === "recovered";
  return (
    <article className={cn("group flex flex-col overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lift", recovered && "border-green-200")}>
      <Link href={`/items/${item.id}`} prefetch className="relative block aspect-[4/3] overflow-hidden bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-500" tabIndex={-1} aria-hidden>
        {item.image_url ? (
          <Image src={item.image_url} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" priority={priority} className={cn("object-cover transition duration-300 group-hover:scale-105", recovered && "grayscale-[40%]")} />
        ) : (
          <div className={cn("flex h-full items-center justify-center bg-gradient-to-br", item.type === "found" ? "from-cyan-50 to-navy-100 text-cyan-600" : "from-orange-50 to-navy-100 text-orange-500")}>
            <Icon className="h-14 w-14 opacity-70" />
          </div>
        )}
        <div className="absolute left-3 top-3"><TypeBadge type={item.type} className="bg-white/95 shadow-sm" /></div>
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="truncate text-xs font-bold uppercase tracking-wide text-navy-500">{item.category?.name}</span>
          <StatusBadge status={item.status === "approved" ? "approved" : item.status} />
        </div>
        <h3 className="font-display text-lg font-extrabold leading-snug text-navy-900">
          <Link href={`/items/${item.id}`} prefetch className="hover:text-cyan-700 focus-visible:outline-none focus-visible:underline">{item.title}</Link>
        </h3>
        <dl className="mt-3 space-y-2 text-sm text-navy-600">
          <div className="flex items-start gap-2"><dt className="sr-only">Location</dt><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" aria-hidden /><dd className="line-clamp-1">{itemLocationText(item.location, item.location_detail)}</dd></div>
          <div className="flex items-center gap-2"><dt className="sr-only">Date</dt><CalendarDays className="h-4 w-4 shrink-0 text-navy-400" aria-hidden /><dd>{formatDate(item.event_date)}</dd></div>
        </dl>
        <Link href={`/items/${item.id}`} prefetch className={buttonStyles({ variant: "outline", size: "sm", className: "mt-5 w-full justify-between border-navy-200 group-hover:border-cyan-300 group-hover:text-cyan-800" })}>View Details <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
      </div>
    </article>
  );
}
