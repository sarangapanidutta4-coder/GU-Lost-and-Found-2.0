import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { StaticPage } from "@/components/layout/static-page";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "Safety & Privacy", description: "How GU Lost & Found 2.0 protects your privacy and how to recover items safely." };

export default function SafetyPage() {
  return (
    <StaticPage title="Safety & privacy" intro="A short guide to keeping yourself and your belongings safe.">
      <div role="note" className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p className="font-semibold">Never share OTPs, passwords, banking details, or other sensitive information while recovering an item.</p>
      </div>
      <h2>Privacy notice</h2>
      <ul>
        <li>We never publicly display phone numbers, email addresses, Aadhaar numbers, bank details or full identification numbers.</li>
        <li>Contact details are stored privately. They are revealed only to the person whose claim was approved, and visible to moderators for safety.</li>
        <li>Reports show only the reporter’s first name and department.</li>
        <li>We collect only what is needed to run the service. Messages and claims are used only to reunite items with owners.</li>
      </ul>
      <h2>Before you upload a photo</h2>
      <ul>
        <li>Please hide sensitive identification numbers before uploading (Aadhaar, PAN, roll and bank numbers).</li>
        <li>Do not upload sensitive personal documents. Describe them instead and keep the full details for verification.</li>
        <li>Moderators may remove photos that expose private information.</li>
      </ul>
      <h2>Recovering an item safely</h2>
      <ul>
        <li>Verify ownership before you hand an item over: ask for a detail only the owner would know.</li>
        <li>Meet in a busy campus location and, if possible, bring a friend.</li>
        <li>For valuable items, consider handing them to the security office or library help desk.</li>
        <li>Do not pay money to anyone to “release” an item.</li>
      </ul>
      <h2>Please note</h2>
      <ul>
        <li>The platform does not guarantee that a lost item will be recovered.</li>
        <li>{SITE.disclaimer}</li>
      </ul>
      <p>See something wrong? Use “Report a problem” on a report, or <Link href="/contact?topic=abuse">contact the moderators</Link>.</p>
    </StaticPage>
  );
}
