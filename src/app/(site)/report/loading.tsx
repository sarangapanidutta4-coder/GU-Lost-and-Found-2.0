import { Skeleton } from "@/components/ui/skeleton";

export default function ReportLoading() {
  return (
    <div role="status" aria-label="Loading report form" className="container-page max-w-3xl py-8 sm:py-10">
      <Skeleton className="mb-3 h-9 w-72 max-w-full" />
      <Skeleton className="mb-8 h-5 w-full max-w-xl" />
      <Skeleton className="mb-6 h-11 w-56 rounded-xl" />
      <div className="space-y-5 rounded-2xl border border-navy-100 bg-white p-5 shadow-card sm:p-8">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-11 w-48" />
      </div>
    </div>
  );
}
