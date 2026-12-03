// 마인드 그로잉 튜터 서비스 워커 — 고칠 때마다 VER 을 올림
// v16: 카테고리 코드(english 등)는 화면에서 들어갈 때 받음. 여기 미리 받아 두는 건 오프라인용(첫 화면 속도와 무관)
const VER = "mind-growing-v22";
const FILES = ["./", "index.html", "style.css?v=15", "data.js?v=5", "bank.js?v=3", "adult.js?v=3", "app.js?v=11", "english-data.js?v=16", "english.js?v=12", "manifest.webmanifest",
  "icons/icon-192-v2.png", "icons/icon-512-v2.png", "icons/icon-maskable-512-v2.png", "icons/apple-touch-icon-v2.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 화면 파일: 네트워크 먼저(새 버전 바로 반영), 안 되면 캐시
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(VER).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(m => m || caches.match("index.html"))));
});
