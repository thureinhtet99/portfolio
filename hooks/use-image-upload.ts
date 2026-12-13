"use client";

import { useMediaUpload } from "./use-media-upload";

/** `useMediaUpload` for an image field; see there. */
export function useImageUpload(existingUrl?: string) {
  return useMediaUpload("image", existingUrl);
}
