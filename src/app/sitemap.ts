import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { getRecentItems } from "@/services/items";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/browse", "/lost", "/found", "/how-it-works", "/about", "/safety", "/contact", "/terms"].map((p) => ({
    url: `${SITE.url}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const items = await getRecentItems(200);
  return [
    ...pages,
    ...items.map((i) => ({ url: `${SITE.url}/items/${i.id}`, lastModified: new Date(i.updated_at), changeFrequency: "weekly" as const, priority: 0.5 })),
  ];
}
