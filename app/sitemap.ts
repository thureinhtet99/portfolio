import { getPostSlugs } from "@/features/posts/services/post.service";
import { getProjectSlugs } from "@/features/projects/services/project.service";
import { getSiteUrl } from "@/lib/base-url";
import { MetadataRoute } from "next";

type Entry = MetadataRoute.Sitemap[number];

const STATIC_ROUTES: {
  path: string;
  changeFrequency: Entry["changeFrequency"];
  priority: number;
}[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/projects", changeFrequency: "weekly", priority: 0.9 },
  { path: "/posts", changeFrequency: "weekly", priority: 0.9 },
  { path: "/timeline", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/leave-a-note", changeFrequency: "monthly", priority: 0.4 },
  { path: "/quests", changeFrequency: "monthly", priority: 0.3 },
];

// A database hiccup must not take the whole sitemap down: fall back to no slugs.
async function slugsOrEmpty(
  load: () => Promise<{ slug: string; updatedAt: Date }[]>,
) {
  try {
    return await load();
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const [projects, posts] = await Promise.all([
    slugsOrEmpty(getProjectSlugs),
    slugsOrEmpty(getPostSlugs),
  ]);

  return [
    ...STATIC_ROUTES.map(({ path, ...rest }) => ({
      url: `${baseUrl}${path}`,
      lastModified: now,
      ...rest,
    })),
    ...projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...posts.map((p) => ({
      url: `${baseUrl}/posts/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
