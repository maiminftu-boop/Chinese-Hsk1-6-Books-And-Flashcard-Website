-- Migration: one-time links for setting a new password
-- Run this in your Supabase Dashboard: SQL Editor -> New query -> Run
-- Safe to run more than once. It does not change or delete learner data.

create table if not exists public.password_resets (
  token_hash text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_password_resets_user_id on public.password_resets(user_id);

-- Only the website's server key may use this table.
alter table public.password_resets enable row level security;
revoke all on public.password_resets from anon, authenticated;
grant select, insert, update, delete on public.password_resets to service_role;

notify pgrst, 'reload schema';
