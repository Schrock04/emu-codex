/* =========================================================
   EMU CODEX 장면 23 — 구조및기능 6장 6.3 HRDA 제동 장치의 기능과 작용 (공기 그림)
   · a24 · a25 : 6.3.1 공기통과 공기관 (그림 6-24 · 6-25)
   · lv        : 6.3.2 높이조정밸브 (그림 6-26 ~ 6-29)
   · bou       : 6.3.4 제동 작용장치 BOU 전체 (그림 6-33 · 6-62 ~ 6-64 · 6-67 ~ 6-69 배치)
                 EOD · EPV · 응하중밸브 · EBV · D 복식역지 · 중계밸브 · Y절환 · CRV · 압력조정밸브 · PEC · S 복식역지
   · pcv       : 6.3.5 활주방지장치 · 압력제어밸브 (그림 6-53 ~ 6-55)
   · btu       : 6.3.8 제동중계장치 (그림 6-58 · 6-59)
   엔진은 scenes12.js (window.BKENG). 토픽은 scenes24.js 에서 교재 차례대로 등록.
   사용자 요청 2026-12-31.
   ========================================================= */
(() => {
const E = window.BKENG; if (!E) return;
const { FIG, C, INK, LINE, YEL, RED, GRN, clamp, T, PART, chk, arrowHead, MDEF, gfx, coilV, fatArrow, WALL, HOL, XF, grp, wl, chm, chmP, gapV, setT, setD, setH, setTx, ease, dia, coilZ, coilZP, follow, logEv, rv3Svg, rv3Paint, rv3Flow, dcvSvg, dcvPaint, ebvSvg, ebvPaint, prvSvg, prvPaint, epvSvg, epvPaint, bc3Svg, bc3Paint, bc3Tank, emvSvg, emvPaint, emvFlow, wire, wirePaint, brakeTick, blk, sigw, sigPaint, contact, contactPaint } = E;
const V = (S, k) => (S && S[k]) || OVCTL[k].def;
const BLU = '#7fb4ff';
const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
const lvTxt = (x, y, id, a = 'middle', c) => `<text id="${id}" x="${x}" y="${y}" class="bkS" text-anchor="${a}"${c ? ` style="fill:${c}"` : ''}></text>`;

/* ---------- 새 단면 부품 ---------- */
/* 응하중밸브 VLV (그림 6-39 ~ 6-41). 안쪽 260 × 230
   오른쪽 위 = 공기스프링 압력 검지부(압력실 1 · 2, 고무막판 ① ②) → 피스톤 → 상부레버(지지점 1) → 롤러 → 하부레버(지지점 2) → 배기밸브
   왼쪽 아래 = 압력 공급 · 배기밸브부(고무막판 ③ · 공급밸브 · 배기구). 공급공기 왼쪽 (0,212) · 비상제동밸브로 왼쪽 (0,165) · 배기구 위 (30,120) */
function vlvSvg(id, x, y, k) {
  let h = `<path d="M140 0 H260 V70 H140 Z" style="fill:${HOL}"/>` + chm(id + 'a1', 'M140 0 H260 V30 H140 Z', 'AR') + chm(id + 'a2', 'M140 35 H260 V65 H140 Z', 'AR') +
    wl('M140 0 H260 V70 H140 Z', 3) + `<path d="M140 31 H260 M140 34 H260 M140 66 H260" style="stroke:${BLU};stroke-width:2.4"/>` + gapV(260, 15, 12) + gapV(260, 50, 12) +
    T(150, 20, '①', { a: 'start', cls: 'bkS' }) + T(150, 56, '②', { a: 'start', cls: 'bkS' });
  h += `<path d="M0 120 H110 V230 H0 Z" style="fill:${HOL}"/>` + chm(id + 'o', 'M0 141 H110 V185 H0 Z', 'CP') + chm(id + 'm', 'M0 186 H110 V230 H0 Z', 'MR') +
    wl('M0 120 H110 V230 H0 Z M0 185 H42 M68 185 H110', 3) + `<path d="M25 120 H35" style="stroke:${HOL};stroke-width:6"/>` + gapV(0, 165, 12) + gapV(0, 212, 12) + T(112, 152, '③', { a: 'start', cls: 'bkS' });
  // 지지점 · 롤러 · 스프링 (고정)
  h += `<path d="M250 95 L242 108 H258 Z M10 113 L2 126 H18 Z" style="fill:#8a939b;stroke:${WALL};stroke-width:1.2"/><circle cx="130" cy="104" r="7" style="fill:url(#bkgS);stroke:${WALL};stroke-width:1.4"/><path d="M130 112 V128 M118 128 H142" style="stroke:#8a939b;stroke-width:2"/>`;
  h += `<g id="${id}s1"></g><g id="${id}s2"></g>`;
  h += `<g id="${id}ul"><path d="M116 95 H252" style="stroke:#d3d9de;stroke-width:5;stroke-linecap:round"/></g><g id="${id}pr"><path d="M200 70 V93" style="stroke:#d3d9de;stroke-width:6"/></g>`;
  h += `<g id="${id}ll"><path d="M8 113 H146" style="stroke:#d3d9de;stroke-width:5;stroke-linecap:round"/></g>`;
  h += `<path id="${id}d" style="fill:none;stroke:${BLU};stroke-width:3.4"/>`;
  h += `<g id="${id}st"><path d="M50 113 H60 V178 H50 Z" class="blk" style="fill:#9aa2a9;stroke:${WALL};stroke-width:1.2"/><path d="M53 140 V178" style="stroke:${HOL};stroke-width:3"/></g>`;
  h += `<g id="${id}sv">${gfx('M36 186 H74 V198 H36 Z', 'url(#bkgH)', { s: YEL, w: 1.8 })}</g><g id="${id}s3"></g>`;
  return PART('bk_vlv2', grp(x, y, k, h));
}
function vlvPaint(s, id, st, Pas, Po, Pm) {
  const u = ease(s, id + 'u', { up: 7, lap: 0, down: -7 }[st] ?? 0, 22), vy = Math.max(0, u), al = Math.atan2(u * 0.35, 45) * 57.3, dl = 120 * Math.tan(al / 57.3), au = -Math.atan2(dl, 120) * 57.3;
  setT(s, id + 'st', `translate(0 ${u.toFixed(1)})`); setT(s, id + 'sv', `translate(0 ${vy.toFixed(1)})`);
  setT(s, id + 'll', `rotate(${al.toFixed(2)} 10 113)`); setT(s, id + 'ul', `rotate(${au.toFixed(2)} 250 95)`); setT(s, id + 'pr', `translate(0 ${(50 * Math.tan(-au / 57.3)).toFixed(1)})`); setT(s, id + 'll2', `translate(0 ${u.toFixed(1)})`);
  setD(s, id + 'd', dia(0, 110, 140, u, 5, 55));
  setH(s, id + 's1', coilV(162, 182, 72, 93, 3, 3)); setH(s, id + 's2', coilV(222, 242, 98, 122, 3, 3)); setH(s, id + 's3', coilV(42, 68, 199 + vy, 229, 3, 3));
  chmP(s, id + 'a1', Pas, 6); chmP(s, id + 'a2', Pas, 6); chmP(s, id + 'o', Po, 5); chmP(s, id + 'm', Pm, 10);
}
/* Y절환밸브 (그림 6-48 · 6-49). 안쪽 150 × 190
   위 칸 = 중계밸브에서 (왼쪽 (0,25)) / 공급밸브 / 가운데 칸 = S 복식역지밸브(제동통) 쪽 (오른쪽 (150,75)) / 상부실 = 강제완해전자밸브에서 (왼쪽 (0,120)) / 고무막판 / 스프링실 · 배기구 (오른쪽 (150,170))
   평상: 아래 스프링이 막판 · 배기밸브를 밀어 올려 공급밸브를 열어 둠. CRV 여자: 상부실 압력이 막판을 내려 공급밸브가 닫히고 배기밸브 가운데로 제동통 공기가 배기 */
function yvSvg(id, x, y, k) {
  let h = `<rect x="0" y="0" width="150" height="190" style="fill:${HOL}"/>` + chm(id + 't', 'M0 0 H150 V50 H0 Z', 'CR') + chm(id + 'b', 'M0 51 H150 V100 H0 Z', 'BC') + chm(id + 'u', 'M0 104 H150 V140 H0 Z', 'MR') +
    wl('M0 0 H150 V190 H0 Z M0 50 H60 M90 50 H150 M0 102 H68 M82 102 H150', 3) + gapV(0, 25, 12) + gapV(150, 75, 12) + gapV(0, 120, 12) + gapV(150, 170, 14);
  h += `<g id="${id}s1"></g><g id="${id}s2"></g><path id="${id}d" style="fill:none;stroke:${BLU};stroke-width:3.4"/>`;
  h += `<g id="${id}st"><path d="M68 40 H82 V142 H68 Z" class="blk" style="fill:#9aa2a9;stroke:${WALL};stroke-width:1.2"/><path d="M75 44 V142" style="stroke:${HOL};stroke-width:4"/></g>`;
  h += `<g id="${id}sv">${gfx('M52 26 H98 V38 H52 Z', 'url(#bkgH)', { s: YEL, w: 1.8 })}</g>`;
  return PART('bk_yv', grp(x, y, k, h));
}
function yvPaint(s, id, on, Pt, Pb, Pu) {
  const u = ease(s, id + 'u', on ? 14 : 0, 28), vy = Math.min(12, u);
  setT(s, id + 'st', `translate(0 ${u.toFixed(1)})`); setT(s, id + 'sv', `translate(0 ${vy.toFixed(1)})`);
  setD(s, id + 'd', dia(0, 150, 141, u, 6, 75)); setH(s, id + 's1', coilV(62, 88, 2, 26 + vy, 3, 3)); setH(s, id + 's2', coilV(55, 95, 146 + u, 188, 3, 3.4));
  chmP(s, id + 't', Pt, 4); chmP(s, id + 'b', Pb, 4); chmP(s, id + 'u', Pu, 9);
}
const asIcon = (x, y, lab) => `<g style="fill:#2a2a18;stroke:${C.AR};stroke-width:1.8"><rect x="${x - 34}" y="${y - 13}" width="68" height="26" rx="13"/></g>` + T(x, y + 5, lab, { cls: 'bkS', st: `fill:${C.AR};font-weight:700` });
const mA = P => P < 0.05 ? 0 : Math.round(300 + (P - 1.56) / 0.0148);   // 표 6-9 : 300 → 1.56 · 500 → 4.52 · 700 → 7.48
const vlvOut = AS => clamp(2.6 + 0.4 * AS, 3.4, 4.8);                   // 응하중밸브 2차 압력 (이해용 값: 공차보증 · 만차한계 사이)
const LOAD = { emp: 2.5, mid: 4.0, full: 5.5, burst: 0 };

/* =========================================================
   bou — 제동 작용장치 (BOU) 한 차 (구동차: EOD 있음)
   ========================================================= */
{
  const EP = XF(90, 250, 0.6), EB = XF(360, 245, 0.75), VL = XF(520, 250, 0.75), Y = XF(470, 470, 0.65), PR = XF(1150, 470, 0.6);
  const RO = { mr: 'l', bc: 'r' }, R = rv3Flow(300, 470, 0.42, RO, { sup: 'rv', ex: 'rvx' }, { mr: 'SR', bc: 'R', up: 'R', ctl: 'D' }), L = R.L;
  const rvIn = L(28, 78), rvOut = L(282, 146), rvCtl = L(-2, 354), epIn = EP(33, 47), epOut = EP(152, 80);
  const ebOut = EB(-2, 57), ebIn = EB(102, 100), vlOut = VL(-2, 165), vlIn = VL(-2, 212), vlEx = VL(30, 118);
  const yIn = Y(-2, 25), yOut = Y(152, 75), yCr = Y(-2, 120), yEx = Y(152, 170);
  const CRV = [640, 470, 0.5], crA = XF(...CRV), crIn = crA(92, 20), crOut = crA(-2, 90);
  const prIn = PR(20, 44), prOut = PR(132, 74), prEx = PR(132, 146);
  const SRB = 432; // 공급공기 줄
  FIG.bou = {
    title: '그림 6-62 BOU (제동 작용장치) — 구동차 한 칸 · 교재 그림 배치를 따라 단면으로',
    legend: [['MR', '공급공기 (SR)'], ['BP', 'EPV 제어공기'], ['CP', '응하중 · 비상 공기'], ['CR', '중계밸브 출력'], ['BC', '제동통'], ['AR', '공기스프링'], ['SB', '제어공기통 (CR)']],
    nodes: { MR: { v: 60, p0: 9, c: 'MR', max: 10 }, SR: { v: 16, p0: 9, c: 'MR', max: 10 }, AS: { v: 6, p0: 4, c: 'AR', max: 6 }, V: { v: 1.5, p0: 4.2, c: 'CP', max: 5 }, P: { v: 0.3, p0: 0, c: 'BP', max: 5 }, E: { v: 0.3, p0: 0, c: 'CP', max: 5 }, D: { v: 0.3, p0: 0, c: 'BP', max: 5 }, R: { v: 0.4, p0: 0, c: 'CR', max: 5 }, B: { v: 2, p0: 0, c: 'BC', max: 5 }, Q: { v: 0.4, p0: 0, c: 'SB', max: 5 }, YU: { v: 0.2, p0: 0, c: 'MR', max: 10 }, C: { v: 3, p0: 5, c: 'SB', max: 7 } },
    edges: [
      { id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9 }, { id: 'srf', a: 'MR', b: 'SR', g: 2, chk: true },
      { id: 'asin', a: 'SRC', b: 'AS', g: 1.2, src: 4 }, { id: 'asx', a: 'AS', b: 'ATM', g: 1.2 },
      { id: 'vl', a: 'SR', b: 'V', g: 0.7, set: 4.2 }, { id: 'vlx', a: 'V', b: 'ATM', g: 0.6 },
      { id: 'epv', a: 'SR', b: 'P', g: 0.5, set: 0 }, { id: 'epx', a: 'P', b: 'ATM', g: 0.5 },
      { id: 'ebv', a: 'V', b: 'E', g: 0.6 }, { id: 'ebx', a: 'E', b: 'ATM', g: 0.5 },
      { id: 'dp', a: 'P', b: 'D', g: 0.8 }, { id: 'de', a: 'E', b: 'D', g: 0.8 },
      { id: 'rv', a: 'SR', b: 'R', g: 0.5 }, { id: 'rvx', a: 'R', b: 'ATM', g: 0.5 },
      { id: 'yp', a: 'R', b: 'B', g: 1.2 }, { id: 'sq', a: 'Q', b: 'B', g: 1.2 }, { id: 'yx', a: 'B', b: 'ATM', g: 0.7 },
      { id: 'qs', a: 'SRC', b: 'Q', g: 0.6, src: 4 }, { id: 'qx', a: 'Q', b: 'ATM', g: 0.6 },
      { id: 'crv', a: 'SR', b: 'YU', g: 0.8 }, { id: 'crx', a: 'YU', b: 'ATM', g: 0.8 },
      { id: 'prv', a: 'MR', b: 'C', g: 0.5, set: 5 }, { id: 'prx', a: 'C', b: 'ATM', g: 0.4 },
    ],
    pipes: [
      // 공급공기 (SR → EPV · VLV · RV · CRV)
      { pts: [[1100, 140], [1100, SRB], [40, SRB], [40, epIn[1]], epIn], c: 'MR', n: 'SR', e: [['epv', 1], ['rv', 1], ['vl', 1], ['crv', 1]], ref: 10, w: 8 },
      { pts: [[500, SRB], [500, vlIn[1]], vlIn], c: 'MR', n: 'SR', e: [['vl', 1]], ref: 10, w: 7 },
      { pts: [[290, SRB], [290, rvIn[1]], rvIn], c: 'MR', n: 'SR', e: [['rv', 1]], ref: 10, w: 7 },
      { pts: [[710, SRB], [710, crIn[1]], crIn], c: 'MR', n: 'SR', e: [['crv', 1]], ref: 10, w: 6 },
      { pts: [[1560, 118], [1420, 118]], c: 'MR', n: 'MR', e: [['srf', 1]], ref: 10, w: 8 },
      { pts: [[1560, 452], [1140, 452], [1140, prIn[1]], prIn], c: 'MR', n: 'MR', e: [['prv', 1]], ref: 10, w: 8 },
      // EPV → D 복식 → 중계밸브 제어실
      { pts: [epOut, [206, epOut[1]], [206, ebOut[1]], [229, ebOut[1]]], c: 'BP', n: 'P', e: [['epv', 1], ['epx', -1]], ref: 4, w: 7 },
      { pts: [[270, ebOut[1] + 26], [270, rvCtl[1]], rvCtl], c: 'BP', n: 'D', e: [['dp', 1], ['de', 1]], ref: 4, w: 7, hide: s => s.m.ds === 'E' },
      { pts: [[270, ebOut[1] + 26], [270, rvCtl[1]], rvCtl], c: 'CP', n: 'D', e: [['dp', 1], ['de', 1]], ref: 4, w: 7, invis: true, hide: s => s.m.ds !== 'E' },
      // 응하중밸브 → 용적공기통 · EBV → D
      { pts: [vlOut, [470, vlOut[1]], [470, ebIn[1]], ebIn], c: 'CP', n: 'V', e: [['vl', 1], ['vlx', -1], ['ebv', 1]], ref: 5, w: 7 },
      { pts: [[470, ebIn[1]], [470, 236]], c: 'CP', n: 'V', ref: 5, w: 7 },
      { pts: [ebOut, [311, ebOut[1]]], c: 'CP', n: 'E', e: [['ebv', 1], ['ebx', -1]], ref: 4, w: 7 },
      // 공기스프링 → 응하중밸브
      { pts: [[1410, VL(0, 15)[1]], VL(262, 15)], c: 'AR', n: 'AS', e: [['asin', 1], ['asx', -1]], ref: 6, w: 6 },
      { pts: [[1410, VL(0, 50)[1]], VL(262, 50)], c: 'AR', n: 'AS', ref: 6, w: 6 },
      // 중계밸브 → Y절환 → S 복식 → 제동통
      { pts: [rvOut, [432, rvOut[1]], [432, yIn[1]], yIn], c: 'CR', n: 'R', e: [['rv', 1], ['rvx', -1], ['yp', 1]], ref: 4, w: 7 },
      { pts: [yOut, [590, yOut[1]], [590, 640], [536, 640]], c: 'BC', n: 'B', e: [['yp', 1], ['yx', -1]], ref: 4, w: 7 },
      { pts: [[430, 640], [464, 640]], c: 'SB', n: 'Q', e: [['qs', 1], ['qx', -1], ['sq', 1]], ref: 4, w: 7 },
      { pts: [[500, 662], [500, 690], [610, 690], [610, 661.6], [626, 661.6]], c: 'BC', n: 'B', e: [['yp', 1], ['sq', 1], ['yx', -1]], ref: 4, w: 7 },
      // CRV → Y절환 상부실
      { pts: [crOut, [620, crOut[1]], [620, 612], [450, 612], [450, yCr[1]], yCr], c: 'MR', n: 'YU', e: [['crv', 1], ['crx', -1]], ref: 9, w: 6 },
      // 압력조정밸브 → 제어공기통
      { pts: [prOut, [1330, prOut[1]], [1330, 582]], c: 'SB', n: 'C', e: [['prv', 1], ['prx', -1]], ref: 6, w: 8 },
      // 안쪽 길 (보이지 않는 관)
      { pts: [EP(35, 47), EP(48, 58), EP(70, 62), EP(110, 78), EP(150, 80)], c: 'BP', e: [['epv', 1]], w: 5, invis: true },
      { pts: [EP(150, 80), EP(100, 76), EP(75, 66), EP(75, 138), EP(110, 132), EP(150, 130)], c: 'BP', e: [['epx', 1]], w: 5, invis: true },
      { pts: [EB(100, 100), EB(60, 98), EB(60, 76), EB(36, 66), EB(0, 57)], c: 'CP', e: [['ebv', 1]], w: 5, invis: true },
      { pts: [EB(0, 57), EB(38, 52), EB(40, 34), EB(42, -8)], c: 'CP', e: [['ebx', 1]], w: 5, invis: true },
      { pts: [VL(0, 212), VL(55, 205), VL(55, 180), VL(20, 165), VL(0, 165)], c: 'CP', e: [['vl', 1]], w: 5, invis: true },
      { pts: [VL(0, 165), VL(48, 160), VL(55, 132), VL(30, 126), VL(30, 112)], c: 'CP', e: [['vlx', 1]], w: 5, invis: true },
      { pts: [Y(0, 25), Y(75, 30), Y(75, 62), Y(150, 75)], c: 'CR', e: [['yp', 1]], w: 5, invis: true },
      { pts: [Y(150, 75), Y(76, 72), Y(76, 150), Y(120, 165), Y(150, 170)], c: 'BC', e: [['yx', 1]], w: 5, invis: true },
      { pts: [PR(20, 44), PR(38, 50), PR(38, 60), PR(100, 74), PR(132, 74)], c: 'SB', e: [['prv', 1]], w: 5, invis: true },
      { pts: [PR(132, 74), PR(70, 80), PR(65, 140), PR(100, 146), PR(132, 146)], c: 'SB', e: [['prx', 1]], w: 5, invis: true },
      { pts: [[229, ebOut[1]], [262, ebOut[1] + 4], [270, ebOut[1] + 26]], c: 'BP', e: [['dp', 1]], w: 5, invis: true },
      { pts: [[311, ebOut[1]], [278, ebOut[1] + 4], [270, ebOut[1] + 26]], c: 'CP', e: [['de', 1]], w: 5, invis: true },
      ...emvFlow(...CRV, [92, 20], [0, 90], 'crv', 1, 'MR', 'MR'),
      ...R.pipes,
    ],
    tanks: [
      { n: 'SR', box: [1245, 118, 350, 44], part: 'bk_sr', ref: 10 },
      { n: 'V', box: [470, 222, 64, 26], part: 'bk_vol', ref: 5 },
      { n: 'C', box: [1330, 605, 170, 46], part: 'bk_cr', ref: 6 },
      ...R.tanks, bc3Tank('B', 1, 626, 640, 0.45),
    ],
    puffs: [{ x: L(290, 232)[0], y: L(0, 232)[1], a: 0, e: [['rvx', 1]], c: 'CR' }, { x: EP(156, 130)[0], y: EP(0, 130)[1], a: 0, e: [['epx', 1]], c: 'BP' }, { x: EB(42, -12)[0], y: EB(0, -12)[1], a: -100, e: [['ebx', 1]], c: 'CP' },
      { x: vlEx[0], y: vlEx[1] - 6, a: -90, e: [['vlx', 1]], c: 'CP' }, { x: yEx[0] + 6, y: yEx[1], a: 0, e: [['yx', 1]], c: 'BC' }, { x: crA(45, 112)[0], y: crA(0, 112)[1], a: 90, e: [['crx', 1]], c: 'MR' }, { x: prEx[0] + 6, y: prEx[1], a: 0, e: [['prx', 1]], c: 'SB' }, { x: 430, y: 646, a: 160, e: [['qx', 1]], c: 'SB' }],
    vals: [['SR', 1245, 92], ['V', 506, 238, 'start'], ['P', 214, 312, 'start'], ['D', 262, 560, 'end'], ['R', 440, 548, 'start'], ['B', 700, 708], ['C', 1330, 640], ['AS', 1480, 320], ['E', 340, 276, 'end']],
    gauge: [['SR', '공급공기통'], ['AS', '공기스프링'], ['V', '응하중 공기'], ['P', 'EPV 출력'], ['D', '중계밸브 제어'], ['B', '제동통'], ['C', '제어공기통']],
    start(s) { s.m = { Pc: 0, E: 0, AT: 0, AM: 0, t5: 0, t35: 0 }; },
    setMode(s, md, first) {
      const P = s.P, m = s.m;
      if (md === 'stuck' && P.B < 1) { P.B = 2.6; P.R = 2.6; m.st1 = 14; }
      if (md === 'crhi') P.C = 6.4;
      if (md === 'crlo') P.C = 0.3;
      if (md !== 'cprs' && md !== 'stuck') { m.unrel = false; m.t5 = 0; }
      if (md !== 'short') { m.ebar = false; m.t35 = 0; }
      if (!first) logEv(s, ({ rel: '제동핸들 완해 → 27 · 28 · 29선 OFF', n2: '제동핸들 2단 → 28선 ON', n4: '제동핸들 4단 → 29선 ON', n7: '제동핸들 7단 → 27 · 28 · 29선 ON', emg: '비상제동 Loop 개방 → EBV 무여자', stuck: '완해 지령인데 제동통 압력이 남음 (중계밸브 배기 고장 가정)', cprs: '운전실 강제완해 스위치(CpRS) 취급 → CRV 여자', short: '7단 · 전기제동 없음 · EPV 출력 부족 (고장 가정)', scb: '보안제동 (ScBS) → S 복식역지밸브 보안 쪽', svcscb: '상용 7단 + 보안제동 동시 → 높은 쪽 압력', crlo: '제어공기통 압력 낮음 → 압력조정밸브 공급', crhi: '제어공기통 압력이 조정 압력보다 높음 → 압력조정밸브 배기' })[md] || md);
    },
    ctl(s, dt) {
      const m = s.m, P = s.P, S = window.__S, md = s.mode, ek = V(S, 'bkboue'), lk = V(S, 'bkboul');
      // 공기스프링 (하중)
      const asT = LOAD[lk] ?? 4; s.src.asin = asT; s.op.asin = P.AS < asT - 0.02; s.op.asx = P.AS > asT + 0.02;
      // 응하중밸브: 공기스프링 압력에 비례한 압력을 만들어 EBV에 대기
      const vt = lk === 'burst' ? vlvOut(2) : vlvOut(P.AS); m.vt = vt; s.set.vl = vt;
      const vs = m.vls = follow(s, 'vl', m.vls || 'lap', vt - P.V); s.op.vl = vs === 'up' && s.thr.vl; s.op.vlx = vs === 'down' && s.thr.vl;
      // EOD: 제동 지령 + 응하중 → 제동패턴, 전기제동 피드백과 비교 (일괄교차제어)
      const n = { rel: 0, n2: 2, n4: 4, n7: 7, svcscb: 7, short: 7 }[md] || 0, lf = clamp(P.AS / 4, 0.8, 1.2);
      m.n = n; m.Pc += clamp(n / 7 - m.Pc, -0.3 * dt, 0.3 * dt);
      const Eav = { ok: 2.4, weak: 0.6, none: 0 }[ek] ?? 0, need = 2 * m.Pc * lf, tE = Math.min(Eav, need);
      m.E += clamp(tE - m.E, -1.2 * dt, 0.35 * dt);
      const Dd = Math.max(0, need - m.E); m.AT = Math.min(Dd, m.Pc * lf); m.AM = clamp(Dd - m.AT, 0, m.Pc * lf);
      let tp = m.AM * 3.5 / 1.2; if (md === 'short') tp = Math.min(tp, 0.6);
      m.tp = tp; s.set.epv = tp;
      const es = m.eps = follow(s, 'ep', m.eps || 'lap', tp - P.P, null, 0.04); s.op.epv = es === 'up' && s.thr.ep; s.op.epx = es === 'down' && s.thr.ep;
      // PEC: 제동 불완해 (지령 없는데 5초 넘게 압력) · 제동력 부족 (7단 · 전기제동 없음 · 3.5초)
      if (n === 0 && md !== 'scb' && P.B > 0.5) m.t5 += dt; else m.t5 = 0;
      if (m.t5 > 5 && !m.unrel) { m.unrel = true; logEv(s, 'PEC: 제동 불완해 5초 → 모니터 "제동 불완해 발생"'); }
      if (n === 7 && m.E < 0.05 && P.B < 0.8 * (2 * lf) && md === 'short') m.t35 += dt; else if (md !== 'short') m.t35 = 0;
      if (m.t35 > 3.5 && !m.ebar) { m.ebar = true; logEv(s, 'PEC: 제동력 부족 3.5초 → EBAR 여자 → 이 차 EBV 무여자 (비상제동)'); }
      // EBV: 비상제동 Loop 여자 중엔 여자 (배기), 무여자 → 응하중 공기를 D 복식으로
      const ebOn = md !== 'emg' && !m.ebar; m.ebOn = ebOn; s.op.ebv = !ebOn; s.op.ebx = ebOn;
      // D 복식역지밸브: 높은 쪽
      if (P.P > P.E + 0.05) m.ds = 'P'; else if (P.E > P.P + 0.05) m.ds = 'E'; m.ds = m.ds || 'P';
      s.op.dp = m.ds === 'P'; s.op.de = m.ds === 'E';
      // 중계밸브
      const rs = m.rvs = follow(s, 'rv', m.rvs || 'lap', P.D - P.R); s.op.rv = rs === 'up' && s.thr.rv; s.op.rvx = rs === 'down' && s.thr.rv && md !== 'stuck' && md !== 'cprs';
      // 보안제동 · S 복식역지밸브
      const scb = md === 'scb' || md === 'svcscb'; s.op.qs = scb; s.op.qx = !scb;
      if (P.R > P.Q + 0.05) m.ss = 'R'; else if (P.Q > P.R + 0.05) m.ss = 'Q'; m.ss = m.ss || 'R';
      // CRV · Y절환
      const crOn = md === 'cprs'; m.crOn = crOn; s.op.crv = crOn; s.op.crx = !crOn; m.ysw = P.YU > 1.5;
      s.op.yp = m.ss === 'R' && !m.ysw; s.op.sq = m.ss === 'Q'; s.op.yx = m.ysw;
      // 압력조정밸브 (5.0)
      const ps = m.prs = follow(s, 'pr', m.prs || 'lap', 5 - P.C); s.op.prv = ps === 'up' && s.thr.pr; s.op.prx = ps === 'down' && s.thr.pr;
      s.op.comp = true; s.op.srf = true;
    },
    tick(s, dt) { brakeTick(s, dt, 1, s.P.B * 1.4); },
    svg() {
      let h = MDEF;
      [['27', 62], ['28', 80], ['29', 98], ['32 (EB2)', 116]].forEach(([nm, y], b) => { h += wire('L' + b, [[40, y], [1000, y]], b < 3 ? '#ffa64d' : '#ff8fc8') + T(34, y + 4, nm, { a: 'end', cls: 'bkS' }); });
      [300, 320, 340].forEach((x, b) => { h += `<circle cx="${x}" cy="${[62, 80, 98][b]}" r="3.5" style="fill:${INK}"/>` + wire('D' + b, [[x, [62, 80, 98][b]], [x, 135]], '#ffa64d'); });
      h += blk(40, 135, 170, 60, '견인제어장치 (TCU)', 'PRO · BP · FB · CR', 'bk_tcu') + blk(230, 135, 160, 80, '제동제어장치 (EOD)', '', 'bk_eod');
      h += T(310, 196, 'ⓐ + ⓑ = ⓒ', { cls: 'bkS', st: `fill:${RED}` }) + T(310, 211, 'if BP > FB ⇒ ⓕ', { cls: 'bkS', st: `fill:${RED}` });
      h += sigw('bp', [[230, 152], [212, 152]], RED, '', null) + sigw('fb', [[212, 170], [230, 170]], BLU, '', null) + T(221, 128, 'ⓒ ⓓ', { cls: 'bkS', st: `fill:${RED}` });
      h += sigw('as', [[1410, 182], [392, 182]], C.AR, 'ⓐ 응하중 신호 (AS1 · AS2 → 전기 신호)', [880, 176]);
      h += sigw('ef', [[236, 215], [236, 226], [66, 226], [66, 369], [144, 369]], '#ffa64d', '', null) + T(70, 220, 'ⓕ 전류 신호 (0~700mA)', { a: 'start', cls: 'bkS', st: 'fill:#ffa64d' }) + lvTxt(66, 398, 'bomA', 'start', '#ffa64d');
      // EBV 코일 ← 32선 (EBAR b접점)
      h += wire('eb', [[417, 116], [417, 145]], '#ff8fc8') + wire('eb2', [[417, 171], [417, 196]], '#ff8fc8') + `<circle cx="417" cy="116" r="3.5" style="fill:${INK}"/><g transform="rotate(90 417 158)">${contact('boEbar', 417, 158, '', '')}</g>` + T(428, 162, 'EBAR (b)', { a: 'start', cls: 'bkS' });
      h += epvSvg('boE', 90, 250, 0.6) + dcvSvg('boD', 270, ebOut[1], 0.7, 'BP', 'CP') + ebvSvg('boV', 360, 245, 0.75) + vlvSvg('boL', 520, 250, 0.75);
      h += PART('bk_rv2', rv3Svg('boR', 300, 470, 0.42, { ...RO, ctl: 'BP' })) + yvSvg('boY', 470, 470, 0.65) + PART('bk_crv', emvSvg('boC', ...CRV, 'MR', 'MR', [[90, 20], [0, 90]])) + dcvSvg('boS', 500, 640, 0.6, 'SB', 'BC') + bc3Svg('boB', 626, 640, 0.45) + prvSvg('boP', 1150, 470, 0.6);
      h += asIcon(1440, 261, 'AS1') + asIcon(1440, 288, 'AS2') + `<path d="M1520 261 H1478 M1520 288 H1478" style="stroke:${C.AR};stroke-width:2"/>` + T(1526, 266, 'AS1', { a: 'start', cls: 'bkS' }) + T(1526, 293, 'AS2', { a: 'start', cls: 'bkS' }) + T(1440, 246, '공기스프링 압력', { cls: 'bkS', st: `fill:${C.AR}` });
      h += PART('bk_chk', chk(1490, 118, 180, 1)) + T(1560, 108, 'MR관에서', { a: 'end', cls: 'bkS' }) + PART('bk_chk', chk(1480, 452, 180, 1)) + T(1560, 442, 'MR관에서', { a: 'end', cls: 'bkS' });
      // 이름
      h += T(135, 244, '전공변환밸브 (EPV)', { cls: 'bkS' }) + T(270, 262, 'D 복식역지밸브', { cls: 'bkS' }) + T(448, 196, '비상제동밸브 (EBV)', { a: 'start', cls: 'bkS' }) + T(470, 206, '', {}) + T(506, 216, '용적공기통', { a: 'start', cls: 'bkS' });
      h += T(670, 244, '응하중밸브 (VLV)', { cls: 'bkS' }) + T(364, 460, '중계밸브 (RV)', { cls: 'bkS' }) + T(520, 462, 'Y절환밸브', { cls: 'bkS' }) + T(663, 462, '강제완해전자밸브 (CRV)', { cls: 'bkS', st: 'transform:translate(0px,-28px)' });
      h += T(426, 690, 'S 복식역지밸브', { a: 'end', cls: 'bkS' }) + T(426, 660, '보안제동제어장치에서 →', { a: 'end', cls: 'bkS', st: `fill:${C.SB}` }) + T(735, 632, '제동통', { cls: 'bkS' }) + T(1140, 540, '압력조정밸브 (5.0)', { a: 'end', cls: 'bkS' }) + T(1330, 668, '제어공기통 (CR) 50ℓ', { cls: 'bkS' }) + T(1245, 165, '공급공기통 (SR) 165ℓ', { cls: 'bkS' });
      h += T(204, 412, '배기', { a: 'start', cls: 'bkS' }) + T(395, 192, '', {}) + T(590, 480, '', {});
      h += blk(800, 600, 220, 70, '공전전환기 (PEC)', '', 'bk_pec') + `<path d="M760 661 H800" style="fill:none;stroke:#b8c0c7;stroke-width:1.6;stroke-dasharray:5 4"/>` + lvTxt(910, 652, 'boPec1', 'middle') + lvTxt(910, 668, 'boPec2', 'middle');
      h += blk(1040, 600, 170, 70, '모니터', '', null) + lvTxt(1125, 652, 'boMon1', 'middle') + lvTxt(1125, 668, 'boMon2', 'middle') + `<path d="M1020 635 H1040" style="stroke:#b8c0c7;stroke-width:1.6;stroke-dasharray:5 4"/>`;
      // 일괄교차 막대
      h += `<g transform="translate(760 318)">${T(0, 0, '일괄교차제어 (구동차 + 부수차 1 유닛)', { a: 'start', cls: 'bkS', st: `fill:${YEL}` })}` +
        `${T(-6, 26, '제동패턴', { a: 'end', cls: 'bkS' })}<rect x="0" y="14" width="300" height="14" rx="3" style="fill:rgba(255,255,255,.04);stroke:#3a3f45"/><rect id="bopb" x="0" y="14" width="0" height="14" rx="3" style="fill:${RED};fill-opacity:.55"/>` +
        `${T(-6, 50, '전기 + 공기', { a: 'end', cls: 'bkS' })}<rect x="0" y="38" width="300" height="14" rx="3" style="fill:rgba(255,255,255,.04);stroke:#3a3f45"/><rect id="boeb" x="0" y="38" width="0" height="14" style="fill:${GRN};fill-opacity:.7"/><rect id="botb" x="0" y="38" width="0" height="14" style="fill:${C.BC};fill-opacity:.7"/><rect id="bomb" x="0" y="38" width="0" height="14" style="fill:${C.CP};fill-opacity:.8"/>` +
        `<g transform="translate(0 64)"><rect width="10" height="10" style="fill:${GRN}"/>${T(14, 9, '전기제동', { a: 'start', cls: 'bkS' })}<rect x="90" width="10" height="10" style="fill:${C.BC}"/>${T(104, 9, '부수차 공기', { a: 'start', cls: 'bkS' })}<rect x="196" width="10" height="10" style="fill:${C.CP}"/>${T(210, 9, '구동차 공기', { a: 'start', cls: 'bkS' })}</g>${lvTxt(0, 98, 'botx', 'start')}</g>`;
      h += lvTxt(760, 240, 'bonote', 'start', YEL);
      return h;
    },
    paint(s) {
      const m = s.m, P = s.P, e = s.el, n = m.n || 0;
      [0, 1, 2].forEach(b => { const on = !!((n >> b) & 1); wirePaint(s, 'L' + b, on); wirePaint(s, 'D' + b, on); });
      wirePaint(s, 'L3', m.ebOn); wirePaint(s, 'eb', m.ebOn); wirePaint(s, 'eb2', m.ebOn); contactPaint(s, 'boEbar', 417, 158, !!m.ebar);
      sigPaint(s, 'bp', m.Pc > 0.01); sigPaint(s, 'fb', m.E > 0.01); sigPaint(s, 'as', true); sigPaint(s, 'ef', m.tp > 0.01);
      setTx(s, 'bomA', m.tp > 0.01 ? `${mA(m.tp)} mA (표 6-9)` : '0 mA');
      epvPaint(s, 'boE', s.op.epv ? 'up' : s.op.epx ? 'down' : 'lap', P.SR, P.P, m.tp > 0.01);
      dcvPaint(s, 'boD', P.P, P.E, 4); ebvPaint(s, 'boV', m.ebOn, P.E, P.V);
      vlvPaint(s, 'boL', s.op.vl ? 'up' : s.op.vlx ? 'down' : 'lap', P.AS, P.V, P.SR);
      rv3Paint(s, 'boR', s.op.rv ? 'up' : s.op.rvx ? 'down' : 'lap', [P.SR, P.R, P.R, P.D]);
      yvPaint(s, 'boY', m.ysw, P.R, P.B, P.YU); emvPaint(s, 'boC', m.crOn, P.SR, P.YU, 10, 10);
      dcvPaint(s, 'boS', P.Q, P.R, 4); bc3Paint(s, 'boB', 1, P.B); prvPaint(s, 'boP', s.op.prv, P.MR, P.C);
      setTx(s, 'boPec1', `BC ${f1(P.B)} → 전류 신호`);
      setTx(s, 'boPec2', m.ebar ? '제동력 부족 → EBAR 여자' : m.unrel ? '제동 불완해 5초 넘음' : '이상 없음', m.ebar || m.unrel ? RED : GRN);
      setTx(s, 'boMon1', m.unrel ? '제동 불완해 발생' : m.ebar ? '제동력 부족' : '정상', m.unrel || m.ebar ? RED : GRN);
      setTx(s, 'boMon2', m.crOn ? 'CRLp 점등 (강제완해)' : '', YEL);
      const W = 125, set = (id, x, w) => { if (e[id]) { e[id].setAttribute('x', x.toFixed(1)); e[id].setAttribute('width', Math.max(0, w).toFixed(1)); } };
      set('bopb', 0, 2 * m.Pc * W * clamp(P.AS / 4, 0.8, 1.2)); set('boeb', 0, m.E * W); set('botb', m.E * W, m.AT * W); set('bomb', (m.E + m.AT) * W, m.AM * W);
      setTx(s, 'botx', m.Pc < 0.01 ? '제동 지령 없음' : m.AT + m.AM < 0.02 ? '전기제동이 제동패턴을 모두 부담 → 공기 제동 완해' : m.AM > 0.02 ? '전기제동 부족 → 부수차 · 구동차 공기로 보충 (ⓕ)' : '전기제동 부족분 → 부수차 공기부터');
      const md = s.mode, nt = { emg: 'EBV 무여자 → 응하중 공기(보라)가 D 복식 → 중계밸브 → 비상제동', stuck: '지령은 완해인데 제동통에 공기가 남아 있음', cprs: 'CRV 여자 → Y절환밸브 상부실 가압 → 제동통 공기 배기 (강제완해)', short: '제동력 부족을 PEC가 감지하면 그 차만 비상제동으로 보충', scb: '보안 쪽 압력이 높음 → S 복식역지밸브가 중계밸브 쪽을 막음', svcscb: '양쪽 다 가압 → 압력이 높은 쪽 공기가 제동통으로', crlo: '압력조정밸브: 2차 압력 < 5.0 → 공급 작용', crhi: '압력조정밸브: 2차 압력 > 5.0 → 배기 작용' }[md];
      setTx(s, 'bonote', nt || (n ? `제동핸들 ${n}단 : ${['27', '28', '29'].filter((_, b) => (n >> b) & 1).join(' · ')}선 ON` : '제동핸들 완해 : 27 · 28 · 29선 OFF'));
    },
  };
}

/* =========================================================
   a24 · a25 — 6.3.1 공기통과 공기관
   ========================================================= */
{
  const mk = tc => {
    const N = { MT: { v: 33, p0: 0, c: 'MR', max: 10 }, ML: { v: 6, p0: 0, c: 'MR', max: 10 }, SR: { v: 16.5, p0: 0, c: 'SR', max: 10 }, CR: { v: 5, p0: 0, c: 'CR', max: 7 }, SB: { v: 5, p0: 0, c: 'SB', max: 10 } };
    if (tc) N.CD = { v: 1, p0: 0, c: 'MR', max: 11 };
    const ed = [{ id: 'sr', a: 'ML', b: 'SR', g: 1, chk: true }, { id: 'pr', a: 'ML', b: 'CR', g: 0.5, set: 5 }, { id: 'sb', a: 'ML', b: 'SB', g: 0.7, chk: true }, { id: 'use', a: 'ML', b: 'ATM', g: 0.35 }, { id: 'mt', a: 'MT', b: 'ML', g: 3 }];
    if (tc) ed.push({ id: 'cm', a: 'SRC', b: 'CD', g: 4, src: 10.6 }, { id: 'cd', a: 'CD', b: 'MT', g: 3, chk: true }, { id: 'sv', a: 'MT', b: 'ATM', g: 3 });
    else ed.push({ id: 'mlin', a: 'SRC', b: 'ML', g: 3, src: 9 });
    const ML = 650, X = 420; // 주공기관 높이 · 세로 줄기
    const pipes = [
      { pts: [[40, ML], [1560, ML]], c: 'MR', n: 'ML', e: tc ? [['mt', 1]] : [['mlin', 1]], ref: 10, w: 9 },
      { pts: [[X, ML], [X, 150], [520, 150]], c: 'MR', n: 'ML', e: [['sr', 1]], ref: 10, w: 7 },
      { pts: [[520, 150], [610, 150]], c: 'SR', n: 'SR', e: [['sr', 1]], ref: 10, w: 7 },
      { pts: [[X, 330], [180, 330]], c: 'MR', n: 'ML', e: [['pr', 1]], ref: 10, w: 7 },
      { pts: [[120, 330], [70, 330], [70, 470], [145, 470]], c: 'CR', n: 'CR', e: [['pr', 1]], ref: 6, w: 7 },
      { pts: [[X, 470], [362, 470]], c: 'MR', n: 'ML', e: [['sb', 1]], ref: 10, w: 7 },
      { pts: [[338, 470], [335, 470]], c: 'SB', n: 'SB', e: [['sb', 1]], ref: 10, w: 7 },
      { pts: [[X, 250], [540, 250]], c: 'MR', n: 'ML', ref: 10, w: 6 },
      { pts: [[X, 600], [500, 600]], c: 'MR', n: 'ML', e: [['use', 1]], ref: 10, w: 6 },
      { pts: [[620, ML], [620, 560], [690, 560]], c: 'MR', n: 'ML', ref: 10, w: 6 },
    ];
    const tanks = [{ n: 'SR', box: [760, 150, 300, 56], part: 'bk_sr', ref: 10 }, { n: 'CR', box: [190, 470, 90, 50], part: 'bk_cr', ref: 6, sh: 'r' }, { n: 'SB', box: [290, 470, 90, 50], part: 'bk_scr', ref: 10, sh: 'r' }];
    const puffs = [{ x: 510, y: 600, a: 0, e: [['use', 1]], c: 'MR', sp: 40 }];
    if (tc) {
      pipes.push({ pts: [[1180, 600], [1180, 560], [1090, 560], [1090, 520]], c: 'MR', n: 'CD', e: [['cm', 1]], ref: 11, w: 7 },
        { pts: [[1090, 470], [1090, 430], [960, 430], [960, 410]], c: 'MR', n: 'CD', e: [['cm', 1]], ref: 11, w: 7 },
        { pts: [[960, 360], [960, 330], [900, 330]], c: 'MR', n: 'CD', e: [['cd', 1]], ref: 11, w: 7 },
        { pts: [[860, 330], [740, 330], [740, 372]], c: 'MR', n: 'MT', e: [['cd', 1]], ref: 10, w: 7 },
        { pts: [[660, 372], [660, 280], [1300, 280], [1300, 264]], c: 'MR', n: 'MT', e: [['sv', 1]], ref: 10, w: 6 },
        { pts: [[1240, 280], [1240, 210]], c: 'MR', n: 'MT', ref: 10, w: 4 },
        { pts: [[785, 410], [880, 410], [880, ML]], c: 'MR', n: 'MT', e: [['mt', 1]], ref: 10, w: 8 });
      tanks.push({ n: 'MT', box: [700, 400, 170, 56], part: 'bk_mr', ref: 10 });
      puffs.push({ x: 1300, y: 238, a: -90, e: [['sv', 1]], c: 'MR', sp: 70 });
    }
    return {
      title: tc ? '그림 6-24 TC차와 T1차의 공기배관' : '그림 6-25 T차와 M · M′차의 공기배관',
      legend: [['MR', '주공기'], ['SR', '공급공기통'], ['CR', '제어공기 (5㎏/㎠)'], ['SB', '보안제동공기통']],
      nodes: N, edges: ed, pipes, tanks, puffs,
      vals: [['ML', 1560, 640, 'end'], ['SR', 760, 126], ['CR', 190, 516], ['SB', 290, 516], ...(tc ? [['MT', 700, 422]] : [])],
      gauge: [...(tc ? [['MT', '주공기통 MR']] : []), ['ML', '주공기관'], ['SR', '공급공기통 SR'], ['CR', '제어공기통 CR'], ['SB', '보안제동공기통 SBR']],
      start(s) { s.m = { cm: false, svo: false }; if (!tc) Object.keys(s.P).forEach(k => { s.P[k] = 0; }); },
      setMode(s, md, first) {
        if (md === 'chg' && !first) Object.keys(s.P).forEach(k => { s.P[k] = 0; });
        if (!first) logEv(s, ({ chg: tc ? '빈 상태에서 공기압축기 기동 → 충기' : '주공기관으로 TC · T1차 공기가 들어옴 → 충기', use: '출입문 · 공기스프링 등이 공기를 씀', gov: '공기조압기 고장 (OFF 안 됨) 가정 → 안전밸브' })[md]);
      },
      ctl(s) {
        const m = s.m, P = s.P, md = s.mode;
        s.op.sr = true; s.op.pr = P.CR < 5; s.op.sb = true; s.op.use = md === 'use' || md === 'gov'; s.op.mt = true;
        if (tc) {
          if (P.MT < 8.0 && !m.cm) { m.cm = true; logEv(s, '공기조압기 ON (8.0 이하) → 공기압축기 기동'); }
          if (P.MT >= 9.0 && m.cm && md !== 'gov') { m.cm = false; logEv(s, '공기조압기 OFF (9.0) → 공기압축기 정지'); }
          if (md === 'gov') m.cm = true;
          s.op.cm = m.cm; s.op.cd = true;
          if (P.MT >= 9.7 && !m.svo) { m.svo = true; logEv(s, '안전밸브 9.7 → 열려서 대기로 배출'); }
          if (P.MT < 9.4) m.svo = false;
          s.op.sv = m.svo;
        } else s.op.mlin = true;
      },
      svg() {
        let h = MDEF + T(1560, 676, '주공기관 (MR관)', { a: 'end', cls: 'bkS' }) + `<rect x="20" y="60" width="1560" height="620" rx="12" style="fill:none;stroke:#3a4148;stroke-dasharray:6 5"/>` + T(40, 84, tc ? 'TC, T1 Car' : 'T, M, M′ Car', { a: 'start', cls: 'bkV', st: `fill:${YEL}` });
        h += PART('bk_chk', chk(520, 150, 0, 1.1)) + T(520, 134, '역지밸브', { cls: 'bkS' }) + T(760, 200, '공급공기통 (SR) 165ℓ', { cls: 'bkS' }) + T(760, 218, '모든 차 · 압력 = 주공기 압력', { cls: 'bkS', st: `fill:${C.SR}` });
        h += blk(120, 305, 60, 50, '압력조정', '5㎏/㎠', 'bk_rv') + PART('bk_chk', chk(350, 470, 180, 1.1)) + T(190, 536, '제어공기통 (CR) 50ℓ', { cls: 'bkS' }) + T(190, 554, '→ 출입문 · 제어장치', { cls: 'bkS', st: `fill:${C.CR}` }) + T(300, 582, '보안제동공기통 (SBR) 50ℓ', { a: 'end', cls: 'bkS' }) + T(300, 600, '→ 보안제동장치', { a: 'end', cls: 'bkS', st: `fill:${C.SB}` });
        h += T(550, 254, '공기여과기 (M형) → 공기스프링으로', { a: 'start', cls: 'bkS' }) + T(548, 604, '공기 사용', { a: 'start', cls: 'bkS' }) + (tc ? T(700, 552, 'JM공기여과기 →', { a: 'start', cls: 'bkS' }) + T(700, 570, '제동중계 · 주차제동장치로', { a: 'start', cls: 'bkS' }) : T(700, 564, 'JM공기여과기 · M′차만 ACM공기통으로', { a: 'start', cls: 'bkS' }));
                if (tc) {
          h += blk(1110, 600, 150, 46, '스크루 공기압축기', '(Screw)', 'bk_cm') + blk(1050, 470, 80, 50, '유분리기', '', 'bk_osep') + blk(900, 360, 110, 50, '공기건조기', '', 'bk_dry') + PART('bk_chk', chk(880, 330, 180, 1.1)) + T(880, 316, '역지밸브', { cls: 'bkS' });
          h += T(700, 448, '주공기통 (MR) 330ℓ', { cls: 'bkS' }) + T(700, 466, '자동배수밸브 (TC · T1)', { cls: 'bkS' }) + blk(1180, 170, 150, 40, '공기조압기', '', 'bk_gov') + lvTxt(1255, 228, 'a24gv', 'middle') + blk(1270, 240, 60, 24, '안전밸브', '', 'bk_sfv') + T(1350, 256, '9.7 ± 0.1', { a: 'start', cls: 'bkS' }) + T(1255, 160, 'ON 8.0 ± 0.1 · OFF 9.0 ± 0.1', { cls: 'bkS' });
          h += lvTxt(1272, 628, 'a24cm', 'start');
        }
        return h;
      },
      paint(s) { if (!tc) return; const m = s.m; setTx(s, 'a24cm', m.cm ? '● 가동 중' : '○ 정지', m.cm ? GRN : '#8a939b'); setTx(s, 'a24gv', s.mode === 'gov' ? '고장: 9.0에서 OFF 안 됨' : m.cm ? 'ON → 압축기 기동' : 'OFF', s.mode === 'gov' ? RED : m.cm ? GRN : '#8a939b'); },
    };
  };
  FIG.a24 = mk(true); FIG.a25 = mk(false);
}

/* =========================================================
   lv — 6.3.2 높이조정밸브 (그림 6-26 ~ 6-29)
   ========================================================= */
{
  const LV = XF(150, 300, 1.1); // 단면 안쪽 120 × 150 (위: 공급공기 · 가운데: 공기스프링으로 · 아래: 배기)
  FIG.lv = {
    title: '그림 6-27 높이조정밸브의 작용 개념도 + 6-28 · 6-29 공급 · 배기 작용 (단면)',
    legend: [['MR', '공급공기'], ['AR', '공기스프링'], ['EX', '배기']],
    nodes: { SR: { v: 20, p0: 9, c: 'MR', max: 10 }, AS: { v: 4, p0: 4, c: 'AR', max: 7 } },
    edges: [{ id: 'sup', a: 'SR', b: 'AS', g: 0.35 }, { id: 'exh', a: 'AS', b: 'ATM', g: 0.35 }, { id: 'fill', a: 'SRC', b: 'SR', g: 2, src: 9 }],
    pipes: [
      { pts: [[1250, 150], [900, 150], [900, 230], [LV(60, -4)[0], 230], LV(60, -4)], c: 'MR', n: 'SR', e: [['sup', 1]], ref: 10, w: 8 },
      { pts: [LV(124, 72), [520, LV(0, 72)[1]], [520, 476]], c: 'AR', n: 'AS', e: [['sup', 1], ['exh', -1]], ref: 7, w: 8 },
      { pts: [[520, 404], [1080, 404], [1080, 476]], c: 'AR', n: 'AS', ref: 7, w: 6 },
      { pts: [LV(60, -4), LV(60, 30), LV(60, 50), LV(124, 72)], c: 'MR', e: [['sup', 1]], w: 6, invis: true },
      { pts: [LV(124, 72), LV(64, 70), LV(60, 110), LV(60, 154)], c: 'AR', e: [['exh', 1]], w: 6, invis: true },
    ],
    tanks: [{ n: 'SR', box: [1250, 150, 280, 56], part: 'bk_sr', ref: 10 }, { n: 'AS', box: s => [520, 538 - (s.m.dy || 0) * 0.5, 170, 124 + (s.m.dy || 0)], ref: 7, dens: 260 }, { n: 'AS', box: s => [1080, 538 - (s.m.dy || 0) * 0.5, 170, 124 + (s.m.dy || 0)], ref: 7, dens: 260 }],
    puffs: [{ x: LV(60, 160)[0], y: LV(0, 160)[1], a: 90, e: [['exh', 1]], c: 'AR' }],
    vals: [['SR', 1250, 126], ['AS', 800, 560]],
    gauge: [['SR', '공급공기통'], ['AS', '공기스프링 (응하중)']],
    start(s) { s.m = { load: 4, dy: 0, st: 'lap' }; },
    setMode(s, md, first) { if (!first) logEv(s, { add: '승객이 많아짐 → 차체가 눌려 수직간격이 좁아짐', sub: '승객이 줄어듦 → 차체가 올라가 수직간격이 넓어짐', mid: '보통 하중' }[md]); },
    ctl(s, dt) {
      const m = s.m, P = s.P, tl = { add: 5.6, sub: 2.6, mid: 4 }[s.mode] || 4;
      m.load += clamp(tl - m.load, -0.5 * dt, 0.5 * dt);
      m.dy = clamp((P.AS - m.load) * 14, -26, 26); // + = 차체가 높음
      const st = m.st = follow(s, 'lv', m.st, -m.dy / 14, null, 0.06, 0.3);
      s.op.sup = st === 'up' && s.thr.lv; s.op.exh = st === 'down' && s.thr.lv; s.op.fill = true;
    },
    svg() {
      let h = MDEF;
      // 대차 · 차륜
      h += `<rect x="300" y="610" width="1000" height="26" rx="4" class="blk" style="fill:#2a3035;stroke:#8a939b"/>` + T(800, 628, '대차', { cls: 'bkS' });
      [420, 1180].forEach(x => { h += `<circle cx="${x}" cy="676" r="34" class="blk" style="fill:url(#bkgW);stroke:#d3d9de"/>`; });
      h += `<path d="M420 676 H1180" style="stroke:#8a939b;stroke-width:6"/>` + T(800, 670, '차축', { cls: 'bkS' });
      h += `<g id="lvbody"><rect x="260" y="440" width="1080" height="26" rx="4" class="blk" style="fill:#3b4248;stroke:#d3d9de"/>${T(800, 458, '차체', { cls: 'bkS', st: 'fill:#e8ecef' })}<g id="lvpax"></g></g>`;
      h += `<g id="lvas"></g>`;
      // 높이조정밸브 단면
      h += PART('bk_lv', grp(150, 300, 1.1, `<path d="M0 0 H120 V150 H0 Z" style="fill:${HOL}"/>` + chm('lvm', 'M0 0 H120 V40 H0 Z', 'MR') + chm('lvo', 'M0 46 H120 V100 H0 Z', 'AR') + wl('M0 0 H120 V150 H0 Z M0 42 H48 M72 42 H120 M0 104 H52 M68 104 H120', 3) + `<path d="M55 0 H65" style="stroke:${HOL};stroke-width:6"/>` + gapV(120, 72, 14) + `<path d="M55 150 H65" style="stroke:${HOL};stroke-width:6"/>` +
        `<g id="lvs1"></g><g id="lvst"><path d="M54 54 H66 V190 H54 Z" class="blk" style="fill:#9aa2a9;stroke:${WALL};stroke-width:1.2"/><path d="M60 58 V150" style="stroke:${HOL};stroke-width:4"/></g><g id="lvsv">${gfx('M40 30 H80 V42 H40 Z', 'url(#bkgH)', { s: YEL, w: 1.8 })}</g>`));
      h += `<g id="lvlev"></g>`;
      h += T(292, 318, '높이조정밸브', { a: 'start', cls: 'bkS', st: `fill:${YEL}` }) + T(100, 336, '공급밸브', { a: 'end', cls: 'bkS' }) + T(100, 380, '배기밸브', { a: 'end', cls: 'bkS' }) + T(100, 470, '작용레버', { a: 'end', cls: 'bkS' }) + T(150, 560, '연결봉', { a: 'end', cls: 'bkS' });
      h += T(1250, 200, '공급공기통 (SR)', { cls: 'bkS' }) + T(800, 536, '공기스프링 (벨로우즈)', { cls: 'bkS' }) + T(680, 466 - 40, '', {});
      h += `<g transform="translate(620 296)">${T(0, 0, '높이 (차체 ↔ 대차 수직간격)', { a: 'start', cls: 'bkS' })}<rect x="0" y="12" width="300" height="12" rx="3" style="fill:rgba(255,255,255,.04);stroke:#3a3f45"/><path d="M150 8 V28" style="stroke:${GRN};stroke-width:2"/><rect id="lvhb" x="150" y="12" width="0" height="12" style="fill:${YEL};fill-opacity:.7"/>${lvTxt(0, 46, 'lvht', 'start')}${lvTxt(0, 66, 'lvstx', 'start', YEL)}${lvTxt(0, 86, 'lvsig', 'start', C.AR)}</g>`;
      return h;
    },
    paint(s) {
      const m = s.m, P = s.P, dy = m.dy || 0, st = s.op.sup ? 'up' : s.op.exh ? 'down' : 'lap';
      setT(s, 'lvbody', `translate(0 ${(-dy).toFixed(1)})`);
      let a = ''; [520, 1080].forEach(x => { const hh = 140 + dy; a += `<rect x="${x - 90}" y="${(608 - hh).toFixed(1)}" width="180" height="${hh.toFixed(1)}" rx="28" class="blk" style="fill:${C.AR};fill-opacity:${(0.1 + 0.3 * clamp(P.AS / 7, 0, 1)).toFixed(2)};stroke:${C.AR};stroke-width:2"/>`; });
      setH(s, 'lvas', a); // 공기스프링이 차체 밑 (y 466 - dy) ~ 대차 위 (610) 사이
      const n = Math.round((m.load - 2.4) * 6); let px = ''; for (let i = 0; i < n; i++) px += `<circle cx="${300 + i * 56}" cy="428" r="9" style="fill:#8a939b"/><rect x="${293 + i * 56}" y="436" width="14" height="4" style="fill:#8a939b"/>`; setH(s, 'lvpax', px);
      // 작용레버: 밸브 축 (lvst)과 연결봉 (대차) 사이. 차체가 낮아지면(밸브가 같이 내려감) 레버가 위로 회전
      const u = ease(s, 'lvu', { up: -9, lap: 0, down: 9 }[st], 30);
      setT(s, 'lvst', `translate(0 ${u.toFixed(1)})`); setT(s, 'lvsv', `translate(0 ${Math.min(0, u).toFixed(1)})`); setH(s, 'lvs1', coilV(48, 72, 2, 30 + Math.min(0, u), 3, 3));
      const ax = 150 + 60 * 1.1, ay = 300 + 190 * 1.1 + u * 1.1 - dy, bx = 120, by = 610;
      setH(s, 'lvlev', `<path d="M${ax} ${ay.toFixed(1)} L${bx} ${(ay + 24 + dy * 0.6).toFixed(1)}" style="stroke:#d3d9de;stroke-width:5;stroke-linecap:round"/><path d="M${bx} ${(ay + 24 + dy * 0.6).toFixed(1)} V${by}" style="stroke:#d3d9de;stroke-width:4"/><circle cx="${bx}" cy="${by}" r="5" style="fill:#8a939b"/>`);
      chmP(s, 'lvm', P.SR, 10); chmP(s, 'lvo', P.AS, 7);
      const e = s.el.lvhb; if (e) { const w = clamp(dy * 5, -150, 150); e.setAttribute('x', (150 + Math.min(0, w)).toFixed(1)); e.setAttribute('width', Math.abs(w).toFixed(1)); }
      setTx(s, 'lvht', Math.abs(dy) < 2 ? '일정한 높이 (고상 홈과 같음)' : dy < 0 ? `차체가 ${Math.abs(dy / 2).toFixed(0)} 낮아짐` : `차체가 ${Math.abs(dy / 2).toFixed(0)} 높아짐`);
      setTx(s, 'lvstx', st === 'up' ? '공급 작용 (그림 6-28): 레버 ↑ → 배기밸브가 공급밸브를 엶' : st === 'down' ? '배기 작용 (그림 6-29): 레버 ↓ → 배기밸브가 떨어져 가운데로 배기' : '균형: 공급 · 배기 모두 닫힘');
      setTx(s, 'lvsig', `공기스프링 ${f1(P.AS)} ㎏/㎠ → 응하중 신호 (가속력 · 감속력 크기)`);
    },
  };
}

/* =========================================================
   pcv — 6.3.5 활주방지장치 · 압력제어밸브 (그림 6-53 ~ 6-55)
   ========================================================= */
{
  const PV = XF(560, 240, 1.25); // 단면 안쪽 360 × 230
  const sol = (id, x, y, flip) => { // 전자밸브 a · b (양쪽 밸브가 한 막대) — 그림 6-53 왼쪽
    const d = flip ? -1 : 1;
    return `<g id="${id}"><path d="M${x} ${y} H${x + 70}" style="stroke:#d3d9de;stroke-width:3"/><path id="${id}b" d="M${x} ${y - 11} L${x + 14} ${y} L${x} ${y + 11} Z" style="fill:#8a939b;stroke:${WALL}"/><path id="${id}a" d="M${x + 70} ${y - 11} L${x + 56} ${y} L${x + 70} ${y + 11} Z" style="fill:#8a939b;stroke:${WALL}"/></g><path d="M${x + 25} ${y - 22 * d} V${y - 46 * d} M${x + 45} ${y - 22 * d} V${y - 46 * d}" style="stroke:${RED};stroke-width:2"/><path id="${id}c" d="${E.zig(x + 25, y - 26 * d, x + 45, y - 26 * d, 3, 5)}" style="fill:none;stroke:${INK};stroke-width:1.6"/>`;
  };
  FIG.pcv = {
    title: '그림 6-53 ~ 6-55 압력제어밸브 (PCV) — 활주방지장치가 제동통 압력을 완해 · 유지 · 제동',
    legend: [['CR', '제어공기 (중계밸브에서)'], ['BC', '제동통'], ['EX', '배기']],
    nodes: { R: { v: 0.5, p0: 0, c: 'CR', max: 5 }, B: { v: 2, p0: 0, c: 'BC', max: 5 } },
    edges: [{ id: 'rs', a: 'SRC', b: 'R', g: 1.2, src: 3 }, { id: 'rx', a: 'R', b: 'ATM', g: 1 }, { id: 'hp', a: 'R', b: 'B', g: 0.9 }, { id: 'px', a: 'B', b: 'ATM', g: 1.1 }],
    pipes: [
      { pts: [[1560, PV(360, 70)[1]], PV(362, 70)], c: 'CR', n: 'R', e: [['rs', 1], ['hp', 1]], ref: 4, w: 9 },
      { pts: [PV(362, 150), [1400, PV(0, 150)[1]], [1400, 560], [1260, 560]], c: 'BC', n: 'B', e: [['hp', 1], ['px', -1]], ref: 4, w: 9 },
      { pts: [PV(360, 70), PV(260, 70), PV(240, 100), PV(240, 130), PV(300, 150), PV(360, 150)], c: 'CR', e: [['hp', 1]], w: 6, invis: true },
      { pts: [PV(360, 150), PV(250, 150), PV(170, 115), PV(0, 115)], c: 'BC', e: [['px', 1]], w: 6, invis: true },
    ],
    tanks: [bc3Tank('B', 1, 1060, 520, 0.6)],
    puffs: [{ x: PV(-6, 115)[0], y: PV(0, 115)[1], a: 180, e: [['px', 1]], c: 'BC' }],
    vals: [['R', 1560, PV(0, 70)[1] - 12, 'end'], ['B', 1400, 610]],
    gauge: [['R', '제어공기'], ['B', '제동통']],
    start(s) { s.m = { v: 80, w: [80, 80, 80, 80], hv: false, rv: false, ph: 'norm', tdi: 0, lock: false }; },
    setMode(s, md, first) { const m = s.m; if (md !== 'stop') { m.lock = false; m.tdi = 0; } if (!first) logEv(s, { norm: '마른 레일 · 정상 제동 (활주 없음)', wet: '젖은 레일: 2축 점착력이 약함 → 제동 중 미끄러짐', stuck: '활주방지 제어가 계속 회복되지 않음 (고장 가정)', rel: '제동 완해' }[md]); },
    ctl(s, dt) {
      const m = s.m, P = s.P, md = s.mode, brake = md !== 'rel';
      s.op.rs = brake; s.op.rx = !brake;
      // 속도: 열차 기준속도는 제동통 압력에 비례해 줄어듦, 2축은 점착 한계를 넘으면 미끄러짐
      const dec = 0.9 * P.B; m.v = Math.max(0, m.v - dec * dt * 0.8); if (m.v <= 0.2 && md !== 'rel') m.v = 80;
      const lim = md === 'wet' || md === 'stuck' ? 1.6 : 9;
      m.w = m.w.map((w, i) => { if (i !== 1) return m.v; const over = Math.max(0, P.B - lim); let nw = w - (dec * 0.8 + over * 16) * dt; if (over <= 0) nw += (m.v - w) * 1.6 * dt; return clamp(nw, 0, m.v); });
      const dv = m.v - Math.min(...m.w);
      // 활주 감지 → PCV 제어 (속도차 감지가 감속도 감지보다 우선)
      let ph = m.ph;
      if (m.lock) ph = 'norm';
      else if (dv > 6) ph = 'rel'; else if (ph === 'rel' && dv < 3) ph = 'hold'; else if (ph === 'hold' && dv < 0.8) ph = 'norm';
      if (ph !== m.ph) { logEv(s, { rel: `속도차 ${dv.toFixed(1)} → 활주 감지 → 완해밸브 · 유지밸브 여자 (완해 작용)`, hold: '재점착 직전 → 완해밸브 무여자 · 유지밸브 여자 (유지 작용)', norm: '완전 재점착 → 둘 다 무여자 (제동 정상)' }[ph]); m.ph = ph; }
      if (md === 'stuck' && ph !== 'norm') m.tdi += dt;
      if (m.tdi > 6 && !m.lock) { m.lock = true; logEv(s, '회복 시간 초과 → 안전 연동장치(Time Delay Interlocking) 동작 → 정차까지 활주방지 중지'); }
      m.hv = ph !== 'norm'; m.rv = ph === 'rel';
      s.op.hp = !m.hv; s.op.px = m.rv;
    },
    tick(s, dt) { brakeTick(s, dt, 1, s.P.B * 1.4); },
    svg() {
      let h = MDEF;
      const body = `<path d="M40 20 H360 V60 M360 80 V140 M360 160 V210 H40 V140 M40 90 V20 Z" style="fill:${HOL}"/><rect x="40" y="20" width="320" height="190" style="fill:${HOL}"/>` + chm('pvc', 'M200 30 H360 V95 H200 Z', 'CR') + chm('pvb', 'M200 120 H360 V200 H200 Z', 'BC') +
        wl('M40 20 H360 V60 M360 80 V140 M360 160 V210 H40 V125 M40 105 V20', 3.4) + wl('M40 105 H170 L240 70 H260 M40 125 H170 L240 165 H260 M120 20 V60 M120 170 V210 M200 50 V90 M200 145 V185', 3);
      h += PART('bk_pcv', grp(560, 240, 1.25, body + `<g id="pvhp"><path d="M262 58 L300 92 L338 58 Z" class="blk" style="fill:#3d6fd6;stroke:#a9c4ff;stroke-width:1.6"/></g><g id="pvrp"><path d="M262 172 L300 138 L338 172 Z" class="blk" style="fill:#3d6fd6;stroke:#a9c4ff;stroke-width:1.6"/></g><path id="pvd1" style="fill:none;stroke:${BLU};stroke-width:3"/><path id="pvd2" style="fill:none;stroke:${BLU};stroke-width:3"/>` +
        sol('pvH', 60, 45, false) + sol('pvR', 60, 185, true)));
      h += T(560 + 95 * 1.25, 240 - 50, '유지밸브', { cls: 'bkS' }) + lvTxt(560 + 95 * 1.25, 240 - 32, 'pvHt', 'middle') + T(560 + 95 * 1.25, 240 + 300, '완해밸브', { cls: 'bkS' }) + lvTxt(560 + 95 * 1.25, 240 + 318, 'pvRt', 'middle');
      h += T(560 + 300 * 1.25, 240 - 10, '유지밸브측 피스톤', { cls: 'bkS' }) + T(560 + 300 * 1.25, 240 + 252, '완해밸브측 피스톤', { cls: 'bkS' }) + T(1560, PV(0, 70)[1] + 26, '← 제어공기 (중계밸브에서)', { a: 'end', cls: 'bkS' }) + T(500, PV(0, 115)[1] + 5, '배기구', { a: 'end', cls: 'bkS' }) + T(1080, 600, '제동통', { cls: 'bkS' });
      // 차축 속도 (속도 감지기 4개)
      h += `<g transform="translate(60 520)">${T(0, 0, '차축 속도 (속도 감지기)', { a: 'start', cls: 'bkS', st: `fill:${YEL}` })}<g id="pvax"></g></g>`;
      h += `<g transform="translate(60 90)">${lvTxt(0, 0, 'pvph', 'start', YEL)}${lvTxt(0, 22, 'pvdv', 'start')}${lvTxt(0, 44, 'pvlk', 'start', RED)}</g>`;
      return h;
    },
    paint(s) {
      const m = s.m, P = s.P;
      const hp = ease(s, 'pvh', m.hv ? 22 : 0, 60), rp = ease(s, 'pvr', m.rv ? -22 : 0, 60);
      setT(s, 'pvhp', `translate(0 ${hp.toFixed(1)})`); setT(s, 'pvrp', `translate(0 ${rp.toFixed(1)})`);
      setD(s, 'pvd1', dia(240, 360, 58, hp, 5, 300, -1)); setD(s, 'pvd2', dia(240, 360, 172, rp, 5, 300, 1));
      const sv = (id, on) => { setT(s, id, `translate(${on ? 8 : 0} 0)`); const c = s.el[id + 'c']; if (c) c.style.stroke = on ? '#ffb347' : INK; };
      sv('pvH', m.hv); sv('pvR', m.rv);
      setTx(s, 'pvHt', m.hv ? '여자 (ON)' : '무여자 (OFF)', m.hv ? YEL : '#8a939b'); setTx(s, 'pvRt', m.rv ? '여자 (ON)' : '무여자 (OFF)', m.rv ? YEL : '#8a939b');
      chmP(s, 'pvc', P.R, 4); chmP(s, 'pvb', P.B, 4); bc3Paint(s, 'pvB', 1, P.B);
      const ph = m.ph; setTx(s, 'pvph', { norm: '정상 (그림 6-53): 완해 · 유지밸브 무여자 → 제어공기 ↔ 제동통 자유롭게', rel: '완해 작용 (그림 6-54): 둘 다 여자 → 제어공기 막고 제동통 공기 배기', hold: '유지 작용 (그림 6-55): 유지밸브만 여자 → 공급 · 배기 모두 중단' }[ph]);
      setTx(s, 'pvdv', `기준속도 ${m.v.toFixed(1)} · 가장 느린 축과 속도차 ${(m.v - Math.min(...m.w)).toFixed(1)} ㎞/h`);
      setTx(s, 'pvlk', m.lock ? '안전 연동장치 동작 → 정차할 때까지 활주방지 기능 중지 · 배기 중단' : '');
      let a = ''; m.w.forEach((w, i) => { const y = 20 + i * 30, sl = m.v - w > 1; a += T(0, y + 12, `${i + 1}축`, { a: 'start', cls: 'bkS' }) + `<rect x="44" y="${y}" width="400" height="16" rx="3" style="fill:rgba(255,255,255,.04);stroke:#3a3f45"/><rect x="44" y="${y}" width="${(400 * w / 90).toFixed(1)}" height="16" rx="3" style="fill:${sl ? RED : GRN};fill-opacity:.65"/><path d="M${(44 + 400 * m.v / 90).toFixed(1)} ${y - 3} V${y + 19}" style="stroke:#fff;stroke-width:1.6"/>` + T(452, y + 12, w.toFixed(0) + ' ㎞/h', { a: 'start', cls: 'bkS' }); });
      setH(s, 'pvax', a);
    },
  };
  // 제동통 그림 (pvB)
  const o = FIG.pcv.svg; FIG.pcv.svg = () => o() + bc3Svg('pvB', 1060, 520, 0.6) + `<path d="M1260 560 H1060 V548" style="stroke:none"/>`;
}

/* =========================================================
   btu — 6.3.8 제동중계장치 (그림 6-58 · 6-59)
   ========================================================= */
{
  const AV = [560, 330, 0.7], RV = [760, 330, 0.7], CG = [1110, 330, 0.7];
  FIG.btu = {
    title: '그림 6-58 제동중계장치 구성도 + 6-59 상용제동 제어 신호의 변환 (TC차)',
    legend: [['MR', '주공기'], ['CP', '직통관 (SAP)'], ['BP', '제동관 (BP)'], ['EX', '배기']],
    nodes: { MR: { v: 40, p0: 9, c: 'MR', max: 10 }, VOL: { v: 1, p0: 0, c: 'CP', max: 5 }, SAP: { v: 3, p0: 0, c: 'CP', max: 5 }, BP: { v: 4, p0: 5, c: 'BP', max: 6 } },
    edges: [{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9 }, { id: 'av', a: 'MR', b: 'VOL', g: 0.6, set: 0 }, { id: 'rv', a: 'VOL', b: 'ATM', g: 0.6 }, { id: 'sap', a: 'VOL', b: 'SAP', g: 1.2 }, { id: 'bpin', a: 'SRC', b: 'BP', g: 0.6, src: 5 }, { id: 'vv', a: 'BP', b: 'ATM', g: 1.4 }, { id: 'bpx', a: 'BP', b: 'ATM', g: 1.2 }],
    pipes: [
      { pts: [[40, 640], [1560, 640]], c: 'MR', n: 'MR', ref: 10, w: 9, e: [['comp', 1]] },
      { pts: [[480, 640], [480, 360], emvFlow(...AV, [-2, 30], [0, 90], 'av', 1, 'MR', 'CP')[0].pts[0]], c: 'MR', n: 'MR', e: [['av', 1]], ref: 10, w: 7 },
      { pts: [XF(...AV)(92, 90), [680, XF(...AV)(0, 90)[1]], [680, 470], [760, 470]], c: 'CP', n: 'VOL', e: [['av', 1], ['rv', -1], ['sap', 1]], ref: 4, w: 7 },
      { pts: [[680, XF(...AV)(0, 90)[1]], XF(...RV)(-2, 90)], c: 'CP', n: 'VOL', e: [['rv', 1]], ref: 4, w: 7 },
      { pts: [[680, 470], [680, 580], [40, 580]], c: 'CP', n: 'SAP', e: [['sap', 1]], ref: 4, w: 8 },
      { pts: [[1560, 540], [1020, 540], [1020, XF(...CG)(0, 90)[1]], XF(...CG)(-2, 90)], c: 'BP', n: 'BP', e: [['bpin', -1], ['vv', 1], ['bpx', 1]], ref: 6, w: 8 },
      { pts: [[1020, 540], [960, 540], [960, 600], [40, 600]], c: 'BP', n: 'BP', e: [['bpin', -1], ['bpx', 1]], ref: 6, w: 8 },
      { pts: [[1300, 540], [1300, 470]], c: 'BP', n: 'BP', ref: 6, w: 6 },
      ...emvFlow(...AV, [-2, 30], [92, 90], 'av', 1, 'MR', 'CP'),
      ...emvFlow(...RV, [92, 20], [-2, 90], 'rv', -1, 'CP', 'CP'),
      ...emvFlow(...CG, [92, 20], [-2, 90], 'vv', -1, 'BP', 'BP'),
    ],
    tanks: [{ n: 'VOL', box: [800, 470, 100, 40], part: 'bk_vol', ref: 4 }],
    puffs: [{ x: XF(...RV)(98, 20)[0], y: XF(...RV)(0, 20)[1], a: 0, e: [['rv', 1]], c: 'CP' }, { x: XF(...CG)(98, 20)[0], y: XF(...CG)(0, 20)[1], a: 0, e: [['vv', 1]], c: 'BP' }, { x: 40, y: 600, a: 180, e: [['bpx', 1]], c: 'BP' }],
    vals: [['SAP', 40, 570, 'start'], ['BP', 1560, 530, 'end'], ['VOL', 800, 446]],
    gauge: [['MR', '주공기'], ['SAP', '직통관 SAP'], ['BP', '제동관 BP']],
    start(s) { s.m = { n: 0, loop: true, cg: true }; },
    setMode(s, md, first) { if (!first) logEv(s, { rel: '완해', n3: '전기제어식 3단 → 27 · 28선', n7: '전기제어식 7단 → 27 · 28 · 29선', emgE: '전기제어식 전기동차에서 비상제동 → CGEV 무여자', emgA: '구원 차(공기제어식 · 디젤기관차)에서 비상제동 → 제동관 급배기', back: '제동관에 다시 공기 공급' }[md]); },
    ctl(s, dt) {
      const m = s.m, P = s.P, md = s.mode, n = { n3: 3, n7: 7 }[md] || 0;
      m.n = n; const tg = n / 7 * 3.5; s.set.av = tg;
      const st = m.st = follow(s, 'btu', m.st || 'lap', tg - P.SAP, null, 0.05); s.op.av = st === 'up' && s.thr.btu; s.op.rv = st === 'down' && s.thr.btu; s.op.sap = true;
      m.cg = md !== 'emgE'; s.op.vv = !m.cg; s.op.bpx = md === 'emgA'; s.op.bpin = md !== 'emgA' && md !== 'emgE'; s.op.comp = true;
      if (P.BP < 3.0 && m.loop) { m.loop = false; logEv(s, 'BPS: 제동관 압력이 설정 압력 이하 → 접점 개방 → 비상제동 Loop 차단'); }
      if (P.BP > 4.0 && !m.loop) { m.loop = true; logEv(s, 'BPS: 제동관 압력 회복 → 비상제동 Loop 다시 구성'); }
    },
    svg() {
      let h = MDEF;
      [['27', 70], ['28', 90], ['29', 110]].forEach(([nm, y], b) => { h += wire('L' + b, [[40, y], [300, y]], '#ffa64d') + T(34, y + 4, nm, { a: 'end', cls: 'bkS' }); });
      h += wire('lp', [[40, 150], [1300, 150], [1300, 420]], '#ff8fc8') + T(40, 140, '비상제동 Loop (31 · 32선)', { a: 'start', cls: 'bkS', st: 'fill:#ff8fc8' });
      h += blk(300, 60, 200, 70, '제동중계기 (BTD)', '디지털 ↔ 아날로그', 'bk_btd') + lvTxt(400, 150 + 20, 'btbt', 'middle');
      h += sigw('av', [[440, 130], [440, 230], [XF(...AV)(19, 0)[0], 230]], '#ffa64d', '', null) + sigw('rv', [[470, 130], [470, 214], [XF(...RV)(19, 0)[0], 214]], '#ffa64d', '', null);
      h += PART('bk_av', emvSvg('btA', ...AV, 'MR', 'CP', [[0, 30], [90, 90]])) + PART('bk_rvm', emvSvg('btR', ...RV, 'CP', 'CP', [[0, 90], [90, 20]])) + PART('bk_cgev', emvSvg('btC', ...CG, 'BP', 'BP', [[0, 90], [90, 20]]));
      h += T(XF(...AV)(45, 0)[0], 430, '제동전자밸브 (AV)', { cls: 'bkS' }) + T(XF(...RV)(45, 0)[0], 430, '완해전자밸브 (RV)', { cls: 'bkS' }) + T(XF(...CG)(45, 0)[0], 430, '비상전자밸브 (CGEV)', { cls: 'bkS' }) + T(XF(...CG)(45, 0)[0], 448, '+ 배기밸브 (VV)', { cls: 'bkS' });
      h += T(800, 506, '용적공기통', { cls: 'bkS' }) + T(40, 570 - 22, '직통관 (SAP) → 공기제어식 전기동차', { a: 'start', cls: 'bkS', st: `fill:${C.CP}` }) + T(40, 618, '← 제동관 (BP) · 회송콕 → 디젤기관차 · 공기제어식 전기동차', { a: 'start', cls: 'bkS', st: `fill:${C.BP}` }) + T(1560, 562, '제동관 (BP)', { a: 'end', cls: 'bkS' }) + T(1560, 664, '주공기관 (MR)', { a: 'end', cls: 'bkS' });
      h += `<rect x="1270" y="420" width="60" height="50" rx="5" class="blk" style="fill:#14181b;stroke:${LINE}"/>` + T(1300, 450, 'BPS', { cls: 'bkS', st: 'font-weight:700' }) + contact('btBps', 1300, 150, '', '') + T(1340, 140, 'BPS 접점', { a: 'start', cls: 'bkS' });
      h += wire('cg', [[1180, 150], [1180, XF(...CG)(0, -66)[1]]], '#ff8fc8');
      h += `<g transform="translate(1100 80)">${lvTxt(0, 0, 'btst', 'start', YEL)}</g>`;
      return h;
    },
    paint(s) {
      const m = s.m, P = s.P, n = m.n;
      [0, 1, 2].forEach(b => wirePaint(s, 'L' + b, !!((n >> b) & 1)));
      sigPaint(s, 'av', !!s.op.av); sigPaint(s, 'rv', !!s.op.rv); wirePaint(s, 'lp', m.loop); wirePaint(s, 'cg', m.cg); contactPaint(s, 'btBps', 1300, 150, !m.loop);
      emvPaint(s, 'btA', !!s.op.av, P.MR, P.VOL, 10, 4); emvPaint(s, 'btR', !!s.op.rv, P.VOL, 0, 4); emvPaint(s, 'btC', !m.cg, P.BP, 0, 6);
      setTx(s, 'btbt', n ? `${n}단 (2진 코드) → 직통관 ${f1(n / 7 * 3.5)} 목표 (이해용 값)` : '완해 → 직통관 배기');
      setTx(s, 'btst', !m.loop ? '비상제동 Loop 차단 → 전기제어식 전기동차도 비상제동' : !m.cg ? 'CGEV 무여자 → 배기밸브가 제동관 급배기 → 구원 차도 비상제동' : '정상', !m.loop || !m.cg ? RED : GRN);
    },
  };
}

// 새 부품 설명
Object.assign(PARTS, {
  bk_vlv2: { n: '응하중밸브 (Variable Load Valve)', en: 'Variable Load Valve', loc: 'BOU', d: '공기스프링 압력(승객 하중)에 비례한 압축공기를 만들어 비상제동전자밸브(EBV)에 대기시켜요. 위쪽 공차보증 스프링 = 공차의 80% 이상 성능 보장, 아래쪽 만차한계 스프링 = 120% 이하로 제한. 공급 · 유지 · 배기 작용 (그림 6-39 ~ 6-41). 화면의 압력 값은 이해용으로 정했어요.', f: [] },
  bk_yv: { n: 'Y절환밸브 (Y-Transfer Valve)', en: 'Y-Transfer Valve', loc: 'BOU', d: '평상시 중계밸브 → S 복식역지밸브(제동통) 통로. 강제완해전자밸브가 여자되면 고무막판 상부실이 가압되어 공급밸브가 닫히고, 제동통 공기가 배기밸브 가운데 · 스프링실을 거쳐 배기구로 → 강제완해 (그림 6-48 · 6-49).', f: [] },
  bk_crv: { n: '강제완해전자밸브 (CRV)', en: 'Compulsory Release Valve', loc: 'BOU', d: '제동 불완해 때 운전실 강제완해 스위치(CpRS)를 취급하면 그 차의 CRV가 여자 → 공급공기를 Y절환밸브 상부실로 보내 제동통 공기를 배기, 강제완해 표시등(CRLp) 점등.', f: [] },
  bk_vol: { n: '용적공기통', en: 'Volume Reservoir', loc: 'BOU · 제동중계장치', d: '밸브 출력 쪽 공기의 양을 늘려 압력이 갑자기 바뀌지 않게 하는 작은 공기통.', f: [] },
  bk_cr: { n: '제어공기통 (CR)', en: 'Control Reservoir', loc: '모든 차', d: '출입문이나 압축공기로 작동하는 각종 기기를 작동시키는 압축공기 저장. 50ℓ, 압력조정밸브에서 5㎏/㎠로 조정 (6.3.1.1).', f: [] },
  bk_osep: { n: '유분리기', en: 'Oil Separator', loc: 'TC · T1차', d: '스크루 공기압축기가 기름과 공기를 섞어 압축한 공기에서 기름(油)을 분리해요.', f: [] },
  bk_dry: { n: '공기건조기', en: 'Air Dryer', loc: 'TC · T1차', d: '압축공기에 남은 불순물과 수분 등을 제거한 뒤 주공기통으로 보내요.', f: [] },
  bk_gov: { n: '공기조압기', en: 'Air Governor', loc: 'TC · T1차', d: '주공기통 압력이 8.0±0.1㎏/㎠ 이하면 ON(압축기 기동), 9.0±0.1이면 OFF(정지) (그림 6-24).', f: [] },
  bk_sfv: { n: '안전밸브', en: 'Safety Valve', loc: '주공기통', d: '9.7±0.1㎏/㎠에서 열려 압력이 더 오르지 않게 해요 (그림 6-24).', f: [] },
  bk_lv: { n: '높이조정밸브 (Leveling Valve)', en: 'Leveling Valve', loc: '차체 ↔ 대차', d: '승객이 많아 차체가 눌리면 작용레버가 위로 → 배기밸브가 공급밸브를 열어 공급공기통 공기를 공기스프링에 공급. 승객이 줄면 레버가 아래로 → 배기밸브 가운데로 배기. 차체 높이를 일정하게 하고, 공기스프링 압력은 응하중 신호가 돼요.', f: [] },
  bk_pcv: { n: '압력제어밸브 (PCV · Dump Valve)', en: 'Pressure Control Valve', loc: '중계밸브 ~ 제동통 사이 (대차마다)', d: '고무막판 2개 · 피스톤 · 전자밸브 2개(유지밸브 · 완해밸브). 둘 다 무여자 = 정상, 둘 다 여자 = 완해, 유지밸브만 여자 = 유지 (그림 6-53 ~ 6-55).', f: [] },
  bk_btd: { n: '제동중계기 (BTD)', en: 'Brake Translating Device', loc: 'TC차 제동중계장치', d: '직통관 · 제동관 공기 변화를 아날로그 → 디지털(27 · 28 · 29선)로, 반대로 27 · 28 · 29선 디지털 신호를 아날로그로 바꿔 제동 · 완해전자밸브를 제어해요.', f: [] },
  bk_av: { n: '제동전자밸브 (AV)', en: 'Application Valve', loc: '제동중계장치', d: '제어 신호를 받아 직통관 압력 공기를 만들어요.', f: [] },
  bk_rvm: { n: '완해전자밸브 (RV)', en: 'Release Valve', loc: '제동중계장치', d: '제어 신호를 받아 직통관 압력 공기를 배기해요.', f: [] },
  bk_cgev: { n: '비상전자밸브 (CGEV) · 배기밸브 (VV)', en: 'Emergency Magnet Valve', loc: '제동중계장치', d: '전기제어식 전기동차에서 비상제동 신호가 오면 무여자 → 배기밸브(VV)가 제동관 공기를 대기로 배출 → 디젤기관차 · 공기제어식 전기동차도 비상제동.', f: [] },
});
})();
