import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getItem } from "@/services/items";
import { getCurrentUser, isAdminUser } from "@/lib/auth";
import { ItemActionFallback, ItemActionSection, ItemContactSection, ItemInformation, ItemMatchesSection, RelatedItemsSection } from "@/components/items/item-detail-sections";
import { TypeBadge } from "@/components/ui/badges";
import { categoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";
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

export default async function ItemPage({ params }: Props) {
  const item = await getItem(params.id);
  if (!item) notFound();

  const isPublic = ["approved", "recovered"].includes(item.status);
  let isOwner = false;
  let isAdmin = false;
  if (!isPublic) {
    const user = await getCurrentUser();
    isOwner = !!user && user.id === item.user_id;
    isAdmin = !!user && !isOwner && await isAdminUser(user.id);
    if (!isOwner && !isAdmin) notFound();
  }

  const Icon = categoryIcon(item.category?.icon);

  return (
    <div className="container-page py-8 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-navy-500">
        <Link href="/browse" className="hover:text-navy-900">Browse</Link> <span aria-hidden>/</span>{" "}
        <Link href={`/${item.type}`} className="hover:text-navy-900">{item.type === "lost" ? "Lost items" : "Found items"}</Link>
      </nav>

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
          <ItemInformation item={item} />
          <div className="mt-4">
            <Suspense fallback={null}>
              <ItemContactSection itemId={item.id} ownerId={item.user_id} />
            </Suspense>
          </div>
          <div className="mt-6">
            <Suspense fallback={<ItemActionFallback />}>
              <ItemActionSection item={item} />
            </Suspense>
          </div>
        </section>
      </div>

      <Suspense fallback={null}>
        <ItemMatchesSection item={item} />
      </Suspense>
      <Suspense fallback={null}>
        <RelatedItemsSection item={item} />
      </Suspense>
    </div>
  );
}
