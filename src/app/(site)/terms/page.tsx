import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/layout/static-page";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <StaticPage title="Terms of use" intro="Please read these simple rules before using the platform.">
      <p>{SITE.disclaimer}</p>
      <h2>Using the platform</h2>
      <ul>
        <li>Post only genuine lost or found items. Fake, duplicate or misleading reports will be removed.</li>
        <li>Be respectful. Harassment, spam and inappropriate content lead to suspension.</li>
        <li>Do not upload other people’s personal documents or unredacted ID numbers.</li>
        <li>Claim only items that belong to you. False claims may be reported to the university.</li>
      </ul>
      <h2>Moderation</h2>
      <p>Moderators may approve, edit, hide or delete reports and may restrict accounts that break these rules.</p>
      <h2>No guarantee</h2>
      <p>We try to help items find their owners but cannot guarantee recovery, and we are not responsible for items or for meetings arranged between users.</p>
      <h2>Privacy</h2>
      <p>Read how we handle your data in <Link href="/safety">Safety &amp; Privacy</Link>.</p>
    </StaticPage>
  );
}
