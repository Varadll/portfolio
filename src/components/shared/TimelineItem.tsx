import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

interface TimelineItemProps {
  title: string;
  subtitle: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  tags?: string[];
  type?: string;
  compact?: boolean;
}

export default function TimelineItem({
  title,
  subtitle,
  location,
  startDate,
  endDate,
  description,
  tags,
  type,
  compact,
}: TimelineItemProps) {
  return (
    <div className="grid gap-2 border-t border-border py-6 sm:grid-cols-[11rem_1fr] sm:gap-8">
      <p className="font-mono text-xs uppercase tracking-wider text-muted sm:pt-1.5">
        {formatDate(startDate)} — {endDate ? formatDate(endDate) : "Present"}
      </p>
      <div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-heading text-xl font-semibold">{title}</h3>
          {type && (
            <Badge variant="accent" className="capitalize">
              {type}
            </Badge>
          )}
        </div>
        <p className="mt-0.5 text-sm font-medium text-primary/80">
          {subtitle}
          {location && <span className="font-normal text-muted"> · {location}</span>}
        </p>

        {description && !compact && (
          <div
            className="prose prose-sm mt-3 max-w-none text-muted"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        )}

        {tags && tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
