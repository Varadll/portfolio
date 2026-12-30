import type { Metadata } from "next";
import { Mail } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ContactForm from "@/components/sections/ContactForm";
import GithubIcon from "@/components/ui/GithubIcon";
import LinkedInIcon from "@/components/ui/LinkedInIcon";
import { fetchSettings } from "@/lib/supabase-portfolio";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Contact",
  description: "Hiring for a role or planning a product? Send a message.",
  alternates: { canonical: "/contact" },
};

const row =
  "lift group flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm hover:border-primary/25";

export default async function ContactPage() {
  const { social_links: s, availability } = await fetchSettings();

  return (
    <Container className="py-16 sm:py-20">
      <SectionHeading
        as="h1"
        eyebrow="Contact"
        title="Let's talk about the role or the project"
        subtitle={availability.open && availability.text ? `${availability.text}.` : undefined}
      />
      <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <ContactForm />
        <aside className="space-y-3">
          <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted">Or reach me directly</h2>
          {s.email && (
            <a href={`mailto:${s.email}`} className={row}>
              <Mail size={18} className="text-accent" /> <span className="link-draw">{s.email}</span>
            </a>
          )}
          {s.linkedin && (
            <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className={row}>
              <LinkedInIcon size={18} className="text-accent" /> <span className="link-draw">LinkedIn</span>
            </a>
          )}
          {s.github && (
            <a href={s.github} target="_blank" rel="noopener noreferrer" className={row}>
              <GithubIcon size={18} className="text-accent" /> <span className="link-draw">GitHub</span>
            </a>
          )}
        </aside>
      </div>
    </Container>
  );
}
