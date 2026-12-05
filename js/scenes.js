/* =========================================================
   EMU CODEX 장면(Scene) — 주제마다 무대 전체를 쓰는 개별 도해
   좌표: 기본 1600×760 (넓은 장면은 w 지정)
   ========================================================= */

/* ---------- 그리기 도우미 ---------- */
const T = (x, y, s, cls = 'lbl', a = 'start', ex = '') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}"${ex ? ' ' + ex : ''}>${s}</text>`;
const AR = (x1, y1, x2, y2, col = '#8a97a6', w = 1.4) => `<line class="dv-ar" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${col};stroke-width:${w}"/>`;
const PART = (id, part, inner, cls = '') => `<g class="part ${cls}" id="p-${id}" data-part="${part || id}">${inner}</g>`;
const BOX = (id, x, y, w, h, t, s, part, o = {}) => PART(id, part,
  `<rect class="${o.cls || 'blk'}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 3}"/>` +
  (t ? T(x + w / 2, y + h / 2 + (s ? -3 : 4.5), t, o.tc || 'bt', 'middle') : '') +
  (s ? T(x + w / 2, y + h / 2 + 13, s, o.sc || 'bs', 'middle') : ''));
const FL = (id, d, kind, seq, st) => `<path id="${id}" class="flow ${kind} ${st || ''}" data-seq="${seq || 0}" d="${d}"/>`;
const LEAD = (x1, y1, x2, y2) => `<line class="lead" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle class="lead-dot" cx="${x2}" cy="${y2}" r="2.2"/>`;
const WHEEL = (cx, cy, r, id) => `<g class="spin"${id ? ` id="${id}"` : ''} transform="translate(${cx} ${cy})"><g class="rot"><circle r="${r}" class="xw"/>${r > 8 ? `<circle r="${r * .82}" class="xw-s" fill="none"/><circle r="${r * .22}" class="xw-s" fill="none"/>` : ''}<path class="xw-s" d="M0 ${-r * .78}V${r * .78}M${-r * .78} 0H${r * .78}"/></g></g>`;
const ST = (on, rev) => (!on ? 'off' : rev ? 'rev regen' : '');
function FS(S) {
  const pw = S.mcb && !S.noPower && S.panUp;
  const regen = S.mode === 'brake' && S.regen && S.v > 5 && pw;
  const trac = S.mode === 'power' && pw;
  const airBrake = S.mode === 'emg' || (S.mode === 'brake' && !regen);
  return { pw, regen, trac, airBrake, ac: S.sys === 'AC' };
}

/* 싱글암 팬터그래프 */
function PAN(px, roofY, headY, id = 'panx', up = true) {
  const hy = up ? headY : roofY - 12;
  const ky = (roofY + hy) / 2, kx = px + Math.max(16, (roofY - hy) * 0.3);
  const s = PART(id, 'panx', `<line class="pan" x1="${px - 30}" y1="${roofY - 2}" x2="${px + 30}" y2="${roofY - 2}"/><path class="pan" d="M${px + 22} ${roofY - 2} L${kx} ${ky} L${px - 2} ${hy}"/><line class="pan-head" x1="${px - 30}" y1="${hy}" x2="${px + 26}" y2="${hy}"/>`);
  return { s, d: `M${px - 2} ${hy} L${kx} ${ky} L${px + 22} ${roofY - 2}`, hy };
}

/* 한국철도공사 311000호대 측면 (TC: 운전실, flip이면 운전실이 오른쪽) */
const CARPART = { TC: 'tc', M: 'm', Mp: 'mp', T: 't', T1: 't1' };
const CARUF = { TC: ['SIV', 'CM', 'Bat'], T1: ['SIV', 'CM', 'Bat'], M: ['C/I'], Mp: ['MT', 'C/I'], T: ['ESK'] };
function car311(x, y, L, H, type, o = {}) {
  const cab = type === 'TC', flip = !!o.flip, yb = y + H, n = L * 0.075;
  const X = u => (flip ? 2 * x + L - u : u);
  let g = '', tx = '', w = '';
  const body = cab
    ? `M${x + n} ${y} H${x + L - 5} Q${x + L} ${y} ${x + L} ${y + 5} V${yb} H${x + 3} V${y + H * .6} Q${x + 1} ${y + H * .2} ${x + n * .55} ${y + H * .05} Q${x + n * .75} ${y} ${x + n} ${y} Z`
    : `M${x + 5} ${y} H${x + L - 5} Q${x + L} ${y} ${x + L} ${y + 5} V${yb} H${x} V${y + 5} Q${x} ${y} ${x + 5} ${y} Z`;
  const det = H >= 45;
  g += `<path class="roofline" d="M${x + (cab ? n * .9 : 4)} ${y} Q${x + (cab ? n : 6)} ${y - H * .035} ${x + (cab ? n * 1.3 : 14)} ${y - H * .035} H${x + L - 14} Q${x + L - 6} ${y - H * .035} ${x + L - 4} ${y}"/>`;
  [[0.18, 0.34], [0.66, 0.82]].forEach(([a, b]) => {
    if (type === 'Mp' && a < 0.3) return;
    g += `<rect class="roofbox" x="${x + L * a}" y="${y - H * .1}" width="${L * (b - a)}" height="${H * .065}" rx="2"/>`;
    if (det) for (let k = 1; k < 8; k++) g += `<line class="grille" x1="${x + L * (a + (b - a) * k / 8)}" y1="${y - H * .09}" x2="${x + L * (a + (b - a) * k / 8)}" y2="${y - H * .045}"/>`;
  });
  g += `<path class="body" d="${body}"/>`;
  [0.8, 0.87, 0.94].forEach(k => (g += `<line class="corr" x1="${x + (cab ? n * .6 : 3)}" y1="${y + H * k}" x2="${x + L - 3}" y2="${y + H * k}"/>`));
  if (det) {
    [0.765, 0.835, 0.905, 0.97].forEach(k => (g += `<line class="corr2" x1="${x + (cab ? n * .6 : 3)}" y1="${y + H * k}" x2="${x + L - 3}" y2="${y + H * k}"/>`));
    g += `<line class="gutter" x1="${x + (cab ? n : 6)}" y1="${y + H * .045}" x2="${x + L - 6}" y2="${y + H * .045}"/>`;
    g += `<line class="corr" x1="${x + (cab ? n * .6 : 3)}" y1="${y + H * .58}" x2="${x + L - 3}" y2="${y + H * .58}"/>`;
    if (!cab) [x - 1, x + L + 1].forEach((ex, i) => { const w2 = L * .008 + 2; const bx = i ? ex : ex - w2; g += `<rect class="bellows" x="${bx}" y="${y + H * .12}" width="${w2}" height="${H * .8}"/>` + [0.3, 0.5, 0.7].map(t => `<line class="corr" x1="${bx}" y1="${y + H * (.12 + .8 * t)}" x2="${bx + w2}" y2="${y + H * (.12 + .8 * t)}"/>`).join(''); });
  }
  const doors = (cab ? [0.25, 0.44, 0.63, 0.82] : [0.13, 0.37, 0.63, 0.87]).map(k => x + L * k);
  const dh = H * 0.7, dw = Math.max(L * 0.062, dh * 0.46), dy = y + H * 0.95 - dh;
  const edges = [cab ? x + L * 0.13 : x + L * 0.015, ...doors.flatMap(c => [c - dw / 2, c + dw / 2]), x + L * 0.985];
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i], b = edges[i + 1], gap = b - a; if (gap < L * 0.04) continue;
    const ww = gap * 0.72; g += `<rect class="swin" x="${(a + b) / 2 - ww / 2}" y="${y + H * .14}" width="${ww}" height="${H * .36}" rx="2"/>`;
    if (det) { g += `<rect class="swin2" x="${(a + b) / 2 - ww / 2 + 2.5}" y="${y + H * .14 + 2.5}" width="${ww - 5}" height="${H * .36 - 5}" rx="1.5"/><line class="swin2" x1="${(a + b) / 2}" y1="${y + H * .14}" x2="${(a + b) / 2}" y2="${y + H * .5}"/>`; }
  }
  doors.forEach(c => {
    g += `<g class="ext-door" style="--dx:${(dw * .42).toFixed(1)}px"><line class="door-acc" x1="${c - dw / 2}" y1="${dy - 3}" x2="${c + dw / 2}" y2="${dy - 3}"/>` +
      (det ? `<rect class="dframe" x="${c - dw / 2 - 2}" y="${dy - 1.5}" width="${dw + 4}" height="${dh + 1.5}"/><line class="dstep" x1="${c - dw / 2 - 3}" y1="${dy + dh + 2}" x2="${c + dw / 2 + 3}" y2="${dy + dh + 2}"/>` : '') +
      `<rect class="dl" x="${c - dw / 2}" y="${dy}" width="${dw / 2}" height="${dh}"/><rect class="dr" x="${c}" y="${dy}" width="${dw / 2}" height="${dh}"/>` +
      `<rect class="dwl" x="${c - dw / 2 + dw * .1}" y="${dy + dh * .06}" width="${dw * .3}" height="${dh * .32}"/><rect class="dwr" x="${c + dw * .1}" y="${dy + dh * .06}" width="${dw * .3}" height="${dh * .32}"/></g>`;
  });
  if (cab) {
    g += `<path class="cabwin" d="M${x + L * .012} ${y + H * .52} Q${x + L * .008} ${y + H * .16} ${x + L * .045} ${y + H * .07} H${x + L * .095} V${y + H * .52} Z"/>`;
    g += `<rect class="destsign" x="${x + L * .052}" y="${y + H * .12}" width="${L * .035}" height="${H * .07}"/>`;
    g += `<path class="band-b" d="M${x + 3} ${y + H * .58} Q${x + L * .03} ${y + H * .63} ${x + L * .11} ${y + H * .62}"/>`;
    g += `<path class="band-r" d="M${x + 3} ${y + H * .68} Q${x + L * .03} ${y + H * .73} ${x + L * .11} ${y + H * .72}"/>`;
    g += `<circle class="hl" cx="${x + L * .022}" cy="${y + H * .79}" r="${H * .035}"/>`;
    g += `<rect class="coupler" x="${x - L * .012}" y="${y + H * .9}" width="${L * .014}" height="${H * .08}"/>`;
    if (det) {
      g += `<path class="corr2" d="M${x + L * .03} ${y + H * .1} L${x + L * .05} ${y + H * .45}"/>`; // 와이퍼
      g += `<rect class="dframe" x="${x + L * .1}" y="${y + H * .1}" width="${L * .028}" height="${H * .86}"/><rect class="swin2" x="${x + L * .104}" y="${y + H * .16}" width="${L * .02}" height="${H * .3}"/>`; // 승무원문
      g += `<path class="skirt" d="M${x + 1} ${yb} L${x + L * .02} ${yb + H * .14} H${x + L * .1} V${yb}"/>`; // 배장기
      g += `<circle class="hl" cx="${x + L * .022}" cy="${y + H * .87}" r="${H * .025}"/>`;
    }
    if (H >= 60) tx += T(X(x + L * .025), y + H * .93, 'KORAIL', 'logo', flip ? 'end' : 'start', `style="font-size:${(H * .07).toFixed(1)}px"`);
  }
  const UF = CARUF[type] || [];
  if (o.uf !== false) {
    const bw = L * 0.1, bh = H * 0.15, gap = L * 0.02, start = x + L / 2 - (UF.length * bw + (UF.length - 1) * gap) / 2;
    UF.forEach((s, i) => {
      const bx = start + i * (bw + gap);
      g += `<rect class="uf" x="${bx}" y="${yb + H * .03}" width="${bw}" height="${bh}"/>`;
      if (det) for (let k = 1; k < 6; k++) g += `<line class="louver" x1="${bx + bw * k / 6}" y1="${yb + H * .05}" x2="${bx + bw * k / 6}" y2="${yb + H * .03 + bh * .35}"/>`;
      if (H >= 60) tx += T(X(bx + bw / 2), yb + H * .03 + bh * .72, s, 'uft', 'middle', `style="font-size:${(H * .085).toFixed(1)}px"`);
    });
  }
  const r = H * 0.15, wy = yb + H * 0.3;
  [0.14, 0.86].forEach(k => {
    const bc = x + L * k;
    if (det) {
      const fw = L * .075, ft = wy - H * .085;
      w += `<path class="bogie" d="M${bc - fw} ${ft + H * .03} L${bc - fw * .82} ${ft} H${bc - fw * .3} L${bc - fw * .2} ${ft + H * .05} H${bc + fw * .2} L${bc + fw * .3} ${ft} H${bc + fw * .82} L${bc + fw} ${ft + H * .03} V${ft + H * .08} H${bc - fw} Z"/>`;
      w += `<line class="corr2" x1="${bc}" y1="${yb + H * .01}" x2="${bc}" y2="${ft + H * .05}"/><rect class="bogie" x="${bc - fw * .18}" y="${yb + H * .015}" width="${fw * .36}" height="${H * .06}" rx="${H * .03}"/>`; // 공기스프링
      [-1, 1].forEach(s => { const ax = bc + s * L * .045; w += `<rect class="bogie" x="${ax - L * .012}" y="${wy - H * .045}" width="${L * .024}" height="${H * .06}"/><path class="spring" d="M${ax - L * .008} ${wy - H * .05} l${L * .016} -${H * .012} l-${L * .016} -${H * .012} l${L * .016} -${H * .012}"/>`; });
      if (type === 'M' || type === 'Mp') w += `<circle class="bogie" cx="${bc + L * .018}" cy="${wy - H * .01}" r="${H * .05}"/>`;
      w += `<rect class="bogie" x="${bc - fw * .95}" y="${ft + H * .08}" width="${L * .012}" height="${H * .05}"/>`;
    } else w += `<rect class="bogie" x="${bc - L * .075}" y="${wy - H * .07}" width="${L * .15}" height="${H * .09}" rx="3"/>`;
    [-1, 1].forEach(s => (w += WHEEL(bc + s * L * .045, wy, r)));
  });
  if (o.label) tx += T(x + L / 2, y - H * .2, o.label, 'carttl', 'middle', `style="font-size:${o.lsz || (H * .16).toFixed(1)}px"`);
  return `<g class="part car" id="p-${o.id || 'car-' + type}" data-part="${CARPART[type]}"><g${flip ? ` transform="translate(${2 * x + L} 0) scale(-1 1)"` : ''}>${g}</g>${tx}${w}</g>`;
}


