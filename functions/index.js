// 서버 기능 3가지
// 1) sendPush: 관리 앱 '알림 보내기' → pushes 문서 생김 → 알림 받기 누른 모든 기기에 보냄
// 2) liveAlert: 방송 시작(live.on 켜짐) → "방송 시작!" 알림 (30분 안에 다시 켜면 생략, 새벽 2~9시는 안 보냄)
// 3) chzzkWatch: 3분마다 치지직 방송 상태 확인 → 켜지면 live 켬, 꺼지면 자동으로 켠 것만 끔
const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
initializeApp();

const REGION = 'asia-northeast3';
const SITE = 'https://zkyyyy1004.github.io/zky-schedule/';
const CHZZK = '25d498f6a601853e6b1d16d2e7884494';
const DEAD = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument'];

// 한국 시간 새벽 2시~아침 9시
const quiet = (d = new Date()) => { const h = (d.getUTCHours() + 9) % 24; return h >= 2 && h < 9; };

async function sendAll(title, body) {
  const db = getFirestore();
  const tokens = (await db.collection('tokens').get()).docs.map(d => d.id);
  let sent = 0;
  for (let i = 0; i < tokens.length; i += 500) {
    const part = tokens.slice(i, i + 500);
    const r = await getMessaging().sendEachForMulticast({
      tokens: part,
      notification: { title, body },
      webpush: { fcmOptions: { link: SITE } }
    });
    sent += r.successCount;
    // 앱을 지웠거나 알림을 끈 기기는 목록에서 정리
    await Promise.all(r.responses.map((x, j) => !x.success && DEAD.includes(x.error?.code) ? db.doc('tokens/' + part[j]).delete() : null));
  }
  // 팬 화면 🔔 알림 기록용 (제목·내용·시간만)
  await db.collection('notices').add({ title, body, at: FieldValue.serverTimestamp() });
  return sent;
}

exports.sendPush = onDocumentCreated({ document: 'pushes/{id}', region: REGION }, async e => {
  const { title, body } = e.data.data();
  const sent = await sendAll(title || '즈키쿠 방송 일정', body || '');
  await e.data.ref.update({ sent });
});

exports.liveAlert = onDocumentUpdated({ document: 'site/main', region: REGION }, async e => {
  const was = e.data.before.data().live, now = e.data.after.data().live;
  // 켜짐→꺼짐: 다시보기 찾기 예약 (chzzkWatch가 3분마다 유튜브에서 찾아서 그날 일정에 넣음)
  if (was?.on && !now?.on && was.at) {
    await e.data.after.ref.update({ 'live.vod': { since: was.at.toMillis(), game: was.game || '' } });
    return;
  }
  if (!now?.on || was?.on) return; // 꺼짐→켜짐 순간에만
  // 방송마다 보내되, 끊겼다 바로 다시 켠 경우(30분 안)는 한 번만
  if (Date.now() - (+now.notified || 0) < 30 * 60e3 || quiet()) return;
  await e.data.after.ref.update({ 'live.notified': Date.now() });
  await sendAll('🔴 즈키쿠 방송 시작!', now.game ? `${now.game} 하는 중이에요. 지금 들어오세요!` : '지금 들어오세요!');
});

