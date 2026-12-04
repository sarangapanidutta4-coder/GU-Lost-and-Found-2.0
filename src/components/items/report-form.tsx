"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock } from "lucide-react";
import { saveItem } from "@/actions/items";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { ImageUploader } from "@/components/items/image-uploader";
import { useToast } from "@/components/ui/toast";
import { useServerAction } from "@/hooks/use-server-action";
import { DEPARTMENTS, ID_WARNING_SLUGS, REPORT_CATEGORY_OPTIONS } from "@/lib/constants";
import { itemLocationText, todayISO } from "@/lib/utils";
import type { Category, Item, ItemContactRow, ItemType } from "@/types";

export interface ReportDefaults {
  name: string; department: string; phone: string; email: string;
  programme: string; semester: string; college: string; hostel: string;
}

interface Props {
  type: ItemType;
  categories: Category[];
  defaults: ReportDefaults;
  item?: Item | null;
  contact?: ItemContactRow | null;
  /** where to go after editing an existing report */
  afterEditHref?: string;
}

const Section = ({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) => (
  <fieldset className="rounded-3xl border border-navy-100 bg-white p-5 shadow-card sm:p-7">
    <legend className="sr-only">{title}</legend>
    <h2 className="font-display text-lg font-bold text-navy-900">{title}</h2>
    {note && <p className="mb-4 mt-1 flex items-start gap-1.5 text-sm text-navy-600"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" aria-hidden />{note}</p>}
    <div className={`grid gap-4 sm:grid-cols-2 ${note ? "" : "mt-4"}`}>{children}</div>
  </fieldset>
);

export function ReportForm({ type, categories, defaults, item, contact, afterEditHref }: Props) {
  const lost = type === "lost";
  const editing = !!item;
  const router = useRouter();
  const { toast } = useToast();
  const { run, pending } = useServerAction();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [done, setDone] = useState<{ id: string; status: string } | null>(null);
  const [categorySlug, setCategorySlug] = useState(item?.category?.slug ?? categories.find((c) => c.id === item?.category_id)?.slug ?? "");
  const locationDefault = itemLocationText(item?.location, item?.location_detail);
  const sensitive = ID_WARNING_SLUGS.includes(categorySlug);
  const defaultCategorySlugs = new Set<string>(REPORT_CATEGORY_OPTIONS.map((c) => c.slug));
  const extraCategories = categories.filter((c) => !defaultCategorySlugs.has(c.slug));
  const e = (k: string) => errors[k];

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    setErrors({});
    setFormError(undefined);
    run(() => saveItem(type, item?.id ?? null, fd), (r) => {
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        setFormError(r.error);
        document.getElementById("form-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (editing) {
        toast("Report updated.");
        router.push(afterEditHref ?? "/dashboard/reports");
        router.refresh();
      } else {
        setDone(r.data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-navy-100" role="status">
        <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" aria-hidden />
        <h2 className="mt-4 font-display text-2xl font-extrabold text-navy-900">
          {lost ? "Your lost item report is in." : "Thank you for helping return a lost item."}
        </h2>
        <p className="mt-2 text-navy-600">
          {done.status === "approved"
            ? "Your report is live. We’ll notify you if we spot a possible match."
            : "Your report is pending review. It will appear publicly once a moderator approves it, and we’ll notify you."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/dashboard/reports/${done.id}`} className={buttonStyles({ variant: "primary" })}>View my report</Link>
          <Link href={lost ? "/found" : "/lost"} className={buttonStyles({ variant: "outline" })}>{lost ? "Browse found items" : "Browse lost items"}</Link>
        </div>
      </div>
    );
  }

  const d = defaults;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6" encType="multipart/form-data">
      <div id="form-top" className="scroll-mt-24"><FormMessage error={formError} /></div>

      <Section title="Item information">
        <Field label="Item name" name="title" required error={e("title")} className="sm:col-span-2">
          <Input name="title" defaultValue={item?.title} error={e("title")} maxLength={120} placeholder={lost ? "e.g. Blue backpack" : "e.g. Black wallet"} required />
        </Field>
        <Field label="Category" name="category_slug" required error={e("category_slug")}>
          <Select name="category_slug" value={categorySlug} onChange={(ev) => setCategorySlug(ev.target.value)} error={e("category_slug")} required>
            <option value="">Select a category</option>
            {REPORT_CATEGORY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
            {extraCategories.length > 0 && <optgroup label="More categories added by the university">{extraCategories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</optgroup>}
          </Select>
        </Field>
        <Field label="Color" name="color" error={e("color")}><Input name="color" defaultValue={item?.color ?? ""} maxLength={40} placeholder="e.g. Black" error={e("color")} /></Field>
        <Field label="Description" name="description" required error={e("description")} hint="Describe the item, but never include ID numbers or other sensitive data." className="sm:col-span-2">
          <Textarea name="description" defaultValue={item?.description} error={e("description")} maxLength={2000} required />
        </Field>
        <Field label="Brand" name="brand" error={e("brand")}><Input name="brand" defaultValue={item?.brand ?? ""} maxLength={80} error={e("brand")} /></Field>
        {lost && <Field label="Model" name="model" error={e("model")}><Input name="model" defaultValue={item?.model ?? ""} maxLength={80} error={e("model")} /></Field>}
        {!lost && <Field label="Condition of item" name="condition" error={e("condition")}><Input name="condition" defaultValue={item?.condition ?? ""} maxLength={120} placeholder="e.g. Good, slightly scratched" error={e("condition")} /></Field>}
        <Field label="Identifying features" name="identifying_features" error={e("identifying_features")} hint="Scratches, stickers, engravings — details only the owner would know." className="sm:col-span-2">
          <Textarea name="identifying_features" rows={2} defaultValue={item?.identifying_features ?? ""} maxLength={600} error={e("identifying_features")} />
        </Field>
        {lost && (
          <Field label="Approximate value (₹)" name="approx_value" error={e("approx_value")} hint="Optional. Kept private.">
            <Input name="approx_value" type="number" inputMode="decimal" min={0} defaultValue={contact?.approx_value ?? ""} error={e("approx_value")} />
          </Field>
        )}
      </Section>

      <Section title={lost ? "Where & when did you lose it?" : "Where & when did you find it?"}>
        <Field label={lost ? "Date lost" : "Date found"} name="event_date" required error={e("event_date")}>
          <Input name="event_date" type="date" max={todayISO()} defaultValue={item?.event_date ?? todayISO()} error={e("event_date")} required />
        </Field>
        <Field label={lost ? "Approximate time" : "Time found"} name="event_time" error={e("event_time")}>
          <Input name="event_time" type="time" defaultValue={item?.event_time?.slice(0, 5) ?? ""} error={e("event_time")} />
        </Field>
        <Field label={lost ? "Location lost" : "Location found"} name="location_detail" required error={e("location_detail")} hint="Enter the place in your own words." className="sm:col-span-2">
          <Input name="location_detail" defaultValue={locationDefault} maxLength={300} placeholder="e.g. Central Library, second-floor reading area" error={e("location_detail")} required />
        </Field>
        {!lost && (
          <Field label="Where is the item currently kept?" name="kept_at" required error={e("kept_at")} hint="Shared only with a verified owner." className="sm:col-span-2">
            <Input name="kept_at" defaultValue={contact?.kept_at ?? ""} maxLength={300} placeholder="e.g. With me / Library help desk / Security office" error={e("kept_at")} required />
          </Field>
        )}
      </Section>

      <Section title={lost ? "Your information" : "Finder information"} note="Your phone number and email are never shown publicly. They are only shared after a claim is approved.">
        <Field label={lost ? "Name" : "Finder name"} name="reporter_name" required={lost} error={e("reporter_name")} hint="Only your first name is shown publicly.">
          <Input name="reporter_name" defaultValue={item?.reporter_name ?? d.name} maxLength={80} error={e("reporter_name")} required={lost} autoComplete="name" />
        </Field>
        <Field label="Department" name="reporter_department" required={lost} error={e("reporter_department")}>
          <Input name="reporter_department" list="dept-options" defaultValue={item?.reporter_department ?? d.department} maxLength={120} error={e("reporter_department")} required={lost} />
          <datalist id="dept-options">{DEPARTMENTS.map((x) => <option key={x} value={x} />)}</datalist>
        </Field>
        {lost && (
          <>
            <Field label="Programme" name="programme" error={e("programme")}><Input name="programme" defaultValue={contact?.programme ?? d.programme} maxLength={80} placeholder="e.g. M.Sc., B.Tech" error={e("programme")} /></Field>
            <Field label="Semester / Year" name="semester" error={e("semester")}><Input name="semester" defaultValue={contact?.semester ?? d.semester} maxLength={40} error={e("semester")} /></Field>
            <Field label="University / College" name="college" error={e("college")}><Input name="college" defaultValue={contact?.college ?? d.college} maxLength={120} error={e("college")} /></Field>
            <Field label="Hostel / PG" name="hostel" error={e("hostel")}><Input name="hostel" defaultValue={contact?.hostel ?? d.hostel} maxLength={80} error={e("hostel")} /></Field>
          </>
        )}
        <Field label="Contact number" name="contact_phone" required={lost} error={e("contact_phone")}>
          <Input name="contact_phone" type="tel" defaultValue={contact?.contact_phone ?? d.phone} maxLength={20} error={e("contact_phone")} required={lost} autoComplete="tel" />
        </Field>
        <Field label="Email" name="contact_email" required={lost} error={e("contact_email")}>
          <Input name="contact_email" type="email" defaultValue={contact?.contact_email ?? d.email} maxLength={254} error={e("contact_email")} required={lost} autoComplete="email" />
        </Field>
        {!lost && (
          <Field label="Additional notes" name="additional_notes" error={e("additional_notes")} className="sm:col-span-2">
            <Textarea name="additional_notes" rows={2} defaultValue={item?.additional_notes ?? ""} maxLength={600} error={e("additional_notes")} />
          </Field>
        )}
      </Section>

      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100 sm:p-6">
        <ImageUploader existingUrl={item?.image_url} sensitive={sensitive} error={e("image")} confirmError={e("confirm_redacted")} hint="Photos are public. Don’t show faces, ID numbers or screens with personal data." />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" variant="accent" loading={pending}>{editing ? "Save changes" : lost ? "Submit lost report" : "Submit found report"}</Button>
        {editing && <Button type="button" variant="outline" size="lg" onClick={() => router.back()}>Cancel</Button>}
        {!editing && <p className="text-xs text-navy-500">Reports are reviewed by moderators before they appear publicly.</p>}
      </div>
    </form>
  );
}
