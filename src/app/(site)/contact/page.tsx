import type { Metadata } from "next";
import { StaticPage } from "@/components/layout/static-page";
import { ContactForm } from "@/components/layout/contact-form";

export const metadata: Metadata = { title: "Contact", description: "Contact the GU Lost & Found 2.0 team." };

export default function ContactPage({ searchParams }: { searchParams: { topic?: string } }) {
  const abuse = searchParams.topic === "abuse";
  return (
    <StaticPage title={abuse ? "Report abuse" : "Contact us"} intro={abuse ? "Tell the moderators what happened. Include the link to the report if you can." : "Questions, feedback or a problem? We’d love to hear from you."}>
      <div className="not-prose rounded-3xl bg-white p-6 shadow-card ring-1 ring-navy-100">
        <ContactForm defaultMessage={abuse ? "I’d like to report a problem: " : ""} />
      </div>
    </StaticPage>
  );
}