/* 실제 비율 선로 (측면): 50/60kg 레일 높이 0.174m · PC침목 0.6m 간격 · 자갈도상
   y = 레일 윗면(차륜 접촉면), s = 1m 당 픽셀 */
let RAILN = 0;
function RAIL2D(x0, x1, y, s, o = {}) {
  const id = 'ties' + (++RAILN), hh = 0.049 * s, rh = 0.174 * s, bh = 0.03 * s;
  const sp = 0.6 * s, tw = 0.26 * s, th = 0.2 * s, bal = (o.ballast ?? 0.3) * s;
  let g = `<defs><pattern id="${id}" class="ties-pat" width="${sp}" height="${th + 2}" patternUnits="userSpaceOnUse"><rect class="tie" x="${(sp - tw) / 2}" y="0.5" width="${tw}" height="${th}"/>${s > 25 ? `<line class="tie-l" x1="${(sp - tw) / 2}" y1="${th * .45}" x2="${(sp + tw) / 2}" y2="${th * .45}"/>` : ''}</pattern>`;
  g += `<pattern id="${id}b" width="${Math.max(6, s * .16)}" height="${Math.max(5, s * .12)}" patternUnits="userSpaceOnUse"><circle class="stone" cx="${Math.max(6, s * .16) / 2}" cy="${Math.max(5, s * .12) / 2}" r="${Math.max(0.8, s * .025)}"/></pattern></defs>`;
  if (o.ballast !== 0) g += `<path class="ballast" d="M${x0 - bal} ${y + rh + th + bal} L${x0} ${y + rh + th * .3} H${x1} L${x1 + bal} ${y + rh + th + bal} Z" fill="url(#${id}b)"/>`;
  g += `<rect x="${x0}" y="${y + rh}" width="${x1 - x0}" height="${th + 1}" fill="url(#${id})"/>`;
  g += `<rect class="rhead" x="${x0}" y="${y}" width="${x1 - x0}" height="${hh}"/>`;
  g += `<rect class="rweb" x="${x0}" y="${y + hh}" width="${x1 - x0}" height="${rh - hh - bh}"/>`;
  g += `<rect class="rbase" x="${x0}" y="${y + rh - bh}" width="${x1 - x0}" height="${bh}"/>`;
  if (s > 25) for (let x = x0 + sp / 2; x < x1; x += sp) g += `<circle class="clip" cx="${x}" cy="${y + rh - bh / 2}" r="${Math.max(1, s * .02)}"/>`;
  return `<g class="track2d"${o.id ? ` id="${o.id}"` : ''}>${g}</g>`;
}

/* 송전탑 */
function TOWER(x, top, base, id = 'tower') {
  const a = top + 20, b = top + 42;
  let d = `M${x - 30} ${base} L${x - 8} ${a} L${x} ${top} L${x + 8} ${a} L${x + 30} ${base}`;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const y1 = a + (base - a) * i / n, y2 = a + (base - a) * (i + 1) / n;
    const w1 = 8 + 22 * i / n, w2 = 8 + 22 * (i + 1) / n;
    d += ` M${x - w1} ${y1} L${x + w2} ${y2} M${x + w1} ${y1} L${x - w2} ${y2}`;
  }
  d += ` M${x - 38} ${a} H${x + 38} M${x - 30} ${b} H${x + 30}`;
  return PART(id, 'tower', `<path class="lattice" d="${d}"/>`);
}

/* 가공 전차선 (조가선·드로퍼·전차선) */
function CATENARY(x0, x1, poles, ym, sag, yc, cls = '') {
  let m = `M${x0} ${ym}`, dr = '';
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1];
    m += ` L${a} ${ym} Q${(a + b) / 2} ${ym + sag * 2} ${b} ${ym}`;
    for (let k = 1; k <= 4; k++) { const t = k / 5, xx = a + (b - a) * t; const yy = ym + 2 * sag * t * (1 - t) * 2 / 2 * 2 * 0.5 * 2; dr += `M${xx} ${ym + 2 * sag * 2 * t * (1 - t)} V${yc}`; }
  }
  m += ` L${x1} ${ym}`;
  return `<path class="wire msg ${cls}" d="${m}"/><path class="dropper" d="${dr}"/><line class="wire contact ${cls}" x1="${x0}" y1="${yc}" x2="${x1}" y2="${yc}"/>`;
}

/* =========================================================
   장면 정의
   ========================================================= */
const SC = {};

/* ---------- 1. 발전 ---------- */
SC.energy = {
  cams: { src: [400, 380, 900], gen: [860, 390, 900], out: [1250, 370, 1000] },
  build(S) {
    let h = T(40, 36, 'GENERATION · 발전', 'ttl');
    // 화력
    h += PART('thermal', 'thermal', `<rect class="blk" x="70" y="84" width="96" height="58"/><rect class="blk" x="86" y="46" width="14" height="38"/><rect class="blk" x="118" y="58" width="12" height="26"/><rect class="win" x="82" y="100" width="18" height="14"/><rect class="win" x="110" y="100" width="18" height="14"/><rect class="win" x="138" y="100" width="18" height="14"/><circle class="smoke" cx="93" cy="38" r="6"/><circle class="smoke s2" cx="99" cy="26" r="8"/><circle class="smoke s3" cx="124" cy="46" r="6"/>`);
    h += T(250, 100, '화력', 'lbl b') + T(250, 120, '석탄·LNG 연소열 → 증기', 'tiny');
    // 원자력
    h += PART('nuclear', 'nuclear', `<path class="blk" d="M70 292 V246 A46 46 0 0 1 162 246 V292 Z"/><path class="blk" d="M176 292 Q186 248 178 206 H226 Q218 248 228 292 Z"/><circle class="smoke" cx="202" cy="196" r="7"/><circle class="smoke s2" cx="196" cy="184" r="9"/>`);
    h += T(250, 240, '원자력', 'lbl b') + T(250, 260, '핵분열 열 → 증기', 'tiny');
    // 수력
    h += PART('hydro', 'hydro', `<path class="blk" d="M96 446 L118 340 H146 L170 446 Z"/><path class="water" d="M40 352 H118 M40 364 H114 M40 376 H112"/><path class="water" d="M170 430 q22 4 46 -2 M172 442 q24 4 52 0"/>`);
    h += T(250, 380, '수력', 'lbl b') + T(250, 400, '물의 낙차 → 수차', 'tiny');
    // 풍력
    h += PART('wind', 'wind', `<line class="blk-l" x1="140" y1="594" x2="140" y2="500"/><g transform="translate(140 498)"><g class="rotw"><path class="blade" d="M0 0 L-5 -50 L0 -54 L5 -50 Z"/><path class="blade" d="M0 0 L-5 -50 L0 -54 L5 -50 Z" transform="rotate(120)"/><path class="blade" d="M0 0 L-5 -50 L0 -54 L5 -50 Z" transform="rotate(240)"/></g><circle r="5" class="blk"/></g>`);
    h += T(250, 520, '풍력', 'lbl b') + T(250, 540, '바람 → 날개 회전 → 발전기', 'tiny');
    // 태양광
    h += PART('solar', 'solar', `<path class="blk" d="M62 716 L92 656 H168 L138 716 Z M77 686 H153 M100 656 L84 716 M126 656 L110 716"/><circle class="sun" cx="206" cy="634" r="11"/><path class="sun" d="M206 614 V608 M206 654 V660 M186 634 H180 M226 634 H232"/>`);
    h += T(250, 660, '태양광', 'lbl b') + T(250, 680, '빛 → 직류(DC) → 인버터', 'tiny');
    // 흐름 → 터빈
    h += FL('f-th', 'M330 110 C520 110 560 362 700 372', 'mech', 1) + FL('f-nu', 'M330 250 C500 250 560 382 700 384', 'mech', 1) + FL('f-hy', 'M330 390 C500 390 560 396 700 396', 'mech', 1);
    h += T(470, 300, '증기·물의 힘', 'tiny dim', 'middle');
    // 풍력·태양광 → 승압변압기
    h += BOX('pvinv', 470, 646, 96, 40, '인버터', 'DC→AC', 'pvinv');
    h += FL('f-pv', 'M330 666 H470', 'elec', 1) + FL('f-pv2', 'M566 666 C800 666 930 540 1000 424', 'elec', 2) + FL('f-wd', 'M330 530 C560 530 860 500 1000 412', 'elec', 2);
    // 터빈 + 발전기
    h += PART('gen', 'gen', `<path class="blk" d="M700 352 L790 330 V450 L700 428 Z M716 350 V430 M736 346 V434 M756 341 V439 M774 337 V443"/><line class="rod" x1="790" y1="390" x2="838" y2="390"/><circle class="blk" cx="900" cy="390" r="62"/><g transform="translate(900 390)"><g class="rotg"><rect class="coil" x="-40" y="-13" width="80" height="26" rx="6"/><text class="tiny" x="-30" y="4">N</text><text class="tiny" x="22" y="4">S</text></g></g>`);
    h += T(745, 474, '터빈', 'lbl', 'middle') + T(900, 476, '발전기', 'lbl', 'middle') + T(900, 494, '3상 교류 60Hz', 'tiny', 'middle');
    h += FL('f-gen', 'M962 390 H1004', 'elec', 2);
    // 승압 변압기
    h += PART('stepup', 'stepup', `<circle class="coil" cx="1030" cy="390" r="26"/><circle class="coil" cx="1066" cy="390" r="26"/>`);
    h += T(1048, 440, '승압 변압기', 'lbl', 'middle') + T(1048, 458, '→ 154kV · 345kV', 'tiny', 'middle');
    // 송전
    h += TOWER(1300, 150, 620, 'tower');
    h += `<path class="wire msg" d="M1092 390 C1180 390 1220 212 1262 172 M1338 172 Q1470 212 1600 176 M1338 192 Q1470 232 1600 196"/>`;
    h += FL('f-tx', 'M1092 390 C1180 390 1220 212 1262 172 M1338 172 Q1470 212 1600 176', 'elec', 3);
    h += T(1460, 150, '송전선로 (특고압)', 'lbl', 'middle') + T(1460, 240, '→ 변전소로', 'tiny', 'middle');
    return h;
  },
};

/* ---------- 2. 급전 계통 ---------- */
SC.grid = {
  cams: { tx: [360, 150, 780], ss: [1090, 260, 920], ac: [600, 540, 1150], dc: [1300, 540, 820] },
  build(S) {
    const f = FS(S); let h = T(14, 30, 'POWER SUPPLY · 급전 계통', 'ttl');
    // 발전 → 송전
    h += PART('plant', 'plant', `<rect class="blk" x="40" y="130" width="100" height="70"/><rect class="blk" x="58" y="94" width="14" height="36"/><circle class="smoke" cx="65" cy="86" r="6"/><circle class="smoke s2" cx="71" cy="74" r="8"/>`);
    h += T(90, 222, '발전소', 'lbl', 'middle');
    h += PART('stepup', 'stepup', `<circle class="coil" cx="176" cy="165" r="13"/><circle class="coil" cx="196" cy="165" r="13"/>`) + T(186, 142, '승압', 'tiny', 'middle');
    h += TOWER(300, 52, 220, 'tower1') + TOWER(450, 52, 220, 'tower2');
    h += `<path class="wire msg" d="M209 165 Q236 100 262 72 M338 72 Q375 104 412 72 M488 72 Q520 96 545 130"/>`;
    h += FL('f-tx', 'M140 165 H163 M209 165 Q236 100 262 72 M338 72 Q375 104 412 72 M488 72 Q520 96 545 130', 'elec', 1);
    h += T(375, 124, '송전선 345kV', 'tiny', 'middle');
    h += PART('kepco', 'kepco', `<rect class="blk" x="545" y="100" width="130" height="100"/><rect class="fence" x="537" y="92" width="146" height="116"/><circle class="coil" cx="598" cy="140" r="16"/><circle class="coil" cx="622" cy="140" r="16"/>`);
    h += T(610, 186, '345 → 154kV', 'tiny', 'middle') + T(610, 230, '한전 변전소', 'lbl', 'middle');
    h += `<line class="bus" x1="675" y1="150" x2="1340" y2="150"/>` + FL('f-bus', 'M675 150 H1340', 'elec', 1) + T(700, 142, '수전 (154kV · 22.9kV)', 'tiny');
    // 전철변전소
    h += FL('f-dac', 'M840 150 V230', 'elec', 2) + FL('f-ddc', 'M1340 150 V230', 'elec', 2);
    h += PART('ssac', 'ssac', `<rect class="blk" x="740" y="230" width="200" height="110"/>${T(840, 256, '교류 전철변전소', 'bt', 'middle')}${T(840, 276, '스코트 결선 변압기', 'bs', 'middle')}${T(840, 292, '154kV → M상 · T상', 'bs', 'middle')}${T(840, 308, 'AT 급전 (전차선 25kV)', 'bs', 'middle')}${T(752, 332, 'M상', 'tiny')}${T(928, 332, 'T상', 'tiny', 'end')}`);
    h += PART('ssdc', 'ssdc', `<rect class="blk" x="1240" y="230" width="200" height="110"/>${T(1340, 256, '직류 전철변전소', 'bt', 'middle')}${T(1340, 276, '변압기 + 정류기', 'bs', 'middle')}${T(1340, 292, '22.9kV → DC 1,500V', 'bs', 'middle')}`);
    // 선로 (전주·급전선·조가선·전차선·레일)
    const poles = []; for (let x = 120; x <= 1560; x += 160) poles.push(x);
    h += T(14, 404, '급전선(AF)', 'tiny') + T(14, 446, '조가선', 'tiny') + T(14, 516, '전차선', 'tiny') + T(14, 684, '레일', 'tiny');
    poles.forEach(x => (h += `<line class="pole-l" x1="${x}" y1="396" x2="${x}" y2="690"/>`));
    h += PART('af', 'af', `<path class="wire af" d="M110 410 H1120"/>`);
    h += PART('cat', 'cat', CATENARY(110, 1580, poles, 450, 15, 520));
    h += RAIL2D(10, 1590, 690, 17.5, { ballast: 0.2 });
    // 절연구간
    h += PART('neutral', 'neutral', `<rect class="ins" x="828" y="514" width="34" height="12"/><rect class="ins" x="828" y="460" width="34" height="10"/>`);
    h += T(845, 556, '교교 절연구간', 'tiny ora', 'middle') + T(845, 570, '(M상↔T상)', 'tiny ora', 'middle');
    h += PART('acdc', 'acdc', `<rect class="ins" x="1140" y="514" width="60" height="12"/><rect class="ins" x="1140" y="452" width="60" height="10"/>`);
    h += T(1170, 556, '교직 절연구간', 'tiny ora', 'middle') + T(1170, 570, '66m', 'tiny ora', 'middle');
    // 급전
    h += FL('f-fm', 'M800 340 V520', 'elec', 2) + FL('f-ft', 'M880 340 V520', 'elec', 2) + FL('f-fd', 'M1340 340 V520', 'elec', 2);
    h += FL('f-afm', 'M752 340 V410 H120', 'elec dim', 3) + FL('f-aft', 'M928 340 V410 H1120', 'elec dim', 3);
    h += T(796, 436, 'M상', 'tiny', 'end') + T(884, 436, 'T상', 'tiny');
    h += FL('f-cm', 'M800 520 H120', 'elec', 3) + FL('f-ct', 'M880 520 H1135', 'elec', 3) + FL('f-cd1', 'M1340 520 H1205', 'elec', 3) + FL('f-cd2', 'M1340 520 H1580', 'elec', 3);
    // SP · SSP · AT
    const AT = (id, x, name, sub) => PART(id, id.startsWith('sp') && !id.startsWith('ssp') ? 'sp' : 'ssp',
      `<line class="conn" x1="${x - 12}" y1="410" x2="${x - 12}" y2="580"/><line class="conn" x1="${x + 12}" y1="520" x2="${x + 12}" y2="580"/><rect class="blk" x="${x - 26}" y="580" width="52" height="40"/>${T(x, 605, 'AT', 'bt', 'middle')}<line class="conn" x1="${x}" y1="620" x2="${x}" y2="690"/>`) +
      T(x + 32, 596, name, 'tiny') + T(x + 32, 610, sub, 'tiny dim');
    h += AT('sp1', 200, 'SP', '급전구분소') + AT('ssp1', 650, 'SSP', '보조급전구분소') + AT('ssp2', 1010, 'SSP', '보조급전구분소');
    // 열차
    const tr = (x0, id) => { const p = PAN(x0 + 154 + 26, 617, 520, 'pan-' + id); return car311(x0, 617, 150, 50, 'TC', { id: 'tr' + id + 'a', uf: false }) + car311(x0 + 154, 617, 150, 50, 'Mp', { id: 'tr' + id + 'b', uf: false }) + p.s + FL('f-p' + id, p.d, 'elec', 4); };
    h += tr(290, 'a') + tr(1250, 'b');
    h += FL('f-ra', 'M470 688 H840', 'ret', 5) + FL('f-rb', 'M1430 688 H1340', 'ret', 5);
    h += T(650, 718, '귀선 전류 (레일 → 변전소)', 'tiny', 'middle');
    h += T(560, 748, 'AC 25kV 구간 · 한국철도공사', 'zlab', 'middle') + T(1395, 748, 'DC 1,500V 구간 · 도시철도', 'zlab', 'middle');
    return h;
  },
};

