import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload } from "lucide-react";

type FileDropzoneProps = {
  id: string;
  /** `accept` attribute of the file input, e.g. `image/*` or `.pdf`. */
  accept: string;
  prompt: string;
  hint: string;
  onFile: (file: File) => void;
  disabled?: boolean;
};

/** Dashed click-to-pick area for a single file. */
export function FileDropzone({
  id,
  accept,
  prompt,
  hint,
  onFile,
  disabled,
}: FileDropzoneProps) {
  return (
    <Label htmlFor={id} className="cursor-pointer">
      <div className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 hover:border-primary/50 transition-all">
        <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
        <p className="text-sm font-medium">{prompt}</p>
        <p className="text-xs text-muted-foreground mt-1">{hint}</p>
      </div>
      <Input
        id={id}
        type="file"
        accept={accept}
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          // Let the same file be picked again after a rejection or a removal.
          e.target.value = "";
        }}
      />
    </Label>
  );
}
