import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  /** Small mono label above the title. */
  eyebrow?: string;
  /** Optional "see all" link on the right. */
  action?: { href: string; label: string };
  className?: string;
  as?: "h1" | "h2";
}

export default function SectionHeading({
  title,
  subtitle,
  eyebrow,
  action,
  className,
  as: Tag = "h2",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            {eyebrow}
          </p>
        )}
        <Tag
          className={cn(
            "font-heading font-semibold tracking-tight text-primary",
            Tag === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
          )}
        >
          {title}
        </Tag>
        {subtitle && <p className="mt-3 text-lg text-muted">{subtitle}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent"
        >
          <span className="link-draw">{action.label}</span>
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}
