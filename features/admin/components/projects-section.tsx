"use client";

import { AdminFormCard } from "@/components/shared/admin-form-card";
import { AdminItemActions } from "@/components/shared/admin-item-actions";
import { AdminItemCard } from "@/components/shared/admin-item-card";
import { AdminListSection } from "@/components/shared/admin-list-section";
import { DeleteConfirmBox } from "@/components/shared/delete-confirm-box";
import { FormActions } from "@/components/shared/form-actions";
import { FormField, TextField } from "@/components/shared/form-field";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { APP_CONFIG } from "@/config/app-config";
import { useGithubContributors } from "@/hooks/use-github-contributors";
import { useImageUpload } from "@/hooks/use-image-upload";
import { parseRepo } from "@/lib/github-repo";
import { projectInputSchema } from "@/lib/schemas/project";
import { generateSlug, joinList, splitList } from "@/lib/utils";
import type { DemoCredentialType, ProjectType } from "@/types/index.type";
import { format, parseISO } from "date-fns";
import { CalendarIcon, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FaGithub } from "react-icons/fa";
import { DEMO_CREDENTIAL_ROLES } from "../constants";
import { useAdminCrudSection } from "../hooks/use-admin-crud-section";
import { ProjectCredentialsPanel } from "./project-credentials-panel";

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

        <FormField label="Start Date">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="h-11 w-full justify-start text-left"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {form.startDate
                  ? format(parseISO(form.startDate), "PPP")
                  : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={form.startDate ? parseISO(form.startDate) : undefined}
                onSelect={(date) =>
                  patch({ startDate: date ? format(date, "yyyy-MM-dd") : "" })
                }
                captionLayout="dropdown-years"
              />
            </PopoverContent>
          </Popover>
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

      <div className="p-4 sm:p-6">
        <div className="mb-2">
          <h4 className="text-base font-semibold tracking-[-0.02em]">
            Demo Access
          </h4>
          <p className="text-sm text-muted-foreground">
            These credentials are optional and will be shown publicly on the
            project card and detail view.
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

      <div className="space-y-0.5">
        <Label
          htmlFor="featured"
          className="flex items-center justify-between space-x-2 p-4 rounded-lg border cursor-pointer"
        >
          <div className="space-y-0.5">
            <span className="text-base font-medium">Featured Project</span>
            <p className="text-sm text-muted-foreground">
              Display this project on the homepage
            </p>
          </div>
          <Switch
            id="featured"
            checked={form.featured}
            onCheckedChange={(featured) => patch({ featured })}
          />
        </Label>
      </div>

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
    <div className="p-4">
      <div className="mb-3">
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
  const repo = parseRepo(project.githubUrl);
  const { data: githubContributors = [] } = useGithubContributors(
    repo?.owner ?? "",
    repo?.repo ?? "",
  );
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
                {format(parseISO(project.startDate), "MMM yyyy")}
              </span>
            )}
            {project.githubUrl && (
              <Link
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} on GitHub`}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <FaGithub className="h-4 w-4" />
              </Link>
            )}
            {project.liveUrl && (
              <Link
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live site`}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
            )}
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

        {project.technologies && project.technologies.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <Badge key={tech} variant="outline">
                {tech}
              </Badge>
            ))}
          </div>
        )}

        {(githubContributors.length > 0 || manualCollaborators.length > 0) && (
          <div className="mt-2">
            <p className="text-sm font-medium mb-1">Collaborators:</p>
            <div className="flex flex-wrap gap-3">
              {githubContributors.map((contributor) => (
                <Link
                  key={contributor.login}
                  href={contributor.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={collaboratorLinkClass}
                >
                  <FaGithub className="h-4 w-4" />
                  {contributor.login}
                  <span className="text-xs text-muted-foreground/85">
                    ({contributor.contributions})
                  </span>
                </Link>
              ))}
              {manualCollaborators.map((collaborator) => (
                <Link
                  key={collaborator}
                  href={collaborator}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={collaboratorLinkClass}
                >
                  <FaGithub className="h-4 w-4" />
                  {collaborator.replace("https://github.com/", "")}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminItemCard>
  );
}
