import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const WIDTHS = {
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "7xl": "max-w-7xl",
} as const;

/**
 * The outer layout of every public page: the page shell, side padding and a
 * centred column. `compact` is for detail pages, which sit closer to the navbar.
 */
export function PageContainer({
  size = "5xl",
  compact = false,
  className,
  children,
}: {
  size?: keyof typeof WIDTHS;
  compact?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="page-shell">
      <section className={cn("px-6", compact ? "py-12" : "py-16 sm:py-20")}>
        <div className={cn("mx-auto space-y-6", WIDTHS[size], className)}>
          {children}
        </div>
      </section>
    </div>
  );
}
