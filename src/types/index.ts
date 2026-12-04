export type ItemType = "lost" | "found";
export type ItemStatus = "pending" | "approved" | "rejected" | "flagged" | "recovered" | "hidden";
export type ClaimStatus = "pending" | "approved" | "rejected" | "more_info";

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
}

export interface Location {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
  map_x: number | null;
  map_y: number | null;
}

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  description: string;
  category_id: string;
  location_id: string;
  location_detail: string | null;
  event_date: string;
  event_time: string | null;
  brand: string | null;
  color: string | null;
  model: string | null;
  identifying_features: string | null;
  condition: string | null;
  additional_notes: string | null;
  image_url: string | null;
  image_path: string | null;
  status: ItemStatus;
  user_id: string;
  reporter_name: string;
  reporter_department: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, "id" | "name" | "slug" | "icon"> | null;
  location?: Pick<Location, "id" | "name" | "slug"> | null;
}

export interface ItemContact {
  name: string | null;
  phone: string | null;
  email: string | null;
  kept_at: string | null;
}

export interface Claim {
  id: string;
  item_id: string;
  claimant_id: string;
  message: string;
  unique_feature: string;
  proof_path: string | null;
  contact_phone: string | null;
  contact_email: string;
  status: ClaimStatus;
  reviewer_note: string | null;
  created_at: string;
  updated_at: string;
  item?: Pick<Item, "id" | "title" | "type" | "status" | "image_url"> | null;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  department: string | null;
  programme: string | null;
  semester: string | null;
  college: string | null;
  hostel: string | null;
  phone: string | null;
  is_suspended: boolean;
  is_flagged: boolean;
  created_at: string;
}

export interface AbuseReport {
  id: string;
  item_id: string;
  reporter_id: string;
  reason: string;
  details: string | null;
  status: "open" | "reviewed" | "dismissed";
  created_at: string;
  item?: Pick<Item, "id" | "title" | "status" | "type"> | null;
}

export interface ItemMatch {
  id: string;
  lost_item_id: string;
  found_item_id: string;
  score: number;
  source: "auto" | "user" | "ai";
  status: "suggested" | "dismissed" | "confirmed";
  created_at: string;
}

export interface PublicStats {
  lost: number;
  found: number;
  recovered: number;
  users: number;
}

export interface AdminAnalytics {
  total_users: number;
  total_lost: number;
  total_found: number;
  recovered: number;
  pending_reports: number;
  pending_claims: number;
  flagged: number;
  open_abuse_reports: number;
  this_week: number;
  this_month: number;
  recovery_rate: number;
  by_category: { name: string; count: number }[];
  by_location: { name: string; count: number }[];
  monthly: { month: string; reports: number; recovered: number }[];
}

export interface SearchParams {
  q?: string;
  type?: "lost" | "found";
  status?: "available" | "recovered";
  category?: string;
  location?: string;
  department?: string;
  hostel?: boolean;
  since?: string;
  sort?: "newest" | "oldest" | "updated" | "relevance";
  page?: number;
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export interface ItemContactRow {
  contact_phone: string | null;
  contact_email: string | null;
  programme: string | null;
  semester: string | null;
  college: string | null;
  hostel: string | null;
  kept_at: string | null;
  approx_value: number | null;
}
