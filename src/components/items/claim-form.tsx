"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClaim } from "@/actions/claims";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { useServerAction } from "@/hooks/use-server-action";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_MB } from "@/lib/constants";

export function ClaimForm({ itemId, defaultEmail, defaultPhone, onDone }: { itemId: string; defaultEmail?: string; defaultPhone?: string; onDone: () => void }) {
  const { run, pending } = useServerAction();
  const { toast } = useToast();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();

  const submit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const f = fd.get("proof");
    if (f instanceof File && f.size > 0 && (!ALLOWED_IMAGE_TYPES.includes(f.type) || f.size > MAX_IMAGE_BYTES)) {
      return setErrors({ proof: `Use a JPG, PNG or WEBP image up to ${MAX_IMAGE_MB} MB.` });
    }
    setErrors({});
    setError(undefined);
    run(() => createClaim(fd), (r) => {
      if (r.ok) {
        toast(r.message ?? "Claim submitted.");
        onDone();
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        setError(r.error);
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormMessage error={error} />
      <input type="hidden" name="item_id" value={itemId} />
      <Field label="Why do you believe this item belongs to you?" name="message" required error={errors.message}>
        <Textarea name="message" rows={3} maxLength={1500} error={errors.message} required />
      </Field>
      <Field label="Describe a unique identifying feature" name="unique_feature" required error={errors.unique_feature} hint="Something only the owner would know (contents, marks, lock-screen, etc.)">
        <Textarea name="unique_feature" rows={2} maxLength={800} error={errors.unique_feature} required />
      </Field>
      <Field label="Upload proof (optional)" name="proof" error={errors.proof} hint="E.g. an old photo of the item. Hide sensitive numbers. Only the reporter and admins can see it.">
        <input id="proof" name="proof" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-navy-700 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-navy-800 hover:file:bg-navy-100" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your email" name="contact_email" required error={errors.contact_email}>
          <Input name="contact_email" type="email" defaultValue={defaultEmail} error={errors.contact_email} required />
        </Field>
        <Field label="Phone (optional)" name="contact_phone" error={errors.contact_phone}>
          <Input name="contact_phone" type="tel" defaultValue={defaultPhone} error={errors.contact_phone} />
        </Field>
      </div>
      <p className="text-xs text-navy-500">Your contact details are only visible to the reporter and admins. Never share OTPs, passwords or banking details.</p>
      <Button type="submit" variant="accent" className="w-full" loading={pending}>Submit claim</Button>
    </form>
  );
}
