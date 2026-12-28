/* =========================================================
   EMU CODEX 엔진 — 주제별 장면 + 폰더(Ponder)식 단계 설명
   ========================================================= */
(() => {
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const svg = $('#svg'), stage = $('#stage'), world = $('#world'), sceneEl = $('#scene');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- 상태 ---------- */
const S = {
  tab: 'elec', topic: null, steps: [], idx: 0, t: 0, playing: false,
  v: 0, mode: 'coast', regen: true, sys: 'AC', mcb: true, elecRun: true, air: true, door: false,
  dead: null, noPower: false, occ: false, cat: 'over', panUp: true, acmOn: false,
  scene: null, focus: [], reveal: null, cam: [800, 380, 1600], camFrom: null, camTo: null, camT: 1,
  wheelAng: 0, off: 0, clock: 0, intro: false, extra: [], faults: new Set(), faultTimer: 0, vals: {},
  dirty: true, capReady: false, capOff: false, trans: false, fAng: 0, rAng: 0, atcHit: false, blk: 'fixed',
};
for (const [id, f] of Object.entries(FORMULAS)) { S.vals[id] = {}; f.vars.forEach(([k, , , , , , d]) => (S.vals[id][k] = d)); }

/* ---------- 장면 렌더 ---------- */
let lastSig = '', cache = { rots: [], scroll: [], rotw: [], rotg: [], rotm: [] };
function sceneSig() {
  const sc = SC[S.scene];
  return [S.scene, S.mode, S.regen, S.sys, S.blk, S.mcb, S.noPower, S.air, S.door, S.v > 0.5, S.v > 5, S.cat, S.panUp, S.acmOn, S.occ, !!S.dead, S.topic && S.topic.id, sc && sc.sigx ? sc.sigx(S) : ''].join('|');
}
function renderScene() {
  const sc = SC[S.scene]; if (!sc) return;
  sceneEl.innerHTML = sc.build(S);
  if (window.markGloss) markGloss(sceneEl);
  lastSig = sceneSig(); S.dirty = false;
  cache = { rots: $$('#scene .spin .rot'), scroll: $$('#scene .scroll'), rotw: $$('#scene .rotw'), rotg: $$('#scene .rotg'), rotm: $$('#scene .rotm') };
  addHits(); applyFocus(); applyReveal(); S.faults.forEach(id => document.getElementById('p-' + id)?.classList.add('danger'));
  svg.classList.toggle('flow-paused', !S.elecRun);
  if (S.scene === 'run4' && S.intro && !S.trainIn) {
    const tr = $('#train4'); if (tr) { tr.style.transition = 'none'; tr.style.transform = 'translateX(1700px)'; void tr.getBoundingClientRect(); requestAnimationFrame(() => { tr.style.transition = 'transform 3.2s cubic-bezier(.15,.8,.25,1)'; tr.style.transform = 'translateX(0)'; }); S.trainIn = true; }
  }
}
function applyFocus() {
  $$('#scene .part.focus').forEach(p => p.classList.remove('focus'));
  // 제동장치 그림은 같은 부품이 차마다 있으므로 모두 밝게
  S.focus.forEach(id => id.startsWith('bk_') ? $$(`#scene .part[data-part="${id}"]`).forEach(p => p.classList.add('focus')) : document.getElementById('p-' + id)?.classList.add('focus'));
  svg.classList.toggle('pondering', S.focus.length > 0);
}
function applyReveal() {
  const r = S.reveal;
  $$('#scene .flow[data-seq]').forEach(f => { const n = +f.dataset.seq; f.classList.toggle('hid', r != null && n > r); f.classList.toggle('live', r != null && n === r); });
  $$('#scene [data-on]').forEach(e => { const n = +e.dataset.on; e.classList.toggle('lit', n > 0 && (r == null || n <= r)); e.classList.toggle('live', n > 0 && r != null && n === r); });
}
/* 전압·압력 표시: data-v 가진 선마다 굵은 투명 클릭 영역 */
function addHits() {
  const vm = (typeof VOLT !== 'undefined' && VOLT[S.scene]) || {};
  Object.entries(vm).forEach(([id, v]) => { const e = document.getElementById(id); if (e) e.dataset.v = v; });
  $$('#scene path[data-v], #scene line[data-v]').forEach(e => {
    const h = e.cloneNode(false); h.id = ''; h.setAttribute('class', 'hit'); h.setAttribute('style', ''); h.dataset.seq = '';
    e.parentNode.insertBefore(h, e.nextSibling);
  });
}
function probe(el, ev) {
  const R = stage.getBoundingClientRect(); const p = $('#probe');
  const kind = /kg\/cm|공기|압력|배기/.test(el.dataset.v) ? 'air' : /신호|지령|통신|무선|검지|여자|취급|망/.test(el.dataset.v) ? 'sig' : 'v';
  p.className = 'probe ' + kind; p.innerHTML = `<i>${kind === 'air' ? '압력' : kind === 'sig' ? '신호' : '전압'}</i>${el.dataset.v}`;
  p.style.display = ''; p.style.left = clamp(ev.clientX - R.left + 14, 6, R.width - p.offsetWidth - 6) + 'px'; p.style.top = clamp(ev.clientY - R.top - 40, 6, R.height - 40) + 'px';
  $$('#scene .probe-hl').forEach(x => x.classList.toggle('probe-hl', false));
  el.classList.add('probe-hl');
  clearTimeout(probe.t); probe.t = setTimeout(() => { p.style.display = 'none'; el.classList.toggle('probe-hl', false); }, 4000);
}
let transTimer = 0;
function goScene(id, cam, after) {
  if (id === S.scene && !S.trans) { if (S.dirty || sceneSig() !== lastSig) renderScene(); else { applyFocus(); applyReveal(); } setCam(cam); after && after(); return; }
  S.trans = true; world.classList.add('fading'); hideCap();
  clearTimeout(transTimer);
  transTimer = setTimeout(() => {
    S.scene = id; renderScene(); setCam(cam, true); world.classList.remove('fading'); S.trans = false; sync3dBtn();
    renderPins(); syncPanel(); after && after();
  }, S.scene ? 280 : 0);
}

/* ---------- 카메라 ---------- */
function camOf(c) {
  const sc = SC[S.scene] || {}; const w = sc.w || 1600, h = sc.h || 760;
  if (Array.isArray(c)) return c;
  return (sc.cams && sc.cams[c]) || (c === 'all' && sc.cams && sc.cams.all) || [w / 2, h / 2, w];
}
function setCam(c, instant) {
  c = camOf(c || 'full');
  if (instant) { S.cam = [...c]; S.camT = 1; applyCam(); return; }
  if (c.every((v, i) => Math.abs(v - S.cam[i]) < 0.5)) { S.camT = 1; return; }
  S.camFrom = [...S.cam]; S.camTo = [...c]; S.camT = 0;
}
function applyCam() { const [cx, cy, w] = S.cam; const h = w * 760 / 1600; svg.setAttribute('viewBox', `${cx - w / 2} ${cy - h / 2} ${w} ${h}`); }
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- 좌표 ---------- */
function mapPt(x, y) {
  const el = $('#zc') || sceneEl; const m = el.getScreenCTM(); if (!m) return [0, 0];
  const p = new DOMPoint(x, y).matrixTransform(m); const r = stage.getBoundingClientRect();
  return [p.x - r.left, p.y - r.top];
}
function targetScreen(at) {
  if (Array.isArray(at)) return mapPt(at[0], at[1]);
  const el = document.getElementById('p-' + at); const R = stage.getBoundingClientRect();
  if (!el) return [R.width / 2, R.height / 2];
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2 - R.left, r.top + Math.min(r.height * 0.4, 30) - R.top];
}

/* ---------- 탭 / 토픽 ---------- */
function renderTabs() { $('#tabs').innerHTML = TABS.map(t => `<button class="tab ${t.id === S.tab ? 'on' : ''}" data-tab="${t.id}">${t.code}<b>${t.name}</b></button>`).join(''); }
function renderTopics() {
  const tab = TABS.find(t => t.id === S.tab);
  $('#side-head').textContent = `${tab.code} // ${tab.name}`;
  const list = TOPICS.filter(t => t.tab === S.tab);
  const btn = t => `<button class="topic ${S.topic && S.topic.id === t.id ? 'on' : ''}" data-topic="${t.id}"><div class="ic">${t.ic}</div><span>${t.name}</span></button>`;
  if (!list.some(t => t.grp)) { $('#topics').innerHTML = list.map(btn).join(''); return; }
  // 장별 묶음: topic.grp가 있는 탭은 교재 장 · 절 단위로 접었다 펴기
  const groups = []; list.forEach(t => { const g = t.grp || '기타'; let G = groups.find(x => x.g === g); if (!G) groups.push(G = { g, items: [] }); G.items.push(t); });
  const cur = S.topic && S.topic.grp;
  $('#topics').innerHTML = groups.map(G => {
    const open = G.g in S.grpOpen ? S.grpOpen[G.g] : G.g === cur;
    const has = G.items.some(t => S.topic && S.topic.id === t.id);
    return `<div class="tgrp ${open ? 'open' : ''} ${has ? 'cur' : ''}"><button class="tg-h" data-grp="${G.g}" title="${G.g}"><i>${open ? '▾' : '▸'}</i><span>${G.g}</span><em>${G.items.length}</em></button><div class="tg-b">${G.items.map(btn).join('')}</div></div>`;
  }).join('');
}
S.grpOpen = (() => { try { return JSON.parse(localStorage.getItem('emu_grpOpen') || '{}'); } catch (e) { return {}; } })();
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; S.tab = b.dataset.tab; renderTabs(); selectTopic(TOPICS.find(t => t.tab === S.tab)); });
$('#topics').addEventListener('click', e => { const h = e.target.closest('[data-grp]'); if (h) { const g = h.dataset.grp, gi = h.parentElement; S.grpOpen[g] = !gi.classList.contains('open'); try { localStorage.setItem('emu_grpOpen', JSON.stringify(S.grpOpen)); } catch (x) {} renderTopics(); return; } const b = e.target.closest('[data-topic]'); if (!b) return; selectTopic(TOPICS.find(t => t.id === b.dataset.topic)); });

