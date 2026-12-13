import { ArrowDown, ArrowUp, Edit, Trash2 } from "lucide-react";
import { ReactNode } from "react";
import { IconActionButton } from "./icon-action-button";

type AdminItemActionsProps = {
  onMoveUp: () => void;
  onMoveDown: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  /** Disable all buttons (e.g. while a mutation is in-flight). */
  disabled?: boolean;
  /**
   * Noun used to build per-item accessible names, so a screen reader can tell
   * "Edit project A" from "Edit project B": "project", "timeline item", etc.
   */
  itemTypeName: string;
  /** Extra icon button(s) between the reorder arrows and Edit, e.g. a publish toggle. */
  extra?: ReactNode;
};

/** The standard up / down / edit / delete cluster shown on every admin list row. */
export function AdminItemActions({
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
  isFirst,
  isLast,
  disabled,
  itemTypeName,
  extra,
}: AdminItemActionsProps) {
  return (
    <div className="flex gap-1 shrink-0">
      <IconActionButton
        label={`Move ${itemTypeName} up`}
        onClick={onMoveUp}
        disabled={isFirst || disabled}
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </IconActionButton>
      <IconActionButton
        label={`Move ${itemTypeName} down`}
        onClick={onMoveDown}
        disabled={isLast || disabled}
      >
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </IconActionButton>

      {extra}

      <IconActionButton
        label={`Edit ${itemTypeName}`}
        onClick={onEdit}
        disabled={disabled}
      >
        <Edit className="h-4 w-4" aria-hidden="true" />
      </IconActionButton>
      <IconActionButton
        label={`Delete ${itemTypeName}`}
        onClick={onDelete}
        disabled={disabled}
      >
        <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
      </IconActionButton>
    </div>
  );
}
