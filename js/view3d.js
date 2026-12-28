/* =========================================================
   EMU CODEX 3D 뷰어 — 선(와이어프레임)으로 그린 311000호대 차량
   마우스: 왼쪽 드래그 회전 · 오른쪽(또는 Shift) 드래그 이동 · 휠 확대 · 더블클릭 초기화
   좌표(m): X 차량 길이 0~19.5, Y 좌우 ±1.56, Z 높이 (레일면 0)
   ========================================================= */
(() => {
const L = 19.5, W = 1.56, FLOOR = 1.15, SIDE = 3.05, ROOF = 3.72;
const COL = { fc: '#ffa64d', fg: '#e9eef3', fr: '#5fd38d', mech: '#ffa64d', psdf: '#3b434c', railHi: '#c7cdd4', tie: '#3a3f45', grid2: '#2a2e33', wire: '#c7cdd4', msg: '#6b747e', ins: '#ffa64d', body: '#59636e', bodyHi: '#8a97a6', win: '#3b434c', eq: '#d6e4f0', eqHi: '#ffcf5a', elec: '#7cc8ff', air: '#e9eef3', ctrl: '#ffcf5a', rail: '#3a3a3a', grid: '#161616', aux: '#b08cff', regen: '#5fd38d' };

/* ---------- 3D 그리기 도우미 (현재 모델 CUR에 쌓음) ---------- */
let CUR = null, MV = null;
window.SIMCTL = window.SIMCTL || { pause: false, spd: 1 };
const newModel = () => { MV = null; return (CUR = { segs: [], labels: [], flows: [] }); };
const ln = (a, b, c = 'body', w = 1) => CUR.segs.push([a, b, c, w, MV]);
const poly = (pts, c, w, close) => { for (let i = 0; i < pts.length - 1; i++) ln(pts[i], pts[i + 1], c, w); if (close) ln(pts[pts.length - 1], pts[0], c, w); };
const box = (x0, x1, y0, y1, z0, z1, c = 'eq', w = 1) => {
  const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => ln(v[a], v[b], c, w));
};
const circ = (cx, cy, cz, r, axis, c = 'eq', n = 28, w = 1, a0 = 0, a1 = Math.PI * 2) => {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * r, v = Math.sin(a) * r; pts.push(axis === 'x' ? [cx, cy + u, cz + v] : axis === 'y' ? [cx + u, cy, cz + v] : [cx + u, cy + v, cz]); }
  poly(pts, c, w);
};
const tank = (x0, x1, y, z, r, c = 'eq') => { circ(x0, y, z, r, 'x', c, 20); circ(x1, y, z, r, 'x', c, 20); [[0, r], [0, -r], [r, 0], [-r, 0]].forEach(([dy, dz]) => ln([x0, y + dy, z + dz], [x1, y + dy, z + dz], c)); };
const EQ = (id, part, name, x0, x1, y0, y1, z0, z1, sub) => { box(x0, x1, y0, y1, z0, z1, 'eq:' + id); CUR.labels.push({ id, part, name, sub, p: [(x0 + x1) / 2, (y0 + y1) / 2, z1 + 0.15], b: [x0, x1, y0, y1, z0, z1], mv: MV }); };
const LBL = (id, part, name, p, b) => CUR.labels.push({ id, part, name, p, b: b || [p[0] - .3, p[0] + .3, p[1] - .3, p[1] + .3, p[2] - .5, p[2]], nb: !b, mv: MV });
const FLOW = (k, pts, note) => CUR.flows.push({ k, pts, note });
/* 실제 치수 선로: 60kg 레일(높이 0.174, 머리폭 0.065, 저부폭 0.145), 궤간 1.435, PC침목 2.4×0.26×0.2 @0.6, 자갈도상 */
function TRACK3D(xa, xb, o = {}) {
  const G = 1.435, hy = G / 2 + 0.0325; // 레일 중심
  const prof = [[-0.0725, -0.174], [0.0725, -0.174], [0.0725, -0.162], [0.0083, -0.14], [0.0083, -0.05], [0.0325, -0.035], [0.0325, 0], [-0.0325, 0], [-0.0325, -0.035], [-0.0083, -0.05], [-0.0083, -0.14], [-0.0725, -0.162]];
  [-hy, hy].forEach(yc => {
    [xa, xb].forEach(x => poly(prof.map(([dy, dz]) => [x, yc + dy, dz]), 'rail', 1, true));
    [0, 1, 6, 7, 3, 9].forEach(i => ln([xa, yc + prof[i][0], prof[i][1]], [xb, yc + prof[i][0], prof[i][1]], i >= 6 ? 'railHi' : 'rail', i >= 6 ? 1.3 : 1));
  });
  const tz = -0.174;
  for (let x = Math.ceil(xa / 0.6) * 0.6; x <= xb; x += 0.6) {
    if (o.sparse && Math.round(x / 0.6) % 2) continue;
    box(x - 0.13, x + 0.13, -1.2, 1.2, tz - 0.2, tz, 'tie');
    [-hy, hy].forEach(yc => box(x - 0.08, x + 0.08, yc - 0.1, yc + 0.1, tz, tz + 0.012, 'tie')); // 체결장치
  }
  if (o.ballast !== false) { const bz = tz - 0.2, bt = tz - 0.05; poly([[xa, -1.9, bz - 0.3], [xa, -1.5, bt], [xa, 1.5, bt], [xa, 1.9, bz - 0.3]], 'grid2', 1); poly([[xb, -1.9, bz - 0.3], [xb, -1.5, bt], [xb, 1.5, bt], [xb, 1.9, bz - 0.3]], 'grid2', 1); [[-1.5, bt], [1.5, bt], [-1.9, bz - 0.3], [1.9, bz - 0.3]].forEach(([y, z]) => ln([xa, y, z], [xb, y, z], 'grid2')); }
}
/* 차륜 (플랜지 포함 단면 회전) */
function WHEEL3D(x, y, side) { const r = 0.43; circ(x, y, r, r, 'y', 'bodyHi', 26); circ(x, y + side * 0.07, r, r + 0.028, 'y', 'bodyHi', 26); circ(x, y, r, 0.3, 'y', 'body', 18); circ(x, y, r, 0.09, 'y', 'body', 10); }

/* ---------- 전동차 모델 ---------- */
function build(type, opt = {}) {
  if (!opt.keep) newModel();
  const flows = { push: (...a) => CUR.flows.push(...a) }, labels = { push: (...a) => CUR.labels.push(...a) };
  if (!opt.noTrack) TRACK3D(-4, L + 4);
  // 차체 단면 (Y,Z)
  const prof = [];
  prof.push([-W, FLOOR - 0.25], [-W, SIDE]);
  for (let i = 1; i < 8; i++) { const a = Math.PI - i / 8 * Math.PI; prof.push([Math.cos(a) * W, SIDE + Math.sin(a) * (ROOF - SIDE)]); }
  prof.push([W, SIDE], [W, FLOOR - 0.25]);
  const cab = type === 'TC';
  const x0 = cab ? 0.9 : 0.15, x1 = L - 0.15;
  [x0, x1].forEach(x => poly(prof.map(([y, z]) => [x, y, z]), 'bodyHi', 1, true));
  prof.forEach(([y, z], i) => ln([x0, y, z], [x1, y, z], i === 0 || i === prof.length - 1 || i === 1 || i === prof.length - 2 ? 'bodyHi' : 'body'));
  // 운전실 앞면
  if (cab) {
    const f = [[0, -W * .9, FLOOR - 0.25], [0, -W * .9, 2.2], [0.35, -W * .82, 3.2], [0.9, -W * .7, ROOF - 0.05], [0.9, W * .7, ROOF - 0.05], [0.35, W * .82, 3.2], [0, W * .9, 2.2], [0, W * .9, FLOOR - 0.25]];
    poly(f, 'bodyHi', 1, true);
    ln(f[0], [x0, -W, FLOOR - 0.25], 'bodyHi'); ln(f[7], [x0, W, FLOOR - 0.25], 'bodyHi'); ln(f[1], [x0, -W, 2.2], 'bodyHi'); ln(f[6], [x0, W, 2.2], 'bodyHi');
    ln(f[2], [x0, -W, 3.0], 'bodyHi'); ln(f[5], [x0, W, 3.0], 'bodyHi'); ln(f[3], [x0, -W * .7, ROOF - 0.05], 'bodyHi'); ln(f[4], [x0, W * .7, ROOF - 0.05], 'bodyHi');
    poly([[0.06, -W * .75, 2.35], [0.32, -W * .7, 3.05], [0.32, W * .7, 3.05], [0.06, W * .75, 2.35]], 'win', 1, true); // 전면창
    poly([[0.02, -W * .8, 1.75], [0.02, W * .8, 1.75]], 'aux'); poly([[0.02, -W * .8, 1.6], [0.02, W * .8, 1.6]], 'ctrl'); // 띠
    circ(0.01, -W * .6, 1.4, 0.1, 'x', 'bodyHi', 12); circ(0.01, W * .6, 1.4, 0.1, 'x', 'bodyHi', 12);
  } else { // 관통로
    [x0, x1].forEach(x => poly([[x, -0.5, FLOOR], [x, -0.5, 3.0], [x, 0.5, 3.0], [x, 0.5, FLOOR]], 'body'));
  }
  // 창 · 출입문 (양쪽)
  const doors = (cab ? [0.25, 0.44, 0.63, 0.82] : [0.13, 0.37, 0.63, 0.87]).map(k => L * k);
  const dw = 1.3;
  [-W, W].forEach(y => {
    doors.forEach(c => { poly([[c - dw / 2, y, FLOOR], [c - dw / 2, y, 3.0], [c + dw / 2, y, 3.0], [c + dw / 2, y, FLOOR]], 'bodyHi'); MV = 'cdl'; ln([c - .01, y, FLOOR], [c - .01, y, 3.0], 'body'); poly([[c - .5, y, 2.0], [c - .5, y, 2.75], [c - .1, y, 2.75], [c - .1, y, 2.0]], 'win', 1, true); MV = 'cdr'; ln([c + .01, y, FLOOR], [c + .01, y, 3.0], 'body'); poly([[c + .1, y, 2.0], [c + .1, y, 2.75], [c + .5, y, 2.75], [c + .5, y, 2.0]], 'win', 1, true); MV = null; });
    const edges = [cab ? 1.6 : x0 + 0.4, ...doors.flatMap(c => [c - dw / 2 - .25, c + dw / 2 + .25]), x1 - 0.4];
    for (let i = 0; i < edges.length; i += 2) { const a = edges[i], b = edges[i + 1]; if (b - a < 0.8) continue; poly([[a, y, 1.85], [a, y, 2.8], [b, y, 2.8], [b, y, 1.85]], 'win', 1, true); }
    [1.25, 1.4, 1.55].forEach(z => ln([x0, y, z], [x1, y, z], 'body'));
  });
  const dk = st => (st.scene === 'psd' ? st.psdK || 0 : st.scene === 'door' && typeof st.doorK === 'number' ? st.doorK : st.door ? 1 : 0);
  mvDef('cdl', dk, (k, p) => [p[0] - 0.62 * k, p[1], p[2]]); mvDef('cdr', dk, (k, p) => [p[0] + 0.62 * k, p[1], p[2]]);
  // 냉방장치
  [[4.2, 7.2], [12.3, 15.3]].forEach(([a, b]) => { if (type === 'Mp' && a < 6) return; box(a, b, -1.0, 1.0, ROOF - 0.05, ROOF + 0.3, 'body'); });

  // 대차 · 차륜 · 차축
  const bog = [2.75, L - 2.75];
  bog.forEach((bc, bi) => {
    box(bc - 1.4, bc + 1.4, -1.05, 1.05, 0.55, 0.85, 'bodyHi');
    [-1.05, 1.05].forEach(dx => {
      const ax = bc + dx; ln([ax, -0.9, 0.43], [ax, 0.9, 0.43], 'bodyHi');
      [-0.7175, 0.7175].forEach(y => WHEEL3D(ax, y, y < 0 ? 1 : -1));
      [-0.95, 0.95].forEach(y => { poly([[ax, y, 0.55], [ax - .1, y, 0.62], [ax + .1, y, 0.69], [ax - .1, y, 0.76], [ax, y, 0.85]], 'body'); });
    });
    [-0.95, 0.95].forEach(y => ln([bc, y, 0.85], [bc, y, FLOOR - 0.25], 'body')); // 공기스프링
    if (type !== 'TC') {
      [-1.05, 1.05].forEach((dx, j) => { const tx = bc + dx * 0.45; box(tx - 0.35, tx + 0.35, -0.45, 0.45, 0.22, 0.68, 'eq:tm' + bi + j); });
      labels.push({ id: 'tm' + bi, part: 'tm', name: 'TM 견인전동기', p: [bc, 0, 0.9], b: [bc - 0.9, bc + 0.9, -0.45, 0.45, 0.22, 0.68] });
    }
    // 제동통
    box(bc - 1.4, bc - 1.15, 0.6, 0.85, 0.45, 0.7, 'eq:bc' + bi);
    labels.push({ id: 'bc' + bi, part: type === 'TC' ? 'disc' : 'bc', name: type === 'TC' ? '디스크 제동' : 'BC 제동통', p: [bc - 1.3, 0.75, 0.8], b: [bc - 1.4, bc - 1.15, 0.6, 0.85, 0.45, 0.7] });
    if (type === 'TC') [-1.05, 1.05].forEach(dx => circ(bc + dx, 0, 0.43, 0.32, 'x', 'eq:bc' + bi, 22));
  });
  // 연결기
  if (!cab) { box(-0.2, x0, -0.15, 0.15, 0.85, 1.0, 'body'); }
  box(x1, L + 0.2, -0.15, 0.15, 0.85, 1.0, 'body');

  const U0 = 0.5, U1 = FLOOR - 0.3; // 하부 기기 높이
  const cat = (x) => [x, 0, 5.3];
  if (type === 'Mp') {
    // 옥상 특고압 기기
    const pz = ROOF + 0.05, px = 3.6;
    // 옥상 배치 (위에서 본 교재 · 강의 배치도 기준): 가운데 팬터그래프, 왼쪽 PT · 직류전압계용 저항기 · 공기압애자 · EGS,
    // 오른쪽 MCB · 직류피뢰기 · ADCg · 변류기 · 교류피뢰기 · 주퓨즈. 가운데 점선 = 특고압 모선
    const rz = y => SIDE + (ROOF - SIDE) * Math.sqrt(Math.max(0, 1 - (y / W) ** 2)) + 0.02;   // 그 자리 지붕 높이
    const LB = (id, part, name, b) => labels.push({ id, part, name, p: [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, b[5] + 0.15], b });
    // 애자 (갓이 여러 겹): 세로 · 가로
    const insV = (x, y, z0, h, r, c, n = 5) => { for (let i = 0; i <= n; i++) circ(x, y, z0 + h * i / n, i % 2 ? r : r * 0.62, 'z', c, 16); [[r * .62, 0], [-r * .62, 0], [0, r * .62], [0, -r * .62]].forEach(([dx, dy]) => ln([x + dx, y + dy, z0], [x + dx, y + dy, z0 + h], c)); };
    const insX = (x0, x1, y, z, r, c, n = 8) => { for (let i = 0; i <= n; i++) circ(x0 + (x1 - x0) * i / n, y, z, i % 2 ? r : r * 0.62, 'x', c, 16); [[r * .62, 0], [-r * .62, 0], [0, r * .62], [0, -r * .62]].forEach(([dy, dz]) => ln([x0, y + dy, z + dz], [x1, y + dy, z + dz], c)); };
    const cyl = (x0, x1, y, z, r, c, n = 16) => { circ(x0, y, z, r, 'x', c, n); circ(x1, y, z, r, 'x', c, n); [[0, r], [0, -r], [r, 0], [-r, 0]].forEach(([dy, dz]) => ln([x0, y + dy, z + dz], [x1, y + dy, z + dz], c)); };
    // 팬터그래프: 받침 틀 + 네 귀퉁이 지지애자 (팔 모양은 그대로)
    const f0 = px - 0.95, f1 = px + 0.95;
    const fz = pz + 0.18;
    [[f0, -0.85], [f1, -0.85], [f0, 0.85], [f1, 0.85]].forEach(([x, y]) => insV(x, y, rz(y), fz - rz(y), 0.07, 'eq:pan', 3));
    poly([[f0, -0.85, fz], [f1, -0.85, fz], [f1, 0.85, fz], [f0, 0.85, fz]], 'eq:pan', 1.3, true);
    [-0.3, 0.3].forEach(y => ln([f0, y, fz], [f1, y, fz], 'eq:pan'));
    MV = 'pan'; poly([[px + 0.7, 0, fz], [px - 0.2, 0, 4.55], [px + 0.4, 0, 5.3]], 'eq:pan', 1.4); poly([[px + 0.4, -0.85, 5.3], [px + 0.4, 0.85, 5.3]], 'eq:pan', 2);
    labels.push({ id: 'pan', part: 'pan', name: 'Pan 팬터그래프', p: [px + 0.4, 0, 5.45], b: [f0, f1, -0.9, 0.9, pz, 5.3], mv: 'pan' }); MV = null;
    const pb = fz; mvDef('pan', st => (st.panUp === false ? 0 : 1), (k, p) => [p[0], p[1], pb + (p[2] - pb) * (0.12 + 0.88 * k)], 1.6);
    // 왼쪽: 계기용변압기 PT (몸통 + 부싱이 팬터그래프 쪽으로)
    { const y = 0.6, z = rz(y); box(1.05, 1.75, y - 0.28, y + 0.28, z, z + 0.42, 'eq:pt'); box(1.75, 2.0, y - 0.22, y + 0.22, z + 0.05, z + 0.37, 'eq:pt'); insX(2.0, 2.45, y, z + 0.21, 0.1, 'eq:pt', 4);
      LB('pt', 'pt', 'PT 계기용변압기', [1.05, 2.45, y - 0.28, y + 0.28, z, z + 0.42]); }
    // 직류전압계용 저항기
    { const y = -0.35, z = rz(y); box(1.0, 1.95, y - 0.22, y + 0.22, z, z + 0.22, 'eq:dcvr'); for (let x = 1.1; x < 1.9; x += 0.16) ln([x, y - 0.22, z + 0.22], [x, y + 0.22, z + 0.22], 'eq:dcvr');
      LB('dcvr', 'dcvr', '직류전압계용 저항기', [1.0, 1.95, y - 0.22, y + 0.22, z, z + 0.22]); }
    // 공기압애자 (지지애자)
    { const y = -0.35, z = rz(y); insV(2.35, y, z, 0.32, 0.1, 'eq:sins', 5); LB('sins', 'sins', '공기압애자', [2.25, 2.45, y - 0.1, y + 0.1, z, z + 0.32]); }
    // 비상접지스위치 EGS (틀 + 접지 날)
    { const y = -0.95, z = rz(y); box(1.95, 2.55, y - 0.12, y + 0.12, z, z + 0.08, 'eq:egs'); insV(2.05, y, z + 0.08, 0.18, 0.06, 'eq:egs', 3); ln([2.05, y, z + 0.26], [2.5, y + 0.2, z + 0.34], 'eq:egs', 2.2); ln([2.5, y + 0.2, z + 0.34], [2.62, y + 0.24, z + 0.36], 'eq:egs', 3);
      LB('egs', 'egs', 'EGS 비상접지스위치', [1.95, 2.62, y - 0.12, y + 0.24, z, z + 0.36]); }
    // 오른쪽: 주차단기 MCB (갓 애자가 가로로 + 차단부 · 조작 상자)
    { const y = 0.55, z = rz(y); box(6.35, 6.75, y - 0.25, y + 0.25, z, z + 0.45, 'eq:mcb'); insX(5.25, 5.85, y, z + 0.3, 0.13, 'eq:mcb', 8); insX(5.85, 6.35, y, z + 0.3, 0.11, 'eq:mcb', 6); insV(5.4, y, z, 0.17, 0.05, 'eq:mcb', 2);
      LB('mcb', 'mcb', 'MCB 주차단기', [5.25, 6.75, y - 0.25, y + 0.25, z, z + 0.45]); }
    // 직류피뢰기 DCArr
    { const y = 0.6, z = rz(y); insV(7.05, y, z + 0.05, 0.38, 0.11, 'eq:dcarr', 6); box(6.9, 7.2, y - 0.15, y + 0.15, z, z + 0.05, 'eq:dcarr');
      LB('dcarr', 'dcarr', 'DCArr 직류피뢰기', [6.9, 7.2, y - 0.15, y + 0.15, z, z + 0.43]); }
    // 교직절환기 ADCg (상자 + 회전 접점)
    { const y = -0.2, z = rz(y); box(5.25, 6.65, y - 0.45, y + 0.45, z, z + 0.3, 'eq:adcg'); circ(5.85, y + 0.2, z + 0.34, 0.16, 'z', 'eq:adcg', 18); ln([5.85, y + 0.2, z + 0.34], [6.05, y + 0.28, z + 0.34], 'eq:adcg', 2); insV(5.85, y + 0.2, z + 0.3, 0.04, 0.16, 'eq:adcg', 1);
      ln([5.75, y - 0.25, z + 0.3], [6.4, y - 0.25, z + 0.3], 'eq:adcg', 2.4); circ(6.4, y - 0.25, z + 0.3, 0.06, 'z', 'eq:adcg', 10);
      LB('adcg', 'adcg', 'ADCg 교직절환기', [5.25, 6.65, y - 0.45, y + 0.45, z, z + 0.38]); }
    // 변류기 CT
    { const y = 0.05, z = rz(y); circ(7.1, y, z + 0.22, 0.16, 'x', 'eq:rct', 18); circ(7.2, y, z + 0.22, 0.16, 'x', 'eq:rct', 18); box(7.05, 7.25, y - 0.18, y + 0.18, z, z + 0.06, 'eq:rct');
      LB('rct', 'rct', '변류기 (CT)', [7.0, 7.3, y - 0.18, y + 0.18, z, z + 0.38]); }
    // 교류피뢰기 ACArr
    { const y = -0.8, z = rz(y); insV(5.0, y, z + 0.05, 0.36, 0.13, 'eq:acarr', 6); box(4.85, 5.15, y - 0.15, y + 0.15, z, z + 0.05, 'eq:acarr');
      LB('acarr', 'acarr', 'ACArr 교류피뢰기', [4.85, 5.15, y - 0.15, y + 0.15, z, z + 0.41]); }
    // 주퓨즈 MFs (가로 통)
    { const y = -0.95, z = rz(y) + 0.14; cyl(5.6, 6.7, y, z, 0.07, 'eq:mfs', 12); box(6.7, 6.9, y - 0.08, y + 0.08, z - 0.08, z + 0.08, 'eq:mfs'); insV(5.7, y, z - 0.14, 0.07, 0.04, 'eq:mfs', 1); insV(6.6, y, z - 0.14, 0.07, 0.04, 'eq:mfs', 1);
      LB('mfs', 'mfs', 'MFs 주퓨즈', [5.55, 6.9, y - 0.1, y + 0.1, z - 0.14, z + 0.08]); }
    // 특고압 모선 (옥상 가운데) · 연결선
    const bz = pz + 0.5;
    [[1.95, 0], [2.35, 0], [px - 0.95, 0], [px + 0.95, 0], [5.4, 0], [7.4, 0]].forEach(([x], i, a) => { if (i) ln([a[i - 1][0], 0, bz], [x, 0, bz], 'eq:bus', 1.2); });
    ln([2.35, -0.35, rz(-0.35) + 0.32], [2.35, 0, bz], 'eq:bus'); ln([2.45, 0.6, rz(0.6) + 0.21], [2.6, 0, bz], 'eq:bus');
    ln([5.25, 0.55, rz(0.55) + 0.3], [5.1, 0, bz], 'eq:bus'); ln([6.75, 0.55, rz(0.55) + 0.3], [7.05, 0.6, rz(0.6) + 0.43], 'eq:bus');
    ln([7.05, 0.6, rz(0.6) + 0.43], [7.15, 0.05, rz(0.05) + 0.38], 'eq:bus'); ln([5.0, -0.8, rz(-0.8) + 0.41], [5.1, 0, bz], 'eq:bus'); ln([6.9, -0.95, rz(-0.95) + 0.14], [7.4, -0.3, bz], 'eq:bus');
    LB('bus', 'pan', '특고압 모선', [1.95, 7.4, -0.05, 0.05, bz - 0.05, bz]);
    ln([-3, 0, 5.3], [L + 3, 0, 5.3], 'wire', 1.3); // 전차선
    // 하부
    EQ('mt', 'mt', 'MT 주변압기', 6.0, 9.4, -1.1, 1.1, U0 - 0.1, U1, '하부');
    EQ('ci', 'ci', 'C/I 주변환장치', 10.0, 13.0, -1.2, 0.2, U0, U1);
    EQ('fl', 'fl', 'FL 필터리액터', 4.2, 5.4, -1.0, 0.0, U0 + 0.1, U1);
    EQ('acm', 'acm', 'ACM (객실 의자 밑)', 9.2, 10.2, -1.45, -0.9, FLOOR, FLOOR + 0.45);
    tank(14.0, 16.0, 0.7, 0.75, 0.25, 'eq:mr'); labels.push({ id: 'mr', part: 'mr', name: 'MR 주공기통', p: [15, 0.7, 1.1], b: [14, 16, 0.45, 0.95, 0.5, 1.0] });
    flows.push({ k: 'elec', pts: [cat(px + 0.4), [px + 0.4, 0, 5.3], [px - 0.2, 0, 4.55], [px + 0.7, 0, pz + 0.2], [px + 0.95, 0, pz + 0.5], [5.1, 0, pz + 0.5], [5.25, 0.55, pz + 0.25], [6.75, 0.55, pz + 0.25], [6.6, -0.2, pz + 0.3], [7.4, -0.3, pz + 0.5], [8.6, 0, pz + 0.15], [8.6, 1.35, pz], [8.6, 1.35, U1], [7.7, 0, U1]] });
    flows.push({ k: 'elec', pts: [[9.4, -0.5, 0.8], [10.0, -0.5, 0.8]] });
    flows.push({ k: 'elec', pts: [[13.0, -0.5, 0.8], [L - 2.75, -0.5, 0.75], [L - 2.75 + 0.47, 0, 0.5]] });
    flows.push({ k: 'elec', pts: [[10.0, -0.9, 0.8], [2.75, -0.9, 0.75], [2.75 + 0.47, 0, 0.5]] });
    flows.push({ k: 'elec', pts: [[7.7, 0.9, 0.7], [0, 0.9, 0.7], [-1.0, 0.9, 0.7]], note: "→ 옆 M차 C/I" });
    flows.push({ k: 'air', pts: [[9.7, -1.2, FLOOR + 0.2], [9.7, -1.4, FLOOR + 1.0], [9.7, -1.4, ROOF - 0.2], [px, -0.4, pz + 0.1]] });
    flows.push({ k: 'air', pts: [[14.0, 0.7, 0.75], [2.75 - 1.27, 0.72, 0.6]] }, { k: 'air', pts: [[16.0, 0.7, 0.75], [L - 2.75 - 1.27, 0.72, 0.6]] });
  }
  if (type === 'M') {
    EQ('ci', 'ci', 'C/I 주변환장치', 6.5, 10.0, -1.2, 0.4, U0, U1);
    EQ('fl', 'fl', 'FL 필터리액터', 11.0, 12.2, -1.0, 0.0, U0 + 0.1, U1);
    tank(13.5, 15.5, 0.7, 0.75, 0.25, 'eq:mr'); labels.push({ id: 'mr', part: 'mr', name: 'MR 주공기통', p: [14.5, 0.7, 1.1], b: [13.5, 15.5, 0.45, 0.95, 0.5, 1.0] });
    flows.push({ k: 'elec', pts: [[L + 1.0, 0.9, 0.7], [L, 0.9, 0.7], [10.0, 0.9, 0.7], [9.0, 0, U1]], note: "M'차 MT에서" });
    flows.push({ k: 'elec', pts: [[6.5, -0.5, 0.8], [2.75, -0.5, 0.75], [2.75 + 0.47, 0, 0.5]] }, { k: 'elec', pts: [[10.0, -0.5, 0.8], [L - 2.75, -0.5, 0.75], [L - 2.75 + 0.47, 0, 0.5]] });
    flows.push({ k: 'air', pts: [[13.5, 0.7, 0.75], [2.75 - 1.27, 0.72, 0.6]] }, { k: 'air', pts: [[15.5, 0.7, 0.75], [L - 2.75 - 1.27, 0.72, 0.6]] });
  }
  if (type === 'TC') {
    EQ('siv', 'siv', 'SIV 보조전원', 5.2, 8.4, -1.2, 0.6, U0, U1);
    EQ('cm', 'cm', 'CM 공기압축기', 9.4, 11.4, -1.1, 0.3, U0, U1);
    EQ('bat', 'bat', 'Bat 축전지', 12.2, 13.8, -1.2, -0.1, U0 + 0.1, U1);
    tank(14.4, 16.4, 0.7, 0.75, 0.25, 'eq:mr'); labels.push({ id: 'mr', part: 'mr', name: 'MR 주공기통', p: [15.4, 0.7, 1.1], b: [14.4, 16.4, 0.45, 0.95, 0.5, 1.0] });
    EQ('desk', 'tc', '운전실', 1.2, 2.4, -1.2, 1.2, FLOOR, FLOOR + 1.0);
    flows.push({ k: 'elec', pts: [[L + 1.0, 0.9, 0.7], [L, 0.9, 0.7], [8.4, 0.9, 0.7], [7.0, 0.3, U1]], note: 'DC 1,800V / 1,500V' });
    flows.push({ k: 'aux', pts: [[8.4, -0.5, 0.8], [9.4, -0.5, 0.8]] }, { k: 'aux', pts: [[8.0, 0.4, U1], [8.0, 1.3, U1], [8.0, 1.3, FLOOR + 0.1], [L - 0.5, 1.3, FLOOR + 0.1]], note: 'AC 440V → 냉난방' });
    flows.push({ k: 'air', pts: [[11.4, -0.4, 0.8], [14.4, 0.7, 0.75]] }, { k: 'air', pts: [[14.4, 0.7, 0.75], [2.75 - 1.27, 0.72, 0.6]] }, { k: 'air', pts: [[16.4, 0.7, 0.75], [L - 2.75 - 1.27, 0.72, 0.6]] });
    flows.push({ k: 'air', pts: [[16.4, 0.95, 0.95], [L + 1.0, 0.95, 0.95]], note: '주공기관 → 다음 차량' });
  }
  return CUR;
}

