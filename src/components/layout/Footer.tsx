import Link from "next/link";
import { Mail, Rss } from "lucide-react";
import Container from "@/components/ui/Container";
import GithubIcon from "@/components/ui/GithubIcon";
import LinkedInIcon from "@/components/ui/LinkedInIcon";
import { NAV_LINKS, SITE } from "@/lib/constants";
import type { SiteSettings } from "@/types/portfolio";

const iconLink =
  "inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-secondary hover:text-primary";

export default function Footer({ settings }: { settings: SiteSettings }) {
  const { social_links: s } = settings;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg-secondary">
      <Container className="flex flex-col gap-8 py-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-heading text-2xl font-semibold">{settings.hero.name}</p>
          <p className="mt-1 text-sm text-muted">{settings.hero.title}</p>
          <nav aria-label="Footer" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="link-draw text-muted hover:text-primary">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <div className="flex items-center gap-1">
            {s.github && (
              <a href={s.github} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label="GitHub">
                <GithubIcon size={18} />
              </a>
            )}
            {s.linkedin && (
              <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label="LinkedIn">
                <LinkedInIcon size={18} />
              </a>
            )}
            {s.email && (
              <a href={`mailto:${s.email}`} className={iconLink} aria-label="Email">
                <Mail size={18} />
              </a>
            )}
            <a href="/blog/rss.xml" className={iconLink} aria-label="RSS feed for writing">
              <Rss size={18} />
            </a>
          </div>
          {/* Discreet admin entry: the copyright line links to the login. */}
          <Link href="/admin/login" className="text-xs text-muted/80 hover:text-muted">
            &copy; {year} {SITE.name}
          </Link>
        </div>
      </Container>
    </footer>
  );
}
