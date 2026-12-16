"use client";

import Giscus from "@giscus/react";
import { MARKDOWN_LINK_CLASS } from "@/components/shared/markdown";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

// Inlined at build time; all four come from https://giscus.app (see .env.example).
const GISCUS = {
  repo: process.env.NEXT_PUBLIC_GISCUS_REPO,
  repoId: process.env.NEXT_PUBLIC_GISCUS_REPO_ID,
  category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY,
  categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID,
};

function isRepo(value: string | undefined): value is `${string}/${string}` {
  return Boolean(value && /^[^/\s]+\/[^/\s]+$/.test(value));
}

export function LeaveANoteView() {
  const { repo, repoId, category, categoryId } = GISCUS;
  const configured = isRepo(repo) && repoId && category && categoryId;

  return (
    <PageContainer size="2xl">
      <PageHeader
        title="Leave a note"
        description="Thoughts, feedback, or just say hi."
      />

      {configured ? (
        <Giscus
          id="comments"
          repo={repo}
          repoId={repoId}
          category={category}
          categoryId={categoryId}
          mapping="pathname"
          theme="transparent_dark"
          reactionsEnabled="1"
          emitMetadata="0"
          inputPosition="top"
          lang="en"
          loading="lazy"
        />
      ) : (
        // Without these Giscus renders nothing at all, so say why.
        <p className="rounded-md border border-muted-foreground/20 p-4 text-sm text-muted-foreground">
          Notes are unavailable right now. You can still reach me through the{" "}
          <Link href="/contact" className={MARKDOWN_LINK_CLASS}>
            contact form
          </Link>
          .
        </p>
      )}
    </PageContainer>
  );
}
