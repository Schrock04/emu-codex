/* =========================================================
   EMU CODEX 장면 17 — 3장 견인 장치 · 3.2.1 유도전동기
   · im321 : 회전 원리(아라고 원판, 그림 3-9 · 3-10) · 구조(그림 3-11) · 회전자계와 회전수(그림 3-12 · 3-13, 2극 / 4극)
             · 속도 제어(전압 · 주파수 · 슬립, 식 3-1 ~ 3-4) · 장단점 · 용어 풀이
   사용자 요청 2026-12-28: 그림 · 표로 쉽게, 한자어 · 영어 뜻 풀이, 중 · 고등학생 수준.
   교재 그림은 보고 벡터로 다시 그림 (복사 X). 글씨 클래스는 scenes13.js의 vv1 · vv2 · vv3 · vvm을 같이 씀.
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#5b636b', LINE = '#8a939b', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', PUR = '#b08cff', BRN = '#c98a4b', GRY = '#2a3036';
const PC = { U: '#ff7a7a', V: '#5fd38d', W: '#5ad1ff' };
const V = (S, k) => S[k] || OVCTL[k].def;
const f1 = x => (+x).toFixed(1), rad = d => d * Math.PI / 180;
const T = (x, y, s, c = 'vv2', a = 'start', fill, id) => `<text${id ? ` id="${id}"` : ''} x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const L = (x1, y1, x2, y2, c = LINE, w = 2, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${ex}/>`;
const ARW = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
const DEFS = `<defs>${ARW('imaW', '#f4f6f8')}${ARW('imaB', BLU)}${ARW('imaR', BRN)}${ARW('imaY', YEL)}${ARW('imaG', LINE)}</defs>`;

Object.assign(window.OVCTL, {
  imv: { label: '보기', def: 'arago', rebuild: true, opts: [['arago', '① 회전 원리'], ['str', '② 구조'], ['rf', '③ 회전자계 · 회전수'], ['spd', '④ 속도 제어']] },
  imrun: { label: '운전', def: 'pow', opts: [['pow', '동력 운전'], ['brk', '전기제동']] },
  impole: { label: '극수 P', def: '2', opts: [['2', '2극'], ['4', '4극']] },
  imhz: { label: '주파수 F', def: '60', opts: [['30', '30Hz'], ['60', '60Hz'], ['120', '120Hz']] },
  imsp: { label: '움직임', def: 'slow', opts: [['stop', '멈춤'], ['slow', '천천히'], ['mid', '보통']] },
  imctl: { label: '제어 방법', def: 'vf', opts: [['f', '주파수만 올림'], ['vf', '전압 · 주파수 같이 (VVVF)'], ['slip', '전압 한계 뒤 슬립 키움']] },
  imgo: { label: '다시', def: 'x', opts: [['go', '▶ 처음부터']], live: () => { SC.im321.t = 0; return false; } },
});
const RATE = { stop: 0, slow: 0.12, mid: 0.35 };   // 화면에서 교류 1초에 몇 주기

/* ---------- ① 회전 원리 (아라고 원판) ---------- */
const AC = [400, 420], ARX = 280, ARY = 120;
function buildArago(S) {
  const brk = V(S, 'imrun') === 'brk';
  let h = T(40, 60, brk ? '[그림 3-10] 아라고의 원판과 전기제동 원리' : '[그림 3-9] 아라고의 원판과 회전 원리', 'vv1');
  h += `<ellipse cx="${AC[0]}" cy="${AC[1] + 14}" rx="${ARX}" ry="${ARY}" fill="#3a2a1a" stroke="none"/>`;
  h += `<ellipse cx="${AC[0]}" cy="${AC[1]}" rx="${ARX}" ry="${ARY}" fill="#7a5532" stroke="#c98a4b" stroke-width="2"/>`;
  h += `<g id="imDisk"></g>`;
  h += `<ellipse cx="${AC[0]}" cy="${AC[1]}" rx="14" ry="6" fill="#222" stroke="${INK}"/>` + L(AC[0], AC[1] - 150, AC[0], AC[1] + 170, '#9aa4ad', 4) + T(AC[0] + 18, AC[1] + 168, '회전축', 'vv3');
  h += T(AC[0] - 250, AC[1] + 160, '동(구리) 원판', 'vv3', 'start', '#e0b080');
  h += `<g id="imMag"></g>`;
  h += T(40, 690, brk ? '갈색 화살표 = 역회전력 (회전을 막는 힘)' : '파란 화살표 = 힘(전자력) 방향 → 원판이 자석을 따라 돎', 'vv3', 'start', brk ? BRN : BLU);
  h += T(40, 714, '흰 화살표 = 원판에 유도된 전류(좌우 와전류의 합성 전류)', 'vv3');
  h += `<text id="imSpd" x="40" y="740" class="vvm"></text>`;
  // 오른쪽 설명
  const lines = brk ? [
    ['<tspan style="fill:#ffcf5a">전기제동</tspan>: 원판(차륜이 돌리는 회전자)이 관성으로', 'vv2'], ['자석(회전자계)보다 빨리 돌면 →', 'vv2'],
    ['① 원판이 자석의 자기장을 끊고 지나감 = <tspan style="fill:#ffcf5a">부(−)의 슬립</tspan>', 'vv2'],
    ['② 와전류의 합성 전류가 이번엔 원판 <tspan style="fill:#fff">바깥쪽</tspan>으로 흐름', 'vv2'],
    ['③ 플레밍의 왼손법칙 → 힘이 반대로 = <tspan style="fill:#c98a4b">역회전력</tspan>', 'vv2'], ['→ 원판의 회전을 방해 = <tspan style="fill:#ffcf5a">제동</tspan>', 'vv2'],
    ['④ 이때 유도전동기는 잠시 <tspan style="fill:#5fd38d">유도발전기</tspan>가 되어 교류 전기를 만들어요', 'vv2'],
    ['   (이 전기를 전차선으로 되돌리면 회생제동)', 'vv3'],
  ] : [
    ['영구자석을 원판 둘레로 돌리면 → 원판이 <tspan style="fill:#5ad1ff">같은 방향</tspan>으로 따라 돌아요', 'vv2'],
    ['① 자석이 오는 쪽: 아래로 들어가는 자기장이 <tspan style="fill:#fff;font-weight:600">세짐</tspan> → 막으려고 ⊙(위로) 기전력', 'vv2'],
    ['② 자석이 지나간 쪽: 자기장이 <tspan style="fill:#fff;font-weight:600">약해짐</tspan> → 막으려고 ⊗(아래로) 기전력 (렌츠의 법칙)', 'vv2'],
    ['③ 두 쪽에 반대로 도는 <tspan style="fill:#fff">와전류</tspan> → 합쳐서 원판 <tspan style="fill:#fff">중심 쪽</tspan>으로 전류', 'vv2'],
    ['④ 전류 × 자기장 → 플레밍의 왼손법칙 → <tspan style="fill:#5ad1ff">힘</tspan>이 자석 가는 쪽으로', 'vv2'],
    ['⑤ 원판은 자석을 <tspan style="fill:#fff;font-weight:600">조금 늦게</tspan> 따라 돎 (완전히 같아지면 자기장 변화가 없어 힘도 없음)', 'vv2'],
    ['   → 이 늦음이 <tspan style="fill:#ffcf5a">슬립(slip, 미끄러짐)</tspan>', 'vv3'],
  ];
  lines.forEach(([s, c], i) => h += T(760, 110 + i * 34, s, c));
  const words = [['유도(誘導)', '이끌어 냄 — 자석이 원판에 전기를 "생기게" 함'], ['와전류(渦電流)', '소용돌이(맴돌이) 모양으로 도는 전류'], ['렌츠의 법칙', '자기장이 바뀌면 그 변화를 막는 쪽으로 전기가 생김'], ['플레밍의 왼손법칙', '전류 · 자기장 · 힘의 방향 관계 (전동기)'], ['슬립(slip)', '미끄러짐 — 자석(회전자계)과 원판(회전자)의 속도 차이']];
  h += `<rect x="760" y="${brk ? 400 : 370}" width="800" height="${words.length * 30 + 44}" rx="6" fill="#0d1114" stroke="${DIM}"/>` + T(776, (brk ? 400 : 370) + 26, '낱말 풀이', 'vv2', 'start', YEL);
  words.forEach(([a, b], i) => h += T(776, (brk ? 400 : 370) + 56 + i * 30, `<tspan style="fill:#e8ecef">${a}</tspan>  ${b}`, 'vv3'));
  return h;
}
function tickArago(S, st) {
  const $ = id => document.getElementById(id); if (!$('imDisk')) return;
  const brk = V(S, 'imrun') === 'brk';
  const P = a => [AC[0] + ARX * 0.82 * Math.cos(rad(a)), AC[1] + ARY * 0.82 * Math.sin(rad(a))];
  let d = '';
  for (let i = 0; i < 12; i++) { const a = st.disk + i * 30, [x, y] = P(a); const [x2, y2] = [AC[0] + ARX * 0.35 * Math.cos(rad(a)), AC[1] + ARY * 0.35 * Math.sin(rad(a))]; d += L(x2.toFixed(1), y2.toFixed(1), x.toFixed(1), y.toFixed(1), '#5a3d22', 2); }
  $('imDisk').innerHTML = d;
  const a = st.mag, [mx, my] = [AC[0] + ARX * 0.9 * Math.cos(rad(a)), AC[1] + ARY * 0.9 * Math.sin(rad(a))];
  const back = Math.sin(rad(a)) < 0;   // 원판 뒤쪽
  const tx = -Math.sin(rad(a)) * ARX, ty = Math.cos(rad(a)) * ARY, tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl;   // 접선 (시계 방향)
  const rx = (AC[0] - mx), ry = (AC[1] - my), rl = Math.hypot(rx, ry), vx = rx / rl, vy = ry / rl;           // 중심 쪽
  const cur = brk ? -1 : 1, fdir = brk ? -1 : 1;
  let m = `<g opacity="${back ? 0.55 : 1}">`;
  m += `<path d="M${mx - 18} ${my - 70} h36 v44 h-36z" fill="#d84a4a" stroke="#fff" stroke-width="1"/>` + T(mx, my - 42, 'N', 'vv2', 'middle', '#fff');
  m += `<path d="M${mx - 18} ${my + 26} h36 v44 h-36z" fill="#3f6fd8" stroke="#fff" stroke-width="1"/>` + T(mx, my + 54, 'S', 'vv2', 'middle', '#fff');
  m += `<path d="M${mx + 18} ${my - 60} h${30 + 30 * Math.max(0, -vx)} v120 h-${30 + 30 * Math.max(0, -vx)}" fill="none" stroke="#9aa4ad" stroke-width="6" transform="rotate(0)"/>`;
  m += L(mx, my - 26, mx, my + 26, '#ff9c9c', 1.5, 'stroke-dasharray="3 3"');
  // 와전류 (가는 쪽 ⊙ 좌회전 · 지나간 쪽 ⊗ 우회전)
  [[1, '⊙'], [-1, '⊗']].forEach(([k, sym]) => { const ex = mx + ux * 55 * k * (brk ? -1 : 1), ey = my + uy * 55 * k * (brk ? -1 : 1); m += `<ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="26" ry="11" fill="none" stroke="#f4f6f8" stroke-width="1.4" stroke-dasharray="4 3"/>` + T(ex.toFixed(1), (ey + 5).toFixed(1), sym, 'vv2', 'middle', '#fff'); });
  m += `<line x1="${(mx - vx * 40 * cur).toFixed(1)}" y1="${(my - vy * 40 * cur).toFixed(1)}" x2="${(mx + vx * 40 * cur).toFixed(1)}" y2="${(my + vy * 40 * cur).toFixed(1)}" stroke="#f4f6f8" stroke-width="3" marker-end="url(#imaW)"/>`;
  m += `<line x1="${mx.toFixed(1)}" y1="${(my + 8).toFixed(1)}" x2="${(mx + ux * 80 * fdir).toFixed(1)}" y2="${(my + 8 + uy * 80 * fdir).toFixed(1)}" stroke="${brk ? BRN : BLU}" stroke-width="5" marker-end="url(#${brk ? 'imaR' : 'imaB'})"/>`;
  m += '</g>';
  $('imMag').innerHTML = m;
  const sp = $('imSpd'); if (sp) sp.textContent = brk ? '원판(회전자) 속도 100  >  자석(회전자계) 속도 70  → 부(−)의 슬립 → 제동' : '자석(회전자계) 속도 100  >  원판(회전자) 속도 80  → 슬립 → 원판이 따라 돎';
}

