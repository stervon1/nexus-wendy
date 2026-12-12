// send-reminders: web push for NEXUS for Wendy.
// Two callers:
//   1. pg_cron every 15 min (header x-cron-secret = vault "cron_secret"): morning check-in ping if yesterday
//      isn't rated, evening journal ping if today has no evening entry. Each at most once a day, only within
//      4 hours after the user's reminder time, in the user's own time zone.
//   2. The app's "Send a test" button (POST {"test": true} with the user's JWT): pings that user's devices now.
// VAPID keys and the cron secret live in Supabase Vault, read through public.get_secret (service role only).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const APP_URL = "https://stervon1.github.io/nexus-wendy/";
const WINDOW_MIN = 240;

const MSG: Record<string, Record<string, { title: string; body: string }>> = {
  checkin: { en: { title: "How was yesterday?", body: "Rate it 1 to 9. Takes 10 seconds." },
             ko: { title: "어제 어땠어요?", body: "1부터 9까지 점수 매겨 주세요. 10초면 돼요." } },
  journal: { en: { title: "Evening reflection", body: "A few lines about today?" },
             ko: { title: "저녁 회고", body: "오늘 하루, 몇 줄 남겨볼까요?" } },
  test:    { en: { title: "Reminders are on ✓", body: "This is how your reminders will look." },
             ko: { title: "알림이 켜졌어요 ✓", body: "알림은 이렇게 와요." } },
};

const cache: Record<string, string> = {};
async function secret(name: string) {
  if (cache[name]) return cache[name];
  const { data, error } = await sb.rpc("get_secret", { p_name: name });
  if (error || !data) throw new Error(`secret ${name} missing`);
  return (cache[name] = data as string);
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info" } });

function localNow(tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const hour = p.hour === "24" ? "00" : p.hour;
  return { date: `${p.year}-${p.month}-${p.day}`, min: Number(hour) * 60 + Number(p.minute) };
}
const minutes = (t: string | null) => (t ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)) : null);
const minusDay = (d: string) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
const inWindow = (now: number, at: number | null) => at != null && now >= at && now < at + WINDOW_MIN;

async function sendTo(userId: string, kind: string, lang: string) {
  const { data: subs } = await sb.from("push_subscriptions").select("*").eq("user_id", userId);
  const m = MSG[kind][lang === "ko" ? "ko" : "en"];
  let sent = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ ...m, url: APP_URL, tag: `nw-${kind}` }), { TTL: 6 * 3600 });
      sent++;
      await sb.from("push_subscriptions").update({ last_sent_at: new Date().toISOString() }).eq("id", s.id);
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from("push_subscriptions").delete().eq("id", s.id); // phone unsubscribed
      else console.error("push failed", code, String(e));
    }
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return json({ ok: true });
  try {
    webpush.setVapidDetails("mailto:sterling.evon@gmail.com", await secret("vapid_public"), await secret("vapid_private"));
    const body = await req.json().catch(() => ({}));

    if (body.test) {
      const jwt = req.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
      const { data: { user } } = await sb.auth.getUser(jwt);
      if (!user) return json({ error: "sign in first" }, 401);
      const { data: st } = await sb.from("settings").select("language").eq("user_id", user.id).maybeSingle();
      return json({ sent: await sendTo(user.id, "test", st?.language ?? "en") });
    }

    if (req.headers.get("x-cron-secret") !== (await secret("cron_secret"))) return json({ error: "forbidden" }, 403);
    const { data: rows, error } = await sb.from("settings")
      .select("user_id, language, timezone, checkin_reminder, journal_reminder, push_checkin, push_journal, last_checkin_push, last_journal_push")
      .or("push_checkin.eq.true,push_journal.eq.true");
    if (error) throw error;
    const log: unknown[] = [];
    for (const r of rows ?? []) {
      const { date, min } = localNow(r.timezone || "America/New_York");
      if (r.push_checkin && r.last_checkin_push !== date && inWindow(min, minutes(r.checkin_reminder))) {
        const { data: d } = await sb.from("days").select("rank").eq("user_id", r.user_id).eq("day", minusDay(date)).maybeSingle();
        const n = d?.rank != null ? 0 : await sendTo(r.user_id, "checkin", r.language);
        await sb.from("settings").update({ last_checkin_push: date }).eq("user_id", r.user_id);
        log.push({ kind: "checkin", date, skipped: d?.rank != null, sent: n });
      }
      if (r.push_journal && r.last_journal_push !== date && inWindow(min, minutes(r.journal_reminder))) {
        const { count } = await sb.from("journal_entries").select("id", { count: "exact", head: true }).eq("user_id", r.user_id).eq("day", date).eq("kind", "evening");
        const n = count ? 0 : await sendTo(r.user_id, "journal", r.language);
        await sb.from("settings").update({ last_journal_push: date }).eq("user_id", r.user_id);
        log.push({ kind: "journal", date, skipped: !!count, sent: n });
      }
    }
    return json({ users: rows?.length ?? 0, log });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
