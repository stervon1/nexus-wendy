-- Applied Dec 11, 2026 as push_reminders (+ vault secrets and cron job via SQL, below as comments).
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  last_sent_at timestamptz
);
alter table public.push_subscriptions enable row level security;
create policy own_push on public.push_subscriptions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create index push_subscriptions_user on public.push_subscriptions (user_id);

alter table public.settings
  add column if not exists push_checkin boolean not null default false,
  add column if not exists push_journal boolean not null default false,
  add column if not exists last_checkin_push date,
  add column if not exists last_journal_push date;

create or replace function public.get_secret(p_name text) returns text
language sql security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = p_name limit 1
$$;
revoke all on function public.get_secret(text) from public, anon, authenticated;
grant execute on function public.get_secret(text) to service_role;

-- Vault secrets (values not in git): vapid_public, vapid_private, cron_secret
--   select vault.create_secret('<value>', '<name>', '<description>');
-- Cron job:
--   select cron.schedule('nw-send-reminders', '*/15 * * * *', $job$
--     select net.http_post(url := 'https://lfjewrxenlsvwoovjplx.supabase.co/functions/v1/send-reminders',
--       headers := jsonb_build_object('Content-Type', 'application/json',
--         'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
--       body := '{}'::jsonb, timeout_milliseconds := 20000)
--   $job$);
