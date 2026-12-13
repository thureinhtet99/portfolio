"use client";

import Giscus from "@giscus/react";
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

export default function LeaveANoteView() {
  const { repo, repoId, category, categoryId } = GISCUS;
  const configured = isRepo(repo) && repoId && category && categoryId;

  return (
    <div className="page-shell">
      <section className="px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="space-y-2">
            <h1 className="section-heading">Leave a note</h1>

            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Thoughts, feedback, or just say &apos;
                <span className="underline hover:bg-primary hover:text-background cursor-pointer transition-colors">
                  hi
                </span>
                &apos; to me
              </p>
            </div>
          </div>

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
              Notes are unavailable right now. You can still reach me through
              the{" "}
              <Link
                href="/contact"
                className="underline hover:bg-primary hover:text-background"
              >
                contact form
              </Link>
              .
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
