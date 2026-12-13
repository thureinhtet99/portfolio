"use client";

import { AdminFormCard } from "@/components/shared/admin-form-card";
import { AdminItemActions } from "@/components/shared/admin-item-actions";
import { AdminItemCard } from "@/components/shared/admin-item-card";
import { AdminListSection } from "@/components/shared/admin-list-section";
import { DeleteConfirmBox } from "@/components/shared/delete-confirm-box";
import { FormActions } from "@/components/shared/form-actions";
import { FormField, TextField } from "@/components/shared/form-field";
import { MediaUploadField } from "@/components/shared/media-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APP_CONFIG } from "@/config/app-config";
import { type MediaKind, useMediaUpload } from "@/hooks/use-media-upload";
import { type QuestStatus, questInputSchema } from "@/lib/schemas/quest";
import { QuestType } from "@/types/index.type";
import { useAdminCrudSection } from "../hooks/use-admin-crud-section";

const STATUS_LABELS: Record<QuestStatus, string> = {
  done: "Done",
  next: "Next up",
};

type QuestForm = {
  title: string;
  status: QuestStatus;
  date: string;
  location: string;
  description: string;
  /** Which of photo / video this quest shows; the other is cleared on save. */
  media: MediaKind;
  image: string;
  video: string;
  statValue: string;
  statLabel: string;
};

const emptyForm = (): QuestForm => ({
  title: "",
  status: "done",
  date: "",
  location: "",
  description: "",
  media: "image",
  image: "",
  video: "",
  statValue: "",
  statLabel: "",
});

