import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import type { PostSummary, SiteSettings } from "@/types/portfolio";

/** "What I'm studying now": a short, current list plus the newest note. */
export default function Now({
  now,
  latest,
}: {
  now: SiteSettings["now"];
  latest: PostSummary | null;
}) {
  if (now.items.length === 0 && !latest) return null;

  return (
    <section className="border-b border-border bg-bg-secondary py-14">
      <Container className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">Now</p>
          <h2 className="font-heading text-3xl font-semibold tracking-tight">{now.heading}</h2>
          {now.items.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {now.items.map((item) => (
                <li key={item} className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
        {latest && (
          <Link
            href={`/blog/${latest.slug}`}
            className="lift group block rounded-2xl border border-border bg-card p-6 hover:border-primary/25"
          >
            <p className="font-mono text-xs uppercase tracking-wider text-muted">Latest note</p>
            <p className="mt-2 font-heading text-2xl font-semibold leading-snug">
              <span className="link-draw">{latest.title}</span>
            </p>
            {latest.excerpt && <p className="mt-2 line-clamp-2 text-muted">{latest.excerpt}</p>}
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
              Read it <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        )}
      </Container>
    </section>
  );
}
