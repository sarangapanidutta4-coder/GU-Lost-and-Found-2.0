import { cn } from "@/lib/utils";

export const inputCls =
  "block w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-navy-400 shadow-sm transition focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 disabled:bg-navy-50 aria-[invalid=true]:border-red-500";

export function Field({
  label, name, error, hint, required, className, children,
}: { label: string; name: string; error?: string; hint?: string; required?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={name} className="block text-sm font-semibold text-navy-900">
        {label}
        {required && <span className="ml-0.5 text-red-600" aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-navy-500">{hint}</p>}
      {error && (
        <p id={`${name}-error`} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { name: string; error?: string };
export function Input({ error, className, ...p }: InputProps) {
  return <input id={p.name} aria-invalid={!!error || undefined} aria-describedby={error ? `${p.name}-error` : undefined} className={cn(inputCls, className)} {...p} />;
}

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { name: string; error?: string };
export function Textarea({ error, className, rows = 4, ...p }: TextareaProps) {
  return <textarea id={p.name} rows={rows} aria-invalid={!!error || undefined} aria-describedby={error ? `${p.name}-error` : undefined} className={cn(inputCls, "resize-y", className)} {...p} />;
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { name: string; error?: string };
export function Select({ error, className, children, ...p }: SelectProps) {
  return (
    <select id={p.name} aria-invalid={!!error || undefined} aria-describedby={error ? `${p.name}-error` : undefined} className={cn(inputCls, "appearance-none bg-[length:1rem] pr-9", className)} {...p}>
      {children}
    </select>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <div
      role={error ? "alert" : "status"}
      className={cn("rounded-xl px-4 py-3 text-sm font-medium", error ? "bg-red-50 text-red-700 ring-1 ring-red-200" : "bg-green-50 text-green-800 ring-1 ring-green-200")}
    >
      {error ?? success}
    </div>
  );
}
