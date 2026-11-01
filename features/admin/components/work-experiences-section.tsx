"use client";

import { AdminFormCard } from "@/components/shared/admin-form-card";
import { AdminItemActions } from "@/components/shared/admin-item-actions";
import { AdminItemCard } from "@/components/shared/admin-item-card";
import { AdminListSection } from "@/components/shared/admin-list-section";
import { DeleteConfirmBox } from "@/components/shared/delete-confirm-box";
import { FormActions } from "@/components/shared/form-actions";
import { FormField, TextField } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APP_CONFIG } from "@/config/app-config";
import { newId } from "@/lib/ids";
import { workExperienceInputSchema } from "@/lib/schemas/work-experience";
import { joinList, splitList } from "@/lib/utils";
import { WorkType } from "@/types/index.type";
import { Plus, Trash2 } from "lucide-react";
import { useAdminCrudSection } from "../hooks/use-admin-crud-section";

const EMPLOYMENT_TYPES = [
  "Remote",
  "On-site",
  "Intern",
  "Contract",
  "Part-time",
] as const;

type PositionForm = {
  id: string;
  title: string;
  start: string;
  end: string;
  employmentType: string;
  description: string;
  /** Comma-separated. */
  skills: string;
};

type WorkForm = {
  companyName: string;
  companyLogo: string;
  companyWebsite: string;
  positions: PositionForm[];
};

const emptyPosition = (): PositionForm => ({
  id: newId("pos"),
  title: "",
  start: "",
  end: "",
  employmentType: "",
  description: "",
  skills: "",
});

const emptyForm = (): WorkForm => ({
  companyName: "",
  companyLogo: "",
  companyWebsite: "",
  positions: [emptyPosition()],
});