/* ---------- 기타 3D 모델 ---------- */
/* 대차 (구동 대차: 견인전동기·기어·답면제동 / 부수 대차: 디스크) */
function buildBogie(motor = true) {
  newModel(); TRACK3D(-3, 3);
  const wb = 2.1, ax = [-wb / 2, wb / 2];
  // 대차틀 (측틀 2 + 횡빔)
  [-1.0, 1.0].forEach(y => { poly([[-1.5, y, 0.62], [-1.25, y, 0.75], [-0.45, y, 0.75], [-0.3, y, 0.6], [0.3, y, 0.6], [0.45, y, 0.75], [1.25, y, 0.75], [1.5, y, 0.62]], 'eq:frame', 1.4); poly([[-1.5, y, 0.5], [1.5, y, 0.5]], 'eq:frame'); });
  box(-0.3, 0.3, -1.0, 1.0, 0.5, 0.6, 'eq:frame');
  LBL('frame', 'wheel', '대차틀', [0, -1.0, 0.95], [-1.5, 1.5, -1.05, -0.95, 0.5, 0.75]);
  ax.forEach((x, i) => {
    ln([x, -0.95, 0.43], [x, 0.95, 0.43], 'bodyHi', 1.4);
    [-0.7175, 0.7175].forEach(y => WHEEL3D(x, y, y < 0 ? 1 : -1));
    [-1.0, 1.0].forEach(y => { box(x - 0.15, x + 0.15, y - 0.1, y + 0.1, 0.33, 0.53, 'eq:axb'); poly([[x, y, 0.53], [x - .06, y, 0.56], [x + .06, y, 0.59], [x - .06, y, 0.62], [x, y, 0.65]], 'eq:spr', 1.2); });
    if (motor) {
      box(x * 0.25 - 0.35, x * 0.25 + 0.35, -0.42, 0.32, 0.2, 0.66, 'eq:tm' + i); // TM
      box(x - 0.1 * Math.sign(x), x - 0.35 * Math.sign(x), 0.32, 0.6, 0.18, 0.68, 'eq:gear' + i); // 기어박스
      FLOW('elec', [[x * 0.25, -0.05, 0.9], [x * 0.25, -0.05, 0.66]]);
      FLOW('mech', [[x * 0.25, 0.45, 0.43], [x, 0.45, 0.43]]);
      [-1, 1].forEach(s2 => box(x + s2 * 0.47, x + s2 * 0.55, s2 < 0 ? -0.85 : -0.85, -0.6, 0.25, 0.6, 'eq:shoe' + i)); // 답면 제륜자
    } else {
      [-0.25, 0.25].forEach(dy => { circ(x, dy, 0.43, 0.32, 'y', 'eq:disc' + i, 24); box(x - 0.08, x + 0.08, dy - 0.03, dy + 0.03, 0.72, 0.8, 'eq:cal' + i); });
    }
  });
  if (motor) { LBL('tm0', 'tm', 'TM 견인전동기', [-0.26, -0.05, 0.8], [-0.61, 0.09, -0.42, 0.32, 0.2, 0.66]); LBL('gear0', 'wheel', '기어장치 (감속)', [-0.8, 0.46, 0.8], [-1.0, -0.7, 0.32, 0.6, 0.18, 0.68]); LBL('shoe0', 'bc', '제륜자 (답면제동)', [-1.55, -0.72, 0.7], [-1.6, -1.5, -0.85, -0.6, 0.25, 0.6]); }
  else { LBL('disc0', 'disc', '디스크 · 캘리퍼', [-1.05, 0.25, 0.95], [-1.13, -0.97, -0.3, 0.3, 0.1, 0.8]); }
  LBL('axb', 'wheel', '축상 · 1차 스프링', [1.05, 1.0, 0.8], [0.9, 1.2, 0.9, 1.1, 0.33, 0.65]);
  // 공기스프링 · 볼스터
  [-1.0, 1.0].forEach(y => { circ(0, y, 0.75, 0.22, 'z', 'eq:asp', 18); circ(0, y, 0.95, 0.22, 'z', 'eq:asp', 18); });
  LBL('asp', 'blend', '공기스프링 (2차 현가)', [0, 1.0, 1.1], [-0.22, 0.22, 0.78, 1.22, 0.75, 0.95]);
  box(-0.3, 0.3, -1.2, 1.2, 0.95, 1.05, 'body');
  FLOW('air', [[0.6, 1.25, 1.0], [0, 1.0, 0.95]], 'MR → LV → 공기스프링');
  LBL('rail', 'track', '60kg 레일 · PC침목', [2.6, 0.75, 0.15], [2.3, 3, 0.6, 0.9, -0.17, 0]);
  return Object.assign(CUR, { c: [0, 0, 0.5], d: 7.5 });
}
/* 가공전차선 (심플 커티너리) + 선로 + M'차 */
function buildCat() {
  newModel(); TRACK3D(-22, 42, { sparse: true });
  build('Mp', { keep: true, noTrack: true });
  const span = 40, poles = [-20, 20], hC = 5.2, hM = 6.16;
  poles.forEach((px, i) => {
    const py = -3.2; box(px - .15, px + .15, py - .15, py + .15, -0.2, 8.0, 'eq:pole' + i);
    poly([[px, py, 7.2], [px, 0.3, hM]], 'eq:pole' + i, 1.2); poly([[px, py, 6.2], [px, 0.3 * (i ? -1 : 1), hC + 0.3]], 'eq:pole' + i, 1.2); // 가동브래킷
    poly([[px, 0.3 * (i ? -1 : 1), hC + 0.3], [px + 1.2, 0.2 * (i ? -1 : 1), hC]], 'eq:steady', 1.2); // 곡선당김장치
    [[px, py + 0.4, 7.2], [px, py + 0.4, 6.2]].forEach(p => circ(...p, 0.1, 'y', 'ins', 8)); // 애자
    ln([px, py, 8.0], [px, py - 0.6, 8.0], 'eq:pole' + i);
  });
  LBL('pole0', 'pole', '전주 · 가동브래킷', [-20, -3.2, 8.2], [-20.2, -19.8, -3.4, -3, 0, 8]);
  LBL('steady0', 'steady', '곡선당김장치', [-18.8, 0.3, 4.9], [-20, -18.8, 0.1, 0.4, 5.1, 5.5]);
  // 조가선 (현수) · 드로퍼 · 전차선 (편위 지그재그 ±0.2m)
  const N = 40; let msg = [], cw = [];
  for (let k = 0; k <= N; k++) { const x = -20 + span * k / N, t = k / N; const z = hM - 4 * 0.75 * t * (1 - t); const y = 0.3 * (1 - 2 * t); msg.push([x, y * 0.3, z]); cw.push([x, y, hC]); }
  poly(msg, 'msg', 1.2); poly(cw, 'wire', 1.5);
  for (let k = 1; k < 8; k++) { const i = Math.round(N * k / 8); ln(msg[i], cw[i], 'eq:dropper', 1); }
  [[-26, -20], [20, 26]].forEach(([a, b]) => { ln([a, 0, hM], [b, 0, hM], 'msg'); ln([a, 0, hC], [b, 0, hC], 'wire', 1.5); });
  ln([-26, -3.6, 8.0], [46, -3.6, 8.0], 'eq:af', 1.2); LBL('af', 'af', '급전선 (AF)', [30, -3.6, 8.2]);
  LBL('msg', 'msg', '조가선', [0, 0, hM - 0.5]); LBL('dropper', 'dropper', '행거 · 드로퍼', [5, 0.1, 5.6]); LBL('cat', 'cat', '전차선 (높이 5.2m)', [12, 0.2, hC + 0.15]);
  LBL('track', 'track', '선로 (궤간 1,435mm)', [36, 0.8, 0.2]);
  FLOW('elec', [[-24, 0, hC], [3.95, 0, hC], [3.95, 0, 4.55]], 'AC 25kV');
  return Object.assign(CUR, { c: [6, 0, 3.2], d: 34 });
}
/* 지하 강체가선 + 터널 */
function buildRigid() {
  newModel(); TRACK3D(-12, 32, { sparse: true });
  build('Mp', { keep: true, noTrack: true });
  const R = 3.6, zc = 2.3;
  [-12, 0, 12, 24, 32].forEach(x => circ(x, 0, zc, R, 'x', 'grid2', 30, 1, 0, Math.PI));
  [[-R, zc], [R, zc]].forEach(([y, z]) => ln([-12, y, z], [32, y, z], 'grid2'));
  ln([-12, 0, zc + R], [32, 0, zc + R], 'grid2'); ln([-12, -R, 0], [32, -R, 0], 'grid2'); ln([-12, R, 0], [32, R, 0], 'grid2');
  for (let x = -10; x <= 30; x += 8) { ln([x, 0, zc + R], [x, 0, 5.35], 'eq:hasu', 1.2); circ(x, 0, 5.5, 0.08, 'x', 'ins', 8); }
  box(-12, 32, -0.06, 0.06, 5.15, 5.3, 'eq:rigid', 1.3);
  LBL('rigid', 'rigid', '강체가선 (T-bar + 전차선)', [10, 0, 5.4], [-12, 32, -0.06, 0.06, 5.15, 5.3]); LBL('hasu', 'hasu', '지지금구 · 애자', [-10, 0, 5.9]);
  FLOW('elec', [[-11, 0, 5.15], [3.95, 0, 5.15], [3.95, 0, 4.55]], 'DC 1,500V');
  return Object.assign(CUR, { c: [8, 0, 2.5], d: 26 });
}
/* 출입문 (차체 측벽 단면 + 도어엔진) */
function buildDoor() {
  newModel(); TRACK3D(-1, 4, { ballast: false });
  const y = 1.56, z0 = 1.15, z1 = 3.0;
  poly([[-1, y, z0], [-1, y, 3.4], [4, y, 3.4], [4, y, z0]], 'bodyHi', 1, true);
  poly([[0.85, y, z0], [0.85, y, z1], [2.15, y, z1], [2.15, y, z0]], 'bodyHi', 1.2, true);
  [[0.85, 1.5], [1.5, 2.15]].forEach(([a, b], i) => { MV = i ? 'dr' : 'dl'; poly([[a, y - 0.03, z0 + 0.02], [a, y - 0.03, z1 - 0.02], [b, y - 0.03, z1 - 0.02], [b, y - 0.03, z0 + 0.02]], 'eq:leaf' + i, 1.2, true); poly([[a + .1, y - .03, 2.0], [a + .1, y - .03, 2.75], [b - .1, y - .03, 2.75], [b - .1, y - .03, 2.0]], 'win', 1, true); MV = null; });
  const dk = st => (typeof st.doorK === 'number' && st.scene === 'door' ? st.doorK : st.door ? 1 : 0);
  mvDef('dl', dk, (k, p) => [p[0] - 0.6 * k, p[1], p[2]], 3); mvDef('dr', dk, (k, p) => [p[0] + 0.6 * k, p[1], p[2]], 3);
  CUR.labels.push({ id: 'leaf0', part: 'door', name: '출입문 (폭 1.3m · 높이 1.85m)', p: [1.2, y, 2.6], b: [0.85, 1.5, y - .05, y, z0, z1], mv: 'dl' }, { id: 'leaf1', part: 'door', name: '출입문 (오른쪽)', p: [1.8, y, 1.6], b: [1.5, 2.15, y - .05, y, z0, z1], mv: 'dr' });
  ln([0.2, y - .12, 3.1], [2.8, y - .12, 3.1], 'eq:rail', 1.6); LBL('drail', 'door', '도어 레일 · 행거', [2.6, y - .12, 3.2], [0.2, 2.8, y - .15, y - .1, 3.05, 3.15]);
  tank(1.6, 2.6, y - 0.35, 3.2, 0.06, 'eq:engine'); LBL('engine', 'door', '도어엔진 (공기 실린더)', [2.1, y - .35, 3.35], [1.6, 2.6, y - .45, y - .25, 3.1, 3.3]);
  circ(1.5, y - .35, 3.06, 0.06, 'y', 'eq:pin', 12); LBL('pin', 'door', '랙 · 피니언', [1.3, y - .35, 3.0]);
  box(2.8, 3.2, y - .5, y - .2, 3.0, 3.3, 'eq:dmv'); LBL('dmv', 'dmv', 'DMV 전자밸브', [3.0, y - .35, 3.45], [2.8, 3.2, y - .5, y - .2, 3.0, 3.3]);
  FLOW('air', [[3.0, y - .35, 3.0], [2.6, y - .35, 3.2]], '열림측 공기');
  ln([0.85, y - .1, z0], [2.15, y - .1, z0], 'eq:sill', 1.4);
  box(-1, 4, -1.56, 1.56, z0 - .05, z0, 'body');
  return Object.assign(CUR, { c: [1.5, 0.8, 2.2], d: 7 });
}
/* 승강장 + PSD + 열차 */
function buildPsd() {
  newModel(); TRACK3D(-4, 24);
  build('M', { keep: true, noTrack: true });
  const py = 1.56 + 0.1, pz = 1.15;
  box(-4, 24, py, py + 5, -0.5, pz, 'grid2'); // 승강장
  LBL('plat', 'station', '승강장', [22, py + 3, pz + 0.1]);
  const doors = [0.13, 0.37, 0.63, 0.87].map(k => 19.5 * k);
  for (let x = -3; x < 23; x += 1.0) ln([x, py + 0.05, pz], [x, py + 0.05, pz + 2.1], 'psdf');
  ln([-3.5, py + 0.05, pz + 2.1], [23.5, py + 0.05, pz + 2.1], 'eq:psd', 1.4); ln([-3.5, py + 0.05, pz + 2.6], [23.5, py + 0.05, pz + 2.6], 'eq:psd', 1.4);
  doors.forEach((c, i) => {
    poly([[c - 1.0, py + .05, pz], [c - 1.0, py + .05, pz + 2.1], [c + 1.0, py + .05, pz + 2.1], [c + 1.0, py + .05, pz]], 'psdf', 1.2, true);
    [[-1, 'pl'], [1, 'pr']].forEach(([sg, m]) => { MV = m; const a = c, b = c + sg * 0.98; poly([[a, py + .12, pz + .02], [a, py + .12, pz + 2.06], [b, py + .12, pz + 2.06], [b, py + .12, pz + .02]], 'eq:psdd' + i, 1.5, true); poly([[a + sg * .15, py + .12, pz + .5], [a + sg * .15, py + .12, pz + 1.9], [b - sg * .15, py + .12, pz + 1.9], [b - sg * .15, py + .12, pz + .5]], 'win', 1, true); MV = null; });
  });
  const pk = st => (st.scene === 'psd' ? st.psdK || 0 : st.door ? 1 : 0);
  mvDef('pl', pk, (k, p) => [p[0] - 0.95 * k, p[1], p[2]], 3); mvDef('pr', pk, (k, p) => [p[0] + 0.95 * k, p[1], p[2]], 3);
  LBL('psdd1', 'psd', '가동문 (차량 출입문 위치)', [doors[1], py, pz + 2.25], [doors[1] - 1, doors[1] + 1, py, py + .1, pz, pz + 2.1]);
  LBL('psd', 'psd', '상부 하우징 (DCU · 모터 · 벨트)', [10, py, pz + 2.75], [-3.5, 23.5, py, py + .1, pz + 2.1, pz + 2.6]);
  LBL('fix', 'psd', '고정문', [doors[2] + 2.5, py, pz + 1.0]);
  return Object.assign(CUR, { c: [9.75, 1.5, 1.8], d: 22 });
}
/* ===== 5차: 고속 KTX-산천 · 7700호대 DL · 8200호대 EL ===== */
/* KTX-산천: 동력차(PC) 산천어 모양 앞머리 + 연접 객차 */
function buildKtx() {
  newModel(); TRACK3D(-2, 50, { sparse: true });
  const W2 = 1.45, NL = 7.5;
  const sec = x => {
    const t = Math.min(1, x / NL), e = 1 - Math.pow(1 - t, 2.2);
    const w = W2 * (0.28 + 0.72 * Math.sqrt(t)), zb = 0.95 + 0.3 * (1 - t), zt = 1.3 + (3.8 - 1.3) * e;
    return Array.from({ length: 11 }, (_, i) => { const a = Math.PI * i / 10; return [x, Math.cos(a) * w, zb + (zt - zb) * Math.pow(Math.sin(a), 0.5)]; });
  };
  const xs = [0.2, 0.7, 1.4, 2.3, 3.4, 4.7, 6.1, 7.5, 12, 17, 22.4];
  const S2 = xs.map(sec);
  S2.forEach((p, i) => { poly(p, i === S2.length - 1 || i === 7 ? 'bodyHi' : 'body'); ln(p[0], p[10], 'body'); });
  [0, 1, 3, 5, 7, 9, 10].forEach(k => poly(S2.map(p => p[k]), k === 0 || k === 10 || k === 5 ? 'bodyHi' : 'body'));
  S2[0].forEach(p => ln([0, 0, 1.2], p, 'body'));
  // 앞유리 (산천어 눈 부분) · 전조등 띠
  const ws = [sec(4.4), sec(6.4)];
  poly([ws[0][3], ws[0][5], ws[0][7], ws[1][7], ws[1][5], ws[1][3]].map(([x, y, z]) => [x, y, z + 0.02]), 'win', 1.2, true);
  poly([sec(1.2)[1], sec(2.6)[1], sec(2.6)[0]], 'ctrl'); poly([sec(1.2)[9], sec(2.6)[9], sec(2.6)[10]], 'ctrl');
  LBL('nose', 'ktx', '산천어 모양 앞머리 (공기저항 ↓)', [2.2, 0, 2.4]);
  // 측창 · 출입문
  [-W2, W2].forEach(y => { for (let x = 9; x < 21.5; x += 2.2) poly([[x, y, 2.3], [x, y, 2.9], [x + 1.3, y, 2.9], [x + 1.3, y, 2.3]], 'win', 1, true); });
  // 기기
  EQ('kmt', 'mt', '주변압기 (하부 중앙)', 9, 13, -1.0, 1.0, 0.45, 1.0);
  EQ('kcon', 'conv', 'MB 모터블록 (컨버터 · IGBT 인버터)', 13.5, 19, -1.2, 1.2, 1.05, 2.8);
  EQ('kvcb', 'mcb', 'VCB 주차단기', 12, 13.2, -0.4, 0.4, 3.8, 4.15);
  // 싱글암 팬터그래프
  box(15.2, 16.6, -0.5, 0.5, 3.8, 3.92, 'eq:kpan'); poly([[16.4, 0, 3.92], [15.3, 0, 4.6], [16.3, 0, 5.3]], 'eq:kpan', 1.5); ln([16.3, -0.85, 5.3], [16.3, 0.85, 5.3], 'eq:kpan', 2.2);
  LBL('kpan', 'pan', '싱글암 팬터그래프', [16.3, 0, 5.5], [15.2, 16.6, -0.85, 0.85, 3.8, 5.3]);
  ln([-2, 0, 5.3], [50, 0, 5.3], 'wire', 1.2);
  // 동력대차 2개 (축마다 견인전동기 = PC당 4대)
  [4.8, 18.6].forEach((bc, j) => { box(bc - 1.75, bc + 1.75, -1.05, 1.05, 0.55, 0.85, 'bodyHi'); [-1.5, 1.5].forEach(dx => { [-0.7175, 0.7175].forEach(y => WHEEL3D(bc + dx, y, y < 0 ? 1 : -1)); box(bc + dx - .35, bc + dx + .35, -.4, .4, .2, .65, 'eq:ktm' + j); }); });
  LBL('ktm0', 'tm', '견인전동기 (3상 유도 1,100kW)', [4.8, 0, 0.95], [3, 6.6, -.4, .4, .2, .65]);
  FLOW('elec', [[16.3, 0, 5.3], [15.3, 0, 4.6], [12.6, 0, 4.0], [11, 0, 1.0], [14, 0, 1.0], [14, 0, 1.9]], '');
  FLOW('elec', [[17, 0, 1.9], [19, 0, 1.2], [18.6, 0, 0.65]], 'DC 2,800V → 3상');
  FLOW('elec', [[14, 0.8, 1.3], [4.8, 0.8, 1.0], [4.8, 0, 0.65]]);
  // 객차 2량 + 연접대차
  const tr = [[23, 41.4], [42.0, 50]];
  tr.forEach(([a, b]) => { const p = [[-W2, 0.95], [-W2, 3.1], [-1.1, 3.6], [1.1, 3.6], [W2, 3.1], [W2, 0.95]]; [a, b].forEach(x => poly(p.map(([y, z]) => [x, y, z]), 'bodyHi', 1, true)); p.forEach(([y, z]) => ln([a, y, z], [b, y, z], 'body')); [-W2, W2].forEach(y => { for (let x = a + 1.2; x < b - 1.4; x += 1.5) poly([[x, y, 2.2], [x, y, 2.85], [x + 1.0, y, 2.85], [x + 1.0, y, 2.2]], 'win', 1, true); }); });
  [41.7].forEach(bc => [-1.3, 1.3].forEach(dx => [-0.7175, 0.7175].forEach(y => WHEEL3D(bc + dx, y, y < 0 ? 1 : -1))));
  box(40.2, 43.2, -1.05, 1.05, 0.55, 0.85, 'eq:art'); LBL('art', 'ktx', '연접대차 (객차 2량이 공유)', [41.7, 0, 1.0], [40.2, 43.2, -1.05, 1.05, 0.55, 0.85]);
  LBL('pc', 'ktx', '동력차 PC (양 끝 2량 · 동력집중식)', [12, 0, 4.6]);
  CUR.note = 'KTX-산천: PC+8T+PC 10량 · 유도전동기 8대(1,100kW) · IGBT VVVF · 최고 운행 305km/h';
  return Object.assign(CUR, { c: [20, 0, 2.0], d: 40 });
}
/* 기관차 앞면 (경사 운전실) */
function LOCO_END(x, s, W2, z0, z1, k) {
  const n = k === 'el'
    ? [[x, -W2, z0], [x, -W2, 2.3], [x + s * 0.28, -W2 * 0.96, 2.62], [x + s * 0.9, -W2 * 0.86, 3.5], [x + s * 1.1, -W2 * 0.74, z1], [x + s * 1.1, W2 * 0.74, z1], [x + s * 0.9, W2 * 0.86, 3.5], [x + s * 0.28, W2 * 0.96, 2.62], [x, W2, 2.3], [x, W2, z0]]
    : [[x, -W2, z0], [x, -W2, 2.5], [x + s * 0.45, -W2 * 0.95, 2.85], [x + s * 0.8, -W2 * 0.88, 3.6], [x + s * 1.0, -W2 * 0.78, z1], [x + s * 1.0, W2 * 0.78, z1], [x + s * 0.8, W2 * 0.88, 3.6], [x + s * 0.45, W2 * 0.95, 2.85], [x, W2, 2.5], [x, W2, z0]];
  poly(n, 'bodyHi', 1, true);
  poly([[x + s * (k === 'el' ? 0.33 : 0.5), -1.18, k === 'el' ? 2.7 : 2.95], [x + s * (k === 'el' ? 0.85 : 0.77), -1.08, k === 'el' ? 3.45 : 3.55], [x + s * (k === 'el' ? 0.85 : 0.77), 1.08, k === 'el' ? 3.45 : 3.55], [x + s * (k === 'el' ? 0.33 : 0.5), 1.18, k === 'el' ? 2.7 : 2.95]], 'win', 1.2, true);
  ln([x + s * 0.01, -W2 * 0.95, 1.85], [x + s * 0.01, W2 * 0.95, 1.85], 'ctrl');
  [-0.95, 0.95].forEach(y => circ(x + s * 0.01, y, 1.6, 0.11, 'x', 'bodyHi', 12));
  box(x - s * 0.01 - 0.15, x - s * 0.01 + 0.15, -0.15, 0.15, 0.9, 1.05, 'body');
  return n;
}
function LOCO_BODY(Lc, W2, z0, z1, k) {
  const a = LOCO_END(0, 1, W2, z0, z1, k), b = LOCO_END(Lc, -1, W2, z0, z1, k);
  a.forEach((p, i) => ln(p, b[i], i === 0 || i === a.length - 1 || i === 4 || i === 5 ? 'bodyHi' : 'body'));
  [-W2, W2].forEach(y => { [[1.6, 2.6], [Lc - 2.6, Lc - 1.6]].forEach(([p, q]) => poly([[p, y, 2.5], [p, y, 3.3], [q, y, 3.3], [q, y, 2.5]], 'win', 1, true)); for (let x = 4; x < Lc - 4; x += 1.4) poly([[x, y, 2.4], [x, y, 3.3], [x + 1.0, y, 3.3], [x + 1.0, y, 2.4]], 'body', 1, true); });
}
/* 7700호대 디젤전기기관차 (Co'Co') */
function build7700() {
  newModel(); TRACK3D(-3, 25);
  const W2 = 1.5, z0 = 1.25, z1 = 4.0, Lc = 22;
  LOCO_BODY(Lc, W2, z0, z1, 'dl');
  [4.4, Lc - 4.4].forEach((bc, j) => { box(bc - 2.5, bc + 2.5, -1.15, 1.15, 0.55, 0.9, 'bodyHi'); [-1.85, 0, 1.85].forEach(dx => { [-0.7175, 0.7175].forEach(y => WHEEL3D(bc + dx, y, y < 0 ? 1 : -1)); box(bc + dx - .35, bc + dx + .35, -.45, .45, .2, .7, 'eq:dtm' + j); }); });
  LBL('dtm0', 'dltm', "견인전동기 6대 (Co'Co' · 축마다 1대)", [4.4, 0, 1.0], [2.2, 6.6, -.45, .45, .2, .7]);
  EQ('eng', 'dleng', '디젤엔진', 8.6, 13.6, -0.9, 0.9, z0, 3.2);
  EQ('gen', 'dlgen', '주발전기 (교류발전기)', 6.7, 8.6, -0.8, 0.8, z0, 2.8);
  EQ('rect', 'dlconv', '주변환장치 (정류기 · 인버터)', 4.4, 6.5, -0.9, 0.9, z0, 2.9);
  EQ('rad', 'dlrad', '라디에이터 · 냉각팬', 14.2, 17.4, -1.2, 1.2, 3.3, z1);
  EQ('dbr', 'dbr', '발전제동 저항기', 6.8, 9.6, -1.0, 1.0, z1, z1 + 0.25);
  EQ('dcm', 'cm', '공기압축기', 17.6, 19.2, -0.8, 0.8, z0, 2.4);
  box(11, 11.6, -0.2, 0.2, z1, z1 + 0.3, 'body');
  tank(7.6, 14.6, 0, 0.8, 0.42, 'eq:ftank'); LBL('ftank', 'ftank', '연료탱크', [11.1, 0, 1.35], [7.6, 14.6, -.42, .42, .38, 1.22]);
  FLOW('mech', [[8.6, 0, 2.2], [7.6, 0, 2.2]], '회전력'); FLOW('elec', [[6.7, 0, 2.2], [5.4, 0, 2.2]]);
  FLOW('elec', [[5.4, 0, 1.4], [4.4, 0, 0.7]], '→ 견인전동기'); FLOW('elec', [[5.4, 0.6, 1.4], [Lc - 4.4, 0.6, 1.4], [Lc - 4.4, 0, 0.7]]);
  CUR.note = "7700호대: 2026년부터 도입되는 신형 Co'Co' 디젤전기기관차 (여객·화물 겸용). 외형 공개 자료가 적어 일반형 차체로 표현";
  return Object.assign(CUR, { c: [11, 0, 2.2], d: 27 });
}
/* 8200호대 전기기관차 (Bo'Bo' · 25kV · 4×1,300kW) */
function build8200() {
  newModel(); TRACK3D(-3, 23);
  const W2 = 1.5, z0 = 1.2, z1 = 3.85, Lc = 19.6;
  LOCO_BODY(Lc, W2, z0, z1, 'el');
  [4.85, Lc - 4.85].forEach((bc, j) => { box(bc - 2.0, bc + 2.0, -1.1, 1.1, 0.55, 0.9, 'bodyHi'); [-1.5, 1.5].forEach(dx => { [-0.7175, 0.7175].forEach(y => WHEEL3D(bc + dx, y, y < 0 ? 1 : -1)); box(bc + dx - .38, bc + dx + .38, -.45, .45, .2, .7, 'eq:etm' + j); }); });
  LBL('etm0', 'tm', '3상 유도전동기 4대 (각 1,300kW)', [4.85, 0, 1.0], [3, 6.7, -.45, .45, .2, .7]);
  // 팬터그래프 2개 (뒤쪽 상승, 앞쪽 하강)
  [[3.4, false], [Lc - 3.4, true]].forEach(([px, up], i) => { box(px - 0.7, px + 0.7, -0.5, 0.5, z1, z1 + 0.12, 'eq:lpan' + i); if (up) { poly([[px + 0.6, 0, z1 + 0.12], [px - 0.5, 0, 4.7], [px + 0.4, 0, 5.3]], 'eq:lpan' + i, 1.5); ln([px + 0.4, -0.85, 5.3], [px + 0.4, 0.85, 5.3], 'eq:lpan' + i, 2.2); } else { poly([[px + 0.6, 0, z1 + 0.14], [px - 0.6, 0, z1 + 0.3], [px - 0.9, 0, z1 + 0.18]], 'eq:lpan' + i, 1.4); ln([px - 0.9, -0.8, z1 + 0.18], [px - 0.9, 0.8, z1 + 0.18], 'eq:lpan' + i, 2); } });
  LBL('lpan1', 'pan', '팬터그래프 (2개 중 1개 사용)', [Lc - 3.0, 0, 5.5], [Lc - 4.1, Lc - 2.7, -.85, .85, z1, 5.3]);
  ln([-3, 0, 5.3], [23, 0, 5.3], 'wire', 1.2);
  EQ('lvcb', 'mcb', 'VCB 주차단기', 8.8, 10.8, -0.45, 0.45, z1, z1 + 0.35);
  EQ('lmt', 'mt', '주변압기 (차체 중앙 하부)', 7.4, 12.2, -1.05, 1.05, 0.5, 1.15);
  EQ('lcon', 'conv', '주변환장치 (컨버터 + VVVF 인버터)', 5.4, 14.2, -1.25, -0.25, z0, 3.0);
  EQ('lhep', 'siv', '보조전원 · 객차 전원(HEP)', 14.4, 16.2, 0.2, 1.25, z0, 2.6);
  EQ('lcm', 'cm', '공기압축기', 4.6, 6.2, 0.3, 1.2, z0, 2.2);
  FLOW('elec', [[Lc - 3.0, 0, 5.3], [Lc - 3.9, 0, 4.7], [Lc - 4.2, 0, z1 + 0.15], [10.8, 0, z1 + 0.2], [9.8, 0, z1], [9.8, 1.35, 2.6], [9.8, 0.9, 1.15]], 'AC 25kV');
  FLOW('elec', [[8, -0.6, 1.15], [8, -0.75, 1.5]]); FLOW('elec', [[6, -0.75, 1.4], [4.85, 0, 0.7]], '3상 VVVF'); FLOW('elec', [[13, -0.75, 1.4], [Lc - 4.85, 0, 0.7]]);
  CUR.note = "8200호대: Bo'Bo' · AC 25kV · 유도전동기 4×1,300kW = 5,200kW · 최고 150km/h (지멘스 유로스프린터 기반)";
  return Object.assign(CUR, { c: [9.8, 0, 2.2], d: 24 });
}

