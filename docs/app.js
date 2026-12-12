// NEXUS for Wendy. A small NEXUS: day tracking, Google Calendar, retrospection journal, scheduling.
// Ported from NEXUS for Mac (cc-ios/web/public/app.js): rankColor, heatmap, week strip, task rows, toast, theme.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { CONFIG } from "./config.js";
const LOCAL = location.protocol === "http:" && /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|[\w-]+\.local)$/.test(location.hostname); // test login: Mac or home Wi-Fi only, never the hosted https site
const GOOGLE = !!CONFIG.google; // Google Calendar off until the OAuth client exists

const sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, { auth: { persistSession: true, detectSessionInUrl: true } });
const GCAL = "https://www.googleapis.com/calendar/v3";
const GSCOPES = "https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events";

// ---------- i18n ----------
const T = {
  en: {
    today: "Today", calendar: "Calendar", journal: "Journal", days: "Days", settings: "Settings",
    signin: "Sign in", google: "Continue with Google", email: "Email me a sign-in link", emailPh: "Username or email",
    linkSent: "Check your email for the link.", or: "or",
    password: "Password (8+ characters)", signInBtn: "Sign in", createAcct: "Create account", magicInstead: "Email me a link instead",
    confirmSent: "Account created. Confirm it from the email, then sign in here.", badLogin: "Wrong username or password.", newPw: "New password", changePw: "Change password", pwChanged: "Password changed.", account: "Account", shortPw: "Use at least 8 characters.",
    checkin: "Check-in", howWas: (d) => `How was ${d}?`, yesterday: "yesterday", mood: "Mood", note: "Note", notePh: "One line about the day",
    save: "Save", saved: "Saved", edit: "Edit", cancel: "Cancel", delete: "Delete", deleted: "Deleted",
    events: "Events", noEvents: "Nothing on the calendar.", connectCal: "Connect Google Calendar", reconnect: "Reconnect Google Calendar",
    calNote: "Samsung Calendar and Apple Calendar both show your Google calendars, so this covers all three.",
    tasks: "Tasks", noTasks: "No tasks. Nice.", addTask: "Add a task", add: "Add", overdue: "Overdue", due: "Due",
    schedule: "Schedule", scheduled: "On your calendar", date: "Date", start: "Start", minutes: "Minutes", unscheduled: "To schedule",
    evening: "Evening reflection", write: "Write", entries: "Entries", noEntries: "No entries yet.", newPrompt: "Another question",
    weekly: "Weekly review", lastWeek: "Last 7 days", nextWeek: "Next 7 days", avg: "Average", logged: "logged",
    weeklyPh: "What went well, what was hard, what to carry into next week", oneThing: "One thing for next week",
    year: "Year", recent: "Recent days", notRanked: "not ranked", goodDays: "good days (6+)",
    language: "Language", theme: "Theme", auto: "Auto", light: "Paper", dark: "Midnight", accent: "Accent",
    name: "Your name", signout: "Sign out", reminders: "Reminder times", checkinAt: "Check-in", journalAt: "Journal",
    tourNext: "Next", tourBack: "Back", tourSkip: "Skip", tourGo: "Let's go", showTour: "Show the tutorial again",
    sampleBanner: "Example data. Nothing you do here is saved.", sampleExit: "Exit examples", sampleSee: "See examples", sampleNote: "Example only, not saved.",
    tour: [
      ["Hi Wendy! 👋", "A quick tour, about 1 minute. I filled the app with example days so you can see how it looks once you've used it a while. They disappear when the tour ends. Tap Next, or Skip anytime."],
      ["Rate yesterday", "Every morning, give yesterday a score from 1 to 9. 5 is an ordinary day: higher was better, lower was harder. Then pick a mood and write one line. It takes 10 seconds and it's the heart of the app."],
      ["Today's tasks", "Add anything you need to do here. Tap the circle when it's done."],
      ["Plan your week", "Tap Schedule on a task to give it a day and time. Your next 8 days show up here."],
      ["Evening journal", "After 5 PM a question appears on Today. Write a few lines about your day, or tap Another question. Weekly review sums up your whole week."],
      ["Your year", "Every day you rate becomes a colored square. Tap any day to see or change it."],
      ["Insights", "Your averages, best days and moods. Patterns, like your best weekday, show up after about 3 weeks of check-ins."],
      ["Make it yours", "Turn on reminders, switch language, light or dark, and change your password here. Tip: in Chrome's menu (⋮) tap Add to Home screen so it opens like an app."],
      ["You're ready!", "Start by rating yesterday. 화이팅!"],
    ],
    remindNote: "Times are in your phone's time zone.", notif: "Reminders", notifOn: "Turn on reminders", notifOff: "Turn off on this device",
    notifTest: "Send a test", notifSent: "Sent. Check your notifications.", notifNone: "No device is signed up yet.",
    notifDenied: "Notifications are blocked. Allow them for this site in your browser settings, then try again.",
    notifUnsupported: "This browser can't get reminders. On a phone, add the app to your home screen and open it from there.",
    notifIos: "On iPhone: Share → Add to Home Screen, open NEXUS from there, then turn reminders on.",
    notifActive: "On for this device.", pushCheckin: "Morning: rate yesterday (skipped if you already did)", pushJournal: "Evening: journal (skipped if you already wrote)", calendars: "Calendars to show",
    hi: (n) => (n ? `Hi, ${n}` : "Hi"), tokenGone: "Calendar access expired. Reconnect to refresh it.",
    moods: ["Great", "Good", "Calm", "Tired", "Stressed", "Sad"],
    insights: "Insights", dailyIns: "Daily", weeklyIns: "This week", patterns: "Patterns", plan: "Plan",
    yRank: (r, a) => a == null ? `Yesterday was a ${r}.` : r > a ? `Yesterday was a ${r}, above your 30-day average of ${a}.` : r === a ? `Yesterday was a ${r}, right on your 30-day average.` : `Yesterday was a ${r}. Your 30-day average is ${a}.`,
    noY: "Yesterday isn't logged yet.", streak: (n) => `${n}-day check-in streak.`,
    taskLine: (n, o) => n ? `${n} task${n === 1 ? "" : "s"} today${o ? `, ${o} overdue` : ""}.` : `${o} overdue task${o === 1 ? "" : "s"}.`,
    agoMonth: "A month ago", agoYear: "A year ago",
    wkAvg: (a, p) => p == null ? `Average ${a} this week.` : `Average ${a} this week, ${a > p ? "up" : a < p ? "down" : "same as"} ${a === p ? "" : "from "}${p} the week before.`,
    goodOf: (g, n) => `${g} of ${n} logged days were good (6+).`, best: "Best day", low: "Hardest day",
    moodWk: "Moods this week", journaled: (n) => `Journaled ${n} of 7 evenings.`,
    tasksWk: (n, p) => `${n} task${n === 1 ? "" : "s"} done${p != null ? ` (${p} the week before)` : ""}.`,
    bestDow: (d, a) => `${d}s tend to be your best days (average ${a}).`,
    moodTop: (m, a) => `"${m}" days average ${a}, your highest-rated mood.`,
    jEffect: (w, o) => `Days you journal average ${w}; days you don't, ${o}.`,
    notYet: "Patterns show up after about 3 weeks of check-ins.", none: "Log a few days to see insights.",
    dows: ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    calOff: "Your schedule lives here. Calendar sync comes later.",
  },
  ko: {
    today: "오늘", calendar: "캘린더", journal: "일기", days: "하루", settings: "설정",
    signin: "로그인", google: "Google로 계속하기", email: "이메일로 로그인 링크 받기", emailPh: "아이디 또는 이메일",
    linkSent: "이메일에서 링크를 확인하세요.", or: "또는",
    password: "비밀번호 (8자 이상)", signInBtn: "로그인", createAcct: "계정 만들기", magicInstead: "대신 이메일 링크 받기",
    confirmSent: "계정이 만들어졌어요. 이메일에서 확인한 뒤 여기서 로그인하세요.", badLogin: "아이디나 비밀번호가 틀렸어요.", newPw: "새 비밀번호", changePw: "비밀번호 변경", pwChanged: "비밀번호가 변경됐어요.", account: "계정", shortPw: "8자 이상 입력하세요.",
    checkin: "체크인", howWas: (d) => `${d} 어땠어요?`, yesterday: "어제", mood: "기분", note: "메모", notePh: "오늘 하루를 한 줄로",
    save: "저장", saved: "저장됨", edit: "수정", cancel: "취소", delete: "삭제", deleted: "삭제됨",
    events: "일정", noEvents: "일정이 없어요.", connectCal: "Google 캘린더 연결", reconnect: "Google 캘린더 다시 연결",
    calNote: "삼성 캘린더와 Apple 캘린더 모두 Google 캘린더를 보여줘서, 이것 하나로 세 곳이 다 연결돼요.",
    tasks: "할 일", noTasks: "할 일이 없어요.", addTask: "할 일 추가", add: "추가", overdue: "지남", due: "마감",
    schedule: "일정 잡기", scheduled: "캘린더에 추가됨", date: "날짜", start: "시작", minutes: "분", unscheduled: "일정 잡을 것",
    evening: "저녁 회고", write: "쓰기", entries: "기록", noEntries: "아직 기록이 없어요.", newPrompt: "다른 질문",
    weekly: "주간 회고", lastWeek: "지난 7일", nextWeek: "다음 7일", avg: "평균", logged: "기록",
    weeklyPh: "잘된 것, 힘들었던 것, 다음 주에 가져갈 것", oneThing: "다음 주 한 가지",
    year: "올해", recent: "최근", notRanked: "기록 없음", goodDays: "좋은 날 (6+)",
    language: "언어", theme: "테마", auto: "자동", light: "페이퍼", dark: "미드나잇", accent: "강조색",
    name: "이름", signout: "로그아웃", reminders: "알림 시간", checkinAt: "체크인", journalAt: "일기",
    tourNext: "다음", tourBack: "이전", tourSkip: "건너뛰기", tourGo: "시작하기", showTour: "튜토리얼 다시 보기",
    sampleBanner: "예시 데이터예요. 여기서 한 건 저장되지 않아요.", sampleExit: "예시 나가기", sampleSee: "예시 보기", sampleNote: "예시라서 저장되지 않아요.",
    tour: [
      ["누나, 안녕하세요! 👋", "1분 정도 같이 둘러볼게요. 한동안 쓰면 어떻게 보이는지 볼 수 있게 예시 기록을 채워 놨어요. 튜토리얼이 끝나면 사라져요. 다음을 누르거나 언제든 건너뛰어도 돼요."],
      ["어제 점수 매기기", "매일 아침 어제 하루를 1부터 9까지 점수 매겨요. 5는 평범한 날이고, 높을수록 좋은 날, 낮을수록 힘든 날이에요. 그리고 기분 고르고 한 줄 쓰면 끝. 10초면 되고 이 앱의 핵심이에요."],
      ["오늘 할 일", "해야 할 일을 여기에 추가하세요. 끝나면 동그라미를 누르면 돼요."],
      ["한 주 계획", "할 일에서 \"일정 잡기\"를 누르면 날짜랑 시간을 정할 수 있어요. 앞으로 8일이 여기 보여요."],
      ["저녁 일기", "오후 5시 이후에 오늘 화면에 질문이 나와요. 하루에 대해 몇 줄 쓰거나 \"다른 질문\"을 눌러요. 주간 회고는 한 주를 정리해 줘요."],
      ["누나의 한 해", "점수 매긴 날은 색깔 칸이 돼요. 아무 날이나 누르면 보거나 고칠 수 있어요."],
      ["인사이트", "평균, 좋은 날, 기분을 보여줘요. 가장 좋은 요일 같은 패턴은 3주 정도 기록하면 나와요."],
      ["내 스타일로", "알림 켜기, 언어, 밝은/어두운 테마, 비밀번호 변경은 여기서 해요. 팁: Chrome 메뉴(⋮)에서 \"홈 화면에 추가\"를 누르면 앱처럼 열려요."],
      ["준비 끝!", "어제 점수부터 매겨볼까요? 화이팅!"],
    ],
    remindNote: "휴대폰 시간대 기준이에요.", notif: "알림", notifOn: "알림 켜기", notifOff: "이 기기에서 알림 끄기",
    notifTest: "테스트 알림 보내기", notifSent: "보냈어요. 알림을 확인해 보세요.", notifNone: "아직 등록된 기기가 없어요.",
    notifDenied: "알림이 차단돼 있어요. 브라우저 설정에서 이 사이트 알림을 허용한 뒤 다시 해 주세요.",
    notifUnsupported: "이 브라우저는 알림을 받을 수 없어요. 휴대폰에서는 앱을 홈 화면에 추가하고 거기서 열어 주세요.",
    notifIos: "아이폰: 공유 → 홈 화면에 추가, 거기서 NEXUS를 연 다음 알림을 켜세요.",
    notifActive: "이 기기에서 켜져 있어요.", pushCheckin: "아침: 어제 점수 매기기 (이미 했으면 안 와요)", pushJournal: "저녁: 일기 쓰기 (이미 썼으면 안 와요)", calendars: "표시할 캘린더",
    hi: (n) => (n ? `${n}님, 안녕하세요` : "안녕하세요"), tokenGone: "캘린더 접근이 만료됐어요. 다시 연결해 주세요.",
    moods: ["최고", "좋음", "평온", "피곤", "스트레스", "슬픔"],
    insights: "인사이트", dailyIns: "오늘", weeklyIns: "이번 주", patterns: "패턴", plan: "계획",
    yRank: (r, a) => a == null ? `어제는 ${r}점이었어요.` : r > a ? `어제는 ${r}점, 30일 평균 ${a}보다 높았어요.` : r === a ? `어제는 ${r}점, 30일 평균과 같아요.` : `어제는 ${r}점이었어요. 30일 평균은 ${a}예요.`,
    noY: "어제는 아직 기록하지 않았어요.", streak: (n) => `${n}일 연속 체크인.`,
    taskLine: (n, o) => n ? `오늘 할 일 ${n}개${o ? `, 지난 것 ${o}개` : ""}.` : `기한 지난 할 일 ${o}개.`,
    agoMonth: "한 달 전", agoYear: "일 년 전",
    wkAvg: (a, p) => p == null ? `이번 주 평균 ${a}.` : `이번 주 평균 ${a}, 지난주 ${p}${a > p ? "보다 올랐어요" : a < p ? "보다 내려갔어요" : "와 같아요"}.`,
    goodOf: (g, n) => `기록한 ${n}일 중 ${g}일이 좋은 날 (6+).`, best: "가장 좋은 날", low: "가장 힘든 날",
    moodWk: "이번 주 기분", journaled: (n) => `7일 중 ${n}일 일기 작성.`,
    tasksWk: (n, p) => `할 일 ${n}개 완료${p != null ? ` (지난주 ${p}개)` : ""}.`,
    bestDow: (d, a) => `${d}이 보통 가장 좋은 날이에요 (평균 ${a}).`,
    moodTop: (m, a) => `"${m}"인 날 평균 ${a}, 가장 높은 기분이에요.`,
    jEffect: (w, o) => `일기를 쓴 날 평균 ${w}, 안 쓴 날 ${o}.`,
    notYet: "체크인 약 3주 후에 패턴이 보여요.", none: "며칠 기록하면 인사이트가 보여요.",
    dows: ["", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"],
    calOff: "일정은 여기에서 관리해요. 캘린더 연동은 나중에 추가돼요.",
  },
};
const PROMPTS = {
  en: ["What made today feel like today?", "What are you grateful for right now?", "What drained you, and what refilled you?",
    "What did you learn about yourself today?", "What would you do differently?", "Who made your day better?",
    "What are you looking forward to tomorrow?", "What small win deserves credit?", "What is still on your mind?"],
  ko: ["오늘을 오늘답게 만든 건 뭐였어요?", "지금 감사한 건 뭐예요?", "무엇이 지치게 했고, 무엇이 힘이 됐어요?",
    "오늘 나에 대해 새로 안 건?", "다시 한다면 다르게 하고 싶은 건?", "누가 하루를 더 좋게 만들어 줬어요?",
    "내일 기대되는 건 뭐예요?", "칭찬받아야 할 작은 성공은?", "아직 마음에 남아 있는 건?"],
};
const MOOD_KEYS = ["great", "good", "calm", "tired", "stressed", "sad"];

// ---------- state ----------
const S = { view: "today", user: null, settings: null, days: [], journal: [], tasks: [], events: [], cals: [], promptIx: 0, loaded: false, ins: null, tour: null };
const lang = () => S.settings?.language || localStorage.getItem("nw.lang") || (navigator.language.startsWith("ko") ? "ko" : "en");
const t = (k, ...a) => { const v = T[lang()][k] ?? T.en[k]; return typeof v === "function" ? v(...a) : v; };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---------- dates (local, YYYY-MM-DD) ----------
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const loc = () => (lang() === "ko" ? "ko-KR" : "en-US");
const fmtDay = (s, o = { weekday: "short", month: "short", day: "numeric" }) => parse(s).toLocaleDateString(loc(), o);
const fmtTime = (d) => new Date(d).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit" });
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

// ---------- NEXUS ports ----------
function rankColor(r) {
  if (r == null) return "var(--faint)";
  if (r <= 3) return "var(--move)";
  if (r === 4) return "var(--amber)";
  if (r === 5) return "color-mix(in srgb, var(--blue) 45%, var(--faint))";
  if (r === 6) return "var(--blue)";
  if (r === 7) return "color-mix(in srgb, var(--accent) 70%, var(--blue))";
  if (r === 8) return "var(--accent)";
  return "var(--gold)";
}
const dayRow = (d) => S.days.find((x) => x.day === d);
const rankOn = (d) => dayRow(d)?.rank ?? null;
let toastTimer;
function toast(msg, err = false) {
  const el = $("#toast"); el.textContent = msg; el.className = "toast" + (err ? " err" : ""); el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 2600);
}
function applyTheme() {
  let th = localStorage.getItem("nw.theme") || "auto";
  if (th === "auto") th = matchMedia("(prefers-color-scheme: dark)").matches ? "midnight" : "paper";
  document.documentElement.dataset.theme = th;
  document.documentElement.dataset.accent = localStorage.getItem("nw.accent") || "pink";
  document.documentElement.lang = lang();
}

