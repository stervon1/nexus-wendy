// App shell cache so the PWA opens offline; data always goes to the network.
const V = "nw-v20", SHARE = "nw-share", SHELL = ["./", "index.html", "app.css", "app.js", "config.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== SHARE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method === "POST" && u.origin === location.origin && u.pathname.endsWith("/share")) return e.respondWith(takeShare(e.request));
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});

// Share from another app (manifest share_target). The shared text never leaves the phone: it is kept here
// until the app opens and asks what to do with it.
async function takeShare(req) {
  try {
    const f = await req.formData(), d = { title: f.get("title") || "", text: f.get("text") || "", url: f.get("url") || "" };
    await (await caches.open(SHARE)).put("shared", new Response(JSON.stringify(d), { headers: { "Content-Type": "application/json" } }));
  } catch {}
  return Response.redirect("./?open=share", 303);
}

// Reminders from the send-reminders edge function. Android shows up to two buttons per reminder.
const OPEN = { "nw-checkin": "checkin", "nw-journal": "journal", "nw-weekly": "weekly" };
const BUTTONS = { // [where it opens, English, Korean]
  "nw-checkin": [["checkin", "Rate it", "점수 매기기"], ["plan", "Plan today", "오늘 계획"]],
  "nw-journal": [["journal", "Write", "일기 쓰기"], ["rate", "Rate today", "오늘 점수"]],
  "nw-weekly": [["weekly", "See recap", "한 주 보기"], ["plan", "Plan the week", "한 주 계획"]],
};
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch { d = { title: "Wendy's Hub", body: e.data?.text() || "" }; }
  const ko = /[\uAC00-\uD7A3]/.test(d.title || ""); // the reminder text is already in her language; match it
  e.waitUntil(self.registration.showNotification(d.title || "Wendy's Hub", {
    body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: d.tag || "nw", renotify: true,
    data: { url: d.url || "./", open: OPEN[d.tag] || "" },
    actions: (BUTTONS[d.tag] || []).map(([action, en, k]) => ({ action, title: ko ? k : en })),
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const open = e.action || e.notification.data?.open || "", url = open ? "./?open=" + open : e.notification.data?.url || "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (cs) => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope)) { try { await c.focus(); } catch {} if (open) c.postMessage({ open }); return; }
    return clients.openWindow(url);
  }));
});
