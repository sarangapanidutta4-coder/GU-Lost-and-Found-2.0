import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

/** Plain GET form: works without JavaScript and is crawlable. */
export function SearchBar({ defaultValue = "", action = "/browse", large = false, className }: { defaultValue?: string; action?: string; large?: boolean; className?: string }) {
  return (
    <form action={action} method="get" role="search" className={cn("relative", className)}>
      <label htmlFor="q" className="sr-only">Search lost and found items</label>
      <Search className={cn("pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-400", large ? "h-6 w-6" : "h-5 w-5")} aria-hidden />
      <input
        id="q" name="q" type="search" defaultValue={defaultValue} autoComplete="off" maxLength={80}
        placeholder="Search for ID card, wallet, phone, keys, documents…"
        className={cn("w-full rounded-2xl border border-navy-200 bg-white pl-12 pr-28 text-navy-900 shadow-card placeholder:text-navy-400 focus:border-cyan-500 focus:outline-none focus:ring-4 focus:ring-cyan-500/20", large ? "h-16 text-base sm:text-lg" : "h-12 text-sm")}
      />
      <button type="submit" className={cn("absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-navy-900 font-semibold text-white transition hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500", large ? "h-12 px-6" : "h-9 px-4 text-sm")}>
        Search
      </button>
    </form>
  );
}
