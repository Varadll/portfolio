export type VideoSource =
  | { type: "iframe"; src: string; title: string }
  | { type: "file"; src: string };

/**
 * Turns a demo-video URL into something we can play: YouTube and Loom become
 * embeds, .mp4/.webm/.mov files (e.g. uploaded to Supabase storage) play in a
 * <video> element. Anything else returns null.
 */
export function toVideoSource(raw: string | null | undefined): VideoSource | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");

  if (host === "youtube.com" || host === "m.youtube.com") {
    const id = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/)?.[1];
    if (id) return { type: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}`, title: "YouTube video" };
  }
  if (host === "youtu.be") {
    const id = url.pathname.slice(1);
    if (id) return { type: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}`, title: "YouTube video" };
  }
  if (host === "loom.com") {
    const id = url.pathname.match(/^\/(?:share|embed)\/([\w-]+)/)?.[1];
    if (id) return { type: "iframe", src: `https://www.loom.com/embed/${id}`, title: "Loom video" };
  }
  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) {
    return { type: "file", src: url.toString() };
  }
  return null;
}
