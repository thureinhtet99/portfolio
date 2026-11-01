import { idSchema, requiredText } from "./common";
import * as z from "zod";

export const timelineInputSchema = z.object({
  year: requiredText("Year"),
  title: requiredText("Title"),
  description: z.string().trim().optional(),
});

export const timelineUpdateSchema = timelineInputSchema.extend({
  id: idSchema,
});
