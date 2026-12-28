/* =========================================================
   EMU CODEX 장면 18 — 3장 견인 장치 · 주 변환장치(C/I)
   · mt314 : 주 변환장치의 구성(그림 3-14) — 주변압기 MT부터 유도전동기까지 동력 · 회생제동 흐름(그림 3-5 ~ 3-8) · 평활(FC)
   · ci32  : C/I 전압 변환 — PWM 컨버터 정류(그림 3-15) · 승압 초퍼(그림 3-16) · 역률 · 정전압 제어 ·
             3.2.2.1 구성과 작용(전력변환장치부 + 견인제어장치 TCU부, 보호회로) — SIV 그림 4-4 화면처럼 상황 버튼
   사용자 요청 2026-12-28. 글씨 클래스는 scenes13.js의 vv1 · vv2 · vv3 · vvm.
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#5b636b', LINE = '#8a939b', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', PUR = '#b08cff', ORG = '#ffa64d';
const CAC = '#ff8a5a', CDC = YEL, C3 = GRN, CRG = BLU;
const V = (S, k) => S[k] || OVCTL[k].def;
const f1 = x => (+x).toFixed(1), rad = d => d * Math.PI / 180;
const T = (x, y, s, c = 'vv2', a = 'start', fill, id) => `<text${id ? ` id="${id}"` : ''} x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const L = (x1, y1, x2, y2, c = LINE, w = 2, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${ex}/>`;
const BOX = (x, y, w, h, t, sub, id, c = INK) => `<g id="${id || ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#0d1114" stroke="${c}" stroke-width="2"/>${T(x + w / 2, y + h / 2 - (sub ? 4 : -6), t, 'vv2', 'middle', '#e8ecef')}${sub ? T(x + w / 2, y + h / 2 + 18, sub, 'vv3', 'middle') : ''}</g>`;
const B = s => `<tspan style="fill:#fff;font-weight:600">${s}</tspan>`;

Object.assign(window.OVCTL, {
  cmv: { label: '보기', def: 'blk', rebuild: true, opts: [['blk', '① 구성 · 전기 흐름 (그림 3-14)'], ['fc', '② 평활 (FC)']] },
  cmsys: { label: '구간', def: 'AC', opts: [['AC', '교류 구간'], ['DC', '직류 구간']] },
  cmrun: { label: '운전', def: 'pow', opts: [['pow', '동력 운전'], ['brk', '회생제동']] },
  civ: { label: '보기', def: 'rect', rebuild: true, opts: [['rect', '① 정류 (그림 3-15)'], ['boost', '② 승압 초퍼 (그림 3-16)'], ['cv', '③ 정전압 · 역률'], ['tcu', '④ 구성 · 보호 (3.2.2.1)']] },
  cisw: { label: '소자', def: 'on', opts: [['on', '제어소자 ON'], ['off', '제어소자 OFF'], ['auto', '자동 반복']] },
  cild: { label: '부하', def: 'n', opts: [['lo', '부하 늘어남 (전압 ↓)'], ['n', '보통'], ['hi', '회생 들어옴 (전압 ↑)']] },
  citc: { label: '상황', def: 'ok', opts: [['ok', '정상 동력 운전'], ['lt', '가벼운 고장'], ['hv', '중고장 (교류 구간)']] },
  cigo: { label: '다시', def: 'x', opts: [['go', '▶ 처음부터']], live: () => { SC.ci32.t = 0; SC.mt314.t = 0; return false; } },
});

/* =========================================================
   mt314 — 그림 3-14 구성 + 그림 3-5 ~ 3-8 흐름
   ========================================================= */
