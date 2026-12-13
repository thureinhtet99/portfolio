import { revalidatePath, revalidateTag } from "next/cache";

// One tag per cached DB read (`unstable_cache` in the *.service.ts files).
// Admin routes expire the tag after a write, so the cache windows can be long.
export const CACHE_TAGS = {
  settings: "settings",
  projects: "projects",
  posts: "posts",
  workExperiences: "work-experiences",
  timelines: "timelines",
  quests: "quests",
} as const;

// How long cached DB reads live. Admin writes expire them on demand, so
// production can keep them for a day. In development the DB is also edited
// directly (seed script, sqlite), which nothing can expire, so stay short.
export const CONTENT_REVALIDATE_SECONDS =
  process.env.NODE_ENV === "production" ? 86400 : 60;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

// Pages and files that read the same tables without going through a tagged
// service (detail pages query the DB directly; the sitemap lists every slug).
const DEPENDENT_PATHS: Partial<Record<CacheTag, string[]>> = {
  [CACHE_TAGS.projects]: ["/projects/[slug]", "/sitemap.xml"],
  [CACHE_TAGS.posts]: ["/posts/[slug]", "/sitemap.xml"],
};

/**
 * Call from an admin route handler after a successful write. `expire: 0`
 * drops the cached data immediately, so the next read (and the pages built
 * from it) sees the edit instead of a stale copy. Route handlers cannot use
 * `updateTag`, which is Server-Action only.
 */
export function expireCache(tag: CacheTag) {
  revalidateTag(tag, { expire: 0 });

  for (const path of DEPENDENT_PATHS[tag] ?? []) {
    // Dynamic segments are revalidated by pattern, files by exact path.
    revalidatePath(path, path.includes("[") ? "page" : undefined);
  }
}
