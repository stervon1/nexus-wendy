# NEXUS for Wendy

A basic NEXUS for Wendy: day tracking, Google Calendar, retrospection journal, scheduling. Status and roadmap live in Notion (project page 4336e0cef36381dea49cd00894dfe25a), not here. Keep this file short.

## What it is
- Static PWA in `docs/` (GitHub Pages serves main /docs at https://stervon1.github.io/nexus-wendy/) (vanilla JS, no build step). Ported from NEXUS for Mac (`~/Developer/cc-ios/web/public`): theme tokens (Paper, Midnight), cards, chips, task rows, rankColor, year heatmap, week strip, weekly review spread.
- Target devices: a foldable Android phone (install to home screen) and a desktop browser. Under 720 px: one column + bottom tab bar (Fold cover). 720 px and up: sidebar + two panes (Fold unfolded, Mac).
- English and Korean (`T.en` / `T.ko` in app.js). Every new string goes in both.

## Backend
- Supabase project `lfjewrxenlsvwoovjplx` (nexus-wendy, us-east-1). Never point this app at Sterling's NEXUS project (fbppuuywkchqvdkkqnuz).
- Tables: `settings`, `days` (unique user_id+day), `journal_entries`, `tasks`; RLS own rows only via `(select auth.uid())`. `private.google_tokens` for the v1.1 server-side Google refresh (service role only).
- Migrations in `supabase/migrations/`. Run security advisors after every schema change.

## Google Calendar
- Sign in with Google (Supabase Auth Google provider) asks for calendar.readonly + calendar.events; the provider token is kept in localStorage `nw.gtoken` for ~55 min. v1.1: edge function that stores the provider refresh token in private.google_tokens and mints access tokens.

## Run locally
`npx serve docs -l 4800` then http://localhost:4800 (add it to Supabase Auth redirect URLs).

## Conventions
No em dashes in UI copy. Light (Paper) is the default theme; pink accent default.
