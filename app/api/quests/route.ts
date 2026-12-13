import { db } from "@/db/client";
import { quest } from "@/db/schema";
import { getQuests } from "@/features/quests/services/quest.service";
import { deleteById, reorderRows, updateById } from "@/lib/api/crud";
import { adminRoute, publicRoute } from "@/lib/api/handler";
import { parseBody, reorderSchema, requireId } from "@/lib/api/parse";
import { ok } from "@/lib/api/response";
import { CACHE_TAGS, expireCache } from "@/lib/cache-tags";
import { destroyByUrl } from "@/lib/cloudinary";
import { newId } from "@/lib/ids";
import { questInputSchema, questUpdateSchema } from "@/lib/schemas/quest";
import { eq } from "drizzle-orm";
import type * as z from "zod";

export const GET = publicRoute("Failed to fetch quests", async () =>
  ok(await getQuests()),
);

// Optional fields are stored as NULL, not as empty strings. A "next up" quest
// keeps no stat: highlights are only for things already done.
function toColumns(input: z.output<typeof questInputSchema>) {
  const isDone = input.status === "done";
  return {
    title: input.title,
    category: input.category,
    status: input.status,
    date: input.date || null,
    location: input.location || null,
    description: input.description || null,
    image: input.image || null,
    video: input.video || null,
    credential: input.credential || null,
    statValue: (isDone && input.statValue) || null,
    statLabel: (isDone && input.statLabel) || null,
  };
}

export const POST = adminRoute("Failed to create quest", async (req) => {
  const input = await parseBody(req, questInputSchema);
  const now = new Date();

  const [row] = await db
    .insert(quest)
    .values({
      id: newId("quest"),
      ...toColumns(input),
      order: 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  expireCache(CACHE_TAGS.quests);

  return ok(row, 201);
});

export const PUT = adminRoute("Failed to update quest", async (req) => {
  const { id, ...input } = await parseBody(req, questUpdateSchema);
  const [before] = await db
    .select({ image: quest.image, video: quest.video })
    .from(quest)
    .where(eq(quest.id, id));

  const row = await updateById(quest, CACHE_TAGS.quests, id, toColumns(input));
  // A photo or video that was replaced or removed: drop the old upload.
  if (before?.image && before.image !== row.image) {
    await destroyByUrl(before.image);
  }
  if (before?.video && before.video !== row.video) {
    await destroyByUrl(before.video, "video");
  }

  return ok(row);
});

export const PATCH = adminRoute("Failed to update quest order", async (req) => {
  const { items } = await parseBody(req, reorderSchema);
  await reorderRows(quest, CACHE_TAGS.quests, items);

  return ok();
});

export const DELETE = adminRoute("Failed to delete quest", async (req) => {
  const deleted = await deleteById(quest, CACHE_TAGS.quests, requireId(req));
  await destroyByUrl(deleted.image);
  await destroyByUrl(deleted.video, "video");

  return ok();
});
