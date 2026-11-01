import { db } from "@/db/client";
import { post } from "@/db/schema";
import { getPublishedPosts } from "@/features/posts/services/post.service";
import { deleteById, reorderRows, updateById } from "@/lib/api/crud";
import { adminRoute, publicRoute } from "@/lib/api/handler";
import { parseBody, reorderSchema, requireId } from "@/lib/api/parse";
import { ok } from "@/lib/api/response";
import { CACHE_TAGS, expireCache } from "@/lib/cache-tags";
import { newId } from "@/lib/ids";
import { postInputSchema, postUpdateSchema } from "@/lib/schemas/post";
import { asc } from "drizzle-orm";

// GET - all posts, or published only via ?published=true
export const GET = publicRoute("Failed to fetch posts", async (req) => {
  const publishedOnly =
    new URL(req.url).searchParams.get("published") === "true";

  return ok(
    publishedOnly
      ? await getPublishedPosts()
      : await db
          .select()
          .from(post)
          .orderBy(asc(post.order), asc(post.createdAt)),
  );
});

export const POST = adminRoute("Failed to create post", async (req) => {
  const { excerpt, ...input } = await parseBody(req, postInputSchema);
  const now = new Date();

  const [row] = await db
    .insert(post)
    .values({
      id: newId("post"),
      ...input,
      excerpt: excerpt || null,
      published: input.published ?? false,
      order: 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  expireCache(CACHE_TAGS.posts);

  return ok(row, 201);
});

export const PUT = adminRoute("Failed to update post", async (req) => {
  const { id, excerpt, ...input } = await parseBody(req, postUpdateSchema);

  return ok(
    await updateById(post, CACHE_TAGS.posts, id, {
      ...input,
      excerpt: excerpt || null,
    }),
  );
});

export const PATCH = adminRoute("Failed to update post order", async (req) => {
  const { items } = await parseBody(req, reorderSchema);
  await reorderRows(post, CACHE_TAGS.posts, items);

  return ok();
});

export const DELETE = adminRoute("Failed to delete post", async (req) => {
  await deleteById(post, CACHE_TAGS.posts, requireId(req));

  return ok();
});
