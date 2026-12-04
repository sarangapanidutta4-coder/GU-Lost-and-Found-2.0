import { AlertTriangle } from "lucide-react";
import { isConfigured } from "@/lib/env";

export function SetupBanner() {
  if (isConfigured()) return null;
  return (
    <div role="status" className="border-b border-amber-200 bg-amber-50 text-amber-900">
      <div className="container-page flex items-start gap-3 py-2.5 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          <strong>Setup needed:</strong> Supabase is not connected yet. Add <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code className="rounded bg-amber-100 px-1">.env.local</code>, then restart. See README.
        </p>
      </div>
    </div>
  );
}