/* ---------- 3. 전차선로 구조 (지상 커티너리 / 지하 강체) ---------- */
SC.catenary = {
  cams: { elev: [520, 380, 1040], sec: [1330, 400, 620] },
  build(S) {
    const rigid = S.cat === 'rigid'; let h = '';
    h += T(40, 36, rigid ? 'RIGID · 지하 강체 조가방식 (측면)' : 'CATENARY · 지상 심플 커티너리 (측면)', 'ttl');
    h += T(1090, 36, '단면 (정면에서 본 모습)', 'ttl');
    h += `<line class="sep" x1="1050" y1="50" x2="1050" y2="730"/>`;
    // 레일·도상
    h += RAIL2D(20, 1030, 700, 55, { ballast: 0.15 });
    // 열차 지붕 + 팬터그래프
    h += car311(250, 470, 510, 157, 'Mp', { id: 'car-cat', uf: false });
    const panH = rigid ? 296 : 330;
    const pan = PAN(332, 470, panH, 'panx'); h += pan.s + FL('f-pan', pan.d, 'elec', 2);
    if (!rigid) {
      // 전주
      [230, 870].forEach((x, i) => {
        h += PART('pole' + i, 'pole', `<rect class="pole" x="${x - 7}" y="96" width="14" height="604"/><line class="pole-arm" x1="${x - 40}" y1="100" x2="${x + 40}" y2="100"/><rect class="ins" x="${x - 4}" y="104" width="8" height="10"/><rect class="ins" x="${x - 4}" y="196" width="8" height="10"/><line class="pole-arm" x1="${x}" y1="200" x2="${x + 1}" y2="206"/>`);
      });
      // 인류 전주 + 장력조정장치
      h += PART('tension', 'tension', `<rect class="pole" x="54" y="150" width="12" height="550"/><path class="wire msg" d="M230 205 L72 232 M230 330 L72 300"/><circle class="coil" cx="62" cy="232" r="9"/><circle class="coil" cx="62" cy="300" r="9"/><line class="wire msg" x1="53" y1="232" x2="40" y2="380"/><line class="wire msg" x1="53" y1="300" x2="40" y2="380"/><rect class="blk" x="30" y="380" width="22" height="80"/><path class="blk-l" d="M30 396 H52 M30 412 H52 M30 428 H52 M30 444 H52"/>`);
      h += T(64, 488, '장력조정장치', 'tiny') + T(64, 502, '(도르래 + 추)', 'tiny dim');
      // 급전선
      h += PART('af', 'af', `<path class="wire af" d="M60 120 L230 112 Q550 150 870 112 Q950 124 1030 120"/>`) + FL('f-af', 'M60 120 L230 112 Q550 150 870 112 Q950 124 1030 120', 'elec dim', 1);
      h += T(550, 104, '급전선 (AF)', 'lbl', 'middle');
      // 조가선·드로퍼·전차선
      let dr = ''; for (let k = 1; k <= 8; k++) { const x = 230 + 640 * k / 9, t = (x - 230) / 640; dr += `M${x} ${205 + 220 * t * (1 - t)} V330`; }
      h += PART('msg', 'msg', `<path class="wire msg" d="M230 205 Q550 315 870 205 Q940 175 1030 190"/>`);
      h += PART('dropper', 'dropper', `<path class="dropper hi" d="${dr} M950 194 V330 M1010 190 V330"/>`);
      h += PART('cw', 'cat', `<line class="wire contact" x1="72" y1="330" x2="1030" y2="330"/>`);
      h += FL('f-cw', 'M1030 330 H360', 'elec', 1);
      h += T(550, 246, '조가선 (Messenger wire)', 'lbl', 'middle');
      h += LEAD(450, 380, 443, 302) + T(456, 386, '행거 · 드로퍼', 'lbl');
      h += LEAD(640, 380, 660, 330) + T(646, 400, '전차선 (Contact wire)', 'lbl');
      // 치수
      h += `<path class="dim-l" d="M892 205 V330 M886 205 H898 M886 330 H898"/>` + T(900, 264, '가고', 'tiny') + T(900, 278, '960mm', 'tiny dim');
      h += `<path class="dim-l" d="M955 336 V700 M949 336 H961 M949 700 H961"/>` + T(962, 512, '높이', 'tiny') + T(962, 526, '5,200mm', 'tiny dim');
      h += T(130, 690, '전주', 'tiny');
      // 단면
      h += `<line class="rail" x1="1220" y1="700" x2="1280" y2="700"/><line class="rail" x1="1380" y1="700" x2="1440" y2="700"/><line class="sleeper-l" x1="1180" y1="708" x2="1480" y2="708"/>`;
      h += PART('pole2', 'pole', `<rect class="pole" x="1102" y="90" width="16" height="610"/><line class="pole-arm" x1="1076" y1="100" x2="1140" y2="100"/><rect class="ins" x="1080" y="104" width="8" height="10"/>`);
      h += `<circle class="dot-w" cx="1084" cy="120" r="4"/>` + T(1092, 136, 'AF', 'tiny');
      h += PART('bracket', 'bracket', `<line class="pole-arm" x1="1118" y1="200" x2="1400" y2="200"/><line class="pole-arm" x1="1118" y1="290" x2="1300" y2="200"/><rect class="ins" x="1120" y="195" width="12" height="10"/><rect class="ins" x="1120" y="285" width="12" height="10"/>`);
      h += PART('steady', 'steady', `<line class="pole-arm" x1="1236" y1="300" x2="1366" y2="330"/><line class="pole-arm" x1="1236" y1="300" x2="1250" y2="230"/>`);
      h += `<circle class="dot-w" cx="1340" cy="208" r="5"/><line class="dropper hi" x1="1340" y1="212" x2="1364" y2="326"/><circle class="dot-c" cx="1366" cy="330" r="5"/>`;
      h += `<line class="cl" x1="1330" y1="300" x2="1330" y2="700"/>` + `<path class="dim-l" d="M1330 352 H1366"/>` + T(1372, 356, '편위 ±200mm', 'tiny');
      h += T(1260, 188, '가동브래킷', 'tiny', 'middle') + T(1136, 314, '애자', 'tiny') + T(1352, 200, '조가선', 'tiny') + T(1378, 322, '전차선', 'tiny');
      h += LEAD(1450, 280, 1300, 312) + T(1456, 284, '곡선당김장치', 'tiny');
      h += `<path class="pan" d="M1250 336 H1410 M1250 336 l-12 6 M1410 336 l12 6 M1300 336 L1320 400 L1340 470 M1360 336 L1340 400"/>`;
      h += `<path class="xbody" d="M1225 470 Q1228 452 1260 448 H1400 Q1432 452 1435 470 V650 H1225 Z"/>`;
      h += T(1330, 560, '전동차 (정면)', 'tiny dim', 'middle');
    } else {
      // 터널 측면
      h += `<path class="tunnel" d="M20 96 H1030 M20 96 V80 M1030 96 V80"/><rect x="20" y="80" width="1010" height="16" class="hatch"/>`;
      let sup = '';
      for (let x = 120; x <= 1000; x += 176) sup += `<line class="pole-arm" x1="${x}" y1="96" x2="${x}" y2="244"/><rect class="ins" x="${x - 6}" y="244" width="12" height="20"/><line class="pole-arm" x1="${x - 16}" y1="96" x2="${x + 16}" y2="96"/>`;
      h += PART('hasu', 'hasu', sup);
      h += PART('rigid', 'rigid', `<rect class="rigid" x="40" y="264" width="990" height="22"/><path class="rigid-in" d="M40 275 H1030"/>`);
      h += PART('cw', 'cat', `<line class="wire contact" x1="40" y1="296" x2="1030" y2="296"/>`);
      h += FL('f-rg', 'M1030 296 H360', 'elec', 1);
      h += LEAD(180, 180, 120, 170) + T(186, 184, '하수강 (드롭 브래킷)', 'lbl');
      h += LEAD(330, 230, 296, 254) + T(336, 234, '애자', 'lbl');
      h += T(620, 324, '강체 전차선 (T-bar · R-bar) + 전차선', 'lbl', 'middle');
      h += `<path class="dim-l" d="M955 300 V700 M949 300 H961 M949 700 H961"/>` + T(962, 512, '높이', 'tiny') + T(962, 526, '(터널 구간)', 'tiny dim');
      h += T(40, 740, '이행구간: 커티너리 가선 구간과 강체 가선 구간을 잇는 접속 구간', 'tiny dim');
      // 터널 단면
      h += `<path class="tunnel" d="M1110 720 V300 A220 220 0 0 1 1550 300 V720"/>`;
      h += `<line class="rail" x1="1220" y1="700" x2="1280" y2="700"/><line class="rail" x1="1380" y1="700" x2="1440" y2="700"/><line class="sleeper-l" x1="1180" y1="708" x2="1480" y2="708"/>`;
      h += PART('hasu2', 'hasu', `<line class="pole-arm" x1="1330" y1="80" x2="1330" y2="236"/><line class="pole-arm" x1="1296" y1="80" x2="1364" y2="80"/><rect class="ins" x="1322" y="236" width="16" height="22"/>`);
      h += PART('tbar', 'rigid', `<path class="rigid" d="M1290 258 H1370 V266 H1336 V286 H1324 V266 H1290 Z"/><circle class="dot-c" cx="1330" cy="292" r="6"/>`);
      h += T(1384, 266, 'T-bar (급전선 겸용)', 'tiny') + T(1384, 296, '이어 · 전차선', 'tiny') + T(1346, 230, '애자', 'tiny') + T(1346, 140, '하수강', 'tiny');
      h += `<path class="pan" d="M1250 300 H1410 M1250 300 l-12 6 M1410 300 l12 6 M1300 300 L1320 400 L1340 470 M1360 300 L1340 400"/>`;
      h += `<path class="xbody" d="M1225 470 Q1228 452 1260 448 H1400 Q1432 452 1435 470 V650 H1225 Z"/>`;
    }
    return h;
  },
};