const Y0 = 150;
const NODE = {
  cat: [60, 80], pan: [160, 120], mcb: [160, 200], adc: [160, 280], mt: [160, 400], conv: [470, 400], fc: [720, 400], inv: [930, 400], im: [1290, 400], hb: [470, 250],
};
// 선 (흐름 경로): [id, 점들, AC 구간에서 쓰나, DC 구간에서 쓰나, 색, 글자]
const SEG = [
  ['s_cat', [[60, 100], [160, 100], [160, 128]], 1, 1],
  ['s_pm', [[160, 150], [160, 186]], 1, 1],
  ['s_ma', [[160, 214], [160, 262]], 1, 1],
  ['s_amt', [[160, 298], [160, 348]], 1, 0],
  ['s_mtc1', [[220, 380], [380, 380]], 1, 0], ['s_mtc2', [[220, 420], [380, 420]], 1, 0],
  ['s_cfc', [[560, 400], [690, 400]], 1, 0],
  ['s_adc_hb', [[178, 280], [380, 280], [400, 250]], 0, 1], ['s_hb_fc', [[560, 250], [640, 250], [640, 370], [690, 385]], 0, 1],
  ['s_fci', [[750, 400], [840, 400]], 1, 1],
  ['s_im', [[1020, 400], [1180, 400]], 1, 1],
];
function buildMT(S) {
  const sys = V(S, 'cmsys'), brk = V(S, 'cmrun') === 'brk';
  let h = T(40, 50, '[그림 3-14] 주 변환장치의 구성 — 주변압기(MT)에서 유도전동기까지', 'vv1');
  h += `<line x1="20" y1="100" x2="300" y2="100" stroke="${sys === 'AC' ? CAC : CDC}" stroke-width="3"/>` + T(30, 92, sys === 'AC' ? '전차선 AC 25,000V' : '전차선 DC 1,500V', 'vv3', 'start', sys === 'AC' ? CAC : CDC);
  h += `<path d="M135 150 L160 128 L185 150 M140 150 H180" stroke="${INK}" stroke-width="2.2" fill="none"/>` + T(195, 146, '팬터그래프', 'vv3');
  h += BOX(130, 186, 60, 28, 'MCB', '', 'mbMcb') + T(200, 206, '주차단기', 'vv3');
  h += `<g id="mbAdc"><rect x="130" y="262" width="60" height="36" rx="4" fill="#0d1114" stroke="${INK}" stroke-width="2"/>${T(160, 286, sys, 'vv2', 'middle', sys === 'AC' ? CAC : CDC)}</g>` + T(200, 300, '교직절환기 (ADCg)', 'vv3');
  // MT
  const mtOn = sys === 'AC';
  h += `<g opacity="${mtOn ? 1 : 0.35}"><rect x="100" y="348" width="120" height="120" rx="8" fill="#141a1e" stroke="${mtOn ? ORG : DIM}" stroke-width="2.5"/>`;
  h += `<path d="M130 365 q8 8 0 16 q8 8 0 16 q8 8 0 16 q8 8 0 16 q8 8 0 16" stroke="${CAC}" stroke-width="2.4" fill="none"/>`;
  h += `<path d="M190 365 q-8 8 0 16 q-8 8 0 16 M190 415 q-8 8 0 16 q-8 8 0 16" stroke="${YEL}" stroke-width="2.4" fill="none"/>`;
  h += T(160, 490, '주변압기 (MT)', 'vv2', 'middle', mtOn ? ORG : DIM) + T(160, 512, '1차 25,000V → 2차 840V × 2', 'vv3', 'middle') + '</g>';
  h += T(300, 372, 'AC 840V', 'vvm', 'middle', mtOn ? CAC : DIM) + T(300, 444, 'AC 840V', 'vvm', 'middle', mtOn ? CAC : DIM);
  // 고속도차단기 (직류)
  h += `<g opacity="${sys === 'DC' ? 1 : 0.35}">` + BOX(380, 230, 180, 44, '고속도차단기', '', 'mbHb') + T(470, 222, '직류 구간만', 'vv3', 'middle') + '</g>';
  // 전력변환장치부
  h += `<rect x="360" y="320" width="690" height="160" rx="10" fill="none" stroke="${DIM}" stroke-dasharray="7 5"/>` + T(372, 314, '전력변환장치부 (주 변환장치 C/I)', 'vv3', 'start', '#8f99a2');
  h += `<g opacity="${mtOn ? 1 : 0.35}">` + BOX(380, 350, 180, 100, '컨버터', brk ? '직류 → 단상교류' : '단상교류 → 직류', 'mbConv', mtOn ? INK : DIM) + '</g>';
  h += `<g id="mbFc"><rect x="690" y="350" width="60" height="100" rx="6" fill="#0d1114" stroke="${PUR}" stroke-width="2"/>${L(705, 390, 735, 390, PUR, 4)}${L(705, 405, 735, 405, PUR, 4)}${T(720, 438, 'FC', 'vv2', 'middle', PUR)}</g>` + T(720, 500, '평활회로부', 'vv3', 'middle', PUR);
  h += BOX(840, 350, 180, 100, '인버터', brk ? '3상교류 → 직류' : '직류 → 3상교류', 'mbInv');
  h += T(625, 392, sys === 'AC' ? 'DC 1,800V' : 'DC 1,500V', 'vvm', 'middle', CDC, 'mbVdc');
  h += T(1100, 380, 'AC 0~1,100V', 'vvm', 'middle', C3) + T(1100, 424, '0~200Hz · 3상', 'vvm', 'middle', C3);
  // 유도전동기 4대 + 속도검출기
  for (let i = 0; i < 4; i++) { const y = 300 + i * 66; h += `<g id="mbIM${i}"><circle cx="1290" cy="${y + 30}" r="26" fill="#141a1e" stroke="${C3}" stroke-width="2"/>${T(1290, y + 36, 'IM', 'vv3', 'middle', C3)}<g id="mbRot${i}"><line x1="1290" y1="${y + 30}" x2="1290" y2="${y + 10}" stroke="${INK}" stroke-width="3"/></g></g>`; if (i) h += L(1180, y + 30, 1264, y + 30, LINE, 1.5); }
  h += L(1180, 330, 1180, 528, LINE, 1.5) + L(1180, 330, 1264, 330, LINE, 1.5) + T(1290, 290, '유도전동기 (4대)', 'vv3', 'middle', C3);
  h += BOX(1360, 380, 120, 44, '속도검출기', '', 'mbSp');
  // TCU
  h += `<rect x="360" y="560" width="1120" height="150" rx="10" fill="#0a0d10" stroke="${BLU}" stroke-dasharray="6 4"/>` + T(372, 552, '견인제어장치부 (TCU: Traction Control Unit) — 마이크로프로세서', 'vv3', 'start', BLU);
  [['구동회로', 380], ['연산회로', 600], ['전압/전류 검출회로', 820], ['속도검출회로', 1100], ['보호회로', 1300]].forEach(([n, x]) => h += BOX(x, 600, n.length > 6 ? 220 : 160, 46, n, '', '', BLU));
  h += T(600, 690, '← 속도 제어 신호 (동력제어기 · 주간제어기)', 'vv3');
  h += `<path d="M460 600 V455 M710 600 V455 M1180 600 V528 M1420 600 V424" stroke="${BLU}" stroke-width="1.4" fill="none" stroke-dasharray="4 4"/>` + T(468, 524, '주파수 · 전압 제어 신호 (소자 ON/OFF)', 'vv3', 'start', BLU);
  // 흐름 선
  h += '<g id="mbFlow">' + SEG.map(([id, pts]) => `<path id="${id}" d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="${DIM}" stroke-width="3"/>`).join('') + '</g>';
  h += `<text id="mbStep" x="40" y="748" class="vv2" style="fill:${YEL}"></text>`;
  return h;
}
const ORDER = { AC: ['s_cat', 's_pm', 's_ma', 's_amt', 's_mtc1', 's_mtc2', 's_cfc', 's_fci', 's_im'], DC: ['s_cat', 's_pm', 's_ma', 's_adc_hb', 's_hb_fc', 's_fci', 's_im'] };
const STEPTXT = {
  ACpow: '교류 25,000V → 팬터그래프 → 주차단기 → 교직절환기 → 주변압기(AC 840V×2) → 컨버터(AC → DC 1,800V) → FC → 인버터(DC → 3상 AC) → 유도전동기',
  ACbrk: '유도전동기 회생 전류 → 인버터(컨버터 역할, AC → DC) → FC → 컨버터(인버터 역할, DC → AC) → 주변압기 → 교직절환기 → 주차단기 → 팬터그래프 → 전차선',
  DCpow: '직류 1,500V → 팬터그래프 → 주차단기 → 교직절환기 → 고속도차단기 → FC → 인버터(DC → 3상 AC) → 유도전동기  (주변압기 · 컨버터 사용 안 함)',
  DCbrk: '유도전동기 회생 전류 → 인버터(컨버터 역할, AC → DC) → FC → 고속도차단기 → 교직절환기 → 주차단기 → 팬터그래프 → 전차선',
};
function tickMT(S, me, dt) {
  const $ = id => document.getElementById(id); if (!$('mbFlow')) return;
  const sys = V(S, 'cmsys'), brk = V(S, 'cmrun') === 'brk';
  me.t += dt; const ord = brk ? [...ORDER[sys]].reverse() : ORDER[sys], n = ord.length, reveal = Math.min(n, me.t / 0.45);
  SEG.forEach(([id]) => { const e = $(id); if (!e) return; const k = ord.indexOf(id); const on = k >= 0 && k < reveal;
    const col = brk ? CRG : (id === 's_im' ? C3 : ['s_cat', 's_pm', 's_ma', 's_amt', 's_mtc1', 's_mtc2'].includes(id) ? (sys === 'AC' ? CAC : CDC) : CDC);
    e.setAttribute('stroke', on ? col : DIM); e.setAttribute('stroke-width', on ? 4 : 3); e.setAttribute('stroke-dasharray', on ? '12 8' : ''); e.setAttribute('stroke-dashoffset', on ? f1((brk ? 1 : -1) * me.t * 40 * (['s_amt', 's_ma', 's_pm', 's_cat'].includes(id) && !brk ? 1 : 1)) : 0); });
  const st = $('mbStep'); if (st) st.textContent = STEPTXT[sys + (brk ? 'brk' : 'pow')];
  for (let i = 0; i < 4; i++) { const r = $('mbRot' + i); if (r) r.setAttribute('transform', `rotate(${f1((me.t * 140) % 360)} 1290 ${330 + i * 66})`); }
}
function buildFC(S) {
  const brk = V(S, 'cmrun') === 'brk';
  let h = T(40, 50, '평활회로부 — 필터커패시터(FC)가 하는 일', 'vv1');
  h += T(40, 90, `평활(平滑) = 평평하고 매끄럽게.  리플(ripple) = 잔물결처럼 출렁이는 전압.  커패시터(capacitor) = 전기를 잠깐 모아 두는 그릇(콘덴서)`, 'vv3');
  const panel = (x, y, w, t, id, c) => `<rect x="${x}" y="${y}" width="${w}" height="200" rx="6" fill="#0b0d0f" stroke="${DIM}"/>${T(x + 12, y + 24, t, 'vv2', 'start', c)}<path id="${id}" d="" fill="none" stroke="${c}" stroke-width="2.6"/>`;
  h += panel(40, 130, 470, brk ? '인버터 → FC (회생으로 만든 직류, 출렁임)' : '컨버터 출력 (정류한 직류, 출렁임)', 'fcIn', ORG);
  h += panel(560, 130, 470, 'FC 지난 뒤 (평평한 직류)', 'fcOut', CDC);
  h += panel(1080, 130, 480, brk ? 'FC → 컨버터 → 전차선으로 되돌림' : 'FC → 인버터 (펄스로 3상을 만듦)', 'fcUse', brk ? CRG : C3);
  h += `<path d="M515 230 H555" stroke="${INK}" stroke-width="2" marker-end="url(#ciArr)"/><path d="M1035 230 H1075" stroke="${INK}" stroke-width="2" marker-end="url(#ciArr)"/>`;
  // FC 그림 (물통 비유)
  const tx = 640, ty = 400;
  h += `<rect x="${tx}" y="${ty}" width="320" height="190" rx="10" fill="#0b0d0f" stroke="${PUR}" stroke-width="2"/><rect id="fcLvl" x="${tx + 6}" y="${ty + 60}" width="308" height="124" fill="${PUR}" opacity="0.35"/>` + T(tx + 160, ty + 30, '물통 비유: FC = 물탱크', 'vv2', 'middle', PUR);
  h += `<path id="fcInFlow" d="M${tx - 140} ${ty + 90} H${tx}" stroke="${ORG}" stroke-width="10" fill="none"/><path id="fcOutFlow" d="M${tx + 320} ${ty + 120} H${tx + 460}" stroke="${CDC}" stroke-width="8" fill="none"/>`;
  h += T(tx - 150, ty + 70, brk ? '들어옴: 회생 전력' : '들어옴: 출렁이는 물줄기', 'vv3', 'end') + T(tx + 470, ty + 110, brk ? '나감: 전차선으로' : '나감: 일정한 물줄기', 'vv3');
  const notes = [
    `컨버터 · 인버터는 소자를 켜고 끄며 전기를 바꾸기 때문에 전압이 ${B('출렁여요(리플)')}.`,
    `FC가 남는 전기는 모으고 모자라면 내보내서 ${B('일정한 직류')}로 만들어요 (교류 구간 DC 1,800V · 직류 구간 DC 1,500V).`,
    `회생제동 때는 만든 전기를 ${B('FC에 일단 모았다가')} 컨버터(교류 구간) 또는 전차선(직류 구간)으로 보내요.`,
    `가벼운 고장이면 소자를 OFF하고 ${B('과전압 방전 사이리스터(OVCRf)')}로 FC의 전기를 빼서 장치를 지켜요.`,
  ];
  notes.forEach((s, i) => h += T(40, 640 + i * 28, s, 'vv2'));
  return h;
}
function tickFC(S, me, dt) {
  const $ = id => document.getElementById(id); if (!$('fcIn')) return;
  me.t += dt; const brk = V(S, 'cmrun') === 'brk', ph = me.t * 2.2;
  const wave = (x0, w, f) => { let d = ''; for (let i = 0; i <= 120; i++) { const x = x0 + 12 + (w - 24) * i / 120, v = f(i / 120 * 4 * Math.PI + ph); d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(v); } return d; };
  $('fcIn').setAttribute('d', wave(40, 470, a => 230 - 60 * Math.abs(Math.sin(a)) - 20));
  $('fcOut').setAttribute('d', wave(560, 470, a => 200 + 3 * Math.sin(a * 3)));
  $('fcUse').setAttribute('d', brk ? wave(1080, 480, a => 230 - 60 * Math.sin(a)) : wave(1080, 480, a => (Math.sin(a * 5) > 0.2 ? 170 : 290)));
  const lv = $('fcLvl'); if (lv) { const k = 0.65 + 0.04 * Math.sin(ph * 2); lv.setAttribute('y', f1(400 + 184 - 178 * k)); lv.setAttribute('height', f1(178 * k)); }
  const fi = $('fcInFlow'); if (fi) fi.setAttribute('stroke-width', f1(4 + 9 * Math.abs(Math.sin(ph))));
}
SC.mt314 = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => ['cmv', 'cmsys', 'cmrun'].map(k => V(S, k)).join('|'),
  build: S => { SC.mt314.t = 0; return `<g id="cmroot"><defs><marker id="ciArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker></defs>${V(S, 'cmv') === 'fc' ? buildFC(S) : buildMT(S)}</g>`; },
  tick: (dt, S) => { const me = SC.mt314; if (V(S, 'cmv') === 'fc') tickFC(S, me, dt); else tickMT(S, me, dt); },
};

