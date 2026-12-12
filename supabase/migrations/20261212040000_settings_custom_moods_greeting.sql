-- Applied Dec 11, 2026 as settings_custom_moods_greeting.
alter table public.settings add column if not exists moods jsonb, add column if not exists greeting text;
