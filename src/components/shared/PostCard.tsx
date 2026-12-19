import Link from "next/link";
import { POST_KINDS } from "@/lib/constants";
import type { PostSummary } from "@/types/portfolio";

export function formatPostDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** A row in a list of writing: kind, date, title, excerpt, tags. */
export default function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid gap-2 border-t border-border py-6 sm:grid-cols-[9rem_1fr] sm:gap-8"
    >
      <div className="flex gap-3 font-mono text-xs uppercase tracking-wider text-muted sm:flex-col sm:gap-1 sm:pt-1.5">
        <span className="text-accent">{POST_KINDS[post.kind].label}</span>
        <time dateTime={post.published_at ?? undefined}>{formatPostDate(post.published_at)}</time>
      </div>
      <div>
        <h3 className="font-heading text-2xl font-semibold leading-snug">
          <span className="link-draw">{post.title}</span>
        </h3>
        {post.excerpt && <p className="mt-2 max-w-2xl text-muted">{post.excerpt}</p>}
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          <span>{post.reading_minutes} min read</span>
          {post.tags.map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </p>
      </div>
    </Link>
  );
}