/* ---------- ② 구조 ---------- */
const SC0 = [400, 410];
function buildStr() {
  let h = T(40, 60, '[그림 3-11] 유도전동기의 구조 — 3상 4극 농형(籠形) 유도전동기', 'vv1');
  const [cx, cy] = SC0;
  h += `<circle cx="${cx}" cy="${cy}" r="250" fill="#3b4249" stroke="${INK}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="172" fill="#0b0d0f" stroke="${INK}" stroke-width="1.5"/>`;
  const names = ['U', "W'", 'V', "U'", 'W', "V'"];
  for (let i = 0; i < 12; i++) { const a = rad(-90 + i * 30), x = cx + 195 * Math.cos(a), y = cy + 195 * Math.sin(a), n = names[i % 6], ph = n[0];
    h += `<circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="#0b0d0f" stroke="${PC[ph]}" stroke-width="3"/>` + T(f1(x), f1(y + 5), n.replace("'", '′'), 'vv3', 'middle', PC[ph]); }
  h += `<g id="imRot"><circle cx="${cx}" cy="${cy}" r="160" fill="#555d65" stroke="${INK}"/>`;
  for (let i = 0; i < 20; i++) { const a = rad(i * 18), x = cx + 142 * Math.cos(a), y = cy + 142 * Math.sin(a); h += `<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#d8a060" stroke="#7a5532"/>`; }
  h += L(cx - 120, cy, cx + 120, cy, '#444c54', 2) + '</g>';
  h += `<circle cx="${cx}" cy="${cy}" r="28" fill="#9aa4ad" stroke="#fff"/>`;
  const lab = (x1, y1, x2, y2, s, c = INK) => L(x1, y1, x2, y2, LINE, 1.2) + T(x2 + (x2 > x1 ? 6 : -6), y2 + 5, s, 'vv2', x2 > x1 ? 'start' : 'end', c);
  h += lab(cx + 150, cy - 175, 720, 120, '고정자 권선 (U · V · W, 120° 간격)', YEL);
  h += lab(cx + 230, cy - 60, 720, 200, '고정자 철심');
  h += lab(cx + 142, cy + 10, 720, 300, '회전자 도체 (구리 · 알루미늄 막대)', '#d8a060');
  h += lab(cx + 90, cy + 60, 720, 380, '회전자 철심');
  h += lab(cx + 20, cy + 20, 720, 460, '회전자 축');
  // 농형 회전자 (새장)
  const ox = 1080, oy = 300, w = 360, rr = 110;
  h += T(ox - 40, 120, '회전자(Rotor)의 구조 — 새장(籠) 모양', 'vv1');
  h += L(ox - 90, oy, ox + w + 90, oy, '#9aa4ad', 10);
  for (let i = 0; i < 10; i++) { const a = rad(i * 36), yy = oy + rr * Math.sin(a), front = Math.cos(a) > 0; h += L(ox, f1(yy), ox + w, f1(yy), front ? '#d8a060' : '#7a5532', front ? 6 : 4); }
  h += `<ellipse cx="${ox}" cy="${oy}" rx="34" ry="${rr}" fill="none" stroke="#e0b080" stroke-width="10"/><ellipse cx="${ox + w}" cy="${oy}" rx="34" ry="${rr}" fill="none" stroke="#e0b080" stroke-width="10"/>`;
  h += L(ox + w + 20, oy - rr + 4, ox + w + 90, oy - rr - 40, LINE, 1.2) + T(ox + w + 94, oy - rr - 40, '단락 고리', 'vv2', 'start', '#e0b080');
  h += L(ox + w / 2, oy + rr * Math.sin(rad(72)), ox + w / 2 + 40, oy + rr + 50, LINE, 1.2) + T(ox + w / 2 + 44, oy + rr + 56, '회전자 도체 (막대)', 'vv2', 'start', '#d8a060');
  h += T(ox - 90, oy + 30, '축', 'vv3', 'start');
  h += T(ox - 40, oy + rr + 100, '도체 양 끝을 단락 고리로 이어 붙여요 → 도체와 철심 사이를 따로 절연할 필요 없음', 'vv3');
  h += T(ox - 40, oy + rr + 124, '→ 간단하고 튼튼한 구조. 회전자에는 바깥 전기를 안 넣음 (브러시 · 정류자 없음)', 'vv3');
  // 제원
  const sx = 940, sy = 590;
  h += `<rect x="${sx}" y="${sy}" width="620" height="140" rx="6" fill="#0d1114" stroke="${DIM}"/>` + T(sx + 16, sy + 28, 'VVVF 전기동차 유도전동기 (교재 3.2.1)', 'vv2', 'start', YEL);
  [['방식', '3상 4극 농형유도전동기 · 자체 냉각'], ['연속 정격', '200kW · 1,100V · 130A · 2,055RPM'], ['대수', '구동차(M · M′차) 1량에 4대'], ['RPM', 'Revolution Per Minute = 1분에 몇 바퀴']].forEach(([a, b], i) => h += T(sx + 16, sy + 56 + i * 24, `<tspan style="fill:#e8ecef">${a}</tspan>  ${b}`, 'vv3'));
  return h;
}

