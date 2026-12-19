import { NextResponse } from "next/server";
import { fetchPosts, fetchProjects } from "@/lib/supabase-portfolio";
import { POST_KINDS } from "@/lib/constants";

// Static JSON the ⌘K palette loads on first open. Regenerated with the rest
// of the site whenever the admin saves.
export const revalidate = 86400;

export interface SearchItem {
  title: string;
  href: string;
  group: "Pages" | "Projects" | "Writing";
  hint?: string;
  keywords?: string;
}

export async function GET() {
  const [projects, posts] = await Promise.all([fetchProjects(), fetchPosts()]);

  const items: SearchItem[] = [
    { title: "Home", href: "/", group: "Pages" },
    { title: "Work", href: "/projects", group: "Pages", hint: "All projects" },
    { title: "Writing", href: "/blog", group: "Pages", hint: "Notes, experiments, results" },
    { title: "About", href: "/about", group: "Pages", hint: "Experience, education, certifications" },
    { title: "Contact", href: "/contact", group: "Pages", hint: "Send a message" },
    ...projects.map((p) => ({
      title: p.title,
      href: `/projects/${p.slug}`,
      group: "Projects" as const,
      hint: p.tagline,
      keywords: p.tech_stack.join(" "),
    })),
    ...posts.map((p) => ({
      title: p.title,
      href: `/blog/${p.slug}`,
      group: "Writing" as const,
      hint: POST_KINDS[p.kind].label,
      keywords: `${p.tags.join(" ")} ${p.excerpt}`,
    })),
  ];

  return NextResponse.json(items);
}
