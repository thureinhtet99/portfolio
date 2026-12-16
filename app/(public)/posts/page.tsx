import { PostsView } from "@/features/posts/components/posts-view";
import { getPostSummaries } from "@/features/posts/services/post.service";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Posts",
  description: "Writing by Thu Rein Htet on software development.",
};

export default async function PostsPage() {
  return <PostsView posts={await getPostSummaries()} />;
}
