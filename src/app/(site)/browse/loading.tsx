import { GridSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function BrowseLoading() {
  return (
    <div role="status" aria-label="Loading item results" className="container-page py-8 sm:py-12">
      <Skeleton className="mb-3 h-9 w-64" />
      <Skeleton className="mb-6 h-5 w-full max-w-xl" />
      <Skeleton className="mb-6 h-11 w-full max-w-2xl rounded-xl" />
      <GridSkeleton count={6} />
    </div>
  );
}
