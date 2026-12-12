// NEXUS for Wendy. A small NEXUS: day tracking, Google Calendar, retrospection journal, scheduling.
// Ported from NEXUS for Mac (cc-ios/web/public/app.js): rankColor, heatmap, week strip, task rows, toast, theme.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { CONFIG } from "./config.js";
const LOCAL = location.protocol === "http:" && /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|[\w-]+\.local)$/.test(location.hostname); // test login: Mac or home Wi-Fi only, never the hosted https site
const GOOGLE = !!CONFIG.googleClientId; // Google Calendar shows up only once a Google client ID is set in config.js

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
    save: "Save", saved: "Saved", done: "Done", edit: "Edit", cancel: "Cancel", delete: "Delete", deleted: "Deleted",
    events: "Events", noEvents: "Nothing on the calendar.", vCal: "Calendar", vList: "List", history: "History", monthEmpty: "Nothing logged this month yet.", goodShort: "good", journaledShort: "journaled", bestShort: "best", keyJournal: "journaled", keyHabits: "habits", nEntries: (n) => `${n} entr${n === 1 ? "y" : "ies"}`, tasksDone: "Tasks done", editDay: "Edit this day", rateDay: "Rate this day", comingUp: "Coming up", planFreeToday: "Nothing planned today. Free day.", nextUp: "Next up", planSomething: "Plan something",
    planEmptyT: "Your next 8 days are open", planEmptyB: "Add a task, then tap Schedule to give it a day and time. It shows up here.", connectCal: "Connect Google Calendar", reconnect: "Reconnect Google Calendar",
    calNote: "Samsung Calendar and Apple Calendar both show your Google calendars, so this covers all three.",
    tasks: "Tasks", noTasks: "No tasks. Nice.", addTask: "Add a task", add: "Add", overdue: "Overdue", due: "Due",
    schedule: "Schedule", scheduled: "Scheduled", date: "Date", start: "Start", minutes: "Minutes", unscheduled: "To schedule",
    evening: "Evening reflection", write: "Write", entries: "Entries", noEntries: "No entries yet.", newPrompt: "Another question",
    weekly: "Weekly review", lastWeek: "Last 7 days", nextWeek: "Next 7 days", avg: "Average", logged: "logged",
    weeklyPh: "What went well, what was hard, what to carry into next week", oneThing: "One thing for next week",
    year: "Year", keyFuture: "still to come", keyTapMonth: "Tap a month to open it below", recent: "Recent days", notRanked: "not ranked", goodDays: "good days (6+)",
    language: "Language", theme: "Theme", auto: "Auto", light: "Paper", dark: "Midnight", accent: "Accent",
    name: "Your name", signout: "Sign out", reminders: "Reminder times", checkinAt: "Check-in", journalAt: "Journal",
    tourNext: "Next", tourBack: "Back", tourSkip: "Skip", tourGo: "Let's go", showTour: "Show the tutorial again",
    sampleBanner: "Example data. Nothing you do here is saved.", sampleExit: "Exit examples", sampleSee: "See examples", sampleNote: "Example only, not saved.",
    tour: [
      ["{hi}", "A quick tour, about 1 minute. Tap ⓘ on any card later if you forget what it does. I filled the app with example days so you can see how it looks once you've used it a while. They disappear when the tour ends. Tap Next, or Skip anytime."],
      ["Rate yesterday", "Every morning, give yesterday a score from 1 (Awful) to 9 (Great). 5 is Average and 6 (Above Average) or higher counts as a good day. Then pick a mood and write one line. It takes 10 seconds and it's the heart of the app."],
      ["Today's tasks", "Add anything you need to do here. Tap the circle when it's done."],
      ["Plan your week", "Tap Schedule on a task to give it a day and time. Your next 8 days show up here."],
      ["Evening journal", "After 5 PM a question appears on Today. Write a few lines about your day, or tap Another question. Weekly review sums up your whole week."],
      ["Your year", "Every day you rate becomes a colored square. Tap any day to see or change it."],
      ["Insights", "Your week at a glance, plus patterns: which weekdays, habits and journaling days run higher or lower than your usual. Patterns show up after about 3 weeks of check-ins."],
      ["Make it yours", "Turn on reminders and (if you want) habits, switch language, light or dark, and change your password here. Tip: in Chrome's menu (⋮) tap Add to Home screen so it opens like an app."],
      ["You're ready!", "Start by rating yesterday. 화이팅!"],
    ],
    rankLabels: ["", "Awful", "Very Bad", "Bad", "Below Average", "Average", "Above Average", "Good", "Very Good", "Great"], habits: "Habits", allDay: "All day", seeAll: "See all",
    gToggle: "Sync with Google Calendar", gSoon: "Coming soon. The switch turns on once calendar sync is ready.",
    gExpired: "Google Calendar access expired.", gConnect: "Connect Google Calendar", gConnected: "Google Calendar connected", gDisconnect: "Disconnect",
    gNote: "Optional. Your Google events show up in Plan, and tasks you schedule here get added to your Google Calendar. Nothing already in the app gets replaced.",
    tWeekAvg: "This week", tDays: (n) => `${n} day${n === 1 ? "" : "s"} logged`, vsLast: "vs last week", tGood: "Good days", tGoodSub: "rated 6 or higher",
    tStreak: "Streak", tStreakSub: "days in a row", tLogged: "Days logged", tLoggedSub: "so far", tJournal: "Journaled", tJournalSub: "evenings this week",
    nVs: (a, b) => `${a} days with, ${b} without`, nDays: (n) => `${n} days`, kHabit: "Habit", kJournal: "Journal", kDay: "Weekday", kMood: "Mood",
    pJournal: "Days you journal", vsUsual: (m) => `vs your usual ${m}`, noPatterns: "Nothing stands out yet. Your days are pretty steady.",
    howTitle: "How is this calculated?",
    howBody: "Your usual is your average rating over the last 90 days. For each habit, weekday and journaling, the app compares those days with the rest. Small groups are pulled toward your usual first (3 ordinary days are blended in), so a few lucky days can't make a big claim. Only differences of 0.3 or more show up, and each row says how many days it's based on. It shows a pattern, not proof of what caused it.",
    habitsTitle: "Habits", habitsToggle: "Track habits", habitsNote: "Optional. Pick things to tap in your check-in. After a few weeks, Insights shows how your days change with each one.",
    habitAdd: "Add", habitNamePh: "Something to track", habitSuggest: "Ideas", habitRemove: "Remove", pushWeekly: "Sunday: weekly recap",
    habitSugs: [["📚", "Studied"], ["💼", "Worked"], ["🏃", "Exercised"], ["🧘", "Stretched or yoga"], ["☕", "Café time"], ["📞", "Called family or friends"], ["👯", "Saw friends"], ["😴", "Slept 7h+"], ["📵", "Less phone"]],
    namePh: "Your name", greetLbl: "Greeting", greetPh: "Automatic (good morning, good evening…)",
    moodsTitle: "Moods", moodsNote: "The moods you pick from in your check-in. Add your own or remove any. Past days keep the mood they had.",
    moodNamePh: "New mood", moodReset: "Back to the default moods", personalize: "Personalize",
    remindNote: "Times are in your phone's time zone.", notif: "Reminders", notifOn: "Turn on reminders", notifOff: "Turn off on this device",
    notifTest: "Send a test", notifSent: "Sent. Check your notifications.", notifNone: "No device is signed up yet.",
    notifDenied: "Notifications are blocked. Allow them for this site in your browser settings, then try again.",
    notifUnsupported: "This browser can't get reminders. On a phone, add the app to your home screen and open it from there.",
    notifIos: "On iPhone: Share → Add to Home Screen, open Wendy's Hub from there, then turn reminders on.",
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
    save: "저장", saved: "저장됨", done: "완료", edit: "수정", cancel: "취소", delete: "삭제", deleted: "삭제됨",
    events: "일정", noEvents: "일정이 없어요.", vCal: "달력", vList: "목록", history: "기록", monthEmpty: "이번 달은 아직 기록이 없어요.", goodShort: "좋은 날", journaledShort: "일기", bestShort: "최고", keyJournal: "일기", keyHabits: "습관", nEntries: (n) => `${n}개`, tasksDone: "완료한 할 일", editDay: "이날 수정", rateDay: "이날 점수 매기기", comingUp: "다가오는 일정", planFreeToday: "오늘은 계획이 없어요. 자유로운 하루!", nextUp: "다음 일정", planSomething: "계획 세우기",
    planEmptyT: "앞으로 8일이 비어 있어요", planEmptyB: "할 일을 추가하고 \"일정 잡기\"를 누르면 날짜와 시간을 정할 수 있어요. 여기에 나타나요.", connectCal: "Google 캘린더 연결", reconnect: "Google 캘린더 다시 연결",
    calNote: "삼성 캘린더와 Apple 캘린더 모두 Google 캘린더를 보여줘서, 이것 하나로 세 곳이 다 연결돼요.",
    tasks: "할 일", noTasks: "할 일이 없어요.", addTask: "할 일 추가", add: "추가", overdue: "지남", due: "마감",
    schedule: "일정 잡기", scheduled: "일정 잡힘", date: "날짜", start: "시작", minutes: "분", unscheduled: "일정 잡을 것",
    evening: "저녁 회고", write: "쓰기", entries: "기록", noEntries: "아직 기록이 없어요.", newPrompt: "다른 질문",
    weekly: "주간 회고", lastWeek: "지난 7일", nextWeek: "다음 7일", avg: "평균", logged: "기록",
    weeklyPh: "잘된 것, 힘들었던 것, 다음 주에 가져갈 것", oneThing: "다음 주 한 가지",
    year: "올해", keyFuture: "아직 안 온 날", keyTapMonth: "달 이름을 누르면 아래에서 열려요", recent: "최근", notRanked: "기록 없음", goodDays: "좋은 날 (6+)",
    language: "언어", theme: "테마", auto: "자동", light: "페이퍼", dark: "미드나잇", accent: "강조색",
    name: "이름", signout: "로그아웃", reminders: "알림 시간", checkinAt: "체크인", journalAt: "일기",
    tourNext: "다음", tourBack: "이전", tourSkip: "건너뛰기", tourGo: "시작하기", showTour: "튜토리얼 다시 보기",
    sampleBanner: "예시 데이터예요. 여기서 한 건 저장되지 않아요.", sampleExit: "예시 나가기", sampleSee: "예시 보기", sampleNote: "예시라서 저장되지 않아요.",
    tour: [
      ["{hi}", "1분 정도 같이 둘러볼게요. 나중에 헷갈리면 카드마다 있는 ⓘ를 누르면 돼요. 한동안 쓰면 어떻게 보이는지 볼 수 있게 예시 기록을 채워 놨어요. 튜토리얼이 끝나면 사라져요. 다음을 누르거나 언제든 건너뛰어도 돼요."],
      ["어제 점수 매기기", "매일 아침 어제 하루를 1(최악)부터 9(최고)까지 점수 매겨요. 5는 평균이고, 6(평균 이상)부터 좋은 날로 쳐요. 그리고 기분 고르고 한 줄 쓰면 끝. 10초면 되고 이 앱의 핵심이에요."],
      ["오늘 할 일", "해야 할 일을 여기에 추가하세요. 끝나면 동그라미를 누르면 돼요."],
      ["한 주 계획", "할 일에서 \"일정 잡기\"를 누르면 날짜랑 시간을 정할 수 있어요. 앞으로 8일이 여기 보여요."],
      ["저녁 일기", "오후 5시 이후에 오늘 화면에 질문이 나와요. 하루에 대해 몇 줄 쓰거나 \"다른 질문\"을 눌러요. 주간 회고는 한 주를 정리해 줘요."],
      ["누나의 한 해", "점수 매긴 날은 색깔 칸이 돼요. 아무 날이나 누르면 보거나 고칠 수 있어요."],
      ["인사이트", "한 주를 한눈에 보고, 어떤 요일, 습관, 일기 쓴 날이 평소보다 높거나 낮은지 패턴으로 보여줘요. 패턴은 3주 정도 기록하면 나와요."],
      ["내 스타일로", "알림 켜기, 원하면 습관 기록, 언어, 밝은/어두운 테마, 비밀번호 변경은 여기서 해요. 팁: Chrome 메뉴(⋮)에서 \"홈 화면에 추가\"를 누르면 앱처럼 열려요."],
      ["준비 끝!", "어제 점수부터 매겨볼까요? 화이팅!"],
    ],
    rankLabels: ["", "최악", "아주 나쁨", "나쁨", "평균 이하", "평균", "평균 이상", "좋음", "아주 좋음", "최고"], habits: "습관", allDay: "종일", seeAll: "전체 보기",
    gToggle: "Google 캘린더와 연동", gSoon: "준비 중이에요. 캘린더 연동이 준비되면 켤 수 있어요.",
    gExpired: "Google 캘린더 접근이 만료됐어요.", gConnect: "Google 캘린더 연결", gConnected: "Google 캘린더 연결됨", gDisconnect: "연결 해제",
    gNote: "선택 사항이에요. Google 일정이 계획에 보이고, 여기서 잡은 할 일은 Google 캘린더에 추가돼요. 앱에 있는 건 하나도 덮어쓰지 않아요.",
    tWeekAvg: "이번 주", tDays: (n) => `${n}일 기록`, vsLast: "지난주 대비", tGood: "좋은 날", tGoodSub: "6점 이상",
    tStreak: "연속 기록", tStreakSub: "일 연속", tLogged: "기록한 날", tLoggedSub: "지금까지", tJournal: "일기", tJournalSub: "이번 주 저녁",
    nVs: (a, b) => `한 날 ${a}일, 안 한 날 ${b}일`, nDays: (n) => `${n}일`, kHabit: "습관", kJournal: "일기", kDay: "요일", kMood: "기분",
    pJournal: "일기 쓴 날", vsUsual: (m) => `평소 ${m} 기준`, noPatterns: "아직 눈에 띄는 차이는 없어요. 꽤 고른 날들이에요.",
    howTitle: "어떻게 계산하나요?",
    howBody: "평소 점수는 지난 90일 평균이에요. 습관, 요일, 일기 쓴 날마다 그날들과 나머지 날을 비교해요. 날이 적으면 먼저 평소 쪽으로 당겨요 (평범한 날 3일을 섞어요). 그래서 운 좋은 며칠만으로 큰 결론이 나오지 않아요. 0.3 이상 차이만 보여주고, 몇 일을 기준으로 했는지도 같이 보여줘요. 원인이 아니라 패턴이에요.",
    habitsTitle: "습관", habitsToggle: "습관 기록하기", habitsNote: "선택 사항이에요. 체크인에서 누를 항목을 골라요. 몇 주 지나면 인사이트에서 각 습관에 따라 하루가 어떻게 달라지는지 보여줘요.",
    habitAdd: "추가", habitNamePh: "기록할 것", habitSuggest: "추천", habitRemove: "삭제", pushWeekly: "일요일: 주간 정리",
    habitSugs: [["📚", "공부"], ["💼", "일"], ["🏃", "운동"], ["🧘", "스트레칭·요가"], ["☕", "카페"], ["📞", "가족·친구와 통화"], ["👯", "친구 만남"], ["😴", "7시간 이상 수면"], ["📵", "휴대폰 덜 보기"]],
    namePh: "이름", greetLbl: "인사말", greetPh: "자동 (좋은 아침이에요, 좋은 저녁이에요…)",
    moodsTitle: "기분", moodsNote: "체크인에서 고르는 기분 목록이에요. 직접 추가하거나 지울 수 있어요. 지난 날의 기분은 그대로 남아요.",
    moodNamePh: "새 기분", moodReset: "기본 기분으로 되돌리기", personalize: "내 스타일로",
    remindNote: "휴대폰 시간대 기준이에요.", notif: "알림", notifOn: "알림 켜기", notifOff: "이 기기에서 알림 끄기",
    notifTest: "테스트 알림 보내기", notifSent: "보냈어요. 알림을 확인해 보세요.", notifNone: "아직 등록된 기기가 없어요.",
    notifDenied: "알림이 차단돼 있어요. 브라우저 설정에서 이 사이트 알림을 허용한 뒤 다시 해 주세요.",
    notifUnsupported: "이 브라우저는 알림을 받을 수 없어요. 휴대폰에서는 앱을 홈 화면에 추가하고 거기서 열어 주세요.",
    notifIos: "아이폰: 공유 → 홈 화면에 추가, 거기서 Wendy's Hub를 연 다음 알림을 켜세요.",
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
const DEFAULT_MOODS = [["great", "😄"], ["good", "🙂"], ["calm", "😌"], ["tired", "😴"], ["stressed", "😣"], ["sad", "😢"]].map(([key, emoji]) => ({ key, emoji, label: null }));
const moodsList = () => (Array.isArray(S.settings?.moods) && S.settings.moods.length ? S.settings.moods : DEFAULT_MOODS);
const moodLabel = (m) => m.label || t("moods")[MOOD_KEYS.indexOf(m.key)] || m.key;

