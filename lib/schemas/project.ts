import { idSchema, requiredText, slugSchema } from "./common";
import * as z from "zod";

export const demoCredentialSchema = z.object({
  role: requiredText("Demo account role"),
  email: requiredText("Demo account email"),
  password: z
    .string({ required_error: "Demo account password is required" })
    .min(1, "Demo account password is required"),
});

// Shared by the projects API (server) and the admin form (client).
export const projectInputSchema = z.object({
  slug: slugSchema,
  title: requiredText("Title"),
  summary: z.string().trim().optional(),
  startDate: z.string().trim().optional(),
  description: z.string().optional(),
  technologies: z.array(z.string().trim().min(1)).optional(),
  image: z.string().trim().optional(),
  githubUrl: z.string().trim().optional(),
  liveUrl: z.string().trim().optional(),
  collaborators: z.array(z.string().trim().min(1)).optional(),
  demoCredentials: z.array(demoCredentialSchema).optional(),
  featured: z.boolean().optional(),
});

export const projectUpdateSchema = projectInputSchema.extend({ id: idSchema });

export type ProjectInput = z.output<typeof projectInputSchema>;
