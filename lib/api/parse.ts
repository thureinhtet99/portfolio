import { NextRequest } from "next/server";
import * as z from "zod";
import { HttpError } from "./response";

/** Parses the JSON body with `schema`; a bad body or shape becomes a 400. */
export async function parseBody<S extends z.ZodTypeAny>(
  req: NextRequest,
  schema: S,
): Promise<z.output<S>> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new HttpError(400, "Invalid JSON body");
  }
  return schema.parse(json);
}

/** The `?id=` query param used by every DELETE. */
export function requireId(req: NextRequest): string {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) throw new HttpError(400, "ID is required");
  return id;
}

export const idSchema = z.string().min(1, "ID is required");

/** Body of every `PATCH` reorder request: `{ items: [{ id, order }] }`. */
export const reorderSchema = z.object({
  items: z
    .array(z.object({ id: idSchema, order: z.number().int() }))
    .min(1, "Nothing to reorder"),
});

export type ReorderItems = z.output<typeof reorderSchema>["items"];
