import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save } from "lucide-react";
import { ReactNode } from "react";

type SettingsCardProps = {
  title?: string;
  saveLabel: string;
  /** Label of the save button while `isSaving`. */
  savingLabel?: string;
  onSave: () => void;
  isSaving: boolean;
  /** Disables the save button on top of `isSaving`. */
  saveDisabled?: boolean;
  children: ReactNode;
};

/** A settings group: optional title, the fields, and a full-width save button. */
export function SettingsCard({
  title,
  saveLabel,
  savingLabel = "Updating...",
  onSave,
  isSaving,
  saveDisabled,
  children,
}: SettingsCardProps) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="space-y-4">
        {children}
        <Button
          className="w-full"
          size="lg"
          onClick={onSave}
          disabled={isSaving || saveDisabled}
        >
          <Save className="h-4 w-4" />
          {isSaving ? savingLabel : saveLabel}
        </Button>
      </CardContent>
    </Card>
  );
}
