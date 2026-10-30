import { coordinatesSchema, type Coordinates } from "@/lib/coordinates";
import { unstable_cache } from "next/cache";
import * as z from "zod";

const FALLBACK: Coordinates = { lat: 16.8661, lng: 96.1951 };
const NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";
const REQUEST_TIMEOUT_MS = 5_000;
// After a failed lookup, skip Nominatim for a while so an outage or a blocked
// network does not delay every page render. Per server instance, in memory.
const FAILURE_BACKOFF_MS = 5 * 60 * 1000;

const searchResultSchema = z.array(
  z.object({ lat: z.string(), lon: z.string() }),
);

const failedUntil = new Map<string, number>();

// Cached for a week. Throws when the lookup itself fails, so a failure is
// never stored as if it were the answer; returns null when Nominatim answered
// but found nothing, which is a stable result worth caching.
const lookupCoordinates = unstable_cache(
  async (label: string): Promise<Coordinates | null> => {
    const response = await fetch(
      `${NOMINATIM_SEARCH_URL}?q=${encodeURIComponent(label)}&format=json&limit=1`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "thureinhtet-portfolio",
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );
    if (!response.ok) {
      throw new Error(`Nominatim responded with ${response.status}`);
    }

    const [first] = searchResultSchema.parse(await response.json());
    if (!first) return null;

    const coordinates = coordinatesSchema.safeParse({
      lat: Number.parseFloat(first.lat),
      lng: Number.parseFloat(first.lon),
    });
    return coordinates.success ? coordinates.data : null;
  },
  ["home-residence-coordinates"],
  { revalidate: 60 * 60 * 24 * 7 },
);

/**
 * Coordinates for the residence label, looked up with Nominatim. Falls back to
 * a default when the label is empty, unknown, or the lookup fails; only
 * real answers are cached. Prefer the `residenceLat`/`residenceLng` settings
 * when they are set (see `parseCoordinates`).
 */
export async function getResidenceCoordinates(
  label: string,
): Promise<Coordinates> {
  if (!label) return FALLBACK;

  if ((failedUntil.get(label) ?? 0) > Date.now()) return FALLBACK;

  try {
    const coordinates = await lookupCoordinates(label);
    failedUntil.delete(label);
    return coordinates ?? FALLBACK;
  } catch (error) {
    failedUntil.set(label, Date.now() + FAILURE_BACKOFF_MS);
    console.error(
      "Failed to look up residence coordinates:",
      error instanceof Error ? error.message : error,
    );
    return FALLBACK;
  }
}
