/* =========================================================
   EMU CODEX 장면 16 — 2.4.2 ~ 2.4.4 보호 기기
   · ck74 : ACArr(교류 피뢰기) · DCArr(직류 피뢰기) + CT2 · ArrOCR · MFs(주 퓨즈) · CT1 · ACOCR
            구조(그림 2-74 · 2-76 · 2-78) + 동작 회로(그림 2-75 · 2-77 · 2-79 · 2-80) + 역할 · 고장 때 특징 · 조치
   사용자 요청 2026-12-28: EGS처럼 구조 및 동작 회로, 역할, 고장 시 특징을 회로도 · 구조 그림으로.
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#5b636b', LINE = '#8a939b', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', ORG = '#ffa64d', GRY = '#2a3036', WHT = '#f4f6f8';
const V = (S, k) => S[k] || OVCTL[k].def;

Object.assign(window.OVCTL, {
  pv: { label: '상황', def: 'norm', opts: [['norm', '정상 (교류 구간)'], ['surge', '낙뢰 Surge → ACArr'], ['acmo', '교류 모진 → DCArr · CT2'], ['dcmo', '직류 모진 → MFs 용단'], ['ocr', 'MT 쪽 과전류 → ACOCR']] },
  pgo: { label: '다시', def: 'x', opts: [['go', '▶ 처음부터 다시']], live: () => { SC.prot74.t = 0; return false; } },
});

const T = (x, y, s, c = 'pt2', a = 'start', fill, id) => `<text${id ? ` id="${id}"` : ''} x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const W = (id, d) => `<path id="${id}" d="${d}" class="ptw"/>`;
const GND = (x, y) => `<path d="M${x - 10} ${y}H${x + 10}M${x - 6} ${y + 5}H${x + 6}M${x - 2} ${y + 10}H${x + 2}" stroke="${LINE}" stroke-width="1.6"/>`;
// 교재 그림 2-77 · 2-79 기호 (─||─): 두 판 사이 간격으로 그림
const ARR = (id, x, y) => `<g id="${id}"><path d="M${x} ${y}V${y + 13}M${x} ${y + 21}V${y + 34}" class="ptk"/><path d="M${x - 12} ${y + 13}H${x + 12}M${x - 12} ${y + 21}H${x + 12}" class="ptk" style="stroke-width:3.2"/></g>`;
const CT = (id, x, y) => `<g id="${id}"><circle cx="${x}" cy="${y}" r="11" class="ptb" fill="none"/><circle cx="${x}" cy="${y}" r="5" class="ptb" fill="none"/></g>`;
const COIL = (id, x, y) => `<g id="${id}"><rect x="${x - 26}" y="${y - 12}" width="52" height="24" rx="3" class="ptb"/><path d="M${x - 18} ${y} q4.5 -9 9 0 q4.5 -9 9 0 q4.5 -9 9 0 q4.5 -9 9 0" class="ptk" fill="none"/></g>`;

/* ---------- 회로 (그림 2-77 · 2-79 · 2-80을 한 장으로, M'차 옥상 · 하부) ---------- */
function circuit() {
  let h = T(30, 86, '동작 회로 (그림 2-75 · 2-77 · 2-79 · 2-80을 한 장으로)', 'pt2');
  h += `<line id="pCat" x1="40" y1="112" x2="740" y2="112" stroke-width="3"/>` + T(740, 104, '', 'ptm', 'end', null, 'pCatT');
  h += `<g id="pBolt" opacity="0"><path d="M520 40L500 78L518 78L494 112" stroke="${YEL}" stroke-width="3" fill="none"/></g>`;
  h += `<path d="M355 140L380 118L405 140M360 140H400" stroke="${INK}" stroke-width="2.2" fill="none"/>` + T(340, 138, 'Pan', 'ptm', 'end');
  h += W('wP0', 'M380 140V176');
  h += `<path d="M380 152H420L446 142M452 152H462" stroke="${LINE}" stroke-width="2" fill="none"/>` + GND(462, 156) + T(436, 136, 'EGS', 'ptm', 'middle');
  h += `<g id="pMCB"><rect x="366" y="176" width="28" height="28" class="ptb"/><path id="pMCBx" d="M372 182L388 198M388 182L372 198" stroke="${RED}" stroke-width="2.5" opacity="0"/></g>` + T(358, 195, 'MCB', 'ptm', 'end');
  h += W('wP1', 'M380 204V290');
  h += W('wA0', 'M380 238H470V246') + ARR('pACArr', 470, 246) + W('wA1', 'M470 280V292') + GND(470, 294) + T(488, 262, 'ACArr', 'ptm');
  // ADCg (C/O)
  h += `<circle cx="380" cy="290" r="4" fill="${INK}"/><line id="pADCg" x1="380" y1="290" x2="350" y2="318" stroke="${INK}" stroke-width="3"/><circle cx="350" cy="318" r="3.5" fill="${INK}"/><circle cx="410" cy="318" r="3.5" fill="${INK}"/>` + T(392, 286, 'ADCg', 'ptm') + T(340, 330, 'AC', 'ptm', 'end') + T(418, 314, 'DC', 'ptm');
  // AC 측: MFs → CT1 → MT
  h += W('wC0', 'M350 318V362') + `<g id="pMFs"><rect x="340" y="362" width="20" height="40" class="ptb"/><line id="pMFsW" x1="350" y1="366" x2="350" y2="398" class="ptk"/><path id="pMFsX" d="M343 376L357 388M357 376L343 388" stroke="${RED}" stroke-width="2.5" opacity="0"/></g>` + T(332, 386, 'MFs', 'ptm', 'end');
  h += W('wC1', 'M350 402V414') + CT('pCT1', 350, 425) + T(332, 429, 'CT1', 'ptm', 'end') + W('wC2', 'M350 436V450');
  h += `<g id="pMT"><rect x="300" y="450" width="100" height="56" rx="4" class="ptb" stroke-dasharray="5 3"/></g>` + T(350, 476, 'MT', 'pt2', 'middle') + T(350, 496, '(AC 측)', 'ptm', 'middle');
  h += `<path d="M339 425H250V430" stroke="${LINE}" stroke-width="1.4" fill="none" stroke-dasharray="4 3"/>` + COIL('pACOCR', 250, 442) + T(250, 474, 'ACOCR', 'ptm', 'middle');
  // DC 측: 직류 모선 · DCArr · CT2 · ArrOCR · BF1 · L1
  h += W('wD0', 'M410 318V340H700') + T(704, 344, 'L1 → DC측 (M′차)', 'ptm');
  h += W('wD1', 'M410 340H358') + `<path d="M358 340 A8 8 0 0 0 342 340" class="ptw" id="wD1h"/>` + W('wD2', 'M342 340H60') + T(56, 334, 'DC측 (M차) ← L1 ← BF1', 'ptm');
  h += W('wR0', 'M520 340V350') + ARR('pDCArr', 520, 350) + W('wR1', 'M520 384V398') + CT('pCT2', 520, 410) + W('wR2', 'M520 421V432') + GND(520, 434) + T(538, 370, 'DCArr', 'ptm') + T(538, 414, 'CT2', 'ptm');
  h += `<path d="M531 410H620V430" stroke="${LINE}" stroke-width="1.4" fill="none" stroke-dasharray="4 3"/>` + COIL('pArrOCR', 620, 442) + T(620, 474, 'ArrOCR', 'ptm', 'middle');
  // 계전기 → MCB 사고 차단
  h += `<path id="pTrip1" d="M250 430V200H366" stroke="${RED}" stroke-width="2" fill="none" stroke-dasharray="6 5" opacity="0"/><path id="pTrip2" d="M620 430V190H394" stroke="${RED}" stroke-width="2" fill="none" stroke-dasharray="6 5" opacity="0"/>`;
  h += T(30, 540, 'ACArr: Pan 바로 뒤 (교류 Surge) · DCArr: 직류 회로 쪽 (교류 모진 · 직류 Surge) · MFs · CT1: ADCg와 MT 사이 (AC 측)', 'pt3', 'start', '#8f99a2');
  return h;
}

