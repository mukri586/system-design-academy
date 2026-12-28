# M9 — Learner accounts and progress sync

## Architecture
- Supabase Auth email magic links establish learner identity.
- Browser client uses only project URL and public anon key.
- PostgreSQL stores learner profile and per-feature progress JSON.
- Row-level security scopes every row to auth.uid().
- Supabase client persists and refreshes the browser session.

## Setup
1. Create/select a Supabase project.
2. Run docs/m9-supabase-migration.sql in Supabase SQL Editor.
3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in local environment and Vercel.
4. Add the deployed /account URL to Supabase Auth → URL Configuration → Redirect URLs.
5. Configure email provider and rate limits; test sign-in and sign-out.
Never put the Supabase service-role key in a NEXT_PUBLIC variable or browser code.

## Scope and limitations
Email-link sign-in, private display-name profile, cloud progress rows, and M8 challenge progress sync. Lesson completion and Studio documents remain local for a later release. Concurrent edits use last-write-wins, not conflict-free replication. No public profiles, leaderboard or analytics export.
