import type { Activity } from "@/components/ui/contribution-graph";
import * as z from "zod";

const REQUEST_TIMEOUT_MS = 10_000;

// One readable line instead of a multi-line Zod dump in the server log.
function parseBody<T>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  body: unknown,
) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new Error(
      `unexpected response (${issue.path.join(".") || "body"}: ${issue.message})`,
    );
  }
  return result.data;
}

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const;

const graphqlSchema = z.object({
  errors: z.array(z.object({ message: z.string() })).optional(),
  data: z
    .object({
      user: z
        .object({
          contributionsCollection: z.object({
            contributionCalendar: z.object({
              weeks: z.array(
                z.object({
                  contributionDays: z.array(
                    z.object({
                      date: z.string(),
                      contributionCount: z.number(),
                      contributionLevel: z.enum([
                        "NONE",
                        "FIRST_QUARTILE",
                        "SECOND_QUARTILE",
                        "THIRD_QUARTILE",
                        "FOURTH_QUARTILE",
                      ]),
                    }),
                  ),
                }),
              ),
            }),
          }),
        })
        .nullable(),
    })
    .nullish(),
});

const publicApiSchema = z.object({
  contributions: z.array(
    z.object({ date: z.string(), count: z.number(), level: z.number() }),
  ),
});

const QUERY = `
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          weeks {
            contributionDays { date contributionCount contributionLevel }
          }
        }
      }
    }
  }
`;

/** GitHub's own GraphQL API. Needs a token (no scopes), reads public data only. */
export async function fetchFromGitHub(
  username: string,
  token: string,
): Promise<Activity[]> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: QUERY, variables: { login: username } }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL responded with ${res.status}`);

  const parsed = parseBody(graphqlSchema, await res.json());
  if (parsed.errors?.length) {
    throw new Error(`GitHub GraphQL: ${parsed.errors[0].message}`);
  }
  if (!parsed.data?.user) {
    throw new Error(`GitHub user "${username}" was not found`);
  }

  return parsed.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVELS[day.contributionLevel],
    }));
}

/** Third-party contributions API, no credentials. `baseUrl` can be overridden. */
export async function fetchFromPublicApi(
  username: string,
  baseUrl: string,
): Promise<Activity[]> {
  const res = await fetch(
    `${baseUrl.replace(/\/+$/, "")}/v4/${encodeURIComponent(username)}?y=last`,
    { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
  );
  if (!res.ok) {
    throw new Error(`Contributions API responded with ${res.status}`);
  }
  return parseBody(publicApiSchema, await res.json()).contributions;
}
