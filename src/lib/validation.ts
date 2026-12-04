import { z } from "zod";
import { todayISO } from "@/lib/utils";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .optional()
    .transform((v) => (v ? v : undefined));

const phone = z
  .string()
  .trim()
  .regex(/^[+]?[0-9 ()-]{8,18}$/, "Enter a valid phone number");

const optionalPhone = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined))
  .refine((v) => !v || /^[+]?[0-9 ()-]{8,18}$/.test(v), "Enter a valid phone number");

const dateNotFuture = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date")
  .refine((d) => d <= todayISO(), "Date cannot be in the future");

const time = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "Invalid time")
  .optional()
  .or(z.literal("").transform(() => undefined));

const uuid = z.string().uuid("Invalid selection");

const itemBase = {
  title: z.string().trim().min(3, "Enter at least 3 characters").max(120),
  category_slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Choose a valid category"),
  description: z.string().trim().min(10, "Please describe the item in at least 10 characters").max(2000),
  location_detail: z.string().trim().min(2, "Enter where the item was lost or found").max(300),
  event_date: dateNotFuture,
  event_time: time,
  color: optionalText(40),
  brand: optionalText(80),
  image_path: z.string().max(300).optional().or(z.literal("").transform(() => undefined)),
  contact_phone: phone,
  contact_email: z.string().trim().email("Enter a valid email").max(254),
};

export const lostItemSchema = z.object({
  ...itemBase,
  model: optionalText(80),
  identifying_features: optionalText(600),
  approx_value: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v === undefined || v === "" ? undefined : Number(v)))
    .refine((v) => v === undefined || (!Number.isNaN(v) && v >= 0 && v <= 10000000), "Enter a valid amount"),
  reporter_name: z.string().trim().min(2, "Enter your name").max(80),
  reporter_department: z.string().trim().min(2, "Enter your department").max(120),
  programme: optionalText(80),
  semester: optionalText(40),
  college: optionalText(120),
  hostel: optionalText(80),
});

export const foundItemSchema = z.object({
  ...itemBase,
  contact_phone: optionalPhone,
  contact_email: z.string().trim().email("Enter a valid email").max(254).optional().or(z.literal("").transform(() => undefined)),
  kept_at: z.string().trim().min(2, "Tell us where the item is kept").max(300),
  condition: optionalText(120),
  additional_notes: optionalText(600),
  reporter_name: optionalText(80),
  reporter_department: optionalText(120),
  identifying_features: optionalText(600),
});

export const claimSchema = z.object({
  item_id: uuid,
  message: z.string().trim().min(10, "Please explain why this is yours (10+ characters)").max(1500),
  unique_feature: z.string().trim().min(3, "Describe something only the owner would know").max(800),
  proof_path: z.string().max(300).optional().or(z.literal("").transform(() => undefined)),
  contact_phone: optionalPhone,
  contact_email: z.string().trim().email("Enter a valid email").max(254),
});

export const abuseSchema = z.object({
  item_id: uuid,
  reason: z.enum(["spam", "fake", "harassment", "inappropriate", "incorrect", "suspicious", "other"]),
  details: optionalText(800),
});

export const contactMessageSchema = z.object({
  item_id: uuid,
  message: z.string().trim().min(5, "Write at least 5 characters").max(800),
  share_contact: z.boolean().optional(),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  department: optionalText(120),
  programme: optionalText(80),
  semester: optionalText(40),
  college: optionalText(120),
  hostel: optionalText(80),
  phone: optionalPhone,
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(254),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Password is too long")
    .refine((p) => /[A-Za-z]/.test(p) && /[0-9]/.test(p), "Include at least one letter and one number"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password").max(72),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email").max(254),
  message: z.string().trim().min(10, "Message is too short").max(2000),
});

export function zodFieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
