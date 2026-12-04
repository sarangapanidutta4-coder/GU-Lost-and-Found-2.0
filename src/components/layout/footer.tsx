import Link from "next/link";
import { Logo } from "@/components/layout/navbar";
import { SITE } from "@/lib/constants";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/safety", label: "Safety & Privacy" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/contact?topic=abuse", label: "Report Abuse" },
];

export function Footer() {
  return (
    <footer className="mt-20 bg-navy-950 pb-24 pt-14 text-navy-200 md:pb-10">
      <div className="container-page grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm font-display text-lg font-semibold text-white">“Building a safer and more connected Gauhati University campus.”</p>
          <p className="mt-3 max-w-md text-sm text-navy-300">Never share OTPs, passwords, banking details, or other sensitive information while recovering an item.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
            {links.map((l) => (
              <li key={l.label}><Link href={l.href} className="text-navy-300 transition hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container-page mt-10 border-t border-white/10 pt-6 text-xs text-navy-400">
        <p>© {new Date().getFullYear()} {SITE.name}</p>
        <p className="mt-1">{SITE.disclaimer}</p>
      </div>
    </footer>
  );
}
