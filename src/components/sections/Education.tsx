import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import type { Education as EducationType } from "@/types/portfolio";

export default function Education({ education }: { education: EducationType[] }) {
  if (education.length === 0) return null;

  return (
    <section id="education" className="border-t border-border py-20 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Education" title="Education" />
        <div className="border-b border-border">
          {education.map((edu) => (
            <div key={edu.id} className="grid gap-2 border-t border-border py-6 sm:grid-cols-[11rem_1fr] sm:gap-8">
              <p className="font-mono text-xs uppercase tracking-wider text-muted sm:pt-1.5">
                {edu.start_year} — {edu.end_year || "Present"}
              </p>
              <div>
                <h3 className="font-heading text-xl font-semibold">
                  {edu.degree}
                  {edu.field && <span className="font-normal text-muted">, {edu.field}</span>}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-primary/80">{edu.institution}</p>
                {edu.description && <p className="mt-2 text-sm text-muted">{edu.description}</p>}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
