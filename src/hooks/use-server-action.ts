"use client";

import { useCallback, useState } from "react";
import type { ActionResult } from "@/types";

/** Runs a server action with a pending flag and safe error handling. */
export function useServerAction() {
  const [pending, setPending] = useState(false);
  const run = useCallback(async (fn: () => Promise<ActionResult<any>>, onDone?: (r: ActionResult<any>) => void) => {
    setPending(true);
    try {
      const r = await fn();
      if (r) onDone?.(r);
    } catch {
      onDone?.({ ok: false, error: "Something went wrong. Please try again." });
    } finally {
      setPending(false);
    }
  }, []);
  return { run, pending };
}
