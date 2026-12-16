import { publicRoute } from "@/lib/api/handler";
import { HttpError, ok } from "@/lib/api/response";
import { getRepoContributors } from "@/lib/github";
import * as z from "zod";

const gitHubName = (label: string) =>
  z
    .string({ required_error: "owner and repo are required" })
    .regex(/^[\w.-]+$/, `Invalid ${label}`);

const querySchema = z.object({
  owner: gitHubName("owner"),
  repo: gitHubName("repo"),
});

// GET - the top human contributors of a GitHub repository
export const GET = publicRoute("Failed to fetch contributors", async (req) => {
  const { owner, repo } = querySchema.parse(
    Object.fromEntries(new URL(req.url).searchParams),
  );

  const result = await getRepoContributors(owner, repo);
  if (!result.ok) throw new HttpError(result.status, result.error);

  return ok(result.contributors);
});
