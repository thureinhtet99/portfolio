/** Horizontal position of the trail, in % of the page width (md and up). */
export type TrailX = 25 | 50 | 75;

/**
 * A straight dashed trail segment. A gradient, not a dashed border, so its
 * 6px dash / 6px gap matches the SVG curves exactly.
 */
export const TRAIL_LINE =
  "w-0.5 bg-[repeating-linear-gradient(to_bottom,currentColor_0_6px,transparent_6px_12px)] text-muted-foreground/40";