/* =========================================================
   ci32 — C/I 전압 변환 · 구성 · 보호
   ========================================================= */
function buildRect() {
  let h = T(40, 50, '[그림 3-15] PWM 컨버터의 구성과 정류작용 — 교류를 한 방향 직류로', 'vv1');
  // 브리지: 왼쪽 다리 x=330 (S1·D1 위, S3·D2 아래), 오른쪽 다리 x=560 (S2·D3 위, S4·D4 아래), 가운데 y=300에 주변압기 2차
  h += `<path d="M330 120 H1010 M330 480 H1010 M330 120 V480 M560 120 V480" stroke="${LINE}" stroke-width="2.2" fill="none"/>`;
  const dev = (x, y, s, d) => `<path d="M${x} ${y - 40} H${x - 50} V${y - 17} M${x - 50} ${y + 17} V${y + 40} H${x}" stroke="${LINE}" stroke-width="1.6" fill="none"/>` +
    `<rect x="${x - 72}" y="${y - 17}" width="44" height="34" rx="4" fill="#0d1114" stroke="${INK}"/>${T(x - 50, y + 5, s, 'vv3', 'middle')}` +
    `<path id="cr${d}" d="M${x - 13} ${y + 11} H${x + 13} L${x} ${y - 11} Z" fill="${INK}"/>${L(x - 13, y - 12, x + 13, y - 12, INK, 2.4)}` + T(x + 18, y + 5, d, 'vv3');
  h += dev(330, 210, 'S1', 'D1') + dev(330, 390, 'S3', 'D2') + dev(560, 210, 'S2', 'D3') + dev(560, 390, 'S4', 'D4');
  h += `<circle cx="330" cy="300" r="4" fill="${INK}"/><circle cx="560" cy="300" r="4" fill="${INK}"/>`;
  h += `<path d="M330 300 H380 M510 300 H560" stroke="${LINE}" stroke-width="2.2"/><path d="M380 300 q13 -26 26 0 q13 -26 26 0 q13 -26 26 0 q13 -26 26 0 q13 -26 26 0" stroke="${CAC}" stroke-width="3" fill="none"/>`;
  h += T(445, 330, '주변압기 2차', 'vv3', 'middle', CAC) + T(445, 350, 'AC 840V', 'vvm', 'middle', CAC);
  h += `<rect x="680" y="250" width="40" height="100" rx="4" fill="#0d1114" stroke="${PUR}" stroke-width="2"/>${L(686, 292, 714, 292, PUR, 4)}${L(686, 308, 714, 308, PUR, 4)}` + T(730, 305, 'FC', 'vv2', 'start', PUR);
  h += `<path d="M700 120 V250 M700 350 V480 M940 120 V240 M940 360 V480" stroke="${LINE}" stroke-width="2.2" fill="none"/>` + BOX(860, 240, 160, 120, '부하 측', '(VVVF 인버터)', '');
  h += T(770, 108, '+ (DC 1,800V)', 'vvm', 'middle', RED) + T(770, 506, '−', 'vv1', 'middle', BLU);
  // 전류 경로 (빨강: 위쪽 반주기 · 파랑: 아래쪽 반주기)
  h += `<path id="crRed" d="M380 300 H330 V120 H700 V250 M700 350 V480 H560 V300 H510" fill="none" stroke="${RED}" stroke-width="4" stroke-dasharray="12 8" opacity="0"/>`;
  h += `<path id="crBlu" d="M510 300 H560 V120 H700 V250 M700 350 V480 H330 V300 H380" fill="none" stroke="${BLU}" stroke-width="4" stroke-dasharray="12 8" opacity="0"/>`;
  // 파형
  h += `<rect x="1080" y="100" width="480" height="170" rx="6" fill="#0b0d0f" stroke="${DIM}"/>` + T(1092, 124, '입력: 교류 (방향이 번갈아 바뀜)', 'vv3', 'start', CAC) + `<path id="crAc" d="" fill="none" stroke="${CAC}" stroke-width="2.4"/>` + L(1090, 190, 1550, 190, DIM, 1);
  h += `<rect x="1080" y="300" width="480" height="170" rx="6" fill="#0b0d0f" stroke="${DIM}"/>` + T(1092, 324, '출력: 한 방향 (FC가 평평하게)', 'vv3', 'start', CDC) + `<path id="crDc" d="" fill="none" stroke="${CDC}" stroke-width="2.4"/>` + L(1090, 450, 1550, 450, DIM, 1);
  h += `<circle id="crDot1" r="6" fill="#fff"/><circle id="crDot2" r="6" fill="#fff"/>`;
  const notes = [
    `${B('정류(整流)')} = 방향이 번갈아 바뀌는 교류를 한 방향으로 흐르는 직류로 바꾸는 것. ${B('다이오드')}는 한쪽으로만 전기를 통과시켜요.`,
    `위쪽으로 흐를 때(빨강): 변압기 → D1 → FC(+) → FC(−) → D4 → 변압기.  아래쪽으로 흐를 때(파랑): 변압기 → D3 → FC(+) → FC(−) → D2 → 변압기.`,
    `→ FC 쪽은 ${B('항상 같은 방향')}. 다이오드 4개 + 전력변환 소자 S1~S4 (초기 GTO 사이리스터, 지금은 IGBT).`,
    `소자 S1~S4는 정류뿐 아니라 ${B('승압(840V → 1,800V)')}, ${B('정전압')}, ${B('역률')} 제어와 회생 때 직류 → 교류 역변환에 써요 (다음 보기).`,
  ];
  notes.forEach((s, i) => h += T(40, 560 + i * 34, s, 'vv2'));
  return h;
}
function tickRect(me, dt) {
  const $ = id => document.getElementById(id); if (!$('crRed')) return;
  me.t += dt; const ph = me.t * Math.PI * 0.5, up = Math.sin(ph) >= 0;
  $('crRed').setAttribute('opacity', up ? 1 : 0.08); $('crBlu').setAttribute('opacity', up ? 0.08 : 1);
  ['crRed', 'crBlu'].forEach(id => $(id).setAttribute('stroke-dashoffset', f1(-me.t * 50)));
  [['crD1', up], ['crD4', up], ['crD3', !up], ['crD2', !up]].forEach(([id, on]) => $(id).setAttribute('fill', on ? (up ? RED : BLU) : INK));
  const W = (y0, f, c) => { let d = ''; for (let i = 0; i <= 160; i++) { const a = i / 160 * 4 * Math.PI; d += (i ? 'L' : 'M') + f1(1092 + 456 * i / 160) + ' ' + f1(y0 - 55 * f(a)); } return d; };
  $('crAc').setAttribute('d', W(190, Math.sin)); $('crDc').setAttribute('d', W(450, a => Math.abs(Math.sin(a))));
  const a = ph % (4 * Math.PI), x = 1092 + 456 * a / (4 * Math.PI);
  $('crDot1').setAttribute('cx', f1(x)); $('crDot1').setAttribute('cy', f1(190 - 55 * Math.sin(a)));
  $('crDot2').setAttribute('cx', f1(x)); $('crDot2').setAttribute('cy', f1(450 - 55 * Math.abs(Math.sin(a))));
}
function buildBoost() {
  let h = T(40, 50, '[그림 3-16] 승압 초퍼(chopper) — 840V를 1,800V로 높이기', 'vv1');
  // 회로: 전원 V1 (x=120) → 리액터 Ls (y=180) → 노드 (x=520) → 다이오드 → C (x=820) → 인버터
  h += `<circle cx="120" cy="330" r="34" fill="#0d1114" stroke="${CAC}" stroke-width="2"/><path d="M100 330 q10 -18 20 0 q10 18 20 0" stroke="${CAC}" stroke-width="2" fill="none"/>` + T(120, 392, '전원전압 V1', 'vv3', 'middle', CAC) + T(120, 412, '(MT 2차 840V)', 'vv3', 'middle');
  h += `<path d="M120 296 V180 H250 M370 180 H520 V300 M520 380 V480 H120 V364" stroke="${LINE}" stroke-width="2.4" fill="none"/>`;
  h += `<path id="cbLs" d="M250 180 q15 -26 30 0 q15 -26 30 0 q15 -26 30 0 q15 -26 30 0" stroke="${ORG}" stroke-width="3" fill="none"/>` + T(310, 140, '리액터 (Ls)', 'vv2', 'middle', ORG) + T(310, 214, '전기를 잠깐 저장 (전류를 계속 흐르게 함)', 'vv3', 'middle');
  h += `<g id="cbSw"><rect x="490" y="300" width="60" height="80" rx="6" fill="#0d1114" stroke="${INK}" stroke-width="2"/><line id="cbSwL" x1="505" y1="360" x2="535" y2="325" stroke="${INK}" stroke-width="3"/></g>` + T(560, 346, '제어소자 (IGBT)', 'vv3');
  h += `<path d="M520 180 H640" stroke="${LINE}" stroke-width="2.4"/><path id="cbD" d="M640 166 V194 L672 180 Z M672 166 V194" fill="${INK}" stroke="${INK}" stroke-width="2"/>` + T(656, 150, '다이오드', 'vv3', 'middle');
  h += `<path d="M672 180 H1010 V250 M1010 410 V480 H520 M820 180 V290 M820 330 V480" stroke="${LINE}" stroke-width="2.4" fill="none"/>`;
  h += L(796, 290, 844, 290, PUR, 4) + L(796, 330, 844, 330, PUR, 4) + T(858, 316, 'C (FC)', 'vv2', 'start', PUR);
  h += BOX(940, 250, 140, 160, '인버터', '', '') + T(1030, 440, '승압전압 V0', 'vv3', 'start', CDC) + `<text id="cbV0" x="1030" y="466" class="vvm" text-anchor="start" style="fill:${CDC}"></text>`;
  h += `<path id="cb1" d="M120 296 V180 H370 H520 V300 M520 380 V480 H120 V364" fill="none" stroke="${RED}" stroke-width="4" stroke-dasharray="12 8"/>`;
  h += `<path id="cb2" d="M820 290 V180 H1010 V250 M1010 410 V480 H820 V330" fill="none" stroke="${RED}" stroke-width="4" stroke-dasharray="12 8"/>`;
  h += `<path id="cb3" d="M120 296 V180 H1010 V250 M1010 410 V480 H120 V364" fill="none" stroke="${BLU}" stroke-width="4" stroke-dasharray="12 8"/>`;
  h += `<text id="cbN1" x="200" y="170" class="vv2" style="fill:${RED}">①</text><text id="cbN2" x="900" y="170" class="vv2" style="fill:${RED}">②</text><text id="cbN3" x="700" y="170" class="vv2" style="fill:${BLU}">③</text>`;
  // 오른쪽: Ton / T 펄스
  h += `<rect x="1140" y="100" width="420" height="200" rx="6" fill="#0b0d0f" stroke="${DIM}"/>` + T(1152, 124, '소자 ON/OFF (Ton ÷ T가 클수록 더 높게)', 'vv3') + `<path id="cbPul" d="" fill="none" stroke="${YEL}" stroke-width="2.4"/>`;
  h += `<text id="cbState" x="1150" y="340" class="vv1" style="fill:#fff"></text>`;
  h += `<text id="cbExp1" x="1150" y="374" class="vv2"></text><text id="cbExp2" x="1150" y="402" class="vv2"></text><text id="cbExp3" x="1150" y="430" class="vv2"></text>`;
  const notes = [
    `${B('ON')}: 전원 → 리액터(Ls) → 소자로 전류 ① → 리액터에 에너지 저장. 인버터에는 콘덴서(C)에 모아 둔 전기 ②가 나가요. 다이오드는 C의 전기가 소자 쪽으로 새는 걸 막아요.`,
    `${B('OFF')}: 리액터는 흐르던 전류를 계속 흘리려 해서 → 저장한 에너지 + 전원 전압이 ${B('합쳐져')} 다이오드 → C → 인버터 ③ → 그만큼 ${B('전압이 높아짐(승압, 昇壓)')}.`,
    `그래서 전차선 ${B('AC 25,000V')} → 주변압기 2차 ${B('AC 840V × 2')} → 컨버터 → ${B('DC 1,800V')}.   초퍼(chopper) = 전기를 잘게 썰듯 켰다 껐다 하는 장치.`,
  ];
  notes.forEach((s, i) => h += T(40, 580 + i * 40, s, 'vv2'));
  return h;
}
function tickBoost(S, me, dt) {
  const $ = id => document.getElementById(id); if (!$('cb1')) return;
  me.t += dt; const mode = V(S, 'cisw'), on = mode === 'auto' ? (me.t % 3) < 1.6 : mode === 'on';
  [['cb1', on], ['cb2', on], ['cb3', !on], ['cbN1', on], ['cbN2', on], ['cbN3', !on]].forEach(([id, v]) => { const e = $(id); e.setAttribute('opacity', v ? 1 : 0.06); if (e.tagName === 'path') e.setAttribute('stroke-dashoffset', f1(-me.t * 50)); });
  $('cbSwL').setAttribute('y2', on ? 300 : 325); $('cbSwL').setAttribute('x2', on ? 520 : 535); $('cbSwL').setAttribute('stroke', on ? YEL : INK);
  $('cbD').setAttribute('fill', on ? INK : BLU);
  let d = ''; for (let i = 0; i <= 8; i++) { const x = 1160 + i * 48; d += `M${x} 270 V170 H${x + 28} V270 H${x + 48}`; } $('cbPul').setAttribute('d', d);
  $('cbV0').textContent = 'DC 1,800V';
  $('cbState').textContent = on ? '제어소자 ON — 리액터에 저장' : '제어소자 OFF — 저장한 만큼 더해서 승압';
  const ex = on ? ['① 전원 → Ls → 소자 → 전원 (빨강)', '② C → 인버터 (빨강)', '다이오드: C → 소자 쪽 역류 막음'] : ['③ 전원 + Ls → 다이오드 → C · 인버터 (파랑)', 'V0 = V1 + 리액터 전압 → 더 높음', ''];
  ex.forEach((s, i) => $('cbExp' + (i + 1)).textContent = s);
}
function buildCV() {
  let h = T(40, 50, 'PWM 컨버터의 정전압 · 역률 제어 — 출력은 늘 DC 1,800V', 'vv1');
  h += `<rect x="60" y="100" width="700" height="340" rx="8" fill="#0b0d0f" stroke="${DIM}"/>` + T(76, 126, 'FC 전압 (실제)  vs  제어 신호 전압 1,800V', 'vv2');
  h += L(80, 270, 740, 270, GRN, 2, 'stroke-dasharray="8 5"') + T(745, 274, '1,800V', 'vvm', 'start', GRN);
  h += `<path id="cvLine" d="" fill="none" stroke="${CDC}" stroke-width="3"/>`;
  h += `<text id="cvNow" x="80" y="420" class="vvm" style="fill:${CDC}"></text>`;
  h += `<rect x="820" y="100" width="740" height="150" rx="8" fill="#0d1114" stroke="${DIM}"/>`;
  [`ⓐ 제어 신호 전압 > 실제 전압 → ${B('전류를 늘려')} FC에 축적 → 직류전압 높임`, `ⓑ 제어 신호 전압 < 실제 전압 → 유효전력을 ${B('전원 쪽으로 회생')} → 직류전압 낮춤`, `ⓒ 출력전압을 ${B('DC 1,800V')}로 일정 제어 (PWM으로 평균 전압 조절)`].forEach((s, i) => h += T(836, 140 + i * 38, s, 'vv2'));
  h += `<text id="cvAct" x="836" y="290" class="vv1" style="fill:${YEL}"></text>`;
  h += `<rect x="820" y="320" width="740" height="200" rx="8" fill="#0d1114" stroke="${DIM}"/>` + T(836, 350, '역률(力率) 제어', 'vv2', 'start', YEL);
  ['역률 = 들어온 전기 중 실제로 일하는 데 쓰이는 비율 (1에 가까울수록 좋음).', '주변압기 2차 전압 · 주파수는 거의 일정 → 컨버터가 소자 ON/OFF로', '교류 쪽 전압의 크기와 위상(타이밍)을 맞춰 → 전류가 전압과 같은 박자로 흐르게.'].forEach((s, i) => h += T(836, 384 + i * 30, s, 'vv3'));
  h += `<path id="cvV" d="" fill="none" stroke="${CAC}" stroke-width="2.2"/><path id="cvI" d="" fill="none" stroke="${BLU}" stroke-width="2.2" stroke-dasharray="6 4"/>` + T(1260, 500, '전압 ―  전류 ‐‐‐ (같은 박자)', 'vv3');
  h += T(60, 480, '부하 버튼: 가속으로 전기를 많이 쓰면 전압이 내려가고, 회생 전기가 들어오면 올라가요.', 'vv3');
  h += T(60, 510, '컨버터가 그때마다 ⓐ · ⓑ로 바로잡아 1,800V를 지켜요 (그래프 모양은 이해용).', 'vv3');
  return h;
}
function tickCV(S, me, dt) {
  const $ = id => document.getElementById(id); if (!$('cvLine')) return;
  me.t += dt; me.h = me.h || []; const ld = V(S, 'cild'), dist = ld === 'lo' ? -120 : ld === 'hi' ? 120 : 0;
  me.v = me.v == null ? 1800 : me.v; const kick = (Math.floor(me.t / 4) % 2 === 0 && me.t % 4 < 0.3) ? dist : 0;
  me.v += kick * dt * 4 + (1800 - me.v) * Math.min(1, dt * 1.6);
  me.h.push(me.v); if (me.h.length > 220) me.h.shift();
  const y = v => 270 - Math.max(-180, Math.min(180, v - 1800)) * 0.8;
  $('cvLine').setAttribute('d', me.h.map((v, i) => (i ? 'L' : 'M') + f1(80 + i * 3) + ' ' + f1(y(v))).join(''));
  $('cvNow').textContent = `지금 FC 전압 ${Math.round(me.v).toLocaleString()}V`;
  $('cvAct').textContent = me.v < 1790 ? 'ⓐ 실제 < 1,800 → 전류 늘려 충전 중' : me.v > 1810 ? 'ⓑ 실제 > 1,800 → 전원 쪽으로 회생 중' : 'ⓒ 1,800V 유지';
  let a = '', b = ''; for (let i = 0; i <= 80; i++) { const x = 836 + i * 5, t = i / 80 * 4 * Math.PI + me.t * 3; a += (i ? 'L' : 'M') + f1(x) + ' ' + f1(460 - 22 * Math.sin(t)); b += (i ? 'L' : 'M') + f1(x) + ' ' + f1(460 - 16 * Math.sin(t)); }
  $('cvV').setAttribute('d', a); $('cvI').setAttribute('d', b);
}
function buildTCU(S) {
  const tc = V(S, 'citc');
  let h = T(40, 50, '3.2.2.1 주 변환장치의 구성과 작용 — 전력변환장치부 + 견인제어장치(TCU)부', 'vv1');
  h += `<line x1="40" y1="110" x2="220" y2="110" stroke="${CAC}" stroke-width="3" id="tcCat"/>` + T(40, 100, '전차선 (교류 구간)', 'vv3', 'start', CAC);
  h += `<path d="M130 110 V150" stroke="${LINE}" stroke-width="2"/>` + `<g id="tcMcb"><rect x="100" y="150" width="60" height="34" rx="4" fill="#0d1114" stroke="${INK}" stroke-width="2"/>${T(130, 173, 'MCB', 'vv3', 'middle')}</g>`;
  h += `<path d="M130 184 V230" stroke="${LINE}" stroke-width="2"/>` + BOX(70, 230, 120, 80, '주변압기', 'AC 840V×2', '');
  h += `<rect x="250" y="150" width="900" height="200" rx="10" fill="none" stroke="${DIM}" stroke-dasharray="7 5"/>` + T(262, 142, '(1) 주 변환(전력변환) 장치부 — 전압형 PWM · VVVF 인버터 제어', 'vv3', 'start', '#8f99a2');
  h += `<path id="tcP1" d="M190 270 H290" stroke="${CAC}" stroke-width="4"/>` + BOX(290, 210, 220, 120, '컨버터 부분', '단상교류 → 직류', 'tcConv');
  h += `<path id="tcP2" d="M510 270 H590" stroke="${CDC}" stroke-width="4"/>`;
  h += `<g id="tcFcG"><rect x="590" y="220" width="80" height="100" rx="6" fill="#0d1114" stroke="${PUR}" stroke-width="2"/>${L(606, 262, 654, 262, PUR, 4)}${L(606, 278, 654, 278, PUR, 4)}${T(630, 306, 'FC', 'vv2', 'middle', PUR)}</g>` + T(630, 345, '평활회로 부분', 'vv3', 'middle', PUR);
  h += `<g id="tcOv"><rect x="690" y="290" width="70" height="40" rx="4" fill="#0d1114" stroke="${DIM}"/>${T(725, 315, 'OVCRf', 'vv3', 'middle')}</g>` + `<path id="tcOvP" d="M670 300 H690 M760 310 H780 V340" stroke="${DIM}" stroke-width="2" fill="none"/>`;
  h += `<path id="tcP3" d="M670 260 H800" stroke="${CDC}" stroke-width="4"/>` + BOX(800, 210, 220, 120, '인버터 부분', '직류 → 3상교류', 'tcInv');
  h += `<path id="tcP4" d="M1020 270 H1210" stroke="${C3}" stroke-width="4"/>`;
  h += `<g id="tcIM"><circle cx="1250" cy="270" r="38" fill="#141a1e" stroke="${C3}" stroke-width="2"/>${T(1250, 276, '유도전동기', 'vv3', 'middle', C3)}</g>` + T(1250, 330, '4대', 'vv3', 'middle', C3);
  // TCU
  h += `<rect x="250" y="420" width="1300" height="230" rx="10" fill="#0a0d10" stroke="${BLU}" stroke-dasharray="6 4"/>` + T(262, 412, '(2) 견인제어장치부 — 마이크로프로세서가 연산해 소자 ON/OFF 신호를 줌', 'vv3', 'start', BLU);
  const blk = [['tcK1', 280, '① 전압/전류 검출회로', '전력변환장치부의 전압 · 전류'], ['tcK2', 580, '② 속도검출 회로', '유도전동기 속도'], ['tcK3', 880, '③ 연산회로', '제어용 주파수 · 전압 계산'], ['tcK4', 1180, '④ 구동회로', '신호 증폭 → 소자 ON/OFF']];
  blk.forEach(([id, x, a, b]) => h += BOX(x, 450, 280, 80, a, b, id, BLU));
  h += BOX(280, 560, 580, 70, '보호회로 (하드웨어로 과전압 · 과전류 검출)', '', 'tcProt', ORG) + BOX(880, 560, 580, 70, '동력제어기의 속도 제어 신호 → 연산회로', '', '', DIM);
  h += `<path d="M420 450 V330 M720 450 V420 H1250 V308 M1320 450 V400 H910 V330" stroke="${BLU}" stroke-width="1.3" fill="none" stroke-dasharray="4 4"/>`;
  h += `<text id="tcMsg" x="40" y="700" class="vv2" style="fill:${YEL}"></text><text id="tcMsg2" x="40" y="730" class="vv2"></text>`;
  return h;
}
const TCSEQ = {
  ok: [[0, 'run', '정상: 검출회로(전압 · 전류 · 속도) → 연산회로 → 구동회로 → 소자 ON/OFF → 주파수 · 전압 제어 → 유도전동기 속도 · 회전력'], [0, '', '동력제어기의 속도 제어 신호를 받아 연산회로가 계산해요.']],
  lt: [[0, 'run', '운행 중 가벼운 고장 발생'], [1.5, 'prot', '보호회로(하드웨어) 검출 → 즉시 전력변환 소자 OFF → 주 변환장치 작동 멈춤'], [3, 'ovc', '동시에 과전압 방전 사이리스터(OVCRf)로 FC의 전하를 방전 → 장치 보호']],
  hv: [[0, 'run', '교류 구간 운행 중 중(重)고장: 소자 소손 · 과부하 · 접지 등'], [1.5, 'prot', '보호회로 검출 → 소자 OFF'], [2.8, 'mcbor', '주차단기 차단계전기(MCBOR) 무여자 → 주차단기(MCB) 차단'], [4.2, 'cut', '견인 회로가 끊어져 고장 확대를 미리 막아요']],
};
function tickTCU(S, me, dt) {
  const $ = id => document.getElementById(id); if (!$('tcMsg')) return;
  me.t += dt; const tc = V(S, 'citc'), seq = TCSEQ[tc], done = new Set(); let msg = '', msg2 = '';
  seq.forEach(([t, k, s], i) => { if (me.t >= t) { done.add(k); if (tc === 'ok') { if (i === 0) msg = s; else msg2 = s; } else { msg2 = msg; msg = s; } } });
  const stop = done.has('prot'), cut = done.has('mcbor');
  [['tcP1', !cut && !stop], ['tcP2', !stop], ['tcP3', !stop], ['tcP4', !stop]].forEach(([id, on]) => { const e = $(id); e.setAttribute('stroke-dasharray', on ? '12 8' : '4 6'); e.setAttribute('stroke-dashoffset', f1(-me.t * 40)); e.setAttribute('opacity', on ? 1 : 0.25); });
  const hl = (id, on, c) => { const g = $(id); if (g) g.querySelectorAll('rect').forEach(r => r.setAttribute('stroke', on ? c : r.dataset.c || (r.dataset.c = r.getAttribute('stroke')))); };
  ['tcK1', 'tcK2', 'tcK3', 'tcK4'].forEach((id, i) => hl(id, !stop && Math.floor(me.t * 2) % 4 === i, YEL));
  hl('tcProt', stop, RED); hl('tcConv', stop, RED); hl('tcInv', stop, RED);
  const ov = done.has('ovc'); hl('tcOv', ov, RED); const op = $('tcOvP'); if (op) op.setAttribute('stroke', ov ? RED : DIM);
  const fc = $('tcFcG'); if (fc) fc.setAttribute('opacity', ov ? 0.4 + 0.3 * Math.sin(me.t * 6) : 1);
  hl('tcMcb', cut, RED);
  const im = $('tcIM'); if (im) im.setAttribute('opacity', stop ? 0.5 : 1);
  $('tcMsg').textContent = msg; $('tcMsg2').textContent = msg2;
}
SC.ci32 = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => ['civ', 'citc'].map(k => V(S, k)).join('|'),
  build: S => { const me = SC.ci32; me.t = 0; me.h = []; me.v = null; const v = V(S, 'civ'); return `<g id="ciroot">${({ rect: buildRect, boost: buildBoost, cv: buildCV, tcu: buildTCU })[v](S)}</g>`; },
  tick: (dt, S) => { const me = SC.ci32, v = V(S, 'civ'); if (v === 'rect') tickRect(me, dt); else if (v === 'boost') tickBoost(S, me, dt); else if (v === 'cv') tickCV(S, me, dt); else tickTCU(S, me, dt); },
};

