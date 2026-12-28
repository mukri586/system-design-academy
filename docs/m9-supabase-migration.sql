-- M9 learner profiles and cross-device progress. Run in Supabase SQL Editor.
create table if not exists public.learner_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=60),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.learner_progress (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 progress_key text not null check (char_length(progress_key) between 1 and 100),
 payload jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now(), unique(user_id,progress_key)
);
alter table public.learner_profiles enable row level security;
alter table public.learner_progress enable row level security;
drop policy if exists "Learners read own profile" on public.learner_profiles;
create policy "Learners read own profile" on public.learner_profiles for select to authenticated using(auth.uid()=id);
drop policy if exists "Learners insert own profile" on public.learner_profiles;
create policy "Learners insert own profile" on public.learner_profiles for insert to authenticated with check(auth.uid()=id);
drop policy if exists "Learners update own profile" on public.learner_profiles;
create policy "Learners update own profile" on public.learner_profiles for update to authenticated using(auth.uid()=id) with check(auth.uid()=id);
drop policy if exists "Learners read own progress" on public.learner_progress;
create policy "Learners read own progress" on public.learner_progress for select to authenticated using(auth.uid()=user_id);
drop policy if exists "Learners insert own progress" on public.learner_progress;
create policy "Learners insert own progress" on public.learner_progress for insert to authenticated with check(auth.uid()=user_id);
drop policy if exists "Learners update own progress" on public.learner_progress;
create policy "Learners update own progress" on public.learner_progress for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create index if not exists learner_progress_user_updated_idx on public.learner_progress(user_id,updated_at desc);
