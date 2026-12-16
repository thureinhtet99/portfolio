import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { TagList } from "@/components/shared/tag-list";
import { formatDate } from "@/lib/format";
import type { PostSummaryType } from "@/types/index.type";
import Link from "next/link";
import { ViewTransition } from "react";

export function PostsView({ posts }: { posts: PostSummaryType[] }) {
  return (
    <PageContainer size="2xl">
      <PageHeader title="Posts" />

      {posts.length > 0 ? (
        <div className="space-y-8">
          {posts.map((post) => (
            <article key={post.id}>
              <Link
                href={`/posts/${post.slug}`}
                transitionTypes={["nav-forward"]}
                className="group block space-y-4 border-b pb-6"
              >
                <ViewTransition
                  name={`post-title-${post.slug}`}
                  share="text-morph"
                >
                  <h2 className="inline-block text-xl font-semibold transition-colors group-hover:bg-primary group-hover:text-background">
                    {post.title}
                  </h2>
                </ViewTransition>
                <ViewTransition
                  name={`post-date-${post.slug}`}
                  share="text-morph"
                >
                  <p className="text-xs text-muted-foreground">
                    {formatDate(post.createdAt)}
                  </p>
                </ViewTransition>
                {post.tags?.length ? (
                  <ViewTransition
                    name={`post-tags-${post.slug}`}
                    share="text-morph"
                  >
                    <TagList tags={post.tags} className="pt-1" />
                  </ViewTransition>
                ) : null}
                {post.excerpt && (
                  <ViewTransition
                    name={`post-body-${post.slug}`}
                    share="text-morph"
                  >
                    <p className="line-clamp-3 text-sm leading-relaxed">
                      {post.excerpt}
                    </p>
                  </ViewTransition>
                )}
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState message="No posts yet." />
      )}
    </PageContainer>
  );
}
