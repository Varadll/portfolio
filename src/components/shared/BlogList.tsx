"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { POST_KINDS } from "@/lib/constants";
import PostCard from "@/components/shared/PostCard";
import type { PostKind, PostSummary } from "@/types/portfolio";

const chip =
  "inline-flex h-9 items-center rounded-full border px-4 text-sm transition-colors";

/** Writing index with kind and tag filters (client-side, the page stays static). */
export default function BlogList({ posts }: { posts: PostSummary[] }) {
  const [kind, setKind] = useState<PostKind | "all">("all");
  const [tag, setTag] = useState<string | null>(null);

  const kinds = useMemo(
    () => (Object.keys(POST_KINDS) as PostKind[]).filter((k) => posts.some((p) => p.kind === k)),
    [posts]
  );
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([t]) => t);
  }, [posts]);

  const shown = posts.filter(
    (p) => (kind === "all" || p.kind === kind) && (!tag || p.tags.includes(tag))
  );

  return (
    <>
      {kinds.length > 1 && (
        <div role="group" aria-label="Filter by kind" className="mb-4 flex flex-wrap gap-2">
          {(["all", ...kinds] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                chip,
                kind === k
                  ? "border-primary bg-primary text-bg"
                  : "border-border text-muted hover:border-primary/40 hover:text-primary"
              )}
            >
              {k === "all" ? "Everything" : POST_KINDS[k].plural}
            </button>
          ))}
        </div>
      )}
      {tags.length > 0 && (
        <div role="group" aria-label="Filter by tag" className="mb-10 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(tag === t ? null : t)}
              className={cn(
                "min-h-9 transition-colors",
                tag === t ? "font-medium text-accent" : "text-muted hover:text-primary"
              )}
            >
              #{t}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="border-t border-border py-10 text-muted">Nothing here yet for that filter.</p>
      ) : (
        <div className="border-b border-border">
          {shown.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </>
  );
}
