import { adminRoute } from "@/lib/api/handler";
import { HttpError, ok } from "@/lib/api/response";
import { cloudinary } from "@/lib/cloudinary";
import { VIDEO_UPLOAD, type VideoUploadSignature } from "@/lib/video-upload";

// A short-lived signature for one direct browser → Cloudinary video upload.
// Cloudinary rejects it after an hour, and only for this folder and these
// formats, so the API secret itself never leaves the server.
export const POST = adminRoute("Failed to prepare video upload", async () => {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret) {
    throw new HttpError(503, "Cloudinary is not configured");
  }

  const params = {
    timestamp: Math.round(Date.now() / 1000),
    folder: VIDEO_UPLOAD.folder,
    allowed_formats: VIDEO_UPLOAD.formats.join(","),
  };
  const body: VideoUploadSignature = {
    cloudName: cloud_name,
    apiKey: api_key,
    signature: cloudinary.utils.api_sign_request(params, api_secret),
    ...params,
  };

  return ok(body);
});
