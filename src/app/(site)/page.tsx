import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSearch, FileText, HandHeart, PackageSearch, SearchCheck, Users } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { SearchBar } from "@/components/layout/search-bar";
import { HomeHero } from "@/components/layout/home-hero";
import { ItemGrid } from "@/components/items/item-grid";
import { getPublicStats, getRecentItems } from "@/services/items";

export const dynamic = "force-dynamic";

const steps = [
  { n: "01", title: "Report", text: "Share what you lost or found, with a few useful details.", icon: FileText },
  { n: "02", title: "Search", text: "Look through recent reports from across the GU campus.", icon: SearchCheck },
  { n: "03", title: "Reconnect", text: "Use the private claim process to return an item safely.", icon: HandHeart },
];

const quickSearches = [
  { label: "ID cards", href: "/browse?q=ID%20card" },
  { label: "Phones", href: "/browse?q=phone" },
  { label: "Wallets", href: "/browse?q=wallet" },
  { label: "Keys", href: "/browse?q=keys" },
];

export default async function HomePage() {
  const [stats, recent] = await Promise.all([getPublicStats(), getRecentItems(8)]);
  const statList = [
    { label: "Lost reports", value: stats.lost, hint: "Items still being searched", icon: FileSearch, tone: "bg-orange-50 text-orange-600" },
    { label: "Found reports", value: stats.found, hint: "Belongings waiting to reunite", icon: PackageSearch, tone: "bg-cyan-50 text-cyan-700" },
    { label: "Items recovered", value: stats.recovered, hint: "Successful campus reunions", icon: CheckCircle2, tone: "bg-green-50 text-green-700" },
    { label: "Community members", value: stats.users, hint: "People helping each other", icon: Users, tone: "bg-violet-50 text-violet-700" },
  ];

  return (
    <>
      <HomeHero featured={recent[0]} />

      <section className="container-page mx-auto mt-14 max-w-[1400px] sm:mt-16" aria-label="Live statistics">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-700">Community snapshot</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">A campus that looks out for each other</h2>
          </div>
          <p className="text-sm text-navy-500">Live counts from community reports</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {statList.map((s) => (
            <div key={s.label} className="group rounded-2xl border border-navy-100 bg-white p-4 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift sm:rounded-3xl sm:p-5">
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${s.tone}`}>
                <s.icon className="h-5 w-5" aria-hidden />
              </div>
              <dt className="mt-1 text-sm font-bold text-navy-700">{s.label}</dt>
              <dd className="font-display text-3xl font-extrabold tabular-nums text-navy-900 sm:text-4xl">{s.value.toLocaleString("en-IN")}</dd>
              <dd className="mt-1 hidden text-xs text-navy-500 sm:block">{s.hint}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-page mx-auto mt-16 max-w-6xl sm:mt-20" aria-labelledby="how-heading">
        <div className="mb-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-700">Simple and safe</p>
          <h2 id="how-heading" className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">Find. Report. Recover.</h2>
          <p className="mx-auto mt-2 max-w-xl text-navy-600">A clear path from a lost item to the person who misses it.</p>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="group relative overflow-hidden rounded-3xl border border-navy-100 bg-white p-6 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift sm:p-7">
              <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-navy-50 transition group-hover:text-cyan-50" aria-hidden>{s.n}</span>
              <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 ring-1 ring-cyan-100"><s.icon className="h-6 w-6" aria-hidden /></span>
              <h3 className="font-display text-xl font-bold text-navy-900">{s.title}</h3>
              <p className="mt-2 leading-6 text-navy-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-page mx-auto mt-16 max-w-[1400px] sm:mt-20" aria-labelledby="recent-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-700">From around campus</p>
            <h2 id="recent-heading" className="mt-1 font-display text-3xl font-extrabold text-navy-900">Recent reports</h2>
            <p className="mt-1 text-navy-600">Fresh reports that may help you find what you are looking for.</p>
          </div>
          <Link href="/browse" className={buttonStyles({ variant: "outline" })}>View all reports <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <ItemGrid items={recent} emptyTitle="No reports yet." />
      </section>

      <section className="container-page mx-auto mt-16 max-w-[1400px] sm:mt-20" aria-label="Quick search">
        <div className="rounded-3xl border border-white bg-white p-4 shadow-lift ring-1 ring-navy-100 sm:p-6 lg:p-7">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-700">Campus search</p>
              <h2 className="mt-1 font-display text-xl font-extrabold text-navy-900 sm:text-2xl">Find a report fast</h2>
            </div>
            <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-700 transition hover:text-cyan-700">
              Browse all reports <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <SearchBar large />
          <nav className="mt-4 flex flex-wrap items-center gap-2" aria-label="Popular searches">
            <span className="mr-1 text-xs font-semibold text-navy-500">Popular:</span>
            {quickSearches.map((term) => (
              <Link key={term.label} href={term.href} className="rounded-full bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-700 transition hover:bg-cyan-50 hover:text-cyan-700">
                {term.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="container-page mx-auto mb-16 mt-16 max-w-[1400px] sm:mb-20 sm:mt-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 p-6 text-white shadow-lift sm:p-10 lg:p-12">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" aria-hidden />
          <div className="relative grid items-center gap-7 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-300">Every return makes a difference</p>
              <h2 className="mt-2 max-w-2xl font-display text-2xl font-extrabold leading-tight sm:text-3xl">Help make GU a campus where lost things find their way home.</h2>
              <p className="mt-3 max-w-xl leading-6 text-navy-100">Add a clear report, keep private details safe, and help a fellow student reconnect with what matters.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/report/found" className={buttonStyles({ variant: "accent", size: "lg" })}><HandHeart className="h-5 w-5" aria-hidden /> I found something</Link>
              <Link href="/how-it-works" className={buttonStyles({ variant: "outline", size: "lg", className: "border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" })}>How it works</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
