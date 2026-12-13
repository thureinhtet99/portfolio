"use client";

import { VIDEO_UPLOAD, type VideoUploadSignature } from "@/lib/video-upload";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export type MediaKind = "image" | "video";

type ApiResponse<T> = { success: boolean; data?: T; error?: string };
type PickedFile = { file: File; url: string };

const LABEL: Record<MediaKind, string> = { image: "Image", video: "Video" };

/** Images go through our own route (small files, checked server-side). */
async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  body.append("type", "image");

  const res = await fetch("/api/upload", { method: "POST", body });
  const json: ApiResponse<{ url: string }> = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.error || "Image upload failed");
  }
  return json.data.url;
}

/**
 * Videos go straight to Cloudinary with a signature from our route, since
 * they are too large for a Vercel function body. Reports upload progress.
 */
async function uploadVideo(
  file: File,
  onProgress: (percent: number) => void,
): Promise<string> {
  if (!(VIDEO_UPLOAD.mimeTypes as readonly string[]).includes(file.type)) {
    throw new Error("Video must be MP4, MOV or WebM");
  }
  if (file.size > VIDEO_UPLOAD.maxBytes) {
    throw new Error(
      `Video must be smaller than ${VIDEO_UPLOAD.maxBytes / 1024 / 1024}MB`,
    );
  }

  const res = await fetch("/api/upload/video-signature", { method: "POST" });
  const json: ApiResponse<VideoUploadSignature> = await res.json();
  if (!json.success || !json.data) {
    throw new Error(json.error || "Could not start the video upload");
  }
  const { cloudName, apiKey, signature, timestamp, folder, allowed_formats } =
    json.data;

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("signature", signature);
  body.append("folder", folder);
  body.append("allowed_formats", allowed_formats);

  // XMLHttpRequest, not fetch: fetch has no upload progress events.
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/video/upload`,
    );
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const result = JSON.parse(xhr.responseText) as {
          secure_url?: string;
          error?: { message?: string };
        };
        if (xhr.status < 300 && result.secure_url) resolve(result.secure_url);
        else reject(new Error(result.error?.message || "Video upload failed"));
      } catch {
        reject(new Error("Video upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Video upload failed"));
    xhr.send(body);
  });
}

/**
 * The pick-a-file → preview → upload-on-save flow of admin forms with an
 * image or video field.
 *
 * `existingUrl` is the URL already saved on the record being edited; it is
 * what `upload()` resolves to when no new file was picked. Call `reset(url)`
 * with the URL of the record being loaded (or nothing for an empty form) to
 * sync the preview, because the hook only reads the initial value once.
 */
export function useMediaUpload(kind: MediaKind, existingUrl?: string) {
  const [picked, setPicked] = useState<PickedFile | null>(null);
  const [savedPreview, setSavedPreview] = useState<string | null>(
    existingUrl ?? null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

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
      return kind === "video"
        ? await uploadVideo(picked.file, setProgress)
        : await uploadImage(picked.file);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `${LABEL[kind]} upload failed`,
      );
      throw error;
    } finally {
      setIsUploading(false);
      setProgress(null);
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
    /** Upload progress in percent while a video uploads; null otherwise. */
    progress,
    onSelectFile,
    upload,
    reset,
  };
}