function resetSim() { if (window.V3D && V3D.isOpen()) V3D.close(); S.bAux = 0; S.bMr = 0; S.bPan = 0; S.aMr = 0; S.dead = null; S.noPower = false; S.panUp = true; S.acmOn = false; S.atcHit = false; clearFaults(); }
function selectTopic(t) {
  S.intro = false; resetSim();
  S.topic = t; S.steps = t.steps; S.extra = [];
  if (t.grp && S.grpOpen[t.grp] === false) S.grpOpen[t.grp] = true;
  hideInfo(); renderTopics(); renderPanel(); renderPins(); sync3dBtn();
  $('#pt-kind').textContent = TABS.find(x => x.id === t.tab).code;
  $('#pt-title').textContent = t.name;
  S.playing = true; applyStep(0); syncPlayBtn();
}

/* ---------- 단계 ---------- */
function applyStep(i) {
  const st = S.steps[i]; if (!st) return;
  S.idx = i; S.t = 0; S.capOff = false;
  if (st.set) applySet(st.set);
  S.focus = st.focus || []; S.reveal = st.reveal ?? null;
  if (st.v3d) open3d(st.v3d, { view: st.view3d, layers: st.layers, raw: st.hl || hlRaw(S.steps[i - 1]) }); else if (V3D.isOpen()) V3D.close();
  $('#cap .cap-txt').innerHTML = st.cap; hideCap();
  goScene(st.scene || S.topic.scene, st.cam || S.topic.cam || 'full');
  renderTimeline(); $('#pt-step').textContent = `${i + 1} / ${S.steps.length}`;
}
function stepDur(st) { return st.dur || Math.max(5000, Math.min(10000, st.cap.replace(/<[^>]+>/g, '').length * 80)); }
function renderTimeline() { $('#tl-bar').innerHTML = S.steps.map((s, i) => `<div class="tl-seg ${i < S.idx ? 'done' : ''}" data-i="${i}" title="${i + 1}단계"><i></i></div>`).join(''); }
$('#tl-bar').addEventListener('click', e => { const s = e.target.closest('.tl-seg'); if (s) applyStep(+s.dataset.i); });
$('#tl-play').onclick = togglePlay;
$('#tl-prev').onclick = () => applyStep(Math.max(0, S.idx - 1));
$('#tl-next').onclick = () => { if (S.idx < S.steps.length - 1) applyStep(S.idx + 1); };
$('#tl-replay').onclick = () => { if (S.intro) { startIntro(); return; } S.playing = true; applyStep(0); syncPlayBtn(); };
function togglePlay() { if (!S.playing && S.idx === S.steps.length - 1 && S.t >= stepDur(S.steps[S.idx])) applyStep(0); S.playing = !S.playing; syncPlayBtn(); }
function syncPlayBtn() { $('#tl-play').textContent = S.playing ? '❚❚' : '▶'; }
document.addEventListener('keydown', e => {
  if (e.target.matches('input')) return;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  if (e.key === 'ArrowRight') $('#tl-next').click();
  if (e.key === 'ArrowLeft') $('#tl-prev').click();
  if (e.key === 'Escape') hideInfo();
});

/* ---------- 인트로 ---------- */
function startIntro() {
  resetSim(); S.intro = true; S.trainIn = false;
  S.topic = INTRO; S.steps = INTRO.steps; S.extra = [];
  S.v = 30; S.mode = 'coast'; S.sys = 'AC'; S.mcb = true; S.door = false; S.regen = true;
  $('#pt-kind').textContent = 'INTRO'; $('#pt-title').textContent = INTRO.name;
  renderTopics(); renderPanel(); renderPins(); hideInfo();
  S.playing = true; applyStep(0); syncPlayBtn();
}
$('#btn-intro').onclick = startIntro;
// CBT 풀어보기: 새 브라우저 창 (cbt.html)
$('#btn-cbt').onclick = () => { const w = Math.min(1280, screen.availWidth - 40), h = Math.min(960, screen.availHeight - 60); const win = window.open('cbt.html', 'emu_cbt', `popup=yes,width=${w},height=${h},left=${Math.max(0, (screen.availWidth - w) / 2)},top=${Math.max(0, (screen.availHeight - h) / 2)}`); if (win) win.focus(); else location.href = 'cbt.html'; };
$('.brand').onclick = startIntro;

