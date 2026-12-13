import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";
import { AdminSectionHeader } from "./admin-section-header";
import { CustomLoading } from "./custom-loading";
import { EmptyState } from "./empty-state";

type AdminListSectionProps = {
  title: string;
  addLabel: string;
  count: number;
  onAdd: () => void;
  isLoading: boolean;
  isError: boolean;
  emptyMessage: string;
  /** The add/edit form; rendered above the list while it is open. */
  form?: ReactNode;
  /** Modals that belong to the section, e.g. the delete confirmation. */
  dialogs?: ReactNode;
  /** The list rows. */
  children: ReactNode;
};

/**
 * Card shell shared by the admin list sections: header with the Add button, the
 * open form, then loading / error / empty / list states, then the dialogs.
 */
export function AdminListSection({
  title,
  addLabel,
  count,
  onAdd,
  isLoading,
  isError,
  emptyMessage,
  form,
  dialogs,
  children,
}: AdminListSectionProps) {
  const renderList = () => {
    if (isLoading) return <CustomLoading />;
    if (isError)
      return <EmptyState message={`Couldn't load ${title.toLowerCase()}.`} />;
    if (count === 0) return <EmptyState message={emptyMessage} />;
    return <div className="space-y-3">{children}</div>;
  };

  return (
    <Card>
      <AdminSectionHeader
        title={title}
        count={count}
        onAdd={onAdd}
        addLabel={addLabel}
      />
      <CardContent className="space-y-4">
        {form}
        {renderList()}
      </CardContent>
      {dialogs}
    </Card>
  );
}