/* ---------- 4. 4량 주행 (인트로·절연구간) ---------- */
SC.run4 = {
  panX: 863,
  build(S) {
    const f = FS(S); let h = '';
    // 가공선 (스크롤)
    let sc = '';
    for (let k = -1; k <= 3; k++) {
      const x = 60 + 560 * k;
      sc += `<rect class="pole" x="${x - 5}" y="62" width="10" height="478"/><line class="pole-arm" x1="${x - 30}" y1="72" x2="${x + 30}" y2="72"/><rect class="ins" x="${x - 3}" y="74" width="6" height="8"/><rect class="ins" x="${x - 3}" y="142" width="6" height="8"/>`;
      const a = x, b = x + 560;
      sc += `<path class="wire msg" d="M${a} 150 Q${(a + b) / 2} 210 ${b} 150"/><path class="wire af" d="M${a} 84 Q${(a + b) / 2} 100 ${b} 84"/>`;
      let d = ''; for (let i = 1; i <= 6; i++) { const t = i / 7; d += `M${a + 560 * t} ${150 + 60 * t * (1 - t)} V236`; }
      sc += `<path class="dropper" d="${d}"/>`;
    }
    h += `<g class="scroll" data-period="560">${sc}</g>`;
    h += PART('cat', 'cat', `<line class="wire contact" x1="0" y1="236" x2="1600" y2="236"/>`);
    h += FL('f-cl', 'M0 236 H858', 'elec', 1, ST(!S.noPower, f.regen)) + FL('f-cr', 'M1600 236 H868', 'elec', 1, ST(!S.noPower, f.regen));
    if (S.dead) h += `<g id="dead"><rect id="dead-rect" class="dead-r" x="${S.dead.x}" y="229" width="${S.dead.w}" height="14"/><text id="dead-lbl" class="tiny ora" x="${S.dead.x}" y="220">${S.dead.kind === 'ac' ? '교교 절연구간 22m' : '교직 절연구간 66m'}</text></g>`;
    // 열차
    let tr = '';
    const types = ['TC', 'M', 'Mp', 'T'], names = ['TC · 0호차', 'M · 1호차', "M' · 2호차", 'T · 3호차'];
    const eq = ['운전실 · SIV · CM · Bat', 'C/I · TM', 'Pan · MCB · MT · C/I · TM', 'ESK'];
    types.forEach((t, i) => (tr += car311(40 + i * 380, 350, 372, 130, t, { id: 'car' + i })));
    const p = PAN(863, 350, 236, 'panx', S.panUp);
    tr += p.s + FL('f-pan', p.d, 'elec', 1, ST(S.panUp && !S.noPower, f.regen));
    h += `<g id="train4">${tr}</g>`;
    h += RAIL2D(0, 1600, 540, 45);
    h += FL('f-ret', 'M890 538 H1600', 'ret', 2, ST(f.trac));
    names.forEach((n, i) => (h += T(40 + i * 380 + 186, 604, n, 'carname2', 'middle') + T(40 + i * 380 + 186, 628, eq[i], 'tiny', 'middle')));
    h += `<line class="sep" x1="40" y1="660" x2="1560" y2="660"/>` + T(40, 690, '← 진행 방향', 'tiny') + T(1560, 690, '한국철도공사 311000호대 · 4량', 'tiny dim', 'end');
    return h;
  },
};

/* ---------- 5. 10량 1편성 ---------- */
const F10 = ['TC', 'M', 'Mp', 'T', 'Mp', 'T1', 'T', 'M', 'Mp', 'TC'];
const F10EQ = ['운전실 · Bat · SIV · CM', 'C/I · TM', 'Pan · MCB · MT · C/I · TM · ACM', 'ESK', 'Pan · MCB · MT · C/I · TM · ACM', 'Bat · SIV · CM', 'ESK', 'C/I · TM', 'Pan · MCB · MT · C/I · TM · ACM', '운전실 · Bat · SIV · CM'];
const FX = i => 60 + i * 454;
SC.formation = {
  w: 4660,
  cams: Object.assign({ all: [2330, 380, 4700] }, ...F10.map((t, i) => ({ ['c' + i]: [FX(i) + 220, 420, 1500] })), { tt1: [FX(4) + 220, 420, 1900] }),
  build(S) {
    const f = FS(S); let h = '';
    h += RAIL2D(0, 4660, 476, 42);
    h += `<line class="wire contact" x1="0" y1="200" x2="4660" y2="200"/>`;
    F10.forEach((t, i) => {
      const x = FX(i);
      h += car311(x, 300, 440, 120, t, { id: 'car' + i, flip: i === 9, label: `${t === 'Mp' ? "M'" : t} · ${i}호차`, lsz: 30 });
      if (t === 'Mp') { const p = PAN(x + 75, 300, 200, 'pan' + i); h += p.s + FL('f-p' + i, p.d, 'elec', 1, ST(true, f.regen)); }
      h += T(x + 220, 520, F10EQ[i], 'eqt', 'middle');
    });
    // 동력 Unit
    const br = (a, b, y, txt, cls = '') => { const x1 = FX(a) + 10, x2 = FX(b) + 430; return `<path class="brk ${cls}" d="M${x1} ${y - 10} V${y} H${x2} V${y - 10}"/>` + T((x1 + x2) / 2, y + 26, txt, 'eqt2', 'middle'); };
    h += br(1, 2, 566, "동력 Unit (M + M')") + br(4, 4, 566, "M' (단독 구동)") + br(7, 8, 566, "동력 Unit (M + M')");
    h += FL('f-u1', `M${FX(2) + 150} 440 V452 H${FX(1) + 220} V440`, 'elec', 2) + FL('f-u2', `M${FX(8) + 150} 440 V452 H${FX(7) + 220} V440`, 'elec', 2);
    h += br(0, 2, 636, 'SIV ① 0호차 · 3칸', 'siv') + br(3, 5, 636, 'SIV ② 5호차 · 3칸', 'siv') + br(6, 9, 636, 'SIV ③ 9호차 · 4칸', 'siv');
    h += PART('esk3', 'esk', `<circle class="ins-c" cx="${FX(3) + 10}" cy="616" r="7"/>`) + PART('esk6', 'esk', `<circle class="ins-c" cx="${FX(6) + 10}" cy="616" r="7"/>`);
    h += T(FX(3) + 22, 610, 'ESK', 'tiny ora') + T(FX(6) + 22, 610, 'ESK', 'tiny ora');
    h += FL('f-air', `M${FX(0) + 220} 440 V706 H${FX(9) + 220} V440`, 'air', 3, ST(S.air)) + FL('f-air5', `M${FX(5) + 220} 440 V706`, 'air', 3, ST(S.air));
    h += T(FX(0) + 240, 698, 'CM(0·5·9호차) → 주공기관 → 전 차량 (밀착연결기로 관통)', 'eqt2');
    return h;
  },
};

/* ---------- 6. M'차 X-ray 단면 (TC · M · M') ---------- */
const XL = 1300, XC = { tc: 60, m: 1400, mp: 2740 };
function xBody(x0, cab, name) {
  let h = '';
  const n = 140;
  const d = cab ? `M${x0 + n} 200 H${x0 + XL - 8} Q${x0 + XL} 200 ${x0 + XL} 208 V530 H${x0 + 4} V360 Q${x0} 250 ${x0 + 70} 210 Q${x0 + 100} 200 ${x0 + n} 200 Z`
    : `M${x0 + 8} 200 H${x0 + XL - 8} Q${x0 + XL} 200 ${x0 + XL} 208 V530 H${x0} V208 Q${x0} 200 ${x0 + 8} 200 Z`;
  h += `<path class="xbody" d="${d}"/><line class="xfloor" x1="${x0 + 2}" y1="530" x2="${x0 + XL}" y2="530"/>`;
  const doors = (cab ? [0.27, 0.45, 0.63, 0.81] : [0.13, 0.37, 0.63, 0.87]).map(k => x0 + XL * k);
  doors.forEach(c => (h += `<rect class="xdoor" x="${c - 36}" y="232" width="72" height="298"/><rect class="deng" x="${c - 30}" y="214" width="60" height="12"/>`));
  const ed = [cab ? x0 + 170 : x0 + 20, ...doors.flatMap(c => [c - 36, c + 36]), x0 + XL - 20];
  for (let i = 0; i < ed.length; i += 2) {
    const a = ed[i], b = ed[i + 1]; if (b - a < 60) continue;
    h += `<rect class="xwin" x="${a + 16}" y="250" width="${b - a - 32}" height="110" rx="3"/><path class="seat" d="M${a + 10} 486 H${b - 10} V512 H${a + 10} Z M${a + 10} 486 V452"/>`;
  }
  if (cab) h += `<path class="xwin" d="M${x0 + 12} 350 Q${x0 + 14} 250 ${x0 + 74} 222 H${x0 + 120} V350 Z"/>`;
  h += T(x0 + XL / 2, 196 - (name.startsWith('M\'') ? 0 : 0), '', 'tiny');
  h += T(x0 + XL / 2, 420, name, 'xttl', 'middle');
  return h;
}
SC.xray = {
  w: 4100,
  cams: {
    all: [2070, 400, 4150], mp: [3390, 390, 1450], mproof: [3280, 240, 1050], mpunder: [3300, 560, 1300],
    mm: [2650, 470, 2300], m: [2050, 430, 1450], tc: [700, 420, 1450], tcunder: [740, 560, 1150],
  },
  build(S) {
    const f = FS(S); const pw = f.pw; let h = '';
    const R = (id, seq, d, kind, on, rev) => FL(id, d, kind, seq, ST(on, rev));
    // 가공선
    h += `<path class="wire msg" d="M0 30 Q1025 70 2050 30 Q3075 70 4100 30"/><line class="wire contact" x1="0" y1="70" x2="4100" y2="70"/>`;
    h += R('f-cat', 1, 'M4100 70 H3000', 'elec', S.panUp && !S.noPower, f.regen) + R('f-cat2', 1, 'M2400 70 H2990', 'elec', S.panUp && !S.noPower, f.regen);
    h += T(4080, 60, '전차선 AC 25kV / DC 1,500V', 'tiny', 'end');
    // 차체 (X-ray)
    h += xBody(XC.tc, true, 'TC · 0호차') + xBody(XC.m, false, 'M · 1호차') + xBody(XC.mp, false, "M' · 2호차");
    h += `<rect class="coupler" x="1360" y="490" width="40" height="14"/><rect class="coupler" x="2700" y="490" width="40" height="14"/>`;
    // 레일
    h += RAIL2D(0, 4100, 678, 45, { ballast: 0.15 });
    // 103선 (제어전원)
    h += R('f-103', 8, 'M1060 545 V222 H4020', 'ctrl', true) + T(1080, 236, '103선 · 제어전원 (축전지 → SIV DC 100V)', 'tiny dim');
    // 주공기관
    h += R('f-mrp', 8, 'M890 600 V664 H4030', 'air', S.air);
    h += T(1400, 708, '주공기관 (MR관) · 밀착연결기로 전 차량 관통', 'tiny dim');
    // ===== TC 기기 =====
    h += BOX('siv', 440, 545, 180, 60, 'SIV', '보조전원장치', 'siv');
    h += BOX('cm', 660, 545, 120, 60, 'CM', '공기압축기', 'cm');
    h += BOX('mr', 820, 550, 140, 50, 'MR', '주공기통', 'mr', { rx: 24, cls: 'tank' });
    h += BOX('bat', 1000, 545, 120, 60, 'Bat', '축전지', 'bat');
    h += `<rect class="dev" x="100" y="380" width="80" height="40"/>` + T(140, 405, 'MC·제동핸들', 'tiny', 'middle') + T(140, 300, '운전실', 'lbl', 'middle');
    h += R('f-sivcm', 7, 'M620 575 H660', 'elec', pw) + R('f-sivbat', 7, 'M530 605 V626 H1060 V605', 'elec', pw);
    h += R('f-cmmr', 7, 'M780 575 H820', 'air', pw && S.air);
    h += T(640, 538, 'AC 440V', 'tiny dim', 'middle') + T(800, 640, 'DC 100V 충전', 'tiny dim', 'middle');
    // ===== M 기기 =====
    h += BOX('ci_m', 1850, 545, 400, 60, 'C/I', '주변환장치 (컨버터 + 인버터)', 'ci');
    // ===== M' 지붕 기기 =====
    const pan = PAN(3000, 200, 72, 'pan', S.panUp);
    h += pan.s;
    h += BOX('pt', 3100, 160, 44, 34, 'PT', '', 'pt') + BOX('acarr', 3156, 160, 56, 34, 'ACArr', '', 'acarr') + BOX('egs', 3224, 160, 46, 34, 'EGS', '', 'egs');
    h += BOX('mcb', 3290, 150, 110, 44, 'MCB', '주차단기', 'mcb') + BOX('adcg', 3420, 150, 110, 44, 'ADCg', '교직절환기', 'adcg');
    h += BOX('mfs', 3550, 160, 46, 34, 'MFs', '', 'mfs') + BOX('dcarr', 3608, 160, 60, 34, 'DCArr', '', 'dcarr');
    h += T(3330, 128, "M'차 옥상 기기 (그림 1-10)", 'tiny dim', 'middle');
    h += R('f-pan', 1, pan.d, 'elec', S.panUp && !S.noPower, f.regen);
    h += R('f-bus', 2, 'M3022 197 H3296 V194', 'elec', S.panUp && !S.noPower, f.regen) + R('f-mcb', 2, 'M3400 172 H3420', 'elec', pw, f.regen);
    // M' 차내·하부
    h += BOX('acm', 3040, 488, 96, 32, 'ACM', '', 'acm');
    h += R('f-acm', 2, 'M3070 488 V206 H3030', 'air', S.acmOn);
    h += BOX('mt', 3080, 540, 260, 76, 'MT', '주변압기 25kV → 840V', 'mt');
    h += BOX('ci_mp', 3400, 545, 340, 60, 'C/I', '컨버터 + 인버터', 'ci');
    h += BOX('fl', 3760, 545, 50, 46, 'FL', '', 'fl');
    h += R('f-adac', 3, 'M3475 194 V500 H3160 V540', 'elec', pw && f.ac, f.regen) + R('f-addc', 3, 'M3510 194 V506 H3785 V545', 'elec', pw && !f.ac, f.regen);
    if (!f.ac) h = h.replace('id="f-adac" class="flow elec', 'id="f-adac" class="flow elec gone');
    if (f.ac) h = h.replace('id="f-addc" class="flow elec', 'id="f-addc" class="flow elec gone');
    h += R('f-mtci', 4, 'M3340 578 H3400', 'elec', pw && f.ac, f.regen) + R('f-flci', 4, 'M3760 568 H3740', 'elec', pw && !f.ac, f.regen);
    h += R('f-mtm', 4, 'M3290 540 V534 H2050 V545', 'elec', pw && f.ac, f.regen) + T(2720, 518, '인통선 (차간 점퍼)', 'tiny dim', 'middle');
    h += R('f-siv', 7, 'M3450 545 V524 H530 V545', 'elec', pw) + T(2100, 518, '→ TC차 SIV 입력 (DC 1,800V / DC 1,500V)', 'tiny dim', 'middle');
    // ===== 대차 (TM · 제동) =====
    const bog = (x0, motor, disc) => {
      let b = '';
      [x0 + 190, x0 + 1110].forEach((bc, j) => {
        b += `<line class="bogie-l" x1="${bc - 112}" y1="622" x2="${bc + 112}" y2="622"/>`;
        b += BOX('bc' + x0 + j, bc - 14, 572, 28, 20, 'BC', '', 'bc', { tc: 'bt sm' });
        b += FL('f-bc' + x0 + j, `M${bc} 664 V592`, 'air', 8, ST(S.air && f.airBrake));
        if (motor) {
          b += BOX('tm' + x0 + j, bc - 31, 596, 28, 34, 'TM', '', 'tm', { tc: 'bt sm' }) + BOX('tm2' + x0 + j, bc + 3, 596, 28, 34, 'TM', '', 'tm', { tc: 'bt sm' });
          b += FL('f-g' + x0 + j, `M${bc - 18} 630 L${bc - 70} 640 M${bc + 18} 630 L${bc + 70} 640`, 'mech', 6, ST(f.trac || S.v > 0.5, f.regen));
        }
        [-1, 1].forEach(s => {
          const ax = bc + s * 70;
          b += WHEEL(ax, 640, 36);
          if (disc) b += PART('disc' + x0 + j + s, 'disc', `<circle class="disc-c" cx="${ax}" cy="640" r="18"/><rect class="dev" x="${ax - 7}" y="602" width="14" height="12"/>`) + `<path class="rod" d="M${bc + s * 14} 582 H${ax} V602"/>`;
          else b += `<rect class="shoe ${f.airBrake && S.v > 0.5 ? 'on' : ''}" x="${bc + s * 110 - 3}" y="622" width="6" height="36"/><path class="rod" d="M${bc + s * 14} 582 H${bc + s * 110} V622"/>`;
        });
      });
      return b;
    };
    h += bog(XC.tc, false, true) + bog(XC.m, true, false) + bog(XC.mp, true, false);
    // C/I → TM
    h += R('f-citm', 5, 'M1850 592 H1606 V596 M2250 592 H2526 V596 M3420 605 V636 H2946 V630 M3740 598 H3866 V596', 'elec', f.trac || f.regen, f.regen);
    h += R('f-ret', 6, 'M1500 676 H4100', 'ret', f.trac);
    return h;
  },
};

