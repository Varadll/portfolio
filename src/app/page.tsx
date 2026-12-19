import Hero, { type HeroStat } from "@/components/sections/Hero";
import Now from "@/components/sections/Now";
import Projects from "@/components/sections/Projects";
import LatestWriting from "@/components/sections/LatestWriting";
import Experience from "@/components/sections/Experience";
import ContactCTA from "@/components/sections/ContactCTA";
import { SITE } from "@/lib/constants";
import {
  fetchSettings,
  fetchFeaturedProjects,
  fetchProjects,
  fetchExperience,
  fetchAllTestimonials,
  fetchPosts,
} from "@/lib/supabase-portfolio";
import type { Experience as ExperienceType } from "@/types/portfolio";

// Static page, regenerated on demand when the admin saves (and daily as a fallback).
export const revalidate = 86400;

function yearsOfExperience(experience: ExperienceType[]): number | null {
  const starts = experience
    .filter((e) => e.type !== "internship")
    .map((e) => new Date(e.start_date).getTime())
    .filter((t) => !Number.isNaN(t));
  if (starts.length === 0) return null;
  const years = (Date.now() - Math.min(...starts)) / (365.25 * 24 * 3600 * 1000);
  return Math.floor(years);
}

export default async function Home() {
  const [settings, featured, allProjects, experience, testimonials, posts] =
    await Promise.all([
      fetchSettings(),
      fetchFeaturedProjects(),
      fetchProjects(),
      fetchExperience(),
      fetchAllTestimonials(),
      fetchPosts(4),
    ]);

  const reviewCounts = new Map<string, number>();
  for (const t of testimonials) {
    reviewCounts.set(t.project_id, (reviewCounts.get(t.project_id) ?? 0) + 1);
  }

  // Only real, countable facts.
  const shipped = allProjects.filter((p) => p.completion_status !== "in_progress").length;
  const years = yearsOfExperience(experience);
  const stats: HeroStat[] = [
    shipped > 0 && { value: String(shipped), label: shipped === 1 ? "Project shipped" : "Projects shipped" },
    testimonials.length > 0 && { value: String(testimonials.length), label: "Client reviews" },
    years !== null && years >= 1 && { value: `${years}+`, label: years === 1 ? "Year building" : "Years building" },
  ].filter(Boolean) as HeroStat[];

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.hero.name,
    jobTitle: settings.hero.title,
    url: SITE.url,
    image: settings.hero.photo_url ?? undefined,
    sameAs: [settings.social_links.github, settings.social_links.linkedin].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero settings={settings} stats={stats} />
      <Now now={settings.now} latest={posts[0] ?? null} />
      <Projects
        projects={featured}
        reviewCounts={reviewCounts}
        heading={settings.projects_section.heading}
        subtitle={settings.projects_section.subtitle}
      />
      <LatestWriting posts={posts.slice(0, 3)} />
      <Experience experience={experience} compact />
      <ContactCTA settings={settings} />
    </>
  );
}
