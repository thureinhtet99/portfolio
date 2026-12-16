"use client";

import { AdminFormCard } from "@/components/shared/admin-form-card";
import { AdminItemActions } from "@/components/shared/admin-item-actions";
import { AdminItemCard } from "@/components/shared/admin-item-card";
import { AdminListSection } from "@/components/shared/admin-list-section";
import { DatePicker } from "@/components/shared/date-picker";
import { DeleteConfirmBox } from "@/components/shared/delete-confirm-box";
import { FormActions } from "@/components/shared/form-actions";
import { FormField, TextField } from "@/components/shared/form-field";
import { ExternalLink } from "@/components/shared/external-link";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { ProjectCredentialsPanel } from "@/components/shared/project-credentials-panel";
import { ProjectLinks } from "@/components/shared/project-links";
import { SwitchField } from "@/components/shared/switch-field";
import { TagList } from "@/components/shared/tag-list";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { APP_CONFIG } from "@/config/app-config";
import { useImageUpload } from "@/hooks/use-image-upload";
import { formatMonth } from "@/lib/format";
import { projectInputSchema } from "@/lib/schemas/project";
import { generateSlug, joinList, splitList } from "@/lib/utils";
import type { DemoCredentialType, ProjectType } from "@/types/index.type";
import { format, parseISO } from "date-fns";
import Image from "next/image";
import { FaGithub } from "react-icons/fa";
import { DEMO_CREDENTIAL_ROLES } from "../constants";
import { useAdminCrudSection } from "../hooks/use-admin-crud-section";

type ProjectForm = {
  slug: string;
  title: string;
  description: string;
  summary: string;
  startDate: string;
  /** Comma-separated. */
  technologies: string;
  githubUrl: string;
  liveUrl: string;
  /** One per line. */
  collaborators: string;
  /** Saved image URL; a newly picked file is uploaded on save. */
  image: string;
  demoUserEmail: string;
  demoUserPassword: string;
  demoAdminEmail: string;
  demoAdminPassword: string;
  featured: boolean;
};

const emptyForm = (): ProjectForm => ({
  slug: "",
  title: "",
  description: "",
  summary: "",
  startDate: "",
  technologies: "",
  githubUrl: "",
  liveUrl: "",
  collaborators: "",
  image: "",
  demoUserEmail: "",
  demoUserPassword: "",
  demoAdminEmail: "",
  demoAdminPassword: "",
  featured: false,
});

const credentialFor = (
  credentials: DemoCredentialType[] | undefined,
  role: string,
) => credentials?.find((c) => c.role.toLowerCase() === role);

/** Demo accounts the user started filling in; a half-filled one is left for the schema to reject. */
const demoCredentialsFrom = (form: ProjectForm): DemoCredentialType[] =>
  [
    {
      role: DEMO_CREDENTIAL_ROLES.USER,
      email: form.demoUserEmail.trim(),
      password: form.demoUserPassword.trim(),
    },
    {
      role: DEMO_CREDENTIAL_ROLES.ADMIN,
      email: form.demoAdminEmail.trim(),
      password: form.demoAdminPassword.trim(),
    },
  ].filter((credential) => credential.email || credential.password);