// ---------- data ----------
async function load() {
  const since = add(today(), -400);
  const [st, ds, js, ts] = await Promise.all([
    sb.from("settings").select("*").maybeSingle(),
    sb.from("days").select("*").gte("day", since).order("day", { ascending: false }),
    sb.from("journal_entries").select("*").order("day", { ascending: false }).order("created_at", { ascending: false }).limit(200),
    sb.from("tasks").select("*").neq("status", "dropped").order("sort_order").order("created_at"),
  ]);
  for (const r of [st, ds, js, ts]) if (r.error) throw r.error;
  S.settings = st.data;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (S.settings && tz && S.settings.timezone !== tz) { S.settings.timezone = tz; sb.from("settings").update({ timezone: tz }).eq("user_id", S.user.id).then(() => {}); }
  if (!S.settings) {
    const { data, error } = await sb.from("settings").insert({ language: lang(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }).select().single();
    if (error) throw error; S.settings = data;
  }
  S.days = ds.data; S.journal = js.data; S.tasks = ts.data; S.loaded = true;
  await pushState();
  if (!S.settings.tutorial_done_at && S.tour == null) { S.tour = 0; S.view = "today"; }
  S.promptIx = parse(today()).getDate() % PROMPTS.en.length;
  applyTheme();
  await loadInsights();
  if (GOOGLE) loadCalendar(); else render();
}
async function loadInsights() {
  if (S.sample) { S.ins = computeInsights(S.days, S.journal, S.tasks); return; }
  const { data, error } = await sb.rpc("insights", { p_today: today() });
  if (error) console.error(error); else S.ins = data;
}

// Google Calendar. The access token comes from the Google sign-in (Supabase passes it through once) and lasts about an hour.
// A server-side refresh (edge function + private.google_tokens) replaces this in v1.1.
const gtok = () => { try { const g = JSON.parse(localStorage.getItem("nw.gtoken")); return g && g.exp > Date.now() ? g.tok : null; } catch { return null; } };
async function gfetch(path, opts = {}) {
  const tok = gtok(); if (!tok) throw Object.assign(new Error("no token"), { gone: true });
  const r = await fetch(GCAL + path, { ...opts, headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json", ...(opts.headers || {}) } });
  if (r.status === 401) { localStorage.removeItem("nw.gtoken"); throw Object.assign(new Error("expired"), { gone: true }); }
  if (!r.ok) throw new Error(`Google ${r.status}`);
  return r.status === 204 ? null : r.json();
}
async function loadCalendar() {
  if (!gtok()) { S.events = null; render(); return; }
  try {
    const list = await gfetch("/users/me/calendarList");
    S.cals = list.items.map((c) => ({ id: c.id, name: c.summaryOverride || c.summary, color: c.backgroundColor, primary: !!c.primary, selected: !!c.selected }));
    const chosen = S.settings.calendars?.length ? S.settings.calendars : S.cals.filter((c) => c.primary || c.selected).map((c) => c.id);
    const tmin = parse(today()).toISOString(), tmax = parse(add(today(), 8)).toISOString();
    const all = await Promise.all(S.cals.filter((c) => chosen.includes(c.id)).map(async (c) => {
      const q = new URLSearchParams({ timeMin: tmin, timeMax: tmax, singleEvents: "true", orderBy: "startTime", maxResults: "100" });
      const r = await gfetch(`/calendars/${encodeURIComponent(c.id)}/events?${q}`);
      return r.items.filter((e) => e.status !== "cancelled").map((e) => ({
        id: e.id, cal: c.id, color: e.colorId ? null : c.color, title: e.summary || "(no title)",
        allDay: !!e.start.date, start: e.start.dateTime || e.start.date, end: e.end.dateTime || e.end.date,
        day: e.start.date || iso(new Date(e.start.dateTime)),
      }));
    }));
    S.events = all.flat().sort((a, b) => a.start.localeCompare(b.start));
  } catch (e) { S.events = null; if (e.gone) toast(t("tokenGone"), true); else console.error(e); }
  render();
}
function connectGoogle() {
  sb.auth.signInWithOAuth({ provider: "google", options: { scopes: GSCOPES, redirectTo: location.origin + location.pathname,
    queryParams: { access_type: "offline", prompt: "consent" } } });
}

async function saveDay(day, patch) {
  if (S.sample) { const old = dayRow(day) || { id: "sd-new-" + day, day }; S.days = [{ ...old, ...patch }, ...S.days.filter((x) => x.day !== day)].sort((a, b) => b.day.localeCompare(a.day)); return sampleRefresh(); }
  const { data, error } = await sb.from("days").upsert({ day, ...patch }, { onConflict: "user_id,day" }).select().single();
  if (error) return toast(error.message, true);
  S.days = [data, ...S.days.filter((d) => d.day !== day)].sort((a, b) => b.day.localeCompare(a.day));
  toast(t("saved")); loadInsights().then(render); render();
}
async function addTask(title, due_date = null) {
  if (S.sample) { S.tasks.push({ id: "st-new-" + Date.now(), title, due_date, status: "open", sort_order: 99 }); return sampleRefresh(); }
  const { data, error } = await sb.from("tasks").insert({ title, due_date, sort_order: Date.now() / 1e6 }).select().single();
  if (error) return toast(error.message, true);
  S.tasks.push(data); render();
}
async function patchTask(id, patch) {
  if (S.sample) { S.tasks = S.tasks.map((x) => (x.id === id ? { ...x, ...patch } : x)); return sampleRefresh(); }
  const { data, error } = await sb.from("tasks").update(patch).eq("id", id).select().single();
  if (error) return toast(error.message, true);
  S.tasks = S.tasks.map((x) => (x.id === id ? data : x)); render(); loadInsights().then(render);
}
async function scheduleTask(id, date, time, minutes) {
  const task = S.tasks.find((x) => x.id === id);
  const start = new Date(`${date}T${time}`), end = new Date(start.getTime() + minutes * 60000);
  let ev = null;
  if (GOOGLE && gtok()) {
    try {
      ev = await gfetch("/calendars/primary/events", { method: "POST", body: JSON.stringify({
        summary: task.title, description: task.notes || "", start: { dateTime: start.toISOString() }, end: { dateTime: end.toISOString() } }) });
    } catch (e) { toast(e.gone ? t("tokenGone") : e.message, true); }
  }
  await patchTask(id, { scheduled_start: start.toISOString(), scheduled_end: end.toISOString(), due_date: date,
    gcal_calendar_id: ev ? "primary" : null, gcal_event_id: ev?.id ?? null });
  closeSheet(); toast(t("scheduled")); if (ev) loadCalendar();
}
async function saveJournal(row) {
  if (S.sample) { const j = { ...row, id: row.id || "sj-new-" + Date.now(), created_at: new Date().toISOString() }; S.journal = [j, ...S.journal.filter((x) => x.id !== j.id)]; closeSheet(); return sampleRefresh(); }
  const q = row.id ? sb.from("journal_entries").update({ body: row.body, prompt: row.prompt }).eq("id", row.id)
    : sb.from("journal_entries").insert({ day: row.day, kind: row.kind, prompt: row.prompt, body: row.body });
  const { data, error } = await q.select().single();
  if (error) return toast(error.message, true);
  S.journal = [data, ...S.journal.filter((j) => j.id !== data.id)].sort((a, b) => b.day.localeCompare(a.day) || b.created_at.localeCompare(a.created_at));
  closeSheet(); toast(t("saved")); render();
}
async function saveSettings(patch) {
  const { data, error } = await sb.from("settings").update(patch).eq("user_id", S.user.id).select().single();
  if (error) return toast(error.message, true);
  S.settings = data; localStorage.setItem("nw.lang", data.language); applyTheme(); render();
}

// ---------- views ----------
const VIEWS = [["today", "☀︎"], ["calendar", "▦"], ["journal", "✎"], ["days", "◼︎"], ["insights", "✦"], ["settings", "⚙︎"]];
function nav() {
  const b = (cls) => VIEWS.map(([v, ic]) => `<button class="${S.view === v ? "on" : ""}" data-act="go" data-v="${v}"><span class="ic">${ic}</span><span>${t(v === "calendar" && !GOOGLE ? "plan" : v)}</span></button>`).join("");
  $("#nav").innerHTML = b(); $("#tabbar").innerHTML = b();
}
function render() {
  if (!S.user) return;
  if (!S.loaded) { $("#main").innerHTML = `<div class="loading">…</div>`; return; }
  nav();
  setTimeout(drawTour, 0);
  const bar = S.sample ? `<div class="samplebar"><span>${t("sampleBanner")}</span>${S.tour == null ? `<button class="btn small" data-act="sampleExit">${t("sampleExit")}</button>` : ""}</div>` : "";
  $("#main").innerHTML = `<div class="page">${bar}${({ today: vToday, insights: vInsights, calendar: vCalendar, journal: vJournal, days: vDays, settings: vSettings })[S.view]()}</div>`;
}

function rankPicker(day, sel) {
  return `<div class="spread small muted" style="margin-bottom:4px"><span>1 ${lang() === "ko" ? "힘든 날" : "hard day"}</span><span>5 ${lang() === "ko" ? "평범" : "ordinary"}</span><span>9 ${lang() === "ko" ? "최고의 날" : "best day"}</span></div><div class="ranks">${Array.from({ length: 9 }, (_, i) => i + 1).map((r) =>
    `<button class="${sel === r ? "on" : ""}" style="${sel === r ? `background:${rankColor(r)}` : ""}" data-act="rank" data-day="${day}" data-r="${r}">${r}</button>`).join("")}</div>`;
}
function moodChips(day, sel) {
  return `<div class="chips">${MOOD_KEYS.map((m, i) => `<button class="chip ${sel === m ? "on" : ""}" data-act="mood" data-day="${day}" data-m="${m}">${t("moods")[i]}</button>`).join("")}</div>`;
}
function checkinCard(day, label) {
  const row = dayRow(day);
  return `<section class="card stack"><h2>${t("checkin")} <span class="muted small" style="text-transform:none;letter-spacing:0">${fmtDay(day)}</span></h2>
    <div class="prompt">${t("howWas", label)}</div>
    ${rankPicker(day, row?.rank)}
    <label class="f">${t("mood")}${moodChips(day, row?.mood)}</label>
    <div class="addrow"><input type="text" id="note-${day}" placeholder="${t("notePh")}" value="${esc(row?.note)}"><button class="btn" data-act="note" data-day="${day}">${t("save")}</button></div>
  </section>`;
}
function eventsFor(day) { return (S.events || []).filter((e) => e.day === day); }
function eventsCard(days, title) {
  if (!GOOGLE) return scheduleCard(days, title);
  if (S.events === null) return `<section class="card stack"><h2>${title}</h2><button class="btn ghost" data-act="google">${localStorage.getItem("nw.gtoken") ? t("reconnect") : t("connectCal")}</button><div class="small muted">${t("calNote")}</div></section>`;
  const blocks = days.map((d) => {
    const evs = eventsFor(d);
    const sched = S.tasks.filter((x) => x.status === "open" && x.scheduled_start && !x.gcal_event_id && iso(new Date(x.scheduled_start)) === d);
    if (days.length > 1 && !evs.length && !sched.length) return "";
    return (days.length > 1 ? `<div class="dayh">${d === today() ? t("today") : fmtDay(d)}</div>` : "") +
      ([...evs.map((e) => `<div class="ev"><span class="t">${e.allDay ? "·" : fmtTime(e.start)}</span><span class="bar" style="background:${e.color || "var(--blue)"}"></span><span class="title">${esc(e.title)}</span></div>`),
        ...sched.map((x) => `<div class="ev"><span class="t">${fmtTime(x.scheduled_start)}</span><span class="bar" style="background:var(--accent)"></span><span class="title">${esc(x.title)}</span></div>`)].join("")
        || `<div class="empty">${t("noEvents")}</div>`);
  }).join("");
  return `<section class="card"><h2>${title}</h2>${blocks || `<div class="empty">${t("noEvents")}</div>`}</section>`;
}
function scheduleCard(days, title) {
  const blocks = days.map((d) => {
    const xs = S.tasks.filter((x) => x.status === "open" && x.scheduled_start && iso(new Date(x.scheduled_start)) === d).sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));
    if (days.length > 1 && !xs.length) return "";
    return (days.length > 1 ? `<div class="dayh">${d === today() ? t("today") : fmtDay(d)}</div>` : "") +
      (xs.map((x) => `<div class="ev"><span class="t">${fmtTime(x.scheduled_start)}</span><span class="bar" style="background:var(--accent)"></span><span class="title">${esc(x.title)}${x.scheduled_end ? ` <span class="muted small">${fmtTime(x.scheduled_end)}</span>` : ""}</span></div>`).join("") || `<div class="empty">${t("noEvents")}</div>`);
  }).join("");
  return `<section class="card"><h2>${title}</h2>${blocks || `<div class="empty">${t("noEvents")}</div>`}${days.length > 1 ? `<div class="small muted" style="margin-top:8px">${t("calOff")}</div>` : ""}</section>`;
}
function taskRow(x) {
  const late = x.due_date && x.due_date < today();
  const when = x.scheduled_start ? `${fmtDay(iso(new Date(x.scheduled_start)), { month: "short", day: "numeric" })} ${fmtTime(x.scheduled_start)}`
    : x.due_date ? `${late ? t("overdue") : t("due")} ${fmtDay(x.due_date, { month: "short", day: "numeric" })}` : "";
  return `<div class="item ${x.status === "done" ? "done" : ""}"><button class="check" data-act="toggle" data-id="${x.id}" aria-label="done"></button>
    <div><div class="title">${esc(x.title)}</div>${when ? `<div class="meta" style="${late && !x.scheduled_start ? "color:var(--move)" : ""}">${when}</div>` : ""}</div>
    ${x.status === "open" && !x.scheduled_start ? `<button class="btn ghost small" data-act="sched" data-id="${x.id}">${t("schedule")}</button>` : "<span></span>"}</div>`;
}
function tasksCard(filter, title) {
  const doneToday = S.tasks.filter((x) => x.status === "done" && x.done_at && iso(new Date(x.done_at)) === today());
  const open = S.tasks.filter((x) => x.status === "open" && filter(x));
  return `<section class="card"><h2>${title}</h2><div class="list">${[...open, ...doneToday].map(taskRow).join("") || `<div class="empty">${t("noTasks")}</div>`}</div>
    <div class="addrow"><input type="text" id="newTask" placeholder="${t("addTask")}"><button class="btn" data-act="addTask">${t("add")}</button></div></section>`;
}
function journalPrompt() {
  const p = PROMPTS[lang()][S.promptIx % PROMPTS.en.length];
  const done = S.journal.find((j) => j.day === today() && j.kind === "evening");
  return `<section class="card stack"><h2>${t("evening")}${done ? ` <span class="small" style="color:var(--accent);text-transform:none">${t("saved")}</span>` : ""}</h2>
    <div class="prompt">${esc(done?.prompt || p)}</div>
    ${done ? `<div class="entry"><div class="body">${esc(done.body)}</div></div><button class="btn ghost small" data-act="openEntry" data-id="${done.id}">${t("edit")}</button>`
      : `<div class="row"><button class="btn" data-act="write" data-kind="evening">${t("write")}</button><button class="link" data-act="nextPrompt">${t("newPrompt")}</button></div>`}</section>`;
}
function vToday() {
  const y = add(today(), -1), hour = new Date().getHours();
  const hi = `<div class="head"><h1>${t("hi", S.settings.display_name)}</h1><div class="sub">${parse(today()).toLocaleDateString(loc(), { weekday: "long", month: "long", day: "numeric" })}</div></div>`;
  const left = [rankOn(y) == null ? checkinCard(y, t("yesterday")) : "", eventsCard([today()], t(GOOGLE ? "events" : "plan")),
    tasksCard((x) => !x.due_date || x.due_date <= today() || (x.scheduled_start && iso(new Date(x.scheduled_start)) === today()), t("tasks"))].join("");
  const right = [S.ins?.daily?.n_all ? `<section class="card"><h2>${t("insights")} <button class="link small" data-act="go" data-v="insights" style="text-transform:none;letter-spacing:0">${t("weeklyIns")} ›</button></h2><div class="stack">${dailyInsights()}</div></section>` : "", hour >= 17 ? journalPrompt() : "", weekStrip(), hour < 17 ? journalPrompt() : ""].join("");
  return hi + `<div class="panes"><div class="col">${left}</div><div class="col">${right}</div></div>`;
}
function weekStrip() {
  const ds = Array.from({ length: 7 }, (_, i) => add(today(), i - 7));
  const rs = ds.map(rankOn).filter((r) => r != null);
  return `<section class="card"><h2>${t("lastWeek")} <span class="muted small" style="text-transform:none;letter-spacing:0">${t("avg")} ${rs.length ? mean(rs).toFixed(1) : "–"}</span></h2>
    <div class="week">${ds.map((d) => { const r = rankOn(d); return `<div class="wday" data-act="day" data-day="${d}" style="${r != null ? `border-color:${rankColor(r)}` : ""}"><div class="d">${fmtDay(d, { weekday: "short" })}</div><div class="v" style="color:${r != null ? rankColor(r) : "var(--muted)"}">${r ?? "·"}</div></div>`; }).join("")}</div></section>`;
}
const insLine = (txt, color) => `<div class="insl"${color ? ` style="border-color:${color}"` : ""}>${txt}</div>`;
const moodName = (m) => t("moods")[MOOD_KEYS.indexOf(m)] ?? m;
function dailyInsights() {
  const D = S.ins?.daily; if (!D) return "";
  const out = [];
  if (D.yesterday) out.push(insLine(esc(t("yRank", D.yesterday.rank, D.n30 >= 5 ? +D.avg30 : null)), rankColor(D.yesterday.rank)));
  else if (D.n_all) out.push(insLine(t("noY")));
  if (D.streak >= 2) out.push(insLine(t("streak", D.streak), "var(--accent)"));
  if (D.tasks_today || D.overdue) out.push(insLine(t("taskLine", D.tasks_today, D.overdue)));
  for (const o of D.on_this_day || []) {
    const lbl = o.day === add(today(), -365) || o.day.slice(5) === today().slice(5) ? t("agoYear") : t("agoMonth");
    out.push(insLine(`<b>${lbl}</b> · <b style="color:${rankColor(o.rank)}">${o.rank}</b>${o.note ? ` ${esc(o.note)}` : ""}`, rankColor(o.rank)));
  }
  return out.join("") || `<div class="empty">${t("none")}</div>`;
}
function weeklyInsights() {
  const W = S.ins?.weekly; if (!W || !W.n) return `<div class="empty">${t("none")}</div>`;
  const out = [insLine(t("wkAvg", +W.avg, W.prev_n >= 3 ? +W.prev_avg : null)), insLine(t("goodOf", W.good_days, W.n), "var(--accent)")];
  if (W.best && W.n >= 2) out.push(insLine(`<b>${t("best")}</b> · ${fmtDay(W.best.day)} · <b style="color:${rankColor(W.best.rank)}">${W.best.rank}</b>${W.best.note ? ` ${esc(W.best.note)}` : ""}`, rankColor(W.best.rank)));
  if (W.low && W.n >= 3 && W.low.day !== W.best?.day && W.low.rank < W.best.rank) out.push(insLine(`<b>${t("low")}</b> · ${fmtDay(W.low.day)} · <b style="color:${rankColor(W.low.rank)}">${W.low.rank}</b>${W.low.note ? ` ${esc(W.low.note)}` : ""}`, rankColor(W.low.rank)));
  if (W.moods) out.push(insLine(`<b>${t("moodWk")}</b> · ${Object.entries(W.moods).sort((a, b) => b[1] - a[1]).map(([m, n]) => `${moodName(m)} ${n}`).join(", ")}`));
  out.push(insLine(t("journaled", W.journal_days ?? 0)));
  if (W.tasks_done || W.tasks_done_prev) out.push(insLine(t("tasksWk", W.tasks_done, W.tasks_done_prev || null)));
  return out.join("");
}
function patternInsights() {
  const P = S.ins?.patterns; if (!P) return "";
  const out = [];
  if ((P.weekday || []).length >= 4) { const b = [...P.weekday].sort((a, c) => c.avg - a.avg)[0]; out.push(insLine(t("bestDow", t("dows")[b.dow], b.avg), rankColor(Math.round(b.avg)))); }
  if ((P.mood || []).length >= 2) out.push(insLine(t("moodTop", moodName(P.mood[0].mood), P.mood[0].avg), rankColor(Math.round(P.mood[0].avg))));
  const j = P.journal; if (j && j.n_with >= 5 && j.n_without >= 5 && Math.abs(j.with - j.without) >= 0.3) out.push(insLine(t("jEffect", j.with, j.without)));
  return out.join("") || `<div class="empty">${t("notYet")}</div>`;
}
function vInsights() {
  return `<div class="head"><h1>${t("insights")}</h1></div><div class="panes"><div class="col">
    <section class="card"><h2>${t("dailyIns")}</h2><div class="stack">${dailyInsights()}</div></section>
    <section class="card"><h2>${t("patterns")}</h2><div class="stack">${patternInsights()}</div></section></div>
    <div class="col"><section class="card"><h2>${t("weeklyIns")}</h2><div class="stack">${weeklyInsights()}</div></section>${weekStrip()}</div></div>`;
}
function vCalendar() {
  const ds = Array.from({ length: 8 }, (_, i) => add(today(), i));
  return `<div class="head"><h1>${t(GOOGLE ? "calendar" : "plan")}</h1></div><div class="panes"><div class="col">${eventsCard(ds, t("nextWeek"))}</div>
    <div class="col">${tasksCard((x) => !x.scheduled_start, t("unscheduled"))}${tasksCard((x) => !!x.scheduled_start && iso(new Date(x.scheduled_start)) >= today(), t("scheduled"))}</div></div>`;
}
function vJournal() {
  const ents = S.journal.filter((j) => j.kind !== "weekly");
  return `<div class="head spread"><h1>${t("journal")}</h1><button class="btn ghost" data-act="weekly">${t("weekly")}</button></div>
    <div class="panes"><div class="col">${journalPrompt()}</div>
    <div class="col"><section class="card"><h2>${t("entries")}</h2>${S.journal.map((j) => `<div class="entry" data-act="openEntry" data-id="${j.id}" style="cursor:pointer">
      <div class="spread small muted"><span>${fmtDay(j.day)}${j.kind === "weekly" ? ` · ${t("weekly")}` : ""}</span><b style="color:${rankColor(rankOn(j.day))}">${rankOn(j.day) ?? ""}</b></div>
      ${j.prompt ? `<div class="small" style="font-weight:600">${esc(j.prompt)}</div>` : ""}<div class="body">${esc(j.body.length > 280 ? j.body.slice(0, 280) + "…" : j.body)}</div></div>`).join("") || `<div class="empty">${t("noEntries")}</div>`}</section></div></div>`;
}
function heatmap(year) {
  const start = `${year}-01-01`, lead = parse(start).getDay(); let cells = "";
  for (let i = 0; i < lead; i++) cells += `<i style="visibility:hidden"></i>`;
  for (let d = start; d.startsWith(String(year)); d = add(d, 1)) {
    const r = rankOn(d); cells += `<i data-act="day" data-day="${d}" style="background:${d > today() ? "transparent" : rankColor(r)}" title="${fmtDay(d)}: ${r ?? t("notRanked")}"></i>`;
  }
  return `<div class="heat">${cells}</div>`;
}
function vDays() {
  const yr = new Date().getFullYear(), rs = S.days.filter((d) => d.day.startsWith(String(yr)) && d.rank != null).map((d) => d.rank);
  return `<div class="head"><h1>${t("days")}</h1></div><div class="panes"><div class="col">
    <section class="card"><h2>${t("year")} ${yr}</h2>${heatmap(yr)}<div class="spread small muted" style="margin-top:8px"><span>${t("avg")} ${rs.length ? mean(rs).toFixed(1) : "–"} · ${rs.filter((r) => r >= 6).length} ${t("goodDays")}</span>
    <span class="legend">1 ${[1, 4, 5, 6, 7, 8, 9].map((r) => `<i style="background:${rankColor(r)}"></i>`).join("")} 9</span></div></section>
    ${checkinCard(today(), lang() === "ko" ? "오늘" : "today")}</div>
    <div class="col"><section class="card"><h2>${t("recent")}</h2><div class="list">${S.days.slice(0, 30).map((d) => `<div class="item" style="grid-template-columns:96px 1fr auto;cursor:pointer" data-act="day" data-day="${d.day}">
      <span class="muted small">${fmtDay(d.day)}</span><span>${esc(d.note || "")}${d.mood ? ` <span class="muted small">· ${t("moods")[MOOD_KEYS.indexOf(d.mood)] ?? ""}</span>` : ""}</span><b style="color:${rankColor(d.rank)}">${d.rank ?? ""}</b></div>`).join("") || `<div class="empty">${t("notRanked")}</div>`}</div></section></div></div>`;
}
function vSettings() {
  const st = S.settings, th = localStorage.getItem("nw.theme") || "auto", ac = localStorage.getItem("nw.accent") || "pink";
  const chosen = st.calendars?.length ? st.calendars : S.cals.filter((c) => c.primary || c.selected).map((c) => c.id);
  return `<div class="head"><h1>${t("settings")}</h1></div><div class="panes"><div class="col"><section class="card stack">
    <label class="f">${t("name")}<input type="text" id="setName" value="${esc(st.display_name)}" placeholder="Wendy"></label>
    <label class="f">${t("language")}<div class="chips">${[["en", "English"], ["ko", "한국어"]].map(([v, l]) => `<button class="chip ${st.language === v ? "on" : ""}" data-act="lang" data-v="${v}">${l}</button>`).join("")}</div></label>
    <label class="f">${t("theme")}<div class="chips">${[["auto", t("auto")], ["paper", t("light")], ["midnight", t("dark")]].map(([v, l]) => `<button class="chip ${th === v ? "on" : ""}" data-act="theme" data-v="${v}">${l}</button>`).join("")}</div></label>
    <label class="f">${t("accent")}<div class="chips">${[["pink", "●"], ["mint", "●"]].map(([v, l]) => `<button class="chip ${ac === v ? "on" : ""}" data-act="accent" data-v="${v}" style="color:${v === "pink" ? "#D2557A" : "#0C9469"}">${l}</button>`).join("")}</div></label>
    <button class="btn" data-act="saveSettings">${t("save")}</button></section></div>
    <div class="col">${notifCard()}${GOOGLE ? `<section class="card stack"><h2>${t("calendar")}</h2>
      ${S.cals.length ? `<label class="f">${t("calendars")}<div class="stack">${S.cals.map((c) => `<label class="row small" style="color:var(--text);font-weight:500"><input type="checkbox" data-cal="${esc(c.id)}" ${chosen.includes(c.id) ? "checked" : ""}><span style="width:10px;height:10px;border-radius:3px;background:${c.color}"></span>${esc(c.name)}</label>`).join("")}</div></label>` : ""}
      <button class="btn ghost" data-act="google">${S.cals.length ? t("reconnect") : t("connectCal")}</button><div class="small muted">${t("calNote")}</div></section>` : ""}
    <section class="card stack"><h2>${t("account")}</h2><div class="small muted">${esc(S.user.user_metadata?.username || S.user.email)}</div>
      <div class="addrow"><input type="password" id="newPw" placeholder="${t("newPw")}" autocomplete="new-password"><button class="btn ghost" data-act="changePw">${t("changePw")}</button></div>
      <button class="btn ghost" data-act="replayTour">${t("showTour")}</button>
      <button class="btn ghost" data-act="sampleSee">${t("sampleSee")}</button>
      <button class="btn ghost" data-act="signout">${t("signout")}</button></section></div></div>`;
}

// ---------- push reminders ----------
const PUSH_OK = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent), STANDALONE = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
S.pushSub = null;
const b64u = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4), b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
async function pushState() {
  if (!PUSH_OK) return;
  try { const reg = await navigator.serviceWorker.getRegistration(); S.pushSub = reg ? await reg.pushManager.getSubscription() : null; } catch { S.pushSub = null; } // getRegistration never hangs
}
async function enablePush() {
  if (!PUSH_OK) return toast(t(IOS && !STANDALONE ? "notifIos" : "notifUnsupported"), true);
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return toast(t("notifDenied"), true);
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(CONFIG.vapidPublic) }));
  const k = sub.toJSON().keys;
  const { error } = await sb.from("push_subscriptions").upsert({ endpoint: sub.endpoint, p256dh: k.p256dh, auth: k.auth, user_agent: navigator.userAgent.slice(0, 200) }, { onConflict: "endpoint" });
  if (error) return toast(error.message, true);
  S.pushSub = sub;
  await saveSettings({ push_checkin: true, push_journal: true });
  testPush();
}
async function disablePush() {
  if (S.pushSub) { await sb.from("push_subscriptions").delete().eq("endpoint", S.pushSub.endpoint); await S.pushSub.unsubscribe().catch(() => {}); }
  S.pushSub = null;
  const { count } = await sb.from("push_subscriptions").select("id", { count: "exact", head: true });
  if (!count) await saveSettings({ push_checkin: false, push_journal: false }); else render();
}
async function testPush() {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${CONFIG.supabaseUrl}/functions/v1/send-reminders`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}`, apikey: CONFIG.supabaseKey }, body: JSON.stringify({ test: true }) });
  const j = await r.json().catch(() => ({}));
  toast(j.sent ? t("notifSent") : j.error || t("notifNone"), !j.sent);
}
function notifCard() {
  const st = S.settings, on = !!S.pushSub;
  return `<section class="card stack"><h2>${t("notif")}</h2>
    ${on ? `<div class="small" style="color:var(--accent);font-weight:600">${t("notifActive")}</div>
      <label class="row small" style="font-weight:500"><input type="checkbox" data-act="pushFlag" data-k="push_checkin" ${st.push_checkin ? "checked" : ""}>${t("pushCheckin")}</label>
      <label class="row small" style="font-weight:500"><input type="checkbox" data-act="pushFlag" data-k="push_journal" ${st.push_journal ? "checked" : ""}>${t("pushJournal")}</label>
      <div class="row"><button class="btn ghost small" data-act="pushTest">${t("notifTest")}</button><button class="btn ghost small" data-act="pushOff">${t("notifOff")}</button></div>`
    : `<button class="btn" data-act="pushOn">${t("notifOn")}</button>${IOS && !STANDALONE ? `<div class="small muted">${t("notifIos")}</div>` : ""}`}
    <div class="row"><span class="small">${t("checkinAt")}</span><input type="time" id="setCk" value="${(st.checkin_reminder || "").slice(0, 5)}" style="width:auto"><span class="small">${t("journalAt")}</span><input type="time" id="setJr" value="${(st.journal_reminder || "").slice(0, 5)}" style="width:auto"></div>
    <div class="small muted">${t("remindNote")}</div></section>`;
}

// ---------- example mode (client-side only, never saved) ----------
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function sampleData() {
  const r = rng(7), ko = lang() === "ko", td = today(), pick = (a) => a[Math.floor(r() * a.length)];
  const notes = ko ? ["친구랑 커피", "공부 오래 한 날", "강변 산책", "고양이랑 뒹굴뒹굴", "모의고사 끝!", "집에서 조용한 하루", "맛있는 저녁 외식", "병원 일이 바빴어요", "요가 다녀옴", "엄마랑 통화"]
    : ["Coffee with a friend", "Long study day", "Walk by the river", "Lazy day with the cat", "Finished a practice exam!", "Quiet day at home", "Dinner out", "Busy day at the clinic", "Went to yoga", "Called mom"];
  const bodies = ko ? ["오늘은 생각보다 잘 버텼다. 공부한 만큼 조금씩 쌓이는 느낌.", "피곤했지만 산책하고 나니 머리가 맑아졌다.", "친구랑 얘기하니까 마음이 가벼워졌다. 자주 연락해야지.", "계획한 걸 다 못 했지만 괜찮다. 내일 다시."]
    : ["Held up better than I expected today. The studying is slowly adding up.", "Tired, but the walk cleared my head.", "Talking with a friend made everything feel lighter. Should call more often.", "Didn't finish everything I planned, and that's okay. Tomorrow again."];
  const days = [], journal = [];
  for (let i = 2; i <= 80; i++) {
    if (i > 8 && r() < 0.07) continue; // keep the last week full so weekly insights look lived-in
    const day = add(td, -i), dow = parse(day).getDay(), wrote = i <= 45 && r() < 0.45;
    let x = 5.6 + (dow === 0 || dow === 6 ? 1.1 : 0) + (dow === 3 ? 0.6 : 0) + (wrote ? 0.6 : 0) + (r() - 0.5) * 3.2;
    if (r() < 0.06) x -= 2.5;
    const rank = Math.max(2, Math.min(9, Math.round(x)));
    const mood = rank >= 8 ? pick(["great", "good"]) : rank >= 6 ? pick(["good", "calm", "good"]) : rank === 5 ? pick(["calm", "tired"]) : pick(["tired", "stressed", "sad"]);
    days.push({ id: "sd" + i, day, rank, mood, note: r() < 0.8 ? pick(notes) : null });
    if (wrote) journal.push({ id: "sj" + i, day, kind: "evening", prompt: PROMPTS[lang()][i % PROMPTS.en.length], body: pick(bodies), created_at: day + "T21:30:00" });
  }
  const at = (d, h) => new Date(`${d}T${h}:00`).toISOString();
  const tasks = [
    { id: "st1", title: ko ? "CT 수의사에게 이메일 보내기" : "Email the CT vet", due_date: td, status: "open", sort_order: 1 },
    { id: "st2", title: ko ? "모의고사 3과목" : "Practice exam, section 3", due_date: add(td, 1), scheduled_start: at(add(td, 1), "15:00"), scheduled_end: at(add(td, 1), "17:00"), status: "open", sort_order: 2 },
    { id: "st3", title: ko ? "고양이 사료 사기" : "Buy cat food", due_date: add(td, -1), status: "open", sort_order: 3 },
    { id: "st4", title: ko ? "도서관 책 반납" : "Return library books", status: "done", done_at: new Date().toISOString(), sort_order: 4 },
    { id: "st5", title: ko ? "요가" : "Yoga", due_date: add(td, 3), scheduled_start: at(add(td, 3), "18:30"), scheduled_end: at(add(td, 3), "19:30"), status: "open", sort_order: 5 },
  ];
  return { days: days.sort((a, b) => b.day.localeCompare(a.day)), journal, tasks };
}
// Same math as public.insights() in the database, run on the example data.
function computeInsights(days, journal, tasks, td = today()) {
  const d = days.filter((x) => x.rank != null), avg = (a) => (a.length ? +(a.reduce((s, x) => s + x.rank, 0) / a.length).toFixed(2) : null);
  const between = (x, a, b) => x.day >= a && x.day <= b;
  const y = d.find((x) => x.day === add(td, -1)), w = d.filter((x) => between(x, add(td, -7), add(td, -1))), pw = d.filter((x) => between(x, add(td, -14), add(td, -8)));
  const m30 = d.filter((x) => between(x, add(td, -30), add(td, -1)));
  const set = new Set(d.map((x) => x.day)); let streak = 0;
  if (set.has(td) || set.has(add(td, -1))) { let c = set.has(td) ? td : add(td, -1); while (set.has(c)) { streak++; c = add(c, -1); } }
  const mAgo = (() => { const x = parse(td); x.setMonth(x.getMonth() - 1); return iso(x); })(), yAgo = add(td, -365);
  const evening = new Set(journal.filter((j) => j.kind === "evening").map((j) => j.day));
  const iso8 = (s) => { const g = parse(s).getDay(); return g === 0 ? 7 : g; };
  const by = (arr, key) => arr.reduce((m, x) => ((m[key(x)] ||= []).push(x), m), {});
  const d90 = d.filter((x) => x.day >= add(td, -90)), d60 = d.filter((x) => x.day >= add(td, -60));
  const wd = Object.entries(by(d90, (x) => iso8(x.day))).filter(([, a]) => a.length >= 3).map(([k, a]) => ({ dow: +k, avg: avg(a), n: a.length })).sort((a, b) => a.dow - b.dow);
  const md = Object.entries(by(d90.filter((x) => x.mood), (x) => x.mood)).filter(([, a]) => a.length >= 2).map(([k, a]) => ({ mood: k, avg: avg(a), n: a.length })).sort((a, b) => b.avg - a.avg);
  const jw = d60.filter((x) => evening.has(x.day)), jo = d60.filter((x) => !evening.has(x.day));
  const done = (a, b) => tasks.filter((x) => x.status === "done" && x.done_at && iso(new Date(x.done_at)) >= a && iso(new Date(x.done_at)) < b).length;
  const sorted = [...w].sort((a, b) => b.rank - a.rank || b.day.localeCompare(a.day)), low = [...w].sort((a, b) => a.rank - b.rank || b.day.localeCompare(a.day));
  const moods = Object.fromEntries(Object.entries(by(w.filter((x) => x.mood), (x) => x.mood)).map(([k, a]) => [k, a.length]));
  return {
    daily: { yesterday: y ? { rank: y.rank, mood: y.mood, note: y.note } : null, avg30: avg(m30), n30: m30.length, avg_all: avg(d), n_all: d.length, streak,
      tasks_today: tasks.filter((x) => x.status === "open" && (x.due_date === td || (x.scheduled_start && iso(new Date(x.scheduled_start)) === td))).length,
      overdue: tasks.filter((x) => x.status === "open" && x.due_date && x.due_date < td).length,
      on_this_day: d.filter((x) => x.day === mAgo || x.day === yAgo).map((x) => ({ day: x.day, rank: x.rank, note: x.note })) },
    weekly: { avg: avg(w), n: w.length, prev_avg: avg(pw), prev_n: pw.length, good_days: w.filter((x) => x.rank >= 6).length,
      best: sorted[0] ? { day: sorted[0].day, rank: sorted[0].rank, note: sorted[0].note } : null, low: low[0] ? { day: low[0].day, rank: low[0].rank, note: low[0].note } : null,
      moods: Object.keys(moods).length ? moods : null, journal_days: [...evening].filter((x) => x >= add(td, -7) && x <= add(td, -1)).length,
      tasks_done: done(add(td, -7), td), tasks_done_prev: done(add(td, -14), add(td, -7)) },
    patterns: { weekday: wd.length ? wd : null, mood: md.length ? md : null,
      journal: { with: avg(jw), without: avg(jo), n_with: jw.length, n_without: jo.length }, journal_total: evening.size },
  };
}
function enterSample() {
  if (S.sample) return;
  S.real = { days: S.days, journal: S.journal, tasks: S.tasks, ins: S.ins };
  Object.assign(S, sampleData()); S.ins = computeInsights(S.days, S.journal, S.tasks); S.sample = true;
}
function exitSample() {
  if (!S.sample) return;
  Object.assign(S, S.real); S.real = null; S.sample = false;
}
const sampleRefresh = () => { S.ins = computeInsights(S.days, S.journal, S.tasks); toast(t("sampleNote")); render(); };

// ---------- tutorial ----------
const TOUR = [
  { v: "today" }, { v: "today", sel: ".ranks", alt: ".week" }, { v: "today", sel: "#newTask" },
  { v: "calendar", sel: ".card" }, { v: "journal", sel: ".card" }, { v: "days", sel: ".heat" },
  { v: "insights", sel: ".card" }, { v: "settings", sel: ".card" }, { v: "today" },
];
function startTour(i = 0) { enterSample(); S.tour = i; S.view = TOUR[i].v; render(); window.scrollTo(0, 0); }
function drawTour() {
  document.querySelectorAll(".tour-hi").forEach((e) => e.classList.remove("tour-hi"));
  let card = $("#tour");
  if (S.tour == null) { card?.remove(); document.body.classList.remove("touring"); return; }
  const i = S.tour, st = TOUR[i], [title, body] = t("tour")[i], last = i === TOUR.length - 1;
  if (!card) { card = document.createElement("div"); card.id = "tour"; card.className = "tour"; document.body.append(card); }
  document.body.classList.add("touring");
  card.innerHTML = `<div class="spread small muted"><span>${i + 1} / ${TOUR.length}</span>${last ? "" : `<button class="link small" data-act="tourEnd">${t("tourSkip")}</button>`}</div>
    <div class="tour-t">${esc(title)}</div><div>${esc(body)}</div>
    <div class="row" style="justify-content:flex-end">${i > 0 && !last ? `<button class="btn ghost small" data-act="tourStep" data-i="${i - 1}">${t("tourBack")}</button>` : ""}
    ${last ? `<button class="btn" data-act="tourEnd">${t("tourGo")}</button>` : `<button class="btn" data-act="tourStep" data-i="${i + 1}">${t("tourNext")}</button>`}</div>`;
  const el = (st.sel && $("#main " + st.sel)) || (st.alt && $("#main " + st.alt));
  if (el) { el.classList.add("tour-hi"); setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 60); }
}
async function endTour() {
  exitSample(); S.tour = null; S.view = "today"; render(); window.scrollTo(0, 0);
  if (!S.settings.tutorial_done_at) await sb.from("settings").update({ tutorial_done_at: new Date().toISOString() }).eq("user_id", S.user.id).then(({ data }) => {});
  S.settings.tutorial_done_at = S.settings.tutorial_done_at || new Date().toISOString();
}

// ---------- sheets ----------
function openSheet(html) { $("#sheet").innerHTML = html; $("#sheet").hidden = false; $("#sheetBack").hidden = false; }
function closeSheet() { $("#sheet").hidden = true; $("#sheetBack").hidden = true; }
function sheetDay(d) { openSheet(`${checkinCard(d, fmtDay(d, { month: "long", day: "numeric" }))}<button class="btn ghost" data-act="close">${t("cancel")}</button>`); }
function sheetSchedule(id) {
  const x = S.tasks.find((k) => k.id === id), h = new Date().getHours();
  openSheet(`<h3>${t("schedule")}: ${esc(x.title)}</h3>
    <label class="f">${t("date")}<input type="date" id="scDate" value="${x.due_date || today()}"></label>
    <label class="f">${t("start")}<input type="time" id="scTime" value="${String(Math.min(h + 1, 21)).padStart(2, "0")}:00"></label>
    <label class="f">${t("minutes")}<div class="chips" id="scMin">${[15, 30, 60, 90, 120].map((m) => `<button class="chip ${m === 30 ? "on" : ""}" data-act="pickMin" data-m="${m}">${m}</button>`).join("")}</div></label>
    ${!GOOGLE || gtok() ? "" : `<div class="small muted">${t("calNote")}</div><button class="btn ghost" data-act="google">${t("connectCal")}</button>`}
    <div class="row"><button class="btn" data-act="doSched" data-id="${id}">${t("schedule")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
}
function sheetWrite(kind, entry = null) {
  const prompt = entry?.prompt ?? (kind === "evening" ? PROMPTS[lang()][S.promptIx % PROMPTS.en.length] : kind === "weekly" ? t("weekly") : "");
  openSheet(`<h3>${esc(prompt || t("journal"))}</h3><div class="small muted">${fmtDay(entry?.day || today(), { weekday: "long", month: "long", day: "numeric" })}</div>
    <textarea id="jBody" rows="10" placeholder="${kind === "weekly" ? t("weeklyPh") : ""}">${esc(entry?.body)}</textarea>
    <div class="row"><button class="btn" data-act="saveEntry" data-kind="${kind}" data-id="${entry?.id ?? ""}" data-prompt="${esc(prompt)}">${t("save")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
  setTimeout(() => $("#jBody")?.focus(), 50);
}
function sheetWeekly() {
  const past = Array.from({ length: 7 }, (_, i) => add(today(), i - 7)), rs = past.map(rankOn).filter((r) => r != null);
  const notes = past.map((d) => [d, dayRow(d)?.note, S.journal.find((j) => j.day === d && j.kind === "evening")?.body]).filter(([, n, j]) => n || j);
  const fut = Array.from({ length: 7 }, (_, i) => add(today(), i));
  const existing = S.journal.find((j) => j.kind === "weekly" && j.day >= add(today(), -3));
  openSheet(`<h3>${t("weekly")}</h3><div class="spreadbook">
    <div class="stack"><div class="dayh">${t("lastWeek")}</div>${weekStrip()}<div class="stack">${weeklyInsights()}</div><div class="small muted">${t("avg")} ${rs.length ? mean(rs).toFixed(1) : "–"} · ${rs.length}/7 ${t("logged")}</div>
      ${notes.map(([d, n, j]) => `<div class="entry"><div class="small muted">${fmtDay(d)}</div><div class="body">${esc([n, j].filter(Boolean).join("\n"))}</div></div>`).join("")}</div>
    <div class="stack"><div class="dayh">${t("nextWeek")}</div>${S.events ? fut.map((d) => eventsFor(d).length ? `<div class="small"><b>${fmtDay(d)}</b> ${eventsFor(d).map((e) => esc(e.title)).join(", ")}</div>` : "").join("") : ""}
      <textarea id="jBody" rows="8" placeholder="${t("weeklyPh")}">${esc(existing?.body)}</textarea>
      <div class="row"><button class="btn" data-act="saveEntry" data-kind="weekly" data-id="${existing?.id ?? ""}" data-prompt="${t("weekly")}">${t("save")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div></div></div>`);
}

// ---------- events ----------
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const d = el.dataset, act = d.act;
  if (act === "pushOn") { enablePush(); return; }
  if (act === "pushOff") { disablePush(); return; }
  if (act === "pushTest") { testPush(); return; }
  if (act === "pushFlag") { saveSettings({ [d.k]: el.checked }); return; }
  if (act === "sampleSee") { enterSample(); S.view = "today"; render(); window.scrollTo(0, 0); return; }
  if (act === "sampleExit") { exitSample(); render(); return; }
  if (act === "tourStep") { startTour(+d.i); return; }
  if (act === "tourEnd") { endTour(); return; }
  if (act === "replayTour") { startTour(0); return; }
  if (act === "go") { S.view = d.v; render(); $("#main").scrollTo?.(0, 0); window.scrollTo(0, 0); }
  else if (act === "rank") { await saveDay(d.day, { rank: +d.r, note: $(`#note-${d.day}`)?.value || dayRow(d.day)?.note || null }); if (!$("#sheet").hidden) sheetDay(d.day); }
  else if (act === "mood") { await saveDay(d.day, { mood: dayRow(d.day)?.mood === d.m ? null : d.m }); if (!$("#sheet").hidden) sheetDay(d.day); }
  else if (act === "note") { await saveDay(d.day, { note: $(`#note-${d.day}`).value.trim() || null }); if (!$("#sheet").hidden) closeSheet(); }
  else if (act === "day") sheetDay(d.day);
  else if (act === "addTask") { const v = $("#newTask").value.trim(); if (v) addTask(v); }
  else if (act === "toggle") { const x = S.tasks.find((k) => k.id === d.id); patchTask(d.id, x.status === "done" ? { status: "open", done_at: null } : { status: "done", done_at: new Date().toISOString() }); }
  else if (act === "sched") sheetSchedule(d.id);
  else if (act === "pickMin") { document.querySelectorAll("#scMin .chip").forEach((c) => c.classList.toggle("on", c === el)); }
  else if (act === "doSched") scheduleTask(d.id, $("#scDate").value, $("#scTime").value, +($("#scMin .chip.on")?.dataset.m || 30));
  else if (act === "write") sheetWrite(d.kind);
  else if (act === "nextPrompt") { S.promptIx++; render(); }
  else if (act === "openEntry") { const j = S.journal.find((k) => k.id === d.id); j.kind === "weekly" ? sheetWeekly() : sheetWrite(j.kind, j); }
  else if (act === "saveEntry") { const body = $("#jBody").value.trim(); if (body) saveJournal({ id: d.id || null, kind: d.kind, prompt: d.prompt, body, day: S.journal.find((j) => j.id === d.id)?.day || today() }); }
  else if (act === "weekly") sheetWeekly();
  else if (act === "close") closeSheet();
  else if (act === "google") connectGoogle();
  else if (act === "lang") { localStorage.setItem("nw.lang", d.v); saveSettings({ language: d.v }); }
  else if (act === "theme") { localStorage.setItem("nw.theme", d.v); applyTheme(); render(); }
  else if (act === "accent") { localStorage.setItem("nw.accent", d.v); applyTheme(); render(); }
  else if (act === "saveSettings") {
    const cals = [...document.querySelectorAll("[data-cal]")].filter((c) => c.checked).map((c) => c.dataset.cal);
    await saveSettings({ display_name: $("#setName").value.trim() || null, checkin_reminder: $("#setCk")?.value || null, journal_reminder: $("#setJr")?.value || null, ...(cals.length ? { calendars: cals } : {}) });
    toast(t("saved")); if (cals.length) loadCalendar();
  }
  else if (act === "changePw") {
    const pw = $("#newPw").value; if (pw.length < 8) return toast(t("shortPw"), true);
    const { error } = await sb.auth.updateUser({ password: pw }); toast(error ? error.message : t("pwChanged"), !!error); if (!error) $("#newPw").value = "";
  }
  else if (act === "signout") { await sb.auth.signOut(); localStorage.removeItem("nw.gtoken"); location.reload(); }
  else if (act === "devLogin") {
    try { const { DEV } = await import("./dev-login.js"); const { error } = await sb.auth.signInWithPassword(DEV); if (error) toast(error.message, true); }
    catch { toast("public/dev-login.js missing", true); }
  }
  else if (act === "authLang") { localStorage.setItem("nw.lang", d.v); applyTheme(); authScreen(); }
  else if (act === "pwLogin" || act === "pwSignup") {
    const raw = $("#authEmail").value.trim(), password = $("#authPw").value;
    const email = raw.includes("@") ? raw : `${raw.toLowerCase()}@nexus-wendy.app`; // usernames map to a stand-in address
    if (!email || !password) return;
    if (password.length < 8) return toast(t("shortPw"), true);
    if (act === "pwLogin") { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) toast(t("badLogin"), true); }
    else { const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) toast(error.message, true); else if (!data.session) toast(t("confirmSent")); }
  }
  else if (act === "magic") {
    const email = $("#authEmail").value.trim(); if (!email) return;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
    toast(error ? error.message : t("linkSent"), !!error);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "setCk" || e.target.id === "setJr") saveSettings({ [e.target.id === "setCk" ? "checkin_reminder" : "journal_reminder"]: e.target.value || null }).then(() => toast(t("saved")));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "newTask") $("[data-act=addTask]").click();
  if (e.key === "Escape") closeSheet();
});
$("#sheetBack").addEventListener("click", closeSheet);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);