/* ---------- 7. C/I 탑뷰 ---------- */
function IG(x, y, id) { return `<g class="igbt-g"><rect class="igbt" x="${x - 16}" y="${y - 24}" width="32" height="48" rx="2"/><path class="igbt-s" d="M${x - 8} ${y + 12} L${x + 8} ${y - 12} M${x + 2} ${y - 12} H${x + 8} V${y - 6}"/></g>`; }
function wave(x0, x1, yc, amp, cyc, ph = 0) { let d = ''; for (let i = 0; i <= 80; i++) { const t = i / 80; d += (i ? 'L' : 'M') + (x0 + (x1 - x0) * t).toFixed(1) + ' ' + (yc - amp * Math.sin(2 * Math.PI * cyc * t + ph)).toFixed(1) + ' '; } return d; }
SC.ci = {
  cams: { conv: [460, 390, 900], inv: [1110, 390, 950] },
  sigx: S => Math.round(S.v / 15),
  build(S) {
    const f = FS(S); const ac = f.ac; const run = f.trac || f.regen; let h = T(40, 36, "주변환장치 C/I · 위에서 본 회로 (M'차 하부)", 'ttl');
    // 버스
    h += `<line class="bus" x1="340" y1="230" x2="1260" y2="230"/><line class="bus" x1="340" y1="530" x2="1260" y2="530"/>` + T(1268, 234, '+', 'lbl') + T(1268, 534, '−', 'lbl');
    // MT 2차
    h += PART('mtci', 'mt', `<rect class="ci-frame" x="70" y="290" width="120" height="180"/><path class="coil" d="M130 310 q18 8 0 16 q18 8 0 16 q18 8 0 16 q18 8 0 16 q18 8 0 16 q18 8 0 16 q18 8 0 16 q18 8 0 16 q18 8 0 16"/>`);
    h += T(130, 494, 'MT 2차', 'lbl', 'middle') + T(130, 512, 'AC 840V', 'tiny', 'middle');
    // 컨버터
    h += PART('conv', 'conv', `<rect class="ci-frame" x="300" y="200" width="280" height="360"/><line class="leg" x1="360" y1="230" x2="360" y2="530"/><line class="leg" x1="520" y1="230" x2="520" y2="530"/>${IG(360, 300)}${IG(360, 460)}${IG(520, 300)}${IG(520, 460)}`, ac ? (run ? 'sw-on' : '') : 'faded');
    h += T(440, 190, 'PWM 컨버터 · AC → DC', 'lbl', 'middle');
    h += FL('f-in1', 'M190 340 H300 V380 H360', 'elec', 1, ac ? ST(f.pw, f.regen) : 'gone') + FL('f-in2', 'M190 420 H440 V380 H520', 'elec', 1, ac ? ST(f.pw, f.regen) : 'gone');
    // 직류 링크
    h += PART('fc', 'fc', `<line class="leg" x1="690" y1="230" x2="690" y2="368"/><line class="cap-p" x1="664" y1="368" x2="716" y2="368"/><line class="cap-p" x1="664" y1="384" x2="716" y2="384"/><line class="leg" x1="690" y1="384" x2="690" y2="530"/>`);
    h += T(726, 372, 'FC · 직류 링크', 'tiny') + T(726, 390, ac ? 'DC 1,800V' : 'DC 1,500V', 'tiny b');
    h += FL('f-link', 'M360 230 H1160', 'elec', 2, ST(f.pw, f.regen));
    // DC 입력 (FL)
    h += BOX('flin', 620, 70, 140, 46, 'FL', '필터리액터', 'fl', { cls: ac ? 'blk faded' : 'blk' });
    h += T(690, 60, '직류구간: 전차선 DC 1,500V → ADCg →', 'tiny', 'middle');
    h += FL('f-fl', 'M690 116 V230', 'elec', 1, !ac ? ST(f.pw, f.regen) : 'gone');
    // SIV
    h += FL('f-siv', 'M760 230 V160 H880', 'elec', 2, ST(f.pw)) + T(888, 164, 'SIV로', 'tiny');
    // 인버터
    h += PART('inv', 'inv', `<rect class="ci-frame" x="820" y="200" width="420" height="360"/>${[900, 1030, 1160].map(x => `<line class="leg" x1="${x}" y1="230" x2="${x}" y2="530"/>${IG(x, 300)}${IG(x, 460)}`).join('')}`, run ? 'sw-on' : '');
    h += T(1030, 190, 'VVVF 인버터 · DC → 3상 AC', 'lbl', 'middle');
    h += BOX('ctrlu', 940, 84, 260, 44, '제어부', '게이트 제어 · V/f 지령', 'ctrlu');
    h += `<line class="conn" x1="1070" y1="128" x2="1070" y2="200"/>`;
    // 출력 → TM
    h += FL('f-u', 'M900 380 V350 H1316', 'elec', 3, ST(run, f.regen)) + FL('f-v', 'M1030 380 H1316', 'elec', 3, ST(run, f.regen)) + FL('f-w', 'M1160 380 V410 H1316', 'elec', 3, ST(run, f.regen));
    h += T(1300, 344, 'U', 'tiny', 'end') + T(1300, 374, 'V', 'tiny', 'end') + T(1300, 404, 'W', 'tiny', 'end');
    h += PART('tmci', 'tm', `<circle class="blk" cx="1410" cy="380" r="90"/><circle class="coil" cx="1410" cy="380" r="54"/><g transform="translate(1410 380)"><g class="rotm"><path class="xw-s" d="M0 -50 V50 M-50 0 H50"/></g></g>`);
    h += T(1410, 500, '견인전동기 (3상 유도전동기)', 'tiny', 'middle');
    // 파형
    const fv = 1 + S.v / 25;
    h += `<line class="sep" x1="60" y1="590" x2="1540" y2="590"/>`;
    h += T(80, 618, ac ? '입력: 단상 AC 840V 60Hz' : '입력: DC 1,500V (컨버터 미사용)', 'tiny') + `<path class="wv ${ac ? '' : 'faded'}" d="${ac ? wave(80, 560, 680, 34, 4) : 'M80 660 H560'}"/>`;
    h += T(620, 618, '직류 링크', 'tiny') + `<path class="wv" d="M620 662 H780"/>`;
    h += T(830, 618, `출력: 3상 VVVF (주파수 ≈ ${Math.round(fv * 10)}Hz, 속도에 따라 변화)`, 'tiny');
    if (run) { h += `<path class="wv u" d="${wave(830, 1260, 680, 30, fv)}"/><path class="wv v" d="${wave(830, 1260, 680, 30, fv, 2.094)}"/><path class="wv w" d="${wave(830, 1260, 680, 30, fv, 4.189)}"/>`; }
    else h += `<path class="wv faded" d="M830 680 H1260"/>` + T(1045, 712, '게이트 OFF (타행)', 'tiny dim', 'middle');
    h += T(1330, 618, '→ 기어 → 동륜', 'tiny');
    return h;
  },
};

/* ---------- 8. 유도전동기 ---------- */
SC.motor = {
  cams: { stator: [520, 395, 1120], graph: [1160, 430, 900] },
  build(S) {
    const f = FS(S); let h = T(40, 36, '견인전동기 · 3상 유도전동기 (단면)', 'ttl');
    const cx = 430, cy = 390;
    let slots = '';
    const ph = ['u', 'v', 'w'];
    for (let i = 0; i < 12; i++) {
      const a = i * 30; const p = ph[Math.floor(i / 2) % 3];
      slots += `<rect class="slot ph-${p}" x="-9" y="-232" width="18" height="44" rx="2" transform="rotate(${a})"/>`;
    }
    h += PART('stator', 'stator', `<circle class="blk" cx="${cx}" cy="${cy}" r="250"/><circle class="blk" cx="${cx}" cy="${cy}" r="172"/><g transform="translate(${cx} ${cy})">${slots}</g>`);
    ['U+', "W−", 'V+', 'U−', 'W+', 'V−'].forEach((l, i) => { const a = (i * 60 - 90 + 15) * Math.PI / 180; h += T(cx + Math.cos(a) * 276, cy + Math.sin(a) * 276 + 4, l, 'tiny', 'middle'); });
    let bars = ''; for (let i = 0; i < 18; i++) bars += `<rect class="bar" x="-5" y="-140" width="10" height="26" transform="rotate(${i * 20})"/>`;
    h += PART('rotor', 'rotor', `<g transform="translate(${cx} ${cy})"><g id="rotor-g"><circle class="blk" r="150"/>${bars}<circle class="blk" r="26"/><line class="rot-mark" x1="0" y1="-26" x2="0" y2="-108"/></g></g>`);
    const fieldOn = f.trac || f.regen;
    h += `<g transform="translate(${cx} ${cy})"><g id="rmf" class="${fieldOn ? '' : 'faded'}"><line class="rmf" x1="0" y1="96" x2="0" y2="-96"/><text class="rmf-t" x="0" y="-104" text-anchor="middle">N</text><text class="rmf-t" x="0" y="122" text-anchor="middle">S</text></g></g>`;
    h += T(cx, 112, '고정자 · 3상 권선 (U·V·W)', 'lbl', 'middle') + T(cx, 690, '회전자 · 농형 (도체 막대 + 단락환)', 'lbl', 'middle');
    h += T(60, 730, '청색 화살표 = 회전자계(Nn)   흰 막대 = 회전자(Nr)', 'tiny dim');
    // 상태
    const state = f.trac ? '역행: 회전자 Nr < 회전자계 Nn → 슬립 s > 0 → 전동기' : f.regen ? '회생: 회전자 Nr > 회전자계 Nn → 슬립 s < 0 → 발전기' : '타행·공기제동: 인버터 게이트 OFF → 회전자계 없음';
    h += T(820, 318, state, f.regen ? 'dv-ok' : 'dv-k');
    // VVVF 그래프
    const X0 = 860, X1 = 1500, Y0 = 680, Y1 = 360;
    h += PART('graph', 'graph', `<line class="dv-line" x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}"/><line class="dv-line" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}"/>` +
      `<line class="reg" x1="1060" y1="${Y0}" x2="1060" y2="${Y1 + 20}"/><line class="reg" x1="1270" y1="${Y0}" x2="1270" y2="${Y1 + 20}"/>` +
      `<path class="cv-t" d="M${X0} 430 H1060 Q1150 470 1270 520 Q1390 580 ${X1} 612"/><path class="cv-v" d="M${X0} 650 L1060 450 H${X1}"/><path class="cv-f" d="M${X0} 668 L${X1} 400"/>`);
    h += T(960, 380, '정토크', 'tiny', 'middle') + T(1165, 380, '정전력', 'tiny', 'middle') + T(1385, 380, '특성 영역', 'tiny', 'middle');
    h += T(966, 396, 'V/f 일정', 'tiny dim', 'middle') + T(1385, 396, 'T ∝ 1/f²', 'tiny dim', 'middle');
    h += T(X1 + 4, 616, 'T', 'tiny yel') + T(X1 + 4, 454, 'V', 'tiny cya') + T(X1 + 4, 404, 'f', 'tiny pink');
    h += T(X1, Y0 + 24, '속도 →', 'tiny', 'end') + T(X0 - 6, Y1 + 4, '토크·전압·주파수', 'tiny', 'end');
    h += `<line id="vmark" class="vmark" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1 + 10}"/>`;
    return h;
  },
  tick(dt, S) {
    const f = FS(S); const base = 30 + S.v * 5;
    let fw = 0, rw = S.v > 0.3 ? base : 0;
    if (f.trac) { fw = base; rw = base * 0.95; } else if (f.regen) { rw = base; fw = base * 0.95; }
    S.fAng = (S.fAng + fw * dt) % 360; S.rAng = (S.rAng + rw * dt) % 360;
    const a = document.getElementById('rmf'), b = document.getElementById('rotor-g'), m = document.getElementById('vmark');
    if (a) a.setAttribute('transform', `rotate(${S.fAng})`); if (b) b.setAttribute('transform', `rotate(${S.rAng})`);
    if (m) { const x = 860 + Math.min(100, S.v) / 100 * 640; m.setAttribute('x1', x); m.setAttribute('x2', x); }
  },
};

