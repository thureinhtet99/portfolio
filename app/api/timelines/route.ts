import { db } from "@/db/client";
import { timeline } from "@/db/schema";
import { getTimelines } from "@/features/timeline/services/timeline.service";
import { deleteById, reorderRows, updateById } from "@/lib/api/crud";
import { adminRoute, publicRoute } from "@/lib/api/handler";
import { parseBody, reorderSchema, requireId } from "@/lib/api/parse";
import { ok } from "@/lib/api/response";
import { CACHE_TAGS, expireCache } from "@/lib/cache-tags";
import { newId } from "@/lib/ids";
import {
  timelineInputSchema,
  timelineUpdateSchema,
} from "@/lib/schemas/timeline";

export const GET = publicRoute("Failed to fetch timelines", async () =>
  ok(await getTimelines()),
);

export const POST = adminRoute("Failed to create timeline", async (req) => {
  const { description, ...input } = await parseBody(req, timelineInputSchema);
  const now = new Date();

  const [row] = await db
    .insert(timeline)
    .values({
      id: newId("timeline"),
      ...input,
      description: description || null,
      order: 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  expireCache(CACHE_TAGS.timelines);

  return ok(row, 201);
});

export const PUT = adminRoute("Failed to update timeline", async (req) => {
  const { id, description, ...input } = await parseBody(
    req,
    timelineUpdateSchema,
  );

  return ok(
    await updateById(timeline, CACHE_TAGS.timelines, id, {
      ...input,
      description: description || null,
    }),
  );
});

export const PATCH = adminRoute(
  "Failed to update timeline order",
  async (req) => {
    const { items } = await parseBody(req, reorderSchema);
    await reorderRows(timeline, CACHE_TAGS.timelines, items);

    return ok();
  },
);

export const DELETE = adminRoute("Failed to delete timeline", async (req) => {
  await deleteById(timeline, CACHE_TAGS.timelines, requireId(req));

  return ok();
});
