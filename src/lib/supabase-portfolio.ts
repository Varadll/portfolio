import { getPublicClient } from "./supabase";
import { adminDb } from "./admin-client";
import type {
  Project,
  ProjectTestimonial,
  Experience,
  Education,
  Certification,
  ContactMessage,
  Post,
  PostSummary,
  SiteSettings,
} from "@/types/portfolio";

const db = () => getPublicClient();

// ── Site Settings ────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: SiteSettings = {
  hero: {
    name: "Varad Kanade",
    title: "Full Stack Developer",
    tagline: "Building modern web experiences with Next.js, React & Supabase",
    photo_url: null,
  },
  about: {
    bio_html:
      "<p>I'm a passionate Full Stack Developer who loves building performant, user-friendly web applications. With experience in modern frameworks and cloud technologies, I turn ideas into polished digital products.</p>",
    specialties: [
      "Next.js & React",
      "TypeScript",
      "Supabase & PostgreSQL",
      "Tailwind CSS",
      "E-commerce Solutions",
    ],
  },
  social_links: {
    linkedin: null,
    github: null,
    email: null,
    twitter: null,
  },
  resume_url: null,
  home_sections: {
    show_certifications: true,
  },
  projects_section: {
    heading: "Selected work",
    subtitle: "Client projects I designed, built and shipped.",
  },
  availability: {
    open: true,
    text: "Open to full-time roles and freelance work",
  },
  now: {
    heading: "What I'm studying now",
    items: [],
  },
};

const SETTING_KEYS = [
  "hero",
  "about",
  "social_links",
  "resume_url",
  "home_sections",
  "projects_section",
  "availability",
  "now",
] as const;

/** Treats the seed's "null" string and blanks as no value. */
function cleanUrl(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t && t !== "null" ? t : null;
}

export async function fetchSettings(): Promise<SiteSettings> {
  try {
    const { data, error } = await db()
      .from("site_settings")
      .select("key, value")
      .in("key", [...SETTING_KEYS]);

    if (error || !data || data.length === 0) return DEFAULT_SETTINGS;

    const settings: SiteSettings = structuredClone(DEFAULT_SETTINGS);
    for (const row of data) {
      const key = row.key as (typeof SETTING_KEYS)[number];
      if (key === "resume_url") {
        settings.resume_url = cleanUrl(row.value);
      } else if (row.value && typeof row.value === "object") {
        // Merge onto defaults so new fields never come back undefined.
        (settings as unknown as Record<string, object>)[key] = {
          ...settings[key],
          ...row.value,
        };
      }
    }
    for (const k of ["linkedin", "github", "email", "twitter"] as const) {
      settings.social_links[k] = cleanUrl(settings.social_links[k]);
    }
    settings.hero.photo_url = cleanUrl(settings.hero.photo_url);
    return settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function updateSetting(key: string, value: unknown) {
  await adminDb.upsert("site_settings", { key, value, updated_at: new Date().toISOString() }, "key");
}

// ── Projects ─────────────────────────────────────────────────────────────────

export async function fetchProjects(publishedOnly = true): Promise<Project[]> {
  // Drafts are hidden from the anon role by RLS, so the admin reads through
  // the service-role API route.
  if (!publishedOnly) return (await adminDb.select("projects")) as Project[];
  try {
    let query = db()
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true });

    if (publishedOnly) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query;
    if (error) return [];
    return (data ?? []) as Project[];
  } catch {
    return [];
  }
}

export async function fetchFeaturedProjects(): Promise<Project[]> {
  try {
    const { data, error } = await db()
      .from("projects")
      .select("*")
      .eq("status", "published")
      .eq("featured", true)
      .order("sort_order", { ascending: true })
      .limit(3);

    if (error) return [];
    return (data ?? []) as Project[];
  } catch {
    return [];
  }
}

export async function fetchProjectBySlug(
  slug: string
): Promise<Project | null> {
  try {
    const { data, error } = await db()
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .single();

    if (error) return null;
    return data as Project;
  } catch {
    return null;
  }
}

export async function createProject(
  project: Omit<Project, "id" | "created_at" | "updated_at">
) {
  return await adminDb.insert("projects", project) as Project;
}

export async function updateProject(id: string, updates: Partial<Project>) {
  await adminDb.update("projects", id, { ...updates, updated_at: new Date().toISOString() });
}

export async function deleteProject(id: string) {
  await adminDb.remove("projects", id);
}

// ── Project Testimonials ─────────────────────────────────────────────────────

export async function fetchTestimonialsByProject(
  projectId: string
): Promise<ProjectTestimonial[]> {
  try {
    const { data, error } = await db()
      .from("project_testimonials")
      .select("*")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: true });

    if (error) return [];
    return (data ?? []) as ProjectTestimonial[];
  } catch {
    return [];
  }
}

