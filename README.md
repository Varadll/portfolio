# Varad Kanade — portfolio

Next.js 16 (App Router) + Supabase + Tailwind v4, deployed on Netlify.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Hero, "Now" strip, selected work, latest writing, recent experience, contact |
| `/projects`, `/projects/[slug]` | All projects; each with demo video and a "How it works" case study (Markdown + Mermaid) |
| `/blog`, `/blog/[slug]` | Writing: notes, experiments, results, essays (Markdown, code highlighting, diagrams, video) |
| `/blog/rss.xml` | RSS feed |
| `/about` | Bio, experience, education, certifications |
| `/contact` | Contact form (saved to Supabase, optional email via Resend) |
| `/admin` | Admin panel (sign in at `/admin/login`) |

Press <kbd>⌘K</kbd> or <kbd>/</kbd> anywhere to search.

## Environment variables (Netlify → Site configuration → Environment variables)

| Name | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | server only, never expose |
| `ADMIN_EMAIL` / `NEXT_PUBLIC_ADMIN_EMAIL` | yes | the one account allowed into `/admin` |
| `NEXT_PUBLIC_SITE_URL` | recommended | e.g. `https://your-domain.com`; used for canonical links, sitemap, RSS, share images. Falls back to Netlify's `URL`. |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL` | optional | email me when someone uses the contact form |
| `CONTACT_FROM_EMAIL` | optional | a sender on a domain verified in Resend; defaults to Resend's test sender |

## Database

Run `supabase-setup.sql` once, then every file in `supabase-migrations/` in order
in the Supabase SQL editor. They are safe to re-run.

- `006-posts.sql`: the `posts` table for Writing, plus the `availability` and `now` settings.
- `007-project-case-study.sql`: `case_study_md` and `demo_video_url` on projects.

## Moving to a new Supabase project

1. Create a project at supabase.com with an email you control.
2. In its SQL editor, run **`supabase-new-project.sql`**: the whole schema in one file
   (use this instead of `supabase-setup.sql` + migrations on a fresh project).
3. Copy the content across. It only reads from the old project:

   ```bash
   OLD_SUPABASE_URL=https://OLD-REF.supabase.co \
   OLD_SUPABASE_KEY=old-anon-key \
   NEW_SUPABASE_URL=https://NEW-REF.supabase.co \
   NEW_SUPABASE_SERVICE_KEY=new-service-role-key \
   node scripts/copy-supabase.mjs
   ```

   Add `DRY_RUN=1` first to preview. With the old anon key, draft projects and contact
   messages aren't readable, so they aren't copied.
4. New project → Authentication → Users → **Add user** with your `ADMIN_EMAIL`.
5. In Netlify, update `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
   `SUPABASE_SERVICE_ROLE_KEY`, then redeploy.

## Writing posts and case studies

Posts and project case studies are Markdown. In the admin editor:

- **Flow diagram / Sequence** inserts a Mermaid diagram, for example:

  ````md
  ```mermaid
  flowchart LR
    U[User] --> API[API route] --> C{Redis cache}
    C -- miss --> LLM[LLM] --> E[RAGAS / DeepEval]
  ```
  ````

- **Upload** puts an image or an `.mp4`/`.webm` (max 50 MB on Supabase's free tier) into storage and inserts it.
- A YouTube or Loom link on its own line becomes an embedded player.
- **Preview** renders exactly what the public page will show.

## Caching

Public pages are static and served from Netlify's CDN. Saving anything in the admin
panel calls `/api/revalidate`, which marks every page stale so the next visitor gets
fresh content; pages also refresh once a day as a fallback.

## Develop

```bash
npm install
npm run dev
```