/* ===== 5차: 경로형 선로 (캔트 · 슬랙 · 기울기 · 선로전환기) ===== */
const HY = 1.435 / 2 + 0.0325;
const RP = [[-0.0725, -0.174], [0.0725, -0.174], [0.0725, -0.162], [0.0083, -0.14], [0.0083, -0.05], [0.0325, -0.035], [0.0325, 0], [-0.0325, 0], [-0.0325, -0.035], [-0.0083, -0.05], [-0.0083, -0.14], [-0.0725, -0.162]];
const mvDef = (n, tgt, fn, sp = 4) => { CUR.mv = CUR.mv || {}; CUR.mv[n] = { tgt, fn, sp }; };
function ARROW(a, b, c, w = 2) {
  ln(a, b, c, w);
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d) || 1, u = d.map(v => v / n), h = Math.min(0.35, n * 0.3);
  const s = Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  [1, -1].forEach(k => ln(b, [b[0] - u[0] * h + s[0] * k * h * 0.5, b[1] - u[1] * h + s[1] * k * h * 0.5, b[2] - u[2] * h + s[2] * k * h * 0.5], c, w));
}
/* f(s) → { x, y, z, tx, ty, ca(캔트각), sl(슬랙 m) }  · u(+) = 곡선 안쪽 */
function PATH3D(f, s0, s1, o = {}) {
  const at = (s, u, z) => { const q = f(s), nx = -q.ty, ny = q.tx, c = Math.cos(q.ca || 0), sn = Math.sin(q.ca || 0); const lat = u * c + z * sn, up = z * c - u * sn; return [q.x + nx * lat, q.y + ny * lat, q.z + up]; };
  const ds = 0.5, N = Math.ceil((s1 - s0) / ds);
  [[() => -HY, o.outK || 'rail'], [s => HY + (f(s).sl || 0), o.inK || 'rail']].forEach(([uc, k]) => {
    const hi = k === 'rail' ? 'railHi' : k;
    [[-0.0325, 0, hi, 1.3], [0.0325, 0, hi, 1.3], [-0.0725, -0.174, k, 1], [0.0725, -0.174, k, 1]].forEach(([du, z, kk, w]) => { const pts = []; for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N; pts.push(at(s, uc(s) + du, z)); } poly(pts, kk, w); });
    for (let s = s0; s <= s1 + 1e-6; s += o.profEvery || 6) poly(RP.map(([du, z]) => at(s, uc(s) + du, z)), k, 1, true);
  });
  for (let s = Math.ceil(s0 / 0.6) * 0.6; s <= s1; s += 0.6) {
    const sl = f(s).sl || 0, a = s - 0.13, b = s + 0.13, zt = -0.174, zb = -0.374;
    poly([at(a, -1.2, zt), at(a, 1.2 + sl, zt), at(b, 1.2 + sl, zt), at(b, -1.2, zt)], 'tie', 1, true);
    ln(at(a, -1.2, zb), at(a, 1.2 + sl, zb), 'tie');
  }
  if (o.ballast !== false) [[-1.55, -0.25], [1.55, -0.25], [-2.05, -0.72], [2.05, -0.72]].forEach(([u, z]) => { const pts = []; for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N; pts.push(at(s, u + (u > 0 ? f(s).sl || 0 : 0), z)); } poly(pts, 'grid2', 1); });
  return at;
}
/* 경로 위 차체 (단면 3개 + 길이선 + 차륜) */
function CAR_ON(at, sa, sb) {
  const pr = [[-1.45, 1.15], [-1.5, 3.0], [-1.2, 3.5], [-0.5, 3.7], [0.5, 3.7], [1.2, 3.5], [1.5, 3.0], [1.45, 1.15]];
  [sa, (sa + sb) / 2, sb].forEach((s, i) => poly(pr.map(([u, z]) => at(s, u, z)), i === 1 ? 'body' : 'bodyHi', 1, true));
  pr.forEach(([u, z]) => { const pts = []; for (let i = 0; i <= 14; i++) pts.push(at(sa + (sb - sa) * i / 14, u, z)); poly(pts, 'body'); });
  [sa + 2.6, sb - 2.6].forEach(bc => [-1.05, 1.05].forEach(dx => [-0.7175, 0.7175].forEach(u => { const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; pts.push(at(bc + dx + Math.cos(a) * 0.43, u, 0.43 + Math.sin(a) * 0.43)); } poly(pts, 'bodyHi'); })));
}
const ARC = (R, s) => { const th = s / R; return { x: R * Math.sin(th), y: R * (1 - Math.cos(th)), z: 0, tx: Math.cos(th), ty: Math.sin(th) }; };
/* 캔트: 바깥 레일을 높여 원심력과 중력의 합력이 궤도 중심을 향하게 */
function buildCant() {
  newModel(); const R = 30, CA = 0.27;
  const f = s => s <= 0 ? { x: s, y: 0, z: 0, tx: 1, ty: 0, ca: CA * Math.max(0, Math.min(1, (s + 10) / 10)) } : { ...ARC(R, s), ca: CA };
  const at = PATH3D(f, -14, 26, { outK: 'eq:outr', profEvery: 5 });
  CAR_ON(at, 7, 21);
  const s = 14, G = at(s, 0, 2.6), E = at(s, 0, 0.05);
  ARROW(G, [E[0], E[1], G[2]], 'fc', 2.2); ARROW(G, [G[0], G[1], E[2]], 'fg', 2.2); ARROW(G, E, 'fr', 2.4);
  LBL('fc', 'track', '원심력 (바깥쪽)', [(G[0] + E[0]) / 2, (G[1] + E[1]) / 2 - 0.2, G[2] + 0.35]);
  LBL('fg', 'track', '중력', [G[0], G[1], (G[2] + E[2]) / 2]);
  LBL('fr', 'track', '합력 → 궤도 중심', [E[0], E[1], 0.9]);
  const po = at(s + 3, -HY, 0), pi = at(s + 3, HY, 0);
  ln(pi, [po[0], po[1], pi[2]], 'eq:cantd', 1.2); ln([po[0], po[1], pi[2]], po, 'eq:cantd', 2.4);
  LBL('cantd', 'track', '캔트 C (바깥 레일을 높임)', [po[0], po[1], po[2] + 0.35], [po[0] - .2, po[0] + .2, po[1] - .2, po[1] + .2, pi[2], po[2]]);
  LBL('outr', 'track', '바깥 레일 (높음)', at(22, -HY, 0.25), [0, 0, 0, 0, 0, 0]);
  const P = at(4, 0, -0.17), q4 = f(4), C = [P[0] - q4.ty * 9, P[1] + q4.tx * 9, -0.17];
  ln(C, P, 'msg', 1); ln(C, [C[0] - q4.ty * 0.01, C[1], 0.4], 'msg', 1); LBL('rad', 'track', '→ 곡선 중심 (반지름 R, 작을수록 캔트 ↑)', [C[0], C[1], 0.4]);
  LBL('ramp', 'track', '캔트 체감 구간 (완화곡선)', at(-6, 0, 0.6));
  CUR.labels.find(l => l.id === 'outr').nb = true;
  CUR.note = 'C = 11.8·V²/R − C′ · 그림의 캔트는 이해를 위해 약 2.5배 과장';
  return Object.assign(CUR, { c: [12, 4.5, 1.4], d: 20, iso: [-1.2, 0.32] });
}
/* 슬랙: 곡선에서 안쪽 레일을 안쪽으로 옮겨 궤간을 넓힘 */
function buildSlack() {
  newModel(); const R = 30, SL = 0.18;
  const f = s => s <= 0 ? { x: s, y: 0, z: 0, tx: 1, ty: 0, sl: SL * Math.max(0, Math.min(1, (s + 6) / 6)) } : { ...ARC(R, s), sl: SL };
  const at = PATH3D(f, -12, 18, { inK: 'eq:inr', profEvery: 3 });
  ln(at(-9, -HY + 0.0325, 0.03), at(-9, HY - 0.0325, 0.03), 'eq:g0', 1.6);
  LBL('g0', 'track', '궤간 1,435mm (직선)', at(-9, 0, 0.3), [-9.1, -8.9, -.7, .7, 0, .05]);
  ln(at(9, -HY + 0.0325, 0.03), at(9, HY + SL - 0.0325, 0.03), 'eq:g1', 1.6);
  LBL('g1', 'track', '1,435 + S (곡선에서 넓힘)', at(9, 0, 0.3), (() => { const a = at(9, -HY, 0), b = at(9, HY + SL, 0); return [Math.min(a[0], b[0]) - .1, Math.max(a[0], b[0]) + .1, Math.min(a[1], b[1]), Math.max(a[1], b[1]), 0, .05]; })());
  LBL('inr', 'track', '안쪽 레일을 안쪽으로 (슬랙 S)', at(13, HY + SL, 0.3), [0, 0, 0, 0, 0, 0]);
  LBL('outr', 'track', '바깥 레일 = 기준 (그대로)', at(13, -HY, 0.3), [0, 0, 0, 0, 0, 0]);
  LBL('sramp', 'track', '슬랙 체감 구간', at(-3, 0, 0.5));
  CUR.labels.forEach(l => { if (l.id === 'inr' || l.id === 'outr') l.nb = true; });
  // 대차: 고정 축거가 곡선에서 비스듬히 놓임
  const p1 = f(4.4), p2 = f(6.5), cx = (p1.x + p2.x) / 2, cy = (p1.y + p2.y) / 2, dx = p2.x - p1.x, dy = p2.y - p1.y, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, nx = -uy, ny = ux;
  const P = (a, b, z) => [cx + ux * a + nx * b, cy + uy * a + ny * b, z];
  MV = null;
  poly([P(-1.5, -1.0, 0.7), P(1.5, -1.0, 0.7), P(1.5, 1.0, 0.7), P(-1.5, 1.0, 0.7)], 'eq:bog', 1.4, true);
  [-1.05, 1.05].forEach(a => { ln(P(a, -0.9, 0.43), P(a, 0.9 + SL / 2, 0.43), 'eq:bog', 1.2); [-0.7175, 0.7175].forEach(b => { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18 * Math.PI * 2; pts.push(P(a + Math.cos(t) * 0.43, b, 0.43 + Math.sin(t) * 0.43)); } poly(pts, 'eq:bog'); }); });
  LBL('bog', 'track', '대차 (차축 2개 평행 고정) → 곡선에서 비스듬히', P(0, 0, 1.1), [cx - 1.4, cx + 1.4, cy - 1.0, cy + 1.0, 0, 0.75]);
  CUR.note = 'S = 2,400/R − S′ (최대 30mm) · 그림의 슬랙은 약 6배 과장';
  return Object.assign(CUR, { c: [4, 2.5, 0], d: 13, iso: [-0.9, 0.8] });
}
/* 기울기 · 종곡선 */
function buildGrade() {
  newModel(); const I = 0.14;
  const zf = s => s < -4 ? 0 : s < 4 ? I * (s + 4) ** 2 / 16 : I * 4 + I * (s - 4);
  const at = PATH3D(s => ({ x: s, y: 0, z: zf(s), tx: 1, ty: 0 }), -16, 22, { profEvery: 8 });
  CAR_ON(at, 6, 20);
  const G = [13, 0, zf(13) + 2.3];
  ARROW(G, [G[0], G[1], G[2] - 2.2], 'fg', 2.2);
  const n = Math.hypot(1, I); ARROW(G, [G[0] - 1.8 / n, 0, G[2] - 1.8 * I / n], 'fc', 2.4);
  LBL('fg', 'track', '중량 W', [G[0] + 0.3, 0, G[2] - 1.2]);
  LBL('gres', 'track', '기울기 저항 = W · i (뒤로)', [G[0] - 1.4, 0, G[2] + 0.4]);
  const y = -2.8, A = [6, y, zf(6)], B = [16, y, zf(6)], C = [16, y, zf(16)];
  poly([A, B, C], 'eq:tri', 1.4, true);
  LBL('tri', 'track', '기울기 i(‰) = 높이 ÷ 수평거리 × 1,000', [11, y, zf(16) + 0.5], [6, 16, y - .05, y + .05, zf(6), zf(16)]);
  LBL('h', 'track', '높이', [16.4, y, (zf(6) + zf(16)) / 2]); LBL('w', 'track', '수평 거리', [11, y, zf(6) - 0.3]);
  LBL('vc', 'track', '종곡선 (기울기 변화점을 둥글게)', [0, 0, zf(0) + 0.8]);
  LBL('flat', 'track', '수평 (0‰)', [-11, 0, 0.6]);
  CUR.note = '전기동차 전용선 최대 35‰ · 그림의 기울기는 약 4배 과장';
  return Object.assign(CUR, { c: [3, 0, 1.4], d: 23, iso: [-0.35, 0.2] });
}
/* 선로전환기 (분기기): 포인트부 · 리드부 · 크로싱부 + 전철기 · 열차 */
const SW = { R: 120, TH: 0.2, HL: 7 }; SW.XF = Math.sqrt(2 * SW.R * 2 * HY);
SW.yc = x => (x > 0 ? x * x / (2 * SW.R) : 0);
function buildTurnout() {
  newModel(); const { R, TH, HL, XF, yc } = SW;
  const rail = (pts, k, w = 1.3) => { poly(pts.map(([x, y]) => [x, y, 0]), k === 'rail' ? 'railHi' : k, w); [-0.0725, 0.0725].forEach(d => poly(pts.map(([x, y]) => [x, y + d, -0.174]), k, 1)); };
  const seq = (x0, x1, fy, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, fy(x)]; });
  for (let x = -10; x <= 40; x += 0.6) { const y1 = Math.max(1.25, yc(x) + HY + 0.55); poly([[x - .13, -1.25, -.174], [x - .13, y1, -.174], [x + .13, y1, -.174], [x + .13, -1.25, -.174]], 'tie', 1, true); }
  // 기본레일
  rail(seq(-10, 40, () => -HY, 4), 'eq:stock'); rail(seq(-10, 40, x => HY + yc(x), 50), 'eq:stock2');
  LBL('stock', 'turnout', '기본레일', [-4, -HY, 0.35], [-10, 40, -HY - .08, -HY + .08, -0.17, 0]);
  // 첨단레일 (텅레일) · 동작간 · 쇄정간 · 표시간 — 함께 움직임
  MV = 'sw';
  rail(seq(0.05, HL, x => HY - 0.075 * (1 - x / HL), 10), 'eq:blade'); rail(seq(0.05, HL, x => yc(x) - HY + (0.075 + TH) * (1 - x / HL), 14), 'eq:blade2');
  [[0.45, 'rod', 1.8], [0.85, 'lock', 1.5], [1.25, 'det', 1.2]].forEach(([x, id, w]) => { ln([x, -2.35, -0.06], [x, HY - 0.05, -0.06], 'eq:' + id, w); box(x - .04, x + .04, -HY + 0.02, -HY + 0.1, -0.1, 0.02, 'eq:' + id); });
  CUR.labels.push({ id: 'blade', part: 'turnout', name: '첨단레일 (텅레일)', p: [3.2, 0.3, 0.4], b: [0, HL, -HY, HY, -0.17, 0], mv: 'sw' });
  CUR.labels.push({ id: 'rod', part: 'turnout', name: '동작간 (전환)', p: [0.45, -1.7, 0.3], b: [0.4, 0.5, -2.35, HY, -0.1, 0.02], mv: 'sw' });
  CUR.labels.push({ id: 'lock', part: 'turnout', name: '쇄정간 (잠금)', p: [0.85, -1.2, 0.55], b: [0.8, 0.9, -2.35, HY, -0.1, 0.02], mv: 'sw' });
  CUR.labels.push({ id: 'det', part: 'turnout', name: '표시간 (밀착 검지)', p: [1.25, -0.6, 0.8], b: [1.2, 1.3, -2.35, HY, -0.1, 0.02], mv: 'sw' });
  MV = null;
  mvDef('sw', st => (typeof st.swK === 'number' ? st.swK : st.sw === 'R' ? 1 : 0), (k, p) => [p[0], p[1] - TH * Math.max(0, 1 - p[0] / HL) * k, p[2]], 8);
  // 리드부
  rail(seq(HL, XF - 0.9, () => HY, 6), 'eq:lead'); rail(seq(HL, XF - 0.9, x => yc(x) - HY, 20), 'eq:lead2');
  LBL('lead', 'turnout', '리드레일 (리드부)', [(HL + XF) / 2, 0.6, 0.35], [HL, XF - 0.9, -0.2, HY + 0.1, -0.17, 0]);
  // 크로싱부 (노스 · 윙레일) + 이후 선로
  rail([[XF, HY], [XF + 3.5, HY]], 'eq:frog', 1.6); rail(seq(XF, XF + 3.5, x => yc(x) - HY, 6), 'eq:frog', 1.6);
  rail([[XF - 0.9, HY], [XF - 0.25, HY - 0.07], [XF + 1.6, HY - 0.08]], 'eq:frogw', 1.1); rail([[XF - 0.9, yc(XF - 0.9) - HY], [XF - 0.2, yc(XF - 0.2) - HY + 0.08], [XF + 1.6, yc(XF) - HY + 0.12]], 'eq:frogw', 1.1);
  LBL('frog', 'turnout', '크로싱 (노스 · 윙레일)', [XF + 1.2, HY, 0.45], [XF - 1, XF + 3.5, HY - 0.3, HY + 0.6, -0.17, 0]);
  rail([[XF + 3.5, HY], [40, HY]], 'rail'); rail(seq(XF + 3.5, 40, x => yc(x) - HY, 16), 'rail');
  // 가드레일
  rail([[XF - 3, -HY + 0.13], [XF - 2.3, -HY + 0.075], [XF + 2.3, -HY + 0.075], [XF + 3, -HY + 0.13]], 'eq:guard', 1.2);
  rail(seq(XF - 2.3, XF + 2.3, x => HY + yc(x) - 0.075, 6), 'eq:guard2', 1.2);
  LBL('guard', 'turnout', '가드레일 (반대쪽 차륜 유도)', [XF, -HY, 0.45], [XF - 3, XF + 3, -HY, -HY + 0.15, -0.17, 0]);
  // 전철기 (선로전환기 본체)
  EQ('pm', 'turnout', '선로전환기 (전기식 전철기)', 0.1, 1.6, -3.1, -2.35, -0.25, 0.3);
  circ(0.85, -2.72, 0.32, 0.12, 'y', 'eq:pm', 12);
  // 구간 표시
  LBL('zp', 'turnout', '① 포인트부', [HL / 2, -0.2, 1.6]); LBL('zl', 'turnout', '② 리드부', [(HL + XF) / 2, 0.4, 1.6]); LBL('zc', 'turnout', '③ 크로싱부', [XF + 1, 0.9, 1.6]);
  // 열차 (대향/배향 시뮬레이션)
  MV = 'train';
  box(-9.75, 9.75, -1.45, 1.45, 1.15, 3.6, 'eq:car', 1.2);
  [-1.45, 1.45].forEach(y => { [-6, -2, 2, 6].forEach(c => poly([[c - .6, y, 2.0], [c - .6, y, 2.9], [c + .6, y, 2.9], [c + .6, y, 2.0]], 'win', 1, true)); });
  [-6.9, 6.9].forEach(bc => { box(bc - 1.4, bc + 1.4, -1.0, 1.0, 0.55, 0.85, 'eq:car'); [-1.05, 1.05].forEach(dx => [-0.7175, 0.7175].forEach(y => circ(bc + dx, y, 0.43, 0.43, 'y', 'eq:car', 14))); });
  MV = null;
  mvDef('train', st => st.swCar || { hide: true }, (q, p) => {
    if (q.hide) return null;
    const cr = Math.cos(q.roll || 0), sr = Math.sin(q.roll || 0), y1 = p[1] * cr - p[2] * sr, z1 = p[1] * sr + p[2] * cr, cy = Math.cos(q.yaw || 0), sy = Math.sin(q.yaw || 0);
    return [q.x + p[0] * cy - y1 * sy, q.y + p[0] * sy + y1 * cy, z1 + (q.z || 0)];
  }, 0);
  CUR.dyn = st => { const a = []; if (st.swLock === 'bad') a.push('lock', 'det'); if (st.swBroken) a.push('rod', 'pm', 'blade'); if (st.swDerail) a.push('car'); return a; };
  CUR.note = '분기기 = 포인트부 + 리드부 + 크로싱부 · 텅레일 이동량과 곡선은 이해를 위해 과장';
  return Object.assign(CUR, { c: [7, 0.6, 0.2], d: 24 });
}

/* 급전 (송전탑 · 변전소 · 전차선) */
function buildGrid() {
  newModel(); TRACK3D(-5, 60, { sparse: true, ballast: false });
  const tower = (x, y) => { const h = 30; for (let k = 0; k < 6; k++) { const z1 = k * h / 6, z2 = (k + 1) * h / 6, w1 = 4 - k * .55, w2 = 4 - (k + 1) * .55; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => ln([x + a * w1, y + b * w1, z1], [x + a * w2, y + b * w2, z2], 'eq:tw')); ln([x - w1, y - w1, z1], [x + w2, y - w2, z2], 'eq:tw'); ln([x + w1, y + w1, z1], [x - w2, y + w2, z2], 'eq:tw'); } ln([x, y - 8, 24], [x, y + 8, 24], 'eq:tw', 1.3); ln([x, y - 6, 28], [x, y + 6, 28], 'eq:tw', 1.3); };
  tower(-40, -30); tower(10, -30);
  [-8, 0, 8].forEach(dy => { const pts = []; for (let k = 0; k <= 20; k++) { const x = -40 + 50 * k / 20, t = k / 20; pts.push([x, -30 + dy, 24 - 6 * 4 * t * (1 - t)]); } poly(pts, 'msg', 1.1); });
  LBL('tw', 'tower', '송전탑 · 송전선 (154kV)', [-15, -30, 26]);
  box(25, 40, -30, -18, 0, 4, 'eq:ss'); for (let k = 0; k < 3; k++) { circ(28 + k * 4, -24, 5.5, 1.2, 'z', 'eq:ss', 16); ln([28 + k * 4, -24, 4], [28 + k * 4, -24, 6.6], 'eq:ss'); }
  LBL('ss', 'ssac', '전철변전소 (변압기)', [32, -24, 8], [25, 40, -30, -18, 0, 6.6]);
  ln([12, -30, 24], [30, -24, 6.6], 'msg', 1.1);
  ln([32, -18, 3], [32, -3.6, 8], 'eq:feed', 1.3); ln([-5, -3.6, 8], [60, -3.6, 8], 'eq:feed', 1.2); LBL('feed', 'af', '급전선', [50, -3.6, 8.4]);
  ln([-5, 0, 5.2], [60, 0, 5.2], 'wire', 1.4); ln([-5, 0, 6.2], [60, 0, 6.2], 'msg'); for (let x = 0; x <= 60; x += 20) { box(x - .15, x + .15, -3.35, -3.05, 0, 8.2, 'tie'); ln([x, -3.2, 6.6], [x, 0, 6.2], 'body'); }
  LBL('cw', 'cat', '전차선 AC 25kV', [45, 0, 5.4]);
  FLOW('elec', [[-40, -30, 24], [10, -30, 24], [30, -24, 6.6], [32, -18, 3], [32, -3.6, 8], [32, 0, 5.2], [50, 0, 5.2]], '');
  return Object.assign(CUR, { c: [5, -15, 8], d: 85 });
}
const MODELS = {
  Mp: ["M'차 (구동차·집전)", () => Object.assign(build('Mp'), { c: [L / 2, 0, 1.9], d: 21 })],
  M: ['M차 (구동차)', () => Object.assign(build('M'), { c: [L / 2, 0, 1.9], d: 21 })],
  TC: ['TC차 (제어차)', () => Object.assign(build('TC'), { c: [L / 2, 0, 1.9], d: 21 })],
  bogie: ['구동대차 (TM · 기어 · 답면제동)', () => buildBogie(true)],
  tbogie: ['부수대차 (디스크제동)', () => buildBogie(false)],
  track: ['선로 (레일 · 침목 · 도상)', () => { newModel(); TRACK3D(-6, 6); [[-1, -0.7175], [-1, 0.7175], [1.2, -0.7175], [1.2, 0.7175]].forEach(([x, y]) => WHEEL3D(x, y, y < 0 ? 1 : -1)); ln([-1, -1, .43], [-1, 1, .43], 'bodyHi'); ln([1.2, -1, .43], [1.2, 1, .43], 'bodyHi'); LBL('g', 'track', '궤간 1,435mm (레일 안쪽 사이)', [3, 0, 0.25]); LBL('r', 'track', '60kg 레일 (높이 174mm)', [-4, 0.75, 0.3]); LBL('t', 'track', 'PC침목 (0.6m 간격)', [4.8, -1.2, -0.2]); LBL('b', 'track', '자갈도상', [-5, -1.8, -0.5]); return Object.assign(CUR, { c: [0, 0, 0.1], d: 7 }); }],
  cat: ['가공전차선 (커티너리)', buildCat],
  rigid: ['지하 강체가선', buildRigid],
  door3d: ['출입문 (도어엔진)', buildDoor],
  psd3d: ['승강장안전문', buildPsd],
  ktx: ['고속 KTX-산천', buildKtx],
  dl: ['디젤전기기관차 7700호대', build7700],
  el: ['전기기관차 8200호대', build8200],
  cant: ['곡선 · 캔트', buildCant],
  slack: ['곡선 · 슬랙', buildSlack],
  grade: ['기울기 · 종곡선', buildGrade],
  turnout: ['선로전환기 (분기기)', buildTurnout],
  grid: ['급전 계통', buildGrid],
};

/* ===================== 6차: 상세 3D ===================== */
const V3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sc: (a, k) => [a[0] * k, a[1] * k, a[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm: a => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
const perp = ax => { ax = V3.nrm(ax); const t = Math.abs(ax[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]; const u = V3.nrm(V3.cross(ax, t)); return [u, V3.cross(ax, u)]; };
function ring(c, ax, r, k, n = 14, w = 1) { const [u, v] = perp(ax); const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pts.push(V3.add(c, V3.add(V3.sc(u, Math.cos(a) * r), V3.sc(v, Math.sin(a) * r)))); } poly(pts, k, w); }
function cyl(a, b, r, k, n = 12, rings = 2, w = 1) { const ax = V3.sub(b, a); for (let i = 0; i < rings; i++) ring(V3.add(a, V3.sc(ax, i / (rings - 1))), ax, r, k, n, w); const [u, v] = perp(ax); [u, v, V3.sc(u, -1), V3.sc(v, -1)].forEach(d => ln(V3.add(a, V3.sc(d, r)), V3.add(b, V3.sc(d, r)), k, w)); }
/* 애자: 심선 + 갓(셰드) */
function INSUL(a, b, k, n = 7, r = 0.1) { ln(a, b, k, 1.5); const ax = V3.sub(b, a); for (let i = 0; i < n; i++) { const c = V3.add(a, V3.sc(ax, (i + 0.5) / n)); ring(c, ax, r, k, 12, 1.3); ring(V3.add(c, V3.sc(ax, 0.18 / n)), ax, r * 0.5, k, 8, 1); } ring(a, ax, 0.035, k, 6); ring(b, ax, 0.035, k, 6); }
const bbox = (pts, pad = 0.1) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), zs = pts.map(p => p[2]); return [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad, Math.min(...zs) - pad, Math.max(...zs) + pad]; };
const LB = (id, part, name, pts, p, pad) => { const b = bbox(pts, pad ?? 0.1); CUR.labels.push({ id, part, name, p: p || [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, b[5] + 0.15], b, mv: MV }); };
/* 차륜 (답면 · 플랜지 · 판 · 보스) — side: 플랜지 방향(궤간 안쪽) */
function WHEEL3D(x, y, side, k = 'bodyHi') {
  const r = 0.43, prof = [[-0.07, r - 0.012], [-0.02, r - 0.004], [0.035, r], [0.05, r + 0.012], [0.062, r + 0.03], [0.072, r + 0.018], [0.072, r - 0.03]];
  prof.forEach(([dy, rr], i) => circ(x, y + side * dy, r, rr, 'y', i === 4 ? k : i === 2 ? k : 'body', i === 4 || i === 2 ? 26 : 18));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); poly(prof.map(([dy, rr]) => [x + c * rr, y + side * dy, r + s * rr]), 'body'); }
  circ(x, y + side * 0.01, r, 0.31, 'y', 'body', 18); circ(x, y + side * 0.03, r, 0.13, 'y', k, 12); circ(x, y + side * 0.03, r, 0.08, 'y', 'body', 10);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ln([x + Math.cos(a) * 0.13, y + side * 0.03, r + Math.sin(a) * 0.13], [x + Math.cos(a) * 0.31, y + side * 0.01, r + Math.sin(a) * 0.31], 'body'); }
}
/* 1량 (로컬: u=길이 · y=좌우 · z) — 대차 2개 + 윤축 4개 */
function CARP(o = {}) {
  const L2 = 9.75, pr = [[-1.45, 1.15], [-1.5, 3.0], [-1.25, 3.48], [-0.6, 3.68], [0.6, 3.68], [1.25, 3.48], [1.5, 3.0], [1.45, 1.15]];
  [-L2, L2].forEach(u => poly(pr.map(([y, z]) => [u, y, z]), 'bodyHi', 1, true));
  pr.forEach(([y, z], i) => ln([-L2, y, z], [L2, y, z], i === 0 || i === 7 || i === 1 || i === 6 ? 'bodyHi' : 'body'));
  [-1.5, 1.5].forEach(y => { [-6.2, -2.1, 2.1, 6.2].forEach(c => poly([[c - .65, y, 1.15], [c - .65, y, 3.0], [c + .65, y, 3.0], [c + .65, y, 1.15]], 'body')); [-8.3, -4.15, 0, 4.15, 8.3].forEach(c => poly([[c - .7, y, 2.0], [c - .7, y, 2.75], [c + .7, y, 2.75], [c + .7, y, 2.0]], 'win', 1, true)); });
  [-L2, L2].forEach(u => poly([[u, -0.5, 1.15], [u, -0.5, 3.0], [u, 0.5, 3.0], [u, 0.5, 1.15]], 'body'));
  box(-L2, L2, -1.3, 1.3, 0.92, 1.15, 'eq:uf');
  CUR.labels.push({ id: 'uf', part: 'track', name: '차체 1량 (19.5m · 대차 2개)', p: [0, 0, 3.95], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'car' });
  const mv0 = MV;
  [-6.9, 6.9].forEach((bc, bi) => {
    if (o.rigid) MV = 'bg' + bi;
    box(bc - 1.4, bc + 1.4, -1.0, 1.0, 0.56, 0.8, 'eq:bog' + bi, 1.3);
    [-1.0, 1.0].forEach(y => { circ(bc, y, 0.84, 0.13, 'z', 'eq:bog' + bi, 10); circ(bc, y, 0.9, 0.13, 'z', 'eq:bog' + bi, 10); });
    [-1.05, 1.05].forEach(dx => {
      ln([bc + dx, -0.9, 0.43], [bc + dx, 0.9, 0.43], 'eq:ax' + bi, 1.8);
      [-0.7175, 0.7175].forEach(y => WHEEL3D(bc + dx, y, y < 0 ? 1 : -1, 'eq:wh' + bi));
      [-0.98, 0.98].forEach(y => box(bc + dx - .14, bc + dx + .14, y - .09, y + .09, 0.34, 0.52, 'eq:bog' + bi));
    });
    LB('bog' + bi, 'track', bi ? '앞 대차 (윤축 2개 · 고정축거 2.1m)' : '뒤 대차', [[bc - 1.4, -1.0, 0.56], [bc + 1.4, 1.0, 0.8]], [bc, 0, 1.05]);
    if (bi) LB('wh1', 'track', '차륜 플랜지 (궤간 안쪽)', [[7.95 - 0.43, 0.64, 0], [7.95 + 0.43, 0.79, 0.9]], [7.95, 0.72, -0.1], 0.02);
    if (o.extra) o.extra(bc, bi);
    MV = mv0;
  });
}
/* 경로 위 1량 왕복 (체감 구간 → 곡선) */
function CAR_MOVE(at, s0, s1, T = 16) {
  const M = CUR; M.anim = { t: 0, T, s0, s1 };
  const sNow = () => { const a = M.anim, ph = (a.t / a.T) % 1; return a.s0 + (a.s1 - a.s0) * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2)); };
  MV = 'car'; CARP({ rigid: true, extra: M.extra }); MV = null;
  /* 강체: 대차는 두 차축 위치를 잇는 직선(현), 차체는 두 대차 중심을 잇는 직선 → 곡선에서도 휘지 않음 */
  const FR = (o, x, up) => { x = V3.nrm(x); const y = V3.nrm(V3.cross(up, x)), z = V3.cross(x, y); return { o, f: p => V3.add(o, V3.add(V3.sc(x, p[0]), V3.add(V3.sc(y, p[1]), V3.sc(z, p[2])))) }; };
  const upAt = s => V3.sub(at(s, 0, 1), at(s, 0, 0));
  const uo = s => (M.uOff ? M.uOff(s) : 0), bog = sb => { const a = at(sb + 1.05, uo(sb + 1.05), 0), b = at(sb - 1.05, uo(sb - 1.05), 0); return FR(V3.sc(V3.add(a, b), 0.5), V3.sub(a, b), upAt(sb)); };
  let cs = null, cf = null;
  const F = s => { if (s === cs) return cf; const b0 = bog(s - 6.9), b1 = bog(s + 6.9); cs = s; cf = { b0, b1, car: FR(V3.sc(V3.add(b0.o, b1.o), 0.5), V3.sub(b1.o, b0.o), V3.add(upAt(s - 6.9), upAt(s + 6.9))) }; return cf; };
  M.frame = F; M.sNow = sNow;
  mvDef('car', sNow, (s, p) => F(s).car.f(p), 0);
  mvDef('bg0', sNow, (s, p) => F(s).b0.f([p[0] + 6.9, p[1], p[2]]), 0);
  mvDef('bg1', sNow, (s, p) => F(s).b1.f([p[0] - 6.9, p[1], p[2]]), 0);
  /* 차체 중심 기준 힘 화살표: 로컬 (접선, 수평 안쪽, 위) */
  mvDef('arr', sNow, (s, p) => { const c = at(s, 0, 2.3), t = V3.nrm(V3.sub(at(s + 0.5, 0, 0), at(s - 0.5, 0, 0))), n = V3.nrm([-t[1], t[0], 0]); const k = M.arrK ? M.arrK(s) : 1; return V3.add(c, V3.add(V3.sc(t, p[0] * k), V3.add(V3.sc(n, p[1] * k), [0, 0, p[2] * (M.arrZ ? k : 1)]))); }, 0);
  return sNow;
}
function ARROW_MV(a, b, k, w = 2.2) { MV = 'arr'; ARROW(a, b, k, w); MV = null; }

