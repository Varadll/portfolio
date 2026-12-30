import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProjectCard from "@/components/shared/ProjectCard";
import type { Project } from "@/types/portfolio";

export default function Projects({
  projects,
  reviewCounts,
  heading,
  subtitle,
}: {
  projects: Project[];
  reviewCounts?: Map<string, number>;
  heading: string;
  subtitle: string;
}) {
  if (projects.length === 0) return null;

  return (
    <section id="work" className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Work"
          title={heading}
          subtitle={subtitle}
          action={{ href: "/projects", label: "All projects" }}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              reviewCount={reviewCounts?.get(project.id) ?? 0}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
