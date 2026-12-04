import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileSearch, PackageSearch } from "lucide-react";

export const metadata: Metadata = { title: "Report an Item", description: "Report a lost or found item on the Gauhati University campus." };

export default function ReportChooser() {
  const cards = [
    { href: "/report/lost", title: "I lost something", text: "Describe what you lost and where. We’ll look for matches.", icon: FileSearch, tone: "bg-orange-50 text-orange-600" },
    { href: "/report/found", title: "I found something", text: "Help an owner get their belongings back.", icon: PackageSearch, tone: "bg-cyan-50 text-cyan-600" },
  ];
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-center font-display text-3xl font-extrabold text-navy-900">What would you like to report?</h1>
      <p className="mx-auto mt-2 max-w-md text-center text-navy-600">It takes about two minutes. Your phone and email stay private.</p>
      <div className="mx-auto mt-8 grid max-w-3xl gap-5 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group rounded-3xl bg-white p-7 shadow-card ring-1 ring-navy-100 transition hover:-translate-y-0.5 hover:shadow-lift">
            <span className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${c.tone}`}><c.icon className="h-7 w-7" aria-hidden /></span>
            <h2 className="font-display text-xl font-bold text-navy-900">{c.title}</h2>
            <p className="mt-1 text-sm text-navy-600">{c.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">Start <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
