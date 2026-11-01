"use client";

import { AdminItemActions } from "@/components/shared/admin-item-actions";
import { AdminFormCard } from "@/components/shared/admin-form-card";
import { AdminItemCard } from "@/components/shared/admin-item-card";
import { AdminListSection } from "@/components/shared/admin-list-section";
import { DeleteConfirmBox } from "@/components/shared/delete-confirm-box";
import { FormActions } from "@/components/shared/form-actions";
import { TextField } from "@/components/shared/form-field";
import { APP_CONFIG } from "@/config/app-config";
import { timelineInputSchema } from "@/lib/schemas/timeline";
import { TimelineType } from "@/types/index.type";
import { useAdminCrudSection } from "../hooks/use-admin-crud-section";

type TimelineForm = {
  year: string;
  title: string;
  description: string;
};

const emptyForm = (): TimelineForm => ({
  year: "",
  title: "",
  description: "",
});

export default function TimelinesSection() {
  const section = useAdminCrudSection<TimelineType, TimelineForm>({
    resource: APP_CONFIG.ROUTE.TIMELINES,
    labels: { singular: "timeline", plural: "timelines" },
    emptyForm,
    toForm: (item) => ({
      year: item.year,
      title: item.title,
      description: item.description ?? "",
    }),
    toPayload: ({ year, title, description }) => ({ year, title, description }),
    schema: timelineInputSchema,
  });

  return (
    <AdminListSection
      title="Timelines"
      addLabel="Add Timeline Item"
      count={section.items.length}
      onAdd={section.startAdd}
      isLoading={section.isLoading}
      isError={section.isError}
      emptyMessage="No timeline items yet."
      form={
        section.isFormOpen && (
          <TimelineFormCard
            form={section.form}
            patch={section.patch}
            onSave={section.save}
            onCancel={section.cancel}
            isPending={section.isBusy}
            isEditing={section.editingId !== null}
          />
        )
      }
      dialogs={
        <DeleteConfirmBox
          {...section.deleteDialogProps}
          description="Are you sure you want to delete this timeline item? This action cannot be undone."
        />
      }
    >
      {section.items.map((item, idx) => (
        <AdminItemCard key={item.id} isEditing={section.editingId === item.id}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <span className="text-xs font-mono font-semibold text-muted-foreground tabular-nums">
                {item.year}
              </span>
              <h3 className="font-semibold text-sm sm:text-base truncate">
                {item.title}
              </h3>
              {item.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {item.description}
                </p>
              )}
            </div>
            <AdminItemActions
              itemTypeName="timeline item"
              onMoveUp={() => section.move(idx, -1)}
              onMoveDown={() => section.move(idx, 1)}
              onEdit={() => section.startEdit(item)}
              onDelete={() => section.requestDelete(item.id)}
              isFirst={idx === 0}
              isLast={idx === section.items.length - 1}
              disabled={section.isBusy}
            />
          </div>
        </AdminItemCard>
      ))}
    </AdminListSection>
  );
}

function TimelineFormCard({
  form,
  patch,
  onSave,
  onCancel,
  isPending,
  isEditing,
}: {
  form: TimelineForm;
  patch: (partial: Partial<TimelineForm>) => void;
  onSave: () => void;
  onCancel: () => void;
  isPending: boolean;
  isEditing: boolean;
}) {
  return (
    <AdminFormCard>
      <div className="grid sm:grid-cols-2 gap-4">
        <TextField
          label="Year"
          required
          value={form.year}
          onChange={(year) => patch({ year })}
          placeholder="e.g. 2024"
        />
        <TextField
          label="Title"
          required
          value={form.title}
          onChange={(title) => patch({ title })}
          placeholder="e.g. Started at Company X"
        />
      </div>
      <TextField
        label="Content"
        hint="markdown"
        rows={4}
        value={form.description}
        onChange={(description) => patch({ description })}
        placeholder="Describe this timeline..."
      />
      <FormActions
        onSave={onSave}
        onCancel={onCancel}
        isPending={isPending}
        isEditing={isEditing}
      />
    </AdminFormCard>
  );
}
