-- ============================================
-- 006: Writing (blog / notes / experiments)
-- Run in Supabase Dashboard -> SQL Editor. Safe to re-run.
-- ============================================

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text not null default '',
  content_md text not null default '',
  kind text not null default 'note'
    check (kind in ('note', 'experiment', 'result', 'essay')),
  tags text[] not null default '{}',
  cover_image_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_status_published_at_idx
  on posts (status, published_at desc);

alter table posts enable row level security;

-- Visitors read published posts only. Writes (and reading drafts) go through
-- the admin API with the service-role key, which bypasses RLS.
drop policy if exists "Public can read published posts" on posts;
create policy "Public can read published posts"
  on posts for select using (status = 'published');

-- Default values for the new settings blocks (kept if already present).
insert into site_settings (key, value) values
  ('availability', '{"open": true, "text": "Open to full-time roles and freelance work"}'::jsonb),
  ('now', '{"heading": "What I''m studying now", "items": []}'::jsonb)
on conflict (key) do nothing;

-- The original seed stored the string "null" for resume_url; make it a real null.
update site_settings set value = 'null'::jsonb
  where key = 'resume_url' and value = '"null"'::jsonb;
