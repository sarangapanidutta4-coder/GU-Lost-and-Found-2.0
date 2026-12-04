"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
import { requestPasswordReset, signIn, signUp, updatePassword } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { Turnstile, resetCaptcha } from "@/components/ui/turnstile";
import { useServerAction } from "@/hooks/use-server-action";
import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/utils";
import type { ActionResult } from "@/types";

function useAuthForm() {
  const { run, pending } = useServerAction();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const submit = (fn: (fd: FormData) => Promise<ActionResult<any>>, onOk: (r: Extract<ActionResult<any>, { ok: true }>) => void) => (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    setErrors({}); setError(undefined); setSuccess(undefined);
    run(() => fn(fd), (r) => {
      if (r.ok) onOk(r);
      else { setErrors(r.fieldErrors ?? {}); setError(r.error); resetCaptcha(); }
    });
  };
  return { pending, errors, error, success, setSuccess, setError, submit };
}

function GoogleButton({ next, flow = "login" }: { next: string; flow?: "login" | "signup" }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  return (
    <div>
      <Button type="button" variant="outline" size="lg" className="w-full" loading={busy} onClick={async () => {
        setBusy(true);
        setErr(undefined);
        try {
          const callback = new URL("/auth/callback", window.location.origin);
          callback.searchParams.set("next", safeNext(next));
          callback.searchParams.set("flow", flow);
          const { error } = await createClient().auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: callback.toString() },
          });
          if (error) setErr("Google sign-in could not start. Check that Google is enabled in Supabase Auth settings.");
        } catch {
          setErr("Google sign-in could not start. Check your connection and Supabase Auth settings.");
        } finally {
          setBusy(false);
        }
      }}>
        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8Z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.4a12 12 0 0 0 0 10.8l4-3.1Z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z"/></svg>
        Continue with Google
      </Button>
      {err && <p role="alert" className="mt-2 text-xs font-medium text-red-600">{err}</p>}
    </div>
  );
}

const Divider = () => (
  <div className="relative my-5 text-center text-xs text-navy-400"><span className="relative z-10 bg-white px-3">or use email</span><div className="absolute inset-x-0 top-1/2 h-px bg-navy-100" /></div>
);

export function LoginForm({ next, admin = false }: { next: string; admin?: boolean }) {
  const router = useRouter();
  const f = useAuthForm();
  return (
    <div>
      {!admin && <><GoogleButton next={next} /><Divider /></>}
      <form noValidate className="space-y-4" onSubmit={f.submit(signIn, (r) => { router.push(r.data.redirectTo); router.refresh(); })}>
        <FormMessage error={f.error} />
        <input type="hidden" name="next" value={next} />
        {admin && <input type="hidden" name="admin" value="1" />}
        <Field label="Email" name="email" error={f.errors.email} required><Input name="email" type="email" autoComplete="email" error={f.errors.email} required /></Field>
        <Field label="Password" name="password" error={f.errors.password} required><Input name="password" type="password" autoComplete="current-password" error={f.errors.password} required /></Field>
        <Turnstile />
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={f.pending}>{admin ? "Log in to admin" : "Log in"}</Button>
        <p className="text-center text-sm"><Link href="/forgot-password" className="font-semibold text-cyan-700 hover:underline">Forgot your password?</Link></p>
      </form>
    </div>
  );
}

export function RegisterForm({ domains }: { domains: string[] }) {
  const router = useRouter();
  const f = useAuthForm();
  const [verify, setVerify] = useState(false);
  if (verify) {
    return (
      <div role="status" className="py-6 text-center">
        <MailCheck className="mx-auto h-12 w-12 text-cyan-600" aria-hidden />
        <h2 className="mt-3 font-display text-xl font-bold text-navy-900">Check your email</h2>
        <p className="mt-1 text-sm text-navy-600">We sent a verification link. Click it to activate your account, then log in.</p>
      </div>
    );
  }
  return (
    <div>
      <GoogleButton next="/dashboard" flow="signup" />
      <Divider />
      <form noValidate className="space-y-4" onSubmit={f.submit(signUp, (r) => { if (r.data.needsVerification) setVerify(true); else { router.push("/dashboard"); router.refresh(); } })}>
        <FormMessage error={f.error} />
        <Field label="Full name" name="full_name" error={f.errors.full_name} required><Input name="full_name" autoComplete="name" error={f.errors.full_name} required /></Field>
        <Field label="Email" name="email" error={f.errors.email} required hint={domains.length ? `Use your university email (${domains.map((d) => `@${d}`).join(", ")}).` : undefined}>
          <Input name="email" type="email" autoComplete="email" error={f.errors.email} required />
        </Field>
        <Field label="Password" name="password" error={f.errors.password} required hint="At least 8 characters, with a letter and a number.">
          <Input name="password" type="password" autoComplete="new-password" error={f.errors.password} required />
        </Field>
        <Turnstile />
        <Button type="submit" variant="accent" size="lg" className="w-full" loading={f.pending}>Create account</Button>
        <p className="text-center text-xs text-navy-500">By signing up you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/safety" className="underline">Safety &amp; Privacy</Link> notes.</p>
      </form>
    </div>
  );
}

export function ForgotForm() {
  const f = useAuthForm();
  return (
    <form noValidate className="space-y-4" onSubmit={f.submit(requestPasswordReset, (r) => f.setSuccess(r.message ?? "Check your email."))}>
      <FormMessage error={f.error} success={f.success} />
      <Field label="Email" name="email" error={f.errors.email} required><Input name="email" type="email" autoComplete="email" error={f.errors.email} required /></Field>
      <Turnstile />
      <Button type="submit" variant="primary" size="lg" className="w-full" loading={f.pending}>Send reset link</Button>
    </form>
  );
}

export function ResetForm() {
  const router = useRouter();
  const f = useAuthForm();
  return (
    <form noValidate className="space-y-4" onSubmit={f.submit(updatePassword, () => { f.setSuccess("Password updated. Redirecting…"); setTimeout(() => { router.push("/dashboard"); router.refresh(); }, 1200); })}>
      <FormMessage error={f.error} success={f.success} />
      <Field label="New password" name="password" error={f.errors.password} required hint="At least 8 characters, with a letter and a number."><Input name="password" type="password" autoComplete="new-password" error={f.errors.password} required /></Field>
      <Field label="Confirm new password" name="confirm" error={f.errors.confirm} required><Input name="confirm" type="password" autoComplete="new-password" error={f.errors.confirm} required /></Field>
      <Button type="submit" variant="primary" size="lg" className="w-full" loading={f.pending}>Update password</Button>
    </form>
  );
}
