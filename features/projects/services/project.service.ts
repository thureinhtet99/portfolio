import { db } from "@/db/client";
import { project } from "@/db/schema";
import { CACHE_TAGS, CONTENT_REVALIDATE_SECONDS } from "@/lib/cache-tags";
import { getRepoStars } from "@/lib/github";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

export function toProject(p: typeof project.$inferSelect) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary ?? undefined,
    startDate: p.startDate ?? undefined,
    description: p.description ?? undefined,
    image: p.image ?? undefined,
    technologies: p.technologies ?? undefined,
    githubUrl: p.githubUrl ?? undefined,
    liveUrl: p.liveUrl ?? undefined,
    collaborators: p.collaborators ?? undefined,
    demoCredentials: p.demoCredentials ?? undefined,
    featured: p.featured,
    order: p.order,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export const getProjects = unstable_cache(
  async (options?: { featured?: boolean }) => {
    const rows = await db
      .select()
      .from(project)
      .where(options?.featured ? eq(project.featured, true) : undefined)
      .orderBy(asc(project.order));

    return rows.map(toProject);
  },
  ["projects"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.projects] },
);

export const getProjectBySlug = unstable_cache(
  async (slug: string) => {
    const [row] = await db
      .select()
      .from(project)
      .where(eq(project.slug, slug))
      .limit(1);

    return row ? toProject(row) : null;
  },
  ["project-by-slug"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.projects] },
);

/** Slugs for `generateStaticParams` and the sitemap. */
export const getProjectSlugs = unstable_cache(
  async () => {
    return db
      .select({ slug: project.slug, updatedAt: project.updatedAt })
      .from(project)
      .orderBy(asc(project.order));
  },
  ["project-slugs"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CACHE_TAGS.projects] },
);

/**
 * `getProjects` plus each repository's GitHub star count, for the project
 * cards. Star counts are fetch-cached for a day (`getRepoStars`).
 */
export async function getProjectsWithStars(options?: { featured?: boolean }) {
  const projects = await getProjects(options);

  return Promise.all(
    projects.map(async (p) => ({
      ...p,
      stargazersCount: await getRepoStars(p.githubUrl),
    })),
  );
}
