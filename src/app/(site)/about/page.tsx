import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/layout/static-page";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "About", description: "GU Lost & Found 2.0 is a community-powered lost and found platform for Gauhati University." };

export default function AboutPage() {
  return (
    <StaticPage title="About GU Lost & Found 2.0" intro="Find. Report. Recover. A smarter way to manage lost and found items across the GU campus.">
      <p>
        For years, lost IDs, wallets, books and phones at Gauhati University have travelled through chat groups where posts get buried within hours. GU Lost &amp; Found 2.0 turns that
        informal group into a proper, searchable platform so that items and owners can find each other quickly and safely.
      </p>
      <h2>What makes it different</h2>
      <ul>
        <li><strong>One place to look.</strong> Search by item, category, place and date, from any phone.</li>
        <li><strong>Privacy first.</strong> Phone numbers and emails are never shown publicly.</li>
        <li><strong>Ownership checks.</strong> Items are only handed over after a claim is reviewed.</li>
        <li><strong>Smart matching.</strong> New reports are compared with existing ones to suggest possible matches.</li>
        <li><strong>Moderated.</strong> Every report is reviewed before it appears, to keep spam and fake posts out.</li>
      </ul>
      <h2>Who it’s for</h2>
      <p>Students, research scholars, faculty, staff, hostel residents and campus visitors.</p>
      <h2>Independence</h2>
      <p>{SITE.disclaimer} It does not represent the university administration unless it is officially authorised in the future.</p>
      <p>Questions or ideas? <Link href="/contact">Get in touch</Link>.</p>
    </StaticPage>
  );
}
