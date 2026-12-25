// 팬 페이지(index.html)와 관리 페이지(admin.html)가 같이 쓰는 코드
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, doc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export const cfg = {
  apiKey: 'AIzaSyC_v_0BlFc-GYdfrh6l90_zsqqsv3eDMr0',
  authDomain: 'zky-schedule.firebaseapp.com',
  projectId: 'zky-schedule',
  storageBucket: 'zky-schedule.firebasestorage.app',
  messagingSenderId: '265201295298',
  appId: '1:265201295298:web:40484d329577017ec1c05b'
};
// Firebase 콘솔 > 프로젝트 설정 > 클라우드 메시징 > 웹 푸시 인증서 > 키 쌍. 비어 있으면 알림 버튼이 안 보여요.
export const VAPID = 'BIDn17hwJZMb0Ryvn6aZSb0Av2jxQq95R-GkkOnXwnZJBq95IBvuyIT5JgXjXvwcyctbsWydKmudl6yBN0ZU1mc';

export const app = initializeApp(cfg);
export const db = getFirestore(app);
export const ref = doc(db, 'site', 'main');

export const D = ['일', '월', '화', '수', '목', '금', '토'];
export const TH = {
  pink: { bg: '#ffd6e4', card: '#ffffff', ac: '#ff5c8a', pi: '#ffffff', ink: '#3a1f2b', sub: '#a0607a' },
  night: { bg: '#1d1b3a', card: '#2c2954', ac: '#ffd166', pi: '#1d1b3a', ink: '#ffffff', sub: '#b9b4e8' },
  grape: { bg: '#2a1740', card: '#3b2358', ac: '#ff8ad8', pi: '#2a1740', ink: '#ffffff', sub: '#d2b8ee' },
  ocean: { bg: '#0f2238', card: '#183352', ac: '#6cc4ff', pi: '#0b1d33', ink: '#eef7ff', sub: '#9ec0de' },
  mintchoco: { bg: '#1f2b2a', card: '#2d3d3b', ac: '#7ee8c8', pi: '#12302a', ink: '#f2fffb', sub: '#a6cfc4' },
  wine: { bg: '#2e1218', card: '#45212b', ac: '#ff8097', pi: '#2e1218', ink: '#fff0f3', sub: '#e0a7b3' },
  forest: { bg: '#1c2a1d', card: '#2b3d2b', ac: '#bde58f', pi: '#1a2b16', ink: '#f4fbe9', sub: '#b4c9a2' },
  choco: { bg: '#3b2620', card: '#55372e', ac: '#ffb5c8', pi: '#3b2620', ink: '#fff3ea', sub: '#d9b8a8' },
  mono: { bg: '#111111', card: '#222222', ac: '#ffffff', pi: '#111111', ink: '#ffffff', sub: '#9a9a9a' }
};
export const TN = { pink: '핑크', night: '밤하늘', grape: '포도', ocean: '깊은 바다', mintchoco: '민트초코', wine: '체리 와인', forest: '숲속', choco: '초코', mono: '블랙' };
// 어두운 테마인지 (배경 밝기로)
export const isDark = t => { const n = parseInt(t.bg.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 < 128; };
// 제목 글꼴: 폰에서 굵기가 안 깨지게 그 글꼴에 실제로 있는 굵기만 씀. z = 동글 기준 크기 비율
export const FONTS = {
  dongle: { n: '동글', css: 'Dongle:wght@700', fam: 'Dongle', w: 700, z: 1 },
  jua: { n: '주아', css: 'Jua', fam: 'Jua', w: 400, z: .72 },
  dohyeon: { n: '도현', css: 'Do+Hyeon', fam: 'Do Hyeon', w: 400, z: .74 },
  gaegu: { n: '개구', css: 'Gaegu:wght@700', fam: 'Gaegu', w: 700, z: .7 },
  gowun: { n: '고운돋움', css: 'Gowun+Dodum', fam: 'Gowun Dodum', w: 400, z: .64 },
  pretendard: { n: '프리텐다드', css: '', fam: 'Pretendard Variable', w: 800, z: .66 }
};
export const fontCss = f => f.css ? `https://fonts.googleapis.com/css2?family=${f.css}&display=swap` : '';
// 방송 후 다시보기 링크 버튼 (https 링크만)
const vod = x => !/^https:\/\//.test(x.link || '') ? '' :
  `<a class="vod" href="${esc(x.link)}" target="_blank" rel="noopener">▶ <span class="vp">${/youtu/.test(x.link) ? '유튜브 ' : /chzzk/.test(x.link) ? '치지직 ' : ''}</span>다시보기</a>`;
export const KN = { radio: '심야라디오', horror: '공포게임', maple: '메이플랜드', mystery: '추리게임', fps: 'FPS', star: '스타크래프트', roblox: '로블록스', mc: '마인크래프트', love: '미연시', concert: '콘서트', talk: '고민상담소' };
export const EMPTY = { title: '즈키쿠 주간 방송 일정', theme: 'pink', foot: '유튜브 · 치지직 @즈키쿠', note: '', img: '', weeks: {} };

export const $ = id => document.getElementById(id);
export const p2 = n => String(n).padStart(2, '0');
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const sunOf = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return add(x, -x.getDay()); };
export const pk = k => { const [a, b, c] = k.split('-'); return new Date(+a, b - 1, +c); };
// 그 주 목요일이 속한 달 기준 몇 주차
export const wlab = sun => { const th = add(sun, 4); return `${th.getMonth() + 1}월 ${Math.floor((th.getDate() - 1) / 7) + 1}주차`; };
export const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
export const fmtTime = ts => { const d = ts?.toDate?.(); return d ? `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}` : ''; };

