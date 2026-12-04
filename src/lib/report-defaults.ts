import type { ReportDefaults } from "@/components/items/report-form";
import type { Profile } from "@/types";

/** Pre-fills the report form from the signed-in user's profile. */
export function reportDefaults(profile: Profile | null, email?: string): ReportDefaults {
  return {
    name: profile?.full_name ?? "",
    department: profile?.department ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? email ?? "",
    programme: profile?.programme ?? "",
    semester: profile?.semester ?? "",
    college: profile?.college ?? "",
    hostel: profile?.hostel ?? "",
  };
}