/* ---------- 구조 그림 ---------- */
function shedStack(cx, y0, y1, w) { let s = ''; for (let y = y0; y < y1; y += 22) s += `<path d="M${cx - w} ${y + 10} Q${cx - w - 14} ${y + 4} ${cx - w} ${y - 2} M${cx + w} ${y + 10} Q${cx + w + 14} ${y + 4} ${cx + w} ${y - 2}" stroke="#8fa0ad" stroke-width="1.5" fill="none"/>`; return s; }
function structACArr(x, y) {
  let h = T(x, y, '[그림 2-74] ACArr 구조 (단면)', 'pt2');
  const cx = x + 130;
  h += `<rect x="${cx - 70}" y="${y + 40}" width="140" height="14" fill="#3a4148" stroke="${INK}"/>` + T(cx + 82, y + 52, '선로 단자', 'pt3');
  h += `<rect x="${cx - 46}" y="${y + 54}" width="92" height="250" rx="6" fill="#0b0d0f" stroke="#8fa0ad" stroke-width="2"/>` + shedStack(cx, y + 64, y + 300, 46);
  for (let i = 0; i < 8; i++) h += `<rect id="pZn${i}" x="${cx - 18}" y="${y + 70 + i * 28}" width="36" height="24" fill="#3a3326" stroke="${YEL}" stroke-width="1"/>`;
  h += T(cx + 82, y + 160, '산화아연 소자', 'pt3', 'start', YEL) + T(cx + 82, y + 178, '(전압이 높으면 순간', 'pt3') + T(cx + 82, y + 196, ' 전기를 통해 줌)', 'pt3');
  h += `<rect x="${cx - 70}" y="${y + 304}" width="140" height="14" fill="#3a4148" stroke="${INK}"/><rect id="pDia" x="${cx - 24}" y="${y + 318}" width="48" height="8" fill="#555" stroke="${INK}"/>` + T(cx + 82, y + 316, '접지 단자', 'pt3') + T(cx + 82, y + 336, '피압막 (Pressure Relief Diaphragm)', 'pt3');
  return h;
}
function structDCArr(x, y) {
  let h = T(x, y, '[그림 2-76] DCArr 구조 + CT2', 'pt2');
  const cx = x + 110;
  h += `<rect x="${cx - 10}" y="${y + 40}" width="20" height="22" fill="#3a4148" stroke="${INK}"/>` + T(cx + 20, y + 52, '선로 단자', 'pt3');
  h += `<path d="M${cx - 40} ${y + 62} Q${cx - 70} ${y + 90} ${cx - 50} ${y + 110} Q${cx - 80} ${y + 140} ${cx - 60} ${y + 170} L${cx - 70} ${y + 260} H${cx + 70} L${cx + 60} ${y + 170} Q${cx + 80} ${y + 140} ${cx + 50} ${y + 110} Q${cx + 70} ${y + 90} ${cx + 40} ${y + 62} Z" fill="#0b0d0f" stroke="#8fa0ad" stroke-width="2"/>`;
  for (let i = 0; i < 6; i++) h += `<rect id="pZd${i}" x="${cx - 16}" y="${y + 80 + i * 28}" width="32" height="24" fill="#3a3326" stroke="${YEL}" stroke-width="1"/>`;
  h += T(cx + 80, y + 150, '산화아연 소자', 'pt3', 'start', YEL);
  h += `<rect x="${cx - 80}" y="${y + 260}" width="160" height="12" fill="#3a4148" stroke="${INK}"/><rect x="${cx + 50}" y="${y + 272}" width="26" height="8" fill="#555" stroke="${INK}"/>` + T(cx + 82, y + 284, '피압막', 'pt3') + T(cx - 84, y + 296, '접지 단자', 'pt3', 'end');
  h += `<path d="M${cx} ${y + 272}V${y + 320}H${cx + 140}" stroke="${LINE}" stroke-width="2" fill="none"/>` + `<g id="pCT2b"><rect x="${cx + 140}" y="${y + 296}" width="70" height="48" rx="3" fill="#0b0d0f" stroke="${INK}"/></g>` + T(cx + 175, y + 326, 'CT2', 'ptm', 'middle') + T(cx + 140, y + 366, '방전 전류 검출 → ArrOCR', 'pt3');
  return h;
}
function structMFs(x, y) {
  let h = T(x, y, '[그림 2-78] MFs (주 퓨즈) 구조', 'pt2');
  const y0 = y + 120;
  [x + 60, x + 280].forEach(cx => { h += `<rect x="${cx - 12}" y="${y0 + 30}" width="24" height="120" fill="#0b0d0f" stroke="#8fa0ad"/>` + shedStack(cx, y0 + 40, y0 + 150, 12); });
  h += `<rect x="${x + 30}" y="${y0 - 6}" width="290" height="40" rx="18" fill="#141618" stroke="${INK}" stroke-width="2"/>` + T(x + 175, y0 - 16, '붕산이 든 원통 (붕산 통)', 'pt3', 'middle');
  h += `<path id="pFw" d="M${x + 50} ${y0 + 14}H${x + 260}" stroke="${YEL}" stroke-width="3"/>`;
  h += `<path id="pFsp" d="M${x + 260} ${y0 + 14} l6 -8 l6 16 l6 -16 l6 16 l6 -16 l6 16 l6 -8" stroke="#9fb0bd" stroke-width="2" fill="none"/>` + T(x + 290, y0 - 34, '스프링이 당김', 'pt3', 'middle');
  h += `<rect id="pBtn" x="${x + 320}" y="${y0 + 4}" width="18" height="20" fill="${RED}"/>` + T(x + 320, y0 + 46, '적색 단추', 'pt3', 'start', RED);
  h += `<text id="pBtnT" x="${x + 320}" y="${y0 + 64}" class="pt3"></text><text id="pSteam" x="${x + 175}" y="${y0 + 74}" class="pt3" text-anchor="middle"></text>`;
  h += T(x, y0 + 190, '과대 전류 → 퓨즈 용단 → 스프링 힘으로 끊긴 퓨즈가 Arc와 함께 붕산 통으로 빨려 들어감', 'pt3');
  h += T(x, y0 + 210, 'Arc 열로 붕산 → 물 → 수증기 → 수증기가 소호(消弧: 아크를 끔) · 용단되면 적색 단추 30mm 탈출', 'pt3');
  return h;
}
function structCT1(x, y) {
  let h = T(x, y, 'CT1 (변류기) · ACOCR (교류 과전류 계전기)', 'pt2');
  const cx = x + 150, cy = y + 170;
  h += `<path id="pPri" d="M${cx} ${y + 40}V${y + 300}" stroke="${INK}" stroke-width="5"/>` + T(cx + 10, y + 52, 'MFs에서', 'pt3') + T(cx + 10, y + 296, '→ MT 쪽', 'pt3');
  h += `<ellipse cx="${cx}" cy="${cy}" rx="70" ry="22" fill="none" stroke="#9fb0bd" stroke-width="10"/>` + T(cx - 84, cy + 5, '철심', 'pt3', 'end');
  for (let i = 0; i < 7; i++) h += `<path d="M${cx + 30 + i * 6} ${cy - 22} v44" stroke="${ORG}" stroke-width="1.5"/>`;
  h += `<path d="M${cx + 70} ${cy}H${cx + 160}V${cy + 70}" stroke="${ORG}" stroke-width="1.5" fill="none"/>` + COIL('pACOCRb', cx + 160, cy + 82) + T(cx + 160, cy + 116, 'ACOCR', 'ptm', 'middle') + T(cx + 80, cy - 34, '2차 코일', 'pt3', 'start', ORG);
  h += T(x, y + 330, '큰 전류가 흐르는 1차 도체를 철심이 감싸고, 2차 코일에 작은 전류로 바꿔 계전기로', 'pt3');
  return h;
}

