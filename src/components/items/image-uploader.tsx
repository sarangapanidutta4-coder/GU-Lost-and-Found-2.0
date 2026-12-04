"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, ShieldAlert, X } from "lucide-react";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_MB } from "@/lib/constants";

interface Props {
  name?: string;
  label?: string;
  existingUrl?: string | null;
  sensitive?: boolean;
  error?: string;
  confirmError?: string;
  hint?: string;
}

export function ImageUploader({ name = "image", label = "Photo", existingUrl, sensitive, error, confirmError, hint }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [hasFile, setHasFile] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const clear = () => {
    if (input.current) input.current.value = "";
    setPreview(null);
    setHasFile(false);
    setLocalError(null);
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return clear();
    if (!ALLOWED_IMAGE_TYPES.includes(f.type)) { clear(); return setLocalError("Please choose a JPG, PNG or WEBP image."); }
    if (f.size > MAX_IMAGE_BYTES) { clear(); return setLocalError(`Image must be ${MAX_IMAGE_MB} MB or smaller.`); }
    setLocalError(null);
    setHasFile(true);
    setPreview(URL.createObjectURL(f));
  };

  const shown = preview ?? existingUrl ?? null;
  const err = localError ?? error;

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-navy-900">{label} <span className="font-normal text-navy-500">(optional)</span></p>
      {sensitive && (
        <div role="note" className="flex gap-3 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900 ring-1 ring-amber-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <p><strong>Please hide sensitive identification numbers before uploading.</strong> Cover Aadhaar, PAN, roll, account and ID numbers. Photos are public.</p>
        </div>
      )}
      <div className="flex flex-wrap items-start gap-4">
        {shown ? (
          <div className="relative h-36 w-36 overflow-hidden rounded-xl bg-navy-50 ring-1 ring-navy-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shown} alt="Preview of the selected item photo" className="h-full w-full object-cover" />
            {preview && (
              <button type="button" onClick={clear} aria-label="Remove selected photo" className="absolute right-1.5 top-1.5 rounded-full bg-navy-900/80 p-1 text-white hover:bg-navy-900">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : null}
        <label htmlFor={name} className="flex h-36 min-w-48 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-navy-200 bg-navy-50/40 px-4 text-center text-sm text-navy-600 transition hover:border-cyan-500 hover:bg-cyan-50/40 focus-within:ring-2 focus-within:ring-cyan-500">
          <ImagePlus className="h-6 w-6 text-navy-400" aria-hidden />
          <span className="font-semibold text-navy-800">{shown ? "Choose a different photo" : "Upload a photo"}</span>
          <span className="text-xs">JPG, PNG or WEBP · up to {MAX_IMAGE_MB} MB</span>
          <input ref={input} id={name} name={name} type="file" accept="image/jpeg,image/png,image/webp" onChange={onChange} className="sr-only" aria-describedby={err ? `${name}-error` : undefined} />
        </label>
      </div>
      {hint && <p className="text-xs text-navy-500">{hint}</p>}
      {err && <p id={`${name}-error`} role="alert" className="text-xs font-medium text-red-600">{err}</p>}
      {sensitive && hasFile && (
        <div>
          <label className="flex items-start gap-2.5 text-sm text-navy-800">
            <input type="checkbox" name="confirm_redacted" className="mt-0.5 h-4 w-4 rounded border-navy-300 text-cyan-600 focus:ring-cyan-500" />
            I have hidden all sensitive identification numbers in this photo.
          </label>
          {confirmError && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{confirmError}</p>}
        </div>
      )}
    </div>
  );
}
