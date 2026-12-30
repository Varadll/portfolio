import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProjectCard from "@/components/shared/ProjectCard";
import { fetchProjects, fetchAllTestimonials } from "@/lib/supabase-portfolio";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Work",
  description: "Client projects and products I designed, built and shipped.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsListPage() {
  const [projects, testimonials] = await Promise.all([
    fetchProjects(),
    fetchAllTestimonials(),
  ]);

  const reviewCounts = new Map<string, number>();
  for (const t of testimonials) {
    reviewCounts.set(t.project_id, (reviewCounts.get(t.project_id) ?? 0) + 1);
  }

  return (
    <Container className="py-16 sm:py-20">
      <SectionHeading
        as="h1"
        eyebrow="Work"
        title="Projects"
        subtitle="Each one opens into how it was built: the stack, the architecture and the result."
      />
      {projects.length === 0 ? (
        <p className="py-12 text-muted">No projects published yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              reviewCount={reviewCounts.get(project.id) ?? 0}
              priority={i < 3}
            />
          ))}
        </div>
      )}
    </Container>
  );
}
