/* =========================================================
   EMU CODEX 장면 6 — 전차선로 설비 (도시철도 시스템 일반 7.2 전차선로)
   S.ocsT 가선·조가방식 · S.brk 가동브래킷 I/O형 · S.rb T-bar/R-bar
   S.geo 높이·편위·곡선·기울기·가고·건널선 · S.sec 구분장치·절연구간
   ========================================================= */
(() => {
/* ---------- 조작 버튼 정의 (app.js가 ov-키-값 으로 처리) ---------- */
window.OVCTL = {
  ocsT: { scene: 'ocstype', label: '조가 방식', def: 'simple', opts: [['direct', '직접'], ['simple', '심플'], ['heavy', '헤비심플'], ['compound', '콤파운드'], ['tbar', 'T-bar'], ['rbar', 'R-bar'], ['third', '제3궤조']] },
  brk: { scene: 'bracket', label: '가동브래킷', def: 'I', opts: [['I', 'I형 (In)'], ['O', 'O형 (Out)']] },
  rb: { scene: 'rigidbar', label: '강체 가선', def: 'tbar', opts: [['tbar', 'T-bar (직류)'], ['rbar', 'R-bar (교류)']] },
  geo: { scene: 'ocsgeo', label: '보기', def: 'height', opts: [['height', '높이'], ['stagger', '편위'], ['curve', '곡선'], ['grade', '기울기'], ['enc', '가고'], ['cross', '건널선']] },
  sec: { scene: 'ocssec', label: '구분장치', def: 'as', opts: [['as', '에어섹션'], ['aj', '에어조인트'], ['aa', '교교 22m'], ['ad', '교직 66m'], ['dbl', '이중절연']] },
};
const V = (S, k) => S[k] || OVCTL[k].def;

const C = { y: '#ffcf5a', g: '#5fd38d', r: '#ff4d4d', b: '#7cc8ff', p: '#b08cff', o: '#ffa64d', w: '#e9eef3', d: '#5b636b' };
const st = (c, w = 1.6, x = '') => `style="fill:none;stroke:${c};stroke-width:${w}${x ? ';' + x : ''}"`;
const L = (x1, y1, x2, y2, c, w, x) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(c, w, x)}/>`;
const P = (d, c, w, x) => `<path d="${d}" ${st(c, w, x)}/>`;
const R = (x, y, w, h, c, f = 'none', x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${f};stroke:${c};stroke-width:1.4${x2 ? ';' + x2 : ''}"/>`;
const INS = (x, y, n = 4, horiz = false) => { let s = ''; for (let i = 0; i < n; i++) s += horiz ? `<ellipse cx="${x + i * 7}" cy="${y}" rx="2.6" ry="7" ${st('#c9a24a', 1.3)}/>` : `<ellipse cx="${x}" cy="${y + i * 7}" rx="7" ry="2.6" ${st('#c9a24a', 1.3)}/>`; return s; };
const DIM = (x1, y1, x2, y2, t, side = 1, c = '#8a939b') => { const v = x1 === x2; const tk = v ? `M${x1 - 6} ${y1} H${x1 + 6} M${x2 - 6} ${y2} H${x2 + 6}` : `M${x1} ${y1 - 6} V${y1 + 6} M${x2} ${y2 - 6} V${y2 + 6}`;
  return P(`M${x1} ${y1} L${x2} ${y2} ${tk}`, c, 1) + (v ? T(x1 + 10 * side, (y1 + y2) / 2 + 4, t, 'tiny', side > 0 ? 'start' : 'end') : T((x1 + x2) / 2, y1 - 8 * side, t, 'tiny', 'middle')); };
const NOTE = (x, y, w, lines, title) => { let s = R(x, y, w, 30 + lines.length * 22, '#2a2e33', 'rgba(0,0,0,.7)'); if (title) s += T(x + 14, y + 22, title, 'lbl b'); lines.forEach((l, i) => s += T(x + 14, y + (title ? 48 : 24) + i * 22, l, 'tiny')); return s; };
const GROUND = (x0, x1, y) => `<line class="rail" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>` + `<line class="sleeper-l" x1="${x0}" y1="${y + 8}" x2="${x1}" y2="${y + 8}"/>`;
const POLE = (x, top, bot, id, part = 'pole') => PART(id, part, `<rect class="pole" x="${x - 6}" y="${top}" width="12" height="${bot - top}"/>`);
const TUN = (x0, x1, y) => `<path d="M${x0} ${y} H${x1}" ${st('#5b636b', 3)}/>` + Array.from({ length: Math.floor((x1 - x0) / 26) }, (_, i) => L(x0 + i * 26, y - 10, x0 + i * 26 + 10, y, '#3a3f45', 1)).join('');

/* =========================================================
   1. 가선 · 조가 방식
   ========================================================= */
const TYPES = {
  direct: ['직접 조가식', '조가선 없이 전차선을 지지점에 바로 매다는 방식', ['저속 주행하는 역 구내 측선 · 노면전차', '구조가 간단하지만 경간 중앙이 처져 고속에 부적합']],
  simple: ['심플 커티너리', '조가선 + 행거·드로퍼 + 전차선 2조 구성', ['커티너리 조가의 가장 기본 · 대표 방식', '약 110km/h 중속도용 (차량기지 · 측선 · 건널선)', '드로퍼 간격·장력을 보완해 300km/h 이상에도 사용']],
  heavy: ['헤비 심플 커티너리', '심플 커티너리의 장력과 전선 단면적을 크게 한 것', ['우리나라 본선 · 부본선의 표준 방식', '직류 지상 구간도 헤비 심플 커티너리', '(이행 구간은 트윈 심플 커티너리)']],
  compound: ['콤파운드 커티너리', '조가선과 전차선 사이에 보조 조가선을 넣은 3조 구성', ['전차선 높이가 더 고르고 집전 성능이 좋음', '부산 지하철 지하 구간에 사용']],
  tbar: ['강체 조가식 · T-bar', '터널 천장 애자에 알루미늄 T-bar를 달고 아래에 전차선 고정', ['직류 1,500V 지하철 (서울 등 5개 광역 도시철도)', 'T-bar가 급전선을 겸함 · 단선 위험 없음', '터널 높이를 낮출 수 있음']],
  rbar: ['강체 조가식 · R-bar', '전차선을 R자형 알루미늄 bar에 끼워 넣는 방식', ['교류 25kV 지하 구간 (과천선 · 분당선 · 신분당선)', '지지 간격 10m (T-bar의 2배)', '가선 도르래로 자동 가선 → 공기 · 예산 절감']],
  third: ['제3궤조식', '주행 레일 옆 제3레일에서 집전, 귀선은 주행 레일', ['가공 설비가 없어 터널 단면적을 줄일 수 있음', '우리나라는 DC 750V 사용 (경전철 등)', '사람이 접근하는 곳은 감전 위험 → 방호커버']],
};
function catSide(t, x0, x1, y0) {
  // 측면: 지지점 3개
  let h = ''; const xs = [x0, (x0 + x1) / 2, x1], cw = y0 + 190, sag = 70;
  const rig = t === 'tbar' || t === 'rbar';
  if (t === 'third') {
    h += GROUND(x0 - 40, x1 + 40, cw + 150);
    h += PART('third', 'third', R(x0 - 40, cw + 132, x1 - x0 + 80, 8, C.y, 'rgba(255,207,90,.18)') + Array.from({ length: 9 }, (_, i) => R(x0 - 20 + i * ((x1 - x0 + 40) / 8), cw + 140, 10, 10, '#c9a24a')).join(''));
    h += T(x1 + 30, cw + 186, '제3레일 (DC 750V) · 절연 지지대', 'lbl', 'end');
    h += car311(x0 + 120, cw + 150 - 196, 560, 140, 'Mp', { id: 'car-3r', uf: false });
    h += PART('shoe', 'third', R(x0 + 230, cw + 124, 40, 8, C.o, 'rgba(255,166,77,.3)')) + LEAD(x0 + 250, cw + 200, x0 + 250, cw + 132) + T(x0 + 256, cw + 214, '집전화 (Collector shoe)', 'tiny');
    return h;
  }
  h += GROUND(x0 - 40, x1 + 40, cw + 300);
  if (rig) {
    h += TUN(x0 - 40, x1 + 40, y0 + 70) + T(x0 - 30, y0 + 58, '터널 천장', 'tiny dim');
    const n = t === 'tbar' ? 8 : 4, cy = cw - 30;
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; h += PART('rs' + i, t === 'tbar' ? 'hasu' : 'rbrk', L(x, y0 + 70, x, cy - 30, '#8a939b', 2) + INS(x, cy - 30, 3)); }
    h += PART('bar', 'rigid', R(x0 - 40, cy - 8, x1 - x0 + 80, 16, C.y, 'rgba(255,207,90,.15)'));
    h += PART('cw', 'cat', L(x0 - 40, cy + 12, x1 + 40, cy + 12, C.b, 2.2));
    h += T(x1 - 10, cy + 40, t === 'tbar' ? 'T-bar (알루미늄 합금 · 급전선 겸용)' : 'R-bar (알루미늄 합금)', 'lbl', 'end');
    h += DIM(x0, cy + 70, x0 + (x1 - x0) / n, cy + 70, t === 'tbar' ? '5m' : '10m', 1) + T(x0 + (x1 - x0) / n + 10, cy + 74, t === 'tbar' ? '애자지지금구 간격' : 'R-bar 브래킷 간격', 'tiny dim');
    const top = cw + 300 - 196; h += car311(x0 + 120, top, 560, 140, 'Mp', { id: 'car-rg', uf: false });
    const pan = PAN(x0 + 260, top, cy + 13, 'panx'); h += pan.s;
    return h;
  }
  xs.forEach((x, i) => h += POLE(x, y0 + 20, cw + 300, 'pl' + i) + L(x, y0 + 60, x + 0, y0 + 60, '#8a939b', 1));
  const msgY = y0 + 60;
  if (t === 'direct') {
    h += PART('cw', 'cat', P(`M${x0} ${cw - 60} Q${(x0 + xs[1]) / 2} ${cw + 10} ${xs[1]} ${cw - 60} Q${(xs[1] + x1) / 2} ${cw + 10} ${x1} ${cw - 60}`, C.b, 2.2));
    xs.forEach(x => h += INS(x, cw - 90, 3));
    h += T(xs[1] + 20, cw + 10, '전차선이 경간 가운데서 처짐 (이도)', 'tiny yel');
  } else {
    const w = t === 'heavy' ? 3.2 : 1.8;
    h += PART('msg', 'msg', P(`M${x0} ${msgY} Q${(x0 + xs[1]) / 2} ${msgY + sag * 2} ${xs[1]} ${msgY} Q${(xs[1] + x1) / 2} ${msgY + sag * 2} ${x1} ${msgY}`, C.w, w));
    xs.forEach(x => h += INS(x, msgY - 26, 3));
    let aux = '';
    if (t === 'compound') {
      const ay = msgY + 60; aux = P(`M${x0} ${ay} Q${(x0 + xs[1]) / 2} ${ay + 40} ${xs[1]} ${ay} Q${(xs[1] + x1) / 2} ${ay + 40} ${x1} ${ay}`, C.p, 1.8);
      h += PART('aux', 'msg', aux) + T(x0 + 60, ay + 36, '보조 조가선', 'tiny', 'start', `style="fill:${C.p}"`);
    }
    let dr = '';
    [[x0, xs[1]], [xs[1], x1]].forEach(([a, b]) => { for (let k = 1; k < 8; k++) { const x = a + (b - a) * k / 8, u = k / 8; const top = t === 'compound' ? msgY + 60 + 80 * u * (1 - u) : msgY + 4 * sag * u * (1 - u); dr += `M${x} ${top} V${cw}`; } });
    h += PART('dropper', 'dropper', P(dr, '#8a939b', 1));
    if (t === 'compound') { let d2 = ''; [[x0, xs[1]], [xs[1], x1]].forEach(([a, b]) => { for (let k = 1; k < 4; k++) { const x = a + (b - a) * k / 4, u = k / 4; d2 += `M${x} ${msgY + 4 * sag * u * (1 - u)} V${msgY + 60 + 80 * u * (1 - u)}`; } }); h += P(d2, '#8a939b', 1); }
    h += PART('cw', 'cat', L(x0 - 40, cw, x1 + 40, cw, C.b, w + 0.4));
    h += T(x0 + 60, msgY + 70 + (t === 'compound' ? -10 : 0), t === 'heavy' ? '조가선 (굵게 · 장력↑)' : '조가선', 'lbl');
    h += T(x1 - 220, cw - 12, '행거 · 드로퍼', 'tiny dim') + T(x1 - 220, cw + 22, t === 'heavy' ? '전차선 (단면적↑)' : '전차선', 'lbl');
  }
  const top = cw + 300 - 196; h += car311(x0 + 120, top, 560, 140, 'Mp', { id: 'car-ct', uf: false });
  const px = x0 + 260, u = (px - x0) / (xs[1] - x0), wy = t === 'direct' ? cw - 60 + 140 * u * (1 - u) : cw + 1;
  const pan = PAN(px, top, wy, 'panx'); h += pan.s;
  return h;
}
function tree(t, x, y) {
  const on = k => k === t || (k === 'cat' && ['simple', 'heavy', 'compound'].includes(t)) || (k === 'rig' && ['tbar', 'rbar'].includes(t));
  const node = (k, tx, ty, s) => (on(k) ? R(tx - 8, ty - 17, s.length * 13 + 16, 24, C.y, 'rgba(255,207,90,.15)') : '') + T(tx, ty, s, on(k) ? 'tiny yel' : 'tiny');
  let h = T(x, y, '가공 전차선 조가방식 (교재 그림 7-9)', 'lbl b');
  h += P(`M${x + 10} ${y + 30} V${y + 150} M${x + 10} ${y + 30} H${x + 30} M${x + 10} ${y + 90} H${x + 30} M${x + 10} ${y + 150} H${x + 30} M${x + 160} ${y + 68} V${y + 130} M${x + 150} ${y + 90} H${x + 170} M${x + 160} ${y + 68} H${x + 176} M${x + 160} ${y + 112} H${x + 176} M${x + 160} ${y + 130} H${x + 176}`, '#3a3f45', 1);
  h += node('direct', x + 38, y + 36, '직접 조가식');
  h += node('cat', x + 38, y + 96, '커티너리');
  h += node('simple', x + 186, y + 74, '심플') + node('heavy', x + 250, y + 74, '헤비심플') + node('compound', x + 186, y + 118, '콤파운드') + T(x + 296, y + 118, '· 사조식', 'tiny dim');
  h += node('rig', x + 38, y + 156, '강체 조가식') + node('tbar', x + 186, y + 156, 'T-bar') + node('rbar', x + 260, y + 156, 'R-bar');
  h += T(x, y + 200, '가선 방식: 가공식(단선 · 복선) · 강체식 · 제3궤조식', 'tiny dim');
  h += (t === 'third' ? R(x - 8, y + 210, 150, 24, C.y, 'rgba(255,207,90,.15)') : '') + T(x, y + 228, '제3궤조식 (DC 750V)', t === 'third' ? 'tiny yel' : 'tiny dim');
  return h;
}
SC.ocstype = {
  cams: { side: [540, 370, 1150] },
  sigx: S => V(S, 'ocsT'),
  build(S) {
    const t = V(S, 'ocsT'), d = TYPES[t];
    let h = T(40, 36, `가선 · 조가 방식 — ${d[0]}`, 'ttl') + `<line class="sep" x1="1020" y1="50" x2="1020" y2="730"/>`;
    h += catSide(t, 110, 930, 80);
    h += tree(t, 1060, 90);
    h += NOTE(1050, 380, 520, d[2], d[0]) + T(1064, 370, d[1], 'tiny yel');
    h += T(1060, 660, '지상: 헤비 심플 커티너리 · 측선/기지: 심플', 'tiny dim') + T(1060, 684, '지하: 강체(T-bar 직류, R-bar 교류) · 부산 지하: 콤파운드', 'tiny dim');
    return h;
  },
};

