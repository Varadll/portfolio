import type { Metadata } from "next";
import { FileText } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Education from "@/components/sections/Education";
import Certifications from "@/components/sections/Certifications";
import ContactCTA from "@/components/sections/ContactCTA";
import {
  fetchSettings,
  fetchExperience,
  fetchEducation,
  fetchCertifications,
} from "@/lib/supabase-portfolio";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "About",
  description: "Background, experience, education and certifications.",
  alternates: { canonical: "/about" },
};

const JUMP = [
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#certifications", label: "Certifications" },
];

export default async function AboutPage() {
  const [settings, experience, education, certifications] = await Promise.all([
    fetchSettings(),
    fetchExperience(),
    fetchEducation(),
    fetchCertifications(),
  ]);
  const showCerts = settings.home_sections.show_certifications && certifications.length > 0;
  const jump = JUMP.filter(
    (j) =>
      (j.href !== "#experience" || experience.length) &&
      (j.href !== "#education" || education.length) &&
      (j.href !== "#certifications" || showCerts)
  );

  return (
    <>
      <Container className="pt-16 sm:pt-20">
        <SectionHeading
          as="h1"
          eyebrow="About"
          title={`${settings.hero.name}, ${settings.hero.title.toLowerCase()}`}
          className="mb-6"
        />
        <div className="flex flex-wrap items-center gap-2">
          {settings.resume_url && (
            <ButtonLink href={settings.resume_url} external size="sm">
              <FileText size={15} /> Download résumé
            </ButtonLink>
          )}
          {jump.map((j) => (
            <a
              key={j.href}
              href={j.href}
              className="inline-flex h-9 items-center rounded-full border border-border px-4 text-sm text-muted transition-colors hover:border-primary/30 hover:text-primary"
            >
              {j.label}
            </a>
          ))}
        </div>
      </Container>
      <About settings={settings} />
      <Experience experience={experience} />
      <Education education={education} />
      {showCerts && <Certifications certifications={certifications} />}
      <ContactCTA settings={settings} />
    </>
  );
}