TABLES.mt314 = [{ title: '구간 · 운전별 전기 흐름 (그림 3-5 ~ 3-8)', head: ['', '흐름'], rows: [
  ['교류 · 동력', STEPTXT.ACpow], ['교류 · 회생', STEPTXT.ACbrk], ['직류 · 동력', STEPTXT.DCpow], ['직류 · 회생', STEPTXT.DCbrk],
  ['역할 바꿈', '동력 운전 때 컨버터 = 회생제동 때 인버터 역할 (DC → AC), 동력 운전 때 인버터 = 회생제동 때 컨버터 역할 (AC → DC)'],
] }];
TABLES.ci32 = [{ title: 'C/I (Converter / Inverter, 주 변환장치) 한눈에', head: ['', '컨버터 (Converter)', '인버터 (Inverter)'], rows: [
  ['동력 운전 (교류 구간)', '단상 AC 840V×2 → DC 1,800V (정류 + 승압)', 'DC 1,800V → 3상 AC 0~1,100V · 0~200Hz'],
  ['동력 운전 (직류 구간)', '사용 안 함', 'DC 1,500V → 3상 AC'],
  ['회생제동', 'DC 1,800V → 단상 AC (인버터 역할) → MT → 전차선', '3상 AC → DC (컨버터 역할) → FC'],
  ['하는 일', '정류 · 승압(초퍼) · 정전압(1,800V) · 역률 제어', '전압 · 주파수 · 슬립주파수로 속도 · 회전력 제어 (VVVF)'],
  ['소자', 'S1~S4 + 다이오드 D1~D4 (초기 GTO → IGBT)', '6개 스위치 (3.2.2.2 VVVF 화면)'],
  ['특징', 'ⓐ 동력 ↔ 제동, 앞 ↔ 뒤 전환을 소자 스위치로 → 별도 접촉기 필요 없음', 'ⓑ 대용량 소자로 견인제어회로가 간단 · 소형'],
] }];

