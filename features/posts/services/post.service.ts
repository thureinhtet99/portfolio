import { db } from "@/db/client";
import { post } from "@/db/schema";
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { and, asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

const published = eq(post.published, true);
const listOrder = [asc(post.order), asc(post.createdAt)] as const;

// Views always want a list, never null.
const withTags = <T extends { tags: string[] | null }>(row: T) => ({
  ...row,
  tags: row.tags ?? [],
});

/** Every published post with its body (the assistant's context, the API). */
export const getPublishedPosts = unstable_cache(
  async () => {
    return db
      .select()
      .from(post)
      .where(published)
      .orderBy(...listOrder);
  },
  ["posts-published"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.posts] },
);

/** Published posts for list views: no body, so it stays out of the page payload. */
export const getPostSummaries = unstable_cache(
  async () => {
    return db
      .select({
        id: post.id,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        tags: post.tags,
        published: post.published,
        order: post.order,
        createdAt: post.createdAt,
        updatedAt: post.updatedAt,
      })
      .from(post)
      .where(published)
      .orderBy(...listOrder)
      .then((rows) => rows.map(withTags));
  },
  ["posts-summaries"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.posts] },
);

export const getPostBySlug = unstable_cache(
  async (slug: string) => {
    const [row] = await db
      .select()
      .from(post)
      .where(and(eq(post.slug, slug), published))
      .limit(1);

    return row ? withTags(row) : null;
  },
  ["post-by-slug"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.posts] },
);

/** Slugs for `generateStaticParams` and the sitemap. */
export const getPostSlugs = unstable_cache(
  async () => {
    return db
      .select({ slug: post.slug, updatedAt: post.updatedAt })
      .from(post)
      .where(published)
      .orderBy(...listOrder);
  },
  ["post-slugs"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.posts] },
);