/* ---------- 표시등 ---------- */
function lamps() {
  let h = T(1230, 86, '운전실 표시 · 모니터', 'pt2');
  [['lFault', 'Fault등', RED], ['lSide', '차측등 (백색)', WHT], ['lAC', 'AC등', YEL], ['lMcbOff', 'MCB OFF등', ORG]].forEach(([id, n], i) => { const x = 1250 + (i % 2) * 170, y = 120 + Math.floor(i / 2) * 50; h += `<circle id="${id}" cx="${x}" cy="${y}" r="12" fill="#1a1d20" stroke="${LINE}"/>` + T(x + 20, y + 5, n, 'pt3'); });
  h += `<rect x="1236" y="215" width="330" height="44" rx="4" fill="#06120c" stroke="${LINE}"/>` + `<text id="lMon" x="1250" y="243" class="ptm" style="fill:${GRN}"></text>`;
  return h;
}

/* ---------- 상황별 차례 ---------- */
// [초, 할 일(키), 설명]
const SC_ = {
  norm: [[0, 'ok', '정상 교류 구간: 전차선 AC 25kV → Pan → MCB → ADCg(AC 측) → MFs → CT1 → MT. 피뢰기는 평소엔 전기를 안 통함 (절연)']],
  surge: [[0.5, 'bolt', '① 운행 중 낙뢰 등 외부 Surge(갑자기 튀는 높은 전압) 발생'], [1.2, 'acarr', '② ACArr(교류 피뢰기)가 방전 지연 없이 바로 접지로 흘려보냄 (산화아연 소자가 순간 도통)'], [2.2, 'subtrip', '③ 전차선 전기가 접지됨 → 변전소 급전 측 차단기 차단 → 전차선 단전 (고장 표시등은 안 켜짐)'], [4, 'refeed', '④ 급전 뒤 MCB를 넣는 순간 또 단전 → ACArr 동작 차량 (EGS 용착은 Pan 상승 순간 단전 → 구분)'], [5.5, 'note', '⑤ 조치: M′차 MCB를 순서대로 투입 → 투입 순간 단전되는 차량을 완전 부동 취급 + 연장 급전 후 운행']],
  acmo: [[0.3, 'acmo', '① 교류 모진: 교류 구간인데 ADCg가 DC 측 (교-직 절환 취급 잘못) → AC 25kV가 직류 회로로 들어옴'], [1.2, 'dcarr', '② DCArr(직류 피뢰기)가 방전 지연 없이 접지 → 변전소 급전 측 차단기 차단 → 전차선 단전'], [2.2, 'ct2', '③ 접지 쪽 CT2(모진 보호용 변류기)가 방전 전류 검지 → 2차 측 ArrOCR 여자 → MCB 사고 차단'], [3.2, 'lampsA', '④ Fault등 · 고장 차량 차측등(백색) 점등, 모니터 "AC 1차 과전류", 단전으로 AC등 소등 · 전체 MCB 차단 → MCB OFF등'], [4.5, 'note', '⑤ 조치: 즉시 EPanDS로 Pan 하강 → 다음 정차역에서 고장 차량 완전 부동 + 연장 급전. ArrOCR은 RS 전까지 동작 유지 → 고장 차량 확인 전 RS 금지']],
  dcmo: [[0.3, 'dcmo', '① 직류 모진: 직류 구간인데 ADCg가 AC 측 → 전차선 DC 1,500V가 교류 회로(MT 쪽)로 흐름'], [1.2, 'mfs', '② 과대 전류 → MFs 용단 → AC 측 회로 차단, MT 전원 공급 차단. 적색 단추 30mm 탈출'], [2.4, 'quiet', '③ MFs가 끊겨도 MCB 차단 · 고장 표시등 없음, MCB 투입 · 차단도 정상 → 눈치채기 어려움'], [3.6, 'acin', '④ 그 뒤 교류 구간에 들어가면 MT · C/I · TM · SIV 모두 전원 없음 → SIV 정지로 MTOM 정지 → MTOFR → MTOFTD → MTOFTR → 60초 뒤 MTAR → 그 차 MCB 차단'], [5, 'note', '⑤ 조치: 적색 단추가 30mm 나온 차량(MFs 용단 확인) → 완전 부동 취급 + 연장 급전 후 운행']],
  ocr: [[0.3, 'oc', '① CT1(MFs와 MT 사이)이 MT 쪽으로 흐르는 과전류 검지'], [1.2, 'acocr', '② ACOCR(M′차 하부 AC Control Box) 여자 → MCB 사고 차단'], [2.2, 'lampsO', '③ 고장 차량 MCB 사고 차단 → MCB 양 소등, Fault등 · 고장 차량 차측등(백색) 점등, 모니터 "AC 1차 과전류" → 조치: 1차 RS 취급으로 복귀'], [3.4, 'note', '④ 단, MCB 투입 때 · 교-교 절연 구간 통과 중 · 순간 단전 후 급전 때는 ACOCR이 여자돼도 MCBTR 0.5초 시한으로 MCB 차단 방지'], [4.4, 'note2', '⑤ MT 쪽으로 대(大)전류가 들어오면 ACOCR보다 MFs 용단으로 MT를 보호']],
};

