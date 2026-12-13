"use client";

import { useState } from "react";

/**
 * State for a "delete this item?" dialog. Call `request(id)` from a delete
 * button and spread `dialogProps` onto `DeleteConfirmBox`. `remove` is
 * expected to report its own failures (e.g. `useCrudResource` toasts them).
 */
export function useConfirmDelete(remove: (id: string) => Promise<unknown>) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const onConfirm = async () => {
    if (!pendingId) return;

    setIsDeleting(true);
    try {
      await remove(pendingId);
      setPendingId(null);
    } catch {
      // Already toasted; keep the dialog open so the user can retry or cancel.
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    request: setPendingId,
    dialogProps: {
      open: pendingId !== null,
      onOpenChange: (open: boolean) => {
        if (!open) setPendingId(null);
      },
      isPending: isDeleting,
      onConfirm,
    },
  };
}
