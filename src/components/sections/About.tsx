import Container from "@/components/ui/Container";
import type { SiteSettings } from "@/types/portfolio";

export default function About({ settings }: { settings: SiteSettings }) {
  const { about } = settings;

  return (
    <section id="about" className="py-16 sm:py-20">
      <Container className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: about.bio_html }}
        />
        {about.specialties.length > 0 && (
          <aside className="h-fit rounded-2xl border border-border bg-card p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
              What I work with
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {about.specialties.map((s) => (
                <li key={s} className="rounded-full bg-secondary px-3 py-1.5 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </Container>
    </section>
  );
}