/* 캔트 */
function buildCant() {
  newModel(); const R = 30, CA = 0.27;
  const f = s => s <= 0 ? { x: s, y: 0, z: 0, tx: 1, ty: 0, ca: CA * Math.max(0, Math.min(1, (s + 10) / 10)) } : { ...ARC(R, s), ca: CA };
  const at = PATH3D(f, -24, 30, { outK: 'eq:outr', profEvery: 5 });
  CAR_MOVE(at, -13, 18, 18);
  CUR.arrK = s => f(s).ca / CA;
  ARROW_MV([0, 0, 0], [0, -0.75, 0], 'fc'); ARROW_MV([0, 0, 0], [0, 0, -2.2], 'fg'); ARROW_MV([0, 0, 0], [0, -0.6, -2.2], 'fr', 2.6);
  MV = 'arr'; CUR.labels.push({ id: 'fc', part: 'track', name: '원심력 (바깥쪽)', p: [0, -1.1, 0.25], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'arr' }, { id: 'fr', part: 'track', name: '합력 → 궤도 중심', p: [0, -0.4, -1.4], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'arr' }); MV = null;
  const s = 22, po = at(s, -HY, 0), pi = at(s, HY, 0);
  ln(pi, [po[0], po[1], pi[2]], 'eq:cantd', 1.2); ln([po[0], po[1], pi[2]], po, 'eq:cantd', 2.4);
  LBL('cantd', 'track', '캔트 C (바깥 레일을 높임)', [po[0], po[1], po[2] + 0.35], [po[0] - .2, po[0] + .2, po[1] - .2, po[1] + .2, pi[2], po[2]]);
  CUR.labels.push({ id: 'outr', part: 'track', name: '바깥 레일 (높음)', p: at(27, -HY, 0.25), b: [0, 0, 0, 0, 0, 0], nb: true });
  const P = at(4, 0, -0.17), q4 = f(4), C = [P[0] - q4.ty * 9, P[1] + q4.tx * 9, -0.17];
  ln(C, P, 'msg', 1); LBL('rad', 'track', '→ 곡선 중심 (반지름 R, 작을수록 캔트 ↑)', [C[0], C[1], 0.4]);
  LBL('ramp', 'track', '캔트 체감 구간 (완화곡선)', at(-6, 0, 0.6));
  CUR.note = 'C = 11.8·V²/R − C′ · 1량이 체감 구간 → 곡선을 오가며 차체가 기울어짐 · 캔트는 약 2.5배 과장';
  return Object.assign(CUR, { c: [7, 4, 1.6], d: 30, iso: [-1.0, 0.36] });
}
/* 슬랙 */
function buildSlack() {
  newModel(); const R = 30, SL = 0.06;
  const f = s => s <= 0 ? { x: s, y: 0, z: 0, tx: 1, ty: 0, sl: SL * Math.max(0, Math.min(1, (s + 6) / 6)) } : { ...ARC(R, s), sl: SL };
  const at = PATH3D(f, -24, 20, { inK: 'eq:inr', profEvery: 3 });
  ln(at(-16, -HY + 0.0325, 0.03), at(-16, HY - 0.0325, 0.03), 'eq:g0', 1.6);
  LBL('g0', 'track', '궤간 1,435mm (직선)', at(-16, 0, 0.3), [-16.1, -15.9, -.7, .7, 0, .05]);
  ln(at(15, -HY + 0.0325, 0.03), at(15, HY + SL - 0.0325, 0.03), 'eq:g1', 1.6);
  CUR.labels.push({ id: 'g1', part: 'track', name: '1,435 + S (곡선에서 넓힘)', p: at(15, 0, 0.3), b: (() => { const a = at(15, -HY, 0), b = at(15, HY + SL, 0); return [Math.min(a[0], b[0]) - .1, Math.max(a[0], b[0]) + .1, Math.min(a[1], b[1]), Math.max(a[1], b[1]), 0, .05]; })() });
  CUR.labels.push({ id: 'inr', part: 'track', name: '안쪽 레일을 안쪽으로 (슬랙 S)', p: at(17, HY + SL, 0.3), b: [0, 0, 0, 0, 0, 0], nb: true }, { id: 'outr', part: 'track', name: '바깥 레일 = 기준 (그대로)', p: at(17, -HY, 0.3), b: [0, 0, 0, 0, 0, 0], nb: true });
  LBL('sramp', 'track', '슬랙 체감 구간', at(-3, 0, 0.5));
  CUR.uOff = s => (f(s).sl || 0) / 2; // 넓힌 궤간 가운데로: 양쪽 차륜 답면이 모두 레일 위
  CAR_MOVE(at, -13, 10, 16);
  CUR.labels.push({ id: 'gap', part: 'track', name: '고정축거 대차는 곡선에서 비스듬 → 넓힌 만큼 여유', p: [7.95, 1.0, 0.15], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'bg1' });
  CUR.note = 'S = 2,400/R − S′ (최대 30mm) · 대차(고정축거)가 곡선에서 비스듬히 놓여 궤간을 넓혀 줌 · 슬랙 약 2배 과장 (최대 30mm → 60mm)';
  return Object.assign(CUR, { c: [-1, 1.5, 1.0], d: 26, iso: [-2.2, 0.4] });
}
/* 기울기 · 종곡선 (오목 → 오르막 → 볼록) */
function buildGrade() {
  newModel(); const I = 0.12, H = 12;
  const zf = s => s < -H / 2 ? 0 : s < H / 2 ? I * (s + H / 2) ** 2 / (2 * H) : s < 18 ? I * H / 2 + I * (s - H / 2) : s < 18 + H ? I * (H / 2 + 12) + I * (s - 18) - I * (s - 18) ** 2 / (2 * H) : I * (H + 12);
  const at = PATH3D(s => ({ x: s, y: 0, z: zf(s), tx: 1, ty: 0 }), -26, 44, { profEvery: 8 });
  // 종곡선 구간 강조 (레일 위 굵은 선)
  [[-H / 2, H / 2, 'vc1'], [18, 18 + H, 'vc2']].forEach(([a, b, id]) => [-HY, HY].forEach(u => { const pts = []; for (let k = 0; k <= 24; k++) pts.push(at(a + (b - a) * k / 24, u, 0.02)); poly(pts, 'eq:' + id, 2.6); }));
  const vb = (a, b) => [a, b, -1, 1, zf(a) - 0.1, zf(b) + 0.1];
  LBL('vc1', 'track', '종곡선 ① 오목 (기울기 시작점)', [0, 0, zf(0) + 0.7], vb(-H / 2, H / 2));
  LBL('vc2', 'track', '종곡선 ② 볼록 (기울기 끝점)', [24, 0, zf(24) + 0.7], vb(18, 18 + H));
  // 원래 꺾인 선 (종곡선이 없을 때) 점선 느낌으로
  [[-12, 0, 0, 0], [0, 0, 24, I * 24]].forEach(() => {});
  poly([[-H / 2 - 4, -1.6, 0], [0, -1.6, 0], [0, -1.6, 0], [24, -1.6, I * 24], [24 + 10, -1.6, I * 24]], 'msg', 1);
  LBL('kink', 'track', '종곡선이 없으면 꺾이는 선 (충격 · 들림)', [-8, -1.6, 0.35]);
  // 반지름 표시 (오목: 중심이 위)
  ln([0, -1.2, zf(0)], [0, -1.2, zf(0) + 3], 'msg', 1); LBL('rv', 'track', '↑ 종곡선 반지름 Rv 방향', [0, -1.2, zf(0) + 3.2]);
  CAR_MOVE(at, -16, 34, 24);
  CUR.arrK = s => Math.min(1, Math.max(0, (zf(s + 0.5) - zf(s - 0.5)) / I));
  ARROW_MV([0, 0, 0], [0, 0, -2.2], 'fg'); ARROW_MV([0, 0, 0], [-1.8, 0, 0], 'fc', 2.6);
  CUR.labels.push({ id: 'gres', part: 'track', name: '기울기 저항 = W · i (뒤로)', p: [-2.2, 0, 0.3], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'arr' }, { id: 'fgw', part: 'track', name: '중량 W', p: [0.3, 0, -1.2], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'arr' });
  const y = -3.0, x0 = 8, x1 = 16, A = [x0, y, zf(x0)], B = [x1, y, zf(x0)], C = [x1, y, zf(x1)];
  poly([A, B, C], 'eq:tri', 1.4, true);
  LBL('tri', 'track', '기울기 i(‰) = 높이 ÷ 수평거리 × 1,000', [12, y, zf(x1) + 0.6], [x0, x1, y - .05, y + .05, zf(x0), zf(x1)]);
  LBL('h', 'track', '높이', [x1 + 0.4, y, (zf(x0) + zf(x1)) / 2]); LBL('w', 'track', '수평 거리', [12, y, zf(x0) - 0.3]);
  LBL('flat', 'track', '수평 (0‰)', [-20, 0, 0.6]); LBL('flat2', 'track', '수평 (0‰)', [40, 0, zf(40) + 0.6]);
  CUR.note = '기울기가 바뀌는 곳은 종곡선으로 둥글게 이음 (오목 · 볼록) · 종곡선 사이 직선 최소 L = 1.5·V/3.6 · 기울기 약 4배 과장';
  return Object.assign(CUR, { c: [9, 0, 1.6], d: 46, iso: [-0.25, 0.16] });
}

/* ---------- 전차선: 전주 · 가동브래킷 · 애자 상세 ---------- */
function CANT_BRK(px, sgn, i) {
  const py = -3.2, hC = 5.2, hM = 6.16, cwY = 0.2 * sgn;
  MV = null;
  // 전주 (강관주: 아래가 굵음)
  for (let z = 0; z <= 9; z += 1.5) circ(px, py, z, 0.2 - z * 0.008, 'z', 'eq:pole' + i, 14);
  [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]].forEach(([a, b]) => ln([px + a, py + b, 0], [px + a * 0.65, py + b * 0.65, 9], 'eq:pole' + i, 1.2));
  box(px - 0.5, px + 0.5, py - 0.5, py + 0.5, -0.6, 0, 'grid2');
  LB('pole' + i, 'pole', '전주 (강관주)', [[px - .2, py - .2, 0], [px + .2, py + .2, 9]], [px, py, 9.25]);
  // 가동브래킷 힌지 · 장간애자
  const hu = [px, py + 0.2, 6.95], hl = [px, py + 0.2, 5.55];
  box(px - .08, px + .08, py + .18, py + .3, 6.85, 7.05, 'eq:pole' + i); box(px - .08, px + .08, py + .18, py + .3, 5.45, 5.65, 'eq:pole' + i);
  const iu = [px, py + 1.05, 6.92], il = [px, py + 1.05, 5.62];
  INSUL(hu, iu, 'eq:ins' + i, 7); INSUL(hl, il, 'eq:ins' + i, 7);
  LB('ins' + i, 'ins', '장간애자 (전주와 브래킷 절연)', [hu, iu, hl, il], [px, py + 0.6, 7.3]);
  // 수평파이프 · 경사파이프 · 조가선 지지금구
  const ms = [px, 0.06 * sgn, hM + 0.12], hp = [px, 0.7, 6.82];
  cyl(iu, hp, 0.03, 'eq:hp' + i, 8, 2, 1.3);
  const sp = [px, 0.15 * sgn, hM + 0.22];
  cyl(il, sp, 0.035, 'eq:sp' + i, 8, 2, 1.3); ln(sp, hp, 'eq:hp' + i, 1.2);
  box(ms[0] - .06, ms[0] + .06, ms[1] - .05, ms[1] + .05, hM, hM + 0.22, 'eq:msup' + i);
  LB('hp' + i, 'bracket', '수평파이프', [iu, hp], [px, 0, 7.05]);
  LB('sp' + i, 'bracket', '경사파이프 (가동브래킷)', [il, sp], [px, py + 1.9, 5.95]);
  LB('msup' + i, 'bracket', '조가선 지지금구', [[ms[0] - .06, ms[1] - .05, hM], [ms[0] + .06, ms[1] + .05, hM + .22]], [px + 0.2, 0, hM + 0.45]);
  // 곡선당김장치 (지지 파이프 + 곡선당김금구 → 전차선)
  const ra = [px, -1.3, 5.82], rb = [px, cwY - 0.9 * sgn * 0, 5.55];
  ln([px, -1.3, 5.9 + (0.15 * sgn + 1.3) * 0], ra, 'eq:steady' + i, 1.2);
  cyl(ra, [px, 0.3, 5.5], 0.022, 'eq:steady' + i, 6, 2, 1.2);
  const sa0 = [px, 0.3, 5.5], sa1 = [px + 0.9 * (i ? -1 : 1), cwY, hC + 0.02];
  cyl(sa0, sa1, 0.02, 'eq:steady' + i, 6, 2, 1.4); box(sa1[0] - .06, sa1[0] + .06, cwY - .04, cwY + .04, hC, hC + .06, 'eq:steady' + i);
  LB('steady' + i, 'steady', '곡선당김장치 (편위 ±200mm)', [ra, sa0, sa1], [px + 0.5 * (i ? -1 : 1), 0.4, 5.0]);
  // 급전선 (현수애자) · 보호선
  const arm0 = [px, py, 8.6], arm1 = [px, py - 1.2, 8.6];
  cyl(arm0, arm1, 0.04, 'eq:pole' + i, 6, 2);
  INSUL([px, py - 1.05, 8.6], [px, py - 1.05, 7.85], 'eq:sus' + i, 5, 0.13);
  LB('sus' + i, 'ins', '현수애자 (급전선)', [[px, py - 1.05, 8.6], [px, py - 1.05, 7.85]], [px, py - 1.05, 8.85]);
  ln([px, py, 8.95], [px, py + 0.4, 8.95], 'eq:pole' + i);
  return { msg: [px, 0.06 * sgn, hM], cw: [px + 0.9 * (i ? -1 : 1), cwY, hC] };
}
function buildCat() {
  newModel(); TRACK3D(-28, 50, { sparse: true });
  build('Mp', { keep: true, noTrack: true });
  const span = 40, poles = [-20, 20], hC = 5.2, hM = 6.16;
  poles.forEach((px, i) => CANT_BRK(px, i ? -1 : 1, i));
  const N = 40; const msg = [], cw = [];
  for (let k = 0; k <= N; k++) { const x = -20 + span * k / N, t = k / N; const z = hM - 4 * 0.75 * t * (1 - t); const y = 0.2 * (1 - 2 * t); msg.push([x, 0.06 * (1 - 2 * t), z]); cw.push([x, y, hC]); }
  poly(msg, 'eq:msg', 1.3); poly(cw, 'wire', 1.6);
  for (let k = 1; k < 8; k++) { const i = Math.round(N * k / 8); ln(msg[i], cw[i], 'eq:dropper', 1); box(cw[i][0] - .03, cw[i][0] + .03, cw[i][1] - .03, cw[i][1] + .03, hC, hC + .05, 'eq:dropper'); }
  ln([-28, 0.06, hM], [-20, 0.06, hM], 'eq:msg'); ln([-28, 0.2, hC], [-20, 0.2, hC], 'wire', 1.6); ln([20, -0.06, hM], [46, -0.06, hM], 'eq:msg'); ln([20, -0.2, hC], [46, -0.2, hC], 'wire', 1.6);
  // 장력조정장치 (인류주 · 도르래 · 추)
  const ax = 46; for (let z = 0; z <= 8; z += 2) circ(ax, -3.2, z, 0.2, 'z', 'eq:tension', 12); ln([ax, -3.2, 0], [ax, -3.2, 8], 'eq:tension', 1.4);
  ln([ax, -0.06, hM], [ax, -3.0, 6.6], 'eq:tension', 1.1); ln([ax, -0.2, hC], [ax, -3.0, 5.6], 'eq:tension', 1.1);
  circ(ax, -3.0, 6.6, 0.3, 'x', 'eq:tension', 14); circ(ax, -3.0, 5.6, 0.22, 'x', 'eq:tension', 12);
  for (let k = 0; k < 8; k++) box(ax - 0.18, ax + 0.18, -3.35, -3.15, 2.2 + k * 0.16, 2.33 + k * 0.16, 'eq:tension');
  ln([ax, -3.25, 6.3], [ax, -3.25, 3.5], 'eq:tension');
  LB('tension', 'tension', '장력조정장치 (도르래 + 추)', [[ax - .3, -3.4, 2.2], [ax + .3, -3, 6.9]], [ax, -3.2, 7.4]);
  ln([-28, -4.25, 7.85], [50, -4.25, 7.85], 'eq:af', 1.3); LBL('af', 'af', '급전선 (AF)', [34, -4.25, 8.1], [-28, 50, -4.3, -4.2, 7.8, 7.9]);
  ln([-28, -2.9, 8.95], [50, -2.9, 8.95], 'msg', 1); LBL('pw', 'af', '보호선 (PW)', [36, -2.9, 9.2]);
  CUR.labels.push({ id: 'msg', part: 'msg', name: '조가선 (높이 약 6.2m)', p: [-4, 0, hM - 0.35], b: bbox(msg, 0.05) });
  LB('dropper', 'dropper', '행거 · 드로퍼', [msg[15], cw[15]], [-5, 0.1, 5.55]);
  CUR.labels.push({ id: 'cat', part: 'cat', name: '전차선 (5.2m · 지그재그)', p: [8, 0.2, hC + 0.15], b: bbox(cw, 0.04) });
  LBL('track', 'track', '선로 (궤간 1,435mm)', [36, 0.8, 0.2]);
  FLOW('elec', [[-26, 0.2, hC], [3.95, 0, hC], [3.95, 0, 4.55]], 'AC 25kV');
  CUR.note = 'AT 급전: 급전선(AF) · 전차선 · 보호선(PW) · 가동브래킷은 장간애자로 전주와 절연';
  return Object.assign(CUR, { c: [-12, -1.2, 4.6], d: 22, iso: [-0.6, 0.22] });
}

/* ---------- 전철변전소 (실제 설비 배치) ---------- */
function LATTICE(x, y, h, w, k) { for (let z = 0; z < h; z += w) { const z2 = Math.min(h, z + w); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => ln([x + a * w / 2, y + b * w / 2, z], [x + a * w / 2, y + b * w / 2, z2], k)); ln([x - w / 2, y - w / 2, z], [x + w / 2, y - w / 2, z2], k); ln([x + w / 2, y + w / 2, z], [x - w / 2, y + w / 2, z2], k); poly([[x - w / 2, y - w / 2, z2], [x + w / 2, y - w / 2, z2], [x + w / 2, y + w / 2, z2], [x - w / 2, y + w / 2, z2]], k, 1, true); } }
function XFMR(x0, y0, id, name) {
  const x1 = x0 + 4.2, y1 = y0 + 2.6, z1 = 3.2;
  box(x0, x1, y0, y1, 0.6, z1, 'eq:' + id, 1.3); box(x0 - .2, x1 + .2, y0 - .2, y1 + .2, 0, 0.6, 'eq:' + id);
  for (let k = 0; k < 9; k++) { const x = x0 + 0.3 + k * 0.45; poly([[x, y0, 0.9], [x, y0 - 0.7, 0.9], [x, y0 - 0.7, 2.9], [x, y0, 2.9]], 'eq:' + id); } // 방열기
  ln([x0 + 0.3, y0 - 0.35, 2.95], [x0 + 3.9, y0 - 0.35, 2.95], 'eq:' + id);
  tank(x0 + 0.2, x1 - 0.6, y1 - 0.35, z1 + 0.9, 0.32, 'eq:' + id); ln([x0 + 0.6, y1 - 0.35, z1], [x0 + 0.6, y1 - 0.35, z1 + 0.6], 'eq:' + id); // 컨서베이터
  [0.9, 2.1, 3.3].forEach(dx => INSUL([x0 + dx, y0 + 0.9, z1], [x0 + dx, y0 + 0.9, z1 + 2.0], 'eq:' + id, 9, 0.14));
  [1.2, 2.4].forEach(dx => INSUL([x0 + dx, y1 - 0.9, z1], [x0 + dx, y1 - 0.9, z1 + 0.8], 'eq:' + id, 4, 0.1));
  LB(id, 'sstr', name, [[x0, y0 - .7, 0], [x1, y1, z1 + 2]], [x0 + 2.1, y0 + 1.3, z1 + 2.5], 0);
}
function buildGrid() {
  newModel(); TRACK3D(-5, 60, { sparse: true, ballast: false });
  const tower = (x, y) => { const h = 30; for (let k = 0; k < 6; k++) { const z1 = k * h / 6, z2 = (k + 1) * h / 6, w1 = 4 - k * .55, w2 = 4 - (k + 1) * .55; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => ln([x + a * w1, y + b * w1, z1], [x + a * w2, y + b * w2, z2], 'eq:tw')); ln([x - w1, y - w1, z1], [x + w2, y - w2, z2], 'eq:tw'); ln([x + w1, y + w1, z1], [x - w2, y + w2, z2], 'eq:tw'); } [-8, 0, 8].forEach(dy => ln([x, y + dy, 24], [x, y, 24], 'eq:tw', 1.2)); };
  tower(-40, -30); tower(4, -30);
  [-8, 0, 8].forEach(dy => { const pts = []; for (let k = 0; k <= 20; k++) { const x = -40 + 44 * k / 20, t = k / 20; pts.push([x, -30 + dy, 24 - 6 * 4 * t * (1 - t)]); } poly(pts, 'msg', 1.1); });
  LBL('tw', 'tower', '송전탑 · 송전선 (154kV)', [-18, -30, 26]);
  // 변전소 구내
  const X0 = 16, X1 = 52, Y0 = -40, Y1 = -14;
  for (let x = X0; x <= X1; x += 3) ln([x, Y0, 0], [x, Y0, 2.2], 'grid2'); for (let x = X0; x <= X1; x += 3) ln([x, Y1, 0], [x, Y1, 2.2], 'grid2');
  for (let y = Y0; y <= Y1; y += 3) { ln([X0, y, 0], [X0, y, 2.2], 'grid2'); ln([X1, y, 0], [X1, y, 2.2], 'grid2'); }
  [0.1, 1.2, 2.2].forEach(z => poly([[X0, Y0, z], [X1, Y0, z], [X1, Y1, z], [X0, Y1, z]], 'grid2', 1, true));
  LBL('fence', 'ssac', '전철변전소 (S/S) 울타리', [X1 - 4, Y1, 2.8]);
  // 인입 철구 (가선 철탑 모양 문형)
  [-36, -24].forEach(y => LATTICE(20, y, 13, 0.9, 'eq:gan'));
  for (let x = 19.55; x <= 20.45; x += 0.9) { ln([x, -36, 13], [x, -24, 13], 'eq:gan'); ln([x, -36, 12.2], [x, -24, 12.2], 'eq:gan'); }
  for (let y = -36; y < -24; y += 1) ln([20, y, 12.2], [20, y + 1, 13], 'eq:gan');
  LB('gan', 'ssac', '인입 철구 (154kV 수전)', [[19.5, -36.5, 0], [20.5, -23.5, 13]], [20, -30, 13.6], 0);
  [-33, -30, -27].forEach((y, k) => { INSUL([20, y, 12.2], [21.3, y, 12.2], 'eq:sus', 6, 0.13); const pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12; pts.push([4 + (17.3 - 4) * t * 1.0 + 0, -30 + [-8, 0, 8][k] * (1 - t) + (y + 30) * t, 24 - (24 - 12.2) * t - 3 * t * (1 - t)]); } poly(pts, 'msg', 1.1); });
  LB('sus', 'ins', '현수애자 (인입선)', [[20, -33, 12.2], [21.3, -27, 12.3]], [21, -30, 11.6]);
  // 피뢰기 · 단로기 · 차단기
  [-33, -30, -27].forEach(y => { INSUL([23, y, 1.2], [23, y, 3.6], 'eq:la', 8, 0.12); box(22.7, 23.3, y - .3, y + .3, 0, 1.2, 'eq:la'); ln([21.3, y, 12.2], [23, y, 3.6], 'msg'); });
  LB('la', 'la', '피뢰기 (LA)', [[22.7, -33.3, 0], [23.3, -26.7, 3.6]], [23, -34.5, 4]);
  [-33, -30, -27].forEach(y => { INSUL([25.5, y - 0.5, 1.4], [25.5, y - 0.5, 3.4], 'eq:ds', 6, 0.1); INSUL([25.5, y + 0.5, 1.4], [25.5, y + 0.5, 3.4], 'eq:ds', 6, 0.1); ln([25.5, y - 0.5, 3.4], [25.5, y + 0.6, 4.1], 'eq:ds', 1.6); box(25.2, 25.8, y - .7, y + .7, 0, 1.4, 'eq:ds'); ln([23, y, 3.6], [25.5, y - 0.5, 3.4], 'msg'); });
  LB('ds', 'ds2', '단로기 (DS · 열린 상태)', [[25.2, -33.7, 0], [25.8, -26.3, 4.1]], [25.5, -36, 4.5]);
  [-33, -30, -27].forEach(y => { tank(27.5, 30.3, y, 2.6, 0.38, 'eq:gcb'); box(27.8, 30, y - .3, y + .3, 0, 2.2, 'eq:gcb'); INSUL([27.8, y, 3.0], [27.8, y, 4.0], 'eq:gcb', 4, 0.1); INSUL([30, y, 3.0], [30, y, 4.0], 'eq:gcb', 4, 0.1); ln([25.5, y + 0.5, 3.4], [27.8, y, 4.0], 'msg'); });
  LB('gcb', 'gcb', '가스차단기 (GCB)', [[27.1, -33.4, 0], [30.7, -26.6, 4]], [29, -35, 4.6]);
  // 주변압기 (스코트 결선 2대)
  XFMR(33, -36.5, 'trm', '주변압기 M상 (스코트 결선)'); XFMR(33, -28.5, 'trt', '주변압기 T상');
  [-33, -30, -27].forEach((y, k) => ln([30, y, 4.0], [33.9 + k * 1.2, k < 2 ? -35.6 : -27.6, 5.2], 'msg'));
  // 급전반 · 제어실
  box(40, 50, -38, -32, 0, 4.2, 'eq:ctrl', 1.2); for (let x = 41; x < 50; x += 1.6) poly([[x, -32, 2.2], [x, -32, 3.4], [x + 0.9, -32, 3.4], [x + 0.9, -32, 2.2]], 'win', 1, true); poly([[44, -32, 0], [44, -32, 2.2], [45.2, -32, 2.2], [45.2, -32, 0]], 'body');
  LB('ctrl', 'ssac', '배전반 · 제어실 (원격감시 SCADA)', [[40, -38, 0], [50, -32, 4.2]], [45, -35, 4.8], 0);
  // 급전용 차단기 · 급전 인출
  [42, 46].forEach(x => { box(x - .6, x + .6, -27, -25, 0, 2.4, 'eq:fdr'); INSUL([x, -25, 2.4], [x, -25, 3.6], 'eq:fdr', 4, 0.1); });
  LB('fdr', 'ssac', '급전용 차단기 (전차선 · 급전선)', [[41.4, -27, 0], [46.6, -25, 3.6]], [44, -26, 4.3], 0);
  ln([37.2, -27.2, 4.2], [42, -25, 3.6], 'msg'); ln([37.2, -27.2, 4.2], [46, -25, 3.6], 'msg');
  ln([42, -25, 3.6], [42, -3.6, 8], 'eq:feed', 1.3); ln([46, -25, 3.6], [46, -0.6, 6.6], 'eq:feed', 1.3);
  ln([-5, -3.6, 8], [60, -3.6, 8], 'eq:feed', 1.2); LBL('feed', 'af', '급전선 (AF)', [55, -3.6, 8.4]);
  ln([-5, 0, 5.2], [60, 0, 5.2], 'wire', 1.4); ln([-5, 0, 6.2], [60, 0, 6.2], 'msg');
  for (let x = 0; x <= 60; x += 20) { for (let z = 0; z <= 8; z += 2) circ(x, -3.2, z, 0.16, 'z', 'tie', 10); ln([x, -3.2, 0], [x, -3.2, 8.2], 'tie'); ln([x, -3.2, 6.6], [x, 0, 6.2], 'body'); }
  LBL('cw', 'cat', '전차선 AC 25kV', [52, 0, 5.4]);
  FLOW('elec', [[-40, -30, 24], [4, -30, 24], [20, -30, 12.2], [23, -30, 3.6], [27.8, -30, 4], [30, -30, 4], [35, -34, 5.2], [37.2, -27.2, 4.2], [46, -25, 3.6], [46, -0.6, 6.6], [52, 0, 5.2]], '154kV → 55kV(AT) → 25kV');
  CUR.note = '수전(154kV) → 피뢰기 → 단로기 → 가스차단기 → 스코트 결선 주변압기 → 급전용 차단기 → 급전선 · 전차선';
  return Object.assign(CUR, { c: [30, -22, 6], d: 46, iso: [-0.9, 0.42] });
}

/* ---------- 궤도회로 2폐색 ---------- */
function buildTcirc() {
  newModel(); TRACK3D(-6, 46, { ballast: true });
  const y0 = -HY, y1 = HY;
  // 절연이음 (빨간 블록)
  [0, 20, 40].forEach(x => [y0, y1].forEach(y => box(x - .06, x + .06, y - .1, y + .1, -0.17, 0.03, 'eq:ij')));
  LB('ij', 'tcirc', '절연이음 (폐색 경계)', [[19.9, y0 - .1, -0.17], [20.1, y1 + .1, 0.03]], [20, 0, 0.55]);
  const dev = (x, id, name, part) => { box(x - 0.5, x + 0.5, -3.2, -2.4, 0, 1.0, 'eq:' + id, 1.2); LB(id, part, name, [[x - .5, -3.2, 0], [x + .5, -2.4, 1.0]], [x, -2.8, 1.35], 0); ln([x - 0.2, -2.4, 0.2], [x - 0.2, y0, 0], 'eq:' + id); ln([x + 0.2, -2.4, 0.2], [x + 0.2, y1, 0], 'eq:' + id); };
  // 폐색 1 (0~20): 열차 없음
  dev(19, 'pw1', '궤도 전원 (+ 한류저항)', 'tcirc'); dev(1, 'tr1', 'TR 여자 (동작) → A접점', 'tcirc');
  // 폐색 2 (20~40): 열차 점유
  dev(39, 'pw2', '궤도 전원', 'tcirc'); dev(21, 'tr2', 'TR 무여자 (낙하) → B접점', 'tcirc');
  // 계전기 접극자 표시
  ln([0.6, -2.8, 1.0], [1.4, -2.8, 1.25], 'lampG', 2.4); ln([20.6, -2.8, 1.0], [21.4, -2.8, 0.75], 'lampR', 2.4);
  // 신호기
  const sig = (x, on) => { ln([x, -2.2, 0], [x, -2.2, 3.6], 'eq:sg', 1.4); box(x - .2, x + .2, -2.4, -2.0, 3.2, 4.4, 'eq:sg'); [[4.15, 'G'], [3.75, 'R']].forEach(([z, c]) => { for (let r = 0.04; r <= 0.13; r += 0.03) circ(x - 0.21, -2.2, z, r, 'x', c === on ? 'lamp' + c : 'lampOff', 12, 2); }); };
  sig(0, 'G'); sig(20, 'R');
  LBL('sig1', 'signal', '신호기: 진행 (폐색 1 비어 있음)', [0, -2.2, 4.8]); LBL('sig2', 'signal', '신호기: 정지 (폐색 2 점유)', [20, -2.2, 4.8]);
  // 열차 (폐색 2)
  MV = null; const cx = 31;
  box(cx - 9.75, cx + 9.75, -1.45, 1.45, 1.15, 3.6, 'body');
  [cx - 6.9, cx + 6.9].forEach(bc => [-1.05, 1.05].forEach(dx => { ln([bc + dx, -0.85, 0.43], [bc + dx, 0.85, 0.43], 'eq:axs', 2.2); [-0.7175, 0.7175].forEach(y => WHEEL3D(bc + dx, y, y < 0 ? 1 : -1)); }));
  LB('axs', 'tcirc', '차축이 두 레일을 단락', [[cx - 8, -0.9, 0.3], [cx + 8, 0.9, 0.6]], [cx + 6, 0, 0.9], 0);
  LBL('blk1', 'tcirc', '폐색구간 1 (열차 없음)', [10, 0, 1.4]); LBL('blk2', 'tcirc', '폐색구간 2 (열차 있음)', [30, 0, 4.0]);
  // 전류 흐름
  FLOW('elec', [[18.8, -2.4, 0.2], [18.8, y0, 0.02], [1, y0, 0.02], [0.8, -2.4, 0.2], [1.2, -2.4, 0.2], [1.2, y1, 0.02], [19, y1, 0.02], [19.2, -2.4, 0.2]], '전류 → TR 여자');
  FLOW('elec', [[38.8, -2.4, 0.2], [38.8, y0, 0.02], [cx + 7.95, y0, 0.02], [cx + 7.95, y0, 0.43], [cx + 7.95, y1, 0.43], [cx + 7.95, y1, 0.02], [39.2, y1, 0.02], [39.2, -2.4, 0.2]], '차축으로 단락');
  CUR.note = '폐색 1: 전원 → 레일 → TR 여자 → 진행 / 폐색 2: 차축이 단락 → TR 무여자 → 정지';
  return Object.assign(CUR, { c: [20, -1, 1.2], d: 38, iso: [-0.5, 0.45] });
}

/* ---------- 탈선계수: 윤축 단면 (Q/P에 따라 플랜지가 레일에 올라탐) ---------- */
function buildDerail() {
  newModel();
  const prof = [[-0.0725, -0.174], [0.0725, -0.174], [0.0725, -0.162], [0.0083, -0.14], [0.0083, -0.05], [0.0325, -0.035], [0.0325, 0], [-0.0325, 0], [-0.0325, -0.035], [-0.0083, -0.05], [-0.0083, -0.14], [-0.0725, -0.162]];
  [-HY, HY].forEach(yc => { [-0.6, 0.6].forEach(x => poly(prof.map(([dy, dz]) => [x, yc + dy, dz]), 'rail', 1.2, true)); [0, 1, 6, 7, 3, 9].forEach(i => ln([-0.6, yc + prof[i][0], prof[i][1]], [0.6, yc + prof[i][0], prof[i][1]], i >= 6 ? 'railHi' : 'rail', i >= 6 ? 1.4 : 1)); });
  box(-0.13, 0.13, -1.2, 1.2, -0.374, -0.174, 'tie');
  LBL('rail', 'track', '레일 (오른쪽 = 곡선 바깥)', [0.6, -HY, -0.25]);
  MV = 'ws';
  ln([0, -0.95, 0.43], [0, 0.95, 0.43], 'eq:ws', 2); [-0.7175, 0.7175].forEach(y => WHEEL3D(0, y, y < 0 ? 1 : -1, 'eq:ws'));
  CUR.labels.push({ id: 'ws', part: 'derail', name: '윤축 (차륜 + 차축)', p: [0, 0, 0.98], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'ws' });
  CUR.labels.push({ id: 'fl', part: 'derail', name: '플랜지', p: [0, -0.66, -0.15], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'ws' });
  MV = 'qp'; ARROW([0.5, -0.4, 0.43], [0.5, -0.4 - 0.5, 0.43], 'fc', 2.6); ARROW([0.5, -0.72, 1.4], [0.5, -0.72, 0.9], 'fg', 2.6); MV = null;
  CUR.labels.push({ id: 'q', part: 'derail', name: '횡압 Q', p: [0.5, -1.05, 0.55], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'qp' }, { id: 'p', part: 'derail', name: '윤중 P', p: [0.5, -0.72, 1.55], b: [0, 0, 0, 0, 0, 0], nb: true, mv: 'qp' });
  const De = st => { const v = st.vals && st.vals.derail; return v ? v.Q / v.P : 0.4; };
  const pose = d => { const k = Math.max(0, Math.min(1.6, d / 0.8)); const sh = -0.012 * Math.min(1, k); const climb = k > 1 ? Math.min(1, (k - 1) / 0.5) : 0; return { y: sh - climb * 0.035, z: climb * 0.032, r: -climb * 0.09 }; };
  mvDef('ws', De, (d, p) => { const q = pose(d); const c = Math.cos(q.r), s = Math.sin(q.r); const y = p[1], z = p[2]; return [p[0], y * c - z * s + q.y, y * s + z * c + q.z]; }, 3);
  mvDef('qp', De, (d, p) => { const v = window.__S && window.__S.vals.derail; const Q = v ? v.Q / 30 : 1, P = v ? v.P / 70 : 1; const q = pose(d); if (p[0] < 0.49) return p; return p[2] > 0.8 ? [p[0], p[1] + q.y, 0.9 + (p[2] - 0.9) * P + q.z] : [p[0], -0.4 + (p[1] + 0.4) * Q + q.y, p[2] + q.z]; }, 3);
  CUR.dyn = st => (De(st) >= 0.8 ? ['ws', 'fl'] : []);
  CUR.note = 'De = Q / P · 아래 계산기에서 Q·P를 바꾸면 차륜이 움직임 · 0.8 이상이면 플랜지가 레일 위로 올라탐 (과장)';
  return Object.assign(CUR, { c: [0, -0.2, 0.45], d: 5.2, iso: [-1.4, 0.16] });
}