/* ---------- 시뮬레이션 설정 ---------- */
function applySet(o) {
  if ('v' in o) S.v = o.v;
  if ('door' in o) S.door = o.door && S.v < 0.5;
  if ('mode' in o) setMode(o.mode, true);
  ['regen', 'sys', 'mcb', 'occ', 'cat', 'panUp', 'acmOn', 'air', 'blk', 'drv', 'ttype', 'psdObs', 'sw', 'swDir', 'swLock', 'ptype', 'swRun', 'atsM', 'atsAsp', ...Object.keys(window.OVCTL || {})].forEach(k => { if (k in o) S[k] = o[k]; });
  if (Object.entries(window.OVCTL || {}).some(([k, c]) => c.rebuild && k in o)) renderPanel();
  if ('dead' in o) startDead(o.dead);
  if ('swRun' in o && window.SWRUN) SWRUN(o.swRun);
  S.dirty = true; syncPanel();
}
function setMode(m, silent) {
  if (m === 'power' && S.door) { if (!silent) { alertMsg('DIR(출입문 연동): 출입문이 열려 있으면 동력운전이 되지 않습니다. 출입문을 닫으세요.', 'bad'); fault(['door', 'dir', 'pwrc']); } return; }
  S.mode = m; S.atcHit = false; syncPanel();
}
function startDead(kind) {
  if (S.v < 30) S.v = 60;
  S.dead = { kind, x: 1600, w: kind === 'ac' ? 260 : 640, entered: false, bad: false };
}

/* ---------- 경고 / 고장 ---------- */
let alertTimer = 0;
function alertMsg(msg, kind = 'note', ms = 4500) {
  const a = $('#alert'); a.className = 'alert ' + kind; a.innerHTML = msg; a.style.display = '';
  clearTimeout(alertTimer); alertTimer = setTimeout(() => (a.style.display = 'none'), ms);
}
function fault(ids, ms = 4500) { ids.forEach(id => { S.faults.add(id); document.getElementById('p-' + id)?.classList.add('danger'); }); clearTimeout(S.faultTimer); S.faultTimer = setTimeout(clearFaults, ms); }
function clearFaults() { S.faults.forEach(id => document.getElementById('p-' + id)?.classList.remove('danger')); S.faults.clear(); }

/* ---------- 메인 루프 ---------- */
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; S.clock += dt;
  const pw = S.mcb && !S.noPower && S.panUp;
  if (S.mode === 'power' && pw) S.v = Math.min(100, S.v + 3.0 * dt);
  else if (S.mode === 'brake') S.v = Math.max(0, S.v - 3.5 * dt);
  else if (S.mode === 'emg') S.v = Math.max(0, S.v - 4.5 * dt);
  else S.v = Math.max(0, S.v - 0.12 * dt);
  const mps = S.v / 3.6;
  S.wheelAng = (S.wheelAng + mps * dt * 40) % 360;
  S.off = (S.off + mps * 8 * dt) % 100000;
  // 회전·스크롤
  const rot = `rotate(${-S.wheelAng})`;
  cache.rots.forEach(r => r.setAttribute('transform', rot));
  cache.scroll.forEach(g => g.setAttribute('transform', `translate(${S.off % (+g.dataset.period)} 0)`));
  cache.rotw.forEach(g => g.setAttribute('transform', `rotate(${(S.clock * 70) % 360})`));
  cache.rotg.forEach(g => g.setAttribute('transform', `rotate(${(S.clock * 240) % 360})`));
  cache.rotm.forEach(g => g.setAttribute('transform', `rotate(${S.wheelAng * 4})`));
  if (S.scene === 'run4') $$('#scene .ties-pat').forEach(pt => pt.setAttribute('patternTransform', `translate(${S.off % +pt.getAttribute('width')} 0)`));
  const aw = document.getElementById('dyn-wheel'); if (aw) aw.setAttribute('transform', `rotate(${S.wheelAng})`);
  const g1 = document.getElementById('dyn-gear'), g2 = document.getElementById('dyn-pinion');
  if (g1) g1.setAttribute('transform', `rotate(${S.wheelAng})`);
  if (g2) g2.setAttribute('transform', `rotate(${-S.wheelAng * (S.vals.gear.ZB / S.vals.gear.ZA)})`);
  const sc = SC[S.scene];
  if (sc && sc.tick) sc.tick(dt, S);
  // 절연구간
  if (S.dead && S.scene === 'run4') deadTick(dt, mps);
  // ATC 과속
  if (S.scene === 'safety' && S.v > SC.safety.limit && S.mode === 'power' && !S.atcHit) {
    S.atcHit = true; S.mode = 'brake'; syncPanel(); alertMsg('ATC: 지시속도 45km/h 초과 → 상용 7단 제동 자동 체결', 'bad'); fault(['adu']);
  }
  if (!S.trans && (S.dirty || sceneSig() !== lastSig)) renderScene();
  // 카메라
  if (S.camT < 1) { S.camT = Math.min(1, S.camT + dt / 0.8); const k = ease(S.camT); S.cam = S.camFrom.map((a, i) => a + (S.camTo[i] - a) * k); applyCam(); }
  if (!S.trans && S.camT >= 1 && !S.capReady && !S.capOff) { if (V3D.isOpen()) placeCap3d(); else placeCaption(); }
  // 진행
  if (S.playing && S.steps.length && !S.trans) {
    const st = S.steps[S.idx]; const d = stepDur(st);
    S.t += dt * 1000;
    if (S.t >= d) { if (S.idx < S.steps.length - 1) applyStep(S.idx + 1); else { S.t = d; S.playing = false; syncPlayBtn(); } }
    const seg = $$('#tl-bar .tl-seg')[S.idx]; if (seg) seg.firstChild.style.width = (Math.min(1, S.t / d) * 100) + '%';
  }
  layoutOverlay();
  $('#hud-v').textContent = S.v.toFixed(0);
  $('#hud-mode').textContent = { power: '역행', coast: '타행', brake: S.regen && S.v > 5 && pw ? '회생' : '제동', emg: '비상' }[S.mode];
  $('#hud-sys').textContent = S.noPower ? '절연' : S.sys;
  $('#hud-mcb').textContent = S.mcb ? 'ON' : 'OFF';
  requestAnimationFrame(tick);
}
function deadTick(dt, mps) {
  const d = S.dead, X0 = SC.run4.panX - 30, X1 = SC.run4.panX + 30;
  d.x -= mps * 8 * dt;
  const r = document.getElementById('dead-rect'), l = document.getElementById('dead-lbl');
  if (r) { r.setAttribute('x', d.x); l.setAttribute('x', d.x); }
  const inside = d.x < X1 && d.x + d.w > X0;
  if (inside !== S.noPower) { S.noPower = inside; S.dirty = true; }
  if (inside && !d.entered) {
    d.entered = true;
    if (d.kind === 'ac' && S.mode === 'power') { d.bad = true; fault(['panx', 'cat']); alertMsg('⚠ 동력운전 상태로 교교 절연구간 진입! 아크 발생 → 전차선·팬터그래프 손상 위험', 'bad', 5000); }
    else if (d.kind === 'acdc' && (S.mcb || S.mode === 'power')) { d.bad = true; fault(['panx', 'cat', 'car2']); alertMsg('⚠ MCB 투입 상태로 교직 절연구간 진입! 전방에서 ADS 절환으로 MCB를 차단하고 무동력으로 통과해야 합니다.', 'bad', 5500); }
  }
  if (d.x + d.w < X0 - 4) {
    S.noPower = false;
    if (d.kind === 'acdc') { S.sys = S.sys === 'AC' ? 'DC' : 'AC'; if (!d.bad) alertMsg(`✔ 무동력으로 통과! 전차선이 ${S.sys === 'AC' ? 'AC 25,000V' : 'DC 1,500V'}로 바뀌었습니다. <b>MCB 투입</b>을 누르세요.`, 'good', 5500); }
    else if (!d.bad) alertMsg('✔ 무동력(타행)으로 교교 절연구간을 안전하게 통과했습니다.', 'good');
    S.dead = null; S.dirty = true; syncPanel();
  }
}

