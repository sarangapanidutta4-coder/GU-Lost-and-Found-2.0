import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export default function NotFound() {
  return (
    <div className="container-page py-24">
      <EmptyState icon={Compass} title="We couldn’t find that page." description="It may have been removed, or the link might be wrong.">
        <Link href="/" className={buttonStyles({ variant: "primary" })}>Go home</Link>
        <Link href="/browse" className={buttonStyles({ variant: "outline" })}>Browse items</Link>
      </EmptyState>
    </div>
  );
}
