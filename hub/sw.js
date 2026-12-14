// ぐるぐる 사이트 전체 서비스 워커 (/sw.js, scope /) — 허브와 모든 앱(/korean/ …)이 함께 씁니다. 버전·첫 화면 목록은 빌드(scripts/build.mjs)가 채움
const V = 'gg-__VERSION__';
const MEDIA = 'gg-media';                 // 음성 등 바뀌지 않는 큰 파일 (버전이 바뀌어도 유지)
const SHELL = __SHELL__;                  // 허브 · 각 앱 첫 화면
const SKIP = /\/pdf\/|^\/api\//;          // PDF(큼, 선생님 전용 포함)·API 는 캐시하지 않음

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// 앱이 오프라인용으로 미리 받아 둘 파일을 알려 줌: postMessage({ type: 'precache', urls: [...] })
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'precache' || !Array.isArray(d.urls)) return;
  const urls = d.urls.filter(u => typeof u === 'string' && u.startsWith('/') && !SKIP.test(u)).slice(0, 20000);
  e.waitUntil(caches.open(MEDIA).then(async c => {
    for (let i = 0; i < urls.length; i += 20) {
      await Promise.all(urls.slice(i, i + 20).map(u => c.match(u).then(hit => hit || c.add(u)).catch(() => {})));
    }
  }));
});

const isMedia = p => /\.(mp3|m4a|ogg|webm)$/.test(p);
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin && SKIP.test(u.pathname)) return;
  // 페이지: 네트워크 우선, 오프라인이면 마지막으로 본 화면 → 그 앱 첫 화면 → 허브
  if (r.mode === 'navigate') {
    const key = u.origin + u.pathname;
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); }
      return res;
    }).catch(async () => (await caches.match(key)) || (await caches.match('/' + (u.pathname.split('/')[1] || '') + '/')) || caches.match('/')));
    return;
  }
  if (u.origin === location.origin && isMedia(u.pathname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(MEDIA).then(c => c.put(r, cp)); }
      return res;
    })));
    return;
  }
  // 그 밖의 같은 사이트 파일 · Google Fonts: 캐시를 먼저 보여 주고 뒤에서 갱신
  if (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(hit => {
      const net = fetch(r).then(res => {
        if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    }));
  }
});

// 웹 푸시 알림 (한국어 앱의 수업·채팅 알림 등)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'ぐるぐる', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'ぐるぐる', { body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.location.origin)) { c.focus(); return c.navigate(url); }
    return self.clients.openWindow(url);
  }));
});
