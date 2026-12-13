import { db } from "@/db/client";
import { type CacheTag, expireCache } from "@/lib/cache-tags";
import { eq } from "drizzle-orm";
import type { AnySQLiteColumn, SQLiteTable } from "drizzle-orm/sqlite-core";
import { HttpError } from "./response";
import type { ReorderItems } from "./parse";

/** A table with the `id` / `order` / `updatedAt` columns every admin resource has. */
export type CrudTable = SQLiteTable & {
  id: AnySQLiteColumn;
  order: AnySQLiteColumn;
  updatedAt: AnySQLiteColumn;
};

type Row<T extends CrudTable> = T["$inferSelect"];

/** Updates one row and returns it; a missing id is a 404. */
export async function updateById<T extends CrudTable>(
  table: T,
  tag: CacheTag,
  id: string,
  values: Partial<T["$inferInsert"]>,
): Promise<Row<T>> {
  const [row] = await db
    .update(table)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(table.id, id))
    .returning();
  if (!row) throw new HttpError(404, "Not found");

  expireCache(tag);
  return row as Row<T>;
}

/** Deletes one row and returns it (so callers can clean up assets); a missing id is a 404. */
export async function deleteById<T extends CrudTable>(
  table: T,
  tag: CacheTag,
  id: string,
): Promise<Row<T>> {
  const [row] = await db.delete(table).where(eq(table.id, id)).returning();
  if (!row) throw new HttpError(404, "Not found");

  expireCache(tag);
  return row as Row<T>;
}

/** Applies the `order` of each item from a reorder request. */
export async function reorderRows(
  table: CrudTable,
  tag: CacheTag,
  items: ReorderItems,
): Promise<void> {
  const now = new Date();
  await Promise.all(
    items.map(({ id, order }) =>
      db.update(table).set({ order, updatedAt: now }).where(eq(table.id, id)),
    ),
  );
  expireCache(tag);
}
