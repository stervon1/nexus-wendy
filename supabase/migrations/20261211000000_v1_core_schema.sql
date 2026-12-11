-- Applied Dec 10, 2026 to Supabase project lfjewrxenlsvwoovjplx (nexus-wendy) as v1_core_schema.
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create table public.settings (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  display_name text,
  language text not null default 'en' check (language in ('en','ko')),
  timezone text not null default 'America/New_York',
  checkin_reminder time default '09:00',
  journal_reminder time default '21:30',
  week_starts_on smallint not null default 1 check (week_starts_on between 0 and 6),
  calendars jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  day date not null,
  rank smallint check (rank between 1 and 10),
  mood text,
  energy smallint check (energy between 1 and 5),
  note text,
  tags text[] not null default '{}',
  logged_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day)
);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  day date not null,
  kind text not null default 'evening' check (kind in ('evening','weekly','free')),
  prompt text,
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index journal_entries_user_day on public.journal_entries (user_id, day desc);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  notes text,
  due_date date,
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  gcal_calendar_id text,
  gcal_event_id text,
  status text not null default 'open' check (status in ('open','done','dropped')),
  done_at timestamptz,
  sort_order double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (scheduled_end is null or scheduled_start is null or scheduled_end > scheduled_start)
);
create index tasks_user_status_due on public.tasks (user_id, status, due_date);

create trigger settings_updated before update on public.settings for each row execute function public.set_updated_at();
create trigger days_updated before update on public.days for each row execute function public.set_updated_at();
create trigger journal_updated before update on public.journal_entries for each row execute function public.set_updated_at();
create trigger tasks_updated before update on public.tasks for each row execute function public.set_updated_at();

alter table public.settings enable row level security;
alter table public.days enable row level security;
alter table public.journal_entries enable row level security;
alter table public.tasks enable row level security;

create policy own_settings on public.settings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_days on public.days for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_journal on public.journal_entries for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_tasks on public.tasks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create schema if not exists private;
revoke all on schema private from anon, authenticated;
create table private.google_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  google_email text,
  refresh_token text not null,
  access_token text,
  expires_at timestamptz,
  scopes text,
  updated_at timestamptz not null default now()
);