export default function ProjectsSection() {
  const imageUpload = useImageUpload();

  const section = useAdminCrudSection<ProjectType, ProjectForm>({
    resource: APP_CONFIG.ROUTE.PROJECTS,
    labels: { singular: "project", plural: "projects" },
    emptyForm,
    toForm: (project) => {
      const user = credentialFor(
        project.demoCredentials,
        DEMO_CREDENTIAL_ROLES.USER,
      );
      const admin = credentialFor(
        project.demoCredentials,
        DEMO_CREDENTIAL_ROLES.ADMIN,
      );

      return {
        slug: project.slug,
        title: project.title,
        description: project.description ?? "",
        summary: project.summary ?? "",
        startDate: project.startDate ?? "",
        technologies: joinList(project.technologies),
        githubUrl: project.githubUrl ?? "",
        liveUrl: project.liveUrl ?? "",
        collaborators: joinList(project.collaborators, "\n"),
        image: project.image ?? "",
        demoUserEmail: user?.email ?? "",
        demoUserPassword: user?.password ?? "",
        demoAdminEmail: admin?.email ?? "",
        demoAdminPassword: admin?.password ?? "",
        featured: project.featured ?? false,
      };
    },
    toPayload: (form) => ({
      slug: form.slug,
      title: form.title,
      description: form.description,
      summary: form.summary,
      startDate: form.startDate,
      githubUrl: form.githubUrl,
      liveUrl: form.liveUrl,
      image: form.image,
      technologies: splitList(form.technologies),
      collaborators: splitList(form.collaborators, "\n"),
      demoCredentials: demoCredentialsFrom(form),
      featured: form.featured,
    }),
    schema: projectInputSchema,
    // Runs only once the form is valid, so a bad form never uploads an image.
    prepare: async (form) => ({
      image: (await imageUpload.upload()) || form.image || undefined,
    }),
    onFormReset: (project) => imageUpload.reset(project?.image),
  });

  return (
    <AdminListSection
      title="Projects"
      addLabel="Add Project"
      count={section.items.length}
      onAdd={section.startAdd}
      isLoading={section.isLoading}
      isError={section.isError}
      emptyMessage="No projects added yet."
      form={
        section.isFormOpen && (
          <ProjectFormCard
            form={section.form}
            patch={section.patch}
            imageUpload={imageUpload}
            isNew={section.editingId === null}
            onSave={section.save}
            onCancel={section.cancel}
            isPending={section.isBusy}
          />
        )
      }
      dialogs={
        <DeleteConfirmBox
          {...section.deleteDialogProps}
          description="Are you sure you want to delete this project? This action cannot be undone."
        />
      }
    >
      {section.items.map((project, idx) => (
        <ProjectCard
          key={project.id}
          project={project}
          isEditing={section.editingId === project.id}
          actions={
            <AdminItemActions
              itemTypeName="project"
              onMoveUp={() => section.move(idx, -1)}
              onMoveDown={() => section.move(idx, 1)}
              onEdit={() => section.startEdit(project)}
              onDelete={() => section.requestDelete(project.id)}
              isFirst={idx === 0}
              isLast={idx === section.items.length - 1}
              disabled={section.isBusy}
            />
          }
        />
      ))}
    </AdminListSection>
  );
}

