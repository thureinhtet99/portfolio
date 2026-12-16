import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type EmptyStateProps = {
  message: string;
  icon?: ReactNode;
  /** `compact` is a single muted line for small panels such as widgets. */
  variant?: "default" | "compact";
  className?: string;
};

export function EmptyState({
  message,
  icon,
  variant = "default",
  className,
}: EmptyStateProps) {
  if (variant === "compact") {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        {message}
      </p>
    );
  }

  return (
    <div className={cn("py-12 text-center text-muted-foreground", className)}>
      {icon && <div className="mb-3 flex justify-center">{icon}</div>}
      <p>{message}</p>
    </div>
  );
}