// 실제로 방송(게임 이름)이 잡힌 날인지
const hasShow = d => !!d && !d.empty && !d.off && !!d.slots?.some(x => x.game);

// 카드 색: on 방송(핑크) · off 휴방(회보라) · none 미정(노랑) — 요일 점 색과 같음
const stOf = d => hasShow(d) ? 'on' : d?.off ? 'off' : 'none';

// 하루 카드: 그림(휴방 rest / 콘텐츠 종류 radio 심야라디오·horror·maple / 일정 없음 think / 그 외 on) + 날짜 + 일정
function dayCard(d, dt) {
  const isT = +dt == +today();
  const none = !d || d.empty || (!d.off && !d.slots?.some(x => x.game)); // 게임 이름이 하나도 없으면 일정 없음
  const pic = none ? 'think' : d.off ? 'rest' : d.slots.find(x => x.kind)?.kind || 'on';
  return `<img class="hero" src="icons/${pic}.jpg?v=7" alt=""><div class="tb"><div class="tl">${isT ? '오늘 · ' : ''}${dt.getMonth() + 1}월 ${dt.getDate()}일 (${D[dt.getDay()]})</div>` +
    (none ? `<div class="tg sm">${isT ? '오늘 ' : ''}일정은 아직 없어요</div>` : d.off ? `<div class="tg">${isT ? '오늘은 ' : ''}휴방이에요</div>${d.offMsg ? `<div class="tm">${esc(d.offMsg)}</div>` : ''}`
      : d.slots.map(x => `<div class="tg"><em>${esc(x.game || '미정')}${KN[x.kind] && !(x.game || '').includes(KN[x.kind]) ? `<small class="kd">${KN[x.kind]}</small>` : ''}</em>${x.time ? `<span>${esc(x.time)}</span>` : ''}</div>${x.title || vod(x) ? `<div class="tv">${x.title ? `<div class="tt">${esc(x.title)}</div>` : '<span></span>'}${vod(x)}</div>` : ''}`).join('')) + '</div>';
}

