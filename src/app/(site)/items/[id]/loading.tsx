import { Skeleton } from "@/components/ui/skeleton";

export default function ItemLoading() {
  return (
    <div role="status" aria-label="Loading item details" className="container-page py-8 sm:py-10">
      <Skeleton className="mb-5 h-5 w-48" />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <Skeleton className="aspect-[4/3] rounded-3xl" />
        <div className="space-y-5 rounded-3xl border border-navy-100 bg-white p-5 shadow-card sm:p-7">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
