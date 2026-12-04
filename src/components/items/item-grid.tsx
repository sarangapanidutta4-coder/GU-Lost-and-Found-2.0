import Link from "next/link";
import { SearchX } from "lucide-react";
import { ItemCard } from "@/components/items/item-card";
import { EmptyState } from "@/components/ui/states";
import { buttonStyles } from "@/components/ui/button";
import type { Item } from "@/types";

export function ItemGrid({ items, emptyTitle = "No items found.", clearHref }: { items: Item[]; emptyTitle?: string; clearHref?: string }) {
  if (!items.length) {
    return (
      <EmptyState icon={SearchX} title={emptyTitle} description="Try changing your search or filters.">
        {clearHref && <Link href={clearHref} className={buttonStyles({ variant: "outline" })}>Clear Filters</Link>}
        <Link href="/report" className={buttonStyles({ variant: "accent" })}>Report an item</Link>
      </EmptyState>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => <ItemCard key={it.id} item={it} priority={i < 3} />)}
    </div>
  );
}