/* ---------- 설명 상자 (가림 최소 배치) ---------- */
function hideCap() { $('#cap').classList.add('hide'); S.capReady = false; }
function placeCaption() {
  S.capReady = true;
  const st = S.steps[S.idx]; if (!st) return;
  const cap = $('#cap'); const R = stage.getBoundingClientRect(); const W = R.width, H = R.height;
  const cw = cap.offsetWidth, ch = cap.offsetHeight;
  const [tx, ty] = targetScreen(st.at);
  const obs = [];
  const push = (r, wg) => { const x = r.left - R.left, y = r.top - R.top; if (r.width < 1 || x > W || y > H || x + r.width < 0 || y + r.height < 0) return; obs.push([x, y, r.width, r.height, wg]); };
  $$('#scene text').forEach(t => push(t.getBoundingClientRect(), 1));
  $$('#scene .part.focus').forEach(p => push(p.getBoundingClientRect(), 0.35));
  $$('#pins .fcard').forEach(c => push(c.getBoundingClientRect(), 3));
  obs.push([tx - 28, ty - 28, 56, 56, 5]);
  const cands = [];
  [44, 100, 170].forEach(d => cands.push([tx + d, ty - ch - d * .5], [tx + d, ty + d * .5], [tx - d - cw, ty - ch - d * .5], [tx - d - cw, ty + d * .5], [tx - cw / 2, ty - ch - d], [tx - cw / 2, ty + d]));
  cands.push([10, 10], [W - cw - 10, 10], [10, H - ch - 10], [W - cw - 10, H - ch - 10], [W / 2 - cw / 2, 10], [W / 2 - cw / 2, H - ch - 10]);
  let best = [10, 10], bs = Infinity;
  for (let [x, y] of cands) {
    x = clamp(x, 8, W - cw - 8); y = clamp(y, 8, H - ch - 8);
    let s = 0;
    for (const [ox, oy, ow, oh, wg] of obs) { const ix = Math.max(0, Math.min(x + cw, ox + ow) - Math.max(x, ox)); const iy = Math.max(0, Math.min(y + ch, oy + oh) - Math.max(y, oy)); s += ix * iy * wg; }
    s += Math.hypot(x + cw / 2 - tx, y + ch / 2 - ty) * 5;
    if (s < bs) { bs = s; best = [x, y]; }
  }
  cap.style.left = best[0] + 'px'; cap.style.top = best[1] + 'px'; cap.classList.remove('hide');
}

function placeCap3d() { S.capReady = true; const cap = $('#cap'); cap.style.left = '14px'; cap.style.top = '44px'; cap.classList.remove('hide'); }
/* ---------- 오버레이 ---------- */
function layoutOverlay() {
  const R = stage.getBoundingClientRect(); const W = R.width, H = R.height;
  const ov = $('#ov-lines'); ov.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let lines = '';
  const st = S.steps[S.idx]; const cap = $('#cap');
  if (st && S.capReady && !S.capOff && !cap.classList.contains('hide')) {
    const [tx, ty] = targetScreen(st.at);
    const l = cap.offsetLeft, t = cap.offsetTop, cw = cap.offsetWidth, ch = cap.offsetHeight;
    const bx = clamp(tx, l, l + cw), by = clamp(ty, t, t + ch);
    if (!(tx > l && tx < l + cw && ty > t && ty < t + ch)) lines += `<line class="ov-line" x1="${tx}" y1="${ty}" x2="${bx}" y2="${by}"/>`;
    lines += `<circle class="ov-ring" cx="${tx}" cy="${ty}" r="${7 + 3 * Math.sin(performance.now() / 220)}"/>`;
  }
  ov.innerHTML = lines;
  $$('#pins .pin').forEach(p => {
    const show = !S.trans && (!p.dataset.scene || p.dataset.scene === S.scene);
    if (!show) { p.style.display = 'none'; return; }
    const [x, y] = mapPt(+p.dataset.x, +p.dataset.y);
    p.style.left = x + 'px'; p.style.top = y + 'px';
    p.style.display = (x < -20 || x > W + 20 || y < -20 || y > H + 20) ? 'none' : '';
  });
  const info = $('#info');
  if (info.style.display !== 'none' && info.dataset.el) {
    const el = document.getElementById(info.dataset.el);
    if (el) { const r = el.getBoundingClientRect(); const x = r.left - R.left + r.width / 2, y = r.top - R.top; info.style.left = clamp(x + 24, 8, W - info.offsetWidth - 8) + 'px'; info.style.top = clamp(y - 10, 8, H - info.offsetHeight - 8) + 'px'; }
  }
}

/* ---------- 핀 ---------- */
function firstResult(id) { const f = FORMULAS[id]; const r = f.calc(S.vals[id]); return r.length ? `${r[0][0]} = ${r[0][1]} ${r[0][2]}` : f.src; }
function renderPins() {
  const pins = (S.topic && S.topic.pins) || [];
  $('#pins').innerHTML = pins.map(p => {
    const mid = Math.floor((p.f.length - 1) / 2);
    return `<div class="pin ${p.side || 'r'}" data-x="${p.at[0]}" data-y="${p.at[1]}" data-scene="${p.scene || S.topic.scene}" style="display:none"><div class="dot"></div><div class="stem"></div><div class="stack">${
      p.f.map((id, i) => `<div class="fcard ${i === mid ? 'mid' : ''}" data-f="${id}"><div class="fn">${FORMULAS[id].name}</div><div class="fx">${FORMULAS[id].html}</div><div class="fv" data-fv="${id}">${firstResult(id)}</div></div>`).join('')}</div></div>`;
  }).join('');
}
$('#pins').addEventListener('click', e => { const c = e.target.closest('.fcard'); if (c) flashCalc(c.dataset.f); });