export async function fetchAllTestimonials(): Promise<ProjectTestimonial[]> {
  try {
    const { data, error } = await db()
      .from("project_testimonials")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) return [];
    return (data ?? []) as ProjectTestimonial[];
  } catch {
    return [];
  }
}

export async function createTestimonial(
  t: Omit<ProjectTestimonial, "id" | "created_at">
) {
  return (await adminDb.insert(
    "project_testimonials",
    t
  )) as ProjectTestimonial;
}

export async function updateTestimonial(
  id: string,
  updates: Partial<ProjectTestimonial>
) {
  await adminDb.update("project_testimonials", id, updates);
}

export async function deleteTestimonial(id: string) {
  await adminDb.remove("project_testimonials", id);
}

// ── Experience ───────────────────────────────────────────────────────────────

export async function fetchExperience(): Promise<Experience[]> {
  try {
    const { data, error } = await db()
      .from("experience")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) return [];
    return (data ?? []) as Experience[];
  } catch {
    return [];
  }
}

export async function createExperience(
  exp: Omit<Experience, "id" | "created_at">
) {
  return await adminDb.insert("experience", exp) as Experience;
}

export async function updateExperience(
  id: string,
  updates: Partial<Experience>
) {
  await adminDb.update("experience", id, updates);
}

export async function deleteExperience(id: string) {
  await adminDb.remove("experience", id);
}

// ── Education ────────────────────────────────────────────────────────────────

export async function fetchEducation(): Promise<Education[]> {
  try {
    const { data, error } = await db()
      .from("education")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) return [];
    return (data ?? []) as Education[];
  } catch {
    return [];
  }
}

export async function createEducation(
  edu: Omit<Education, "id" | "created_at">
) {
  return await adminDb.insert("education", edu) as Education;
}

export async function updateEducation(
  id: string,
  updates: Partial<Education>
) {
  await adminDb.update("education", id, updates);
}

export async function deleteEducation(id: string) {
  await adminDb.remove("education", id);
}

// ── Certifications ───────────────────────────────────────────────────────────

export async function fetchCertifications(): Promise<Certification[]> {
  try {
    const { data, error } = await db()
      .from("certifications")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) return [];
    return (data ?? []) as Certification[];
  } catch {
    return [];
  }
}

export async function createCertification(
  cert: Omit<Certification, "id" | "created_at">
) {
  return await adminDb.insert("certifications", cert) as Certification;
}

export async function updateCertification(
  id: string,
  updates: Partial<Certification>
) {
  await adminDb.update("certifications", id, updates);
}

export async function deleteCertification(id: string) {
  await adminDb.remove("certifications", id);
}

// ── Contact Messages ─────────────────────────────────────────────────────────

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  // No public SELECT policy on contact_messages: read through the admin API.
  return (await adminDb.select("contact_messages", {
    orderBy: "created_at",
    ascending: false,
  })) as ContactMessage[];
}

export async function markMessageRead(id: string) {
  await adminDb.update("contact_messages", id, { read: true });
}

export async function deleteContactMessage(id: string) {
  await adminDb.remove("contact_messages", id);
}

// ── Posts (Writing) ──────────────────────────────────────────────────────────

const SUMMARY_COLUMNS =
  "id, title, slug, excerpt, kind, tags, cover_image_url, status, featured, published_at, created_at, updated_at, content_md";

function toSummary(p: Post): PostSummary {
  const { content_md, ...rest } = p;
  return { ...rest, reading_minutes: readingMinutes(content_md) };
}

export function readingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export async function fetchPosts(limit?: number): Promise<PostSummary[]> {
  try {
    let query = db()
      .from("posts")
      .select(SUMMARY_COLUMNS)
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data, error } = await query;
    if (error) return [];
    return ((data ?? []) as Post[]).map(toSummary);
  } catch {
    return [];
  }
}

export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  try {
    const { data, error } = await db()
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .single();
    if (error) return null;
    return data as Post;
  } catch {
    return null;
  }
}

/** Admin: every post, drafts included. */
export async function fetchAllPostsAdmin(): Promise<Post[]> {
  return (await adminDb.select("posts", {
    orderBy: "updated_at",
    ascending: false,
  })) as Post[];
}

export async function createPost(
  post: Omit<Post, "id" | "created_at" | "updated_at">
) {
  return (await adminDb.insert("posts", post)) as Post;
}

export async function updatePost(id: string, updates: Partial<Post>) {
  await adminDb.update("posts", id, {
    ...updates,
    updated_at: new Date().toISOString(),
  });
}

export async function deletePost(id: string) {
  await adminDb.remove("posts", id);
}
