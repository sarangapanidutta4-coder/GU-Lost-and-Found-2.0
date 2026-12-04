"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { adminSaveCategory, adminSaveLocation, adminSaveSettings, adminToggleActive } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { ActionButton } from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import { useServerAction } from "@/hooks/use-server-action";
import type { ActionResult } from "@/types";

function useAdminForm(fn: (fd: FormData) => Promise<ActionResult<any>>, resetOnOk = false) {
  const router = useRouter();
  const { toast } = useToast();
  const { run, pending } = useServerAction();
  const [error, setError] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    setError(undefined);
    setErrors({});
    run(() => fn(fd), (r) => {
      if (r.ok) {
        toast(r.message ?? "Saved.");
        if (resetOnOk) form.reset();
        router.refresh();
      } else {
        setError(r.error);
        setErrors(r.fieldErrors ?? {});
      }
    });
  };
  return { onSubmit, pending, error, errors };
}

export function SettingsForm({ domains, autoApprove, perDay }: { domains: string[]; autoApprove: boolean; perDay: number }) {
  const f = useAdminForm(adminSaveSettings);
  return (
    <form onSubmit={f.onSubmit} className="space-y-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100">
      <h2 className="font-display text-lg font-bold text-navy-900">General</h2>
      <FormMessage error={f.error} />
      <Field label="Allowed signup email domains" name="allowed_email_domains" error={f.errors.allowed_email_domains} hint="Comma-separated, e.g. gauhati.ac.in. Leave empty to allow any email address.">
        <Input name="allowed_email_domains" defaultValue={domains.join(", ")} placeholder="gauhati.ac.in" error={f.errors.allowed_email_domains} />
      </Field>
      <Field label="Max reports per user per day" name="max_reports_per_day">
        <Input name="max_reports_per_day" type="number" min={1} max={50} defaultValue={perDay} />
      </Field>
      <label className="flex items-start gap-2.5 text-sm text-navy-800">
        <input type="checkbox" name="auto_approve_reports" defaultChecked={autoApprove} className="mt-0.5 h-4 w-4 rounded border-navy-300 text-cyan-600 focus:ring-cyan-500" />
        <span><strong>Publish new reports without review.</strong> Leave off to moderate every report first (recommended).</span>
      </label>
      <Button type="submit" variant="primary" loading={f.pending}>Save settings</Button>
    </form>
  );
}

interface Row { id: string; name: string; is_active: boolean }

function ListEditor({ title, noun, rows, action, table }: { title: string; noun: string; rows: Row[]; action: (fd: FormData) => Promise<ActionResult<any>>; table: "categories" | "locations" }) {
  const f = useAdminForm(action, true);
  return (
    <section className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100" aria-label={title}>
      <h2 className="font-display text-lg font-bold text-navy-900">{title}</h2>
      <form onSubmit={f.onSubmit} className="mt-3 flex gap-2">
        <div className="flex-1">
          <label htmlFor={`new-${table}`} className="sr-only">New {noun} name</label>
          <Input name="name" id={`new-${table}`} placeholder={`Add a ${noun}…`} maxLength={80} error={f.errors.name} required />
        </div>
        <Button type="submit" variant="accent" loading={f.pending}><Plus className="h-4 w-4" aria-hidden />Add</Button>
      </form>
      {f.error && <p role="alert" className="mt-2 text-xs font-medium text-red-600">{f.error}</p>}
      <ul className="mt-4 divide-y divide-navy-100">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className={r.is_active ? "text-navy-900" : "text-navy-400 line-through"}>{r.name}</span>
            <ActionButton variant="ghost" label={r.is_active ? "Disable" : "Enable"} action={() => adminToggleActive(table, r.id, !r.is_active)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export const CategoryEditor = ({ rows }: { rows: Row[] }) => <ListEditor title="Categories" noun="category" rows={rows} action={adminSaveCategory} table="categories" />;
export const LocationEditor = ({ rows }: { rows: Row[] }) => <ListEditor title="Campus locations" noun="location" rows={rows} action={adminSaveLocation} table="locations" />;
