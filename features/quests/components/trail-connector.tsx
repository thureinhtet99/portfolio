import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";
import { TRAIL_LINE, type TrailX } from "./trail";

type Props = {
  from: TrailX;
  to: TrailX;
  /** Shown as a flag on the trail; the heading of the year that follows. */
  year?: string;
  yearId?: string;
};

/**
 * The stretch of trail between two stops. From md up it curves from one side
 * of the page to the other; below md it is a straight run of the single
 * trail down the left edge.
 */
export function TrailConnector({ from, to, year, yearId }: Props) {
  const midpoint = { "--trail-mid": `${(from + to) / 2}%` } as CSSProperties;

  return (
    <div className="relative h-14 md:h-24">
      <span
        aria-hidden="true"
        className={cn(
          TRAIL_LINE,
          "absolute inset-y-0 left-3 -translate-x-1/2 md:hidden",
        )}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 hidden size-full text-muted-foreground/40 md:block"
      >
        <path
          d={`M ${from} 0 C ${from} 50, ${to} 50, ${to} 100`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeDasharray="6 6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {year && (
        <h2
          id={yearId}
          style={midpoint}
          className="absolute top-1/2 left-3 -translate-x-1/2 -translate-y-1/2 rounded-md border border-muted-foreground/30 bg-background px-2 py-0.5 text-xs tabular-nums text-muted-foreground md:left-(--trail-mid)"
        >
          {year}
        </h2>
      )}
    </div>
  );
}
