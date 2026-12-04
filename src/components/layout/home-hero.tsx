import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileSearch, MapPin, PackageSearch, ShieldCheck } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { TypeBadge } from "@/components/ui/badges";
import { HeroArt } from "@/components/layout/hero-art";
import { formatDate, itemLocationText } from "@/lib/utils";
import type { Item } from "@/types";

export function HomeHero({ featured }: { featured?: Item }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-navy-950 bg-navy-900 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 scale-105 bg-cover bg-center blur-[3px]"
        style={{ backgroundImage: 'url("/GU_gate.png")' }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-900/75 to-navy-900/35" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/65 via-transparent to-navy-950/15" aria-hidden="true" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12] mix-blend-overlay" aria-hidden="true">
        <filter id="campus-hero-grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" /></filter>
        <rect width="100%" height="100%" filter="url(#campus-hero-grain)" />
      </svg>
      <div className="container-page relative z-10 mx-auto grid max-w-7xl items-center gap-10 py-12 sm:py-16 lg:min-h-[600px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <div className="max-w-2xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-white sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-gold-400" aria-hidden /> Gauhati University <span className="text-white/50">/</span> Jalukbari Campus
          </p>
          <h1 className="font-display text-[2.65rem] font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[4.4rem]">
            Lost something on <span className="text-cyan-300">campus?</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
            Report lost items, discover found belongings, and help fellow GU students reunite with what matters across campus.
          </p>
          <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
            <Link href="/report/lost" className={buttonStyles({ variant: "accent", size: "lg", className: "w-full sm:w-auto" })}>
              <FileSearch className="h-5 w-5" aria-hidden /> Report Lost Item
            </Link>
            <Link href="/report/found" className={buttonStyles({ variant: "outline", size: "lg", className: "w-full border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:w-auto" })}>
              <PackageSearch className="h-5 w-5" aria-hidden /> Report Found Item
            </Link>
            <Link href="/browse" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white transition hover:bg-white/10 hover:text-white sm:justify-start">
              Search Lost &amp; Found <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-6 inline-flex items-center gap-2.5 text-sm font-medium text-white/80">
            <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden /> Your phone and email are never shown publicly.
          </div>
        </div>

        <article className="relative mx-auto w-full max-w-[34rem] overflow-hidden rounded-[1.75rem] border border-white/25 bg-white/[0.12] p-3 shadow-2xl shadow-navy-950/25 backdrop-blur-md sm:p-4">
          <div className="absolute right-3 top-3 z-10 h-12 w-12 rounded-full border-[8px] border-gold-100" aria-hidden />
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-white/10">
            {featured?.image_url ? (
              <Image src={featured.image_url} alt={`Recent campus report: ${featured.title}`} fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center p-2"><HeroArt /></div>
            )}
            <div className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-navy-950/55 px-3 py-1.5 text-xs font-bold text-white shadow-sm backdrop-blur-md">Campus recovery board</div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3 px-2 pb-1 pt-4 text-white sm:px-3">
            <div className="min-w-0">
              {featured ? <TypeBadge type={featured.type} /> : <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-cyan-200">Find. Report. Recover.</p>}
              <h2 className="mt-2 truncate font-display text-lg font-extrabold text-white">{featured?.title ?? "A safer way to reunite"}</h2>
              {featured ? (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-white/75"><MapPin className="h-4 w-4 shrink-0" aria-hidden />{itemLocationText(featured.location, featured.location_detail)} <span aria-hidden>/</span> {formatDate(featured.event_date)}</p>
              ) : (
                <p className="mt-1 text-sm text-white/75">Across the Gauhati University campus</p>
              )}
            </div>
            <Link href={featured ? `/items/${featured.id}` : "/browse"} aria-label={featured ? `View ${featured.title}` : "Browse campus reports"} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-cyan-600">
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
