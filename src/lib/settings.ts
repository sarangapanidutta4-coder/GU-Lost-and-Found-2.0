import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/env";

export interface AppSettings {
  allowed_email_domains: string[];
  auto_approve_reports: boolean;
  max_reports_per_day: number;
}

/** Reads admin-configurable settings (domains are never hard-coded). */
export async function getSettings(): Promise<AppSettings> {
  const defaults: AppSettings = { allowed_email_domains: [], auto_approve_reports: false, max_reports_per_day: 5 };
  if (!isConfigured()) return defaults;
  try {
    const { data } = await createClient().from("settings").select("key,value");
    const map = new Map((data ?? []).map((r: { key: string; value: unknown }) => [r.key, r.value]));
    const domains = map.get("allowed_email_domains");
    return {
      allowed_email_domains: Array.isArray(domains) ? (domains as string[]) : [],
      auto_approve_reports: map.get("auto_approve_reports") === true,
      max_reports_per_day: Number(map.get("max_reports_per_day")) || 5,
    };
  } catch {
    return defaults;
  }
}