export default function QuestsSection() {
  const imageUpload = useMediaUpload("image");
  const videoUpload = useMediaUpload("video");

  const section = useAdminCrudSection<QuestType, QuestForm>({
    resource: APP_CONFIG.ROUTE.QUESTS,
    labels: { singular: "quest", plural: "quests" },
    emptyForm,
    toForm: (quest) => ({
      title: quest.title,
      status: quest.status,
      date: quest.date ?? "",
      location: quest.location ?? "",
      description: quest.description ?? "",
      media: quest.video ? "video" : "image",
      image: quest.image ?? "",
      video: quest.video ?? "",
      statValue: quest.statValue ?? "",
      statLabel: quest.statLabel ?? "",
    }),
    // Only the chosen kind is sent, so switching to a video clears the photo
    // (and the server deletes the old upload), and the other way round.
    toPayload: ({ media, ...form }) => ({
      ...form,
      image: media === "image" ? form.image : "",
      video: media === "video" ? form.video : "",
    }),
    schema: questInputSchema,
    // Runs only once the form is valid, so a bad form never uploads an image.
    prepare: async (form) =>
      form.media === "video"
        ? { video: (await videoUpload.upload()) || form.video || undefined }
        : { image: (await imageUpload.upload()) || form.image || undefined },
    onFormReset: (quest) => {
      imageUpload.reset(quest?.image ?? undefined);
      videoUpload.reset(quest?.video ?? undefined);
    },
  });

  return (
    <AdminListSection
      title="Quests"
      addLabel="Add Quest"
      count={section.items.length}
      onAdd={section.startAdd}
      isLoading={section.isLoading}
      isError={section.isError}
      emptyMessage="No quests yet."
      form={
        section.isFormOpen && (
          <QuestFormCard
            form={section.form}
            patch={section.patch}
            imageUpload={imageUpload}
            videoUpload={videoUpload}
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
          description="Are you sure you want to delete this quest? Its photo is deleted too. This action cannot be undone."
        />
      }
    >
      {section.items.map((quest, idx) => (
        <AdminItemCard
          key={quest.id}
          isEditing={section.editingId === quest.id}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {quest.status === "next" ? (
                  <Badge variant="outline">Next up</Badge>
                ) : (
                  <span className="font-mono font-semibold tabular-nums">
                    {quest.date}
                  </span>
                )}
                {quest.statValue && (
                  <span>
                    · {quest.statValue} {quest.statLabel}
                  </span>
                )}
              </div>
              <h3 className="truncate text-sm font-semibold sm:text-base">
                {quest.title}
              </h3>
              {quest.location && (
                <p className="text-xs text-muted-foreground">
                  {quest.location}
                </p>
              )}
            </div>
            <AdminItemActions
              itemTypeName="quest"
              onMoveUp={() => section.move(idx, -1)}
              onMoveDown={() => section.move(idx, 1)}
              onEdit={() => section.startEdit(quest)}
              onDelete={() => section.requestDelete(quest.id)}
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

function QuestFormCard({
  form,
  patch,
  imageUpload,
  videoUpload,
  onSave,
  onCancel,
  isPending,
  isEditing,
}: {
  form: QuestForm;
  patch: (partial: Partial<QuestForm>) => void;
  imageUpload: ReturnType<typeof useMediaUpload>;
  videoUpload: ReturnType<typeof useMediaUpload>;
  onSave: () => void;
  onCancel: () => void;
  isPending: boolean;
  isEditing: boolean;
}) {
  const upload = form.media === "video" ? videoUpload : imageUpload;
  const isDone = form.status === "done";

  return (
    <AdminFormCard>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Title"
          required
          value={form.title}
          onChange={(title) => patch({ title })}
          placeholder="e.g. Learned to scuba dive"
        />
        <TextField
          label="Location"
          value={form.location}
          onChange={(location) => patch({ location })}
          placeholder="e.g. Yangon, Myanmar"
        />

        <FormField
          label="Status"
          hint={
            isDone
              ? "Shown in the journal."
              : "Shown under “Next up”; no date or stat needed."
          }
        >
          <Select
            value={form.status}
            onValueChange={(status) => patch({ status: status as QuestStatus })}
          >
            <SelectTrigger className="h-11 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(STATUS_LABELS) as QuestStatus[]).map((status) => (
                <SelectItem key={status} value={status}>
                  {STATUS_LABELS[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <TextField
          label="Month"
          required={isDone}
          type="month"
          value={form.date}
          onChange={(date) => patch({ date })}
          placeholder="2025-03"
        />
      </div>

      <TextField
        label="Story"
        hint="markdown"
        rows={6}
        value={form.description}
        onChange={(description) => patch({ description })}
        placeholder="What it was, why you did it, how it went..."
        controlClassName="resize-y text-sm"
      />

      {isDone && (
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Highlight stat value"
            hint="Optional. Fill both to show it under Highlights."
            value={form.statValue}
            onChange={(statValue) => patch({ statValue })}
            placeholder="e.g. 19"
          />
          <TextField
            label="Highlight stat label"
            value={form.statLabel}
            onChange={(statLabel) => patch({ statLabel })}
            placeholder="e.g. dives"
          />
        </div>
      )}

      <div className="space-y-2">
        <div
          role="group"
          aria-label="Media type"
          className="flex w-fit gap-1 rounded-md border border-muted-foreground/20 p-1"
        >
          {(["image", "video"] as const).map((kind) => (
            <Button
              key={kind}
              type="button"
              size="sm"
              variant={form.media === kind ? "default" : "ghost"}
              aria-pressed={form.media === kind}
              onClick={() => patch({ media: kind })}
              disabled={upload.isUploading}
              className="h-7 px-3"
            >
              {kind === "image" ? "Photo" : "Video"}
            </Button>
          ))}
        </div>
        <MediaUploadField
          key={form.media}
          id={`quest-${form.media}`}
          kind={form.media}
          label={form.media === "image" ? "Photo" : "Video"}
          alt="Quest photo preview"
          hint={
            form.media === "video"
              ? "MP4, MOV or WebM up to 100MB. Replaces the photo on save."
              : "PNG, JPG up to 10MB. Replaces the video on save."
          }
          preview={upload.preview}
          isUploading={upload.isUploading}
          progress={upload.progress}
          onSelect={upload.onSelectFile}
          onRemove={() => {
            upload.onSelectFile(null);
            patch(form.media === "image" ? { image: "" } : { video: "" });
          }}
        />
      </div>

      <FormActions
        onSave={onSave}
        onCancel={onCancel}
        isPending={isPending}
        isEditing={isEditing}
      />
    </AdminFormCard>
  );
}
