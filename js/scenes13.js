/* =========================================================
   EMU CODEX 장면 13 — 3장 견인 장치
   · vvvf : 3.2.2.2 (2) VVVF 인버터 — 개요 · 3상 교류 발생 · 전압 제어 · 주파수 제어 · PWM ·
            회전 방향 바꾸기 · 전기제동 제어 (그림 3-17 ~ 3-23, 표 3-3 · 3-4)
   사용자 요청 2026-12-28: "수업 때 1도 이해가 안 됐다" → 중 · 고등학생도 알 만큼 쉽게,
   한자어 · 영어는 뜻 풀이. 그림은 교재 그림을 보고 벡터로 다시 그림 (교재 그림 복사 X).
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#5b636b', LINE = '#8a939b', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', PUR = '#b08cff', GRY = '#2a3036';
const PC = { U: '#ff7a7a', V: '#5fd38d', W: '#5ad1ff' };
const V = (S, k) => S[k] || OVCTL[k].def;
const f1 = x => (+x).toFixed(1);

Object.assign(window.OVCTL, {
  vview: { label: '보기', def: 'sw', rebuild: true, opts: [['sw', '① 3상 만들기'], ['vf', '② 전압 · 주파수'], ['pwm', '③ PWM'], ['dir', '④ 방향 바꾸기'], ['brk', '⑤ 전기제동']] },
  vspd: { label: '움직임', def: 'mid', opts: [['stop', '멈춤'], ['slow', '천천히'], ['mid', '보통'], ['fast', '빠르게']] },
  vamp: { label: '전압 (펄스 폭)', def: 'hi', opts: [['lo', '낮게 (좁게)'], ['mid', '중간'], ['hi', '높게 (넓게)']] },
  vfrq: { label: '주파수', def: 'f1', opts: [['f1', '1배'], ['f2', '2배']] },
  vpm: { label: '펄스 모드', def: '9', opts: [['3', '3펄스'], ['9', '9펄스'], ['15', '15펄스']] },
  vdir: { label: '점호 순서', def: 'fwd', opts: [['fwd', 'U → V → W'], ['rev', 'U → W → V (V · W 바꿈)']] },
  vrun: { label: '운전', def: 'pow', opts: [['pow', '동력 운전 (역행)'], ['brk', '전기제동']] },
  vsys: { label: '구간', def: 'AC', opts: [['AC', '교류 구간'], ['DC', '직류 구간']] },
  vbspd: { label: '제동 중 속도', def: 'hi', opts: [['hi', '고속'], ['md', '중속'], ['lo', '저속']] },
});

/* ---------- 공통 그림 ---------- */
const T = (x, y, s, c = 'vv2', a = 'start', fill) => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const L = (x1, y1, x2, y2, c = LINE, w = 2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const R = (x, y, w, h, c = LINE, fill = 'none', extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" fill="${fill}" stroke-width="1.5" ${extra}/>`;
const AMP = { lo: 0.35, mid: 0.65, hi: 0.95 };
const RATE = { stop: 0, slow: 1 / 9, mid: 1 / 4, fast: 1 };       // ① · ④ 화면: 1초에 몇 바퀴(주기)
const RATE2 = { stop: 0, slow: 0.05, mid: 0.12, fast: 0.3 };     // ② · ③ 화면: 커서가 창을 지나는 빠르기

// 표 3-3 스위칭 순서 (형태 1~6) — 위(+) 스위치가 ON인 상: U 1·2·3, V 3·4·5, W 5·6·1
const UP = { U: [1, 1, 1, 0, 0, 0], V: [0, 0, 1, 1, 1, 0], W: [1, 0, 0, 0, 1, 1] };
const SWN = { U: ['SU', 'SX'], V: ['SV', 'SY'], W: ['SW', 'SZ'] };
const PH = ['U', 'V', 'W'];
// 방향: 역방향은 V · W를 바꿔 낀 것과 같음
const upOf = (p, k, rev) => UP[rev ? { U: 'U', V: 'W', W: 'V' }[p] : p][k];

/* 유도전동기 그림 (고정자 코일 3쌍 + 회전자계 화살표 + 회전자) */
const COILA = { U: 90, V: 210, W: 330 };
function motor(cx, cy, r, id, sub = '') {
  let h = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b0d0f" stroke="${LINE}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r - 22}" fill="none" stroke="${GRY}" stroke-width="1"/>`;
  PH.forEach(p => [0, 180].forEach(o => {
    const a = (COILA[p] + o) * Math.PI / 180, x = cx + (r - 11) * Math.cos(a), y = cy - (r - 11) * Math.sin(a);
    h += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(-(COILA[p] + o) + 90)})"><rect x="-13" y="-7" width="26" height="14" rx="3" fill="#111" stroke="${PC[p]}" stroke-width="1.6" id="${id}-c${p}${o}"/></g>`;
    if (!o) h += T(cx + (r + 16) * Math.cos(a), cy - (r + 16) * Math.sin(a) + 5, p, 'vvm', 'middle', PC[p]);
  }));
  h += `<g id="${id}-rot"><circle cx="${cx}" cy="${cy}" r="${r * 0.38}" fill="#1a1f24" stroke="${DIM}" stroke-width="1.5"/>${L(cx - r * 0.36, cy, cx + r * 0.36, cy, '#7d8790', 5)}${L(cx, cy - r * 0.36, cx, cy + r * 0.36, '#4a525a', 2)}</g>`;
  h += `<g id="${id}-fld"><line x1="${cx}" y1="${cy}" x2="${cx + r * 0.72}" y2="${cy}" stroke="${YEL}" stroke-width="4" marker-end="url(#vvArr)"/></g>`;
  h += T(cx, cy + r + 30, '유도전동기' + sub, 'vv2', 'middle');
  return h;
}
const DEFS = `<defs><marker id="vvArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${YEL}"/></marker>
<marker id="vvArrG" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${LINE}"/></marker></defs>`;
const head = (t, s) => T(40, 44, t, 'vv1') + (s ? T(40, 68, s, 'vv3') : '');

