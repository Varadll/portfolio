/**
 * The public URL of the site, used for canonical links, the sitemap, RSS and
 * share images. Set NEXT_PUBLIC_SITE_URL in Netlify (e.g. https://your-domain.com)
 * once you have a custom domain; until then Netlify's own site URL is used.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  // Netlify sets URL to the site's main address at build and run time.
  const netlify = process.env.URL;
  if (netlify) return netlify.replace(/\/$/, "");
  return "http://localhost:3000";
}

export const SITE = {
  name: "Varad Kanade",
  title: "Full Stack Developer",
  description:
    "Varad Kanade, full stack developer. Next.js, React and Supabase products for clients, plus notes and experiments on responsible AI.",
  url: resolveSiteUrl(),
} as const;

export const NAV_LINKS = [
  { label: "Work", href: "/projects" },
  { label: "Writing", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const POST_KINDS = {
  note: { label: "Note", plural: "Notes" },
  experiment: { label: "Experiment", plural: "Experiments" },
  result: { label: "Result", plural: "Results" },
  essay: { label: "Essay", plural: "Essays" },
} as const;
