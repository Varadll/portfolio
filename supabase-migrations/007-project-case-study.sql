-- ============================================
-- 007: Project case study (architecture write-up) + demo video
-- Run in Supabase Dashboard -> SQL Editor. Safe to re-run.
-- ============================================

-- Markdown, with ```mermaid blocks for architecture / flow diagrams.
alter table projects add column if not exists case_study_md text;

-- A demo clip: a YouTube or Loom link, or an .mp4/.webm uploaded to storage.
alter table projects add column if not exists demo_video_url text;
