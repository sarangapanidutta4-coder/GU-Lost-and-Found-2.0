"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  side?: "center" | "left";
  children: React.ReactNode;
  className?: string;
}

/** Accessible modal built on the native <dialog> (focus trap, Esc to close). */
export function Modal({ open, onClose, title, description, side = "center", children, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="modal-title"
      className={cn(
        "w-[calc(100%-2rem)] bg-white p-0 text-navy-900 shadow-lift backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm",
        side === "center" ? "m-auto max-w-lg rounded-2xl" : "fixed inset-y-0 left-0 m-0 h-full max-h-none w-[88%] max-w-sm rounded-none",
        className
      )}
    >
      {open && (
        <div className="max-h-[90vh] overflow-y-auto p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 id="modal-title" className="font-display text-lg font-bold">{title}</h2>
              {description && <p className="mt-1 text-sm text-navy-600">{description}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500">
              <X className="h-5 w-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
