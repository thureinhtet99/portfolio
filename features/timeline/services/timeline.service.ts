import { db } from "@/db/client";
import { timeline } from "@/db/schema";
import { asc } from "drizzle-orm";
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { unstable_cache } from "next/cache";

export const getTimelines = unstable_cache(
  async () => {
    return db.select().from(timeline).orderBy(asc(timeline.order)).all();
  },
  ["timelines"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.timelines] },
);