/* ---------- ③ 회전자계 · 회전수 ---------- */
const RC = [1130, 400], RR = 230;
function buildRF(S) {
  const P = +V(S, 'impole'), F = +V(S, 'imhz'), Ns = 120 * F / P;
  let h = T(40, 60, P === 2 ? '[그림 3-12] 2극일 때의 회전자계 (교류 1주기에 1회전)' : '[그림 3-13] 4극일 때의 회전자계 (교류 1주기에 ½회전)', 'vv1');
  // 파형
  const x0 = 70, x1 = 690, yc = 230, A = 85, X = th => x0 + (x1 - x0) * th / 360;
  h += L(x0, yc, x1, yc, DIM, 1) + T(x0 - 10, yc - A + 5, '+I', 'vvm', 'end') + T(x0 - 10, yc + 5, '0', 'vvm', 'end') + T(x0 - 10, yc + A + 5, '−I', 'vvm', 'end');
  ['U', 'V', 'W'].forEach((p, k) => { let d = ''; for (let th = 0; th <= 360; th += 4) d += (th ? 'L' : 'M') + f1(X(th)) + ' ' + f1(yc - A * Math.sin(rad(th - 120 * k))); h += `<path d="${d}" fill="none" stroke="${PC[p]}" stroke-width="2.4"/>` + T(X(90 + 120 * k), yc - A - 12, p + '상', 'vv3', 'middle', PC[p]); });
  const marks = P === 2 ? [30, 90, 150, 210, 270, 330] : [30, 120, 210, 300];
  marks.forEach((m, i) => h += L(X(m), yc - A - 2, X(m), yc + A + 26, DIM, 1, 'stroke-dasharray="3 4"') + `<circle cx="${X(m)}" cy="${yc + A + 38}" r="11" fill="none" stroke="${INK}"/>` + T(X(m), yc + A + 43, i + 1, 'vvm', 'middle'));
  h += `<line id="imCur" x1="${x0}" y1="${yc - A - 6}" x2="${x0}" y2="${yc + A + 6}" stroke="${YEL}" stroke-width="2.5"/>`;
  h += T(x0, 380, '노란 선 = 지금 순간. 세 상의 전류가 120°씩 어긋나게 바뀌어요', 'vv3');
  // 숫자 표
  const by = 420;
  h += `<rect x="60" y="${by}" width="650" height="300" rx="6" fill="#0d1114" stroke="${DIM}"/>`;
  h += T(80, by + 34, '회전자계의 회전수 (동기속도, 同期速度)', 'vv2', 'start', YEL);
  h += T(80, by + 74, 'Ns = 120 × F ÷ P  (식 3-1)', 'vv1', 'start', '#fff');
  h += T(80, by + 104, 'Ns: 1분 회전수(RPM) · F: 전원 주파수(Hz) · P: 극수', 'vv3');
  h += T(80, by + 144, `지금: 120 × ${F} ÷ ${P} = <tspan style="fill:${GRN}">${Ns.toLocaleString()} RPM</tspan>  (1초에 ${f1(Ns / 60).replace('.0', '')}바퀴)`, 'vv2');
  h += T(80, by + 184, `${P === 2 ? '2극: 교류 1주기 → 회전자계 1바퀴' : '4극: 교류 1주기 → 회전자계 ½바퀴'}`, 'vv2');
  h += T(80, by + 214, '→ 주파수(F)가 크면 빨라지고, 극수(P)가 많으면 느려져요', 'vv3');
  h += T(80, by + 250, '60Hz일 때: 2극 3,600RPM · 4극 1,800RPM', 'vv2', 'start', '#e8ecef');
  h += `<text id="imCnt" x="80" y="${by + 282}" class="vvm" style="fill:${YEL}"></text>`;
  // 고정자
  h += `<circle cx="${RC[0]}" cy="${RC[1]}" r="${RR + 40}" fill="#3b4249" stroke="${INK}" stroke-width="2"/><circle cx="${RC[0]}" cy="${RC[1]}" r="${RR - 18}" fill="#0b0d0f" stroke="${INK}"/>`;
  h += `<g id="imSlots"></g><g id="imRotor"></g><g id="imField"></g>`;
  h += T(RC[0], RC[1] + RR + 72, '고정자 (⊗ 전류가 들어감 · ⊙ 전류가 나옴)', 'vv3', 'middle');
  return h;
}
function tickRF(S, st) {
  const $ = id => document.getElementById(id); if (!$('imSlots')) return;
  const P = +V(S, 'impole'), p = P / 2, th = st.th % 360;
  const cur = $('imCur'); if (cur) { const x = 70 + 620 * th / 360; cur.setAttribute('x1', f1(x)); cur.setAttribute('x2', f1(x)); }
  // 전기각: U ⊗ 자리 a = -90°, V +120°, W +240° (화면 시계 방향). N극 방향 θf = 90° + θe → 시계 방향 회전
  const iOf = k => Math.sin(rad(th - 120 * k)), base = [-90, 30, 150];
  let sl = '';
  ['U', 'V', 'W'].forEach((ph, k) => {
    const i = iOf(k);
    for (let n = 0; n < 2 * p; n++) {
      const sgn = n % 2 ? -1 : 1, mech = (base[k] + 180 * n) / p, a = rad(mech), x = RC[0] + RR * Math.cos(a), y = RC[1] + RR * Math.sin(a);
      const v = i * sgn, sym = Math.abs(v) < 0.18 ? '' : v > 0 ? '⊗' : '⊙', nm = ph + (P === 4 ? Math.floor(n / 2) + 1 : '') + (n % 2 ? '′' : '');
      sl += `<circle cx="${f1(x)}" cy="${f1(y)}" r="17" fill="#0b0d0f" stroke="${PC[ph]}" stroke-width="${1 + 2.5 * Math.abs(i)}"/>` + T(f1(x), f1(y + 6), sym, 'vv2', 'middle', '#fff')
        + T(f1(RC[0] + (RR + 30) * Math.cos(a)), f1(RC[1] + (RR + 30) * Math.sin(a) + 5), nm, 'vv3', 'middle', PC[ph]);
    }
  });
  $('imSlots').innerHTML = sl;
  const thf = 90 + th;
  let fd = '';
  for (let n = 0; n < p; n++) {
    const aN = rad(thf / p + 360 * n / p), aS = rad((thf + 180) / p + 360 * n / p);
    const pole = (a, c, s) => `<circle cx="${f1(RC[0] + 150 * Math.cos(a))}" cy="${f1(RC[1] + 150 * Math.sin(a))}" r="24" fill="${c}" opacity="0.9"/>` + T(f1(RC[0] + 150 * Math.cos(a)), f1(RC[1] + 150 * Math.sin(a) + 7), s, 'vv1', 'middle', '#fff');
    fd += `<line x1="${f1(RC[0] + 120 * Math.cos(aS))}" y1="${f1(RC[1] + 120 * Math.sin(aS))}" x2="${f1(RC[0] + 120 * Math.cos(aN))}" y2="${f1(RC[1] + 120 * Math.sin(aN))}" stroke="${YEL}" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#imaY)" opacity="0.6"/>`;
    fd += pole(aN, '#4fb7ff', 'N') + pole(aS, '#d84a4a', 'S');
  }
  $('imField').innerHTML = fd;
  let rd = `<circle cx="${RC[0]}" cy="${RC[1]}" r="95" fill="#555d65" stroke="${INK}"/>`;
  for (let i = 0; i < 12; i++) { const a = rad(st.rot / p + i * 30); rd += `<circle cx="${f1(RC[0] + 80 * Math.cos(a))}" cy="${f1(RC[1] + 80 * Math.sin(a))}" r="6" fill="#d8a060"/>`; }
  rd += `<circle cx="${RC[0]}" cy="${RC[1]}" r="16" fill="#9aa4ad"/>` + T(RC[0], RC[1] + 128, '회전자 (조금 늦게 따라 돎)', 'vv3', 'middle');
  $('imRotor').innerHTML = rd;
  const c = $('imCnt'); if (c) { const cyc = st.th / 360; c.textContent = `화면: 교류 ${f1(cyc)}주기 → 회전자계 ${f1(cyc / p)}바퀴 (천천히 보여 줌)`; }
}

