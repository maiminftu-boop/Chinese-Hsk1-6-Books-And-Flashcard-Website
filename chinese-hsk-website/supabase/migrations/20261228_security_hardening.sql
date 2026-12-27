-- Migration: shared rate limits, and contact messages only through the website
-- Run this in your Supabase Dashboard: SQL Editor -> New query -> Run
-- Safe to run more than once. It does not change or delete learner data.

create table if not exists public.rate_limits (
  key text primary key,
  hits integer not null default 1,
  reset_at timestamptz not null
);
create index if not exists idx_rate_limits_reset_at on public.rate_limits(reset_at);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
grant select, insert, update, delete on public.rate_limits to service_role;

-- Counts one attempt and returns false once the key is over its limit.
create or replace function public.hit_rate_limit(
  p_key text,
  p_max integer,
  p_seconds integer
) returns boolean
language plpgsql
set search_path = ''
as $$
declare
  current_hits integer;
begin
  if random() < 0.01 then
    delete from public.rate_limits where reset_at < now() - interval '1 day';
  end if;

  insert into public.rate_limits as r (key, hits, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    hits = case when r.reset_at <= now() then 1 else r.hits + 1 end,
    reset_at = case
      when r.reset_at <= now() then excluded.reset_at
      else r.reset_at
    end
  returning hits into current_hits;

  return current_hits <= p_max;
end;
$$;

revoke all on function public.hit_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer)
  to service_role;

-- The website saves contact messages with its server key, so visitors do not
-- need to write to the table themselves.
do $$
begin
  if to_regclass('public.contact_submissions') is not null then
    alter table public.contact_submissions enable row level security;
    drop policy if exists "Anon can insert contact submissions"
      on public.contact_submissions;
  end if;
end
$$;

-- Ask the API to notice the new function right away.
notify pgrst, 'reload schema';
