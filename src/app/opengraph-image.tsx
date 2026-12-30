import { ogCard, OG_SIZE } from "@/lib/og/card";
import { fetchSettings } from "@/lib/supabase-portfolio";

export const alt = "Portfolio";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 86400;

export default async function Image() {
  const { hero } = await fetchSettings();
  return ogCard({ eyebrow: hero.title, title: hero.tagline || hero.name });
}
