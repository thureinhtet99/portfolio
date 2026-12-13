import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

type IconActionButtonProps = {
  /** Accessible name and tooltip; make it say which item it acts on. */
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
};

/** The square ghost icon button used in admin list rows. */
export function IconActionButton({
  label,
  onClick,
  disabled,
  children,
}: IconActionButtonProps) {
  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="h-9 w-9 p-0"
    >
      {children}
    </Button>
  );
}
