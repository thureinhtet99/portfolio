import { EmptyState } from "@/components/shared/empty-state";
import { WidgetCard } from "@/components/shared/widget-card";
import { formatDate } from "@/lib/format";
import type { PostSummaryType } from "@/types/index.type";
import Link from "next/link";
import { ViewTransition } from "react";
import { FaRegFileAlt } from "react-icons/fa";

export function LatestPostsWidget({ posts }: { posts: PostSummaryType[] }) {
  return (
    <WidgetCard icon={FaRegFileAlt} title="Latest Posts">
      {posts.length > 0 ? (
        <ul className="space-y-2">
          {posts.map((post) => (
            <li
              key={post.id}
              className="flex items-baseline justify-between gap-4 text-sm"
            >
              <ViewTransition
                name={`post-title-${post.slug}`}
                share="text-morph"
              >
                <Link
                  href={`/posts/${post.slug}`}
                  transitionTypes={["nav-forward"]}
                  className="truncate hover:bg-primary hover:text-background"
                >
                  {post.title}
                </Link>
              </ViewTransition>
              <span className="flex shrink-0 items-center gap-x-4">
                <span aria-hidden="true" className="text-muted-foreground/70">
                  -
                </span>
                {formatDate(post.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState variant="compact" message="No posts yet." />
      )}
    </WidgetCard>
  );
}