SC.prot74 = {
  t: 0,
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'pv'),
  build: S => {
    SC.prot74.t = 0;
    const v = V(S, 'pv');
    const st = { norm: structACArr, surge: structACArr, acmo: structDCArr, dcmo: structMFs, ocr: structCT1 }[v](810, 86);
    return `<g id="ptroot">` + T(30, 50, '보호 기기 — ACArr · DCArr · CT2 · MFs · CT1 · ACOCR (2.4.2 ~ 2.4.4)', 'pt1') + circuit() + `<g>${st}</g>` + lamps() + `<g>${[0, 1, 2, 3, 4].map(i => `<text id="ptl${i}" x="30" y="${600 + i * 26}" class="pt3"></text>`).join('')}</g></g>`;
  },
  tick: (dt, S) => {
    const me = SC.prot74, $ = id => document.getElementById(id); if (!$('ptroot')) return;
    me.t += dt; const v = V(S, 'pv'), seq = SC_[v], done = new Set(), L = [];
    seq.forEach(([t, k, s]) => { if (me.t >= t) { done.add(k); L.push(s); } });
    const has = k => done.has(k);
    const dcSys = v === 'dcmo', adcDC = v === 'acmo' || v === 'dcmo' ? v === 'acmo' : false;
    const catDead = has('subtrip') && !(has('refeed') && me.t < 4.6) || has('dcarr');
    const cat = $('pCat'), ct = $('pCatT');
    const catCol = catDead ? DIM : (dcSys ? YEL : '#ff8a5a');
    if (cat) { cat.style.stroke = catCol; cat.setAttribute('stroke-dasharray', catDead ? '10 8' : ''); }
    if (ct) { ct.textContent = catDead ? '전차선 단전' : (dcSys ? '전차선 DC 1,500V' : '전차선 AC 25kV'); ct.style.fill = catDead ? RED : INK; }
    const bolt = $('pBolt'); if (bolt) bolt.setAttribute('opacity', v === 'surge' && me.t > 0.4 && me.t < 1.6 ? (Math.sin(me.t * 50) > 0 ? 1 : 0.2) : 0);
    const adc = $('pADCg'); if (adc) adc.setAttribute('x2', adcDC || v === 'acmo' ? 410 : 350);
    // 통전 선
    const live = new Set(), red = new Set();
    if (!catDead) { live.add('wP0'); if (!has('acocr') && !has('ct2')) live.add('wP1'); }
    const mcbOn = !(has('acocr') || has('ct2') || has('acin'));
    if (!catDead && mcbOn) {
      if (v === 'acmo') ['wD0', 'wD1', 'wD1h', 'wD2', 'wR0'].forEach(k => live.add(k));
      else if (!(v === 'dcmo' && has('mfs'))) ['wC0', 'wC1', 'wC2'].forEach(k => live.add(k));
      else live.add('wC0');
    }
    if (v === 'surge' && has('acarr') && !has('subtrip')) ['wP0', 'wA0', 'wA1'].forEach(k => red.add(k));
    if (v === 'acmo' && has('dcarr') && me.t < 2.6) ['wP0', 'wP1', 'wD0', 'wR0', 'wR1', 'wR2'].forEach(k => red.add(k));
    if (v === 'dcmo' && me.t > 0.3 && !has('mfs')) ['wP0', 'wP1', 'wC0', 'wC1', 'wC2'].forEach(k => red.add(k));
    if (v === 'ocr' && has('oc') && !has('acocr')) ['wP0', 'wP1', 'wC0', 'wC1', 'wC2'].forEach(k => red.add(k));
    document.querySelectorAll('#ptroot .ptw').forEach(e => { e.style.stroke = red.has(e.id) ? RED : live.has(e.id) ? (dcSys ? YEL : '#ff8a5a') : ''; e.style.strokeWidth = red.has(e.id) ? 4 : live.has(e.id) ? 3 : ''; e.setAttribute('stroke-dasharray', red.has(e.id) ? '6 5' : ''); e.setAttribute('stroke-dashoffset', -me.t * 50); });
    const hl = (id, on, col = RED) => { const g = $(id); if (g) g.querySelectorAll('rect,circle,path').forEach(x => { x.style.stroke = on ? col : ''; }); };
    hl('pACArr', v === 'surge' && has('acarr')); hl('pDCArr', v === 'acmo' && has('dcarr')); hl('pCT2', has('ct2')); hl('pArrOCR', has('ct2'), YEL);
    hl('pCT1', has('oc')); hl('pACOCR', has('acocr'), YEL); hl('pMFs', has('mfs'));
    const mx = $('pMFsX'); if (mx) mx.setAttribute('opacity', has('mfs') ? 1 : 0); const mw = $('pMFsW'); if (mw) mw.setAttribute('opacity', has('mfs') ? 0.2 : 1);
    const mcbx = $('pMCBx'); if (mcbx) mcbx.setAttribute('opacity', mcbOn ? 0 : 1);
    const t1 = $('pTrip1'), t2 = $('pTrip2'); if (t1) t1.setAttribute('opacity', has('acocr') ? 1 : 0); if (t2) t2.setAttribute('opacity', has('ct2') ? 1 : 0);
    [t1, t2].forEach(e => e && e.setAttribute('stroke-dashoffset', -me.t * 40));
    // 구조 그림 반응
    for (let i = 0; i < 8; i++) { const z = $('pZn' + i); if (z) z.style.fill = v === 'surge' && has('acarr') && !has('subtrip') ? '#ff8a5a' : '#3a3326'; const d = $('pZd' + i); if (d) d.style.fill = v === 'acmo' && has('dcarr') && me.t < 2.6 ? '#ff8a5a' : '#3a3326'; }
    const ctb = $('pCT2b'); if (ctb) ctb.querySelector('rect').style.stroke = has('ct2') ? RED : '';
    const fw = $('pFw'); if (fw) { fw.setAttribute('d', has('mfs') ? 'M860 220H900M1020 220H1070' : 'M860 220H1070'); fw.style.stroke = v === 'dcmo' && me.t > 0.3 && !has('mfs') ? RED : YEL; }
    const btn = $('pBtn'); if (btn) btn.setAttribute('x', has('mfs') ? 1130 + Math.min(30, (me.t - 1.2) * 60) : 1130);
    const bt = $('pBtnT'); if (bt) bt.textContent = has('mfs') ? '30mm 탈출!' : '';
    const sm = $('pSteam'); if (sm) sm.textContent = has('mfs') && me.t < 3 ? 'Arc → 붕산 → 물 → 수증기 → 소호' : '';
    const pri = $('pPri'); if (pri) pri.style.stroke = v === 'ocr' && has('oc') && !has('acocr') ? RED : INK;
    hl('pACOCRb', has('acocr'), YEL);
    // 표시등
    const lampOn = (id, on, col) => { const e = $(id); if (e) e.style.fill = on ? col : '#1a1d20'; };
    const flt = has('lampsA') || has('lampsO');
    lampOn('lFault', flt, RED); lampOn('lSide', flt, WHT); lampOn('lAC', !catDead && !dcSys && !(has('acin')), YEL); lampOn('lMcbOff', !mcbOn || has('acin'), ORG);
    const mon = $('lMon'); if (mon) mon.textContent = flt ? '고장 차량: AC 1차 과전류' : (v === 'dcmo' && has('quiet') ? '(MFs 용단은 표시 없음)' : '정상');
    for (let i = 0; i < 5; i++) { const e = $('ptl' + i); if (e && e.textContent !== (L[i] || '')) e.textContent = L[i] || ''; }
  },
};

