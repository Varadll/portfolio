"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

/**
 * Finds the ```mermaid placeholders rendered by lib/markdown and draws them.
 * Mermaid (~600 KB) is only downloaded on pages that actually have a diagram.
 * Re-draws when the theme changes so the diagram matches light/dark mode.
 */
export default function MermaidDiagrams() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    let cancelled = false;
    const figures = Array.from(
      document.querySelectorAll<HTMLElement>("figure.mermaid-diagram")
    );
    if (figures.length === 0) return;

    (async () => {
      const mermaid = (await import("mermaid")).default;
      const dark = resolvedTheme === "dark";
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "var(--font-inter), system-ui, sans-serif",
        themeVariables: {
          darkMode: dark,
          background: "transparent",
          primaryColor: dark ? "#12302a" : "#e2f0ea",
          primaryBorderColor: dark ? "#5ad1b0" : "#0f6e5a",
          primaryTextColor: dark ? "#ecebe6" : "#17181c",
          secondaryColor: dark ? "#1e2226" : "#ebe9e2",
          tertiaryColor: dark ? "#181b1f" : "#ffffff",
          lineColor: dark ? "#a0a3aa" : "#5b5e66",
          textColor: dark ? "#ecebe6" : "#17181c",
          clusterBkg: dark ? "#14171a" : "#f6f5f1",
          clusterBorder: dark ? "#2a2e33" : "#e1ded5",
        },
      });

      for (const [i, fig] of figures.entries()) {
        // Keep the original source so we can re-render on theme change.
        const source =
          fig.dataset.source ?? fig.querySelector(".mermaid-source")?.textContent ?? "";
        fig.dataset.source = source;
        try {
          const { svg } = await mermaid.render(`mermaid-${i}-${Date.now()}`, source);
          if (cancelled) return;
          fig.innerHTML = svg;
          fig.setAttribute("role", "img");
          fig.setAttribute("aria-label", "Architecture diagram");
        } catch (err) {
          console.error("[mermaid] could not render diagram", err);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [resolvedTheme]);

  return null;
}