/* ---------- ① 3상 만들기 (그림 3-17 · 3-18 · 표 3-3) ---------- */
const LEGX = { U: 230, V: 370, W: 510 }, OUTY = { U: 320, V: 370, W: 420 };
function swBox(n, x, y1, y2) {
  const m = (y1 + y2) / 2;
  return `<g id="vsw-${n}">${R(x - 20, y1, 40, y2 - y1, DIM, '#0b0d0f')}
    <line id="vsw-${n}-c" x1="${x}" y1="${y1 + 6}" x2="${x}" y2="${y2 - 6}" stroke="${YEL}" stroke-width="4"/>
    <line id="vsw-${n}-o" x1="${x}" y1="${y2 - 6}" x2="${x + 15}" y2="${y1 + 14}" stroke="${DIM}" stroke-width="3"/>
    <circle cx="${x}" cy="${y2 - 6}" r="3" fill="${INK}"/><circle cx="${x}" cy="${y1 + 6}" r="3" fill="${INK}"/></g>` + T(x - 28, m + 5, n, 'vvm', 'end');
}
function inverterCkt(ox = 0) {
  let h = '';
  // 직류 전원 (FC)
  h += L(90, 140, 600, 140, RED, 3) + L(90, 600, 600, 600, BLU, 3) + L(90, 140, 90, 355) + L(90, 385, 90, 600);
  h += L(66, 355, 114, 355, INK, 4) + L(66, 385, 114, 385, INK, 4) + T(60, 300, '직류전원', 'vv2', 'end') + T(60, 322, 'FC 직류', 'vv3', 'end') + T(60, 342, '1,800V', 'vv3', 'end');
  h += T(100, 130, '(+)', 'vvm', 'start', RED) + T(100, 625, '(−)', 'vvm', 'start', BLU);
  PH.forEach(p => {
    const x = LEGX[p];
    h += L(x, 140, x, 200) + swBox(SWN[p][0], x, 200, 280) + L(x, 280, x, 460, LINE, 2, `id="vleg-${p}"`) + swBox(SWN[p][1], x, 460, 540) + L(x, 540, x, 600);
    h += `<circle cx="${x}" cy="140" r="4" fill="${RED}"/><circle cx="${x}" cy="600" r="4" fill="${BLU}"/><circle cx="${x}" cy="${OUTY[p]}" r="4.5" fill="${PC[p]}"/>`;
    // 출력선: 다른 다리를 건너는 곳은 반원으로 넘어감
    let d = `M${x} ${OUTY[p]}`; PH.filter(q => LEGX[q] > x).forEach(q => { d += ` L${LEGX[q] - 9} ${OUTY[p]} A9 9 0 0 1 ${LEGX[q] + 9} ${OUTY[p]}`; });
    d += ` L${640 + ox} ${OUTY[p]}`;
    h += `<path id="vout-${p}" d="${d}" fill="none" stroke="${PC[p]}" stroke-width="2.5"/>` + T(612 + ox, OUTY[p] - 7, p, 'vvm', 'end', PC[p]) + `<text id="vout-s-${p}" x="${628 + ox}" y="${OUTY[p] - 7}" class="vvm" text-anchor="middle"></text>`;
  });
  return h;
}
function buildSW(S) {
  const rev = V(S, 'vdir') === 'rev';
  let h = head('① 직류 → 3상 교류 만들기 (그림 3-17 · 3-18 · 표 3-3)', '스위치 6개를 차례대로 켰다 껐다 → 6칸이 한 바퀴 = 교류 1주기');
  h += inverterCkt();
  // 출력선 → 전동기
  PH.forEach(p => { h += L(640, OUTY[p], 700, OUTY[p], PC[p], 2.5) + L(700, OUTY[p], 712, 370 + (OUTY[p] - 370) * 0.4, PC[p], 2.5); });
  h += motor(800, 370, 100, 'vm1');
  h += `<text id="vsw-dir" x="800" y="530" class="vv3" text-anchor="middle"></text>`;
  // 표 3-3
  const X0 = 1050, CW = 84, Y0 = 92;
  h += T(960, Y0 - 12, '[표 3-3] 스위칭 순서 — 켜진(ON) 스위치', 'vv2');
  h += `<rect id="vsw-col" x="${X0}" y="${Y0}" width="${CW}" height="${4 * 30}" fill="rgba(255,207,90,.12)" stroke="${YEL}"/>`;
  h += T(1000, Y0 + 20, '형태', 'vv3', 'middle');
  for (let k = 0; k < 6; k++) h += T(X0 + CW * k + CW / 2, Y0 + 20, k + 1, 'vvm', 'middle');
  PH.forEach((p, i) => {
    h += T(1000, Y0 + 50 + i * 30, p + '상', 'vv3', 'middle', PC[p]);
    for (let k = 0; k < 6; k++) { const up = upOf(p, k, rev); const nm = rev ? SWN[{ U: 'U', V: 'W', W: 'V' }[p]] : SWN[p]; h += T(X0 + CW * k + CW / 2, Y0 + 50 + i * 30, up ? nm[0] : nm[1], 'vvm', 'middle', up ? RED : BLU); }
  });
  h += L(960, Y0 + 28, 1560, Y0 + 28, GRY, 1);
  // 파형 (그림 3-18)
  const WX = X0, WW = CW * 6, rows = [['U상 전압', 'U'], ['V상 전압', 'V'], ['W상 전압', 'W'], ['UV 선간 전압', 'UV'], ['VW 선간 전압', 'VW'], ['WU 선간 전압', 'WU']];
  const RY = 270, RH = 72;
  for (let k = 0; k <= 6; k++) h += L(WX + CW * k, RY - 30, WX + CW * k, RY + RH * 6 - 20, GRY, 1, 'stroke-dasharray="3 4"');
  h += `<rect id="vsw-band" x="${WX}" y="${RY - 30}" width="${CW}" height="${RH * 6 + 10}" fill="rgba(255,207,90,.07)"/>`;
  rows.forEach(([lab, k], i) => {
    const cy = RY + RH * i + 10, amp = 22;
    const val = j => k.length === 1 ? (upOf(k, j, rev) ? 1 : -1) : ((upOf(k[0], j, rev) ? 1 : 0) - (upOf(k[1], j, rev) ? 1 : 0));
    let d = '';
    for (let j = 0; j < 6; j++) { const y = cy - amp * val(j); d += (j ? ` L${WX + CW * j} ${y}` : `M${WX} ${y}`) + ` L${WX + CW * (j + 1)} ${y}`; }
    const col = k.length === 1 ? PC[k] : (i === 3 ? YEL : INK);
    h += L(WX, cy, WX + WW, cy, GRY, 1) + `<path d="${d}" fill="none" stroke="${col}" stroke-width="${i === 3 ? 3 : 2}"/>` + T(960, cy + 5, lab, 'vv3', 'start', k.length === 1 ? PC[k] : (i === 3 ? YEL : INK));
  });
  h += `<line id="vsw-cur" x1="${WX}" y1="${RY - 30}" x2="${WX}" y2="${RY + RH * 6 - 20}" stroke="${YEL}" stroke-width="2"/>`;
  h += T(960, 726, '위(+) 스위치가 켜지면 그 선은 (+), 아래(−)가 켜지면 (−). 같은 다리의 위 · 아래는 절대 같이 안 켜짐 (켜지면 합선)', 'vv3');
  return h;
}

