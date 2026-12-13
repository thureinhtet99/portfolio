import { HttpError, ok } from "@/lib/api/response";
import { publicRoute } from "@/lib/api/handler";
import { githubHeaders } from "@/lib/github";
import * as z from "zod";

const gitHubName = (label: string) =>
  z
    .string({ required_error: "owner and repo are required" })
    .regex(/^[\w.-]+$/, `Invalid ${label}`);

const querySchema = z.object({
  owner: gitHubName("owner"),
  repo: gitHubName("repo"),
});

const contributorsSchema = z.array(
  z.object({
    login: z.string(),
    avatar_url: z.string(),
    html_url: z.string(),
    contributions: z.number(),
    type: z.string(),
  }),
);

// GET - the top human contributors of a GitHub repository
export const GET = publicRoute("Failed to fetch contributors", async (req) => {
  const { owner, repo } = querySchema.parse(
    Object.fromEntries(new URL(req.url).searchParams),
  );

  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/contributors?per_page=10`,
    {
      headers: githubHeaders(),
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!res.ok) {
    // Report our own status: a GitHub 403 (rate limit) is not the caller's 403.
    throw new HttpError(
      res.status === 404 ? 404 : 502,
      "Failed to fetch contributors",
    );
  }

  const parsed = contributorsSchema.safeParse(await res.json());
  if (!parsed.success) {
    throw new HttpError(502, "Unexpected response from GitHub");
  }

  const contributors = parsed.data
    .filter((c) => c.type === "User")
    .map(({ login, avatar_url, html_url, contributions }) => ({
      login,
      avatar_url,
      html_url,
      contributions,
    }));

  return ok(contributors);
});