/* ---------- 9. 공기·제동 ---------- */
SC.brake = {
  cams: { chain: [560, 150, 1100], tread: [400, 500, 820], disc: [1190, 500, 820] },
  build(S) {
    const f = FS(S); const br = f.airBrake && S.air; let h = '';
    h += BOX('cmb', 60, 90, 130, 70, 'CM', '공기압축기', 'cm');
    h += BOX('mrb', 240, 96, 170, 58, 'MR', '주공기통 8~9kg/cm²', 'mr', { rx: 28, cls: 'tank' });
    h += BOX('bcu', 470, 90, 210, 70, '제동제어장치', '전공변환 · 중계밸브', 'bcu');
    h += BOX('blend', 760, 90, 300, 70, '전기제동 우선 (블렌딩)', f.regen ? '회생제동 작동 중 · 공기제동 대기' : '회생 부족분만 공기제동 보충', 'blend', { cls: f.regen ? 'blk on-g' : 'blk' });
    h += `<line class="conn" x1="760" y1="125" x2="684" y2="125" marker-end="url(#arw)"/>`;
    h += FL('f-a1', 'M190 125 H240', 'air', 1, ST(S.air)) + FL('f-a2', 'M410 125 H470', 'air', 1, ST(S.air));
    h += `<path class="pipe" d="M560 160 V230 H150 V505 M590 160 V230 H1300 V330 M1120 230 V330"/>`;
    h += FL('f-a3', 'M560 160 V230 H150 V505', 'air', 2, ST(br)) + FL('f-a4', 'M590 160 V230 H1300 V330 M1120 230 V330', 'air', 2, ST(br));
    h += T(360, 222, 'BC관', 'tiny');
    h += `<line class="sep" x1="790" y1="260" x2="790" y2="730"/>`;
    // 답면 제동
    h += T(40, 290, "답면 제동 (Tread) · 구동차 M · M'", 'ttl');
    h += `<line class="rail" x1="40" y1="690" x2="770" y2="690"/>`;
    h += PART('wheelb', 'wheel', `${WHEEL(470, 536, 150)}<circle class="flange" cx="470" cy="536" r="136"/>`);
    h += PART('bctread', 'bc', `<rect class="blk" x="90" y="505" width="120" height="60" rx="6"/>`);
    h += `<g class="tread-move ${br ? 'on' : ''}"><rect class="piston" x="150" y="510" width="10" height="50"/><line class="rod" x1="160" y1="535" x2="262" y2="535"/><line class="lever" x1="270" y1="400" x2="270" y2="640"/><circle class="pivot" cx="270" cy="400" r="5"/><line class="rod" x1="270" y1="535" x2="296" y2="535"/>` +
      PART('shoe', 'bc', `<path class="shoe ${br && S.v > 0.5 ? 'on' : ''}" d="M296 470 Q288 536 296 602 H310 Q302 536 310 470 Z"/>`) + `</g>`;
    h += T(150, 494, '제동통 (BC)', 'lbl', 'middle') + T(150, 586, '피스톤 → 로드', 'tiny', 'middle') + T(270, 390, '지렛대 (제동배율 Bm)', 'tiny', 'middle');
    h += LEAD(250, 650, 300, 600) + T(200, 664, '제륜자 (Brake shoe)', 'lbl', 'middle') + T(640, 410, '차륜 답면', 'tiny');
    // 디스크 제동
    h += T(820, 290, '디스크 제동 (Disc) · 부수차 T · T1 · TC  [위에서 본 윤축]', 'ttl');
    h += `<line class="axle" x1="900" y1="520" x2="1500" y2="520"/>`;
    h += PART('wheeld', 'wheel', `<rect class="blk" x="880" y="420" width="26" height="200" rx="3"/><rect class="blk" x="1494" y="420" width="26" height="200" rx="3"/>`);
    h += T(893, 642, '차륜', 'tiny', 'middle') + T(1507, 642, '차륜', 'tiny', 'middle') + T(1400, 544, '차축', 'tiny', 'middle');
    [1120, 1300].forEach((x, i) => {
      h += PART('disc' + i, 'disc', `<rect class="disc" x="${x - 10}" y="440" width="20" height="160" rx="2"/>`);
      h += PART('bcdisc' + i, 'bc', `<rect class="blk" x="${x - 30}" y="330" width="60" height="34" rx="4"/>${T(x, 352, 'BC', 'bt', 'middle')}`);
      h += `<path class="rod" d="M${x - 26} 364 V470 M${x + 26} 364 V470"/>`;
      h += `<g class="padL ${br ? 'on' : ''}">${PART('lining' + i + 'a', 'lining', `<rect class="pad ${br && S.v > 0.5 ? 'on' : ''}" x="${x - 26}" y="470" width="8" height="100"/>`)}</g>`;
      h += `<g class="padR ${br ? 'on' : ''}">${PART('lining' + i + 'b', 'lining', `<rect class="pad ${br && S.v > 0.5 ? 'on' : ''}" x="${x + 18}" y="470" width="8" height="100"/>`)}</g>`;
    });
    h += T(1210, 410, '캘리퍼 (Tong)', 'tiny', 'middle') + LEAD(1050, 520, 1092, 520) + T(1044, 524, '라이닝', 'lbl', 'end');
    h += T(1210, 650, '디스크 (차축에 고정)', 'lbl', 'middle') + T(1210, 672, '라이닝이 디스크 양면을 집어 마찰', 'tiny', 'middle');
    h += T(1210, 712, br ? '제동 중: BC 공기 → 캘리퍼 오므림' : '완해: BC 공기 배기 → 리턴스프링이 복귀', 'tiny dim', 'middle');
    return h;
  },
};

/* ---------- 10. 출입문 ---------- */
SC.door = {
  cams: { engine: [800, 170, 1000] },
  build(S) {
    let h = T(40, 36, '출입문 장치 (차내에서 본 모습)', 'ttl');
    h += BOX('mrd', 30, 106, 110, 48, 'MR', '', 'mr', { rx: 20, cls: 'tank' });
    h += BOX('dmv', 180, 100, 160, 60, 'DMV', '출입문 전자밸브', 'dmv');
    h += FL('f-d0', 'M140 130 H180', 'air', 1, ST(S.air));
    h += `<path class="pipe" d="M340 122 H430 M340 142 H430"/>` + FL('f-dopen', 'M340 122 H430', 'air', 2, ST(S.air && S.door)) + FL('f-dclose', 'M340 142 H430', 'air', 2, ST(S.air && !S.door));
    h += T(385, 114, '열림', 'tiny', 'middle') + T(385, 160, '닫힘', 'tiny', 'middle');
    h += PART('engine', 'door', `<rect class="blk" x="430" y="106" width="740" height="50" rx="6"/><line class="rod" x1="470" y1="131" x2="1130" y2="131"/>`);
    h += T(800, 96, '도어엔진 (공기 실린더 · 랙과 피니언)', 'lbl', 'middle');
    h += PART('cushion', 'door', `<rect class="dev" x="434" y="112" width="34" height="38"/><rect class="dev" x="1132" y="112" width="34" height="38"/>`);
    h += T(451, 176, '쿠션실린더', 'tiny', 'middle') + T(1149, 176, '쿠션실린더', 'tiny', 'middle');
    h += `<rect class="frame" x="496" y="190" width="608" height="512"/>`;
    const leaf = (x, cls) => `<g class="leaf ${cls}"><rect class="body" x="${x}" y="200" width="300" height="500"/><rect class="swin" x="${x + 46}" y="236" width="208" height="210" rx="4"/><line class="rod" x1="${x + 150}" y1="156" x2="${x + 150}" y2="200"/></g>`;
    h += PART('door', 'door', `<g class="${S.door ? 'dopen' : ''}">${leaf(500, 'L')}${leaf(800, 'R')}</g>`);
    h += `<line class="floor" x1="40" y1="702" x2="1560" y2="702"/>`;
    h += BOX('zvr', 180, 260, 160, 60, 'ZVR', '정지속도 계전기', 'zvr');
    h += BOX('dsw', 180, 400, 160, 60, '출입문 SW', '운전실 열림 · 닫힘', 'dsw');
    h += FL('f-z', 'M260 260 V160', 'ctrl', 1, ST(S.v < 0.5)) + FL('f-sw', 'M260 400 V320', 'ctrl', 1, ST(true));
    h += `<text id="door-v" class="dv-k" x="260" y="350" text-anchor="middle">현재 속도 0 km/h</text>`;
    h += BOX('dir', 1230, 260, 320, 70, 'DIR (출입문 연동)', '모든 문 닫힘 → 동력운전 허용', 'dir');
    h += BOX('pwrc', 1230, 400, 320, 60, '역행(동력) 회로', S.door ? '차단 — 출입문 열림' : '허용', 'dir', { cls: S.door ? 'blk bad' : 'blk' });
    h += FL('f-dir', 'M1104 300 H1230', 'ctrl', 1, ST(!S.door)) + FL('f-dir2', 'M1390 330 V400', 'ctrl', 1, ST(!S.door));
    h += T(1390, 540, S.door ? '출입문 열림' : '출입문 닫힘', 'dv-big', 'middle');
    return h;
  },
  tick(dt, S) { const e = document.getElementById('door-v'); if (e) e.textContent = `현재 속도 ${S.v.toFixed(0)} km/h`; },
};

/* ---------- 11. 운전 보안장치 ---------- */
SC.safety = {
  limit: 45,
  cams: { adu: [1300, 250, 800] },
  build(S) {
    let h = '';
    h += BOX('ats', 60, 70, 340, 56, 'ATS', '현시속도 초과 → 경보 3초 → 자동 정지', 'ats');
    h += BOX('atcb', 60, 146, 340, 56, 'ATC', '지시속도 초과 → 상용 7단 제동', 'atc');
    h += BOX('atpb', 60, 222, 340, 56, 'ATP · ATO', '목표거리 연속 감속 · 자동 운전', 'atp');
    h += BOX('dsd', 60, 298, 340, 56, 'DSD · 비상제동 Loop', '무응답·Loop 단선 → 비상제동', 'dsd');
    // 선로·폐색
    h += RAIL2D(40, 1560, 640, 17.5, { ballast: 0.2 });
    [560, 1060].forEach(x => (h += `<rect class="ins" x="${x - 3}" y="632" width="6" height="16"/>`));
    h += T(300, 690, '폐색구간 ①', 'tiny', 'middle') + T(810, 690, '폐색구간 ②', 'tiny', 'middle') + T(1310, 690, '폐색구간 ③ (선행열차 점유)', 'tiny', 'middle');
    const sig = (x, id, asp) => PART(id, 'signal', `<line class="pole-l" x1="${x}" y1="640" x2="${x}" y2="500"/><rect class="blk" x="${x - 14}" y="440" width="28" height="64" rx="6"/><circle class="lamp ${asp === 'R' ? 'r' : ''}" cx="${x}" cy="458" r="8"/><circle class="lamp ${asp === 'Y' ? 'y' : ''}" cx="${x}" cy="476" r="8"/><circle class="lamp ${asp === 'G' ? 'g' : ''}" cx="${x}" cy="494" r="8"/>`);
    h += sig(540, 'sig1', 'Y') + sig(1040, 'sig2', 'R') + T(540, 430, '주의(Y)', 'tiny', 'middle') + T(1040, 430, '정지(R)', 'tiny', 'middle');
    h += car311(1150, 567.5, 150, 50, 'TC', { id: 'pre1', uf: false }) + car311(1304, 567.5, 150, 50, 'Mp', { id: 'pre2', uf: false });
    h += `<g class="part" id="p-train" data-part="tc">${car311(160, 567.5, 150, 50, 'TC', { id: 'own1', uf: false })}${car311(314, 567.5, 150, 50, 'Mp', { id: 'own2', uf: false })}</g>`;
    h += FL('f-atc', 'M200 640 V626', 'ctrl', 1, ST(true)) + T(214, 560, '차상 안테나 ← 궤도회로 신호', 'tiny');
    // ADU
    const cx = 1300, cy = 240, r = 140, lim = this.limit;
    const ang = v => (-210 + v / 120 * 240) * Math.PI / 180;
    let ticks = ''; for (let v = 0; v <= 120; v += 10) { const a = ang(v); ticks += `<line class="dv-line" x1="${cx + Math.cos(a) * (r - 14)}" y1="${cy + Math.sin(a) * (r - 14)}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}"/>` + (v % 20 === 0 ? T(cx + Math.cos(a) * (r - 32), cy + Math.sin(a) * (r - 32) + 4, v, 'tiny', 'middle') : ''); }
    const la = ang(lim);
    h += PART('adu', 'adu', `<circle class="blk" cx="${cx}" cy="${cy}" r="${r + 8}"/>${ticks}<path class="lim" d="M${cx + Math.cos(la) * (r + 2)} ${cy + Math.sin(la) * (r + 2)} L${cx + Math.cos(la - .06) * (r + 18)} ${cy + Math.sin(la - .06) * (r + 18)} L${cx + Math.cos(la + .06) * (r + 18)} ${cy + Math.sin(la + .06) * (r + 18)} Z"/><line id="adu-needle" class="needle" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 20}"/><circle class="hub" cx="${cx}" cy="${cy}" r="6"/>`);
    h += `<text id="adu-v" class="dv-big" x="${cx}" y="${cy + 70}" text-anchor="middle">0</text>` + T(cx, cy + 90, 'km/h', 'tiny', 'middle');
    h += T(cx, cy + r + 40, `ADU (차내신호기) · 지시속도 ${lim} km/h`, 'lbl', 'middle');
    return h;
  },
  tick(dt, S) {
    const n = document.getElementById('adu-needle'); if (!n) return;
    const a = (-210 + Math.min(120, S.v) / 120 * 240) * Math.PI / 180, cx = 1300, cy = 240, r = 120;
    n.setAttribute('x2', cx + Math.cos(a) * r); n.setAttribute('y2', cy + Math.sin(a) * r);
    n.classList.toggle('over', S.v > this.limit);
    document.getElementById('adu-v').textContent = S.v.toFixed(0);
  },
};

