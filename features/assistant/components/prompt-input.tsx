"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ArrowUp, Square } from "lucide-react";
import type { ReactNode, RefObject } from "react";

type PromptInputProps = {
  id: string;
  /** Accessible name of the textarea (visually hidden). */
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  canSubmit: boolean;
  /** While true the submit button becomes a Stop button. */
  isBusy: boolean;
  onStop: () => void;
  stopLabel: string;
  submitLabel: string;
  /** Shown as a text button instead of the round arrow, for actions an arrow does not explain. */
  submitText?: string;
  /** Enter submits and Shift+Enter adds a line. Off for long pasted text. */
  submitOnEnter?: boolean;
  placeholder?: string;
  maxLength?: number;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  textareaClassName?: string;
  /** Left side of the toolbar under the textarea, e.g. a character count. */
  toolbarStart?: ReactNode;
};

/**
 * A textarea with a toolbar underneath, inside one bordered box (the AI
 * Elements prompt-input layout). The whole box shows the focus ring.
 */
export function PromptInput({
  id,
  label,
  value,
  onChange,
  onSubmit,
  canSubmit,
  isBusy,
  onStop,
  stopLabel,
  submitLabel,
  submitText,
  submitOnEnter = true,
  placeholder,
  maxLength,
  inputRef,
  textareaClassName,
  toolbarStart,
}: PromptInputProps) {
  const submit = () => {
    if (canSubmit && !isBusy) onSubmit();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="rounded-md border border-muted-foreground/20 bg-background transition-[border-color,box-shadow] focus-within:border-muted-foreground focus-within:ring-[3px] focus-within:ring-ring/50"
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Textarea
        id={id}
        ref={inputRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (
            submitOnEnter &&
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            submit();
          }
        }}
        maxLength={maxLength}
        placeholder={placeholder}
        className={cn(
          "min-h-11 resize-none rounded-none border-0 px-3 pt-3 pb-1 text-foreground shadow-none placeholder:text-muted-foreground/85 focus-visible:ring-0",
          textareaClassName,
        )}
      />
      <div className="flex items-center gap-2 px-2 pb-2">
        <div className="min-w-0 flex-1 pl-1 text-xs text-muted-foreground/85">
          {toolbarStart}
        </div>
        {isBusy ? (
          <Button
            type="button"
            variant="outline"
            onClick={onStop}
            aria-label={stopLabel}
            className="size-8 rounded-full p-0"
          >
            <Square className="size-3.5 fill-current" aria-hidden="true" />
          </Button>
        ) : submitText ? (
          <Button type="submit" size="sm" disabled={!canSubmit}>
            {submitText}
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={!canSubmit}
            aria-label={submitLabel}
            className="size-8 rounded-full p-0"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
}