// ---------- state ----------
const S = { view: "today", user: null, settings: null, days: [], journal: [], tasks: [], events: [], cals: [], promptIx: 0, loaded: false, ins: null, tour: null, habits: [] };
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
// 1 to 9 scale colors (CSS vars per theme): warm below average, gray at 5, teal above; stronger = further from 5.
const rankColor = (r) => (r == null ? "var(--faint)" : `var(--r${r})`); // fill
const rankFg = (r) => `var(--f${r})`; // text on the fill
const rankInk = (r) => (r == null ? "var(--muted)" : `var(--k${r})`); // colored text on a card
const dayRow = (d) => S.days.find((x) => x.day === d);
const noteEl = (day) => (!$("#sheet").hidden && $(`#sheet #note-${day}`)) || $(`#note-${day}`);
const rankOn = (d) => dayRow(d)?.rank ?? null;
let toastTimer;
function toast(msg, err = false, ms = 2600) {
  const el = $("#toast"); el.textContent = msg; el.className = "toast" + (err ? " err" : ""); el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), ms);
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
  const [st, ds, js, ts, hs] = await Promise.all([
    sb.from("settings").select("*").maybeSingle(),
    sb.from("days").select("*").order("day", { ascending: false }),
    sb.from("journal_entries").select("*").order("day", { ascending: false }).order("created_at", { ascending: false }).limit(5000),
    sb.from("tasks").select("*").neq("status", "dropped").order("sort_order").order("created_at"),
    sb.from("habits").select("*").order("sort_order").order("created_at"),
  ]);
  for (const r of [st, ds, js, ts, hs]) if (r.error) throw r.error;
  S.habits = hs.data;
  S.settings = st.data;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (S.settings && tz && S.settings.timezone !== tz) { S.settings.timezone = tz; sb.from("settings").update({ timezone: tz }).eq("user_id", S.user.id).then(() => {}); }
  if (!S.settings) {
    const { data, error } = await sb.from("settings").insert({ language: lang(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }).select().single();
    if (error) throw error; S.settings = data;
  }
  S.days = ds.data; S.journal = js.data; S.tasks = ts.data; S.loaded = true;
  await pushState();
  S.promptIx = parse(today()).getDate() % PROMPTS.en.length;
  applyTheme();
  await loadInsights();
  if (!S.settings.tutorial_done_at && S.tour == null) { enterSample(); S.tour = 0; S.view = "today"; } // first run: tour with examples
  const qv = new URLSearchParams(location.search).get("open"); // from an icon shortcut, a reminder, or Share
  if (qv) history.replaceState(null, "", location.pathname);
  render();
  if (qv) handleOpen(qv);
  checkUpdated();
  if (GOOGLE && gtok()) loadCalendar();
}
async function loadInsights() {
  if (S.sample) { S.ins = computeInsights(); return; }
  const { data, error } = await sb.rpc("insights", { p_today: today() });
  if (error) console.error(error); else S.ins = data;
}

