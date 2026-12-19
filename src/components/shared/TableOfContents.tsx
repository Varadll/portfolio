import type { TocItem } from "@/lib/markdown";

export default function TableOfContents({ toc }: { toc: TocItem[] }) {
  if (toc.length < 2) return null;
  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-muted">On this page</p>
      <ul className="space-y-2 border-l border-border">
        {toc.map((item) => (
          <li key={item.id} className={item.depth === 3 ? "pl-7" : "pl-4"}>
            <a href={`#${item.id}`} className="text-muted transition-colors hover:text-primary">
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
