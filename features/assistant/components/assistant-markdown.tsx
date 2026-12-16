import { ExternalLink } from "@/components/shared/external-link";
import { MARKDOWN_LINK_CLASS } from "@/components/shared/markdown";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

const linkClass = MARKDOWN_LINK_CLASS;

/**
 * Renders model output. Raw HTML is never rendered (react-markdown ignores it
 * by default), images are dropped, and only internal paths, http(s) and mailto
 * links become links.
 */
export function AssistantMarkdown({
  children,
  onNavigate,
}: {
  children: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="prose prose-sm prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-headings:my-2 prose-pre:my-2">
      <ReactMarkdown
        components={{
          img: () => null,
          a: ({ href, children: label }) => {
            if (href?.startsWith("/") && !href.startsWith("//")) {
              return (
                <Link href={href} onClick={onNavigate} className={linkClass}>
                  {label}
                </Link>
              );
            }
            if (href && /^(https?:|mailto:)/i.test(href)) {
              return (
                <ExternalLink href={href} className={linkClass}>
                  {label}
                </ExternalLink>
              );
            }
            return <span>{label}</span>;
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
