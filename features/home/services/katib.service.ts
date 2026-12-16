import { unstable_cache } from "next/cache";
import * as z from "zod";

const KATIB_BASE = "https://katib.jasoncameron.dev";

const commitSchema = z.object({
  repo: z.string(),
  additions: z.number(),
  deletions: z.number(),
  commitUrl: z.string(),
  oid: z.string(),
  messageHeadline: z.string(),
});

const languageSchema = z.object({
  name: z.string(),
  size: z.number(),
  color: z.string(),
});

const responseSchema = z.object({
  commits: z.array(commitSchema).catch([]),
  languages: z.array(languageSchema).catch([]),
});

export type KatibCommit = z.infer<typeof commitSchema>;
export type KatibLanguage = z.infer<typeof languageSchema>;
export type KatibActivity = z.infer<typeof responseSchema>;

const EMPTY: KatibActivity = { commits: [], languages: [] };

/**
 * Latest public commits and language mix of a GitHub user, from the Katib
 * API. Cached for 15 minutes; an error or an unexpected shape gives the empty
 * result, which the widget shows as "Activity unavailable". No credentials
 * are sent: Katib is a third-party service.
 */
export const getKatibActivity = unstable_cache(
  async (username: string, limit = 5): Promise<KatibActivity> => {
    try {
      const res = await fetch(
        `${KATIB_BASE}/v2/commits/latest?username=${encodeURIComponent(username)}&limit=${limit}`,
        {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(5000),
        },
      );
      if (!res.ok) return EMPTY;

      const parsed = responseSchema.safeParse(await res.json());
      return parsed.success ? parsed.data : EMPTY;
    } catch {
      return EMPTY;
    }
  },
  ["katib-commits"],
  { revalidate: 900 },
);
