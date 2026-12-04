import type { Metadata } from "next";
import { BrowseView } from "@/components/items/browse-view";

export const metadata: Metadata = { title: "Lost Items", description: "Items that Gauhati University students and staff have reported lost." };
export const dynamic = "force-dynamic";

export default function LostPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  return <BrowseView basePath="/lost" fixedType="lost" title="Lost items" description="Recognise something? Help it find its way home." searchParams={searchParams} />;
}
