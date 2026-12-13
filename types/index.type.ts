import type { QuestStatus } from "@/lib/schemas/quest";

export type ProjectType = {
  id: string;
  slug: string;
  title: string;
  description?: string;
  summary?: string;
  startDate?: string;
  technologies?: string[];
  image?: string;
  githubUrl?: string;
  liveUrl?: string;
  collaborators?: string[];
  demoCredentials?: DemoCredentialType[];
  featured?: boolean;
  stargazersCount?: number;
};

export type DemoCredentialType = {
  role: string;
  email: string;
  password: string;
};

export type WorkPositionType = {
  id: string;
  title: string;
  employmentPeriod: { start: string; end?: string };
  employmentType?: string;
  description?: string;
  skills?: string[];
  isExpanded?: boolean;
};

export type WorkType = {
  id: string;
  companyName: string;
  companyWebsite?: string;
  positions: WorkPositionType[];
};

export type PostType = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  body: string;
  tags?: string[];
  published: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
};

/** A post as shown in lists: everything but the (large) body. */
export type PostSummaryType = Omit<PostType, "body">;

export type TimelineType = {
  id: string;
  year: string;
  title: string;
  description?: string | null;
};

export type GitHubContributor = {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
};

/** A row of the `quest` table, as `/api/quests` returns it. */
export type QuestType = {
  id: string;
  title: string;
  status: QuestStatus;
  /** "YYYY-MM"; null for a "next up" quest. */
  date: string | null;
  location: string | null;
  description: string | null;
  image: string | null;
  /** Cloudinary video URL; set instead of `image`, never with it. */
  video: string | null;
  statValue: string | null;
  statLabel: string | null;
  order: number;
};