/* ---------- 12. 운전곡선 (표정속도) ---------- */
SC.runcurve = {
  sigx: S => JSON.stringify(S.vals.vs),
  build(S) {
    let h = T(40, 36, '운전 곡선 · 표정속도', 'ttl');
    const X0 = 140, Y0 = 560;
    h += `<line class="dv-line" x1="${X0}" y1="${Y0}" x2="1520" y2="${Y0}"/><line class="dv-line" x1="${X0}" y1="${Y0}" x2="${X0}" y2="150"/>`;
    h += T(1520, Y0 + 24, '시간 →', 'tiny', 'end') + T(X0 - 8, 160, '속도', 'tiny', 'end');
    const d = `M${X0} ${Y0} Q${X0 + 140} 230 380 220 L900 262 L1060 ${Y0} L1120 ${Y0} Q1200 300 1300 260 L1520 290`;
    h += `<path id="rc-path" class="cv-run" d="${d}"/>`;
    h += T(250, 380, '역행 (가속)', 'tiny', 'middle') + T(640, 228, '타행', 'tiny', 'middle') + T(1010, 400, '제동', 'tiny', 'middle') + T(1090, 582, '정차', 'tiny', 'middle');
    h += `<circle id="rc-dot" class="rc-dot" cx="${X0}" cy="${Y0}" r="7"/>`;
    [[X0, 'A역'], [1090, 'B역'], [1520, 'C역 →']].forEach(([x, n]) => (h += `<line class="dv-line" x1="${x}" y1="${Y0}" x2="${x}" y2="${Y0 + 10}"/>` + T(x, 610, n, 'lbl', 'middle')));
    const v = S.vals.vs, tot = v.ts + v.td, w = 1100;
    h += T(140, 660, '시간 구성', 'tiny');
    h += `<rect class="bar-d" x="240" y="648" width="${w * v.td / tot}" height="16"/><rect class="bar-s" x="${240 + w * v.td / tot}" y="648" width="${w * v.ts / tot}" height="16"/>`;
    h += T(240, 690, `운전시간 td ${v.td}분`, 'tiny cya') + T(240 + w, 690, `정차시간 ts ${v.ts}분`, 'tiny pink', 'end');
    h += T(140, 728, `표정속도 = ${v.s}km ÷ ${(tot / 60).toFixed(2)}h = ${r2(v.s / (tot / 60), 1)} km/h`, 'dv-k');
    return h;
  },
  tick(dt, S) {
    const p = document.getElementById('rc-path'), c = document.getElementById('rc-dot'); if (!p || !c) return;
    const L = p.getTotalLength(); S.rcT = ((S.rcT || 0) + dt / 12) % 1; const pt = p.getPointAtLength(L * S.rcT);
    c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y);
  },
};

/* ---------- 13. 옴의 법칙 ---------- */
SC.ohm = {
  sigx: S => JSON.stringify([S.vals.ohm, S.vals.power]),
  build(S) {
    const o = S.vals.ohm; let h = T(40, 36, '전기 회로 · 변전소 → 전차선 → 전동차 → 레일', 'ttl');
    h += BOX('src', 80, 260, 220, 160, '변전소', '전원 (전압 V)', 'sub');
    h += BOX('load', 1240, 250, 280, 180, '전동차', '부하 (저항 R)', 'mp');
    h += `<path class="wire contact" d="M300 300 H1240"/><path class="rail" d="M300 380 V620 H1380 V430"/>`;
    h += PART('res', 'cat', `<path class="coil" d="M700 300 l10 -14 l20 28 l20 -28 l20 28 l20 -28 l20 28 l10 -14"/>`);
    h += `<circle class="blk" cx="480" cy="300" r="22"/>` + T(480, 305, 'A', 'bt', 'middle') + T(480, 250, '전류계', 'tiny', 'middle');
    h += T(770, 270, '전차선', 'tiny', 'middle') + T(840, 646, '레일 (귀선)', 'tiny', 'middle');
    const dur = Math.max(0.25, 2.4 - o.I / 1400).toFixed(2);
    h += FL('f-o1', 'M300 300 H1240', 'elec', 1, '').replace(' d="', ` style="animation-duration:${dur}s" d="`) + FL('f-o2', 'M1380 430 V620 H300 V380', 'ret', 1, '').replace(' d="', ` style="animation-duration:${dur}s" d="`);
    h += T(840, 690, `전류 I = ${o.I} A (흐름이 빠를수록 전류가 큼)`, 'tiny dim', 'middle');
    return h;
  },
};

/* ---------- 14. 주변압기 ---------- */
SC.mt = {
  cams: { coil: [700, 380, 900] },
  sigx: S => JSON.stringify(S.vals.trans),
  build(S) {
    const f = FS(S); const ac = f.ac; const v = S.vals.trans; const I1 = v.I2 * v.V2 / v.V1; let h = T(40, 36, '주변압기 MT · 전자유도 (M\'차 하부)', 'ttl');
    h += PART('core', 'mt', `<rect class="blk" x="520" y="170" width="560" height="430"/><rect class="blk" x="640" y="290" width="320" height="190"/>`, ac ? '' : 'faded');
    let p = '', s = '';
    for (let i = 0; i < 22; i++) p += `<line class="turn" x1="506" y1="${190 + i * 18}" x2="654" y2="${196 + i * 18}"/>`;
    for (let i = 0; i < 7; i++) s += `<line class="turn s" x1="946" y1="${250 + i * 40}" x2="1094" y2="${256 + i * 40}"/>`;
    h += PART('coil1', 'mt', p, ac ? '' : 'faded') + PART('coil2', 'mt', s, ac ? '' : 'faded');
    h += FL('f-flux', 'M580 230 H1020 V540 H580 Z', 'mech', 2, ST(ac && f.pw));
    h += T(480, 390, '1차 권선 N₁', 'lbl', 'end') + T(480, 410, '(많이 감음)', 'tiny', 'end') + T(1120, 390, '2차 권선 N₂', 'lbl') + T(1120, 410, '(적게 감음)', 'tiny');
    h += T(800, 260, '철심 속 자속 Φ', 'tiny ora', 'middle');
    h += `<path class="wire contact" d="M60 190 H506 M60 580 H506"/><path class="wire contact" d="M1094 256 H1300 M1094 496 H1300"/>`;
    h += BOX('mfs', 250, 170, 60, 40, 'MFs', '', 'mfs');
    h += FL('f-in', 'M60 190 H250 M310 190 H506', 'elec', 1, ac ? ST(f.pw) : 'off') + FL('f-out', 'M1094 256 H1300', 'elec', 3, ac ? ST(f.pw) : 'off');
    h += T(60, 170, 'Pan → MCB → ADCg →', 'tiny') + T(60, 620, `V₁ = ${r2(v.V1, 0)} V`, 'dv-k') + T(60, 640, `I₁ ≈ ${r2(I1, 1)} A`, 'tiny');
    h += BOX('convo', 1300, 220, 180, 300, '→ 컨버터', `V₂ ${v.V2}V · I₂ ${v.I2}A`, 'conv');
    if (!ac) {
      h += FL('f-dcby', 'M60 110 H1390 V220', 'elec', 1, ST(f.pw)) + T(700, 100, '직류구간: MT 미사용 · DC 1,500V → FL → 인버터', 'dv-k', 'middle');
    }
    return h;
  },
};

/* ---------- 선로·운전이론 도해 (확대 표시) ---------- */
const ZOOM = 'translate(-157 -782) scale(2.2)';
['section', 'curve', 'slope', 'circuit', 'adhesion', 'gear', 'brakeG'].forEach(k => {
  SC[k] = {
    zoom: true,
    sigx: S => JSON.stringify(S.vals) + S.mode + (S.v > 0.5) + S.occ,
    build(S) { return `<g id="zc" class="zoomed" transform="${ZOOM}">${DYN[k](S)}</g>`; },
  };
});