/* ---------- 부품 정보 ---------- */
// 누른 점을 품는 기기 중 가장 작은 것 (선이 얇거나 다른 기기 안에 있어도 고를 수 있게)
function partAt(x, y) {
  let best = null, ba = Infinity; const pad = 8;
  $$('#scene .part').forEach(p => {
    const R = p.getBoundingClientRect(); if (R.width < 1 && R.height < 1) return;
    if (x < R.left - pad || x > R.right + pad || y < R.top - pad || y > R.bottom + pad) return;
    const a = (R.width + pad) * (R.height + pad); if (a < ba) { ba = a; best = p; }
  });
  return best ? { el: best, small: ba < 140 * 140 } : null;
}
// 약어 글자 근처 (기호를 눌러도 옆 글자의 약어로 설명)
function glossNear(x, y, r = 34) {
  let best = null, bd = r;
  $$('#scene text.gl').forEach(t => { const R = t.getBoundingClientRect(); const dx = Math.max(R.left - x, 0, x - R.right), dy = Math.max(R.top - y, 0, y - R.bottom), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = t; } });
  return best;
}
let glN = 0;
function showPartInfo(key, el) {
  const d = PARTS[key]; if (!d) return false;
  if (!el.id) el.id = 'gl-' + (++glN);
  S.playing = false; syncPlayBtn();
  const info = $('#info'); info.dataset.el = el.id;
  info.innerHTML = `<button class="x" aria-label="닫기">×</button><h4>${d.n}</h4><div class="en">${d.en}</div><span class="loc">위치 · ${d.loc}</span><div>${d.d}</div>${d.f.length ? `<div class="chips">${d.f.map(f => `<span class="chip" data-f="${f}">${FORMULAS[f].name}</span>`).join('')}</div>` : ''}`;
  info.style.display = ''; return true;
}
svg.addEventListener('click', e => {
  // 약어 글자(FC · CHR · BF …)를 누르면 그 용어 설명
  const gt = (e.target.closest && e.target.closest('text.gl')) || document.elementsFromPoint(e.clientX, e.clientY).find(el => el.matches && el.matches('#scene text.gl'));
  if (gt) { const k = glossAt(gt, e.clientX, e.clientY); if (k && showPartInfo(k, gt)) return; }
  const hv = e.target.closest('[data-v]');
  const near = partAt(e.clientX, e.clientY); // 얇은 선 기기도 근처를 누르면 잡히게
  if (hv && !(near && near.small && !e.target.closest('.part'))) { const src = hv.classList.contains('hit') ? hv.previousElementSibling : hv; probe(src && src.dataset && src.dataset.v ? src : hv, e); return; }
  const direct = e.target.closest('.part');
  let p = direct;
  if (near && near.el !== direct) {
    const R = near.el.getBoundingClientRect(), T = e.target.getBoundingClientRect();
    const inside = e.clientX >= R.left && e.clientX <= R.right && e.clientY >= R.top && e.clientY <= R.bottom;
    if (!direct || (inside && R.width * R.height < T.width * T.height)) p = near.el; // 직접 누른 도형이 더 작으면 그 기기 우선
  }
  if (!p) { const t = glossNear(e.clientX, e.clientY); const k = t && glossAt(t, e.clientX, e.clientY); if (k && showPartInfo(k, t)) return; hideInfo(); return; }
  if (/^p-k\d$/.test(p.id) && S.scene === 'turnout') { S.swKind = +p.id.slice(3); S.dirty = true; S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; if (V3D.isOpen()) open3d('tkind'); hideInfo(); return; }
  if (!PARTS[p.dataset.part]) { const t = glossNear(e.clientX, e.clientY); const k = t && glossAt(t, e.clientX, e.clientY); if (k) showPartInfo(k, t); return; }
  showPartInfo(p.dataset.part, p);
});
// 설명 상자 닫기 (오른쪽 위 ×)
$('#cap').addEventListener('click', e => { if (e.target.closest('.cap-x')) { S.capOff = true; hideCap(); $('#ov-lines').innerHTML = ''; } });
$('#info').addEventListener('click', e => { if (e.target.closest('.x')) { hideInfo(); return; } const c = e.target.closest('.chip'); if (c) flashCalc(c.dataset.f); });
function hideInfo() { $('#info').style.display = 'none'; $('#info').dataset.el = ''; }

