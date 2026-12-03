// يحفظ ملفات التطبيق على الجهاز ليعمل بدون إنترنت.
// لا يحفظ ولا يرسل أي بيانات عناصر: البيانات مشفّرة في IndexedDB فقط.
const V = 'sijil-v3';
const FILES = ['./', './index.html', './manifest.json', './icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// يعرض النسخة المحفوظة فوراً، ويحدّثها بالخلفية إذا في إنترنت (التحديث يظهر بالفتحة التالية)
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(V).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(res => {
        if (res.ok) c.put(req, res.clone());
        return res;
      }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      const res = await net;
      return res || (await c.match('./index.html')) || new Response('', { status: 504 });
    })
  );
});
