# NEXUS for Wendy

A basic NEXUS for Wendy (이경민): day tracking, Google Calendar, retrospection journal, scheduling. Status and roadmap live in Notion (project page 4336e0cef36381dea49cd00894dfe25a), not here. Keep this file short.

## What it is
- Static PWA in `docs/` (GitHub Pages serves main /docs at https://stervon1.github.io/nexus-wendy/) (vanilla JS, no build step). Ported from NEXUS for Mac (`~/Developer/cc-ios/web/public`): theme tokens (Paper, Midnight), cards, chips, task rows, rankColor, year heatmap, week strip, weekly review spread.
- Her devices: Galaxy Z Fold (Android Chrome, install to home screen) and a Mac. Under 720 px: one column + bottom tab bar (Fold cover). 720 px and up: sidebar + two panes (Fold unfolded, Mac).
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

## Galaxy / Fold features (v1.7)
- Layout tiers in docs/app.css: under 600 px one column + tab bar (cover screen); 600 to 899 px two panes + tab bar (Fold opened flat is about 690 to 760 px); 900 px and up sidebar + two panes (Mac).
- Half-open postures use the Viewport Segments API (Chrome 138+), at the end of app.css: `horizontal-viewport-segments: 2` (book) puts one pane per side of the crease and sheets on the right half; `vertical-viewport-segments: 2` (Flex mode) puts sheets on the bottom half. Flat = one segment, so these rules do nothing then. Not testable in desktop Chrome without DevTools device emulation; the rules were checked by applying them unconditionally at 750x830 and 832x750.
- Deep links all go through `handleOpen(q)` in app.js: `?open=checkin|rate|journal|task|plan|weekly|share`. Used by manifest `shortcuts`, reminder buttons (sw.js BUTTONS, two per reminder, Android's limit) and Share.
- Share from other apps: manifest `share_target` POSTs to `./share`; sw.js `takeShare` keeps the text in the `nw-share` cache (never sent to any server) and redirects to `?open=share`; the app reads it once and offers "Add as task" or "Save as journal note" (journal kind `free`).
- Manifest changes (shortcuts, share_target) reach an installed app only when Chrome refreshes the WebAPK: checked at most once a day on launch, installed after the app is closed, on Wi-Fi and charging. Reinstalling from Chrome applies them right away.
- Wendy uses Samsung Internet (the Galaxy default browser), not Chrome (Sterling, Dec 11). What is known for Samsung Internet: it installs web apps as WebAPKs and supports share_target for apps installed from it (an old install failure with share_target was fixed in v12.1.2.5); Samsung said in 2023 it ships Viewport Segments and Device Posture by default on Android. Not confirmed anywhere: manifest `shortcuts` (icon long-press), reminder action buttons, and how often it refreshes an installed app's manifest. Samsung has not published its Android Chromium base since 2024. Treat those three as "check on her phone". Reinstall = remove the icon, then add it again from Samsung Internet.