// 유튜브 최근 영상 (RSS: 키 없이 됨)
const YT = 'UC_O6o_vrWLVIZ4vsLbE6g4w';
const unesc = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
async function ytRecent() {
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YT}`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) return [];
  return [...(await r.text()).matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([^<]*)<\/title>[\s\S]*?<published>([^<]+)<\/published>/g)]
    .map(m => ({ id: m[1], title: unesc(m[2]), at: Date.parse(m[3]) }));
}
// 영상 제목에서 날짜·LIVE·앞 [말머리] 빼기
const cleanTitle = t => { let s = t.replace(/\[?\s*\d{4}[- ]?\d{2}-?\d{2,3}\s*(LIVE|Live)\s*\]?/g, '').replace(/[\s|]+$/, '').trim(); const m = s.match(/^(\[[^\]]+\]|【[^】]+】)\s*(.+)$/); if (m) s = m[2]; return s.replace(/\s{2,}/g, ' ').replace(/[\s|·]+$/, '').trim(); };
// 한국 날짜 → 그 주 일요일 키와 요일
const kst = ms => { const d = new Date(ms + 9 * 3600e3); const dow = d.getUTCDay(); const sun = new Date(d); sun.setUTCDate(d.getUTCDate() - dow); return { week: sun.toISOString().slice(0, 10), dow }; };

async function fillVod(ref, data) {
  const v = data.live?.vod; if (!v) return;
  if (Date.now() - v.since > 18 * 3600e3) return ref.update({ 'live.vod': FieldValue.delete() }); // 너무 오래 못 찾으면 포기
  const used = JSON.stringify(data.weeks || {});
  // 방송 시작 2시간 전 이후에 올라온 영상 중 아직 일정에 없는 것 (유튜브 라이브는 끝나면 같은 주소로 다시보기가 됨)
  const vid = (await ytRecent()).filter(x => x.at >= v.since - 2 * 3600e3 && !used.includes(x.id)).sort((a, b) => a.at - b.at)[0];
  if (!vid) return;
  const { week, dow } = kst(v.since);
  const w = data.weeks?.[week] || { days: Array.from({ length: 7 }, () => ({ off: false, slots: [{ game: '', time: '' }] })) };
  const d = w.days[dow];
  const link = 'https://youtu.be/' + vid.id, title = cleanTitle(vid.title);
  const hm = new Date(v.since + 9 * 3600e3).toISOString().slice(11, 16); // 방송 시작 시각 (한국)
  if (d.off || !d.slots?.some(x => x.game)) w.days[dow] = { off: false, slots: [{ game: v.game || title || '방송', time: hm, link, title }] };
  else {
    // 한 방송을 이어서 한 경우: 방송 시작 1시간 전 ~ 끝난 시각 사이에 잡혀 있던 칸에 모두 같은 다시보기
    const mins = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
    const from = mins(hm) - 60, to = mins(new Date(Date.now() + 9 * 3600e3).toISOString().slice(11, 16)) + (kst(Date.now()).dow != dow ? 1440 : 0);
    const within = d.slots.filter(x => x.game && !x.link && mins(x.time) != null && mins(x.time) >= from && mins(x.time) <= to);
    const x = within[0] || d.slots.find(x => x.game && !x.link);
    if (x) { for (const y of within.length ? within : [x]) { y.link = link; y.title ||= y == x ? title : ''; if (!y.title) delete y.title; } x.time ||= hm; }
    else if (d.slots.length < 3) d.slots.push({ game: v.game || '방송', time: hm, link, title });
  }
  await ref.update({ ['weeks.' + week]: w, 'live.vod': FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() });
}

// 유튜브 라이브 중인지 (키 없이 채널 /live 페이지로 확인)
async function ytLive() {
  const r = await fetch(`https://www.youtube.com/channel/${YT}/live`, { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'ko' } }).catch(() => null);
  if (!r?.ok) return null; // 모르겠으면 null (상태를 바꾸지 않음)
  const t = await r.text();
  return /"isLiveNow":true/.test(t);
}

exports.chzzkWatch = onSchedule({ schedule: 'every 3 minutes', region: REGION, timeZone: 'Asia/Seoul' }, async () => {
  const ref = getFirestore().doc('site/main');
  const data = (await ref.get()).data() || {}, live = data.live || {};
  const r = await fetch(`https://api.chzzk.naver.com/polling/v2/channels/${CHZZK}/live-status`, { headers: { 'User-Agent': 'Mozilla/5.0' } }).catch(() => null);
  const c = r?.ok ? ((await r.json()).content || {}) : null;
  const yt = await ytLive();
  if (!c && yt === null) { if (!live.on) await fillVod(ref, data); return; } // 둘 다 확인 실패면 건드리지 않음
  const open = c?.status == 'OPEN' || yt === true;
  if (open && !live.on) return ref.update({ 'live.on': true, 'live.auto': true, 'live.cz': true, 'live.game': c?.liveCategoryValue || '', 'live.at': FieldValue.serverTimestamp() });
  // 버튼으로 켰어도 치지직·유튜브에서 방송 중인 걸 한 번 봤으면 기억 → 둘 다 꺼지면 같이 끔
  if (open && live.on && !live.cz) return ref.update({ 'live.cz': true });
  // 확인 못 한 쪽이 있으면 끄지 않음 (잘못 꺼지는 것 방지)
  if (!open && c && yt !== null && live.on && (live.auto || live.cz)) return ref.update({ 'live.on': false });
  if (!live.on) await fillVod(ref, data);
});
