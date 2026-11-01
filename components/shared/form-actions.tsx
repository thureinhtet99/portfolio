import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

type FormActionsProps = {
  onSave: () => void;
  onCancel: () => void;
  isPending?: boolean;
  isEditing?: boolean;
};

/** The Save / Cancel row that closes every admin form. */
export function FormActions({
  onSave,
  onCancel,
  isPending,
  isEditing,
}: FormActionsProps) {
  return (
    <div className="flex gap-2">
      <Button
        onClick={onSave}
        className="flex-1"
        size="lg"
        disabled={isPending}
      >
        <Save className="h-4 w-4 mr-2" />
        {isPending ? "Saving..." : isEditing ? "Update" : "Save"}
      </Button>
      <Button
        onClick={onCancel}
        variant="outline"
        size="lg"
        disabled={isPending}
      >
        Cancel
      </Button>
    </div>
  );
}
