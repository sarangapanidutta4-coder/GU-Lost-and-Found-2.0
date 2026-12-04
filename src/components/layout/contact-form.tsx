"use client";

import { useState } from "react";
import { submitContactForm } from "@/actions/engagement";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Textarea } from "@/components/ui/form";
import { Turnstile, resetCaptcha } from "@/components/ui/turnstile";
import { useServerAction } from "@/hooks/use-server-action";

export function ContactForm({ defaultMessage = "" }: { defaultMessage?: string }) {
  const { run, pending } = useServerAction();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  return (
    <form
      noValidate
      className="space-y-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100 sm:p-6"
      onSubmit={(ev) => {
        ev.preventDefault();
        const form = ev.currentTarget;
        const fd = new FormData(form);
        setErrors({}); setError(undefined); setSuccess(undefined);
        run(() => submitContactForm(fd), (r) => {
          if (r.ok) { setSuccess(r.message); form.reset(); } else { setErrors(r.fieldErrors ?? {}); setError(r.error); }
          resetCaptcha();
        });
      }}
    >
      <FormMessage error={error} success={success} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" required error={errors.name}><Input name="name" error={errors.name} required autoComplete="name" /></Field>
        <Field label="Email" name="email" required error={errors.email}><Input name="email" type="email" error={errors.email} required autoComplete="email" /></Field>
      </div>
      <Field label="Message" name="message" required error={errors.message}><Textarea name="message" rows={5} defaultValue={defaultMessage} maxLength={2000} error={errors.message} required /></Field>
      {/* honeypot: humans never see or fill this */}
      <div className="hidden" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <Turnstile />
      <Button type="submit" variant="primary" loading={pending}>Send message</Button>
    </form>
  );
}
