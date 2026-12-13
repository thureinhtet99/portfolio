import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import Image from "next/image";
import { FileDropzone } from "./file-dropzone";

type MediaKind = "image" | "video";

type MediaUploadFieldProps = {
  id: string;
  label: string;
  kind: MediaKind;
  /** Current file: the saved URL or the blob URL of a freshly picked file. */
  preview: string | null;
  isUploading: boolean;
  /** Upload progress in percent, when known (videos). */
  progress?: number | null;
  /** Called with the picked file. */
  onSelect: (file: File) => void;
  onRemove: () => void;
  alt?: string;
  prompt?: string;
  hint?: string;
};

const DEFAULTS: Record<
  MediaKind,
  { accept: string; prompt: string; hint: string; noun: string }
> = {
  image: {
    accept: "image/*",
    prompt: "Click to upload image",
    hint: "PNG, JPG up to 10MB",
    noun: "image",
  },
  video: {
    accept: "video/mp4,video/quicktime,video/webm",
    prompt: "Click to upload video",
    hint: "MP4, MOV or WebM up to 100MB",
    noun: "video",
  },
};

/** Click-to-upload dropzone that turns into a preview with a remove button once a file is set. */
export function MediaUploadField({
  id,
  label,
  kind,
  preview,
  isUploading,
  progress,
  onSelect,
  onRemove,
  alt = "Preview",
  prompt,
  hint,
}: MediaUploadFieldProps) {
  const defaults = DEFAULTS[kind];

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {preview ? (
        <div className="relative w-full h-48 rounded-lg overflow-hidden border">
          {kind === "video" ? (
            <video
              src={preview}
              controls
              muted
              playsInline
              preload="metadata"
              className="size-full bg-black object-contain"
            />
          ) : (
            <Image src={preview} alt={alt} fill className="object-cover" />
          )}
          <Button
            size="sm"
            variant="destructive"
            onClick={onRemove}
            className="absolute top-2 right-2"
            disabled={isUploading}
            aria-label={`Remove ${defaults.noun}`}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <FileDropzone
          id={id}
          accept={defaults.accept}
          prompt={prompt ?? defaults.prompt}
          hint={hint ?? defaults.hint}
          onFile={onSelect}
          disabled={isUploading}
        />
      )}
      {isUploading && (
        <p
          className="text-sm text-primary text-center font-medium"
          aria-live="polite"
        >
          Uploading {defaults.noun}
          {progress != null ? ` ${progress}%` : "..."}
        </p>
      )}
    </div>
  );
}
