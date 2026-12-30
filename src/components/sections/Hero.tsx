import Image from "next/image";
import { ArrowRight, FileText, Mail } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import GithubIcon from "@/components/ui/GithubIcon";
import LinkedInIcon from "@/components/ui/LinkedInIcon";
import type { SiteSettings } from "@/types/portfolio";

export interface HeroStat {
  value: string;
  label: string;
}

const iconLink =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted transition-[color,border-color,transform] hover:-translate-y-px hover:border-primary/40 hover:text-primary";

export default function Hero({
  settings,
  stats,
}: {
  settings: SiteSettings;
  stats: HeroStat[];
}) {
  const { hero, resume_url, availability, social_links: s } = settings;

  return (
    <section className="relative overflow-hidden border-b border-border">
      <Container className="grid min-h-[calc(100svh-4rem)] items-center gap-12 py-16 lg:grid-cols-[1.4fr_1fr] lg:py-20">
        <div className="enter">
          {availability.open && availability.text && (
            <p className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {availability.text}
            </p>
          )}

          <h1 className="font-heading text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            {hero.name}
          </h1>
          <p className="mt-4 font-heading text-2xl text-accent sm:text-3xl">
            {hero.title}
          </p>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {hero.tagline}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/projects" size="lg">
              See my work <ArrowRight size={18} />
            </ButtonLink>
            {resume_url ? (
              <ButtonLink href={resume_url} external size="lg" variant="outline">
                <FileText size={18} /> Download résumé
              </ButtonLink>
            ) : (
              <ButtonLink href="/contact" size="lg" variant="outline">
                <Mail size={18} /> Get in touch
              </ButtonLink>
            )}
          </div>

          <div className="mt-8 flex items-center gap-2">
            {s.github && (
              <a href={s.github} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label="GitHub profile">
                <GithubIcon size={18} />
              </a>
            )}
            {s.linkedin && (
              <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label="LinkedIn profile">
                <LinkedInIcon size={18} />
              </a>
            )}
            {s.email && (
              <a href={`mailto:${s.email}`} className={iconLink} aria-label="Send an email">
                <Mail size={18} />
              </a>
            )}
          </div>
        </div>

        <div className="enter [animation-delay:120ms]">
          {hero.photo_url && (
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-secondary lg:max-w-none">
              <Image
                src={hero.photo_url}
                alt={`Portrait of ${hero.name}`}
                fill
                sizes="(min-width: 1024px) 400px, 90vw"
                className="object-cover"
                priority
              />
            </div>
          )}

          {stats.length > 0 && (
            <dl
              className={
                hero.photo_url
                  ? "mx-auto mt-4 grid max-w-sm grid-cols-3 gap-3 lg:max-w-none"
                  : "grid grid-cols-3 gap-3 lg:grid-cols-1"
              }
            >
              {stats.map((st) => (
                <div key={st.label} className="rounded-2xl border border-border bg-card p-4">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">{st.label}</dt>
                  <dd className="mt-1 font-heading text-3xl font-semibold">{st.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </Container>
    </section>
  );
}
