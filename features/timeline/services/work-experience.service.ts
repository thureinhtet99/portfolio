import { db } from "@/db/client";
import { workExperience } from "@/db/schema";
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { asc } from "drizzle-orm";
import { unstable_cache } from "next/cache";

export const getWorkExperiences = unstable_cache(
  async () => {
    const rows = await db
      .select()
      .from(workExperience)
      .orderBy(asc(workExperience.order));

    return rows.map((exp) => ({
      id: exp.id,
      companyName: exp.companyName,
      companyLogo: exp.companyLogo ?? undefined,
      companyWebsite: exp.companyWebsite ?? undefined,
      positions: exp.positions,
      order: exp.order,
      createdAt: exp.createdAt,
      updatedAt: exp.updatedAt,
    }));
  },
  ["work-experiences"],
  {
    revalidate: CONTENT_REVALIDATE_SECONDS,
    tags: [CACHE_TAGS.workExperiences],
  },
);