/* 동적 도해 (원래 좌표 130~740, 370~700 영역 → 확대) */
const clampD = (x, a, b) => Math.max(a, Math.min(b, x));
const DYN = {
  section(S) {
    const gaugeOnly = S.topic && S.topic.id === 'gauge';
    const v = S.vals.cant; const c1 = gaugeOnly ? 0 : 11.8 * v.V * v.V / v.r - v.C2;
    const ang = gaugeOnly ? 0 : clampD(Math.atan(Math.max(0, c1) / 1500) * 180 / Math.PI * 4, 0, 16);
    let h = `<path d="M210 672 L650 672 L600 616 L260 616 Z" class="dv-fill2"/>` + T(214, 690, '도상(자갈)', 'tiny');
    h += `<g transform="rotate(${-ang} 430 616)">
      <rect x="262" y="602" width="336" height="14" class="dv-fill"/>
      <rect x="328" y="576" width="18" height="26" class="dv-fill"/><rect x="514" y="576" width="18" height="26" class="dv-fill"/>
      ${gaugeOnly ? '' : `<rect x="292" y="392" width="276" height="160" rx="14" class="dv-fill"/>${T(430, 430, '차체', 'dv-k', 'middle')}
      <rect x="322" y="552" width="28" height="22" class="dv-fill"/><rect x="510" y="552" width="28" height="22" class="dv-fill"/>`}
      ${AR(350, 592, 510, 592, '#7cc8ff')}${AR(510, 592, 350, 592, '#7cc8ff')}
      ${T(430, gaugeOnly ? 566 : 588, '궤간 1,435mm', 'dv-k', 'middle')}
      ${T(268, 636, '침목', 'tiny')}${T(536, 570, '레일', 'tiny')}
    </g>`;
    if (gaugeOnly) {
      h += `<line x1="320" y1="590" x2="560" y2="590" stroke="#ff7b93" stroke-dasharray="4 3"/>` + T(566, 594, '← 레일 윗면 14mm 아래', 'tiny');
      h += T(130, 400, '표준궤간 1,435mm', 'dv-big') + T(130, 420, '양쪽 레일 안쪽 간 가장 짧은 거리', 'dv-t');
    } else {
      h += AR(430, 470, 430, 540, '#ffcf5a') + T(440, 532, 'W(중력)', 'dv-k');
      h += AR(430, 470, 560, 470, '#ff7b93') + T(566, 474, 'F(원심력)', 'dv-t');
      h += T(130, 386, `설정캔트 C₁ = ${r2(c1, 1)} mm`, 'dv-big');
      h += T(130, 404, `V=${v.V}km/h · r=${v.r}m · 부족캔트 C₂=${v.C2}mm`, 'dv-t');
      h += c1 > 160 ? T(600, 386, '⚠ 자갈도상 최대 160mm 초과', 'dv-warn') : c1 < 0 ? T(600, 386, '캔트 불필요 → 0', 'dv-ok') : '';
      h += T(640, 690, '(기울기 과장 표시)', 'tiny', 'end');
    }
    return h;
  },
  curve(S) {
    const v = S.vals.slack; const s = Math.max(0, 2400 / v.r - v.Sp); const th = 28 * Math.PI / 180;
    const arc = (r, st) => { const x1 = 430 - r * Math.sin(th), y1 = 1000 - r * Math.cos(th), x2 = 430 + r * Math.sin(th); return `<path d="M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y1}" style="fill:none;${st}"/>`; };
    const sh = v.r <= 300 ? Math.min(s, 30) * 0.7 : 0;
    let h = arc(600, 'stroke:#d6e4f0;stroke-width:3') + arc(560, 'stroke:#4a525c;stroke-width:1;stroke-dasharray:6 5') + arc(560 - sh, 'stroke:#d6e4f0;stroke-width:3');
    h += `<g transform="translate(430 452)"><rect x="-80" y="-16" width="160" height="62" rx="6" class="dv-fill"/><line x1="-56" y1="-22" x2="-56" y2="52" stroke="#ffcf5a" stroke-width="2"/><line x1="56" y1="-22" x2="56" y2="52" stroke="#ffcf5a" stroke-width="2"/></g>`;
    h += T(430, 408, '바깥 레일(기준)', 'tiny', 'middle') + T(430, 556 + sh, '안쪽 레일 → 곡선 중심 쪽으로 확대', 'tiny', 'middle');
    h += T(130, 386, `슬랙 S = ${r2(s, 1)} mm`, 'dv-big') + T(130, 404, `곡선 반지름 r = ${v.r} m · 조정값 S′ = ${v.Sp} mm`, 'dv-t');
    h += v.r > 300 ? T(560, 386, 'r > 300m → 슬랙 대상 아님', 'dv-ok') : s > 30 ? T(560, 386, '⚠ 최대 30mm 이하', 'dv-warn') : T(560, 386, 'r ≤ 300m → 30mm 이하로 설치', 'dv-ok');
    h += T(430, 690, '곡선 중심 ↓ (평면도, 슬랙 과장 표시)', 'tiny', 'middle');
    return h;
  },
  slope(S) {
    const i = S.topic && S.topic.id === 'resist' ? S.vals.eg.i : S.vals.gr.i; const ang = Math.atan(i / 1000 * 10);
    const x0 = 150, x1 = 720, yb = 660, rise = (x1 - x0) * Math.tan(ang);
    const yl = i >= 0 ? yb : yb + rise, yr = i >= 0 ? yb - rise : yb;
    let h = `<path d="M${x0} ${yb} L${x1} ${yb} L${x1} ${Math.min(yr, yb)} L${x0} ${Math.min(yl, yb)} Z" class="dv-fill2"/>`;
    h += `<line x1="${x0}" y1="${yl}" x2="${x1}" y2="${yr}" stroke="#d6e4f0" stroke-width="2.5"/><line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" class="dv-line" stroke-dasharray="5 4"/>`;
    const mx = 435, my = (yl + yr) / 2, deg = -Math.atan2(yl - yr, x1 - x0) * 180 / Math.PI;
    h += `<g transform="translate(${mx} ${my}) rotate(${deg})"><rect x="-90" y="-72" width="180" height="62" rx="10" class="dv-fill"/><circle cx="-55" cy="-8" r="10" class="xw"/><circle cx="55" cy="-8" r="10" class="xw"/>${T(0, -36, '열차 W', 'dv-k', 'middle')}
      ${AR(i >= 0 ? -10 : 10, -86, i >= 0 ? -150 : 150, -86, '#ff7b93')}</g>`;
    h += AR(mx, my - 40, mx, my + 20, '#ffcf5a');
    h += T(x1 - 6, Math.min(yr, yb) - 10, `${i}‰`, 'dv-k', 'end');
    h += T(130, 386, `기울기저항 gr = 9.8 × ${i} = ${r2(9.8 * i, 1)} N/t`, 'dv-big');
    h += T(130, 404, i >= 0 ? '오르막: 진행을 방해하는 감속력 (분홍 화살표)' : '내리막: 진행 방향으로 작용하는 가속력', 'dv-t');
    if (S.topic && S.topic.id === 'resist') { const e = S.vals.eg; h += T(130, 420, `보정기울기 eg = ${e.i} + 700/${e.r} = ${r2(e.i + 700 / e.r, 2)}`, 'dv-t'); }
    h += Math.abs(i) > 35 ? T(560, 386, '⚠ 최대 35‰ 초과', 'dv-warn') : '';
    h += T(720, 690, '(기울기 과장 표시)', 'tiny', 'end');
    return h;
  },
  brakeG(S) {
    const v = S.vals.sb; const s1 = v.v * v.t / 3.6, s2 = v.v * v.v / (7.2 * v.a), sb = s1 + s2;
    const X0 = 170, X1 = 720, Y0 = 650, Y1 = 440; const mx = Math.max(150, sb * 1.12); const sx = (X1 - X0) / mx, sy = (Y0 - Y1) / 150;
    const yv = Y0 - v.v * sy; let pts = `M${X0} ${yv} L${X0 + s1 * sx} ${yv}`;
    for (let k = 1; k <= 40; k++) { const s = s2 * k / 40; pts += ` L${X0 + (s1 + s) * sx} ${Y0 - v.v * Math.sqrt(Math.max(0, 1 - s / s2)) * sy}`; }
    let h = `<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" class="dv-line"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1 - 10}" class="dv-line"/>`;
    h += `<rect x="${X0}" y="${yv}" width="${s1 * sx}" height="${Y0 - yv}" style="fill:rgba(255,123,147,.10);stroke:#ff7b93;stroke-width:1"/>`;
    h += `<path d="${pts} L${X0 + sb * sx} ${Y0} L${X0 + s1 * sx} ${Y0} L${X0 + s1 * sx} ${yv}" style="fill:rgba(124,200,255,.07);stroke:none"/>`;
    h += `<path d="${pts}" style="fill:none;stroke:#7cc8ff;stroke-width:2"/>`;
    h += T(X0 + s1 * sx / 2, Y0 + 16, `s₁ ${r2(s1, 0)}m`, 'tiny', 'middle') + T(X0 + (s1 + s2 / 2) * sx, Y0 + 16, `s₂ ${r2(s2, 0)}m`, 'tiny', 'middle');
    h += T(X0 - 6, yv + 4, `${v.v}`, 'tiny', 'end') + T(X0 - 6, Y1 - 12, 'km/h', 'tiny', 'end') + T(X1, Y0 + 32, '거리(m) →', 'tiny', 'end');
    h += `<line x1="${X0 + sb * sx}" y1="${Y0}" x2="${X0 + sb * sx}" y2="${Y1 + 20}" stroke="#ffcf5a" stroke-dasharray="4 3"/>` + T(X0 + sb * sx, Y1 + 14, 'STOP', 'dv-k', 'middle');
    h += T(130, 386, `제동거리 sb = ${r2(sb, 1)} m`, 'dv-big');
    h += T(130, 404, `공주(분홍) ${r2(s1, 1)}m + 실제동(청색) ${r2(s2, 1)}m · 감속도 ${v.a}km/h/s`, 'dv-t');
    return h;
  },
  adhesion(S) {
    const derail = S.topic && S.topic.mode2 === 'derail', three = S.topic && S.topic.id === 'three';
    const cx = 420, cy = 540, r = 100, yr = 644;
    let h = `<rect x="150" y="${yr}" width="590" height="16" class="dv-fill"/><rect x="150" y="${yr + 16}" width="590" height="14" class="dv-fill2"/>`;
    h += `<g transform="translate(${cx} ${cy})"><g id="dyn-wheel"><circle r="${r}" class="xw"/><circle r="20" class="dv-fill"/><path d="M0 -${r - 8}V${r - 8}M-${r - 8} 0H${r - 8}M-66 -66L66 66M-66 66L66 -66" class="xw-s"/></g></g>`;
    if (derail) {
      const d = S.vals.derail; const De = d.Q / d.P; const bad = De >= 0.8;
      h += `<path d="M${cx + r - 6} ${yr - 30} q 22 10 14 34" style="fill:none;stroke:#ff7b93;stroke-width:3"/>` + T(cx + r + 20, yr - 34, '플랜지', 'tiny');
      h += AR(cx + r + 170, yr - 12, cx + r + 14, yr - 12, '#ff7b93') + T(cx + r + 60, yr - 22, `Q 횡압 ${d.Q}kN`, 'dv-k');
      h += AR(cx, cy - r - 50, cx, cy - r + 6, '#ffcf5a') + T(cx + 10, cy - r - 36, `P 윤중 ${d.P}kN`, 'dv-k');
      h += T(130, 386, `탈선계수 De = Q/P = ${r2(De, 3)}`, 'dv-big') + T(130, 406, bad ? '⚠ 0.8 이상: 탈선 위험!' : '0.8 미만: 안전 범위', bad ? 'dv-warn' : 'dv-ok');
      return h;
    }
    const a = S.vals.adh, tr = S.vals.trac; const Fa = a.mu * a.Wa; const F = 2 * tr.T * tr.Gr * tr.N * tr.eta / tr.D / 1000 / 4;
    h += AR(cx, cy - 10, cx, yr - 8, '#ffcf5a') + T(cx - 14, cy + 50, `Wa ${a.Wa}kN`, 'dv-k', 'end');
    if (three) {
      h += AR(cx + 20, yr + 8, cx + 220, yr + 8, '#7cc8ff') + T(cx + 230, yr + 12, '견인력 F', 'dv-k');
      h += AR(cx - 20, yr - 36, cx - 220, yr - 36, '#ff7b93') + T(cx - 230, yr - 32, '열차저항 R', 'dv-k', 'end');
      h += AR(cx - 20, yr + 8, cx - 220, yr + 8, '#ff5d5d') + T(cx - 230, yr + 12, '제동력 B', 'dv-k', 'end');
      h += T(130, 386, '운전이론 기본 3요소', 'dv-big') + T(130, 404, '견인력 · 열차저항 · 제동력', 'dv-t');
      return h;
    }
    const braking = S.mode === 'brake' || S.mode === 'emg';
    const len = clampD(F / Math.max(Fa, 1) * 150, 20, 260), lim = 150;
    h += `<line x1="${cx + lim}" y1="${yr - 40}" x2="${cx + lim}" y2="${yr + 30}" stroke="#5fd38d" stroke-dasharray="5 4"/>` + T(cx + lim + 6, yr - 44, `점착 한계 ${r2(Fa, 1)}kN`, 'dv-ok');
    h += braking ? AR(cx, yr + 6, cx - len, yr + 6, '#ff5d5d') + T(cx - len, yr - 8, '제동력', 'dv-k')
      : AR(cx, yr + 6, cx + len, yr + 6, '#7cc8ff') + T(cx + 16, yr + 26, `1축 견인력 ≈ ${r2(F, 1)}kN →`, 'dv-k');
    const slip = F > Fa;
    h += T(130, 386, `Fa = μ·Wa = ${a.mu} × ${a.Wa} = ${r2(Fa, 1)} kN`, 'dv-big');
    h += T(130, 404, slip ? (braking ? '⚠ 제동력 > 점착력 → 활주(Skid)!' : '⚠ 견인력 > 점착력 → 공전(Slip)!') : '점착 유지: Fa ≥ F', slip ? 'dv-warn' : 'dv-ok');
    h += T(130, 420, '(견인력은 「견인력」 계산기 값을 4축으로 나눈 값)', 'tiny');
    return h;
  },
  gear(S) {
    const g = S.vals.gear; const Gr = g.ZB / g.ZA; const rp = 18, rg = clampD(rp * Gr, 40, 110), cx = 575, cy = 540, rw = rg + 26;
    const px = cx - rg - rp;
    let h = `<circle cx="${cx}" cy="${cy}" r="${rw}" class="xw"/>`;
    h += `<rect x="150" y="${cy + rw + 2}" width="590" height="10" class="dv-fill"/>`;
    h += `<g transform="translate(${cx} ${cy})"><g id="dyn-gear"><circle r="${rg}" style="fill:#000;stroke:#ffcf5a;stroke-width:2;stroke-dasharray:5 4"/><circle r="8" fill="#ffcf5a"/><line x1="0" y1="0" x2="${rg - 10}" y2="0" stroke="#ffcf5a" stroke-width="1.5"/></g></g>`;
    h += `<g transform="translate(${px} ${cy})"><g id="dyn-pinion"><circle r="${rp}" style="fill:#000;stroke:#7cc8ff;stroke-width:2;stroke-dasharray:4 3"/><line x1="0" y1="0" x2="${rp - 4}" y2="0" stroke="#7cc8ff" stroke-width="1.5"/></g></g>`;
    h += `<rect x="${px - 90}" y="${cy - 30}" width="70" height="60" class="dv-fill"/>` + T(px - 55, cy + 5, 'TM', 'dv-k', 'middle');
    h += T(px - 55, cy - 40, `피니언 Z_A=${g.ZA}`, 'tiny', 'middle') + T(cx, cy - rg - 10, `대치차 Z_B=${g.ZB}`, 'tiny', 'middle') + T(cx + rw + 6, cy + rw - 6, '동륜 D', 'tiny');
    const t = S.vals.trac;
    h += T(130, 386, `감속비 Gr = ${g.ZB}/${g.ZA} = ${r2(Gr, 2)}`, 'dv-big');
    h += T(130, 404, `견인력 F = 2·T·Gr·N·η/D = ${r2(2 * t.T * t.Gr * t.N * t.eta / t.D / 1000, 1)} kN`, 'dv-t');
    return h;
  },
  circuit(S) {
    const occ = S.occ; const y1 = 580, y2 = 640;
    let h = `<line x1="140" y1="${y1}" x2="740" y2="${y1}" stroke="#d6e4f0" stroke-width="3"/><line x1="140" y1="${y2}" x2="740" y2="${y2}" stroke="#d6e4f0" stroke-width="3"/>`;
    [300, 700].forEach(x => (h += `<rect x="${x - 3}" y="${y1 - 10}" width="6" height="20" fill="#ffa64d"/><rect x="${x - 3}" y="${y2 - 10}" width="6" height="20" fill="#ffa64d"/>`));
    h += T(500, y1 - 16, '폐색구간 (궤도회로)', 'tiny', 'middle') + T(300, y2 + 26, '절연이음매', 'tiny', 'middle');
    h += `<rect x="640" y="${y2 + 30}" width="70" height="26" class="dv-fill"/>` + T(675, y2 + 48, '궤도전원', 'tiny', 'middle');
    h += `<rect x="330" y="${y2 + 30}" width="90" height="26" class="dv-fill" style="stroke:${occ ? '#ff5d5d' : '#5fd38d'}"/>` + T(375, y2 + 48, occ ? 'TR 무여자' : 'TR 여자', 'tiny', 'middle');
    h += `<path d="M675 ${y2 + 30} V${y2}" class="flow elec ${occ ? 'off' : ''}"/><path d="M690 ${y2 + 30} V${y1 + 6}" class="flow elec"/>`;
    h += `<path d="M360 ${y2 + 30} V${y2}" class="flow elec ${occ ? 'off' : ''}"/><path d="M390 ${y2 + 30} V${y1 + 6}" class="flow elec ${occ ? 'off' : ''}"/>`;
    h += `<line x1="230" y1="${y1}" x2="230" y2="500" stroke="#8a97a6" stroke-width="2"/><rect x="212" y="450" width="36" height="60" rx="8" class="dv-fill"/>`;
    h += `<circle cx="230" cy="468" r="10" fill="${occ ? '#ff5d5d' : '#1a0a0a'}"/><circle cx="230" cy="492" r="10" fill="${occ ? '#0a1a10' : '#5fd38d'}"/>`;
    h += T(256, 472, occ ? 'R 정지' : '', 'dv-warn') + T(256, 496, occ ? '' : 'G 진행', 'dv-ok');
    if (occ) {
      h += `<rect x="440" y="${y1 - 26}" width="190" height="${y2 - y1 + 52}" rx="10" class="dv-fill" style="fill:rgba(124,200,255,.04)"/>`;
      [480, 590].forEach(x => (h += `<line x1="${x}" y1="${y1 - 8}" x2="${x}" y2="${y2 + 8}" stroke="#ffcf5a" stroke-width="3"/>`));
      h += `<path d="M690 ${y1} H590 V${y2} H690" class="flow elec"/>` + T(535, y1 - 34, '차축이 레일을 단락', 'dv-k', 'middle');
    } else h += `<path d="M690 ${y1} H390 M390 ${y2} H690" class="flow elec"/>`;
    h += T(130, 386, occ ? '열차 있음 → 궤도계전기 무여자 → 정지(R)' : '열차 없음 → 궤도계전기 여자 → 진행(G)', occ ? 'dv-warn' : 'dv-ok');
    return h;
  },
};
