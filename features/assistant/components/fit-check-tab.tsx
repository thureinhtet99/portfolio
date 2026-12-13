"use client";

import { Badge } from "@/components/ui/badge";
import { FileText, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { INPUT_LIMITS, OWNER_NAME } from "../constants";
import type { useFitCheck } from "../hooks/use-fit-check";
import type { FitMatch } from "../types";
import { PromptInput } from "./prompt-input";

type FitCheck = ReturnType<typeof useFitCheck>;

const MIN_LENGTH = 40;

const matchLabel: Record<FitMatch, string> = {
  strong: "strong match",
  partial: "partial match",
  gap: "gap",
};

const matchVariant: Record<FitMatch, "default" | "secondary" | "outline"> = {
  strong: "default",
  partial: "secondary",
  gap: "outline",
};

export function FitCheckTab({
  fit,
  onNavigate,
}: {
  fit: FitCheck;
  onNavigate: () => void;
}) {
  const { state, run, cancel, reset } = fit;
  const [draft, setDraft] = useState("");
  const isLoading = state.status === "loading";
  const canRun = draft.trim().length >= MIN_LENGTH && !isLoading;

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 text-sm">
      <p className="text-muted-foreground/85">
        Paste a job description to see how it lines up with {OWNER_NAME}&apos;s
        work. The result is based only on what is on this site, and gaps are
        shown honestly.
      </p>

      <PromptInput
        id="fit-input"
        label="Job description"
        value={draft}
        onChange={setDraft}
        onSubmit={() => void run(draft)}
        canSubmit={canRun}
        isBusy={isLoading}
        onStop={cancel}
        stopLabel="Cancel analysis"
        submitLabel="Analyze fit"
        submitText="Analyze fit"
        submitOnEnter={false}
        placeholder="Paste the job description here..."
        maxLength={INPUT_LIMITS.maxJobDescriptionChars}
        textareaClassName="min-h-40 max-h-72"
        toolbarStart={
          <span className="tabular-nums">
            {draft.length} / {INPUT_LIMITS.maxJobDescriptionChars}
          </span>
        }
      />

      <div aria-live="polite" aria-busy={isLoading}>
        {isLoading && (
          <p
            role="status"
            className="text-muted-foreground/85 motion-safe:animate-pulse"
          >
            Analyzing&hellip;
          </p>
        )}

        {state.status === "error" && (
          <p role="alert" className="text-destructive">
            {state.message}
          </p>
        )}

        {state.status === "done" && (
          <section aria-label="Fit check result" className="space-y-4">
            <p>{state.result.summary}</p>

            <ul className="space-y-3">
              {state.result.requirements.map((item, index) => (
                <li
                  key={`${item.requirement}-${index}`}
                  className="space-y-1.5 rounded-md border border-muted-foreground/20 p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={matchVariant[item.match]}>
                      {matchLabel[item.match]}
                    </Badge>
                    <span className="font-medium">{item.requirement}</span>
                  </div>
                  <p className="text-muted-foreground/85">{item.evidence}</p>
                  {item.source && (
                    <Link
                      href={item.source.url}
                      onClick={onNavigate}
                      className="inline-flex max-w-full items-center gap-1.5 text-xs transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      <FileText
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.source.title}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={reset}
              className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Clear result
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
