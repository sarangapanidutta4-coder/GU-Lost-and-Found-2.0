"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Technical details go to the server log only; users see a friendly message.
    console.error(error.digest ?? "client error");
  }, [error]);
  return (
    <div className="container-page py-20">
      <ErrorState title="Something went wrong." description="Please try again. If it keeps happening, contact the administrators.">
        <Button onClick={reset} variant="primary">Try again</Button>
        <a href="/" className="inline-flex h-11 items-center rounded-xl border border-navy-200 bg-white px-5 text-sm font-semibold text-navy-900">Go home</a>
      </ErrorState>
    </div>
  );
}
