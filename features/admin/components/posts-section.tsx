"use client";

import { AdminFormCard } from "@/components/shared/admin-form-card";
import { AdminItemActions } from "@/components/shared/admin-item-actions";
import { AdminItemCard } from "@/components/shared/admin-item-card";
import { AdminListSection } from "@/components/shared/admin-list-section";
import { DeleteConfirmBox } from "@/components/shared/delete-confirm-box";
import { FormActions } from "@/components/shared/form-actions";
import { TextField } from "@/components/shared/form-field";
import { IconActionButton } from "@/components/shared/icon-action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_CONFIG } from "@/config/app-config";
import { postInputSchema } from "@/lib/schemas/post";
import { generateSlug, joinList, splitList } from "@/lib/utils";
import { PostType } from "@/types/index.type";
import { Eye, EyeOff } from "lucide-react";
import { useAdminCrudSection } from "../hooks/use-admin-crud-section";

type PostForm = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  tags: string;
  published: boolean;
};

const emptyForm = (): PostForm => ({
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  tags: "",
  published: false,
});

export default function PostsSection() {
  const section = useAdminCrudSection<PostType, PostForm>({
    resource: APP_CONFIG.ROUTE.POSTS,
    labels: { singular: "post", plural: "posts" },
    emptyForm,
    toForm: (post) => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt ?? "",
      body: post.body,
      tags: joinList(post.tags),
      published: post.published,
    }),
    toPayload: ({ tags, ...form }) => ({ ...form, tags: splitList(tags) }),
    schema: postInputSchema,
  });

  const togglePublished = async (post: PostType) => {
    try {
      await section.update({
        id: post.id,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt ?? undefined,
        body: post.body,
        tags: post.tags,
        published: !post.published,
      });
    } catch {
      // The mutation already toasted the reason.
    }
  };

  return (
    <AdminListSection
      title="Posts"
      addLabel="Add Post"
      count={section.items.length}
      onAdd={section.startAdd}
      isLoading={section.isLoading}
      isError={section.isError}
      emptyMessage="No posts added yet."
      form={
        section.isFormOpen && (
          <PostFormCard
            form={section.form}
            patch={section.patch}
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
          description="Are you sure you want to delete this post? This action cannot be undone."
        />
      }
    >
      {section.items.map((post, idx) => (
        <AdminItemCard key={post.id} isEditing={section.editingId === post.id}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-2">
              <h3 className="font-semibold text-base sm:text-lg wrap-break-word">
                {post.title}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">#{post.slug}</p>
              <Badge variant={post.published ? "default" : "outline"}>
                {post.published ? "Published" : "Draft"}
              </Badge>
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {post.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="text-xs border-muted-foreground/20"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <AdminItemActions
              itemTypeName="post"
              onMoveUp={() => section.move(idx, -1)}
              onMoveDown={() => section.move(idx, 1)}
              onEdit={() => section.startEdit(post)}
              onDelete={() => section.requestDelete(post.id)}
              isFirst={idx === 0}
              isLast={idx === section.items.length - 1}
              disabled={section.isBusy}
              extra={
                <IconActionButton
                  label={
                    post.published
                      ? `Unpublish post ${post.title}`
                      : `Publish post ${post.title}`
                  }
                  onClick={() => togglePublished(post)}
                  disabled={section.isBusy}
                >
                  {post.published ? (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  )}
                </IconActionButton>
              }
            />
          </div>
        </AdminItemCard>
      ))}
    </AdminListSection>
  );
}

function PostFormCard({
  form,
  patch,
  isNew,
  onSave,
  onCancel,
  isPending,
}: {
  form: PostForm;
  patch: (partial: Partial<PostForm>) => void;
  /** New posts get their slug from the title; existing slugs are left alone. */
  isNew: boolean;
  onSave: () => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  return (
    <AdminFormCard>
      <div className="grid sm:grid-cols-2 gap-4">
        <TextField
          label="Title"
          required
          value={form.title}
          onChange={(title) =>
            patch({ title, ...(isNew && { slug: generateSlug(title) }) })
          }
          placeholder="My First Post"
        />
        <TextField
          label="Slug"
          required
          value={form.slug}
          onChange={(slug) => patch({ slug })}
          placeholder="my-first-post"
        />
      </div>
      <TextField
        label="Excerpt"
        value={form.excerpt}
        onChange={(excerpt) => patch({ excerpt })}
        placeholder="A short summary of the post"
      />
      <TextField
        label="Body"
        required
        hint="markdown"
        rows={9}
        value={form.body}
        onChange={(body) => patch({ body })}
        placeholder="Write your post content in Markdown..."
      />
      <TextField
        label="Tags (comma-separated)"
        value={form.tags}
        onChange={(tags) => patch({ tags })}
        placeholder="nextjs, react, webdev"
      />
      <div className="flex items-center gap-2">
        <Button
          size="lg"
          variant={form.published ? "default" : "outline"}
          onClick={() => patch({ published: !form.published })}
          type="button"
        >
          {form.published ? (
            <Eye className="h-4 w-4" />
          ) : (
            <EyeOff className="h-4 w-4" />
          )}
          {form.published ? "Published" : "Draft"}
        </Button>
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
