// Client-safe: the admin form checks a picked file against these before
// uploading, and the signature route signs the same folder and formats.

/**
 * Videos go straight from the browser to Cloudinary: they are usually larger
 * than the 4.5 MB request body Vercel functions accept, so they can't pass
 * through /api/upload. 100 MB is Cloudinary's single-request video limit.
 */
export const VIDEO_UPLOAD = {
  folder: "my-portfolio/videos",
  formats: ["mp4", "mov", "webm"],
  mimeTypes: ["video/mp4", "video/quicktime", "video/webm"],
  maxBytes: 100 * 1024 * 1024,
} as const;

/** What POST /api/upload/video-signature returns. */
export type VideoUploadSignature = {
  cloudName: string;
  apiKey: string;
  signature: string;
  timestamp: number;
  folder: string;
  allowed_formats: string;
};

/**
 * Poster frame for a Cloudinary video: the same asset delivered as a JPG
 * (Cloudinary takes the middle frame), so the page shows a still and loads
 * no video bytes until someone presses play.
 */
export function videoPosterUrl(url: string): string | undefined {
  if (!url.includes("/video/upload/")) return undefined;
  return url.replace(/\.[^./]+$/, ".jpg");
}