/* =========================================================
   2. 가동브래킷 I형 · O형 (곡선로)
   ========================================================= */
function cantilever(type, x0, y0) {
  // 정면 단면 (곡선 바깥쪽 = 오른쪽) · 교재 그림 7-13 형태
  const I = type === 'I', trackC = x0 + 330;
  const poleX = I ? trackC + 250 : trackC - 250, s = I ? -1 : 1; // s: 전주 → 선로 방향
  const railY = y0 + 560, hU = y0 + 120, hL = y0 + 250, cwY = y0 + 300, cwX = trackC + 40, msgX = trackC + 12;
  let h = '';
  // 궤도 (캔트: 바깥쪽 높게) · 침목 · 도상
  h += P(`M${trackC - 110} ${railY + 22} L${trackC + 110} ${railY + 10} L${trackC + 140} ${railY + 40} L${trackC - 140} ${railY + 52} Z`, '#3a3f45', 1, 'fill:rgba(255,255,255,.03)');
  h += P(`M${trackC - 80} ${railY + 6} L${trackC + 80} ${railY - 4}`, '#5b636b', 7) + `<rect class="rail" x="${trackC - 46}" y="${railY - 10}" width="10" height="10"/><rect class="rail" x="${trackC + 36}" y="${railY - 15}" width="10" height="10"/>`;
  h += L(trackC, railY - 20, trackC, y0 + 70, '#3a3f45', 1, 'stroke-dasharray:6 6') + T(trackC, railY + 76, '궤도 중심', 'tiny dim', 'middle');
  h += T(x0 + 10, railY + 76, '← 곡선 안쪽', 'tiny dim') + T(x0 + 660, railY + 76, '곡선 바깥쪽 →', 'tiny dim', 'end');
  // 전주 (H형강주: 플랜지 2줄 + 웨브 · 기초)
  const pw = 14;
  h += PART('bpole', 'pole', R(poleX - pw, y0 + 50, pw * 2, railY + 20 - y0 - 50, '#8a939b', 'rgba(255,255,255,.03)') + L(poleX, y0 + 50, poleX, railY + 20, '#5b636b', 1) + R(poleX - 34, railY + 20, 68, 26, '#5b636b', 'rgba(255,255,255,.04)'));
  h += T(poleX, railY + 100, I ? '전주 · H형강주 (곡선 바깥쪽)' : '전주 · H형강주 (곡선 안쪽)', 'lbl', 'middle');
  // 힌지 금구 (상 · 하)
  const hx = poleX + s * pw;
  [hU, hL].forEach(y => h += PART('hinge' + y, 'bracket', R(hx + (s > 0 ? 0 : -16), y - 10, 16, 20, C.o, 'rgba(255,166,77,.15)') + `<circle cx="${hx + s * 8}" cy="${y}" r="4" ${st(C.o, 1.4)}/>`));
  h += T(hx + s * 34, hU - 34, '힌지 (회전)', 'tiny', 'middle');
  // 장간애자 (갓 8개 + 양끝 금구)
  const insL = (x, y) => { let r = L(x, y, x + s * 92, y, '#c9a24a', 2); for (let i = 0; i < 8; i++) r += `<ellipse cx="${x + s * (12 + i * 10)}" cy="${y}" rx="3" ry="${i % 2 ? 6 : 9}" ${st('#c9a24a', 1.3)}/>`; return r + R(x + s * 92 - (s > 0 ? 0 : 8), y - 5, 8, 10, '#c9a24a'); };
  h += PART('ins1', 'ins', insL(hx + s * 16, hU)) + PART('ins2', 'ins', insL(hx + s * 16, hL));
  h += T(hx + s * 62, hU - 14, '장간애자', 'tiny yel', 'middle') + T(hx + s * 62, hL - 14, '장간애자', 'tiny yel', 'middle');
  // 수평파이프 / 경사파이프
  const pS = hx + s * 112;                                      // 파이프 시작
  const jn = msgX + s * 40;                                     // 경사파이프가 수평파이프와 만나는 점
  const tip = I ? trackC - 120 : cwX + 120;                      // 브래킷 끝
  h += PART('hpipe', 'bracket', L(pS, hU, tip, hU, C.o, 5) + L(pS, hU, tip, hU, '#000', 1.5));
  h += T(I ? (tip + msgX) / 2 - 10 : (tip + jn) / 2 + 14, hU - 12, '수평 파이프', 'tiny', 'middle');
  h += PART('dpipe', 'bracket', L(pS, hL, jn, hU + 4, C.o, 5) + L(pS, hL, jn, hU + 4, '#000', 1.5));
  h += T(pS + (jn - pS) * 0.32 + s * 4, hL - (hL - hU) * 0.32 + 42, '경사 파이프', 'tiny', I ? 'start' : 'end');
  h += R(jn - 9, hU - 8, 18, 16, C.o, 'rgba(255,166,77,.25)') + T(jn, hU + 30, '연결금구', 'tiny dim', 'middle');
  // 조가선 지지금구 (새들) + 조가선
  h += PART('msup', 'bracket', P(`M${msgX - 16} ${hU - 4} V${hU - 20} Q${msgX} ${hU - 34} ${msgX + 16} ${hU - 20} V${hU - 4}`, C.o, 2));
  h += `<circle cx="${msgX}" cy="${hU - 22}" r="6" ${st(C.w, 2.2)}/>` + T(msgX, hU - 42, '조가선 · 지지금구', 'tiny', 'middle');
  // 드로퍼
  h += L(msgX, hU - 16, cwX, cwY - 8, '#8a939b', 1.2, 'stroke-dasharray:3 3') + T(msgX - 8, (hU + cwY) / 2 + 20, '드로퍼', 'tiny dim', 'end');
  // 곡선당김 지지 파이프 (경사파이프 → 바깥쪽) + 곡선당김금구 (→ 전차선)
  const regY = hL + 26;
  const fx = pS + (jn - pS) * 0.22, fy = hL - (hL - hU) * 0.22;
  const regFrom = I ? fx : cwX + 20;
  const regTo = I ? cwX + 80 : cwX + 110;
  h += PART('stay', 'bracket', I ? L(fx, fy, fx, regY, C.o, 3) : L(tip - 6, hU, tip - 6, regY, C.o, 3));     // 곡선당김 지지 파이프를 매다는 지지
  h += PART('regp', 'steady', L(Math.min(regFrom, regTo), regY, Math.max(regFrom, regTo), regY, C.o, 3)) + T(I ? Math.max(regFrom, regTo) + 10 : tip + 6, regY + 4, '곡선당김 지지 파이프', 'tiny');
  const armBase = I ? regTo : regTo - 10;
  h += PART('steadyIO', 'steady', L(armBase, regY + 2, cwX + 6, cwY - 6, C.y, 4) + R(cwX - 6, cwY - 12, 18, 10, C.y, 'rgba(255,207,90,.3)'));
  h += T(armBase + 6, regY + 34, '곡선당김금구', 'tiny yel');
  h += `<circle cx="${cwX}" cy="${cwY}" r="6" style="fill:${C.b};stroke:${C.b}"/>` + T(cwX - 12, cwY + 22, '전차선 · 클램프', 'tiny', 'end');
  // 힘 방향: 항상 곡선 바깥쪽(오른쪽)
  h += P(`M${cwX + 14} ${cwY + 34} H${cwX + 84} M${cwX + 74} ${cwY + 26} L${cwX + 84} ${cwY + 34} L${cwX + 74} ${cwY + 42}`, C.r, 2.2) + T(cwX + 92, cwY + 38, I ? '전주 쪽으로 당김' : '전주 반대쪽으로 밀어 냄', 'tiny', 'start', `style="fill:${C.r}"`);
  h += DIM(trackC, cwY + 70, cwX, cwY + 70, '', 1) + T(cwX + 8, cwY + 92, '편위 200mm (과장)', 'tiny');
  const dx = I ? x0 + 30 : x0 + 700, ds = I ? 1 : -1;
  h += DIM(dx, cwY, dx, railY - 8, '전차선 높이 5,200mm', ds) + DIM(dx, hU - 22, dx, cwY, '가고 960', ds);
  return h;
}
SC.bracket = {
  cams: { front: [500, 390, 1280], top: [1280, 420, 760] },
  sigx: S => V(S, 'brk'),
  build(S) {
    const t = V(S, 'brk');
    let h = T(40, 36, `가동브래킷 ${t}형 (${t === 'I' ? 'In' : 'Out'} Type) — 곡선로 정면`, 'ttl') + `<line class="sep" x1="960" y1="50" x2="960" y2="730"/>`;
    h += cantilever(t, 60, 60);
    // 오른쪽: 위에서 본 곡선 (전주 위치 · 당김 방향)
    const cx = 1270, cy = 800, Rr = 520; h += T(990, 36, '위에서 본 곡선로', 'ttl');
    const arc = (r, a0, a1) => { let d = ''; for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; d += (i ? ' L' : 'M') + (cx + r * Math.sin(a)).toFixed(1) + ' ' + (cy - r * Math.cos(a)).toFixed(1); } return d; };
    h += P(arc(Rr - 18, -0.5, 0.5), '#5b636b', 2) + P(arc(Rr + 18, -0.5, 0.5), '#5b636b', 2) + P(arc(Rr, -0.5, 0.5), '#3a3f45', 1, 'stroke-dasharray:5 6');
    // 전차선: 지지점마다 바깥쪽(위) 편위, 경간은 현(직선)
    const sup = [-0.4, -0.2, 0, 0.2, 0.4]; const pt = (a, r) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    let cw = ''; sup.forEach((a, i) => { const [x, y] = pt(a, Rr + 34); cw += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); });
    h += PART('cwtop', 'cat', P(cw, C.b, 2.2));
    sup.forEach((a, i) => {
      const pr = t === 'I' ? Rr + 110 : Rr - 110; const [px, py] = pt(a, pr), [wx, wy] = pt(a, Rr + 34);
      h += `<rect x="${px - 7}" y="${py - 7}" width="14" height="14" style="fill:#2a2e33;stroke:#8a939b"/>` + L(px, py, wx, wy, C.o, 2);
      const [ax, ay] = pt(a, Rr + 34 + 40); h += P(`M${wx} ${wy} L${ax} ${ay}`, C.r, 1.6);
      if (i === 2) h += T(px + 14, py + (t === 'I' ? -8 : 20), '전주', 'tiny');
    });
    h += T(1270, 470, '전차선은 경간마다 직선(현)이라 곡선 안쪽으로 쏠리려 함', 'tiny', 'middle') + T(1270, 492, '→ 지지점마다 곡선 바깥쪽으로 당겨 편위 유지 (빨간 화살표)', 'tiny yel', 'middle');
    h += NOTE(990, 512, 580, t === 'I'
      ? ['전주를 곡선 바깥쪽에 세움', '곡선당김금구를 전주 쪽에 설치', '전차선을 전주 쪽(바깥쪽)으로 당김', '장간애자로 전주와 절연 · 온도 신축 따라 회전']
      : ['전주를 곡선 안쪽에 세움', '곡선당김금구를 전주 반대쪽에 설치', '브래킷 끝에서 전차선을 바깥쪽으로 밀어 냄', '장간애자로 전주와 절연 · 온도 신축 따라 회전'], t === 'I' ? 'I형 (In Type)' : 'O형 (Out Type)');
    h += T(990, 690, '평행틀: 1본 전주에 가동브래킷 2개(고속 3개)를 다는 지지물 (오버랩 개소)', 'tiny dim');
    h += T(990, 714, '하수강: 전주를 세우기 어려운 곳에서 빔 · 터널 천장 아래로 브래킷 지지', 'tiny dim');
    return h;
  },
};