/* ---------- 조작 패널 ---------- */
function seg(name, opts) { return `<div class="ctl"><label>${name}</label><div class="seg">${opts.map(o => `<button data-act="${o[0]}" class="${o[2] || ''}">${o[1]}</button>`).join('')}</div></div>`; }
const CTL = {
  ...(window.OVCTL ? Object.fromEntries(Object.entries(OVCTL).map(([k, o]) => ['ov_' + k, () => seg(o.label, o.opts.map(([v, l]) => ['ov-' + k + '-' + v, l]))])) : {}),
  elec: () => seg('전기 흐름', [['elec-run', '▶ 재생'], ['elec-stop', '❚❚ 정지']]),
  air: () => seg('공기 흐름', [['air-on', '표시'], ['air-off', '끄기']]),
  sys: () => seg('전차선 구간', [['sys-AC', 'AC 25kV'], ['sys-DC', 'DC 1.5kV']]),
  mode: () => seg('운전', [['mode-power', '역행', 'go'], ['mode-coast', '타행'], ['mode-brake', '제동'], ['mode-emg', '비상', 'warn']]),
  regen: () => seg('회생제동', [['regen-on', 'ON', 'go'], ['regen-off', 'OFF']]),
  mcb: () => seg('주차단기 MCB', [['mcb-on', '투입'], ['mcb-off', '차단', 'warn']]),
  pan: () => seg('팬터그래프', [['pan-up', '상승'], ['pan-down', '하강']]),
  dead: () => seg('절연구간 통과', [['dead-ac', '교교 22m'], ['dead-acdc', '교직 66m']]),
  door: () => seg('출입문', [['door-open', '열기'], ['door-close', '닫기']]),
  occ: () => seg('궤도회로', [['occ-in', '열차 진입', 'warn'], ['occ-out', '열차 진출', 'go']]),
  cat: () => seg('가선 방식', [['cat-over', '지상 · 커티너리'], ['cat-rigid', '지하 · 강체']]),
  view: () => seg('보는 화면', [['v3d-Mp', '3D 구조 (마우스 회전)'], ['scene-mc', '주회로 설계도'], ['scene-airsys', '공기 계통도'], ['scene-xray', '단면 (X-ray)'], ['scene-ci', 'C/I 내부']]),
  v3d: () => seg('3D 구조', [['v3d-TC', 'TC차'], ['v3d-M', 'M차'], ['v3d-Mp', "M'차"]]),
  circ: () => seg('회로 상태', [['circ-AC-power', '교류 역행'], ['circ-DC-power', '직류 역행'], ['circ-AC-regen', '교류 회생'], ['circ-DC-regen', '직류 회생']]),
  blk: () => seg('폐색 방식', [['blk-fixed', '고정폐색 (궤도회로)'], ['blk-moving', '이동폐색 (CBTC)']]),
  drv: () => seg('구동 방식', [['drv-all', '3개 비교'], ['drv-res', '저항제어'], ['drv-chop', '쵸퍼제어'], ['drv-vvvf', 'VVVF']]),
  sw: () => seg('전환 위치', [['sw-N', '정위 (직진)'], ['sw-R', '반위 (분기)']]),
  swdir: () => seg('열차 진입 방향', [['dir-face', '대향 (첨단 쪽에서)'], ['dir-trail', '배향 (크로싱 쪽에서)']]),
  swlock: () => seg('쇄정 상태', [['lock-ok', '쇄정 정상'], ['lock-bad', '쇄정 불량', 'warn']]),
  swrun: () => seg('열차', [['run-go', '▶ 열차 진입'], ['run-reset', '↺ 처음으로']]),
  atsm: () => seg('보안장치 구조', [['atsm-ats', 'ATS'], ['atsm-atc', 'ATC'], ['atsm-atp', 'ATP'], ['atsm-ato', 'ATO']]),
  atsasp: () => seg('신호 현시 (ATS 지상자)', [['asp-G', '진행', 'go'], ['asp-YG', '감속'], ['asp-Y', '주의'], ['asp-YY', '경계'], ['asp-R', '정지', 'warn']]),
  simspd: () => seg('열차 속도', [['sim-pause', SIMCTL.pause ? '▶ 출발' : '⏸ 정지', 'warn'], ['sim-x0.5', '0.5배'], ['sim-x1', '1배'], ['sim-x2', '2배']]),
  ptype: () => seg('종류', [['pt-elec', '전기 선로전환기'], ['pt-spring', '발조 (스프링)'], ['pt-hand', '수동'], ['pt-kinds', '분기기 종류']]),
  obs: () => seg('장애물', [['obs-on', '장애물 놓기', 'warn'], ['obs-off', '치우기']]),
  free: () => seg('보기', [['free-all', '전체 흐름 한 번에'], ['free-step', '단계 처음부터']]),
};
function topicFormulas() {
  const ids = []; const add = f => ids.includes(f) || ids.push(f);
  ((S.topic && S.topic.pins) || []).forEach(p => p.f.forEach(add)); ((S.topic && S.topic.calc) || []).forEach(add); S.extra.forEach(add); return ids;
}
function renderPanel() {
  const t = S.topic || {}; const ctl = t.ctl || [];
  let h = '';
  if (ctl.length) h += `<div><div class="pg-h">SIM // 직접 조작</div><div class="ctl-row">${ctl.map(k => CTL[k]()).join('')}</div></div>`;
  const fids = topicFormulas();
  if (fids.length) h += `<div><div class="pg-h">CALC // 공식 계산기</div><div class="calcs">${fids.map(calcCard).join('')}</div></div>`;
  const tb = TABLES[t.id];
  if (tb) h += `<div><div class="pg-h">TABLE // 교재 표</div><div class="tbls">${tb.map(x => `<table class="cy"><caption>${x.title}</caption><tr>${x.head.map(c => `<th>${c}</th>`).join('')}</tr>${x.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`).join('')}</div></div>`;
  if (!h) h = `<div class="pg-empty">무대의 부품을 클릭하면 설명과 관련 공식을 볼 수 있어요.</div>`;
  $('#panel').innerHTML = h; syncPanel();
}
function calcCard(id) {
  const f = FORMULAS[id]; const v = S.vals[id];
  return `<div class="calc" id="calc-${id}"><h5>${f.name}<small>${f.src}</small></h5><div class="fx">${f.html}</div>${
    f.vars.map(([k, lab, unit, mn, mx, stp]) => `<div class="var"><span>${lab}${unit ? ` <small>(${unit})</small>` : ''}</span><input type="range" min="${mn}" max="${mx}" step="${stp}" value="${v[k]}" data-f="${id}" data-k="${k}"><input type="number" min="${mn}" max="${mx}" step="${stp}" value="${v[k]}" data-f="${id}" data-k="${k}"></div>`).join('')
  }<div class="res" data-res="${id}">${resHtml(id)}</div>${f.note ? `<div class="note">※ ${f.note}</div>` : ''}</div>`;
}
function resHtml(id) { return FORMULAS[id].calc(S.vals[id]).map(([l, val, u, cls]) => `<span>${l} <b class="${cls || ''}">${val}</b> ${u}</span>`).join(''); }
function flashCalc(id) {
  if (!document.getElementById('calc-' + id)) { S.extra.push(id); renderPanel(); }
  const c = document.getElementById('calc-' + id);
  c.scrollIntoView({ behavior: 'smooth', block: 'center' });
  c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1400);
}
$('#panel').addEventListener('input', e => {
  const t = e.target; if (!t.dataset.f) return;
  const id = t.dataset.f, k = t.dataset.k; const val = parseFloat(t.value); if (isNaN(val)) return;
  S.vals[id][k] = val;
  $$(`#calc-${id} input[data-k="${k}"]`).forEach(i => { if (i !== t) i.value = val; });
  const r = document.querySelector(`[data-res="${id}"]`); if (r) r.innerHTML = resHtml(id);
  $$(`[data-fv="${id}"]`).forEach(x => (x.textContent = firstResult(id)));
  S.dirty = true;
});
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  /* 다시 그리지 않고 바로 적용하는 버튼 (예: ATS 회로도 흐름 속도 · 정지) */
  if (a.startsWith('ov-')) { const [, k, v] = a.split('-'); const o = window.OVCTL && OVCTL[k]; if (o && o.live) { S[k] = v; if (o.live(v, S)) { S.playing = false; syncPlayBtn(); } syncPanel(); return; } }
  if (a === 'elec-run') S.elecRun = true;
  if (a === 'elec-stop') S.elecRun = false;
  if (a === 'air-on') S.air = true;
  if (a === 'air-off') S.air = false;
  if (a.startsWith('sys-')) { if (S.dead) alertMsg('절연구간을 지나는 중에는 바꿀 수 없습니다.'); else S.sys = a.slice(4); }
  if (a.startsWith('mode-')) setMode(a.slice(5));
  if (a === 'regen-on') S.regen = true;
  if (a === 'regen-off') S.regen = false;
  if (a === 'mcb-on') S.mcb = true;
  if (a === 'mcb-off') S.mcb = false;
  if (a === 'pan-up') S.panUp = true;
  if (a === 'pan-down') S.panUp = false;
  if (a.startsWith('cat-')) { S.cat = a.slice(4); S.focus = []; S.capOff = true; hideCap(); }
  if (a === 'dead-ac' || a === 'dead-acdc') {
    if (S.dead) alertMsg('이미 절연구간이 다가오고 있습니다.');
    else { startDead(a === 'dead-ac' ? 'ac' : 'acdc'); alertMsg(a === 'dead-ac' ? '교교 절연구간 접근 중… 타행(무동력)으로 바꾸세요!' : '교직 절연구간 접근 중… 타행 + MCB 차단 하세요!', 'note', 3000); }
  }
  if (a === 'door-open') {
    if (S.v > 0.5) { alertMsg('ZVR(정지속도 계전기): 정차 중에만 출입문이 열립니다. 먼저 제동으로 정차하세요.', 'bad'); fault(['zvr', 'door']); }
    else { S.door = true; if (S.mode === 'power') S.mode = 'coast'; }
  }
  if (a === 'door-close') S.door = false;
  if (a === 'occ-in') S.occ = true;
  if (a === 'occ-out') S.occ = false;
  if (a.startsWith('v3d-')) { S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; open3d(a.slice(4)); }
  if ((a.startsWith('circ-') || a.startsWith('scene-') || a === 'free-all') && V3D.isOpen()) V3D.close();
  if (a.startsWith('circ-')) { const [, sy, md] = a.split('-'); S.sys = sy; if (md === 'regen') { S.mode = 'brake'; S.regen = true; } else S.mode = 'power'; S.reveal = null; S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; if (S.scene !== 'mc') goScene('mc', 'full'); }
  if (a.startsWith('blk-')) S.blk = a.slice(4);
  /* 화면 구성을 바꾸는 버튼: 확대 상태였으면 전체 화면으로 (설명 박스도 닫음) */
  if (/^(pt-|drv-|ttype-|atsm-|dir-|lock-|run-go|cat-|ov-)/.test(a)) { S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; S.focus = []; applyFocus(); setCam('full'); }
  if (a.startsWith('drv-')) S.drv = a.slice(4);
  if (a.startsWith('ov-')) { const [, k, v] = a.split('-'); S[k] = v; S.dirty = true; if (OVCTL[k] && OVCTL[k].rebuild) renderPanel(); const sc = OVCTL[k] && OVCTL[k].scene; if (sc && S.scene !== sc) goScene(sc, 'full'); if (V3D.isOpen()) setTimeout(() => open3d(model3d()), 0); }
  if (a.startsWith('atsm-')) { S.atsM = a.slice(5); S.atsT = 0; S.atsRx = null; if (S.scene !== 'ats') goScene('ats', 'full'); }
  if (a.startsWith('asp-')) { S.atsAsp = a.slice(4); S.atsRx = null; }
  if (a === 'sim-pause') SIMCTL.pause = !SIMCTL.pause;
  if (a.startsWith('sim-x')) { SIMCTL.spd = +a.slice(5); SIMCTL.pause = false; }
  if (a === 'sw-N' || a === 'sw-R') { if (S.swRun && S.swCar && !S.swDone) alertMsg('열차가 분기기 위에 있을 때는 전환할 수 없습니다 (철사쇄정).', 'bad'); else S.sw = a.slice(3); }
  if (a.startsWith('dir-')) { S.swDir = a.slice(4); window.SWRUN && SWRUN(false); }
  if (a.startsWith('lock-')) { S.swLock = a.slice(5); window.SWRUN && SWRUN(false); }
  if (a === 'pt-kinds') { S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; }
  if (a.startsWith('pt-')) { S.ptype = a.slice(3); window.SWRUN && SWRUN(false); }
  if (a === 'run-go') window.SWRUN && SWRUN(true);
  if (a === 'run-reset') window.SWRUN && SWRUN(false);
  if (a === 'obs-on') S.psdObs = true;
  if (a === 'obs-off') S.psdObs = false;
  if (a === 'free-all') { setCam('full'); S.reveal = null; S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; S.focus = []; applyFocus(); applyReveal(); }
  if (a === 'free-step') { S.playing = true; syncPlayBtn(); applyStep(0); }
  if (a.startsWith('scene-')) {
    S.playing = false; syncPlayBtn(); S.focus = []; S.reveal = null; S.capOff = true; hideCap();
    goScene(a.slice(6), 'full');
  }
  S.dirty = true; syncPanel();
});
function syncPanel() {
  const on = {
    'elec-run': S.elecRun, 'elec-stop': !S.elecRun, 'air-on': S.air, 'air-off': !S.air,
    'sys-AC': S.sys === 'AC', 'sys-DC': S.sys === 'DC',
    'mode-power': S.mode === 'power', 'mode-coast': S.mode === 'coast', 'mode-brake': S.mode === 'brake', 'mode-emg': S.mode === 'emg',
    'regen-on': S.regen, 'regen-off': !S.regen, 'mcb-on': S.mcb, 'mcb-off': !S.mcb, 'pan-up': S.panUp, 'pan-down': !S.panUp,
    'door-open': S.door, 'door-close': !S.door, 'occ-in': S.occ, 'occ-out': !S.occ,
    'dead-ac': S.dead?.kind === 'ac', 'dead-acdc': S.dead?.kind === 'acdc',
    'cat-over': S.cat === 'over', 'cat-rigid': S.cat === 'rigid',
    'scene-xray': S.scene === 'xray', 'scene-ci': S.scene === 'ci', 'scene-motor': S.scene === 'motor', 'scene-mc': S.scene === 'mc', 'scene-airsys': S.scene === 'airsys',
    'circ-AC-power': S.sys === 'AC' && S.mode === 'power', 'circ-DC-power': S.sys === 'DC' && S.mode === 'power', 'circ-AC-regen': S.sys === 'AC' && S.mode === 'brake' && S.regen, 'circ-DC-regen': S.sys === 'DC' && S.mode === 'brake' && S.regen,
    'blk-fixed': S.blk !== 'moving', 'blk-moving': S.blk === 'moving',
    'sw-N': S.sw !== 'R', 'sw-R': S.sw === 'R', 'dir-face': S.swDir !== 'trail', 'dir-trail': S.swDir === 'trail', 'lock-ok': S.swLock !== 'bad', 'lock-bad': S.swLock === 'bad',
    'pt-elec': (S.ptype || 'elec') === 'elec', 'pt-spring': S.ptype === 'spring', 'pt-hand': S.ptype === 'hand', 'pt-kinds': S.ptype === 'kinds', 'run-go': !!S.swRun,
    'sim-pause': SIMCTL.pause, 'sim-x0.5': !SIMCTL.pause && SIMCTL.spd === 0.5, 'sim-x1': !SIMCTL.pause && SIMCTL.spd === 1, 'sim-x2': !SIMCTL.pause && SIMCTL.spd === 2,
    'atsm-ats': (S.atsM || 'ats') === 'ats' && S.scene === 'ats', 'atsm-atc': S.atsM === 'atc' && S.scene === 'ats', 'atsm-atp': S.atsM === 'atp' && S.scene === 'ats', 'atsm-ato': S.atsM === 'ato' && S.scene === 'ats',
    'asp-G': (S.atsAsp || 'G') === 'G', 'asp-YG': S.atsAsp === 'YG', 'asp-Y': S.atsAsp === 'Y', 'asp-YY': S.atsAsp === 'YY', 'asp-R': S.atsAsp === 'R',
    'drv-all': (S.drv || 'all') === 'all', 'drv-res': S.drv === 'res', 'drv-chop': S.drv === 'chop', 'drv-vvvf': S.drv === 'vvvf', 'obs-on': !!S.psdObs, 'obs-off': !S.psdObs,
  };
  Object.entries(window.OVCTL || {}).forEach(([k, o]) => o.opts.forEach(([v]) => { on['ov-' + k + '-' + v] = (S[k] || o.def) === v; }));
  $$('#panel [data-act]').forEach(b => b.classList.toggle('on', !!on[b.dataset.act]));
}
window.addEventListener('resize', () => { S.capReady = false; });

