import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { fetchPosts, fetchProjects } from "@/lib/supabase-portfolio";

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([fetchProjects(), fetchPosts()]);
  const page = (path: string, lastModified?: string) => ({
    url: `${SITE.url}${path}`,
    lastModified: lastModified ? new Date(lastModified) : undefined,
  });
  return [
    page("/"),
    page("/projects"),
    page("/blog"),
    page("/about"),
    page("/contact"),
    ...projects.map((p) => page(`/projects/${p.slug}`, p.updated_at)),
    ...posts.map((p) => page(`/blog/${p.slug}`, p.updated_at)),
  ];
}
