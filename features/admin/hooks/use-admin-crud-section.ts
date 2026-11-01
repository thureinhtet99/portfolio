"use client";

import { useConfirmDelete } from "@/hooks/use-confirm-delete";
import { type CrudPayload, useCrudResource } from "@/hooks/use-crud";
import { useState } from "react";
import { toast } from "sonner";
import type * as z from "zod";

type Mode = { kind: "closed" } | { kind: "add" } | { kind: "edit"; id: string };

type Options<T, F> = {
  resource: string;
  labels: { singular: string; plural: string };
  emptyForm: () => F;
  /** Form values for editing an existing item. */
  toForm: (item: T) => F;
  /** Request body for the current form values. Must be pure. */
  toPayload: (form: F) => CrudPayload;
  /** Checked before anything is uploaded or sent; the first issue is toasted. */
  schema: z.ZodTypeAny;
  /** Work that needs a valid form first, e.g. uploading an image. Merged into the payload. */
  prepare?: (form: F) => Promise<CrudPayload>;
  /** Called whenever the form is loaded or closed, to reset side state such as a file picker. */
  onFormReset?: (item?: T) => void;
};

/**
 * Everything an admin list section does around `useCrudResource`: the
 * add / edit / closed mode, the form state, validate-then-save, and the delete
 * confirmation. Sections supply the form <-> payload mapping and the JSX.
 */
export function useAdminCrudSection<T extends { id: string }, F>({
  resource,
  labels,
  emptyForm,
  toForm,
  toPayload,
  schema,
  prepare,
  onFormReset,
}: Options<T, F>) {
  const crud = useCrudResource<T>({ resource, labels });
  const [mode, setMode] = useState<Mode>({ kind: "closed" });
  const [form, setForm] = useState<F>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const confirmDelete = useConfirmDelete(crud.remove);

  const editingId = mode.kind === "edit" ? mode.id : null;

  const open = (next: Mode, nextForm: F, item?: T) => {
    setMode(next);
    setForm(nextForm);
    onFormReset?.(item);
  };

  const startAdd = () => open({ kind: "add" }, emptyForm());
  const startEdit = (item: T) =>
    open({ kind: "edit", id: item.id }, toForm(item), item);
  const cancel = () => open({ kind: "closed" }, emptyForm());

  const patch = (partial: Partial<F>) =>
    setForm((previous) => ({ ...previous, ...partial }));

  const save = async () => {
    const result = schema.safeParse(toPayload(form));
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Please check the form");
      return;
    }

    setIsSaving(true);
    try {
      const payload: CrudPayload = {
        ...result.data,
        ...(await prepare?.(form)),
      };

      if (editingId) await crud.update({ ...payload, id: editingId });
      else await crud.create(payload);
      cancel();
    } catch {
      // The mutation (or the upload) already toasted the reason; keep the form open.
    } finally {
      setIsSaving(false);
    }
  };

  return {
    items: crud.items,
    isLoading: crud.isLoading,
    isError: crud.isError,
    /** True while any request or an upload is in flight. */
    isBusy: isSaving || crud.isMutating,
    isFormOpen: mode.kind !== "closed",
    editingId,
    form,
    setForm,
    patch,
    startAdd,
    startEdit,
    cancel,
    save,
    update: crud.update,
    move: crud.move,
    requestDelete: confirmDelete.request,
    deleteDialogProps: confirmDelete.dialogProps,
  };
}