// Google Calendar (optional). Google's browser sign-in (Google Identity Services) hands the app a 1-hour token;
// nothing is stored on a server. Merge rules: Google events are shown read-only in Plan; app tasks with a time are
// added to her primary Google calendar (and moved there if she reschedules them); the app never deletes or edits
// any other Google event, and Google never changes anything stored in the app.
const gtok = () => { try { const g = JSON.parse(localStorage.getItem("nw.gtoken")); return g && g.exp > Date.now() ? g.tok : null; } catch { return null; } };
async function gfetch(path, opts = {}) {
  const tok = gtok(); if (!tok) throw Object.assign(new Error("no token"), { gone: true });
  const r = await fetch(GCAL + path, { ...opts, headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json", ...(opts.headers || {}) } });
  if (r.status === 401) { localStorage.removeItem("nw.gtoken"); throw Object.assign(new Error("expired"), { gone: true }); }
  if (!r.ok) throw new Error(`Google ${r.status}`);
  return r.status === 204 ? null : r.json();
}
async function loadCalendar() {
  if (!GOOGLE || !gtok() || S.sample) { S.events = []; render(); return; }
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
  } catch (e) { S.events = []; if (e.gone) toast(t("gExpired"), true); else console.error(e); }
  render();
}
let gisClient = null;
function loadGis() {
  return new Promise((res, rej) => {
    if (window.google?.accounts?.oauth2) return res();
    const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.onload = res; sc.onerror = rej; document.head.append(sc);
  });
}
async function connectGoogle() {
  if (!GOOGLE) return;
  await loadGis();
  gisClient ||= google.accounts.oauth2.initTokenClient({ client_id: CONFIG.googleClientId, scope: GSCOPES, error_callback: () => render(), callback: async (r) => {
    if (r.error) return toast(r.error, true);
    localStorage.setItem("nw.gtoken", JSON.stringify({ tok: r.access_token, exp: Date.now() + (r.expires_in - 120) * 1000 }));
    localStorage.setItem("nw.gconnected", "1");
    await pushTasksToGoogle(); loadCalendar();
  } });
  gisClient.requestAccessToken({ prompt: localStorage.getItem("nw.gconnected") ? "" : "consent" });
}
function disconnectGoogle() {
  const tok = gtok(); if (tok && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(tok, () => {});
  localStorage.removeItem("nw.gtoken"); localStorage.removeItem("nw.gconnected"); S.events = []; S.cals = []; render();
}
// One-way add of app tasks that have a time but aren't on Google yet. Existing Google events are left alone.
async function pushTasksToGoogle() {
  for (const x of S.tasks.filter((k) => k.status === "open" && k.scheduled_start && !k.gcal_event_id && k.scheduled_start >= new Date().toISOString())) {
    try {
      const ev = await gfetch("/calendars/primary/events", { method: "POST", body: JSON.stringify({ summary: x.title, description: x.notes || "",
        start: { dateTime: x.scheduled_start }, end: { dateTime: x.scheduled_end || new Date(new Date(x.scheduled_start).getTime() + 1800000).toISOString() } }) });
      await sb.from("tasks").update({ gcal_calendar_id: "primary", gcal_event_id: ev.id }).eq("id", x.id);
      x.gcal_calendar_id = "primary"; x.gcal_event_id = ev.id;
    } catch (e) { console.error(e); if (e.gone) break; }
  }
}

async function saveDay(day, patch) {
  const typed = noteEl(day)?.value.trim(); if (typed && !("note" in patch)) patch = { ...patch, note: typed };
  if (S.sample) { const old = dayRow(day) || { id: "sd-new-" + day, day }; S.days = [{ ...old, ...patch }, ...S.days.filter((x) => x.day !== day)].sort((a, b) => b.day.localeCompare(a.day)); return sampleRefresh(); }
  const { data, error } = await sb.from("days").upsert({ day, ...patch }, { onConflict: "user_id,day" }).select().single();
  if (error) return toast(error.message, true);
  S.days = [data, ...S.days.filter((d) => d.day !== day)].sort((a, b) => b.day.localeCompare(a.day));
  toast(t("saved")); loadInsights().then(render); render();
}
async function toggleHabit(day, hid) {
  const cur = { ...(dayRow(day)?.habits || {}) };
  if (cur[hid]) delete cur[hid]; else cur[hid] = true;
  await saveDay(day, { habits: cur });
}
async function addHabit(name, emoji) {
  name = name.trim(); if (!name) return;
  if (S.sample) { S.habits.push({ id: "sh-" + Date.now(), name, emoji, active: true }); return render(); }
  const { data, error } = await sb.from("habits").insert({ name, emoji: emoji || null, sort_order: Date.now() / 1e6 }).select().single();
  if (error) return toast(error.message, true);
  S.habits.push(data); render(); loadInsights().then(render);
}
async function removeHabit(id) { // archived, not deleted, so past days keep their history
  if (S.sample) { S.habits = S.habits.filter((h) => h.id !== id); return render(); }
  const { error } = await sb.from("habits").update({ active: false }).eq("id", id);
  if (error) return toast(error.message, true);
  S.habits = S.habits.map((h) => (h.id === id ? { ...h, active: false } : h)); render(); loadInsights().then(render);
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
  if (GOOGLE && gtok() && !S.sample) {
    const body = JSON.stringify({ summary: task.title, description: task.notes || "", start: { dateTime: start.toISOString() }, end: { dateTime: end.toISOString() } });
    try {
      ev = task.gcal_event_id ? await gfetch(`/calendars/primary/events/${encodeURIComponent(task.gcal_event_id)}`, { method: "PATCH", body })
        : await gfetch("/calendars/primary/events", { method: "POST", body });
    } catch (e) { toast(e.gone ? t("gExpired") : e.message, true); }
  }
  await patchTask(id, { scheduled_start: start.toISOString(), scheduled_end: end.toISOString(), due_date: date,
    ...(ev ? { gcal_calendar_id: "primary", gcal_event_id: ev.id } : {}) });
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


// ---------- help (every section explained, EN/KO) ----------
const HELP_ORDER = ["today", "checkin", "plan", "tasks", "journal", "weekly", "days", "insights", "patterns", "habits", "personalize", "reminders", "galaxy", "updates", "examples", "privacy"];
const HELP = {
  en: {
    today: ["Today", "Your home screen. Rate yesterday if you haven't yet, see what's planned, check off tasks, and write tonight's reflection. Everything here also has its own tab."],
    checkin: ["Rating a day", "Each morning, rate yesterday from 1 to 9: 1 Awful, 2 Very Bad, 3 Bad, 4 Below Average, 5 Average, 6 Above Average, 7 Good, 8 Very Good, 9 Great. 6 and up counts as a good day. There's no wrong answer: it's your gut feeling about the whole day. Add a mood, any habits and one line so future you remembers what happened. You can change any day later from the Days tab."],
    plan: ["Plan", "Your next 8 days. Add a task, then tap Schedule to give it a date and time. Tasks without a time wait in the To schedule list until you're ready. If Google Calendar is connected, your Google events show here too and anything you schedule is added to Google. Nothing is ever overwritten."],
    tasks: ["Tasks", "Quick to-dos. Tap the circle when one is done and tap again to undo. Overdue tasks turn red, but they never disappear on their own."],
    journal: ["Evening reflection", "After 5 PM a question shows up. Write as much or as little as you like, or tap Another question if tonight's doesn't fit. Entries stay in your account and you can edit them anytime."],
    weekly: ["Weekly review", "Once a week, look back at the last 7 days next to your notes and the week ahead. Then write what went well, what was hard, and one thing to carry into next week. On Sunday evening a reminder can open it for you."],
    days: ["Days", "The year shows every day at once, one row per month. Colors follow your 1 to 9 scale: red and orange are below average, gray is a 5, teal is above average, and the stronger the color, the further from 5. The key under the grid shows all nine. Tap any square to see or change that day, or tap a month name to open it below. Below it, History shows your days as a month calendar or as month cards: switch with Calendar / List, and tap a day to see everything you logged."],
    insights: ["Insights", "The tiles sum up your last 7 days. Patterns compare groups of days with your usual: a bar to the right (in your accent color) means those days tend to run higher, a blue bar to the left means lower. It's simple math on your own ratings. There's no AI, and nothing reads your journal text."],
    patterns: ["How patterns are calculated", "Your usual is your average over the last 90 days. For each habit, weekday and journaling, the app compares those days with the rest. Small groups are blended with 3 ordinary days first, so a few lucky days can't make a big claim. Only differences of 0.3 or more appear, with the number of days behind each one. A pattern isn't proof of cause. It's a nudge to notice."],
    habits: ["Habits", "Optional. Choose a few things you want to notice (studying, exercise, seeing friends…) and tap them in your check-in on the days you did them. After a few weeks, Patterns shows how your days tend to go with and without each one. Removing a habit keeps its history."],
    personalize: ["Make it yours", "Set your name and how the app greets you, the language, light or dark, the accent color, and the moods and habits you choose from. Changes apply right away and never change past entries."],
    reminders: ["Reminders", "Turn them on once on each device. Morning: a nudge to rate yesterday, skipped if you already did. Evening: a nudge to journal, skipped if you already wrote. Sunday 7 PM: your week in one look. Times follow your phone's time zone."],
    updates: ["Updates and feedback", "The app updates itself: the next time you open it, you get the newest version, and a short note tells you when something changed. Settings > App has What's new, Coming soon, and Send feedback. Feedback goes to Sterling, and you can see there when your idea is planned or done."],
    galaxy: ["Shortcuts, sharing and the Fold", "Long-press the app icon for shortcuts: Check in, Write journal, Add a task, Weekly review. From any other app, tap Share and pick Wendy's Hub to save text or a link as a task or a journal note. Reminders have buttons that jump straight to rating or writing. On the Fold: open it flat for two columns; half-open it like a book and each side gets its own column; half-open it like a laptop and whatever you're writing sits on the bottom half. Shortcuts and sharing can take about a day to appear after an update."],
    examples: ["Examples", "Shows how the app looks after a couple of months of use, with made-up days. Nothing you tap in examples is saved, and your real data comes right back when you exit."],
    privacy: ["Your privacy", "In the app, only your account can see your entries. Sterling built the app and runs the database, so technically he could see the data. He won't. Changing your password in Settings makes sure only you can sign in."],
    guide: "How Wendy's Hub works", guideIntro: "Everything in the app, one section at a time. Tap ⓘ anywhere for the same explanations.", back: "Back",
  },
  ko: {
    today: ["오늘", "홈 화면이에요. 어제 점수를 아직 안 매겼다면 여기서 매기고, 오늘 계획을 보고, 할 일을 체크하고, 저녁 회고를 써요. 여기 있는 건 각자 탭에도 있어요."],
    checkin: ["하루 점수 매기기", "매일 아침 어제 하루를 1부터 9까지 점수 매겨요: 1 최악, 2 아주 나쁨, 3 나쁨, 4 평균 이하, 5 평균, 6 평균 이상, 7 좋음, 8 아주 좋음, 9 최고. 6 이상은 좋은 날로 쳐요. 정답은 없어요. 하루 전체에 대한 느낌 그대로면 돼요. 기분, 습관, 한 줄 메모를 남기면 나중에 그날을 기억하기 쉬워요. 지난 날도 '하루' 탭에서 언제든 고칠 수 있어요."],
    plan: ["계획", "앞으로 8일이에요. 할 일을 추가하고 '일정 잡기'를 누르면 날짜와 시간을 정할 수 있어요. 시간이 없는 할 일은 준비될 때까지 '일정 잡을 것' 목록에 있어요. Google 캘린더를 연결하면 Google 일정도 여기 보이고, 여기서 잡은 일정은 Google에 추가돼요. 아무것도 덮어쓰지 않아요."],
    tasks: ["할 일", "간단한 할 일 목록이에요. 끝나면 동그라미를 누르고, 다시 누르면 취소돼요. 기한이 지난 할 일은 빨간색이 되지만 저절로 사라지지는 않아요."],
    journal: ["저녁 회고", "오후 5시 이후에 질문이 나와요. 길게 써도, 짧게 써도 괜찮아요. 오늘 질문이 안 맞으면 '다른 질문'을 눌러요. 기록은 본인 계정에 남고 언제든 고칠 수 있어요."],
    weekly: ["주간 회고", "일주일에 한 번, 지난 7일을 메모와 다음 주 일정과 함께 돌아봐요. 그리고 잘된 것, 힘들었던 것, 다음 주에 가져갈 한 가지를 써요. 일요일 저녁 알림으로 바로 열 수도 있어요."],
    days: ["하루", "한 해가 한눈에 보여요. 한 줄이 한 달이에요. 색은 1~9 점수를 따라가요: 빨간색과 주황색은 평균 이하, 회색은 5점, 청록색은 평균 이상이고, 색이 강할수록 5점에서 멀어요. 아래 색상표에 1부터 9까지 다 있어요. 칸을 누르면 그날을 보거나 고칠 수 있고, 달 이름을 누르면 아래에서 그 달이 열려요. 아래 기록에서는 날들을 달력이나 월별 카드로 볼 수 있어요. 달력/목록으로 바꾸고, 날짜를 누르면 그날 남긴 모든 걸 볼 수 있어요."],
    insights: ["인사이트", "위의 칸들은 지난 7일 요약이에요. 패턴은 어떤 날들을 평소와 비교해요. 오른쪽 막대(강조색)는 그런 날이 평소보다 높은 편, 왼쪽 파란색 막대는 낮은 편이라는 뜻이에요. 본인 점수로 하는 간단한 계산이에요. AI는 없고, 일기 내용은 아무것도 읽지 않아요."],
    patterns: ["패턴은 어떻게 계산하나요", "평소 점수는 지난 90일 평균이에요. 습관, 요일, 일기 쓴 날마다 그날들과 나머지 날을 비교해요. 날이 적으면 먼저 평범한 날 3일을 섞어서, 운 좋은 며칠만으로 큰 결론이 나오지 않게 해요. 0.3 이상 차이만, 몇 일을 기준으로 했는지와 함께 보여줘요. 패턴은 원인의 증거가 아니라 한번 눈여겨보라는 신호예요."],
    habits: ["습관", "선택 사항이에요. 눈여겨보고 싶은 것 몇 가지를 고르고 (공부, 운동, 친구 만남…) 한 날에는 체크인에서 눌러요. 몇 주 지나면 패턴에서 각 습관을 한 날과 안 한 날이 어떻게 다른지 보여줘요. 습관을 삭제해도 기록은 남아요."],
    personalize: ["내 스타일로", "이름과 인사말, 언어, 밝은/어두운 테마, 강조색, 그리고 고를 기분과 습관을 정할 수 있어요. 바로 적용되고, 지난 기록은 바뀌지 않아요."],
    reminders: ["알림", "기기마다 한 번씩 켜요. 아침: 어제 점수 알림 (이미 했으면 안 와요). 저녁: 일기 알림 (이미 썼으면 안 와요). 일요일 저녁 7시: 한 주 요약. 시간은 휴대폰 시간대를 따라요."],
    updates: ["업데이트와 의견", "앱은 저절로 업데이트돼요. 다음에 열 때 최신 버전이 되고, 뭔가 바뀌면 짧은 알림이 떠요. 설정 > 앱에 새 소식, 준비 중인 기능, 의견 보내기가 있어요. 의견은 Sterling에게 가고, 계획되거나 완료되면 거기서 볼 수 있어요."],
    galaxy: ["바로가기, 공유, 폴드", "앱 아이콘을 길게 누르면 바로가기가 나와요: 체크인, 일기 쓰기, 할 일 추가, 주간 회고. 다른 앱에서 공유를 누르고 Wendy's Hub를 고르면 글이나 링크를 할 일이나 일기 메모로 저장할 수 있어요. 알림에는 바로 점수를 매기거나 일기를 쓰러 가는 버튼이 있어요. 폴드에서는 완전히 펼치면 두 칸으로 보이고, 책처럼 반쯤 접으면 양쪽에 한 칸씩 나뉘고, 노트북처럼 반쯤 접으면 쓰는 칸이 아래쪽 화면으로 와요. 바로가기와 공유는 업데이트 후 하루쯤 지나야 나타날 수 있어요."],
    examples: ["예시", "두어 달 쓰고 나면 앱이 어떻게 보이는지, 만들어 낸 날들로 보여줘요. 예시에서 누른 건 저장되지 않고, 나가면 진짜 기록이 그대로 돌아와요."],
    privacy: ["개인정보", "앱 안에서는 본인 계정만 기록을 볼 수 있어요. 앱을 만든 Sterling이 데이터베이스를 관리해서 기술적으로는 볼 수 있지만, 보지 않을 거예요. 설정에서 비밀번호를 바꾸면 본인만 로그인할 수 있어요."],
    guide: "앱 사용 설명서", guideIntro: "앱의 모든 기능을 하나씩 설명해요. 어디서든 ⓘ를 누르면 같은 설명을 볼 수 있어요.", back: "뒤로",
  },
};
const H = (k) => HELP[lang()][k] ?? HELP.en[k];
function greet() {
  if (S.settings?.greeting) return esc(S.settings.greeting);
  const h = new Date().getHours(), n = S.settings?.display_name, ko = lang() === "ko";
  const g = ko ? (h < 5 ? "아직 안 잤어요?" : h < 12 ? "좋은 아침이에요" : h < 17 ? "좋은 오후예요" : "좋은 저녁이에요")
    : (h < 5 ? "Still up" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  return esc(ko ? (n ? `${n}, ${g}` : g) : n ? `${g}, ${n}${h < 5 ? "?" : ""}` : g + (h < 5 ? "?" : ""));
}
const help = (k) => `<button class="help" data-act="help" data-k="${k}" aria-label="${esc(H(k)[0])}">i</button>`;
const hh = (title, k, right = "") => `<h2><span class="h2t">${title}${k ? help(k) : ""}</span>${right}</h2>`;
const head = (title, k, right = "") => `<div class="head spread"><h1 class="h1t">${title}${k ? help(k) : ""}</h1>${right}</div>`;
function sheetHelp(k) {
  const [title, body] = H(k);
  openSheet(`<h3>${esc(title)}</h3><div class="helpbody">${esc(body)}</div>${k === "insights" ? `<div class="helpbody muted">${esc(H("patterns")[1])}</div>` : ""}
    <div class="row"><button class="btn ghost" data-act="close">${lang() === "ko" ? "알겠어요" : "Got it"}</button><button class="link" data-act="guide">${esc(H("guide"))} ›</button></div>`);
}
function vGuide() {
  return `${head(esc(H("guide")), null, `<button class="btn ghost small" data-act="go" data-v="settings">${esc(H("back"))}</button>`)}
    <div class="small muted">${esc(H("guideIntro"))}</div>
    <div class="guide">${HELP_ORDER.map((k) => `<section class="card"><h2>${esc(H(k)[0])}</h2><div class="helpbody">${esc(H(k)[1])}</div></section>`).join("")}</div>`;
}

// ---------- app updates, coming soon, feedback ----------
// Bump APP_VERSION and add an UPDATES entry on every release she should hear about. Newest first.
const APP_VERSION = "1.7";
const UPDATES = [
  { v: "1.7", date: "2026-12-11",
    en: ["Galaxy features: long-press the app icon for shortcuts (Check in, Write journal, Add a task, Weekly review), and Share from any app into Wendy's Hub as a task or a journal note. These can take about a day to appear.", "Reminders now have buttons that jump straight to rating or writing.", "Fold layout: two columns when it's open flat, one column per side when half-open like a book, and your writing on the bottom half when half-open like a laptop."],
    ko: ["갤럭시 기능: 앱 아이콘을 길게 누르면 바로가기(체크인, 일기 쓰기, 할 일 추가, 주간 회고)가 나오고, 다른 앱에서 공유로 Wendy's Hub에 할 일이나 일기 메모로 저장할 수 있어요. 나타나는 데 하루쯤 걸릴 수 있어요.", "알림에 바로 점수를 매기거나 일기를 쓰러 가는 버튼이 생겼어요.", "폴드 화면: 완전히 펼치면 두 칸, 책처럼 반쯤 접으면 양쪽에 한 칸씩, 노트북처럼 반쯤 접으면 쓰는 칸이 아래쪽 화면에 와요."] },
  { v: "1.6", date: "2026-12-11",
    en: ["The year now fits on one screen: one row per month, no sideways scrolling. Tap a month name to open it below, and use ‹ › for other years.", "New colors for 1 to 9: red and orange below average, gray for 5, teal above. The key under the year shows all nine."],
    ko: ["한 해가 한 화면에 다 보여요. 한 줄이 한 달이고, 옆으로 넘길 필요가 없어요. 달 이름을 누르면 아래에서 그 달이 열리고, ‹ ›로 다른 해를 볼 수 있어요.", "1~9 색이 새로워졌어요. 빨간색과 주황색은 평균 이하, 회색은 5점, 청록색은 평균 이상이에요. 한 해 아래 색상표에서 1부터 9까지 볼 수 있어요."] },
  { v: "1.5", date: "2026-12-11",
    en: ["History in Days and Journal: a month calendar or month cards, your choice (Calendar / List).", "Tap any day to see everything from it: rating, mood, habits, note, journal and tasks done."],
    ko: ["하루와 일기 탭에 기록 보기가 생겼어요: 달력이나 월별 카드 중에서 골라요 (달력 / 목록).", "날짜를 누르면 그날의 점수, 기분, 습관, 메모, 일기, 완료한 할 일을 한 번에 볼 수 있어요."] },
  { v: "1.4", date: "2026-12-11",
    en: ["Plan shows what's next when today is free, and tips for planning when the week is empty."],
    ko: ["오늘 계획이 없으면 다음 일정을 보여주고, 한 주가 비어 있으면 계획하는 방법을 알려줘요."] },
  { v: "1.3", date: "2026-12-11",
    en: ["Check-in stays open after you pick a number, so you can add a mood, habits and a note. Tap Done when you're finished."],
    ko: ["점수를 고른 뒤에도 체크인이 열려 있어서 기분, 습관, 메모를 더할 수 있어요. 다 했으면 '완료'를 눌러요."] },
  { v: "1.2", date: "2026-12-11",
    en: ["Settings now has a Google Calendar switch. It turns on once calendar sync is ready.", "Coming soon is updated: Export and Galaxy Fold features."],
    ko: ["설정에 Google 캘린더 스위치가 생겼어요. 캘린더 연동이 준비되면 켤 수 있어요.", "준비 중인 기능이 업데이트됐어요: 내보내기, 갤럭시 폴드 기능."] },
  { v: "1.1", date: "2026-12-11",
    en: ["What's new, Coming soon and Send feedback are now in Settings."],
    ko: ["설정에 새 소식, 준비 중인 기능, 의견 보내기가 생겼어요."] },
  { v: "1.0", date: "2026-12-11",
    en: ["Welcome! Rate your days, plan tasks, journal in the evening and see your patterns.", "Reminders, habits, your own moods and greeting, Korean and English."],
    ko: ["환영해요! 하루 점수, 할 일 계획, 저녁 일기, 나만의 패턴을 볼 수 있어요.", "알림, 습관, 나만의 기분과 인사말, 한국어와 영어를 지원해요."] },
];
const COMING = [
  { en: ["Export", "Send your days and insights to any AI tool or app in one tap (your journal only if you choose), or download a spreadsheet and a full backup."],
    ko: ["내보내기", "하루 기록과 인사이트를 AI나 다른 앱으로 한 번에 보내요 (일기는 원할 때만). 스프레드시트나 전체 백업 파일로도 받을 수 있어요."] },
  { en: ["Google Calendar sync", "Turn it on in Settings to see your Google events in Plan and add scheduled tasks to Google. Nothing gets overwritten."],
    ko: ["Google 캘린더 연동", "설정에서 켜면 계획에서 Google 일정을 보고, 잡은 할 일을 Google에 추가해요. 아무것도 덮어쓰지 않아요."] },
];
const ABOUT = {
  en: { app: "App", version: (v) => `Version ${v}`, whatsNew: "What's new", coming: "Coming soon", feedback: "Send feedback",
    updated: (v) => `Updated to ${v}. See what's new in Settings.`, comingNote: "Planned, not promised. Tell me what you'd like most.",
    fbTitle: "Send feedback", fbNote: "Goes straight to Sterling. You'll see here when it's planned or done.",
    fbKinds: [["idea", "Idea"], ["bug", "Something's wrong"], ["other", "Other"]], fbPh: "What would make the app better for you?",
    fbSend: "Send", fbSent: "Sent. Thank you!", fbMine: "Your feedback", fbNone: "Nothing sent yet.",
    fbStatus: { new: "Sent", seen: "Seen", planned: "Planned", done: "Done ✓", wontdo: "Not for now" }, reply: "Reply" },
  ko: { app: "앱", version: (v) => `버전 ${v}`, whatsNew: "새 소식", coming: "준비 중인 기능", feedback: "의견 보내기",
    updated: (v) => `${v} 버전으로 업데이트됐어요. 설정에서 새 소식을 확인해 보세요.`, comingNote: "계획이지 약속은 아니에요. 가장 갖고 싶은 걸 알려 주세요.",
    fbTitle: "의견 보내기", fbNote: "Sterling에게 바로 전달돼요. 계획되거나 완료되면 여기서 볼 수 있어요.",
    fbKinds: [["idea", "아이디어"], ["bug", "뭔가 이상해요"], ["other", "기타"]], fbPh: "앱이 더 좋아지려면 뭐가 있으면 좋을까요?",
    fbSend: "보내기", fbSent: "보냈어요. 고마워요!", fbMine: "보낸 의견", fbNone: "아직 보낸 의견이 없어요.",
    fbStatus: { new: "보냄", seen: "확인함", planned: "계획됨", done: "완료 ✓", wontdo: "지금은 보류" }, reply: "답장" },
};
const A = (k, ...a) => { const v = ABOUT[lang()][k] ?? ABOUT.en[k]; return typeof v === "function" ? v(...a) : v; };
const fmtDate = (s) => parse(s).toLocaleDateString(loc(), { month: "short", day: "numeric", year: "numeric" });
function checkUpdated() { // one-time note after an update; first-ever open just records the version
  const seen = localStorage.getItem("nw.seenVersion");
  if (seen && seen !== APP_VERSION) setTimeout(() => toast(A("updated", APP_VERSION), false, 6000), 1200);
  localStorage.setItem("nw.seenVersion", APP_VERSION);
}
function aboutCard() {
  return `<section class="card stack"><h2><span class="h2t">${A("app")}</span><span class="muted small">${A("version", APP_VERSION)}</span></h2>
    <div class="menu">
      <button data-act="whatsNew"><span>${A("whatsNew")}</span><span class="muted">›</span></button>
      <button data-act="comingSoon"><span>${A("coming")}</span><span class="muted">›</span></button>
      <button data-act="feedback"><span>${A("feedback")}</span><span class="muted">›</span></button>
    </div></section>`;
}
function sheetWhatsNew() {
  openSheet(`<h3>${A("whatsNew")}</h3>${UPDATES.map((u) => `<div class="entry"><div class="spread"><b>${A("version", u.v)}</b><span class="small muted">${fmtDate(u.date)}</span></div>
    <ul class="upd">${(u[lang()] || u.en).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}
    <button class="btn ghost" data-act="close">${lang() === "ko" ? "닫기" : "Close"}</button>`);
}
function sheetComing() {
  openSheet(`<h3>${A("coming")}</h3><div class="small muted">${A("comingNote")}</div>
    ${COMING.map((c) => { const [title, body] = c[lang()] || c.en; return `<div class="entry"><b>${esc(title)}</b><div class="small" style="margin-top:3px">${esc(body)}</div></div>`; }).join("")}
    <div class="row"><button class="btn" data-act="feedback">${A("feedback")}</button><button class="btn ghost" data-act="close">${lang() === "ko" ? "닫기" : "Close"}</button></div>`);
}
async function sheetFeedback(kind = "idea") {
  const { data: mine } = S.sample ? { data: [] } : await sb.from("feedback").select("*").order("created_at", { ascending: false }).limit(20);
  openSheet(`<h3>${A("fbTitle")}</h3><div class="small muted">${A("fbNote")}</div>
    <div class="chips" id="fbKind">${A("fbKinds").map(([k, l]) => `<button class="chip ${k === kind ? "on" : ""}" data-act="fbKind" data-k="${k}">${l}</button>`).join("")}</div>
    <textarea id="fbMsg" rows="5" maxlength="4000" placeholder="${A("fbPh")}"></textarea>
    <div class="row"><button class="btn" data-act="fbSend">${A("fbSend")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>
    <div class="dayh">${A("fbMine")}</div>
    ${(mine || []).map((f) => `<div class="entry"><div class="spread small"><span class="muted">${fmtDate(f.created_at.slice(0, 10))} · ${esc((A("fbKinds").find(([k]) => k === f.kind) || [, f.kind])[1])}</span><span class="pill ${f.status === "done" ? "ok" : ""}">${esc(A("fbStatus")[f.status] || f.status)}</span></div>
      <div class="body">${esc(f.message)}</div>${f.reply ? `<div class="small" style="margin-top:4px"><b>${A("reply")}:</b> ${esc(f.reply)}</div>` : ""}</div>`).join("") || `<div class="empty">${A("fbNone")}</div>`}`);
  setTimeout(() => $("#fbMsg")?.focus(), 50);
}
async function sendFeedback() {
  const message = $("#fbMsg").value.trim(); if (!message) return;
  if (S.sample) { toast(t("sampleNote")); return closeSheet(); }
  const kind = $("#fbKind .chip.on")?.dataset.k || "idea";
  const { error } = await sb.from("feedback").insert({ kind, message, screen: S.view, app_version: APP_VERSION });
  if (error) return toast(error.message, true);
  toast(A("fbSent")); sheetFeedback(kind);
}

// ---------- shortcuts, reminder buttons and Share from other apps all land here ----------
const FOLD = {
  en: { shareTitle: "Save to Wendy's Hub", shareNote: "Shared from another app. Edit it if you like, then choose where it goes.", asTask: "Add as task", asJournal: "Save as journal note", sharedPrompt: "Saved note", taskAdded: "Added to your tasks" },
  ko: { shareTitle: "Wendy's Hub에 저장", shareNote: "다른 앱에서 공유한 내용이에요. 고치고 싶으면 고친 다음 어디에 둘지 골라요.", asTask: "할 일로 추가", asJournal: "일기 메모로 저장", sharedPrompt: "저장한 메모", taskAdded: "할 일에 추가했어요" },
};
const F = (k) => (FOLD[lang()] || FOLD.en)[k];
async function takeShared() { // what the service worker kept from the Share sheet; read once, then gone
  try { const c = await caches.open("nw-share"), r = await c.match("shared"); if (!r) return null; const d = await r.json(); await c.delete("shared"); return d; } catch { return null; }
}
function sheetShare(d) {
  const parts = [d.title, d.text, d.url].map((x) => (x || "").trim()).filter(Boolean);
  const text = parts.filter((x, i) => parts.indexOf(x) === i && !parts.some((y, j) => j !== i && y.length > x.length && y.includes(x))).join("\n");
  if (!text) return;
  openSheet(`<h3>${esc(F("shareTitle"))}</h3><div class="small muted">${esc(F("shareNote"))}</div>
    <textarea id="shBody" rows="5" maxlength="4000">${esc(text)}</textarea>
    <div class="row"><button class="btn" data-act="shareTask">${F("asTask")}</button><button class="btn" data-act="shareJournal">${F("asJournal")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
}
async function handleOpen(q) {
  if (!S.loaded || S.tour != null) return; // not during the first-run tour
  const go = (v) => { if (!$("#sheet").hidden) closeSheet(); S.view = v; render(); $("#main").scrollTo?.(0, 0); window.scrollTo(0, 0); };
  const show = (el) => el?.scrollIntoView({ behavior: "smooth", block: "center" });
  if (q === "checkin" || q === "rate") {
    go("today");
    const y = add(today(), -1), day = q === "checkin" && rankOn(y) == null ? y : today();
    const el = $(`.ranks [data-day="${day}"]`) || $(".ranks");
    if (el) show(el.closest(".card") || el); else { go("days"); show($(".ranks")); }
  } else if (q === "journal") { go("journal"); sheetWrite("evening", S.journal.find((j) => j.day === today() && j.kind === "evening") || null); }
  else if (q === "task") { go("today"); const i = $("#newTask"); if (i) { show(i); setTimeout(() => i.focus(), 250); } }
  else if (q === "plan") go("calendar");
  else if (q === "weekly") { go("journal"); sheetWeekly(); }
  else if (q === "share") { const d = await takeShared(); if (d) { go("today"); sheetShare(d); } }
}
navigator.serviceWorker?.addEventListener("message", (e) => { if (e.data?.open) handleOpen(e.data.open); }); // reminder tapped while the app is open

// ---------- history: month calendar or month cards (her choice), full day view ----------
const ym = (d) => d.slice(0, 7);
const monthName = (m) => parse(m + "-01").toLocaleDateString(loc(), { year: "numeric", month: "long" });
const journalOn = (d) => S.journal.filter((j) => j.day === d);
const histView = (k, dflt) => localStorage.getItem("nw.view." + k) || dflt;
function viewSwitch(k, dflt) {
  const v = histView(k, dflt);
  return `<div class="seg">${[["cal", t("vCal")], ["list", t("vList")]].map(([x, l]) => `<button class="${v === x ? "on" : ""}" data-act="histView" data-k="${k}" data-v="${x}">${l}</button>`).join("")}</div>`;
}
function monthStats(m) {
  const ds = S.days.filter((d) => ym(d.day) === m && d.rank != null), rs = ds.map((d) => d.rank);
  const best = [...ds].sort((a, b) => b.rank - a.rank || b.day.localeCompare(a.day))[0];
  const jdays = new Set(S.journal.filter((j) => ym(j.day) === m && j.kind === "evening").map((j) => j.day)).size;
  return { n: ds.length, avg: rs.length ? mean(rs) : null, good: rs.filter((r) => r >= 6).length, journaled: jdays, best };
}
function monthSummary(m) {
  const s = monthStats(m);
  if (!s.n && !s.journaled) return `<div class="small muted">${t("monthEmpty")}</div>`;
  return `<div class="msum"><span><b style="color:${s.avg != null ? rankInk(Math.round(s.avg)) : "inherit"}">${s.avg != null ? s.avg.toFixed(1) : "–"}</b> ${t("avg")}</span>
    <span><b>${s.good}</b>/${s.n} ${t("goodShort")}</span><span><b>${s.journaled}</b> ${t("journaledShort")}</span>
    ${s.best ? `<span>${t("bestShort")} <b style="color:${rankInk(s.best.rank)}">${s.best.rank}</b> ${fmtDay(s.best.day, { month: "short", day: "numeric" })}</span>` : ""}</div>`;
}
function monthCalendar(k) {
  const m = S["cal_" + k] || ym(today()), first = parse(m + "-01"), lead = first.getDay();
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const dows = Array.from({ length: 7 }, (_, i) => new Date(2026, 1, 1 + i).toLocaleDateString(loc(), { weekday: "narrow" })); // Feb 1 2026 is a Sunday
  let cells = dows.map((w) => `<div class="mc-h">${w}</div>`).join("") + `<div></div>`.repeat(lead);
  for (let i = 1; i <= days; i++) {
    const d = `${m}-${String(i).padStart(2, "0")}`, row = dayRow(d), r = row?.rank ?? null, fut = d > today();
    const hasJ = journalOn(d).some((j) => j.kind === "evening"), hasH = row?.habits && Object.keys(row.habits).length;
    cells += `<button class="mc-d ${r != null ? "rated" : ""} ${d === today() ? "today" : ""} ${fut ? "fut" : ""}" ${fut ? "disabled" : `data-act="dayView" data-day="${d}"`}
      style="${r != null ? `background:${rankColor(r)};border-color:${rankColor(r)};color:${rankFg(r)}` : ""}">
      <span class="n">${i}</span>${r != null ? `<span class="r">${r}</span>` : ""}
      <span class="marks">${hasJ ? `<i class="dot"></i>` : ""}${hasH ? `<i class="tick">✓</i>` : ""}</span></button>`;
  }
  const canNext = m < ym(today());
  return `<div class="mc-nav"><button class="btn ghost small" data-act="calMove" data-k="${k}" data-n="-1" aria-label="prev">‹</button><b>${monthName(m)}</b>
    <button class="btn ghost small" data-act="calMove" data-k="${k}" data-n="1" ${canNext ? "" : "disabled"} aria-label="next">›</button></div>
    ${monthSummary(m)}<div class="mcal">${cells}</div>
    <div class="small muted mc-key"><span><i class="dot"></i> ${t("keyJournal")}</span><span><i class="tick">✓</i> ${t("keyHabits")}</span></div>`;
}
// Month cards: newest first, the current month open; year headers once there's more than one year.
function monthCards(k, rowsFor) {
  const months = [...new Set([...S.days.map((d) => ym(d.day)), ...S.journal.map((j) => ym(j.day))])].filter((m) => rowsFor(m).length).sort().reverse();
  if (!months.length) return `<div class="empty">${k === "journal" ? t("noEntries") : t("notRanked")}</div>`;
  const open = S["open_" + k] ||= new Set([months[0]]);
  const years = new Set(months.map((m) => m.slice(0, 4)));
  let out = "", lastY = null;
  for (const m of months) {
    if (years.size > 1 && m.slice(0, 4) !== lastY) { lastY = m.slice(0, 4); out += `<div class="yhead">${lastY}</div>`; }
    const s = monthStats(m), rows = rowsFor(m), isOpen = open.has(m);
    out += `<div class="mcard ${isOpen ? "open" : ""}"><button class="mc-head" data-act="monthToggle" data-k="${k}" data-m="${m}">
      <span><b>${monthName(m)}</b><span class="small muted"> · ${k === "journal" ? t("nEntries", rows.length) : t("nDays", s.n)}${s.avg != null ? ` · ${t("avg")} ${s.avg.toFixed(1)}` : ""}</span></span><span class="chev">${isOpen ? "▾" : "▸"}</span></button>
      ${isOpen ? `<div class="mc-body">${rows.join("")}</div>` : ""}</div>`;
  }
  return out;
}
const rankChip = (r) => (r != null ? `<span class="rchip" style="background:${rankColor(r)};color:${rankFg(r)}">${r}</span>` : `<span class="rchip none">·</span>`);
function dayRowsFor(m) {
  return S.days.filter((d) => ym(d.day) === m).sort((a, b) => b.day.localeCompare(a.day)).map((d) => `<button class="hrow" data-act="dayView" data-day="${d.day}">
    ${rankChip(d.rank)}<span class="hmain"><span class="small muted">${fmtDay(d.day)}${d.mood ? ` · ${esc(moodName(d.mood))}` : ""}${journalOn(d.day).length ? " · ✎" : ""}</span>
    ${d.note ? `<span class="hnote">${esc(d.note)}</span>` : ""}</span></button>`);
}
function journalRowsFor(m) {
  return S.journal.filter((j) => ym(j.day) === m).map((j) => `<button class="hrow" data-act="dayView" data-day="${j.day}">
    ${rankChip(rankOn(j.day))}<span class="hmain"><span class="small muted">${fmtDay(j.day)}${j.kind === "weekly" ? ` · ${t("weekly")}` : ""}</span>
    ${j.prompt && j.kind !== "weekly" ? `<span class="small" style="font-weight:600">${esc(j.prompt)}</span>` : ""}<span class="hnote">${esc(j.body.length > 160 ? j.body.slice(0, 160) + "…" : j.body)}</span></span></button>`);
}
function historyCard(k, dflt, rowsFor, title) {
  const v = histView(k, dflt);
  return `<section class="card" id="hist-${k}">${hh(title, k === "journal" ? "journal" : "days", viewSwitch(k, dflt))}${v === "cal" ? monthCalendar(k) : monthCards(k, rowsFor)}</section>`;
}
// Everything captured for one day in one place.
function sheetDayView(d) {
  const row = dayRow(d), L = t("rankLabels"), js = journalOn(d), hs = activeHabits().concat((S.habits || []).filter((h) => !h.active));
  const done = S.tasks.filter((x) => x.status === "done" && x.done_at && iso(new Date(x.done_at)) === d);
  const hab = row?.habits ? Object.keys(row.habits).map((id) => hs.find((h) => h.id === id)).filter(Boolean) : [];
  openSheet(`<h3>${parse(d).toLocaleDateString(loc(), { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</h3>
    ${row?.rank != null ? `<div class="dv-rank"><span class="bigrank" style="color:${rankInk(row.rank)}">${row.rank}</span><span><b>${L[row.rank]}</b>${row.mood ? `<br><span class="muted">${esc(moodName(row.mood))}</span>` : ""}</span></div>` : `<div class="muted">${t("notRanked")}</div>`}
    ${hab.length ? `<div class="chips">${hab.map((h) => `<span class="chip on">${esc(h.emoji || "")} ${esc(h.name)}</span>`).join("")}</div>` : ""}
    ${row?.note ? `<div class="dv-note">“${esc(row.note)}”</div>` : ""}
    ${js.map((j) => `<div class="entry"><div class="small muted">${j.kind === "weekly" ? t("weekly") : esc(j.prompt || t("evening"))}</div><div class="body">${esc(j.body)}</div>
      <button class="link small" data-act="openEntry" data-id="${j.id}">${t("edit")}</button></div>`).join("")}
    ${done.length ? `<div><div class="dayh">${t("tasksDone")}</div>${done.map((x) => `<div class="small">✓ ${esc(x.title)}</div>`).join("")}</div>` : ""}
    <div class="row"><button class="btn" data-act="dayEdit" data-day="${d}">${row?.rank != null ? t("editDay") : t("rateDay")}</button>
      ${d === today() || js.some((j) => j.kind === "evening") ? "" : `<button class="btn ghost" data-act="writeFor" data-day="${d}">${t("write")}</button>`}
      <button class="btn ghost" data-act="close">${lang() === "ko" ? "닫기" : "Close"}</button></div>`);
}

// ---------- views ----------
const ICONS = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  journal: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  days: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  insights: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
const VIEWS = ["today", "calendar", "journal", "days", "insights", "settings"];
function nav() {
  const b = VIEWS.map((v) => `<button class="${S.view === v ? "on" : ""}" data-act="go" data-v="${v}">${icon(v)}<span>${t(v === "calendar" ? "plan" : v)}</span></button>`).join("");
  $("#nav").innerHTML = b; $("#tabbar").innerHTML = b;
}
function render() {
  if (!S.user) return;
  if (!S.loaded) { $("#main").innerHTML = `<div class="loading">…</div>`; return; }
  nav();
  setTimeout(drawTour, 0);
  const bar = S.sample ? `<div class="samplebar"><span>${t("sampleBanner")} ${help("examples")}</span>${S.tour == null ? `<button class="btn small" data-act="sampleExit">${t("sampleExit")}</button>` : ""}</div>` : "";
  $("#main").innerHTML = `<div class="page">${bar}${({ guide: vGuide, today: vToday, insights: vInsights, calendar: vCalendar, journal: vJournal, days: vDays, settings: vSettings })[S.view]()}</div>`;
}

function rankPicker(day, sel) {
  const L = t("rankLabels");
  return `<div class="scale small muted"><span>1 ${L[1]}</span><span>5 ${L[5]}</span><span>9 ${L[9]}</span></div><div class="ranks">${Array.from({ length: 9 }, (_, i) => i + 1).map((r) =>
    `<button class="${sel === r ? "on" : ""}" style="${sel === r ? `background:${rankColor(r)};color:${rankFg(r)}` : `box-shadow:inset 0 -3px 0 ${rankColor(r)}`}" data-act="rank" data-day="${day}" data-r="${r}" title="${r} · ${L[r]}">${r}</button>`).join("")}</div>
    ${sel ? `<div class="ranklbl" style="color:${rankInk(sel)}">${sel} · ${L[sel]}</div>` : ""}`;
}
function moodChips(day, sel) {
  return `<div class="chips">${moodsList().map((m) => `<button class="chip ${sel === m.key ? "on" : ""}" data-act="mood" data-day="${day}" data-m="${esc(m.key)}">${esc(m.emoji || "")} ${esc(moodLabel(m))}</button>`).join("")}</div>`;
}
const habitsOn = () => S.sample || S.settings?.habits_enabled;
const activeHabits = () => (S.habits || []).filter((h) => h.active);
function habitChips(day) {
  const hs = activeHabits(); if (!habitsOn() || !hs.length) return "";
  const done = dayRow(day)?.habits || {};
  return `<label class="f">${t("habits")}<div class="chips">${hs.map((h) => `<button class="chip ${done[h.id] ? "on" : ""}" data-act="habit" data-day="${day}" data-h="${h.id}">${esc(h.emoji || "")} ${esc(h.name)}</button>`).join("")}</div></label>`;
}
function checkinCard(day, label) {
  const row = dayRow(day);
  return `<section class="card stack">${hh(t("checkin"), "checkin", `<span class="muted small">${fmtDay(day)}</span>`)}
    <div class="prompt">${t("howWas", label)}</div>
    ${rankPicker(day, row?.rank)}
    <label class="f">${t("mood")}${moodChips(day, row?.mood)}</label>
    ${habitChips(day)}
    <input type="text" id="note-${day}" placeholder="${t("notePh")}" value="${esc(row?.note)}">
    <button class="btn wide" data-act="checkinDone" data-day="${day}" ${row?.rank ? "" : "disabled"}>${t("done")}</button>
  </section>`;
}
function eventsFor(day) { const mine = new Set(S.tasks.map((x) => x.gcal_event_id).filter(Boolean)); return (S.events || []).filter((e) => e.day === day && !mine.has(e.id)); }
// Plan: app tasks with a time, plus Google events when connected. Google events are read-only here; nothing in the app is replaced by them.
function eventsCard(days, title) {
  const blocks = days.map((d) => {
    const xs = S.tasks.filter((x) => x.status === "open" && x.scheduled_start && iso(new Date(x.scheduled_start)) === d)
      .map((x) => ({ t: x.scheduled_start, html: `<div class="ev"><span class="t">${fmtTime(x.scheduled_start)}</span><span class="bar" style="background:var(--accent)"></span><span class="title">${esc(x.title)}${x.scheduled_end ? ` <span class="muted small">– ${fmtTime(x.scheduled_end)}</span>` : ""}${x.gcal_event_id ? ` <span class="gtag">G</span>` : ""}</span></div>` }));
    const evs = eventsFor(d).map((e) => ({ t: e.allDay ? "0" : e.start, html: `<div class="ev"><span class="t">${e.allDay ? t("allDay") : fmtTime(e.start)}</span><span class="bar" style="background:${e.color || "var(--blue)"}"></span><span class="title">${esc(e.title)}</span></div>` }));
    const all = [...xs, ...evs].sort((a, b) => a.t.localeCompare(b.t));
    if (!all.length) return ""; // empty days fall through to planEmpty()
    return (days.length > 1 ? `<div class="dayh">${d === today() ? t("today") : fmtDay(d)}</div>` : "") + (all.map((x) => x.html).join("") || `<div class="empty">${t("noEvents")}</div>`);
  }).join("");
  const foot = days.length > 1 && GOOGLE && !gtok() ? `<div class="small muted" style="margin-top:8px">${t(localStorage.getItem("nw.gconnected") ? "gExpired" : "calOff")}${localStorage.getItem("nw.gconnected") ? ` <button class="link small" data-act="google">${t("reconnect")}</button>` : ""}</div>` : "";
  return `<section class="card">${hh(title, "plan")}${blocks || planEmpty(days.length === 1)}${foot}</section>`;
}
function planEmpty(todayOnly) {
  const now = new Date().toISOString();
  const next = S.tasks.filter((x) => x.status === "open" && x.scheduled_start && x.scheduled_start > now).sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start))[0];
  if (todayOnly) return `<div class="emptystate small"><div>${t("planFreeToday")}</div>
    ${next ? `<div class="muted" style="margin-top:4px">${t("nextUp")}: <b style="color:var(--text)">${esc(next.title)}</b> · ${fmtDay(iso(new Date(next.scheduled_start)), { weekday: "short", month: "short", day: "numeric" })} ${fmtTime(next.scheduled_start)}</div>`
      : `<button class="link small" data-act="go" data-v="calendar" style="margin-top:4px">${t("planSomething")} ›</button>`}</div>`;
  return `<div class="emptystate">${icon("calendar")}<div class="es-t">${t("planEmptyT")}</div><div class="small muted">${t("planEmptyB")}</div>
    <button class="btn small" data-act="focusTask">${t("addTask")}</button></div>`;
}
function taskRow(x) {
  const late = x.due_date && x.due_date < today();
  const when = x.scheduled_start ? `${fmtDay(iso(new Date(x.scheduled_start)), { month: "short", day: "numeric" })} ${fmtTime(x.scheduled_start)}`
    : x.due_date ? `${late ? t("overdue") : t("due")} ${fmtDay(x.due_date, { month: "short", day: "numeric" })}` : "";
  return `<div class="item ${x.status === "done" ? "done" : ""}"><button class="check" data-act="toggle" data-id="${x.id}" aria-label="done"></button>
    <div><div class="title">${esc(x.title)}</div>${when ? `<div class="meta" style="${late && !x.scheduled_start ? "color:var(--move)" : ""}">${when}</div>` : ""}</div>
    ${x.status === "open" && !x.scheduled_start ? `<button class="btn ghost small" data-act="sched" data-id="${x.id}">${t("schedule")}</button>` : "<span></span>"}</div>`;
}
function tasksCard(filter, title, withAdd = true) {
  const doneToday = S.tasks.filter((x) => x.status === "done" && x.done_at && iso(new Date(x.done_at)) === today() && filter(x));
  const open = S.tasks.filter((x) => x.status === "open" && filter(x));
  return `<section class="card">${hh(title, "tasks")}<div class="list">${[...open, ...doneToday].map(taskRow).join("") || `<div class="empty">${t("noTasks")}</div>`}</div>
    ${withAdd ? `<div class="addrow"><input type="text" id="newTask" placeholder="${t("addTask")}"><button class="btn" data-act="addTask">${t("add")}</button></div>` : ""}</section>`;
}
function journalPrompt() {
  const p = PROMPTS[lang()][S.promptIx % PROMPTS.en.length];
  const done = S.journal.find((j) => j.day === today() && j.kind === "evening");
  return `<section class="card stack">${hh(t("evening"), "journal", done ? `<span class="small" style="color:var(--accent)">${t("saved")}</span>` : "")}
    <div class="prompt">${esc(done?.prompt || p)}</div>
    ${done ? `<div class="entry"><div class="body">${esc(done.body)}</div></div><button class="btn ghost small" data-act="openEntry" data-id="${done.id}">${t("edit")}</button>`
      : `<div class="row"><button class="btn" data-act="write" data-kind="evening">${t("write")}</button><button class="link" data-act="nextPrompt">${t("newPrompt")}</button></div>`}</section>`;
}
function vToday() {
  const y = add(today(), -1), hour = new Date().getHours();
  const hi = `<div class="head"><h1 class="h1t">${greet()}${help("today")}</h1><div class="sub">${parse(today()).toLocaleDateString(loc(), { weekday: "long", month: "long", day: "numeric" })}</div></div>`;
  const left = [rankOn(y) == null || S.checkinOpen === y ? checkinCard(y, t("yesterday")) : "", eventsCard([today()], t("plan")),
    tasksCard((x) => !x.due_date || x.due_date <= today() || (x.scheduled_start && iso(new Date(x.scheduled_start)) === today()), t("tasks"))].join("");
  const right = [S.ins?.daily?.n_all ? `<section class="card">${hh(t("insights"), "insights", `<button class="link small" data-act="go" data-v="insights">${t("seeAll")} ›</button>`)}<div class="stack">${dailyInsights()}</div></section>` : "", hour >= 17 ? journalPrompt() : "", weekStrip(), hour < 17 ? journalPrompt() : ""].join("");
  return hi + `<div class="panes"><div class="col">${left}</div><div class="col">${right}</div></div>`;
}
function weekStrip() {
  const ds = Array.from({ length: 7 }, (_, i) => add(today(), i - 7));
  const rs = ds.map(rankOn).filter((r) => r != null);
  return `<section class="card">${hh(t("lastWeek"), "days", `<span class="muted small">${t("avg")} ${rs.length ? mean(rs).toFixed(1) : "–"}</span>`)}
    <div class="week">${ds.map((d) => { const r = rankOn(d); return `<div class="wday" data-act="day" data-day="${d}" style="${r != null ? `border-color:${rankColor(r)}` : ""}"><div class="d">${fmtDay(d, { weekday: "short" })}</div><div class="v" style="color:${rankInk(r)}">${r ?? "·"}</div></div>`; }).join("")}</div></section>`;
}

// ---------- insights ----------
const insLine = (txt, color) => `<div class="insl"${color ? ` style="border-color:${color}"` : ""}>${txt}</div>`;
const moodName = (k) => { const m = [...moodsList(), ...DEFAULT_MOODS].find((x) => x.key === k); return m ? moodLabel(m) : k; };
const sgn = (x) => (x > 0 ? "+" : x < 0 ? "−" : "±") + Math.abs(x).toFixed(1);
const LIFT_MIN = 0.3; // smaller differences are noise on a 1 to 9 scale
function dailyInsights() {
  const D = S.ins?.daily; if (!D) return "";
  const out = [];
  if (D.yesterday) out.push(insLine(esc(t("yRank", D.yesterday.rank, D.n30 >= 5 ? +D.avg30 : null)), rankColor(D.yesterday.rank)));
  else if (D.n_all) out.push(insLine(t("noY")));
  if (D.streak >= 2) out.push(insLine(t("streak", D.streak), "var(--accent)"));
  if (D.tasks_today || D.overdue) out.push(insLine(t("taskLine", D.tasks_today, D.overdue)));
  for (const o of D.on_this_day || []) {
    const lbl = o.day.slice(5) === today().slice(5) ? t("agoYear") : t("agoMonth");
    out.push(insLine(`<b>${lbl}</b> · <b style="color:${rankInk(o.rank)}">${o.rank}</b>${o.note ? ` ${esc(o.note)}` : ""}`, rankColor(o.rank)));
  }
  return out.join("") || `<div class="empty">${t("none")}</div>`;
}
function weekTiles() {
  const W = S.ins?.weekly, D = S.ins?.daily; if (!W) return "";
  const delta = W.prev_n >= 3 && W.n ? +(W.avg - W.prev_avg).toFixed(1) : null;
  const tile = (label, big, sub, color) => `<div class="tile"><div class="lbl">${label}</div><div class="big" style="${color ? `color:${color}` : ""}">${big}</div><div class="small muted">${sub || "&nbsp;"}</div></div>`;
  return `<div class="tiles">
    ${tile(t("tWeekAvg"), W.n ? (+W.avg).toFixed(1) : "–", delta == null ? t("tDays", W.n) : `${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta).toFixed(1)} ${t("vsLast")}`, W.n ? rankInk(Math.round(W.avg)) : "")}
    ${tile(t("tGood"), `${W.good_days}<span class="of">/${W.n}</span>`, t("tGoodSub"))}
    ${(D?.streak ?? 0) >= 2 ? tile(t("tStreak"), D.streak, t("tStreakSub")) : tile(t("tLogged"), D?.n_all ?? 0, t("tLoggedSub"))}
    ${tile(t("tJournal"), `${W.journal_days ?? 0}<span class="of">/7</span>`, t("tJournalSub"))}
  </div>`;
}
function weeklyInsights() {
  const W = S.ins?.weekly; if (!W || !W.n) return `<div class="empty">${t("none")}</div>`;
  const out = [];
  if (W.best && W.n >= 2) out.push(insLine(`<b>${t("best")}</b> · ${fmtDay(W.best.day)} · <b style="color:${rankInk(W.best.rank)}">${W.best.rank}</b>${W.best.note ? ` ${esc(W.best.note)}` : ""}`, rankColor(W.best.rank)));
  if (W.low && W.n >= 3 && W.low.day !== W.best?.day && W.low.rank < W.best.rank) out.push(insLine(`<b>${t("low")}</b> · ${fmtDay(W.low.day)} · <b style="color:${rankInk(W.low.rank)}">${W.low.rank}</b>${W.low.note ? ` ${esc(W.low.note)}` : ""}`, rankColor(W.low.rank)));
  if (W.moods) out.push(insLine(`<b>${t("moodWk")}</b> · ${Object.entries(W.moods).sort((a, b) => b[1] - a[1]).map(([m, n]) => `${moodName(m)} ${n}`).join(", ")}`));
  if (W.tasks_done || W.tasks_done_prev) out.push(insLine(t("tasksWk", W.tasks_done, W.tasks_done_prev || null)));
  return out.join("") || `<div class="empty">${t("none")}</div>`;
}
// Each pattern = how much higher or lower those days run than her usual, after shrinking small samples (see "How is this calculated?").
function patternRows() {
  const P = S.ins?.patterns; if (!P) return [];
  const rows = [];
  for (const h of P.habits || []) if (habitsOn() && h.n_with >= 4 && h.n_without >= 4 && h.lift != null && Math.abs(h.lift) >= LIFT_MIN)
    rows.push({ label: `${esc(h.emoji || "")} ${esc(h.name)}`, lift: +h.lift, sub: t("nVs", h.n_with, h.n_without), kind: t("kHabit") });
  const j = P.journal; if (j && j.n_with >= 5 && j.n_without >= 5 && j.lift != null && Math.abs(j.lift) >= LIFT_MIN)
    rows.push({ label: t("pJournal"), lift: +j.lift, sub: t("nVs", j.n_with, j.n_without), kind: t("kJournal") });
  if ((P.weekday || []).length >= 4) { // only her best and lowest weekday, so a week of small wiggles doesn't crowd out habits
    const byLift = [...P.weekday].sort((a, b) => b.lift - a.lift), pickW = [byLift[0], byLift[byLift.length - 1]];
    for (const w of pickW) if (w && Math.abs(w.lift) >= LIFT_MIN) rows.push({ label: t("dows")[w.dow], lift: +w.lift, sub: t("nDays", w.n), kind: t("kDay") });
  }
  // Moods are left out on purpose: she picks the mood with the rating, so "great days rate higher" is circular.
  return rows.sort((a, b) => Math.abs(b.lift) - Math.abs(a.lift)).slice(0, 8);
}
function patternCard() {
  const rows = patternRows(), mu = S.ins?.mu, n = S.ins?.n90 ?? 0;
  const body = rows.length ? rows.map((r) => {
    const pct = Math.min(50, (Math.abs(r.lift) / 2) * 50), pos = r.lift > 0;
    return `<div class="prow"><div class="pl"><div class="pn">${r.label}</div><div class="small muted">${r.kind} · ${r.sub}</div></div>
      <div class="pbar"><i class="mid"></i><b style="${pos ? `left:50%;width:${pct}%;background:var(--accent)` : `right:50%;width:${pct}%;background:var(--blue)`}"></b></div>
      <div class="pv" style="color:${pos ? "var(--accent)" : "var(--blue)"}">${sgn(r.lift)}</div></div>`;
  }).join("") : `<div class="empty">${n >= 14 ? t("noPatterns") : t("notYet")}</div>`;
  return `<section class="card">${hh(t("patterns"), "patterns", mu != null && n ? `<span class="muted small">${t("vsUsual", (+mu).toFixed(1))}</span>` : "")}${body}
    <details class="how"><summary>${t("howTitle")}</summary><div class="small">${t("howBody")}</div></details></section>`;
}
function vInsights() {
  return `${head(t("insights"), "insights")}${weekTiles()}<div class="panes"><div class="col">
    ${patternCard()}
    <section class="card"><h2>${t("dailyIns")}</h2><div class="stack">${dailyInsights()}</div></section></div>
    <div class="col"><section class="card">${hh(t("weeklyIns"), "weekly")}<div class="stack">${weeklyInsights()}</div></section>${weekStrip()}</div></div>`;
}
function vCalendar() {
  const ds = Array.from({ length: 8 }, (_, i) => add(today(), i));
  return `${head(t("plan"), "plan")}<div class="panes"><div class="col">${eventsCard(ds, t("comingUp"))}</div>
    <div class="col">${tasksCard((x) => !x.scheduled_start, t("unscheduled"))}${tasksCard((x) => !!x.scheduled_start && iso(new Date(x.scheduled_start)) >= today(), t("scheduled"), false)}</div></div>`;
}
function vJournal() {
  return `${head(t("journal"), "journal", `<button class="btn ghost" data-act="weekly">${t("weekly")}</button>`)}
    <div class="panes"><div class="col">${journalPrompt()}</div>
    <div class="col">${historyCard("journal", "list", journalRowsFor, t("entries"))}</div></div>`;
}
// Year at a glance: one row per month, one column per day of the month, so the whole year fits the card width.
const rankKey = () => { const L = t("rankLabels"); return `<div class="rkey"><span>${L[1]}</span>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((r) => `<i style="background:${rankColor(r)};color:${rankFg(r)}" title="${r} · ${L[r]}">${r}</i>`).join("")}<span>${L[9]}</span></div>`; };
function heatmap(year) {
  const td = today(), L = t("rankLabels");
  let out = `<span></span>` + Array.from({ length: 31 }, (_, i) => `<span class="yh">${[1, 8, 15, 22, 29].includes(i + 1) ? i + 1 : ""}</span>`).join("");
  for (let mo = 1; mo <= 12; mo++) {
    const m = `${year}-${String(mo).padStart(2, "0")}`, n = new Date(year, mo, 0).getDate();
    out += `<button class="ym" data-act="yearMonth" data-m="${m}" ${m > ym(td) ? "disabled" : ""}>${parse(m + "-01").toLocaleDateString(loc(), { month: "short" })}</button>`;
    for (let i = 1; i <= 31; i++) {
      if (i > n) { out += `<i class="x"></i>`; continue; }
      const d = `${m}-${String(i).padStart(2, "0")}`, r = rankOn(d);
      out += d > td ? `<i class="fut"></i>`
        : `<i class="${d === td ? "today" : ""}" data-act="day" data-day="${d}" ${r != null ? `style="background:${rankColor(r)}"` : ""} title="${fmtDay(d)}: ${r != null ? `${r} · ${L[r]}` : t("notRanked")}"></i>`;
    }
  }
  return `<div class="yr">${out}</div>`;
}
function vDays() {
  const now = new Date().getFullYear(), first = S.days.reduce((a, d) => Math.min(a, +d.day.slice(0, 4)), now);
  const yr = Math.min(now, Math.max(first, S.year || now)), rs = S.days.filter((d) => d.day.startsWith(String(yr)) && d.rank != null).map((d) => d.rank);
  return `${head(t("days"), "days")}<div class="panes"><div class="col">
    <section class="card"><div class="mc-nav"><button class="btn ghost small" data-act="yearMove" data-n="-1" ${yr > first ? "" : "disabled"} aria-label="prev">‹</button><b>${yr}</b>
      <button class="btn ghost small" data-act="yearMove" data-n="1" ${yr < now ? "" : "disabled"} aria-label="next">›</button></div>
    <div class="msum"><span><b style="color:${rs.length ? rankInk(Math.round(mean(rs))) : "inherit"}">${rs.length ? mean(rs).toFixed(1) : "–"}</b> ${t("avg")}</span><span><b>${rs.filter((r) => r >= 6).length}</b>/${rs.length} ${t("goodShort")}</span></div>
    ${heatmap(yr)}${rankKey()}
    <div class="ykey"><span><i></i>${t("notRanked")}</span><span><i class="fut"></i>${t("keyFuture")}</span><span>${t("keyTapMonth")}</span></div></section>
    ${checkinCard(today(), lang() === "ko" ? "오늘" : "today")}</div>
    <div class="col">${historyCard("days", "cal", dayRowsFor, t("history"))}</div></div>`;
}
function vSettings() {
  const st = S.settings, th = localStorage.getItem("nw.theme") || "auto", ac = localStorage.getItem("nw.accent") || "pink";
  const chosen = st.calendars?.length ? st.calendars : S.cals.filter((c) => c.primary || c.selected).map((c) => c.id);
  return `${head(t("settings"), null, `<button class="btn ghost small" data-act="guide">${esc(H("guide"))}</button>`)}<div class="panes"><div class="col"><section class="card stack">
    <label class="f">${t("name")}<input type="text" id="setName" value="${esc(st.display_name)}" placeholder="${t("namePh")}"></label>
    <label class="f">${t("greetLbl")}<input type="text" id="setGreet" value="${esc(st.greeting)}" placeholder="${t("greetPh")}" maxlength="60"></label>
    <label class="f">${t("language")}<div class="chips">${[["en", "English"], ["ko", "한국어"]].map(([v, l]) => `<button class="chip ${st.language === v ? "on" : ""}" data-act="lang" data-v="${v}">${l}</button>`).join("")}</div></label>
    <label class="f">${t("theme")}<div class="chips">${[["auto", t("auto")], ["paper", t("light")], ["midnight", t("dark")]].map(([v, l]) => `<button class="chip ${th === v ? "on" : ""}" data-act="theme" data-v="${v}">${l}</button>`).join("")}</div></label>
    <label class="f">${t("accent")}<div class="chips">${[["pink", "#D2557A"], ["salmon", "#D9694C"], ["mint", "#0C9469"], ["blue", "#2A72C2"], ["violet", "#6352CF"]].map(([v, c]) => `<button class="chip ${ac === v ? "on" : ""}" data-act="accent" data-v="${v}" style="color:${c}" aria-label="${v}">●</button>`).join("")}</div></label>
    <button class="btn" data-act="saveSettings">${t("save")}</button></section>
    ${moodsCard()}${habitsCard()}</div>
    <div class="col">${notifCard()}${calendarCard()}
    ${aboutCard()}
    <section class="card stack">${hh(t("account"), "privacy")}<div class="small muted">${esc(S.user.user_metadata?.username || S.user.email)}</div>
      <div class="addrow"><input type="password" id="newPw" placeholder="${t("newPw")}" autocomplete="new-password"><button class="btn ghost" data-act="changePw">${t("changePw")}</button></div>
      <button class="btn ghost" data-act="replayTour">${t("showTour")}</button>
      <button class="btn ghost" data-act="sampleSee">${t("sampleSee")}</button>
      <button class="btn ghost" data-act="guide">${esc(H("guide"))}</button>
      <button class="btn ghost" data-act="signout">${t("signout")}</button></section></div></div>`;
}

function moodsCard() {
  const ms = moodsList(), custom = Array.isArray(S.settings?.moods) && S.settings.moods.length;
  return `<section class="card stack">${hh(t("moodsTitle"), "personalize")}
    <div class="small muted">${t("moodsNote")}</div>
    <div class="chips">${ms.map((m) => `<span class="chip on editable">${esc(m.emoji || "")} ${esc(moodLabel(m))}<button class="x" data-act="moodDel" data-k="${esc(m.key)}" aria-label="${t("habitRemove")}">×</button></span>`).join("")}</div>
    <div class="addrow" style="grid-template-columns:64px 1fr auto"><input type="text" id="moodEmoji" placeholder="🙂" maxlength="4" style="text-align:center"><input type="text" id="moodName" placeholder="${t("moodNamePh")}" maxlength="24"><button class="btn" data-act="moodAdd">${t("habitAdd")}</button></div>
    ${custom ? `<button class="link small" data-act="moodReset" style="justify-self:start">${t("moodReset")}</button>` : ""}
  </section>`;
}
function calendarCard() {
  const on = GOOGLE && !!localStorage.getItem("nw.gconnected");
  const chosen = S.settings.calendars?.length ? S.settings.calendars : S.cals.filter((c) => c.primary || c.selected).map((c) => c.id);
  return `<section class="card stack">${hh("Google Calendar", "plan")}
    <label class="row" style="font-weight:600"><input type="checkbox" data-act="gToggle" ${on ? "checked" : ""} ${GOOGLE ? "" : "disabled"}>${t("gToggle")}</label>
    ${!GOOGLE ? `<div class="small muted">${t("gSoon")}</div>` : ""}
    ${on && S.cals.length ? `<label class="f">${t("calendars")}<div class="stack">${S.cals.map((c) => `<label class="row small" style="color:var(--text);font-weight:500"><input type="checkbox" data-cal="${esc(c.id)}" ${chosen.includes(c.id) ? "checked" : ""}><span style="width:10px;height:10px;border-radius:3px;background:${c.color}"></span>${esc(c.name)}</label>`).join("")}</div></label>` : ""}
    ${on && !gtok() ? `<button class="btn ghost small" data-act="google">${t("reconnect")}</button>` : ""}
    <div class="small muted">${t("gNote")}</div></section>`;
}
function habitsCard() {
  const on = habitsOn(), hs = activeHabits(), names = new Set(hs.map((h) => h.name));
  return `<section class="card stack">${hh(t("habitsTitle"), "habits")}
    <label class="row" style="font-weight:600"><input type="checkbox" data-act="habitsToggle" ${S.settings.habits_enabled || S.sample ? "checked" : ""} ${S.sample ? "disabled" : ""}>${t("habitsToggle")}</label>
    <div class="small muted">${t("habitsNote")}</div>
    ${on ? `<div class="list">${hs.map((h) => `<div class="item" style="grid-template-columns:28px 1fr auto"><span>${esc(h.emoji || "•")}</span><span class="title">${esc(h.name)}</span><button class="link small" data-act="habitDel" data-id="${h.id}">${t("habitRemove")}</button></div>`).join("")}</div>
      <div class="addrow" style="grid-template-columns:64px 1fr auto"><input type="text" id="habitEmoji" placeholder="🙂" maxlength="4" style="text-align:center"><input type="text" id="habitName" placeholder="${t("habitNamePh")}"><button class="btn" data-act="habitAdd">${t("habitAdd")}</button></div>
      <div class="small muted">${t("habitSuggest")}</div>
      <div class="chips">${t("habitSugs").filter(([, n]) => !names.has(n)).map(([e, n]) => `<button class="chip" data-act="habitSug" data-e="${e}" data-n="${esc(n)}">${e} ${esc(n)}</button>`).join("")}</div>` : ""}
  </section>`;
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
  await saveSettings({ push_checkin: true, push_journal: true, push_weekly: true });
  testPush();
}
async function disablePush() {
  if (S.pushSub) { await sb.from("push_subscriptions").delete().eq("endpoint", S.pushSub.endpoint); await S.pushSub.unsubscribe().catch(() => {}); }
  S.pushSub = null;
  const { count } = await sb.from("push_subscriptions").select("id", { count: "exact", head: true });
  if (!count) await saveSettings({ push_checkin: false, push_journal: false, push_weekly: false }); else render();
}
async function testPush() {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${CONFIG.supabaseUrl}/functions/v1/send-reminders`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}`, apikey: CONFIG.supabaseKey }, body: JSON.stringify({ test: true }) });
  const j = await r.json().catch(() => ({}));
  toast(j.sent ? t("notifSent") : j.error || t("notifNone"), !j.sent);
}
function notifCard() {
  const st = S.settings, on = !!S.pushSub;
  return `<section class="card stack">${hh(t("notif"), "reminders")}
    ${on ? `<div class="small" style="color:var(--accent);font-weight:600">${t("notifActive")}</div>
      <label class="row small" style="font-weight:500"><input type="checkbox" data-act="pushFlag" data-k="push_checkin" ${st.push_checkin ? "checked" : ""}>${t("pushCheckin")}</label>
      <label class="row small" style="font-weight:500"><input type="checkbox" data-act="pushFlag" data-k="push_journal" ${st.push_journal ? "checked" : ""}>${t("pushJournal")}</label>
      <label class="row small" style="font-weight:500"><input type="checkbox" data-act="pushFlag" data-k="push_weekly" ${st.push_weekly ? "checked" : ""}>${t("pushWeekly")}</label>
      <div class="row"><button class="btn ghost small" data-act="pushTest">${t("notifTest")}</button><button class="btn ghost small" data-act="pushOff">${t("notifOff")}</button></div>`
    : `<button class="btn" data-act="pushOn">${t("notifOn")}</button>${IOS && !STANDALONE ? `<div class="small muted">${t("notifIos")}</div>` : ""}`}
    <div class="row"><span class="small">${t("checkinAt")}</span><input type="time" id="setCk" value="${(st.checkin_reminder || "").slice(0, 5)}" style="width:auto"><span class="small">${t("journalAt")}</span><input type="time" id="setJr" value="${(st.journal_reminder || "").slice(0, 5)}" style="width:auto"></div>
    <div class="small muted">${t("remindNote")}</div></section>`;
}

// ---------- example mode (client-side only, never saved) ----------
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function sampleData() {
  const r = rng(7), ko = lang() === "ko", td = today(), pick = (a) => a[Math.floor(r() * a.length)];
  const notes = ko ? ["친구랑 카페", "공부 오래 한 날", "강변 산책", "집에서 뒹굴뒹굴", "큰 일 하나 끝!", "조용한 하루", "맛있는 저녁 외식", "정신없이 바쁜 날", "운동 잘 됨", "가족이랑 오래 통화"]
    : ["Café with a friend", "Long study day", "Walk by the river", "Lazy day at home", "Finished a big task!", "Quiet day", "Dinner out", "Hectic busy day", "Good workout", "Long call with family"];
  const bodies = ko ? ["오늘은 생각보다 잘 버텼다. 공부한 만큼 조금씩 쌓이는 느낌.", "피곤했지만 산책하고 나니 머리가 맑아졌다.", "친구랑 얘기하니까 마음이 가벼워졌다. 자주 연락해야지.", "계획한 걸 다 못 했지만 괜찮다. 내일 다시."]
    : ["Held up better than I expected today. The studying is slowly adding up.", "Tired, but the walk cleared my head.", "Talking with a friend made everything feel lighter. Should call more often.", "Didn't finish everything I planned, and that's okay. Tomorrow again."];
  const habits = (ko ? [["📚", "공부"], ["🏃", "운동"], ["👯", "친구 만남"]] : [["📚", "Studied"], ["🏃", "Exercised"], ["👯", "Saw friends"]])
    .map(([emoji, name], i) => ({ id: "sh" + i, name, emoji, active: true, created_at: add(td, -85) }));
  const days = [], journal = [];
  for (let i = 2; i <= 80; i++) {
    if (i > 8 && r() < 0.07) continue; // keep the last week full so weekly insights look lived-in
    const day = add(td, -i), dow = parse(day).getDay(), wrote = i <= 45 && r() < 0.45;
    const did = { sh0: r() < 0.55, sh1: r() < 0.35, sh2: (dow === 5 || dow === 6) ? r() < 0.6 : r() < 0.15 };
    let x = 5.4 + (dow === 0 || dow === 6 ? 0.7 : 0) + (wrote ? 0.4 : 0) + (did.sh0 ? 0.5 : 0) + (did.sh1 ? 0.9 : 0) + (did.sh2 ? 0.8 : 0) + (r() - 0.5) * 3;
    if (r() < 0.06) x -= 2.5;
    const rank = Math.max(2, Math.min(9, Math.round(x)));
    const mood = rank >= 8 ? pick(["great", "good"]) : rank >= 6 ? pick(["good", "calm", "good"]) : rank === 5 ? pick(["calm", "tired"]) : pick(["tired", "stressed", "sad"]);
    days.push({ id: "sd" + i, day, rank, mood, note: r() < 0.8 ? pick(notes) : null, habits: Object.fromEntries(Object.entries(did).filter(([, v]) => v)) });
    if (wrote) journal.push({ id: "sj" + i, day, kind: "evening", prompt: PROMPTS[lang()][i % PROMPTS.en.length], body: pick(bodies), created_at: day + "T21:30:00" });
  }
  const at = (d, h) => new Date(`${d}T${h}:00`).toISOString();
  const tasks = [
    { id: "st1", title: ko ? "이메일 답장하기" : "Reply to emails", due_date: td, status: "open", sort_order: 1 },
    { id: "st2", title: ko ? "공부 시간" : "Study session", due_date: add(td, 1), scheduled_start: at(add(td, 1), "15:00"), scheduled_end: at(add(td, 1), "17:00"), status: "open", sort_order: 2 },
    { id: "st3", title: ko ? "장보기" : "Grocery run", due_date: add(td, -1), status: "open", sort_order: 3 },
    { id: "st4", title: ko ? "도서관 책 반납" : "Return library books", status: "done", done_at: new Date().toISOString(), sort_order: 4 },
    { id: "st5", title: ko ? "요가" : "Yoga", due_date: add(td, 3), scheduled_start: at(add(td, 3), "18:30"), scheduled_end: at(add(td, 3), "19:30"), status: "open", sort_order: 5 },
  ];
  return { days: days.sort((a, b) => b.day.localeCompare(a.day)), journal, tasks, habits };
}
// Same math as public.insights() in the database (v2: shrinkage toward her usual), run on the example data.
function computeInsights(days = S.days, journal = S.journal, tasks = S.tasks, habits = S.habits, td = today()) {
  const K = 3, d = days.filter((x) => x.rank != null), sum = (a) => a.reduce((s, x) => s + x.rank, 0);
  const avg = (a) => (a.length ? +(sum(a) / a.length).toFixed(2) : null), between = (x, a, b) => x.day >= a && x.day <= b;
  const d90 = d.filter((x) => between(x, add(td, -90), add(td, -1))), mu = d90.length ? sum(d90) / d90.length : 5;
  const shrunk = (a) => (sum(a) + K * mu) / (a.length + K);
  const y = d.find((x) => x.day === add(td, -1)), w = d.filter((x) => between(x, add(td, -7), add(td, -1))), pw = d.filter((x) => between(x, add(td, -14), add(td, -8)));
  const m30 = d.filter((x) => between(x, add(td, -30), add(td, -1)));
  const set = new Set(d.map((x) => x.day)); let streak = 0;
  if (set.has(td) || set.has(add(td, -1))) { let c = set.has(td) ? td : add(td, -1); while (set.has(c)) { streak++; c = add(c, -1); } }
  const mAgo = (() => { const x = parse(td); x.setMonth(x.getMonth() - 1); return iso(x); })(), yAgo = add(td, -365);
  const evening = new Set(journal.filter((j) => j.kind === "evening").map((j) => j.day));
  const iso8 = (s) => { const g = parse(s).getDay(); return g === 0 ? 7 : g; };
  const by = (arr, key) => arr.reduce((m, x) => ((m[key(x)] ||= []).push(x), m), {});
  const r2 = (x) => +x.toFixed(2);
  const wd = Object.entries(by(d90, (x) => iso8(x.day))).filter(([, a]) => a.length >= 3).map(([k, a]) => ({ dow: +k, n: a.length, avg: avg(a), lift: r2(shrunk(a) - mu) })).sort((a, b) => a.dow - b.dow);
  const md = Object.entries(by(d90.filter((x) => x.mood), (x) => x.mood)).filter(([, a]) => a.length >= 3).map(([k, a]) => ({ mood: k, n: a.length, avg: avg(a), lift: r2(shrunk(a) - mu) })).sort((a, b) => b.avg - a.avg);
  const d60 = d.filter((x) => between(x, add(td, -60), add(td, -1))), jw = d60.filter((x) => evening.has(x.day)), jo = d60.filter((x) => !evening.has(x.day));
  const hb = (habits || []).filter((h) => h.active).map((h) => {
    const since = String(h.created_at || td).slice(0, 10), pool = d90.filter((x) => x.day >= since);
    const yes = pool.filter((x) => x.habits?.[h.id]), no = pool.filter((x) => !x.habits?.[h.id]);
    return { id: h.id, name: h.name, emoji: h.emoji, n_with: yes.length, n_without: no.length, with: avg(yes), without: avg(no), lift: yes.length && no.length ? r2(shrunk(yes) - shrunk(no)) : null };
  }).sort((a, b) => (b.lift ?? -99) - (a.lift ?? -99));
  const done = (a, b) => tasks.filter((x) => x.status === "done" && x.done_at && iso(new Date(x.done_at)) >= a && iso(new Date(x.done_at)) < b).length;
  const hi = [...w].sort((a, b) => b.rank - a.rank || b.day.localeCompare(a.day)), lo = [...w].sort((a, b) => a.rank - b.rank || b.day.localeCompare(a.day));
  const moods = Object.fromEntries(Object.entries(by(w.filter((x) => x.mood), (x) => x.mood)).map(([k, a]) => [k, a.length]));
  const pickDay = (x) => (x ? { day: x.day, rank: x.rank, note: x.note } : null);
  return {
    mu: r2(mu), n90: d90.length, k: K,
    daily: { yesterday: y ? { rank: y.rank, mood: y.mood, note: y.note } : null, avg30: avg(m30), n30: m30.length, avg_all: avg(d), n_all: d.length, streak,
      tasks_today: tasks.filter((x) => x.status === "open" && (x.due_date === td || (x.scheduled_start && iso(new Date(x.scheduled_start)) === td))).length,
      overdue: tasks.filter((x) => x.status === "open" && x.due_date && x.due_date < td).length,
      on_this_day: d.filter((x) => x.day === mAgo || x.day === yAgo).map(pickDay) },
    weekly: { avg: avg(w), n: w.length, prev_avg: avg(pw), prev_n: pw.length, good_days: w.filter((x) => x.rank >= 6).length, best: pickDay(hi[0]), low: pickDay(lo[0]),
      moods: Object.keys(moods).length ? moods : null, journal_days: [...evening].filter((x) => between({ day: x }, add(td, -7), add(td, -1))).length,
      tasks_done: done(add(td, -7), td), tasks_done_prev: done(add(td, -14), add(td, -7)) },
    patterns: { weekday: wd.length ? wd : null, mood: md.length ? md : null,
      journal: { n_with: jw.length, n_without: jo.length, with: avg(jw), without: avg(jo), lift: jw.length && jo.length ? r2(shrunk(jw) - shrunk(jo)) : null },
      journal_total: evening.size, habits: hb.length ? hb : null },
  };
}
function enterSample() {
  if (S.sample) return;
  S.real = { days: S.days, journal: S.journal, tasks: S.tasks, habits: S.habits, ins: S.ins, events: S.events };
  Object.assign(S, sampleData()); S.events = []; S.ins = computeInsights(); S.sample = true;
}
function exitSample() {
  if (!S.sample) return;
  Object.assign(S, S.real); S.real = null; S.sample = false;
}
const sampleRefresh = () => { S.ins = computeInsights(); toast(t("sampleNote")); render(); };

// ---------- tutorial ----------
const TOUR = [
  { v: "today" }, { v: "today", sel: ".ranks", alt: ".week" }, { v: "today", sel: "#newTask" },
  { v: "calendar", sel: ".card" }, { v: "journal", sel: ".card" }, { v: "days", sel: ".yr" },
  { v: "insights", sel: ".tiles", alt: ".card" }, { v: "settings", sel: ".card" }, { v: "today" },
];
function startTour(i = 0) { enterSample(); S.tour = i; S.view = TOUR[i].v; render(); window.scrollTo(0, 0); }
function drawTour() {
  document.querySelectorAll(".tour-hi").forEach((e) => e.classList.remove("tour-hi"));
  let card = $("#tour");
  if (S.tour == null) { card?.remove(); document.body.classList.remove("touring"); return; }
  const i = S.tour, st = TOUR[i], [rawTitle, body] = t("tour")[i], last = i === TOUR.length - 1;
  const nm = S.settings?.display_name, title = rawTitle === "{hi}" ? (lang() === "ko" ? `${nm ? nm + ", " : ""}안녕하세요! 👋` : `Hi${nm ? " " + nm : ""}! 👋`) : rawTitle;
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
    <div class="row"><button class="btn" data-act="saveEntry" data-kind="${kind}" data-id="${entry?.id ?? ""}" data-day="${entry?.day || today()}" data-prompt="${esc(prompt)}">${t("save")}</button><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
  setTimeout(() => $("#jBody")?.focus(), 50);
}
function sheetWeekly() {
  const past = Array.from({ length: 7 }, (_, i) => add(today(), i - 7)), rs = past.map(rankOn).filter((r) => r != null);
  const notes = past.map((d) => [d, dayRow(d)?.note, S.journal.find((j) => j.day === d && j.kind === "evening")?.body]).filter(([, n, j]) => n || j);
  const fut = Array.from({ length: 7 }, (_, i) => add(today(), i));
  const existing = S.journal.find((j) => j.kind === "weekly" && j.day >= add(today(), -3));
  openSheet(`<h3 class="h1t">${t("weekly")}${help("weekly")}</h3><div class="spreadbook">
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
  if (act === "help") { sheetHelp(d.k); return; }
  if (act === "focusTask") { const i = $("#newTask"); if (i) { i.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => i.focus(), 250); } return; }
  if (act === "whatsNew") { sheetWhatsNew(); return; }
  if (act === "comingSoon") { sheetComing(); return; }
  if (act === "feedback") { sheetFeedback(); return; }
  if (act === "fbKind") { document.querySelectorAll("#fbKind .chip").forEach((c) => c.classList.toggle("on", c === el)); return; }
  if (act === "fbSend") { sendFeedback(); return; }
  if (act === "moodAdd") { const label = $("#moodName").value.trim(); if (!label) return; saveSettings({ moods: [...moodsList(), { key: "m" + Date.now().toString(36), emoji: $("#moodEmoji").value.trim() || null, label }] }); return; }
  if (act === "moodDel") { const left = moodsList().filter((m) => m.key !== d.k); if (!left.length) return; saveSettings({ moods: left }); return; }
  if (act === "moodReset") { saveSettings({ moods: null }); return; }
  if (act === "guide") { closeSheet(); S.view = "guide"; render(); window.scrollTo(0, 0); return; }
  if (act === "habit") { S.checkinOpen = d.day; toggleHabit(d.day, d.h); return; }
  if (act === "habitsToggle") { saveSettings({ habits_enabled: el.checked }); return; }
  if (act === "habitAdd") { addHabit($("#habitName").value, $("#habitEmoji").value.trim()); return; }
  if (act === "habitSug") { addHabit(d.n, d.e); return; }
  if (act === "habitDel") { removeHabit(d.id); return; }
  if (act === "gDisconnect") { disconnectGoogle(); return; }
  if (act === "gToggle") { if (el.checked) connectGoogle(); else disconnectGoogle(); return; }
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
  else if (act === "rank") { S.checkinOpen = d.day; await saveDay(d.day, { rank: +d.r, note: $(`#note-${d.day}`)?.value.trim() || dayRow(d.day)?.note || null }); if (!$("#sheet").hidden) sheetDay(d.day); }
  else if (act === "checkinDone") {
    const note = $(`#note-${d.day}`)?.value.trim() || null;
    S.checkinOpen = null;
    if (note !== (dayRow(d.day)?.note ?? null)) await saveDay(d.day, { note }); else render();
    if (!$("#sheet").hidden) closeSheet();
  }
  else if (act === "mood") { S.checkinOpen = d.day; await saveDay(d.day, { mood: dayRow(d.day)?.mood === d.m ? null : d.m }); if (!$("#sheet").hidden) sheetDay(d.day); }
  else if (act === "note") { await saveDay(d.day, { note: noteEl(d.day).value.trim() || null }); if (!$("#sheet").hidden) closeSheet(); }
  else if (act === "day" || act === "dayView") sheetDayView(d.day);
  else if (act === "dayEdit") sheetDay(d.day);
  else if (act === "writeFor") sheetWrite("evening", { day: d.day, prompt: PROMPTS[lang()][S.promptIx % PROMPTS.en.length], body: "" });
  else if (act === "histView") { localStorage.setItem("nw.view." + d.k, d.v); render(); }
  else if (act === "calMove") { const m = S["cal_" + d.k] || ym(today()), x = parse(m + "-01"); x.setMonth(x.getMonth() + +d.n); S["cal_" + d.k] = iso(x).slice(0, 7); render(); }
  else if (act === "yearMove") { S.year = (S.year || new Date().getFullYear()) + +d.n; render(); }
  else if (act === "yearMonth") { // open that month in History below, in whichever view she uses
    S.cal_days = d.m; (S.open_days ||= new Set()).add(d.m); render();
    $("#hist-days")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  else if (act === "monthToggle") { const o = S["open_" + d.k] ||= new Set(); o.has(d.m) ? o.delete(d.m) : o.add(d.m); render(); }
  else if (act === "addTask") { const v = $("#newTask").value.trim(); if (v) addTask(v); }
  else if (act === "toggle") { const x = S.tasks.find((k) => k.id === d.id); patchTask(d.id, x.status === "done" ? { status: "open", done_at: null } : { status: "done", done_at: new Date().toISOString() }); }
  else if (act === "sched") sheetSchedule(d.id);
  else if (act === "pickMin") { document.querySelectorAll("#scMin .chip").forEach((c) => c.classList.toggle("on", c === el)); }
  else if (act === "doSched") scheduleTask(d.id, $("#scDate").value, $("#scTime").value, +($("#scMin .chip.on")?.dataset.m || 30));
  else if (act === "write") sheetWrite(d.kind);
  else if (act === "shareTask") { const v = $("#shBody").value.replace(/\s+/g, " ").trim().slice(0, 300); if (v) { closeSheet(); await addTask(v); toast(F("taskAdded")); } }
  else if (act === "shareJournal") { const v = $("#shBody").value.trim(); if (v) sheetWrite("free", { day: today(), prompt: F("sharedPrompt"), body: v }); }
  else if (act === "nextPrompt") { S.promptIx++; render(); }
  else if (act === "openEntry") { const j = S.journal.find((k) => k.id === d.id); j.kind === "weekly" ? sheetWeekly() : sheetWrite(j.kind, j); }
  else if (act === "saveEntry") { const body = $("#jBody").value.trim(); if (body) saveJournal({ id: d.id || null, kind: d.kind, prompt: d.prompt, body, day: S.journal.find((j) => j.id === d.id)?.day || d.day || today() }); }
  else if (act === "weekly") sheetWeekly();
  else if (act === "close") closeSheet();
  else if (act === "google") connectGoogle();
  else if (act === "lang") { localStorage.setItem("nw.lang", d.v); saveSettings({ language: d.v }); }
  else if (act === "theme") { localStorage.setItem("nw.theme", d.v); applyTheme(); render(); }
  else if (act === "accent") { localStorage.setItem("nw.accent", d.v); applyTheme(); render(); }
  else if (act === "saveSettings") {
    const cals = [...document.querySelectorAll("[data-cal]")].filter((c) => c.checked).map((c) => c.dataset.cal);
    await saveSettings({ display_name: $("#setName").value.trim() || null, greeting: $("#setGreet")?.value.trim() || null, checkin_reminder: $("#setCk")?.value || null, journal_reminder: $("#setJr")?.value || null, ...(cals.length ? { calendars: cals } : {}) });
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
  $("#main").innerHTML = `<div class="auth"><img src="icon-192.png" alt=""><h1>Wendy's Hub</h1>
    ${GOOGLE ? `<button class="btn wide" data-act="google">${t("google")}</button><div class="or">${t("or")}</div>` : ""}
    <input type="text" id="authEmail" placeholder="${t("emailPh")}" autocomplete="username" autocapitalize="none" spellcheck="false">
    <input type="password" id="authPw" placeholder="${t("password")}" autocomplete="current-password" style="width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 11px">
    <button class="btn wide" data-act="pwLogin">${t("signInBtn")}</button>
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