/* =========================================================
   3. 강체 가선 T-bar · R-bar
   ========================================================= */
function tbarSec(x, y, k = 1) {
  // T자 단면 + 롱이어 + 전차선(제형)
  let h = '';
  h += TUN(x - 150, x + 150, y - 160) + T(x - 140, y - 172, '터널 천장 · 절연매립전', 'tiny dim');
  h += PART('tbin', 'hasu', L(x, y - 160, x, y - 110, '#8a939b', 3) + R(x - 40, y - 112, 80, 8, '#8a939b') + INS(x, y - 100, 4));
  h += T(x + 50, y - 100, '애자지지금구 · 애자 (5m 간격)', 'tiny');
  h += PART('tbsec', 'rigid', P(`M${x - 70} ${y - 66} H${x + 70} V${y - 50} H${x + 9} V${y + 20} H${x - 9} V${y - 50} H${x - 70} Z`, C.y, 2, 'fill:rgba(255,207,90,.15)'));
  h += T(x + 80, y - 52, 'T-bar 2,100㎟ · 1본 10m', 'tiny yel');
  h += PART('lear', 'rigid', P(`M${x - 26} ${y + 14} H${x + 26} V${y + 34} L${x + 12} ${y + 44} H${x - 12} L${x - 26} ${y + 34} Z`, C.o, 1.8) + `<circle cx="${x - 18}" cy="${y + 24}" r="3" ${st(C.w, 1)}/><circle cx="${x + 18}" cy="${y + 24}" r="3" ${st(C.w, 1)}/>`);
  h += T(x + 36, y + 30, '롱이어(Long ear) · 볼트 고정', 'tiny');
  h += PART('tbcw', 'cat', P(`M${x - 10} ${y + 44} H${x + 10} L${x + 7} ${y + 58} H${x - 7} Z`, C.b, 2, `fill:rgba(124,200,255,.3)`)) + T(x + 18, y + 62, '전차선 (제형 단면)', 'tiny');
  return h;
}
function rbarSec(x, y) {
  let h = '';
  h += `<rect x="${x + 190}" y="${y - 200}" width="20" height="330" style="fill:#2a2e33;stroke:#8a939b"/>` + T(x + 216, y - 190, 'H형강주 · 터널벽', 'tiny dim');
  h += PART('rbrk', 'rbrk', L(x + 190, y - 120, x + 60, y - 120, C.o, 3) + INS(x + 150, y - 120, 5, true) + L(x + 60, y - 120, x + 30, y - 72, C.o, 3));
  h += T(x + 70, y - 136, 'R-bar 브래킷 (꼬리 · 머리금구, 장간애자)', 'tiny');
  h += PART('rbsec', 'rigid', P(`M${x - 30} ${y - 74} H${x + 30} L${x + 34} ${y - 60} L${x + 30} ${y + 10} Q${x + 22} ${y + 20} ${x + 12} ${y + 20} L${x + 8} ${y + 34} H${x - 8} L${x - 12} ${y + 20} Q${x - 22} ${y + 20} ${x - 30} ${y + 10} L${x - 34} ${y - 60} Z`, C.y, 2, 'fill:rgba(255,207,90,.15)'));
  h += T(x - 50, y - 84, 'R-bar 2,214㎟ · 1본 12m', 'tiny yel', 'end');
  h += PART('rbcw', 'cat', `<circle cx="${x}" cy="${y + 44}" r="11" style="fill:rgba(124,200,255,.3);stroke:${C.b};stroke-width:2"/>`) + T(x + 20, y + 62, '전차선 (턱 사이에 끼움)', 'tiny');
  h += T(x - 40, y + 6, 'R자 턱이 전차선을 물고 있음', 'tiny dim', 'end');
  h += L(x + 240, y + 0, x + 240, y + 120, '#3a3f45', 1) + `<circle cx="${x + 240}" cy="${y + 40}" r="5" ${st(C.b, 1.5)}/>` + T(x + 250, y + 44, '급전선(PF) · 비절연 보호선(FPW)', 'tiny dim');
  return h;
}
SC.rigidbar = {
  cams: { sec: [420, 260, 900], side: [800, 640, 1100] },
  sigx: S => V(S, 'rb'),
  build(S) {
    const t = V(S, 'rb'), tb = t === 'tbar';
    let h = T(40, 36, tb ? 'T-bar 방식 (직류 1,500V 지하 구간) — 단면' : 'R-bar 방식 (교류 25kV 지하 구간) — 단면', 'ttl');
    h += tb ? tbarSec(330, 290) : rbarSec(330, 290);
    // 오른쪽: 사양 비교표
    const rows = [['구분', 'T-bar', 'R-bar'], ['전원', 'DC 1,500V', 'AC 25kV'], ['단면적', '2,100㎟', '2,214㎟'], ['1본 길이', '10m', '12m'], ['지지 간격', '5m (애자지지금구)', '10m (R-bar 브래킷)'], ['접속', '아르곤 가스용접', '접속금구 체결'], ['전차선 고정', '롱이어 + 볼트', '가선 도르래로 삽입'], ['사용 노선', '서울 등 직류 지하철', '과천 · 분당 · 신분당선']];
    rows.forEach((r, i) => { const y = 92 + i * 34; h += R(820, y - 22, 740, 32, '#2a2e33', i === 0 ? 'rgba(255,255,255,.04)' : 'none'); h += T(836, y, r[0], i ? 'tiny' : 'tiny b') + T(1000, y, r[1], i && tb ? 'tiny yel' : 'tiny') + T(1280, y, r[2], i && !tb ? 'tiny yel' : 'tiny'); });
    h += T(820, 392, '강체 가선의 특징', 'lbl b');
    ['단선 사고 위험 없음 · 건널선에서 팬터가 끼이지 않음', '압상이 거의 없어 터널 단면적↓ (건설비↓)', '장력조정 · 곡선당김 · 진동방지장치 불필요', '단점: 가요성이 없어 이선 · 마모가 심하고 속도 제한'].forEach((s, i) => h += T(836, 420 + i * 24, '· ' + s, 'tiny'));
    // 아래: 측면 — 지지 간격 · 신축장치 · 절연구분 끝 구부림
    const y = 600, x0 = 60, x1 = 1540; h += `<line class="sep" x1="40" y1="540" x2="1560" y2="540"/>` + T(40, 566, '측면 — 지지 간격 · 신축장치 · 절연구분장치', 'ttl');
    h += TUN(x0, x1, y);
    const step = tb ? 37 : 74; for (let x = x0 + 20; x < x1 - 300; x += step) h += L(x, y, x, y + 44, '#8a939b', 1.6) + INS(x, y + 22, 2);
    h += PART('barside', 'rigid', R(x0, y + 50, x1 - x0 - 420, 10, C.y, 'rgba(255,207,90,.15)')) + L(x0, y + 64, x1 - 420, y + 64, C.b, 2);
    h += DIM(x0 + 20, y + 96, x0 + 20 + step, y + 96, tb ? '5m' : '10m', -1);
    // 신축장치
    const ex = 760; h += PART('exp', 'rigid', R(ex - 30, y + 44, 60, 22, C.o, 'rgba(255,166,77,.15)') + P(`M${ex - 26} ${y + 70} q13 14 26 0 q13 -14 26 0`, C.o, 1.6));
    h += T(ex, y + 110, '신축장치 (400~600m마다 · 최대 500mm 신축 · 커렌트 브릿지 구리리본 300mm)', 'tiny', 'middle');
    // 절연 구분: 끝 70mm 위로 구부림, 2중 에어섹션
    const sx = x1 - 400; h += PART('rbsec2', 'section', P(`M${sx - 40} ${y + 55} H${sx + 120} Q${sx + 150} ${y + 55} ${sx + 160} ${y + 35}`, C.y, 3) + P(`M${sx + 60} ${y + 35} Q${sx + 70} ${y + 55} ${sx + 100} ${y + 55} H${sx + 380}`, C.g, 3) + L(sx + 60, y + 66, sx + 140, y + 66, C.b, 1.5, 'stroke-dasharray:4 3'));
    h += T(sx + 110, y + 20, '끝부분을 약 70mm 위로 구부림 · 2중 에어섹션', 'tiny yel', 'middle') + T(sx + 110, y + 110, '교/직 · 이상 절연구분장치', 'tiny', 'middle');
    return h;
  },
};

