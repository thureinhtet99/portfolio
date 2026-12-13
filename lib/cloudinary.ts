import { v2 as cloudinary } from "cloudinary";

// `CLOUDINARY_API_*` are the real names. The `NEXT_PUBLIC_` pair was used by
// the upload route before and is still read as a fallback so existing
// deployments keep working; never put a secret under a `NEXT_PUBLIC_` name.
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key:
    process.env.CLOUDINARY_API_KEY ??
    process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret:
    process.env.CLOUDINARY_API_SECRET ??
    process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET,
});

export { cloudinary };

export type CloudinaryResourceType = "image" | "video" | "raw";

/**
 * Extracts the public_id from a delivery URL, e.g.
 * `.../image/upload/v123/my-portfolio/images/a.jpg` → `my-portfolio/images/a`.
 * Raw assets (PDFs) keep their extension in the public_id; images and videos do not.
 */
export function publicIdFromUrl(
  url: string,
  resourceType: CloudinaryResourceType = "image",
): string | null {
  const segments = url.split("/");
  const uploadIndex = segments.indexOf("upload");
  if (uploadIndex === -1) return null;

  const rest = segments.slice(uploadIndex + 1);
  if (rest[0] && /^v\d+$/.test(rest[0])) rest.shift();
  if (rest.length === 0) return null;

  if (resourceType !== "raw") {
    const last = rest.length - 1;
    rest[last] = rest[last].replace(/\.[^./]+$/, "");
  }
  return rest.join("/");
}

/** Deletes the asset behind `url`. Failures are logged, never thrown, so the caller's write still goes through. */
export async function destroyByUrl(
  url: string | null | undefined,
  resourceType: CloudinaryResourceType = "image",
): Promise<void> {
  if (!url) return;

  const publicId = publicIdFromUrl(url, resourceType);
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  } catch (error) {
    console.error("Failed to delete asset from Cloudinary:", error);
  }
}
