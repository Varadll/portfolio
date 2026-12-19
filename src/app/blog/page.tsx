import type { Metadata } from "next";
import { Rss } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import BlogList from "@/components/shared/BlogList";
import { fetchPosts } from "@/lib/supabase-portfolio";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Notes, experiments and results: what I'm learning about building software and using AI responsibly.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await fetchPosts();

  return (
    <Container className="py-16 sm:py-20">
      <SectionHeading
        as="h1"
        eyebrow="Writing"
        title="Notes, experiments and results"
        subtitle="Working notes on what I'm studying and building: guardrails, evals, new models, and the projects they end up in."
        action={{ href: "/blog/rss.xml", label: "RSS feed" }}
      />
      {posts.length === 0 ? (
        <p className="flex items-center gap-2 border-t border-border py-10 text-muted">
          <Rss size={16} /> The first post is on its way.
        </p>
      ) : (
        <BlogList posts={posts} />
      )}
    </Container>
  );
}
