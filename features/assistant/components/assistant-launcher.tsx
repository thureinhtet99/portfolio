"use client";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaQuery } from "@/hooks/use-media-query";
import { MessageCircle, SquarePen, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { OWNER_NAME } from "../constants";
import { useAssistantChat } from "../hooks/use-assistant-chat";
import { useContainWheel } from "../hooks/use-contain-wheel";
import { useFitCheck } from "../hooks/use-fit-check";
import { AssistantPanel } from "./assistant-panel";
import { FitCheckTab } from "./fit-check-tab";

type Tab = "ask" | "fit";

const tabContentClass =
  "mt-0 flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden";

/**
 * Floating chat button in the bottom-right corner plus the panel it opens.
 * Mounted once in the root layout, so the conversation survives closing the
 * panel and moving between pages.
 *
 * On a desktop the panel is non-modal, so the page stays usable beside it,
 * but a mouse wheel over the panel only ever scrolls the panel. On phones and
 * touch screens the panel covers most of the screen, so it is modal and the
 * page behind it is locked; otherwise a swipe that reaches the end of the
 * chat carries on scrolling the page.
 */
export function AssistantLauncher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("ask");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();
  const chat = useAssistantChat(pathname);
  const fit = useFitCheck();
  const lockPage = useMediaQuery("(max-width: 639px), (pointer: coarse)");
  const containWheel = useContainWheel<HTMLDivElement>();
  const close = () => setOpen(false);

  // The admin dashboard has its own chrome and no public navbar.
  if (pathname.startsWith("/admin")) return null;

  return (
    <Popover open={open} onOpenChange={setOpen} modal={lockPage}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={open ? "Close the AI assistant" : "Ask the AI assistant"}
          className="fixed right-4 bottom-4 z-50 flex size-12 items-center justify-center rounded-full bg-primary text-background shadow-[0_12px_30px_-18px_rgba(34,34,34,0.55)] transition-[background-color,transform] hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px sm:right-10 sm:bottom-16"
        >
          {open ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <MessageCircle className="size-5" aria-hidden="true" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={12}
        collisionPadding={16}
        ref={containWheel}
        aria-labelledby={titleId}
        onOpenAutoFocus={(event) => {
          // On the Ask tab go straight to the input; otherwise Radix focuses
          // the first control in the panel. Not on touch screens: focusing the
          // input opens the keyboard, which covers half the panel and shifts
          // the page before the visitor has asked for it.
          if (tab !== "ask" || lockPage) return;
          event.preventDefault();
          inputRef.current?.focus();
        }}
        className="flex h-[min(40rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] flex-col gap-0 overflow-hidden rounded-lg border-primary/30 bg-surface-raised p-0 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] sm:w-[26rem] lg:h-[min(48rem,calc(100dvh-7rem))] lg:w-[32rem]"
      >
        <div className="flex items-center gap-3 border-b border-muted-foreground/20 py-2.5 pr-2 pl-3">
          {/* Same mark as the floating button, so the panel reads as its continuation. */}
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-background"
          >
            <MessageCircle className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="truncate text-sm font-semibold text-foreground"
            >
              Ask about {OWNER_NAME}
            </h2>
          </div>
          {tab === "ask" && chat.messages.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                chat.reset();
                inputRef.current?.focus();
              }}
              aria-label="New chat"
              className="size-8 rounded-md p-0"
            >
              <SquarePen className="size-4" aria-hidden="true" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            onClick={close}
            aria-label="Close"
            className="size-8 rounded-md p-0"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Both tabs stay mounted so drafts and scroll position survive switching. */}
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as Tab)}
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <TabsList className="mx-3 mt-3 w-fit">
            <TabsTrigger value="ask">Ask</TabsTrigger>
            <TabsTrigger value="fit">Fit check</TabsTrigger>
          </TabsList>
          <TabsContent value="ask" forceMount className={tabContentClass}>
            <AssistantPanel
              chat={chat}
              pathname={pathname}
              inputRef={inputRef}
              onNavigate={close}
            />
          </TabsContent>
          <TabsContent value="fit" forceMount className={tabContentClass}>
            <FitCheckTab fit={fit} onNavigate={close} />
          </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
