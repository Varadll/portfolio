import { toVideoSource } from "@/lib/video";

/** Plays a YouTube/Loom link or an uploaded video file. */
export default function VideoPlayer({ url, title }: { url: string; title: string }) {
  const video = toVideoSource(url);
  if (!video) return null;

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black">
      {video.type === "iframe" ? (
        <iframe
          src={video.src}
          title={`${title}: demo video`}
          loading="lazy"
          allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <video
          src={video.src}
          controls
          playsInline
          preload="metadata"
          aria-label={`${title}: demo video`}
          className="absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