const st = document.createElement('style');
st.textContent = `.pt1{font-size:18px;fill:#e8ecef;font-family:var(--kr);font-weight:500}.pt2{font-size:14.5px;fill:#d8dde2;font-family:var(--kr)}.pt3{font-size:13px;fill:#b8c0c7;font-family:var(--kr)}.ptm{font-size:12.5px;fill:#d8dde2;font-family:var(--mono)}
#ptroot .ptw{fill:none;stroke:${LINE};stroke-width:2}#ptroot .ptb{fill:#0b0d0f;stroke:${LINE};stroke-width:1.6}#ptroot .ptk{stroke:${INK};stroke-width:1.8;fill:none}`;
document.head.appendChild(st);

TABLES.ck74 = [{ title: '보호 기기 한눈에 (2.4.2 ~ 2.4.4)', head: ['기기', '위치', '역할', '동작하면', '조치'], rows: [
  ['ACArr 교류 피뢰기', "M'차 옥상", '낙뢰 등 외부 Surge를 접지로', '전차선 단전, 고장 표시등 없음, 급전 뒤 MCB 투입 순간 단전', "M'차 MCB를 순서대로 투입 → 단전 차량 완전 부동 + 연장 급전"],
  ['DCArr 직류 피뢰기 + CT2', "M'차 옥상 (CT2는 DCArr 접지 쪽)", '교류 모진 · 직류 구간 Surge를 접지로, CT2가 방전 전류 검출', 'ArrOCR → MCB 사고 차단, Fault등 · 차측등(백색), "AC 1차 과전류", AC등 소등, MCB OFF등', '즉시 EPanDS → 다음 역 완전 부동 + 연장 급전, 확인 전 RS 금지'],
  ['MFs 주 퓨즈', "M'차 옥상, ADCg와 MT 사이", '과대 전류(직류 모진)로 MT 소손 방지', '용단 · 적색 단추 30mm 탈출, MCB · 표시등 변화 없음 → 교류 구간에서 60초 뒤 MTAR → MCB 차단', '완전 부동 + 연장 급전'],
  ['CT1 · ACOCR', "M'차 하부 (CT1: MFs와 MT 사이, ACOCR: AC Control Box)", 'MT 쪽 과전류 검지', 'MCB 사고 차단, Fault등 · 차측등(백색), "AC 1차 과전류" (투입 · 절연구간 · 순간 단전 땐 MCBTR 0.5초로 방지)', '1차 RS 취급으로 복귀'],
] }];

