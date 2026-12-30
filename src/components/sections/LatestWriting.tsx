import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import PostCard from "@/components/shared/PostCard";
import type { PostSummary } from "@/types/portfolio";

export default function LatestWriting({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="border-t border-border py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Writing"
          title="Notes from the workbench"
          subtitle="What I'm learning, testing and measuring, written down as I go."
          action={{ href: "/blog", label: "All writing" }}
        />
        <div className="border-b border-border">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </Container>
    </section>
  );
}