export default function WorkExperiencesSection() {
  const section = useAdminCrudSection<WorkType, WorkForm>({
    resource: APP_CONFIG.ROUTE.WORK_EXPERIENCES,
    labels: { singular: "work experience", plural: "work experiences" },
    emptyForm,
    toForm: (work) => ({
      companyName: work.companyName,
      companyLogo: work.companyLogo ?? "",
      companyWebsite: work.companyWebsite ?? "",
      positions: work.positions?.length
        ? work.positions.map((position) => ({
            id: position.id,
            title: position.title,
            start: position.employmentPeriod?.start ?? "",
            end: position.employmentPeriod?.end ?? "",
            employmentType: position.employmentType ?? "",
            description: position.description ?? "",
            skills: joinList(position.skills),
          }))
        : [emptyPosition()],
    }),
    toPayload: ({ positions, ...company }) => ({
      ...company,
      positions: positions.map((position) => ({
        id: position.id,
        title: position.title,
        employmentPeriod: {
          start: position.start,
          end: position.end || undefined,
        },
        employmentType: position.employmentType || undefined,
        description: position.description || undefined,
        skills: splitList(position.skills),
      })),
    }),
    schema: workExperienceInputSchema,
  });

  return (
    <AdminListSection
      title="Work experiences"
      addLabel="Add Work Experience"
      count={section.items.length}
      onAdd={section.startAdd}
      isLoading={section.isLoading}
      isError={section.isError}
      emptyMessage="No work experience added yet."
      form={
        section.isFormOpen && (
          <WorkFormCard
            form={section.form}
            setForm={section.setForm}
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
          description="Are you sure you want to delete this work experience? This action cannot be undone."
        />
      }
    >
      {section.items.map((work, idx) => (
        <AdminItemCard key={work.id} isEditing={section.editingId === work.id}>
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base sm:text-lg wrap-break-word">
                  {work.companyName}
                </h3>
                {work.companyWebsite && (
                  <p className="text-xs text-muted-foreground wrap-break-word">
                    {work.companyWebsite}
                  </p>
                )}
              </div>
              <AdminItemActions
                itemTypeName="work experience"
                onMoveUp={() => section.move(idx, -1)}
                onMoveDown={() => section.move(idx, 1)}
                onEdit={() => section.startEdit(work)}
                onDelete={() => section.requestDelete(work.id)}
                isFirst={idx === 0}
                isLast={idx === section.items.length - 1}
                disabled={section.isBusy}
              />
            </div>

            {work.positions && work.positions.length > 0 && (
              <div className="space-y-2 mt-2">
                {work.positions.map((position) => (
                  <div
                    key={position.id}
                    className="border-l-2 border-border/50 pl-3 py-1"
                  >
                    <p className="text-sm font-medium">{position.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {position.employmentPeriod?.start}
                      {position.employmentPeriod?.end
                        ? ` — ${position.employmentPeriod.end}`
                        : " Present"}
                      {position.employmentType &&
                        ` · ${position.employmentType}`}
                    </p>
                    {position.skills && position.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {position.skills.map((skill) => (
                          <Badge key={skill} variant="outline">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </AdminItemCard>
      ))}
    </AdminListSection>
  );
}

function WorkFormCard({
  form,
  setForm,
  patch,
  onSave,
  onCancel,
  isPending,
  isEditing,
}: {
  form: WorkForm;
  setForm: (update: (previous: WorkForm) => WorkForm) => void;
  patch: (partial: Partial<WorkForm>) => void;
  onSave: () => void;
  onCancel: () => void;
  isPending: boolean;
  isEditing: boolean;
}) {
  const addPosition = () =>
    setForm((previous) => ({
      ...previous,
      positions: [...previous.positions, emptyPosition()],
    }));

  const removePosition = (index: number) =>
    setForm((previous) => ({
      ...previous,
      positions: previous.positions.filter((_, i) => i !== index),
    }));

  const updatePosition = (index: number, partial: Partial<PositionForm>) =>
    setForm((previous) => ({
      ...previous,
      positions: previous.positions.map((position, i) =>
        i === index ? { ...position, ...partial } : position,
      ),
    }));

  return (
    <AdminFormCard>
      <div className="grid sm:grid-cols-2 gap-4">
        <TextField
          label="Company Name"
          required
          value={form.companyName}
          onChange={(companyName) => patch({ companyName })}
          placeholder="e.g. Tech Company"
        />
        <TextField
          label="Company Logo URL"
          value={form.companyLogo}
          onChange={(companyLogo) => patch({ companyLogo })}
          placeholder="https://example.com/logo.png"
        />
        <TextField
          label="Company Website"
          value={form.companyWebsite}
          onChange={(companyWebsite) => patch({ companyWebsite })}
          placeholder="https://example.com"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Positions</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addPosition}
          >
            <Plus className="h-4 w-4" />
            Add Position
          </Button>
        </div>

        {form.positions.map((position, idx) => (
          <Card key={position.id} className="border border-muted-foreground/20">
            <CardContent className="px-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">
                  Position {idx + 1}
                </Label>
                {form.positions.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removePosition(idx)}
                    aria-label={`Remove position ${idx + 1}`}
                    title={`Remove position ${idx + 1}`}
                    className="h-7 px-2 text-destructive"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <TextField
                  label="Title"
                  required
                  className="space-y-1"
                  controlClassName="h-9"
                  value={position.title}
                  onChange={(title) => updatePosition(idx, { title })}
                  placeholder="e.g. Full Stack Developer"
                />
                <FormField label="Employment Type" className="space-y-1">
                  <Select
                    value={position.employmentType}
                    onValueChange={(employmentType) =>
                      updatePosition(idx, { employmentType })
                    }
                  >
                    <SelectTrigger className="h-9 w-1/2">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {EMPLOYMENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
                <TextField
                  label="Start Date"
                  required
                  className="space-y-1"
                  controlClassName="h-9"
                  value={position.start}
                  onChange={(start) => updatePosition(idx, { start })}
                  placeholder="MM.YYYY or YYYY"
                />
                <TextField
                  label="End Date"
                  className="space-y-1"
                  controlClassName="h-9"
                  value={position.end}
                  onChange={(end) => updatePosition(idx, { end })}
                  placeholder="MM.YYYY or YYYY (empty = Present)"
                />
              </div>
              <TextField
                label="Skills (comma-separated)"
                className="space-y-1"
                controlClassName="h-9"
                value={position.skills}
                onChange={(skills) => updatePosition(idx, { skills })}
                placeholder="React, TypeScript, Node.js"
              />
              <TextField
                label="Description"
                className="space-y-1"
                rows={3}
                value={position.description}
                onChange={(description) => updatePosition(idx, { description })}
                placeholder="Describe your responsibilities..."
              />
            </CardContent>
          </Card>
        ))}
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
