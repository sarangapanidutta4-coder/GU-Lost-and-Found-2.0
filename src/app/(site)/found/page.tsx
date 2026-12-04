import type { Metadata } from "next";
import { BrowseView } from "@/components/items/browse-view";

export const metadata: Metadata = { title: "Found Items", description: "Items found on the Gauhati University campus, waiting for their owners." };
export const dynamic = "force-dynamic";

export default function FoundPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  return <BrowseView basePath="/found" fixedType="found" title="Found items" description="Lost something? Your item may already be here." searchParams={searchParams} />;
}
