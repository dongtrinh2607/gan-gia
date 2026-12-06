// Lưu app vào máy để mở được khi không có mạng.
// Mỗi lần nâng cấp app: tăng số phiên bản dưới đây (và APP_VER trong index.html).
const VERSION = 'gan-gia-v14';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  // cache:'reload' = lấy thẳng từ mạng, không dùng bản cũ trình duyệt còn giữ
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Có mạng: luôn hỏi máy chủ bản mới nhất (no-cache), để nâng cấp đến ngay; mất mạng: dùng bản đã lưu
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // File ngoài (bộ tách nền ~40MB) để trình duyệt tự lưu, không nhét vào kho của app
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then((r) => {
      const copy = r.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
