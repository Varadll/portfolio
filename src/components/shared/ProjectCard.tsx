import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/portfolio";

interface Props {
  project: Project;
  reviewCount?: number;
  priority?: boolean;
}

/** The whole card is one link; outbound Live/Code links sit on the detail page. */
export default function ProjectCard({ project, reviewCount = 0, priority }: Props) {
  const inProgress = project.completion_status === "in_progress";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card hover:border-primary/25"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
        {project.image_url ? (
          <Image
            src={project.image_url}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="zoom-img object-cover"
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-heading text-4xl text-muted/50">
            {project.title.slice(0, 1)}
          </div>
        )}
        <span
          className={cn(
            "absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur",
            inProgress
              ? "bg-amber-100/90 text-amber-800 dark:bg-amber-900/70 dark:text-amber-200"
              : "bg-card/90 text-primary"
          )}
        >
          {inProgress ? "In development" : "Shipped"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-xl font-semibold">
          <span className="link-draw">{project.title}</span>
        </h3>
        {project.tagline && (
          <p className="mt-1.5 line-clamp-2 text-sm text-muted">{project.tagline}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
          {project.tech_stack.slice(0, 3).map((tech) => (
            <Badge key={tech}>{tech}</Badge>
          ))}
          {project.tech_stack.length > 3 && (
            <Badge variant="outline">+{project.tech_stack.length - 3}</Badge>
          )}
          {reviewCount > 0 && (
            <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-accent">
              <Star size={12} className="fill-current" />
              {reviewCount} review{reviewCount === 1 ? "" : "s"}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