// st = { sel: 고른 주 일요일, vm: 달력에 보이는 달 1일, week: 그 주 데이터 또는 undefined, label: 달력 아래 붙일 말 }
export function render(s, st) {
  const t = TH[s.theme] || TH.pink, root = document.documentElement, now = today();
  for (const k in t) root.style.setProperty('--' + k, t[k]);
  const dark = isDark(t);
  const f = FONTS[s.font] || FONTS.dongle, fl = document.getElementById('fdcss');
  root.style.setProperty('--fd', `'${f.fam}',"Pretendard Variable",sans-serif`); root.style.setProperty('--fw', f.w); root.style.setProperty('--fz', f.z);
  if (fl && fl.getAttribute('href') != fontCss(f)) fl.setAttribute('href', fontCss(f));
  root.style.colorScheme = dark ? 'dark' : 'light';
  root.style.setProperty('--sun', dark ? '#ff8f8f' : '#e5484d'); root.style.setProperty('--sat', dark ? '#8fb6ff' : '#3b7cf0');
  $('ttl').textContent = s.title;
  const e = add(st.sel, 6);
  $('range').textContent = `${wlab(st.sel)} · ${st.sel.getMonth() + 1}.${st.sel.getDate()} ~ ${e.getMonth() + 1}.${e.getDate()}`;
  $('char').hidden = !s.img; if (s.img) $('char').src = s.img;
  $('foot').textContent = s.foot || '';
  $('note').textContent = s.note || ''; $('note').hidden = !s.note;
  // 방송 중 안내 (관리 페이지 '방송 시작'으로 켬, 깜빡해도 8시간 지나면 자동으로 꺼짐)
  const L = s.live, on = !!L?.on && Date.now() - (L.at?.toMillis?.() ?? 0) < 8 * 3600e3;
  $('live').hidden = !on; if (on) $('liveGame').textContent = L.game ? `${L.game} 하는 중이에요. 지금 들어오세요!` : '지금 들어오세요!';
  $('upd').textContent = s.updatedAt ? '마지막 업데이트 ' + fmtTime(s.updatedAt) : '';
  const td = 'todayDay' in st ? st.todayDay : s.weeks?.[key(sunOf(now))]?.days?.[now.getDay()];
  $('todayBox').innerHTML = dayCard(td, now); $('todayBox').dataset.st = stOf(td);
  // 일정이 없는 주도 7칸은 그대로 보여줌
  const w = st.week || { days: D.map(() => ({ empty: true })) };
  // 고른 날 (기본: 이번 주면 오늘, 아니면 일요일)
  const di = st.day ?? (+sunOf(now) == +st.sel ? now.getDay() : 0);
  $('list').innerHTML = w.days.map((d, i) => {
    const dt = add(st.sel, i);
    return `<div class="d${d.off ? ' off' : ''}${+dt == +now ? ' today' : ''}${i == di ? ' sel' : ''}${i == 0 ? ' sun' : i == 6 ? ' sat' : ''}" data-d="${i}" role="button" tabindex="0" aria-pressed="${i == di}">${+dt == +now ? '<em class="now">오늘</em>' : ''}<div class="pill">${D[i]}<small>${dt.getMonth() + 1}.${dt.getDate()}</small></div><div>` +
      (d.empty ? '<div class="om">준비 중</div>' : d.off ? `<div class="g">휴방</div>${d.offMsg ? `<div class="om">${esc(d.offMsg)}</div>` : ''}`
        : (d.slots || []).map(x => `<div class="g">${esc(x.game || '미정')}${x.time ? `<span>${esc(x.time)}</span>` : ''}</div>${x.title ? `<div class="tt2">${esc(x.title)}</div>` : ''}${vod(x)}`).join('')) + '</div></div>';
  }).join('');
  // 폰: 요일 탭
  $('chips').innerHTML = w.days.map((d, i) => {
    const dt = add(st.sel, i), dot = hasShow(d) ? 'on' : d.off ? 'off' : 'none'; // 방송 핑크 · 휴방 회색 · 미정 노랑
    return `<button type="button" class="chip${i == di ? ' sel' : ''}${+dt == +now ? ' tdy' : ''}${i == 0 ? ' sun' : i == 6 ? ' sat' : ''}" data-d="${i}" aria-pressed="${i == di}"><span class="cd">${D[i]}</span><b>${dt.getDate()}</b><i class="dot ${dot}"></i></button>`;
  }).join('');
  // 고른 날 상세 (PC는 큰 카드, 폰은 요일 탭 아래)
  $('detail').innerHTML = dayCard(w.days[di], add(st.sel, di)); $('detail').dataset.st = stOf(w.days[di]);
  $('detail').classList.toggle('same', +add(st.sel, di) == +now); // 폰: 오늘 고르면 위 오늘 카드와 같아서 숨김
  $('wmsg').textContent = st.week?.msg ? '💬 ' + st.week.msg : ''; $('wmsg').hidden = !st.week?.msg; // 이번 주 한마디
  $('wl').textContent = $('range').textContent;
  $('mt').textContent = `${st.vm.getFullYear()}년 ${st.vm.getMonth() + 1}월`;
  const nx = new Date(st.vm.getFullYear(), st.vm.getMonth() + 1, 1); let h = '';
  for (let w = sunOf(st.vm); w < nx; w = add(w, 7)) h += `<button type="button" class="wk${+w == +st.sel ? ' sel' : ''}${s.weeks?.[key(w)] ? ' has' : ''}" data-k="${key(w)}" aria-label="${wlab(w)}" aria-pressed="${+w == +st.sel}">` +
    D.map((_, i) => { const d = add(w, i), on = s.weeks?.[key(w)]?.days?.[i]; return `<span class="${d.getMonth() != st.vm.getMonth() ? 'o' : ''}${+d == +now ? ' t' : ''}${hasShow(on) ? ' on' : ''}">${d.getDate()}</span>`; }).join('') + '</button>';
  $('grid').innerHTML = h;
  $('wlabel').textContent = wlab(st.sel) + (st.label || '');
}

// 달력 클릭·이전/다음 달 버튼 연결. st를 직접 바꾸고 redraw() 호출
export function bindCal(st, redraw) {
  $('grid').addEventListener('click', e => { const b = e.target.closest('.wk'); if (b) { st.day = undefined; st.sel = pk(b.dataset.k); redraw(); } });
  // 폰(달력 없음): 지난주/다음주
  const pickDay = e => { const b = e.target.closest('[data-d]'); if (b && (e.type == 'click' || e.key == 'Enter' || e.key == ' ')) { e.preventDefault(); st.day = +b.dataset.d; redraw(); } };
  $('list').addEventListener('click', pickDay); $('list').addEventListener('keydown', pickDay);
  $('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { st.day = +b.dataset.d; redraw(); } });
  const go = n => { st.day = undefined; st.sel = add(st.sel, n); st.vm = new Date(st.sel.getFullYear(), st.sel.getMonth(), 1); redraw(); };
  $('pw').addEventListener('click', () => go(-7)); $('nw').addEventListener('click', () => go(7));
  $('pm').addEventListener('click', () => { st.vm = new Date(st.vm.getFullYear(), st.vm.getMonth() - 1, 1); redraw(); });
  $('nm').addEventListener('click', () => { st.vm = new Date(st.vm.getFullYear(), st.vm.getMonth() + 1, 1); redraw(); });
}

export function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.tm); toast.tm = setTimeout(() => { t.hidden = true; }, 4000);
}
