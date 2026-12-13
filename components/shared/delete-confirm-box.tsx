import { ConfirmDialog, type ConfirmDialogProps } from "./confirm-dialog";

type DeleteConfirmBoxProps = Pick<
  ConfirmDialogProps,
  "open" | "onOpenChange" | "isPending" | "onConfirm"
> &
  Partial<Pick<ConfirmDialogProps, "title" | "description">>;

/** `ConfirmDialog` preset for deleting a record; pair it with `useConfirmDelete`. */
export function DeleteConfirmBox({
  title = "Confirm Deletion",
  description = "Are you sure you want to delete this item? This action cannot be undone.",
  ...props
}: DeleteConfirmBoxProps) {
  return (
    <ConfirmDialog
      title={title}
      description={description}
      confirmLabel="Delete"
      pendingLabel="Deleting..."
      {...props}
    />
  );
}
