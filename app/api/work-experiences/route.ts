import { db } from "@/db/client";
import { workExperience } from "@/db/schema";
import { getWorkExperiences } from "@/features/timeline/services/work-experience.service";
import { deleteById, reorderRows, updateById } from "@/lib/api/crud";
import { adminRoute, publicRoute } from "@/lib/api/handler";
import { parseBody, reorderSchema, requireId } from "@/lib/api/parse";
import { ok } from "@/lib/api/response";
import { CACHE_TAGS, expireCache } from "@/lib/cache-tags";
import { newId } from "@/lib/ids";
import {
  workExperienceInputSchema,
  workExperienceUpdateSchema,
} from "@/lib/schemas/work-experience";

export const GET = publicRoute("Failed to fetch work experiences", async () =>
  ok(await getWorkExperiences()),
);

export const POST = adminRoute(
  "Failed to create work experience",
  async (req) => {
    const { companyLogo, companyWebsite, ...input } = await parseBody(
      req,
      workExperienceInputSchema,
    );
    const now = new Date();

    const [row] = await db
      .insert(workExperience)
      .values({
        id: newId("work"),
        ...input,
        companyLogo: companyLogo || null,
        companyWebsite: companyWebsite || null,
        order: 0,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    expireCache(CACHE_TAGS.workExperiences);

    return ok(row, 201);
  },
);

export const PUT = adminRoute(
  "Failed to update work experience",
  async (req) => {
    const { id, companyLogo, companyWebsite, ...input } = await parseBody(
      req,
      workExperienceUpdateSchema,
    );

    return ok(
      await updateById(workExperience, CACHE_TAGS.workExperiences, id, {
        ...input,
        companyLogo: companyLogo || null,
        companyWebsite: companyWebsite || null,
      }),
    );
  },
);

export const PATCH = adminRoute(
  "Failed to update work experience order",
  async (req) => {
    const { items } = await parseBody(req, reorderSchema);
    await reorderRows(workExperience, CACHE_TAGS.workExperiences, items);

    return ok();
  },
);

export const DELETE = adminRoute(
  "Failed to delete work experience",
  async (req) => {
    await deleteById(
      workExperience,
      CACHE_TAGS.workExperiences,
      requireId(req),
    );

    return ok();
  },
);
