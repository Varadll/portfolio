"use client";

import { useRef, useState } from "react";
import { Eye, Film, GitBranch, Image as ImageIcon, Loader2, Pencil, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadAdmin } from "@/lib/admin-client";
import MermaidDiagrams from "@/components/shared/MermaidDiagrams";

const ARCH_TEMPLATE = `
\`\`\`mermaid
flowchart LR
  U[User] --> API[Next.js API route]
  API --> C{Redis cache}
  C -- hit --> API
  C -- miss --> G[Input guardrails]
  G --> LLM[LLM]
  LLM --> O[Output guardrails]
  O --> E[RAGAS / DeepEval scoring]
  E --> API
\`\`\`
`;

const SEQUENCE_TEMPLATE = `
\`\`\`mermaid
sequenceDiagram
  participant U as User
  participant A as API
  participant R as Redis
  participant L as LLM
  U->>A: question
  A->>R: lookup(prompt hash)
  R-->>A: miss
  A->>L: prompt + context
  L-->>A: answer
  A->>R: store(answer, ttl)
  A-->>U: answer
\`\`\`
`;

// Supabase free tier caps a single upload at 50 MB.
const MAX_VIDEO_MB = 50;

interface Props {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  /** Prefix for uploaded file names, e.g. "post" or "project". */
  uploadPrefix: string;
}

/**
 * Markdown textarea with a toolbar for the things that are fiddly to type
 * (architecture diagrams, images, videos) and a preview rendered by the same
 * pipeline as the public page.
 */
export default function MarkdownEditor({ value, onChange, rows = 18, placeholder, uploadPrefix }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState<"" | "preview" | "upload">("");

  const insert = (snippet: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const showPreview = async () => {
    setTab("preview");
    setBusy("preview");
    try {
      const res = await fetch("/api/admin/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown: value }),
      });
      const json = await res.json();
      setPreview(res.ok ? json.html : `<p>Preview failed: ${json.error ?? res.status}</p>`);
    } catch {
      setPreview("<p>Preview failed.</p>");
    }
    setBusy("");
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    if (isVideo && file.size > MAX_VIDEO_MB * 1024 * 1024) {
      alert(`That video is over ${MAX_VIDEO_MB} MB. Trim it, or upload it to YouTube/Loom and paste the link on its own line.`);
      return;
    }
    setBusy("upload");
    try {
      const url = await uploadAdmin(file, uploadPrefix);
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
      // Images and videos share Markdown image syntax; videos are detected by extension.
      insert(`\n![${alt}](${url})\n`);
    } catch (err) {
      alert("Upload failed: " + (err instanceof Error ? err.message : "Unknown error"));
    }
    setBusy("");
  };

  const tool =
    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-secondary hover:text-primary";

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-center gap-1 border-b border-border p-1.5">
        <button type="button" onClick={() => setTab("write")} className={cn(tool, tab === "write" && "bg-secondary text-primary")}>
          <Pencil size={13} /> Write
        </button>
        <button type="button" onClick={showPreview} className={cn(tool, tab === "preview" && "bg-secondary text-primary")}>
          {busy === "preview" ? <Loader2 size={13} className="animate-spin" /> : <Eye size={13} />} Preview
        </button>
        <span className="mx-1 h-5 w-px bg-border" />
        <button type="button" onClick={() => insert(ARCH_TEMPLATE)} className={tool} title="Insert an architecture flow diagram">
          <GitBranch size={13} /> Flow diagram
        </button>
        <button type="button" onClick={() => insert(SEQUENCE_TEMPLATE)} className={tool} title="Insert a request/response sequence diagram">
          <GitBranch size={13} className="rotate-90" /> Sequence
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className={tool} disabled={busy === "upload"}>
          {busy === "upload" ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
          <ImageIcon size={13} />/<Film size={13} /> Upload
        </button>
        <button type="button" onClick={() => insert("\nhttps://www.youtube.com/watch?v=VIDEO_ID\n")} className={tool} title="A YouTube or Loom link on its own line becomes a player">
          <Film size={13} /> Embed link
        </button>
        <input ref={fileRef} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={onFile} className="hidden" />
      </div>

      {tab === "write" ? (
        <textarea
          ref={ref}
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="block w-full resize-y rounded-b-lg bg-transparent px-3 py-2 font-mono text-sm text-primary focus:outline-none"
        />
      ) : (
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">
          <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: preview }} />
          <MermaidDiagrams key={preview} />
        </div>
      )}
      <p className="border-t border-border px-3 py-1.5 text-[11px] text-muted">
        Markdown. <code>```mermaid</code> blocks become diagrams · a YouTube/Loom link on its own line becomes a player · uploaded .mp4 files play inline (max {MAX_VIDEO_MB} MB).
      </p>
    </div>
  );
}
