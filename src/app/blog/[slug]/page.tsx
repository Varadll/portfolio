import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import MermaidDiagrams from "@/components/shared/MermaidDiagrams";
import TableOfContents from "@/components/shared/TableOfContents";
import { formatPostDate } from "@/components/shared/PostCard";
import { renderMarkdown } from "@/lib/markdown";
import { POST_KINDS, SITE } from "@/lib/constants";
import { fetchPostBySlug, fetchPosts, readingMinutes } from "@/lib/supabase-portfolio";

export const revalidate = 86400;

export async function generateStaticParams() {
  const posts = await fetchPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      tags: post.tags,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);
  if (!post) notFound();

  const [{ html, toc, hasDiagrams }, all] = await Promise.all([
    renderMarkdown(post.content_md),
    fetchPosts(),
  ]);
  const i = all.findIndex((p) => p.slug === slug);
  const newer = i > 0 ? all[i - 1] : null;
  const older = i >= 0 && i < all.length - 1 ? all[i + 1] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    author: { "@type": "Person", name: SITE.name, url: SITE.url },
    keywords: post.tags.join(", "),
    url: `${SITE.url}/blog/${post.slug}`,
  };

  return (
    <Container className="py-14 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Link
        href="/blog"
        className="mb-10 inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> All writing
      </Link>

      <header className="max-w-3xl">
        <p className="flex flex-wrap gap-x-3 font-mono text-xs uppercase tracking-wider text-muted">
          <span className="text-accent">{POST_KINDS[post.kind].label}</span>
          <time dateTime={post.published_at ?? undefined}>{formatPostDate(post.published_at)}</time>
          <span>{readingMinutes(post.content_md)} min read</span>
        </p>
        <h1 className="mt-4 font-heading text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        {post.excerpt && <p className="mt-5 text-xl leading-relaxed text-muted">{post.excerpt}</p>}
        {post.tags.length > 0 && (
          <p className="mt-5 flex flex-wrap gap-x-3 text-sm text-muted">
            {post.tags.map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </p>
        )}
      </header>

      {post.cover_image_url && (
        <div className="relative mt-10 aspect-[2/1] overflow-hidden rounded-2xl border border-border bg-secondary">
          <Image
            src={post.cover_image_url}
            alt=""
            fill
            sizes="(min-width: 1152px) 1088px, 100vw"
            className="object-cover"
            priority
          />
        </div>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <article
          className="prose prose-lg max-w-3xl"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <TableOfContents toc={toc} />
          </div>
        </aside>
      </div>
      {hasDiagrams && <MermaidDiagrams />}

      <nav aria-label="More writing" className="mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
        {older ? (
          <Link href={`/blog/${older.slug}`} className="lift group rounded-2xl border border-border p-5 hover:border-primary/25">
            <span className="flex items-center gap-1 text-xs text-muted"><ArrowLeft size={14} /> Older</span>
            <span className="mt-1 block font-heading text-lg font-semibold"><span className="link-draw">{older.title}</span></span>
          </Link>
        ) : <span />}
        {newer && (
          <Link href={`/blog/${newer.slug}`} className="lift group rounded-2xl border border-border p-5 text-right hover:border-primary/25">
            <span className="flex items-center justify-end gap-1 text-xs text-muted">Newer <ArrowRight size={14} /></span>
            <span className="mt-1 block font-heading text-lg font-semibold"><span className="link-draw">{newer.title}</span></span>
          </Link>
        )}
      </nav>
    </Container>
  );
}
