import { cloudinary } from "@/lib/cloudinary";
import { adminRoute } from "@/lib/api/handler";
import { HttpError, ok } from "@/lib/api/response";
import type { UploadApiOptions, UploadApiResponse } from "cloudinary";
import * as z from "zod";

// Folder paths and limits per upload kind, kept together so a rename or a new
// kind is one edit. Limits match the hints shown in the admin forms.
const UPLOAD_KINDS = {
  image: {
    folder: "my-portfolio/images",
    resourceType: "image",
    formats: ["jpg", "png", "jpeg", "webp"],
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: 10 * 1024 * 1024,
  },
  pdf: {
    folder: "my-portfolio/resumes",
    resourceType: "raw",
    formats: ["pdf"],
    mimeTypes: ["application/pdf"],
    maxBytes: 5 * 1024 * 1024,
  },
} as const;

const kindSchema = z.enum(["image", "pdf"], {
  message: "Upload type must be image or pdf",
});

function uploadBuffer(
  buffer: Buffer,
  options: UploadApiOptions,
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(options, (error, result) =>
        error || !result
          ? reject(error ?? new Error("Upload returned no result"))
          : resolve(result),
      )
      .end(buffer);
  });
}

export const POST = adminRoute("Failed to upload file", async (req) => {
  const formData = await req.formData();
  const file = formData.get("file");
  const kind = UPLOAD_KINDS[kindSchema.parse(formData.get("type") ?? "image")];

  if (!(file instanceof File)) throw new HttpError(400, "No file provided");
  if (!(kind.mimeTypes as readonly string[]).includes(file.type)) {
    throw new HttpError(
      400,
      `Unsupported file type: ${file.type || "unknown"}`,
    );
  }
  if (file.size > kind.maxBytes) {
    throw new HttpError(
      413,
      `File must be smaller than ${kind.maxBytes / 1024 / 1024}MB`,
    );
  }

  const result = await uploadBuffer(Buffer.from(await file.arrayBuffer()), {
    folder: kind.folder,
    resource_type: kind.resourceType,
    allowed_formats: [...kind.formats],
  });

  return ok({ url: result.secure_url, publicId: result.public_id });
});
