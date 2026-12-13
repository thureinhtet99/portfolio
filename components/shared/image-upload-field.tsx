import type { ComponentProps } from "react";
import { MediaUploadField } from "./media-upload-field";

/** `MediaUploadField` for an image; see there. */
export function ImageUploadField(
  props: Omit<ComponentProps<typeof MediaUploadField>, "kind">,
) {
  return <MediaUploadField kind="image" {...props} />;
}
