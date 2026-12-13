import * as z from "zod";

/** Non-empty trimmed string whose "missing" and "empty" errors both name the field. */
export const requiredText = (label: string) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`);

export const idSchema = requiredText("ID");

/** URL path segment: letters, digits, hyphens and underscores (what `generateSlug` produces, and then some). */
export const slugSchema = requiredText("Slug").regex(
  /^[\w-]+$/,
  "Slug may only contain letters, numbers, hyphens and underscores",
);
