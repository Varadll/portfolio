"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ExternalLink, Loader2, Pencil, Plus, Save, Trash2, Upload } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import MarkdownEditor from "@/components/admin/MarkdownEditor";
import { cn, slugify } from "@/lib/utils";
import { POST_KINDS } from "@/lib/constants";
import { uploadAdmin } from "@/lib/admin-client";
import { createPost, deletePost, fetchAllPostsAdmin, updatePost } from "@/lib/supabase-portfolio";
import type { Post, PostKind } from "@/types/portfolio";

interface Props {
  onMutate: () => Promise<void>;
}

interface Form {
  title: string;
  slug: string;
  excerpt: string;
  content_md: string;
  kind: PostKind;
  tags: string;
  cover_image_url: string;
  status: "draft" | "published";
  featured: boolean;
  published_at: string; // yyyy-mm-dd
}

const EMPTY: Form = {
  title: "",
  slug: "",
  excerpt: "",
  content_md: "",
  kind: "note",
  tags: "",
  cover_image_url: "",
  status: "draft",
  featured: false,
  published_at: "",
};

const input =
  "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-primary focus:border-accent focus:ring-1 focus:ring-accent";
const label = "block text-sm font-medium text-primary mb-1";

export default function PostManager({ onMutate }: Props) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setPosts(await fetchAllPostsAdmin());
      setError("");
    } catch (e) {
      // Most likely the posts table does not exist yet.
      setError(
        (e instanceof Error ? e.message : String(e)) +
          " — if the table is missing, run supabase-migrations/006-posts.sql in the Supabase SQL editor."
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const openNew = () => {
    setForm(EMPTY);
    setEditing("new");
  };

  const openEdit = (p: Post) => {
    setForm({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content_md: p.content_md,
      kind: p.kind,
      tags: p.tags.join(", "),
      cover_image_url: p.cover_image_url ?? "",
      status: p.status,
      featured: p.featured,
      published_at: p.published_at ? p.published_at.slice(0, 10) : "",
    });
    setEditing(p.id);
  };

  const save = async () => {
    if (!form.title.trim()) {
      alert("Add a title first.");
      return;
    }
    setSaving(true);
    try {
      // First publish stamps today's date unless one was chosen.
      const publishedAt =
        form.status === "published"
          ? form.published_at
            ? new Date(form.published_at).toISOString()
            : new Date().toISOString()
          : form.published_at
            ? new Date(form.published_at).toISOString()
            : null;

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        excerpt: form.excerpt.trim(),
        content_md: form.content_md,
        kind: form.kind,
        tags: form.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
        cover_image_url: form.cover_image_url || null,
        status: form.status,
        featured: form.featured,
        published_at: publishedAt,
      };
      if (editing === "new") await createPost(payload);
      else if (editing) await updatePost(editing, payload);
      await onMutate();
      await load();
      setEditing(null);
    } catch (e) {
      alert("Save failed: " + (e instanceof Error ? e.message : String(e)));
    }
    setSaving(false);
  };

  const remove = async (p: Post) => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try {
      await deletePost(p.id);
      await onMutate();
      await load();
    } catch (e) {
      alert("Delete failed: " + (e instanceof Error ? e.message : String(e)));
    }
  };

  const onCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      set("cover_image_url", await uploadAdmin(file, "post"));
    } catch (err) {
      alert("Upload failed: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  };

  if (editing) {
    return (
      <div className="space-y-5">
        <button onClick={() => setEditing(null)} className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary">
          <ArrowLeft size={16} /> Back to posts
        </button>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="post-title">Title</label>
            <input id="post-title" className={input} value={form.title} onChange={(e) => set("title", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="post-slug">Slug</label>
            <input id="post-slug" className={input} value={form.slug} placeholder={slugify(form.title) || "auto from title"} onChange={(e) => set("slug", e.target.value)} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={label} htmlFor="post-kind">Kind</label>
            <select id="post-kind" className={input} value={form.kind} onChange={(e) => set("kind", e.target.value as PostKind)}>
              {(Object.keys(POST_KINDS) as PostKind[]).map((k) => (
                <option key={k} value={k}>{POST_KINDS[k].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="post-status">Status</label>
            <select id="post-status" className={input} value={form.status} onChange={(e) => set("status", e.target.value as Form["status"])}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="post-date">Publish date</label>
            <input id="post-date" type="date" className={input} value={form.published_at} onChange={(e) => set("published_at", e.target.value)} />
          </div>
        </div>

        <div>
          <label className={label} htmlFor="post-excerpt">Excerpt (one or two sentences for lists and link previews)</label>
          <textarea id="post-excerpt" rows={2} className={cn(input, "resize-none")} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        </div>

        <div>
          <label className={label} htmlFor="post-tags">Tags (comma-separated)</label>
          <input id="post-tags" className={input} value={form.tags} placeholder="responsible-ai, guardrails, evals" onChange={(e) => set("tags", e.target.value)} />
        </div>

        <div>
          <span className={label}>Cover image (optional)</span>
          <div className="flex items-center gap-3">
            {form.cover_image_url && (
              <div className="relative h-16 w-28 overflow-hidden rounded-md border border-border">
                <Image src={form.cover_image_url} alt="" fill className="object-cover" sizes="112px" />
              </div>
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted hover:text-primary">
              <Upload size={14} /> Upload
              <input type="file" accept="image/*" className="hidden" onChange={onCover} />
            </label>
            {form.cover_image_url && (
              <button type="button" onClick={() => set("cover_image_url", "")} className="text-sm text-red-500 hover:underline">Remove</button>
            )}
          </div>
        </div>

        <div>
          <span className={label}>Body</span>
          <MarkdownEditor
            value={form.content_md}
            onChange={(v) => set("content_md", v)}
            uploadPrefix="post"
            placeholder={"## What I tried\n\nWrite in Markdown. Use the toolbar to add a flow diagram or a video."}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="rounded border-border" />
          <span className="text-sm text-primary">Featured</span>
        </label>

        <div className="flex gap-3 pt-2">
          <Button onClick={save} disabled={saving}>
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {form.status === "published" ? "Save and publish" : "Save draft"}
          </Button>
          <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-primary">Writing ({posts.length})</h2>
        <Button size="sm" onClick={openNew}>
          <Plus size={16} /> New post
        </Button>
      </div>

      {error && <p className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-accent" /></div>
      ) : posts.length === 0 && !error ? (
        <p className="py-12 text-center text-muted">No posts yet. Write your first note.</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {posts.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-primary">{p.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <Badge variant={p.status === "published" ? "accent" : "outline"}>{p.status}</Badge>
                  <span>{POST_KINDS[p.kind].label}</span>
                  {p.published_at && <span>{new Date(p.published_at).toLocaleDateString()}</span>}
                </p>
              </div>
              {p.status === "published" && (
                <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 text-muted hover:text-primary" aria-label={`Open ${p.title}`}>
                  <ExternalLink size={16} />
                </a>
              )}
              <button onClick={() => openEdit(p)} className="p-2 text-muted hover:text-primary" aria-label={`Edit ${p.title}`}>
                <Pencil size={16} />
              </button>
              <button onClick={() => remove(p)} className="p-2 text-muted hover:text-red-500" aria-label={`Delete ${p.title}`}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