/* ---------- 3D ---------- */
const SCH = { mc: ['주회로 설계도', ['pan', 'mcb', 'adcg', 'pt', 'acarr', 'dcarr', 'egs', 'mfs', 'mt', 'ci', 'fl', 'tm', 'conv', 'siv']], airsys: ['공기 계통도', ['mr', 'cm', 'bc', 'disc']], boot: ['기동 계통도', ['acm', 'bat']], door: ['도어엔진 구조도', ['door', 'dmv']], psd: ['PSD 구조도', ['psd']], turnout: ['선로전환기 평면도', ['turnout']], catenary: ['전차선 구조도', ['cat', 'af', 'rigid']] };
const SCH2D = { pan: 'pan2', mt: 'mtx', ci: 'con1', tm: 'tm1', mcb: 'mcb', siv: 'siv', mr: 'mr', cm: 'cm', bc: 'bctread', acm: 'acm', bat: 'bat', door: 'engine', dmv: 'dmv', psd: 'psh', pm: 'pm', blade: 'blade', lock: 'lockrod', rod: 'rod', det: 'detrod', frog: 'frog', guard: 'guard', stock: 'stock', lead: 'lead' };
V3D.mount(stage, {
  pick: () => { S.playing = false; syncPlayBtn(); },
  state: () => S,
  sim: () => renderPanel(),
  schem: part => { for (const k in SCH) if (SCH[k][1].includes(part)) return SCH[k][0]; return null; },
  goSchem: (part, id) => {
    const k = Object.keys(SCH).find(k => SCH[k][1].includes(part)); if (!k) return;
    V3D.close(); S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; S.reveal = null;
    goScene(k, 'full', () => { const c = [SCH2D[id], id, SCH2D[part], part, part + '1', part + '2'].filter(Boolean).find(c => document.getElementById('p-' + c)); S.focus = c ? [c] : []; applyFocus(); applyReveal(); if (c) alertMsg('노란 테두리 = 3D에서 고른 기기', 'note', 2500); });
  },
});
/* 지금 단계의 기기 → 3D에서 빨간 깜박 */
const AL = { pan1: 'pan', pan2: 'pan', panx: 'pan', bpan: 'pan', panv: 'pan', mcbb: 'mcb', mtx: 'mt', mtci: 'mt', con1: 'ci', con2: 'ci', inv1: 'ci', inv2: 'ci', ci_mp: 'ci', ci_m: 'ci', tm1: 'tm', tm2: 'tm', rotor: 'tm', acmtank: 'acm', ptb: 'pt', bctread: 'bc', disc: 'bc', pinion: 'pin', cushion: 'engine', door: 'leaf', dir: 'leaf', psh: 'psd', belt: 'psd', dcu: 'psd', sens: 'psd', eed: 'psd', dltm: 'dtm', elpan: 'lpan1', elmt: 'lmt', elthy: 'lcon', elinv: 'lcon', elsl: 'lcon', eltm: 'etm', lockrod: 'lock', detrod: 'det' };
function hlRaw(st) { if (!st) return []; const a = []; if (typeof st.at === 'string') a.push(st.at); (st.focus || []).forEach(f => a.push(f)); return a; }
function open3d(m, opt = {}) {
  let raw = opt.raw || hlRaw(S.steps && S.steps[S.idx]);
  const res = t => raw.map(i => (V3D.has(t, [i]) ? i : AL[i] || i)).filter(i => V3D.has(t, [i]));
  let hl = res(m);
  if (raw.length && !hl.length && (S.tab === 'car' || S.intro)) { const alt = ['Mp', 'TC', 'M', 'bogie', 'tbogie', 'door3d', 'psd3d'].find(t => res(t).length); if (alt) { m = alt; hl = res(alt); } }
  V3D.open(m, { ...opt, hl });
}
stage.addEventListener('v3d', e => { stage.classList.toggle('in3d', e.detail); syncPanel(); sync3dBtn(); });
/* 장면별 3D 모델 (설계도 화면 제외) */
const SCHEM = ['mc', 'boot', 'airsys', 'ci'];
function model3d() {
  if (S.scene === 'turnout' && S.ptype === 'kinds') return 'tkind';
  const byTopic = { ck58: 'mcb3d', safety: 'ats3d', circuit: 'tcirc', trck: S.trk === 'af' ? 'af3d' : 'tcirc', ibond: S.ib === 'bond' ? 'ibond3d' : 'tcirc', cant: 'cant', slack: 'slack', grade: 'grade', gauge: 'track', derail: 'derail', turnout: 'turnout', swdir: 'turnout', swtype: 'turnout', ktx: 'ktx', dl: 'dl', el: 'el' };
  if (S.topic && byTopic[S.topic.id]) return byTopic[S.topic.id];
  if (S.scene === 'turnout') return 'turnout';
  const m = { ocstype: 'ocs3d', bracket: 'brk3d', rigidbar: S.rb === 'rbar' ? 'rbar3d' : 'tbar3d', ocsgeo: S.geo === 'cross' ? 'cross3d' : 'cat', ocssec: 'sec3d', energy: 'grid', grid: 'grid', ohm: 'grid', upower: 'grid', catenary: S.cat === 'rigid' ? 'rigid' : 'cat', run4: 'cat', dead: 'cat', formation: 'Mp', xray: 'Mp', mt: 'Mp', motor: 'bogie', gear: 'bogie', adhesion: 'bogie', drive: 'bogie', brake: S.mode === 'brake' ? 'tbogie' : 'bogie', brakeG: 'tbogie', door: 'door3d', psd: 'psd3d', urban: 'psd3d', safety: 'track', runcurve: 'track', section: 'track', curve: 'track', slope: 'track', circuit: 'track', block: 'track', occ: 'Mp', trains: S.ttype || 'ktx' };
  return m[S.scene] || 'Mp';
}
function sync3dBtn() { const b = $('#btn-3d'); if (!b) return; b.hidden = SCHEM.includes(S.scene) || (!S.intro && S.topic && (S.topic.tab === 'theory' || S.topic.no3d)); const lg = $('#leg2d'); if (lg) lg.hidden = V3D.isOpen() || S.intro; b.textContent = V3D.isOpen() ? '✕ 3D 닫기' : '⟲ 3D로 돌려보기'; }
$('#btn-3d').onclick = () => { if (V3D.isOpen()) { V3D.close(); return; } S.playing = false; syncPlayBtn(); hideCap(); S.capOff = true; open3d(model3d()); };
/* ---------- 시작 ---------- */
renderTabs(); renderTopics();
startIntro();
requestAnimationFrame(tick);
window.__S = S; window.__go = goScene;
})();
