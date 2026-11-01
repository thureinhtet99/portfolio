import { idSchema, requiredText } from "./common";
import * as z from "zod";

// "MM.YYYY" or "YYYY", the two formats `components/ui/work-experience.tsx` parses.
const periodDate = z
  .string()
  .trim()
  .regex(/^((0[1-9]|1[0-2])\.)?\d{4}$/, "Dates use MM.YYYY or YYYY");

export const workPositionSchema = z.object({
  id: z.string().min(1),
  title: z
    .string({ required_error: "All positions need a title" })
    .trim()
    .min(1, "All positions need a title"),
  employmentPeriod: z.object({
    start: periodDate,
    end: periodDate.optional(),
  }),
  employmentType: z.string().trim().optional(),
  description: z.string().trim().optional(),
  skills: z.array(z.string().trim().min(1)).optional(),
});

export const workExperienceInputSchema = z.object({
  companyName: requiredText("Company name"),
  companyLogo: z.string().trim().optional(),
  companyWebsite: z.string().trim().optional(),
  positions: z.array(workPositionSchema).default([]),
});

export const workExperienceUpdateSchema = workExperienceInputSchema.extend({
  id: idSchema,
});
