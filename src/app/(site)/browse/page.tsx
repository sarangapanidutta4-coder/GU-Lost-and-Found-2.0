import type { Metadata } from "next";
import { BrowseView } from "@/components/items/browse-view";

export const metadata: Metadata = { title: "Browse Lost & Found Items", description: "Search and filter lost and found items reported across the Gauhati University campus." };
export const dynamic = "force-dynamic";

export default function BrowsePage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  return <BrowseView basePath="/browse" title="Browse items" description="Search every approved lost and found report on campus." searchParams={searchParams} />;
}