/* ---------- 출입문 상세 (공기식 도어엔진) ---------- */
function buildDoor() {
  newModel(); TRACK3D(-1.5, 4.5, { ballast: false });
  const y = 1.56, z0 = 1.15, z1 = 3.0, xa = 0.85, xb = 2.15, xm = 1.5;
  // 차체 측벽 (외판 · 내장판 두께) · 문 개구부 · 문주머니
  [y, y - 0.08].forEach((yy, i) => { poly([[-1.5, yy, z0], [-1.5, yy, 3.7], [4.5, yy, 3.7], [4.5, yy, z0]], i ? 'body' : 'bodyHi', 1, true); poly([[xa, yy, z0], [xa, yy, z1], [xb, yy, z1], [xb, yy, z0]], 'bodyHi', 1.2, true); });
  [[xa - 0.68, xa - 0.02], [xb + 0.02, xb + 0.68]].forEach(([a, b]) => poly([[a, y - .1, z0 + .05], [a, y - .1, z1], [b, y - .1, z1], [b, y - .1, z0 + .05]], 'grid2', 1, true));
  LBL('pocket', 'door', '문주머니 (측벽 속 문이 들어가는 공간)', [xa - 0.35, y - .1, 2.1]);
  box(-1.5, 4.5, -1.56, 1.56, z0 - .06, z0, 'body');
  // 문짝 2장 (창 · 끼임 방지 고무 · 하부 가이드)
  [[xa, xm, 'dl', -1], [xm, xb, 'dr', 1]].forEach(([a, b, m, sg]) => { MV = m; const yy = y - 0.04;
    poly([[a, yy, z0 + .02], [a, yy, z1 - .02], [b, yy, z1 - .02], [b, yy, z0 + .02]], 'eq:leaf' + (sg > 0 ? 1 : 0), 1.3, true);
    poly([[a, yy - .04, z0 + .02], [a, yy - .04, z1 - .02], [b, yy - .04, z1 - .02], [b, yy - .04, z0 + .02]], 'eq:leaf' + (sg > 0 ? 1 : 0), 1, true);
    poly([[a + .1, yy, 2.0], [a + .1, yy, 2.75], [b - .1, yy, 2.75], [b - .1, yy, 2.0]], 'win', 1, true);
    const e = sg < 0 ? b : a; ln([e, yy, z0 + .05], [e, yy, z1 - .05], 'eq:edge', 2.4);
    box(a + .12, a + .24, yy - .06, yy, z1 - .02, z1 + .1, 'eq:hng'); box(b - .24, b - .12, yy - .06, yy, z1 - .02, z1 + .1, 'eq:hng');
    circ(a + .18, yy - .03, z1 + .14, 0.04, 'y', 'eq:hng', 8); circ(b - .18, yy - .03, z1 + .14, 0.04, 'y', 'eq:hng', 8);
    box(a + .3, a + .45, yy - .05, yy - .01, z0 - .06, z0 + .02, 'eq:gd'); MV = null; });
  CUR.labels.push({ id: 'leaf0', part: 'door', name: '출입문 (폭 1.3m · 높이 1.85m)', p: [1.2, y, 2.6], b: [xa, xm, y - .08, y, z0, z1], mv: 'dl' }, { id: 'leaf1', part: 'door', name: '문짝 (오른쪽)', p: [1.8, y, 1.6], b: [xm, xb, y - .08, y, z0, z1], mv: 'dr' });
  CUR.labels.push({ id: 'edge', part: 'door', name: '끼임 방지 고무', p: [xm, y, 3.0 - 0.6], b: [xm - .03, xm + .03, y - .05, y, z0, z1], mv: 'dl' });
  // 도어 레일 · 행거 롤러
  ln([xa - 0.7, y - 0.07, z1 + 0.18], [xb + 0.7, y - 0.07, z1 + 0.18], 'eq:drail', 2); ln([xa - 0.7, y - 0.07, z1 + 0.1], [xb + 0.7, y - 0.07, z1 + 0.1], 'eq:drail', 1);
  LB('drail', 'door', '도어 레일 (행거 롤러가 굴러감)', [[xa - .7, y - .1, z1 + .08], [xb + .7, y - .04, z1 + .2]], [xb + 0.9, y - .07, z1 + 0.25]);
  CUR.labels.push({ id: 'hng', part: 'door', name: '행거 · 롤러', p: [xa + .18, y - .03, z1 + .3], b: [xa + .1, xa + .26, y - .08, y, z1, z1 + .2], mv: 'dl' });
  // 하부 문턱 홈 · 가이드
  ln([xa - 0.7, y - 0.03, z0 - 0.02], [xb + 0.7, y - 0.03, z0 - 0.02], 'eq:gd', 1.4); LB('gd', 'door', '문턱 홈 · 하부 가이드', [[xa - .7, y - .06, z0 - .06], [xb + .7, y, z0 + .02]], [xa - .9, y, z0 + 0.05]);
  // 도어엔진 (출입문 위 · 차내 쪽)
  const ey = y - 0.32, ez = 3.32;
  tank(1.75, 2.75, ey, ez, 0.07, 'eq:engine'); LB('engine', 'door', '도어엔진 실린더 (공기)', [[1.75, ey - .07, ez - .07], [2.75, ey + .07, ez + .07]], [2.25, ey, ez + 0.3]);
  [[1.68, 1.75], [2.75, 2.82]].forEach(([a, b]) => tank(a, b, ey, ez, 0.05, 'eq:cush')); LB('cush', 'door', '쿠션 실린더 (끝단 감속)', [[1.68, ey - .05, ez - .05], [2.82, ey + .05, ez + .05]], [2.85, ey, ez - 0.25]);
  MV = 'dl'; ln([1.2, ey, ez], [2.5, ey, ez], 'eq:rod', 1.8); box(2.45, 2.55, ey - .06, ey + .06, ez - .06, ez + .06, 'eq:rod');
  ln([0.95, ey + 0.1, ez - 0.12], [2.3, ey + 0.1, ez - 0.12], 'eq:rack', 1.6); for (let x = 1.4; x < 2.3; x += 0.06) ln([x, ey + 0.1, ez - 0.12], [x, ey + 0.1, ez - 0.09], 'eq:rack');
  ln([0.95, ey + 0.1, ez - 0.12], [0.95, y - 0.05, z1 + 0.12], 'eq:rack', 1.4); MV = null;
  MV = 'dr'; ln([1.0, ey + 0.1, ez - 0.32], [2.1, ey + 0.1, ez - 0.32], 'eq:rack', 1.6); for (let x = 1.0; x < 1.6; x += 0.06) ln([x, ey + 0.1, ez - 0.32], [x, ey + 0.1, ez - 0.35], 'eq:rack');
  ln([2.1, ey + 0.1, ez - 0.32], [2.1, y - 0.05, z1 + 0.12], 'eq:rack', 1.4); MV = null;
  circ(1.5, ey + 0.1, ez - 0.22, 0.09, 'y', 'eq:pin', 14); circ(1.5, ey + 0.1, ez - 0.22, 0.03, 'y', 'eq:pin', 8);
  LB('pin', 'door', '피니언 (두 랙을 반대로)', [[1.41, ey + .05, ez - .31], [1.59, ey + .15, ez - .13]], [1.5, ey + 0.1, ez - 0.55], 0);
  CUR.labels.push({ id: 'rack', part: 'door', name: '랙 (위 → 왼쪽 문 · 아래 → 오른쪽 문)', p: [1.0, ey + 0.1, ez + 0.05], b: [0.95, 2.3, ey + .05, ey + .15, ez - .35, ez - .09], mv: 'dl' });
  CUR.labels.push({ id: 'rod', part: 'door', name: '피스톤 로드', p: [2.0, ey, ez + 0.15], b: [1.2, 2.55, ey - .06, ey + .06, ez - .06, ez + .06], mv: 'dl' });
  // DMV · 감압밸브 · 배관
  box(3.15, 3.55, ey - .15, ey + .15, 3.15, 3.5, 'eq:dmv'); LBL('dmv', 'dmv', 'DMV 출입문 전자밸브', [3.35, ey, 3.7], [3.15, 3.55, ey - .15, ey + .15, 3.15, 3.5]);
  box(3.7, 3.95, ey - .1, ey + .1, 3.2, 3.42, 'eq:regv'); LBL('regv', 'dmv', '감압밸브', [3.83, ey, 3.62], [3.7, 3.95, ey - .1, ey + .1, 3.2, 3.42]);
  ln([4.5, ey, 3.3], [3.95, ey, 3.3], 'eq:pipe', 1.6); ln([3.7, ey, 3.3], [3.55, ey, 3.3], 'eq:pipe', 1.6);
  poly([[3.15, ey - .08, 3.42], [2.95, ey - .08, 3.6], [1.7, ey - .08, 3.6], [1.7, ey, ez]], 'eq:pipe', 1.3); poly([[3.15, ey + .08, 3.22], [2.9, ey + .08, 3.22], [2.9, ey, ez]], 'eq:pipe', 1.3);
  LB('pipe', 'dmv', '열림관 · 닫힘관', [[1.7, ey - .1, 3.2], [3.15, ey + .1, 3.62]], [2.3, ey - .1, 3.78]);
  // DS (닫힘 검지 스위치)
  box(xm - 0.08, xm + 0.08, y - 0.2, y - 0.1, z1 + 0.22, z1 + 0.34, 'eq:dsw'); LBL('dsw', 'dsw', 'DS 닫힘 검지 스위치', [xm, y - .15, z1 + 0.5], [xm - .08, xm + .08, y - .2, y - .1, z1 + .22, z1 + .34]);
  FLOW('air', [[4.5, ey, 3.3], [3.95, ey, 3.3], [3.55, ey, 3.3], [3.15, ey - .08, 3.42], [2.95, ey - .08, 3.6], [1.7, ey - .08, 3.6], [1.7, ey, ez]], '열림측 공기');
  const dk = st => (typeof st.doorK === 'number' && st.scene === 'door' ? st.doorK : st.door ? 1 : 0);
  mvDef('dl', dk, (k, p) => [p[0] - 0.62 * k, p[1], p[2]], 3); mvDef('dr', dk, (k, p) => [p[0] + 0.62 * k, p[1], p[2]], 3);
  CUR.note = '차 안쪽에서 본 출입문 위 · 피스톤 → 랙 · 피니언 → 문짝 2장이 반대로 · 아래 열기/닫기와 연동';
  return Object.assign(CUR, { c: [1.6, 0.9, 2.6], d: 6, iso: [-2.55, 0.25] });
}

/* ---------- 승강장안전문 상세 ---------- */
function buildPsd() {
  newModel(); TRACK3D(-6, 26);
  build('M', { keep: true, noTrack: true }); CUR.labels.length = 0; CUR.flows.length = 0;
  const py = 1.56 + 0.12, pz = 1.15, H = 2.15;
  box(-6, 26, py, py + 6, -0.6, pz, 'grid2'); for (let x = -6; x <= 26; x += 1) ln([x, py + 0.3, pz], [x + 0.6, py + 0.3, pz], 'ctrl'); // 점자블록 · 경고선
  ln([-6, py + 0.02, pz], [26, py + 0.02, pz], 'bodyHi', 1.4);
  LBL('plat', 'station', '승강장', [24, py + 3.5, pz + 0.1]);
  const doors = [0.13, 0.37, 0.63, 0.87].map(k => 19.5 * k);
  // 상부 하우징 (전 구간)
  box(-5, 25, py + 0.05, py + 0.55, pz + H, pz + H + 0.5, 'eq:psd', 1.2);
  LB('psd', 'psd', '상부 하우징 (구동장치 · DCU)', [[-5, py + .05, pz + H], [25, py + .55, pz + H + .5]], [-3.5, py + 0.3, pz + H + 0.75], 0);
  // 기둥 · 고정문
  const edges = [-5, ...doors.flatMap(c => [c - 1.05, c + 1.05]), 25];
  edges.forEach(x => box(x - .05, x + .05, py + .1, py + .3, pz, pz + H, 'eq:post'));
  for (let i = 0; i < edges.length; i += 2) { const a = edges[i] + .05, b = edges[i + 1] - .05; if (b - a < 0.5) continue; for (let x = a; x < b - 0.2; x += 1.2) { const xe = Math.min(b, x + 1.2); poly([[x + .03, py + .2, pz + .05], [x + .03, py + .2, pz + H - .05], [xe - .03, py + .2, pz + H - .05], [xe - .03, py + .2, pz + .05]], 'psdf', 1, true); ln([x + .03, py + .2, pz + 0.95], [xe - .03, py + .2, pz + 0.95], 'psdf'); } }
  LBL('fix', 'psd', '고정문 (유리)', [doors[2] + 2.3, py, pz + 1.2]);
  // 비상문 (끝)
  poly([[-4.9, py + .2, pz], [-4.9, py + .2, pz + H], [-3.9, py + .2, pz + H], [-3.9, py + .2, pz]], 'eq:eed', 1.5, true); ln([-4.1, py + .25, pz + 1.0], [-4.4, py + .25, pz + 1.0], 'eq:eed', 2);
  LB('eed', 'psd', '비상문 (밀어서 대피)', [[-4.9, py + .15, pz], [-3.9, py + .25, pz + H]], [-4.4, py + .2, pz + H + 0.2], 0);
  // 가동문 + 구동장치
  doors.forEach((c, i) => {
    [[-1, 'pl'], [1, 'pr']].forEach(([sg, m]) => { MV = m; const a = c, b = c + sg * 1.0;
      poly([[a, py + .1, pz + .02], [a, py + .1, pz + H - .03], [b, py + .1, pz + H - .03], [b, py + .1, pz + .02]], 'eq:psdd' + i, 1.5, true);
      poly([[a + sg * .1, py + .1, pz + .12], [a + sg * .1, py + .1, pz + H - .15], [b - sg * .1, py + .1, pz + H - .15], [b - sg * .1, py + .1, pz + .12]], 'win', 1, true);
      ln([a, py + .08, pz + .05], [a, py + .08, pz + H - .05], 'eq:edge', 2.2);
      box(Math.min(a, b) + .3, Math.min(a, b) + .5, py + .1, py + .2, pz + H - .03, pz + H + .1, 'eq:belt');
      MV = null; });
    // DCU · 모터 · 벨트 · 풀리 · 잠금장치
    box(c + 1.25, c + 1.75, py + .15, py + .45, pz + H + .1, pz + H + .4, 'eq:dcu' + i);
    circ(c - 0.85, py + .3, pz + H + .2, 0.12, 'y', 'eq:mot' + i, 12); box(c - 1.0, c - 0.7, py + .15, py + .45, pz + H + .05, pz + H + .35, 'eq:mot' + i);
    circ(c - 0.85, py + .18, pz + H + .2, 0.07, 'y', 'eq:belt', 10); circ(c + 0.95, py + .18, pz + H + .2, 0.07, 'y', 'eq:belt', 10);
    ln([c - 0.85, py + .18, pz + H + .27], [c + 0.95, py + .18, pz + H + .27], 'eq:belt', 1.4); ln([c - 0.85, py + .18, pz + H + .13], [c + 0.95, py + .18, pz + H + .13], 'eq:belt', 1.4);
    box(c - .1, c + .1, py + .12, py + .3, pz + H + .02, pz + H + .14, 'eq:lock' + i);
    // 장애물 검지 센서 (빛줄기)
    [0.4, 0.9, 1.5].forEach(z => ln([c - 1.0, py + .15, pz + z], [c + 1.0, py + .15, pz + z], 'sens', 1));
  });
  const d1 = doors[1];
  MV = 'pl'; LB('psdd1', 'psd', '가동문 (차량 출입문 위치)', [[d1 - 1, py + .1, pz], [d1, py + .1, pz + H]], [d1 - 0.5, py, pz + 1.1], 0);
  MV = 'pr'; LB('psdd1r', 'psd', '가동문 (반대쪽 짝)', [[d1, py + .1, pz], [d1 + 1, py + .1, pz + H]], [d1 + 0.5, py, pz + 0.6], 0); MV = null;
  LB('dcu1', 'psd', 'DCU (문 제어장치)', [[d1 + 1.25, py + .15, pz + H + .1], [d1 + 1.75, py + .45, pz + H + .4]], [d1 + 1.5, py + .6, pz + H + .75], 0);
  LB('mot1', 'psd', 'BLDC 모터', [[d1 - 1.0, py + .15, pz + H + .05], [d1 - 0.7, py + .45, pz + H + .35]], [d1 - 0.85, py + .6, pz + H + .75], 0);
  LB('belt', 'psd', '치형 벨트 · 풀리', [[d1 - .9, py + .1, pz + H + .1], [d1 + 1, py + .25, pz + H + .3]], [d1 + 0.2, py + .6, pz + H + 1.05], 0);
  LB('lock1', 'psd', '잠금장치', [[d1 - .1, py + .12, pz + H + .02], [d1 + .1, py + .3, pz + H + .14]], [d1, py + .6, pz + H + 0.35], 0);
  CUR.labels.push({ id: 'sens', part: 'psd', name: '장애물 검지 센서 (빛줄기)', p: [doors[2], py + .15, pz + 1.6], b: [doors[2] - 1, doors[2] + 1, py + .1, py + .2, pz + .3, pz + 1.6] });
  const pk = st => (st.scene === 'psd' ? st.psdK || 0 : st.door ? 1 : 0);
  mvDef('pl', pk, (k, p) => [p[0] - 0.95 * k, p[1], p[2]], 3); mvDef('pr', pk, (k, p) => [p[0] + 0.95 * k, p[1], p[2]], 3);
  CUR.dyn = st => (st.psdObs ? ['sens'] : []);
  CUR.note = '열림/닫힘 · 장애물 버튼과 연동 · DCU → BLDC 모터 → 벨트 → 가동문 2짝이 반대로';
  return Object.assign(CUR, { c: [doors[1] + 1, 2.2, 2.4], d: 13, iso: [2.75, 0.28] });
}

/* ---------- 분기기 종류 (배치 3D) ---------- */
function TRK(pts, k = 'rail', o = {}) {
  const n = pts.length, nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  [-HY, HY].forEach(off => { const L = pts.map((p, i) => { const q = nrm(i); return [p[0] + q[0] * off, p[1] + q[1] * off, (p[2] || 0)]; }); poly(L, k === 'rail' ? 'railHi' : k, 1.3); poly(L.map(p => [p[0], p[1], p[2] - 0.17]), k, 1); });
  if (o.ties !== false) { let acc = 0; for (let i = 1; i < n; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc >= 1.2) { acc = 0; const q = nrm(i), p = pts[i], z = (p[2] || 0) - 0.174; ln([p[0] - q[0] * 1.2, p[1] - q[1] * 1.2, z], [p[0] + q[0] * 1.2, p[1] + q[1] * 1.2, z], 'tie'); } } }
}
const smp = (f, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; const r = f(x); return [x, r[0] ?? r, r[1] || 0]; });
const SWKIND3 = [
  ['편개 분기기', () => [smp(() => 0, -15, 40), smp(x => (x > 0 ? x * x / 240 : 0), 0, 40)]],
  ['양개 분기기', () => [smp(() => 0, -15, 0, 8), smp(x => x * x / 480, 0, 40), smp(x => -x * x / 480, 0, 40)]],
  ['곡선 분기기', () => [smp(x => (x > -15 ? (x + 15) ** 2 / 1200 : 0), -15, 40), smp(x => (x + 15) ** 2 / 1200 + (x > 0 ? x * x / 300 : 0), 0, 40)]],
  ['삼지 분기기', () => [smp(() => 0, -15, 40), smp(x => (x > 0 ? x * x / 320 : 0), 0, 40), smp(x => (x > 0 ? -x * x / 320 : 0), 0, 40)]],
  ['다이아몬드 크로싱', () => [smp(x => x * 0.16, -25, 25), smp(x => -x * 0.16, -25, 25)]],
  ['슬립 스위치', () => [smp(x => x * 0.16, -25, 25), smp(x => -x * 0.16, -25, 25), smp(x => -1.6 + 0.35 * (1 - (x / 10) ** 2), -10, 10), smp(x => 1.6 - 0.35 * (1 - (x / 10) ** 2), -10, 10)]],
  ['건넘선 (크로스오버)', () => [smp(() => 0, -15, 45), smp(() => 4.5, -15, 45), smp(x => { const t = Math.max(0, Math.min(1, x / 30)); return 4.5 * t * t * (3 - 2 * t); }, 0, 30)]],
  ['승월 분기기', () => [smp(() => 0, -15, 40), smp(x => [x > 0 ? x * x / 240 : 0, x > 3 && x < 24 ? 0.2 * Math.sin((x - 3) / 21 * Math.PI) : 0], 0, 40)]],
];
function buildKind() {
  newModel(); const S = window.__S || {}, i = S.swKind || 0, [name, fn] = SWKIND3[i];
  const ls = fn(); ls.forEach((pts, j) => TRK(pts, j ? 'eq:route' : 'rail'));
  const D = (window.SWKIND_D || [])[i] || '';
  LBL('route', 'turnout', name, [10, -3, 1.2]);
  CUR.note = name + ' — ' + D;
  return Object.assign(CUR, { c: [10, 1.5, 0], d: 62, iso: [-0.45, 0.95] });
}

window.SWKIND_D = ["직선 기본선에서 한쪽(좌 또는 우)으로만 갈라지는 가장 일반적인 분기기입니다. 직진은 정위, 분기는 반위로 쓰며 분기 쪽은 리드곡선 때문에 속도 제한을 받습니다.", "기본선을 중심으로 좌우 같은 각도로 갈라지는 분기기입니다. 두 방향 모두 곡선이라 어느 쪽으로 가도 같은 속도 제한을 받고, 양쪽 통과량이 비슷한 곳에 씁니다.", "곡선 궤도 위에 설치한 분기기입니다. 기본선과 같은 방향으로 갈라지면 내방 분기, 반대 방향이면 외방 분기라고 합니다.", "한 지점에서 직진 · 좌 · 우 세 방향으로 갈라지는 분기기입니다. 텅레일이 2쌍이라 구조가 복잡하며, 공간이 좁은 차량기지 등에 씁니다.", "두 선로가 평면으로 교차하는 곳입니다. 텅레일이 없어 진로를 바꿀 수 없고 그대로 직진만 합니다 (예각 크로싱 2개 + 둔각 크로싱 2개).", "다이아몬드 크로싱 안에 텅레일과 리드곡선을 넣어, 교차하는 두 선로 사이에서도 진로를 바꿀 수 있게 한 것입니다. 한쪽만 건너면 싱글 슬립, 양쪽 모두면 더블 슬립입니다.", "나란한 두 선로를 분기기 2틀로 이어 다른 선로로 건너가게 하는 배선입니다. 두 건넘선을 X자로 겹친 것은 시서스 크로스오버라고 합니다.", "본선 레일을 자르지 않고, 분기선 쪽 레일이 본선 레일 위로 올라타 넘어가게 만든 분기기입니다. 본선은 고속으로 그대로 달리고, 분기 쪽은 가끔 저속으로만 쓰는 곳(보수 기지 등)에 씁니다."];

/* ---------- 뷰어 ---------- */

