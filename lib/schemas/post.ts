import { idSchema, requiredText, slugSchema } from "./common";
import * as z from "zod";

// Shared by the posts API (server) and the admin form (client).
export const postInputSchema = z.object({
  slug: slugSchema,
  title: requiredText("Title"),
  excerpt: z.string().trim().optional(),
  body: requiredText("Body"),
  tags: z.array(z.string().trim().min(1)).optional(),
  published: z.boolean().optional(),
});

export const postUpdateSchema = postInputSchema.extend({ id: idSchema });

export type PostInput = z.output<typeof postInputSchema>;
