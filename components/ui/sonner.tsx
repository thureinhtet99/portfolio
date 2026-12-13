import {
  CircleAlert,
  CircleCheck,
  Info,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

// Sonner's theme rules are fairly specific, so the site tokens are passed as
// its own CSS variables, set inline on the toaster (inline beats its rules).
const themeVariables = {
  "--normal-bg": "var(--popover)",
  "--normal-text": "var(--popover-foreground)",
  "--normal-border":
    "color-mix(in oklab, var(--muted-foreground) 20%, transparent)",
  "--border-radius": "var(--radius-md)",
  fontFamily: "var(--font-sans)",
} as CSSProperties;

/**
 * The app's single toaster, styled like the site's panels: dark popover
 * surface, low-opacity border, small radius, the site's monospace font.
 * Success uses the one accent; errors get a brighter border and an alert icon
 * instead of a second (red) hue, matching the gray `destructive` token.
 */
export function Toaster({ style, toastOptions, ...props }: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      icons={{
        success: <CircleCheck className="size-4 text-primary" />,
        error: <CircleAlert className="size-4 text-foreground" />,
        info: <Info className="size-4" />,
        warning: <TriangleAlert className="size-4 text-foreground" />,
        loading: <LoaderCircle className="size-4 motion-safe:animate-spin" />,
      }}
      style={{ ...themeVariables, ...style }}
      toastOptions={{
        ...toastOptions,
        classNames: {
          title: "font-medium",
          description: "text-muted-foreground!",
          error: "border-muted-foreground!",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}
