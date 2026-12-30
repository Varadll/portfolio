-- ============================================================
-- Portfolio — complete schema for a NEW Supabase project.
-- Paste the whole file into Supabase → SQL Editor → Run.
-- Safe to run more than once.
--
-- This is supabase-setup.sql plus every migration (002–007) folded
-- into their final shape. Use it instead of those files on a fresh
-- project; the old files are kept for the existing project's history.
-- ============================================================

-- ── Tables ──────────────────────────────────────────────────────

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  tagline text not null default '',
  description_html text not null default '',
  tech_stack text[] default '{}',
  image_url text,
  gallery_urls text[] default '{}',
  live_url text,
  github_url text,
  featured boolean default false,
  sort_order integer default 0,
  status text default 'draft' check (status in ('draft', 'published')),
  completion_status text default 'completed'
    check (completion_status in ('completed', 'in_progress')),
  acknowledgement_html text,
  case_study_md text,
  demo_video_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists project_testimonials (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  client_name text not null,
  client_logo_url text,
  quote text not null,
  author text,
  author_role text,
  sort_order integer default 0,
  created_at timestamptz default now()
);
create index if not exists project_testimonials_project_idx
  on project_testimonials(project_id, sort_order);

create table if not exists experience (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null,
  location text,
  start_date date not null,
  end_date date,
  description_html text,
  tech_used text[] default '{}',
  type text default 'fulltime'
    check (type in ('fulltime', 'freelance', 'internship', 'contract')),
  sort_order integer default 0,
  created_at timestamptz default now()
);

create table if not exists education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  field text,
  start_year integer not null,
  end_year integer,
  description text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

create table if not exists certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuer text not null,
  issue_date date,
  credential_url text,
  badge_image_url text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  read boolean default false,
  created_at timestamptz default now()
);

create table if not exists site_settings (
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz default now()
);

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

-- ── Row Level Security ──────────────────────────────────────────
-- Visitors (anon key) read published content only. All writes go
-- through the admin API with the service-role key, which bypasses RLS.

alter table projects enable row level security;
alter table project_testimonials enable row level security;
alter table experience enable row level security;
alter table education enable row level security;
alter table certifications enable row level security;
alter table contact_messages enable row level security;
alter table site_settings enable row level security;
alter table posts enable row level security;

drop policy if exists "Public can read published projects" on projects;
create policy "Public can read published projects"
  on projects for select using (status = 'published');

drop policy if exists "Public can read project testimonials" on project_testimonials;
create policy "Public can read project testimonials"
  on project_testimonials for select using (true);

drop policy if exists "Public can read experience" on experience;
create policy "Public can read experience"
  on experience for select using (true);

drop policy if exists "Public can read education" on education;
create policy "Public can read education"
  on education for select using (true);

drop policy if exists "Public can read certifications" on certifications;
create policy "Public can read certifications"
  on certifications for select using (true);

drop policy if exists "Public can read site settings" on site_settings;
create policy "Public can read site settings"
  on site_settings for select using (true);

drop policy if exists "Public can read published posts" on posts;
create policy "Public can read published posts"
  on posts for select using (status = 'published');

-- Contact form inserts go through /api/contact (service role), so no
-- public INSERT policy is needed on contact_messages.

-- ── Storage ─────────────────────────────────────────────────────

insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read portfolio images" on storage.objects;
create policy "Public can read portfolio images"
  on storage.objects for select
  using (bucket_id = 'portfolio-images');

-- The signed-in admin uploads straight from the browser.
drop policy if exists "Authenticated users can upload portfolio images" on storage.objects;
create policy "Authenticated users can upload portfolio images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-images');

drop policy if exists "Authenticated users can update portfolio images" on storage.objects;
create policy "Authenticated users can update portfolio images"
  on storage.objects for update to authenticated
  using (bucket_id = 'portfolio-images')
  with check (bucket_id = 'portfolio-images');

-- ── Default settings (kept if already present) ─────────────────

insert into site_settings (key, value) values
  ('hero', '{"name": "Varad Kanade", "title": "Full Stack Developer", "tagline": "", "photo_url": null}'::jsonb),
  ('about', '{"bio_html": "", "specialties": []}'::jsonb),
  ('social_links', '{"linkedin": null, "github": null, "email": null, "twitter": null}'::jsonb),
  ('resume_url', 'null'::jsonb),
  ('availability', '{"open": true, "text": "Open to full-time roles and freelance work"}'::jsonb),
  ('now', '{"heading": "What I''m studying now", "items": []}'::jsonb)
on conflict (key) do nothing;
