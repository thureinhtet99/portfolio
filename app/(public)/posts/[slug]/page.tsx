import { PostDetailView } from "@/features/posts/components/post-detail-view";
import {
  getPostBySlug,
  getPostSlugs,
} from "@/features/posts/services/post.service";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPostSlugs()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  return { title: post.title, description: post.excerpt || post.title };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  return <PostDetailView post={post} />;
}