const PRESET = { iso: [-0.75, 0.42, 21], side: [0, 0, 22], top: [0, 1.5707, 22], under: [0, -1.5707, 19], front: [-1.5708, 0, 16] };
const ORTHO = { side: 1, top: 1, under: 1, front: 1 }; // 정면·측면·위·아래 = 직교 투영 (원근 없음)
/* 기기 분류 색 (박스 칠) */
const CATS = [['elec', '전기 기기 (집전 · 주회로 · 견인)', '#ffcf5a'], ['air', '공기 기기 (압축 · 제동 · 출입문)', '#aab4bf'], ['aux', '보조전원 (SIV · 축전지)', '#b08cff'], ['mech', '기계 (대차 · 엔진 · 동력전달)', '#ffa64d'], ['sig', '선로 · 신호 · 승강장 장치', '#5fd38d']];
const CATC = Object.fromEntries(CATS.map(c => [c[0], c[2]]));
const CAT_OF = { dleng: 'mech', dlgen: 'elec', dlconv: 'elec', ftank: 'mech', dlrad: 'mech', dbr: 'elec', dltm: 'elec', ins: 'elec', ss2: 'elec', dcvr: 'elec', sins: 'elec', rct: 'elec', bus: 'elec', tcirc: 'sig', ws: 'mech', pan: 'elec', mcb: 'elec', adcg: 'elec', pt: 'elec', acarr: 'elec', dcarr: 'elec', egs: 'elec', mfs: 'elec', mt: 'elec', ci: 'elec', fl: 'elec', tm: 'elec', conv: 'elec', chop: 'elec', cat: 'elec', af: 'elec', ssac: 'elec', tower: 'elec', rigid: 'elec', mr: 'air', acm: 'air', cm: 'air', bc: 'air', disc: 'air', dmv: 'air', door: 'air', siv: 'aux', bat: 'aux', tc: 'sig', psd: 'sig', station: 'sig', track: 'sig', turnout: 'sig' };
Object.assign(COL, { lampY: '#ffcf5a', lampG: '#5fd38d', lampR: '#ff4d4d', lampOff: '#2a2e33', sens: '#ff7a7a' });
Object.assign(CAT_OF, { pole: 'elec', bracket: 'elec', steady: 'elec', tension: 'mech', msg: 'elec', dropper: 'elec', sstr: 'elec', gcb: 'elec', ds2: 'elec', la: 'elec', signal: 'sig', derail: 'mech', dsw: 'air' });
/* ---------- 운전 보안장치: ATS 지상자 · 차상자 / ATC 수신코일 / ATP 발리스 ---------- */
function buildAts() {
  newModel(); const GXg = 30, SX = 42, BX = 18;
  const at = PATH3D(s => ({ x: s, y: 0, z: 0, tx: 1, ty: 0 }), -14, 52, { profEvery: 12 });
  const ASP = window.ATS_ASP || {}, asp = st => st.atsAsp || 'G';
  // 지상자 (선로 중앙)
  box(GXg - 0.25, GXg + 0.25, -0.22, 0.22, -0.2, -0.08, 'eq:gnd', 1.4); for (let k = 1; k < 4; k++) circ(GXg, 0, -0.08, 0.05 * k, 'z', 'eq:gnd', 14);
  LBL('gnd', 'ats', 'ATS 지상자 (LC 공진 회로)', [GXg, 0, 0.35], [GXg - .25, GXg + .25, -.22, .22, -.2, -.08]);
  // 신호기 · 지상자 배선
  ln([SX, -2.4, 0], [SX, -2.4, 4.2], 'eq:sg', 1.6); box(SX - .25, SX + .25, -2.6, -2.2, 3.0, 4.6, 'eq:sg');
  ['Y', 'G', 'R', 'Y2'].forEach((c, i) => { circ(SX - 0.26, -2.4, 4.4 - i * 0.4, 0.14, 'x', 'lampOff', 12, 1.5); MV = 'lamp' + c; for (let r = 0.03; r <= 0.13; r += 0.025) circ(SX - 0.27, -2.4, 4.4 - i * 0.4, r, 'x', 'lamp' + c[0], 12, 2.4); MV = null; });
  LBL('sig', 'signal', '신호기 (현시 → 지상자 주파수)', [SX, -2.4, 5.0], [SX - .25, SX + .25, -2.6, -2.2, 3, 4.6]);
  poly([[SX, -2.2, 0.1], [SX, -1.4, -0.15], [GXg + 0.25, -1.4, -0.15], [GXg + 0.25, -0.22, -0.15]], 'eq:sg', 1);
  // ATP 발리스
  box(BX - 0.3, BX + 0.3, -0.25, 0.25, -0.2, -0.1, 'eq:bal', 1.4); LBL('bal', 'atp', 'ATP 발리스 (지상 전문)', [BX, 0, 0.35], [BX - .3, BX + .3, -.25, .25, -.2, -.1]);
  box(BX + 3, BX + 3.8, -3.2, -2.6, 0, 1.0, 'eq:leu'); LBL('leu', 'atp', 'LEU (선로변 제어 유닛)', [BX + 3.4, -2.9, 1.3], [BX + 3, BX + 3.8, -3.2, -2.6, 0, 1]); poly([[BX + 3, -2.9, 0.2], [BX, -1.2, -0.15], [BX, -0.25, -0.15]], 'eq:leu', 1);
  // ATC 궤도회로 절연 · 신호 전류
  [8, 38].forEach(x => [-HY, HY].forEach(y => box(x - .06, x + .06, y - .1, y + .1, -0.17, 0.03, 'eq:ij')));
  LBL('ij', 'tcirc', 'ATC 궤도회로 경계 (절연이음)', [38, 0.9, 0.45], [37.9, 38.1, -HY - .1, HY + .1, -.17, .03]);
  FLOW('elec', [[37.5, -HY, 0.03], [8.5, -HY, 0.03]], 'ATC 속도코드 신호 전류');
  // 열차 1량 (차상자 · 수신코일 · 안테나는 앞 대차에)
  const M = CUR;
  M.extra = (bc, bi) => { if (!bi) return; const x = bc + 1.05 + 0.75;
    box(x - .2, x + .2, -.2, .2, 0.12, 0.22, 'eq:obu', 1.4); LB('obu', 'ats', 'ATS 차상자 (평상 78kHz 발진)', [[x - .2, -.2, .12], [x + .2, .2, .22]], [x, 0, -0.35], 0);
    [-HY, HY].forEach(y => box(x + .35, x + .6, y - .08, y + .08, 0.1, 0.2, 'eq:pick', 1.2)); LB('pick', 'atc', 'ATC 수신 코일 (레일 위)', [[x + .35, -HY - .08, .1], [x + .6, HY + .08, .2]], [x + 0.5, HY + 0.3, 0.45], 0);
    box(x - .7, x - .35, -.15, .15, 0.12, 0.2, 'eq:btm'); LB('btm', 'atp', 'ATP 안테나 (BTM)', [[x - .7, -.15, .12], [x - .35, .15, .2]], [x - 0.5, -0.6, 0.0], 0); };
  const sNow = CAR_MOVE(at, -2, 34, 16);
  // 자기장 (차상자가 지상자 위일 때)
  MV = 'fld'; [0.12, 0.2, 0.28].forEach(r => { const pts = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; pts.push([Math.cos(a) * r * 1.6, 0, 0.07 + Math.sin(a) * r * 0.55]); } poly(pts, 'ctrl', 1.4); }); MV = null;
  const front = () => sNow() + 6.9 + 1.05 + 0.75, near = () => Math.abs(front() - GXg) < 0.9;
  mvDef('fld', st => ({ on: near() }), (q, p) => (q.on ? [GXg + p[0], p[1], p[2]] : null), 0);
  const lit = { G: ['G'], YG: ['Y', 'G'], Y: ['Y'], YY: ['Y', 'Y2'], R: ['R'] };
  ['Y', 'G', 'R', 'Y2'].forEach(c => mvDef('lamp' + c, st => ({ on: (lit[asp(st)] || []).includes(c) }), (q, p) => (q.on ? p : null), 0));
  M.dyn = st => { const a = []; if (near()) a.push('gnd', 'obu'); if (Math.abs(front() - BX) < 0.9) a.push('bal', 'btm'); return a; };
  Object.defineProperty(M, 'note', { get: () => { const st = window.__S || {}, A = ASP[asp(st)] || ['진행', 98]; return near() ? `차상자가 지상자 위: 78kHz → ${A[1]}kHz (${A[0]} 현시 수신) · 아래 버튼으로 신호 현시를 바꿔 보세요` : `ATS: 평상 78kHz 발진 · 지상자 위에서 공진 주파수(${A[0]} ${A[1]}kHz)로 바뀜 · ATC: 레일 신호 전류 · ATP: 발리스 전문`; } });
  return Object.assign(M, { c: [30, -1, 1.2], d: 22, iso: [-0.75, 0.3] });
}
MODELS.ats3d = ['운전 보안장치 (ATS · ATC · ATP)', buildAts];
MODELS.tcirc = ['궤도회로 · 폐색 (2폐색)', buildTcirc];
MODELS.derail = ['탈선계수 (윤축 · 레일)', buildDerail];
MODELS.tkind = ['분기기 종류', buildKind];
/* MCB 조작 기구 3D (그림 2-59 · 2-62 · 2-65) — 회로도 '그림 2-58' 화면과 같이 움직임 (window.__S.mcbM) */
function buildMcb3d() {
  newModel();
  const G = window.MCBG; if (!G) return Object.assign(CUR, { c: [9, 0, 5], d: 16 });
  const P = G.P, K = 0.01, Z = y => (1060 - y) * K, X = x => x * K;
  const V = ([x, y], d = 0) => [X(x), d, Z(y)];
  const toS = p => [p[0] / K, 1060 - p[2] / K];
  const now = () => performance.now() / 1000;
  const st0 = st => { const m = st && st.mcbM; return m && now() - (m.wall || 0) < 0.6 ? m : G.demo(now()); };
  const rotM = (deg, pv) => (k, p) => { const q = G.rot(toS(p), deg * k, pv); return [X(q[0]), p[1], Z(q[1])]; };
  const ext = (pts, d, c, w = 1.4) => { const A = pts.map(p => V(p, -d)), B = pts.map(p => V(p, d)); poly(A, c, w, true); poly(B, c, w, true); A.forEach((a, i) => ln(a, B[i], c, 0.8)); };
  const L3 = (id, name, p, b, cat) => { LBL(id, 'mcb', name, p, b); if (cat) CUR.labels[CUR.labels.length - 1].cat = cat; };
  const T = (id, x0, x1, y0, y1, d) => [X(x0), X(x1), -d, d, Z(y1), Z(y0)];
  // 받침
  box(0.6, 17.4, -0.7, 0.7, -0.05, 0, 'grid2');
  // 전자밸브 MCB-C
  box(X(90), X(330), -0.45, 0.45, Z(640), Z(430), 'eq:mk_valve'); ln(V([112, 458], -0.46), V([302, 618], -0.46), 'eq:mk_valve'); ln(V([302, 458], -0.46), V([112, 618], -0.46), 'eq:mk_valve');
  L3('mk_valve', 'MCB-C (투입 전자밸브)', [X(210), 0, Z(420)], T(0, 90, 330, 430, 640, 0.45), 'air');
  box(X(330), X(470), -0.35, 0.35, Z(640), Z(470), 'eq:mk_vbody');
  MV = 'mk_val'; box(X(385), X(415), -0.15, 0.15, Z(580), Z(520), 'eq:mk_vbody'); MV = null;
  mvDef('mk_val', st => st0(st).v != null ? st0(st).v : st0(st).ci, (k, p) => [p[0], p[1], p[2] + 0.26 * k], 6);
  ln(V([400, 470]), V([400, 400]), 'eq:mk_pipe', 3); LBL('mk_exh', 'mcb', '배기', V([400, 390]));
  poly([V([440, 640]), V([440, 700]), V([170, 700])], 'eq:mk_pipe', 3); LBL('mk_sup0', 'mcb', '제어 공기 공급 5㎏/㎠', V([200, 715]));
  // 공기관 · 제어 실린더
  const pp = [[470, 600], [620, 600], [620, 975], [800, 975], [800, 950]];
  [-0.07, 0.07].forEach(d => poly(pp.map(p => V(p, d)), 'eq:mk_pipe', 2));
  L3('mk_pipe', '제어공기 (5㎏/㎠)', V([640, 640]), undefined, 'air');
  [950, 790].forEach(y => circ(X(800), 0, Z(y), 0.5, 'z', 'eq:mk_cyl', 24)); [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].forEach(([dx, dy]) => ln([X(800) + dx, dy, Z(950)], [X(800) + dx, dy, Z(790)], 'eq:mk_cyl'));
  L3('mk_cyl', '제어 실린더', [X(800) + 0.7, 0, Z(870)], [X(750), X(850), -0.5, 0.5, Z(950), Z(790)], 'air');
  MV = 'mk_pis'; circ(X(800), 0, Z(905), 0.47, 'z', 'eq:mk_pis', 22); circ(X(800), 0, Z(919), 0.47, 'z', 'eq:mk_pis', 22); ln(V([800, 905]), V([800, 650]), 'eq:mk_pis', 3); box(X(782), X(818), -0.15, 0.15, Z(652), Z(644), 'eq:mk_pis'); MV = null;
  mvDef('mk_pis', st => st0(st).c, (k, p) => [p[0], p[1], p[2] + 0.9 * k], 5);
  L3('mk_pis', '피스톤 · 피스톤봉', [X(800) - 0.9, 0, Z(760)], [X(750), X(850), -0.5, 0.5, Z(919), Z(644)]);
  const zt = Z(800), zp0 = Z(905);
  MV = 'mk_csp'; { const pts = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2 * 8; pts.push([X(800) + Math.cos(a) * 0.32, Math.sin(a) * 0.32, zp0 + (zt - zp0) * i / 96]); } poly(pts, 'eq:mk_csp', 1); } MV = null;
  mvDef('mk_csp', st => st0(st).c, (k, p) => { const zp = zp0 + 0.9 * k; return [p[0], p[1], zt - (zt - p[2]) * (zt - zp) / (zt - zp0)]; }, 5);
  // 서포팅 레버 · 패드 플레이트
  MV = 'mk_sup'; ext([[722, 765], [748, 765], [790, 590], [792, 560], [770, 560], [760, 600]], 0.12, 'eq:mk_sup'); MV = null;
  mvDef('mk_sup', st => st0(st).t, rotM(-14, P.SUP), 5); L3('mk_sup', '서포팅 레버', V([700, 690]), T(0, 722, 792, 560, 765, 0.12));
  box(X(752), X(808), -0.15, 0.15, Z(534), Z(520), 'eq:mk_pad'); L3('mk_pad', '패드 플레이트', V([720, 515]), T(0, 752, 808, 520, 534, 0.15));
  // 66레버 · Hook 레버 · Trip 레버 · Trip Coil
  MV = 'mk_66'; ext([[950, 645], [968, 640], [1068, 790], [1050, 800]], 0.1, 'eq:mk_66'); MV = null; mvDef('mk_66', st => st0(st).t, rotM(-15, P.L66), 5); L3('mk_66', '66레버', V([1080, 735]), T(0, 950, 1068, 640, 800, 0.1));
  MV = 'mk_hook'; ext([[1110, 810], [1176, 840], [1172, 858], [1150, 852], [1106, 832]], 0.1, 'eq:mk_hook'); MV = null; mvDef('mk_hook', st => st0(st).t, rotM(-20, P.HOOK), 5); L3('mk_hook', 'Hook 레버', V([1110, 870]), T(0, 1106, 1176, 810, 858, 0.1));
  MV = 'mk_trip'; ext([[1334, 795], [1350, 792], [1362, 940], [1346, 942]], 0.1, 'eq:mk_trip'); MV = null; mvDef('mk_trip', st => st0(st).t, rotM(-22, P.TRIP), 5); L3('mk_trip', 'Trip 레버', V([1400, 840]), T(0, 1334, 1362, 792, 942, 0.1));
  box(X(1180), X(1290), -0.3, 0.3, Z(955), Z(895), 'eq:mk_tcoil'); L3('mk_tcoil', 'Trip Coil (MCB-T)', V([1235, 880]), T(0, 1180, 1290, 895, 955, 0.3));
  MV = 'mk_plg'; box(X(1230), X(1335), -0.07, 0.07, Z(932), Z(918), 'eq:mk_plg'); MV = null; mvDef('mk_plg', st => st0(st).t, (k, p) => [p[0] + 0.3 * k, p[1], p[2]], 5);
  // 링크 (끝점 따라감)
  const link = (n, a, b, fa, fb, tg, c, w) => { MV = n; ln(V(a), V(b), c, w); MV = null; mvDef(n, tg, (k, p) => { const s = toS(p), q = Math.hypot(s[0] - a[0], s[1] - a[1]) < 2 ? fa(k) : Math.hypot(s[0] - b[0], s[1] - b[1]) < 2 ? fb(k) : s; return [X(q[0]), p[1], Z(q[1])]; }, 5); };
  link('mk_lk1', [958, 650], [772, 630], k => G.rot([958, 650], -15 * k, P.L66), k => G.rot([772, 630], -14 * k, P.SUP), st => st0(st).t, 'eq:mk_66', 3);
  link('mk_lk2', [1168, 846], [1340, 800], k => G.rot([1168, 846], -20 * k, P.HOOK), k => G.rot([1340, 800], -22 * k, P.TRIP), st => st0(st).t, 'eq:mk_hook', 1.4);
  link('mk_lk3', P.Ax, [690, 395], k => G.pose(k, 0, 0).Ax, k => G.rot([690, 395], -35 + 70 * k, P.AUX), st => st0(st).p, 'eq:mk_aux', 2);
  // 70레버 · 롤러
  [-0.1, 0.1].forEach(d => { MV = 'mk_l70'; ln(V(P.R0, d), V(P.Q, d), 'eq:mk_l70', 4); MV = null; });
  mvDef('mk_l70', st => st0(st).p, (k, p) => { const s = toS(p), q = G.pose(k, 0, 0), n = Math.hypot(s[0] - P.R0[0], s[1] - P.R0[1]) < 2 ? q.R : q.Q; return [X(n[0]), p[1], Z(n[1])]; }, 5);
  L3('mk_l70', '70레버', V([890, 600]), T(0, 800, 970, 510, 640, 0.1));
  MV = 'mk_rol'; circ(X(800), -0.13, Z(640), 0.12, 'y', 'eq:mk_rol', 14); circ(X(800), 0.13, Z(640), 0.12, 'y', 'eq:mk_rol', 14); MV = null;
  mvDef('mk_rol', st => st0(st).p, (k, p) => { const R = G.pose(k, 0, 0).R; return [p[0] + X(R[0] - P.R0[0]), p[1], p[2] - (R[1] - P.R0[1]) * K]; }, 5);
  L3('mk_rol', '롤러', V([770, 650]), T(0, 788, 812, 628, 652, 0.15));
  // 주 레버
  MV = 'mk_main';
  ext([[-64, -60], [-40, -74], [72, -74], [84, -48], [86, 32], [72, 56], [4, 98], [-24, 94], [-34, 40], [-70, -30]].map(([x, y]) => [P.Om[0] + x, P.Om[1] + y]), 0.16, 'eq:mk_main', 1.8);
  [P.Om, P.Q, P.Pr, P.Sp, P.Ax].forEach(q => circ(X(q[0]), 0, Z(q[1]), 0.06, 'y', 'eq:mk_main', 10));
  L3('mk_main', '주 레버', V([1000, 460]), T(0, 830, 990, 396, 570, 0.16));
  MV = null; mvDef('mk_main', st => st0(st).p, rotM(-25, P.Om), 5);
  ln(V(P.Om, -0.4), V(P.Om, 0.4), 'eq:mk_frame', 2);
  // 신속 차단 스프링
  MV = 'mk_spr'; { const a = V(P.Sp), b = V(P.ANC), pts = []; for (let i = 0; i <= 160; i++) { const u = i / 160, ang = u * Math.PI * 2 * 12; pts.push([a[0] + (b[0] - a[0]) * u, Math.cos(ang) * 0.13, a[2] + (b[2] - a[2]) * u + Math.sin(ang) * 0.13]); } poly(pts, 'eq:mk_spr', 1.2); } MV = null;
  mvDef('mk_spr', st => st0(st).p, (k, p) => { const a = V(P.Sp), b = V(P.ANC), u = Math.max(0, Math.min(1, (p[0] - a[0]) / (b[0] - a[0]))), base = [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u], off = [p[0] - base[0], p[1], p[2] - base[2]], n = V(G.pose(k, 0, 0).Sp); return [n[0] + (b[0] - n[0]) * u + off[0], off[1], n[2] + (b[2] - n[2]) * u + off[2]]; }, 5);
  L3('mk_spr', '신속 차단 스프링', V([1110, 360]), T(0, 960, 1250, 375, 405, 0.14));
  box(X(1244), X(1256), -0.35, 0.35, Z(420), Z(360), 'eq:mk_frame');
  // 보조 스위치
  box(X(560), X(710), -0.3, 0.3, Z(437), Z(355), 'eq:mk_auxb'); L3('mk_auxb', '보조 스위치 (a · b접점)', V([635, 340]), T(0, 560, 710, 355, 437, 0.3));
  MV = 'mk_aux'; ln(V(P.AUX, -0.1), V([692, 395], -0.1), 'eq:mk_aux', 3); ln(V(P.AUX, 0.1), V([692, 395], 0.1), 'eq:mk_aux', 3); MV = null; mvDef('mk_aux', st => st0(st).p, (k, p) => { const q = G.rot(toS(p), -35 + 70 * k, P.AUX); return [X(q[0]), p[1], Z(q[1])]; }, 5);
  // 로드 · 진공 차단부
  tank(X(1360), X(1660), 0, Z(550), 0.55, 'eq:mk_vi'); L3('mk_vi', '진공 차단부', V([1510, 480]), T(0, 1360, 1660, 495, 605, 0.55));
  circ(X(1520), 0, Z(550), 0.32, 'x', 'eq:mk_fix', 18); ln(V([1524, 550]), V([1720, 550]), 'eq:mk_fix', 4); L3('mk_fix', '고정 전극', V([1580, 630]), T(0, 1516, 1524, 518, 582, 0.32));
  MV = 'mk_rod'; ln(V(P.Pr), V([1480, 550]), 'eq:mk_rod', 4); circ(X(1480), 0, Z(550), 0.32, 'x', 'eq:mk_mov', 18); MV = null;
  mvDef('mk_rod', st => st0(st).p, (k, p) => [p[0] + G.pose(k, 0, 0).dx * K, p[1], p[2]], 5);
  MV = 'mk_rod'; L3('mk_mov', '가동 전극 · 로드', V([1440, 630]), T(0, 1476, 1484, 518, 582, 0.32)); MV = null;
  CUR.dyn = st => { const m = st0(st), r = []; if (m.ci) r.push('mk_valve', 'mk_pipe', 'mk_cyl'); if (m.ti) r.push('mk_tcoil', 'mk_plg'); return r; };
  CUR.note = '회로도 그림 2-58 화면의 MCBR1 · ACOCR을 누르면 같이 움직여요 (그 화면이 없으면 투입 → 유지 → Trip 차단을 되풀이)';
  return Object.assign(CUR, { c: [9.2, 0, 5.2], d: 22, iso: [-0.35, 0.3] });
}
MODELS.mcb3d = ['MCB 조작 기구 (투입 · 차단)', buildMcb3d];
/* 주변압기 MT (그림 2-67 사진을 보고 단순화 · 2.3.5.2 구조) — 사용자 요청 2026-12-28 */
function buildMt3d() {
  newModel();
  const L3 = (id, name, pts, cat, p) => { LB(id, 'mt', name, pts, p); CUR.labels[CUR.labels.length - 1].cat = cat; };
  // 받침틀 · 본체 (철심 · 권선이 실리콘 오일에 잠김)
  box(-0.3, 4.1, -1.1, 1.1, 0, 0.08, 'grid2');
  box(0.4, 2.8, -0.9, 0.9, 0.08, 1.5, 'eq:mt_tank'); box(0.35, 2.85, -0.95, 0.95, 1.5, 1.56, 'eq:mt_tank');
  [0.9, 1.4, 1.9, 2.4].forEach(x => ln([x, -0.9, 0.08], [x, -0.9, 1.5], 'eq:mt_tank', 0.6));
  L3('mt_tank', 'MT 본체 (철심 · 권선 · 실리콘 오일)', [[0.4, -0.9, 0.08], [2.8, 0.9, 1.56]], 'elec', [1.6, 0.9, 1.75]);
  // 속: 철심 + 1차 · 2차 권선
  box(1.0, 2.2, -0.12, 0.12, 0.25, 1.3, 'eq:mt_core'); box(1.0, 2.2, -0.12, 0.12, 0.25, 0.38, 'eq:mt_core'); box(1.0, 2.2, -0.12, 0.12, 1.17, 1.3, 'eq:mt_core');
  for (let z = 0.42; z <= 1.14; z += 0.09) { circ(1.6, 0, z, 0.32, 'z', 'eq:mt_w1', 22, 0.8); circ(1.6, 0, z + 0.045, 0.5, 'z', 'eq:mt_w2', 26, 0.8); }
  L3('mt_w1', '1차 권선 (AC 25kV)', [[1.28, -0.32, 0.42], [1.92, 0.32, 1.14]], 'elec', [1.25, -0.25, 1.2]);
  L3('mt_w2', '2차 권선 840V×2 (M′차 · M차)', [[1.1, -0.5, 0.42], [2.1, 0.5, 1.2]], 'elec', [2.0, 0.4, 0.5]);
  // 1차 단자 (애자) · 2차 단자
  [-0.45, 0.45].forEach(y => INSUL([0.85, y, 1.56], [0.85, y, 1.95], 'eq:mt_bush', 4, 0.08));
  L3('mt_bush', '1차 단자 (MFs에서 AC 25kV)', [[0.75, -0.55, 1.56], [0.95, 0.55, 1.95]], 'elec');
  box(1.9, 2.6, 0.9, 1.05, 0.4, 0.9, 'eq:mt_sec'); [2.05, 2.25, 2.45].forEach(x => ln([x, 1.05, 0.65], [x, 1.35, 0.65], 'eq:mt_sec', 2));
  L3('mt_sec', '2차 단자 → Converter (840V×2)', [[1.9, 0.9, 0.4], [2.6, 1.35, 0.9]], 'elec');
  // 단자함 · 온도 계전기 · 압력완해밸브
  box(-0.2, 0.38, -1.0, -0.45, 0.65, 1.35, 'eq:mt_tb'); ln([-0.1, -1.0, 1.2], [0.28, -1.0, 1.2], 'eq:mt_tb'); ln([-0.1, -1.0, 0.8], [0.28, -1.0, 0.8], 'eq:mt_tb');
  L3('mt_tb', '단자함', [[-0.2, -1.0, 0.65], [0.38, -0.45, 1.35]], 'elec');
  circ(0.85, -0.7, 1.56, 0.12, 'z', 'eq:mt_thr', 16); circ(0.85, -0.7, 1.75, 0.12, 'z', 'eq:mt_thr', 16); [[0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]].forEach(([dx, dy]) => ln([0.85 + dx, -0.7 + dy, 1.56], [0.85 + dx, -0.7 + dy, 1.75], 'eq:mt_thr'));
  ln([0.85, -0.7, 1.75], [0.45, -0.85, 1.35], 'eq:mt_thr', 1.5);
  L3('mt_thr', '온도 계전기 (100℃ → 접점 닫힘)', [[0.73, -0.82, 1.56], [0.97, -0.58, 1.75]], 'sig');
  box(2.15, 2.5, -0.65, -0.3, 1.56, 1.8, 'eq:mt_prv'); circ(2.325, -0.475, 1.95, 0.2, 'z', 'eq:mt_prv', 18); ln([2.325, -0.475, 1.8], [2.325, -0.475, 1.95], 'eq:mt_prv', 2);
  for (let k = -2; k <= 2; k++) ln([2.325 + k * 0.07, -0.66, 1.95], [2.325 + k * 0.07, -0.29, 1.95], 'eq:mt_prv', 0.7);
  L3('mt_prv', '압력완해밸브', [[2.12, -0.68, 1.56], [2.53, -0.27, 1.97]], 'mech');
  // 오일 순환: MTOM(오일펌프 모터) · MTOFR(유류 계전기) · 냉각기 · MTBM(송풍기)
  circ(1.6, -0.95, 0.55, 0.36, 'y', 'eq:mt_tom', 26); circ(1.6, -1.3, 0.55, 0.36, 'y', 'eq:mt_tom', 26); circ(1.6, -1.3, 0.55, 0.12, 'y', 'eq:mt_tom', 14);
  [0, 1, 2, 3, 4, 5].forEach(i => { const a = i / 6 * Math.PI * 2; ln([1.6 + Math.cos(a) * 0.36, -0.95, 0.55 + Math.sin(a) * 0.36], [1.6 + Math.cos(a) * 0.36, -1.3, 0.55 + Math.sin(a) * 0.36], 'eq:mt_tom'); });
  L3('mt_tom', 'MTOM (오일펌프 모터)', [[1.24, -1.3, 0.19], [1.96, -0.95, 0.91]], 'aux', [1.6, -1.3, 1.05]);
  poly([[0.4, -0.6, 0.3], [0.05, -0.6, 0.3], [0.05, -1.15, 0.3], [1.25, -1.15, 0.3]], 'eq:mt_pipe', 2.2);
  box(-0.08, 0.2, -0.85, -0.6, 0.18, 0.45, 'eq:mt_ofr'); ln([0.06, -0.85, 0.45], [0.06, -0.85, 0.58], 'eq:mt_ofr', 2);
  L3('mt_ofr', '유류 계전기 (MTOFR · 오일 흐름 감시)', [[-0.08, -0.85, 0.18], [0.2, -0.6, 0.58]], 'sig', [0.05, -0.75, 0.15]);
  box(3.0, 3.95, -0.8, 0.8, 0.1, 1.25, 'eq:mt_cool'); for (let x = 3.1; x < 3.9; x += 0.12) ln([x, -0.8, 0.15], [x, -0.8, 1.2], 'eq:mt_cool', 0.6);
  poly([[2.8, 0.2, 1.3], [3.0, 0.2, 1.1]], 'eq:mt_pipe', 2.2); poly([[3.0, -0.3, 0.3], [2.6, -0.3, 0.2], [2.0, -1.15, 0.2], [1.95, -1.15, 0.55]], 'eq:mt_pipe', 2.2);
  L3('mt_cool', '오일 냉각기', [[3.0, -0.8, 0.1], [3.95, 0.8, 1.25]], 'aux', [3.5, 0.6, 1.4]);
  circ(3.475, -0.95, 0.68, 0.38, 'y', 'eq:mt_bm', 26); circ(3.475, -1.15, 0.68, 0.38, 'y', 'eq:mt_bm', 26);
  [0, 1, 2, 3, 4].forEach(i => { const a = i / 5 * Math.PI * 2; ln([3.475, -1.05, 0.68], [3.475 + Math.cos(a) * 0.34, -1.05, 0.68 + Math.sin(a) * 0.34], 'eq:mt_bm', 1.4); });
  L3('mt_bm', 'MTBM (송풍기 모터)', [[3.09, -1.15, 0.3], [3.86, -0.95, 1.06]], 'aux', [3.475, -1.2, 1.2]);
  FLOW('aux', [[1.6, 0, 1.4], [2.7, 0.2, 1.3], [3.0, 0.2, 1.1], [3.5, 0, 0.9], [3.0, -0.3, 0.3], [2.6, -0.3, 0.2], [2.0, -1.15, 0.2], [1.95, -1.15, 0.55], [1.25, -1.15, 0.3], [0.05, -1.15, 0.3], [0.05, -0.6, 0.3], [0.4, -0.6, 0.3], [1.0, -0.3, 0.3], [1.6, 0, 0.8]], '실리콘 오일 순환');
  FLOW('air', [[3.475, -2.0, 0.68], [3.475, -1.15, 0.68], [3.475, 0.2, 0.68], [3.475, 1.5, 0.9]], '바깥 공기 → 오일 냉각');
  CUR.note = '그림 2-67(사진)과 2.3.5.2 구조 설명을 보고 단순화한 모형 · 크기는 실제 비율과 다를 수 있음';
  return Object.assign(CUR, { c: [1.8, 0, 0.9], d: 8.5, iso: [-0.6, 0.38] });
}
MODELS.mt3d = ['MT 주변압기 (그림 2-67)', buildMt3d];

/* ===================== 전차선로 설비 3D (도시철도 시스템 일반 7.2) ===================== */
const ST = () => window.__S || {};
Object.assign(CAT_OF, { third: 'elec', rbrk: 'elec', section: 'elec', cross: 'elec', neutral: 'elec', acdc: 'elec', hasu: 'elec' });
/* 설비 설명용 차량: 차체 · 팬터그래프만 (차량 기기 라벨 · 색 제거) */
function CAR_LITE() {
  const n0 = CUR.segs.length, l0 = CUR.labels.length, f0 = CUR.flows.length;
  build('Mp', { keep: true, noTrack: true });
  for (let i = n0; i < CUR.segs.length; i++) { const k = CUR.segs[i][2]; if (typeof k === 'string' && k.startsWith('eq:') && !/pan/i.test(k)) CUR.segs[i][2] = 'body'; }
  const keep = CUR.labels.splice(l0).filter(l => /pan/i.test(l.id) || l.part === 'pan'); CUR.labels.push(...keep); CUR.flows.length = f0;
}
/* 단면(y,z) 압출: x0~x1, step마다 단면, 꼭짓점마다 길이 방향 선 */
function EXTR(prof, x0, x1, step, k, w = 1, yo = 0, zo = 0) {
  for (let x = x0; x <= x1 + 1e-6; x += step) poly(prof.map(([y, z]) => [x, y + yo, z + zo]), k, w, true);
  prof.forEach(([y, z]) => ln([x0, y + yo, z + zo], [x1, y + yo, z + zo], k, w));
}
/* 커티너리 한 경간: 지지점 a,b = {x,yM,yC} — 조가선 처짐 · 드로퍼 · 전차선 (보조 조가선 옵션) */
function SPAN3(a, b, o = {}) {
  const hC = o.hC ?? 5.2, hM = hC + (o.enc ?? 0.96), N = 24, sag = o.sag ?? 0.75, k = o.k || 'eq:msg', kc = o.kc || 'wire', w = o.w || 1.3, wc = o.wc || 1.6;
  const msg = [], cw = [], aux = [];
  for (let i = 0; i <= N; i++) { const t = i / N, x = a.x + (b.x - a.x) * t; msg.push([x, a.yM + (b.yM - a.yM) * t, hM - 4 * sag * t * (1 - t)]); cw.push([x, a.yC + (b.yC - a.yC) * t, hC]); if (o.aux) aux.push([x, a.yC + (b.yC - a.yC) * t, hC + 0.45 - 4 * 0.12 * t * (1 - t)]); }
  poly(msg, k, w); poly(cw, kc, wc); if (o.aux) poly(aux, o.ka || 'eq:aux', 1.2);
  const nd = o.nd || 7;
  for (let j = 1; j <= nd; j++) { const i = Math.round(N * j / (nd + 1)); if (o.aux) { ln(msg[i], aux[i], o.kd || 'eq:dropper', 1); } else ln(msg[i], cw[i], o.kd || 'eq:dropper', 1); box(cw[i][0] - .03, cw[i][0] + .03, cw[i][1] - .03, cw[i][1] + .03, hC, hC + .05, o.kd || 'eq:dropper'); }
  if (o.aux) for (let j = 1; j <= nd * 2; j++) { const i = Math.round(N * j / (nd * 2 + 1)); ln(aux[i], cw[i], o.kd || 'eq:dropper', 1); }
  return { msg, cw, aux };
}
/* 간단 전주 + 가동브래킷 (직선 구간용) */
function POLE3(px, py, id, h = 8.6) {
  for (let z = 0; z <= h; z += 1.5) circ(px, py, z, 0.18 - z * 0.007, 'z', 'eq:' + id, 12);
  [[0.18, 0], [-0.18, 0], [0, 0.18], [0, -0.18]].forEach(([a, b]) => ln([px + a, py + b, 0], [px + a * 0.65, py + b * 0.65, h], 'eq:' + id, 1.2));
  box(px - 0.45, px + 0.45, py - 0.45, py + 0.45, -0.5, 0, 'grid2');
  LB(id, 'pole', '전주', [[px - .2, py - .2, 0], [px + .2, py + .2, h]], [px, py, h + 0.25]);
}
function SIMPLEBRK(px, py, yM, yC, hC, hM, id, withMsg = true) {
  const s = Math.sign(yC - py) || 1;
  const iu = [px, py + s * 0.95, hM + 0.1], il = [px, py + s * 0.95, hC + 0.35];
  INSUL([px, py + s * 0.18, hM + 0.1], iu, 'eq:ins' + id, 6); INSUL([px, py + s * 0.18, hC + 0.35], il, 'eq:ins' + id, 6);
  if (withMsg) { cyl(iu, [px, yM + s * 0.3, hM + 0.1], 0.03, 'eq:brk' + id, 8, 2, 1.2); box(px - .05, px + .05, yM - .05, yM + .05, hM, hM + .1, 'eq:brk' + id); }
  cyl(il, [px, yM + s * 0.3, withMsg ? hM + 0.1 : hC + 0.35], 0.03, 'eq:brk' + id, 8, 2, 1.2);
  cyl([px, (py + yC) / 2 + s * 0.4, hC + 0.3], [px, yC, hC + 0.03], 0.02, 'eq:stdy' + id, 6, 2, 1.3);
  LB('brk' + id, 'bracket', '가동브래킷', [iu, il, [px, yM, hM]], null, 0.05);
  LB('ins' + id, 'ins', '장간애자', [[px, py, hC + .3], iu], null, 0.05);
}

