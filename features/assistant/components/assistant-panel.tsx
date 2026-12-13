"use client";

import { Button } from "@/components/ui/button";
import { ArrowDown, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { INPUT_LIMITS, OWNER_NAME } from "../constants";
import type { useAssistantChat } from "../hooks/use-assistant-chat";
import { ChatMessage } from "./chat-message";
import { PromptInput } from "./prompt-input";

type Chat = ReturnType<typeof useAssistantChat>;

// Distance from the bottom (px) within which new text keeps the view pinned.
const STICK_THRESHOLD = 80;

function getSuggestions(pathname: string): string[] {
  if (pathname.startsWith("/projects/")) {
    return [
      "Summarize this project",
      "Which technologies does it use?",
      "What were the goals of this project?",
    ];
  }
  if (pathname.startsWith("/posts/")) {
    return ["Give me a TL;DR of this post", "What are the key takeaways?"];
  }
  return [
    `What kind of work does ${OWNER_NAME} do?`,
    "Which projects best show his skills?",
    "Are they available for work?",
    "What is his experience with React and Next.js?",
  ];
}

export function AssistantPanel({
  chat,
  pathname,
  inputRef,
  onNavigate,
}: {
  chat: Chat;
  pathname: string;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onNavigate: () => void;
}) {
  const { messages, isStreaming, send, stop } = chat;
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  // Read in the effect below without making scroll position a dependency.
  const stickRef = useRef(true);

  const scrollToBottom = (behavior: ScrollBehavior = "auto") => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior });
  };

  // Follow streaming text only while the visitor is at the bottom, so
  // scrolling up to reread is never fought.
  useEffect(() => {
    // The empty state (intro + suggestions) reads from the top.
    if (messages.length > 0 && stickRef.current) scrollToBottom();
  }, [messages]);

  const handleScroll = () => {
    const list = listRef.current;
    if (!list) return;
    const atBottom =
      list.scrollHeight - list.scrollTop - list.clientHeight < STICK_THRESHOLD;
    stickRef.current = atBottom;
    setIsAtBottom(atBottom);
  };

  const ask = (text: string) => {
    stickRef.current = true;
    void send(text);
  };

  const submit = () => {
    ask(draft);
    setDraft("");
  };

  const lastId = messages.at(-1)?.id;
  const isEmpty = messages.length === 0;
  const nearLimit = draft.length > INPUT_LIMITS.maxMessageChars * 0.8;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={listRef}
          onScroll={handleScroll}
          role="log"
          aria-live="polite"
          aria-busy={isStreaming}
          aria-label="Conversation"
          className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 text-sm"
        >
          {isEmpty ? (
            <div className="flex min-h-full flex-col gap-6">
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
                <span className="flex size-10 items-center justify-center rounded-full border border-muted-foreground/20">
                  <MessageCircle className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">
                    Ask about {OWNER_NAME}
                  </p>
                  <p className="text-muted-foreground/85">
                    Projects, experience and writing. Answers come from this
                    site and link back to their pages.
                  </p>
                </div>
              </div>

              <ul aria-label="Suggested questions" className="space-y-2">
                {getSuggestions(pathname).map((suggestion) => (
                  <li key={suggestion}>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => ask(suggestion)}
                      className="h-auto w-full justify-start py-2 text-left font-normal whitespace-normal"
                    >
                      {suggestion}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                isPending={isStreaming && message.id === lastId}
                onNavigate={onNavigate}
              />
            ))
          )}
        </div>

        {!isAtBottom && !isEmpty && (
          <Button
            type="button"
            variant="outline"
            onClick={() => scrollToBottom("smooth")}
            aria-label="Scroll to latest message"
            className="absolute bottom-3 left-1/2 size-8 -translate-x-1/2 rounded-full p-0"
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="space-y-2 p-3 pt-0">
        <PromptInput
          id="assistant-input"
          label="Your question"
          value={draft}
          onChange={setDraft}
          onSubmit={submit}
          canSubmit={Boolean(draft.trim())}
          isBusy={isStreaming}
          onStop={stop}
          stopLabel="Stop generating"
          submitLabel="Send message"
          placeholder="Ask a question..."
          maxLength={INPUT_LIMITS.maxMessageChars}
          inputRef={inputRef}
          textareaClassName="max-h-32"
          toolbarStart={
            nearLimit && (
              <span className="tabular-nums">
                {draft.length} / {INPUT_LIMITS.maxMessageChars}
              </span>
            )
          }
        />

        <p className="text-center text-xs text-muted-foreground/85">
          AI assistant answers can be wrong.{" "}
          <Link
            href="/contact"
            onClick={onNavigate}
            className="underline underline-offset-4 hover:text-primary"
          >
            Contact a person
          </Link>
        </p>
      </div>
    </div>
  );
}
