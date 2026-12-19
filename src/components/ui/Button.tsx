import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
} from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

interface StyleProps {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

export function buttonClass({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: StyleProps = {}) {
  return cn(
    "inline-flex items-center justify-center rounded-full font-medium select-none",
    "transition-[background-color,color,border-color,transform,box-shadow] duration-200",
    "hover:-translate-y-px active:translate-y-0 active:scale-[0.98]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
    "disabled:pointer-events-none disabled:opacity-50",
    variant === "primary" &&
      "bg-accent text-on-accent hover:bg-accent-hover shadow-sm hover:shadow-md",
    variant === "secondary" && "bg-secondary text-primary hover:bg-border",
    variant === "outline" &&
      "border border-primary/20 text-primary hover:border-primary/60 hover:bg-card",
    variant === "ghost" && "text-muted hover:text-primary hover:bg-secondary",
    size === "sm" && "h-9 px-4 text-sm gap-1.5",
    size === "md" && "h-11 px-5 text-sm gap-2",
    size === "lg" && "h-12 px-6 text-base gap-2",
    fullWidth && "w-full"
  );
}

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    StyleProps {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonClass({ variant, size, fullWidth }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

interface ButtonLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>,
    StyleProps {
  href: string;
  /** Opens in a new tab with safe rel attributes. */
  external?: boolean;
}

/** A link styled as a button (never nest <button> inside <a>). */
export function ButtonLink({
  href,
  external,
  className,
  variant,
  size,
  fullWidth,
  children,
  ...props
}: ButtonLinkProps) {
  const cls = cn(buttonClass({ variant, size, fullWidth }), className);
  if (external || /^(https?:|mailto:)/.test(href)) {
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...props}>
      {children}
    </Link>
  );
}

export default Button;
export { Button };
