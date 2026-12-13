import { publicRoute } from "@/lib/api/handler";
import { HttpError } from "@/lib/api/response";
import { getSettings } from "@/lib/settings";
import { SETTINGS_KEYS } from "@/lib/settings-keys";

export const dynamic = "force-dynamic";

// GET - the resume PDF, proxied so the visitor sees our URL, not Cloudinary's
export const GET = publicRoute("Failed to open resume", async () => {
  const resumeUrl = (await getSettings())[SETTINGS_KEYS.RESUME];
  if (!resumeUrl) throw new HttpError(404, "Resume not configured");

  const upstream = await fetch(resumeUrl, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!upstream.ok || !upstream.body) {
    throw new HttpError(502, "Unable to load resume");
  }

  const nameFromUrl = resumeUrl.split("/").pop()?.split("?")[0] || "resume.pdf";
  const filename = nameFromUrl.endsWith(".pdf")
    ? nameFromUrl
    : `${nameFromUrl}.pdf`;
  const contentType = upstream.headers.get("content-type");

  return new Response(upstream.body, {
    headers: {
      "Content-Type": contentType?.includes("pdf")
        ? contentType
        : "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
});
