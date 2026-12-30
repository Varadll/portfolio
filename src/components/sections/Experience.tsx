import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import TimelineItem from "@/components/shared/TimelineItem";
import type { Experience as ExperienceType } from "@/types/portfolio";

export default function Experience({
  experience,
  compact = false,
}: {
  experience: ExperienceType[];
  /** Home page: latest three roles without descriptions, link to /about. */
  compact?: boolean;
}) {
  if (experience.length === 0) return null;
  const items = compact ? experience.slice(0, 3) : experience;

  return (
    <section id="experience" className="border-t border-border py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Experience"
          title={compact ? "Where I've worked" : "Experience"}
          action={compact ? { href: "/about#experience", label: "Full background" } : undefined}
        />
        <div className="border-b border-border">
          {items.map((exp) => (
            <TimelineItem
              key={exp.id}
              title={exp.role}
              subtitle={exp.company}
              location={exp.location}
              startDate={exp.start_date}
              endDate={exp.end_date}
              description={exp.description_html}
              tags={compact ? exp.tech_used.slice(0, 5) : exp.tech_used}
              type={exp.type}
              compact={compact}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
