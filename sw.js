// 홈 화면 앱용: 파일은 인터넷 먼저, 안 되면 저장해둔 걸로. 푸시 알림도 여기서 받음.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: 'AIzaSyC_v_0BlFc-GYdfrh6l90_zsqqsv3eDMr0',
  authDomain: 'zky-schedule.firebaseapp.com',
  projectId: 'zky-schedule',
  storageBucket: 'zky-schedule.firebasestorage.app',
  messagingSenderId: '265201295298',
  appId: '1:265201295298:web:40484d329577017ec1c05b'
});
firebase.messaging(); // 알림 내용(notification)이 있는 푸시는 자동으로 띄워줌

const C = 'zky-schedule-v6';
const FILES = ['./', 'index.html', 'style.css', 'common.js', 'manifest.json', 'icons/icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k != C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin) return;
  // 항상 서버에 새 버전이 있는지 확인 (페이지는 주소로 다시 요청해야 cache 옵션이 먹힘)
  const req = e.request.mode == 'navigate' ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request, { cache: 'no-cache' });
  e.respondWith(req.then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
