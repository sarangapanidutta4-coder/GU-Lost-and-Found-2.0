import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "2026-11-02" -> "02 November 2026" (timezone-safe for date-only strings) */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const d = value.length === 10 ? new Date(`${value}T00:00:00Z`) : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: value.length === 10 ? "UTC" : "Asia/Kolkata",
  });
}

export function formatTime(value: string | null | undefined): string {
  if (!value) return "";
  const [h, m] = value.split(":");
  const hour = Number(h);
  if (Number.isNaN(hour)) return "";
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 === 0 ? 12 : hour % 12}:${m} ${suffix}`;
}

export function timeAgo(value: string): string {
  const diff = Date.now() - new Date(value).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return formatDate(value);
}

export function todayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function initials(name: string | null | undefined): string {
  if (!name) return "GU";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/** Only the first name is shown publicly ("Reported by"). */
export function publicName(name: string | null | undefined): string {
  if (!name) return "GU community member";
  const first = name.trim().split(/\s+/)[0];
  return first || "GU community member";
}

/** Show a user-entered location without the generic "Other" reference label. */
export function itemLocationText(
  location: { name: string; slug: string } | null | undefined,
  detail: string | null | undefined
): string {
  const text = detail?.trim();
  if (location?.slug === "other") return text || location.name;
  return [location?.name, text].filter(Boolean).join(" · ");
}

/** Keep only safe characters for use in a search term. */
export function sanitizeTerm(term: string): string {
  return term.replace(/[^\p{L}\p{N}\-]/gu, "").slice(0, 40);
}

/** Only allow same-site relative redirects (prevents open-redirect). */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
