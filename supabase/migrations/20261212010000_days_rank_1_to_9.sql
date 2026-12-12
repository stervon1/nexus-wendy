-- Applied Dec 11, 2026 as days_rank_1_to_9. Same scale as Sterling's NEXUS Day Rank: 5 ordinary, 6+ good.
alter table public.days drop constraint if exists days_rank_check;
alter table public.days add constraint days_rank_check check (rank between 1 and 9);
