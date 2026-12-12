-- Applied Dec 11, 2026 as settings_tutorial_done.
alter table public.settings add column if not exists tutorial_done_at timestamptz;