/* ---------- ② 전압 · 주파수 (그림 3-19 · 3-20 · 3-21) ---------- */
// 3펄스 모드 선간 전압: 반주기 안 펄스 3개, 폭 = duty × 칸
function pulseLine(x0, w, cy, amp, cycles, duty, n = 3) {
  let d = `M${x0} ${cy}`; const per = w / cycles;
  for (let c = 0; c < cycles; c++) for (let half = 0; half < 2; half++) for (let i = 0; i < n; i++) {
    const cell = per / 2 / n, xc = x0 + c * per + half * per / 2 + cell * (i + 0.5), pw = cell * duty * (i === 1 ? 1 : 0.8);
    const y = cy - (half ? -amp : amp);
    d += ` L${f1(xc - pw / 2)} ${cy} L${f1(xc - pw / 2)} ${y} L${f1(xc + pw / 2)} ${y} L${f1(xc + pw / 2)} ${cy}`;
  }
  return d + ` L${x0 + w} ${cy}`;
}
function sinePath(x0, w, cy, amp, cycles, ph = 0, N = 240) { let d = ''; for (let i = 0; i <= N; i++) { const x = x0 + w * i / N, y = cy - amp * Math.sin(2 * Math.PI * cycles * i / N + ph); d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); } return d; }
function buildVF(S) {
  const a = AMP[V(S, 'vamp')], cyc = V(S, 'vfrq') === 'f2' ? 2 : 1;
  let h = head('② 전압은 "켜진 시간", 주파수는 "켜고 끄는 빠르기" (그림 3-19 · 3-20 · 3-21)', '전등을 아주 빨리 껐다 켰다 하면 → 켜진 시간이 길수록 밝아 보임 = 평균 전압이 높음');
  const X0 = 150, W = 960;
  // 위: 지금 설정
  const cy1 = 250, A1 = 95;
  h += T(40, cy1 - 110, '지금 설정', 'vv2', 'start', YEL) + T(40, cy1 + 5, 'U-V 선간', 'vv3') + T(40, cy1 + 25, '전압 Vuv', 'vv3') + T(X0 - 10, cy1 - A1 + 5, '+Ed', 'vvm', 'end') + T(X0 - 10, cy1 + A1 + 5, '−Ed', 'vvm', 'end');
  h += L(X0, cy1, X0 + W, cy1, GRY, 1) + `<path d="${pulseLine(X0, W, cy1, A1, cyc, a)}" fill="rgba(255,207,90,.10)" stroke="${YEL}" stroke-width="2"/>`;
  h += `<path d="${sinePath(X0, W, cy1, A1 * a * 0.62, cyc)}" fill="none" stroke="${GRN}" stroke-width="3" stroke-dasharray="7 5"/>`;
  // t1 · t2 표시
  const per = W / cyc, cell = per / 6, pw = cell * a, xc = X0 + cell * 1.5;
  h += L(xc - pw / 2, cy1 - A1 - 14, xc + pw / 2, cy1 - A1 - 14, '#fff', 1.5) + L(xc - pw / 2, cy1 - A1 - 20, xc - pw / 2, cy1 - A1 - 8, '#fff', 1.5) + L(xc + pw / 2, cy1 - A1 - 20, xc + pw / 2, cy1 - A1 - 8, '#fff', 1.5) + T(xc, cy1 - A1 - 26, 't1 켜진 시간', 'vv3', 'middle', '#fff');
  h += L(X0, cy1 + A1 + 22, X0 + per, cy1 + A1 + 22, '#fff', 1.5, 'marker-end="url(#vvArrG)"') + T(X0 + per / 2, cy1 + A1 + 44, 't2 = 한 주기 (이게 짧을수록 주파수 ↑)', 'vv3', 'middle', '#fff');
  h += `<line id="vvf-cur" x1="${X0}" y1="${cy1 - A1 - 4}" x2="${X0}" y2="${cy1 + A1 + 4}" stroke="${YEL}" stroke-width="2"/>`;
  // 아래: 기준 (비교용)
  const cy2 = 560, A2 = 70;
  h += T(40, cy2 - 85, '비교 기준: 펄스 폭 넓게 · 주파수 1배', 'vv2', 'start', DIM) + L(X0, cy2, X0 + W, cy2, GRY, 1) + `<path d="${pulseLine(X0, W, cy2, A2, 1, 0.95)}" fill="none" stroke="${DIM}" stroke-width="2"/>` + `<path d="${sinePath(X0, W, cy2, A2 * 0.95 * 0.62, 1)}" fill="none" stroke="${DIM}" stroke-width="2" stroke-dasharray="7 5"/>`;
  h += T(X0, 700, '노란 막대 = 스위치가 켜진 동안 나오는 전압 펄스(짧은 조각)   초록 점선 = 그 펄스들의 평균 = 전동기가 실제로 느끼는 교류', 'vv3');
  h += T(X0, 724, '펄스 모드 = 반주기 안에 펄스가 몇 개인지 (여기는 3펄스). 펄스 폭과 펄스 모드를 바꾸면 평균 전압(크기)이 바뀜', 'vv3');
  // 오른쪽: 전동기 + 읽기
  h += motor(1360, 300, 110, 'vm2');
  h += T(1240, 480, `전압(평균) ≈ ${Math.round(a * 100)}%`, 'vv2', 'start', GRN) + T(1240, 508, `주파수 ${cyc}배 → 회전자계도 ${cyc}배 빨리 돎`, 'vv2', 'start', YEL);
  h += T(1240, 540, '화살표 길이 = 전압 크기 (자석 힘)', 'vv3') + T(1240, 562, '화살표 도는 빠르기 = 주파수', 'vv3');
  h += T(1240, 600, '인버터는 속도 검출기로 회전수를 재고', 'vv3') + T(1240, 622, '계산해서 소자를 켜고 끔', 'vv3');
  return h;
}