function ProjectFormCard({
  form,
  patch,
  imageUpload,
  isNew,
  onSave,
  onCancel,
  isPending,
}: {
  form: ProjectForm;
  patch: (partial: Partial<ProjectForm>) => void;
  imageUpload: ReturnType<typeof useImageUpload>;
  /** New projects get their slug from the title; existing slugs are left alone. */
  isNew: boolean;
  onSave: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const { preview, isUploading, onSelectFile } = imageUpload;

  return (
    <AdminFormCard>
      <ImageUploadField
        id="project-image"
        label="Project Image"
        alt="Project preview"
        prompt="Click to upload project image"
        preview={preview}
        isUploading={isUploading}
        onSelect={onSelectFile}
        onRemove={() => {
          onSelectFile(null);
          patch({ image: "" });
        }}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <TextField
          label="Title"
          required
          value={form.title}
          onChange={(title) =>
            patch({ title, ...(isNew && { slug: generateSlug(title) }) })
          }
          placeholder="e.g. Portfolio Website"
        />
        <TextField
          label="Slug"
          required
          value={form.slug}
          onChange={(slug) => patch({ slug })}
          placeholder="e.g. portfolio-website"
        />

        <FormField label="Start Date" htmlFor="project-start-date">
          <DatePicker
            id="project-start-date"
            value={form.startDate ? parseISO(form.startDate) : undefined}
            onChange={(date) =>
              patch({ startDate: date ? format(date, "yyyy-MM-dd") : "" })
            }
          />
        </FormField>

        <TextField
          label="GitHub URL"
          value={form.githubUrl}
          onChange={(githubUrl) => patch({ githubUrl })}
          placeholder="https://github.com/..."
        />
        <TextField
          label="Live URL"
          value={form.liveUrl}
          onChange={(liveUrl) => patch({ liveUrl })}
          placeholder="https://..."
        />
      </div>

      <TextField
        label="Technologies (comma separated)"
        value={form.technologies}
        onChange={(technologies) => patch({ technologies })}
        placeholder="e.g. React, Next.js, TailwindCSS"
      />
      <TextField
        label="Summary"
        value={form.summary}
        onChange={(summary) => patch({ summary })}
        placeholder="Briefly describe shortly..."
      />
      <TextField
        label="Description"
        hint="markdown"
        rows={4}
        value={form.description}
        onChange={(description) => patch({ description })}
        placeholder="Describe your project..."
      />
      <TextField
        label="Additional Collaborators (optional)"
        hint="GitHub contributors are auto-fetched from the repo. Use this field only for non-GitHub collaborators."
        rows={3}
        value={form.collaborators}
        onChange={(collaborators) => patch({ collaborators })}
        placeholder={"https://github.com/user1\nhttps://github.com/user2"}
      />

      <div className="space-y-4">
        <div className="space-y-1">
          <h4 className="text-base font-semibold tracking-[-0.02em]">
            Demo Access
          </h4>
          <p className="text-sm text-muted-foreground">
            Optional. Anything entered here is public.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <DemoAccountFields
            title="Standard User"
            description="General browsing account for visitors."
            emailPlaceholder="user@example.com"
            passwordPlaceholder="demo-password"
            email={form.demoUserEmail}
            password={form.demoUserPassword}
            onEmailChange={(demoUserEmail) => patch({ demoUserEmail })}
            onPasswordChange={(demoUserPassword) => patch({ demoUserPassword })}
          />
          <DemoAccountFields
            title="Admin User"
            description="Elevated account for testing admin flows."
            emailPlaceholder="admin@example.com"
            passwordPlaceholder="admin-password"
            email={form.demoAdminEmail}
            password={form.demoAdminPassword}
            onEmailChange={(demoAdminEmail) => patch({ demoAdminEmail })}
            onPasswordChange={(demoAdminPassword) =>
              patch({ demoAdminPassword })
            }
          />
        </div>
      </div>

      <SwitchField
        id="project-featured"
        label="Featured Project"
        description="Display this project on the homepage"
        checked={form.featured}
        onCheckedChange={(featured) => patch({ featured })}
      />

      <FormActions
        onSave={onSave}
        onCancel={onCancel}
        isPending={isPending}
        isEditing={!isNew}
      />
    </AdminFormCard>
  );
}

function DemoAccountFields({
  title,
  description,
  emailPlaceholder,
  passwordPlaceholder,
  email,
  password,
  onEmailChange,
  onPasswordChange,
}: {
  title: string;
  description: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  email: string;
  password: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="space-y-3">
        <Input
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder={emailPlaceholder}
          aria-label={`${title} email`}
        />
        <Input
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          placeholder={passwordPlaceholder}
          aria-label={`${title} password`}
        />
      </div>
    </div>
  );
}

const collaboratorLinkClass =
  "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors";

function ProjectCard({
  project,
  isEditing,
  actions,
}: {
  project: ProjectType;
  isEditing: boolean;
  actions: React.ReactNode;
}) {
  const manualCollaborators = project.collaborators ?? [];

  return (
    <AdminItemCard isEditing={isEditing}>
      <div className="flex flex-col gap-2">
        {project.image && (
          <div className="w-full h-48 relative rounded-md overflow-hidden bg-muted">
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-base sm:text-lg capitalize wrap-break-word">
            {project.title}
          </h3>
          {actions}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-6">
            {project.featured && <Badge>Featured</Badge>}
            {project.startDate && (
              <span className="flex items-center text-xs gap-1">
                {formatMonth(project.startDate)}
              </span>
            )}
            <ProjectLinks project={project} size="sm" />
          </div>
          <ProjectCredentialsPanel
            credentials={project.demoCredentials}
            compact
          />
        </div>

        {project.description && (
          <p className="leading-relaxed wrap-break-word line-clamp-3">
            {project.description}
          </p>
        )}

        <TagList tags={project.technologies} />

        {manualCollaborators.length > 0 && (
          <div className="mt-2">
            <p className="mb-1 text-sm font-medium">Collaborators:</p>
            <div className="flex flex-wrap gap-3">
              {manualCollaborators.map((collaborator) => (
                <ExternalLink
                  key={collaborator}
                  href={collaborator}
                  className={collaboratorLinkClass}
                >
                  <FaGithub className="size-4" />
                  {collaborator.replace("https://github.com/", "")}
                </ExternalLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminItemCard>
  );
}
