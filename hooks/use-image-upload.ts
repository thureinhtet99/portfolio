"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type UploadResponse = {
  success: boolean;
  data?: { url: string };
  error?: string;
};
type PickedFile = { file: File; url: string };

/**
 * Wraps the FormData -> POST /api/upload -> read data.url flow used by admin
 * forms with an image field.
 *
 * `existingUrl` is the image URL already saved on the record being edited. It
 * is what `upload()` resolves to when the user never picks a new file. Call
 * `reset(url)` with the URL of the record being loaded (or no argument for an
 * empty form) to sync the preview, because the hook only reads the initial
 * value once.
 */
export function useImageUpload(existingUrl?: string) {
  const [picked, setPicked] = useState<PickedFile | null>(null);
  const [savedPreview, setSavedPreview] = useState<string | null>(
    existingUrl ?? null,
  );
  const [isUploading, setIsUploading] = useState(false);

  // Release the blob URL of a picked file once it is replaced, discarded or unmounted.
  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.url);
  }, [picked]);

  const onSelectFile = (selected: File | null) => {
    if (selected) {
      setPicked({ file: selected, url: URL.createObjectURL(selected) });
      return;
    }
    setPicked(null);
    setSavedPreview(null);
  };

  /** Uploads the picked file if any; otherwise resolves to existingUrl unchanged. */
  const upload = async (): Promise<string | undefined> => {
    if (!picked) return existingUrl;

    setIsUploading(true);
    try {
      const body = new FormData();
      body.append("file", picked.file);
      body.append("type", "image");

      const res = await fetch("/api/upload", { method: "POST", body });
      const json: UploadResponse = await res.json();

      if (!json.success || !json.data) {
        throw new Error(json.error || "Image upload failed");
      }

      return json.data.url;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Image upload failed";
      toast.error(message);
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const reset = (url?: string) => {
    setPicked(null);
    setSavedPreview(url ?? null);
  };

  return {
    file: picked?.file ?? null,
    preview: picked?.url ?? savedPreview,
    isUploading,
    onSelectFile,
    upload,
    reset,
  };
}