// ---------- boot ----------
function authScreen() {
  $("#nav").innerHTML = $("#tabbar").innerHTML = "";
  $("#main").innerHTML = `<div class="auth"><img src="icon-192.png" alt=""><h1>NEXUS</h1>
    ${GOOGLE ? `<button class="btn wide" data-act="google">${t("google")}</button><div class="or">${t("or")}</div>` : ""}
    <input type="text" id="authEmail" placeholder="${t("emailPh")}" autocomplete="username" autocapitalize="none" spellcheck="false">
    <input type="password" id="authPw" placeholder="${t("password")}" autocomplete="current-password" style="width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 11px">
    <button class="btn wide" data-act="pwLogin">${t("signInBtn")}</button>
    <button class="link small" data-act="magic">${t("magicInstead")}</button>
    ${LOCAL ? `<div class="or">localhost</div><button class="btn ghost wide" data-act="devLogin">Test login (seeded test user)</button>` : ""}
    <div class="row" style="justify-content:center">${[["en", "English"], ["ko", "한국어"]].map(([v, l]) => `<button class="chip ${lang() === v ? "on" : ""}" data-act="authLang" data-v="${v}">${l}</button>`).join("")}</div></div>`;
}
sb.auth.onAuthStateChange((ev, session) => {
  if (session?.provider_token) localStorage.setItem("nw.gtoken", JSON.stringify({ tok: session.provider_token, exp: Date.now() + 55 * 60000 }));
  const was = S.user?.id; S.user = session?.user ?? null;
  if (!S.user) { S.loaded = false; authScreen(); return; }
  if (was !== S.user.id) load().catch((err) => { console.error(err); toast(err.message, true); });
});
applyTheme();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
