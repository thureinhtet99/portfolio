import * as z from "zod";

export type Coordinates = {
  lat: number;
  lng: number;
};

export const coordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

/**
 * Parse a latitude/longitude pair stored as strings (settings are text).
 * Returns null unless both are present and in range.
 */
export function parseCoordinates(
  lat?: string | null,
  lng?: string | null,
): Coordinates | null {
  if (!lat?.trim() || !lng?.trim()) return null;

  const result = coordinatesSchema.safeParse({
    lat: Number(lat),
    lng: Number(lng),
  });
  return result.success ? result.data : null;
}
