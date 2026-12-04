"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/actions/engagement";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { useServerAction } from "@/hooks/use-server-action";
import { DEPARTMENTS } from "@/lib/constants";
import type { Profile } from "@/types";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const router = useRouter();
  const { toast } = useToast();
  const { run, pending } = useServerAction();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();
  const f = (k: keyof Profile) => (profile?.[k] as string | null) ?? "";

  return (
    <form
      noValidate
      className="space-y-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100 sm:p-6"
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        setErrors({}); setError(undefined);
        run(() => updateProfile(fd), (r) => {
          if (r.ok) { toast(r.message ?? "Saved."); router.refresh(); } else { setErrors(r.fieldErrors ?? {}); setError(r.error); }
        });
      }}
    >
      <FormMessage error={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="full_name" required error={errors.full_name}><Input name="full_name" defaultValue={f("full_name")} required maxLength={80} error={errors.full_name} autoComplete="name" /></Field>
        <Field label="Email" name="email" hint="Email can’t be changed here."><Input name="email" defaultValue={f("email")} disabled /></Field>
        <Field label="Department" name="department" error={errors.department}>
          <Input name="department" list="profile-depts" defaultValue={f("department")} maxLength={120} error={errors.department} />
          <datalist id="profile-depts">{DEPARTMENTS.map((d) => <option key={d} value={d} />)}</datalist>
        </Field>
        <Field label="Programme" name="programme" error={errors.programme}><Input name="programme" defaultValue={f("programme")} maxLength={80} error={errors.programme} /></Field>
        <Field label="Semester / Year" name="semester" error={errors.semester}><Input name="semester" defaultValue={f("semester")} maxLength={40} error={errors.semester} /></Field>
        <Field label="University / College" name="college" error={errors.college}><Input name="college" defaultValue={f("college")} maxLength={120} error={errors.college} /></Field>
        <Field label="Hostel / PG" name="hostel" error={errors.hostel}><Input name="hostel" defaultValue={f("hostel")} maxLength={80} error={errors.hostel} /></Field>
        <Field label="Phone" name="phone" hint="Prefills your reports. Never shown publicly." error={errors.phone}><Input name="phone" type="tel" defaultValue={f("phone")} maxLength={20} error={errors.phone} autoComplete="tel" /></Field>
      </div>
      <Button type="submit" variant="primary" loading={pending}>Save profile</Button>
    </form>
  );
}
