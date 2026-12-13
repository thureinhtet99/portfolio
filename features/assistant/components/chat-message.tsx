"use client";

import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Check, ChevronDown, Copy, FileText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { UiMessage } from "../hooks/use-assistant-chat";
import { AssistantMarkdown } from "./assistant-markdown";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (permissions or insecure context): nothing to undo.
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy answer"}
      className="size-7 rounded-md p-0 text-muted-foreground/85"
    >
      {copied ? (
        <Check className="size-3.5" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
    </Button>
  );
}

/**
 * Copy, plus "Used N sources" when the answer cited pages. The source list
 * opens under the row, collapsed by default.
 */
function MessageActions({
  message,
  onNavigate,
}: {
  message: UiMessage;
  onNavigate: () => void;
}) {
  const { sources } = message;

  return (
    <Collapsible className="text-xs">
      <div className="flex items-center gap-2">
        <CopyButton text={message.content} />
        {sources.length > 0 && (
          <CollapsibleTrigger className="group flex items-center gap-1 text-muted-foreground/85 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            Used {sources.length} {sources.length === 1 ? "source" : "sources"}
            <ChevronDown
              className="size-3.5 transition-transform group-data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </CollapsibleTrigger>
        )}
      </div>
      {sources.length > 0 && (
        <CollapsibleContent>
          <ul className="mt-1 space-y-1 pl-1">
            {sources.map((source) => (
              <li key={source.id}>
                <Link
                  href={source.url}
                  onClick={onNavigate}
                  className="inline-flex max-w-full items-center gap-1.5 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{source.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}

/**
 * One turn of the conversation, laid out like AI Elements' Message: the
 * visitor's turn is a muted bubble on the right, the assistant's is plain
 * Markdown on the left with its actions and sources underneath.
 */
export function ChatMessage({
  message,
  isPending,
  onNavigate,
}: {
  message: UiMessage;
  isPending: boolean;
  onNavigate: () => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-lg bg-muted-foreground/20 px-3 py-2 text-foreground">
          <span className="sr-only">You: </span>
          {message.content}
        </p>
      </div>
    );
  }

  const isDone = !isPending && Boolean(message.content);

  return (
    <div className="space-y-2">
      <span className="sr-only">Assistant: </span>
      {message.content ? (
        <AssistantMarkdown onNavigate={onNavigate}>
          {message.content}
        </AssistantMarkdown>
      ) : isPending && !message.error ? (
        <p
          role="status"
          className="text-muted-foreground/85 motion-safe:animate-pulse"
        >
          Thinking&hellip;
        </p>
      ) : null}

      {message.error && (
        <p role="alert" className="text-destructive">
          {message.error.message}
        </p>
      )}

      {isDone && <MessageActions message={message} onNavigate={onNavigate} />}
    </div>
  );
}
