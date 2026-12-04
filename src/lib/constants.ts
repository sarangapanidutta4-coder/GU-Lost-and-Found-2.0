import type { ClaimStatus, ItemStatus, ItemType } from "@/types";

export const SITE = {
  name: "GU Lost & Found 2.0",
  short: "GU Lost & Found",
  tagline: "Lost something? Found something? Let’s bring it back home.",
  shortTagline: "Find. Report. Recover.",
  description:
    "A community-powered lost and found platform for Gauhati University. Report lost items, discover found belongings, and help fellow students reconnect with what matters.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  disclaimer:
    "Community initiative for Gauhati University. This is not an official Gauhati University service.",
};

export const MAX_IMAGE_MB = Number(process.env.NEXT_PUBLIC_MAX_IMAGE_MB ?? 5);
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PAGE_SIZE = 12;

export const ID_WARNING_SLUGS = [
  "id-card",
  "aadhaar-card",
  "pan-card",
  "university-documents",
  "certificates",
  "academic-documents",
];

export const REPORT_CATEGORY_OPTIONS = [
  { slug: "id-card", label: "ID Card" },
  { slug: "aadhaar-card", label: "Aadhaar Card" },
  { slug: "pan-card", label: "PAN Card" },
  { slug: "university-documents", label: "University Documents" },
  { slug: "wallet", label: "Wallet" },
  { slug: "mobile-phone", label: "Mobile Phone" },
  { slug: "laptop", label: "Laptop" },
  { slug: "earphones", label: "Earphones" },
  { slug: "keys", label: "Keys" },
  { slug: "books", label: "Books" },
  { slug: "bags", label: "Bags" },
  { slug: "watches", label: "Watches" },
  { slug: "jewellery", label: "Jewellery" },
  { slug: "glasses", label: "Glasses" },
  { slug: "certificates", label: "Certificates" },
  { slug: "academic-documents", label: "Academic Documents" },
  { slug: "electronics", label: "Electronics" },
  { slug: "clothing", label: "Clothing" },
  { slug: "tablets-e-readers", label: "Tablets & E-readers" },
  { slug: "chargers-cables", label: "Chargers & Cables" },
  { slug: "usb-drives", label: "USB Drives" },
  { slug: "cash", label: "Cash" },
  { slug: "water-bottles", label: "Water Bottles" },
  { slug: "umbrellas", label: "Umbrellas" },
  { slug: "stationery", label: "Stationery" },
  { slug: "sports-equipment", label: "Sports Equipment" },
  { slug: "footwear", label: "Footwear" },
  { slug: "musical-instruments", label: "Musical Instruments" },
  { slug: "bicycle-accessories", label: "Bicycle Accessories" },
  { slug: "other", label: "Other" },
] as const;

export const REPORT_REASONS = [
  { value: "spam", label: "Spam" },
  { value: "fake", label: "Fake report" },
  { value: "harassment", label: "Harassment" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "incorrect", label: "Incorrect information" },
  { value: "suspicious", label: "Suspicious activity" },
  { value: "other", label: "Other" },
] as const;

export const TYPE_META: Record<ItemType, { label: string; className: string }> = {
  lost: { label: "LOST", className: "bg-orange-100 text-orange-800 ring-orange-200" },
  found: { label: "FOUND", className: "bg-cyan-100 text-cyan-800 ring-cyan-200" },
};

export const STATUS_META: Record<ItemStatus, { label: string; className: string }> = {
  approved: { label: "Available", className: "bg-blue-50 text-blue-800 ring-blue-200" },
  recovered: { label: "Recovered", className: "bg-green-100 text-green-800 ring-green-200" },
  pending: { label: "Pending verification", className: "bg-amber-100 text-amber-800 ring-amber-200" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-800 ring-red-200" },
  flagged: { label: "Flagged", className: "bg-red-100 text-red-800 ring-red-200" },
  hidden: { label: "Hidden", className: "bg-slate-100 text-slate-700 ring-slate-200" },
};

export const CLAIM_META: Record<ClaimStatus, { label: string; className: string }> = {
  pending: { label: "Pending review", className: "bg-amber-100 text-amber-800 ring-amber-200" },
  approved: { label: "Approved", className: "bg-green-100 text-green-800 ring-green-200" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-800 ring-red-200" },
  more_info: { label: "More info requested", className: "bg-blue-50 text-blue-800 ring-blue-200" },
};

export const MAIN_NAV = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse" },
  { href: "/lost", label: "Lost Items" },
  { href: "/found", label: "Found Items" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
];

export const DEPARTMENTS = [
  "Anthropology", "Assamese", "Bengali", "Biotechnology", "Botany", "Chemistry", "Commerce",
  "Computer Science", "Economics", "Education", "Electronics and Communication Engineering",
  "English", "Environmental Science", "Geography", "Geology", "History", "Information Technology",
  "Law", "Library and Information Science", "Mass Communication and Journalism", "Mathematics",
  "Philosophy", "Physics", "Political Science", "Sanskrit", "Sociology", "Statistics", "Zoology",
  "Administration", "Library", "Other",
];

export const SEARCH_SORTS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "updated", label: "Recently updated" },
  { value: "relevance", label: "Most relevant" },
];