/* ---------- 1. 가선 · 조가 방식별 ---------- */
const OCS_NAME = { direct: '직접 조가식', simple: '심플 커티너리', heavy: '헤비 심플 커티너리', compound: '콤파운드 커티너리', tbar: '강체 T-bar (직류 지하)', rbar: '강체 R-bar (교류 지하)', third: '제3궤조식 (DC 750V)' };
function buildOcs() {
  const t = ST().ocsT || 'simple';
  if (t === 'tbar') return buildTbar3();
  if (t === 'rbar') return buildRbar3();
  if (t === 'third') return buildThird3();
  newModel(); TRACK3D(-28, 48, { sparse: true });
  CAR_LITE();
  const hC = 5.2, poles = [-20, 10, 40], py = -3.2;
  poles.forEach((px, i) => POLE3(px, py, 'pl' + i));
  const yC = i => (i % 2 ? -0.2 : 0.2);
  if (t === 'direct') {
    poles.forEach((px, i) => { INSUL([px, py + 0.2, hC + 0.9], [px, py + 1.2, hC + 0.9], 'eq:ins' + i, 6); cyl([px, py + 1.2, hC + 0.9], [px, yC(i), hC + 0.9], 0.03, 'eq:brk' + i, 8, 2, 1.2); INSUL([px, yC(i), hC + 0.9], [px, yC(i), hC + 0.35], 'eq:ins' + i, 3, 0.07); box(px - .05, px + .05, yC(i) - .04, yC(i) + .04, hC + 0.3, hC + 0.36, 'eq:brk' + i); LB('brk' + i, 'bracket', '지지 금구 (전차선 직접 지지)', [[px, py, hC + .9], [px, 0, hC + .3]], null, 0.05); });
    const cw = []; poles.slice(0, -1).forEach((px, i) => { for (let k = 0; k <= 20; k++) { const u = k / 20; cw.push([px + 30 * u, yC(i) + (yC(i + 1) - yC(i)) * u, hC + 0.3 - 4 * 0.35 * u * (1 - u)]); } });
    poly(cw, 'eq:cat', 1.8);
    CUR.labels.push({ id: 'cat', part: 'cat', name: '전차선 (조가선 없음 · 경간 중앙 처짐)', p: [-5, 0, hC + 0.3], b: bbox(cw, 0.05) });
    CUR.note = '직접 조가식: 조가선 없이 전차선만 지지 → 경간 가운데가 처져 저속 측선 · 노면전차용';
  } else {
    const o = t === 'heavy' ? { w: 2.4, wc: 2.6 } : t === 'compound' ? { aux: true } : {};
    poles.forEach((px, i) => SIMPLEBRK(px, py, yC(i) * 0.3, yC(i), hC, hC + 0.96, i));
    let s0;
    for (let i = 0; i < poles.length - 1; i++) { const r = SPAN3({ x: poles[i], yM: yC(i) * 0.3, yC: yC(i) }, { x: poles[i + 1], yM: yC(i + 1) * 0.3, yC: yC(i + 1) }, { ...o, k: 'eq:msg', kc: 'eq:cat' }); if (!i) s0 = r; }
    CUR.labels.push({ id: 'msg', part: 'msg', name: t === 'heavy' ? '조가선 (굵게 · 장력↑)' : '조가선', p: [-5, 0, 6.3], b: bbox(s0.msg, 0.05) });
    CUR.labels.push({ id: 'cat', part: 'cat', name: t === 'heavy' ? '전차선 (단면적↑ · 높이 5.2m)' : '전차선 (높이 5.2m · 지그재그)', p: [2, 0.2, hC + 0.15], b: bbox(s0.cw, 0.04) });
    LB('dropper', 'dropper', '행거 · 드로퍼', [s0.msg[6], s0.cw[6]], [-12, 0.1, 5.7]);
    if (t === 'compound') CUR.labels.push({ id: 'aux', part: 'msg', name: '보조 조가선', p: [-2, 0, hC + 0.6], b: bbox(s0.aux, 0.04) });
    CUR.note = { simple: '심플 커티너리: 조가선 + 드로퍼 + 전차선 2조 · 약 110km/h 중속 · 기지 · 측선 · 건널선', heavy: '헤비 심플 커티너리: 장력 · 단면적을 키운 심플 → 우리나라 본선 · 부본선 표준', compound: '콤파운드 커티너리: 조가선과 전차선 사이 보조 조가선 → 전차선 높이가 고름 (부산 지하)' }[t];
  }
  LBL('track', 'track', '선로', [44, 0.8, 0.2]);
  return Object.assign(CUR, { c: [-6, -1.2, 4.4], d: 24, iso: [-0.6, 0.22] });
}
/* 지하 상자형 터널 */
function TUNNEL(x0, x1, top = 6.0, half = 4.2) { [x0, x1].forEach(x => poly([[x, -half, 0], [x, -half, top], [x, half, top], [x, half, 0]], 'grid2')); [[-half, 0], [-half, top], [half, top], [half, 0]].forEach(([y, z]) => ln([x0, y, z], [x1, y, z], 'grid2')); for (let x = x0; x <= x1; x += 10) poly([[x, -half, 0], [x, -half, top], [x, half, top], [x, half, 0]], 'grid2'); }
function buildTbar3() {
  newModel(); TRACK3D(-14, 34, { sparse: true, ballast: false }); CAR_LITE();
  const top = 6.0, hC = 5.2; TUNNEL(-14, 34, top);
  const prof = [[-0.06, 0.11], [0.06, 0.11], [0.06, 0.098], [0.008, 0.098], [0.008, 0], [-0.008, 0], [-0.008, 0.098], [-0.06, 0.098]];
  EXTR(prof, -14, 34, 2, 'eq:tbar', 1.1, 0, hC + 0.05);
  // 롱이어 + 전차선 (제형)
  for (let x = -13; x <= 34; x += 1) box(x - 0.08, x + 0.08, -0.025, 0.025, hC + 0.0, hC + 0.06, 'eq:lear');
  EXTR([[-0.006, 0], [0.006, 0], [0.004, -0.012], [-0.004, -0.012]], -14, 34, 4, 'eq:cat', 1.6, 0, hC + 0.01);
  for (let x = -12; x <= 34; x += 5) { ln([x, 0, top], [x, 0, hC + 0.55], 'eq:hasu', 1.3); box(x - .15, x + .15, -.15, .15, top - .06, top, 'eq:hasu'); INSUL([x, 0, hC + 0.55], [x, 0, hC + 0.16], 'eq:ins', 4, 0.1); box(x - .08, x + .08, -.07, .07, hC + 0.11, hC + 0.16, 'eq:hasu'); }
  LB('tbar', 'rigid', 'T-bar (알루미늄 2,100㎟ · 1본 10m · 급전선 겸용)', [[-14, -.06, hC + .05], [34, .06, hC + .16]], [24, 0, hC + 0.45]);
  LB('lear', 'rigid', '롱이어 (전차선 볼트 고정)', [[-13, -.03, hC], [-12, .03, hC + .06]], [-4, 0.3, hC - 0.25]);
  LB('cat', 'cat', '전차선 (제형 단면)', [[-14, -.01, hC - .01], [34, .01, hC + .02]], [10, -0.5, hC - 0.3]);
  LB('hasu', 'hasu', '애자지지금구 · 애자 (5m 간격 · 절연매립전)', [[-12, -.15, hC + .1], [-12, .15, top]], [-12, 0.5, top - 0.2]);
  for (let x = -4; x <= 26; x += 10) { ln([x, -0.07, hC + 0.03], [x, 0.07, hC + 0.03], 'eq:weld', 2); }
  LB('weld', 'rigid', '아르곤 용접 이음 (10m마다)', [[-4.1, -.07, hC], [-3.9, .07, hC + .1]], [-4, -0.6, hC + 0.3]);
  FLOW('elec', [[-13, 0, hC], [3.95, 0, hC], [3.95, 0, 4.55]], 'DC 1,500V');
  CUR.note = 'T-bar: 천장 애자지지금구 5m 간격 · T-bar 10m (2,100㎟) · 롱이어로 전차선 고정 · 급전선 겸용';
  return Object.assign(CUR, { c: [6, 0, 4.6], d: 16, iso: [-0.55, 0.18] });
}
/* R-bar 단면 (y,z): 위 판 + 양쪽 벽 + 아래 턱 (전차선 물림) */
const RBAR_P = [[-0.045, 0.11], [0.045, 0.11], [0.05, 0.1], [0.05, 0.03], [0.03, 0.012], [0.012, 0.012], [0.012, 0.022], [0.035, 0.04], [0.035, 0.095], [-0.035, 0.095], [-0.035, 0.04], [-0.012, 0.022], [-0.012, 0.012], [-0.03, 0.012], [-0.05, 0.03], [-0.05, 0.1]];
function buildRbar3() {
  newModel(); TRACK3D(-14, 46, { sparse: true, ballast: false }); CAR_LITE();
  const top = 6.4, hC = 5.2; TUNNEL(-14, 46, top, 4.6);
  EXTR(RBAR_P, -14, 22, 1.5, 'eq:rbar', 1.1, 0, hC + 0.0);
  EXTR(RBAR_P, 22.3, 46, 1.5, 'eq:rbar', 1.1, 0.0, hC + 0.0);
  EXTR([[0, -0.006], [0.006, 0], [0, 0.006], [-0.006, 0]].map(([y, z]) => [y * 1.6, z * 1.6]), -14, 46, 6, 'eq:cat', 1.6, 0, hC + 0.012);
  // R-bar 브래킷 (10m 간격): 측벽 H형강 → 장간애자 → 머리금구
  for (let x = -12; x <= 46; x += 10) {
    box(x - .1, x + .1, -4.6, -4.4, 0, top, 'eq:hbeam');
    const a = [x, -4.4, hC + 0.55], b = [x, -3.2, hC + 0.55];
    cyl(a, b, 0.03, 'eq:rbrk', 8, 2, 1.3); INSUL(b, [x, -1.9, hC + 0.55], 'eq:rins', 7, 0.1);
    cyl([x, -1.9, hC + 0.55], [x, -0.25, hC + 0.55], 0.025, 'eq:rbrk', 8, 2, 1.3);
    ln([x, -0.25, hC + 0.55], [x, 0, hC + 0.13], 'eq:rbrk', 1.6); box(x - .1, x + .1, -.06, .06, hC + 0.11, hC + 0.16, 'eq:rbrk');
    ln([x, -4.4, hC + 0.25], [x, -2.6, hC + 0.55], 'eq:rbrk', 1);
  }
  LB('rbar', 'rigid', 'R-bar (알루미늄 2,214㎟ · 1본 12m)', [[-14, -.05, hC], [22, .05, hC + .11]], [4, 0, hC + 0.45]);
  LB('cat', 'cat', '전차선 (R-bar 턱에 끼움)', [[-14, -.01, hC], [46, .01, hC + .02]], [12, 0.4, hC - 0.3]);
  LB('rbrk', 'rbrk', 'R-bar 브래킷 (10m 간격 · 꼬리 · 머리금구)', [[-12, -4.4, hC + .1], [-12, 0, hC + .6]], [-12, -2, hC + 0.9]);
  LB('rins', 'ins', '장간애자', [[-12, -3.2, hC + .5], [-12, -1.9, hC + .6]], [-12, -2.6, hC + 0.3]);
  LB('hbeam', 'rbrk', 'H형강주 (측벽 지지물)', [[-12.1, -4.6, 0], [-11.9, -4.4, top]], [-12, -4.5, top + 0.2]);
  // 신축 장치 (커렌트 브릿지)
  for (let k = 0; k < 6; k++) { const pts = []; for (let j = 0; j <= 8; j++) { const t = j / 8; pts.push([21.9 + 0.5 * t, -0.03 + k * 0.012, hC + 0.13 + 0.12 * Math.sin(t * Math.PI)]); } poly(pts, 'eq:exp', 1); }
  LB('exp', 'rigid', '신축장치 · 커렌트 브릿지 (구리리본 · 최대 500mm)', [[21.8, -.06, hC], [22.5, .06, hC + .26]], [22.1, 0.6, hC + 0.6]);
  // PF · FPW
  ln([-14, 3.6, 5.6], [46, 3.6, 5.6], 'eq:pf', 1.3); ln([-14, 4.1, 5.9], [46, 4.1, 5.9], 'eq:fpw', 1);
  for (let x = -12; x <= 46; x += 10) { box(x - .1, x + .1, 4.4, 4.6, 0, top, 'eq:hbeam'); INSUL([x, 4.4, 5.9], [x, 3.6, 5.6], 'eq:pfins', 3, 0.08); }
  LB('pf', 'af', '급전선 PF (AT 급전)', [[-14, 3.55, 5.55], [46, 3.65, 5.65]], [40, 3.6, 5.85]);
  LB('fpw', 'af', '비절연 보호선 FPW', [[-14, 4.05, 5.85], [46, 4.15, 5.95]], [34, 4.1, 6.15]);
  FLOW('elec', [[-13, 0, hC], [3.95, 0, hC], [3.95, 0, 4.55]], 'AC 25kV');
  CUR.note = 'R-bar: 브래킷 10m 간격 (T-bar의 2배) · 가선 도르래로 전차선 삽입 · 400~600m마다 신축장치 · 과천 · 분당 · 신분당선';
  return Object.assign(CUR, { c: [6, -0.5, 4.6], d: 16, iso: [-0.55, 0.2] });
}
function buildThird3() {
  newModel(); TRACK3D(-10, 30, { sparse: true }); CAR_LITE();
  const y = 1.45, z = 0.2;
  EXTR([[-0.04, 0], [0.04, 0], [0.04, 0.09], [-0.04, 0.09]], -10, 30, 3, 'eq:third', 1.4, y, z);
  for (let x = -9; x <= 30; x += 2.5) { box(x - .08, x + .08, y - .08, y + .08, 0, z, 'eq:tins'); }
  EXTR([[-0.12, 0.2], [0.12, 0.2], [0.14, 0.15]], -10, 30, 3, 'eq:tcov', 1, y, z);
  [2.6, 16.9].forEach(bx => { box(bx - 0.2, bx + 0.2, y - 0.12, y + 0.02, z + 0.09, z + 0.12, 'eq:shoe'); ln([bx, y - 0.1, z + 0.12], [bx, 1.0, 0.55], 'eq:shoe', 1.4); });
  LB('third', 'third', '제3레일 (DC 750V)', [[-10, y - .04, z], [30, y + .04, z + .09]], [26, y, z + 0.5]);
  LB('tins', 'ins', '절연 지지대 (2.5m)', [[-9.1, y - .08, 0], [-8.9, y + .08, z]], [-9, y + 0.4, 0.5]);
  LB('tcov', 'third', '방호 커버', [[-10, y - .12, z + .15], [30, y + .14, z + .2]], [8, y + 0.3, 0.6]);
  LB('shoe', 'third', '집전화 (대차에 붙은 집전장치)', [[2.4, y - .12, z], [2.8, y + .02, z + .12]], [2.6, y + 0.4, 0.9]);
  FLOW('elec', [[-9, y, z + .1], [2.6, y, z + .1], [2.6, 1.0, 0.55]], 'DC 750V');
  CUR.note = '제3궤조식: 주행 레일 옆 제3레일 → 집전화로 집전 · 귀선은 주행 레일 · 가공 설비가 없어 터널 단면 축소';
  return Object.assign(CUR, { c: [4, 0.8, 1.2], d: 14, iso: [-0.9, 0.35] });
}

/* ---------- 2. 가동브래킷 I형 · O형 (곡선로 · 상세) ---------- */
function buildBrk3() {
  newModel(); const I = (ST().brk || 'I') === 'I';
  const R = 140, yc = x => x * x / (2 * R), hC = 5.2, hM = 6.16, ST2 = 0.4; // 편위 2배 과장
  // 곡선 궤도 (곡선 중심 +y 쪽 = 안쪽)
  TRK(smp(x => yc(x), -32, 32, 80));
  const sx = [-25, 0, 25], wire = [];
  sx.forEach((px, i) => {
    const c = yc(px), wy = c - ST2;                    // 전차선 지지점: 바깥쪽(-y)으로 편위
    const py = I ? c - 3.3 : c + 3.3, s = I ? 1 : -1;  // s: 전주 → 선로 방향
    const id = i === 1 ? '' : i;
    // 전주 (H형강주 상세)
    box(px - .15, px + .15, py - .1, py + .1, 0, 8.4, 'eq:pole' + id, 1.2); ln([px, py - .1, 0], [px, py + .1, 8.4], 'eq:pole' + id); box(px - .5, px + .5, py - .5, py + .5, -0.5, 0, 'grid2');
    // 힌지 (브래킷 회전 축)
    const hu = [px, py + s * 0.12, 6.75], hl = [px, py + s * 0.12, 5.35];
    [hu, hl].forEach(h => { box(px - .07, px + .07, h[1] - .05, h[1] + .05, h[2] - .1, h[2] + .1, 'eq:hinge' + id); circ(px, h[1], h[2], 0.05, 'z', 'eq:hinge' + id, 10); });
    // 장간애자 (상·하)
    const iu = [px, py + s * 1.0, 6.75], il = [px, py + s * 1.0, 5.4];
    INSUL(hu, iu, 'eq:ins' + id, 8, 0.11); INSUL(hl, il, 'eq:ins' + id, 8, 0.11);
    // 수평파이프: 브래킷 끝까지 (I형: 선로 안쪽 너머 / O형: 전차선 바깥쪽 너머)
    const tipY = I ? wy + 1.6 : wy - 1.1;
    const hp1 = [px, tipY, 6.75];
    cyl(iu, hp1, 0.032, 'eq:hp' + id, 10, 3, 1.4);
    // 경사파이프: 아래 애자 → 수평파이프 (조가선 지지점 근처)
    const msgY = c - ST2 * 0.3, jn = [px, msgY + s * 0.25, 6.75];
    cyl(il, jn, 0.035, 'eq:sp' + id, 10, 3, 1.4);
    // 조가선 지지금구 (새들) + 조가선 클램프
    box(px - .09, px + .09, msgY - .06, msgY + .06, 6.75 - .02, 6.75 + .14, 'eq:msup' + id); circ(px, msgY, hM + 0.0, 0.05, 'x', 'eq:msup' + id, 10);
    // 곡선당김 지지 파이프 (경사파이프에서 수평으로 → 바깥쪽)
    const regBase = I ? [px, py + s * 1.6, 5.62] : [px, wy - 0.95, 5.62];
    const regFrom = I ? [px, py + s * 1.25, 5.48] : [px, wy + 0.4, 6.0];
    cyl(regFrom, regBase, 0.025, 'eq:reg' + id, 8, 2, 1.3);
    if (!I) ln([px, wy - 0.95, 6.75], regBase, 'eq:reg' + id, 1.3); // O형: 수평파이프 끝에서 내려온 지지
    // 곡선당김금구 (steady arm): 지지점 → 전차선 (항상 바깥쪽에서 당김)
    const armA = I ? [px + 0.9, regBase[1], 5.5] : [px - 0.9 * 0, wy - 0.95, 5.55];
    const arm0 = I ? regBase : regBase, arm1 = [px + (I ? 0.9 : -0.9), wy, hC + 0.03];
    cyl(arm0, [px + (I ? 0.9 : -0.9), wy - 0.05, hC + 0.12], 0.02, 'eq:steady' + id, 8, 2, 1.6);
    box(arm1[0] - .08, arm1[0] + .08, wy - .04, wy + .04, hC, hC + .07, 'eq:steady' + id);
    // 드로퍼 (지지점 바로 옆)
    ln([px, msgY, hM], [px, wy, hC + 0.05], 'eq:dropper', 1);
    wire.push([px + (I ? 0.9 : -0.9), wy]);
    // 당김 방향 화살표
    FLOW('mech', [[arm1[0], wy, hC - 0.2], [arm1[0], wy - 0.8, hC - 0.2]], i === 1 ? (I ? '당김 → 바깥쪽' : '밀어냄 → 바깥쪽') : '');
    if (i === 1) {
      LB('pole', 'pole', I ? '전주 (곡선 바깥쪽)' : '전주 (곡선 안쪽)', [[px - .15, py - .1, 0], [px + .15, py + .1, 8.4]], [px, py, 8.7]);
      LB('hinge', 'bracket', '힌지 (온도 신축 따라 회전)', [hu, hl], [px, py + s * 0.15, 7.15]);
      LB('ins', 'ins', '장간애자 (상 · 하)', [hu, iu, hl, il], [px, py + s * 0.6, 7.25]);
      LB('hp', 'bracket', '수평 파이프', [iu, hp1], [px, (iu[1] + hp1[1]) / 2, 7.1]);
      LB('sp', 'bracket', '경사 파이프', [il, jn], [px, (il[1] + jn[1]) / 2 + s * 0.4, 5.9]);
      LB('msup', 'bracket', '조가선 지지금구', [[px, msgY - .06, 6.7], [px, msgY + .06, 6.9]], [px, msgY, 7.35]);
      LB('reg', 'steady', '곡선당김 지지 파이프', [regFrom, regBase], [px, regBase[1], 5.25]);
      LB('steady', 'steady', I ? '곡선당김금구 (전주 쪽)' : '곡선당김금구 (전주 반대쪽)', [arm0, arm1], [arm1[0], (arm0[1] + wy) / 2, 4.85]);
    }
  });
  // 전차선: 지지점 사이 직선(현) · 조가선
  const cw = [[-32, yc(-32) - ST2 * 0.2], ...wire, [32, yc(32) - ST2 * 0.2]];
  poly(cw.map(([x, y]) => [x, y, hC]), 'eq:cat', 1.8);
  const ms = []; for (let x = -32; x <= 32; x += 1) { const t = ((x + 25) % 25 + 25) % 25 / 25; ms.push([x, yc(x) - ST2 * 0.3, hM - 4 * 0.6 * t * (1 - t)]); } poly(ms, 'eq:msg', 1.2);
  CUR.labels.push({ id: 'cat', part: 'cat', name: '전차선 (지지점에서 바깥쪽 편위 · 2배 과장)', p: [12, yc(12) - 0.5, hC - 0.3], b: bbox(cw.map(([x, y]) => [x, y, hC]), 0.05) });
  CUR.labels.push({ id: 'msg', part: 'msg', name: '조가선', p: [-12, yc(-12), hM], b: bbox(ms, 0.05) });
  LBL('track', 'track', '곡선 궤도 (안쪽 = +Y)', [26, yc(26) + 1.2, 0.3]);
  CUR.note = I ? 'I형: 곡선 바깥쪽에 전주 · 곡선당김금구를 전주 쪽에 → 전차선을 전주 쪽(바깥)으로 당김' : 'O형: 곡선 안쪽에 전주 · 곡선당김금구를 전주 반대쪽에 → 브래킷 끝에서 전차선을 바깥으로 밀어 냄';
  return Object.assign(CUR, { c: [0, 0, 5.4], d: 16, iso: [-1.15, 0.15] });
}

/* ---------- 3. 건널선장치 ---------- */
function buildCross3() {
  newModel();
  // 본선(y=0) + 분기선 (12번 분기 근사: 곡선 후 직선)
  const side = x => (x < 0 ? 0 : x < 26 ? x * x / (2 * 160) : 26 * 26 / 320 + (x - 26) * 26 / 160);
  TRK(smp(() => 0, -30, 50, 40)); TRK(smp(side, 0, 50, 60));
  const hC = 5.2, hM = 6.16, sideC = x => side(x) + 0.1;
  // 전주 (빔으로 두 선 동시 지지)
  [-20, 20, 50].forEach((px, i) => { POLE3(px, -3.4, 'xp' + i); });
  const mainY = [0.2, -0.2, 0.2], poles = [-20, 20, 50];
  for (let i = 0; i < 2; i++) SPAN3({ x: poles[i], yM: 0, yC: mainY[i] }, { x: poles[i + 1], yM: 0, yC: mainY[i + 1] }, { k: 'eq:mmsg', kc: 'eq:mcw', nd: 6 });
  poles.forEach((px, i) => SIMPLEBRK(px, -3.4, 0, mainY[i], hC, hM, 'm' + i));
  // 분기선 커티너리 (본선 위로 교차 · 같은 높이)
  const sp = [];
  for (let x = -6; x <= 50; x += 1) sp.push([x, sideC(x) - (x < 8 ? (8 - x) * 0.03 : 0), hC + (x < 8 ? (8 - x) * 0.012 : 0)]);
  poly(sp, 'eq:scw', 1.7);
  const sm = sp.map(([x, y, z], j) => [x, y, hM + 0.08 - 0.5 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 6) / 56)))]);
  poly(sm, 'eq:smsg', 1.2); sp.forEach((p, j) => { if (j % 6 === 3) ln(sm[j], p, 'eq:dropper', 1); });
  ln([-6, sp[0][1], sp[0][2]], [-14, -1.8, hC + 0.6], 'eq:scw', 1.2); INSUL([-14, -1.8, hC + 0.6], [-17, -2.8, hC + 0.9], 'eq:sins', 5, 0.09);
  // 교차점 (분기선이 본선 위를 지나는 곳 x≈10)
  const xc = 10, yX = 0.1;
  box(xc - 0.7, xc + 0.7, yX - 0.04, yX + 0.04, hC + 0.01, hC + 0.06, 'eq:xfit', 1.6);
  [-0.5, 0, 0.5].forEach(d => ln([xc + d, yX - 0.12, hC + 0.03], [xc + d, yX + 0.12, hC + 0.03], 'eq:xfit', 1.3));
  // 균압선: 조가선 상호 · 전차선 상호 연결
  const eq = (a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.25]; poly([a, m, b], 'eq:equal', 1.6); };
  eq([xc - 3, 0.05, hM - 0.45], [xc - 3, sideC(xc - 3), hM - 0.25]); eq([xc + 4, 0, hC + 0.02], [xc + 4, sideC(xc + 4), hC + 0.02]);
  box(xc - 0.4, xc + 0.4, -0.08, 0.08, hM - 0.5, hM - 0.42, 'eq:mcov');
  LB('xfit', 'cross', '교차금구 (12번 이하 1,400mm · 15번 이상 1,800mm)', [[xc - .7, yX - .12, hC], [xc + .7, yX + .12, hC + .06]], [xc, -0.6, hC - 0.35]);
  LB('equal', 'cross', '균압선 (조가선 · 전차선 전기 연결)', [[xc - 3, 0, hM - .7], [xc + 4, sideC(xc + 4), hC + .05]], [xc + 1, 1.4, hM - 0.1]);
  LB('mcov', 'cross', '조가선 보호커버', [[xc - .4, -.08, hM - .5], [xc + .4, .08, hM - .42]], [xc - 1.5, -0.4, hM - 0.1]);
  CUR.labels.push({ id: 'mcw', part: 'cat', name: '본선 전차선 (아래 · 운전 빈도 높음)', p: [-12, 0.2, hC - 0.3], b: [-20, 50, -0.25, 0.25, hC - .02, hC + .02] });
  CUR.labels.push({ id: 'scw', part: 'cat', name: '측선 · 분기선 전차선 (위)', p: [34, sideC(34), hC + 0.3], b: bbox(sp, 0.04) });
  CUR.labels.push({ id: 'mmsg', part: 'msg', name: '본선 조가선', p: [-8, 0, hM - 0.3], b: [-20, 50, -0.1, 0.1, hM - 0.8, hM + .02] });
  CUR.labels.push({ id: 'smsg', part: 'msg', name: '분기선 조가선', p: [40, sideC(40), hM + 0.2], b: bbox(sm, 0.04) });
  LBL('track', 'turnout', '분기기 (본선 · 분기선)', [40, side(40) + 1.5, 0.3]);
  CUR.note = '건널선장치: 두 전차선을 교차금구로 기계적 연결 + 균압선으로 전기적 연결 → 교차점 높이가 같아 팬터그래프가 끼이지 않음';
  return Object.assign(CUR, { c: [xc + 2, 0.6, 5.0], d: 19, iso: [-0.75, 0.35] });
}

