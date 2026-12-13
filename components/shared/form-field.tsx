"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ComponentProps, ReactNode, useId } from "react";

const MARKDOWN_HINT =
  "Supports Markdown formatting (e.g., **bold**, *italic*, [links](), lists)";

type FormFieldProps = {
  label: ReactNode;
  required?: boolean;
  /** Help text under the label; `"markdown"` shows the standard Markdown note. */
  hint?: ReactNode | "markdown";
  /** `id` of the control the label belongs to. */
  htmlFor?: string;
  className?: string;
  children: ReactNode;
};

/** Label + optional hint wrapped around any control. Use `TextField` for plain text. */
export function FormField({
  label,
  required,
  hint,
  htmlFor,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && " *"}
      </Label>
      {hint && (
        <p className="text-xs text-muted-foreground">
          {hint === "markdown" ? MARKDOWN_HINT : hint}
        </p>
      )}
      {children}
    </div>
  );
}

type TextFieldProps = Omit<FormFieldProps, "children" | "htmlFor"> &
  Omit<ComponentProps<"input">, "value" | "onChange" | "className"> & {
    value: string;
    onChange: (value: string) => void;
    /** Renders a textarea with this many rows instead of a single-line input. */
    rows?: number;
    /** Class for the control itself (the wrapper takes `className`); inputs default to `h-11`. */
    controlClassName?: string;
  };

/** A labelled text input, or textarea when `rows` is set, bound to a string value. */
export function TextField({
  label,
  required,
  hint,
  className,
  value,
  onChange,
  rows,
  controlClassName,
  id,
  ...inputProps
}: TextFieldProps) {
  const autoId = useId();
  const controlId = id ?? autoId;

  return (
    <FormField
      label={label}
      required={required}
      hint={hint}
      htmlFor={controlId}
      className={className}
    >
      {rows ? (
        <Textarea
          id={controlId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={inputProps.placeholder}
          className={controlClassName}
        />
      ) : (
        <Input
          {...inputProps}
          id={controlId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={controlClassName ?? "h-11"}
        />
      )}
    </FormField>
  );
}