const AM = { blk: [1400, 120], fc: [1350, 730] };
const SM = (v, o = {}) => ({ cmv: v, ...o });
TOPICS.push({
  id: 'mt314', tab: 'ch3', ic: 'MT', name: '주변압기 · 주 변환장치 구성 — 동력 · 회생제동 · 평활 (그림 3-14)', scene: 'mt314', pins: [], no3d: true,
  get ctl() { return ['ov_cmv', 'ov_cmsys', 'ov_cmrun', 'ov_cigo']; },
  steps: [
    { set: SM('blk', { cmsys: 'AC', cmrun: 'pow' }), cap: '<b>그림 3-14</b>: 주 변환장치 = <b>전력변환장치부</b>(컨버터 · FC · 인버터) + <b>견인제어장치(TCU)부</b>. 구동차(M · M′차)에 있고 유도전동기 <b>4대</b>를 제어해요.', dur: 12000 },
    { set: SM('blk', { cmsys: 'AC', cmrun: 'pow' }), cap: '<b>교류 구간 동력 운전 (그림 3-7)</b>: AC 25,000V → Pan → MCB → 교직절환기(AC) → <b>주변압기가 AC 840V × 2로 낮춤</b>(2차 권선 2개) → 컨버터 → <b>DC 1,800V</b> → FC → 인버터 → 3상 → 유도전동기.', dur: 15000 },
    { set: SM('blk', { cmsys: 'AC', cmrun: 'brk' }), cap: '<b>교류 구간 회생제동 (그림 3-8)</b>: 유도전동기가 발전 → 인버터가 <b>컨버터 역할</b>(AC → DC) → FC → 컨버터가 <b>인버터 역할</b>(DC → AC) → <b>주변압기가 다시 25,000V로</b> → 전차선으로 되돌림.', dur: 15000 },
    { set: SM('blk', { cmsys: 'DC', cmrun: 'pow' }), cap: '<b>직류 구간 동력 운전 (그림 3-5)</b>: DC 1,500V → Pan → MCB → 교직절환기(DC) → <b>고속도차단기</b> → FC → 인버터 → 유도전동기. <b>주변압기 · 컨버터는 사용 안 함</b>.', dur: 13000 },
    { set: SM('blk', { cmsys: 'DC', cmrun: 'brk' }), cap: '<b>직류 구간 회생제동 (그림 3-6)</b>: 유도전동기 → 인버터(AC → DC) → FC → 고속도차단기 → 교직절환기 → MCB → Pan → <b>전차선으로 바로</b>.', dur: 12000 },
    { set: SM('fc', { cmrun: 'pow' }), cap: '<b>평활(平滑)</b>: 컨버터 · 인버터가 소자를 켜고 끄면 전압이 출렁여요(<b>리플</b>). <b>FC(필터커패시터)</b>가 물탱크처럼 모았다 내보내서 <b>평평한 직류</b>로 만들어요.', dur: 13000 },
    { set: SM('fc', { cmrun: 'brk' }), cap: '회생제동 때도 만든 전기를 <b>FC에 일단 모은 다음</b> 컨버터(교류 구간) 또는 전차선(직류 구간)으로 보내요. 가벼운 고장 땐 <b>OVCRf</b>가 FC 전기를 빼서 장치를 지켜요.', dur: 12000 },
  ].map(x => ({ at: AM[x.set.cmv], ...x })),
});
const AC2 = { rect: [1320, 520], boost: [1350, 520], cv: [420, 600], tcu: [1400, 690] };
const SCI = (v, o = {}) => ({ civ: v, ...o });
TOPICS.push({
  id: 'ci32', tab: 'ch3', ic: 'C/I', name: 'C/I 주 변환장치 — 정류 · 승압 · 정전압 · 구성과 보호 (3.2.2.1 · 3.2.2.2 (1))', scene: 'ci32', pins: [], no3d: true,
  get ctl() { const v = V(window.__S || {}, 'civ'); return ['ov_civ', ...({ rect: [], boost: ['ov_cisw'], cv: ['ov_cild'], tcu: ['ov_citc', 'ov_cigo'] })[v]]; },
  steps: [
    { set: SCI('rect'), cap: '<b>C/I</b> = <b>C</b>onverter(컨버터, 교류 → 직류) + <b>I</b>nverter(인버터, 직류 → 3상 교류). 컨버터는 <b>단상 전압형 PWM 컨버터</b>. 먼저 <b>정류</b>: 다이오드 4개가 교류를 한 방향으로 (그림 3-15).', dur: 13000 },
    { set: SCI('rect'), cap: '빨강(위쪽으로 흐를 때) D1 → FC → D4, 파랑(아래쪽) D3 → FC → D2. 어느 쪽이든 <b>FC에는 같은 방향</b>으로 들어가요 = 직류.', dur: 11000 },
    { set: SCI('boost', { cisw: 'auto' }), cap: '<b>승압 초퍼 (그림 3-16)</b>: 소자 <b>ON</b> → 리액터(Ls)에 에너지 저장(①), 인버터는 C의 전기로(②). <b>OFF</b> → Ls 에너지 + 전원 전압이 합쳐져 다이오드 → C(③) → <b>전압이 높아짐</b>.', dur: 15000 },
    { set: SCI('boost', { cisw: 'auto' }), cap: '그래서 <b>AC 25,000V</b>(전차선) → 주변압기 2차 <b>AC 840V × 2</b>(두 권선 병렬) → PWM 컨버터 → <b>DC 1,800V</b>. 소자를 켜는 시간(Ton ÷ T)으로 얼마나 높일지 조절해요.', dur: 12000 },
    { set: SCI('cv', { cild: 'lo' }), cap: '<b>정전압 제어</b>: 실제 전압이 <b>낮으면</b> 전류를 늘려 FC 충전 → 올림. <b>높으면</b> 유효전력을 전원 쪽으로 회생 → 내림. 늘 <b>DC 1,800V</b>. 위 <b>부하</b> 버튼으로 바꿔 보세요.', dur: 14000 },
    { set: SCI('cv', { cild: 'hi' }), cap: '<b>역률 제어</b>: 전차선 쪽 전압 · 전류 · 주파수에 맞춰 소자 ON/OFF → 교류 쪽 전압의 크기와 위상을 맞춰 전기를 알뜰하게 써요. 회생 땐 컨버터가 DC → AC <b>역변환</b>.', dur: 13000 },
    { set: SCI('tcu', { citc: 'ok' }), cap: '<b>3.2.2.1 구성과 작용</b>: (1) 전력변환장치부 = 컨버터 · 인버터 · 평활(FC). (2) 견인제어장치부 = ① 전압/전류 검출 ② 속도검출 ③ 연산 ④ 구동 회로 + 보호회로. 노란 칸이 차례로 일해요.', dur: 14000 },
    { set: SCI('tcu', { citc: 'lt' }), cap: '<b>가벼운 고장</b>: 보호회로(하드웨어) 검출 → <b>즉시 소자 OFF</b> → 작동 멈춤 + <b>OVCRf</b>(과전압 방전 사이리스터)로 FC 방전.', dur: 11000 },
    { set: SCI('tcu', { citc: 'hv' }), cap: '<b>중고장</b>(교류 구간 · 소자 소손 · 과부하 · 접지): <b>MCBOR 무여자 → MCB 차단</b> → 견인 회로를 끊어 고장 확대 방지. 아래 표에 C/I 전압 변환을 모았어요.', dur: 12000 },
  ].map(x => ({ at: AC2[x.set.civ], ...x })),
});
// 3장 차례: 유도전동기(3.2.1) → 주 변환장치 구성(3.2.2) → C/I(3.2.2.1 · 3.2.2.2(1)) → VVVF(3.2.2.2(2))
(() => { const ids = ['im321', 'mt314', 'ci32', 'vvvf'], ts = ids.map(id => TOPICS.find(t => t.id === id)).filter(Boolean); const first = Math.min(...ts.map(t => TOPICS.indexOf(t))); ts.forEach(t => TOPICS.splice(TOPICS.indexOf(t), 1)); TOPICS.splice(first, 0, ...ts); })();
})();
