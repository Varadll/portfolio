"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, FileText, FolderKanban, Search, Compass } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SearchItem } from "@/app/search-index.json/route";

const GROUP_ICON = { Pages: Compass, Projects: FolderKanban, Writing: FileText };

let cache: SearchItem[] | null = null;

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<SearchItem[]>(cache ?? []);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
      if (!cache) {
        fetch("/search-index.json")
          .then((r) => r.json())
          .then((data: SearchItem[]) => {
            cache = data;
            setItems(data);
          })
          .catch(() => {});
      }
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    const words = q.split(/\s+/);
    return items
      .filter((it) => {
        const hay = `${it.title} ${it.hint ?? ""} ${it.keywords ?? ""}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 20);
  }, [items, query]);

  const go = (item: SearchItem | undefined) => {
    if (!item) return;
    onClose();
    setQuery("");
    router.push(item.href);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      aria-label="Search"
      className="m-0 mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl rounded-2xl border border-border bg-card p-0 text-primary shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search size={18} className="text-muted" aria-hidden />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(results[active]);
            }
          }}
          placeholder="Search projects, writing, pages…"
          aria-label="Search projects, writing and pages"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-results"
          aria-activedescendant={results[active] ? `palette-${active}` : undefined}
          className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <kbd className="rounded border border-border px-1.5 font-mono text-[11px] text-muted">esc</kbd>
      </div>

      <ul id="palette-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
        {results.length === 0 && (
          <li className="px-3 py-8 text-center text-sm text-muted">
            {items.length ? "Nothing matches that." : "Loading…"}
          </li>
        )}
        {results.map((item, i) => {
          const Icon = GROUP_ICON[item.group];
          return (
            <li
              key={item.href}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(item)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5",
                i === active && "bg-secondary"
              )}
            >
              <Icon size={16} className="shrink-0 text-muted" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{item.title}</span>
                {item.hint && <span className="block truncate text-xs text-muted">{item.hint}</span>}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{item.group}</span>
              {i === active && <CornerDownLeft size={14} className="text-muted" aria-hidden />}
            </li>
          );
        })}
      </ul>
    </dialog>
  );
}