/* ---------- ④ 속도 제어 ---------- */
const FB = 60, FMAX = 120, VMAX = 1;
function ctlAt(mode, F) {
  // 상대값: V는 정격 1까지, Fs는 기본 1 (교재: 전압 한계 뒤 슬립주파수로 회전력 보상)
  let Vv, Fs;
  if (mode === 'f') { Vv = 10 / FB; Fs = 1; }
  else { Vv = Math.min(VMAX, F / FB); Fs = mode === 'slip' ? Math.min(2, Math.max(1, (F / FB) ** 2)) : 1; }
  const Tq = (Vv * FB / F) ** 2 * Fs;
  return { Vv, Fs, Tq: Math.min(1.2, Tq) };
}
const GX = 820, GY = 120, GW = 700, GH = 300;
function buildSpd(S) {
  const mode = V(S, 'imctl');
  let h = T(40, 60, '3.2.1.5 유도전동기의 속도 제어 — 전압 · 주파수 · 슬립', 'vv1');
  // 막대
  const bars = [['F', '주파수 F (Hz)', BLU], ['V', '전압 V', YEL], ['VF', 'V ÷ F', PUR], ['Fs', '슬립주파수 Fs', GRN], ['T', '회전력 T', RED]];
  bars.forEach(([k, n, c], i) => { const y = 110 + i * 62; h += T(40, y, n, 'vv2', 'start', c) + `<rect x="40" y="${y + 10}" width="560" height="22" rx="4" fill="#15191c" stroke="${DIM}"/><rect id="imB${k}" x="40" y="${y + 10}" width="0" height="22" rx="4" fill="${c}" opacity="0.85"/>` + T(610, y + 28, '', 'vvm', 'start', null, 'imBT' + k); });
  h += `<text id="imMsg" x="40" y="440" class="vv2" style="fill:${YEL}"></text>`;
  // 그래프: 가로 F, 세로 T
  h += `<rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" fill="#0b0d0f" stroke="${DIM}"/>` + T(GX, GY - 14, '회전력 T  (세로) ↔ 주파수 F · 속도 (가로)', 'vv2');
  const gx = F => GX + GW * F / FMAX, gy = t => GY + GH - GH * t / 1.25;
  [['f', '주파수만', '#8a939b'], ['vf', 'VVVF', YEL], ['slip', 'VVVF + 슬립', GRN]].forEach(([m, n, c]) => { let d = ''; for (let F = 10; F <= FMAX; F += 2) d += (F > 10 ? 'L' : 'M') + f1(gx(F)) + ' ' + f1(gy(ctlAt(m, F).Tq)); h += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${m === mode ? 4 : 1.5}" opacity="${m === mode ? 1 : 0.45}"/>`; });
  h += L(GX, f1(gy(0.3)), GX + GW, f1(gy(0.3)), '#ff8a5a', 1.5, 'stroke-dasharray="8 5"') + T(GX + GW - 6, f1(gy(0.3) - 8), '부하 (달리는 데 필요한 힘)', 'vv3', 'end', '#ff8a5a');
  h += L(f1(gx(FB)), GY, f1(gx(FB)), GY + GH, DIM, 1, 'stroke-dasharray="3 4"') + T(f1(gx(FB) + 6), GY + 18, '전압이 한계(최대)에 닿는 곳', 'vv3');
  h += `<circle id="imDot" cx="${gx(10)}" cy="${gy(1)}" r="9" fill="#fff"/>`;
  h += T(GX + 10, GY + GH + 26, '노란 = VVVF · 초록 = VVVF + 슬립 제어 · 회색 = 주파수만', 'vv3');
  // 식
  const fy = 480;
  h += `<rect x="40" y="${fy}" width="1520" height="250" rx="6" fill="#0d1114" stroke="${DIM}"/>`;
  const eq = [
    ['Ns = 120F ÷ P', '(3-1) 회전자계 속도는 주파수에 비례, 극수에 반비례 → 극수는 못 바꾸니 주파수를 바꿈'],
    ['Fs = Ns − N', '(3-2) 슬립주파수 = 회전자계 속도 − 회전자 속도 (동력 운전은 +, 전기제동은 −)'],
    ['S = Fs ÷ Ns', '(3-3) 슬립 = 얼마나 늦게 따라가는지 비율.  예) Ns 1,800 · N 1,746 → Fs 54 → S = 0.03 (3%)'],
    ['T = K · (V ÷ F)² · Fs', '(3-4) 회전력은 (전압 ÷ 주파수)² 과 슬립주파수에 비례 → 주파수만 올리면 V ÷ F가 작아져 힘이 빠짐'],
  ];
  eq.forEach(([a, b], i) => h += T(64, fy + 44 + i * 52, a, 'vv1', 'start', '#fff') + T(400, fy + 44 + i * 52, b, 'vv2'));
  h += T(64, fy + 240, '※ 예) 숫자와 그래프 모양은 이해를 돕는 상대값이에요 (교재에 실제 값 없음).', 'vv3', 'start', '#8f99a2');
  return h;
}
function tickSpd(S, me, dt) {
  const $ = id => document.getElementById(id); if (!$('imBF')) return;
  const mode = V(S, 'imctl');
  me.t = (me.t || 0) + dt; const dur = 14, tt = Math.min(me.t, dur + 2);
  const F = 10 + (FMAX - 10) * Math.min(1, tt / dur), c = ctlAt(mode, F), stall = c.Tq < 0.3;
  const Ff = stall && me.stallF ? me.stallF : F; if (stall && !me.stallF) me.stallF = F; if (!stall) me.stallF = 0;
  const set = (k, v, txt) => { const b = $('imB' + k); if (b) b.setAttribute('width', f1(560 * Math.max(0, Math.min(1, v)))); const t = $('imBT' + k); if (t) t.textContent = txt; };
  set('F', F / FMAX, f1(F) + 'Hz'); set('V', c.Vv, Math.round(c.Vv * 100) + '%'); set('VF', c.Vv * FB / F, f1(c.Vv * FB / F * 100) + '%'); set('Fs', c.Fs / 2, f1(c.Fs) + '배'); set('T', c.Tq / 1.2, Math.round(c.Tq * 100) + '%');
  const gx = F2 => GX + GW * F2 / FMAX, gy = t => GY + GH - GH * t / 1.25, d = $('imDot'); if (d) { d.setAttribute('cx', f1(gx(F))); d.setAttribute('cy', f1(gy(c.Tq))); d.setAttribute('fill', stall ? RED : '#fff'); }
  const m = $('imMsg'); if (m) m.textContent = stall ? '회전력 < 부하 → 더 이상 가속 못 해요!' : mode === 'f' ? '주파수만 올리는 중: V ÷ F가 줄어 회전력이 빠르게 떨어져요' : F <= FB ? '전압과 주파수를 같이 올림: V ÷ F 일정 → 회전력 유지' : mode === 'slip' ? '전압은 한계 → 슬립주파수를 키워 회전력 보상' : '전압이 한계라 주파수만 오름 → 회전력이 줄어요';
  if (me.t > dur + 4) { me.t = 0; me.stallF = 0; }
}

SC.im321 = {
  t: 0, st: { th: 0, rot: 0, disk: 0, mag: 0 },
  cams: { full: [800, 380, 1600] },
  sigx: S => ['imv', 'imrun', 'impole', 'imhz', 'imctl'].map(k => V(S, k)).join('|'),
  build: S => { SC.im321.t = 0; const v = V(S, 'imv'); return `<g id="imroot">${DEFS}${({ arago: buildArago, str: buildStr, rf: buildRF, spd: buildSpd })[v](S)}</g>`; },
  tick: (dt, S) => {
    const me = SC.im321, st = me.st, v = V(S, 'imv'), r = RATE[V(S, 'imsp')];
    if (v === 'arago') { const brk = V(S, 'imrun') === 'brk'; st.mag += dt * 360 * r * (brk ? 0.7 : 1); st.disk += dt * 360 * r * (brk ? 1 : 0.8); tickArago(S, st); }
    else if (v === 'str') { st.rot += dt * 360 * r * 0.3; const g = document.getElementById('imRot'); if (g) g.setAttribute('transform', `rotate(${f1(st.rot % 360)} ${SC0[0]} ${SC0[1]})`); }
    else if (v === 'rf') { st.th += dt * 360 * r; st.rot += dt * 360 * r * 0.97; tickRF(S, st); }
    else tickSpd(S, me, dt);
  },
};

TABLES.im321 = [
  { title: '유도전동기 장점 · 단점 (교재 3.1.1 · 3.2.1)', head: ['', '내용'], rows: [
    ['장점 ①', '정류 장치 · 브러시가 없어 수리 점검 시간 · 비용이 줄어요. 구성이 간단하고 튼튼해 유지 보수가 쉽고 값이 싸요.'],
    ['장점 ②', '회전자의 기계적 강도가 좋아 회전속도를 높일 수 있음 → 고속 운전 가능'],
    ['장점 ③', '같은 출력이면 직류전동기보다 약 30% 작고 가벼워요.'],
    ['장점 ④', '인버터로 동력 운전 ↔ 전기제동, 운전 방향을 기계 조작 없이 바꿈 → 접촉기 · 절환기 · 회로차단기 수가 줄어 시스템이 작고 가벼워요.'],
    ['장점 ⑤', '전기제동으로 T · T1 · TC차 제동까지 구동차가 부담, 만든 전기를 전차선으로 되돌려 에너지 절약'],
    ['단점 ①', '속도 제어가 어려워 예전에는 쓰기 힘들었어요 → 인버터(VVVF) 같은 제어 장치가 꼭 필요해요.'],
    ['단점 ②', '주파수만 올리면 회전력이 떨어져요 → 전압도 같이 올려야 하고, 전압 한계 뒤에는 슬립으로 보상'],
    ['특징', '회전자는 회전자계를 완전히 따라잡지 못하고 늘 조금 늦게 돌아요 (슬립). 같아지면 힘이 0'],
  ] },
  { title: '2극 · 4극 비교 (그림 3-12 · 3-13, 식 3-1)', head: ['', '2극', '4극'], rows: [
    ['교류 1주기에 회전자계', '1바퀴', '½바퀴'],
    ['60Hz일 때 Ns', '120 × 60 ÷ 2 = 3,600 RPM', '120 × 60 ÷ 4 = 1,800 RPM'],
    ['같은 주파수면', '빠름', '느림 (절반)'],
    ['전기동차', '—', 'VVVF 전기동차는 3상 4극 농형 (정격 2,055RPM)'],
  ] },
  { title: '낱말 풀이 (한자어 · 영어)', head: ['낱말', '뜻'], rows: [
    ['고정자(固定子, Stator)', '움직이지 않고 고정된 바깥 부분. 권선이 감겨 회전자계를 만듦'],
    ['회전자(回轉子, Rotor)', '안에서 도는 부분. 전기자라고도 함'],
    ['권선(捲線)', '감아 놓은 전선 (코일)'],
    ['철심(鐵心)', '자기장이 잘 지나가도록 넣은 쇠'],
    ['농형(籠形)', '대바구니 · 새장 모양 (squirrel-cage)'],
    ['단락 고리(短絡 고리)', '회전자 도체 끝을 모두 이어 붙인 고리 (end ring)'],
    ['회전자계(回轉磁界)', '빙글빙글 도는 자기장'],
    ['동기속도(同期速度)', '회전자계가 도는 속도 (주파수와 극수로 정해짐)'],
    ['전기각(電氣角)', '교류 한 주기를 360°로 본 각도. 3상은 120°씩 어긋남'],
    ['주파수(周波數, Hz)', '1초에 몇 번 진동하는지'],
    ['RPM', 'Revolution Per Minute = 1분 회전수'],
    ['슬립(slip)', '미끄러짐: 회전자계와 회전자의 속도 차이 비율'],
    ['토크(Torque)', '회전력, 돌리는 힘'],
    ['VVVF', 'Variable Voltage Variable Frequency = 가변전압 가변주파수'],
  ] },
];

const AT = { arago: [1180, 690], str: [790, 600], rf: [1450, 120], spd: [1350, 330] };
const SET = (v, o = {}) => ({ imv: v, ...o });
const STEPS = [
  { set: SET('arago', { imrun: 'pow', imsp: 'slow' }), cap: '<b>유도전동기</b>는 고정자에 3상 교류를 흘려 <b>회전자계</b>(도는 자기장)를 만들고, 회전자에 <b>저절로 생기는(유도) 전류</b>와 자기장이 힘을 만들어 돌아요. 회전자에는 바깥 전기를 안 넣어요.', dur: 11000 },
  { set: SET('arago', { imrun: 'pow' }), cap: '<b>회전 원리 = 아라고의 원판 (그림 3-9)</b>: 구리 원판 둘레로 자석을 돌리면 원판이 따라 돌아요. 자석이 지나가며 자기장이 변함 → 렌츠의 법칙으로 <b>와전류</b> → 중심 쪽 전류 × 자기장 → 플레밍 왼손 → <b>힘</b>.', dur: 14000 },
  { set: SET('arago', { imrun: 'pow' }), cap: '원판은 자석을 <b>조금 늦게</b> 따라가요. 똑같이 돌면 자기장 변화가 없어 힘도 사라지니까요. 이 속도 차이가 <b>슬립(slip, 미끄러짐)</b>.', dur: 10000 },
  { set: SET('arago', { imrun: 'brk' }), cap: '<b>전기제동 원리 (그림 3-10)</b>: 원판이 자석보다 <b>빨리</b> 돌면(부(−)의 슬립) 전류가 반대(바깥쪽)로 → 힘도 반대(<b>역회전력</b>) → 회전을 막아요. 이때 전동기는 잠시 <b>발전기</b>가 돼요.', dur: 13000 },
  { set: SET('str', { imsp: 'slow' }), cap: '<b>구조 (그림 3-11)</b>: 바깥 <b>고정자</b> = 철심 홈에 U · V · W 권선을 120° 간격으로. 안쪽 <b>회전자</b> = 철심 홈에 도체 막대를 넣고 양 끝을 <b>단락 고리</b>로 연결. 모양이 새장(籠) 같아 <b>농형</b>.', dur: 13000 },
  { set: SET('str'), cap: '전기동차 유도전동기: <b>3상 4극 농형</b>, 자체 냉각, 연속 정격 <b>200kW · 1,100V · 130A · 2,055RPM</b>. 브러시 · 정류자가 없어 간단 · 튼튼 · 유지 보수 쉬움 · 저렴.', dur: 11000 },
  { set: SET('rf', { impole: '2', imhz: '60', imsp: 'slow' }), cap: '<b>회전자계 — 2극 (그림 3-12)</b>: 세 상의 전류가 120°씩 어긋나게 바뀌면 ⊗ · ⊙ 위치가 돌아가고, 합친 자기장(가상의 전자석 N · S)이 <b>시계 방향으로 돌아요</b>. 2극은 교류 <b>1주기에 1바퀴</b>.', dur: 15000 },
  { set: SET('rf', { impole: '4', imhz: '60', imsp: 'slow' }), cap: '<b>4극 (그림 3-13)</b>: 같은 3상 전류인데 권선을 두 벌로 나눠 감아 N · S가 2쌍. 교류 <b>1주기에 ½바퀴</b> → 같은 주파수면 2극의 <b>절반 속도</b>.', dur: 15000 },
  { set: SET('rf', { impole: '4', imhz: '60' }), cap: '<b>Ns = 120F ÷ P</b> (식 3-1). 60Hz면 2극 3,600RPM, 4극 1,800RPM. 아래 <b>주파수</b> · <b>극수</b> 버튼으로 바꿔 보세요. 극수는 만들 때 정해지니 → 속도는 <b>주파수</b>로 바꿔요.', dur: 13000 },
  { set: SET('spd', { imctl: 'f' }), cap: '<b>속도 제어 ① 주파수만 올리면?</b> 회전자계가 빨라져 속도는 오르지만, V ÷ F가 작아져 <b>회전력이 뚝뚝</b> → 부하보다 작아지면 <b>가속이 멈춰요</b>.', dur: 17000 },
  { set: SET('spd', { imctl: 'vf' }), cap: '<b>② VVVF</b>: 주파수를 올리면서 <b>전압도 같이</b> 올려 V ÷ F를 일정하게 → 속도를 올리면서 회전력 유지. 이것이 <b>가변전압 가변주파수</b> 제어.', dur: 17000 },
  { set: SET('spd', { imctl: 'slip' }), cap: '<b>③ 슬립주파수 제어</b>: 전압이 한계(최대)에 닿은 뒤엔 <b>슬립을 키워</b> 회전자에 유도되는 전류를 늘려 떨어지는 회전력을 보상해요. <b>T = K · (V ÷ F)² · Fs</b> (식 3-4).', dur: 17000 },
  { set: SET('spd', { imctl: 'slip' }), cap: '<b>슬립</b>: Fs = Ns − N (슬립주파수), S = Fs ÷ Ns. 동력 운전은 회전자가 조금 <b>느리게</b>(+), 전기제동은 조금 <b>빠르게</b>(−). 아래 표에 장단점 · 2극/4극 · 낱말 풀이를 모았어요.', dur: 13000 },
];
TOPICS.push({
  id: 'im321', tab: 'ch3', ic: 'IM', name: '유도전동기 — 원리 · 구조 · 회전자계(2극 · 4극) · 속도 제어 (3.2.1)', scene: 'im321', pins: [], no3d: true,
  get ctl() { const v = V(window.__S || {}, 'imv'); return ['ov_imv', ...({ arago: ['ov_imrun', 'ov_imsp'], str: ['ov_imsp'], rf: ['ov_impole', 'ov_imhz', 'ov_imsp'], spd: ['ov_imctl', 'ov_imgo'] })[v]]; },
  steps: STEPS.map(x => ({ at: AT[x.set.imv], ...x })),
});
// 3장 차례: 유도전동기(3.2.1)가 VVVF(3.2.2.2)보다 앞
(() => { const a = TOPICS.findIndex(t => t.id === 'vvvf'), b = TOPICS.findIndex(t => t.id === 'im321'); if (a >= 0 && b > a) { const [t] = TOPICS.splice(b, 1); TOPICS.splice(a, 0, t); } })();
})();
