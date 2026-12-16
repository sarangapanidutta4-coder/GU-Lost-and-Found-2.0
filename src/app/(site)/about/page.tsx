import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about Lost & Found, GU and founder Sarangapani Dutta.",
};

export default function AboutPage() {
  return (
    <main className="container-page py-10 sm:py-14">
      <header className="mx-auto max-w-4xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">Our story</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-5xl">
          About Lost &amp; Found, GU
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-navy-600">
          Find. Report. Recover. A smarter way to manage lost and found items across the Gauhati University campus.
        </p>
      </header>

      <section className="mt-10 grid overflow-hidden rounded-[2rem] border border-navy-100 bg-white shadow-card md:grid-cols-[minmax(0,0.95fr)_minmax(260px,0.45fr)]">
        <div className="p-6 sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-700">Founder &amp; Creator</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-navy-900">
            Sarangapani Dutta
          </h2>
          <p className="mt-5 text-base leading-8 text-navy-700">
            Hello! I&apos;m Sarangapani Dutta, a B.Tech student in Electronics and Communication Engineering at Gauhati University, Assam.
          </p>
          <p className="mt-4 text-base leading-8 text-navy-700">
            I am passionate about technology, innovation, problem-solving, and building digital solutions that can make a positive difference in people&apos;s lives.
          </p>
          <p className="mt-4 text-base leading-8 text-navy-700">
            I strongly believe that technology is not just about writing code or developing applications; it is about identifying real-world challenges and creating meaningful solutions that make everyday life easier.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm font-bold text-navy-700">
            <span className="rounded-full bg-cyan-50 px-4 py-2 text-cyan-800 ring-1 ring-cyan-100">IDEA</span>
            <span className="text-navy-300">•</span>
            <span className="rounded-full bg-cyan-50 px-4 py-2 text-cyan-800 ring-1 ring-cyan-100">DESIGN</span>
            <span className="text-navy-300">•</span>
            <span className="rounded-full bg-cyan-50 px-4 py-2 text-cyan-800 ring-1 ring-cyan-100">DEVELOPMENT</span>
          </div>
        </div>

        <div className="relative flex min-h-[320px] items-end justify-center overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-cyan-800 p-6 md:min-h-full">
          <div className="absolute inset-0 opacity-20 hero-grid" aria-hidden />
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full border border-cyan-300/30" aria-hidden />
          <div className="relative w-full max-w-[300px]">
            <div className="overflow-hidden rounded-[1.75rem] border-4 border-white/90 bg-white shadow-2xl">
              <Image
                src="/images/sarangapani-dutta.jpg"
                alt="Sarangapani Dutta"
                width={600}
                height={750}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="mt-4 text-center text-white">
              <p className="font-display text-lg font-extrabold">Sarangapani Dutta</p>
              <p className="mt-1 text-sm text-cyan-100">Gauhati University, Assam</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.45fr)]">
        <article className="rounded-[2rem] border border-navy-100 bg-white p-6 shadow-card sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-700">The idea</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-navy-900">How the platform began</h2>
          <div className="mt-5 space-y-5 text-base leading-8 text-navy-700">
            <p>
              The idea behind Lost &amp; Found, GU came from a simple observation: students frequently lose important belongings such as ID cards, documents, wallets, books, keys, and other personal items around the university campus.
            </p>
            <p>
              Although students often use messaging groups and social media to report lost and found belongings, finding the right information can sometimes be difficult.
            </p>
            <p>
              I wanted to create a centralized digital platform where students could easily report lost items, share details about found belongings, search existing reports, and safely reconnect lost items with their rightful owners.
            </p>
            <p>
              My goal was to turn a simple idea into a practical solution that encourages students to help one another. That is how Lost &amp; Found, GU came into existence.
            </p>
          </div>
        </article>

        <aside className="rounded-[2rem] bg-navy-900 p-7 text-white shadow-card">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">What makes it different</p>
          <div className="mt-5 space-y-5 text-sm leading-7">
            <p><strong className="block text-white">One place to look</strong>Search by item, category, place, and date.</p>
            <p><strong className="block text-white">Privacy first</strong>Phone numbers and emails stay private.</p>
            <p><strong className="block text-white">Ownership checks</strong>Items are handed over only after a claim is reviewed.</p>
            <p><strong className="block text-white">Moderated</strong>Reports are reviewed before they appear publicly.</p>
          </div>
        </aside>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <article className="rounded-[2rem] border border-navy-100 bg-white p-7 shadow-card sm:p-9">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-700">My vision</p>
          <div className="mt-5 space-y-5 text-base leading-8 text-navy-700">
            <p>
              My vision is to use technology and innovation to identify everyday challenges and develop meaningful solutions that make people&apos;s lives easier.
            </p>
            <p>
              I believe that every problem presents an opportunity to create something useful, and even a small idea can grow into something impactful when driven by purpose, creativity, and determination.
            </p>
            <p>
              I aspire to keep learning, exploring new technologies, and building solutions that create positive changes in society. For me, success is not just about developing something new, but about creating something that genuinely helps people.
            </p>
          </div>
        </article>

        <blockquote className="flex flex-col justify-between rounded-[2rem] bg-gradient-to-br from-cyan-600 to-navy-800 p-7 text-white shadow-card sm:p-9">
          <p className="font-display text-2xl font-extrabold leading-relaxed sm:text-3xl">
            “Technology becomes meaningful when it turns ideas into solutions and makes people&apos;s lives better.”
          </p>
          <footer className="mt-8 border-t border-white/20 pt-5">
            <p className="font-bold">Sarangapani Dutta</p>
            <p className="mt-1 text-sm text-cyan-100">Gauhati University, Assam</p>
          </footer>
        </blockquote>
      </section>

      <section className="mt-12 rounded-[2rem] border border-navy-100 bg-white px-6 py-8 text-center shadow-card sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-700">Who it&apos;s for</p>
        <p className="mx-auto mt-3 max-w-3xl text-base leading-8 text-navy-700">
          Students, research scholars, faculty, staff, hostel residents, and campus visitors.
        </p>
        <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-navy-500">
          {SITE.disclaimer} It does not represent the university administration unless it is officially authorised in the future.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-flex rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
        >
          Get in touch
        </Link>
      </section>
    </main>
  );
}
