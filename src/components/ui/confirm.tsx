"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useServerAction } from "@/hooks/use-server-action";
import type { ActionResult } from "@/types";

export function ConfirmationModal({
  open, title, description, confirmLabel = "Confirm", danger, loading, onConfirm, onCancel,
}: { open: boolean; title: string; description?: string; confirmLabel?: string; danger?: boolean; loading?: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} description={description}>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

/** Button that runs a (bound) server action, optionally after confirmation, then refreshes the page. */
export function ActionButton({
  action, label, variant = "outline", size = "sm", confirm, danger, className, onSuccess,
}: {
  action: () => Promise<ActionResult<any>>;
  label: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success" | "accent";
  size?: "sm" | "md" | "lg";
  confirm?: string;
  danger?: boolean;
  className?: string;
  onSuccess?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { run, pending } = useServerAction();
  const { toast } = useToast();
  const router = useRouter();

  const exec = () =>
    run(action, (r) => {
      setOpen(false);
      if (r.ok) {
        toast(r.message ?? "Done.");
        onSuccess?.();
        router.refresh();
      } else toast(r.error, "error");
    });

  return (
    <>
      <Button variant={variant} size={size} className={className} loading={pending && !open} onClick={() => (confirm ? setOpen(true) : exec())}>
        {label}
      </Button>
      {confirm && (
        <ConfirmationModal open={open} title="Are you sure?" description={confirm} danger={danger ?? variant === "danger"} loading={pending} confirmLabel="Yes, continue" onConfirm={exec} onCancel={() => setOpen(false)} />
      )}
    </>
  );
}
