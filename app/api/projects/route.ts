import { db } from "@/db/client";
import { project } from "@/db/schema";
import {
  getProjects,
  toProject,
} from "@/features/projects/services/project.service";
import { deleteById, reorderRows, updateById } from "@/lib/api/crud";
import { adminRoute, publicRoute } from "@/lib/api/handler";
import { parseBody, reorderSchema, requireId } from "@/lib/api/parse";
import { ok } from "@/lib/api/response";
import { CACHE_TAGS, expireCache } from "@/lib/cache-tags";
import { destroyByUrl } from "@/lib/cloudinary";
import { getRepoStars } from "@/lib/github";
import { newId } from "@/lib/ids";
import { projectInputSchema, projectUpdateSchema } from "@/lib/schemas/project";

// GET - all projects. `?featured=true` narrows the list; `?stars=true` adds
// GitHub star counts (one request per project, so it is opt-in).
export const GET = publicRoute("Failed to fetch projects", async (req) => {
  const { searchParams } = new URL(req.url);
  const projects = await getProjects(
    searchParams.get("featured") === "true" ? { featured: true } : undefined,
  );

  if (searchParams.get("stars") !== "true") return ok(projects);

  return ok(
    await Promise.all(
      projects.map(async (p) => ({
        ...p,
        stargazersCount: await getRepoStars(p.githubUrl),
      })),
    ),
  );
});

// Columns that store "nothing" as NULL rather than an empty value.
function toColumns(input: ReturnType<typeof projectInputSchema.parse>) {
  return {
    slug: input.slug,
    title: input.title,
    summary: input.summary ?? "",
    description: input.description ?? "",
    startDate: input.startDate || null,
    image: input.image || null,
    githubUrl: input.githubUrl || null,
    liveUrl: input.liveUrl || null,
    technologies: input.technologies ?? null,
    collaborators: input.collaborators ?? null,
    demoCredentials: input.demoCredentials?.length
      ? input.demoCredentials
      : null,
  };
}

export const POST = adminRoute("Failed to create project", async (req) => {
  const input = await parseBody(req, projectInputSchema);
  const now = new Date();

  const [row] = await db
    .insert(project)
    .values({
      id: newId("project"),
      ...toColumns(input),
      featured: input.featured ?? false,
      order: 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  expireCache(CACHE_TAGS.projects);

  return ok(toProject(row), 201);
});

export const PUT = adminRoute("Failed to update project", async (req) => {
  const { id, ...input } = await parseBody(req, projectUpdateSchema);
  const row = await updateById(project, CACHE_TAGS.projects, id, {
    ...toColumns(input),
    ...(input.featured !== undefined && { featured: input.featured }),
  });

  return ok(toProject(row));
});

export const PATCH = adminRoute(
  "Failed to update project order",
  async (req) => {
    const { items } = await parseBody(req, reorderSchema);
    await reorderRows(project, CACHE_TAGS.projects, items);

    return ok();
  },
);

export const DELETE = adminRoute("Failed to delete project", async (req) => {
  const deleted = await deleteById(
    project,
    CACHE_TAGS.projects,
    requireId(req),
  );
  await destroyByUrl(deleted.image);

  return ok();
});
