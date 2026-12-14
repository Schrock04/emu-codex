/* =========================================================
   EMU CODEX 장면 8 — ATS 작동 방식 · 계전기 회로 (전기동차 구조 및 기능 7.2.1 ~ 7.2.5)
   조건(지상자 주파수 · 초기설정 · 15KS · ASOS · 차단기 · 고장)을 고르면
   수신기부 → 속도계전기(SR) → 운전논리부(Vp · Vt 비교) → 계전기논리부 → 안전 Loop · 표시부까지
   여자 · 무여자와 a · b접점 움직임을 설계도로 보여 줌
   ========================================================= */
(() => {
Object.assign(window.OVCTL, {
  ac: { scene: 'atsc', label: '조건', def: 'init', opts: [
    ['init', '기지 출발 (초기설정)'], ['g', '진행 · 감속 98kHz'], ['y', '주의 106kHz'], ['yy', '경계 114kHz'],
    ['r1', '정지 R1 122kHz'], ['r0', '정지 R0 130kHz'], ['k15', '15km/h 스위치'], ['asos', 'ASOS'],
    ['isl', '절연구간 68kHz'], ['fdr', '속도발전기 고장'], ['n1', 'ATSN1 차단'], ['n2', 'ATSN2 차단'], ['cos', 'ATSCOS 차단운전']] },
  sp: { scene: 'atsc', label: '열차 속도', def: 'ok', opts: [['ok', '지시속도 이하'], ['ov', '초과 (경보 3초)'], ['ack', '초과 → 3초 안 4단↑'], ['eb', '초과 → 3초 지남']] },
});
const V = (S, k) => S[k] || OVCTL[k].def;
const C = { y: '#ffcf5a', g: '#5fd38d', r: '#ff4d4d', b: '#7cc8ff', p: '#b08cff', o: '#ffa64d', w: '#e9eef3', s: '#8a939b', d: '#3a3f45' };
const st = (c, w = 1.6, x = '') => `style="fill:none;stroke:${c};stroke-width:${w}${x ? ';' + x : ''}"`;
const L = (x1, y1, x2, y2, c, w = 1.4, x) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(c, w, x)}/>`;
const R = (x, y, w, h, c, f = 'none', x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${f};stroke:${c};stroke-width:1.4${x2 ? ';' + x2 : ''}"/>`;
const CIR = (x, y, r, c, f = 'none', w = 1.4) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${f};stroke:${c};stroke-width:${w}"/>`;
const NOTE = (x, y, w, lines, title) => { let s = R(x, y, w, 30 + lines.length * 22, '#2a2e33', 'rgba(0,0,0,.85)'); if (title) s += T(x + 14, y + 22, title, 'lbl b'); lines.forEach((l, i) => s += T(x + 14, y + (title ? 48 : 24) + i * 22, l, 'tiny')); return s; };

// 교재 [표 7-2] 신호현시와 공진주파수 · 7.2.4 운전취급
const COND = {
  init: { n: '기지 출발 · 운전실 교환 — ATS 초기설정', pr: '45PR', f: 0, note: ['지상자가 없는 기지 · 종착역에서 제동핸들 투입(4단 이상 · 비상) → BVR1 → STR 여자 → 45PR 여자 → 45km/h 초기설정', '설정 순간 속도계 R0등이 잠시 켜지고 Alarm Bell이 울리지만, NSR · AESRR이 여자되면 소등 · 멈춤', '운행 중 제동핸들을 취거했다가 다시 투입해도 45km/h로 초기설정 → 다음 지상자를 지나며 그 신호로 바뀜'] },
  g: { n: '진행(G) · 감속(YG) 신호 — 98kHz', pr: 'FPR', f: 98, note: ['98kHz → 98kHz BPF(Free) → FPR 여자 → OSC 78kHz로 자기유지 → FSR 여자', '45km/h 기준 패턴이 나오지만 FSR이 AESRR을 계속 여자 → 45km/h를 넘어도 ATS 속도제한 없음', '진행 · 감속 구간은 ATS가 속도 감시를 못 하므로 선로 제한속도 이내 운전, 감속 신호면 다음 주의 신호에 대비 (감속 규정속도 65 이하)'] },
  y: { n: '주의(Y) 신호 — 106kHz · 45km/h', pr: '45PR', f: 106, note: ['106kHz → 45PR 여자 (OSC로 유지) → 45SR → 45km/h 패턴 → AESR · AESRR1·2 · AEmR 여자', '초과: 즉시 Alarm Bell + 속도계 45등, 3TR이 3초 동안 AEmR 유지 → 3초 안에 제동핸들 4단 이상(ABR 여자)이면 비상제동 없음', '3초 안에 4단 이상 안 하면 3TR · ABR 무여자 → AEmR 무여자 → ATSEBR 여자 → 비상제동'] },
  yy: { n: '경계(YY) 신호 — 114kHz · 25km/h', pr: '25PR', f: 114, note: ['114kHz → 25PR 여자 (OSC로 유지) → 25SR → 25km/h 패턴 → AESR · AESRR1·2 · AEmR 여자', '초과: 즉시 Alarm Bell + 속도계 25등, 3초 안에 제동핸들 4단 이상 → 25km/h 이하가 되면 경보 · 표시등 소멸 → 완해', '3초가 지나도록 확인제동이 없으면 비상제동 (복귀: 비상 위치 → 완전 정차 → 7단)'] },
  r1: { n: '허용정지(R1) 구간 위반 진입 — 122kHz', pr: '0PR', f: 122, note: ['122kHz → 0PR 여자 → 0SR · NSR1 · NSRR1 여자, 하지만 운전논리부에 신호 입력이 없어 Vp가 안 나옴 → AESR 강제 무여자', 'AESRR1·2 무여자 → AEmR 무여자 → ATSEBR 여자 → 즉시 비상제동, Alarm Bell + 속도계 R1등 (정지해도 계속)', '복귀: 제동핸들 비상 → 7단 → 15km/h 스위치 취급. 신호기 고장 · 대용폐색이면 15KS 또는 관제 승인 후 ATS 차단 운전'] },
  r0: { n: '절대정지(R0) 구간 위반 진입 — 130kHz', pr: '', f: 130, note: ['130kHz BPF가 없어 어떤 PR도 여자 못 함 → NSR1 · NSRR1 무여자 → AEmR 무여자 → ATSEBR 여자 → 즉시 비상제동', 'Vp가 없어 AESR · AESRR1·2도 무여자, Alarm Bell + 속도계 R0등 (정지해도 계속)', '장내 · 출발 · 반자동 폐색 · 입환신호기, R1 다음 폐색신호기의 정지 신호. 복귀: 비상 → 7단 → 관제 승인 후 ASOS'] },
  k15: { n: '15km/h 스위치(15KS) 취급 운전', pr: '', f: 0, note: ['R1 신호기 외방에 일단 정차 → 관제에 선행열차 확인 → 제동핸들 4단 이상 → 15KS를 15km/h가 설정될 때까지 누름', '누르면 Alarm Bell → 설정되면 Chime Bell로 바뀌고 속도계 R0등 → 15등 (MBR이 이전 기억 차단, 15km/h 패턴)', 'Chime과 함께 주의 운전, 15km/h를 넘으면 3초 유예 없이 즉시 비상제동'] },
  asos: { n: 'ASOS(ATS 특수운전 스위치) 취급 운전', pr: '', f: 0, note: ['정지신호기 외방에 일단 정차 → 제동핸들 4단 이상 → 관제 승인 → ASOS 누름 (Bell · R0등 → 계속 누르면 멈춤 · 소등 → 45등 · ASO등)', 'R0 구간을 1회만 통과, 45km/h를 넘으면 즉시 비상제동. 관제 승인을 못 받으면 짧은 기적을 울리며 일어서서 15km/h 이하 주의 운전', '취급할 때: 수신호 · 유도신호 / 입환신호기 정지 넘어 / R0 자동폐색 넘어 운전 · 넘어 정지 / 지상장치 고장 / 지상자 있는 입환표지 개통구간 / 구내폐색 정지 넘어'] },
  isl: { n: '절연구간 검지 — 68kHz', pr: 'FPR', f: 68, note: ['ATS 차상장치가 절연구간 검지 주파수 68kHz를 받으면 DSSR을 50초간 여자 → 절연구간 예고 방송', '지시속도: 교-직 절연구간 60km/h 이하 · 교-교는 신호속도 (표 7-2)', '68kHz는 속도 신호가 아니라서 지금 기억된 신호(여기서는 진행 FPR)는 그대로'] },
  fdr: { n: '속도발전기(SG) 고장 — 고장검지기 FDR', pr: '45PR', f: 0, note: ['FDR(고장검지기): 차축 속도발전기 · ATS 장치의 단선 · 고장 검지', '속도발전기가 고장이면 ATS 기능이 쓸모없으므로 AEmR을 무여자 → 비상제동', '단, 진행 신호(FSR 여자)일 때는 제외. 참고: 정지검지기 SDR은 5km/h 이하에서 여자'] },
  n1: { n: 'ATSN1(ATS 전원 공급 차단기) 차단', pr: '45PR', f: 0, note: ['ATSN1: 402선 → Line Filter → DC24V · 5V (24P · 5P) → 수신기부 · 운전논리부 · 계전기 회로 전원', '차단하면 모든 계전기 무여자 → AEmR 무여자 → ATSN2로 ATSEBR 여자 → 비상제동, Alarm Bell, 속도계 R0등은 잠시 켜졌다 꺼짐', '[표 7-3] ATSN1 차단 시 비상제동 체결 · 복귀 불능 시 ATSCOS 취급'] },
  n2: { n: 'ATSN2(ATS 비상제동 · 표시부) 차단', pr: '', f: 130, note: ['ATSN2: 402선 → AEmR(b) → ATSEBR 여자 전원 + 경보음 · 표시등 전원', 'R0 위반으로 비상제동이 걸렸어도 ATSN2를 끄면 ATSEBR이 강제로 무여자 → ATS 비상제동 완해', 'ATS 비상제동 기능이 없어짐 → ATS OFF등 점등, Alarm Bell도 꺼짐 (속도계 ATS 표시부는 동작) → 신호 확인 · 주의 운전'] },
  cos: { n: 'ATSCOS(ATS 차단 스위치) 차단운전', pr: '', f: 130, note: ['ATS 차상장치 고장 · ATS 비상제동 완해 불능 · 대용폐색 때 관제 승인 후 ATSCOS 취급', 'ATSEBR(b)가 열린 비상제동 안전 Loop를 ATSCOS가 병렬로 By-Pass → EMR · EBV 여자 → 비상제동 완해', 'ATS 수신에 따른 경보음은 계속 → 이때 ATSN2를 차단하면 경보음이 멈춤'] },
};
const ORDER = Object.keys(COND);

// ---------- 계전기 상태 (교재 회로 순서대로 계산) ----------
function solve(S) {
  const ac = V(S, 'ac'), c = COND[ac], sp = V(S, 'sp');
  const n1 = ac !== 'n1', n2 = ac !== 'n2', E = { ATSN1: n1, ATSN2: n2, MCN: true, HCR: true, BVN1: true, ATSCOS: ac === 'cos', P24: n1 };
  E.STR = ac === 'init'; E['15KR'] = n1 && ac === 'k15'; E.ASOR = n1 && ac === 'asos'; E.MBR = ac === 'k15' || ac === 'asos';
  ['FPR', '45PR', '25PR', '0PR'].forEach(p => E[p] = n1 && c.pr === p);
  E.FSR = E.FPR; E['45SR'] = E['45PR']; E['25SR'] = E['25PR']; E['0SR'] = E['0PR'];
  E.NSR1 = n1 && !!(E.FPR || E['45PR'] || E['25PR'] || E['0PR'] || E['15KR'] || E.ASOR);
  const vp = !n1 ? null : (E.FSR || E['45SR'] || E.ASOR) ? 45 : E['25SR'] ? 25 : E['15KR'] ? 15 : null;
  const useSp = vp !== null && !['fdr', 'n1', 'isl'].includes(ac);
  const over = useSp && sp !== 'ok';
  const vt = ac === 'init' ? 0 : vp === null ? 30 : over ? vp + (ac === 'g' ? 25 : 8) : Math.max(5, vp - 12);
  E.SG = ac !== 'fdr'; E.AESR = n1 && vp !== null && vt < vp && E.SG;
  E.AESRR = n1 && (E.AESR || E.FSR);
  E['3TR'] = n1 && !E.AESRR && !!(E['45SR'] || E['25SR']) && E.SG && sp !== 'eb';
  E.BVR4 = useSp && sp === 'ack'; E.ABR = n1 && E.BVR4 && E['3TR'];
  E.FDR = ac === 'fdr' && !E.FSR;                       // 고장 검지 → 접점 열림
  E.AEmR = n1 && E.NSR1 && !E.FDR && (E.AESRR || E['3TR'] || E.ABR);
  E.ATSEBR = n2 && !E.AEmR; E.EMR1 = !E.ATSEBR || E.ATSCOS; E.BMR = E.ATSEBR;
  E.DSSR = ac === 'isl';
  const lamp = { R0: n1 && !E.NSR1, R1: E['0SR'], 15: E['15KR'], 25: !E.AESRR && E['25SR'], 45: (!E.AESRR && E['45SR']) || E.ASOR, ASO: E.ASOR, ON: n1 && n2, OFF: !n2 };
  const bell = n2 && (!E.AESRR || !E.NSR1), chime = n2 && E['15KR'];
  const eb = !E.EMR1;
  return { E, vp, vt, over, useSp, lamp, bell, chime, eb, ac, sp, c };
}

// ---------- 설계도 그리기 (사다리 회로) ----------
const ONW = C.y, OFW = '#3a3f45', GAP = 14, BS = 30;
const wire = (x1, y1, x2, y2, live) => L(x1, y1, x2, y2, live ? ONW : OFW, live ? 2 : 1.3) + (live && (Math.abs(x2 - x1) + Math.abs(y2 - y1) > 6) ? `<path class="flow elec" d="M${x1} ${y1} L${x2} ${y2}"/>` : '');
// a접점: 여자되면 닫힘 / b접점: 여자되면 열림. 계전기가 여자된 접점은 움직이는 모습(ctm)으로 그림
function contact(x, y, it) {
  const e = !!it.e, closed = it.k === 'a' ? e : it.k === 'b' ? !e : !!it.on, w = 52;
  const by = closed ? y : y - 11, mv = it.k === 'sw' ? '' : e ? (it.k === 'a' ? 'ctdn' : 'ctup') : '';
  let s = L(x, y, x + 14, y, closed ? ONW : C.s, 1.3) + L(x + 38, y, x + w, y, closed ? ONW : C.s, 1.3);
  s += L(x + 14, y - 7, x + 14, y + 7, C.s, 2) + L(x + 38, y - 7, x + 38, y + 7, C.s, 2);
  if (it.k === 'sw') s += `<path d="M${x + 14} ${y} L${x + 38} ${closed ? y : y - 14}" ${st(closed ? ONW : C.s, 2.4)}/>` + CIR(x + 14, y, 3, C.s, '#000');
  else s += `<line class="${mv}" x1="${x + 10}" y1="${by}" x2="${x + 42}" y2="${by}" ${st(closed ? ONW : C.w, 3)}/>`;
  if (it.k === 'b') s += L(x + 18, y + 9, x + 34, y - 13, C.s, 1);
  const lab = it.lab || it.n + (it.k === 'a' ? '(a)' : it.k === 'b' ? '(b)' : '');
  s += T(x + w / 2, y - 18, lab, 'tiny', 'middle', `style="fill:${it.k === 'sw' ? C.o : e ? C.g : C.s}"`);
  return s;
}
function coil(x, y, it) {
  const e = !!it.e;
  return `<path d="M${x} ${y} h6 m28 0 h6" ${st(e ? ONW : OFW, 1.4)}/>` + CIR(x + 20, y, 13, e ? C.g : C.s, e ? 'rgba(95,211,141,.25)' : '#0b0d0f', 1.8) +
    `<path d="M${x + 12} ${y + 4} q4 -10 8 0 q4 -10 8 0" ${st(e ? C.g : C.s, 1.2)}/>` +
    T(x + 20, y - 19, it.lab || it.n, 'tiny', 'middle', `style="fill:${e ? C.g : C.w}"`) + T(x + 44, y - 6, e ? '여자' : '무여자', 'tiny', 'start', `style="fill:${e ? C.g : C.r};font-size:10px"`);
}
function any(x, y, it) { // 여러 접점 중 하나 (a)
  const on = it.list.some(([, e]) => e);
  let s = R(x, y - 14, it.w, 28, on ? ONW : C.s, on ? 'rgba(255,207,90,.08)' : 'none') + T(x + it.w / 2, y - 18, it.lab, 'tiny', 'middle', `style="fill:${C.s}"`);
  s += T(x + 6, y + 5, it.list.map(([n, e]) => `<tspan style="fill:${e ? C.g : '#5b636b'}">${n}</tspan>`).join(' '), 'tiny');
  return s;
}
const W = it => it.par ? Math.max(...it.par.map(b => b.reduce((s, e) => s + W(e) + GAP, -GAP))) : it.k === 'coil' ? 40 : it.k === 'any' ? it.w : it.k === 'blk' ? it.w : 52;
const cond = it => it.par ? it.par.some(b => b.every(cond)) : it.k === 'coil' || it.k === 'blk' ? true : it.k === 'any' ? it.list.some(([, e]) => e) : it.k === 'a' ? !!it.e : it.k === 'b' ? !it.e : !!it.on;
function series(items, x, y, live) {
  let h = '', cx = x;
  items.forEach((it, i) => {
    if (it.par) {
      const w = W(it); let out = false;
      it.par.forEach((br, j) => { const by = y + j * BS; const r = series(br, x2(cx), by, live); h += r.h + wire(r.x, by, cx + w, by, r.live); out = out || r.live; });
      const last = y + (it.par.length - 1) * BS; h += wire(cx, y, cx, last, live) + wire(cx + w, y, cx + w, last, out);
      live = out;
    } else if (it.k === 'coil') h += coil(cx, y, it);
    else if (it.k === 'any') h += any(cx, y, it), live = live && cond(it);
    else if (it.k === 'blk') h += it.draw(cx, y, live);
    else h += contact(cx, y, it), live = live && cond(it);
    cx += W(it);
    if (i < items.length - 1) { h += wire(cx, y, cx + GAP, y, live); cx += GAP; }
  });
  return { h, x: cx, live };
}
const x2 = x => x;
// 한 줄(rung): 왼쪽 모선 → 접점들 → 코일 → 오른쪽 귀선
function rung(xl, y, xr, items, coilIt, live0 = true) {
  const r = series(items, xl + 16, y, live0);
  let h = wire(xl, y, xl + 16, y, live0) + r.h;
  const cx = xr - 92; h += wire(r.x, y, cx, y, r.live) + coil(cx, y, coilIt) + wire(cx + 40, y, xr, y, coilIt.e && r.live);
  return h;
}

function draw(S) {
  const Z = solve(S), { E, lamp } = Z, c = Z.c;
  const A = n => ({ k: 'a', n, e: E[n] }), B = n => ({ k: 'b', n, e: E[n] }), SW = (n, on, lab) => ({ k: 'sw', n, on, lab: lab || n }), CL = (n, lab) => ({ k: 'coil', n, e: E[n], lab });
  let h = T(24, 30, 'ATS 차상장치 동작 회로 (설계도) — 전기동차 구조 및 기능 7.2 · 그림 7-9 · 7-12 · 7-21 · 7-28 기준으로 단순화', 'ttl');
  h += T(1576, 30, c.n, 'lbl b', 'end', `style="fill:${Z.eb ? C.r : C.y}"`);

  // ===== ① 수신기부 =====
  let rx = R(16, 44, 552, 366, '#2a2e33', 'rgba(255,255,255,.015)') + T(28, 64, '① 수신기부 (Receiver)', 'lbl b');
  const f = c.f, rows = [['Ref', 78, ''], ['Free', 98, 'FPR'], ['Y', 106, '45PR'], ['YY', 114, '25PR'], ['R1', 122, '0PR'], ['R0', 130, null]];
  const hit = rows.findIndex(r => r[1] === f);
  // 지상자 · 차상자
  rx += R(24, 86, 140, 44, f ? C.y : C.s, f ? 'rgba(255,207,90,.1)' : 'none') + T(94, 104, '지상자 (LC 공진)', 'tiny', 'middle') + T(94, 122, f ? f + 'kHz' : '없음', 'tiny', 'middle', `style="fill:${f ? C.y : C.s}"`);
  rx += R(24, 168, 140, 40, C.b, 'rgba(124,200,255,.06)') + T(94, 186, '차상자 (1·2차 코일)', 'tiny', 'middle') + T(94, 202, '편차 좌우70·상하90~260', 'tiny dim', 'middle');
  rx += L(94, 130, 94, 168, f ? C.y : C.d, 1, 'stroke-dasharray:3 4') + (f ? T(102, 152, '자기 결합', 'tiny', 'start', `style="fill:${C.y}"`) : '');
  const oscLive = E.P24;
  rx += wire(164, 188, 186, 188, oscLive) + R(186, 168, 74, 40, oscLive ? C.y : C.s, '#0b0d0f') + T(223, 186, 'OSC', 'tiny', 'middle') + T(223, 202, f && f !== 78 ? f + 'k로 변주' : '78kHz', 'tiny', 'middle', `style="fill:${C.y}"`);
  rx += wire(260, 188, 282, 188, oscLive);
  const ry = i => 88 + i * 46;
  rx += wire(282, ry(0), 282, ry(5), oscLive);
  rows.forEach(([n, fr, pr], i) => {
    const y = ry(i), act = i === hit && fr !== 130, none = pr === null;
    rx += wire(282, y, 306, y, oscLive && !none);
    rx += R(306, y - 16, 104, 32, none ? '#5b636b' : act ? C.y : C.s, act ? 'rgba(255,207,90,.15)' : '#0b0d0f', none ? 'stroke-dasharray:4 4' : '') + T(358, y - 2, none ? '130kHz BPF' : 'BPF(' + n + ')', 'tiny', 'middle') + T(358, y + 12, none ? '없음 → PR 없음' : fr + 'kHz', 'tiny', 'middle', `style="fill:${none ? C.r : C.s}"`);
    if (pr) {
      const e = E[pr];
      rx += wire(410, y, 470, y, e) + coil(470, y, { n: pr, e });
      if (e) rx += `<path d="M490 ${y + 13} v12 h-62 V${ry(0)} " ${st(C.g, 1, 'stroke-dasharray:3 3')}/>`;
    } else if (n === 'Ref') rx += wire(410, y, 428, y, oscLive) + T(436, y + 4, '78kHz → PR 자기유지 전원', 'tiny', 'start', `style="fill:${C.g}"`);
  });
  // STR · MBR · 15KS · ASOS
  rx += R(24, 248, 140, 40, E.STR ? C.g : C.s, E.STR ? 'rgba(95,211,141,.12)' : 'none') + T(94, 266, 'STR 출발계전기', 'tiny', 'middle') + T(94, 282, '핸들 투입 → 45PR', 'tiny dim', 'middle');
  if (E.STR) rx += `<path d="M164 268 H190 V${ry(2) + 22} H476" ${st(C.g, 1.4, 'stroke-dasharray:5 4')}/>` + `<path class="flow regen" d="M164 268 H190 V${ry(2) + 22} H476"/>`;
  rx += R(24, 308, 140, 40, E.MBR ? C.o : C.s, E.MBR ? 'rgba(255,166,77,.12)' : 'none') + T(94, 326, 'MBR 기억차단', 'tiny', 'middle') + T(94, 342, '15KS · ASOS 때', 'tiny dim', 'middle');
  rx += T(30, 372, 'PR(출력계전기): BPF를 지난 주파수로 여자 → OSC 78kHz로 자기유지', 'tiny dim') + T(30, 394, '지상자를 지나면 이전 PR은 무여자, 새 PR만 여자 (R0는 여자될 PR이 없음)', 'tiny dim');
  h += PART('arx', 'a_rx', rx);

  // ===== ② 속도계전기 SR · 운전논리부 =====
  let sr = R(580, 44, 440, 366, '#2a2e33', 'rgba(255,255,255,.015)') + T(592, 64, '② 속도계전기 SR · ③ 운전논리부', 'lbl b');
  const xl = 594, xr = 1008, p24 = E.P24;
  sr += wire(xl, 92, xl, 262, p24) + T(xl - 2, 84, '24P', 'tiny', 'start', `style="fill:${p24 ? C.y : C.s}"`) + L(xr, 92, xr, 262, C.s, 1);
  [['FPR', 'FSR'], ['45PR', '45SR'], ['25PR', '25SR'], ['0PR', '0SR']].forEach(([p, s2], i) => sr += rung(xl, 106 + i * 40, xr, [A(p)], CL(s2), p24));
  sr += rung(xl, 262, xr, [{ k: 'any', lab: 'PR · 15KR · ASOR 중 하나(a)', w: 250, list: [['FPR', E.FPR], ['45PR', E['45PR']], ['25PR', E['25PR']], ['0PR', E['0PR']], ['15KR', E['15KR']], ['ASOR', E.ASOR]] }], CL('NSR1', 'NSR1·NSRR1'), p24);
  // 운전논리부
  const vpT = Z.vp === null ? '없음' : Z.vp + 'km/h';
  sr += R(594, 314, 150, 34, Z.vp === null ? C.r : C.b, '#0b0d0f') + T(669, 330, '기준 Pattern 발생', 'tiny', 'middle') + T(669, 344, 'Vp = ' + vpT, 'tiny', 'middle', `style="fill:${Z.vp === null ? C.r : C.b}"`);
  sr += R(594, 358, 150, 34, E.SG ? C.s : C.r, '#0b0d0f', E.SG ? '' : 'stroke-dasharray:4 3') + T(669, 374, E.SG ? 'SG → 파형정형회로' : 'SG 고장 (FDR 검지)', 'tiny', 'middle', `style="fill:${E.SG ? C.w : C.r}"`) + T(669, 388, 'Vt = ' + (E.SG ? Z.vt + 'km/h' : '?'), 'tiny', 'middle');
  sr += L(744, 331, 790, 350, C.s, 1) + L(744, 375, 790, 360, C.s, 1);
  sr += R(790, 330, 108, 42, E.AESR ? C.g : C.r, '#0b0d0f') + T(844, 348, '속도비교기', 'tiny', 'middle') + T(844, 364, E.AESR ? 'Vp > Vt' : Z.vp === null ? 'Vp 없음' : 'Vt ≥ Vp', 'tiny', 'middle', `style="fill:${E.AESR ? C.g : C.r}"`);
  sr += wire(898, 351, 940, 351, E.AESR) + coil(940, 351, { n: 'AESR', e: E.AESR });
  sr += T(600, 304, '신호 → SRR → 패턴: Y·초기 45 · YY 25 · 15KS 15 · R1 없음', 'tiny dim');
  h += PART('asr', 'a_sr', sr);

  // ===== ④ 계전기논리부 (P100B) =====
  let rl = R(1032, 44, 552, 366, '#2a2e33', 'rgba(255,255,255,.015)') + T(1044, 64, '④ 계전기논리부 · ATSEBR', 'lbl b');
  const ql = 1046, qr = 1572;
  rl += wire(ql, 88, ql, 330, p24) + T(1570, 64, '모선 P100B', 'tiny', 'end', `style="fill:${p24 ? C.y : C.s}"`) + T(ql + 4, 80, '', 'tiny', 'start', `style="fill:${p24 ? C.y : C.s}"`) + L(qr, 84, qr, 392, C.s, 1);
  rl += rung(ql, 108, qr, [{ par: [[A('AESR')], [A('FSR')]] }], CL('AESRR', 'AESRR1·2'), p24);
  rl += rung(ql, 168, qr, [B('AESRR'), { k: 'any', lab: '45SR · 25SR(a)', w: 110, list: [['45SR', E['45SR']], ['25SR', E['25SR']]] }, SW('3초', Z.sp !== 'eb' || !Z.useSp, '3초 시한')], CL('3TR'), p24);
  rl += rung(ql, 226, qr, [{ par: [[A('3TR')], [A('ABR')]] }, SW('BVR4', E.BVR4, '핸들 4단↑')], CL('ABR'), p24);
  rl += rung(ql, 294, qr, [A('NSR1'), { k: 'b', n: 'FDR', e: E.FDR, lab: 'FDR(b)' }, { par: [[A('AESRR')], [A('3TR')], [A('ABR')]] }], CL('AEmR'), p24);
  rl += T(ql + 4, 384, '402', 'tiny', 'start', `style="fill:${C.y}"`) + rung(ql + 30, 392, qr, [SW('ATSN2', E.ATSN2), B('AEmR')], CL('ATSEBR'), true);
  h += PART('arl', 'a_rl', rl);

  // ===== ⑤ 전원 · 안전 Loop =====
  let pw = R(16, 420, 748, 186, '#2a2e33', 'rgba(255,255,255,.015)') + T(28, 440, '⑤ ATS 전원 · 비상제동 안전 Loop', 'lbl b');
  pw += T(30, 474, '103', 'tiny', 'start', `style="fill:${C.y}"`) + rung(60, 470, 760, [SW('MCN', true), SW('HCR', true), SW('ATSN1', E.ATSN1)], { k: 'coil', n: 'P24', e: E.P24, lab: 'P100A→24P·5P' }, true);
  pw += T(30, 562, '103', 'tiny', 'start', `style="fill:${C.y}"`);
  const loop = series([SW('BVN1', true), { par: [[B('ATSEBR')], [SW('ATSCOS', E.ATSCOS, 'ATSCOS 차단')]] }], 76, 558, true);
  pw += wire(60, 558, 76, 558, true) + loop.h + wire(loop.x, 558, 560, 558, loop.live) + coil(560, 558, { n: 'EMR1', e: E.EMR1, lab: 'EMR1' }) + wire(600, 558, 620, 558, E.EMR1);
  pw += T(626, 554, E.EMR1 ? 'EBV 여자 = 완해' : 'EBV 무여자', 'tiny', 'start', `style="fill:${E.EMR1 ? C.g : C.r}"`) + T(626, 572, E.EMR1 ? '' : '= 비상제동!', 'tiny', 'start', `style="fill:${C.r}"`);
  h += PART('apw', 'a_pw', pw);

  // ===== ⑥ 표시부 · 결과 =====
  let ds = R(776, 420, 808, 186, '#2a2e33', 'rgba(255,255,255,.015)') + T(788, 440, '⑥ 표시부 · 경보', 'lbl b');
  const cx0 = 870, cy0 = 520; ds += CIR(cx0, cy0, 66, C.s, '#0b0d0f') + T(cx0, cy0 + 4, 'ATS 속도계', 'tiny', 'middle') + T(cx0, cy0 + 22, Z.vt + 'km/h', 'tiny', 'middle', `style="fill:${C.b}"`);
  [['R0', -150], ['R1', -115], ['15', -80], ['25', -45], ['45', -10]].forEach(([k, a]) => { const r = a * Math.PI / 180, x = cx0 + Math.cos(r) * 48, y = cy0 + Math.sin(r) * 48 + 6, on = lamp[k]; ds += CIR(x, y, 9, C.r, on ? C.r : 'none', 1.2) + T(x, y + 4, k, 'tiny', 'middle', `style="fill:${on ? '#000' : C.s};font-size:9px"`); });
  const LP = (x, y, n, on, col) => CIR(x, y, 9, col, on ? col : 'none', 1.4) + T(x + 16, y + 4, n, 'tiny', 'start', `style="fill:${on ? col : C.s}"`);
  ds += LP(966, 470, 'ATS ON등', lamp.ON, C.g) + LP(966, 500, 'ATS OFF등', lamp.OFF, C.r) + LP(966, 530, 'ASO등', lamp.ASO, C.y) + LP(966, 560, 'DSSR 절연구간 예고 방송', E.DSSR, C.b);
  ds += `<g class="${Z.bell ? 'blinkL' : ''}">` + CIR(1150, 486, 14, C.r, Z.bell ? 'rgba(255,77,77,.4)' : 'none') + T(1150, 490, '🔔', 'tiny', 'middle') + `</g>` + T(1172, 490, Z.bell ? 'Alarm Bell 울림' : 'Alarm Bell', 'tiny', 'start', `style="fill:${Z.bell ? C.r : C.s}"`);
  ds += CIR(1150, 530, 14, C.y, Z.chime ? 'rgba(255,207,90,.4)' : 'none') + T(1150, 534, '♪', 'tiny', 'middle') + T(1172, 534, Z.chime ? 'Chime Bell (15km/h)' : 'Chime Bell', 'tiny', 'start', `style="fill:${Z.chime ? C.y : C.s}"`);
  const res = Z.eb ? ['비상제동 체결', C.r] : (E.ATSEBR && E.ATSCOS) ? ['ATSCOS로 비상제동 완해 (경보는 계속)', C.o] : !E.ATSN2 ? ['ATS 비상제동 기능 없음 · 주의 운전', C.o] : Z.bell ? (E['3TR'] ? (E.ABR ? '확인제동 중 → 감속하면 경보 소멸' : '경보 — 3초 안에 제동핸들 4단 이상!') : '경보') : E.FSR && Z.vt > 45 ? '정상 (진행: FSR이 AESRR 유지)' : '정상 운행';
  const rs = Array.isArray(res) ? res : [res, Z.bell ? C.y : C.g];
  ds += R(1330, 456, 240, 132, rs[1], rs[1] + '18') + T(1450, 482, '결과', 'tiny dim', 'middle');
  const words = rs[0].split(' '); let ln = '', lines = []; words.forEach(w => { if ((ln + ' ' + w).length > 14) { lines.push(ln); ln = w; } else ln = ln ? ln + ' ' + w : w; }); lines.push(ln);
  lines.forEach((t, i) => ds += T(1450, 512 + i * 22, t, 'lbl b', 'middle', `style="fill:${rs[1]}"`));
  h += PART('ads', 'a_ds', ds);

  h += NOTE(16, 618, 1568, c.note, c.n);
  return h;
}

SC.atsc = {
  cams: { full: [800, 380, 1600], rx: [292, 228, 600], sr: [800, 228, 480], rl: [1308, 228, 600], low: [800, 512, 1600] },
  sigx: S => V(S, 'ac') + V(S, 'sp'),
  build: S => draw(S),
};

/* ---------- 부품 · 계전기 설명 ---------- */
Object.assign(PARTS, {
  a_rx: { n: 'ATS 수신기부 (Receiver)', en: 'ATS Receiver', loc: 'ATS Box', d: '발진기(OSC) · 대역여과기(BPF) · 출력계전기(PR) · 3초 시한계전기(3TR) · 출발계전기(STR) · 기억차단계전기(MBR)로 구성. 차상자가 받은 지상자 공진주파수에 맞는 PR을 여자시킵니다.', f: [] },
  a_sr: { n: '속도계전기(SR) · 운전논리부', en: 'Speed Relay · Operating Logic', loc: 'ATS Box', d: 'PR 동작을 운전논리부로 전하는 SR(0SR · 25SR · 45SR · FSR, 하위 우선)과, 지시속도 Vp와 실제속도 Vt를 비교해 AESR을 여자 · 무여자시키는 운전논리부입니다.', f: [] },
  a_rl: { n: '계전기논리부 (P100B)', en: 'Relay Logic', loc: 'ATS Box', d: 'AESR → AESRR1·2 → AEmR 순으로 여자되어야 ATSEBR이 무여자, 즉 비상제동 안전 Loop가 이어집니다. 3TR · ABR이 3초 확인제동을 처리합니다.', f: [] },
  a_pw: { n: 'ATS 전원 · 비상제동 안전 Loop', en: 'ATS Power · Emergency Brake Loop', loc: '운전실 · 전 차량', d: '103선 → MCN → HCR → 402선 → ATSN1 → P100A → Line Filter → DC24V · 5V. 안전 Loop는 ATSEBR(b)가 열리면 EMR · EBV가 무여자 되어 전 차량 비상제동이 걸립니다.', f: [] },
  a_ds: { n: 'ATS 표시부 · 경보', en: 'ATS Indicator · Alarm', loc: '운전실', d: '속도계 안 R0 · R1 · 15 · 25 · 45등, ATS ON · OFF등, ASO등, Alarm Bell · Chime Bell.', f: [] },
  a_osc: { n: '발진기 (OSC)', en: 'Oscillator', loc: '수신기부', d: '차상자와 귀환 발진회로를 이뤄 평소 78kHz로 발진. 지상자 위에서는 지상자 공진주파수로 변주되고, 78kHz 출력은 BPF(Ref)를 거쳐 PR 자기유지 전원이 됩니다.', f: [] },
  a_bpf: { n: '대역여과기 (BPF)', en: 'Band Pass Filter', loc: '수신기부', d: '검지된 신호 주파수만 통과시켜 해당 PR을 여자. 이때 이전 신호의 PR은 무여자. 130kHz(R0) BPF는 없습니다.', f: [] },
  a_pr: { n: '출력계전기 (PR) — FPR · 45PR · 25PR · 0PR', en: 'Output Relay', loc: '수신기부', d: 'BPF를 통과한 주파수로 여자되고 OSC 출력으로 자기유지. 98kHz → FPR, 106kHz → 45PR, 114kHz → 25PR, 122kHz → 0PR.', f: [] },
  a_srr: { n: '속도계전기 (SR) — FSR · 45SR · 25SR · 0SR', en: 'Speed Relay', loc: '운전논리부 앞', d: 'PR(a)로 여자되어 기준 Pattern 발생부에 지시속도를 알려 줍니다. 하위 우선 회로.', f: [] },
  a_nsr: { n: '무신호 계전기 (NSR1 · NSRR1)', en: 'No Signal Relay', loc: 'ATS Box', d: '어떤 PR이든 여자되면 함께 여자. R0(130kHz)는 PR이 없어 무여자 → Alarm Bell · AEmR 무여자 → 즉시 비상제동.', f: [] },
  a_str: { n: '출발계전기 · 초기설정 계전기 (STR · STRR)', en: 'Start Relay', loc: '수신기부', d: '제동핸들 투입(4단 이상 · 비상) → BVR1 → STR 여자 → 45PR 여자로 45km/h 초기설정. STRR은 200ms 뒤 여자 = 초기설정 완료.', f: [] },
  a_mbr: { n: '기억차단 계전기 (MBR)', en: 'Memory Break Relay', loc: '수신기부', d: '15km/h 스위치(15KS) · 특수운전 스위치(ASOS)를 취급할 때 이전 신호 기억을 차단합니다.', f: [] },
  a_3tr: { n: '3초 시한계전기 (3TR)', en: '3 sec Time Relay', loc: '수신기부', d: '주의 · 경계 신호 제한속도를 넘으면 3초 동안 AEmR을 유지해 비상제동을 미룹니다. 3초 뒤 무여자.', f: [] },
  a_abr: { n: '확인제동 계전기 (ABR)', en: 'Acknowledge Brake Relay', loc: '계전기논리부', d: '3초 안에 제동핸들을 4단 이상 취급하면 여자되어 AEmR을 유지 → 비상제동 없음.', f: [] },
  a_aesr: { n: '속도초과 계전기 (AESR · AESRR1·2)', en: 'ATS Excess Speed Relay', loc: '운전논리부 · 계전기논리부', d: 'Vp > Vt이면 속도비교기 출력으로 AESR 여자 → AESRR1·2 여자. 초과하면 무여자 → AESRR1(b)로 Alarm Bell, AESRR2(b)로 45 · 25등.', f: [] },
  a_aemr: { n: 'ATS 비상제동 계전기 (AEmR)', en: 'ATS Emergency Brake Relay', loc: '계전기논리부', d: 'AESRR · 3TR · ABR 중 하나와 NSR1이 있어야 여자. 무여자 되면 AEmR(b)로 ATSEBR이 여자 → 비상제동.', f: [] },
  a_atsebr: { n: 'ATS 비상제동 계전기 (ATSEBR)', en: 'ATS Emergency Brake Relay', loc: '운전실', d: '402선 → ATSN2 → AEmR(b) → ATSEBR. 여자되면 ATSEBR(b)가 비상제동 안전 Loop를 끊어 EBV 무여자 → 비상제동.', f: [] },
  a_bmr: { n: '기억 계전기 (BMR)', en: 'Brake Memory Relay', loc: 'ATS Box', d: 'ATS 비상제동 때 계속 여자. 열차가 정차한 뒤 제동핸들을 비상 위치로 해야 무여자 → 그다음 7단 위치에서 비상제동 완해.', f: [] },
  a_fdr: { n: '고장검지기 (FDR) · 정지검지기 (SDR)', en: 'Fail Detector · Stop Detector', loc: '운전논리부', d: 'FDR: 속도발전기 · ATS 단선 · 고장 검지 → AEmR 무여자 → 비상제동 (진행 FSR 때는 제외). SDR: 5km/h 이하에서 여자.', f: [] },
  a_sg: { n: '속도발전기 (SG)', en: 'Speed Generator', loc: 'TC 전 대차 2 · 4차륜 차축', d: '차축 회전에 맞는 교류 주파수(Vt)를 만듭니다. 파형정형회로가 구형파로 바꿔 속도비교기로 보냅니다. 차륜경 보정 780~860mm.', f: [] },
  a_15ks: { n: '15km/h 스위치 (15KS · 15KR)', en: '15km/h Switch', loc: '운전실', d: 'R1 구간을 넘어 운전하거나 위반 진입했을 때 15km/h 이하 주의 운전용. 설정되면 Chime Bell · 15등, 15km/h를 넘으면 즉시 비상제동.', f: [] },
  a_asos: { n: 'ATS 특수운전 스위치 (ASOS · ASOR)', en: 'ATS Special Operation Switch', loc: '운전실', d: '관제 승인 후 R0 구간을 1회 통과하거나 R0 위반 비상제동을 완해. 45km/h 설정 · ASO등, 45km/h를 넘으면 즉시 비상제동.', f: [] },
  a_cos: { n: 'ATS 차단 스위치 (ATSCOS)', en: 'ATS Cut Out Switch', loc: '운전실', d: '관제 승인 후 취급. 안전 Loop의 ATS 비상 조건을 병렬로 By-Pass → 비상제동 완해. 경보음은 계속 (ATSN2 차단하면 멈춤).', f: [] },
  a_n1: { n: 'ATS 회로차단기 1 (ATSN1)', en: 'NFB for ATS 1', loc: 'ATS 함', d: 'ATS 전원 공급부 · 계전기부. 차단하면 Alarm Bell, R0등 잠시 점등, 비상제동 체결.', f: [] },
  a_n2: { n: 'ATS 회로차단기 2 (ATSN2)', en: 'NFB for ATS 2', loc: 'ATS 함', d: 'ATSEBR 여자 전원 + 경보 · 표시등 전원. 차단하면 ATS 비상제동 불능 · ATS OFF등.', f: [] },
  a_dssr: { n: '절연구간 예고 계전기 (DSSR)', en: '', loc: '운전실', d: 'ATS 차상장치가 68kHz를 받으면 50초간 여자 → 절연구간 예고 방송.', f: [] },
  a_emr: { n: '비상제동 안전 Loop (EMR · EBV)', en: 'Emergency Magnet Relay · Valve', loc: '전 차량', d: '안전 Loop가 이어져 있으면 EMR · EBV 여자 = 완해. ATS · ATC · EBS 등으로 Loop가 끊기면 무여자 = 비상제동.', f: [] },
  a_bvr: { n: '제동핸들 위치 계전기 (BVR)', en: 'Brake Valve Relay', loc: '운전실', d: '제동핸들 4단 이상 · 비상 위치에서 BVR1 · BVR2 여자. BVR1으로 STR 여자, 4단 이상 취급은 ABR(확인제동)로 이어짐.', f: [] },
});
window.GLOSS_EXTRA = [
  ['OSC', 'a_osc'], ['BPF', 'a_bpf'], ['FPR', 'a_pr'], ['45PR', 'a_pr'], ['25PR', 'a_pr'], ['0PR', 'a_pr'], ['PR', 'a_pr'],
  ['FSR', 'a_srr'], ['45SR', 'a_srr'], ['25SR', 'a_srr'], ['0SR', 'a_srr'], ['SR', 'a_srr'], ['SRR', 'a_srr'], ['NSR1', 'a_nsr'], ['NSRR1', 'a_nsr'],
  ['STR', 'a_str'], ['STRR', 'a_str'], ['MBR', 'a_mbr'], ['3TR', 'a_3tr'], ['ABR', 'a_abr'], ['AESR', 'a_aesr'], ['AESRR', 'a_aesr'], ['AESRR1', 'a_aesr'],
  ['AEmR', 'a_aemr'], ['ATSEBR', 'a_atsebr'], ['BMR', 'a_bmr'], ['FDR', 'a_fdr'], ['SDR', 'a_fdr'], ['SG', 'a_sg'], ['15KS', 'a_15ks'], ['15KR', 'a_15ks'],
  ['ASOS', 'a_asos'], ['ASOR', 'a_asos'], ['ATSCOS', 'a_cos'], ['ATSN1', 'a_n1'], ['ATSN2', 'a_n2'], ['DSSR', 'a_dssr'], ['EMR1', 'a_emr'], ['EBV', 'a_emr'], ['BVR4', 'a_bvr'], ['BVR1', 'a_bvr'],
];

/* ---------- 토픽 ---------- */
const st8 = (ac, sp, cap, cam, focus) => ({ set: { ac, sp }, cam, cap, at: focus[0] || 'arx', focus });
const atsT = { id: 'atsrun', tab: 'sig', ic: 'ATS', name: 'ATS 작동 방식 · 계전기 회로', scene: 'atsc', ctl: ['ov_ac', 'ov_sp'], pins: [], no3d: true,
  steps: [
    st8('init', 'ok', '<b>ATS 구성</b>: 지상장치(궤도회로 · 신호기 · 지상자)와 차상장치(차상자 · 속도발전기 · ATS Box). 아래 버튼으로 <b>조건</b>과 <b>열차 속도</b>를 바꾸면 계전기가 여자 · 무여자 되며 a · b접점이 움직입니다.', 'full', []),
    st8('init', 'ok', '<b>전원</b>: 제동핸들 투입 → 103선 → MCN → HCR → <b>402선</b> → ATSN1 → P100A → Line Filter → DC24V · 5V. ATSN1 · ATSN2가 모두 ON이면 <b>ATS ON등</b>.', 'low', ['apw', 'ads']),
    st8('init', 'ok', '<b>초기설정</b> (기지 출발 · 운전실 교환): 지상자가 없으니 핸들 투입 → BVR1 → <b>STR</b> → <b>45PR</b> 여자 → OSC 78kHz로 자기유지.', 'rx', ['arx']),
    st8('init', 'ok', '45PR(a) → <b>45SR</b> · NSR1 여자 → 45km/h 패턴(Vp). 정차 중(Vt 0)이라 <b>AESR</b> 여자.', 'sr', ['asr']),
    st8('init', 'ok', 'AESR → AESRR1·2 → <b>AEmR</b> 여자 → AEmR(b)가 열려 <b>ATSEBR 무여자</b> → 안전 Loop 연결 → 7단으로 비상제동 완해.', 'rl', ['arl', 'apw']),
    st8('g', 'ok', '<b>진행 · 감속 (98kHz)</b>: 98kHz BPF → <b>FPR</b> → FSR. 지상자를 지나면 이전 PR(45PR)은 무여자.', 'rx', ['arx', 'asr']),
    st8('g', 'ov', '진행에서 45km/h를 넘으면 AESR은 무여자지만 <b>FSR(a)</b>가 AESRR을 계속 여자 → ATS 속도제한 없음. 선로 제한속도는 기관사가 지킵니다.', 'rl', ['arl']),
    st8('y', 'ok', '<b>주의 (106kHz)</b>: 45PR → 45SR → 45km/h 패턴. 지시속도 이하면 AESR · AESRR · AEmR 여자 그대로.', 'full', ['arx', 'asr']),
    st8('y', 'ov', '45km/h <b>초과</b>: 속도비교기 → AESR 무여자 → AESRR1(b)로 <b>Alarm Bell</b>, AESRR2(b)로 <b>45등</b>. <b>3TR</b>이 3초 동안 AEmR을 붙잡습니다.', 'full', ['asr', 'arl', 'ads']),
    st8('y', 'ack', '3초 안에 <b>제동핸들 4단 이상</b> → <b>ABR</b> 여자 → AEmR 유지 → 비상제동 없음. 45km/h 이하가 되면 경보 · 45등 소멸 → 완해.', 'rl', ['arl']),
    st8('y', 'eb', '3초 동안 확인제동이 없으면 <b>3TR 무여자</b> · ABR도 못 여자 → <b>AEmR 무여자</b> → <b>ATSEBR 여자</b> → 안전 Loop 끊김 → <b>비상제동</b>. 복귀: 비상 위치 → 완전 정차(BMR 무여자) → 7단.', 'full', ['arl', 'apw']),
    st8('yy', 'ov', '<b>경계 (114kHz)</b>: 25PR → 25SR → 25km/h 패턴. 넘으면 Bell + <b>25등</b>, 처리는 주의 신호와 같습니다 (3초 확인제동).', 'full', ['arx', 'asr', 'arl', 'ads']),
    st8('r1', 'ok', '<b>R1 위반 (122kHz)</b>: 0PR → 0SR · NSR1 여자, 하지만 Vp가 없어 AESR <b>강제 무여자</b> → 3초 유예 없이 즉시 비상제동, <b>R1등</b>. 복귀는 비상 → 7단 → 15KS.', 'full', ['arx', 'asr', 'arl']),
    st8('k15', 'ok', '<b>15km/h 스위치</b>: 4단 이상에서 15KS를 누름 → MBR이 기억 차단 → 15km/h 패턴 · <b>Chime Bell</b> · 15등.', 'full', ['arx', 'asr', 'ads']),
    st8('k15', 'ov', '15km/h를 넘으면 3TR 없이 <b>즉시 비상제동</b>.', 'full', ['arl', 'apw']),
    st8('r0', 'ok', '<b>R0 위반 (130kHz)</b>: 130kHz BPF가 없어 PR이 하나도 없음 → <b>NSR1 무여자</b> → AEmR 무여자 → 즉시 비상제동, <b>R0등</b>.', 'full', ['arx', 'asr', 'arl']),
    st8('asos', 'ok', '<b>ASOS</b>: 관제 승인 후 누르면 45km/h 설정 · <b>ASO등</b> → R0 구간 1회 통과. 넘으면 즉시 비상제동.', 'full', ['arx', 'asr', 'ads']),
    st8('isl', 'ok', '<b>절연구간 (68kHz)</b>: DSSR 50초 여자 → 절연구간 예고 방송. 기억된 신호는 그대로.', 'low', ['ads']),
    st8('fdr', 'ok', '<b>속도발전기 고장</b>: FDR이 검지 → FDR(b) 열림 → AEmR 무여자 → 비상제동 (진행 FSR 때는 제외).', 'full', ['asr', 'arl']),
    st8('n1', 'ok', '<b>ATSN1 차단</b>: 24P가 없어 모든 ATS 계전기 무여자 → ATSN2 쪽 ATSEBR 여자 → <b>비상제동</b>.', 'full', ['apw', 'arl']),
    st8('n2', 'ok', '<b>ATSN2 차단</b>: ATSEBR 전원이 끊겨 ATS 비상제동 <b>완해</b> · ATS OFF등 · Bell 멈춤 (ATS 기능 없음 → 주의 운전).', 'full', ['arl', 'ads']),
    st8('cos', 'ok', '<b>ATSCOS 차단운전</b>: ATSEBR(b)로 끊긴 안전 Loop를 ATSCOS가 <b>By-Pass</b> → 완해. 경보는 계속 → ATSN2 차단으로 멈춤.', 'low', ['apw', 'ads']),
  ] };
const i = TOPICS.findIndex(t => t.id === 'safety');
TOPICS.splice(i < 0 ? TOPICS.length : i + 1, 0, atsT);
})();
