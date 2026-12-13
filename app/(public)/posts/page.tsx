import { PostsView } from "@/features/posts/components/posts-view";
import { getPostSummaries } from "@/features/posts/services/post.service";

export default async function PostsPage() {
  return <PostsView posts={await getPostSummaries()} />;
}
