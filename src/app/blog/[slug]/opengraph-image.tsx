import { ogCard, OG_SIZE } from "@/lib/og/card";
import { POST_KINDS } from "@/lib/constants";
import { fetchPostBySlug } from "@/lib/supabase-portfolio";

export const alt = "Post";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 86400;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);
  return ogCard({
    eyebrow: post ? POST_KINDS[post.kind].label : "Writing",
    title: post?.title ?? "Writing",
  });
}