/* ---------- ③ PWM (그림 3-22) ---------- */
const tri = (x, n) => { const t = (x * n) % 1; return t < 0.5 ? -1 + 4 * t : 3 - 4 * t; }; // −1~1 삼각파, n주기
function buildPWM(S) {
  const a = AMP[V(S, 'vamp')], cyc = V(S, 'vfrq') === 'f2' ? 2 : 1, pm = +V(S, 'vpm');
  let h = head('③ PWM(펄스폭 변조) — 펄스 폭을 사인파 모양으로 바꿔 매끄러운 교류 만들기 (그림 3-22)', '규칙 하나: 사인파(변조파)가 삼각파(반송파)보다 위에 있을 때만 스위치 ON');
  const X0 = 170, W = 1000, N = 2000, nC = pm * cyc;
  const ph = { U: 0, V: -2 * Math.PI / 3, W: 2 * Math.PI / 3 };
  const sinv = (p, x) => a * Math.sin(2 * Math.PI * cyc * x + ph[p]);
  // 1줄: 반송 삼각파 + 변조파 3개
  const cy = 175, A = 80;
  let dT = ''; for (let i = 0; i <= N; i++) { const x = i / N; dT += (i ? 'L' : 'M') + f1(X0 + W * x) + ' ' + f1(cy - A * tri(x, nC)); }
  h += L(X0, cy, X0 + W, cy, GRY, 1) + `<path d="${dT}" fill="none" stroke="#6f7880" stroke-width="1.4"/>`;
  PH.forEach(p => { h += `<path d="${sinePath(X0, W, cy, A * a, cyc, ph[p], 300)}" fill="none" stroke="${PC[p]}" stroke-width="2.4"/>`; });
  h += T(40, cy - 20, '반송 삼각파', 'vv3', 'start', '#8f99a2') + T(40, cy, '(Carrier', 'vv3') + T(40, cy + 18, ' = 실어 나르는 파)', 'vv3') + T(40, cy + 44, 'U · V · W 변조파', 'vv3', 'start', YEL);
  // 2 · 3줄: U상 · V상 전위
  const phase = (p, y0, lab) => {
    let d = '', prev = null;
    for (let i = 0; i <= N; i++) { const x = i / N, on = sinv(p, x) > tri(x, nC) ? 1 : 0, X = f1(X0 + W * x), Y = y0 - 34 * on; if (prev === null) d = `M${X} ${Y}`; else if (on !== prev) d += ` L${X} ${y0 - 34 * prev} L${X} ${Y}`; prev = on; }
    d += ` L${X0 + W} ${y0 - 34 * prev}`;
    return L(X0, y0, X0 + W, y0, GRY, 1) + `<path d="${d}" fill="none" stroke="${PC[p]}" stroke-width="2"/>` + T(40, y0 - 10, lab, 'vv3', 'start', PC[p]);
  };
  h += phase('U', 330, 'U상 전위 (SU 켜짐=위)') + phase('V', 410, 'V상 전위 (SV 켜짐=위)');
  // 4줄: U-V 선간 + 평균
  const cy4 = 545, A4 = 70;
  let d4 = '', prev = null;
  for (let i = 0; i <= N; i++) { const x = i / N, v = (sinv('U', x) > tri(x, nC) ? 1 : 0) - (sinv('V', x) > tri(x, nC) ? 1 : 0), X = f1(X0 + W * x), Y = cy4 - A4 * v; if (prev === null) d4 = `M${X} ${Y}`; else if (v !== prev) d4 += ` L${X} ${cy4 - A4 * prev} L${X} ${Y}`; prev = v; }
  d4 += ` L${X0 + W} ${cy4 - A4 * prev}`;
  let dAvg = ''; for (let i = 0; i <= 300; i++) { const x = i / 300; dAvg += (i ? 'L' : 'M') + f1(X0 + W * x) + ' ' + f1(cy4 - A4 * 0.5 * (sinv('U', x) - sinv('V', x))); }
  h += L(X0, cy4, X0 + W, cy4, GRY, 1) + `<path d="${d4}" fill="rgba(255,207,90,.10)" stroke="${YEL}" stroke-width="1.8"/>` + `<path d="${dAvg}" fill="none" stroke="${GRN}" stroke-width="3.2"/>`;
  h += T(40, cy4 - 14, 'U-V 선간 전압', 'vv3', 'start', YEL) + T(40, cy4 + 6, '= U상 − V상', 'vv3') + T(40, cy4 + 30, '초록 = 평균', 'vv3', 'start', GRN) + T(40, cy4 + 50, '(사인파)', 'vv3', 'start', GRN);
  h += `<line id="vpw-cur" x1="${X0}" y1="90" x2="${X0}" y2="${cy4 + A4 + 6}" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  h += T(X0, 680, '사인파가 높은 곳 → 삼각파보다 위에 있는 시간이 김 → 펄스가 넓음 → 평균 전압 높음', 'vv3') + T(X0, 702, '사인파 크기를 키우면 전압 ↑, 사인파를 빠르게 하면 주파수 ↑ (스위칭 횟수 2배 → 주파수 2배)', 'vv3');
  h += T(X0, 724, '삼각파가 촘촘할수록(펄스 모드 ↑) 더 매끄럽지만, 소자 스위칭 한계 때문에 속도가 높아지면 펄스 모드 수를 줄임', 'vv3');
  h += motor(1390, 250, 105, 'vm3');
  h += T(1260, 430, `펄스 모드 ${pm}`, 'vv2', 'start', YEL) + T(1260, 458, `전압 ≈ ${Math.round(a * 100)}% · 주파수 ${cyc}배`, 'vv2', 'start', GRN);
  h += T(1260, 492, '변조(Modulation) = 모양을 바꿈', 'vv3') + T(1260, 514, '펄스폭 변조 = 펄스 폭을', 'vv3') + T(1260, 536, '사인파 모양으로 바꿈', 'vv3');
  h += T(1260, 570, '흰 점선이 지나는 곳에서', 'vv3') + T(1260, 592, 'U상 · V상 스위치가 켜졌는지', 'vv3') + T(1260, 614, '아래 두 줄로 확인', 'vv3');
  return h;
}

/* ---------- ④ 방향 바꾸기 (표 3-4 · 그림 3-23) ---------- */
function buildDIR(S) {
  const rev = V(S, 'vdir') === 'rev';
  let h = head('④ 도는 방향 바꾸기 — 점호 순서만 바꾸면 됨 (표 3-4 · 그림 3-23)', '점호(點弧) = 소자에 "켜져라" 신호를 주는 것. 순서를 바꾸면 V선과 W선을 바꿔 낀 것과 같음');
  // 인버터 상자 → 전동기
  h += R(70, 230, 170, 280, LINE, '#0b0d0f') + T(155, 360, '인버터', 'vv1', 'middle') + T(155, 388, '(VVVF)', 'vv3', 'middle');
  const ys = { U: 300, V: 370, W: 440 }, ye = { U: 300, V: rev ? 440 : 370, W: rev ? 370 : 440 };
  PH.forEach(p => {
    h += T(258, ys[p] - 8, p, 'vvm', 'start', PC[p]) + L(240, ys[p], 330, ys[p], PC[p], 3);
    h += `<path d="M330 ${ys[p]} C390 ${ys[p]} 390 ${ye[p]} 450 ${ye[p]} L520 ${ye[p]}" fill="none" stroke="${PC[p]}" stroke-width="3"/>`;
  });
  if (rev) h += T(390, 500, 'V · W 바꿈', 'vv2', 'middle', YEL);
  h += motor(680, 370, 150, 'vm4');
  h += `<text id="vdir-txt" x="680" y="600" class="vv1" text-anchor="middle" style="fill:${YEL}"></text>`;
  // 오른쪽 표
  const X0 = 1000, CW = 90, Y0 = 140;
  const tbl = (y, r, title) => {
    let s = T(X0 - 60, y - 14, title, 'vv2', 'start', r === rev ? YEL : DIM);
    for (let k = 0; k < 6; k++) s += T(X0 + CW * k + CW / 2, y + 14, k + 1, 'vvm', 'middle', DIM);
    PH.forEach((p, i) => { for (let k = 0; k < 6; k++) { const up = upOf(p, k, r), nm = r ? SWN[{ U: 'U', V: 'W', W: 'V' }[p]] : SWN[p]; s += T(X0 + CW * k + CW / 2, y + 44 + i * 28, up ? nm[0] : nm[1], 'vvm', 'middle', r === rev ? (up ? RED : BLU) : DIM); } });
    return s;
  };
  h += `<rect id="vdir-col" x="${X0}" y="${(rev ? 420 : Y0) - 2}" width="${CW}" height="118" fill="rgba(255,207,90,.12)" stroke="${YEL}"/>`;
  h += tbl(Y0, false, '점호 순서 ①: 표 3-3 그대로 (U → V → W)') + tbl(420, true, '점호 순서 ②: SV↔SW · SY↔SZ를 바꿔 켬 (U → W → V)');
  h += T(X0 - 60, 640, '열(세로 칸) = 그 순간 켜진 스위치 3개. 표 3-4처럼 켜는 순서만 바꾸면', 'vv3') + T(X0 - 60, 662, '회전자계가 반대로 돌아 → 전동기도 반대로 → 전진 / 후진이 바뀜', 'vv3');
  return h;
}

/* ---------- ⑤ 전기제동 (7) 전기제동 제어 + 3.2.2.2 끝 문단) ---------- */
function buildBRK(S) {
  const brk = V(S, 'vrun') === 'brk', dc = V(S, 'vsys') === 'DC', bs = V(S, 'vbspd');
  let h = head('⑤ 전기제동 — 주파수를 회전자보다 낮추면 전동기가 발전기가 됨', brk ? '회전자계 < 회전자 → 마이너스(−) 슬립 → 뒤로 잡아당기는 힘 = 제동력, 만든 전기는 전차선으로 되돌림 (회생)' : '회전자계 > 회전자 → 플러스(+) 슬립 → 앞으로 끌어당기는 힘 = 동력');
  // 에너지 흐름 줄
  const B = [['전차선', dc ? 'DC 1,500V' : 'AC 25,000V', 60], ['주변압기', dc ? '직류 구간: 안 씀' : (brk ? '교류 → 전차선' : '25,000V → 840V×2'), 260], ['컨버터', dc ? '직류 구간: 안 씀' : (brk ? '직류 → 교류 (인버터 역할)' : '교류 → 직류 1,800V'), 470], ['FC', brk ? '전기를 모아 둠 (축적)' : '직류를 고르게 (평활)', 680], ['인버터', brk ? '3상 교류 → 직류 (컨버터 역할)' : '직류 → 3상 교류 (VVVF)', 890], ['유도전동기', brk ? '발전기가 됨 (유도발전기)' : '전동기 (돌리는 힘)', 1100], ['차축 · 차륜', brk ? '굴러가며 회전자를 돌림' : '돌아서 열차가 감', 1310]];
  B.forEach(([n, s, x], i) => {
    const off = dc && (i === 1 || i === 2);
    h += R(x, 100, 180, 74, off ? GRY : (brk && i >= 2 ? GRN : LINE), '#0b0d0f', off ? 'stroke-dasharray="5 4"' : '') + T(x + 90, 132, n, 'vv2', 'middle', off ? DIM : INK) + T(x + 90, 158, s, 'vv3', 'middle', off ? DIM : (brk ? GRN : '#b8c0c7'));
    if (i < B.length - 1) h += L(x + 180, 137, B[i + 1][2], 137, off || (dc && i === 0) ? GRY : LINE, 2);
  });
  if (dc) h += `<path d="M150 174 C150 230 770 230 770 174" fill="none" stroke="${LINE}" stroke-width="2"/>` + T(460, 236, '직류 구간: 전차선 ↔ FC · 인버터로 바로', 'vv3', 'middle');
  h += `<g id="vbk-dots"></g>`;
  h += T(1500, 205, brk ? '← 전기가 거꾸로 흐름 (회생)' : '전기 흐름 →', 'vv2', 'end', brk ? GRN : YEL);
  // 슬립 그림
  h += motor(230, 470, 115, 'vm5');
  const ff = brk ? 0.7 : 1.15;
  h += T(420, 330, '회전자계(전원 주파수) 속도', 'vv2', 'start', YEL) + R(420, 342, 400, 22, GRY) + `<rect x="420" y="342" width="${f1(400 * ff / 1.3)}" height="22" fill="${YEL}" opacity=".75"/>`;
  h += T(420, 400, '회전자(차축이 돌리는) 속도', 'vv2', 'start', INK) + R(420, 412, 400, 22, GRY) + `<rect x="420" y="412" width="${f1(400 * 0.95 / 1.3)}" height="22" fill="#7d8790"/>`;
  h += T(420, 470, brk ? '자계가 더 느림 → 슬립 −' : '자계가 더 빠름 → 슬립 +', 'vv1', 'start', brk ? GRN : YEL);
  h += T(420, 500, '슬립(slip) = 미끄러짐. 회전자계와 회전자의 속도 차이', 'vv3') + T(420, 522, brk ? '회전자가 자계를 앞질러 자속을 끊음 → 발전 + 반대 방향 힘' : '회전자가 자계를 따라가며 끌려감 → 앞으로 도는 힘', 'vv3');
  h += T(420, 544, brk ? '(3.2.1.2 유도전동기 전기제동 원리 · 그림 3-10)' : '(관성: 움직이던 물체가 계속 움직이려는 성질)', 'vv3', 'start', DIM);
  // 고속 · 중속 · 저속
  const Z = [['hi', '고속', '전원 주파수만 줄여서', '회전자 속도를 감속'], ['md', '중속', '전원 주파수를 줄이면서', '슬립주파수도 (주파수)² 비율로 줄임'], ['lo', '저속', '전원 주파수와 전원 전압을', '함께 줄임']];
  h += T(880, 330, '전기제동 중 속도를 낮추는 방법 (7) 전기제동 제어)', 'vv2', 'start', brk ? INK : DIM);
  Z.forEach(([k, n, a1, a2], i) => {
    const on = brk && bs === k, x = 880 + i * 230;
    h += R(x, 350, 215, 150, on ? YEL : GRY, on ? 'rgba(255,207,90,.08)' : '#0b0d0f') + T(x + 107, 385, n, 'vv1', 'middle', on ? YEL : INK) + T(x + 107, 425, a1, 'vv3', 'middle') + T(x + 107, 449, a2, 'vv3', 'middle');
  });
  h += T(880, 535, '슬립주파수 = 회전자계 속도 − 회전자 속도를 주파수로 나타낸 것', 'vv3');
  // 결론 표
  const Y = 590;
  h += T(880, Y, '역할이 뒤바뀜', 'vv2', 'start', YEL);
  [['', '동력 운전', '전기제동'], ['인버터', '직류 → 교류', '교류 → 직류 (컨버터 역할)'], ['컨버터', '교류 → 직류', '직류 → 교류 (인버터 역할)'], ['전동기', '전동기', '발전기']].forEach((r, i) => {
    r.forEach((c, j) => { h += T(880 + [0, 130, 330][j], Y + 30 + i * 26, c, i ? 'vv3' : 'vv2', 'start', j === 2 && brk && i ? GRN : (j === 1 && !brk && i ? YEL : (i ? '#b8c0c7' : INK))); });
  });
  return h;
}

/* ---------- 장면 ---------- */
SC.vvvf = {
  cams: { full: [800, 380, 1600] },
  sigx: S => ['vview', 'vdir', 'vamp', 'vfrq', 'vpm', 'vrun', 'vsys', 'vbspd'].map(k => V(S, k)).join('|'),
  build: S => {
    const v = V(S, 'vview');
    return `<g id="vvroot">${DEFS}${({ sw: buildSW, vf: buildVF, pwm: buildPWM, dir: buildDIR, brk: buildBRK })[v](S)}</g>`;
  },
  tick: (dt, S) => {
    const v = V(S, 'vview'), sp = V(S, 'vspd'), st = SC.vvvf.st || (SC.vvvf.st = { th: 0, rot: 0, x: 0, dots: 0 });
    const $ = id => document.getElementById(id);
    const place = (id, cx, cy, deg, scale = 1) => { const f = $(id + '-fld'); if (f) f.setAttribute('transform', `translate(${cx} ${cy}) rotate(${f1(-deg)}) scale(${scale.toFixed(2)} 1) translate(${-cx} ${-cy})`); };
    const spin = (id, cx, cy, deg) => { const r = $(id + '-rot'); if (r) r.setAttribute('transform', `rotate(${f1(-deg)} ${cx} ${cy})`); };
    if (v === 'sw' || v === 'dir') {
      const rev = V(S, 'vdir') === 'rev';
      st.th = (st.th + dt * RATE[sp]) % 1;
      const k = Math.floor(st.th * 6) % 6;
      // 합성 자계 방향 (6칸마다 60°씩 점프)
      let bx = 0, by = 0; PH.forEach(p => { const s = upOf(p, k, rev) ? 1 : -1, a = COILA[p] * Math.PI / 180; bx += s * Math.cos(a); by += s * Math.sin(a); });
      const fd = Math.atan2(by, bx) * 180 / Math.PI;
      const w = 360 * RATE[sp] * (rev ? -1 : 1);
      st.rot += w * 0.9 * dt;
      if (v === 'sw') {
        PH.forEach(p => {
          const up = upOf(p, k, rev), nm = rev ? SWN[{ U: 'U', V: 'W', W: 'V' }[p]] : SWN[p];
          [[nm[0], up], [nm[1], !up]].forEach(([n, on]) => { const c = $(`vsw-${n}-c`), o = $(`vsw-${n}-o`); if (c) { c.style.display = on ? '' : 'none'; o.style.display = on ? 'none' : ''; } });
          const sg = $('vout-s-' + p); if (sg) { sg.textContent = up ? '+' : '−'; sg.style.fill = up ? RED : BLU; }
          [0, 180].forEach(o => { const c = $(`vm1-c${p}${o}`); if (c) c.setAttribute('fill', (up ? (o ? '#13203a' : '#3a1818') : (o ? '#3a1818' : '#13203a'))); });
        });
        const X0 = 1050, CW = 84;
        $('vsw-col')?.setAttribute('x', X0 + CW * k); $('vsw-band')?.setAttribute('x', X0 + CW * k);
        const cx = X0 + CW * 6 * st.th; const cu = $('vsw-cur'); if (cu) { cu.setAttribute('x1', f1(cx)); cu.setAttribute('x2', f1(cx)); }
        place('vm1', 800, 370, fd); spin('vm1', 800, 370, st.rot);
        const dt2 = $('vsw-dir'); if (dt2) dt2.textContent = `지금 형태 ${k + 1} · 노란 화살표 = 회전자계(돌아가는 자석 힘)`;
      } else {
        place('vm4', 680, 370, fd); spin('vm4', 680, 370, st.rot);
        $('vdir-col')?.setAttribute('x', 1000 + 90 * k);
        const tx = $('vdir-txt'); if (tx) tx.textContent = rev ? '시계 방향으로 회전 ↻' : '반시계 방향으로 회전 ↺';
      }
      return;
    }
    if (v === 'vf' || v === 'pwm') {
      const cyc = V(S, 'vfrq') === 'f2' ? 2 : 1, a = AMP[V(S, 'vamp')];
      st.x = (st.x + dt * RATE2[sp]) % 1;
      const ang = 360 * cyc * st.x;
      if (v === 'vf') { const c = $('vvf-cur'); if (c) { const X = 150 + 960 * st.x; c.setAttribute('x1', f1(X)); c.setAttribute('x2', f1(X)); } place('vm2', 1360, 300, ang + 90, 0.35 + a * 0.7); st.rot = ang + 70; spin('vm2', 1360, 300, st.rot); }
      else { const c = $('vpw-cur'); if (c) { const X = 170 + 1000 * st.x; c.setAttribute('x1', f1(X)); c.setAttribute('x2', f1(X)); } place('vm3', 1390, 250, ang + 90, 0.35 + a * 0.7); spin('vm3', 1390, 250, ang + 70); }
      return;
    }
    if (v === 'brk') {
      const brk = V(S, 'vrun') === 'brk', dc = V(S, 'vsys') === 'DC';
      const ro = sp === 'stop' ? 0 : 90 * ({ slow: 0.5, mid: 1, fast: 2 })[sp];
      st.rot += ro * dt; const fdeg = st.rot * (brk ? 0.7 / 0.95 : 1.15 / 0.95);
      st.fa = (st.fa || 0) + ro * (brk ? 0.7 / 0.95 : 1.15 / 0.95) * dt;
      place('vm5', 230, 470, st.fa); spin('vm5', 230, 470, st.rot);
      // 흐름 점
      st.dots = (st.dots + dt * (sp === 'stop' ? 0 : 0.25)) % 1;
      const g = $('vbk-dots'); if (g) {
        const x0 = dc ? 240 : 240, x1 = 1310; let s = '';
        for (let i = 0; i < 18; i++) { let u = (i / 18 + st.dots) % 1; if (brk) u = 1 - u; const X = 240 + (x1 - 240) * u; if (dc && X > 440 && X < 660) continue; s += `<circle cx="${f1(X)}" cy="137" r="4" fill="${brk ? GRN : YEL}"/>`; }
        g.innerHTML = s;
      }
    }
  },
};

/* ---------- 탭 · 토픽 ---------- */
const st = document.createElement('style');
st.textContent = '.vv1{font-size:19px;fill:#e8ecef;font-family:var(--kr);font-weight:500}.vv2{font-size:15px;fill:#d8dde2;font-family:var(--kr)}.vv3{font-size:13.5px;fill:#b8c0c7;font-family:var(--kr)}.vvm{font-size:14px;fill:#d8dde2;font-family:var(--mono)}';
document.head.appendChild(st);

const SET = (view, o = {}) => ({ vview: view, ...o });
const AT = { sw: [780, 190], vf: [1400, 690], pwm: [1420, 680], dir: [250, 650], brk: [620, 660] };
const STEPS = [
    { set: SET('sw', { vspd: 'mid', vdir: 'fwd' }), cap: '<b>VVVF</b> = Variable Voltage Variable Frequency = <b>가변전압 가변주파수</b>(전압도 주파수도 바꿀 수 있음). VVVF 인버터는 FC에 모인 <b>직류</b>를 <b>3상 교류</b>로 바꿔 유도전동기에 보내면서 <b>회전수(속도)와 회전력(힘)</b>을 조절해요.', dur: 11000 },
    { set: SET('sw'), cap: '인버터가 하는 일 세 가지: ① 전압 · 주파수를 바꿔 전동기 속도와 힘 조절 ② <b>동력 운전</b>과 <b>전기제동</b> 중 어느 회로를 쓸지 선택 · 제어 ③ 전동기 <b>회전 방향</b>을 바꿔 차의 운전 방향(전진 · 후진) 결정.', dur: 10000 },
    { set: SET('sw', { vspd: 'slow' }), cap: '<b>그림 3-17</b>: 스위치(전력변환 소자) 6개. 위쪽 <b>SU · SV · SW</b>는 (+)에, 아래쪽 <b>SX · SY · SZ</b>는 (−)에 붙어 있어요. U선은 SU나 SX 중 <b>하나만</b> 켜져요 — 둘 다 켜지면 (+)(−)가 바로 붙어 합선!', dur: 11000, focus: [] },
    { set: SET('sw', { vspd: 'slow' }), cap: '<b>표 3-3</b>: U선은 형태 1~3에서 위(+), 4~6에서 아래(−). V선은 <b>두 칸 늦게</b>(3~5 위), W선은 또 두 칸 늦게(5 · 6 · 1 위). 노란 칸이 지금 켜진 스위치예요.', dur: 12000 },
    { set: SET('sw', { vspd: 'slow' }), cap: '<b>그림 3-18</b>: U-V 사이 전압(선간전압) = U − V → 형태 1 · 2에서 <b>+</b>, 3에서 0, 4 · 5에서 <b>−</b>, 6에서 0. 6칸 한 바퀴 = <b>교류 1주기</b>. 세 선이 두 칸(120°)씩 어긋나 있으니 <b>3상 교류</b>! 전동기 안의 노란 화살표(회전자계)가 한 칸에 60°씩 돌아요.', dur: 14000 },
    { set: SET('vf', { vamp: 'hi', vfrq: 'f1', vspd: 'mid' }), cap: '<b>전압 제어 (그림 3-19 · 3-20)</b>: 스위치가 켜진 시간 <b>t1</b>(펄스 폭)이 넓으면 평균 전압이 높아요. 방 전등을 아주 빨리 껐다 켰다 할 때 켜진 시간이 길수록 밝아 보이는 것과 같아요.', dur: 11000 },
    { set: SET('vf', { vamp: 'lo', vfrq: 'f1' }), cap: '펄스 폭을 <b>좁게</b> → 초록 평균선이 작아짐 = <b>전압 낮음</b>. 전동기 화살표(자석 힘)도 짧아져요. <b>펄스 모드</b> = 반주기 안 펄스 개수(3펄스 · 9펄스). 펄스 폭과 펄스 모드로 전압 크기를 정해요.', dur: 11000 },
    { set: SET('vf', { vamp: 'hi', vfrq: 'f2' }), cap: '<b>주파수 제어 (그림 3-21)</b>: 펄스 폭은 그대로, 켜고 끄는 <b>빠르기(주기 t2)</b>만 2배로 → 주파수 2배 → 회전자계 2배 빨리 → 회전자도 빨라짐. 인버터는 <b>속도 검출기</b>로 회전수를 재서 계산한 뒤 소자를 켜고 꺼요.', dur: 12000 },
    { set: SET('pwm', { vamp: 'hi', vfrq: 'f1', vpm: '9', vspd: 'slow' }), cap: '<b>PWM(Pulse Width Modulation) = 펄스폭 변조</b>, 펄스 폭을 사인파 모양으로 바꾸는 방법 (그림 3-22). 회색 <b>반송 삼각파</b>와 색깔 <b>사인파(변조파)</b>를 겹쳐 놓고 → 사인파가 삼각파보다 <b>위</b>일 때만 스위치 ON.', dur: 13000 },
    { set: SET('pwm', { vpm: '9' }), cap: '그러면 U상 · V상 스위치가 켜지는 모양(가운데 두 줄)이 나오고, U − V = 노란 선간 전압 펄스. 사인파가 높은 곳은 펄스가 넓고 낮은 곳은 좁아서 → <b>평균(초록)이 매끄러운 사인파</b>가 돼요.', dur: 13000 },
    { set: SET('pwm', { vpm: '15' }), cap: '삼각파가 촘촘할수록(펄스 모드 ↑) 더 매끄러워요. 하지만 소자 스위칭 성능 · 데이터 처리 속도 한계, 회로 손상 우려 때문에 반송주파수는 제한 → <b>속도가 높아지면 펄스 모드 수를 줄여요</b> (15 → 9 → 3 눌러 비교).', dur: 13000 },
    { set: SET('dir', { vdir: 'fwd', vspd: 'mid' }), cap: '<b>회전 방향 바꾸기 (표 3-4 · 그림 3-23)</b>: <b>점호</b>(소자에 켜라 신호 주기) 순서를 바꾸면 돼요. 지금은 U → V → W 순서.', dur: 9000 },
    { set: SET('dir', { vdir: 'rev' }), cap: '점호 순서를 바꾸면 <b>V선과 W선을 바꿔 낀 것</b>과 같아요 → 회전자계가 반대로 → 전동기도 반대로 → <b>전진 ↔ 후진</b>. 선을 실제로 바꾸는 게 아니라 켜는 순서만 바꿔요.', dur: 11000 },
    { set: SET('brk', { vrun: 'pow', vsys: 'AC', vspd: 'mid' }), cap: '<b>동력 운전</b>: 전차선 → 주변압기 → 컨버터(교류 → 직류 1,800V) → FC → 인버터(직류 → 3상 교류) → 전동기. 회전자계가 회전자보다 <b>빨라서(+슬립)</b> 회전자를 앞으로 끌어요.', dur: 12000 },
    { set: SET('brk', { vrun: 'brk', vsys: 'AC', vbspd: 'hi' }), cap: '<b>전기제동</b>: 무동력으로 굴러가는 동안 차축이 회전자를 돌려요. 인버터가 주파수를 낮춰 회전자계를 <b>회전자보다 느리게</b> → <b>마이너스(−) 슬립</b> → 전동기가 잠깐 <b>유도발전기</b>가 되어 반대 방향 힘 = 제동력.', dur: 13000 },
    { set: SET('brk', { vrun: 'brk', vbspd: 'hi' }), cap: '속도를 낮추는 방법: <b>고속</b>은 전원 주파수만 줄여요.', dur: 7000 },
    { set: SET('brk', { vrun: 'brk', vbspd: 'md' }), cap: '<b>중속</b>은 전원 주파수를 줄이면서 <b>슬립주파수를 (전원 주파수)² 비율</b>로 같이 줄여요.', dur: 8000 },
    { set: SET('brk', { vrun: 'brk', vbspd: 'lo' }), cap: '<b>저속</b>은 전원 주파수와 <b>전원 전압을 함께</b> 줄여요.', dur: 7000 },
    { set: SET('brk', { vrun: 'brk', vsys: 'AC' }), cap: '만든 전기: 인버터가 <b>교류 → 직류</b>로 바꿔 FC에 모음 → 교류 구간은 <b>컨버터가 직류 → 교류</b>로 바꿔 전차선으로 되돌림. 그래서 제동 때는 <b>인버터 = 컨버터 역할, 컨버터 = 인버터 역할</b>.', dur: 13000 },
    { set: SET('brk', { vrun: 'brk', vsys: 'DC' }), cap: '<b>직류 구간</b>은 주변압기 · 컨버터를 안 쓰고, FC의 직류를 바로 <b>전차선으로</b> 되돌려요 (회생제동).', dur: 9000 },
];
TOPICS.push({
  id: 'vvvf', tab: 'ch3', ic: 'VVVF', name: 'VVVF 인버터 — 개요 ~ 전기제동 제어 (3.2.2.2)', scene: 'vvvf', pins: [], no3d: true,
  get ctl() { const v = V(window.__S || {}, 'vview'); return ['ov_vview', ...({ sw: ['ov_vspd', 'ov_vdir'], vf: ['ov_vamp', 'ov_vfrq', 'ov_vspd'], pwm: ['ov_vamp', 'ov_vfrq', 'ov_vpm', 'ov_vspd'], dir: ['ov_vdir', 'ov_vspd'], brk: ['ov_vrun', 'ov_vsys', 'ov_vbspd', 'ov_vspd'] })[v]]; },
  steps: STEPS.map(x => ({ at: AT[x.set.vview], ...x })),
});
})();
