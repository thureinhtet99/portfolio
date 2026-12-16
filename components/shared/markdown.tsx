import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { ExternalLink } from "./external-link";

/** Hover highlight shared by every link rendered from Markdown. */
export const MARKDOWN_LINK_CLASS =
  "underline underline-offset-4 transition-colors hover:bg-primary hover:text-background";

const SIZES = {
  sm: "prose-sm",
  base: "prose-base",
  lg: "prose-base sm:prose-lg",
} as const;

/** Owner-written Markdown (bios, descriptions, posts) in the site's prose style. Links open in a new tab. */
export function Markdown({
  children,
  size = "base",
  className,
}: {
  children: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "prose prose-invert text-muted-foreground",
        SIZES[size],
        className,
      )}
    >
      <ReactMarkdown
        components={{
          a: ({ href, children: label }) => (
            <ExternalLink href={href} className={MARKDOWN_LINK_CLASS}>
              {label}
            </ExternalLink>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
