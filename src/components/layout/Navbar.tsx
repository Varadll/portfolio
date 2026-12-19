"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS, SITE } from "@/lib/constants";
import ThemeToggle from "@/components/ui/ThemeToggle";
import CommandPalette from "@/components/layout/CommandPalette";

export default function Navbar({ resumeUrl }: { resumeUrl: string | null }) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the mobile menu on navigation.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setIsMobileOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  // ⌘K / Ctrl+K and "/" open the search palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300",
          isScrolled || isMobileOpen
            ? "border-b border-border bg-bg/85 backdrop-blur-xl"
            : "border-b border-transparent"
        )}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
        >
          <Link
            href="/"
            className="font-heading text-xl font-semibold tracking-tight text-primary"
            aria-label={`${SITE.name}, home`}
          >
            {SITE.name.split(" ")[0]}
            <span className="text-accent">.</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-secondary text-primary"
                    : "text-muted hover:bg-secondary hover:text-primary"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-full border border-border px-3 text-sm text-muted transition-colors hover:border-primary/30 hover:text-primary sm:inline-flex"
              aria-label="Search the site"
            >
              <Search size={15} />
              <span>Search</span>
              <kbd className="rounded border border-border px-1.5 font-mono text-[11px]">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-secondary hover:text-primary sm:hidden"
              aria-label="Search the site"
            >
              <Search size={18} />
            </button>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-bg transition-transform hover:-translate-y-px active:scale-[0.98] lg:inline-flex"
              >
                <FileText size={15} /> Résumé
              </a>
            )}
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsMobileOpen((o) => !o)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-secondary md:hidden"
              aria-label={isMobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileOpen}
              aria-controls="mobile-menu"
            >
              {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {isMobileOpen && (
          <div
            id="mobile-menu"
            className="fixed inset-x-0 bottom-0 top-16 bg-bg px-4 pb-8 pt-4 md:hidden"
          >
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block border-b border-border py-4 font-heading text-2xl",
                      isActive(link.href) ? "text-accent" : "text-primary"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-medium text-bg"
              >
                <FileText size={16} /> Download résumé
              </a>
            )}
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