const AT = [1400, 400];
const SP = (pv, extra) => ({ scene: 'prot74', at: AT, set: { pv }, ...extra });
TOPICS.push({
  id: 'ck74', tab: 'ckt', ic: 'Arr', name: '보호 기기 — ACArr · DCArr · CT2 · MFs · CT1 · ACOCR (그림 2-74 ~ 2-80)', scene: 'prot74', pins: [], no3d: true, ctl: ['ov_pv', 'ov_pgo'],
  steps: [
    { v3d: 'Mp', hl: ['acarr', 'dcarr', 'mfs', 'rct'], cap: '이 기기들은 <b>M′차 옥상</b>에 있어요 (ACOCR만 하부 AC Control Box). 빨갛게 표시된 것: ACArr · DCArr · MFs · 변류기(CT).', dur: 9000 },
    SP('norm', { cap: '<b>ACArr</b>(AC Arrester, 교류 피뢰기) 구조 (그림 2-74): 위 <b>선로 단자</b>, 안에 <b>산화아연 소자</b>, 아래 <b>접지 단자</b>와 <b>피압막</b>. 평소엔 전기를 안 통하다가 Surge 같은 높은 전압이 오면 순간 통해서 접지로 흘려보내요.', dur: 13000 }),
    SP('surge', { cap: '<b>ACArr 동작 (그림 2-75)</b>: 낙뢰 Surge → <b>방전 지연 없이</b> 접지 → 변전소 급전 측 차단기 차단 → <b>전차선 단전</b>. 반복되는 낙뢰에도 견뎌요. <b>고장 표시등은 안 켜짐</b>. 급전 뒤 <b>MCB 투입 순간 단전</b> → M′차 MCB를 순서대로 넣어 찾기.', dur: 16000 }),
    SP('acmo', { cap: '<b>DCArr</b>(DC Arrester) + <b>CT2</b>(모진 보호용 변류기, DCArr 접지 쪽) (그림 2-76 · 2-77): <b>교류 모진</b>(교류 구간인데 ADCg가 DC 측) 때 AC 25kV가 직류 회로로 → DCArr 접지 → 단전, CT2 → <b>ArrOCR</b> → MCB 사고 차단.', dur: 16000 }),
    SP('acmo', { cap: '교류 모진 표시: <b>Fault등 · 고장 차량 차측등(백색)</b>, 모니터 <b>"AC 1차 과전류"</b>, AC등 소등, 전체 MCB OFF등. 조치: <b>즉시 EPanDS</b> → 다음 정차역 완전 부동 + 연장 급전. ArrOCR은 RS 전까지 유지 → <b>고장 차량 확인 전 RS 금지</b>.', dur: 15000 }),
    SP('dcmo', { cap: '<b>MFs</b>(Main Fuse, 주 퓨즈, 그림 2-78 · 2-79): ADCg와 MT 사이. <b>직류 모진</b>(직류 구간인데 ADCg가 AC 측)으로 DC 1,500V가 교류 회로로 → <b>용단</b> → MT 보호. 붕산 통 속 퓨즈를 스프링이 당겨 아크를 끄고(소호), <b>적색 단추 30mm 탈출</b>.', dur: 16000 }),
    SP('dcmo', { cap: 'MFs 용단 특징: <b>MCB 차단 · 고장 표시등 없음</b>, MCB 투입 · 차단도 정상! 교류 구간에 들어가면 모든 부하 정지 → MTOM 정지 → MTOFR → MTOFTD → MTOFTR → <b>60초 뒤 MTAR → MCB 차단</b>. 적색 단추로 확인 → 완전 부동 + 연장 급전.', dur: 16000 }),
    SP('ocr', { cap: '<b>CT1 · ACOCR</b>(AC Over Current Relay, 교류 과전류 계전기, 그림 2-80): CT1(MFs와 MT 사이)이 MT 쪽 과전류 검지 → ACOCR 여자 → <b>MCB 사고 차단</b> → Fault등 · 차측등(백색) · "AC 1차 과전류" → <b>1차 RS로 복귀</b>.', dur: 15000 }),
    SP('ocr', { cap: '단, <b>MCB 투입 때 · 교-교 절연 구간 · 순간 단전 후 급전</b> 때는 돌입 전류로 ACOCR이 여자돼도 <b>MCBTR 0.5초</b>로 차단을 막아요 (그림 2-66 화면 참고). 아주 큰 전류는 <b>MFs 용단</b>이 MT를 지켜요. 아래 표로 네 기기 비교!', dur: 14000 }),
  ],
});
})();
// 2.5 운행 취급 회로(scenes10.js의 ck81 · ck82)는 2.4 보호 기기 뒤로
(() => { const ids = ['ck81', 'ck82'], mv = TOPICS.filter(t => ids.includes(t.id)); mv.forEach(t => TOPICS.splice(TOPICS.indexOf(t), 1)); TOPICS.push(...mv); })();
