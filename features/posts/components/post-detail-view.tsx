import { Markdown } from "@/components/shared/markdown";
import { PageContainer } from "@/components/shared/page-container";
import { TagList } from "@/components/shared/tag-list";
import { formatDate } from "@/lib/format";
import type { PostType } from "@/types/index.type";
import { ViewTransition } from "react";

export function PostDetailView({ post }: { post: PostType }) {
  return (
    <PageContainer size="3xl" compact>
      <article className="space-y-6">
        <header className="space-y-6 text-center sm:text-left">
          <ViewTransition name={`post-title-${post.slug}`} share="text-morph">
            <h1 className="text-4xl leading-tight font-bold tracking-[-0.02em] text-muted-foreground sm:text-5xl lg:text-6xl">
              {post.title}
            </h1>
          </ViewTransition>
          <ViewTransition name={`post-date-${post.slug}`} share="text-morph">
            <p className="text-xs">{formatDate(post.createdAt)}</p>
          </ViewTransition>

          {post.tags?.length ? (
            <ViewTransition name={`post-tags-${post.slug}`} share="text-morph">
              <TagList
                tags={post.tags}
                className="justify-center sm:justify-start"
              />
            </ViewTransition>
          ) : null}
        </header>

        <hr className="my-10 border-muted-foreground/20" />

        <ViewTransition name={`post-body-${post.slug}`} share="text-morph">
          <Markdown size="lg" className="max-w-none">
            {post.body}
          </Markdown>
        </ViewTransition>
      </article>
    </PageContainer>
  );
}
