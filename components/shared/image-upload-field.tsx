import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import Image from "next/image";
import { FileDropzone } from "./file-dropzone";

type ImageUploadFieldProps = {
  id: string;
  label: string;
  /** Current image: the saved URL or the blob URL of a freshly picked file. */
  preview: string | null;
  isUploading: boolean;
  /** Called with the picked file. */
  onSelect: (file: File) => void;
  onRemove: () => void;
  alt?: string;
  prompt?: string;
  hint?: string;
};

/** Click-to-upload dropzone that turns into a preview with a remove button once an image is set. */
export function ImageUploadField({
  id,
  label,
  preview,
  isUploading,
  onSelect,
  onRemove,
  alt = "Preview",
  prompt = "Click to upload image",
  hint = "PNG, JPG up to 10MB",
}: ImageUploadFieldProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {preview ? (
        <div className="relative w-full h-48 rounded-lg overflow-hidden border">
          <Image src={preview} alt={alt} fill className="object-cover" />
          <Button
            size="sm"
            variant="destructive"
            onClick={onRemove}
            className="absolute top-2 right-2"
            disabled={isUploading}
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <FileDropzone
          id={id}
          accept="image/*"
          prompt={prompt}
          hint={hint}
          onFile={onSelect}
          disabled={isUploading}
        />
      )}
      {isUploading && (
        <p className="text-sm text-primary text-center font-medium">
          Uploading image...
        </p>
      )}
    </div>
  );
}