/* =========================================================
   4. 전차선 높이 · 편위 · 곡선 · 기울기 · 가고 · 건널선
   ========================================================= */
const SPANS = [['2,000 초과', 60], ['1,000 초과 ~ 2,000', 50], ['700 초과 ~ 1,000', 45], ['500 초과 ~ 700', 40], ['400 초과 ~ 500', 35], ['300 초과 ~ 400', 30], ['200 초과 ~ 300', 20]];
function geoHeight() {
  let h = T(40, 36, '전차선의 설치 높이 (레일 면 → 전차선)', 'ttl');
  const ry = 680, cx = 560; h += GROUND(200, 920, ry);
  h += PART('trn', 'tc', R(cx - 200, ry - 430, 400, 410, '#5b636b', 'rgba(255,255,255,.02)', 'rx:30')) + T(cx, ry - 200, '차량 한계', 'tiny dim', 'middle');
  const pan = PAN(cx, ry - 430, ry - 552, 'panx'); h += pan.s;
  h += PART('cwh', 'cat', L(220, ry - 560, 900, ry - 560, C.b, 2.4)) + T(230, ry - 572, '가공 전차선', 'lbl');
  h += PART('cwr', 'rigid', L(220, ry - 516, 900, ry - 516, C.y, 2, 'stroke-dasharray:8 5')) + T(230, ry - 500, '지하 강체 전차선', 'tiny yel');
  h += DIM(950, ry - 560, 950, ry, '5,200mm (일반 표준)', -1) + DIM(1000, ry - 516, 1000, ry, '4,750mm 이상 (지하 강체)', 1, C.y);
  h += NOTE(1200, 380, 380, ['공칭 높이 5,000 ~ 5,200mm', '일반철도 표준 5,200mm', '고속철도: 설계속도 · 차량 제원 고려', '지하 강체: 4,750mm 이상', '(차량 구조에 따라 조정 가능)'], '전차선 높이 기준');
  return h;
}
function geoStagger() {
  let h = T(40, 36, '전차선의 편위 (지그재그) — 위에서 본 직선 구간', 'ttl');
  const y = 220, x0 = 80, x1 = 900;
  h += L(x0, y - 60, x1, y - 60, '#5b636b', 2) + L(x0, y + 60, x1, y + 60, '#5b636b', 2) + L(x0, y, x1, y, '#3a3f45', 1, 'stroke-dasharray:6 6') + T(x1 + 10, y + 4, '궤도 중심', 'tiny dim');
  const xs = [x0, x0 + 205, x0 + 410, x0 + 615, x0 + 820]; let d = ''; xs.forEach((x, i) => d += (i ? ' L' : 'M') + x + ' ' + (y + (i % 2 ? 40 : -40)));
  h += PART('zig', 'cat', P(d, C.b, 2.4)); xs.forEach((x, i) => h += `<rect x="${x - 6}" y="${y + (i % 2 ? 90 : -102)}" width="12" height="12" style="fill:#2a2e33;stroke:#8a939b"/>` + L(x, y + (i % 2 ? 90 : -90), x, y + (i % 2 ? 40 : -40), C.o, 1.6));
  h += DIM(x0 + 205 + 30, y, x0 + 205 + 30, y + 40, '200mm', 1) + DIM(x0 + 410 + 30, y - 40, x0 + 410 + 30, y, '200mm', 1);
  h += T(x0, y + 130, '지지점마다 좌 · 우 200mm 번갈아 → 팬터그래프 집전판이 한 곳만 닳지 않게', 'tiny yel');
  h += NOTE(1050, 80, 510, ['궤도 중심면에서 200mm 표준 · 최대 250mm', '직선 · R 1,600m 이상: 좌 · 우 각각 200mm', 'R 1,600m 미만: 선로 바깥쪽으로 200mm', '강풍 구간 · 승강장 구간: 100mm 이하', '곡선로 경간 중앙: 150mm'], '편위 시설 기준');
  // 250mm 근거 (정면)
  const gx = 360, gy = 640; h += `<line class="sep" x1="40" y1="400" x2="1560" y2="400"/>` + T(40, 430, '편위 최대 250mm의 근거 (정면)', 'ttl');
  h += GROUND(gx - 260, gx + 260, gy);
  h += P(`M${gx - 220} ${gy - 130} L${gx + 220} ${gy - 170}`, '#8a939b', 2) + T(gx + 228, gy - 168, '차체 기울어짐 (±32mm / 610mm)', 'tiny');
  h += `<circle cx="${gx}" cy="${gy - 150}" r="5" style="fill:${C.y}"/>` + T(gx + 10, gy - 136, '궤도면상 585mm 점 (회전 중심)', 'tiny dim');
  h += P(`M${gx} ${gy - 150} L${gx + 60} ${gy - 230}`, C.o, 2) + R(gx + 20, gy - 236, 120, 8, C.o) + T(gx + 150, gy - 228, '팬터그래프 → 242mm 흔들림', 'tiny');
  h += NOTE(860, 450, 700, ['팬터 편위 = (5,200 − 585) × 32 / 610 = 242mm', '집전판 유효 폭 약 1,000mm → 반쪽 500mm', '허용 수평 거리 = 1,000/2 − 242 = 258mm', '→ 여유를 두고 250mm로 정함'], '계산');
  return h;
}
function geoCurve(S) {
  let h = T(40, 36, '곡선 구간의 전차선 — 위에서 본 모습', 'ttl');
  const cx = 500, cy = 1180, Rr = 900;
  const pt = (a, r) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const arc = (r) => { let d = ''; for (let i = 0; i <= 50; i++) { const a = -0.5 + i / 50; const [x, y] = pt(a, r); d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
  h += P(arc(Rr - 40), '#5b636b', 2) + P(arc(Rr + 40), '#5b636b', 2) + P(arc(Rr), '#3a3f45', 1, 'stroke-dasharray:6 6');
  const sup = [-0.42, -0.21, 0, 0.21, 0.42]; let d = '';
  sup.forEach((a, i) => { const [x, y] = pt(a, Rr + 34); d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); h += `<rect x="${(pt(a, Rr + 120)[0] - 6).toFixed(1)}" y="${(pt(a, Rr + 120)[1] - 6).toFixed(1)}" width="12" height="12" style="fill:#2a2e33;stroke:#8a939b"/>`; });
  h += PART('cwc', 'cat', P(d, C.b, 2.4));
  const [mx, my] = pt(-0.105, Rr); const [m2x, m2y] = pt(-0.105, Rr + 34 * Math.cos(0.105) - 0);
  sup.forEach(a => { const [px, py] = pt(a, Rr + 120), [wx, wy] = pt(a, Rr + 34); h += L(px, py, wx, wy, C.o, 1.6); });
  h += T(cx, 150, '지지점: 바깥쪽 200mm (곡선당김금구)', 'tiny yel', 'middle') + T(cx, 360, '경간 중앙: 현이 안쪽으로 들어와 약 150mm', 'tiny', 'middle');
  h += T(cx, 470, '↓ 곡선 안쪽', 'tiny dim', 'middle') + T(cx, 120, '곡선 바깥쪽 ↑', 'tiny dim', 'middle');
  // 경간 표
  h += T(1000, 80, '곡선 반경에 따른 표준 경간 (표 7-5)', 'lbl b');
  SPANS.forEach(([r, s], i) => { const y = 112 + i * 30; h += R(1000, y - 20, 560, 28, '#2a2e33') + T(1016, y, 'R ' + r + ' m', 'tiny') + T(1540, y, s + ' m', 'tiny yel', 'end'); });
  h += T(1000, 344, '반경이 작을수록 현과 곡선 차이가 커져 경간을 줄임', 'tiny dim');
  h += NOTE(1000, 380, 560, ['300km/h급 이상 경간 65m 이하 (터널 50m)', '인접 경간 차 10m 이하 (부득이 20m)', '터널 브래킷 20m 이하 (강체 가선 10m 이하)', '커티너리 터널 입 · 출구 경간 20m', '곡선당김금구로 바깥쪽 편위 유지 (가동브래킷 I/O형)'], '기타 기준');
  return h;
}
function geoGrade() {
  let h = T(40, 36, '전차선의 기울기 — 높이가 바뀌는 곳 (측면, 높이 과장)', 'ttl');
  const ry = 360; h += GROUND(60, 1540, ry);
  // 구름다리 밑에서 전차선을 낮춤
  h += R(700, 120, 220, 40, '#8a939b', 'rgba(255,255,255,.04)') + T(810, 112, '구름다리 (낮은 구조물)', 'tiny', 'middle');
  h += PART('cwg', 'cat', P(`M60 200 H360 L640 280 H980 L1260 200 H1540`, C.b, 2.4));
  h += T(400, 220, '기울기', 'tiny yel') + T(1110, 220, '기울기', 'tiny yel');
  h += DIM(360, 316, 640, 316, '변화 구간', -1);
  h += P(`M360 300 L640 300 L640 280`, C.y, 1, 'stroke-dasharray:4 3') + T(650, 296, 'Δh / L', 'tiny yel');
  const rows = [['열차 속도 150km/h 이상', '1/1,000 이하'], ['150km/h 미만', '3/1,000 이하'], ['터널 · 구름다리 · 건널목 인접', '4/1,000 이하'], ['측선', '15/1,000 이하'], ['지하 강체 구간', '1/1,000 이하'], ['고속철도 250km/h 이상', '0 (기울기 없음)'], ['고속철도 200 ~ 250km/h 미만', '1/1,000 이하']];
  h += T(60, 400, '전차선 기울기 기준', 'lbl b');
  rows.forEach(([a, b], i) => { const x = 60 + (i % 2) * 760, y = 440 + Math.floor(i / 2) * 34 + 0; h += R(x, y - 22, 720, 30, '#2a2e33') + T(x + 14, y - 2, a, 'tiny') + T(x + 700, y - 2, b, 'tiny yel', 'end'); });
  h += T(60, 590 + 120, '속도가 빠를수록 팬터그래프가 높이 변화를 따라가기 어려워 기울기를 작게 합니다.', 'tiny dim');
  return h;
}
function geoEnc() {
  let h = T(40, 36, '전차선의 가고 (지지점에서 조가선 ~ 전차선 중심 간격)', 'ttl');
  const x0 = 120, x1 = 900, my = 150, cw = 420;
  h += POLE(x0, 100, 640, 'gp0') + POLE(x1, 100, 640, 'gp1') + GROUND(60, 960, 640);
  h += PART('gmsg', 'msg', P(`M${x0} ${my} Q${(x0 + x1) / 2} ${my + 300} ${x1} ${my}`, C.w, 2.2));
  let dr = ''; for (let k = 1; k < 9; k++) { const x = x0 + (x1 - x0) * k / 9, u = k / 9; dr += `M${x} ${my + 600 * u * (1 - u)} V${cw}`; } h += PART('gdr', 'dropper', P(dr, '#8a939b', 1));
  h += PART('gcw', 'cat', L(60, cw, 960, cw, C.b, 2.4));
  h += DIM(x1 + 40, my, x1 + 40, cw, '가고', 1, C.y);
  const rows = [['심플 · 헤비 심플 표준', '960mm'], ['교량 · 터널 · 구름다리 밑 (부득이)', '710 · 500 · 180mm'], ['속도 향상 (압상량 증가)', '1,100 · 1,250mm'], ['고속철도', '1,400mm 이상']];
  h += T(1020, 90, '가고 기준', 'lbl b'); rows.forEach(([a, b], i) => { const y = 124 + i * 34; h += R(1020, y - 22, 540, 30, '#2a2e33') + T(1034, y - 2, a, 'tiny') + T(1546, y - 2, b, 'tiny yel', 'end'); });
  h += NOTE(1020, 290, 540, ['가고가 크면 드로퍼가 길어져 전차선이 고르게 매달림', '속도가 빠를수록 팬터그래프가 전차선을 밀어 올리는', '압상량이 커서 가고를 크게 함', '낮은 구조물 아래에서는 가고를 줄여 통과'], '왜 바뀌나?');
  return h;
}
function geoCross() {
  let h = T(40, 36, '건널선장치 — 분기 개소에서 두 전차선을 교차 (위에서 본 모습)', 'ttl');
  // 궤도: 본선(y=330) · 분기선 (곡선 후 직선) — 레일 2줄 + 침목
  const yM = 330, sideY = x => (x < 260 ? yM : x < 640 ? yM - (x - 260) ** 2 / 1300 : yM - 111 - (x - 640) * 0.585);
  const track = (f, xa, xb, id) => { let a = '', b = '', t = ''; for (let x = xa; x <= xb; x += 6) { const y = f(x), y2 = f(x + 1), k = Math.atan2(y2 - y, 1), nx = -Math.sin(k), ny = Math.cos(k); a += (x === xa ? 'M' : 'L') + (x + nx * 14).toFixed(1) + ' ' + (y + ny * 14).toFixed(1); b += (x === xa ? 'M' : 'L') + (x - nx * 14).toFixed(1) + ' ' + (y - ny * 14).toFixed(1); if ((x - xa) % 18 === 0) t += `M${(x + nx * 22).toFixed(1)} ${(y + ny * 22).toFixed(1)} L${(x - nx * 22).toFixed(1)} ${(y - ny * 22).toFixed(1)}`; } return P(t, '#2a2e33', 3) + P(a, '#6b747e', 1.6) + P(b, '#6b747e', 1.6); };
  h += track(() => yM, 60, 1000) + track(sideY, 260, 860);
  h += T(70, yM + 50, '본선', 'tiny dim') + T(860, sideY(860) - 30, '측선 · 분기선', 'tiny dim', 'end') + T(420, yM + 50, '분기기 (12번)', 'tiny dim');
  // 전주 + 브래킷 (위에서 보면 선)
  [[120, yM + 90], [470, yM + 90], [820, yM + 90]].forEach(([x, y], i) => h += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" style="fill:#2a2e33;stroke:#8a939b"/>` + L(x, y, x, yM - 4, C.o, 1.4));
  [[640, yM - 200], [860, yM - 240]].forEach(([x, y]) => h += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" style="fill:#2a2e33;stroke:#8a939b"/>` + L(x, y, x, sideY(x) + 4, C.o, 1.4));
  // 본선 커티너리: 조가선(흰) · 전차선(파랑, 지그재그)
  h += PART('xmmsg', 'msg', P(`M60 ${yM - 3} H1000`, C.w, 1.2)) + PART('xmain', 'cat', P(`M60 ${yM + 8} L120 ${yM + 10} L470 ${yM - 10} L820 ${yM + 10} L1000 ${yM}`, C.b, 2.6));
  // 분기선 커티너리: 본선 위를 비스듬히 지나 교차
  let sm = '', sc = ''; for (let x = 180; x <= 860; x += 10) { const y = sideY(x) - (x < 300 ? (300 - x) * 0.25 : 0); sm += (x === 180 ? 'M' : 'L') + x + ' ' + (y - 3).toFixed(1); sc += (x === 180 ? 'M' : 'L') + x + ' ' + (y + 6 - (x > 600 ? 0 : 0)).toFixed(1); }
  h += PART('xsmsg', 'msg', P(sm, '#d6d0ff', 1.2)) + PART('xside', 'cat', P(sc, C.p, 2.6));
  // 교차점: 교차금구 · 균압선 · 조가선 보호커버
  const xc = 330, yc = yM + 2;
  h += PART('xfit', 'cross', R(xc - 40, yc - 10, 80, 20, C.y, 'rgba(255,207,90,.2)') + L(xc - 40, yc, xc + 40, yc, C.y, 1));
  h += PART('xeq', 'cross', P(`M${xc - 70} ${yM - 3} q-6 -12 0 -26 M${xc + 64} ${yM + 6} q10 -14 2 -30`, C.o, 2.2));
  h += PART('xcov', 'cross', R(xc - 110, yM - 9, 30, 12, '#c9c9c9', 'rgba(255,255,255,.1)'));
  h += LEAD(xc, yc + 60, xc, yc + 10) + T(xc, yc + 76, '교차금구', 'tiny yel', 'middle');
  h += LEAD(xc + 140, yM - 70, xc + 66, yM - 20) + T(xc + 146, yM - 72, '균압선', 'tiny', 'start', `style="fill:${C.o}"`);
  h += LEAD(xc - 160, yM - 60, xc - 96, yM - 10) + T(xc - 166, yM - 62, '조가선 보호커버', 'tiny', 'end');
  h += T(80, 150, '본선 전차선(파랑) = 아래 · 측선 전차선(보라) = 위', 'tiny') + T(80, 172, '흰 선 = 조가선 · 주황 = 가동브래킷', 'tiny dim');
  // 오른쪽: 교차 부분 측면 확대도
  const X = 1040, Y = 470; h += `<line class="sep" x1="1020" y1="430" x2="1580" y2="430"/>` + T(X, Y - 12, '교차 부분 측면 확대', 'lbl b');
  h += P(`M${X} ${Y + 40} H${X + 520}`, C.w, 1.4) + T(X + 4, Y + 34, '본선 조가선', 'tiny dim');
  h += P(`M${X} ${Y + 30} Q${X + 260} ${Y + 70} ${X + 520} ${Y + 20}`, '#d6d0ff', 1.4) + T(X + 520, Y + 14, '측선 조가선', 'tiny dim', 'end');
  h += P(`M${X} ${Y + 180} H${X + 520}`, C.b, 3) + T(X + 4, Y + 200, '본선 전차선 (아래)', 'tiny');
  h += P(`M${X + 60} ${Y + 172} Q${X + 260} ${Y + 168} ${X + 460} ${Y + 172}`, C.p, 3) + T(X + 460, Y + 160, '측선 전차선 (위)', 'tiny', 'end', `style="fill:${C.p}"`);
  for (let k = 1; k < 8; k++) { const x = X + k * 65; h += L(x, Y + 40, x, Y + 180, '#5b636b', 1, 'stroke-dasharray:3 3'); }
  h += R(X + 210, Y + 164, 100, 22, C.y, 'rgba(255,207,90,.2)') + T(X + 260, Y + 222, '교차금구: 두 전차선을 같은 높이로 묶음', 'tiny yel', 'middle');
  h += P(`M${X + 150} ${Y + 40} q-14 70 0 140 M${X + 380} ${Y + 52} q14 60 0 128`, C.o, 2) + T(X + 400, Y + 120, '균압선', 'tiny', 'start', `style="fill:${C.o}"`);
  h += NOTE(1040, 60, 520, ['교차하는 두 전차선의 레일 면상 높이를 같게 유지', '→ 팬터그래프가 끼이지 않고 통과', '2조 커티너리를 교차금구 1개로 기계적 연결', '균압선으로 조가선 · 전차선 일괄 전기 연결', '운전 빈도가 높은 본선을 하부로 시설'], '건널선장치');
  h += T(1040, 300, '교차금구 표준 길이', 'lbl b');
  [['12번 분기 이하', '1,400mm'], ['15번 분기 이상', '1,800mm']].forEach(([a, b], i) => { const y = 334 + i * 34; h += R(1040, y - 22, 520, 30, '#2a2e33') + T(1054, y - 2, a, 'tiny') + T(1546, y - 2, b, 'tiny yel', 'end'); });
  return h;
}
SC.ocsgeo = {
  cams: { a: [500, 380, 1000], b: [1300, 330, 640] },
  sigx: S => V(S, 'geo'),
  build(S) { const g = V(S, 'geo'); return ({ height: geoHeight, stagger: geoStagger, curve: geoCurve, grade: geoGrade, enc: geoEnc, cross: geoCross })[g](S); },
};

/* =========================================================
   5. 구분장치 · 절연구간 구조
   ========================================================= */
function cat2(x0, x1, y, c, up, id, anchor) {
  // 한쪽 커티너리 (조가선 + 드로퍼 + 전차선), up: 끝을 들어 올리는 쪽 'L' | 'R' | 'LR'
  const my = y - 110; let h = '', dr = '';
  const cwY = x => { if (up.includes('R') && x > x1 - 120) return y - 70 * (x - (x1 - 120)) / 120; if (up.includes('L') && x < x0 + 120) return y - 70 * ((x0 + 120) - x) / 120; return y; };
  let cw = ''; for (let x = x0; x <= x1; x += 10) cw += (x === x0 ? 'M' : 'L') + x + ' ' + cwY(x).toFixed(1);
  for (let x = x0 + 30; x < x1 - 10; x += 40) { const t = (x - x0) / (x1 - x0), m = my + 120 * t * (1 - t); dr += `M${x} ${m.toFixed(1)} V${(cwY(x) - 2).toFixed(1)}`; }
  h += PART(id, 'section', P(`M${x0} ${my} Q${(x0 + x1) / 2} ${my + 60} ${x1} ${my}`, c, 1.6) + P(dr, '#8a939b', 1) + P(cw, c, 2.6));
  if (anchor) { // 인류: 들어 올린 끝을 다음 전주로 끌어당겨 고정 + 장력조정장치
    const [ax, side] = anchor, ex = side > 0 ? x1 : x0, ey = cwY(ex);
    h += PART(id + 'a', 'section', L(ex, ey, ax, my + 30, c, 1.4, 'stroke-dasharray:6 4') + L(ex, my, ax, my + 10, c, 1.2, 'stroke-dasharray:6 4') + INS(ax - side * 30, my + 14, 3, true)
      + L(ax, my + 20, ax + side * 22, my + 20, '#8a939b', 1.4) + L(ax + side * 22, my + 20, ax + side * 22, my + 130, '#8a939b', 1) + R(ax + side * 22 - 9, my + 130, 18, 40, '#8a939b', 'rgba(255,255,255,.08)')) + T(ax + side * 40, my + 160, '인류 · 장력조정장치', 'tiny dim', side > 0 ? 'start' : 'end');
  }
  return h;
}
const SECT = {
  as: ['에어섹션 (Air section)', ['전차선에 절연물을 넣지 않고 평행 부분 간격을 두어 공기로 절연', '전기적 구분장치 → 정전 구간을 한정', '평행 부분 경간 40m 이상: 1경간 · 40m 미만: 2경간']],
  aj: ['에어조인트 (Air joint)', ['전차선을 무한정 이어 걸 수 없어 일정 길이마다 끝맺음(인류)', '기계적 구분장치 → 양쪽은 전기적으로 연결 (같은 전원)', '경간 40m 이상: 1경간 · 40m 미만: 2경간']],
  aa: ['교교 절연구간 · 22m (FRP)', ['변전소 앞 · 변전소 사이 이상(異相) 전기 구분', '2m FRP(절연체) × 11개 = 22m', '반드시 무동력(타행) 통과 · 회생제동 차단']],
  ad: ['교직 절연구간 · 66m', ['AC 25kV(코레일) ↔ DC 1,500V(서울교통공사) 구분', '2m FRP × 11 + 22m 전차선 + 2m FRP × 11 = 66m', '가운데 전차선은 항상 무가압 · ADS 절환 후 타행 통과']],
  dbl: ['이중 절연방식', ['절연체 없이 에어섹션 2개를 양쪽에 둠', '가운데 무가압 전차선 약 47m 삽입', '경부고속철도 등 고속 구간 절연구분장치']],
};
SC.ocssec = {
  cams: { a: [800, 300, 1600] },
  sigx: S => V(S, 'sec'),
  build(S) {
    const s = V(S, 'sec'), d = SECT[s]; const y = 300;
    let h = T(40, 36, `구분장치 · 절연구간 — ${d[0]} (측면, 간격 과장)`, 'ttl');
    h += GROUND(40, 1560, 560);
    [200, 600, 1000, 1400].forEach((x, i) => h += POLE(x, 150, 560, 'sp' + i));
    if (s === 'as' || s === 'aj') {
      const a = C.y, b = s === 'as' ? C.g : C.y;
      h += cat2(40, 1000, y, a, 'R', 'secL', [1400, 1]) + cat2(600, 1560, y + 0, b, 'L', 'secR', [200, -1]);
      // 위에서 본 평행 부분
      const X = 1100, Y = 400; h += R(X, Y, 460, 145, '#2a2e33', 'rgba(0,0,0,.75)') + T(X + 14, Y + 22, '위에서 본 평행 부분', 'lbl b');
      h += P(`M${X + 20} ${Y + 80} H${X + 330} L${X + 440} ${Y + 64}`, a, 2.4) + P(`M${X + 20} ${Y + 112} L${X + 130} ${Y + 96} H${X + 440}`, b, 2.4);
      h += DIM(X + 230, Y + 80, X + 230, Y + 96, s === 'as' ? '약 300mm 이격 (공기 절연)' : '같은 전원 · 연결선', 1) + T(X + 20, Y + 134, '팬터그래프는 두 선을 동시에 밟고 넘어감', 'tiny dim');
      h += R(600, y - 90, 400, 120, '#3a3f45', 'none', 'stroke-dasharray:5 5') + T(800, y - 100, '평행 부분 (오버랩)', 'tiny', 'middle');
      h += T(240, y + 34, s === 'as' ? 'A 급전 구간' : '같은 급전 구간', 'tiny', 'start', `style="fill:${a}"`) + T(1340, y + 34, s === 'as' ? 'B 급전 구간' : '같은 급전 구간', 'tiny', 'start', `style="fill:${b}"`);
      if (s === 'aj') h += PART('jumper', 'section', P(`M700 ${y} q40 60 80 0`, C.o, 2.4)) + T(740, y + 60, '연결선 (전기적으로 이어 줌)', 'tiny', 'middle');
      else h += T(800, y + 60, '공기 간격만으로 절연 (전기적으로 분리)', 'tiny yel', 'middle');
    } else if (s === 'aa' || s === 'ad') {
      const ac = s === 'aa', x0 = ac ? 600 : 360, x1 = ac ? 1000 : 1240;
      const my = y - 110; let dr = ''; for (let x = 60; x < 1560; x += 40) { if (x > x0 - 10 && x < x1 + 10) continue; const k = ((x - 40) % 400) / 400; dr += `M${x} ${(my + 60 * k * (1 - k)).toFixed(1)} V${y - 2}`; }
      let mg = ''; for (let x = 40; x <= 1560; x += 10) { const k = ((x - 40) % 400) / 400; mg += (x === 40 ? 'M' : 'L') + x + ' ' + (my + 60 * k * (1 - k)).toFixed(1); }
      h += P(mg, '#c9c9c9', 1.4) + P(dr, '#8a939b', 1) + INS(x0 - 4, my + 10, 3, true) + INS(x1 - 14, my + 10, 3, true) + T(x0, my - 14, '조가선에도 애자 삽입', 'tiny dim', 'middle');
      h += PART('secL', 'section', L(40, y, x0, y, C.y, 2.6)) + PART('secR', 'section', L(x1, y, 1560, y, ac ? C.g : C.b, 2.6));
      // FRP 절연체 확대
      const X = 1100, Y = 400; h += R(X, Y, 460, 145, '#2a2e33', 'rgba(0,0,0,.75)') + T(X + 14, Y + 22, 'FRP 절연체 1개 확대 (2m)', 'lbl b');
      h += L(X + 20, Y + 90, X + 80, Y + 90, ac ? C.y : C.y, 3) + R(X + 80, Y + 80, 20, 20, '#8a939b', 'rgba(255,255,255,.1)') + R(X + 100, Y + 84, 260, 12, '#c9a24a', 'rgba(201,162,74,.3)') + R(X + 360, Y + 80, 20, 20, '#8a939b', 'rgba(255,255,255,.1)') + L(X + 380, Y + 90, X + 440, Y + 90, ac ? C.g : C.d, 3);
      for (let i = 0; i < 9; i++) h += `<ellipse cx="${X + 120 + i * 28}" cy="${Y + 90}" rx="3" ry="13" ${st('#c9a24a', 1.2)}/>`;
      h += P(`M${X + 82} ${Y + 78} q30 -30 60 -26 M${X + 378} ${Y + 78} q-30 -30 -60 -26`, C.o, 1.6) + T(X + 230, Y + 50, '아크혼', 'tiny', 'middle', `style="fill:${C.o}"`);
      h += P(`M${X + 100} ${Y + 104} H${X + 360}`, '#8a939b', 2) + T(X + 230, Y + 124, '아래면 활주판: 팬터그래프가 미끄러지듯 통과', 'tiny dim', 'middle');
      const frp = (a, b) => { let r = ''; for (let i = 0; i < 11; i++) { const x = a + (b - a) * i / 11; r += R(x + 1, y - 6, (b - a) / 11 - 2, 12, '#c9a24a', 'rgba(201,162,74,.25)'); } return r; };
      if (ac) { h += PART('frp', 'neutral', frp(x0, x1)) + DIM(x0, y + 60, x1, y + 60, '22m = 2m FRP × 11', -1); h += T(200, y - 24, 'M상 (AC 25kV)', 'tiny yel') + T(1200, y - 24, 'T상 (AC 25kV)', 'tiny', 'start', `style="fill:${C.g}"`); }
      else { const a1 = x0 + (x1 - x0) / 3, a2 = x0 + 2 * (x1 - x0) / 3; h += PART('frp', 'acdc', frp(x0, a1) + frp(a2, x1)) + PART('dead', 'acdc', L(a1, y, a2, y, C.d, 2.6, 'stroke-dasharray:6 4'));
        h += DIM(x0, y + 60, a1, y + 60, '22m FRP', -1) + DIM(a1, y + 60, a2, y + 60, '22m 무가압 전차선', -1) + DIM(a2, y + 60, x1, y + 60, '22m FRP', -1) + DIM(x0, y + 96, x1, y + 96, '합계 66m', -1);
        h += T(100, y - 24, 'AC 25kV (코레일)', 'tiny yel') + T(1300, y - 24, 'DC 1,500V (도시철도)', 'tiny', 'start', `style="fill:${C.b}"`); }
    } else {
      h += cat2(40, 560, y, C.y, 'R', 'secL') + cat2(420, 1180, y, C.d, 'LR', 'secM') + cat2(1040, 1560, y, C.g, 'L', 'secR');
      h += PART('secM2', 'section', P(`M420 ${y - 70} L540 ${y} H1060 L1180 ${y - 70}`, C.d, 2.6, 'stroke-dasharray:6 4'));
      h += R(420, y - 90, 140, 120, '#3a3f45', 'none', 'stroke-dasharray:5 5') + R(1040, y - 90, 140, 120, '#3a3f45', 'none', 'stroke-dasharray:5 5');
      h += T(490, y - 100, '에어섹션 1', 'tiny', 'middle') + T(1110, y - 100, '에어섹션 2', 'tiny', 'middle') + DIM(540, y + 60, 1060, y + 60, '무가압 구간 약 47m', -1);
    }
    h += car311(60, 560 - 126, 300, 90, 'Mp', { id: 'car-sec', uf: false });
    h += NOTE(40, 600, 900, d[1], d[0]);
    h += NOTE(980, 600, 580, ['구분표: 절연구분장치 시작 지점 → 팬터가 그 위에 멈추지 않게', '노치 off 안 하고 통과 → 아크 · 변전소 트립', '교직에서 ADS 미절환 → 퓨즈 · 피뢰기 동작'], '운전 주의');
    return h;
  },
};

/* ---------- 부품 설명 ---------- */
Object.assign(PARTS, {
  third: { n: '제3궤조 (제3레일)', en: 'Third Rail', loc: '주행 레일 옆', d: '주행 레일 옆 절연 지지대 위의 제3레일에서 집전화(Collector shoe)로 전기를 받고, 주행 레일로 귀선합니다. 가공 설비가 없어 터널 단면적을 줄일 수 있고 우리나라는 DC 750V를 씁니다.', f: [] },
  rbrk: { n: 'R-bar 브래킷', en: 'R-bar Bracket', loc: 'H형강주 · 터널벽', d: 'R-bar를 지지하는 브래킷으로 꼬리금구 · 머리금구 · 접지봉 연결금구 · 장간애자로 구성됩니다. 표준 지지 간격 10m.', f: [] },
  section: { n: '구분장치', en: 'Section Insulator', loc: '전차선', d: '사고 · 정전작업 때 정전 구간을 한정하려고 전차선을 전기적 또는 기계적으로 나누는 장치입니다. 에어섹션(전기적) · 에어조인트(기계적) · 이상 절연구분장치(FRP) · 이중 절연방식이 있습니다.', f: [] },
  cross: { n: '건널선장치', en: 'Crossover Fitting', loc: '분기 개소 전차선', d: '분기 개소에서 두 전차선을 교차금구로 기계적으로 묶고 균압선으로 전기적으로 연결합니다. 교차하는 전차선 높이를 같게 해 팬터그래프가 끼이지 않게 합니다. 교차금구 1,400mm(12번 이하) · 1,800mm(15번 이상).', f: [] },
});

/* ---------- 목차 (전기 탭 · 전차선로 구조 뒤에) ---------- */
const NEW = [
  { id: 'ocstype', tab: 'elec', ic: 'TYP', name: '가선 · 조가 방식', scene: 'ocstype', ctl: ['ov_ocsT'], pins: [],
    steps: [
      { set: { ocsT: 'simple' }, cam: 'side', cap: '전차선을 매다는 방법이 <b>조가방식</b>입니다. 기본은 <b>심플 커티너리</b>: 조가선에 행거·드로퍼로 전차선을 궤도면과 평행하게 매답니다.', at: 'msg', focus: ['msg', 'dropper', 'cw'] },
      { set: { ocsT: 'direct' }, cam: 'side', cap: '<b>직접 조가식</b>은 조가선 없이 전차선만 겁니다. 경간 가운데가 처져서 측선 · 노면전차 같은 저속 구간에만 씁니다.', at: 'cw', focus: ['cw'] },
      { set: { ocsT: 'heavy' }, cap: '<b>헤비 심플 커티너리</b>는 장력과 전선 단면적을 키운 것으로, 우리나라 <b>본선 · 부본선 표준</b>입니다. (기지 · 측선 · 건널선은 심플)', at: 'msg', focus: ['msg', 'cw'] },
      { set: { ocsT: 'compound' }, cap: '<b>콤파운드 커티너리</b>는 조가선과 전차선 사이에 <b>보조 조가선</b>을 넣어 전차선 높이를 더 고르게 합니다. 부산 지하철 지하 구간에서 씁니다.', at: 'aux', focus: ['aux', 'msg'] },
      { set: { ocsT: 'tbar' }, cap: '지하는 터널 단면을 줄이려고 <b>강체 조가식</b>을 씁니다. 직류 지하철은 <b>T-bar</b>, 교류 지하 구간은 <b>R-bar</b>입니다.', at: 'bar', focus: ['bar', 'cw'] },
      { set: { ocsT: 'third' }, cap: '<b>제3궤조식</b>은 레일 옆 제3레일에서 집전화로 전기를 받습니다. 가공 설비가 필요 없고 우리나라는 <b>DC 750V</b>를 씁니다.', at: 'third', focus: ['third', 'shoe'] },
      { cam: 'full', set: { ocsT: 'simple' }, cap: '아래 <b>조가 방식</b> 버튼으로 7가지를 바꿔 보세요. 오른쪽 분류도에서 지금 방식이 노랗게 표시됩니다.', at: 'msg', focus: [] },
    ] },
  { id: 'bracket', tab: 'elec', ic: 'BRK', name: '가동브래킷 I형 · O형', scene: 'bracket', ctl: ['ov_brk'], pins: [],
    steps: [
      { set: { brk: 'I' }, cam: 'front', cap: '<b>가동브래킷</b>은 조가선 · 전차선이 온도에 따라 늘고 줄 때 함께 움직이도록 돌 수 있게 만든 지지대입니다. <b>장간애자</b>로 전주와 절연합니다.', at: 'hpipe', focus: ['hpipe', 'dpipe', 'ins1', 'ins2', 'msup'] },
      { set: { brk: 'I' }, cam: 'front', cap: '<b>I형(In Type)</b>: 곡선 <b>바깥쪽</b>에 전주를 세우고 <b>곡선당김금구</b>를 전주 쪽에 달아 전차선을 바깥쪽으로 당깁니다.', at: 'steadyIO', focus: ['steadyIO', 'regp', 'bpole'] },
      { set: { brk: 'O' }, cam: 'front', cap: '<b>O형(Out Type)</b>: 곡선 <b>안쪽</b>에 전주를 세우고 곡선당김금구를 전주 <b>반대쪽</b>에 달아, 브래킷 끝에서 전차선을 바깥쪽으로 밀어 냅니다.', at: 'steadyIO', focus: ['steadyIO', 'regp', 'stay', 'bpole'] },
      { cam: 'top', cap: '위에서 보면 전차선은 경간마다 직선이라 곡선 안쪽으로 쏠리려 합니다. 그래서 두 형식 모두 지지점에서 <b>바깥쪽</b>으로 잡아 편위를 지킵니다.', at: 'cwtop', focus: ['cwtop'] },
      { cam: 'full', set: { brk: 'I' }, cap: '아래 버튼으로 <b>I형 · O형</b>을 바꿔 전주 위치와 곡선당김금구 방향을 비교해 보세요.', at: 'steadyIO', focus: [] },
    ] },
  { id: 'rigidbar', tab: 'elec', ic: 'BAR', name: '강체 T-bar · R-bar', scene: 'rigidbar', ctl: ['ov_rb'], pins: [],
    steps: [
      { set: { rb: 'tbar' }, cam: 'sec', cap: '<b>T-bar</b>: 터널 천장 절연매립전에 애자지지금구를 <b>5m 간격</b>으로 달고, 애자로 T자 알루미늄 bar를 고정합니다. 아래 <b>롱이어</b>로 전차선을 볼트 고정합니다.', at: 'tbsec', focus: ['tbsec', 'lear', 'tbin'] },
      { set: { rb: 'tbar' }, cap: 'T-bar는 <b>2,100㎟ · 1본 10m</b>, 아르곤 가스용접으로 잇습니다. bar 자체가 <b>급전선을 겸해</b> 따로 급전선 · 조가선이 필요 없습니다.', at: 'tbsec', focus: ['tbsec'] },
      { set: { rb: 'rbar' }, cam: 'sec', cap: '<b>R-bar</b>: 교류 25kV 지하 구간(과천 · 분당 · 신분당선). R자 bar의 턱 사이에 전차선을 <b>가선 도르래로 끼워</b> 넣습니다.', at: 'rbsec', focus: ['rbsec', 'rbcw'] },
      { set: { rb: 'rbar' }, cap: 'R-bar는 <b>2,214㎟ · 1본 12m</b>, 접속금구로 잇고 <b>R-bar 브래킷</b>이 <b>10m 간격</b>으로 받칩니다. T-bar의 2배 간격이라 시공비가 줄어듭니다.', at: 'rbrk', focus: ['rbrk'] },
      { cam: 'side', cap: '긴 강체는 온도에 따라 늘어나므로 <b>400~600m마다 신축장치</b>(최대 500mm)를 두고, 절연구분장치는 bar 끝을 <b>약 70mm 위로 구부린</b> 2중 에어섹션입니다.', at: 'exp', focus: ['exp', 'rbsec2'] },
      { cam: 'full', cap: '정리: <b>T-bar</b>는 직류 · 5m 지지 · 용접, <b>R-bar</b>는 교류 · 10m 지지 · 접속금구입니다. 아래 버튼으로 두 방식을 바꿔 보고, <b>3D로 돌려보기</b>로 구조를 확인해 보세요.', at: 'barside', focus: [] },
    ] },
  { id: 'ocsgeo', tab: 'elec', ic: 'GEO', name: '전차선 높이 · 편위 · 기울기', scene: 'ocsgeo', ctl: ['ov_geo'], pins: [],
    steps: [
      { set: { geo: 'height' }, cap: '<b>전차선 높이</b>: 레일 면에서 전차선까지. 공칭 5,000~5,200mm, 일반철도 표준 <b>5,200mm</b>, 전동차 전용 지하 강체는 <b>4,750mm 이상</b>입니다.', at: 'cwh', focus: ['cwh', 'cwr'] },
      { set: { geo: 'stagger' }, cap: '<b>편위</b>: 전차선과 궤도 중심의 거리. 지그재그로 <b>200mm 표준 · 최대 250mm</b>, 강풍 · 승강장은 100mm 이하입니다.', at: 'zig', focus: ['zig'] },
      { set: { geo: 'stagger' }, cap: '250mm 근거: 차체가 흔들리면 팬터가 (5,200 − 585) × 32/610 = <b>242mm</b> 움직입니다. 집전판 유효 폭 1,000mm의 절반 500 − 242 = 258 → <b>250mm</b>.', at: 'zig', focus: [] },
      { set: { geo: 'curve' }, cap: '<b>곡선</b>: R 1,600m 미만은 지지점에서 <b>바깥쪽 200mm</b>, 경간 중앙은 <b>150mm</b>. 반경이 작을수록 <b>경간을 짧게</b> 합니다(R 300 이하 20m).', at: 'cwc', focus: ['cwc'] },
      { set: { geo: 'grade' }, cap: '<b>기울기</b>: 구름다리 밑처럼 높이가 바뀌는 곳은 천천히 바꿉니다. 150km/h 이상 1/1,000, 미만 3/1,000, 측선 15/1,000, 지하 강체 1/1,000 이하.', at: 'cwg', focus: ['cwg'] },
      { set: { geo: 'enc' }, cap: '<b>가고</b>: 지지점에서 조가선 ~ 전차선 간격. 표준 <b>960mm</b>, 낮은 구조물 밑은 710 · 500 · 180mm, 고속철도는 1,400mm 이상입니다.', at: 'gmsg', focus: ['gmsg', 'gcw'] },
      { set: { geo: 'cross' }, cap: '<b>건널선장치</b>: 분기 개소에서 두 전차선을 <b>교차금구</b>로 묶고 <b>균압선</b>으로 연결해 높이를 같게 합니다. 본선을 아래에 둡니다.', at: 'xfit', focus: ['xfit', 'xeq', 'xcov'] },
    ] },
  { id: 'ocssec', tab: 'elec', ic: 'SEC', name: '구분장치 · 절연구간 구조', scene: 'ocssec', ctl: ['ov_sec'], pins: [],
    steps: [
      { set: { sec: 'as' }, cap: '<b>에어섹션</b>: 두 전차선을 평행하게 겹쳐 두되 <b>공기 간격</b>으로 절연합니다. 팬터그래프는 끊김 없이 넘어가지만 두 구간은 전기적으로 나뉩니다.', at: 'secL', focus: ['secL', 'secR'] },
      { set: { sec: 'aj' }, cap: '<b>에어조인트</b>: 모양은 같지만 <b>연결선</b>으로 이어 같은 전원입니다. 전차선을 일정 길이마다 끝맺기 위한 <b>기계적</b> 구분장치입니다.', at: 'jumper', focus: ['jumper'] },
      { set: { sec: 'aa' }, cap: '<b>교교 절연구간 22m</b>: 2m FRP 절연체 11개. 변전소 앞에서 M상 · T상 같은 <b>이상(異相)</b> 전기를 나눕니다.', at: 'frp', focus: ['frp'] },
      { set: { sec: 'ad' }, cap: '<b>교직 절연구간 66m</b>: FRP 22m + 무가압 전차선 22m + FRP 22m. AC 25kV와 DC 1,500V 경계입니다.', at: 'dead', focus: ['frp', 'dead'] },
      { set: { sec: 'dbl' }, cap: '<b>이중 절연방식</b>: 절연체 대신 에어섹션 2개 사이에 약 <b>47m 무가압 구간</b>을 둡니다. 경부고속철도에서 씁니다.', at: 'secM2', focus: ['secM2'] },
      { cap: '절연구간은 반드시 <b>노치 off · 회생제동 차단 후 타행</b>으로 통과합니다. 운전 방법은 <b>절연 구간</b> 메뉴에서 직접 해볼 수 있어요.', at: 'secL', focus: [] },
    ] },
];
const at = TOPICS.findIndex(t => t.id === 'catenary');
TOPICS.splice(at + 1, 0, ...NEW);
})();
