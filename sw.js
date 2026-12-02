/* Kitnô · service worker: só notificações (não guarda cache, para nunca prender versão antiga) */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { b: e.data ? e.data.text() : "" }; }
  const title = d.t || "Kitnô";
  const opts = {
    body: d.b || "",
    icon: "icon-192.png",
    badge: "icon-96.png",
    tag: d.tag || undefined,
    renotify: !!d.tag,
    data: { url: d.u || "/" },
    lang: "pt-BR",
  };
  const jobs = [self.registration.showNotification(title, opts)];
  if (typeof d.badge === "number" && self.navigator && "setAppBadge" in self.navigator) {
    jobs.push(d.badge > 0 ? self.navigator.setAppBadge(d.badge).catch(() => {}) : self.navigator.clearAppBadge().catch(() => {}));
  }
  e.waitUntil(Promise.all(jobs));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const alvo = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil((async () => {
    const abertos = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of abertos) {
      if (new URL(c.url).origin === self.location.origin) {
        await c.focus();
        c.postMessage({ kitno: "abrir", url: alvo });
        return;
      }
    }
    await self.clients.openWindow(alvo);
  })());
});
