/* =========================================================
   EMU CODEX 장면 24 — 구조및기능 6장 6.3 ~ 6.4.2 토픽 등록 (교재 차례: 6.n.n 하나 = 왼쪽 목록 항목 하나)
   · hr631 공기통과 공기관 · hr632 높이조정밸브 · hr633 제동제어기 · hr634 제동 작용장치 BOU
   · hr635 활주방지장치 · hr636 보안제동 제어장치 · hr637 S 복식역지밸브 · hr638 제동중계장치
   · hr641 상용제동 (그림 6-60 전기제동 제어회로 + 6-61 ~ 6-64 공기 제동)
   · hr642 비상제동 (그림 6-65 EMR1 · EMR2 · 6-66 비상제동 Loop · 6-70 EBCOS + 6-67 ~ 6-69 공기)
   회로는 3장 동력 제어회로(scenes21 NET 엔진)처럼: 코일에 전기가 닿으면 노란 점멸, 연동기가 1.8초 동안 내려가 a · b접점이 움직임,
   자동 그림이면 그 코일이 있는 그림이 나온 뒤에 움직이고, 움직임이 끝나고 천천히 다음 그림으로.
   사용자 요청 2026-12-31.
   ========================================================= */
(() => {
const BK = window.BKENG, QN = window.QNET; if (!BK || !QN) return;
const { Net, drawNet, solve } = QN;
const INK = '#c9d0d6', LINE = '#7d868e', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', PUR = '#b08cff';
const V = (S, k) => (S && S[k]) || OVCTL[k].def;
const T = (x, y, s, c = 'q2', a = 'start', fill) => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const $ = id => document.getElementById(id);
const K = p => p[0] + ',' + p[1];
const PICK = 1.8, DROP = 1.0, DWELL = 3.0, IDLE = 1.8, FADE = 1.0;
const HP = ['rel', '1', '2', '3', '4', '5', '6', '7', 'emg', 'sd'];
const hpN = hp => (/^[1-7]$/.test(hp) ? +hp : 0);
const hpTxt = hp => ({ rel: '완해 (REL)', emg: '비상 (EMER)', sd: '핸들 취거 (SHUT DOWN)' })[hp] || hp + '단';

/* =========================================================
   회로 (좌표: 아래 패널 안, 0~980 × 0~420)
   ========================================================= */
const NETF = {
  c60: () => { const N = Net(940); N.src = [[30, 50]]; N.gy = [50, 90];
    N.row(30, 50, [['n', 'BVN1', 90], ['k', 'S1', 190, { lb: 'S1 (1~7단)', f: s => hpN(s.hp) > 0 }]], 260);
    N.row(260, 50, [['c', 'ELBR', 640, { note: '전기제동계전기' }]]);
    N.w([260, 50], [260, 190]);
    N.row(260, 190, [['k', 'ELBCOS', 330, { lb: 'ELBCOS (정상)', f: s => !s.elbcos }], ['b', 'ZVR', 430], ['b', 'DSSRR', 530], ['a', 'EBR1', 630], ['in', 'TCU10', 820, { lb: '10선 → TCU', bw: 140 }]]);
    N.t(30, 34, '103', 'qm', 'start').t(720, 220, '10선 (전기제동선)', 'q3', 'middle');
    N.t(260, 300, 'ZVR = 정지 속도계전기 (정차 중 여자)  ·  DSSRR = 절연구간 검지계전기 (절연구간 통과 중 여자)', 'q3', 'start');
    N.t(260, 322, 'EBR1 = 비상제동 Loop(31선 → 32선)가 구성되면 여자 → 비상제동 중엔 전기제동이 안 걸리게', 'q3', 'start');
    N.t(260, 344, 'ELBCOS = 전기제동 차단스위치 (차단 위치면 공기 제동만)', 'q3', 'start');
    return N; },
  c65: () => { const N = Net(940); N.src = [[30, 40]]; N.gy = [40, 360];
    N.row(30, 40, [['n', 'BVN1', 90], ['a', 'HCR1', 160]], 210);
    N.row(210, 40, [['a', 'ATCEBR', 290], ['b', 'ATSEBR', 380], ['c', 'EMR1', 640, { note: 'ATC/ATS 정상이면 여자' }]]);
    N.w([210, 40], [210, 120], [210, 170], [210, 220], [210, 270], [210, 340]);
    N.row(210, 120, [['a', 'ELBR', 290]], 380); N.row(210, 170, [['a', 'DSSRR', 290]], 380); N.row(210, 220, [['k', 'DSD', 290, { lb: 'DSD (누름)', f: s => s.dsd }]], 380); N.row(210, 270, [['a', 'ZVR', 290]], 380);
    N.w([380, 120], [380, 145], [380, 170], [380, 195], [380, 220], [380, 270]);
    N.row(380, 145, [['c', 'DSDAR', 640]]); N.row(380, 195, [['c', 'DSDR', 640, { lb: 'DSDR (Off delay)' }]]);
    N.row(210, 340, [['a', 'DSDRc', 290, { lb: 'DSDR', key: 'DSDR' }], ['c', 'EMR2', 640, { note: 'DSD 정상이면 여자' }]]);
    N.t(30, 24, '103', 'qm', 'start').t(300, 392, 'ELBR · DSSRR · ZVR 중 하나라도 붙어 있으면 DSD에서 손을 떼도 DSDR이 떨어지지 않음', 'q3', 'start');
    return N; },
  c66: () => { const N = Net(955); N.src = [[20, 30]]; N.gy = [30, 400];
    N.row(20, 30, [['n', 'BVN2', 66], ['k', 'E1', 122, { lb: 'E1', f: s => s.hp !== 'emg' && s.hp !== 'sd' }]], 165);
    N.row(165, 30, [['a', 'HCR4', 200]], 235);
    N.row(235, 30, [['a', 'EMR1', 268], ['k', 'RSOS2', 326, { f: s => !s.rsos }], ['a', 'BER', 384], ['a', 'EMR2', 442], ['k', 'RSOS3', 500, { f: s => !s.rsos }], ['b', 'BEEAR', 558], ['b', 'BTUAR', 616], ['k', 'EBS1', 674, { f: s => !s.ebs }], ['k', 'EBS2', 732, { f: s => !s.ebs }], ['k', 'MRPS', 800, { lb: 'MRPS', f: s => !s.mrps }]], 930);
    N.w([930, 30], [930, 170]);
    N.row(330, 170, [['a', 'TCR2', 365], ['k', 'RSOS1', 420, { f: s => !s.rsos }], ['k', 'RSOS3r', 475, { lb: 'RSOS3', f: s => !s.rsos }], ['b', 'BEEARr', 530, { lb: 'BEEAR', key: 'BEEAR' }], ['b', 'BTUARr', 585, { lb: 'BTUAR', key: 'BTUAR' }], ['k', 'EBS1r', 640, { lb: 'EBS1', f: s => !s.ebsR }], ['k', 'EBS2r', 695, { lb: 'EBS2', f: s => !s.ebsR }], ['k', 'MRPSr', 750, { lb: 'MRPS', f: s => !s.mrps }], ['k', 'CPL', 860, { lb: '31선 (차량 연결)', f: s => !s.sep }]], 930);
    N.w([20, 30], [20, 95]);
    N.row(20, 95, [['n', 'BVN1', 66], ['k', 'E3', 122, { lb: 'E3', f: s => s.hp === '7' }]], 255);
    N.row(255, 95, [['c', 'BER', 300]]);
    N.w([165, 30], [165, 66]); N.row(165, 66, [['a', 'EBR2h', 192, { lb: 'EBR2', key: 'EBR2' }], ['p', 'PDd1', 230, { bw: 30 }]], 255); N.w([255, 66], [255, 95]);
    N.w([235, 30], [235, 135]); N.row(235, 135, [['k', 'EBCOS', 280, { f: s => s.ebcos }]], 330); N.w([330, 135], [330, 170]);
    N.w([330, 170], [330, 230], [330, 280], [330, 340]);
    N.row(330, 230, [['c', 'EBR1', 520]]); N.row(330, 280, [['c', 'EBR2', 520]]);
    N.row(330, 340, [['b', 'EBAR', 400], ['c', 'EBV', 520, { lb: 'EBV (각 차)', note: '여자 = 비상제동 완해' }]]);
    N.t(20, 16, '103', 'qm', 'start').t(940, 18, '31', 'qm', 'end').t(345, 210, '32선', 'qm', 'start', YEL).t(870, 105, '앞 TC차', 'q2', 'middle').t(122, 50, '완해 · 1~7단', 'q3', 'middle').t(122, 115, '7단', 'q3', 'middle').t(860, 205, '뒤 TC차', 'q2', 'middle');
    N.dash = ['M10 152H945', 'M96 126H148V4H96Z'];
    N.t(122, 142, 'Brake Controller', 'q3', 'middle');
    return N; },
};
const FIGT = { c60: '그림 6-60 전기제동 제어회로', c65: '그림 6-65 EMR1 · EMR2 여자회로', c66: '그림 6-66 비상제동 Loop 회로 (+ 6-70 EBCOS)' };

/* ---------- 계전기 시뮬레이션 (천천히) ---------- */
// coils: { 이름: 그림 }, ext: { 이름: [그림, s => 목표] } (회로에 코일이 없는 계전기: 접점만 움직임), od: { 이름: 초 } (Off delay)
function newRS(def, s0) {
  const m = { def, s: { ...s0 }, p: {}, t: 0, st: 0, fig: def.first, figT: 0, need: new Map(), lastMove: -9, logs: [], auto: true, scr: [], odT: {}, nets: {} };
  Object.keys(def.coils).concat(Object.keys(def.ext)).forEach(k => { m.p[k] = m.s[k] ? 1 : 0; });
  def.figs.forEach(f => { m.nets[f] = NETF[f](); });
  return m;
}
const figOf = (m, k) => m.def.coils[k] || (m.def.ext[k] && m.def.ext[k][0]);
function rsLog(m, t) { m.logs.push([m.t, t]); if (m.logs.length > 40) m.logs.shift(); }
function rsStep(m, dt) {
  const s = m.s, def = m.def; m.t += dt;
  const moving = Object.keys(m.p).some(k => m.p[k] > 0 && m.p[k] < 1);
  if (!m.auto || (!m.need.size && !moving)) m.st += dt;
  while (m.scr.length && m.scr[0][0] <= m.st) { const [, f] = m.scr.shift(); f(m); }
  if (def.pre) def.pre(s, m);
  const want = {};
  def.figs.forEach(f => { const N = m.nets[f], lv = solve(N, s); N.E.forEach(e => { if (e.t === 'c') want[e.key || e.nm] = lv(K([e.x - e.hw, e.y])); }); });
  Object.entries(def.ext).forEach(([k, [, fn]]) => { want[k] = !!fn(s); });
  const prevNeed = new Map(m.need); m.need = new Map();
  Object.keys(want).forEach(k => {
    const tg = want[k] ? 1 : 0, p = m.p[k], f = figOf(m, k);
    if (p === tg) { m.odT[k] = 0; return; }
    const atRest = p === 0 || p === 1;
    if (atRest && m.auto && (f !== m.fig || m.figT < FADE)) { m.need.set(f, prevNeed.has(f) ? prevNeed.get(f) : m.t); return; }
    if (tg === 0 && p === 1 && def.od && def.od[k] && (m.odT[k] = (m.odT[k] || 0) + dt) < def.od[k]) { if (f === m.fig) m.lastMove = m.t; return; }
    m.p[k] = tg ? Math.min(1, p + dt / PICK) : Math.max(0, p - dt / DROP);
    if (f === m.fig) m.lastMove = m.t;
    if (m.p[k] === 1 && !s[k]) { s[k] = true; rsLog(m, `<b>${k}</b> 여자`); }
    if (m.p[k] === 0 && s[k]) { s[k] = false; rsLog(m, `<b>${k}</b> 무여자`); }
  });
  if (def.post) def.post(s, m);
}
function rsPick(m, pin, dt) {
  if (pin && pin !== 'auto') { m.auto = false; m.fig = pin; m.figT = 9; return; }
  m.auto = true; m.figT += dt;
  const busy = Object.keys(m.p).some(k => figOf(m, k) === m.fig && m.p[k] > 0 && m.p[k] < 1);
  const nd = [...m.need].filter(([f]) => f !== m.fig).sort((a, b) => a[1] - b[1]), nf = nd.length ? nd[0][0] : null;
  if (nf && !busy && m.figT > DWELL && m.t - m.lastMove > IDLE) { m.fig = nf; m.figT = 0; m.lastMove = m.t; }
  m.wait = !!nf;
}
function rsFig(m) {
  const s = m.s; s.__p = m.p; s.__bl = 0.6 + 0.4 * Math.cos(performance.now() / 1000 * Math.PI * 2 / 0.9);
  const N = m.nets[m.fig];
  return `<rect x="10" y="222" width="1000" height="510" rx="8" fill="#0a0d10" stroke="#3a4148"/>` + T(30, 250, FIGT[m.fig], 'q1', 'start', '#e8ecef') +
    T(990, 250, m.auto ? (m.wait ? '다음 그림 준비 중…' : '동작 순서대로 자동으로 바뀜') : '고정해서 보는 중', 'q3', 'end') +
    `<g transform="translate(30 290)" opacity="${Math.min(1, 0.15 + m.figT / 0.8).toFixed(2)}">${drawNet(N, s, m.def.hl ? m.def.hl(s, m) : [])}</g>`;
}
function rsRight(m, title) {
  let h = `<rect x="1030" y="222" width="560" height="400" rx="8" fill="#0a0d10" stroke="#3a4148"/>` + T(1050, 250, title, 'q1', 'start', '#e8ecef');
  m.logs.slice(-12).forEach(([t, x], i, a) => { h += `<text x="1050" y="${282 + i * 26}" class="q3" style="fill:${i === a.length - 1 ? '#e8ecef' : '#9aa3aa'}">${t.toFixed(1).padStart(5, ' ')}초  ${x.replace(/<b>/g, '<tspan style="fill:#ffcf5a;font-weight:600">').replace(/<\/b>/g, '</tspan>')}</text>`; });
  return h;
}
const chip = (x, y, w, lab, val, on, warn) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="7" fill="${warn ? 'rgba(255,90,90,.14)' : on ? 'rgba(255,207,90,.12)' : '#0d1114'}" stroke="${warn ? RED : on ? YEL : '#3a4148'}"/>` + T(x + 10, y + 19, lab, 'q3', 'start') + T(x + 10, y + 40, val, 'q2', 'start', warn ? RED : on ? YEL : '#e8ecef');

/* ---------- hr641 : 그림 6-60 ---------- */
const D41 = { figs: ['c60'], first: 'c60', coils: { ELBR: 'c60' }, ext: { ZVR: ['c60', s => s.stop], DSSRR: ['c60', s => s.dss], EBR1: ['c60', s => s.loop] },
  post(s, m) { const lv = solve(m.nets.c60, s); const on = lv(K([820 - 70, 190])); if (on !== m.tcu) { m.tcu = on; rsLog(m, on ? '10선 가압 → TCU: 동력 운전모드 → <b>전기제동모드</b>' : '10선 무가압 → TCU 전기제동 신호 소멸 → <b>공기 제동만</b>'); } } };
const S41 = { hp: 'rel', elbcos: false, stop: false, dss: false, loop: true, EBR1: true };
const SC41 = {
  svc: [[1, m => { m.s.hp = '4'; rsLog(m, '제동핸들 <b>4단</b> → S1 닫힘'); }], [16, m => { m.s.hp = '7'; rsLog(m, '제동핸들 <b>7단</b>'); }], [22, m => { m.s.hp = 'rel'; rsLog(m, '제동핸들 <b>완해</b> → S1 열림'); }]],
  zvr: [[1, m => { m.s.hp = '4'; rsLog(m, '제동핸들 <b>4단</b>'); }], [14, m => { m.s.stop = true; rsLog(m, '열차 <b>정차</b> → ZVR 여자'); }], [26, m => { m.s.stop = false; m.s.hp = 'rel'; rsLog(m, '출발 · 완해'); }]],
  dss: [[1, m => { m.s.hp = '4'; rsLog(m, '제동핸들 <b>4단</b>'); }], [14, m => { m.s.dss = true; rsLog(m, '<b>절연구간</b> 진입 → DSSRR 여자'); }], [26, m => { m.s.dss = false; rsLog(m, '절연구간 통과'); }]],
  elb: [[1, m => { m.s.hp = '4'; rsLog(m, '제동핸들 <b>4단</b>'); }], [14, m => { m.s.elbcos = true; rsLog(m, '<b>ELBCOS 차단</b> 위치'); }], [24, m => { m.s.elbcos = false; rsLog(m, 'ELBCOS 정상'); }]],
  emg: [[1, m => { m.s.hp = '4'; rsLog(m, '제동핸들 <b>4단</b>'); }], [14, m => { m.s.loop = false; rsLog(m, '<b>비상제동</b> → Loop 차단 → EBR1 무여자'); }], [26, m => { m.s.loop = true; m.s.hp = 'rel'; rsLog(m, 'Loop 복귀 · 완해'); }]],
};
/* ---------- hr642 : 그림 6-65 · 6-66 ---------- */
const D42 = { figs: ['c65', 'c66'], first: 'c65', coils: { EMR1: 'c65', DSDAR: 'c65', DSDR: 'c65', EMR2: 'c65', BER: 'c66', EBR1: 'c66', EBR2: 'c66', EBV: 'c66' }, od: { DSDR: 3 },
  ext: { HCR1: ['c65', () => true], ATCEBR: ['c65', s => !s.atc], ATSEBR: ['c65', () => false], ELBR: ['c65', s => hpN(s.hp) > 0], DSSRR: ['c65', () => false], ZVR: ['c65', s => s.stop], HCR4: ['c66', () => true], TCR2: ['c66', () => true], BEEAR: ['c66', () => false], BTUAR: ['c66', () => false], EBAR: ['c66', () => false] },
  pre(s) { s.mrps = s.mr < 6.0 ? true : s.mr >= 7.0 ? false : s.mrps; },
  post(s, m) { const on = !!s.EBV; if (on !== m.ebv) { if (m.ebv != null) rsLog(m, on ? '32선 가압 → 전 차 <b>EBV 여자</b> → 비상제동 완해' : '32선 무가압 → 전 차 <b>EBV 무여자</b> → <b>비상제동</b>'); m.ebv = on; } if (s.mrDrop) s.mr = Math.max(5.6, s.mr - 0.35 * 0.016 * 6); else if (s.mr < 9) s.mr = Math.min(9, s.mr + 0.02); } };
const S42n = { hp: 'rel', dsd: true, stop: false, atc: false, ebs: false, ebsR: false, rsos: false, sep: false, ebcos: false, mr: 9, mrps: false, HCR1: true, HCR4: true, TCR2: true, ATCEBR: true, EMR1: true, DSDAR: true, DSDR: true, EMR2: true, BER: true, EBR1: true, EBR2: true, EBV: true };
const SC42 = {
  make: { s0: { ...S42n, stop: true, hp: 'rel', HCR1: true, ATCEBR: true, ZVR: true, EMR1: false, DSDAR: false, DSDR: false, EMR2: false, BER: false, EBR1: false, EBR2: false, EBV: false }, scr: [[1, m => rsLog(m, '운전실 선택 · 정차 중 → EMR1 · EMR2 여자회로부터')], [4, m => { m.s.hp = '7'; rsLog(m, '제동핸들 <b>7단</b> → E3 닫힘 → BER'); }], [12, m => { m.s.hp = 'rel'; rsLog(m, '제동핸들 <b>완해</b> → E3 열림 · BER은 EBR2(a)로 <b>자기 유지</b>'); }]] },
  emg: { scr: [[2, m => { m.s.hp = 'emg'; rsLog(m, '제동핸들 <b>비상 위치</b> → E1 열림'); }], [8, m => { m.s.hp = 'rel'; rsLog(m, '핸들을 완해로 … BER이 떨어져 Loop가 다시 안 생김'); }], [14, m => { m.s.hp = '7'; rsLog(m, '반드시 <b>7단</b> → E3 → BER → Loop 구성'); }], [22, m => { m.s.hp = 'rel'; rsLog(m, '완해 위치로 (BER 자기 유지)'); }]] },
  ebs: { scr: [[2, m => { m.s.ebs = true; rsLog(m, '앞 운전실 <b>EBS1 · EBS2 취급</b>'); }], [9, m => { m.s.ebs = false; rsLog(m, 'EBS 복귀'); }], [12, m => { m.s.hp = '7'; rsLog(m, '제동핸들 <b>7단</b>'); }], [20, m => { m.s.hp = 'rel'; }]] },
  dsd: { s0: { ...S42n, stop: false }, scr: [[2, m => { m.s.dsd = false; rsLog(m, '운행 중 (완해 · 정차 아님 · 절연구간 아님) <b>DSD에서 손을 뗌</b>'); }], [14, m => { m.s.dsd = true; rsLog(m, 'DSD 다시 누름'); }], [20, m => { m.s.hp = '7'; rsLog(m, '제동핸들 <b>7단</b>'); }], [28, m => { m.s.hp = 'rel'; }]] },
  atc: { scr: [[2, m => { m.s.atc = true; rsLog(m, '<b>ATC 비상제동</b> 지령 → ATCEBR 무여자'); }], [12, m => { m.s.atc = false; rsLog(m, 'ATC 정상'); }], [18, m => { m.s.hp = '7'; rsLog(m, '제동핸들 <b>7단</b>'); }], [26, m => { m.s.hp = 'rel'; }]] },
  mrps: { scr: [[2, m => { m.s.mrDrop = true; rsLog(m, '주공기 압력이 떨어지는 중 …'); }], [12, m => { m.s.mrDrop = false; rsLog(m, '공기압축기로 다시 충기'); }], [30, m => { m.s.hp = '7'; rsLog(m, '제동핸들 <b>7단</b>'); }], [38, m => { m.s.hp = 'rel'; }]] },
  sep: { scr: [[2, m => { m.s.sep = true; rsLog(m, '<b>열차 분리</b> → 31 · 32선이 끊어짐'); }]] },
  ebcos: { s0: { ...S42n, stop: false }, scr: [[2, m => { m.s.dsd = false; m.s.dsdBad = true; rsLog(m, 'DSD 불량 (손을 떼지 않았는데 접점이 열림) 가정'); }], [12, m => { m.s.hp = '7'; rsLog(m, '7단으로 해도 EMR2가 없어 Loop 안 생김'); }], [18, m => { m.s.ebcos = true; rsLog(m, '<b>EBCOS 취급</b> → 강제로 32선 가압 (관제사 · 차장에게 통보)'); }], [26, m => { m.s.hp = 'rel'; }]] },
};
function resetRS(me, S, which) {
  if (which === 41) { const sc = V(S, 'hr41sc'); me.m = newRS(D41, S41); me.m.scr = SC41[sc].map(x => [...x]); me.sc = sc; }
  else { const sc = V(S, 'hr42sc'), d = SC42[sc]; me.m = newRS(D42, d.s0 || S42n); me.m.scr = d.scr.map(x => [...x]); me.sc = sc; if (sc !== 'make') me.m.fig = 'c66'; }
  me.reset = 0;
}
function top41(m) {
  const s = m.s; let h = T(20, 40, '상용제동 — 제동핸들 1~7단: ELBR 여자 + 10선(전기제동선)으로 TCU를 전기제동모드로', 'q1', 'start', '#e8ecef');
  h += chip(20, 60, 190, '제동핸들', hpTxt(s.hp), hpN(s.hp) > 0) + chip(220, 60, 190, 'ELBCOS', s.elbcos ? '차단' : '정상', false, s.elbcos) + chip(420, 60, 190, '속도', s.stop ? '정차 (ZVR 여자)' : '주행 중', s.stop) + chip(620, 60, 190, '절연구간', s.dss ? '통과 중 (DSSRR)' : '아님', s.dss) + chip(820, 60, 190, '비상제동 Loop', s.loop ? '구성 (EBR1 여자)' : '끊어짐', false, !s.loop);
  const code = hpN(s.hp); h += chip(1030, 60, 260, '27 · 28 · 29선 (표 6-5)', code ? ['27', '28', '29'].filter((_, b) => (code >> b) & 1).join(' · ') + ' ON' : '모두 OFF', !!code) + chip(1300, 60, 290, 'TCU', m.tcu ? '전기제동모드 (유도전동기)' : '공기 제동만', !!m.tcu);
  h += T(20, 150, 'EOD가 27 · 28 · 29선 + 응하중으로 제동패턴을 만들어 TCU에 주고, TCU는 회전자보다 전원 주파수를 낮춰(슬립 음수) 전기제동력을 만듦 — 공기 쪽은 위 "그림" 버튼의 BOU로', 'q3', 'start');
  return h;
}
function top42(m) {
  const s = m.s; let h = T(20, 40, '비상제동 — Loop(31선 → 32선)가 끊어지면 EBV 무여자로 전 차량 비상제동 (Fail Safe)', 'q1', 'start', '#e8ecef');
  h += chip(20, 60, 170, '제동핸들', hpTxt(s.hp), s.hp === '7' || s.hp === 'emg', s.hp === 'emg') + chip(200, 60, 120, 'DSD', s.dsd ? '누름' : '뗌', false, !s.dsd) + chip(330, 60, 140, 'ATC/ATS', s.atc ? '비상 지령' : '정상', false, s.atc) + chip(480, 60, 120, 'EBS', s.ebs ? '취급' : '정상', false, s.ebs) + chip(610, 60, 170, '주공기 · MRPS', `${s.mr.toFixed(1)} ${s.mrps ? '열림' : ''}`, false, s.mrps) + chip(790, 60, 120, 'RSOS', s.rsos ? '비정상' : '정상', false, s.rsos) + chip(920, 60, 120, '연결', s.sep ? '분리!' : '정상', false, s.sep) + chip(1050, 60, 120, 'EBCOS', s.ebcos ? '취급' : '정상', s.ebcos);
  const lp = !!s.EBV; h += chip(1180, 60, 410, '각 차 EBV', lp ? '여자 → 비상제동 완해 (평상)' : '무여자 → 비상제동 체결', lp, !lp);
  h += T(20, 150, '비상제동은 순수 공기 제동 (응하중밸브로 하중에 맞춘 감속도). 끊어진 뒤 다시 완해하려면 원인을 없애고 제동핸들을 반드시 7단에 — E3로 BER을 먼저 여자시켜야 Loop가 생김', 'q3', 'start');
  return h;
}
const hl42 = s => [!s.dsd && 'DSD', s.atc && 'ATCEBR', s.ebs && 'EBS1', s.ebs && 'EBS2', s.mrps && 'MRPS', s.mrps && 'MRPSr', s.sep && 'CPL', s.ebcos && 'EBCOS', s.hp === '7' && 'E3', (s.hp === 'emg' || s.hp === 'sd') && 'E1'].filter(Boolean);
D42.hl = hl42; D41.hl = s => [s.stop && 'ZVR', s.dss && 'DSSRR', s.elbcos && 'ELBCOS', !s.loop && 'EBR1', hpN(s.hp) > 0 && 'S1'].filter(Boolean);
D42.pre = (s => { const p0 = D42.pre0; return (st, m) => { if (st.dsdBad) st.dsd = false; st.mrps = st.mr < 6.0 ? true : st.mr >= 7.0 ? false : st.mrps; }; })();

const mkRSScene = (n, airKey) => {
  const fk = n === 41 ? 'hr641f' : 'hr642f', title = n === 41 ? '동작 기록' : '동작 기록';
  const me = { cams: { full: [800, 380, 1600] } };
  me.sigx = S => 'hr6' + n + (V(S, fk) === 'air' ? 'a' : 'n' + V(S, n === 41 ? 'hr41sc' : 'hr42sc'));
  me.build = S => {
    if (V(S, fk) === 'air') return BK.buildFig('bou');
    const sc = V(S, n === 41 ? 'hr41sc' : 'hr42sc'); if (!me.m || me.sc !== sc || me.reset) resetRS(me, S, n);
    return `<g id="rsroot"><g id="rsTop"></g><g id="rsFig"></g><g id="rsRight"></g></g>`;
  };
  me.tick = (dt, S) => {
    if (!$('rsroot') || !me.m) return; const d = Math.min(dt, 0.1) * (+V(S, 'bkspd') || 0);
    if (me.reset) resetRS(me, S, n);
    rsPick(me.m, n === 41 ? 'c60' : V(S, 'hr642f'), d); rsStep(me.m, d);
    $('rsTop').innerHTML = n === 41 ? top41(me.m) : top42(me.m); $('rsFig').innerHTML = rsFig(me.m); $('rsRight').innerHTML = rsRight(me.m, title);
  };
  return me;
};
SC.hr641 = mkRSScene(41); SC.hr642 = mkRSScene(42);

/* =========================================================
   hr633 — 제동제어기 (그림 6-30 · 6-31, 표 6-4 · 6-5)
   ========================================================= */
const CON = [ // [접점, 기능, 위치 → 닫힘?]
  ['SS1~SS7', '상용제동제어선 (27 · 28 · 29선)', p => hpN(p) > 0],
  ['E1', '비상제동 Loop (완해 · 1~7단에서 닫힘)', p => p !== 'emg' && p !== 'sd'],
  ['E3', 'BER 여자 (7단에서 닫힘 → Loop 처음 구성)', p => p === '7'],
  ['E2', '비상제동 및 비상제동 완해', null],
  ['S1', '전기제동 회로 (ELBR 여자) 및 동력 운전 회로 (11선) 차단', p => hpN(p) > 0],
  ['S2', '축전지접촉기 (BatK) ON/OFF — 104선 접속', null],
  ['S4', '상용 7단 제동 시 제동력 부족감지선 (SB7R 여자 제어)', p => p === '7'],
  ['S5', 'ATC 지시속도 초과 시 확인 (ATC 확인 제동)', null],
  ['S6', '상용제동 1~7단 및 비상제동 취급 시 속도기록계에 송신', p => hpN(p) > 0 || p === 'emg'],
  ['S7', 'ATS 제한속도 초과 시 확인 및 ATS/ATC 절환회로', null],
  ['S8', '구원운전 시 비상제동 복귀회로 (EBRSR 여자)', null],
  ['S9', '운전실 선택회로 (HCR · TCR 여자)', null],
];
SC.hr633 = {
  cams: { full: [800, 380, 1600] }, sigx: S => 'hr633' + V(S, 'hr633p'),
  build: S => {
    const p = V(S, 'hr633p'), n = hpN(p), cx = 330, cy = 400, R = 210;
    let h = T(20, 40, '6.3.3 제동제어기 (Brake Controller) — 제동핸들 위치에 따라 접점을 열고 닫아 전기 제어 신호를 ON/OFF', 'q1', 'start', '#e8ecef');
    h += `<circle cx="${cx}" cy="${cy}" r="${R + 30}" fill="#14181b" stroke="#3a4148" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="70" fill="#0d1114" stroke="#5b636b" stroke-width="2"/>`;
    HP.forEach((k, i) => { const a = (200 - i * 24) * Math.PI / 180, x = cx + Math.cos(a) * R, y = cy - Math.sin(a) * R, on = k === p, lab = { rel: 'REL', emg: 'EMER', sd: 'SHUT DOWN' }[k] || k;
      h += `<path d="M${cx + Math.cos(a) * (R - 40)} ${cy - Math.sin(a) * (R - 40)} L${cx + Math.cos(a) * (R - 18)} ${cy - Math.sin(a) * (R - 18)}" stroke="${on ? YEL : INK}" stroke-width="${on ? 4 : 2}"/>` + T(x, y + 6, lab, on ? 'q1' : 'q2', 'middle', on ? YEL : k === 'emg' || k === 'sd' ? '#ff8a8a' : null); });
    const ia = HP.indexOf(p), a = (200 - ia * 24) * Math.PI / 180;
    h += `<path d="M${cx} ${cy} L${cx + Math.cos(a) * (R - 46)} ${cy - Math.sin(a) * (R - 46)}" stroke="#d3d9de" stroke-width="16" stroke-linecap="round"/><circle cx="${cx + Math.cos(a) * (R - 46)}" cy="${cy - Math.sin(a) * (R - 46)}" r="24" fill="#111" stroke="#d3d9de" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="30" fill="url(#bkgS)"/>`;
    h += T(cx, cy + R + 66, `지금: ${hpTxt(p)}`, 'q1', 'middle', YEL) + T(cx, cy + R + 92, '그림 6-31을 보고 다시 그림 (위치 10개)', 'q3', 'middle');
    // 27 · 28 · 29선
    const bx = 640; h += T(bx, 90, '상용제동 제어선 (표 6-5 · 2진 코드)', 'q2', 'start', YEL);
    ['27', '28', '29'].forEach((w, b) => { const on = !!((n >> b) & 1), y = 120 + b * 34; h += `<path d="M${bx} ${y} H${bx + 300}" stroke="${on ? YEL : LINE}" stroke-width="${on ? 3 : 1.6}"${on ? ' class="qlv"' : ''}/>` + T(bx - 8, y + 5, w, 'qm', 'end') + T(bx + 312, y + 5, on ? 'ON (1)' : 'OFF (0)', 'q2', 'start', on ? YEL : '#8a939b'); });
    h += T(bx, 240, n ? `${n}단 = 2진 ${(n >> 2) & 1}${(n >> 1) & 1}${n & 1} (29 · 28 · 27)` : p === 'rel' ? '완해: 모두 OFF' : '비상 · 핸들 취거: 상용 제어선 모두 OFF (−)', 'q2', 'start');
    const loop = p !== 'emg' && p !== 'sd';
    h += T(bx, 274, loop ? '비상제동 Loop: E1이 닫혀 있음 → Loop 유지 (EBV 여자)' : '비상제동 Loop 차단 → 비상제동전자밸브 무여자 → 전 차량 비상제동', 'q2', 'start', loop ? GRN : RED);
    // 접점 표
    h += T(bx, 320, '표 6-4 전기접점 (●닫힘 ○열림 · 회색 = 교재에 위치별 상태 없음)', 'q2', 'start', YEL);
    CON.forEach(([c, f, fn], i) => { const y = 350 + i * 30, st = fn ? fn(p) : null; h += `<circle cx="${bx + 8}" cy="${y - 5}" r="7" fill="${st ? YEL : 'none'}" stroke="${st == null ? '#4b535b' : st ? YEL : INK}" stroke-width="1.6"/>` + T(bx + 24, y, c, 'qm', 'start', st == null ? '#6b747c' : st ? YEL : '#e8ecef') + T(bx + 110, y, f, 'q3', 'start', st == null ? '#6b747c' : null); });
    return `<g id="hr633">${BK.MDEF}${h}</g>`;
  },
};

/* =========================================================
   그림 고르기 장면 (공기 그림)
   ========================================================= */
SC.hr631 = { cams: { full: [800, 380, 1600] }, sigx: S => 'hr631' + V(S, 'hr631f'), build: S => BK.buildFig(V(S, 'hr631f')) };
['lv', 'pcv', 'btu'].forEach(k => { SC['hr6' + { lv: 32, pcv: 35, btu: 38 }[k]] = { cams: { full: [800, 380, 1600] }, sigx: () => 'hr' + k, build: () => BK.buildFig(k) }; });
const BOUCAM = { full: [800, 380, 1600], eod: [300, 190, 760], epv: [190, 330, 520], vlv: [560, 330, 600], ebv: [420, 300, 560], dd: [300, 330, 520], rv: [380, 560, 520], y: [540, 560, 520], prv: [1260, 540, 600], pec: [900, 620, 760], s: [560, 650, 500] };
SC.hr634 = { cams: BOUCAM, sigx: () => 'hrbou', build: () => BK.buildFig('bou') };
SC.hr637 = { cams: { full: [800, 380, 1600] }, sigx: () => 'hrsdc', build: () => BK.buildFig('sdc') };
SC.hr636 = { cams: { full: [800, 380, 1600] }, sigx: () => 'hr636', build: () => BK.buildFig('h22') };
SC.hr641.cams = BOUCAM; SC.hr642.cams = BOUCAM;

/* =========================================================
   조작 버튼
   ========================================================= */
const live0 = () => false;
const rsIn = (n, f) => (v, S) => { const me = SC['hr6' + n]; if (me && me.m) f(me.m, v); return false; };
Object.assign(window.OVCTL, {
  hr631f: { label: '그림', def: 'a24', rebuild: true, opts: [['a24', 'TC · T1차 (그림 6-24)'], ['a25', 'T · M · M′차 (6-25)']] },
  bka24: { label: '상황', def: 'chg', opts: [['chg', '빈 상태에서 충기'], ['use', '공기 사용 (조압기 ON/OFF)'], ['gov', '공기조압기 고장 → 안전밸브']], live: live0 },
  bka25: { label: '상황', def: 'chg', opts: [['chg', '빈 상태에서 충기'], ['use', '공기 사용']], live: live0 },
  bklv: { label: '승객', def: 'mid', opts: [['add', '많아짐 (공급 작용)'], ['mid', '보통'], ['sub', '줄어듦 (배기 작용)']], live: live0 },
  hr633p: { label: '제동핸들', def: 'rel', opts: HP.map(k => [k, { rel: 'REL', emg: 'EMER', sd: 'SHUT DOWN' }[k] || k + '단']) },
  bkbou: { label: '조작', def: 'rel', opts: [['rel', '완해'], ['n2', '2단'], ['n4', '4단'], ['n7', '7단'], ['emg', '비상 (EBV 무여자)'], ['stuck', '불완해 발생'], ['cprs', 'CpRS 강제완해'], ['short', '제동력 부족'], ['scb', '보안제동'], ['svcscb', '7단 + 보안'], ['crlo', 'CR 낮음 (PRV 공급)'], ['crhi', 'CR 높음 (PRV 배기)']], live: live0 },
  bkboue: { label: '전기제동', def: 'none', opts: [['ok', '충분'], ['weak', '부족 (저속)'], ['none', '없음']], live: live0 },
  bkboul: { label: '승객 하중', def: 'mid', opts: [['emp', '공차'], ['mid', '보통'], ['full', '만차'], ['burst', '공기스프링 파손']], live: live0 },
  bkpcv: { label: '레일 · 상황', def: 'norm', opts: [['norm', '마른 레일 (정상 6-53)'], ['f54', '완해 작용 (6-54)'], ['f55', '유지 작용 (6-55)'], ['wet', '젖은 레일 (활주 반복)'], ['stuck', '회복 안 됨 (안전 연동)'], ['rel', '제동 완해']], live: live0 },
  bksdc: { label: '제동', def: 'svc', opts: [['rel', '완해'], ['svc', '상용 7단'], ['emg', '비상'], ['scb', '보안제동만'], ['both', '상용 7단 + 보안'], ['emgscb', '비상 + 보안']], live: live0 },
  bkbtu: { label: '상황', def: 'rel', opts: [['rel', '완해'], ['n3', '상용 3단'], ['n7', '상용 7단'], ['emgE', 'HRDA 차 비상 (CGEV)'], ['emgA', '구원 차 비상 (BP 배기)'], ['back', '제동관 다시 충기']], live: live0 },
  hr641f: { label: '그림', def: 'c60', rebuild: true, opts: [['c60', '전기제동 회로 (6-60)'], ['air', '공기 제동 BOU (6-62 ~ 6-64)']] },
  hr41sc: { label: '장면', def: 'svc', opts: [['svc', '① 1~7단 → 전기제동'], ['zvr', '② 정차 (ZVR)'], ['dss', '③ 절연구간 (DSSRR)'], ['elb', '④ ELBCOS 차단'], ['emg', '⑤ 비상제동 (EBR1)']] },
  hr41hp: { label: '제동핸들', def: 'x', opts: [['rel', '완해'], ['1', '1단'], ['4', '4단'], ['7', '7단']], live: rsIn(41, (m, v) => { m.s.hp = v; rsLog(m, `제동핸들 <b>${hpTxt(v)}</b>`); }) },
  hr41ev: { label: '상황', def: 'x', opts: [['stop', '정차 ↔ 주행'], ['dss', '절연구간 ↔ 아님'], ['elb', 'ELBCOS 차단 ↔ 정상'], ['loop', 'Loop 차단 ↔ 구성']], live: rsIn(41, (m, v) => { const s = m.s; if (v === 'stop') s.stop = !s.stop; if (v === 'dss') s.dss = !s.dss; if (v === 'elb') s.elbcos = !s.elbcos; if (v === 'loop') s.loop = !s.loop; rsLog(m, '상황 바꿈: ' + { stop: s.stop ? '정차' : '주행', dss: s.dss ? '절연구간' : '절연구간 통과', elb: s.elbcos ? 'ELBCOS 차단' : 'ELBCOS 정상', loop: s.loop ? 'Loop 구성' : 'Loop 차단' }[v]); }) },
  hr642f: { label: '그림', def: 'auto', opts: [['auto', '회로 자동'], ['c65', '6-65 EMR'], ['c66', '6-66 Loop'], ['air', '공기 BOU (6-67 ~ 6-69)']], live: live0 },
  hr42sc: { label: '장면', def: 'make', opts: [['make', '① Loop 구성'], ['emg', '② 핸들 비상 → 7단 복귀'], ['ebs', '③ EBS'], ['dsd', '④ DSD 손 뗌'], ['atc', '⑤ ATC 비상'], ['mrps', '⑥ 주공기 저하'], ['sep', '⑦ 열차 분리'], ['ebcos', '⑧ EBCOS 취급']] },
  hr42hp: { label: '제동핸들', def: 'x', opts: [['rel', '완해'], ['4', '4단'], ['7', '7단'], ['emg', '비상']], live: rsIn(42, (m, v) => { m.s.hp = v; m.scr = []; rsLog(m, `제동핸들 <b>${hpTxt(v)}</b>`); }) },
  hr42ev: { label: '상황', def: 'x', opts: [['ebs', 'EBS'], ['dsd', 'DSD 뗌 ↔ 누름'], ['atc', 'ATC 비상'], ['mrps', '주공기 저하'], ['rsos', 'RSOS'], ['sep', '열차 분리'], ['ebcos', 'EBCOS'], ['ok', '모두 정상으로']], live: rsIn(42, (m, v) => { const s = m.s; m.scr = []; if (v === 'ok') { Object.assign(s, { ebs: false, dsd: true, dsdBad: false, atc: false, mrDrop: false, rsos: false, sep: false, ebcos: false }); rsLog(m, '모든 원인 정상 → 7단으로 Loop를 다시 구성하세요'); return; } if (v === 'dsd') { s.dsd = !s.dsd; s.dsdBad = false; } else if (v === 'mrps') s.mrDrop = true; else s[v] = !s[v]; rsLog(m, '상황: <b>' + { ebs: 'EBS', dsd: 'DSD', atc: 'ATC 비상', mrps: '주공기 저하', rsos: 'RSOS', sep: '열차 분리', ebcos: 'EBCOS' }[v] + '</b>'); }) },
  hrgo: { label: '다시', def: 'x', opts: [['go', '▶ 이 장면 처음부터']], live: (v, S) => { const me = S.scene === 'hr641' ? SC.hr641 : SC.hr642; me.reset = 1; return false; } },
});

/* =========================================================
   토픽 (교재 차례)
   ========================================================= */
const SB = (fk, mode, reset, ex = {}) => Object.assign(BK.SETB(fk, mode, reset), ex);
const CT = (...k) => [...k.map(x => 'ov_' + x), 'ov_bkspd', 'ov_bkrst'];
const at0 = [1300, 772];
TOPICS.push(
  { id: 'hr631', tab: 'brk', ic: '6.3.1', name: '6.3.1 공기통과 공기관 (그림 6-24 · 6-25)', scene: 'hr631', pins: [], no3d: true,
    get ctl() { return CT('hr631f', V(window.__S, 'hr631f') === 'a25' ? 'bka25' : 'bka24'); },
    steps: [
      { at: [955, 380], set: SB('a24', 'chg', true, { hr631f: 'a24' }), cap: '<b>TC차 · T1차</b>에는 공기압축기와 부속기기, 압축공기를 보관하는 <b>주공기통(MR) 330ℓ</b>이 있어요(공기통 중 가장 큼, 밑에 자동배수밸브). 빈 상태에서 충기해 볼게요.', dur: 10000, focus: ['bk_mr'] },
      { at: [1180, 600], set: SB('a24', 'chg', false, { hr631f: 'a24' }), cap: '<b>스크루(Screw) 공기압축기</b>가 기름과 공기를 섞어 압축 → <b>유분리기</b>에서 기름 분리 → <b>공기건조기</b>에서 남은 불순물 · 유분 제거 → 역지밸브 → <b>주공기통</b>.', dur: 12000, focus: ['bk_cm', 'bk_osep', 'bk_dry'] },
      { at: [300, 400], set: SB('a24', 'chg', false, { hr631f: 'a24' }), cap: '주공기통 공기는 각 차에 연결된 <b>주공기관</b>으로 → 자차의 <b>공급공기통(SR) 165ℓ</b>과 <b>보안제동공기통(SBR) 50ℓ</b>에 공급 (압력 = 주공기 압력), <b>압력조정밸브</b>에서 <b>5㎏/㎠</b>로 조정해 <b>제어공기통(CR) 50ℓ</b>에.', dur: 13000, focus: ['bk_sr', 'bk_scr', 'bk_cr', 'bk_rv'] },
      { at: [1255, 190], set: SB('a24', 'use', false, { hr631f: 'a24' }), cap: '<b>공기조압기</b>: 주공기 압력이 <b>8.0 ± 0.1</b>㎏/㎠ 이하면 ON(압축기 기동), <b>9.0 ± 0.1</b>이면 OFF. 공기를 쓰면 이 사이를 오르내려요.', dur: 16000, focus: ['bk_gov', 'bk_cm'] },
      { at: [1300, 250], set: SB('a24', 'gov', false, { hr631f: 'a24' }), cap: '공기조압기가 OFF 되지 않는 고장을 가정하면 압력이 계속 올라 <b>안전밸브 9.7 ± 0.1</b>㎏/㎠에서 열려 대기로 내보내요.', dur: 14000, focus: ['bk_sfv'] },
      { at: [300, 400], set: SB('a25', 'chg', true, { hr631f: 'a25' }), cap: '<b>T차 · M · M′차 (그림 6-25)</b>: 공기압축기 · 주공기통이 없고 TC · T1차에서 오는 <b>주공기관</b> 공기로 공급공기통 · 보안제동공기통을 채우고, 압력조정밸브(5㎏/㎠) → 제어공기통. <b>M′차만</b> ACM공기통으로도 보내요.', dur: 13000, focus: ['bk_sr', 'bk_scr', 'bk_cr'] },
    ] },
  { id: 'hr632', tab: 'brk', ic: '6.3.2', name: '6.3.2 높이조정밸브 (그림 6-26 ~ 6-29)', scene: 'hr632', pins: [], no3d: true, ctl: CT('bklv'),
    steps: [
      { at: [216, 380], set: SB('lv', 'mid', true), cap: '<b>높이조정밸브</b>: 한쪽은 <b>차체</b>, 다른 쪽은 연결봉으로 <b>대차</b>에 달려 수직간격 변화를 감지. 승객의 많고 적음에 관계없이 <b>차체 높이를 일정</b>하게 (고상 홈과 높이 차이가 없게).', dur: 11000, focus: ['bk_lv'] },
      { at: [216, 330], set: SB('lv', 'add'), cap: '<b>차체하중 증가 (공급 작용, 그림 6-28)</b>: 차체가 눌려 내려가면 <b>작용레버가 위로</b> 회전 → <b>배기밸브가 공급밸브를 열어</b> 공급공기통 공기(빨강)가 공기스프링으로 → 단단하게 떠받침.', dur: 15000, focus: ['bk_lv'] },
      { at: [216, 420], set: SB('lv', 'sub'), cap: '<b>차체하중 감소 (배기 작용, 그림 6-29)</b>: 차체가 올라가면 레버가 <b>아래로</b> → 공급밸브는 닫힌 채 <b>배기밸브가 떨어져</b> 공기스프링 공기가 배기밸브 <b>가운데 공간</b>으로 배기.', dur: 15000, focus: ['bk_lv'] },
      { at: [800, 170], set: SB('lv', 'mid'), cap: '공기스프링 압력은 전기 신호로 바뀌어 <b>응하중 신호</b> → 동력 운전 때 <b>가속력</b>, 상용제동 때 <b>감속력(제동패턴)</b>의 크기를 정하는 인자. <b>비상제동</b> 때는 이 압력을 <b>응하중밸브</b>에 직접 써요 → 하중이 바뀌어도 일정한 가 · 감속도.', dur: 14000, focus: [] },
    ] },
  { id: 'hr633', tab: 'brk', ic: '6.3.3', name: '6.3.3 제동제어기 — 전기접점 · 핸들 위치 (그림 6-30 ~ 6-32 · 표 6-4 · 6-5)', scene: 'hr633', pins: [], no3d: true, ctl: ['ov_hr633p'],
    steps: [
      { at: [330, 400], set: { hr633p: 'rel' }, cap: '<b>제동제어기</b>: 제동핸들 위치는 <b>완해(REL) · 1~7단 · 비상(EMER) · 핸들 취거(SHUT DOWN)</b> 10개. 핸들 위치에 따라 스위치를 개폐해 전기 제어 신호를 ON/OFF.', dur: 10000, focus: [] },
      { at: [790, 160], set: { hr633p: '1' }, cap: '<b>상용 1~7단</b>: 27 · 28 · 29선을 2진 코드로 가압 (표 6-5). 1단 = 27선만.', dur: 7000, focus: [] },
      { at: [790, 160], set: { hr633p: '3' }, cap: '3단 = 27 · 28선 ON.', dur: 6000, focus: [] },
      { at: [790, 160], set: { hr633p: '4' }, cap: '4단 = 29선만 ON.', dur: 6000, focus: [] },
      { at: [790, 160], set: { hr633p: '7' }, cap: '<b>7단</b> = 27 · 28 · 29선 모두 ON. 7단에서는 <b>E3</b>가 닫혀 BER을 여자 (비상제동 Loop를 처음 구성할 때), <b>S4</b>로 제동력 부족감지선(SB7R).', dur: 9000, focus: [] },
      { at: [790, 280], set: { hr633p: 'emg' }, cap: '<b>비상위치 · 핸들취거위치</b>에서는 <b>비상제동 Loop를 차단</b> → 비상제동전자밸브(EBV)를 무여자시켜 <b>전 차량 비상제동</b>.', dur: 9000, focus: [] },
      { at: [790, 500], set: { hr633p: 'sd' }, cap: '표 6-4의 접점: SS1~SS7 상용제동제어선, E1~E3 비상제동 · 비상제동완해, S1 전기제동(ELBR) · 동력 운전 회로(11선) 차단, S2 BatK, S4 SB7R, S5 ATC 확인 제동, S6 속도기록계, S7 ATS/ATC 절환, S8 구원운전 EBRSR, S9 HCR · TCR. 위 버튼으로 핸들을 직접 옮겨 보세요.', dur: 14000, focus: [] },
    ] },
  { id: 'hr634', tab: 'brk', ic: '6.3.4', name: '6.3.4 제동 작용장치 BOU — EOD · EPV · 응하중 · EBV · 복식역지 · 중계 · Y절환 · CRV · 압력조정 · PEC (그림 6-33 ~ 6-52)', scene: 'hr634', pins: [], no3d: true, ctl: CT('bkbou', 'bkboue', 'bkboul'),
    steps: [
      { at: [800, 380], set: SB('bou', 'rel', true, { bkboue: 'none', bkboul: 'mid' }), cap: '<b>BOU</b>: 상용제동 · 비상제동에 쓰는 장치들을 한 상자에. <b>구동차(M · M′)</b>용에는 <b>EOD</b>가 있고 부수차(TC · T1 · T)용에는 없어요 — 차이는 EOD 유무. 이 그림은 구동차 BOU (교재 그림 6-62 배치).', dur: 12000, focus: [] },
      { cam: 'eod', at: [310, 175], set: SB('bou', 'n4', false), cap: '<b>EOD (6.3.4.1)</b>: 앞 · 뒤 대차 공기스프링 압력 → 응하중 신호(평균, <b>공차 80% 보증 · 만차 120% 한계</b>) + 27 · 28 · 29선 → <b>제동패턴</b> → TCU로. 전기제동 <b>피드백</b> · <b>CDR</b>(전류감지) 받아 <b>일괄교차제어</b>, <b>저크 0.8m/s³ 이하</b>, 히스테리시스 보정, <b>인쇼트</b>(제륜자가 살짝 닿게), 모니터 전송.', dur: 16000, focus: ['bk_eod', 'bk_tcu'] },
      { cam: 'epv', at: [135, 300], set: SB('bou', 'n4'), cap: '<b>EPV 전공변환밸브 (6.3.4.2)</b>: EOD 전류만큼 <b>플런저가 상승</b> → 공급공기(빨강)가 밸브를 지나 제어공기(초록)로 = <b>제동 작용</b>. 300mA → 1.56 · 500mA → 4.52 · 700mA → 7.48㎏/㎠ (표 6-9).', dur: 13000, focus: ['bk_epv'] },
      { cam: 'epv', at: [135, 300], set: SB('bou', 'n2'), cap: '단을 낮추면 전류가 줄어 플런저가 내려가고 <b>배기 작용</b>, 2차 압력이 전류에 맞으면 고무막판 상부실 압력과 균형 → <b>유지 작용</b>.', dur: 12000, focus: ['bk_epv'] },
      { cam: 'vlv', at: [620, 330], set: SB('bou', 'rel', false, { bkboul: 'full' }), cap: '<b>응하중밸브 (6.3.4.3)</b>: 공기스프링 압력 1 · 2가 고무막판 ① ②를 눌러 <b>상부레버 → 롤러 → 하부레버</b> → 배기밸브가 <b>공급밸브를 열어</b> 하중에 맞는 압력을 만들어 EBV에 <b>대기</b>. 지금 만차로 바꿔서 공급 작용.', dur: 14000, focus: ['bk_vlv2'] },
      { cam: 'vlv', at: [620, 330], set: SB('bou', 'rel', false, { bkboul: 'emp' }), cap: '공차로 줄이면 균형이 깨져 <b>배기 작용</b> → 다시 균형이면 <b>유지</b>. 공기스프링이 <b>파손</b>돼도 공차보증 스프링이 약 <b>80%</b> 성능을 보장, 만차한계 스프링이 너무 오르지 않게 막아요.', dur: 13000, focus: ['bk_vlv2'] },
      { cam: 'ebv', at: [398, 300], set: SB('bou', 'emg', false, { bkboul: 'mid' }), cap: '<b>EBV 비상제동전자밸브 (6.3.4.4)</b>: 평상시 Loop로 <b>여자</b> → 응하중 공기를 막고 대기. Loop가 끊어져 <b>무여자</b>되면 스프링이 밸브를 올려 응하중 공기(보라)가 <b>D 복식역지밸브</b>로.', dur: 13000, focus: ['bk_ebv'] },
      { cam: 'dd', at: [270, 300], set: SB('bou', 'emg'), cap: '<b>D 복식역지밸브 (6.3.4.5)</b>: 왼쪽 = 상용(EPV), 오른쪽 = 비상(EBV). <b>압력이 높은 쪽</b>이 반대쪽을 막고 중계밸브 제어실로.', dur: 10000, focus: ['bk_dchk'] },
      { cam: 'rv', at: [364, 560], set: SB('bou', 'n7', true), cap: '<b>중계밸브 (6.3.4.6)</b>: 제어공기가 고무막판을 밀어 올려 <b>배기밸브가 공급밸브를 엶</b> → 공급공기가 제동통 쪽으로(분홍) = 제동. 초크로 상부실이 차서 제어공기와 균형 = 유지. 제어공기가 빠지면 배기 = 완해.', dur: 14000, focus: ['bk_rv2'] },
      { cam: 'y', at: [520, 520], set: SB('bou', 'stuck'), cap: '<b>Y절환밸브 (6.3.4.7)</b>: 평상시 아래 스프링이 막판 · 배기밸브를 올려 공급밸브를 열어 둠 → 중계밸브 ↔ S 복식(제동통) 통로. 지금 <b>제동 불완해</b> 가정: 지령은 완해인데 제동통에 공기가 남아요.', dur: 13000, focus: ['bk_yv'] },
      { cam: 'pec', at: [915, 640], set: SB('bou', 'stuck'), cap: '<b>PEC 공전전환기 (6.3.4.10)</b>: 제동통 압력 → 전류 신호로 모니터에. 제동이 걸리지 않았는데 압력이 기준치 이상 <b>5초 이상</b>이면 <b>제동 불완해</b>로 보고 모니터 표시.', dur: 12000, focus: ['bk_pec'] },
      { cam: 'y', at: [663, 470], set: SB('bou', 'cprs'), cap: '<b>강제완해 (6.3.4.8 CRV)</b>: 운전실 <b>CpRS</b> 취급 → 그 차 <b>CRV 여자</b> → 공급공기가 <b>Y절환밸브 상부실</b>로 → 막판 · 배기밸브가 내려가 공급밸브가 닫히고 제동통 공기가 <b>배기밸브 가운데</b>로 배기. 강제완해 표시등 <b>CRLp</b> 점등.', dur: 15000, focus: ['bk_crv', 'bk_yv'] },
      { cam: 'pec', at: [915, 640], set: SB('bou', 'short', true), cap: '<b>제동력 부족</b>: 7단(또는 ATC 제동)에서 전기제동 없이 공기 제동력이 부족한 상태가 <b>3.5초</b> 이어지면 PEC → <b>EBAR</b> 여자 → <b>그 차 EBV 무여자</b> → 비상제동으로 보충 (CDR이 여자면 검사 안 함). (EPV 출력이 약한 고장을 가정했어요.)', dur: 16000, focus: ['bk_pec', 'bk_ebv'] },
      { cam: 'prv', at: [1190, 520], set: SB('bou', 'crlo'), cap: '<b>압력조정밸브 (6.3.4.9)</b>: 주공기(8.0~9.0)를 일정 압력으로 — 최고 9.9, 조정범위 <b>3.5~7.0</b>, 통상 <b>5.0</b>㎏/㎠. 2차가 낮으면 조정스프링이 막판을 밀어 <b>공급</b>, 같아지면 <b>유지</b>.', dur: 12000, focus: ['bk_prv'] },
      { cam: 'prv', at: [1190, 520], set: SB('bou', 'crhi'), cap: '2차 압력이 조정 압력보다 높아지면 막판 · 배기밸브가 내려가 공급밸브는 닫힌 채 <b>배기</b> → 다시 5.0에서 균형.', dur: 11000, focus: ['bk_prv'] },
      { at: [800, 380], set: SB('bou', 'rel', true, { bkboue: 'none', bkboul: 'mid' }), cap: '아래 <b>조작 · 전기제동 · 승객 하중</b> 버튼으로 직접 해 보세요. 상용제동(6.4.1) · 비상제동(6.4.2) 항목에서도 이 BOU 그림을 써요.', dur: 9000, focus: [] },
    ] },
  { id: 'hr635', tab: 'brk', ic: '6.3.5', name: '6.3.5 활주방지장치 · 압력제어밸브 (그림 6-53 ~ 6-55)', scene: 'hr635', pins: [], no3d: true, ctl: CT('bkpcv'),
    steps: [
      { at: [200, 300], set: SB('pcv', 'norm', true), cap: '<b>활주방지장치 (6.3.5.1)</b>: 각 차 <b>4개 차축의 속도 감지기</b> 신호로 표본시간마다 기준속도를 정하고, <b>감속도</b>가 설정값을 넘거나 <b>차축 사이 속도 차이</b>가 기준을 넘으면 작동 → 차륜 <b>찰상</b> 예방 · 제동거리 증가 억제.', dur: 13000, focus: ['bk_ascu', 'bk_ssen'] },
      { at: [780, 260], set: SB('pcv', 'norm'), cap: '<b>압력제어밸브 (PCV · Dump Valve, 6.3.5.5)</b>: <b>고무막판 2개 · 피스톤 2개 · 전자밸브 2개</b>(유지밸브 · 완해밸브). 전자밸브는 막대 양쪽에 밸브 <b>a · b</b>가 있어 한쪽이 열리면 다른 쪽이 닫혀요. 각 막판 <b>뒤쪽 실</b>에 공기를 넣거나 빼서 피스톤을 움직여요.', dur: 15000, focus: ['bk_pcv'] },
      { at: [680, 175], set: SB('pcv', 'norm'), cap: '<b>정상 (그림 6-53)</b>: 둘 다 <b>무여자</b>. 유지밸브 <b>b</b>가 열려 위 막판 뒤쪽이 <b>배기</b> → 제어공기가 자기 압력으로 <b>유지밸브측 피스톤</b>을 밀어 올려 제동통 쪽 통로 개방. 완해밸브 <b>b</b>로 제어공기가 아래 막판 뒤쪽에 → <b>완해밸브측 피스톤</b>이 배기 통로를 막음. 상용 · 비상 · 보안제동이 그대로 통해요.', dur: 16000, focus: ['bk_pcv'] },
      { at: [680, 175], set: SB('pcv', 'f54'), cap: '<b>완해 작용 (그림 6-54)</b>: 활주 감지 → <b>둘 다 여자</b>. 유지밸브 <b>a</b>가 열려 제어공기가 위 막판 뒤쪽으로 → 피스톤이 <b>제어공기 → 제동통 통로를 막음</b>. 완해밸브 <b>a</b>로 아래 막판 뒤쪽은 배기 → 제동통 공기가 피스톤을 밀고 <b>배기구</b>로 → 제동력이 약해져 재점착.', dur: 17000, focus: ['bk_pcv'] },
      { at: [680, 175], set: SB('pcv', 'f55'), cap: '<b>유지 작용 (그림 6-55)</b>: <b>유지밸브만 여자</b> · 완해밸브 무여자. 제어공기가 완해밸브 <b>b</b>로 아래 막판 뒤쪽에 → 배기 통로가 막혀 <b>배기 중단</b>. 위쪽은 계속 막혀 <b>공급도 중단</b> → 제동통 압력 그대로.', dur: 15000, focus: ['bk_pcv'] },
      { at: [680, 175], set: SB('pcv', 'norm'), cap: '<b>제동(정상) 작용</b>: 재점착이 완전히 감지되면 유지밸브도 <b>무여자</b> → 그림 6-53과 같이 제어공기와 제동통이 다시 통해 압력을 보충해요.', dur: 12000, focus: ['bk_pcv'] },
      { at: [200, 300], set: SB('pcv', 'wet', true), cap: '젖은 레일에서 <b>2축</b>이 미끄러지면: 속도 차이 감지(감속도 감지보다 <b>우선</b>) → PCV에 <b>완해</b> 신호 → 재점착 감지 → <b>유지</b> → 완전 재점착 → <b>정상 공급</b>. 이걸 되풀이해요. 위 차축 바 · 아래 바퀴(빨간 테두리)를 같이 보세요.', dur: 24000, focus: [] },
      { at: [200, 410], set: SB('pcv', 'stuck', true), cap: '차축 회복 시간이 일정 시간을 넘으면 장치 이상 → <b>안전 연동장치(Time Delay Interlocking)</b>가 회로를 끊어 <b>배기를 중단</b>, <b>정차할 때까지</b> 활주방지 기능 일시 중지. 작동 · 고장 정보는 <b>모니터</b>로 (6.3.5.4).', dur: 18000, focus: ['bk_ascu'] },
    ] },
  { id: 'hr636', tab: 'brk', ic: '6.3.6', name: '6.3.6 보안제동 제어장치 (그림 6-56 · 6-57)', scene: 'hr636', pins: [], no3d: true, ctl: CT('bkh22'),
    steps: [
      { at: [520, 272], set: SB('h22', 'ok', true), cap: '<b>보안제동</b>: 상용 · 비상이 모두 고장 · 장애로 작용하지 않을 때. <b>ScBS</b>로 작용시키며, 상용 · 비상과 <b>전원 · 제어선 · 공기 경로를 달리해</b> 차별화. 구성 = <b>보안제동 전자밸브 + 압력조정밸브</b>.', dur: 12000, focus: ['bk_scbv', 'bk_prv'] },
      { at: [380, 330], set: SB('h22', 'scbs'), cap: '<b>보안제동 전자밸브 여자 (그림 6-57)</b>: 압력조정밸브에서 <b>4.0 ± 0.2</b>㎏/㎠로 조정한 보안제동공기통 공기를 <b>S 복식역지밸브</b>를 거쳐 제동통으로 → 보안제동.', dur: 13000, focus: ['bk_scbv', 'bk_prv', 'bk_scr'] },
      { at: [520, 272], set: SB('h22', 'off'), cap: '<b>무여자 (그림 6-56)</b>: 보안제동 신호가 없어지면 제동통 공기를 대기로 → 완해.', dur: 10000, focus: ['bk_scbv'] },
    ] },
  { id: 'hr637', tab: 'brk', ic: '6.3.7', name: '6.3.7 S 복식역지밸브', scene: 'hr637', pins: [], no3d: true, ctl: CT('bksdc'),
    steps: [
      { at: [800, 230], set: SB('sdc', 'svc', true), cap: '<b>S 복식역지밸브 (6.3.7)</b>: D 복식역지밸브처럼 몸체 <b>좌우 양쪽</b>으로 공기를 받고, 어느 한쪽 통로가 열리면 <b>다른 쪽은 닫히는</b> 구조 (그림 6-44 참고). 한쪽 = <b>BOU에서 오는 상용 · 비상</b> 압력, 반대쪽 = <b>보안제동</b> 압력. 가운데 아래 = 제동통 쪽. 지금은 상용 7단 → 고무밸브가 보안 쪽 시트로 밀려 BOU 공기가 제동통으로.', dur: 15000, focus: ['bk_dchk'] },
      { at: [800, 230], set: SB('sdc', 'scb'), cap: '<b>보안제동만</b>: 보안 쪽 압력(4.0)이 높아 고무밸브가 <b>BOU 쪽 시트</b>로 밀려 붙음 → 보안 공기가 제동통으로, BOU 쪽 통로는 막힘.', dur: 12000, focus: ['bk_dchk'] },
      { at: [800, 230], set: SB('sdc', 'both'), cap: '<b>상용 · 비상이 체결된 상태에서 보안제동</b>이 동시에 작용해도 → <b>압력이 높은 쪽</b> 공기를 제동통으로 신속하게 보내 제동력을 빠르게 확보. (상용 7단 3.2는 이해용 값)', dur: 13000, focus: ['bk_dchk'] },
      { at: [800, 230], set: SB('sdc', 'emgscb'), cap: '비상제동(응하중 압력, 이해용 4.2) + 보안제동(4.0) → 이번엔 <b>BOU 쪽이 높아</b> 고무밸브가 다시 보안 쪽 시트로.', dur: 12000, focus: ['bk_dchk'] },
      { at: [800, 230], set: SB('sdc', 'rel'), cap: '<b>완해</b>: 제동통 공기는 열려 있는 쪽 통로로 되돌아가 그쪽에서 배기 (보안제동이면 보안제동 전자밸브의 배기구로, 6.3.6). 아래 버튼으로 직접 해 보세요.', dur: 12000, focus: ['bk_dchk'] },
    ] },
  { id: 'hr638', tab: 'brk', ic: '6.3.8', name: '6.3.8 제동중계장치 (그림 6-58 · 6-59 · 표 6-6 · 6-7)', scene: 'hr638', pins: [], no3d: true, ctl: CT('bkbtu'),
    steps: [
      { at: [400, 95], set: SB('btu', 'rel', true), cap: '<b>제동중계장치</b> (TC차): 전기제어식 HRDA 전기동차와 <b>공기제어식</b>(전자직통공기 제동 저항제어 전기동차)을 연결할 때 서로 다른 제동 신호를 변환. 디젤기관차가 구원운전할 때 <b>제동관(BP)</b> 압력을 디지털 신호로.', dur: 13000, focus: ['bk_btd'] },
      { at: [600, 380], set: SB('btu', 'n3'), cap: '<b>전기제어식 → 공기제어식 (그림 6-59)</b>: 27 · 28 · 29선 디지털 → <b>BTD</b>가 아날로그로 → <b>제동전자밸브(AV)</b>가 직통관(SAP) 압력을 만들고, <b>완해전자밸브(RV)</b>가 배기. 공기제어식 차의 제동선 · 완해선에도 신호.', dur: 14000, focus: ['bk_av', 'bk_rvm'] },
      { at: [600, 380], set: SB('btu', 'rel'), cap: '반대 방향(공기제어식 → 전기제어식): 직통관 또는 제동관 압력 → 아날로그 → <b>7단 2진 코드</b> → 27 · 28 · 29선 (직통관/제동관 선택은 RSOS).', dur: 11000, focus: ['bk_btd'] },
      { at: [1300, 300], set: SB('btu', 'emgA'), cap: '<b>구원 차(공기제어식 · 디젤기관차) 비상</b>: 제동관 급배기 → <b>BPS</b>가 설정 압력 이하에서 접점을 열어 전기제어식 차의 <b>비상제동 Loop 차단</b> → 비상제동.', dur: 13000, focus: [] },
      { at: [1140, 380], set: SB('btu', 'emgE', true), cap: '<b>전기제어식 차 비상</b>: <b>비상전자밸브(CGEV) 무여자</b> → <b>배기밸브(VV)</b>가 제동관을 대기로 급배기 → 구원 차도 비상제동 (공기제어식이면 153선으로 그 차 비상전자밸브도 여자). 완해하면 CGEV 여자로 배기 차단.', dur: 15000, focus: ['bk_cgev'] },
    ] },
  { id: 'hr641', tab: 'brk', ic: '6.4.1', name: '6.4.1 상용제동 — 전기제동 제어회로 · EOD · 일괄교차 · 공기 제동 (그림 6-60 ~ 6-64 · 표 6-8)', scene: 'hr641', pins: [], no3d: true,
    get ctl() { return V(window.__S, 'hr641f') === 'air' ? CT('hr641f', 'bkbou', 'bkboue', 'bkboul') : ['ov_hr641f', 'ov_hr41sc', 'ov_hr41hp', 'ov_hr41ev', 'ov_bkspd', 'ov_hrgo']; },
    steps: [
      { at: at0, set: { hr641f: 'c60', hr41sc: 'svc' }, cap: '<b>상용제동</b>: 제동핸들 1~7단 · ATC 속도 초과 신호로 <b>구동차 + 부수차 2량(M-T)이 1 유닛</b>. 핸들을 1~7단에 → ① 103선 → BVN1 → <b>S1 → ELBR 여자</b>, ② S1 → ELBCOS(정상) → ZVR(b) → DSSRR(b) → <b>EBR1(a) → 10선 → TCU</b> (그림 6-60).', dur: 26000 },
      { at: at0, set: { hr641f: 'c60', hr41sc: 'zvr' }, cap: '<b>전기제동의 차단</b>: <b>정차 중(ZVR 여자)</b>이면 ZVR(b)가 열려 10선이 개방 → 모든 차에 공기 제동만.', dur: 30000 },
      { at: at0, set: { hr641f: 'c60', hr41sc: 'dss' }, cap: '<b>절연구간 통과(DSSRR 여자)</b> 때도 10선 개방 → 공기 제동만.', dur: 30000 },
      { at: at0, set: { hr641f: 'c60', hr41sc: 'elb' }, cap: '<b>ELBCOS(전기제동 차단스위치)</b>를 차단 위치로 해도 10선 개방.', dur: 28000 },
      { at: at0, set: { hr641f: 'c60', hr41sc: 'emg' }, cap: 'EBR1(a)를 넣은 이유: 비상제동으로 Loop가 끊어지면 <b>EBR1 무여자</b> → 10선 개방 → <b>비상제동 때 전기제동이 체결되지 않게</b>.', dur: 30000 },
      { at: [310, 175], set: SB('bou', 'n4', true, { hr641f: 'air', bkboue: 'none', bkboul: 'mid' }), cap: '<b>EOD의 작동 (그림 6-61 · 표 6-8)</b>: ⓐ 응하중 신호 + ⓑ 27 · 28 · 29선 = ⓒ <b>제동패턴</b> → TCU로 전기제동 제어 → ⓓ 전기제동 피드백. 제동 초기(전기제동 확립 전)에는 <b>부수차 · 구동차 모두 공기 제동</b> ⓕ.', dur: 15000, focus: ['bk_eod', 'bk_tcu'] },
      { at: [910, 380], set: SB('bou', 'n4', false, { hr641f: 'air', bkboue: 'ok' }), cap: '전기제동이 확립되면 <b>CDR</b>이 여자돼 전류감지 신호 → EOD는 피드백을 패턴과 비교해 <b>구동차 공기 먼저</b>, 다음 <b>부수차 공기까지 완해</b> → 구동차 전기제동이 부수차 몫까지 = <b>일괄교차제어</b>. 4단 80 ~ 10㎞/h 전후는 공기 제동을 거의 안 써요.', dur: 16000, focus: [] },
      { at: [910, 380], set: SB('bou', 'n4', false, { hr641f: 'air', bkboue: 'weak' }), cap: '<b>제동패턴 > 전기제동 출력</b> → 공기 제동 추가 (if BP > FB ⇒ ⓕ). 구동차 전기제동이 소멸하면 부수차 · 구동차 모두 공기 제동으로 전환.', dur: 14000, focus: [] },
      { cam: 'epv', at: [135, 300], set: SB('bou', 'n7', true, { hr641f: 'air', bkboue: 'none' }), cap: '<b>공기 제동 작용 (그림 6-62)</b>: ① EPV 플런저 상승 → 공급공기(빨강)가 제어공기(초록)로 ② D 복식 → 중계밸브 제어공기실 ③ 중계밸브 공급밸브가 열려 Y절환 쪽으로(분홍) ④ Y절환은 통로 ⑤ S 복식 → <b>제동통</b>.', dur: 16000, focus: ['bk_epv', 'bk_dchk', 'bk_rv2', 'bk_yv'] },
      { cam: 'rv', at: [364, 560], set: SB('bou', 'n7', false, { hr641f: 'air' }), cap: '<b>유지 작용 (그림 6-63)</b>: EPV 2차 압력이 막판 상부실에도 작용해 플런저를 살짝 밀어 공급 차단 · 배기도 막음. 중계밸브도 제어공기(초록) = 출력(분홍)이면 공급밸브가 시트에 밀착 → 제동통 압력 일정.', dur: 14000, focus: ['bk_epv', 'bk_rv2'] },
      { cam: 'rv', at: [364, 560], set: SB('bou', 'rel', false, { hr641f: 'air' }), cap: '<b>완해 작용 (그림 6-64)</b>: 지령이 없어지거나 낮아지면 EPV 플런저가 내려가 중계밸브 제어실 공기가 <b>D 복식 → EPV 배기구</b>로. 중계밸브 배기밸브가 내려가 제동통 압력 배기 → 완해 (낮은 단으로 옮기면 계단 완해).', dur: 15000, focus: ['bk_epv', 'bk_rv2'] },
    ] },
  { id: 'hr642', tab: 'brk', ic: '6.4.2', name: '6.4.2 비상제동 — EMR1 · EMR2 · Loop 회로 · 작용 · EBCOS (그림 6-65 ~ 6-70)', scene: 'hr642', pins: [], no3d: true,
    get ctl() { return V(window.__S, 'hr642f') === 'air' ? CT('hr642f', 'bkbou', 'bkboul') : ['ov_hr642f', 'ov_hr42sc', 'ov_hr42hp', 'ov_hr42ev', 'ov_bkspd', 'ov_hrgo']; },
    steps: [
      { at: at0, set: { hr642f: 'auto', hr42sc: 'make' }, cap: '<b>비상제동 Loop 구성</b>: 조건 = BVN1 · BVN2 ON, ATC/ATS 정상, DSD · RSOS 정상, 주공기 정상(MRPS 6.0~7.0). 먼저 <b>EMR1</b>(ATC/ATS) · <b>EMR2</b>(DSD → DSDR) 여자 (그림 6-65) → 제동핸들 <b>7단</b> → E3 → <b>BER</b> → E1 → HCR4 → EMR1 → RSOS2 → BER → EMR2 → … → 뒤 TC → TCR2 → <b>32선</b> → EBR1 · EBR2 · <b>EBV 여자</b> (그림 6-66).', dur: 70000 },
      { at: at0, set: { hr642f: 'auto', hr42sc: 'emg' }, cap: '<b>제동핸들 비상</b> → E1 열림 → 32선 무가압 → EBV 무여자 → 비상제동. EBR2가 떨어져 <b>BER 자기 유지도 풀림</b> → 핸들을 완해로 돌려도 Loop가 안 생기고, <b>반드시 7단</b>에 놓아야 완해.', dur: 60000 },
      { at: at0, set: { hr642f: 'auto', hr42sc: 'ebs' }, cap: '<b>전 · 후부 운전실 EBS1 · EBS2</b> 취급 → Loop 개방 → 비상제동.', dur: 50000 },
      { at: at0, set: { hr642f: 'auto', hr42sc: 'dsd' }, cap: '<b>DSD</b>에서 손을 떼면 DSDAR · DSDR(Off delay) 무여자 → <b>EMR2</b> 무여자 → Loop 개방. 단, 상용제동(ELBR) · 절연구간(DSSRR) · 정차(ZVR) 중이면 DSDR이 유지돼 비상제동이 걸리지 않게 했어요.', dur: 60000 },
      { at: at0, set: { hr642f: 'auto', hr42sc: 'atc' }, cap: '<b>ATC/ATS 비상제동</b> → ATCEBR 무여자 → <b>EMR1</b> 무여자 → Loop 개방.', dur: 55000 },
      { at: at0, set: { hr642f: 'auto', hr42sc: 'mrps' }, cap: '<b>주공기압력 저하</b>: MRPS는 6.0에서 열리고 7.0에서 다시 닫혀요(6.0~7.0㎏/㎠).', dur: 70000 },
      { at: at0, set: { hr642f: 'c66', hr42sc: 'sep' }, cap: '<b>열차 분리</b> · 31선 · 32선 단선 → Loop가 끊어져 신호 없이도 비상제동. 그 밖에 RSOS 비정상, BVN1 · BVN2 · HCRN · ATCN · ATCPSN · ATSN1 차단도 (표 참고).', dur: 26000 },
      { at: [398, 300], set: SB('bou', 'emg', true, { hr642f: 'air', bkboul: 'mid' }), cap: '<b>비상제동 작용 (그림 6-67)</b>: 순수 공기 제동. ① EBV 무여자 → 응하중밸브 쪽 공기 유입(보라) ② 응하중밸브는 공기스프링 압력에 비례한 압력을 용적공기통 · EBV로 ③ D 복식 → ④ 중계밸브 → ⑤ Y절환 → S 복식 → 제동통.', dur: 17000, focus: ['bk_ebv', 'bk_vlv2', 'bk_dchk', 'bk_rv2'] },
      { at: [620, 330], set: SB('bou', 'emg', false, { hr642f: 'air', bkboul: 'full' }), cap: '승객이 많으면(만차) 응하중 압력이 높아져 비상제동력도 커져요 → 승객의 많고 적음에 관계없이 <b>일정한 감속도</b>. 중계밸브 제어공기(보라) = 출력(분홍)이면 <b>유지</b> (그림 6-68).', dur: 15000, focus: ['bk_vlv2', 'bk_rv2'] },
      { at: [398, 300], set: SB('bou', 'rel', false, { hr642f: 'air', bkboul: 'mid' }), cap: '<b>완해 (그림 6-69)</b>: 7단으로 Loop를 구성하면 <b>EBV 여자</b> → 응하중 공기를 막고 중계밸브 제어실 공기를 배기 → 중계밸브가 제동통 압력 배기.', dur: 14000, focus: ['bk_ebv', 'bk_rv2'] },
      { at: at0, set: { hr642f: 'auto', hr42sc: 'ebcos' }, cap: '<b>EBCOS (비상제동 개방 스위치, 그림 6-70)</b>: 완해가 안 될 때 부득이 운전. RSOS · DSD · EBS · MRPS와 관계없이 <b>강제로 32선 가압</b>. Loop 기능이 마비되니 열차 분리 등에 유의하고 <b>관제사 · 차장에게 통보</b>. 취급 경우: DSD 불량, EBS 복귀 불량, RSOS 복귀 불량, MRPS 이하 (5㎏/㎠ 이하면 운행 중단).', dur: 50000 },
    ] },
);

/* ---------- 표 ---------- */
Object.assign(TABLES, {
  hr631: [{ title: '6.3.1.1 공기통의 종류', head: ['공기통', '설치', '용적', '압력 · 용도'], rows: [
    ['주공기통 (MR)', 'TC차 · T1차 (공기압축기 있는 차)', '330ℓ (가장 큼)', '공기압축기가 만든 압축공기 저장, 밑에 자동배수밸브'],
    ['공급공기통 (SR)', '모든 차', '165ℓ', '주로 제동 작용용, 주공기통 압력과 같음'],
    ['보안제동공기통 (SBR)', '모든 차', '50ℓ', '보안제동용, 주공기통 압력과 같음'],
    ['제어공기통 (CR)', '모든 차', '50ℓ', '출입문 · 공기로 작동하는 기기용, 압력조정밸브로 5㎏/㎠']] },
    { title: '그림 6-24 설정값', head: ['기기', '값'], rows: [['공기조압기', 'ON 8.0 ± 0.1 · OFF 9.0 ± 0.1 ㎏/㎠'], ['안전밸브', '9.7 ± 0.1 ㎏/㎠'], ['압력조정밸브 (제어공기)', '5 ㎏/㎠']] }],
  hr633: [{ title: '표 6-4 제동제어기 전기접점과 기능', head: ['접점', '기능'], rows: CON.map(([c, f]) => [c, f]) },
    { title: '표 6-5 상용제동 시 전기제동 제어 신호 (2진 코드, ○ = ON)', head: ['가압선', '완해', '1', '2', '3', '4', '5', '6', '7', '비상', '핸들 취거'], rows: [27, 28, 29].map((w, b) => [String(w), '−', ...[1, 2, 3, 4, 5, 6, 7].map(n => ((n >> b) & 1) ? '○' : ''), '−', '−']) }],
  hr634: [{ title: '6.3.4 BOU 구성 (구동차용 · 부수차용 차이 = EOD 유무)', head: ['장치', '하는 일'], rows: [
    ['EOD (구동차만)', '응하중 신호 생성 · 제동패턴 · 피드백 · CDR · 일괄교차 · 저크(0.8m/s³ 이하) · 히스테리시스 보정 · 인쇼트 · 모니터'],
    ['EPV', '전류 → 제어공기 압력 (제동 · 유지 · 배기)'], ['응하중밸브 (VLV)', '공기스프링 압력에 비례한 압력을 EBV에 대기 (공급 · 유지 · 배기)'],
    ['EBV', '여자 = 대기, 무여자 = 비상제동 공기를 D 복식으로'], ['D 복식역지밸브', 'EPV · EBV 중 높은 쪽 → 중계밸브'], ['중계밸브 (RV)', '제어공기에 맞춰 공급공기 → 제동통 (제동 · 유지 · 완해)'],
    ['Y절환밸브', '평상 = 통로, 강제완해 = 제동통 배기'], ['강제완해전자밸브 (CRV)', 'CpRS → 여자 → Y절환 상부실 가압, CRLp 점등'], ['압력조정밸브 (PRV)', '최고 9.9, 조정 3.5~7.0, 통상 5.0 ㎏/㎠'],
    ['공전전환기 (PEC)', '제동통 압력 → 전류 신호, 불완해(5초) · 제동력 부족(3.5초 → EBAR → EBV 무여자) 검출']] },
    { title: '표 6-9 EOD의 전기신호 값과 EPV의 2차 측 공기압력', head: ['전기신호 (mA)', '2차 측 공기압력 (㎏/㎠)'], rows: [['300', '1.56 ± 0.15'], ['500', '4.52 ± 0.15'], ['700', '7.48 ± 0.15']] }],
  hr638: [{ title: '표 6-6 상용제동 제어 신호의 변환', head: ['구원 차', '고장 차', '제어 신호 변환'], rows: [['공기제어식', '전기제어식', '직통관 또는 제동관 공기압력 → 아날로그 전기 신호 → 7단 디지털 신호 (2진 코드)'], ['전기제어식', '공기제어식', '7단 디지털 신호 → 제동 · 완해전자밸브 제어용 아날로그 신호 (전자직통제동 완해선 · 제동선 제어)']] },
    { title: '표 6-7 비상제동 제어 신호의 변환', head: ['구원 차', '고장 차', '제어 신호 변환'], rows: [['공기제어식', '전기제어식', '압력스위치(BPS)를 차단하여 비상제동 Loop 회로 차단'], ['전기제어식', '공기제어식', '비상전자밸브(CGEV)에 의한 토출밸브 작동 (공기제어식 전기동차의 비상제동제어선 여자로 비상전자밸브 제어)']] }],
  hr641: [{ title: '표 6-8 일괄교차제어 과정', head: ['과정', '작용'], rows: [['응하중 신호 생성', '승객 하중에 상응한 응하중(AS1, 2) 값을 연산해 응하중 신호 ⓐ'], ['제동제어신호 수신', '27 · 28 · 29선의 제동 제어 신호 ⓑ 수신'], ['제동패턴 연산', '응하중 신호 + 제동 제어 신호 → 제동패턴 ⓒ'], ['전기제동 제어', '제동패턴(BP)을 TCU로 보내 ⓒ 전기제동 제어'], ['공기제동 제어', '제동초기 또는 전기제동력 소멸 시 부수차 · 구동차 EPV에 전기 신호 → 공기 제동 ⓕ'], ['전기제동 피드백', 'TCU의 전기제동 출력신호가 EOD로 ⓓ'], ['일괄교차제어', '제동패턴과 전기제동 피드백(FB) 값을 비교']] }],
  hr642: [{ title: '6.4.2.3 비상제동이 체결되는 경우 (Loop 개방)', head: ['', '경우'], rows: [['1)', '제동핸들로 비상제동'], ['2)', '전 · 후부 운전실 비상제동 스위치(EBS1, 2) 취급'], ['3)', 'ATC/ATS에 의한 비상제동'], ['4)', 'DSD 작동'], ['5)', '주공기압력 저하 (MRPS 6.0~7.0㎏/㎠)'], ['6)', 'RSOS가 정상위치가 아닐 때'], ['7)', 'BVN1, BVN2, HCRN, ATCN, ATCPSN, ATSN1 회로차단기 차단'], ['8)', '열차분리 · 31선 32선 단선']] },
    { title: '6.4.2.4 EBCOS를 취급할 수 있는 경우', head: ['', '경우'], rows: [['(1)', 'DSD 불량으로 비상제동이 복귀되지 않을 때'], ['(2)', 'EBS1, 2 취급 후 정상으로 복귀되지 않을 때'], ['(3)', 'RSOS 조작 후 정상으로 복귀가 안 될 때'], ['(4)', '주공기압력이 MRPS 설정치 이하 (5㎏/㎠ 이하면 운행 중단)']] }],
});
})();
