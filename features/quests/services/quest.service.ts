import { db } from "@/db/client";
import { quest } from "@/db/schema";
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { videoPosterUrl } from "@/lib/video-upload";
import { asc } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { groupDoneByYear } from "../utils";

/** Every quest in admin order; the page splits and sorts them. */
export const getQuests = unstable_cache(
  async () => db.select().from(quest).orderBy(asc(quest.order)).all(),
  ["quests"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.quests] },
);

/**
 * Cover for the navbar's Quests card: the newest done quest's photo, or the
 * poster frame of its video. Null when no quest has either.
 */
export async function getQuestCoverImage(): Promise<string | null> {
  const years = groupDoneByYear(await getQuests());
  for (const { quests } of years) {
    for (const { image, video } of quests) {
      if (image) return image;
      const poster = video ? videoPosterUrl(video) : undefined;
      if (poster) return poster;
    }
  }
  return null;
}