/* ---------- 4. 구분장치 · 절연구간 ---------- */
const SEC_NAME = { as: '에어섹션', aj: '에어조인트', aa: '교교 절연구간 22m (FRP)', ad: '교직 절연구간 66m', dbl: '이중 절연방식 (중성 구간 약 47m)' };
/* 한쪽 커티너리가 오버랩에서 들려 올라가 인류(끝맺음)되는 모양 */
function CATRUN(xa, xb, y, k, km, endA, endB, ins) {
  const hC = 5.2, hM = 6.16, pts = [], ms = [];
  for (let x = xa; x <= xb + 1e-6; x += 1) {
    let z = hC, yy = y;
    if (endA && x < xa + 12) { const u = (xa + 12 - x) / 12; z = hC + 0.55 * u * u; }
    if (endB && x > xb - 12) { const u = (x - (xb - 12)) / 12; z = hC + 0.55 * u * u; }
    pts.push([x, yy, z]); const t = ((x - xa) % 30) / 30; ms.push([x, yy * 0.6, hM - 4 * 0.6 * t * (1 - t)]);
  }
  poly(pts, k, 1.8); poly(ms, km, 1.2); pts.forEach((p, j) => { if (j % 5 === 2) ln(ms[j], p, 'eq:dropper', 1); });
  // 인류: 끝에서 애자 거쳐 인류주로
  const anc = (x, dir) => { const e = [x, y, hC + 0.55], a = [x + dir * 6, y - 2.6 * 0, hC + 1.4]; if (ins) INSUL(e, [x + dir * 1.6, y, hC + 0.75], 'eq:ains', 5, 0.08); ln(ins ? [x + dir * 1.6, y, hC + 0.75] : e, a, km, 1.1); const m = [x, y * 0.6, hM]; if (ins) INSUL(m, [x + dir * 1.6, y * 0.6, hM + 0.1], 'eq:ains', 5, 0.08); ln(ins ? [x + dir * 1.6, y * 0.6, hM + 0.1] : m, [x + dir * 6, y * 0.6, hM + 0.6], km, 1.1); return a; };
  if (endA) anc(xa, -1); if (endB) anc(xb, 1);
  return pts;
}
function buildSec3() {
  newModel(); const s = ST().sec || 'as', hC = 5.2, hM = 6.16;
  TRACK3D(-50, 70, { sparse: true });
  const poleAt = (x, y = -3.4) => POLE3(x, y, 'sp' + Math.round(x + 100));
  if (s === 'as' || s === 'aj') {
    [-40, -10, 20, 50].forEach(x => poleAt(x));
    const A = CATRUN(-50, 26, -0.15, 'eq:secA', 'eq:msgA', false, true, s === 'as');
    const B = CATRUN(-16, 70, 0.15, s === 'as' ? 'eq:secB' : 'eq:secA2', 'eq:msgB', true, false, s === 'as');
    CUR.labels.push({ id: 'secA', part: 'section', name: s === 'as' ? 'A 급전 구간 전차선' : '전차선 (앞 구간)', p: [-34, -0.15, hC + 0.25], b: bbox(A, 0.04) });
    CUR.labels.push({ id: s === 'as' ? 'secB' : 'secA2', part: 'section', name: s === 'as' ? 'B 급전 구간 전차선' : '전차선 (뒤 구간 · 같은 전원)', p: [54, 0.15, hC + 0.25], b: bbox(B, 0.04) });
    // 평행 부분 표시
    poly([[-10, -0.15, hC - 0.05], [-10, 0.15, hC - 0.05], [20, 0.15, hC - 0.05], [20, -0.15, hC - 0.05]], 'grid2', 1, true);
    LBL('ovl', 'section', s === 'as' ? '평행 부분 (오버랩) · 공기 간격으로 절연' : '평행 부분 (오버랩)', [5, 0, hC - 0.45], [-10, 20, -0.2, 0.2, hC - .1, hC + .1]);
    if (s === 'as') LB('ains', 'ins', '인류 애자 (구간 끝 절연)', [[24, -.2, hC + .5], [28, .2, hM + .2]], [27, -0.2, hM + 0.5]);
    else { [[0, hC + 0.02], [0, hM - 0.6]].forEach(([x, z], j) => { poly([[x, -0.15, z], [x, 0, z - 0.25], [x, 0.15, z]], 'eq:jump', 2); }); LB('jump', 'section', '연결선 (전기적으로 이어 줌)', [[0, -.15, hC - .25], [0, .15, hM - .6]], [0, 0.6, hC - 0.3]); }
    CUR.note = s === 'as' ? '에어섹션: 두 전차선을 평행하게 겹치고 공기 간격으로 절연 → 전기적 구분 · 팬터그래프는 끊김 없이 통과' : '에어조인트: 같은 모양이지만 연결선으로 이어 같은 전원 → 전차선을 일정 길이마다 끝맺는 기계적 구분';
  } else if (s === 'aa' || s === 'ad') {
    [-40, -10, 20, 50].forEach(x => poleAt(x));
    const L = s === 'aa' ? 22 : 66, x0 = 5 - L / 2, x1 = 5 + L / 2;
    ln([-50, 0, hC], [x0, 0, hC], 'eq:secA', 1.8); ln([x1, 0, hC], [70, 0, hC], s === 'aa' ? 'eq:secB' : 'eq:secD', 1.8);
    const frp = (a, b, id) => { for (let k = 0; k < 11; k++) { const xa = a + (b - a) * k / 11, xb = a + (b - a) * (k + 1) / 11 - 0.12; EXTR([[-0.025, -0.02], [0.025, -0.02], [0.025, 0.02], [-0.025, 0.02]], xa, xb, (xb - xa), 'eq:' + id, 1.2, 0, hC); circ(xb + 0.06, 0, hC, 0.05, 'x', 'eq:' + id, 8); } };
    if (s === 'aa') frp(x0, x1, 'frp'); else { frp(x0, x0 + 22, 'frp'); ln([x0 + 22, 0, hC], [x1 - 22, 0, hC], 'eq:dead', 1.6); frp(x1 - 22, x1, 'frp2'); }
    const ms = []; for (let x = -50; x <= 70; x += 1) { const t = (((x + 40) % 30) + 30) % 30 / 30; ms.push([x, 0, hM - 4 * 0.6 * t * (1 - t)]); } poly(ms, 'eq:msg', 1.2);
    for (let x = -48; x <= 70; x += 5) { const t = (((x + 40) % 30) + 30) % 30 / 30; ln([x, 0, hM - 4 * 0.6 * t * (1 - t)], [x, 0, hC + 0.03], 'eq:dropper', 1); }
    [x0 - 1, x1 + 1].forEach(x => { const t = (((x + 40) % 30) + 30) % 30 / 30; INSUL([x - 0.8, 0, hM - 4 * 0.6 * t * (1 - t)], [x + 0.8, 0, hM - 4 * 0.6 * t * (1 - t)], 'eq:mins', 5, 0.08); });
    LB('frp', s === 'aa' ? 'neutral' : 'acdc', s === 'aa' ? 'FRP 절연체 2m × 11 = 22m' : 'FRP 2m × 11 = 22m', [[x0, -.03, hC - .03], [x0 + (s === 'aa' ? 22 : 22), .03, hC + .03]], [x0 + 11, 0, hC + 0.35]);
    if (s === 'ad') { LB('dead', 'acdc', '무가압 전차선 22m (항상 전기 없음)', [[x0 + 22, -.02, hC - .02], [x1 - 22, .02, hC + .02]], [5, 0, hC - 0.35]); LB('frp2', 'acdc', 'FRP 22m', [[x1 - 22, -.03, hC - .03], [x1, .03, hC + .03]], [x1 - 11, 0, hC + 0.35]); }
    LB('mins', 'ins', '조가선 절연 애자', [[x0 - 1.8, -.1, hM - .8], [x0 - .2, .1, hM]], [x0 - 1, 0.4, hM + 0.2]);
    CUR.labels.push({ id: 'secA', part: 'section', name: s === 'aa' ? 'M상 AC 25kV' : 'AC 25kV (코레일)', p: [-30, 0, hC + 0.3], b: [-50, x0, -.03, .03, hC - .03, hC + .03] });
    CUR.labels.push({ id: s === 'aa' ? 'secB' : 'secD', part: 'section', name: s === 'aa' ? 'T상 AC 25kV' : 'DC 1,500V (도시철도)', p: [x1 + 14, 0, hC + 0.3], b: [x1, 70, -.03, .03, hC - .03, hC + .03] });
    CUR.note = s === 'aa' ? '교교 절연구간 22m: 2m FRP × 11 · 변전소 앞 이상(異相) 구분 · 노치 off 타행 통과' : '교직 절연구간 66m: FRP 22m + 무가압 22m + FRP 22m · ADS 절환 후 타행 통과';
  } else {
    [-40, -10, 20, 50].forEach(x => poleAt(x));
    const A = CATRUN(-50, -4, -0.15, 'eq:secA', 'eq:msgA', false, true, true);
    const N = CATRUN(-24, 44, 0.15, 'eq:neu', 'eq:msgN', true, true, true);
    const B = CATRUN(24, 70, -0.15, 'eq:secB', 'eq:msgB', true, false, true);
    CUR.labels.push({ id: 'secA', part: 'section', name: 'A 전원', p: [-40, -0.15, hC + 0.3], b: bbox(A, 0.04) });
    CUR.labels.push({ id: 'neu', part: 'section', name: '중성 구간 (무가압 약 47m)', p: [10, 0.15, hC + 0.3], b: bbox(N, 0.04) });
    CUR.labels.push({ id: 'secB', part: 'section', name: 'B 전원', p: [60, -0.15, hC + 0.3], b: bbox(B, 0.04) });
    LBL('as1', 'section', '에어섹션 1', [-14, 0, hC - 0.5], [-24, -4, -0.2, 0.2, hC - .1, hC + .6]); LBL('as2', 'section', '에어섹션 2', [34, 0, hC - 0.5], [24, 44, -0.2, 0.2, hC - .1, hC + .6]);
    CUR.note = '이중 절연방식: 절연체 없이 에어섹션 2개 사이에 약 47m 무가압 구간 · 경부고속철도';
  }
  // 열차 (집전 위치 확인용)
  MV = null; CAR_LITE();
  return Object.assign(CUR, { c: [5, 0, 4.8], d: 30, iso: [-0.5, 0.25] });
}
Object.assign(COL, {});
const NF = fn => () => { const m = fn(); m.labels.forEach(l => { if (l.b && Math.max(l.b[1] - l.b[0], l.b[3] - l.b[2], (l.b[5] - l.b[4]) * 1.4) > 6) l.nf = true; }); return m; };
MODELS.ocs3d = ['가선 · 조가 방식 (선택한 방식)', NF(buildOcs)];
MODELS.tbar3d = ['강체 T-bar (직류 지하)', NF(buildTbar3)];
MODELS.rbar3d = ['강체 R-bar (교류 지하)', NF(buildRbar3)];
MODELS.third3d = ['제3궤조식', NF(buildThird3)];
MODELS.brk3d = ['가동브래킷 I형 · O형 (곡선)', NF(buildBrk3)];
MODELS.cross3d = ['건널선장치', NF(buildCross3)];
MODELS.sec3d = ['구분장치 · 절연구간', NF(buildSec3)];
/* ---------- 신호: 임피던스 본드 · AF 궤도회로 3D ---------- */
function SIGTRAIN(cx, dir = 1) {
  box(cx - 9.75, cx + 9.75, -1.45, 1.45, 1.15, 3.6, 'body');
  const ax = [];
  [cx - 6.9, cx + 6.9].forEach(bc => { box(bc - 1.6, bc + 1.6, -1.0, 1.0, 0.55, 0.85, 'bodyHi'); [-1.05, 1.05].forEach(dx => { ax.push(bc + dx); ln([bc + dx, -0.85, 0.43], [bc + dx, 0.85, 0.43], 'eq:axs', 2.2); [-0.7175, 0.7175].forEach(y => WHEEL3D(bc + dx, y, y < 0 ? 1 : -1)); }); });
  return ax;
}
function buildIbond3() {
  newModel(); TRACK3D(-6, 46, { ballast: true });
  const y0 = -HY, y1 = HY, J = 20;
  [y0, y1].forEach(y => box(J - .06, J + .06, y - .1, y + .1, -0.17, 0.03, 'eq:ij'));
  LB('ij', 'tins', '궤도 절연 (궤도회로 A | B 경계)', [[J - .1, y0 - .1, -0.17], [J + .1, y1 + .1, 0.03]], [J, 0, 0.7]);
  // 임피던스 본드 2대 (궤도 사이) + 레일 연결선 + 중성점 연결
  const bond = (x, id, name) => { box(x - 0.55, x + 0.55, -0.42, 0.42, -0.12, 0.28, 'eq:' + id, 1.2); for (let k = -0.3; k <= 0.31; k += 0.1) circ(x, k, 0.08, 0.14, 'y', 'eq:' + id, 10, 1); ln([x, -0.42, 0.1], [x, y0, 0.02], 'eq:' + id, 1.6); ln([x, 0.42, 0.1], [x, y1, 0.02], 'eq:' + id, 1.6); LB(id, 'ibond', name, [[x - .55, -.42, -.12], [x + .55, .42, .28]], [x, 0, 1.25], 0); };
  bond(J - 1.2, 'ibA', '임피던스 본드 (A측)'); bond(J + 1.2, 'ibB', '임피던스 본드 (B측)');
  ln([J - 1.2, 0, 0.3], [J - 1.2, 0, 0.5], 'eq:nt', 2); ln([J - 1.2, 0, 0.5], [J + 1.2, 0, 0.5], 'eq:nt', 2); ln([J + 1.2, 0, 0.5], [J + 1.2, 0, 0.3], 'eq:nt', 2);
  LB('nt', 'ibond', '중성점 연결', [[J - 1.2, -.05, .3], [J + 1.2, .05, .55]], [J, 0, 0.9], 0);
  // 궤도회로 A: 전원 · TR (기계실 쪽 상자)
  const dev = (x, id, name, part) => { box(x - 0.5, x + 0.5, -3.2, -2.4, 0, 1.0, 'eq:' + id, 1.2); LB(id, part, name, [[x - .5, -3.2, 0], [x + .5, -2.4, 1.0]], [x, -2.8, 1.35], 0); ln([x - 0.2, -2.4, 0.2], [x - 0.2, y0, 0], 'eq:' + id); ln([x + 0.2, -2.4, 0.2], [x + 0.2, y1, 0], 'eq:' + id); };
  dev(J - 3, 'pw', '궤도 전원 (신호 전류)', 'psu'); dev(1, 'trA', '궤도계전기 TR (여자)', 'tr');
  // 변전소 쪽 귀선
  box(-5, -3.6, -6, -4.6, 0, 1.4, 'eq:ss'); LB('ss', 'sub', '변전소 (귀선 전류가 돌아가는 곳)', [[-5, -6, 0], [-3.6, -4.6, 1.4]], [-4.3, -5.3, 1.9], 0);
  ln([-3.6, -5.3, 0.1], [-2, y0, 0.02], 'eq:ss', 1.6);
  // 열차 (궤도회로 B)
  const ax = SIGTRAIN(33);
  LB('axs', 'axle', '전동차 (귀선 전류가 차륜 → 레일로)', [[23.3, -1.45, 0.2], [42.7, 1.45, 3.6]], [33, 0, 4.1], 0);
  // 귀선 전류: 열차 차륜 → 양 레일 → B본드 → 중성점 → A본드 → 양 레일 → 변전소
  FLOW('mech', [[ax[0], y0, 0.02], [J + 1.2, y0, 0.02], [J + 1.2, -0.42, 0.1], [J + 1.2, 0, 0.5], [J - 1.2, 0, 0.5], [J - 1.2, -0.42, 0.1], [J - 1.2, y0, 0.02], [-2, y0, 0.02], [-3.6, -5.3, 0.1]], '귀선 전류: 코일 반반을 반대 방향으로 → 통과');
  FLOW('mech', [[ax[0], y1, 0.02], [J + 1.2, y1, 0.02], [J + 1.2, 0.42, 0.1], [J + 1.2, 0, 0.5]], '');
  FLOW('mech', [[J - 1.2, 0, 0.5], [J - 1.2, 0.42, 0.1], [J - 1.2, y1, 0.02], [-2, y1, 0.02]], '');
  // 신호 전류: 궤도회로 A 안에서만
  FLOW('elec', [[J - 3.2, -2.4, 0.2], [J - 3.2, y0, 0.05], [0.8, y0, 0.05], [0.8, -2.4, 0.2], [1.2, -2.4, 0.2], [1.2, y1, 0.05], [J - 2.8, y1, 0.05], [J - 2.8, -2.4, 0.2]], '신호 전류: 궤도회로 A 안에서만 (본드가 막음)');
  LBL('cA', 'tcirc', '궤도회로 A', [10, 0, 1.3]); LBL('cB', 'tcirc', '궤도회로 B', [28, 2.6, 0.6]);
  CUR.note = '주황 = 귀선(전차) 전류: 본드 코일을 반반씩 반대로 지나 변전소까지 / 파랑 = 신호 전류: 한 궤도회로 안에서만';
  return Object.assign(CUR, { c: [17, -1.5, 0.8], d: 30, iso: [-0.62, 0.55] });
}
function buildAf3() {
  newModel(); TRACK3D(-6, 46, { ballast: true });
  const y0 = -HY, y1 = HY;
  // 무절연: 경계마다 공진 회로(동조 유닛) — 레일은 이어져 있음
  [0, 20, 40].forEach((x, i) => { box(x - 0.35, x + 0.35, -2.0, -1.5, 0, 0.7, 'eq:tu' + i, 1.2); ln([x - 0.15, -1.5, 0.15], [x - 0.15, y0, 0.02], 'eq:tu' + i); ln([x + 0.15, -1.5, 0.15], [x + 0.15, y1, 0.02], 'eq:tu' + i); LB('tu' + i, 'aftc', '공진 회로 (동조 유닛) · 전기적 절연', [[x - .35, -2, 0], [x + .35, -1.5, .7]], [x, -1.75, 1.15], 0); });
  // 기계실 ATC 지상장치 + 케이블
  box(6, 14, -7, -5, 0, 2.2, 'eq:gnd', 1.2); LB('gnd', 'atc', 'ATC 지상장치 (기계실) · 송신기 · 수신기', [[6, -7, 0], [14, -5, 2.2]], [10, -6, 2.7], 0);
  [0, 20, 40].forEach(x => ln([x, -2.0, 0.05], [Math.max(6, Math.min(14, x)), -5, 0.05], 'eq:cab', 1));
  LBL('cab', 'aftc', '케이블 (송 · 수신)', [24, -3.6, 0.3]);
  LBL('f1', 'aftc', '궤도회로 1 · 주파수 f1 (열차 검지)', [10, 0, 1.0]); LBL('f2', 'aftc', '궤도회로 2 · 주파수 f2 + 속도 코드', [30, 2.4, 0.6]);
  // 열차 (궤도회로 2) · 앞쪽 = +x
  const cx = 30, ax = SIGTRAIN(cx), fx = Math.max(...ax);
  [y0, y1].forEach(y => box(fx + 0.55, fx + 0.95, y - 0.12, y + 0.12, 0.12, 0.3, 'eq:pk'));
  LB('pk', 'aftc', 'Pick-up 코일 (첫 차축 앞)', [[fx + .55, y0 - .12, .12], [fx + .95, y1 + .12, .3]], [fx + 1.8, 0, 0.9], 0);
  box(cx + 8.4, cx + 9.4, -0.5, 0.5, 2.2, 2.9, 'eq:adu'); LB('adu', 'adu', 'ADU 차내신호 (지시속도 표시)', [[cx + 8.4, -.5, 2.2], [cx + 9.4, .5, 2.9]], [cx + 8.9, 0, 4.2], 0);
  // 흐름: 지상장치 → 레일(속도 코드) → Pick-up → ADU
  FLOW('elec', [[14, -5, 0.05], [20, -2.0, 0.05], [20.2, y0, 0.03], [fx + 0.75, y0, 0.03]], '속도 코드 신호 → 레일');
  FLOW('elec', [[fx + 0.75, y0, 0.3], [fx + 0.75, 0, 1.6], [cx + 8.9, 0, 2.2]], 'Pick-up → 차상장치 → ADU');
  FLOW('elec', [[6, -5, 0.05], [0, -2.0, 0.05], [0.2, y0, 0.03], [19.8, y0, 0.03]], '열차 검지 주파수');
  CUR.note = 'AF 궤도회로: 레일을 끊지 않고 공진 회로로 구분 · 속도 코드를 레일로 보내 첫 차축 앞 Pick-up 코일이 받음 → ADU 표시 · 초과 시 자동 감속';
  return Object.assign(CUR, { c: [20, -2, 1.2], d: 34, iso: [-0.6, 0.5] });
}
Object.assign(CAT_OF, { tins: 'sig', ibond: 'sig', psu: 'sig', tr: 'sig', aftc: 'sig', atc: 'sig', adu: 'sig', axle: 'mech', sub: 'elec' });
MODELS.ibond3d = ['임피던스 본드 · 귀선 전류', buildIbond3];
MODELS.af3d = ['AF 궤도회로 (무절연 · 차상 신호)', buildAf3];
const catOf = l => (l && (l.cat || CAT_OF[l.part])) || 'mech';
let root, cv, ctx, model, type = 'Mp', cam = { yaw: -0.75, pitch: 0.42, dist: 30, tx: L / 2, ty: 0, tz: 1.9, ortho: 0 }, layers = { body: true, eq: true, elec: true, air: true }, hover = null, sel = null, auto = true, t0 = 0, raf = 0, cbs = {};
let hlIds = [], iso = null, mvK = {}, lastT = 0;
function mount(stage, cb) {
  cbs = typeof cb === 'function' ? { pick: cb } : (cb || {});
  root = document.createElement('div'); root.id = 'v3d'; root.className = 'v3d'; root.style.display = 'none';
  root.innerHTML = `<canvas></canvas>
  <div class="v3-bar">
    <select class="v3-sel">${Object.keys(MODELS).map(k => `<option value="${k}">${MODELS[k][0]}</option>`).join('')}</select>
    <div class="seg v3-lay"><button data-l="body">차체</button><button data-l="eq">기기</button><button data-l="elec">전기 흐름</button><button data-l="air">공기 흐름</button></div>
    <div class="seg v3-pre"><button data-p="iso">사선</button><button data-p="side">측면</button><button data-p="top">위</button><button data-p="under">아래</button><button data-p="front">정면</button></div>
    <div class="seg v3-sim"><button data-s="pause">⏸ 정지</button><button data-s="0.5">0.5배</button><button data-s="1">1배</button><button data-s="2">2배</button></div>
    <button class="v3-x" title="3D 닫기">✕ 닫기</button>
  </div>
  <div class="v3-help">드래그: 회전 · 오른쪽 드래그/Shift: 이동 · 휠: 확대 · 더블클릭: 처음 시점 · 기기 클릭: 설명</div>
  <div class="v3-zoom"><button data-z="in" title="확대">＋</button><button data-z="out" title="축소">－</button><button data-z="pan" title="한 손가락 이동 모드">✥ 이동</button><button data-z="home" title="처음 시점">⟲</button></div>
  <div class="v3-info" style="display:none"></div>
  <div class="v3-leg"><button class="lg-dot" title="색 범례">⋯</button><b>색 범례</b>${CATS.map(c => `<span><i style="background:${c[2]}40;border-color:${c[2]}"></i>${c[1]}</span>`).join('')}
    <span><i style="background:#ffcf5a;border-color:#fff"></i>진하게 칠함 = 마우스로 고른 기기</span>
    <span><i class="blk"></i>빨강 깜박 = 지금 설명 중인 기기</span>
    <span><i class="ln" style="border-color:#7cc8ff"></i>전기 흐름 (주회로)</span>
    <span><i class="ln" style="border-color:#b08cff"></i>보조전원 흐름</span>
    <span><i class="ln dot" style="border-color:#e9eef3"></i>압축공기 흐름</span>
    <span><i class="ln" style="border-color:#ffa64d"></i>기계 동력 · 힘</span></div>`;
  stage.appendChild(root);
  cv = root.querySelector('canvas'); ctx = cv.getContext('2d');
  root.querySelector('.v3-sel').onchange = e => { setType(e.target.value); preset('iso'); };
  root.querySelector('.v3-lay').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { layers[b.dataset.l] = !layers[b.dataset.l]; sync(); } };
  root.querySelector('.v3-pre').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { iso = null; showInfo(sel, true); preset(b.dataset.p); } };
  root.querySelector('.v3-x').onclick = () => close();
  root.querySelector('.v3-sim').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const C = window.SIMCTL; if (b.dataset.s === 'pause') C.pause = !C.pause; else { C.spd = +b.dataset.s; C.pause = false; } sync(); cbs.sim && cbs.sim(); };
  root.querySelector('.v3-info').onclick = e => {
    const b = e.target.closest('[data-i]'); if (!b || !sel) return;
    if (b.dataset.i === 'iso') { if (iso === sel) { iso = null; preset('iso'); } else isolate(sel); showInfo(sel, true); }
    if (b.dataset.i === 'schem' && cbs.goSchem) cbs.goSchem(sel.part, sel.id);
  };
  // 입력: 마우스(PC) / 터치(아이패드·폰) 분리
  const HELP_PC = '드래그: 회전 · 오른쪽 드래그/Shift: 이동 · 휠: 확대 · 더블클릭: 처음 시점 · 기기 클릭: 설명';
  const HELP_TOUCH = '한 손가락: 회전 · 두 손가락 벌리기/오므리기: 확대·축소 · 두 손가락 끌기: 이동 · 두 번 탭: 처음 시점 · 기기 탭: 설명';
  const helpEl = root.querySelector('.v3-help');
  const setTouch = on => { root.classList.toggle('touch', on); helpEl.textContent = on ? HELP_TOUCH : HELP_PC; };
  setTouch(document.documentElement.classList.contains('touchdev'));
  const zoomBy = f => { cam.dist = Math.max(1, Math.min(200, cam.dist * f)); auto = false; anim = null; };
  const panBy = (dx, dy) => { const k = cam.dist / 900; cam.tx -= (Math.cos(cam.yaw) * dx) * k; cam.ty -= (Math.sin(cam.yaw) * dx) * k; cam.tz += dy * k; };
  const rotBy = (dx, dy) => { cam.ortho = 0; cam.yaw -= dx * 0.008; cam.pitch = Math.max(-1.5707, Math.min(1.5707, cam.pitch + dy * 0.008)); };
  let panMode = false;
  root.querySelector('.v3-zoom').onclick = e => {
    const b = e.target.closest('[data-z]'); if (!b) return; const z = b.dataset.z;
    if (z === 'in') zoomBy(1 / 1.3); else if (z === 'out') zoomBy(1.3);
    else if (z === 'pan') { panMode = !panMode; b.classList.toggle('on', panMode); }
    else { iso = null; preset('iso'); }
  };
  // ── 마우스 / 펜: Pointer Events
  let drag = null, lastTap = 0;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return; // 손가락은 아래 Touch Events에서 처리 (iPad Safari)
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey || panMode, moved: 0 }; auto = false; anim = null;
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    if (!drag) { hover = pick(e); cv.style.cursor = hover ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.pan) panBy(dx, dy); else rotBy(dx, dy);
  });
  const pup = e => { if (e.pointerType === 'touch' || !drag) return; if (e.type === 'pointerup' && drag.moved < 5) { const p = pick(e); if (p || !iso) { sel = p; showInfo(p); } } drag = null; };
  cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pup);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0012))); }, { passive: false });
  cv.addEventListener('dblclick', () => { iso = null; preset('iso'); });
  // ── 손가락: Touch Events (iOS Safari에서 가장 확실)
  let tc = null; // {mode, x, y, d, moved, sx, sy}
  const tinfo = T => { if (T.length >= 2) { const a = T[0], b = T[1]; return { n: 2, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 }; } return { n: 1, x: T[0].clientX, y: T[0].clientY, d: 1 }; };
  cv.addEventListener('touchstart', e => {
    e.preventDefault(); if (!root.classList.contains('touch')) setTouch(true);
    auto = false; anim = null; const i = tinfo(e.touches);
    tc = { ...i, moved: tc && e.touches.length > 1 ? 99 : 0, sx: i.x, sy: i.y };
  }, { passive: false });
  cv.addEventListener('touchmove', e => {
    e.preventDefault(); if (!tc || !e.touches.length) return; const i = tinfo(e.touches);
    if (i.n !== tc.n) { tc = { ...i, moved: 99 }; return; } // 손가락 수가 바뀌면 기준점만 다시 잡기
    const dx = i.x - tc.x, dy = i.y - tc.y; tc.moved += Math.abs(dx) + Math.abs(dy);
    if (i.n === 2) { zoomBy(tc.d / i.d); panBy(dx, dy); }
    else if (panMode) panBy(dx, dy); else rotBy(dx, dy);
    tc.x = i.x; tc.y = i.y; tc.d = i.d;
  }, { passive: false });
  const tend = e => {
    e.preventDefault(); if (!tc) return;
    if (e.touches.length) { const i = tinfo(e.touches); tc = { ...i, moved: 99 }; return; }
    if (e.type === 'touchend' && tc.moved < 10) {
      const now = performance.now();
      if (now - lastTap < 350) { iso = null; preset('iso'); lastTap = 0; }
      else { lastTap = now; const p = pick({ clientX: tc.x, clientY: tc.y }); if (p || !iso) { sel = p; showInfo(p); } }
    }
    tc = null;
  };
  cv.addEventListener('touchend', tend, { passive: false }); cv.addEventListener('touchcancel', tend, { passive: false });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => root.addEventListener(t, e => e.preventDefault(), { passive: false }));
  // 범례: 터치 기기에서는 ⋯ 버튼으로 접기
  root.querySelector('.v3-leg .lg-dot').onclick = e => { e.currentTarget.parentNode.classList.toggle('open'); };
}
function setType(t) { if (!MODELS[t]) t = 'Mp'; type = t; model = MODELS[t][1](); model._cc = {}; sel = null; iso = null; mvK = {}; showInfo(null); [cam.tx, cam.ty, cam.tz] = model.c; sync(); }
function preset(p) { let [y, pi, d] = PRESET[p]; if (p === 'iso' && model && model.iso) [y, pi] = model.iso; const k = (model && model.d || 21) / 21; anim = { from: { ...cam }, to: { ...cam, ortho: ORTHO[p] || 0, yaw: y, pitch: pi, dist: d * k, tx: model ? model.c[0] : L / 2, ty: model ? model.c[1] : 0, tz: model ? model.c[2] : 1.9 }, t: 0 }; auto = false; }
function isolate(l) {
  iso = l; const [x0, x1, y0, y1, z0, z1] = l.b; const s = Math.max(x1 - x0, y1 - y0, z1 - z0, 0.3);
  anim = { from: { ...cam }, to: { ...cam, dist: s * 2.4 + 1.2, tx: (x0 + x1) / 2, ty: (y0 + y1) / 2, tz: (z0 + z1) / 2 }, t: 0 }; auto = false;
}
let anim = null;
function sync() {
  root.querySelector('.v3-sel').value = type;
  const C = window.SIMCTL, sm = root.querySelector('.v3-sim'); sm.style.display = model && (model.anim || type === 'turnout') ? '' : 'none';
  sm.querySelectorAll('[data-s]').forEach(b => { const v = b.dataset.s; b.classList.toggle('on', v === 'pause' ? C.pause : !C.pause && +v === C.spd); if (v === 'pause') b.textContent = C.pause ? '▶ 출발' : '⏸ 정지'; });
  root.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', layers[b.dataset.l]));
}
function showInfo(p, quiet) {
  const box = root.querySelector('.v3-info');
  if (!p) { box.style.display = 'none'; return; }
  const d = (typeof PARTS !== 'undefined' ? PARTS : {})[p.part];
  const c = CATS.find(x => x[0] === catOf(p));
  const sz = !p.nb ? `${(p.b[1] - p.b[0]).toFixed(1)} × ${(p.b[3] - p.b[2]).toFixed(1)} × ${(p.b[5] - p.b[4]).toFixed(1)} m` : '';
  const sch = cbs.schem ? cbs.schem(p.part, p.id) : null;
  box.innerHTML = `<h4>${p.name}</h4>${d ? `<div class="en">${d.n} · ${d.en}</div><span class="loc">위치 · ${d.loc}</span><div>${d.d}</div>` : ''}
    <div class="v3-cat"><i style="background:${c[2]}"></i>${c[1]}${sz && iso === p ? ` · 크기 약 ${sz}` : ''}</div>
    <div class="v3-act">${p.nb ? '' : `<button data-i="iso">${iso === p ? '↩ 전체 보기' : '◎ 이 부품만 3D로'}</button>`}${sch ? `<button data-i="schem">▤ ${sch}에서 보기</button>` : ''}</div>`;
  box.style.display = '';
  if (!quiet && cbs.pick) cbs.pick(p);
}
function open(t, opt = {}) {
  if (!root) return;
  setType(t || type);
  hlIds = (opt.hl || []).filter(Boolean);
  Object.assign(layers, opt.layers || {});
  root.style.display = ''; auto = true; preset(opt.view || 'iso'); sync();
  root.querySelector('.v3-note') && root.querySelector('.v3-note').remove();
  cancelAnimationFrame(raf); t0 = performance.now(); lastT = 0; raf = requestAnimationFrame(loop);
  root.dispatchEvent(new CustomEvent('v3d', { bubbles: true, detail: true }));
}
function close() { if (!root) return; root.style.display = 'none'; cancelAnimationFrame(raf); root.dispatchEvent(new CustomEvent('v3d', { bubbles: true, detail: false })); }
const isOpen = () => root && root.style.display !== 'none';
/* 해당 모델에 이 기기가 있는지 */
const HAS = {};
function has(t, ids) { if (!MODELS[t]) return false; const ls = HAS[t] || (HAS[t] = MODELS[t][1]().labels.map(l => l.id)); return ids.some(i => ls.some(l => l.startsWith(i))); }

/* ---------- 투영 ---------- */
let VW = 0, VH = 0;
function basis() {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const dir = [Math.sin(cam.yaw) * cp, -Math.cos(cam.yaw) * cp, sp]; // 대상 → 카메라
  const E = [cam.tx + dir[0] * cam.dist, cam.ty + dir[1] * cam.dist, cam.tz + dir[2] * cam.dist];
  const f = [-dir[0], -dir[1], -dir[2]];
  let r = [f[1] * 1 - f[2] * 0, f[2] * 0 - f[0] * 1, 0]; const rl = Math.hypot(...r) || 1; r = r.map(v => v / rl);
  if (Math.abs(sp) > 0.999) r = [cy, sy, 0];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  return { E, f, r, u };
}
function proj(B, p) {
  const d = [p[0] - B.E[0], p[1] - B.E[1], p[2] - B.E[2]];
  const z = d[0] * B.f[0] + d[1] * B.f[1] + d[2] * B.f[2], m = cam.ortho || 0;
  if (m < 0.999 && z < 0.3) return null;
  const x = d[0] * B.r[0] + d[1] * B.r[1] + d[2] * B.r[2], y = d[0] * B.u[0] + d[1] * B.u[1] + d[2] * B.u[2];
  const F = Math.min(VW, VH * 1.9) * 0.9, k = (1 - m) / Math.max(z, 0.3) + m / cam.dist; // m=1: 직교 투영
  return [VW / 2 + x * k * F, VH / 2 - y * k * F, z];
}
const corners = ([x0, x1, y0, y1, z0, z1]) => [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  lo.pop(); up.pop(); return lo.concat(up);
}
let TF = {};
function pick(e) {
  if (!model || !layers.eq) return null;
  const R = cv.getBoundingClientRect(); const mx = e.clientX - R.left, my = e.clientY - R.top; const B = basis();
  let best = null, bd = 1e9;
  model.labels.forEach(l => {
    if (iso && l !== iso) return;
    const T = l.mv && TF[l.mv]; let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9, ok = false, zs = 0;
    if (!l.nb) corners(l.b).forEach(c => { const w = T ? T(c) : c; const q = w && proj(B, w); if (!q) return; ok = true; minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); zs = q[2]; });
    const lp = proj(B, l.p);
    const inBox = ok && mx >= minx - 4 && mx <= maxx + 4 && my >= miny - 4 && my <= maxy + 4;
    const nearLbl = lp && Math.abs(mx - lp[0]) < 50 && Math.abs(my - lp[1] + 4) < 12;
    if (inBox || nearLbl) { const d = nearLbl ? 0 : zs; if (d < bd) { bd = d; best = l; } }
  });
  return best;
}

/* ---------- 그리기 ---------- */
function loop(now) {
  raf = requestAnimationFrame(loop);
  const dpr = window.devicePixelRatio || 1; const R = cv.getBoundingClientRect();
  if (cv.width !== Math.round(R.width * dpr) || cv.height !== Math.round(R.height * dpr)) { cv.width = Math.round(R.width * dpr); cv.height = Math.round(R.height * dpr); }
  VW = R.width; VH = R.height; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const t = (now - t0) / 1000, dt = Math.min(0.1, lastT ? (now - lastT) / 1000 : 0.016); lastT = now;
  if (anim) { anim.t = Math.min(1, anim.t + 0.035); const k = anim.t < .5 ? 4 * anim.t ** 3 : 1 - (-2 * anim.t + 2) ** 3 / 2; ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz', 'ortho'].forEach(key => (cam[key] = anim.from[key] + (anim.to[key] - anim.from[key]) * k)); if (anim.t >= 1) anim = null; }
  else if (auto) cam.yaw += 0.0025;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  const B = basis();
  // 움직이는 부분 (출입문 · PSD · 팬터 · 텅레일 · 열차) — 사이트 상태와 연동
  const st = cbs.state ? cbs.state() : {}; window.__S = window.__S || st;
  if (model.anim && !window.SIMCTL.pause) model.anim.t += dt * window.SIMCTL.spd;
  TF = {};
  if (model.mv) for (const n in model.mv) {
    const m = model.mv[n], g = m.tgt(st);
    if (typeof g === 'number') { const c0 = mvK[n] ?? g; const k = m.sp ? c0 + (g - c0) * Math.min(1, dt * m.sp) : g; mvK[n] = k; TF[n] = p => m.fn(k, p); }
    else TF[n] = p => m.fn(g, p);
  }
  const red = [...hlIds, ...(model.dyn ? model.dyn(st) : [])];
  const isRed = id => red.some(h => id.startsWith(h));
  const blink = 0.5 + 0.5 * Math.sin(t * 3.4);
  const hv = (hover && hover.id) || null, sl = (sel && sel.id) || null;
  const catE = eid => (eid in model._cc ? model._cc[eid] : (model._cc[eid] = (() => { let b = null; model.labels.forEach(l => { if (!l.nb && eid.startsWith(l.id) && (!b || l.id.length > b.id.length)) b = l; }); return b ? catOf(b) : null; })()));
  // 1) 박스 칠 (분류색 옅게 · 고른 기기 진하게 · 설명 중 기기 빨강 깜박)
  if (layers.eq) {
    const fills = [];
    model.labels.forEach(l => {
      if (l.nb || (iso && l !== iso)) return;
      if (l.nf && l.id !== hv && l.id !== sl && !isRed(l.id) && iso !== l) return; // 긴 전선: 고르기 전엔 칠 안 함
      const T = l.mv && TF[l.mv], P = []; let zs = 0;
      for (const c of corners(l.b)) { const w = T ? T(c) : c; const q = w && proj(B, w); if (!q) return; P.push(q); zs += q[2]; }
      fills.push({ l, P: hull(P), z: zs / 8 });
    });
    fills.sort((a, b) => b.z - a.z).forEach(({ l, P }) => {
      const on = l.id === hv || l.id === sl, r = isRed(l.id);
      ctx.globalAlpha = r ? 0.18 + 0.42 * blink : on ? 0.6 : iso ? 0.25 : 0.14; ctx.fillStyle = r ? '#ff4d4d' : CATC[catOf(l)];
      ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill();
      if (on) { ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke(); }
    });
  }
  // 2) 선
  ctx.lineCap = 'round';
  model.segs.forEach(([a, b, c, w, mv]) => {
    let kind = c, eid = null; if (c.startsWith('eq:')) { kind = 'eq'; eid = c.slice(3); }
    if (kind === 'eq' && !layers.eq) return;
    if ((kind === 'body' || kind === 'bodyHi' || kind === 'win') && !layers.body) return;
    if (mv && TF[mv]) { a = TF[mv](a); b = TF[mv](b); if (!a || !b) return; }
    const p = proj(B, a), q = proj(B, b); if (!p || !q) return;
    let zf = Math.max(0.25, Math.min(1, 1.35 - ((p[2] + q[2]) / 2) / (cam.dist * 1.6)));
    let col = COL[kind] || COL.body, lw = w;
    if (eid) {
      const cc = catE(eid); if (cc) col = CATC[cc];
      if (isRed(eid)) { col = '#ff4d4d'; lw = w + 0.6 + blink; }
      else if ((hv && eid.startsWith(hv)) || (sl && eid.startsWith(sl))) { col = '#ffffff'; lw = Math.max(1.8, w); }
    }
    if (kind === 'body' && layers.eq) col = '#3c444d';
    if (iso && !(eid && eid.startsWith(iso.id))) zf *= 0.08;
    ctx.globalAlpha = zf; ctx.strokeStyle = col; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  });
  // 3) 흐름
  ctx.globalAlpha = 1;
  if (!iso) model.flows.forEach(fl => {
    if ((fl.k === 'air' && !layers.air) || ((fl.k === 'elec' || fl.k === 'aux') && !layers.elec)) return;
    const pts = fl.pts.map(p => proj(B, p)); if (pts.some(p => !p)) return;
    ctx.strokeStyle = COL[fl.k]; ctx.lineWidth = fl.k === 'air' ? 2.2 : 2; ctx.setLineDash(fl.k === 'air' ? [2, 7] : [7, 8]); ctx.lineDashOffset = -t * 28;
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.setLineDash([]);
    if (fl.note) { const p = pts[pts.length - 1]; ctx.fillStyle = COL[fl.k]; ctx.font = '12px "Noto Sans KR",sans-serif'; ctx.fillText(fl.note, p[0] + 6, p[1] - 6); }
  });
  // 4) 라벨
  if (layers.eq) {
    ctx.font = '500 12.5px "Noto Sans KR",sans-serif'; ctx.textAlign = 'center';
    const placed = [];
    model.labels.filter(l => !iso || l === iso).map(l => { const T = l.mv && TF[l.mv]; const w = T ? T(l.p) : l.p; return { l, p: w && proj(B, w) }; }).filter(o => o.p).sort((a, b) => a.p[2] - b.p[2]).forEach(({ l, p }) => {
      const w = ctx.measureText(l.name).width + 10; let y = p[1] - 6;
      for (let k = 0; k < 6; k++) { if (!placed.some(r => Math.abs(r[0] - p[0]) < (r[2] + w) / 2 && Math.abs(r[1] - y) < 16)) break; y -= 17; }
      placed.push([p[0], y, w]);
      const on = l.id === hv || l.id === sl, r = isRed(l.id);
      ctx.globalAlpha = 0.85; ctx.fillStyle = r ? '#3a0000' : '#000'; ctx.fillRect(p[0] - w / 2, y - 12, w, 16);
      ctx.globalAlpha = 1; ctx.fillStyle = r ? '#ff8080' : on ? '#fff' : '#d6e4f0'; ctx.fillText(l.name, p[0], y);
      if (y !== p[1] - 6) { ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0], y + 4); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
    });
    ctx.textAlign = 'start';
  }
  // 5) 제목 · 메모
  ctx.globalAlpha = 1; ctx.fillStyle = '#8a97a6'; ctx.font = '12px "JetBrains Mono",monospace';
  ctx.fillText(`${MODELS[type][0]} · 3D${iso ? ` › ${iso.name}만 보기` : ''}`, 14, 22);
  if (model.note) { ctx.font = '12px "Noto Sans KR",sans-serif'; ctx.fillStyle = '#6b747e'; ctx.fillText(model.note, 14, 40); }
}

window.V3D = { mount, open, close, isOpen, build, MODELS, has, cur: () => (isOpen() ? type : null) };
})();
