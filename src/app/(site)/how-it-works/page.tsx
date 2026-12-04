import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/layout/static-page";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = { title: "How It Works", description: "Report, search and recover lost items on the Gauhati University campus in three simple steps." };

export default function HowItWorksPage() {
  return (
    <StaticPage title="How it works" intro="Three steps from “I lost it” to “I got it back”.">
      <h2>01 — Report</h2>
      <p>Tell us what you lost or found: what it looks like, where and when. Add a photo if you can. Our moderators review every report before it is published.</p>
      <h2>02 — Search</h2>
      <p>Browse and search reports from the GU campus. Filter by category, location, date and status. When a new report looks like one of yours, we show a “Possible match”.</p>
      <h2>03 — Recover</h2>
      <p>
        If you think a found item is yours, press <strong>“I believe this is mine”</strong> and describe a feature only the owner would know. The reporter (or an admin) approves, rejects or asks for
        more information. Only after verification are contact details shared and the item marked <strong>Recovered</strong>.
      </p>
      <h2>Good to know</h2>
      <ul>
        <li>Your phone and email are never public. Use “Contact Reporter” to send a message.</li>
        <li>Hide ID numbers before uploading photos of documents.</li>
        <li>Meet in a public campus place, such as the library or main gate.</li>
      </ul>
      <div className="flex flex-wrap gap-3 pt-2 not-prose">
        <Link href="/report/lost" className={buttonStyles({ variant: "accent", size: "lg" })}>Report Lost Item</Link>
        <Link href="/report/found" className={buttonStyles({ variant: "outline", size: "lg" })}>Report Found Item</Link>
      </div>
    </StaticPage>
  );
}
