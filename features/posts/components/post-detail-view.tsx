import { Badge } from "@/components/ui/badge";
import { PostType } from "@/types/index.type";
import { format } from "date-fns";
import { Tag } from "lucide-react";
import { ViewTransition } from "react";
import ReactMarkdown from "react-markdown";

export function PostDetailView({ post }: { post: PostType }) {
  return (
    <div className="page-shell">
      <section className="px-6 py-12">
        <article className="mx-auto max-w-3xl space-y-6">
          <div className="space-y-6 text-center">
            <ViewTransition name={`post-title-${post.slug}`} share="text-morph">
              <h1 className="text-4xl font-bold tracking-[-0.02em] sm:text-5xl lg:text-6xl leading-tight text-muted-foreground">
                {post.title}
              </h1>
            </ViewTransition>
            <ViewTransition name={`post-date-${post.slug}`} share="text-morph">
              <span className="flex items-center justify-center sm:justify-start text-xs gap-1">
                {format(new Date(post.createdAt), "dd MMM yyyy")}
              </span>
            </ViewTransition>

            {post.tags && post.tags.length > 0 && (
              <ViewTransition
                name={`post-tags-${post.slug}`}
                share="text-morph"
              >
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                  <Tag className="h-4 w-4" />

                  {post.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </ViewTransition>
            )}
          </div>

          {/* Divider */}
          <hr className="border-muted-foreground/20 my-10" />

          {/* Markdown Body */}
          <ViewTransition name={`post-body-${post.slug}`} share="text-morph">
            <div className="prose prose-base prose-invert max-w-none sm:prose-lg">
              <ReactMarkdown>{post.body}</ReactMarkdown>
            </div>
          </ViewTransition>
        </article>
      </section>
    </div>
  );
}
