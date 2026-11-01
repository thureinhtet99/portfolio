"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { PostSummaryType } from "@/types/index.type";
import { format } from "date-fns";
import { Tag } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";

export function PostsView({ posts }: { posts: PostSummaryType[] }) {
  return (
    <div className="page-shell">
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl space-y-6">
          <h1 className="text-4xl font-bold tracking-[-0.02em]">Posts</h1>

          {posts.length > 0 ? (
            <div className="space-y-8">
              {posts.map((post) => (
                <article key={post.id}>
                  <Link
                    href={`/posts/${post.slug}`}
                    transitionTypes={["nav-forward"]}
                    className="group block space-y-4 pb-6 border-b"
                  >
                    <ViewTransition
                      name={`post-title-${post.slug}`}
                      share="text-morph"
                    >
                      <h2 className="inline-block text-xl font-semibold group-hover:bg-primary group-hover:text-background transition-colors">
                        {post.title}
                      </h2>
                    </ViewTransition>
                    <ViewTransition
                      name={`post-date-${post.slug}`}
                      share="text-morph"
                    >
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(post.createdAt), "dd MMM yyyy")}
                      </p>
                    </ViewTransition>
                    {post.tags && post.tags.length > 0 && (
                      <ViewTransition
                        name={`post-tags-${post.slug}`}
                        share="text-morph"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <Tag className="h-4 w-4" />

                          {post.tags.map((tag) => (
                            <Badge key={tag} variant="outline">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </ViewTransition>
                    )}
                    {post.excerpt && (
                      <ViewTransition
                        name={`post-body-${post.slug}`}
                        share="text-morph"
                      >
                        <p className="text-sm leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </ViewTransition>
                    )}
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState message="No posts yet" />
          )}
        </div>
      </section>
    </div>
  );
}
