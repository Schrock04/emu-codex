/* =========================================================
   EMU CODEX 장면 12 — 새 헤더 '제동장치' (전기동차 구조 및 기능 6장 제동 장치)
   - 공기 흐름은 기상청 바람 지도처럼: 점(공기 알갱이)이 꼬리를 끌며 흐르는 방향으로 움직임
     · 색 = 그 장치의 공기 (주공기 빨강 · 제동관 초록 · 보조공기통 노랑 · 제어공기통 분홍 · 제동통 하늘 …)
     · 빠를수록 많이 흐름, 촘촘할수록 압력이 높음, 멈춘 점 = 압력만 있고 흐르지 않음
   - 압력(㎏/㎠)은 노드(공기통 · 관)마다 계산: 열린 길로 압력 차에 비례해 흐름 → 천천히 바뀜
   - 그림은 교재 그림을 보고 벡터로 다시 그림. 상황 버튼(완해 · 제동 · 유지 …)은 지금 상태에서 이어서 바뀜
   ========================================================= */
(() => {
const C = { MR: '#ff5a5a', BP: '#5fd38d', AR: '#ffcf5a', CR: '#ff8fc8', BC: '#5ad1ff', CP: '#b08cff', SR: '#ffa64d', SB: '#7fe0c0', EX: '#aab3bb' };
const INK = '#c9d0d6', DIM = '#5b636b', LINE = '#8a939b', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d';

/* ---------- 버튼 ---------- */
Object.assign(window.OVCTL, {
  bk61: { scene: 'bk61', label: '제동통', def: 'rel', opts: [['rel', '완해 (처음)'], ['brk', '제동'], ['half', '약한 제동']] },
  bk62: { scene: 'bk62', label: '제동통', def: 'rel', opts: [['rel', '완해 (처음)'], ['brk', '제동'], ['half', '약한 제동']] },
  bk69: { scene: 'bk69', label: '제동밸브', def: 'rel', opts: [['chg', '처음 충기 (공기 없음)'], ['rel', '완해'], ['brk', '제동'], ['lap', '유지'], ['burst', '제동관 파열 · 열차 분리']] },
  bk611: { scene: 'bk611', label: '제동밸브', def: 'rel', opts: [['rel', '완해'], ['brk', '제동'], ['lap', '유지']] },
  bk613: { scene: 'bk613', label: '제동밸브', def: 'rel', opts: [['rel', '완해 (충기)'], ['brk', '제동'], ['lap', '유지'], ['auto', '제동선 없이 제동 (자동공기만)']] },
  bk617: { scene: 'bk617', label: '제어공기', def: 'rel', opts: [['rel', '완해'], ['brk', '제동'], ['lap', '유지'], ['step', '조금 완해 (완해 후 유지)']] },
  bkhr: { scene: 'bkhr', label: '제동 시스템', def: 's20', rebuild: true, opts: [['s20', '상용제동 (그림 6-20)'], ['s21', '비상제동 (6-21)'], ['s22', '보안제동 (6-22)'], ['s23', '주차제동 (6-23)']] },
  bkh20: { scene: 'bkhr', label: '제동핸들', def: 'rel', opts: [['rel', '완해'], ['n1', '1단'], ['n3', '3단'], ['n5', '5단'], ['n7', '7단']] },
  bkh20e: { scene: 'bkhr', label: '전기제동', def: 'ok', opts: [['ok', '충분 (회생 잘 됨)'], ['weak', '부족 (저속)'], ['none', '없음 (회생 실패)']] },
  bkh21: { scene: 'bkhr', label: '상황', def: 'ok', opts: [['ok', '평상 (Loop 여자)'], ['han', '제동핸들 비상 위치'], ['ebs', 'EBS 취급'], ['emr1', 'ATC/ATS 동작 (EMR1)'], ['emr2', 'DSD 동작 (EMR2)'], ['mrps', '주공기 압력 부족 (MRPS)'], ['sep', '열차 분리']] },
  bkh22: { scene: 'bkhr', label: '상황', def: 'ok', opts: [['ok', '평상'], ['scbs', 'ScBS 취급 (보안제동)'], ['nomr', '주공기 없음 → ScBS'], ['off', 'ScBS 복귀 (완해)']] },
  bkh23: { scene: 'bkhr', label: '상황', def: 'ok', opts: [['ok', '평상 (주차 완해)'], ['pbs', 'PBS 주차 위치'], ['rel', 'PBS 완해 위치'], ['low', '주공기 압력 저하'], ['svc', '주차 + 상용제동']] },
  bkspd: { scene: null, label: '빠르기', def: '1', opts: [['0', '❚❚ 정지'], ['0.5', '0.5배'], ['1', '1배'], ['2', '2배'], ['4', '4배']] },
  bkrst: { scene: null, label: '다시', def: 'x', opts: [['go', '↺ 처음 상태로']] },
  bkc: { scene: null, label: '', def: '', opts: [] },
});
['bk61', 'bk62', 'bk69', 'bk611', 'bk613', 'bk617', 'bkh20', 'bkh20e', 'bkh21', 'bkh22', 'bkh23', 'bkspd'].forEach(k => { OVCTL[k].live = () => false; });
OVCTL.bkrst.live = (v, S) => { if (SIM) SIM.reset = true; S.bkrst = 'x'; return false; };
const V = (S, k) => S[k] || OVCTL[k].def;

/* ---------- 작은 도구 ---------- */
const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" class="${o.cls || 'bkL'}" text-anchor="${o.a || 'middle'}"${o.id ? ` id="${o.id}"` : ''} style="${o.st || ''}">${s}</text>`;
const PART = (k, inner) => `<g class="part" id="p-${k}" data-part="${k}">${inner}</g>`;
const box = (x, y, w, h, o = {}) => `<rect class="blk" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 6}" style="fill:${o.fill || '#14181b'};stroke:${o.stroke || LINE};stroke-width:${o.sw || 1.6}${o.dash ? ';stroke-dasharray:' + o.dash : ''}"/>`;
const dpath = pts => 'M' + pts.map(p => p[0] + ' ' + p[1]).join(' L');
function zig(x1, y1, x2, y2, n = 7, a = 8) { // 스프링 (지그재그)
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  let d = `M${x1.toFixed(1)} ${y1.toFixed(1)}`;
  for (let i = 1; i < 2 * n; i++) { const t = i / (2 * n), s = i % 2 ? a : -a; d += ` L${(x1 + dx * t + nx * s).toFixed(1)} ${(y1 + dy * t + ny * s).toFixed(1)}`; }
  return d + ` L${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
const chk = (x, y, dir = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${dir}) scale(${k})"><rect x="-11" y="-8" width="22" height="16" rx="3" class="blk" style="fill:#1a1f23;stroke:${LINE};stroke-width:1.4"/><path d="M-6 -5 L5 0 L-6 5 Z" style="fill:none;stroke:${INK};stroke-width:1.4"/><path d="M5 -6 V6" style="stroke:${INK};stroke-width:1.4"/></g>`;
const arrowHead = (x, y, ang, col, s = 9) => { const a = ang * Math.PI / 180, c = Math.cos(a), si = Math.sin(a); const p = [[x, y], [x - s * c + s * 0.55 * si, y - s * si - s * 0.55 * c], [x - s * c - s * 0.55 * si, y - s * si + s * 0.55 * c]]; return `<path d="${dpath(p)} Z" style="fill:${col}"/>`; };

/* ---------- 폴리라인 ---------- */
function PL(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1] || 1 }; }
function at(pl, u) {
  const { pts, L, len } = pl; u = clamp(u, 0, len);
  let i = 0; while (i < L.length - 2 && L[i + 1] < u) i++;
  const a = pts[i], b = pts[i + 1] || a, sl = (L[i + 1] - L[i]) || 1, t = (u - L[i]) / sl;
  const dx = (b[0] - a[0]) / sl, dy = (b[1] - a[1]) / sl;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, -dy, dx];
}

/* ---------- 그림 정의 ---------- */
const FIG = {};
window.BKFIG = FIG;

/* ===== 공통: 공기 계산 ===== */
function airStep(s, dt) {
  const F = s.F, P = s.P, N = F.nodes, q = s.q;
  F.edges.forEach(e => { q[e.id] = 0; });
  const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
  for (let k = 0; k < n; k++) {
    for (const e of F.edges) {
      if (!s.op[e.id]) continue;
      let pa = e.a === 'ATM' ? 0 : e.a === 'SRC' ? (s.src[e.id] ?? e.src) : P[e.a];
      const pb = e.b === 'ATM' ? 0 : e.b === 'SRC' ? (s.src[e.id] ?? e.src) : P[e.b];
      const set = s.set[e.id] ?? e.set;
      if (set != null) pa = Math.min(pa, set);
      let dp = pa - pb; if ((e.chk || set != null) && dp < 0) dp = 0;
      const f = e.g * dp * +s.op[e.id]; // op: true · false 또는 열린 정도 0~1
      if (N[e.a]) P[e.a] -= f * h / N[e.a].v;
      if (N[e.b]) P[e.b] += f * h / N[e.b].v;
      q[e.id] += f / n;
    }
  }
  Object.keys(P).forEach(k => { if (P[k] < 0) P[k] = 0; });
}

/* ===== 공통: 공기 알갱이 ===== */
function mkParticles(s) {
  const F = s.F;
  s.pp = (F.pipes || []).map(p => { const pl = PL(p.pts), N = Math.max(3, Math.round(pl.len / (p.gap || 9))); return { ...p, pl, ps: Array.from({ length: N }, (_, i) => ({ u: (i + Math.random()) * pl.len / N, o: Math.random() * 2 - 1, ph: Math.random() * 6.28 })) }; });
  s.tk = (F.tanks || []).map(t => { const b = typeof t.box === 'function' ? t.box(s) : t.box, N = Math.max(6, Math.round(b[2] * b[3] / (t.dens || 520))); return { ...t, ps: Array.from({ length: N }, () => ({ r: 0.18 + Math.random() * 0.74, th: Math.random() * 6.28, ph: Math.random() * 6.28, dir: Math.random() < 0.5 ? 1 : -1 })) }; });
  s.pf = [];
  s.pfAcc = (F.puffs || []).map(() => 0);
}
const densP = (P, ref = 9) => P < 0.03 ? 0 : clamp(0.12 + 0.88 * Math.sqrt(P / ref), 0, 1);
function flowOf(s, list) { let v = 0; (list || []).forEach(([id, d]) => { v += (s.q[id] || 0) * d; }); return v; }
function drawParticles(s, dt) {
  const B = {}; const add = (c, b, d) => { (B[c] || (B[c] = ['', '', '']))[b] += d; };
  const seg = (a, b2) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b2[0].toFixed(1)} ${b2[1].toFixed(1)}`;
  const t = s.Tr;
  s.pp.forEach(p => {
    if (p.hide && p.hide(s)) return;
    const v = flowOf(s, p.e), av = Math.abs(v), w = p.w || 10;
    const fr = p.n ? densP(s.P[p.n], p.ref) : clamp(av * 2.2, 0, 1);
    const nv = Math.round(p.ps.length * fr);
    const flowing = av > 0.004, sp = flowing ? Math.sign(v) * Math.min(150, 240 * Math.pow(av, 0.6)) : 0;
    const tl = flowing ? clamp(Math.abs(sp) * 0.32, 6, 44) : 2.2, dir = sp >= 0 ? 1 : -1;
    for (let i = 0; i < nv; i++) {
      const q = p.ps[i];
      if (flowing) { q.u += sp * dt; if (q.u > p.pl.len) q.u -= p.pl.len; if (q.u < 0) q.u += p.pl.len; }
      else q.u = clamp(q.u + Math.sin(t * 0.9 + q.ph) * 5 * dt, 0, p.pl.len);
      const o = (q.o * 0.8 + Math.sin(t * 1.7 + q.ph) * 0.2) * w * 0.34;
      const pt = k => { const r = at(p.pl, q.u - dir * tl * k / 3); return [r[0] + r[2] * o, r[1] + r[3] * o]; };
      const a0 = pt(0), a1 = pt(1);
      if (!flowing) { add(p.c, 1, seg(a1, a0)); continue; }
      const a2 = pt(2), a3 = pt(3);
      add(p.c, 0, seg(a1, a0)); add(p.c, 1, seg(a2, a1)); add(p.c, 2, seg(a3, a2));
    }
  });
  s.tk.forEach(tk => {
    if (tk.hide && tk.hide(s)) return;
    const b = typeof tk.box === 'function' ? tk.box(s) : tk.box, P = s.P[tk.n], dP = s.dP[tk.n] || 0;
    const nv = Math.round(tk.ps.length * densP(P, tk.ref)), sg = dP > 0.003 ? 1 : dP < -0.003 ? -1 : 0;
    const om = sg ? sg * (0.5 + Math.min(2.4, Math.abs(dP) * 1.6)) : 0;
    const c = tk.c || s.F.nodes[tk.n].c;
    for (let i = 0; i < nv; i++) {
      const q = tk.ps[i], w = om || q.dir * 0.12;
      q.th += w * dt;
      const pos = th => { const rr = q.r + Math.sin(t * 0.6 + q.ph) * 0.04; return [b[0] + Math.cos(th) * rr * b[2] / 2, b[1] + Math.sin(th) * rr * b[3] / 2]; };
      if (!om) { add(c, 1, seg(pos(q.th - 0.03 * q.dir), pos(q.th))); continue; }
      const L = Math.min(0.9, Math.abs(om) * 0.42) * Math.sign(om);
      const p0 = pos(q.th), p1 = pos(q.th - L / 3), p2 = pos(q.th - 2 * L / 3), p3 = pos(q.th - L);
      add(c, 0, seg(p1, p0)); add(c, 1, seg(p2, p1)); add(c, 2, seg(p3, p2));
    }
  });
  // 배기 · 뿜어 나가는 공기
  (s.F.puffs || []).forEach((e, i) => {
    const q = Math.abs(flowOf(s, e.e)); if (q < 0.004) return;
    s.pfAcc[i] += Math.min(70, q * 110) * dt;
    while (s.pfAcc[i] >= 1) {
      s.pfAcc[i] -= 1; const a = (e.a + (Math.random() - 0.5) * (e.sp || 50)) * Math.PI / 180, v = 50 + Math.random() * 70;
      s.pf.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, c: e.c });
    }
  });
  s.pf = s.pf.filter(p => (p.age += dt) < 1.1);
  s.pf.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy = p.vy * 0.97 - 6 * dt; const b = p.age < 0.35 ? 0 : p.age < 0.7 ? 1 : 2; add(b === 2 ? 'EX' : p.c, b, seg([p.x - p.vx * 0.13, p.y - p.vy * 0.13], [p.x, p.y])); });
  Object.keys(C).forEach(c => { for (let b = 0; b < 3; b++) { const el = s.el['bkq-' + c + '-' + b]; if (el) el.setAttribute('d', (B[c] && B[c][b]) || ''); } });
}

/* ===== 공통: 그리기 ===== */
function pipeSvg(F) {
  let h = '';
  (F.pipes || []).forEach((p, i) => { if (p.invis) return; const w = p.w || 10, d = dpath(p.pts); h += `<path d="${d}" style="fill:none;stroke:#262c31;stroke-width:${w + 6};stroke-linejoin:round"/><path id="bkt-${i}" d="${d}" style="fill:none;stroke:${C[p.c]};stroke-opacity:.12;stroke-width:${w};stroke-linejoin:round"/>`; });
  return h;
}
function tankSvg(F) {
  let h = '';
  (F.tanks || []).forEach((t, i) => {
    if (t.noDraw || typeof t.box === 'function') return; const [cx, cy, w, hh] = t.box, c = C[t.c || F.nodes[t.n].c];
    const sh = t.sh === 'r' ? `<rect x="${cx - w / 2}" y="${cy - hh / 2}" width="${w}" height="${hh}" rx="6"` : `<rect x="${cx - w / 2}" y="${cy - hh / 2}" width="${w}" height="${hh}" rx="${hh / 2}"`;
    h += (t.part ? `<g class="part" id="p-${t.part}" data-part="${t.part}">` : '<g>') + `${sh} class="tank blk" id="bkk-${i}" style="fill:${c};fill-opacity:.1;stroke:${c};stroke-opacity:.8;stroke-width:2"/>` + (t.lab ? T(cx, cy - hh / 2 - 10, t.lab) : '') + '</g>';
  });
  return h;
}
function buildFig(fk) {
  const F = FIG[fk];
  let h = `<g id="bkroot" data-key="${fk}">`;
  h += `<text x="${F.tx || 20}" y="22" class="tiny dim">${F.title} — 교재 그림을 보고 다시 그림 · 점 = 공기 알갱이 (색 = 장치별 공기, 꼬리가 길수록 빠르게 흐름, 촘촘할수록 압력이 높음)</text>`;
  // 범례
  let lx = 1580; const lg = (F.legend || []).slice().reverse();
  let lh = ''; lg.forEach(([c, nm]) => { const w = [...nm].reduce((a, ch) => a + (/[\u3131-\uD79D]/.test(ch) ? 13 : 7.8), 0) + 40; lx -= w; lh += `<g transform="translate(${lx} 40)"><path d="M0 0 H14" style="stroke:${C[c]};stroke-width:3;stroke-linecap:round"/><circle cx="16" cy="0" r="3" style="fill:${C[c]}"/><text x="24" y="4" class="bkS">${nm}</text></g>`; });
  h += lh;
  h += F.svg ? F.svg() : '';
  h += tankSvg(F) + pipeSvg(F);
  h += F.mid ? F.mid() : '';
  h += '<g style="pointer-events:none">' + Object.keys(C).map(c => [0, 1, 2].map(b => `<path id="bkq-${c}-${b}" style="fill:none;stroke:${C[c]};stroke-opacity:${[0.95, 0.55, 0.26][b]};stroke-width:${[2.6, 2.1, 1.6][b]};stroke-linecap:round"/>`).join('')).join('') + '</g>';
  h += F.top ? F.top() : '';
  (F.vals || []).forEach(([n, x, y, a]) => { h += `<text id="bkv-${n}" x="${x}" y="${y}" class="bkV" text-anchor="${a || 'middle'}" style="fill:${C[F.nodes[n].c]}"></text>`; });
  h += `<text id="bkmsg" x="20" y="706" class="bkS" style="fill:${YEL}"></text>`;
  h += `<g id="bkgauge" transform="translate(0 722)"></g>`;
  return h + '</g>';
}

/* ===== 공통: 시뮬레이션 ===== */
let SIM = null, lastCmd = '';
function initSim(fk, root, mode) {
  const F = FIG[fk], S = window.__S;
  const s = { fk, F, key: fk, T: 0, Tr: 0, P: {}, dP: {}, q: {}, op: {}, src: {}, set: {}, thr: {}, el: {}, log: [], m: {} };
  Object.entries(F.nodes).forEach(([k, n]) => { s.P[k] = n.p0 || 0; });
  s.mode = mode || V(S, F.ok || ('bk' + fk));
  if (F.start) F.start(s, s.mode);
  if (F.setMode) F.setMode(s, s.mode, true);
  mkParticles(s); SIM = s; attach(s, root); return s;
}
function attach(s, root) {
  s.root = root; s.el = {};
  root.querySelectorAll('[id]').forEach(e => { s.el[e.id] = e; });
  s.gEl = s.el.bkgauge; s.msgEl = s.el.bkmsg;
}
function logEv(s, m) { s.log.unshift(m); s.log = s.log.slice(0, 3); }
function gaugeHtml(s) {
  const F = s.F; let x = 20, h = '';
  (F.gauge || []).forEach(([n, nm]) => {
    const P = s.P[n], c = C[F.nodes[n].c], w = nm.length * 12.5 + 112, mx = F.nodes[n].max || 9;
    h += `<g transform="translate(${x} 0)"><rect width="${w}" height="26" rx="13" style="fill:rgba(255,255,255,.03);stroke:#3a3f45"/><rect x="2" y="2" width="${Math.max(0, (w - 4) * clamp(P / mx, 0, 1)).toFixed(1)}" height="22" rx="11" style="fill:${c};fill-opacity:.18"/><circle cx="14" cy="13" r="4.5" style="fill:${c}"/><text x="25" y="18" class="bkS">${nm}</text><text x="${w - 12}" y="18" class="bkS" text-anchor="end" style="fill:${c};font-weight:700">${f1(P)} ㎏/㎠</text></g>`;
    x += w + 8;
  });
  return h;
}
function frame(s, dt) {
  const F = s.F; s.dtp = dt;
  // 관 · 통 색 (압력 · 흐름 따라)
  (F.pipes || []).forEach((p, i) => { const el = s.el['bkt-' + i]; if (!el) return; const P = p.n ? s.P[p.n] : 0, fl = Math.abs(flowOf(s, p.e)); el.style.strokeOpacity = (0.07 + (p.n ? 0.24 * clamp(P / 9, 0, 1) : 0) + Math.min(0.2, fl * 0.5)).toFixed(3); });
  (F.tanks || []).forEach((t, i) => { const el = s.el['bkk-' + i]; if (el) el.style.fillOpacity = (0.05 + 0.25 * clamp(s.P[t.n] / (t.ref || 9), 0, 1)).toFixed(3); });
  (F.vals || []).forEach(([n]) => { const el = s.el['bkv-' + n]; if (el) el.textContent = f1(s.P[n]) + ' ㎏/㎠'; });
  if (F.paint) F.paint(s);
  drawParticles(s, dt);
  if (s.msgEl) s.msgEl.textContent = s.log.length ? '▶ ' + s.log.join('  ◂ ') : '';
  if (s.gEl && (!s.gT || s.Tr - s.gT > 0.12)) { s.gT = s.Tr; s.gEl.innerHTML = gaugeHtml(s); }
}
let lastTs = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  const dtR = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000)); lastTs = ts;
  const S = window.__S, root = document.getElementById('bkroot');
  if (!root || !S) return;
  const fk = root.dataset.key, F = FIG[fk], mk = F.ok || ('bk' + fk);
  if (!SIM || SIM.key !== fk) initSim(fk, root);
  else if (SIM.root !== root) attach(SIM, root);
  let s = SIM;
  if (S.bkc && S.bkc !== lastCmd) { const [k, c, m] = S.bkc.split('|'); if (k === fk) { lastCmd = S.bkc; if (c === 'reset') { s = initSim(fk, root, m); S[mk] = m; } } }
  if (s.reset) { s = initSim(fk, root, V(S, mk)); }
  const mode = V(S, mk);
  if (mode !== s.mode) { s.mode = mode; if (F.setMode) F.setMode(s, mode, false); }
  const sp = +(V(S, 'bkspd')); const dt = dtR * (isNaN(sp) ? 1 : sp);
  s.Tr += dt;
  if (dt > 0) {
    s.T += dt;
    const P0 = { ...s.P }, n = Math.ceil(dt / 0.04);
    for (let k = 0; k < n; k++) { if (F.ctl) F.ctl(s, dt / n); airStep(s, dt / n); }
    Object.keys(s.P).forEach(k => { const r = (s.P[k] - P0[k]) / dt; s.dP[k] = (s.dP[k] || 0) * 0.85 + r * 0.15; });
    if (F.tick) F.tick(s, dt);
  }
  frame(s, dt);
}
requestAnimationFrame(loop);

/* ===== 공통: 압력을 따라가는 밸브 =====
   F = 미는 힘의 차이. 차이가 줄수록 조금만 열어(s.thr) 압력이 바뀌는 동안 열린 채 부드럽게 따라가고, 균형이 되면 한 번만 닫힘.
   lock: 'up' = 올라가지 않음(완해 조작 중), 'down' = 내려가지 않음(제동 조작 중) → 여닫기를 되풀이하지 않음 */
function follow(s, id, st, F, lock, hi = 0.08, sc = 0.35) {
  if (st === lock || (st === 'up' && F < 0.006) || (st === 'down' && F > -0.006)) st = 'lap';
  if (st === 'lap') { if (F > hi && lock !== 'up') st = 'up'; else if (F < -hi && lock !== 'down') st = 'down'; }
  s.thr[id] = clamp(Math.abs(F) / sc, 0.02, 1);
  return st;
}
const LOCK = { rel: 'up', chg: 'up', brk: 'down', auto: 'down' };

function rvCtl(s, i, cmd) { // 중계밸브: 지령 압력을 따라 공급 · 배기
  const k = 'rv' + i, st = s.m[k] = follow(s, k, s.m[k] || 'lap', cmd - s.P['B' + i]);
  s.op[k] = st === 'up' && s.thr[k]; s.op['rvx' + i] = st === 'down' && s.thr[k];
}

/* ===== 공통: 제어밸브(삼동변) — 6-8 · 6-12 에서 같이 씀 =====
   큰막판: 아래 = 제어공기통(CR), 위 = 제동관(BP) / 작은막판: 위 = 제동통(BC)
   힘 F = (CR − BP) − 0.4 × BC  → +면 위로(공급밸브 열림 = 제동), −면 아래로(작용밸브 열림 = 배기 = 완해), 0 근처 = 유지 */
const CVK = 0.4;
function cvState(s, i, st, CR, BP, BC, lock, cap) {
  const F = (CR - BP) - CVK * BC;
  if (st === 'down' && BC < 0.05 && F < 0.08) { s.thr['cv' + i] = 1; return st; } // 완해 끝: 배기 쪽이 열린 채로 대기
  if (cap && BC > cap - (st === 'up' ? 0.02 : 0.1) && F > 0) return 'lap';
  const r = follow(s, 'cv' + i, st, F, lock);
  if (cap) s.thr['cv' + i] *= clamp((cap - BC) / 0.4, 0.05, 1);
  return r;
}
/* ===== 교재 그림처럼 그리기: 금속 명암 · 단면 빗금 · 스프링 단면 ===== */
const gradH = (id, st) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const gradV = (id, st) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const MDEF = `<defs>
${gradH('bkgH', [[0, '#3b4248'], [0.3, '#a3abb2'], [0.62, '#565e65'], [1, '#1b1f23']])}
${gradV('bkgV', [[0, '#2a3035'], [0.35, '#9aa2a9'], [0.65, '#5a6269'], [1, '#1b1f23']])}
${gradH('bkgD', [[0, '#20252a'], [0.45, '#6d757c'], [1, '#14181b']])}
${gradH('bkgC', [[0, '#8f8c62'], [0.5, '#c9c594'], [1, '#77744f']])}
${gradH('bkgG', [[0, '#a9b05a'], [0.5, '#8f9c2c'], [1, '#5e6a12']])}
<radialGradient id="bkgS" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="#e6eaed"/><stop offset=".4" stop-color="#8b939a"/><stop offset="1" stop-color="#1a1e22"/></radialGradient>
<radialGradient id="bkgW" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfd5da"/><stop offset=".45" stop-color="#8a9299"/><stop offset="1" stop-color="#15181b"/></radialGradient>
<pattern id="bkgX" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#1b2024"/><path d="M0 0 V9" stroke="#a7b0b8" stroke-width="2"/></pattern>
</defs>`;
const gfx = (d, fill, o = {}) => `<path d="${d}" class="blk" style="fill:${fill};stroke:${o.s || '#d3d9de'};stroke-width:${o.w || 1.8};stroke-linejoin:round"/>`;
const ball = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" class="blk" style="fill:${o.f || 'url(#bkgS)'};stroke:${o.s || '#0b0d0f'};stroke-width:${o.w || 2}"/>`;
// 이름표 + 지시선 (끝에 작은 점)
const LEAD = (lx, ly, s, x1, y1, x2, y2, a = 'middle', o = {}) => `<path d="M${x1} ${y1} L${x2} ${y2}" style="stroke:#c9d0d6;stroke-opacity:.75;stroke-width:1.1"/><circle cx="${x2}" cy="${y2}" r="2.6" style="fill:#fff"/>` + T(lx, ly, s, { a, ...o });
// 코일 스프링 (단면: 양끝 동그라미 + 앞쪽 감긴 선). 세로 방향 y0→y1, 폭 xa~xb
function coilV(xa, xb, y0, y1, n, r = 4.5) {
  let d = '', c = ''; const p = (y1 - y0 - 2 * r) / (n - 1 || 1);
  for (let i = 0; i < n; i++) { const y = y0 + r + p * i; d += `M${xa} ${y.toFixed(1)} L${xb} ${(y + p * 0.5).toFixed(1)}`; c += `<circle cx="${xa}" cy="${y.toFixed(1)}" r="${r}"/><circle cx="${xb}" cy="${(y + (i < n - 1 ? p * 0.5 : 0)).toFixed(1)}" r="${r}"/>`; }
  return `<path d="${d}" style="stroke:#8a939b;stroke-width:${r * 0.9};fill:none"/><g style="fill:#dfe4e8;stroke:#0b0d0f;stroke-width:1">${c}</g>`;
}
// 스프링 단면 점 (가로 방향 x0→x1, 위 ya · 아래 yb)
function coilH(x0, x1, ya, yb, n, r = 5) {
  let c = ''; const p = (x1 - x0 - 2 * r) / (n - 1 || 1);
  for (let i = 0; i < n; i++) { const x = (x0 + r + p * i).toFixed(1); c += `<circle cx="${x}" cy="${ya}" r="${r}"/><circle cx="${x}" cy="${yb}" r="${r}"/>`; }
  return `<g style="fill:#dfe4e8;stroke:#0b0d0f;stroke-width:1">${c}</g>`;
}
const fatArrow = (x1, y1, x2, y2, w, col) => { const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a), hl = w * 1.5, L = Math.hypot(x2 - x1, y2 - y1), b = Math.max(0, L - hl); const q = (u, v) => `${(x1 + u * c - v * s).toFixed(1)} ${(y1 + u * s + v * c).toFixed(1)}`; return `<path d="M${q(0, -w / 2)} L${q(b, -w / 2)} L${q(b, -w)} L${q(L, 0)} L${q(b, w)} L${q(b, w / 2)} L${q(0, w / 2)} Z" style="fill:${col};stroke:#0b0d0f;stroke-width:1.2"/>`; };

/* ===== 교재 단면 그림 부품 (여러 그림에서 같이 씀) =====
   각 부품: xxSvg(id, 위치, 배율) = 그림, xxPaint(s, id, 상태, 압력) = 움직임 · 칸 색, xxFlow() = 안쪽 공기 길 */
const WALL = '#e3e8ec', HOL = '#0d1012';
const XF = (ox, oy, k, bx = 0, by = 0) => (x, y) => [+(ox + (x - bx) * k).toFixed(1), +(oy + (y - by) * k).toFixed(1)];
const grp = (ox, oy, k, h, bx = 0, by = 0) => `<g transform="translate(${ox} ${oy}) scale(${k}) translate(${-bx} ${-by})">${h}</g>`;
const wl = (d, w = 2.6) => `<path d="${d}" style="fill:none;stroke:${WALL};stroke-width:${w};stroke-linejoin:round"/>`;
const chm = (id, d, c) => `<path id="${id}" d="${d}" style="fill:${C[c]};fill-opacity:.06"/>`;
const chmP = (s, id, P, ref = 6) => { const e = s.el[id]; if (e) e.style.fillOpacity = (0.05 + 0.4 * clamp(P / ref, 0, 1)).toFixed(3); };
const gapV = (x, y, l = 13) => `<path d="M${x} ${y - l / 2} V${y + l / 2}" style="stroke:${HOL};stroke-width:6"/>`;
const pack = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:#59616a;stroke:${WALL};stroke-width:1.4"/>`;
const setT = (s, id, v) => { const e = s.el[id]; if (e) e.setAttribute('transform', v); };
const setD = (s, id, v) => { const e = s.el[id]; if (e) e.setAttribute('d', v); };
const setH = (s, id, v) => { const e = s.el[id]; if (e) e.innerHTML = v; };
const setTx = (s, id, v, c) => { const e = s.el[id]; if (e) { e.textContent = v; if (c) e.style.fill = c; } };
const ease = (s, key, tgt, rate) => { const m = s.m; if (m[key] == null) m[key] = tgt; m[key] += clamp(tgt - m[key], -rate * (s.dtp || 0), rate * (s.dtp || 0)); return m[key]; };
// 막판: 가장자리는 고정, 가운데(cx)는 밸브 축과 함께 움직임 (주름 = 교재의 오목한 부분, up = 주름이 위로)
const dia = (xa, xb, y, d, r, cx, up = 1) => { const q = 0.2 * (xb - xa), a = xa + q, b = xb - q, j = y + r * 1.3 * up; return `M${xa} ${y} H${a - r} Q${a - r} ${j} ${a} ${j} Q${a + r} ${j} ${a + r} ${y} L${cx - 14} ${(y + d).toFixed(1)} H${cx + 14} L${b - r} ${y} Q${b - r} ${j} ${b} ${j} Q${b + r} ${j} ${b + r} ${y} H${xb}`; };
// 전자코일 (교재 기호: 동그라미 단자 2개 + 지그재그), 막대 중심 = cx. 왼쪽 단자 (cx-26, -66) · (cx-26, -28)
const coilZ = (id, cx, d = 1) => `<g id="${id}z" style="stroke:${LINE}"><path d="M${cx - 26 * d} -66 L${cx + 14 * d} -59 L${cx - 11 * d} -50 L${cx + 14 * d} -41 L${cx - 26 * d} -28" style="fill:none;stroke:inherit;stroke-width:2.4;stroke-linejoin:round"/><circle cx="${cx - 26 * d}" cy="-66" r="5.5" style="fill:#0b0d0f;stroke:inherit;stroke-width:2"/><circle cx="${cx - 26 * d}" cy="-28" r="5.5" style="fill:#0b0d0f;stroke:inherit;stroke-width:2"/><path d="M${cx - 31.5 * d} -28 H${cx - 46 * d} M${cx - 46 * d} -36 V-20 M${cx - 50 * d} -33 V-23 M${cx - 54 * d} -30 V-26" style="stroke:inherit;stroke-width:1.8"/></g>`;
const coilZP = (s, id, on) => { const e = s.el[id + 'z']; if (e) e.style.stroke = on ? '#ffb347' : '#6b747c'; };

/* 제동밸브: 아래 구멍 왼쪽 배기 · 가운데 나가는 관 · 오른쪽 들어오는 관. 상태 feed(오른쪽↔가운데) · ex(가운데↔배기) */
const bvAt = (cx, by, k) => XF(cx, by, k, 155, 172);
const bvSvg = (id, cx, by, k, cf, co) => grp(cx, by, k, PART('bk_bv', gfx('M100 118 Q88 112 92 102 Q104 86 155 86 Q206 86 218 102 Q222 112 210 118 V172 H100 Z', 'url(#bkgH)') + gfx('M146 72 H164 V88 H146 Z', 'url(#bkgH)') + `<path d="M108 134 H202 V172 H108 Z" style="fill:${HOL};stroke:#d3d9de;stroke-width:1.2"/><path id="${id}n1" d="M188 172 V146 H155 V172" style="fill:none;stroke:${C[cf]};stroke-width:11;stroke-opacity:.35"/><path id="${id}n2" d="M155 172 V146 H122 V172" style="fill:none;stroke:${C[co]};stroke-width:11;stroke-opacity:.35"/>`), 155, 172);
const bvTop = (id, cx, by, k) => { const L = bvAt(cx, by, k); return grp(cx, by, k, `<g id="${id}h"><path d="M155 76 V40" style="stroke:#d3d9de;stroke-width:8;stroke-linecap:round"/><circle cx="155" cy="38" r="9" style="fill:url(#bkgS);stroke:#d3d9de"/></g>` + ball(155, 76, 13, { s: '#d3d9de' }), 155, 172) + [['완해', 88, 62, 'middle'], ['유지', 155, 14, 'middle'], ['제동', 226, 62, 'middle']].map(([t, x, y, a], i) => T(...L(x, y), t, { cls: 'bkS', id: id + 'p' + (i + 1), a })).join(''); };
const bvFlow = (cx, by, k, n, cf, co, ef, ex) => { const L = bvAt(cx, by, k); return [{ pts: [L(188, 172), L(188, 146), L(155, 146), L(155, 172)], c: cf, e: ef, w: 8 * k, invis: true }, { pts: [L(155, 172), L(155, 146), L(122, 146), L(122, 172)], c: co, e: ex, w: 8 * k, invis: true }]; };
function bvPaint(s, id, feedAt) { // feedAt = 공급 통로가 이어지는 핸들 위치
  const m = s.m, h = m.h || 0, on = feedAt === 'rel' ? h < -40 : h > 40, off = feedAt === 'rel' ? h > 40 : h < -40;
  setT(s, id + 'h', `rotate(${h.toFixed(1)} 155 76)`);
  ['rel', 'lap', 'brk'].forEach((k, i) => { const t = s.el[id + 'p' + (i + 1)]; if (t) t.style.fill = m.hnd === k ? YEL : '#b8c0c7'; });
  if (s.el[id + 'n1']) s.el[id + 'n1'].style.display = on ? '' : 'none'; if (s.el[id + 'n2']) s.el[id + 'n2'].style.display = off ? '' : 'none';
}
const cmSvg = (id, x, y, k = 1) => grp(x, y, k, PART('bk_cm', gfx('M18 0 H82 V26 H18 Z', 'url(#bkgH)') + gfx('M0 26 H100 V74 H0 Z', 'url(#bkgH)') + `<g id="${id}"><path d="M50 36 V64 M36 50 H64" style="stroke:#0b0d0f;stroke-width:4;stroke-linecap:round"/></g>`));
const cmPaint = (s, id) => { const m = s.m; if (m.comp) m.cth = (m.cth || 0) + 360 * (s.dtp || 0); setT(s, id, `rotate(${((m.cth || 0) % 360).toFixed(0)} 50 50)`); };
const rvBox = (x, y, w = 42, h = 40) => PART('bk_rv', `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="blk" style="fill:url(#bkgW);stroke:#d3d9de;stroke-width:1.8"/>`);

/* 제어밸브 (삼동변) — 그림 6-8 · 6-9 · 6-12 · 6-13. 안쪽 좌표는 그림 6-8 화면 기준 (380,276)~(760,622)
   위에서부터 보조(공급)공기 칸 · 공급밸브 · 제동통 칸 · 배기 칸(작용밸브) · 작은막판 · 제동관 칸 · 큰막판 · 제어공기 칸 */
const cv3At = (ox, oy, k) => XF(ox, oy, k, 380, 276);
function cv3Svg(id, ox, oy, k, ar = 'AR') {
  let h = PART('bk_cv', `<path d="M440 276 H700 V522 H760 V622 H380 V522 H440 Z" class="blk" style="fill:${HOL};stroke:none"/>` +
    chm(id + 'fa', 'M440 276 H700 V326 H440 Z', ar) + chm(id + 'fb', 'M440 326 H700 V376 H465 V446 H700 V486 H440 Z', 'BC') + chm(id + 'fp', '', 'BP') + chm(id + 'fc', '', 'CR') +
    wl('M700 293 V276 H440 V522 H380 V541 M380 555 V622 H563 M577 622 H760 V522 H440 M700 307 V343 M700 357 V402 M700 422 V522 M700 402 H752 M700 422 H752', 3) +
    wl('M440 326 H535 M605 326 H700', 5) + wl('M535 318 V328 M605 318 V328', 3) + wl('M700 376 H594 M546 376 H465 V446 H559 M581 446 H700', 3));
  h += PART('bk_choke2', `<rect x="440" y="370" width="26" height="36" style="fill:transparent"/><rect x="449" y="375" width="16" height="25" class="blk" style="fill:${WALL};stroke:${YEL};stroke-width:1.6"/>`);
  h += [[546, 376], [594, 376], [559, 446], [581, 446], [559, 522], [581, 522]].map(([x, y]) => pack(x, y)).join('');
  h += PART('bk_smd', `<path id="${id}d1" style="fill:none;stroke:#7fb4ff;stroke-width:3.4"/>`) + `<g id="${id}s2"></g>` + PART('bk_lgd', `<path id="${id}d2" style="fill:none;stroke:#7fb4ff;stroke-width:4.4"/>`);
  // 작용밸브: 위는 속이 빈 관(구멍이 배기 칸으로), 아래는 막대 → 큰막판까지
  h += `<g id="${id}st">` + PART('bk_cact', gfx('M565 424 H575 V578 H565 Z', 'url(#bkgH)') + `<path d="M552 331 H561 V415 H604 V424 H552 Z M579 331 H588 V398 H604 V406 H579 Z" class="blk" style="fill:#9aa2a9;stroke:${WALL};stroke-width:1.2"/>`) + '</g>';
  h += `<g id="${id}s1"></g><g id="${id}sv">` + PART('bk_csup', gfx('M526 318 H614 V330 H526 Z', 'url(#bkgV)', { s: YEL, w: 2 })) + `</g><g id="${id}fo"></g>`;
  return grp(ox, oy, k, h, 380, 276);
}
function cv3Paint(s, id, st, P, ref = 6) {
  const y = ease(s, id + 'y', { down: 10, lap: 0, up: -12 }[st], 24), sv = Math.min(0, y), d1 = dia(440, 700, 486, y, 9, 570), d2 = dia(380, 760, 578, y, 11, 570);
  setT(s, id + 'st', `translate(0 ${y.toFixed(2)})`); setT(s, id + 'sv', `translate(0 ${sv.toFixed(2)})`);
  setD(s, id + 'd1', d1); setD(s, id + 'd2', d2); setD(s, id + 'fp', d2 + ' V522 H380 Z'); setD(s, id + 'fc', d2 + ' V622 H380 Z');
  setH(s, id + 's1', coilV(552, 588, 278, 317 + sv, 4, 3.4)); setH(s, id + 's2', [500, 640].map(x => coilV(x - 12, x + 12, 524, 574 + y * 0.55, 4, 3.2)).join(''));
  chmP(s, id + 'fa', P[0], ref); chmP(s, id + 'fb', P[1]); chmP(s, id + 'fp', P[2]); chmP(s, id + 'fc', P[3]);
  const up = P[3] - P[2], dn = CVK * P[1]; // 막판을 미는 힘
  setH(s, id + 'fo', (up > 0.08 ? fatArrow(724, 616, 724, 616 - 12 - 16 * Math.min(1.6, up), 10, C.CR) : '') + (dn > 0.08 ? fatArrow(620, 450, 620, 450 + 10 + 14 * Math.min(1.6, dn), 9, C.BC) : ''));
}
function cv3Flow(ox, oy, k, i, sup, ex, ar = 'AR', nAR = 'AR', ref = 6) {
  const L = cv3At(ox, oy, k), B = (n, x, y, w, h, c) => ({ n: n + i, box: [...L(x, y), w * k, h * k], noDraw: true, ref: n === nAR ? ref : 6, dens: 200 * k, c });
  return { L,
    pipes: [
      { pts: [L(700, 300), L(632, 304), L(612, 314), L(597, 320), L(597, 332)], c: ar, e: [[sup, 1]], w: 8 * k, invis: true },
      { pts: [L(597, 332), L(602, 348), L(700, 350)], c: 'BC', e: [[sup, 1]], w: 9 * k, invis: true },
      { pts: [L(700, 350), L(612, 352), L(596, 344), L(588, 336), L(570, 338), L(570, 408), L(600, 412), L(752, 412)], c: 'BC', e: [[ex, 1]], w: 9 * k, invis: true },
      // 초크: 제동통 칸 ↔ 작은막판 위 칸 (좁은 틈으로 조금씩)
      { pts: [L(500, 352), L(462, 356), L(444.5, 366), L(444.5, 408), L(452, 440), L(470, 464), L(500, 468)], c: 'BC', n: 'BC' + i, e: [[sup, 0.3], [ex, -0.3]], ref: 6, w: 5 * k, invis: true }],
    tanks: [B(nAR, 490, 301, 84, 38, ar), B(nAR, 658, 301, 70, 38, ar), B('BC', 500, 352, 84, 34), B('BC', 652, 352, 84, 34), B('BC', 510, 466, 96, 28), B('BC', 634, 466, 104, 28), B('BP', 470, 549, 160, 44), B('BP', 670, 549, 160, 44), B('CR', 480, 606, 170, 28), B('CR', 660, 606, 170, 28)] };
}

/* 제동통 · 제륜자 · 차륜 (단면). 왼쪽 가운데로 공기가 들어옴. flip = 좌우 뒤집기, arc = 차륜을 일부만 */
const BCW = { x: 338, r: 74, st: 26 };
function bc3Svg(id, x, y, k, o = {}) {
  const wa = 0.62, X = BCW.x, R = BCW.r, wp = (a, r) => `${(X - Math.cos(a) * r).toFixed(1)} ${(48 + Math.sin(a) * r).toFixed(1)}`;
  let h = PART('bk_bc', `<rect x="0" y="0" width="130" height="96" style="fill:${HOL}"/><rect id="${id}ba" x="2" y="2" width="10" height="92" style="fill:${C.BC};fill-opacity:.1"/><path d="M0 38 V-2 H130 Q160 40 200 42 M0 58 V98 H130 Q160 56 200 54 M130 -2 V12 M130 98 V84" class="blk" style="fill:none;stroke:#d3d9de;stroke-width:3;stroke-linejoin:round"/><g id="${id}sp"></g>`);
  h += `<g id="${id}pc">` + PART('bk_bcp', gfx('M24 44 H220 V52 H24 Z', 'url(#bkgV)') + gfx('M12 2 H24 V94 H12 Z', '#8a939b')) + PART('bk_shoe', `<path id="${id}sh" class="shoe blk" transform="translate(${-BCW.st} 0)" d="M${wp(-wa, R + 1)} A${R} ${R} 0 0 0 ${wp(wa, R + 1)} L${wp(wa, R + 18)} A${R + 18} ${R + 18} 0 0 1 ${wp(-wa, R + 18)} Z" style="fill:#59616a;stroke:#ffa64d;stroke-width:2"/>`) + '</g>';
  h += o.arc ? PART('bk_wheel', gfx(`M${wp(-0.85, R)} A${R} ${R} 0 0 0 ${wp(0.85, R)} L${wp(0.85, R - 16)} A${R - 16} ${R - 16} 0 0 1 ${wp(-0.85, R - 16)} Z`, 'url(#bkgH)')) :
    PART('bk_wheel', `<circle cx="${X}" cy="48" r="${R}" class="wheel blk" style="fill:url(#bkgW);stroke:#d3d9de;stroke-width:2"/><g id="${id}w">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${(X + Math.cos(a) * 40).toFixed(1)} ${(48 + Math.sin(a) * 40).toFixed(1)} L${(X + Math.cos(a) * 66).toFixed(1)} ${(48 + Math.sin(a) * 66).toFixed(1)}" style="stroke:${i ? '#0b0d0f' : YEL};stroke-width:4;stroke-opacity:.7"/>`; }).join('')}</g>`);
  return `<g transform="translate(${x} ${y}) scale(${o.flip ? -k : k} ${k})">${h}</g>`;
}
const bc3St = (s, i) => (s.m['st' + i] || 0) / 14 * BCW.st;
const bc3Tank = (n, i, x, y, k, flip) => ({ n, box: s => { const w = 10 + bc3St(s, i), d = flip ? -1 : 1; return [x + d * k * (2 + w / 2), y + 48 * k, Math.max(4, w * k), 88 * k]; }, ref: 5, dens: 110 * k });
function bc3Paint(s, id, i, P) {
  const m = s.m, st = bc3St(s, i), e = s.el;
  setT(s, id + 'pc', `translate(${st.toFixed(1)} 0)`); if (e[id + 'ba']) e[id + 'ba'].setAttribute('width', (10 + st).toFixed(1));
  setH(s, id + 'sp', coilH(25 + st, 129, 13, 83, 6, 5.5)); chmP(s, id + 'ba', P);
  setT(s, id + 'w', `rotate(${(-(m['th' + i] || 0) * 57.3 % 360).toFixed(1)} ${BCW.x} 48)`);
  if (e[id + 'sh']) e[id + 'sh'].style.fill = m['f' + i] > 0 && (m['v' + i] ?? 1) > 0.02 ? 'rgba(255,90,40,.7)' : '#59616a';
}

/* 전자밸브 (그림 6-10 ~ 6-13): 위 칸 · 아래 칸 사이 구멍을 파란 밸브가 막음. 여자 → 막대가 내려가 열림. 안쪽 90 × 110 */
function emvSvg(id, x, y, k, cu, cl, ports) {
  let h = `<rect x="0" y="0" width="90" height="110" class="blk" style="fill:${HOL};stroke:none"/>` + chm(id + 'u', 'M0 0 H90 V46 H0 Z', cu) + chm(id + 'l', 'M0 54 H90 V110 H0 Z', cl) + wl('M0 0 H90 V110 H0 Z', 3) + `<path d="M0 46 H33 V54 H0 Z M90 46 H57 V54 H90 Z" style="fill:#8a939b;stroke:${WALL};stroke-width:1.2"/>`;
  h += ports.map(([px, py]) => gapV(px, py, 12)).join('');
  h += `<g id="${id}s"></g><g id="${id}g"><path d="M45 -80 V48" style="stroke:#d3d9de;stroke-width:4"/><path d="M28 68 L39 47 H51 L62 68 Z M37 68 H53 V74 H37 Z" class="blk" style="fill:#3d6fd6;stroke:#a9c4ff;stroke-width:1.6"/></g>`;
  return grp(x, y, k, h + coilZ(id, 45));
}
function emvPaint(s, id, on, Pu, Pl, ref = 6, refL = ref) { const y = ease(s, id + 'y', on ? 15 : 0, 60); setT(s, id + 'g', `translate(0 ${y.toFixed(1)})`); setH(s, id + 's', coilV(34, 56, 75 + y, 109, 4, 3)); coilZP(s, id, on); chmP(s, id + 'u', Pu, ref); chmP(s, id + 'l', Pl, refL); }
const emvAt = (x, y, k) => XF(x, y, k);
// 위 칸 구멍 U ↔ 아래 칸 구멍 D 사이 흐름 (dir 1 = 위→아래)
const emvFlow = (x, y, k, U, D, e, dir, cu, cl) => { const L = emvAt(x, y, k), a = [L(...U), L(38, 30), L(37, 50)], b = [L(37, 50), L(26, 66), L(24, 82), L(...D)]; return dir > 0 ? [{ pts: a, c: cu, e: [[e, 1]], w: 8 * k, invis: true }, { pts: b, c: cl, e: [[e, 1]], w: 8 * k, invis: true }] : [{ pts: b.slice().reverse(), c: cl, e: [[e, 1]], w: 8 * k, invis: true }, { pts: a.slice().reverse(), c: cu, e: [[e, 1]], w: 8 * k, invis: true }]; };

/* 중계밸브 (그림 6-17 ~ 6-19). 안쪽 305 × 388. mr = 공급공기 구멍 쪽 l|r, bc = 제동통 구멍 쪽 l|r, 배기 = 오른쪽, 제어공기 = 왼쪽 아래 */
const RVP = { mr: { l: [30, 78], r: [280, 78] }, bc: { l: [30, 146], r: [280, 146] }, ex: [280, 232], ctl: [0, 354] };
function rv3Svg(id, x, y, k, o = {}) {
  const mr = o.mr || 'r', bc = o.bc || 'l', cm = o.ctl || 'CP';
  let h = PART('bk_relay', `<path d="M30 0 H280 V283 H305 V388 H0 V283 H30 Z" class="blk" style="fill:${HOL};stroke:none"/>` + chm(id + 'm', 'M65 20 H280 V125 H65 Z', 'MR') + chm(id + 'b', 'M30 125 H280 V168 H65 V283 H30 Z', 'BC') + chm(id + 'u', '', 'BC') + chm(id + 'c', '', cm) +
    wl('M30 0 H280 V283 H305 V388 H0 V283 H30 Z', 3.4) + wl('M65 20 H280 M65 20 V125 M30 125 H118 M192 125 H280 M118 112 V127 M192 112 V127', 3.4) + wl('M280 168 H176 M134 168 H65 V283 M30 283 H144 M166 283 H280', 3.4));
  if (mr === 'l') h += `<path d="M28 70 H67 V86 H28 Z" style="fill:${HOL}"/>` + wl('M30 70 H65 M30 86 H65', 2.4); else h += gapV(280, 78, 16);
  h += gapV(bc === 'l' ? 30 : 280, 146, 16) + gapV(280, 232, 24) + gapV(0, 354, 16) + `<path d="M32 283 H63" style="stroke:${HOL};stroke-width:6"/>`;
  h += PART('bk_choke', `<path d="M31 240 L44 252 L31 264 Z M64 240 L51 252 L64 264 Z" style="fill:${WALL}"/>`) + `<path d="M176 160 L168 168 L176 176 Z M134 160 L142 168 L134 176 Z M144 275 L151 283 L144 291 Z M166 275 L159 283 L166 291 Z" style="fill:${WALL}"/>`;
  h += `<g id="${id}s2"></g><g id="${id}s1"></g>` + PART('bk_dia', `<path id="${id}d" style="fill:none;stroke:#7fb4ff;stroke-width:4.4"/>`);
  h += `<g id="${id}st">` + PART('bk_exv', gfx('M152 224 H158 V318 H152 Z', 'url(#bkgH)') + `<path d="M141 117 H147 V218 H184 V225 H141 Z M163 117 H169 V200 H184 V207 H163 Z" class="blk" style="fill:#9aa2a9;stroke:${WALL};stroke-width:1.2"/><circle cx="155" cy="320" r="12" style="fill:#d3d9de;stroke:#0b0d0f;stroke-width:2"/>`) + '</g>';
  h += `<g id="${id}sv">` + PART('bk_supv', gfx('M112 86 H142 V68 H168 V86 H198 V116 H112 Z', 'url(#bkgH)', { s: YEL, w: 2 })) + `</g><g id="${id}fo"></g>`;
  return grp(x, y, k, h);
}
function rv3Paint(s, id, st, P) { // P = [공급, 제동통, 상부실, 제어]
  const y = ease(s, id + 'y', { up: -13, lap: 0, down: 12 }[st], 24), sv = Math.min(0, y), d = dia(0, 305, 326, y, 13, 155, -1);
  setT(s, id + 'st', `translate(0 ${y.toFixed(1)})`); setT(s, id + 'sv', `translate(0 ${sv.toFixed(1)})`); setD(s, id + 'd', d); setD(s, id + 'u', d + ' V283 H0 Z'); setD(s, id + 'c', d + ' V388 H0 Z');
  setH(s, id + 's1', coilV(124, 186, 22, 85 + sv, 4, 5)); setH(s, id + 's2', coilV(108, 202, 286, 322 + y * 0.7, 3, 4.5));
  chmP(s, id + 'm', P[0], 10); chmP(s, id + 'b', P[1], 4); chmP(s, id + 'u', P[2], 4); chmP(s, id + 'c', P[3], 4);
  setH(s, id + 'fo', (P[3] > 0.1 ? fatArrow(235, 384, 235, 384 - 14 - 8 * P[3], 11, C.CP) : '') + (P[2] > 0.1 ? fatArrow(75, 290, 75, 290 + 8 + 7 * P[2], 9, C.BC) : ''));
}
function rv3Flow(x, y, k, o, e, n) {
  const L = XF(x, y, k), mr = RVP.mr[o.mr || 'r'], bc = RVP.bc[o.bc || 'l'], bl = (o.bc || 'l') === 'l', px = bl ? 128 : 182, B = (nd, cx, cy, w, h, ref) => nd ? [{ n: nd, box: [...L(cx, cy), w * k, h * k], noDraw: true, ref, dens: 220 * k }] : [];
  return { L, pipes: [
    { pts: [L(...mr), L(bl ? 106 : 205, 88), L(bl ? 106 : 205, 118), L(px, 122), L(px, 130)], c: 'MR', e: [[e.sup, 1]], w: 9 * k, invis: true },
    { pts: [L(px, 130), L(px, 144), L(...bc)], c: 'BC', e: [[e.sup, 1]], w: 12 * k, invis: true },
    { pts: [L(...bc), L(px, 146), L(px + (bl ? 4 : -4), 124), L(155, 124), L(155, 208), L(184, 213), L(...RVP.ex)], c: 'BC', e: [[e.ex, 1]], w: 10 * k, invis: true },
    ...(e.ck ? [{ pts: [L(47, 150), L(47, 290), L(70, 304)], c: 'BC', n: n.bc, e: [[e.ck, 1]], ref: 4, w: 8 * k, invis: true }] : [])],
    tanks: [...B(n.mr, 238, 72, 70, 90, 10), ...B(n.mr, 88, 72, 40, 90, 10), ...B(n.bc, 90, 147, 90, 32, 4), ...B(n.bc, 226, 147, 90, 32, 4), ...B(n.up, 60, 302, 90, 26, 4), ...B(n.up, 250, 302, 90, 26, 4), ...B(n.ctl, 80, 362, 140, 38, 4), ...B(n.ctl, 230, 362, 130, 38, 4)] };
}

/* 복식(이중)역지밸브 (그림 6-44): 고무밸브가 압력이 낮은 쪽으로 밀려 그쪽 시트를 막음. 중심 (x,y), 가로 ±60, 나가는 곳 (0,34) */
const dcvSvg = (id, x, y, k, cl = 'CP', cr = 'SR') => grp(x, y, k, PART('bk_dchk', gfx('M-60 -14 H-42 L-36 -24 H36 L42 -14 H60 V14 H42 L36 24 H12 V36 H-12 V24 H-36 L-42 14 H-60 Z', HOL, { s: WALL, w: 2.4 }) + gapV(-60, 0, 22) + gapV(60, 0, 22) + `<path d="M-10 36 H10" style="stroke:${HOL};stroke-width:6"/>` + chm(id + 'l', 'M-60 -12 H-42 L-36 -22 H-6 V22 H-36 L-42 12 H-60 Z', cl) + chm(id + 'r', 'M60 -12 H42 L36 -22 H6 V22 H36 L42 12 H60 Z', cr) + `<rect id="${id}v" x="-6" y="-22" width="12" height="44" rx="2" class="blk" style="fill:#9aa2a9;stroke:${YEL};stroke-width:1.6"/>`));
const dcvPaint = (s, id, Pl, Pr, ref = 5) => { const m = s.m, k = id + 't'; if (Pl > Pr + 0.05) m[k] = 28; else if (Pr > Pl + 0.05) m[k] = -28; const x = ease(s, id + 'x', m[k] ?? -28, 120); setT(s, id + 'v', `translate(${x.toFixed(1)} 0)`); chmP(s, id + 'l', Pl, ref); chmP(s, id + 'r', Pr, ref); };

/* 비상제동밸브 EBV (그림 6-42 · 6-43): 여자 → 밸브가 아래 시트를 막고 배기구 열림(완해), 무여자 → 스프링이 올려 응하중밸브 공기 통과(제동). 안쪽 100 × 124 */
function ebvSvg(id, x, y, k) {
  let h = `<rect x="0" y="0" width="100" height="124" style="fill:${HOL}"/>` + chm(id + 'u', 'M0 36 H100 V78 H0 Z', 'SR') + chm(id + 'l', 'M0 78 H100 V124 H0 Z', 'SR') + wl('M0 0 H100 V124 H0 Z M0 36 H36 V42 M100 36 H64 V42 M0 78 H36 V72 M100 78 H64 V72', 3) + `<path d="M40 0 H60" style="stroke:${HOL};stroke-width:6"/>` + wl('M38 0 V-9 M62 0 V-9', 2.4) + gapV(0, 57, 13) + gapV(100, 100, 13) + `<g id="${id}s"></g><g id="${id}g"><path d="M50 -80 V44" style="stroke:#d3d9de;stroke-width:4"/>` + ball(50, 55, 15.5, { s: WALL }) + '</g>';
  return PART('bk_ebv', grp(x, y, k, h + coilZ(id, 50, -1)));
}
const ebvPaint = (s, id, on, Pd, Pv) => { const y = ease(s, id + 'y', on ? 5 : 0, 40); setT(s, id + 'g', `translate(0 ${y.toFixed(1)})`); setH(s, id + 's', coilV(40, 60, 71 + y, 122, 4, 3.4)); coilZP(s, id, on); chmP(s, id + 'u', Pd, 5); chmP(s, id + 'l', Pv, 5); };

/* 보안제동전자밸브 ScBV (그림 6-56 · 6-57): 밸브 2개가 한 막대에. 여자 → 아래 밸브 열림 · 위(배기) 막힘. 안쪽 110 × 150 */
function sbvSvg(id, x, y, k) {
  let h = `<rect x="0" y="0" width="110" height="150" style="fill:${HOL}"/>` + chm(id + 'u', 'M0 46 H110 V88 H0 Z', 'BC') + chm(id + 'l', 'M0 88 H110 V150 H0 Z', 'SB') + wl('M0 0 H110 V150 H0 Z M0 46 H42 M68 46 H110 M0 88 H42 M68 88 H110', 3) + `<path d="M45 0 H65" style="stroke:${HOL};stroke-width:6"/>` + gapV(0, 24, 13) + gapV(110, 66, 13) + gapV(0, 125, 13) + `<g id="${id}s"></g><g id="${id}g"><path d="M55 -80 V96" style="stroke:#d3d9de;stroke-width:4"/><path d="M36 14 H74 L62 33 H48 Z M36 108 H74 L62 89 H48 Z" class="blk" style="fill:url(#bkgH);stroke:${WALL};stroke-width:1.6"/><path d="M44 113 H66 M55 108 V113" style="stroke:#d3d9de;stroke-width:3"/></g>`;
  return PART('bk_scbv', grp(x, y, k, h + coilZ(id, 55)));
}
const sbvPaint = (s, id, on, Pm, Pl) => { const y = ease(s, id + 'y', on ? 14 : 0, 60); setT(s, id + 'g', `translate(0 ${y.toFixed(1)})`); setH(s, id + 's', coilV(46, 64, 115 + y, 148, 3, 3.2)); coilZP(s, id, on); chmP(s, id + 'u', Pm, 5); chmP(s, id + 'l', Pl, 5); };

/* 압력조정밸브 PRV (그림 6-50 ~ 6-52): 조정스프링이 막판을 밀어 공급밸브를 열고, 2차 압력이 오르면 막판이 내려가 닫힘. 안쪽 130 × 196, 들어옴 왼쪽 (22,44) · 나감 오른쪽 (130,74) */
function prvSvg(id, x, y, k) {
  let h = `<path d="M22 0 H108 V58 H130 V172 H0 V58 H22 Z" style="fill:${HOL}"/>` + chm(id + 'm', 'M22 0 H108 V58 H22 Z', 'SB') + chm(id + 'b', '', 'BC') + wl('M22 0 H108 V58 H130 V172 H76 M54 172 H0 V58 H22 V0 M22 58 H48 V50 M108 58 H82 V50', 3) + gapV(22, 44, 13) + gapV(130, 74, 13) + gapV(130, 146, 13) + wl('M0 90 H54 M76 90 H98 M106 90 H130', 2) + wl('M65 160 V194 M46 194 H84', 4) + wl('M36 160 H94', 3);
  h += `<g id="${id}s1"></g><g id="${id}s2"></g><path id="${id}d" style="fill:none;stroke:#7fb4ff;stroke-width:3.6"/><g id="${id}st"><path d="M58 52 H63 V142 H58 Z M67 52 H72 V142 H67 Z" style="fill:#9aa2a9;stroke:${WALL};stroke-width:1"/></g><g id="${id}sv">${gfx('M42 34 H54 V24 H76 V34 H88 V51 H42 Z', 'url(#bkgH)', { s: YEL, w: 1.8 })}</g>`;
  return PART('bk_prv', grp(x, y, k, h));
}
const prvPaint = (s, id, open, P1, P2) => { const y = ease(s, id + 'y', open ? -9 : 0, 30), d = dia(0, 130, 118, y, 6, 65); setT(s, id + 'st', `translate(0 ${y.toFixed(1)})`); setT(s, id + 'sv', `translate(0 ${y.toFixed(1)})`); setD(s, id + 'd', d); setD(s, id + 'b', d + ' V58 H0 Z'); setH(s, id + 's1', coilV(48, 82, 2, 33 + y, 3, 3.2)); setH(s, id + 's2', coilV(44, 86, 123 + y, 158, 3, 3.4)); chmP(s, id + 'm', P1, 10); chmP(s, id + 'b', P2, 5); };

/* 전공변환밸브 EPV (그림 6-36 ~ 6-38): 코일 전류만큼 플런저가 막판을 밀어 올림. 안쪽 150 × 162 + 아래 코일. 공급공기 왼쪽 (35,47) · 제어공기 오른쪽 (150,80) · 배기 오른쪽 (150,130) */
function epvSvg(id, x, y, k) {
  let h = `<path d="M55 0 H95 V32 H112 V62 H150 V162 H0 V62 H35 V32 H55 Z" style="fill:${HOL}"/>` + chm(id + 'm', 'M35 32 H112 V62 H35 Z', 'MR') + chm(id + 'c', '', 'CP') + wl('M35 62 V32 H55 V0 H95 V32 H112 V62 H150 V162 H0 V62 H35 M35 62 H58 V56 M112 62 H92 V56', 3) + gapV(35, 47, 12) + gapV(150, 80, 12) + gapV(150, 130, 12);
  h += `<g id="${id}s1"></g><path id="${id}d" style="fill:none;stroke:#7fb4ff;stroke-width:3.6"/><g id="${id}pl"><path d="M34 106 L75 158 L116 106 M75 158 V232" style="fill:none;stroke:#d3d9de;stroke-width:3.4;stroke-linejoin:round"/><path d="M68 58 H73 V138 H68 Z M77 58 H82 V138 H77 Z" style="fill:#9aa2a9;stroke:${WALL};stroke-width:1"/></g><g id="${id}sv">${gfx('M56 24 L64 14 H86 L94 24 V57 H56 Z', 'url(#bkgH)', { s: YEL, w: 1.8 })}<path d="M75 14 V57" style="stroke:#0b0d0f;stroke-width:3"/></g>`;
  h += `<g transform="translate(0 246)">${coilZ(id, 75, -1)}</g>`;
  return PART('bk_epv', grp(x, y, k, h));
}
const epvPaint = (s, id, st, P1, P2, on) => { const y = ease(s, id + 'y', { up: -9, lap: 0, down: 9 }[st], 30), sv = Math.min(0, y), d = dia(0, 150, 104, y, 7, 75); setT(s, id + 'pl', `translate(0 ${y.toFixed(1)})`); setT(s, id + 'sv', `translate(0 ${sv.toFixed(1)})`); setD(s, id + 'd', d); setD(s, id + 'c', d + ' V62 H0 Z'); setH(s, id + 's1', coilV(66, 84, 1, 13 + sv, 2, 2.6)); coilZP(s, id, on); chmP(s, id + 'm', P1, 10); chmP(s, id + 'c', P2, 4); };

/* ===== 그림 6-1 답면 제동 장치 =====
   교재 그림의 치수를 그대로 따라 그림 (안쪽 좌표 = 교재 그림 픽셀, W() = 화면 좌표) */
{
  const K = 0.71, OX = 190, OY = 50, W = (x, y) => [OX + (x - 40) * K, OY + (y - 40) * K];
  const WX = -567, WY = 573, WR = 810, TH = 56;            // 차륜 (교재 원호에서 구함)
  const TANA = 0.3, GAP = 22, DY = GAP / TANA;             // 쐐기 기울기 · 제륜자 틈 · 피스톤 행정
  const BY = 567, FR = 38, FX = 741, RX = 843, RR = 35;    // 전면(밀착 때) · 후부 베어링
  const EX0 = FX + GAP + FR * Math.hypot(1, TANA);         // 완해 때 쐐기 빗면의 x (y = BY)
  const ex = y => EX0 + TANA * (y - BY);
  const Z = 1.9, ZX = 1340 - 765 * Z, ZY = 268 - 535 * Z;  // 쐐기 확대 창
  const wp = (a, r) => `${(WX + Math.cos(a) * r).toFixed(1)} ${(WY + Math.sin(a) * r).toFixed(1)}`;
  const wedge = `M628 370 H856 L848 392 Q838 410 808 414 V582 H${ex(582).toFixed(1)} L${ex(424).toFixed(1)} 424 Q748 402 722 398 Z`;
  const [px, py0] = W(855, 176), [, py1] = W(855, 338);
  FIG['61'] = {
    title: '그림 6-1 답면 제동 장치 (옆에서 자른 단면)',
    legend: [['BC', '제동통 공기 (압축공기)'], ['EX', '대기로 배기']],
    nodes: { BC: { v: 0.8, p0: 0, c: 'BC', max: 4 } },
    edges: [{ id: 'sup', a: 'SRC', b: 'BC', g: 0.45, src: 3.5 }, { id: 'ex', a: 'BC', b: 'ATM', g: 0.5 }],
    pipes: [{ pts: [[px, py0], [px, py1]], c: 'BC', n: 'BC', e: [['sup', 1], ['ex', -1]], w: 18, ref: 4, invis: true }],
    tanks: [{ n: 'BC', c: 'BC', box: s => { const a = W(579, 334), b = W(878, 357 + (s.m.dy || 0)); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0] - a[0], b[1] - a[1]]; }, dens: 110, ref: 4 }],
    puffs: [{ x: px, y: py0, a: -90, e: [['ex', 1]], c: 'BC', sp: 70 }],
    vals: [['BC', px + 26, 172, 'start']],
    gauge: [['BC', '제동통 압력']],
    start(s) { s.m = { dy: 0, dx: 0, v: 1, th: 0, heat: 0, f: 0 }; },
    setMode(s, m, first) { s.src.sup = m === 'half' ? 1.6 : 3.5; if (!first) logEv(s, m === 'rel' ? '완해: 제동통 공기 배기 → 피스톤 스프링 · 복귀스프링이 되돌림' : '제동: 압축공기 → 제동통 (피스톤 아래로)'); },
    ctl(s) { const b = s.mode !== 'rel'; s.op.sup = b && s.P.BC < s.src.sup; s.op.ex = !b || s.P.BC > s.src.sup + 0.05; },
    tick(s, dt) {
      const P = s.P.BC, m = s.m;
      const want = clamp((P - 0.35) / 0.65, 0, 1) * DY; // 피스톤 행정 (쐐기 아래로)
      m.dy += clamp(want - m.dy, -90 * dt, 90 * dt);
      m.dx = m.dy * TANA; // 전면베어링 · 슈홀더 링크 · 제륜자가 왼쪽으로 간 거리
      m.f = Math.max(0, P - 1.0);
      if (m.dy >= DY - 0.5 && m.f > 0) m.v = Math.max(0, m.v - m.f * 0.03 * dt); // 바퀴 감속
      m.th += m.v * 0.35 * dt; m.heat += ((m.f > 0 && m.v > 0.02 ? 1 : 0) - m.heat) * dt * 1.5;
    },
    svg() {
      let h = MDEF + `<defs><clipPath id="bk61cw"><rect x="20" y="40" width="260" height="905"/></clipPath><clipPath id="bk61cz"><rect x="1111" y="96" width="458" height="330"/></clipPath></defs>`;
      h += `<g transform="translate(${OX - 40 * K} ${OY - 40 * K}) scale(${K})">`;
      // 차륜 (테 단면이 도는 모습)
      h += PART('bk_wheel', `<g clip-path="url(#bk61cw)"><circle cx="${WX}" cy="${WY}" r="${WR}" class="wheel blk" style="fill:#7d858c;stroke:#eef1f3;stroke-width:4"/><g id="bk61w">${Array.from({ length: 60 }, (_, i) => { const a = i * Math.PI / 30; return `<path d="M${wp(a, WR - TH + 3)} L${wp(a, WR - 4)}" style="stroke:${i % 5 ? '#6a7278' : YEL};stroke-width:${i % 5 ? 3 : 5}"/>`; }).join('')}</g><circle cx="${WX}" cy="${WY}" r="${WR - TH}" style="fill:#0d1012;stroke:#eef1f3;stroke-width:4"/></g>`);
      // 고정 팔 (제동통 몸통 ↔ 매다는 축)
      h += gfx('M388 172 Q418 158 436 182 L508 296 L494 306 L432 210 L428 196 Q412 180 394 186 Z', 'url(#bkgX)') + `<path d="M508 300 L556 364" style="stroke:#a7b0b8;stroke-width:2"/>`;
      // 슈홀더 (축에 매달려 흔들림)
      h += `<g id="bk61h">` + PART('bk_holder', gfx('M300 50 Q340 56 366 92 L392 150 Q400 200 418 250 L458 372 L430 378 L428 312 L318 300 L284 170 Q280 110 292 62 Z', '#2b3136') + gfx('M388 182 L402 178 Q440 270 458 372 L434 378 Q424 270 388 182 Z', 'url(#bkgX)') + `<circle cx="316" cy="80" r="11" style="fill:#0b0d0f;stroke:#d3d9de;stroke-width:2"/>`) + '</g>';
      h += ball(336, 156, 49, { f: 'url(#bkgX)', s: '#eef1f3', w: 3 }) + ball(336, 156, 27, { f: '#0d1012', s: '#eef1f3', w: 3 }) + ball(336, 156, 17);
      // ── 왼쪽으로 움직이는 묶음 (교재 그림 = 제동 때 위치)
      h += `<g id="bk61m">`;
      h += PART('bk_link', gfx('M286 294 L428 308 L434 384 L486 508 L500 522 V604 L488 618 L402 786 L396 826 L304 832 L286 850 Q326 700 326 572 Q326 430 286 294 Z', 'url(#bkgH)') + ball(395, 342, 27) + ball(360, 743, 16) + `<circle cx="352" cy="797" r="4" style="fill:#0b0d0f"/>`);
      const shF = (a) => wp(a, WR), a0 = Math.asin((264 - WY) / WR), a1 = Math.asin((864 - WY) / WR), n0 = Math.asin((530 - WY) / WR), n1 = Math.asin((606 - WY) / WR);
      h += PART('bk_shoe', `<path id="bk61sh" class="shoe blk" d="M${shF(a0)} H262 Q282 264 287 290 Q328 430 328 572 Q328 700 284 856 L206 868 L${shF(a1)} A${WR} ${WR} 0 0 0 ${shF(n1)} Q292 600 304 566 Q292 534 ${shF(n0)} A${WR} ${WR} 0 0 0 ${shF(a0)} Z" style="fill:url(#bkgD);stroke:#ffa64d;stroke-width:3"/><path id="bk61ht" d="M${shF(a0)} A${WR} ${WR} 0 0 1 ${shF(n0)} M${shF(n1)} A${WR} ${WR} 0 0 1 ${shF(a1)}" style="fill:none;stroke:${RED};stroke-width:9;stroke-opacity:0"/>`);
      h += gfx('M328 518 H388 V602 H328 Z', 'url(#bkgV)') + gfx('M386 506 L462 512 Q498 520 498 563 Q498 606 462 614 L386 622 Z', 'url(#bkgV)') + ball(449, 563, 24, { s: '#eef1f3', w: 3 });
      h += gfx('M496 530 H506 V598 H496 Z', '#59616a') + gfx('M503 454 H531 V688 H503 Z', '#20252a') + Array.from({ length: 19 }, (_, i) => `<path d="M505 ${460 + i * 12} L529 ${466 + i * 12}" style="stroke:#8a939b;stroke-width:2.4"/>`).join('');
      h += PART('bk_rod1', gfx('M531 506 H702 V632 H531 Z', 'url(#bkgV)') + `<path d="M531 571 H702" style="stroke:#0b0d0f;stroke-width:2"/>`);
      h += gfx('M690 500 H742 V652 H700 L690 640 Z', 'url(#bkgC)', { s: '#efeccb' }) + PART('bk_fbear', ball(FX, BY, FR, { s: '#eef1f3', w: 3 }) + ball(FX, BY, 23) + `<circle cx="${FX}" cy="${BY}" r="4" style="fill:#0b0d0f"/>`);
      h += '</g>';
      h += PART('bk_rspr', `<g id="bk61rs"></g>`);
      // 후부베어링 (몸통에 고정)
      h += gfx('M846 496 H880 V636 H846 Z', 'url(#bkgC)', { s: '#efeccb' }) + PART('bk_rbear', ball(RX, BY, RR, { s: '#eef1f3', w: 3 }) + ball(RX, BY, 14));
      // 제동통 몸통 (단면 빗금)
      h += PART('bk_cyl1', `<rect x="578" y="334" width="302" height="162" style="fill:#0d1012"/><rect id="bk61air" x="578" y="334" width="302" height="23" style="fill:${C.BC};fill-opacity:.1"/><path d="M842 288 H868 V336 H842 Z" style="fill:${C.BC};fill-opacity:.12"/>` +
        gfx('M555 504 V336 Q555 316 575 316 H828 V288 H842 V334 H577 V504 Z', 'url(#bkgX)') + gfx('M868 288 H882 V316 Q897 318 897 336 V440 L902 706 H880 V668 Q858 632 836 668 V708 H712 L678 694 H626 V668 Q604 640 584 668 V706 H566 L555 684 V640 H612 L634 654 H678 V682 L714 696 H822 V656 L880 640 V334 H868 Z', 'url(#bkgX)') +
        gfx('M577 494 H600 V504 H577 Z', '#59616a') + gfx('M513 363 H555 V415 H513 Z', 'url(#bkgC)', { s: '#efeccb' }) + gfx('M915 443 H940 V660 H915 Z', 'url(#bkgC)', { s: '#efeccb' }) + gfx('M899 456 H915 V480 H899 Z M899 628 H915 V652 H899 Z', '#59616a') + gfx('M903 666 H940 V706 H903 Z M907 706 H936 V738 H907 Z M917 712 V738 M926 712 V738', '#2a3035'));
      h += PART('bk_pspr', `<g id="bk61ps"></g>`);
      // 피스톤 + 쐐기 (아래로)
      h += `<g id="bk61p">` + PART('bk_wedge', gfx(wedge, 'url(#bkgD)', { s: YEL, w: 2.4 })) + PART('bk_piston1', gfx('M579 357 H879 V371 H579 Z', '#8a939b') + gfx('M579 350 H588 V376 H579 Z M870 350 H879 V376 H870 Z', '#14181b')) + '</g>';
      h += `<g id="bk61fa"></g></g>`;
      // 압축공기 들어오는 관
      h += `<path d="M${px - 11} ${py0} V${W(0, 288)[1]} M${px + 11} ${py0} V${W(0, 288)[1]}" style="stroke:${C.BC};stroke-width:1.6"/>`;
      // 쐐기 확대 창
      h += `<rect x="1110" y="64" width="460" height="400" rx="10" style="fill:rgba(255,207,90,.03);stroke:${YEL};stroke-opacity:.6"/>` + T(1126, 86, '쐐기 확대 — 아래로 미는 힘이 옆으로 바뀌며 커져요', { a: 'start', st: `fill:${YEL}` });
      h += `<g clip-path="url(#bk61cz)"><g transform="translate(${ZX} ${ZY}) scale(${Z})"><g id="bk61m2">${gfx('M560 506 H702 V632 H560 Z', 'url(#bkgV)', { w: 1 })}${gfx('M690 500 H742 V652 H690 Z', 'url(#bkgC)', { w: 1 })}${ball(FX, BY, FR, { s: '#eef1f3' })}${ball(FX, BY, 23)}</g>${gfx('M846 496 H880 V636 H846 Z', 'url(#bkgC)', { w: 1 })}${gfx('M880 430 H920 V720 H880 Z', 'url(#bkgX)', { w: 1 })}${ball(RX, BY, RR, { s: '#eef1f3' })}${ball(RX, BY, 14)}<g id="bk61p2">${gfx(wedge, 'url(#bkgD)', { s: YEL, w: 1.6 })}</g><g id="bk61fz"></g></g></g>`;
      h += T(1126, 446, '빗면이 비스듬할수록 조금 움직이는 대신 힘이 세져요', { a: 'start', cls: 'bkS' });
      return h;
    },
    top() {
      const P = (x, y) => W(x, y).map(v => +v.toFixed(1));
      const L = (lx, ly, s, fx, fy, tx, ty, a) => { const f = P(fx, fy), t = P(tx, ty), l = P(lx, ly); return LEAD(l[0], l[1], s, f[0], f[1], t[0], t[1], a); };
      let h = '';
      const wl = P(70, 560); h += T(wl[0] - 6, wl[1], '차륜') ;
      h += L(180, 216, '슈홀더', 214, 210, 322, 250) + L(690, 236, '피스톤', 700, 246, 684, 360) + T(px, py0 - 12, '압축공기');
      h += L(1030, 412, '피스톤 스프링', 1024, 405, 864, 418, 'start') + L(1030, 520, '쐐기 (wedge)', 1024, 512, 790, 470, 'start') + L(1030, 668, '후부베어링', 1024, 660, 852, 585, 'start');
      h += L(560, 800, '복귀스프링', 566, 780, 622, 640) + L(780, 800, '전면베어링', 782, 780, 748, 590) + L(230, 925, '제륜자', 236, 905, 240, 850, 'start') + L(500, 912, '슈홀더 링크', 470, 890, 400, 715);
      h += L(1030, 330, '제동통 (피스톤 실린더)', 1024, 323, 890, 350, 'start');
      h += `<rect x="1110" y="480" width="460" height="190" rx="10" style="fill:rgba(255,255,255,.02);stroke:#3a3f45"/><text id="bk61st" x="1128" y="512" class="bkV" text-anchor="start" style="fill:${YEL}"></text><text id="bk61st2" x="1128" y="544" class="bkS" text-anchor="start"></text><text id="bk61st4" x="1128" y="570" class="bkS" text-anchor="start"></text><text id="bk61st3" x="1128" y="596" class="bkS" text-anchor="start"></text>`;
      h += T(1128, 632, '하늘색 화살표 = 공기가 피스톤을 미는 힘', { a: 'start', cls: 'bkS', st: `fill:${C.BC}` }) + T(1128, 654, '빨간 화살표 = 제륜자를 미는 힘', { a: 'start', cls: 'bkS', st: `fill:${RED}` });
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, dy = m.dy, tx = GAP - m.dx, P = s.P.BC, set = (id, v) => e[id] && e[id].setAttribute('transform', v), hot = m.heat;
      set('bk61p', `translate(0 ${dy.toFixed(2)})`); set('bk61p2', `translate(0 ${dy.toFixed(2)})`);
      set('bk61m', `translate(${tx.toFixed(2)} 0)`); set('bk61m2', `translate(${tx.toFixed(2)} 0)`);
      set('bk61h', `rotate(${(-tx / 186 * 57.3).toFixed(2)} 336 156)`);
      set('bk61w', `rotate(${(-m.th * 57.3 % 360).toFixed(3)} ${WX} ${WY})`);
      if (e.bk61air) { e.bk61air.setAttribute('height', (23 + dy).toFixed(1)); e.bk61air.style.fillOpacity = (0.05 + 0.4 * clamp(P / 4, 0, 1)).toFixed(3); }
      if (e.bk61ps) e.bk61ps.innerHTML = coilV(612, 862, 372 + dy, 495, 5, 4.5);
      if (e.bk61rs) e.bk61rs.innerHTML = coilH(601, 689 + tx, 499, 639, 5, 6);
      if (e.bk61ht) e.bk61ht.style.strokeOpacity = (hot * 0.9).toFixed(2);
      const wd = 12 + 5 * P;
      if (e.bk61fa) e.bk61fa.innerHTML = (P > 0.1 ? fatArrow(790, 384 + dy, 790, 384 + dy + 40 + 14 * P, wd * 0.8, C.BC) : '') + (m.f > 0 ? fatArrow(690 + tx, 570, 690 + tx - 60 - 24 * m.f, 570, 16 + 8 * m.f, RED) : '');
      if (e.bk61fz) e.bk61fz.innerHTML = (P > 0.1 ? fatArrow(786, 462, 786, 462 + 14 + 6 * P, 8, C.BC) : '') + (m.f > 0 ? fatArrow(FX + tx, BY, FX + tx - 30 - 20 * m.f, BY, 10 + 5 * m.f, RED) : '');
      const st = m.f > 0 && dy > DY - 1 ? '제동 중 — 제륜자가 차륜 답면을 누름' : dy > 0.5 ? (s.mode !== 'rel' ? '피스톤 · 쐐기 내려가는 중' : '완해 중 — 스프링이 되돌림') : '완해 — 제륜자가 차륜에서 떨어짐';
      const t = (id, v) => { if (e[id]) e[id].textContent = v; };
      t('bk61st', st);
      t('bk61st2', `피스톤 · 쐐기가 아래로 ${Math.round(dy)}  →  제륜자가 왼쪽으로 ${Math.round(m.dx)}`);
      t('bk61st4', `움직임은 ${(1 / TANA).toFixed(1)}분의 1, 힘은 약 ${(1 / TANA).toFixed(1)}배 (이 그림 치수 · 마찰 무시)`);
      t('bk61st3', m.v < 0.02 ? '차륜 정지' : `차륜 회전 ${Math.round(m.v * 100)}%`);
    },
  };
}

/* ===== 그림 6-2 디스크 제동 장치 ===== */
{
  const K = 0.81, OX = 160, OY = 56, W = (x, y) => [OX + (x - 148) * K, OY + (y - 75) * K];
  const PX = 505, QX = 252, HX = 607, A = PX - QX, Bl = HX - PX, GAP = 11; // 지지점 · 제동통 핀 · 제륜자 x (교재 그림 치수)
  const RT = A / Bl, YU = 229, YL = 443;
  FIG['62'] = {
    title: '그림 6-2 디스크 제동 장치 (위에서 본 그림 · 제동통은 속이 보이게 자름)',
    legend: [['BC', '제동통 공기 (압축공기)'], ['EX', '대기로 배기']],
    nodes: { BC: { v: 0.8, p0: 0, c: 'BC', max: 4 } },
    edges: [{ id: 'sup', a: 'SRC', b: 'BC', g: 0.45, src: 3.5 }, { id: 'ex', a: 'BC', b: 'ATM', g: 0.5 }],
    pipes: [{ pts: [[50, W(0, 285)[1]], [W(202, 0)[0], W(0, 285)[1]]], c: 'BC', n: 'BC', e: [['sup', 1], ['ex', -1]], w: 12, ref: 4 }],
    tanks: [{ n: 'BC', c: 'BC', box: s => { const x = (s.m.d || 0) * RT, a = W(207, 278 - x), b = W(299, 291 + x); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0] - a[0], b[1] - a[1]]; }, dens: 60, ref: 4 }],
    puffs: [{ x: 50, y: W(0, 285)[1], a: 180, e: [['ex', 1]], c: 'BC', sp: 70 }],
    vals: [['BC', 60, W(0, 285)[1] - 16, 'start']],
    gauge: [['BC', '제동통 압력']],
    start(s) { s.m = { d: 0, v: 1, ph: 0, heat: 0, f: 0 }; },
    setMode(s, m, first) { s.src.sup = m === 'half' ? 1.6 : 3.5; if (!first) logEv(s, m === 'rel' ? '완해: 제동통 공기 배기 → 제륜자가 디스크에서 떨어짐' : '제동: 압축공기 → 제동통 → 제동레버 → 제륜자가 디스크를 양쪽에서 잡음'); },
    ctl(s) { const b = s.mode !== 'rel'; s.op.sup = b && s.P.BC < s.src.sup; s.op.ex = !b || s.P.BC > s.src.sup + 0.05; },
    tick(s, dt) {
      const m = s.m, P = s.P.BC; const want = clamp((P - 0.3) / 0.6, 0, 1) * GAP;
      m.d += clamp(want - m.d, -14 * dt, 14 * dt); m.f = Math.max(0, P - 0.9);
      if (m.d >= GAP - 0.3 && m.f > 0) m.v = Math.max(0, m.v - m.f * 0.03 * dt);
      m.ph += m.v * 160 * dt; m.heat += ((m.f > 0 && m.v > 0.02 ? 1 : 0) - m.heat) * dt * 1.5;
    },
    svg() {
      const wheel = 'M420 568 Q392 570 396 588 Q400 603 418 607 L428 688 Q430 700 445 700 H1240 Q1254 700 1256 688 L1262 607 Q1280 602 1279 586 Q1277 570 1255 568 Z';
      const axT = 'M747 88 Q790 62 836 86 Q880 108 926 78 V512 H747 Z', axB = 'M747 700 H926 V738 H918 V826 Q880 812 850 838 Q810 862 763 834 V738 H747 Z', hub = 'M686 570 L698 524 Q702 512 716 512 H966 Q980 512 984 524 L994 570 Z';
      let h = MDEF + `<defs><clipPath id="bk62cd"><rect x="532" y="309" width="626" height="55"/></clipPath><clipPath id="bk62cw"><path d="${wheel}"/></clipPath><clipPath id="bk62ca"><path d="${axT} ${axB}"/></clipPath></defs>`;
      h += `<g transform="translate(${OX - 148 * K} ${OY - 75 * K}) scale(${K})">`;
      const streak = (id, x, w, y0, y1, n, op) => `<g id="${id}">${Array.from({ length: n }, (_, i) => `<path d="M${x + i * w} ${y0} V${y1}" style="stroke:#0b0d0f;stroke-opacity:${op};stroke-width:4"/>`).join('')}</g>`;
      h += PART('bk_axle', gfx(axT, 'url(#bkgH)') + gfx(axB, 'url(#bkgH)') + `<g clip-path="url(#bk62ca)">${streak('bk62a', 687, 60, 60, 860, 6, 0.28)}</g>` + gfx('M747 738 H926', 'none') + gfx(hub, 'url(#bkgH)'));
      h += PART('bk_wheel2', gfx(wheel, 'url(#bkgH)', { w: 2.4 }) + `<g clip-path="url(#bk62cw)">${streak('bk62w', 340, 60, 566, 702, 17, 0.28)}</g><path d="M418 607 H1262" style="stroke:#0b0d0f;stroke-width:2;stroke-dasharray:30 8"/>`);
      // 디스크: 마찰판 2장 + 사이 통풍구
      h += PART('bk_disk', `<rect x="530" y="306" width="630" height="61" class="blk" style="fill:#4f5a14;stroke:#e3ec9a;stroke-width:2"/><g clip-path="url(#bk62cd)"><g id="bk62v">${Array.from({ length: 34 }, (_, i) => `<rect x="${510 + i * 20}" y="311" width="11" height="51" rx="2" style="fill:#151808;stroke:#b9c65a;stroke-width:1"/>`).join('')}</g></g>` +
        [288, 365].map((y, i) => `<path id="bk62k${i}" class="disc blk" d="M532 ${y} H1156 Q1170 ${y} 1168 ${y + 10} Q1168 ${y + 20} 1156 ${y + 20} H532 Q520 ${y + 20} 521 ${y + 10} Q520 ${y} 532 ${y} Z" style="fill:url(#bkgG);stroke:#e3ec9a;stroke-width:2"/><path id="bk62h${i}" d="M535 ${y + 10} H1155" style="stroke:${RED};stroke-width:16;stroke-opacity:0;stroke-linecap:round"/>`).join(''));
      // 제동통 위쪽 묶음 (위 레버와 함께)
      const cr = 'url(#bkgC)', cs = { s: '#efeccb' };
      h += `<g id="bk62b">` + PART('bk_rod2', gfx('M242 304 H264 V372 H242 Z', 'url(#bkgH)')) + PART('bk_cyl2b', gfx('M148 370 H358 V458 H148 Z', '#2a3035') + gfx('M164 458 H196 V472 H164 Z M318 346 H336 V370 H318 Z', '#59616a')) + '</g>';
      h += `<g id="bk62c">` + PART('bk_cyl2', gfx('M235 107 H267 V125 H235 Z', '#59616a') + gfx('M200 138 Q200 125 212 125 H290 Q302 125 302 138 V172 H200 Z', 'url(#bkgH)') + Array.from({ length: 9 }, (_, i) => `<rect x="${i % 2 ? 192 : 186}" y="${172 + i * 10}" width="${i % 2 ? 118 : 130}" height="10" rx="5" class="blk" style="fill:url(#bkgH);stroke:#d3d9de;stroke-width:1.4"/>`).join('') +
        gfx('M226 125 H276 V262 H226 Z', '#20252a') + gfx('M195 262 H311 V368 H270 V356 H299 V278 H207 V356 H236 V368 H195 Z', 'url(#bkgX)') + `<rect x="207" y="278" width="92" height="78" style="fill:#0d1012"/><rect id="bk62air" x="207" y="278" width="92" height="13" style="fill:${C.BC};fill-opacity:.1"/>`) + '</g>';
      h += `<g id="bk62p">` + PART('bk_piston2', gfx('M242 300 H264 V400 H242 Z', 'url(#bkgH)') + gfx('M208 291 H298 V304 H208 Z', '#8a939b')) + '</g>';
      // 고정 틀 (지지점 두 개를 잇는 멍에) · 조정부
      h += PART('bk_fulcrum', gfx('M466 229 Q466 190 505 190 Q544 190 544 229 Q544 256 520 268 L508 284 V388 L520 404 Q544 416 544 443 Q544 482 505 482 Q466 482 466 443 V400 L480 380 V292 L466 272 Z', cr, cs) + gfx('M456 310 H482 V362 H456 Z', '#77744f', cs) + gfx('M412 272 H438 V300 H412 Z M417 262 H433 V272 H417 Z M412 375 H438 V396 H412 Z M408 396 H442 V403 H408 Z', '#59616a') + gfx('M391 299 H457 V375 H391 Z', 'url(#bkgD)'));
      // 제동레버 (위 · 아래) : 제동통 핀 ─ 지지점 ─ 제륜자 Head
      const lev = (id, f) => { const y = v => (f > 0 ? v : 672 - v); return `<g id="${id}">` + PART('bk_lever' + (f > 0 ? '' : '2'), gfx(`M252 ${y(211)} L466 ${y(192)} L600 ${y(182)} Q640 ${y(184)} 650 ${y(206)} L640 ${y(222)} L548 ${y(240)} Q530 ${y(268)} 500 ${y(270)} L262 ${y(271)} Q224 ${y(268)} 222 ${y(241)} Q224 ${y(214)} 252 ${y(211)} Z`, cr, cs) + ball(252, y(241), 28, { f: '#2a3035', s: '#eef1f3' }) + ball(252, y(241), 19) + ball(505, y(229), 32, { f: '#59616a', s: '#0b0d0f' }) + ball(505, y(229), 24, { s: YEL, w: 3 })) + '</g>'; };
      h += lev('bk62u', 1) + lev('bk62l', -1);
      // 제륜자 Head · 제륜자 (교재 그림 = 밀착 위치)
      const head = (id, f, k) => { const y = v => (f > 0 ? v : 673 - v), r = (x, a, w, b, fill, o) => gfx(`M${x} ${y(a)} H${x + w} V${y(b)} H${x} Z`, fill, o); return `<g id="${id}">` + PART('bk_head' + k, r(580, 204, 68, 228, '#6d757c') + ball(HX + 8, y(212), 17) + r(562, 190, 17, 244, 'url(#bkgD)') + r(646, 190, 17, 244, 'url(#bkgD)') + r(542, 200, 20, 232, '#59616a') + r(663, 194, 26, 242, '#59616a') + `<path d="M663 ${y(206)} H689 M663 ${y(218)} H689 M663 ${y(230)} H689" style="stroke:#d3d9de;stroke-width:1.6"/>` + r(541, 244, 132, 258, cr, cs)) + PART('bk_pad' + k, `<path id="${id}p" class="shoe blk" d="M543 ${y(258)} H671 V${y(288)} H543 Z" style="fill:url(#bkgD);stroke:#ffa64d;stroke-width:3"/>`) + '</g>'; };
      h += head('bk62uh', 1, '') + head('bk62lh', -1, '2');
      h += `<g id="bk62fa"></g></g>`;
      // 지레의 원리 창
      h += `<rect x="1190" y="64" width="380" height="300" rx="10" style="fill:rgba(255,207,90,.03);stroke:${YEL};stroke-opacity:.6"/>` + T(1206, 88, '지레의 원리 — 아래쪽 레버 하나만 보면', { a: 'start', st: `fill:${YEL}` });
      h += `<g id="bk62z"></g>`;
      return h;
    },
    top() {
      const P = (x, y) => W(x, y).map(v => +v.toFixed(1));
      const L = (lx, ly, s, fx, fy, tx, ty, a) => { const f = P(fx, fy), t = P(tx, ty), l = P(lx, ly); return LEAD(l[0], l[1], s, f[0], f[1], t[0], t[1], a); };
      let h = '';
      h += L(108, 150, '제동통', 140, 154, 196, 190) + L(396, 96, '제동레버', 402, 106, 430, 215) + L(622, 96, '제륜자 Head', 636, 106, 612, 248);
      h += L(985, 170, '차축 (윤축)', 978, 164, 850, 164, 'start') + L(985, 250, '제륜자 (brake pad)', 978, 244, 655, 272, 'start') + L(1200, 318, '통풍구', 1194, 312, 1090, 336, 'start') + L(1012, 440, '디스크 (Disk)', 1040, 424, 985, 376, 'start');
      const g = P(300, 548), a = P(312, 528), b = P(492, 240), c = P(340, 528), d = P(496, 450);
      h += `<path d="M${a} L${b} M${c} L${d}" style="stroke:#c9d0d6;stroke-opacity:.75;stroke-width:1.1"/><circle cx="${b[0]}" cy="${b[1]}" r="2.6" style="fill:#fff"/><circle cx="${d[0]}" cy="${d[1]}" r="2.6" style="fill:#fff"/>` + T(g[0], g[1], '지지점');
      h += L(608, 750, '차륜', 612, 732, 642, 650);
      h += `<rect x="1190" y="380" width="380" height="180" rx="10" style="fill:rgba(255,255,255,.02);stroke:#3a3f45"/><text id="bk62st" x="1206" y="410" class="bkV" text-anchor="start" style="fill:${YEL}"></text><text id="bk62st2" x="1206" y="440" class="bkS" text-anchor="start"></text><text id="bk62st3" x="1206" y="464" class="bkS" text-anchor="start"></text>`;
      h += T(1206, 500, '하늘색 화살표 = 제동통이 레버 끝을 미는 힘', { a: 'start', cls: 'bkS', st: `fill:${C.BC}` }) + T(1206, 522, '빨간 화살표 = 제륜자가 디스크를 누르는 힘', { a: 'start', cls: 'bkS', st: `fill:${RED}` }) + T(1206, 544, '위 · 아래 레버가 똑같이 움직여 양쪽에서 잡아요', { a: 'start', cls: 'bkS' });
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, P = s.P.BC, tq = Math.atan((m.d - GAP) / Bl) * 57.3, x = m.d * RT, off = GAP - m.d, set = (id, v) => e[id] && e[id].setAttribute('transform', v);
      // 레버: 교재 그림(밀착)이 0°, 완해일수록 반대로 돌아 있음 → 제동통 쪽은 GAP·RT 만큼 오므라듦
      set('bk62u', `rotate(${tq.toFixed(3)} ${PX} ${YU})`); set('bk62l', `rotate(${(-tq).toFixed(3)} ${PX} ${YL})`);
      set('bk62uh', `translate(0 ${(-off).toFixed(2)})`); set('bk62lh', `translate(0 ${off.toFixed(2)})`);
      const u = -x, d = x; set('bk62c', `translate(0 ${u.toFixed(2)})`); set('bk62b', `translate(0 ${d.toFixed(2)})`); set('bk62p', `translate(0 ${d.toFixed(2)})`);
      if (e.bk62air) { e.bk62air.setAttribute('height', (13 + 2 * x).toFixed(1)); e.bk62air.style.fillOpacity = (0.05 + 0.4 * clamp(P / 4, 0, 1)).toFixed(3); }
      set('bk62v', `translate(${(m.ph % 20).toFixed(2)} 0)`); set('bk62w', `translate(${(m.ph * 1.6 % 60).toFixed(2)} 0)`); set('bk62a', `translate(${(m.ph * 0.4 % 60).toFixed(2)} 0)`);
      [0, 1].forEach(i => { if (e['bk62h' + i]) e['bk62h' + i].style.strokeOpacity = (m.heat * 0.45).toFixed(2); });
      if (e.bk62fa) {
        let h = '';
        if (P > 0.1) { const L = 26 + 9 * P; h += fatArrow(QX, 241 - 34 + GAP * RT - x, QX, 241 - 34 + GAP * RT - x - L, 13, C.BC) + fatArrow(QX, 431 + 34 - GAP * RT + x, QX, 431 + 34 - GAP * RT + x + L, 13, C.BC); }
        if (m.f > 0) { const L = 40 + 14 * m.f, w = 22 + 5 * m.f; h += fatArrow(HX, 186 - L, HX, 186, w, RED) + fatArrow(HX, 487 + L, HX, 487, w, RED); }
        e.bk62fa.innerHTML = h;
      }
      if (e.bk62z) { // 지레 그림: 오른쪽이 제륜자
        const x0 = 1232, sc = 0.84, xp = x0 + A * sc, xh = xp + Bl * sc, y0 = 232, a = (m.d - GAP / 2) * 1.6, yq = y0 + a * RT * 0.75, yh = y0 - a * 0.75;
        let h = `<path d="M${x0} ${yq.toFixed(1)} L${xp} ${y0} L${xh} ${yh.toFixed(1)}" style="fill:none;stroke:#c9c594;stroke-width:14;stroke-linecap:round;stroke-linejoin:round"/><path d="M${xp} ${y0 + 9} l-16 28 h32 Z" style="fill:#2a3035;stroke:${YEL};stroke-width:2"/>` + ball(xp, y0, 9, { s: YEL }) + ball(x0, yq.toFixed(1), 7) + ball(xh, yh.toFixed(1), 7);
        if (P > 0.1) h += fatArrow(x0, yq - 24 - 11 * P, x0, yq - 10, 9, C.BC);
        if (m.f > 0) h += fatArrow(xh, yh - 10, xh, yh - 30 - 17 * m.f, 9 * RT, RED);
        h += `<path d="M${x0} 296 H${xp - 2} M${xp + 2} 296 H${xh} M${x0} 290 V302 M${xp} 290 V302 M${xh} 290 V302" style="stroke:#8a939b;stroke-width:1.4"/>` + T((x0 + xp) / 2, 316, `제동통 ~ 지지점 ${A}`, { cls: 'bkS' }) + T((xp + xh) / 2, 316, `~ 제륜자 ${Bl}`, { cls: 'bkS' }) + T(1206, 346, `${A} ÷ ${Bl} ≈ ${RT.toFixed(1)}배로 증폭 (이 그림 치수 기준)`, { a: 'start', cls: 'bkS', st: `fill:${RED}` }) + T(x0, 118, '제동통 힘', { cls: 'bkS', st: `fill:${C.BC}` }) + T(xh, 118, '제륜자', { cls: 'bkS', st: `fill:${RED}` }) + T(xp, 194, '지지점', { cls: 'bkS' });
        e.bk62z.innerHTML = h;
      }
      const t = (id, v) => { if (e[id]) e[id].textContent = v; };
      t('bk62st', m.f > 0 && m.d >= GAP - 0.3 ? '제동 중 — 디스크를 양쪽에서 잡음' : m.d > 0.3 ? (s.mode !== 'rel' ? '제동레버가 움직이는 중' : '완해 중') : '완해 — 제륜자가 떨어짐');
      t('bk62st2', `제동통 쪽 끝 ${Math.round(x)} 이동  →  제륜자 ${Math.round(m.d)} 이동`);
      t('bk62st3', m.v < 0.02 ? '차축 정지' : `차축 회전 ${Math.round(m.v * 100)}%`);
    },
  };
}

/* ===== 그림 6-8 · 6-9 자동공기 제동 (완해 · 제동 · 유지) =====
   제어밸브는 교재 그림 구조 그대로: 위에서부터 보조공기 칸 · 공급밸브 · 제동통 칸 · 배기 칸(작용밸브) · 작은막판 · 제동관 칸 · 큰막판 · 제어공기 칸 */
{
  const AX = 570, YB = 240, YA = 300, YC = 350, YE = 412, YCR = 655, YBC = 530, WCX = 1218, CV = cv3Flow(380, 276, 1, '', 'sup', 'cvex');
  FIG['69'] = {
    title: '그림 6-8 · 6-9 자동공기 제동 — 완해 · 제동 · 유지',
    tx: 250,
    legend: [['MR', '주공기'], ['BP', '제동관'], ['AR', '보조공기통'], ['CR', '제어공기통'], ['BC', '제동통'], ['EX', '배기']],
    nodes: { MR: { v: 30, p0: 9, c: 'MR', max: 10 }, BP: { v: 6, p0: 5, c: 'BP', max: 6 }, AR: { v: 6, p0: 5, c: 'AR', max: 6 }, CR: { v: 3, p0: 5, c: 'CR', max: 6 }, BC: { v: 2.5, p0: 0, c: 'BC', max: 6 } },
    edges: [
      { id: 'comp', a: 'SRC', b: 'MR', g: 2.5, src: 9.6 },
      { id: 'feed', a: 'MR', b: 'BP', g: 2.0, set: 5.0 },
      { id: 'bvex', a: 'BP', b: 'ATM', g: 0.32 },
      { id: 'chkAR', a: 'BP', b: 'AR', g: 1.2, chk: true },
      { id: 'chkCR', a: 'BP', b: 'CR', g: 0.6, chk: true },
      { id: 'sup', a: 'AR', b: 'BC', g: 0.8 },
      { id: 'cvex', a: 'BC', b: 'ATM', g: 0.6 },
      { id: 'burst', a: 'BP', b: 'ATM', g: 2.4 },
    ],
    pipes: [
      { pts: [[880, 190], [770, 190]], c: 'MR', n: 'MR', e: [['comp', 1]], ref: 10 },
      { pts: [[510, 190], [332, 190]], c: 'MR', n: 'MR', e: [['feed', 1]], ref: 10 },
      { pts: [[290, 190], [188, 190], [188, 174]], c: 'BP', n: 'BP', e: [['feed', 1]], ref: 6 },
      ...bvFlow(155, 172, 1, '', 'BP', 'BP', [['feed', 1]], [['bvex', 1]]),
      { pts: [[122, 174], [122, 200]], c: 'BP', e: [['bvex', 1]] },
      { pts: [[155, 174], [155, YB]], c: 'BP', n: 'BP', e: [['feed', 1], ['bvex', -1]], ref: 6 },
      { pts: [[155, YB], [60, YB]], c: 'BP', n: 'BP', ref: 6 },
      { pts: [[155, YB], [1290, YB]], c: 'BP', n: 'BP', e: [['chkAR', 1], ['burst', 1]], ref: 6 },
      { pts: [[1290, YB], [1510, YB]], c: 'BP', n: 'BP', e: [['burst', 1]], ref: 6 },
      { pts: [[90, YB], [90, YCR], [330, YCR], [386, YCR]], c: 'BP', n: 'BP', e: [['chkCR', 1]], ref: 6 },
      { pts: [[320, YCR], [320, 548], [380, 548]], c: 'BP', n: 'BP', ref: 6 },
      { pts: [[414, YCR], [775, YCR]], c: 'CR', n: 'CR', e: [['chkCR', 1]], ref: 6 },
      { pts: [[AX, YCR], [AX, 624]], c: 'CR', n: 'CR', ref: 6 },
      { pts: [[1290, YB], [1290, YA], [1234, YA]], c: 'BP', n: 'BP', e: [['chkAR', 1]], ref: 6 },
      { pts: [[1206, YA], [1150, YA]], c: 'AR', n: 'AR', e: [['chkAR', 1]], ref: 6 },
      { pts: [[890, YA], [702, YA]], c: 'AR', n: 'AR', e: [['sup', 1]], ref: 6 },
      { pts: [[702, YC], [830, YC], [830, YBC], [880, YBC]], c: 'BC', n: 'BC', e: [['sup', 1], ['cvex', -1]], ref: 6 },
      ...CV.pipes,
    ],
    tanks: [
      { n: 'MR', box: [640, 190, 260, 72], part: 'bk_mr', ref: 10 },
      { n: 'AR', box: [1020, YA, 260, 64], part: 'bk_ar', ref: 6 },
      { n: 'CR', box: [865, YCR, 180, 42], part: 'bk_cr', ref: 6 },
      ...CV.tanks, bc3Tank('BC', 1, 880, 482, 1),
    ],
    puffs: [{ x: 122, y: 202, a: 90, e: [['bvex', 1]], c: 'BP', sp: 60 }, { x: 754, y: YE, a: 0, e: [['cvex', 1]], c: 'BC' }, { x: 1510, y: YB, a: 0, e: [['burst', 1]], c: 'BP', sp: 70 }],
    vals: [['MR', 640, 210], ['BP', 1130, YB - 12], ['AR', 1020, YA + 20], ['CR', 962, YCR + 5, 'start'], ['BC', 945, 616]],
    gauge: [['MR', '주공기통'], ['BP', '제동관'], ['AR', '보조공기통'], ['CR', '제어공기통'], ['BC', '제동통']],
    start(s, m) {
      s.m = { cv: 'down', h: 0, hnd: 'rel' };
      if (m === 'chg') { s.P.BP = 0; s.P.AR = 0; s.P.CR = 0; s.P.BC = 0; }
      if (m === 'brk' || m === 'lap') { /* 완해 상태에서 출발 */ }
    },
    setMode(s, m, first) {
      s.m.lapArm = false;
      if (m === 'lap') { s.m.lapArm = s.P.BP > 4.6; s.m.lapTo = s.P.BP - 0.8; }
      if (!first) logEv(s, { chg: '처음 충기: 주공기 → 압력조정밸브(5㎏/㎠) → 제동관 → 보조 · 제어공기통', rel: '제동밸브 완해 위치 → 제동관에 공기 공급', brk: '제동밸브 제동 위치 → 제동관 공기를 대기로 배기', lap: s.m.lapArm ? '먼저 조금 제동(감압) → 그다음 유지 위치' : '제동밸브 유지(중립) 위치 → 제동관 압력 그대로', burst: '제동관 파열 · 열차 분리 → 제동관 공기가 빠짐 (Fail Safe)' }[m]);
    },
    ctl(s) {
      const m = s.mode, P = s.P, mm = s.m;
      let hnd = m === 'brk' ? 'brk' : m === 'lap' ? 'lap' : 'rel';
      if (m === 'lap' && mm.lapArm) { if (P.BP > mm.lapTo) hnd = 'brk'; else { mm.lapArm = false; logEv(s, '제동관 감압 끝 → 유지 위치'); } }
      mm.hnd = hnd;
      if (P.MR < 8) mm.comp = true; if (P.MR > 9.0) mm.comp = false;
      s.op.comp = !!mm.comp; s.op.feed = hnd === 'rel'; s.op.bvex = hnd === 'brk'; s.op.burst = m === 'burst';
      s.op.chkAR = s.op.chkCR = true;
      const prev = mm.cv; mm.cv = cvState(s, '', mm.cv, P.CR, P.BP, P.BC, LOCK[hnd === 'brk' ? 'brk' : m]);
      if (prev !== mm.cv) logEv(s, { up: '삼동변 → 제동 위치: 공급밸브 열림 (보조공기통 → 제동통)', down: '삼동변 → 완해 위치: 작용밸브 열림 (제동통 → 배기)', lap: '삼동변 → 유지 위치: 공급 · 배기 모두 닫힘' }[mm.cv]);
      s.op.sup = mm.cv === 'up' && s.thr.cv; s.op.cvex = mm.cv === 'down' && s.thr.cv;
    },
    tick(s, dt) { handleTick(s, dt); brakeTick(s, dt, 1, s.P.BC); },
    svg() {
      return MDEF + bvSvg('bk69b', 155, 172, 1, 'BP', 'BP') + rvBox(290, 170) + cmSvg('bk69cf', 880, 152) + bc3Svg('bk69y', 880, 482, 1);
    },
    mid() { return cv3Svg('bk69c', 380, 276, 1) + PART('bk_chk', chk(1220, YA, 180, 1.25) + chk(400, YCR, 0, 1.25)); },
    top() {
      let h = bvTop('bk69b', 155, 172, 1);
      h += T(226, 130, '제동밸브', { a: 'start' }) + T(106, 206, '배기', { a: 'end', cls: 'bkS' }) + T(311, 160, '압력조정밸브') + T(311, 227, '5㎏/㎠로 낮춤', { cls: 'bkS', st: `fill:${C.BP}` }) + T(640, 184, '주공기통') + T(930, 142, '공기압축기');
      h += T(500, YB - 12, '제동관') + T(1510, YB - 14, '제동관 → 다음 차량', { a: 'end', cls: 'bkS' }) + T(1020, YA - 6, '보조공기통') + T(865, YCR + 5, '제어공기통') + T(1220, YA + 30, '역지밸브', { cls: 'bkS' }) + T(400, YCR + 30, '역지밸브', { cls: 'bkS' });
      h += T(900, 470, '제동통', { a: 'start' }) + T(1112, 470, '제륜자') + T(WCX, YBC + 5, '차륜');
      h += LEAD(300, 292, '공급밸브', 332, 294, 527, 323) + LEAD(300, 384, '작용밸브', 332, 386, 552, 396) + LEAD(262, 338, '초크 (choke)', 332, 340, 455, 386, 'middle');
      h += `<text id="bk69v1" x="300" y="310" class="bkS" text-anchor="middle"></text><text id="bk69v2" x="300" y="402" class="bkS" text-anchor="middle"></text>`;
      h += LEAD(746, 460, '작은막판', 742, 456, 672, 485, 'start') + LEAD(774, 506, '큰막판', 772, 508, 716, 574, 'start') + T(776, YE - 14, '배기', { a: 'start' });
      h += T(300, 460, '제어밸브 (삼동변)', { cls: 'bkV', st: `fill:${YEL}` }) + [[448, 292, '보조공기'], [470, 350, '제동통'], [472, 471, '제동통'], [448, 512, '대기'], [388, 540, '제동관'], [388, 614, '제어공기']].map(([x, y, t]) => T(x, y, t, { a: 'start', cls: 'bkS' })).join('');
      h += `<g transform="translate(1306 392)"><rect width="284" height="250" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(142, 26, '제어밸브 (삼동변) 지금', { cls: 'bkV', st: `fill:${YEL}` })}<text id="bk69c1" x="16" y="60" class="bkS"></text><text id="bk69c2" x="16" y="86" class="bkS"></text><text id="bk69c3" x="16" y="112" class="bkS"></text><text id="bk69c4" x="16" y="146" class="bkV" style="fill:${YEL}"></text><text id="bk69c5" x="16" y="174" class="bkS"></text><text id="bk69c6" x="16" y="200" class="bkS"></text><text id="bk69c7" x="16" y="226" class="bkS"></text></g>`;
      return h;
    },
    paint(s) {
      const m = s.m, P = s.P, up = P.CR - P.BP, dn = CVK * P.BC, t = (id, v) => setTx(s, id, v);
      bvPaint(s, 'bk69b', 'rel'); cmPaint(s, 'bk69cf'); cv3Paint(s, 'bk69c', m.cv, [P.AR, P.BC, P.BP, P.CR]); bc3Paint(s, 'bk69y', 1, P.BC);
      setTx(s, 'bk69v1', m.cv === 'up' ? '열림' : '닫힘', m.cv === 'up' ? YEL : '#8a939b');
      setTx(s, 'bk69v2', m.cv === 'down' ? '구멍 열림 → 배기' : '구멍 막힘', m.cv === 'down' ? YEL : '#8a939b');
      t('bk69c1', `큰막판 아래  제어공기통 ${f1(P.CR)}  ↑`);
      t('bk69c2', `큰막판 위    제동관   ${f1(P.BP)}  ↓`);
      t('bk69c3', `작은막판 위  제동통 ${f1(P.BC)} × 0.4  ↓`);
      t('bk69c4', { up: '▲ 제동 위치', down: '▼ 완해 위치', lap: '■ 유지 위치' }[m.cv]);
      t('bk69c5', { up: '공급밸브 열림 · 배기 닫힘', down: '작용밸브 열림 → 배기', lap: '공급 · 배기 모두 닫힘' }[m.cv]);
      t('bk69c6', { up: '보조공기통 → 제동통', down: '제동통 → 대기', lap: '제동통 압력 그대로 유지' }[m.cv]);
      t('bk69c7', `위아래 차이 ${f1(up - dn)} (0 근처 = 균형)`);
    },
  };
}

/* ===== 공통: 전선 · 전자밸브 ===== */
const wire = (id, pts, col, w = 2) => `<path id="bkw-${id}" d="${dpath(pts)}" style="fill:none;stroke:${col};stroke-width:${w};stroke-opacity:.3;stroke-linejoin:round"/><path id="bkw-${id}f" d="${dpath(pts)}" style="fill:none;stroke:#fff;stroke-width:${w};stroke-dasharray:3 11;opacity:0;stroke-linejoin:round"/>`;
function wirePaint(s, id, on, col) {
  const a = s.el['bkw-' + id], b = s.el['bkw-' + id + 'f'];
  if (a) { a.style.strokeOpacity = on ? 1 : 0.3; if (col) a.style.stroke = col; }
  if (b) { b.style.opacity = on ? 0.85 : 0; b.style.strokeDashoffset = (-(s.Tr * 46) % 14).toFixed(1); }
}
const coil = (id, x, y) => `<rect id="${id}" x="${x - 12}" y="${y - 14}" width="24" height="28" rx="4" style="fill:#14181b;stroke:${LINE};stroke-width:1.6"/><path d="${zig(x, y - 10, x, y + 10, 3, 6)}" style="fill:none;stroke:${INK};stroke-width:1.4"/>`;
const coilPaint = (s, id, on) => { const e = s.el[id]; if (e) { e.style.fill = on ? 'rgba(95,211,141,.25)' : '#14181b'; e.style.stroke = on ? GRN : LINE; } };
const gnd = (x, y) => `<path d="M${x - 9} ${y} H${x + 9} M${x - 5} ${y + 4} H${x + 5} M${x - 2} ${y + 8} H${x + 2}" style="stroke:${INK};stroke-width:1.6"/>`;
const handleTick = (s, dt) => { const m = s.m, tg = { rel: -48, lap: 0, brk: 48 }[m.hnd] || 0; m.h = (m.h || 0) + clamp(tg - (m.h || 0), -90 * dt, 90 * dt); };
function brakeTick(s, dt, k, P) { const m = s.m, want = clamp((P - 0.3) / 0.7, 0, 1) * 14; m['st' + k] = (m['st' + k] || 0) + clamp(want - (m['st' + k] || 0), -30 * dt, 30 * dt); const f = Math.max(0, P - 1); if (m['st' + k] > 13.5 && f > 0) m['v' + k] = Math.max(0, (m['v' + k] ?? 1) - f * 0.02 * dt); m['th' + k] = (m['th' + k] || 0) + (m['v' + k] ?? 1) * 1.2 * dt; m['f' + k] = f; }

/* ===== 그림 6-10 · 6-11 전자 직통공기 제동 ===== */
{
  const BX = 200, KV = 1.1, V1 = [790, 362], V2 = [1010, 362], E1 = emvAt(...V1, KV), E2 = emvAt(...V2, KV), YS = 545;
  const pU = [90, 24], pL = [0, 82];
  FIG['611'] = {
    title: '그림 6-10 · 6-11 전자 직통공기 제동 — 완해 · 제동',
    legend: [['MR', '주공기'], ['CP', '제어관'], ['BC', '직통관 · 제동통'], ['EX', '배기']],
    nodes: { MR: { v: 30, p0: 9, c: 'MR', max: 10 }, CP: { v: 0.8, p0: 0, c: 'CP', max: 5 }, SAP: { v: 3, p0: 0, c: 'BC', max: 5 } },
    edges: [
      { id: 'comp', a: 'SRC', b: 'MR', g: 2.5, src: 9.6 },
      { id: 'bvf', a: 'MR', b: 'CP', g: 0.3, set: 3.5 },
      { id: 'bvx', a: 'CP', b: 'ATM', g: 0.5 },
      { id: 'bmv', a: 'MR', b: 'SAP', g: 0.6 },
      { id: 'rmv', a: 'SAP', b: 'ATM', g: 0.6 },
    ],
    pipes: [
      { pts: [[1090, 95], [970, 95]], c: 'MR', n: 'MR', e: [['comp', 1]], ref: 10 },
      { pts: [[670, 95], [310, 95], [310, 252], [233, 252], [233, 234]], c: 'MR', n: 'MR', e: [['bvf', 1]], ref: 10 },
      { pts: [[167, 234], [167, 264]], c: 'CP', e: [['bvx', 1]], w: 8 },
      { pts: [[BX, 234], [BX, 420], [300, 420]], c: 'CP', n: 'CP', e: [['bvf', 1], ['bvx', -1]], ref: 5 },
      { pts: [[720, 95], [720, E1(...pL)[1]], E1(...pL)], c: 'MR', n: 'MR', e: [['bmv', 1]], ref: 10 },
      { pts: [E1(...pU), [950, E1(...pU)[1]], [950, E2(...pL)[1]]], c: 'BC', n: 'SAP', e: [['bmv', 1]], ref: 5 },
      { pts: [[950, E2(...pL)[1]], [950, YS]], c: 'BC', n: 'SAP', e: [['bmv', 1], ['rmv', -1]], ref: 5 },
      { pts: [[950, E2(...pL)[1]], E2(...pL)], c: 'BC', n: 'SAP', e: [['rmv', 1]], ref: 5 },
      { pts: [E2(...pU), [1165, E2(...pU)[1]]], c: 'BC', e: [['rmv', 1]], w: 8 },
      { pts: [[950, YS], [1590, YS]], c: 'BC', n: 'SAP', ref: 5, w: 12, e: [['bmv', 0.4], ['rmv', -0.4]] },
      { pts: [[950, YS], [60, YS]], c: 'BC', n: 'SAP', ref: 5, w: 12, e: [['bmv', 0.4], ['rmv', -0.4]] },
      { pts: [[620, YS], [620, 420], [560, 420]], c: 'BC', n: 'SAP', ref: 5, w: 8 },
      { pts: [[690, YS], [690, 625], [760, 625]], c: 'BC', n: 'SAP', ref: 5, e: [['bmv', 0.4], ['rmv', -0.4]] },
      ...bvFlow(BX, 232, 1, '', 'MR', 'CP', [['bvf', 1]], [['bvx', 1]]),
      ...emvFlow(...V1, KV, pU, pL, 'bmv', -1, 'BC', 'MR'), ...emvFlow(...V2, KV, pU, pL, 'rmv', -1, 'BC', 'BC'),
    ],
    tanks: [
      { n: 'MR', box: [820, 95, 300, 64], part: 'bk_mr', ref: 10 },
      { n: 'CP', box: s => { const px = 372 + (s.m.dx || 0); return [(302 + px) / 2, 420, Math.max(6, px - 302), 88]; }, ref: 5, dens: 120 },
      { n: 'SAP', box: s => { const px = 462 + (s.m.dx || 0); return [(px + 558) / 2, 420, Math.max(6, 558 - px), 88]; }, ref: 5, dens: 180 },
      { n: 'MR', box: [...E1(45, 88), 80, 40], noDraw: true, ref: 10, dens: 180 }, { n: 'SAP', box: [...E1(45, 24), 84, 40], noDraw: true, ref: 5, dens: 180 }, { n: 'SAP', box: [...E2(45, 88), 80, 40], noDraw: true, ref: 5, dens: 180 },
      bc3Tank('SAP', 1, 760, 582, 0.9),
    ],
    puffs: [{ x: 167, y: 266, a: 90, e: [['bvx', 1]], c: 'CP' }, { x: 1168, y: E2(...pU)[1], a: 0, e: [['rmv', 1]], c: 'BC' }],
    vals: [['MR', 820, 114], ['CP', BX + 12, 340, 'start'], ['SAP', 1330, YS - 14]],
    gauge: [['MR', '주공기통'], ['CP', '제어관'], ['SAP', '직통관 · 제동통']],
    start(s) { s.m = { ct: 'r', dx: -12, hnd: 'rel', h: -48 }; },
    setMode(s, m, first) {
      s.m.lapArm = m === 'lap' && s.P.CP < 0.3;
      if (!first) logEv(s, { rel: '제동밸브 완해 위치 → 제어관 공기 배기', brk: '제동밸브 제동 위치 → 주공기관과 제어관 연결', lap: s.m.lapArm ? '먼저 조금 제동 → 그다음 유지(중립) 위치' : '제동밸브 유지(중립) 위치 → 제어관 압력 그대로' }[m]);
    },
    ctl(s) {
      const P = s.P, m = s.m;
      let hnd = s.mode;
      if (hnd === 'lap' && m.lapArm) { if (P.CP < 1.6) hnd = 'brk'; else { m.lapArm = false; logEv(s, '제어관 1.6㎏/㎠ → 유지 위치'); } }
      m.hnd = hnd;
      if (P.MR < 8) m.comp = true; if (P.MR > 9) m.comp = false;
      s.op.comp = !!m.comp; s.op.bvf = hnd === 'brk'; s.op.bvx = hnd === 'rel';
      const F = P.CP - (P.SAP + 0.3), pr = m.ct;
      m.ct = { up: 'b', down: 'r', lap: 'n' }[follow(s, 'ct', { b: 'up', r: 'down', n: 'lap' }[m.ct], F, LOCK[hnd])];
      if (pr !== m.ct) logEv(s, { b: '직통제어기 피스톤 → 오른쪽: 접점이 제동선 쪽 → 제동전자밸브 여자', r: '직통제어기 피스톤 → 왼쪽: 접점이 완해선 쪽 → 완해전자밸브 여자', n: '직통제어기 균형 → 접점 중립 (유지)' }[m.ct]);
      s.op.bmv = m.ct === 'b' && s.thr.ct; s.op.rmv = m.ct === 'r' && s.thr.ct;
    },
    tick(s, dt) { handleTick(s, dt); brakeTick(s, dt, 1, s.P.SAP); },
    svg() {
      let h = MDEF + bvSvg('bk611b', BX, 232, 1, 'MR', 'CP') + cmSvg('bk611cf', 1090, 58);
      // 전선: 전원선 · 제동선 · 완해선 (직통제어기 위 접점에서 갈라짐)
      h += wire('P', [[345, 190], [345, 330], [352, 352], [368, 366], [411, 374]], '#ffb347') + T(345, 180, '전원선', { cls: 'bkS' });
      h += wire('B', [[383, 316], [383, 232], [1590, 232]], '#ffb347') + T(1590, 224, '제동선 →', { a: 'end', cls: 'bkS' }) + T(560, 224, '제동선', { cls: 'bkS' });
      h += wire('R', [[439, 316], [439, 266], [1590, 266]], '#ffb347') + T(1590, 284, '완해선 →', { a: 'end', cls: 'bkS' }) + T(560, 284, '완해선', { cls: 'bkS' });
      const c1 = E1(19, -72), c2 = E2(19, -72);
      h += wire('Bc', [[c1[0], 232], c1], '#ffb347') + wire('Rc', [[c2[0], 266], c2], '#ffb347') + `<circle cx="${c1[0]}" cy="232" r="4.5" style="fill:${INK}"/><circle cx="${c2[0]}" cy="266" r="4.5" style="fill:${INK}"/>`;
      return h;
    },
    mid() {
      let h = '';
      // 직통제어기 (단면): 제어공기실 | 피스톤 | 스프링 · 직통관 쪽
      h += PART('bk_sc', `<rect x="300" y="372" width="260" height="96" class="blk" style="fill:${HOL};stroke:none"/><rect id="bk611fa" x="300" y="372" width="72" height="96" style="fill:${C.CP};fill-opacity:.1"/><rect id="bk611fb" x="462" y="372" width="98" height="96" style="fill:${C.BC};fill-opacity:.1"/>` + wl('M300 412 V372 H396 M426 372 H560 V414 M300 428 V468 H560 V426', 3)) + `<g id="bk611sp"></g>`;
      h += `<g id="bk611pc">` + PART('bk_scp', gfx('M384 386 H450 V394 H384 Z M384 446 H450 V454 H384 Z', '#59616a') + gfx('M372 375 H385 V465 H372 Z', '#8a939b') + gfx('M449 375 H462 V465 H449 Z', '#8a939b')) + '</g>';
      h += `<circle cx="383" cy="322" r="6" style="fill:#0b0d0f;stroke:${WALL};stroke-width:2" id="bk611k1"/><circle cx="439" cy="322" r="6" style="fill:#0b0d0f;stroke:${WALL};stroke-width:2" id="bk611k2"/><path id="bk611lv" style="stroke:${YEL};stroke-width:5;stroke-linecap:round"/><circle cx="411" cy="374" r="6.5" style="fill:#d3d9de;stroke:#0b0d0f;stroke-width:2"/><circle id="bk611pn" cx="411" cy="420" r="6" style="fill:#d3d9de;stroke:#0b0d0f;stroke-width:2"/>`;
      h += PART('bk_bmv', emvSvg('bk611v', ...V1, KV, 'BC', 'MR', [pU, pL])) + PART('bk_rmv', emvSvg('bk611r', ...V2, KV, 'BC', 'BC', [pU, pL]));
      return h + bc3Svg('bk611y', 760, 582, 0.9);
    },
    top() {
      let h = bvTop('bk611b', BX, 232, 1);
      h += T(134, 178, '제동밸브', { a: 'end' }) + T(150, 262, '배기', { a: 'end', cls: 'bkS' }) + T(1140, 48, '공기압축기') + T(820, 90, '주공기통') + T(480, 84, '주공기관') + T(BX + 12, 318, '제어관', { a: 'start', cls: 'bkS', st: `fill:${C.CP}` }) + T(120, YS - 14, '직통관') + T(1590, YS + 26, '직통관 → 다음 차량', { a: 'end', cls: 'bkS' });
      h += T(368, 306, '제동', { cls: 'bkS', a: 'end' }) + T(454, 306, '완해', { cls: 'bkS', a: 'start' }) + T(430, 496, '직통제어기') + LEAD(270, 498, '제어공기실', 300, 488, 325, 450, 'middle', { cls: 'bkS' }) + LEAD(575, 512, '스프링', 560, 500, 520, 458, 'middle', { cls: 'bkS' }) + LEAD(540, 352, '피스톤', 520, 354, 457, 384, 'start', { cls: 'bkS' });
      h += T(E1(45, 0)[0] + 4, 502, '제동전자밸브') + T(E2(45, 0)[0] + 40, 502, '완해전자밸브') + T(1190, E2(...pU)[1] - 14, '배기', { cls: 'bkS' });
      h += `<text id="bk611e1" x="${E1(66, 0)[0]}" y="322" class="bkS" text-anchor="start"></text><text id="bk611e2" x="${E2(66, 0)[0]}" y="322" class="bkS" text-anchor="start"></text>`;
      h += LEAD(1250, 440, '밸브', 1232, 436, E2(58, 62)[0], E2(58, 62)[1], 'start', { cls: 'bkS' }) + LEAD(1250, 466, '스프링', 1232, 462, E2(57, 98)[0], E2(57, 98)[1], 'start', { cls: 'bkS' });
      h += T(800, 684, '제동통') + T(985, 684, '제륜자', { cls: 'bkS' }) + T(1064, 630, '차륜');
      h += `<g transform="translate(40 572)"><rect width="600" height="118" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(16, 28, '직통제어기 지금', { a: 'start', cls: 'bkV', st: `fill:${YEL}` })}<text id="bk611c1" x="16" y="54" class="bkS"></text><text id="bk611c2" x="16" y="76" class="bkS"></text><text id="bk611c3" x="16" y="102" class="bkS" style="fill:${YEL}"></text></g>`;
      return h;
    },
    paint(s) {
      const m = s.m, P = s.P, dx = ease(s, 'dx', { b: 22, r: -22, n: 0 }[m.ct], 60), b = m.ct === 'b', r = m.ct === 'r', e = s.el;
      bvPaint(s, 'bk611b', 'brk'); cmPaint(s, 'bk611cf');
      setT(s, 'bk611pc', `translate(${dx.toFixed(1)} 0)`); setT(s, 'bk611pn', `translate(${dx.toFixed(1)} 0)`);
      setD(s, 'bk611lv', `M${(411 + dx).toFixed(1)} 420 L411 374 L${(411 - dx * 1.05).toFixed(1)} 328`); // 막대가 가운데 축을 중심으로 반대로 기울어 접점에 닿음
      if (e.bk611lv) e.bk611lv.style.fill = 'none';
      if (e.bk611fa) e.bk611fa.setAttribute('width', (72 + dx).toFixed(1)); if (e.bk611fb) { e.bk611fb.setAttribute('x', (462 + dx).toFixed(1)); e.bk611fb.setAttribute('width', (98 - dx).toFixed(1)); }
      chmP(s, 'bk611fa', P.CP, 4); chmP(s, 'bk611fb', P.SAP, 4); setH(s, 'bk611sp', coilH(464 + dx, 556, 386, 454, 4, 7));
      wirePaint(s, 'P', true); wirePaint(s, 'B', b); wirePaint(s, 'Bc', b); wirePaint(s, 'R', r); wirePaint(s, 'Rc', r);
      [['bk611k1', b], ['bk611k2', r]].forEach(([k, o]) => { if (e[k]) e[k].style.stroke = o ? YEL : WALL; });
      emvPaint(s, 'bk611v', b, P.SAP, P.MR, 5, 10); emvPaint(s, 'bk611r', r, 0, P.SAP, 5, 5);
      setTx(s, 'bk611e1', b ? '여자 ↓' : '무여자', b ? '#ffb347' : '#8a939b'); setTx(s, 'bk611e2', r ? '여자 ↓' : '무여자', r ? '#ffb347' : '#8a939b');
      bc3Paint(s, 'bk611y', 1, P.SAP);
      setTx(s, 'bk611c1', `왼쪽 제어공기실 ${f1(P.CP)} → 피스톤을 오른쪽으로`);
      setTx(s, 'bk611c2', `오른쪽 스프링 + 직통관 ${f1(P.SAP)} → 피스톤을 왼쪽으로`);
      setTx(s, 'bk611c3', { b: '▶ 접점이 제동선에: 제동전자밸브 여자 (주공기 → 직통관 · 제동통)', r: '◀ 접점이 완해선에: 완해전자밸브 여자 (직통관 · 제동통 → 대기)', n: '■ 중립: 두 전자밸브 모두 무여자 (유지)' }[m.ct]);
    },
  };
}

/* ===== 그림 6-12 · 6-13 전자 자동공기 제동 (맨 앞차 · 맨 뒤차) ===== */
{
  const K = 0.68, CY = 330, KB = 0.78, KE = 0.72, EY = 150, YR = 605, BCY = 453;
  const FLOW = [1, 2].map(i => cv3Flow((i - 1) * 800 + 80, CY, K, i, 'sup' + i, 'cvx' + i, 'SR', 'SR', 10));
  const EV = [0, 800].map(ox => [ox + 655, EY, KE]), RVV = [1322, EY, KE], eU = [0, 24], eD = [90, 82];
  const carPipes = (i, ox) => {
    const L = FLOW[i - 1].L, E = emvAt(...EV[i - 1]), yA = L(700, 300)[1], yC = L(700, 350)[1], bp = L(380, 548);
    return [
      { pts: [[ox + 595, 255], [ox + 595, yA], [ox + 572, yA]], c: 'MR', n: 'MR', e: [['srf' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 548, yA], [ox + 535, yA]], c: 'SR', n: 'SR' + i, e: [['srf' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 370, yA], [L(702, 0)[0], yA]], c: 'SR', n: 'SR' + i, e: [['sup' + i, 1]], ref: 10, w: 8 },
      { pts: [[L(702, 0)[0], yC], [ox + 352, yC], [ox + 352, BCY + 37], [ox + 392, BCY + 37]], c: 'BC', n: 'BC' + i, e: [['sup' + i, 1], ['cvx' + i, -1]], ref: 5, w: 8 },
      { pts: [[ox + 30, 285], [ox + 30, YR], [ox + 100, YR]], c: 'BP', n: 'BP' + i, e: [['crc' + i, 1]], ref: 6, w: 8 },
      { pts: [[ox + 58, YR], [ox + 58, bp[1]], bp], c: 'BP', n: 'BP' + i, ref: 6, w: 8 },
      { pts: [[ox + 124, YR], [ox + 335, YR]], c: 'CR', n: 'CR' + i, e: [['crc' + i, 1]], ref: 6, w: 8 },
      { pts: [[L(570, 0)[0], YR], L(570, 624)], c: 'CR', n: 'CR' + i, ref: 6, w: 8 },
      { pts: [[ox + 632, 285], [ox + 632, E(...eU)[1]], E(...eU)], c: 'BP', n: 'BP' + i, e: [['emv' + i, 1]], ref: 6, w: 8 },
      { pts: [E(...eD), [ox + 742, E(...eD)[1]]], c: 'BP', e: [['emv' + i, 1]], w: 7 },
      ...emvFlow(...EV[i - 1], eU, eD, 'emv' + i, 1, 'BP', 'BP'), ...FLOW[i - 1].pipes,
    ];
  };
  const carTanks = (i, ox) => [
    { n: 'SR' + i, box: [ox + 452, FLOW[0].L(0, 300)[1], 166, 46], part: 'bk_sr', ref: 10, c: 'SR' },
    { n: 'CR' + i, box: [ox + 400, YR, 130, 34], part: 'bk_cr', ref: 6 },
    ...FLOW[i - 1].tanks, bc3Tank('BC' + i, i, ox + 392, BCY, KB),
  ];
  FIG['613'] = {
    title: '그림 6-12 · 6-13 전자 자동공기 제동 — 맨 앞차 · 맨 뒤차',
    legend: [['MR', '주공기 · 주공기관'], ['BP', '제동관'], ['SR', '공급공기통'], ['CR', '제어공기통'], ['BC', '제동통'], ['EX', '배기']],
    nodes: { MR: { v: 40, p0: 9, c: 'MR', max: 10 }, BP1: { v: 3, p0: 5, c: 'BP', max: 6 }, BP2: { v: 3, p0: 5, c: 'BP', max: 6 }, SR1: { v: 4, p0: 9, c: 'SR', max: 10 }, SR2: { v: 4, p0: 9, c: 'SR', max: 10 }, CR1: { v: 2, p0: 5, c: 'CR', max: 6 }, CR2: { v: 2, p0: 5, c: 'CR', max: 6 }, BC1: { v: 2, p0: 0, c: 'BC', max: 5 }, BC2: { v: 2, p0: 0, c: 'BC', max: 5 } },
    edges: [
      { id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 },
      { id: 'feed', a: 'MR', b: 'BP1', g: 1.2, set: 5 }, { id: 'bvx', a: 'BP1', b: 'ATM', g: 0.22 },
      { id: 'link', a: 'BP1', b: 'BP2', g: 0.35 },
      { id: 'emv1', a: 'BP1', b: 'ATM', g: 0.4 }, { id: 'emv2', a: 'BP2', b: 'ATM', g: 0.4 },
      { id: 'rmv2', a: 'MR', b: 'BP2', g: 1.2, set: 5 },
      { id: 'srf1', a: 'MR', b: 'SR1', g: 0.5, chk: true }, { id: 'srf2', a: 'MR', b: 'SR2', g: 0.5, chk: true },
      { id: 'crc1', a: 'BP1', b: 'CR1', g: 0.4, chk: true }, { id: 'crc2', a: 'BP2', b: 'CR2', g: 0.4, chk: true },
      { id: 'sup1', a: 'SR1', b: 'BC1', g: 0.6 }, { id: 'cvx1', a: 'BC1', b: 'ATM', g: 0.6 },
      { id: 'sup2', a: 'SR2', b: 'BC2', g: 0.6 }, { id: 'cvx2', a: 'BC2', b: 'ATM', g: 0.6 },
    ],
    pipes: [
      { pts: [[468, 190], [430, 190]], c: 'MR', n: 'MR', e: [['comp', 1]], ref: 10 },
      { pts: [[230, 190], [186, 190]], c: 'MR', n: 'MR', e: [['feed', 1]], ref: 10 },
      { pts: [[156, 190], [103, 190], [103, 171]], c: 'BP', n: 'BP1', e: [['feed', 1]], ref: 6, w: 8 },
      { pts: [[80, 171], [80, 285]], c: 'BP', n: 'BP1', e: [['feed', 1], ['bvx', -1]], ref: 6, w: 8 },
      { pts: [[57, 171], [57, 194]], c: 'BP', e: [['bvx', 1]], w: 7 },
      ...bvFlow(80, 170, 0.7, '', 'BP', 'BP', [['feed', 1]], [['bvx', 1]]),
      { pts: [[330, 217], [330, 255]], c: 'MR', n: 'MR', ref: 10 },
      { pts: [[20, 255], [1580, 255]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['rmv2', 0.6], ['srf2', 0.3]] },
      { pts: [[20, 285], [800, 285]], c: 'BP', n: 'BP1', ref: 6, w: 10, e: [['link', 1], ['feed', 0.5]] },
      { pts: [[800, 285], [1580, 285]], c: 'BP', n: 'BP2', ref: 6, w: 10, e: [['link', 1], ['rmv2', -0.5]] },
      { pts: [[1262, 255], [1262, 236]], c: 'MR', n: 'MR', e: [['rmv2', 1]], ref: 10, w: 8 },
      { pts: [[1262, 206], [1262, emvAt(...RVV)(...eU)[1]], emvAt(...RVV)(...eU)], c: 'BP', e: [['rmv2', 1]], ref: 6, w: 8 },
      { pts: [emvAt(...RVV)(...eD), [1408, emvAt(...RVV)(...eD)[1]], [1408, 285]], c: 'BP', n: 'BP2', e: [['rmv2', 1]], ref: 6, w: 8 },
      ...emvFlow(...RVV, eU, eD, 'rmv2', 1, 'BP', 'BP'),
      ...carPipes(1, 0), ...carPipes(2, 800),
    ],
    tanks: [{ n: 'MR', box: [330, 190, 200, 54], part: 'bk_mr', ref: 10 }, ...carTanks(1, 0), ...carTanks(2, 800)],
    puffs: [{ x: 57, y: 196, a: 90, e: [['bvx', 1]], c: 'BP' }, ...[1, 2].map(i => ({ x: (i - 1) * 800 + 744, y: emvAt(...EV[0])(...eD)[1], a: 0, e: [['emv' + i, 1]], c: 'BP' })), ...[1, 2].map(i => ({ x: FLOW[i - 1].L(754, 0)[0], y: FLOW[0].L(0, 412)[1], a: 0, e: [['cvx' + i, 1]], c: 'BC' }))],
    vals: [['MR', 330, 208], ['BP1', 500, 306], ['BP2', 1200, 306], ['SR1', 452, 366], ['SR2', 1252, 366], ['BC1', 440, 556], ['BC2', 1240, 556], ['CR1', 474, YR + 5, 'start'], ['CR2', 1274, YR + 5, 'start']],
    gauge: [['MR', '주공기'], ['BP1', '앞차 제동관'], ['BP2', '뒤차 제동관'], ['BC1', '앞차 제동통'], ['BC2', '뒤차 제동통']],
    start(s) { s.m = { cv1: 'down', cv2: 'down', hnd: 'rel', h: -48 }; },
    setMode(s, m, first) {
      s.m.lapArm = m === 'lap' && s.P.BP1 > 4.6;
      if (!first) logEv(s, { rel: '제동밸브 완해 → 완해선 ON: 뒤차 완해전자밸브 여자 (앞 · 뒤 양쪽에서 충기)', brk: '제동밸브 제동 → 제동선 ON: 각 차 제동전자밸브 여자 (차마다 제동관 배기)', lap: s.m.lapArm ? '먼저 조금 제동 → 그다음 유지' : '유지: 제동선 · 완해선 OFF', auto: '제동선 없이: 맨 앞차 제동밸브로만 제동관 배기 (자동공기 제동과 같음)' }[m]);
    },
    ctl(s) {
      const P = s.P, m = s.m;
      let md = s.mode;
      if (md === 'lap' && m.lapArm) { if (P.BP1 > 4.2) md = 'brk'; else { m.lapArm = false; logEv(s, '제동관 감압 끝 → 유지'); } }
      m.hnd = md === 'auto' ? 'brk' : md; m.bl = md === 'brk'; m.rl = md === 'rel';
      if (P.MR < 8) m.comp = true; if (P.MR > 9) m.comp = false; s.op.comp = !!m.comp;
      s.op.feed = md === 'rel'; s.op.bvx = md === 'brk' || md === 'auto'; s.op.link = true;
      s.op.emv1 = s.op.emv2 = m.bl; s.op.rmv2 = m.rl;
      ['srf1', 'srf2', 'crc1', 'crc2'].forEach(k => { s.op[k] = true; });
      [1, 2].forEach(i => {
        const pr = m['cv' + i]; m['cv' + i] = cvState(s, i, m['cv' + i], P['CR' + i], P['BP' + i], P['BC' + i], LOCK[md], 3.6);
        if (pr !== m['cv' + i]) logEv(s, `${i === 1 ? '앞차' : '뒤차'} 제어밸브 → ${{ up: '제동 (공급공기통 → 제동통)', down: '완해 (제동통 → 배기)', lap: '유지' }[m['cv' + i]]}`);
        s.op['sup' + i] = m['cv' + i] === 'up' && s.thr['cv' + i]; s.op['cvx' + i] = m['cv' + i] === 'down' && s.thr['cv' + i];
      });
    },
    tick(s, dt) { handleTick(s, dt); brakeTick(s, dt, 1, s.P.BC1); brakeTick(s, dt, 2, s.P.BC2); },
    svg() {
      let h = MDEF + `<path d="M800 50 V640" style="stroke:#5b636b;stroke-dasharray:8 7"/>` + T(800, 664, '… 중간 차량 …', { cls: 'bkS' });
      h += T(400, 672, '맨 앞차', { cls: 'bkV', st: `fill:${YEL}` }) + T(1200, 672, '맨 뒤차 (완해전자밸브 있음)', { cls: 'bkV', st: `fill:${YEL}` });
      h += bvSvg('bk613b', 80, 170, 0.7, 'BP', 'BP') + rvBox(156, 174, 30, 32) + cmSvg('bk613cf', 468, 158, 0.7) + rvBox(1246, 206, 32, 30);
      // 제동선 · 완해선 (차 사이는 연결기 전선)
      h += wire('B', [[118, 128], [150, 128], [150, 70], [1580, 70]], '#ffb347') + wire('R', [[118, 140], [162, 140], [162, 94], [1580, 94]], '#ffb347');
      h += T(400, 64, '제동선', { cls: 'bkS' }) + T(400, 112, '완해선', { cls: 'bkS' }) + T(1580, 64, '제동선', { a: 'end', cls: 'bkS' }) + T(1240, 112, '완해선', { cls: 'bkS' });
      [0, 1].forEach(j => { const c = emvAt(...EV[j])(19, -72); h += wire('Bc' + (j + 1), [[c[0], 70], c], '#ffb347') + `<circle cx="${c[0]}" cy="70" r="4" style="fill:${INK}"/>`; });
      const c = emvAt(...RVV)(19, -72); h += wire('Rc2', [[c[0], 94], c], '#ffb347') + `<circle cx="${c[0]}" cy="94" r="4" style="fill:${INK}"/>`;
      return h;
    },
    mid() {
      let h = `<path d="M786 255 q14 16 28 0 M786 285 q14 16 28 0" style="fill:none;stroke:${INK};stroke-width:3"/><g style="fill:#0b0d0f;stroke:${INK};stroke-width:2">${[255, 285].map(y => `<circle cx="786" cy="${y}" r="4"/><circle cx="814" cy="${y}" r="4"/>`).join('')}</g>`;
      [0, 800].forEach((ox, j) => { const i = j + 1; h += PART('bk_emv', emvSvg('bk613e' + i, ...EV[j], 'BP', 'BP', [eU, eD])) + cv3Svg('bk613c' + i, ox + 80, CY, K, 'SR') + bc3Svg('bk613y' + i, ox + 392, BCY, KB) + PART('bk_chk', chk(ox + 560, FLOW[0].L(0, 300)[1], 180, 1) + chk(ox + 112, YR, 0, 1)); });
      return h + PART('bk_rmv', emvSvg('bk613r', ...RVV, 'BP', 'BP', [eU, eD]));
    },
    top() {
      let h = bvTop('bk613b', 80, 170, 0.7).replace(/<text(?=[^>]*bk613bp)/g, '<text visibility="hidden"');
      h += T(80, 62, '제동밸브', { a: 'middle', cls: 'bkS' }) + T(46, 212, '배기', { a: 'end', cls: 'bkS' }) + T(192, 166, '압력조정밸브', { a: 'middle', cls: 'bkS' }) + T(330, 186, '주공기통', { cls: 'bkS' }) + T(503, 150, '공기압축기', { cls: 'bkS' }) + T(180, 246, '주공기관', { cls: 'bkS' }) + T(350, 306, '제동관', { cls: 'bkS' }) + T(1160, 246, '주공기관', { cls: 'bkS' });
      h += T(1238, 226, '압력조정밸브', { a: 'end', cls: 'bkS' }) + T(1312, 130, '완해전자', { a: 'end', cls: 'bkS' }) + T(1312, 146, '밸브', { a: 'end', cls: 'bkS' });
      h += `<text id="bk613on" x="180" y="60" class="bkV" style="fill:#ffb347"></text><text id="bk613r1" x="1312" y="114" class="bkS" text-anchor="end"></text>`;
      [0, 800].forEach((ox, j) => {
        const i = j + 1, L = FLOW[j].L, t = (x, y, v, a = 'middle') => T(x, y, v, { a, cls: 'bkS' });
        h += t(ox + 726, 130, '제동전자', 'start') + t(ox + 726, 146, '밸브', 'start') + `<text id="bk613x${i}" x="${ox + 726}" y="114" class="bkS" text-anchor="start"></text>` + t(ox + 752, 228, '배기');
        h += t(ox + 452, L(0, 300)[1] + 2, '공급공기통') + t(ox + 400, YR + 5, '제어공기통') + t(ox + 440, BCY - 8, '제동통') + t(ox + 656, BCY + 42, '차륜') + t(ox + 560, BCY - 8, '제륜자') + t(L(704, 0)[0] + 4, L(0, 422)[1] + 16, '배기', 'start') + t(ox + 112, YR + 26, '역지밸브') + t(L(440, 0)[0] - 8, L(0, 388)[1] + 4, '초크', 'end') + t(ox + 560, L(0, 300)[1] + 26, '역지밸브');
        h += `<text id="bk613t${i}" x="${ox + 210}" y="320" class="bkS" text-anchor="middle" style="fill:${YEL}"></text>`;
      });
      return h;
    },
    paint(s) {
      const m = s.m, P = s.P;
      bvPaint(s, 'bk613b', 'rel'); cmPaint(s, 'bk613cf');
      wirePaint(s, 'B', m.bl); wirePaint(s, 'Bc1', m.bl); wirePaint(s, 'Bc2', m.bl); wirePaint(s, 'R', m.rl); wirePaint(s, 'Rc2', m.rl);
      [1, 2].forEach(i => {
        emvPaint(s, 'bk613e' + i, m.bl, P['BP' + i], m.bl ? P['BP' + i] * 0.6 : 0);
        cv3Paint(s, 'bk613c' + i, m['cv' + i], [P['SR' + i], P['BC' + i], P['BP' + i], P['CR' + i]], 10); bc3Paint(s, 'bk613y' + i, i, P['BC' + i]);
        setTx(s, 'bk613t' + i, '제어밸브 (삼동변): ' + { up: '제동 — 공급밸브 열림', down: '완해 — 배기 열림', lap: '유지 — 모두 닫힘' }[m['cv' + i]]);
        setTx(s, 'bk613x' + i, m.bl ? '여자 ↓' : '무여자', m.bl ? '#ffb347' : '#8a939b');
      });
      emvPaint(s, 'bk613r', m.rl, 5, P.BP2); setTx(s, 'bk613r1', m.rl ? '여자 ↓' : '무여자', m.rl ? '#ffb347' : '#8a939b');
      setTx(s, 'bk613on', m.bl ? '제동선 ON' : m.rl ? '완해선 ON' : s.mode === 'auto' ? '전선 OFF (제동밸브만)' : '');
    },
  };
}

/* ===== 그림 6-17 · 6-18 · 6-19 중계밸브 — 제동 · 완해 · 유지 작용 ===== */
{
  const OX = 480, OY = 86, K = 1.34, L = XF(OX, OY, K), RF = rv3Flow(OX, OY, K, {}, { sup: 'sup', ex: 'ex', ck: 'choke' }, { mr: 'MR', bc: 'BCS', up: 'UP', ctl: 'CTL' }), YBC = L(0, 146)[1], KB = 0.92;
  FIG['617'] = {
    title: '그림 6-17 · 6-18 · 6-19 공기 제동의 작용 (중계밸브) — 제동 · 완해 · 유지',
    legend: [['MR', '공급공기'], ['BC', '제동통 쪽 · 고무막판 상부실'], ['CP', '제어공기'], ['EX', '배기']],
    nodes: { MR: { v: 60, p0: 9, c: 'MR', max: 10 }, BCS: { v: 2.4, p0: 0, c: 'BC', max: 4 }, UP: { v: 0.25, p0: 0, c: 'BC', max: 4 }, CTL: { v: 0.5, p0: 0, c: 'CP', max: 4 } },
    edges: [
      { id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 },
      { id: 'sup', a: 'MR', b: 'BCS', g: 0.2 }, { id: 'ex', a: 'BCS', b: 'ATM', g: 0.35 },
      { id: 'choke', a: 'BCS', b: 'UP', g: 0.9 },
      { id: 'cin', a: 'SRC', b: 'CTL', g: 0.3, src: 3.0 }, { id: 'cex', a: 'CTL', b: 'ATM', g: 0.3 },
    ],
    pipes: [
      { pts: [[940, L(0, 78)[1]], L(282, 78)], c: 'MR', n: 'MR', e: [['sup', 1]], ref: 10, w: 14 },
      { pts: [L(28, 146), [400, YBC]], c: 'BC', n: 'BCS', e: [['sup', 1], ['ex', -1]], ref: 4, w: 14 },
      { pts: [L(282, 232), [950, L(0, 232)[1]]], c: 'BC', e: [['ex', 1]], w: 14 },
      { pts: [[390, L(0, 354)[1]], L(-2, 354)], c: 'CP', n: 'CTL', e: [['cin', 1], ['cex', -1]], ref: 4, w: 14 },
      ...RF.pipes,
    ],
    tanks: [{ n: 'MR', box: [1050, L(0, 78)[1], 220, 66], part: 'bk_mr', ref: 10 }, ...RF.tanks, bc3Tank('BCS', 1, 400, YBC - 48 * KB, KB, true)],
    puffs: [{ x: 954, y: L(0, 232)[1], a: 0, e: [['ex', 1]], c: 'BC' }, { x: 255, y: L(0, 354)[1], a: 180, e: [['cex', 1]], c: 'CP' }],
    vals: [['MR', 1050, L(0, 78)[1] + 20], ['BCS', 340, YBC + 66], ['UP', L(-8, 306)[0], L(0, 306)[1], 'end'], ['CTL', 325, L(0, 354)[1] + 46]],
    gauge: [['CTL', '제어공기실'], ['UP', '고무막판 상부실'], ['BCS', '제동통 쪽'], ['MR', '공급공기']],
    start(s) { s.m = { v: 'down', dz: 8 }; },
    setMode(s, m, first) {
      const P = s.P, mm = s.m; mm.ph = null;
      if (m === 'lap') { mm.arm = P.CTL < 0.3; }
      if (m === 'step') { mm.ph = P.CTL < 1.2 ? 'up' : 'down'; mm.to = Math.max(0.3, (P.CTL < 1.2 ? 2.6 : P.CTL) - 1.0); }
      if (!first) logEv(s, { brk: '제어공기실에 압축공기 공급 (그림 6-17)', rel: '제어공기실 공기 배기 (그림 6-18)', lap: mm.arm ? '먼저 조금 제동 → 그다음 제어공기 그대로 (유지)' : '제어공기 그대로 → 유지 작용 (그림 6-19)', step: '제어공기를 조금만 뺌 → 완해 후 유지' }[m]);
    },
    ctl(s) {
      const P = s.P, m = s.m; let c = s.mode;
      if (c === 'lap' && m.arm) { if (P.CTL < 1.6) c = 'brk'; else m.arm = false; }
      if (c === 'step') { if (m.ph === 'up') { if (P.CTL < 2.6) c = 'brk'; else m.ph = 'down'; } if (m.ph === 'down') { if (P.CTL > m.to) c = 'rel'; else { m.ph = 'hold'; logEv(s, '제어공기 조금 뺀 뒤 그대로 → 완해 후 유지'); } } if (m.ph === 'hold') c = 'lap'; }
      if (P.MR < 8.5) m.comp = true; if (P.MR > 9) m.comp = false; s.op.comp = !!m.comp;
      s.op.cin = c === 'brk'; s.op.cex = c === 'rel'; s.op.choke = true;
      const F = P.CTL - (P.UP + 0.25), pr = m.v;
      m.v = follow(s, 'v', m.v, F, LOCK[c], 0.1);
      if (pr !== m.v) logEv(s, { up: '고무막판 ↑ → 배기밸브가 공급밸브를 밀어 올림 → 공급공기 → 제동통 (제동 작용)', down: '고무막판 ↓ → 배기밸브가 공급밸브에서 떨어짐 → 제동통 공기 → 배기구 (완해 작용)', lap: '상부실 압력 ≈ 제어공기 → 균형: 공급 · 배기 모두 막힘 (유지 작용)' }[m.v]);
      s.op.sup = m.v === 'up' && s.thr.v; s.op.ex = m.v === 'down' && s.thr.v;
    },
    tick(s, dt) { brakeTick(s, dt, 1, s.P.BCS); },
    svg() {
      let h = MDEF;
      h += PART('bk_ctlsrc', box(258, L(0, 354)[1] - 28, 132, 56, { rx: 6 })) + T(324, L(0, 354)[1] - 4, '제어공기') + T(324, L(0, 354)[1] + 16, 'EPV · EBV에서', { cls: 'bkS' });
      return h;
    },
    mid() { return rv3Svg('bk617v', OX, OY, K) + bc3Svg('bk617y', 400, YBC - 48 * KB, KB, { flip: true }); },
    top() {
      const LD = (lx, ly, t, tx, ty, a = 'start') => { const q = L(tx, ty); return LEAD(lx, ly, t, a === 'start' ? lx - 6 : lx + 6, ly - 5, q[0], q[1], a); };
      let h = T(L(155, -8)[0], 76, '중계밸브 — 단면', { cls: 'bkV', st: `fill:${YEL}` });
      h += LD(905, 118, '공급밸브', 192, 96) + T(905, L(0, 78)[1] - 16, '공급공기') + LD(905, 292, '배기밸브 (속이 빈 통로)', 168, 180) + T(905, L(0, 232)[1] + 30, '배기구', { a: 'start' }) + LD(930, 462, '스프링', 206, 302) + LD(930, 500, '고무막판', 296, 326) + LD(930, 560, '제어공기실', 292, 360) + T(1050, L(0, 78)[1] - 2, '공급공기 (주공기)');
      h += LD(420, 400, '초크 (choke)', 38, 252, 'end') + LD(420, 470, '고무막판 상부실', 20, 300, 'end') + T(440, YBC - 14, '제동통 쪽', { a: 'middle', cls: 'bkS' });
      h += T(340, YBC - 56, '제동통') + T(96, YBC + 5, '차륜') + T(196, YBC - 56, '제륜자');
      h += `<text id="bk617s1" x="905" y="136" class="bkS" text-anchor="start"></text><text id="bk617s2" x="905" y="310" class="bkS" text-anchor="start"></text>`;
      h += `<g transform="translate(1160 340)"><rect width="430" height="300" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(215, 28, '고무막판의 힘 겨루기', { cls: 'bkV', st: `fill:${YEL}` })}<text id="bk617c1" x="16" y="62" class="bkS"></text><text id="bk617c2" x="16" y="88" class="bkS"></text><text id="bk617c3" x="16" y="124" class="bkV" style="fill:${YEL}"></text><text id="bk617c4" x="16" y="152" class="bkS"></text>` +
        ['17|제동 작용|up', '18|완해 작용|down', '19|유지 작용|lap'].map((q, i) => { const [n, nm, k] = q.split('|'); return `<g transform="translate(${14 + i * 136} 180)"><rect id="bk617f${k}" width="128" height="100" rx="8" style="fill:rgba(255,255,255,.03);stroke:#3a3f45"/>${T(64, 40, '그림 6-' + n, { cls: 'bkS' })}${T(64, 68, nm, { cls: 'bkV' })}</g>`; }).join('') + '</g>';
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, P = s.P, t = (id, v) => setTx(s, id, v);
      rv3Paint(s, 'bk617v', m.v, [P.MR, P.BCS, P.UP, P.CTL]); bc3Paint(s, 'bk617y', 1, P.BCS);
      setTx(s, 'bk617s1', m.v === 'up' ? '열림 (밀려 올라감)' : '닫힘', m.v === 'up' ? YEL : '#8a939b');
      setTx(s, 'bk617s2', m.v === 'down' ? '공급밸브에서 떨어짐 → 배기' : '공급밸브에 붙어 막힘', m.v === 'down' ? YEL : '#8a939b');
      t('bk617c1', `↑ 아래 제어공기실  ${f1(P.CTL)} ㎏/㎠`);
      t('bk617c2', `↓ 위 상부실 ${f1(P.UP)} + 스프링 (초크로 들어온 압력)`);
      t('bk617c3', { up: '▲ 제동: 공급밸브 열림', down: '▼ 완해: 배기밸브 열림', lap: '■ 유지: 공급 · 배기 모두 막힘' }[m.v]);
      t('bk617c4', { up: '공급공기 → 제동통 쪽 (초크로 상부실에도 압력)', down: '제동통 쪽 공기 → 배기밸브 가운데 통로 → 배기구', lap: '제동통 압력이 제어공기와 균형된 채로 유지' }[m.v]);
      ['up', 'down', 'lap'].forEach(k => { const r = e['bk617f' + k]; if (r) { r.style.stroke = m.v === k ? YEL : '#3a3f45'; r.style.fill = m.v === k ? 'rgba(255,207,90,.12)' : 'rgba(255,255,255,.03)'; } });
    },
  };
}

/* ===== HRDA 제동 장치 개관 (그림 6-20 ~ 6-23) ===== */
const blk = (x, y, w, h, t1, t2, part, o = {}) => (part ? `<g class="part" id="p-${part}" data-part="${part}">` : '<g>') + box(x, y, w, h, { rx: 6, dash: o.dash, stroke: o.stroke }) + T(x + w / 2, y + h / 2 + (t2 ? -3 : 5), t1, { cls: 'bkS', st: 'font-weight:700;fill:#d8dde2' }) + (t2 ? T(x + w / 2, y + h / 2 + 15, t2, { cls: 'bkS' }) : '') + '</g>';
const dchk = (x, y, lab) => `<g><rect x="${x - 16}" y="${y - 12}" width="32" height="24" rx="3" class="blk" style="fill:#1a1f23;stroke:${LINE};stroke-width:1.4"/><path d="M${x - 9} ${y - 7} L${x} ${y + 5} L${x + 9} ${y - 7}" style="fill:none;stroke:${INK};stroke-width:1.6"/></g>` + (lab ? T(x + 22, y + 4, lab, { a: 'start', cls: 'bkS' }) : '');
const sigw = (id, pts, col, lab, lp) => { const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3; return wire(id, pts, col, 2.4) + `<g id="bkw-${id}a" style="opacity:.35">${arrowHead(b[0], b[1], ang, col, 9)}</g>` + (lab ? T(lp[0], lp[1], lab, { cls: 'bkS', st: `fill:${col}`, a: lp[2] || 'middle' }) : ''); };
const sigPaint = (s, id, on) => { wirePaint(s, id, on); const a = s.el['bkw-' + id + 'a']; if (a) a.style.opacity = on ? 1 : 0.35; };
const cyl = (x, y, lab) => `<rect x="${x - 40}" y="${y}" width="80" height="30" rx="5" class="blk" style="fill:#101316;stroke:${LINE};stroke-width:1.6"/>` + T(x, y + 50, lab, { cls: 'bkS' });
const contact = (id, x, y, lab, lab2) => `<circle cx="${x - 13}" cy="${y}" r="3.5" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.6"/><circle cx="${x + 13}" cy="${y}" r="3.5" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.6"/><path id="${id}" d="M${x - 13} ${y} L${x + 13} ${y}" style="stroke:${INK};stroke-width:2.6;stroke-linecap:round"/>` + T(x, y - 14, lab, { cls: 'bkS' }) + (lab2 ? T(x, y + 22, lab2, { cls: 'bkS', st: 'font-size:11px' }) : '');
const contactPaint = (s, id, x, y, open) => { const e = s.el[id]; if (!e) return; const k = id + 'a'; s.m[k] = (s.m[k] ?? 0) + clamp((open ? 1 : 0) - (s.m[k] ?? 0), -0.1, 0.1); const a = s.m[k] * 0.55; e.setAttribute('d', `M${x - 13} ${y} L${(x - 13 + 26 * Math.cos(a)).toFixed(1)} ${(y - 26 * Math.sin(a)).toFixed(1)}`); e.style.stroke = open ? RED : INK; };

{ // 그림 6-20 상용제동
  const RO = { mr: 'l', bc: 'r' };
  const bou = (i, ox) => {
    const E = XF(ox + 95, 335, 0.62), R = rv3Flow(ox + 330, 440, 0.42, RO, { sup: 'rv' + i, ex: 'rvx' + i }, { mr: 'MR', bc: 'B' + i, up: 'B' + i, ctl: 'P' + i }), L = R.L, mr = L(28, 78), bc = L(282, 146), ct = L(-2, 354);
    return {
    pipes: [
      { pts: [[ox + 78, 640], [ox + 78, E(33, 47)[1]], E(33, 47)], c: 'MR', n: 'MR', e: [['epv' + i, 1]], ref: 10, w: 8 },
      { pts: [E(152, 80), [ox + 262, 385]], c: 'CP', n: 'P' + i, e: [['epv' + i, 1], ['epx' + i, -1]], ref: 4, w: 8 },
      { pts: [[ox + 430, 385], [ox + 358, 385]], c: 'SR', w: 8 },
      { pts: [[ox + 310, 415], [ox + 310, ct[1]], ct], c: 'CP', n: 'P' + i, ref: 4, w: 8 },
      { pts: [[ox + 262, 640], [ox + 262, mr[1]], mr], c: 'MR', n: 'MR', e: [['rv' + i, 1]], ref: 10, w: 8 },
      { pts: [bc, [ox + 492, bc[1]]], c: 'BC', n: 'B' + i, e: [['rv' + i, 1], ['rvx' + i, -1]], ref: 4, w: 8 },
      { pts: [[ox + 640, 501], [ox + 588, 501]], c: 'SB', w: 8 },
      { pts: [[ox + 540, 530], [ox + 540, 580], [ox + 556, 580]], c: 'BC', n: 'B' + i, e: [['rv' + i, 1], ['rvx' + i, -1]], ref: 4, w: 8 },
      { pts: [E(35, 47), E(48, 58), E(70, 62), E(110, 78), E(150, 80)], c: 'CP', e: [['epv' + i, 1]], w: 5, invis: true },
      { pts: [E(150, 80), E(100, 76), E(75, 66), E(75, 138), E(110, 132), E(150, 130)], c: 'CP', e: [['epx' + i, 1]], w: 5, invis: true },
      ...R.pipes,
    ],
    tanks: [...R.tanks, bc3Tank('B' + i, i, ox + 556, 558, 0.45)],
    puffs: [{ x: L(290, 232)[0], y: L(0, 232)[1], a: 0, e: [['rvx' + i, 1]], c: 'BC' }, { x: E(156, 130)[0], y: E(0, 130)[1], a: 0, e: [['epx' + i, 1]], c: 'CP' }],
    svg: epvSvg('bk20e' + i, ox + 95, 335, 0.62) + dcvSvg('bk20d' + i, ox + 310, 385, 0.8) + PART('bk_rv2', rv3Svg('bk20r' + i, ox + 330, 440, 0.42, RO)) + dcvSvg('bk20s' + i, ox + 540, 501, 0.8, 'BC', 'SB') + bc3Svg('bk20y' + i, ox + 556, 558, 0.45) + blk(ox + 430, 362, 130, 46, '비상제동밸브', '(EBV)', 'bk_ebv') +
      T(ox + 152, 497, '전공변환밸브 (EPV)', { cls: 'bkS' }) + T(ox + 322, 356, '복식역지밸브 (D형)', { cls: 'bkS' }) + T(ox + 395, 432, '중계밸브 (RV)', { cls: 'bkS' }) + T(ox + 540, 474, '복식역지밸브 (S형)', { cls: 'bkS' }) + T(ox + 646, 505, '← 보안제동', { cls: 'bkS', a: 'start' }) + T(ox + 600, 550, '제동통', { cls: 'bkS' }) + T(ox + 470, 555, '배기', { cls: 'bkS', a: 'start' }) + T(ox + 218, 425, '배기', { cls: 'bkS', a: 'start', st: 'transform:translate(-22px,12px)' }) +
      blk(ox + 95, 572, 135, 44, '공전전환기 (PEC)', '압력 → 전기 신호', 'bk_pec') + `<path d="M${ox + 540} 584 V620 H${ox + 215} V617" style="fill:none;stroke:#b8c0c7;stroke-width:1.6;stroke-dasharray:5 4"/>`,
    };
  };
  const A = bou('M', 0), B = bou('T', 780);
  FIG.h20 = {
    ok: 'bkh20', title: '그림 6-20 상용제동시스템 개념도',
    legend: [['MR', '주공기'], ['CP', '공기제동지령 압력 (EPV)'], ['BC', '제동통'], ['EX', '배기']],
    nodes: { MR: { v: 80, p0: 9, c: 'MR', max: 10 }, PM: { v: 0.4, p0: 0, c: 'CP', max: 4 }, BM: { v: 2, p0: 0, c: 'BC', max: 4 }, PT: { v: 0.4, p0: 0, c: 'CP', max: 4 }, BT: { v: 2, p0: 0, c: 'BC', max: 4 } },
    edges: ['M', 'T'].flatMap(i => [{ id: 'epv' + i, a: 'MR', b: 'P' + i, g: 0.5, set: 0 }, { id: 'epx' + i, a: 'P' + i, b: 'ATM', g: 0.5 }, { id: 'rv' + i, a: 'MR', b: 'B' + i, g: 0.45 }, { id: 'rvx' + i, a: 'B' + i, b: 'ATM', g: 0.45 }]).concat([{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }]),
    pipes: [{ pts: [[40, 640], [1580, 640]], c: 'MR', n: 'MR', ref: 10, w: 10 }, ...A.pipes, ...B.pipes],
    tanks: [...A.tanks, ...B.tanks],
    puffs: [...A.puffs, ...B.puffs],
    vals: [['PM', 170, 530], ['BM', 646, 530, 'start'], ['PT', 950, 530], ['BT', 1426, 530, 'start']],
    gauge: [['MR', '주공기'], ['PM', '구동차 지령'], ['BM', '구동차 제동통'], ['PT', '부수차 지령'], ['BT', '부수차 제동통']],
    start(s) { s.m = { Pc: 0, E: 0, AT: 0, AM: 0 }; s.set.epvM = 0; s.set.epvT = 0; },
    setMode(s, m, first) { if (!first) logEv(s, m === 'rel' ? '제동핸들 완해 → 27 · 28 · 29선 모두 OFF' : `제동핸들 ${m.slice(1)}단 → ${['27', '28', '29'].filter((_, b) => (+m.slice(1) >> b) & 1).join(' · ')}선 ON`); },
    ctl(s, dt) {
      const m = s.m, P = s.P, S = window.__S, n = { rel: 0, n1: 1, n3: 3, n5: 5, n7: 7 }[s.mode] || 0, ek = V(S, 'bkh20e');
      if (ek !== m.ek) { if (m.ek) logEv(s, { ok: '전기제동 충분 → 구동차 전기제동이 부수차 몫까지 부담', weak: '전기제동 부족 (저속) → 부족분을 공기 제동으로', none: '전기제동 없음 → 전부 공기 제동' }[ek]); m.ek = ek; }
      m.n = n; const Eav = { ok: 2, weak: 0.6, none: 0 }[ek];
      m.Pc += clamp(n / 7 - m.Pc, -0.3 * dt, 0.3 * dt);
      const tE = Math.min(Eav, 2 * m.Pc); m.E += clamp(tE - m.E, -1.2 * dt, 0.35 * dt);
      const D = Math.max(0, 2 * m.Pc - m.E); m.AT = Math.min(D, m.Pc); m.AM = clamp(D - m.AT, 0, m.Pc);
      ['M', 'T'].forEach(i => { const tg = (i === 'M' ? m.AM : m.AT) * 3.5; s.set['epv' + i] = tg; const e = 'ep' + i, st = m[e] = follow(s, e, m[e] || 'lap', tg - P['P' + i], null, 0.04); s.op['epv' + i] = st === 'up'; s.op['epx' + i] = st === 'down' && s.thr[e]; rvCtl(s, i, P['P' + i]); });
      if (P.MR < 8.5) m.comp = true; if (P.MR > 9) m.comp = false; s.op.comp = !!m.comp;
    },
    tick(s, dt) { brakeTick(s, dt, 'M', s.P.BM * 1.4); brakeTick(s, dt, 'T', s.P.BT * 1.4); },
    svg() {
      let h = MDEF;
      [62, 82, 102].forEach((y, b) => { h += wire('L' + b, [[60, y], [1560, y]], '#ffa64d') + T(52, y + 4, ['27', '28', '29'][b], { a: 'end', cls: 'bkS' }) + `<circle cx="${150 + b * 25}" cy="${y}" r="3.5" style="fill:${INK}"/><path d="M${150 + b * 25} ${y} V150" style="stroke:#5b636b;stroke-width:1.4"/>`; });
      h += `<path d="M790 50 V112 M810 50 V112" style="stroke:#3a4148;stroke-dasharray:4 4"/>`;
      h += blk(90, 150, 240, 80, '제동제어장치 (EOD)', '제동패턴 연산', 'bk_eod') + blk(470, 150, 230, 80, '견인제어장치 (TCU)', '유도전동기 전기제동', 'bk_tcu');
      h += `<path d="M20 172 H86 M20 206 H86" style="stroke:#7fb4ff;stroke-width:3"/>` + arrowHead(90, 172, 0, '#7fb4ff') + arrowHead(90, 206, 0, '#7fb4ff') + T(20, 158, '공기스프링', { a: 'start', cls: 'bkS', st: 'fill:#7fb4ff' }) + T(20, 222, '(응하중)', { a: 'start', cls: 'bkS', st: 'fill:#7fb4ff' });
      h += sigw('pat', [[330, 172], [466, 172]], RED, '제동패턴', [398, 164]) + sigw('fb', [[470, 210], [334, 210]], '#5aa9ff', '피드백', [402, 228]);
      h += sigw('acM', [[200, 230], [200, 290], [236, 290], [236, 447], [166, 447]], '#ffa64d', '공기제동지령', [190, 262, 'end']) + sigw('acT', [[260, 230], [260, 272], [1016, 272], [1016, 447], [946, 447]], '#ffa64d', '공기제동지령 → 부수차', [600, 264]);
      h += `<rect x="60" y="300" width="700" height="368" rx="10" style="fill:none;stroke:#5b636b;stroke-dasharray:6 5"/><rect x="840" y="300" width="720" height="368" rx="10" style="fill:none;stroke:#5b636b;stroke-dasharray:6 5"/>`;
      h += T(250, 292, '구동차 (M · M′) — 제동작용장치 BOU', { a: 'start', cls: 'bkS', st: `fill:${YEL}` }) + T(1030, 292, '부수차 (TC · T1 · T) — BOU', { a: 'start', cls: 'bkS', st: `fill:${YEL}` }) + T(20, 662, '주공기', { a: 'start', cls: 'bkS' });
      h += A.svg + B.svg;
      h += `<path d="M95 600 H66 V240 H90" style="fill:none;stroke:#8a939b;stroke-width:1.4;stroke-dasharray:5 4"/>` + T(940, 566, '→ EOD로', { cls: 'bkS' });
      // 막대그래프
      h += `<g transform="translate(760 126)">${T(200, 0, '필요 총 제동력 (제동패턴)', { a: 'end', cls: 'bkS' })}<rect x="210" y="-12" width="560" height="16" rx="3" style="fill:rgba(255,255,255,.04);stroke:#3a3f45"/><rect id="bk20pb" x="210" y="-12" width="0" height="16" rx="3" style="fill:${RED};fill-opacity:.55"/>` +
        `${T(200, 36, '전기 + 공기', { a: 'end', cls: 'bkS' })}<rect x="210" y="24" width="560" height="16" rx="3" style="fill:rgba(255,255,255,.04);stroke:#3a3f45"/><rect id="bk20eb" x="210" y="24" width="0" height="16" style="fill:${GRN};fill-opacity:.7"/><rect id="bk20tb" x="210" y="24" width="0" height="16" style="fill:${C.BC};fill-opacity:.7"/><rect id="bk20mb" x="210" y="24" width="0" height="16" style="fill:${C.CP};fill-opacity:.8"/>` +
        `<g transform="translate(210 62)"><rect width="12" height="12" style="fill:${GRN}"/>${T(18, 11, '전기제동 (구동차)', { a: 'start', cls: 'bkS' })}<rect x="160" width="12" height="12" style="fill:${C.BC}"/>${T(178, 11, '부수차 공기', { a: 'start', cls: 'bkS' })}<rect x="290" width="12" height="12" style="fill:${C.CP}"/>${T(308, 11, '구동차 공기', { a: 'start', cls: 'bkS' })}</g><text id="bk20tx" x="210" y="100" class="bkS"></text></g>`;
      h += `<text id="bk20nt" x="345" y="138" class="bkV" style="fill:#ffa64d"></text>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, n = m.n || 0;
      [0, 1, 2].forEach(b => wirePaint(s, 'L' + b, (n >> b) & 1));
      ['M', 'T'].forEach(i => { const P = s.P, p = P['P' + i], b = P['B' + i], cmd = (i === 'M' ? m.AM : m.AT) > 0.01; epvPaint(s, 'bk20e' + i, s.op['epv' + i] ? 'up' : s.op['epx' + i] || !cmd ? 'down' : 'lap', P.MR, p, cmd); dcvPaint(s, 'bk20d' + i, p, 0, 4); rv3Paint(s, 'bk20r' + i, s.op['rv' + i] ? 'up' : s.op['rvx' + i] || p < 0.08 ? 'down' : 'lap', [P.MR, b, b, p]); dcvPaint(s, 'bk20s' + i, b, 0, 4); bc3Paint(s, 'bk20y' + i, i, b); });
      sigPaint(s, 'pat', m.Pc > 0.01); sigPaint(s, 'fb', m.E > 0.01); sigPaint(s, 'acM', m.AM > 0.01); sigPaint(s, 'acT', m.AT > 0.01);
      const W = 280, set = (id, x, w) => { if (e[id]) { e[id].setAttribute('x', (210 + x).toFixed(1)); e[id].setAttribute('width', Math.max(0, w).toFixed(1)); } };
      set('bk20pb', 0, 2 * m.Pc * W); set('bk20eb', 0, m.E * W); set('bk20tb', m.E * W, m.AT * W); set('bk20mb', (m.E + m.AT) * W, m.AM * W);
      if (e.bk20tx) e.bk20tx.textContent = m.Pc < 0.01 ? '완해 — 제동력 없음' : m.AT + m.AM < 0.02 ? '전기제동이 제동패턴을 모두 부담 (일괄교차 Cross Blending)' : m.AM > 0.02 ? '전기제동 부족 → 부수차 공기 + 구동차 공기로 보충' : '전기제동 부족분 → 부수차 공기부터 보충';
      if (e.bk20nt) e.bk20nt.textContent = n ? `제동핸들 ${n}단 : ${['27', '28', '29'].filter((_, b) => (n >> b) & 1).join(' · ')} ON` : '제동핸들 완해 : 모두 OFF';
    },
  };
}

{ // 그림 6-21 비상제동
  const FR = [[60, '앞 TC'], [560, 'M · M′ · T · T1'], [1060, '후부 TC']];
  const CT = [['han', 95, '제동제어기', ''], ['emr1', 165, 'EMR1', 'ATC/ATS'], ['emr2', 240, 'EMR2', 'DSD'], ['rsos2', 310, 'RSOS2', ''], ['ebs1', 370, 'EBS1', ''], ['ebs2', 425, 'EBS2', ''], ['mrps', 485, 'MRPS', '6.0~7.0'], ['mrpsR', 1110, 'MRPS', '6.0~7.0'], ['ebs1R', 1290, 'EBS1', ''], ['ebs2R', 1350, 'EBS2', ''], ['rsos1', 1420, 'RSOS1', '']];
  const RO = { mr: 'r', bc: 'r' };
  const car = (i, ox) => {
    const E = XF(ox + 200, 320, 0.8), R = rv3Flow(ox + 150, 455, 0.42, RO, { sup: 'rv' + i, ex: 'rvx' + i }, { mr: 'MR', bc: 'B' + i, up: 'B' + i, ctl: 'E' + i }), L = R.L, yb = L(0, 146)[1];
    return {
    pipes: [
      { pts: [[ox + 322, 640], [ox + 322, L(0, 78)[1]]], c: 'MR', n: 'MR', e: [['vl' + i, 1], ['rv' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 322, L(0, 78)[1]], L(282, 78)], c: 'MR', n: 'MR', e: [['rv' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 322, L(0, 78)[1]], [ox + 322, 440], [ox + 392, 440], [ox + 392, 420]], c: 'MR', n: 'MR', e: [['vl' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 335, 400], E(102, 100)], c: 'SR', n: 'V' + i, e: [['vl' + i, 1]], ref: 5, w: 8 },
      { pts: [E(-2, 57), [ox + 178, 365.6]], c: 'SR', n: 'E' + i, e: [['ebv' + i, 1], ['ebx' + i, -1]], ref: 5, w: 8 },
      { pts: [[ox + 24, 365.6], [ox + 82, 365.6]], c: 'CP', w: 8 },
      { pts: [[ox + 130, 395], [ox + 130, L(0, 354)[1]], L(-2, 354)], c: 'SR', n: 'E' + i, e: [['ebv' + i, 1], ['ebx' + i, -1]], ref: 5, w: 8 },
      { pts: [L(282, 146), [ox + 345, yb]], c: 'BC', n: 'B' + i, e: [['rv' + i, 1], ['rvx' + i, -1]], ref: 5, w: 8 },
      { pts: [E(100, 100), E(60, 98), E(60, 76), E(36, 66), E(0, 57)], c: 'SR', e: [['ebv' + i, 1]], w: 6, invis: true },
      { pts: [E(0, 57), E(38, 52), E(40, 34), E(42, -8)], c: 'SR', e: [['ebx' + i, 1]], w: 6, invis: true },
      ...R.pipes,
    ],
    tanks: [...R.tanks.map(t => ({ ...t, c: t.n === 'E' + i ? 'SR' : undefined })), bc3Tank('B' + i, i, ox + 345, yb - 48 * 0.42, 0.42)],
    puffs: [{ x: L(290, 232)[0], y: L(0, 232)[1], a: 0, e: [['rvx' + i, 1]], c: 'BC' }, { x: E(42, -12)[0], y: E(0, -12)[1], a: -110, e: [['ebx' + i, 1]], c: 'SR' }],
    svg: `<rect x="${ox}" y="252" width="478" height="416" rx="10" style="fill:none;stroke:#5b636b;stroke-dasharray:6 5"/>` + T(ox + 10, 270, 'B.O.U', { a: 'start', cls: 'bkS', st: `fill:${YEL}` }) +
      wire('c' + i, [[ox + 261, 170], [ox + 261, 262]], '#ffb347') + `<circle cx="${ox + 261}" cy="170" r="4.5" style="fill:${INK}"/>` + ebvSvg(`bk21v${i}`, ox + 200, 320, 0.8) + blk(ox + 335, 372, 115, 46, '응하중밸브', '(VLV)', 'bk_vlv') +
      `<g style="fill:#20252a;stroke:#7fb4ff;stroke-width:1.8"><rect x="${ox + 362}" y="312" width="60" height="7" rx="2"/><rect x="${ox + 356}" y="319" width="72" height="11" rx="5.5"/><rect x="${ox + 356}" y="330" width="72" height="11" rx="5.5"/><rect x="${ox + 362}" y="341" width="60" height="6" rx="2"/></g>` + fatArrow(ox + 392, 349, ox + 392, 370, 7, '#7fb4ff') + T(ox + 392, 304, '공기스프링 (하중)', { cls: 'bkS', st: 'fill:#7fb4ff' }) +
      dcvSvg(`bk21d${i}`, ox + 130, 365.6, 0.8) + T(ox + 192, 334, '비상제동밸브 (EBV)', { a: 'end', cls: 'bkS' }) + `<text id="bk21t${i}" x="${ox + 192}" y="306" class="bkS" text-anchor="end"></text>` + T(ox + 122, 412, '복식역지밸브', { a: 'end', cls: 'bkS' }) + T(ox + 12, 346, 'EPV에서', { a: 'start', cls: 'bkS' }) +
      PART('bk_rv2', rv3Svg(`bk21r${i}`, ox + 150, 455, 0.42, { ...RO, ctl: 'SR' })) + T(ox + 214, 447, '중계밸브 (RV)', { cls: 'bkS' }) + T(ox + 276, L(0, 232)[1] + 20, '배기', { a: 'start', cls: 'bkS' }) + bc3Svg(`bk21y${i}`, ox + 345, yb - 48 * 0.42, 0.42, { arc: true }) + T(ox + 372, yb - 30, '제동통', { cls: 'bkS' }),
    };
  };
  const cars = FR.map(([ox], j) => car(j + 1, ox));
  FIG.h21 = {
    ok: 'bkh21', title: '그림 6-21 비상제동시스템 개념도 — 비상제동 Loop (31선 → 32선)',
    legend: [['MR', '주공기'], ['SR', '비상제동 공기 (응하중)'], ['BC', '제동통'], ['EX', '배기']],
    nodes: { MR: { v: 60, p0: 9, c: 'MR', max: 10 }, ...Object.fromEntries([1, 2, 3].flatMap(i => [['V' + i, { v: 0.6, p0: 4.2, c: 'SR', max: 5 }], ['E' + i, { v: 0.4, p0: 0, c: 'SR', max: 5 }], ['B' + i, { v: 2, p0: 0, c: 'BC', max: 5 }]])) },
    edges: [1, 2, 3].flatMap(i => [{ id: 'vl' + i, a: 'MR', b: 'V' + i, g: 1.2, set: 4.2 }, { id: 'ebv' + i, a: 'V' + i, b: 'E' + i, g: 0.6 }, { id: 'ebx' + i, a: 'E' + i, b: 'ATM', g: 0.5 }, { id: 'rv' + i, a: 'MR', b: 'B' + i, g: 0.5 }, { id: 'rvx' + i, a: 'B' + i, b: 'ATM', g: 0.5 }]).concat([{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }, { id: 'leak', a: 'MR', b: 'ATM', g: 4 }]),
    pipes: [{ pts: [[40, 640], [1560, 640]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['leak', -1]] }, ...cars.flatMap(c => c.pipes)],
    tanks: cars.flatMap(c => c.tanks),
    puffs: [...cars.flatMap(c => c.puffs), { x: 40, y: 640, a: 180, e: [['leak', 1]], c: 'MR', sp: 60 }],
    vals: [['MR', 1560, 632, 'end'], ...[0, 500, 1000].flatMap((d, j) => [['V' + (j + 1), d + 356, 433], ['E' + (j + 1), d + 176, 440, 'end'], ['B' + (j + 1), d + 448, 566]])],
    gauge: [['MR', '주공기'], ['B1', '앞 TC 제동통'], ['B2', '중간 차 제동통'], ['B3', '후부 TC 제동통']],
    start(s) { s.m = { mrps: false }; },
    setMode(s, m, first) { if (!first) logEv(s, { ok: '평상: 비상제동 Loop 회로 구성 → 각 차 EBV 상시 여자', han: '제동핸들 비상 위치 → Loop 차단', ebs: 'EBS(비상제동 스위치) 취급 → Loop 차단', emr1: 'ATC/ATS 동작 → EMR1 접점 열림', emr2: 'DSD (기관사 안전장치) 동작 → EMR2 접점 열림', mrps: '주공기 압력이 떨어지는 중 … 6.0 밑이면 MRPS 열림', sep: '열차 분리 → 31 · 32선이 끊어짐' }[m]); },
    ctl(s) {
      const m = s.m, P = s.P, md = s.mode;
      s.op.leak = md === 'mrps' && P.MR > 5.4; s.op.comp = md !== 'mrps' && P.MR < 8.5;
      if (P.MR < 6.0) m.mrps = true; if (P.MR >= 7.0) m.mrps = false;
      const op = { han: md === 'han', emr1: md === 'emr1', emr2: md === 'emr2', ebs1: md === 'ebs', mrps: m.mrps, mrpsR: m.mrps };
      m.open = op; const loop = !Object.values(op).some(Boolean) && md !== 'sep';
      if (loop !== m.loop && m.loop != null) logEv(s, loop ? 'Loop 회로 복귀 → EBV 여자 → 비상제동 완해' : 'Loop 회로 끊어짐 → 전 차량 EBV 무여자 → 비상제동 (Fail Safe)');
      m.loop = loop;
      [1, 2, 3].forEach(i => { s.op['vl' + i] = true; s.op['ebv' + i] = !loop; s.op['ebx' + i] = loop; rvCtl(s, i, P['E' + i]); });
    },
    tick(s, dt) { [1, 2, 3].forEach(i => brakeTick(s, dt, i, s.P['B' + i])); },
    svg() {
      let h = MDEF;
      h += wire('31', [[60, 110], [1500, 110]], '#ffa64d', 2.4) + wire('32', [[1500, 110], [1500, 170], [60, 170]], '#ffa64d', 2.4);
      h += T(52, 114, '31', { a: 'end', cls: 'bkS' }) + T(52, 174, '32', { a: 'end', cls: 'bkS' }) + T(60, 92, '제동제어기 (전원) →', { a: 'start', cls: 'bkS', st: 'transform:translate(-6px,-14px)' });
      h += `<rect x="64" y="128" width="26" height="24" rx="3" style="fill:none;stroke:#8a939b;stroke-dasharray:3 3"/>` + T(77, 162, '', {}) + T(100, 145, 'EBCOS', { a: 'start', cls: 'bkS', st: 'font-size:11px' });
      CT.forEach(([k, x, a, b]) => { h += PART('bk_' + k.replace(/R$/, '').replace(/\d$/, ''), contact('bk21k' + k, x, 110, a, b)); });
      [540, 1040].forEach(x => { h += `<path d="M${x} 96 V184" style="stroke:#3a4148;stroke-dasharray:4 4"/><path id="bk21x${x}" d="M${x - 9} 101 L${x + 9} 119 M${x + 9} 101 L${x - 9} 119 M${x - 9} 161 L${x + 9} 179 M${x + 9} 161 L${x - 9} 179" style="stroke:${RED};stroke-width:3;opacity:0"/>`; });
      FR.forEach(([ox, nm], j) => { h += cars[j].svg + T(ox + 4, 246, nm, { cls: 'bkV', a: 'start', st: `fill:${YEL}` }); });
      h += T(20, 662, '주공기', { a: 'start', cls: 'bkS' });
      h += `<text id="bk21st" x="800" y="214" class="bkV" text-anchor="middle"></text>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, op = m.open || {};
      wirePaint(s, '31', m.loop); wirePaint(s, '32', m.loop);
      CT.forEach(([k, x]) => contactPaint(s, 'bk21k' + k, x, 110, !!op[k]));
      [1, 2, 3].forEach(i => { wirePaint(s, 'c' + i, m.loop); const P = s.P, E = P['E' + i], b = P['B' + i]; ebvPaint(s, `bk21v${i}`, m.loop, E, P['V' + i]); dcvPaint(s, `bk21d${i}`, 0, E); rv3Paint(s, `bk21r${i}`, s.op['rv' + i] ? 'up' : s.op['rvx' + i] || E < 0.08 ? 'down' : 'lap', [P.MR, b, b, E]); bc3Paint(s, `bk21y${i}`, i, b); setTx(s, `bk21t${i}`, m.loop ? '여자 (밸브 ↓ · 배기)' : '무여자 (밸브 ↑ · 공급)', m.loop ? GRN : RED); });
      const x = e.bk21x1040; if (x) x.style.opacity = s.mode === 'sep' ? 1 : 0;
      if (e.bk21st) { e.bk21st.textContent = m.loop ? 'Loop 구성 → EBV 여자 (평상: 비상제동 안 걸림)' : 'Loop 끊어짐 → EBV 무여자 → 전 차량 비상제동'; e.bk21st.style.fill = m.loop ? GRN : RED; }
    },
  };
}

{ // 그림 6-22 보안제동
  const car = (i, ox) => {
    const PR = XF(ox + 300, 295, 0.8), B = XF(ox + 470, 240, 0.9), p1 = PR(20, 44), p2 = PR(132, 74), b1 = B(-2, 125), b2 = B(112, 66);
    return {
    pipes: [
      { pts: [[ox + 40, 600], [ox + 40, 482]], c: 'MR', n: 'MR', e: [['chk' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 40, 450], [ox + 40, p1[1]], [ox + 60, p1[1]]], c: 'SB', n: 'R' + i, e: [['chk' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 262, p1[1]], p1], c: 'SB', n: 'R' + i, e: [['prv' + i, 1]], ref: 10, w: 8 },
      { pts: [p1, PR(38, 50), PR(38, 60), PR(100, 74), p2], c: 'SB', e: [['prv' + i, 1]], w: 6, invis: true },
      { pts: [p2, [ox + 436, p2[1]], [ox + 436, b1[1]], b1], c: 'SB', n: 'Q' + i, e: [['prv' + i, 1]], ref: 5, w: 8 },
      { pts: [b1, B(30, 124), B(47, 92), B(47, 72), b2], c: 'BC', e: [['sc' + i, 1]], w: 7, invis: true },
      { pts: [b2, B(70, 60), B(64, 42), B(30, 24), B(-2, 24)], c: 'BC', e: [['scx' + i, 1]], w: 7, invis: true },
      { pts: [b2, [ox + 590, b2[1]], [ox + 590, 410], [ox + 602, 410]], c: 'BC', n: 'S' + i, e: [['sc' + i, 1], ['scx' + i, -1]], ref: 5, w: 8 },
      { pts: [[ox + 725, 352], [ox + 725, 410], [ox + 698, 410]], c: 'BC', w: 8 },
      { pts: [[ox + 650, 440], [ox + 650, 470], [ox + 470, 470], [ox + 470, 526], [ox + 490, 526]], c: 'BC', n: 'S' + i, e: [['sc' + i, 1], ['scx' + i, -1]], ref: 5, w: 8 },
    ],
    tanks: [{ n: 'R' + i, box: [ox + 161, p1[1], 202, 62], part: 'bk_scr', ref: 10, c: 'SB' }, { n: 'Q' + i, box: [...PR(65, 80), 90, 30], noDraw: true, ref: 5, dens: 220 }, { n: 'Q' + i, box: [...B(55, 128), 84, 34], noDraw: true, ref: 5, dens: 220 }, { n: 'S' + i, box: [...B(55, 67), 88, 30], noDraw: true, ref: 5, dens: 220 }, bc3Tank('S' + i, i, ox + 490, 526 - 48 * 0.6, 0.6)],
    puffs: [{ x: B(-8, 24)[0], y: B(0, 24)[1], a: 180, e: [['scx' + i, 1]], c: 'BC' }],
    svg: wire('c' + i, [[ox + 496, 90], [ox + 496, 176]], '#b08cff') + `<circle cx="${ox + 496}" cy="90" r="4.5" style="fill:${INK}"/>` + sbvSvg(`bk22v${i}`, ox + 470, 240, 0.9) + prvSvg(`bk22p${i}`, ox + 300, 295, 0.8) + PART('bk_chk', chk(ox + 40, 466, -90, 1.2)) + T(ox + 60, 471, '역지밸브', { a: 'start', cls: 'bkS' }) +
      T(ox + 590, 204, '보안제동전자밸브', { a: 'start', cls: 'bkS' }) + T(ox + 590, 222, '(ScBV)', { a: 'start', cls: 'bkS' }) + `<text id="bk22t${i}" x="${ox + 590}" y="240" class="bkS" text-anchor="start"></text>` + T(ox + 458, 230, '배기', { a: 'end', cls: 'bkS' }) + T(ox + 352, 472, '압력조정밸브 (PRV)', { cls: 'bkS' }) + T(ox + 352, 490, '4㎏/㎠로 조정', { cls: 'bkS', st: `fill:${C.SB}` }) + T(ox + 288, 424, '조정스프링', { a: 'end', cls: 'bkS' }) +
      blk(ox + 670, 300, 100, 50, 'BOU', '(상용 & 비상)', 'bk_bou') + dcvSvg(`bk22d${i}`, ox + 650, 410, 0.8, 'BC', 'BC') + T(ox + 575, 452, '이중역지밸브 (S형)', { cls: 'bkS' }) + bc3Svg(`bk22y${i}`, ox + 490, 526 - 48 * 0.6, 0.6) + T(ox + 530, 580, '제동통', { cls: 'bkS' }) + T(ox + 693, 531, '차륜', { cls: 'bkS' }),
    };
  };
  const cars = [car(1, 0), car(2, 780)];
  FIG.h22 = {
    ok: 'bkh22', title: '그림 6-22 보안제동시스템 개념도',
    legend: [['MR', '주공기'], ['SB', '보안제동공기통 공기'], ['BC', '제동통으로'], ['EX', '배기']],
    nodes: { MR: { v: 30, p0: 9, c: 'MR', max: 10 }, R1: { v: 4, p0: 9, c: 'SB', max: 10 }, R2: { v: 4, p0: 9, c: 'SB', max: 10 }, Q1: { v: 0.6, p0: 4, c: 'SB', max: 5 }, Q2: { v: 0.6, p0: 4, c: 'SB', max: 5 }, S1: { v: 1.5, p0: 0, c: 'BC', max: 5 }, S2: { v: 1.5, p0: 0, c: 'BC', max: 5 } },
    edges: [1, 2].flatMap(i => [{ id: 'chk' + i, a: 'MR', b: 'R' + i, g: 0.4, chk: true }, { id: 'prv' + i, a: 'R' + i, b: 'Q' + i, g: 0.9, set: 4 }, { id: 'sc' + i, a: 'Q' + i, b: 'S' + i, g: 0.6 }, { id: 'scx' + i, a: 'S' + i, b: 'ATM', g: 0.5 }]).concat([{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }, { id: 'leak', a: 'MR', b: 'ATM', g: 3 }]),
    pipes: [{ pts: [[40, 600], [1560, 600]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['leak', -1]] }, ...cars.flatMap(c => c.pipes)],
    tanks: cars.flatMap(c => c.tanks),
    puffs: [...cars.flatMap(c => c.puffs), { x: 40, y: 600, a: 180, e: [['leak', 1]], c: 'MR', sp: 60 }],
    vals: [['MR', 1560, 592, 'end'], ['R1', 161, 348], ['R2', 941, 348], ['Q1', 449, 416], ['Q2', 1229, 416], ['S1', 600, 580], ['S2', 1380, 580]],
    gauge: [['MR', '주공기'], ['R1', '보안제동공기통'], ['S1', '앞차 제동통'], ['S2', '뒤차 제동통']],
    start(s) { s.m = {}; },
    setMode(s, m, first) { if (!first) logEv(s, { ok: '평상: ScBS 정상 → 33선 무가압', scbs: 'ScBS 취급 → 33선 → 각 차 ScBV 여자 → 4㎏/㎠ 공기 → 제동통', nomr: '주공기가 빠짐(상용 · 비상 불가) → ScBS 취급: 역지밸브 덕에 ScR 공기로 제동', off: 'ScBS 복귀 → ScBV 무여자 → 제동통 공기 배기 (완해)' }[m]); },
    ctl(s) { const md = s.mode, P = s.P, on = md === 'scbs' || md === 'nomr'; s.m.on = on; s.op.leak = md === 'nomr' && P.MR > 0.05; s.op.comp = md !== 'nomr' && P.MR < 8.5; [1, 2].forEach(i => { s.op['chk' + i] = true; s.op['prv' + i] = true; s.op['sc' + i] = on; s.op['scx' + i] = !on; }); },
    tick(s, dt) { [1, 2].forEach(i => brakeTick(s, dt, i, s.P['S' + i])); },
    svg() {
      let h = MDEF + wire('33', [[150, 90], [1540, 90]], '#b08cff', 2.4) + T(1540, 82, '33선', { a: 'end', cls: 'bkS' });
      h += PART('bk_scbs', `${box(60, 70, 90, 40, { rx: 6 })}<path id="bk22sw" d="M80 98 L130 98" style="stroke:${INK};stroke-width:3;stroke-linecap:round"/>`) + T(105, 128, '보안제동스위치 (ScBS)', { cls: 'bkS' });
      h += `<path d="M800 60 V600" style="stroke:#3a4148;stroke-dasharray:6 6"/>` + T(400, 646, '앞 TC', { cls: 'bkV', st: `fill:${YEL}` }) + T(1180, 646, '다른 차량', { cls: 'bkV', st: `fill:${YEL}` }) + T(60, 626, '주공기', { a: 'start', cls: 'bkS' });
      h += cars.map(c => c.svg).join('');
      h += [0, 780].map(ox => T(ox + 161, 290, '보안제동공기통 (ScR)', { cls: 'bkS' })).join('');
      h += `<text id="bk22st" x="800" y="40" class="bkV" text-anchor="middle" style="transform:translate(-300px,0)"></text>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el; wirePaint(s, '33', m.on);
      [1, 2].forEach(i => { wirePaint(s, 'c' + i, m.on); const P = s.P; sbvPaint(s, `bk22v${i}`, m.on, P['S' + i], P['Q' + i]); prvPaint(s, `bk22p${i}`, (s.q['prv' + i] || 0) > 0.008, P['R' + i], P['Q' + i]); dcvPaint(s, `bk22d${i}`, P['S' + i], 0); bc3Paint(s, `bk22y${i}`, i, P['S' + i]); setTx(s, `bk22t${i}`, m.on ? '여자 → 아래 밸브 열림' : '무여자 → 배기 쪽 열림', m.on ? '#ffa64d' : '#8a939b'); });
      if (e.bk22sw) e.bk22sw.setAttribute('d', m.on ? 'M80 98 L130 82' : 'M80 98 L130 98');
      if (e.bk22st) { e.bk22st.textContent = s.mode === 'nomr' ? (s.P.MR < 1 ? '주공기 없음 — 상용 · 비상 불가, 보안제동은 ScR 공기로 동작' : '주공기가 빠지는 중 …') : m.on ? '보안제동 체결 (상용 · 비상과 별개의 회로 · 공기 경로)' : '보안제동 완해'; e.bk22st.style.fill = m.on ? '#ffa64d' : '#b8c0c7'; }
    },
  };
}

{ // 그림 6-23 주차제동
  FIG.h23 = {
    ok: 'bkh23', title: '그림 6-23 주차제동시스템 개념도 (TC차 앞 대차)',
    legend: [['MR', '주공기관'], ['SR', '주차제동통 공기'], ['BC', 'BOU (상용 · 비상)'], ['EX', '배기']],
    nodes: { MR: { v: 20, p0: 9, c: 'MR', max: 10 }, PL: { v: 1, p0: 9, c: 'SR', max: 10 }, PC: { v: 1.2, p0: 9, c: 'SR', max: 10 }, BO: { v: 0.8, p0: 0, c: 'BC', max: 5 } },
    edges: [{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }, { id: 'leak', a: 'MR', b: 'ATM', g: 1.5 }, { id: 'pbs', a: 'MR', b: 'PL', g: 0.5 }, { id: 'pbx', a: 'PL', b: 'ATM', g: 0.45 }, { id: 'dA', a: 'PL', b: 'PC', g: 0.8 }, { id: 'dB', a: 'BO', b: 'PC', g: 0.8 }, { id: 'bou', a: 'SRC', b: 'BO', g: 0.5, src: 3.0 }, { id: 'boux', a: 'BO', b: 'ATM', g: 0.5 }],
    pipes: [
      { pts: [[60, 120], [420, 120]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['leak', -1]] },
      { pts: [[420, 120], [1090, 120]], c: 'MR', n: 'MR', ref: 10, w: 10 },
      { pts: [[420, 120], [420, 184]], c: 'MR', n: 'MR', e: [['pbs', 1]], ref: 10 },
      { pts: [[420, 184], [420, 276]], c: 'MR', e: [['pbs', 1]], w: 9, invis: true },
      { pts: [[420, 276], [420, 230], [466, 230]], c: 'SR', e: [['pbx', 1]], w: 9, invis: true },
      { pts: [[467, 230], [505, 230]], c: 'SR', e: [['pbx', 1]], w: 9 },
      { pts: [[420, 276], [420, 330], [462, 330]], c: 'SR', n: 'PL', e: [['pbs', 1], ['pbx', -1]], ref: 10 },
      { pts: [[820, 330], [700, 330], [578, 330]], c: 'BC', n: 'BO', e: [['dB', 1]], ref: 5 },
      { pts: [[700, 330], [700, 470]], c: 'BC', n: 'BO', e: [['bou', 0.5], ['boux', -0.5]], ref: 5 },
      { pts: [[520, 366], [520, 472]], c: 'SR', n: 'PC', e: [['dA', 1], ['dB', 1]], ref: 10 },
      { pts: [[520, 412], [230, 412], [230, 386]], c: 'SR', n: 'PC', e: [['dA', 0.15], ['dB', 0.15]], ref: 10, w: 8 },
    ],
    tanks: [{ n: 'PC', box: s => { const x = 458 + (s.m.d || 0); return [(x + 612) / 2, 545, 612 - x, 140]; }, ref: 10, dens: 260 }, { n: 'BO', box: s => { const x = 742 + Math.max(s.m.d || 0, s.m.d2 || 0); return [(626 + x) / 2, 545, x - 626, 140]; }, ref: 5, dens: 260 }, { n: 'PC', box: s => { const y = 366 - 22 * (s.m.up || 0); return [230, (y + 382) / 2, 62, 382 - y]; }, ref: 10, dens: 140 }],
    puffs: [{ x: 508, y: 230, a: 0, e: [['pbx', 1]], c: 'SR' }, { x: 60, y: 120, a: 180, e: [['leak', 1]], c: 'MR', sp: 60 }, { x: 952, y: 330, a: 0, e: [['boux', 1]], c: 'BC' }],
    vals: [['MR', 1090, 106, 'end'], ['PL', 408, 314, 'end'], ['PC', 535, 612], ['BO', 690, 612]],
    gauge: [['MR', '주공기관'], ['PL', '주차제동 스위치 뒤'], ['PC', '주차제동통'], ['BO', 'BOU 상용']],
    start(s) { s.m = { d: 0, pbps: false }; },
    setMode(s, m, first) { if (!first) logEv(s, { ok: '평상: PBS 완해 위치 → 주공기가 주차제동통 스프링을 눌러 둠', pbs: 'PBS 주차 위치 → 주차제동통 공기 배출 → 스프링 힘으로 제동', rel: 'PBS 완해 위치 → 주공기 공급 → 스프링 눌림 → 완해', low: '주공기 압력이 떨어지는 중 → 스프링이 이기면 자동 체결', svc: 'PBS 주차 + 상용제동: 이중역지밸브가 높은 쪽(BOU) 공기를 주차제동통으로' }[m]); },
    ctl(s) {
      const md = s.mode, P = s.P, m = s.m, park = md === 'pbs' || md === 'svc';
      s.op.leak = md === 'low' && P.MR > 2; s.op.comp = md !== 'low' && P.MR < 8.5;
      s.op.pbs = !park; s.op.pbx = park; s.op.bou = md === 'svc' && P.BO < 3; s.op.boux = md !== 'svc';
      s.op.dA = P.PL >= P.BO; s.op.dB = P.BO > P.PL;
      const was = m.pbps; if (P.PC < 6.0) m.pbps = true; if (P.PC > 7.0) m.pbps = false; if (was !== m.pbps) logEv(s, m.pbps ? 'PBPS: 6.0 밑 → 주차제동 체결 신호 (모니터 · 동력 운전 차단)' : 'PBPS: 7.0 넘음 → 주차제동 완해 신호');
      m.park = park;
    },
    tick(s, dt) {
      const m = s.m, f = clamp((5 - s.P.PC) / 3.5, 0, 1); m.f = f; m.d += clamp(f * 26 - m.d, -34 * dt, 34 * dt);
      m.d2 = (m.d2 || 0) + clamp(clamp((s.P.BO - 0.3) / 0.7, 0, 1) * 26 - (m.d2 || 0), -34 * dt, 34 * dt);
    },
    svg() {
      let h = MDEF;
      // 주차제동통 (단면): 왼쪽 = 주차제동 (스프링), 오른쪽 = 보통 제동통
      h += PART('bk_pbc', `<rect x="330" y="470" width="600" height="150" style="fill:${HOL}"/><rect id="bk23fa" x="458" y="474" width="154" height="142" style="fill:${C.SR};fill-opacity:.1"/><rect id="bk23fb" x="624" y="474" width="118" height="142" style="fill:${C.BC};fill-opacity:.1"/><g id="bk23s1"></g><g id="bk23s2"></g>` + `<path d="M322 462 H514 V474 H334 V616 H926 V556 H938 V628 H322 Z M526 462 H694 V474 H624 V536 H612 V474 H526 Z M706 462 H938 V534 H926 V474 H706 Z M612 554 H624 V616 H612 Z" class="blk" style="fill:url(#bkgX);stroke:${WALL};stroke-width:2"/>`);
      h += `<g id="bk23p">` + gfx('M590 540 H742 V550 H590 Z', 'url(#bkgV)') + gfx('M742 476 H755 V614 H742 Z', '#8a939b') + gfx('M755 536 H1008 V554 H755 Z', 'url(#bkgV)') + PART('bk_shoe', `<path id="bk23sh" class="shoe blk" d="M1008 500 H1030 V590 H1008 V574 H1016 V516 H1008 Z" style="fill:#59616a;stroke:#ffa64d;stroke-width:2"/>`) + '</g>';
      h += `<g id="bk23q">` + gfx('M458 540 H566 V550 H458 Z', 'url(#bkgV)') + gfx('M445 476 H458 V614 H445 Z', '#8a939b') + gfx('M556 530 H590 V536 H564 V554 H590 V560 H556 Z', '#59616a') + '</g>';
      h += PART('bk_disk2', `<rect x="1057" y="430" width="36" height="230" rx="6" class="disc blk" style="fill:url(#bkgH);stroke:${WALL};stroke-width:2"/><path d="M1093 540 H1130 M1093 552 H1130" style="stroke:${LINE};stroke-width:2"/>`);
      h += PART('bk_ring', `<circle cx="600" cy="436" r="13" style="fill:none;stroke:${WALL};stroke-width:4"/><path d="M600 449 V462 L566 530" style="fill:none;stroke:${WALL};stroke-width:2.4"/>`);
      // 주차제동 스위치 (돌리는 밸브)
      h += PART('bk_pbs', `<circle cx="420" cy="230" r="46" class="blk" style="fill:url(#bkgS);stroke:${WALL};stroke-width:2"/><g id="bk23ro"></g>`) + `<g id="bk23h"><path d="M420 184 V146" style="stroke:#d3d9de;stroke-width:9;stroke-linecap:round"/><circle cx="420" cy="140" r="11" style="fill:#20252a;stroke:${WALL};stroke-width:2"/></g>`;
      h += dcvSvg('bk23d', 520, 330, 0.95, 'SR', 'BC') + blk(820, 300, 130, 60, 'BOU', '(상용 & 비상)', 'bk_bou');
      // PBPS: 공기압이 피스톤을 올려 동력 운전 회로를 이어 줌
      h += PART('bk_pbps', `<path d="M194 386 V318 Q230 300 266 318 V386 Z" class="blk" style="fill:${HOL};stroke:${WALL};stroke-width:2.6"/><rect id="bk23fc" x="196" y="366" width="68" height="18" style="fill:${C.SR};fill-opacity:.1"/><g id="bk23s3"></g><g id="bk23pp"><path d="M230 360 V290" style="stroke:#d3d9de;stroke-width:5"/><rect x="196" y="358" width="68" height="9" class="blk" style="fill:#8a939b;stroke:${WALL};stroke-width:1.4"/><rect x="194" y="286" width="72" height="6" style="fill:${YEL}"/></g>`);
      h += wire('pw', [[120, 262], [202, 262]], GRN, 3) + wire('pw2', [[258, 262], [340, 262]], GRN, 3) + `<circle cx="206" cy="262" r="6" style="fill:#0b0d0f;stroke:${WALL};stroke-width:2"/><circle cx="254" cy="262" r="6" style="fill:#0b0d0f;stroke:${WALL};stroke-width:2"/>`;
      h += `<g transform="translate(1150 140)"><rect width="430" height="250" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(215, 28, '주차제동통 지금', { cls: 'bkV', st: `fill:${YEL}` })}<text id="bk23c1" x="18" y="64" class="bkS"></text><text id="bk23c2" x="18" y="90" class="bkS"></text><text id="bk23c3" x="18" y="126" class="bkV"></text><text id="bk23c4" x="18" y="160" class="bkS"></text><text id="bk23c5" x="18" y="186" class="bkS"></text><text id="bk23c6" x="18" y="212" class="bkS"></text><text id="bk23c7" x="18" y="234" class="bkS"></text></g>`;
      return h;
    },
    top() {
      let h = T(60, 104, '주공기관', { a: 'start', cls: 'bkS' }) + T(512, 206, '주차제동 스위치 (PBS)', { a: 'start' }) + T(545, 235, '배기구', { a: 'start', cls: 'bkS' }) + `<text id="bk23l1" x="336" y="158" class="bkS" text-anchor="end">주차 위치</text><text id="bk23l2" x="504" y="162" class="bkS" text-anchor="start">완해 위치</text>`;
      h += T(520, 296, '이중역지밸브', { cls: 'bkS' }) + T(280, 352, 'PBPS', { a: 'start' }) + T(280, 370, '6.0~7.0㎏/㎠', { a: 'start', cls: 'bkS' }) + `<text id="bk23l3" x="230" y="244" class="bkS" text-anchor="middle"></text>`;
      h += T(622, 441, '완해고리', { a: 'start', cls: 'bkS' }) + LEAD(250, 500, '주차제동스프링', 298, 502, 362, 500, 'middle') + T(535, 648, '주차제동 쪽') + T(690, 648, '상용 · 비상 쪽') + T(850, 648, '되돌림 스프링', { cls: 'bkS' }) + T(1018, 488, '제륜자') + T(1075, 418, '디스크');
      return h + `<g id="bk23fo"></g>`;
    },
    paint(s) {
      const m = s.m, e = s.el, P = s.P, d = m.d, dd = Math.max(d, m.d2 || 0), hd = ease(s, 'hd', m.park ? -45 : 45, 160), up = ease(s, 'up', m.pbps ? 0 : 1, 3);
      setT(s, 'bk23q', `translate(${d.toFixed(1)} 0)`); setT(s, 'bk23p', `translate(${dd.toFixed(1)} 0)`); setT(s, 'bk23h', `rotate(${hd.toFixed(1)} 420 230)`); setT(s, 'bk23pp', `translate(0 ${(-22 * up).toFixed(1)})`);
      setH(s, 'bk23ro', `<path d="${m.park ? 'M420 276 V230 H466' : 'M420 184 V276'}" style="fill:none;stroke:${HOL};stroke-width:18"/><path d="${m.park ? 'M420 276 V230 H466' : 'M420 184 V276'}" style="fill:none;stroke:${m.park ? C.SR : C.MR};stroke-opacity:.3;stroke-width:12"/>`);
      setH(s, 'bk23s1', coilH(337, 443 + d, 490, 600, 4, 9)); setH(s, 'bk23s2', coilH(757 + dd, 924, 488, 602, 5, 6.5)); setH(s, 'bk23s3', coilV(206, 254, 320, 356 - 22 * up, 4, 3.4));
      if (e.bk23fa) { e.bk23fa.setAttribute('x', (458 + d).toFixed(1)); e.bk23fa.setAttribute('width', (154 - d).toFixed(1)); } if (e.bk23fb) e.bk23fb.setAttribute('width', (118 + dd).toFixed(1)); if (e.bk23fc) { e.bk23fc.setAttribute('y', (366 - 22 * up).toFixed(1)); e.bk23fc.setAttribute('height', (18 + 22 * up).toFixed(1)); }
      chmP(s, 'bk23fa', P.PC, 9); chmP(s, 'bk23fb', P.BO, 5); chmP(s, 'bk23fc', P.PC, 9); dcvPaint(s, 'bk23d', P.PL, P.BO, 9);
      setH(s, 'bk23fo', (m.f > 0.02 ? fatArrow(352, 545, 352 + 30 + 36 * m.f, 545, 10 + 10 * m.f, RED) : '') + (P.PC > 0.3 ? fatArrow(600, 510, 600 - 20 - 7 * P.PC, 510, 6 + P.PC, C.SR) : '') + (P.BO > 0.3 ? fatArrow(632, 510, 632 + 16 + 18 * P.BO, 510, 8 + 2 * P.BO, C.BC) : ''));
      wirePaint(s, 'pw', !m.pbps); wirePaint(s, 'pw2', !m.pbps); setTx(s, 'bk23l3', m.pbps ? '동력 운전 회로 차단' : '동력 운전 회로 이어짐', m.pbps ? RED : GRN);
      setTx(s, 'bk23l1', '주차 위치', m.park ? YEL : '#8a939b'); setTx(s, 'bk23l2', '완해 위치', m.park ? '#8a939b' : YEL);
      const t = (id, v) => setTx(s, id, v), press = Math.max(m.f, (m.d2 || 0) / 26);
      t('bk23c1', `주황 화살표: 공기 ${f1(P.PC)}㎏/㎠가 스프링을 왼쪽으로 눌러 둠`);
      t('bk23c2', '빨간 화살표: 스프링이 피스톤을 오른쪽으로 밂 = 제동');
      setTx(s, 'bk23c3', m.f > 0.95 ? '▶ 주차제동 체결 (스프링 힘)' : m.f > 0.02 ? `▶ 스프링이 일부 이김 (${Math.round(m.f * 100)}%)` : '■ 주차제동 완해 (공기가 스프링을 누름)', m.f > 0.02 ? RED : GRN);
      t('bk23c4', `PBS ${m.park ? '주차 위치: 주차제동통 공기 → 배기구' : '완해 위치: 주공기 → 주차제동통'}`);
      t('bk23c5', m.pbps ? 'PBPS 동작: 모니터 표시 · 동력 운전 회로 차단' : 'PBPS: 공기압이 접점을 이어 줌 (동력 운전 가능)');
      t('bk23c6', s.mode === 'svc' ? '상용 공기가 이중역지밸브로 주차 쪽에도 들어가' : ''); t('bk23c7', s.mode === 'svc' ? '스프링 힘을 덜어 줘요 (힘이 겹치지 않게 · 해석)' : '');
      if (e.bk23sh) e.bk23sh.style.fill = press > 0.5 ? 'rgba(255,90,40,.6)' : '#59616a';
    },
  };
}

/* ---------- 부품 설명 (설명창) ---------- */
Object.assign(PARTS, {
  bk_wheel: { n: '차륜', en: 'Wheel', loc: '대차 · 윤축', d: '제륜자가 차륜 답면(구름면)을 눌러 그 마찰력으로 제동해요. 답면 제동은 동력을 내는 구동차(M · M′차)에 있어요 (교재 6.1.2.2).', f: [] },
  bk_wheel2: { n: '차륜', en: 'Wheel', loc: '윤축', d: '디스크 제동은 차륜이 아니라 차축에 따로 단 디스크를 잡아 제동해요. 전기동차에서는 부수차(TC · T1 · T차)에 장착 (교재 6.1.2.2).', f: [] },
  bk_cyl1: { n: '제동통 (피스톤 실린더)', en: 'Brake Cylinder', loc: '답면 제동 장치', d: '압축공기가 들어오면 피스톤과 그 아래 쐐기를 수직으로 밀어 내려요. 공기를 빼면 피스톤 스프링이 되돌려요.', f: [] },
  bk_piston1: { n: '피스톤', en: 'Piston', loc: '답면 제동 장치', d: '위쪽에 압축공기가 작용하면 아래로 밀리고, 아래의 쐐기(wedge)도 같이 수직으로 밀려 내려가요.', f: [] },
  bk_wedge: { n: '쐐기 (wedge)', en: 'Wedge', loc: '답면 제동 장치', d: '수직으로 밀린 쐐기가 전면 베어링과 함께 제륜자를 수평으로 밀어요. 제륜자 압력은 쐐기의 각도에 따라 증폭돼요 (교재 그림 6-1 설명).', f: [] },
  bk_fbear: { n: '전면 베어링', en: 'Front Bearing', loc: '답면 제동 장치', d: '쐐기의 비스듬한 면을 따라 굴러 수평으로 밀리며 슈홀더 · 제륜자를 차륜 쪽으로 밀어요. 뒤쪽은 후부 베어링이 받쳐요.', f: [] },
  bk_holder: { n: '슈홀더', en: 'Shoe Holder', loc: '답면 제동 장치', d: '위 핀에 매달린 팔. 아래쪽 슈홀더 링크와 제륜자를 달고 있어, 핀을 중심으로 앞뒤로 흔들리며 제륜자가 차륜 쪽으로 갔다가 돌아와요.', f: [] },
  bk_link: { n: '슈홀더 링크', en: 'Shoe Holder Link', loc: '답면 제동 장치', d: '제륜자를 붙잡고 있는 큰 쇳덩이. 가운데가 미는 막대와 핀으로 이어져, 쐐기가 만든 옆으로 미는 힘을 제륜자에 전해요.', f: [] },
  bk_rod1: { n: '미는 막대 (전면베어링 쪽)', en: 'Push Rod', loc: '답면 제동 장치', d: '쐐기에 밀린 전면베어링의 움직임을 슈홀더 링크로 전하는 부분. 바깥의 복귀스프링이 완해 때 다시 끌어들여요.', f: [] },
  bk_rspr: { n: '복귀스프링', en: 'Return Spring', loc: '답면 제동 장치', d: '완해 때 막대를 되돌려 제륜자를 차륜 답면에서 떼어 놓아요.', f: [] },
  bk_rbear: { n: '후부베어링', en: 'Rear Bearing', loc: '답면 제동 장치', d: '쐐기의 곧은 뒷면을 받쳐요. 뒤로 밀리지 않으니 쐐기의 힘이 앞쪽(제륜자 쪽)으로만 가요.', f: [] },
  bk_pspr: { n: '피스톤 스프링', en: 'Piston Spring', loc: '제동통 안', d: '공기가 빠지면 피스톤과 쐐기를 위로 밀어 올려요.', f: [] },
  bk_cyl2b: { n: '제동통 (실린더)', en: 'Brake Cylinder', loc: '디스크 제동 장치', d: '압축공기가 들어와 피스톤을 미는 통. 통과 피스톤이 서로 반대로 밀려 두 제동레버의 끝을 벌려요.', f: [] },
  bk_piston2: { n: '제동통 피스톤', en: 'Piston', loc: '디스크 제동 장치', d: '압축공기에 밀려 막대를 밀어내고, 막대가 아래쪽 제동레버 끝을 벌려요.', f: [] },
  bk_rod2: { n: '피스톤 막대', en: 'Piston Rod', loc: '디스크 제동 장치', d: '피스톤의 힘을 제동레버 끝에 전해요.', f: [] },
  bk_lever2: { n: '제동레버 (맞은편)', en: 'Brake Lever', loc: '디스크 제동 장치', d: '위 레버와 똑같이 지지점을 중심으로 돌아 디스크의 반대쪽 면을 잡아요.', f: [] },
  bk_head: { n: '제륜자 Head', en: 'Brake Pad Head', loc: '디스크 제동 장치', d: '제동레버 끝 핀에 달려 제륜자를 붙잡고 디스크 쪽으로 밀어요.', f: [] },
  bk_head2: { n: '제륜자 Head', en: 'Brake Pad Head', loc: '디스크 제동 장치', d: '제동레버 끝 핀에 달려 제륜자를 붙잡고 디스크 쪽으로 밀어요.', f: [] },
  bk_pad: { n: '제륜자 (brake pad)', en: 'Brake Pad', loc: '디스크 제동 장치', d: '디스크 면에 밀착되어 마찰력으로 제동해요. 디스크 양쪽에 하나씩 있어요.', f: [] },
  bk_pad2: { n: '제륜자 (brake pad)', en: 'Brake Pad', loc: '디스크 제동 장치', d: '디스크 면에 밀착되어 마찰력으로 제동해요. 디스크 양쪽에 하나씩 있어요.', f: [] },
  bk_choke2: { n: '초크 (choke)', en: 'Choke', loc: '제어밸브 (삼동변) 안 · 제동통 칸 ↔ 작은막판 위', d: '공기 통로를 일부러 좁게 한 곳. 많은 공기가 한꺼번에 밀려들면 장치의 작용이 일시적으로 멈출 수 있어, 압력이 서서히 오르게 해요 (교재 용어 풀이). 여기서는 제동통 공기가 이 좁은 틈을 지나 작은막판 위로 천천히 들어가요. 교재 그림 6-8 · 6-9에는 이름 없이 검은 조각으로 그려져 있어요.', f: [] },
  bk_csup: { n: '공급밸브', en: 'Supply Valve', loc: '제어밸브 (삼동변) 위쪽', d: '작용밸브가 밀어 올리면 열려서 보조(공급)공기통 공기가 제동통으로 가요. 위 스프링이 다시 닫아요.', f: [] },
  bk_cact: { n: '작용밸브', en: 'Application Valve', loc: '제어밸브 (삼동변) 가운데', d: '큰막판과 같이 움직이는 속이 빈 막대. 올라가면 공급밸브를 열고(제동), 내려가면 공급밸브에서 떨어져 속 빈 통로로 제동통 공기를 배기해요(완해).', f: [] },
  bk_smd: { n: '작은막판', en: 'Small Diaphragm', loc: '제어밸브 (삼동변) 안', d: '위에서 제동통 압력을 받아 아래로 눌러요. 제동통 압력이 알맞게 오르면 큰막판의 힘과 균형이 되어 유지 위치가 돼요.', f: [] },
  bk_lgd: { n: '큰막판', en: 'Large Diaphragm', loc: '제어밸브 (삼동변) 아래쪽', d: '위는 제동관 압력, 아래는 제어공기통 압력. 제동관 압력이 떨어지면 아래가 이겨 위로 올라가요. 이게 제동의 시작이에요.', f: [] },
  bk_bcp: { n: '제동통 피스톤', en: 'Piston', loc: '제동통 안', d: '공기가 들어오면 스프링을 누르며 막대를 밀어 제륜자를 붙여요. 공기가 빠지면 스프링이 되돌려요.', f: [] },
  bk_disk2: { n: '디스크', en: 'Brake Disk', loc: 'TC차 앞 대차', d: '주차제동통이 미는 제륜자가 이 면을 눌러 차가 구르지 않게 해요.', f: [] },
  bk_ring: { n: '완해고리', en: 'Release Ring', loc: '주차제동통', d: '공기가 없어 주차제동이 풀리지 않을 때 손으로 당겨 강제로 완해하는 고리.', f: [] },
  bk_shoe: { n: '제륜자', en: 'Brake Shoe', loc: '차륜 답면 앞', d: '차륜 답면에 밀착되어 마찰력으로 제동해요. 운동에너지는 마찰열로 바뀌어요.', f: [] },
  bk_axle: { n: '차축 (윤축)', en: 'Axle', loc: '대차', d: '디스크와 차륜이 같이 끼워져 함께 돌아요. 디스크를 잡으면 차축 · 차륜이 같이 느려져요.', f: [] },
  bk_disk: { n: '디스크', en: 'Brake Disk', loc: '차축', d: '차축에 따로 설치한 원판. 제륜자(brake pad)가 양쪽에서 밀착해 마찰력으로 제동해요. 통풍구가 공기와 닿는 면을 늘려 제동 열을 식혀요.', f: [] },
  bk_fulcrum: { n: '지지점', en: 'Fulcrum', loc: '디스크 제동 장치 (대차에 고정)', d: '제동레버가 이 점을 중심으로 돌아요. 제륜자 압력 = 제동통 힘 × (제동통~지지점 거리 ÷ 지지점~제륜자 거리) — 지레의 원리 (교재 그림 6-2 설명).', f: [] },
  bk_lever: { n: '제동레버', en: 'Brake Lever', loc: '디스크 제동 장치', d: '제동통이 레버 끝을 벌리면 지지점을 중심으로 돌아 반대쪽 제륜자 Head가 디스크를 양쪽에서 잡아요.', f: [] },
  bk_cyl2: { n: '제동통', en: 'Brake Cylinder', loc: '디스크 제동 장치', d: '압축공기가 들어가면 피스톤이 밀리고, 그 힘이 지지점을 거쳐 제륜자 Head와 제륜자를 밀어요.', f: [] },
  bk_bv: { n: '제동밸브', en: 'Brake Valve', loc: '운전실', d: '완해 위치: 주공기 → 압력조정밸브 → 제동관 공급. 제동 위치: 제동관 공기를 대기로 배기. 유지(중립) 위치: 제동관을 막아 그 압력 그대로.', f: [] },
  bk_rv: { n: '압력조정밸브', en: 'Pressure Regulating Valve', loc: '주공기통 ~ 제동밸브 사이', d: '주공기통의 압축공기를 소정의 압력(5~6kgf/㎠)으로 조정해 제동관에 보내요 (교재 그림 6-8 설명). 여기서는 5.0㎏/㎠로 그렸어요.', f: [] },
  bk_mr: { n: '주공기통', en: 'Main Reservoir', loc: '차체 밑', d: '공기압축기가 만든 압축공기를 모아 두는 통. 제동 · 출입문 등 공기를 쓰는 모든 장치의 공급원이에요.', f: [] },
  bk_cm: { n: '공기압축기', en: 'Air Compressor', loc: '차체 밑', d: '주공기통 압력이 떨어지면 돌아서 다시 채워요 (여기서는 8 밑에서 돌고 9에서 멈추게 단순화).', f: [] },
  bk_ar: { n: '보조공기통', en: 'Auxiliary Reservoir', loc: '각 차량', d: '완해 때 제동관 공기로 가득 채워 두었다가, 제동 때 삼동변(제어밸브)이 이 공기를 제동통으로 보내요.', f: [] },
  bk_cr: { n: '제어공기통', en: 'Control Reservoir', loc: '제어밸브 아래', d: '완해 때 제동관 압력으로 채워지고, 역지밸브 때문에 다시 빠지지 않아요. 제동관 압력이 떨어지면 이 압력이 큰막판을 밀어 올려 제동 작용을 시작해요.', f: [] },
  bk_cv: { n: '제어밸브 (삼동변)', en: 'Control Valve · Triple Valve', loc: '각 차량', d: '<b>삼동변</b> = 제동 · 완해 · 유지 3가지 작용을 하는 밸브 (교재 용어 풀이). 제동관 압력을 감압하면 보조공기통 공기를 제동통에 보내 <b>제동</b>, 제동관에 공기를 공급하면 보조공기통을 채우며 제동통 공기를 대기로 배기해 <b>완해</b>, 양쪽 압력이 균형이면 그 상태 <b>유지</b>. 교재 6-8 · 6-9 설명은 제동관 압력과 제어공기통 압력의 차이로 작동한다고 해요.', f: [] },
  bk_chk: { n: '역지밸브', en: 'Check Valve', loc: '배관', d: '한쪽 방향으로만 공기가 흐르게 해요. 제동관 압력이 내려가도 보조공기통 · 제어공기통의 공기가 거꾸로 빠지지 않아요.', f: [] },
  bk_sc: { n: '직통제어기', en: 'Straight Air Controller', loc: '운전실 · 각 차량', d: '왼쪽 제어공기실(제어관 압력)과 오른쪽 스프링이 피스톤을 서로 밀어요. 제어 압력이 이기면 접점이 제동선 쪽, 지면 완해선 쪽 (교재 그림 6-10 · 6-11).', f: [] },
  bk_scp: { n: '직통제어기 피스톤 · 전기 접점', en: 'Piston · Contact', loc: '직통제어기', d: '피스톤에 붙은 접점이 전원선을 제동선 또는 완해선에 이어 줘요.', f: [] },
  bk_bmv: { n: '제동전자밸브', en: 'Brake Magnet Valve', loc: '각 차량', d: '제동선에 전원이 가압되면 여자되어 주공기통 공기를 직통관 · 제동통으로 보내요.', f: [] },
  bk_rmv: { n: '완해전자밸브', en: 'Release Magnet Valve', loc: '각 차량 (전자 자동공기: 맨 뒤차)', d: '전자 직통공기: 완해선이 가압되면 여자되어 직통관 · 제동통 공기를 대기로 배출. 전자 자동공기: 맨 뒤차에 두어 완해선 ON 때 압력조정밸브에서 조정한 주공기관 공기를 제동관에 바로 공급 → 빠른 완해.', f: [] },
  bk_emv: { n: '제동전자밸브', en: 'Brake Magnet Valve', loc: '각 차량', d: '전자 자동공기 제동: 제동선 ON → 여자 → 차량마다 그 자리에서 제동관 공기를 배기 → 제어밸브가 제동 작용. 앞 · 뒤 차량이 거의 동시에 제동돼요.', f: [] },
  bk_sr: { n: '공급공기통', en: 'Supply Reservoir', loc: '각 차량', d: '주공기관에서 역지밸브를 거쳐 채워지고, 제동 때 제어밸브가 이 공기를 제동통으로 보내요 (교재 그림 6-12 · 6-13).', f: [] },
  bk_relay: { n: '중계밸브', en: 'Relay Valve', loc: '제동 작용장치(BOU)', d: '제어공기 압력 변화에 따라 공급공기를 제동통에 보내거나(제동) 배기하거나(완해) 그대로 둬요(유지). 교재 6.1.2.4는 이 밸브로 공기 제동의 세 가지 작용을 설명해요.', f: [] },
  bk_supv: { n: '공급밸브', en: 'Supply Valve', loc: '중계밸브 위쪽', d: '배기밸브에 밀려 올라가면 공급공기 통로가 열려요. 위의 복귀 스프링이 다시 내려 막아요.', f: [] },
  bk_exv: { n: '배기밸브', en: 'Exhaust Valve', loc: '중계밸브 가운데', d: '고무막판과 함께 움직여요. 위로 가면 공급밸브를 들어 올리고(제동), 아래로 가면 공급밸브에서 떨어져 가운데 통로로 제동통 공기를 배기구로 보내요(완해).', f: [] },
  bk_dia: { n: '고무막판', en: 'Diaphragm', loc: '중계밸브 아래쪽', d: '아래 제어공기실 압력 ↔ 위 상부실 압력 + 스프링 힘의 차이로 위아래로 움직여요.', f: [] },
  bk_choke: { n: '초크 (choke)', en: 'Choke', loc: '제동통 쪽 ↔ 고무막판 상부실', d: '좁은 통로. 제동 때 제동통 쪽 압력이 천천히 상부실로 와서 제어공기와 균형을 이루면 유지 작용이 돼요.', f: [] },
  bk_ctlsrc: { n: '제어공기', en: 'Control Air', loc: '중계밸브 아래로', d: '제동 지령에 따라 만들어지는 공기 압력. HRDA에서는 전공변환밸브(EPV) 등이 만들어 중계밸브로 보내요.', f: [] },
  bk_eod: { n: '제동제어장치 (EOD)', en: 'Electronic Operating Device', loc: '구동차 BOU 안', d: '27 · 28 · 29선 디지털 신호 + 공기스프링 응하중 신호를 마이크로프로세서로 연산해 제동패턴(필요한 총 제동력)을 만들어 TCU로 보내고, 전기제동 피드백과 비교해 부족분을 공기 제동으로 보충해요.', f: [] },
  bk_tcu: { n: '견인제어장치 (TCU)', en: 'Traction Control Unit', loc: '구동차', d: '제동패턴에 따라 주변환장치를 제어해 유도전동기의 전기제동(회생 · 발전)을 만들고, 만들어진 전기제동력을 EOD로 피드백해요.', f: [] },
  bk_epv: { n: '전공변환밸브 (EPV)', en: 'Electro-Pneumatic Valve', loc: 'BOU', d: '공기제동지령(전기 신호)에 맞는 공기 압력을 만들어 중계밸브로 보내요.', f: [] },
  bk_ebv: { n: '비상제동밸브 (EBV)', en: 'Emergency Brake Valve', loc: 'BOU', d: '비상제동 Loop로 상시 여자. Loop가 끊어져 무여자되면 응하중밸브 공기를 중계밸브로 보내 비상제동 (Fail Safe).', f: [] },
  bk_vlv: { n: '응하중밸브 (VLV)', en: 'Variable Load Valve', loc: 'BOU', d: '비상제동 때 공기스프링 압력(승객 하중)에 맞춰 비상제동 공기 압력을 정해요. 그림에서는 4.2㎏/㎠로 단순화.', f: [] },
  bk_dchk: { n: '복식역지밸브 (이중역지밸브)', en: 'Double Check Valve', loc: 'BOU · 배관', d: '두 입구 중 압력이 높은 쪽 공기만 내보내요. D형: 상용(EPV) ↔ 비상(EBV) → 중계밸브. S형: 중계밸브 ↔ 보안제동 → 제동통.', f: [] },
  bk_rv2: { n: '중계밸브 (RV)', en: 'Relay Valve', loc: 'BOU', d: '지령 공기 압력에 맞춰 주공기를 제동통으로 보내거나 배기해요 (그림 6-17 ~ 6-19의 작용).', f: [] },
  bk_pec: { n: '공전전환기 (PEC)', en: 'Pneumatic Electric Converter', loc: 'BOU', d: '제동통 압력을 검지해 전기 신호로 바꿔 EOD로 보내요.', f: [] },
  bk_han: { n: '제동제어기 접점', en: 'Brake Controller', loc: '앞 TC 운전실', d: '제동핸들 비상 위치 · 핸들 취거 위치에서 비상제동 Loop를 끊어요.', f: [] },
  bk_emr: { n: 'EMR1 · EMR2', en: 'Emergency Relay', loc: '앞 TC', d: 'EMR1: ATC/ATS가 비상제동을 요구하면, EMR2: DSD(기관사 안전장치)가 동작하면 접점을 열어 Loop를 끊어요.', f: [] },
  bk_rsos: { n: '구원운전스위치 (RSOS)', en: 'Rescue Operating Switch', loc: 'TC', d: '구원운전 위치가 정상이 아니면 Loop가 끊어져 비상제동이 걸려요.', f: [] },
  bk_ebs: { n: '비상제동 스위치 (EBS)', en: 'Emergency Brake Switch', loc: 'TC 운전실', d: '누르면 Loop를 끊어 전 차량 비상제동.', f: [] },
  bk_mrps: { n: '주공기 압력스위치 (MRPS)', en: 'MR Pressure Switch', loc: '앞 · 후부 TC', d: '주공기 압력이 6.0 밑으로 떨어지면 열려 Loop를 끊고, 7.0 넘으면 다시 닫혀요 (6.0~7.0㎏/㎠).', f: [] },
  bk_scbs: { n: '보안제동스위치 (ScBS)', en: 'Security Brake Switch', loc: 'TC 운전실', d: '취급하면 33선으로 각 차 보안제동전자밸브를 여자시켜요.', f: [] },
  bk_scbv: { n: '보안제동전자밸브 (ScBV)', en: 'Security Brake Valve', loc: '각 차량', d: '여자되면 압력조정밸브(4㎏/㎠)를 거친 보안제동공기통 공기를 이중역지밸브(S형)를 거쳐 제동통으로 보내요.', f: [] },
  bk_scr: { n: '보안제동공기통 (ScR)', en: 'Security Reservoir', loc: '각 차량', d: '주공기에서 역지밸브를 거쳐 채워 둔 보안제동 전용 공기. 주공기가 빠져도 남아 있어요.', f: [] },
  bk_prv: { n: '압력조정밸브 (PRV)', en: 'Pressure Regulating Valve', loc: '보안제동 배관', d: '보안제동공기통 공기를 4kgf/㎠로 조정해요 (교재 6.2.3).', f: [] },
  bk_bou: { n: '제동작용장치 (BOU)', en: 'Brake Operating Unit', loc: '각 차량', d: '상용 · 비상제동을 제어하는 장치들을 한 상자에 모은 것. 구동차용에는 EOD가 들어 있어요.', f: [] },
  bk_pbs: { n: '주차제동 스위치 (PBS)', en: 'Parking Brake Switch', loc: 'TC 운전실', d: '기계적 스위치. 완해 위치: 주공기를 주차제동통에 공급. 주차 위치: 주차제동통 공기를 대기로 배출 → 스프링 제동.', f: [] },
  bk_pbps: { n: '주차제동 압력스위치 (PBPS)', en: 'Parking Brake Pressure Switch', loc: '주차제동 배관', d: '설정 압력 6.0~7.0kgf/㎠. 주차제동 상태를 모니터로 보내고, 주차제동이 체결돼 있으면 동력 운전 회로를 차단해요.', f: [] },
  bk_pbc: { n: '주차제동통', en: 'Parking Brake Cylinder', loc: 'TC차 앞 대차 (2개)', d: '평상시 주공기 압력이 스프링을 눌러 두고, 공기를 빼거나 주공기 압력이 떨어지면 스프링 탄성으로 제동.', f: [] },
  bk_bc: { n: '제동통', en: 'Brake Cylinder', loc: '대차', d: '공기가 들어오면 피스톤이 밀려 제륜자를 차륜에 밀착시켜요. 공기가 빠지면 스프링으로 돌아와 완해.', f: [] },
});

/* ---------- 장면 등록 ---------- */
['61', '62', '69', '611', '613', '617'].forEach(fk => { SC['bk' + fk] = { cams: { full: [800, 380, 1600] }, sigx: () => 'bk' + fk, build: () => buildFig(fk) }; });
const HRK = S => ({ s20: 'h20', s21: 'h21', s22: 'h22', s23: 'h23' }[V(S, 'bkhr')] || 'h20');
SC.bkhr = { cams: { full: [800, 380, 1600] }, sigx: S => 'bkhr' + V(S, 'bkhr'), build: S => buildFig(HRK(S)) };
const st = document.createElement('style');
st.textContent = '.pondering .part.focus .part,.pondering .part:has(.focus){opacity:1}.bkL{font-size:14px;fill:#d8dde2;font-family:var(--mono);paint-order:stroke;stroke:#0b0d0f;stroke-width:4px;stroke-linejoin:round}.bkS{font-size:12.5px;fill:#b8c0c7;font-family:var(--mono);paint-order:stroke;stroke:#0b0d0f;stroke-width:3px;stroke-linejoin:round}.bkV{font-size:15px;font-weight:700;fill:#d8dde2;font-family:var(--mono);paint-order:stroke;stroke:#0b0d0f;stroke-width:4px;stroke-linejoin:round}';
document.head.appendChild(st);

/* ---------- 탭 · 토픽 ---------- */
TABS.splice(TABS.findIndex(t => t.id === 'ckt') + 1, 0, { id: 'brk', code: 'BRK', name: '제동장치' });
const SETB = (fk, mode, reset) => { const o = { ['bk' + fk]: mode }; if (reset) Object.defineProperty(o, 'bkc', { enumerable: true, get: () => `${fk}|reset|${mode}|${Math.random().toString(36).slice(2, 7)}` }); return o; };
const SETH = (fig, fk, mode, reset, extra = {}) => { const o = { bkhr: fig, ['bk' + fk]: mode, ...extra }; if (reset) Object.defineProperty(o, 'bkc', { enumerable: true, get: () => `${fk}|reset|${mode}|${Math.random().toString(36).slice(2, 7)}` }); return o; };
window.BKSET = SETB;
window.__bkdbg = () => SIM;
const CTL = k => ['ov_' + k, 'ov_bkspd', 'ov_bkrst'];
TOPICS.push(
  { id: 'bk61', tab: 'brk', ic: '답면', name: '답면 제동 장치 (그림 6-1)', scene: 'bk61', ctl: CTL('bk61'), pins: [], no3d: true,
    steps: [
      { at: [700, 380], set: SETB('61', 'rel', true), cap: '<b>답면 제동</b>: 제륜자를 <b>차륜 답면</b>에 밀착시켜 마찰로 제동. 전기동차에서는 동력을 내는 <b>구동차(M · M′차)</b>에 장착돼 있어요. 지금은 완해 — 제동통에 공기가 없어요.', dur: 8000, focus: [] },
      { at: [680, 280], set: SETB('61', 'brk'), cap: '<b>제동</b>: 압축공기(하늘색 점)가 <b>제동통</b>으로 → 피스톤 위에 압력이 쌓이며 <b>피스톤과 쐐기가 수직으로 아래로</b> 밀려요.', dur: 8000, focus: ['bk_cyl1', 'bk_piston1', 'bk_wedge', 'bk_pspr'] },
      { at: [455, 590], set: SETB('61', 'brk'), cap: '내려가는 <b>쐐기</b>가 <b>전면 베어링</b>을 수평으로 밀고 → 슈홀더 → <b>제륜자가 차륜 답면에 밀착</b>. 뒤쪽은 후부 베어링이 받쳐요.', dur: 9000, focus: ['bk_wedge', 'bk_fbear', 'bk_rbear', 'bk_rod1', 'bk_link', 'bk_holder', 'bk_shoe'] },
      { at: [455, 590], set: SETB('61', 'brk'), cap: '제륜자 압력은 <b>쐐기의 각도에 따라 증폭</b>돼요(빨간 화살표가 하늘색보다 큼). 이렇게 제동통 힘을 키워 주는 장치를 <b>기초제동 장치</b>, 그 비를 <b>제동배율</b>이라고 해요 (6.1.2.5).', dur: 10000, focus: ['bk_wedge', 'bk_fbear', 'bk_shoe'] },
      { at: [770, 180], set: SETB('61', 'rel'), cap: '<b>완해</b>: 제동통 공기가 대기로 빠지면(회색으로 흩어짐) <b>피스톤 스프링</b>이 피스톤 · 쐐기를 올리고, <b>복귀 스프링</b>이 제륜자를 차륜에서 떼어요.', dur: 9000, focus: [] },
      { at: [700, 380], set: SETB('61', 'half'), cap: '<b>약한 제동</b>: 제동통 압력이 낮으면 쐐기는 끝까지 내려가도 미는 힘이 작아 제륜자 압력도 작아요. 아래 버튼으로 직접 바꿔 보세요.', dur: 9000, focus: [] },
    ] },
  { id: 'bk62', tab: 'brk', ic: '디스크', name: '디스크 제동 장치 (그림 6-2)', scene: 'bk62', ctl: CTL('bk62'), pins: [], no3d: true,
    steps: [
      { at: [730, 268], set: SETB('62', 'rel', true), cap: '<b>디스크 제동</b>: 차축에 따로 <b>디스크</b>를 달고, 제륜자(brake pad)를 디스크에 밀착시켜 그 마찰력으로 제동. 전기동차에서는 <b>부수차(TC · T1 · T차)</b>에 장착 (위에서 본 그림).', dur: 9000, focus: [] },
      { at: [245, 240], set: SETB('62', 'brk'), cap: '<b>제동</b>: 압축공기가 <b>제동통</b>에 들어가면 피스톤이 밀려(작은 화살표) 제동레버 끝을 벌려요.', dur: 8000, focus: ['bk_cyl2', 'bk_cyl2b', 'bk_piston2', 'bk_rod2', 'bk_lever', 'bk_lever2'] },
      { at: [450, 268], set: SETB('62', 'brk'), cap: '레버는 <b>지지점</b>을 중심으로 돌아 반대쪽 <b>제륜자 Head와 제륜자</b>가 디스크를 양쪽에서 잡아요(큰 화살표).', dur: 9000, focus: ['bk_fulcrum', 'bk_lever', 'bk_lever2', 'bk_head', 'bk_head2', 'bk_pad', 'bk_pad2', 'bk_disk'] },
      { at: [450, 268], set: SETB('62', 'brk'), cap: '<b>지레의 원리</b>: 제륜자 압력 = 제동통 힘 × (제동통~지지점 거리 ÷ 지지점~제륜자 거리). 이 그림은 253 : 102 → 약 2.5배로 그렸어요.', dur: 10000, focus: ['bk_fulcrum', 'bk_lever', 'bk_lever2'] },
      { at: [860, 268], set: SETB('62', 'brk'), cap: '마찰열은 디스크의 <b>통풍구</b>로 공기와 닿는 면을 늘려 식혀요 (디스크 색이 달아오름).', dur: 8000, focus: ['bk_disk'] },
      { at: [130, 226], set: SETB('62', 'rel'), cap: '<b>완해</b>: 제동통 공기가 대기로 빠지면 레버가 돌아오고 제륜자가 디스크에서 떨어져요. 아래 버튼으로 직접 해 보세요.', dur: 8000, focus: [] },
    ] },
  { id: 'bk69', tab: 'brk', ic: '자동', name: '자동공기 제동 — 완해 · 제동 · 유지 (그림 6-8 · 6-9)', scene: 'bk69', ctl: CTL('bk69'), pins: [], no3d: true,
    steps: [
      { at: [640, 165], set: SETB('69', 'chg', true), cap: '<b>자동공기 제동</b>: 주공기통 · 제동밸브 · 제동관 · <b>제어밸브(삼동변)</b> · 제동통을 연결. 평상시 제동관을 압축공기로 가득 채워 두었다가, <b>제동관 공기를 빼면 자동으로 제동</b>돼요. 먼저 빈 상태에서 공기를 채워 볼게요.', dur: 10000, focus: [] },
      { at: [310, 190], set: SETB('69', 'chg'), cap: '<b>완해(충기) 작용 (그림 6-8)</b>: 주공기통(빨강) → <b>압력조정밸브에서 5㎏/㎠</b>로 조정 → 제동밸브 → 제동관(초록) → 역지밸브 → <b>보조공기통(노랑)</b>과 <b>제어공기통(분홍)</b>에 충만.', dur: 12000, focus: ['bk_rv', 'bk_bv', 'bk_ar', 'bk_cr', 'bk_chk'] },
      { at: [570, 470], set: SETB('69', 'rel', true), cap: '<b>삼동변(제어밸브)</b>을 보세요. 큰막판 <b>아래 = 제어공기통</b>, <b>위 = 제동관</b>. 둘이 같으면(5 = 5) 막판이 내려가 있어 <b>작용밸브가 열려</b> 제동통 공기가 배기 → 완해.', dur: 11000, focus: ['bk_cv', 'bk_csup', 'bk_cact', 'bk_smd', 'bk_lgd', 'bk_choke2'] },
      { at: [155, 122], set: SETB('69', 'brk'), cap: '<b>제동 작용 (그림 6-9)</b>: 제동밸브를 <b>제동 위치</b> → 제동관 공기가 제동밸브 배기구로 빠져요(초록 점이 거꾸로 흐름). 제동관 압력이 천천히 내려가요.', dur: 9000, focus: ['bk_bv'] },
      { at: [570, 470], set: SETB('69', 'brk', true), cap: '제동관 < 제어공기통 → <b>큰막판이 위로</b> 밀려 작용밸브가 <b>공급밸브를 열어요</b> → <b>보조공기통(노랑) 공기가 제동통으로</b>. 오른쪽 판에서 위아래 힘을 확인하세요.', dur: 11000, focus: ['bk_cv', 'bk_csup', 'bk_cact', 'bk_smd', 'bk_lgd', 'bk_choke2', 'bk_ar', 'bk_bc', 'bk_bcp'] },
      { at: [980, 530], set: SETB('69', 'brk'), cap: '제동통 압력이 오르면 피스톤이 제륜자를 차륜에 밀착. 제동을 계속하면 보조공기통과 제동통이 <b>같은 압력이 될 때</b>까지 올라가요 (최대 제동).', dur: 9000, focus: ['bk_bc', 'bk_bcp', 'bk_shoe', 'bk_wheel'] },
      { at: [155, 120], set: SETB('69', 'lap', true), cap: '<b>유지 작용</b>: 완해 상태에서 조금 감압한 뒤 제동밸브를 <b>유지(중립)</b> 위치로. 제동관 압력이 멈추면 …', dur: 9000, focus: ['bk_bv'] },
      { at: [570, 470], set: SETB('69', 'lap'), cap: '… 제동통 압력이 <b>초크(choke)</b>의 좁은 틈을 지나 서서히 들어와 <b>작은막판을 눌러</b> 위아래 힘이 균형 → 삼동변이 <b>유지 위치</b>(공급 · 배기 모두 닫힘). 제동통 압력이 그대로 유지돼요.', dur: 11000, focus: ['bk_cv', 'bk_csup', 'bk_cact', 'bk_smd', 'bk_lgd', 'bk_choke2'] },
      { at: [155, 122], set: SETB('69', 'rel'), cap: '다시 <b>완해</b>: 제동관에 공기 공급 → 보조공기통이 다시 채워지고, 큰막판이 내려가 <b>작용밸브가 열려</b> 제동통 공기가 배기돼요.', dur: 10000, focus: ['bk_bv', 'bk_cv', 'bk_csup', 'bk_cact', 'bk_smd', 'bk_lgd', 'bk_choke2'] },
      { at: [1490, 300], set: SETB('69', 'burst'), cap: '<b>장애 시 안전 (Fail Safe)</b>: 열차 분리 · 제동관 파열로 제동관 공기가 빠지면 삼동변이 <b>자동으로 제동</b>. 직통공기 제동의 단점(직통관 파손 · 열차 분리 때 제동 불가)을 보완한 관통제동이에요.', dur: 12000, focus: [] },
      { at: [800, 300], set: SETB('69', 'rel', true), cap: '아래 버튼 <b>완해 · 제동 · 유지</b>를 직접 눌러 보세요. 버튼을 누르면 지금 상태에서 이어서 천천히 바뀌어요. 빠르기 버튼으로 속도를 바꿀 수 있어요.', dur: 9000, focus: [] },
    ] },
  { id: 'bk611', tab: 'brk', ic: '전직', name: '전자 직통공기 제동 (그림 6-10 · 6-11)', scene: 'bk611', ctl: CTL('bk611'), pins: [], no3d: true,
    steps: [
      { at: [420, 415], set: SETB('611', 'rel', true), cap: '<b>전자 직통공기 제동</b>: 각 차량에 <b>전자밸브</b>를 두고, 제동밸브 조작에 따라 <b>직통제어기</b>의 전기 신호로 전자밸브를 작동. 제동선 · 완해선이 전 차량에 인통돼 <b>전 편성이 동시에</b> 제동 · 완해 → 차량 간 제동력 불균형 해소.', dur: 12000, focus: [] },
      { at: [420, 415], set: SETB('611', 'rel'), cap: '<b>완해 작용 (그림 6-10)</b>: 제어관 공기가 제동밸브 배기구로 빠지면 직통제어기 피스톤이 <b>오른쪽 스프링</b>에 밀려 왼쪽으로 → 접점이 <b>완해선</b> 쪽.', dur: 10000, focus: ['bk_sc', 'bk_scp'] },
      { at: [1055, 390], set: SETB('611', 'rel'), cap: '완해선에 전원 → <b>완해전자밸브 여자</b> → 직통관 · 제동통의 공기가 완해전자밸브를 거쳐 <b>대기로</b> → 완해.', dur: 9000, focus: ['bk_rmv'] },
      { at: [200, 182], set: SETB('611', 'brk'), cap: '<b>제동 작용 (그림 6-11)</b>: 제동밸브를 제동 위치 → <b>주공기관과 제어관이 연결</b>돼 직통제어기 제어공기실(보라)에 압력이 생겨요.', dur: 9000, focus: ['bk_bv'] },
      { at: [430, 420], set: SETB('611', 'brk'), cap: '피스톤이 스프링을 이기고 <b>오른쪽</b>으로 → 접점이 <b>제동선</b> 쪽 → <b>제동전자밸브 여자</b> → 주공기통 공기가 <b>직통관과 제동통</b>으로 → 제동.', dur: 11000, focus: ['bk_sc', 'bk_scp', 'bk_bmv'] },
      { at: [420, 415], set: SETB('611', 'lap'), cap: '<b>유지</b>: 직통관 압력은 직통제어기 오른쪽에도 걸려요. 제동밸브를 유지 위치에 두면 직통관 압력 + 스프링이 제어 압력과 <b>균형</b> → 접점 <b>중립</b> → 두 전자밸브 모두 무여자 (교재 그림에 없는 상태라 그림 구조로 해석).', dur: 12000, focus: ['bk_sc'] },
      { at: [800, 520], set: SETB('611', 'rel'), cap: '아래 버튼으로 <b>완해 · 제동 · 유지</b>를 직접 바꿔 보세요. 직통관은 다음 차량까지 이어져 모든 차가 같이 움직여요.', dur: 8000, focus: [] },
    ] },
  { id: 'bk613', tab: 'brk', ic: '전자', name: '전자 자동공기 제동 (그림 6-12 · 6-13)', scene: 'bk613', ctl: CTL('bk613'), pins: [], no3d: true,
    steps: [
      { at: [800, 285], set: SETB('613', 'rel', true), cap: '<b>전자 자동공기 제동</b>: 편성이 긴 자동공기 제동은 공기가 앞에서 뒤로 가는 시간 때문에 <b>앞 · 뒤 차의 제동력이 달라요</b>. 이를 보완해 제동밸브 조작에 따라 <b>전기 제어로 전자밸브</b>를 작동시켜요.', dur: 11000, focus: [] },
      { at: [684, 170], set: SETB('613', 'brk'), cap: '<b>제동 작용 (그림 6-13)</b>: 제동밸브로 제동 → <b>제동선 ON</b> → <b>각 차의 제동전자밸브</b> 여자 → 차량마다 그 자리에서 제동관 공기를 배기 → 제어밸브가 <b>공급공기통 → 제동통</b>.', dur: 12000, focus: ['bk_emv', 'bk_cv', 'bk_csup', 'bk_cact', 'bk_smd', 'bk_lgd', 'bk_choke2'] },
      { at: [1100, 285], set: SETB('613', 'brk'), cap: '앞차 · 뒤차 제동관이 <b>거의 같이</b> 내려가 제동통 압력도 같이 올라요 (아래 압력 막대 비교).', dur: 9000, focus: [] },
      { at: [1351, 170], set: SETB('613', 'rel'), cap: '<b>완해(충기) 작용 (그림 6-12)</b>: 맨 앞차 제동밸브로만 공급하면 완해가 늦어져요. 그래서 맨 뒤차에 <b>완해전자밸브</b>를 두어 <b>완해선 ON</b> → 압력조정밸브에서 조정한 주공기관 공기를 <b>제동관에 바로</b> 공급 → 빠른 완해.', dur: 13000, focus: ['bk_rmv', 'bk_rv'] },
      { at: [800, 285], set: SETB('613', 'auto'), cap: '비교: <b>제동선 없이</b>(자동공기 제동처럼) 맨 앞차 제동밸브로만 배기하면 → 뒤차 제동관이 <b>늦게</b> 내려가고 뒤차 제동이 늦어요.', dur: 12000, focus: [] },
      { at: [800, 285], set: SETB('613', 'rel'), cap: '그래서 자동공기 제동보다 <b>차량 간 불균형이 적고, 제동 · 완해가 빨라요</b>. 기존 자동공기 제동 차량과 연결해 운행도 가능. 아래 버튼으로 직접 해 보세요.', dur: 10000, focus: [] },
    ] },
  { id: 'bk617', tab: 'brk', ic: '중계', name: '공기 제동의 작용 — 제동 · 완해 · 유지 (그림 6-17 · 6-18 · 6-19)', scene: 'bk617', ctl: CTL('bk617'), pins: [], no3d: true,
    steps: [
      { at: [792, 300], set: SETB('617', 'rel', true), cap: '공기 제동의 작용: 제동을 체결하고 균형을 유지하며 완해하는 기기 — <b>삼동변 · 제어밸브 · 중계밸브</b>. 교재는 <b>중계밸브</b>로 세 가지 작용(제동 · 완해 · 유지)을 설명해요. 위(빨강)=공급공기, 가운데(하늘)=제동통 쪽, 아래(보라)=제어공기실.', dur: 12000, focus: ['bk_relay'] },
      { at: [324, 560], set: SETB('617', 'brk'), cap: '<b>제동 작용 (그림 6-17)</b>: 제어공기실에 압축공기 → 압력이 스프링을 이기고 <b>고무막판</b>을 밀어 올려 <b>배기밸브</b>를 올려요.', dur: 9000, focus: ['bk_dia', 'bk_exv'] },
      { at: [690, 210], set: SETB('617', 'brk'), cap: '배기밸브가 위의 <b>공급밸브를 들어 올려</b> 통로가 열림 → 공급공기가 <b>제동통 쪽</b>으로 → 제동. 동시에 좁은 <b>초크</b>로 고무막판 상부실에도 압력이 천천히 차요.', dur: 11000, focus: ['bk_supv', 'bk_choke'] },
      { at: [544, 424], set: SETB('617', 'lap'), cap: '<b>유지 작용 (그림 6-19)</b>: 초크로 차오른 <b>상부실 압력이 제어공기와 균형</b>을 이루면 복귀 스프링이 공급밸브를 내려 막음 → 공급도, 배기도 막힘 = <b>제동 후 유지</b>.', dur: 12000, focus: ['bk_choke', 'bk_supv', 'bk_exv'] },
      { at: [860, 398], set: SETB('617', 'rel'), cap: '<b>완해 작용 (그림 6-18)</b>: 제어공기실 공기를 빼면 상부실 압력 + 스프링이 고무막판을 내리고, 배기밸브가 공급밸브에서 떨어져 → 제동통 쪽 공기가 <b>배기밸브 가운데 통로 → 배기구</b>로.', dur: 12000, focus: ['bk_exv', 'bk_dia'] },
      { at: [690, 520], set: SETB('617', 'step', true), cap: '<b>완해 후 유지</b>: 제동 균형에서 제어공기를 <b>조금만</b> 빼면, 뺀 만큼만 제동통 압력을 배기해 제동을 조금 풀고 다시 균형 → 유지.', dur: 16000, focus: [] },
      { at: [792, 300], set: SETB('617', 'rel'), cap: '아래 버튼으로 <b>제동 · 유지 · 완해 · 조금 완해</b>를 직접 눌러 보세요. 오른쪽 판에서 지금 어느 그림(6-17 · 6-18 · 6-19) 상태인지 보여 줘요.', dur: 8000, focus: [] },
    ] },
  { id: 'bkhr', tab: 'brk', ic: 'HRDA', name: 'HRDA 제동 장치 개관 — 상용 · 비상 · 보안 · 주차 (그림 6-20 ~ 6-23)', scene: 'bkhr', pins: [], no3d: true,
    get ctl() { const k = V(window.__S || {}, 'bkhr'); return ['ov_bkhr', ...(k === 's20' ? ['ov_bkh20', 'ov_bkh20e'] : ['ov_bkh' + k.slice(1)]), 'ov_bkspd', 'ov_bkrst']; },
    steps: [
      { at: [800, 380], set: SETH('s20', 'h20', 'rel', true, { bkh20e: 'ok' }), cap: '<b>HRDA 제동 장치</b>: 인통선에 전원을 ON/OFF 하는 <b>디지털 전기제어</b> 방식. 차량별로 제동이 작용해 응답이 빠르고 정확해요. 작용 시스템은 <b>상용 · 비상 · 보안 · 주차</b> 4가지 — 위 버튼으로 골라 볼 수 있어요.', dur: 12000, focus: [] },
      { at: [200, 82], set: SETH('s20', 'h20', 'n3', false), cap: '<b>상용제동 (그림 6-20)</b>: 제동핸들 위치에 따라 <b>27 · 28 · 29선</b>을 ON/OFF (2진 코드, 표 6-5). 3단 = 27 · 28선 ON. 신호는 구동차의 <b>제동제어장치(EOD)</b>로.', dur: 11000, focus: ['bk_eod'] },
      { at: [400, 190], set: SETH('s20', 'h20', 'n7', false), cap: 'EOD는 제동 신호 + <b>공기스프링 응하중 신호</b>로 필요한 총 제동력 = <b>제동패턴</b>을 만들어 <b>TCU</b>로 → 유도전동기 <b>전기제동</b>. 만들어진 전기제동력은 <b>피드백</b>.', dur: 11000, focus: ['bk_eod', 'bk_tcu'] },
      { at: [1050, 150], set: SETH('s20', 'h20', 'n7', false), cap: '전기제동이 제동패턴만큼 되면 구동차 전기제동이 <b>부수차 몫까지</b> 부담 = <b>일괄교차(Cross Blending)</b>. 처음 잠깐은 전기제동이 덜 올라와 공기가 보충했다가 빠지는 것도 보세요 (저크 제어로 천천히).', dur: 12000, focus: [] },
      { at: [1050, 150], set: SETH('s20', 'h20', 'n7', false, { bkh20e: 'weak' }), cap: '전기제동이 <b>부족</b>하면 부족분을 공기 제동으로 보충 — <b>부수차 공기부터</b>, 그래도 모자라면 구동차 공기. 공기제동지령 → <b>전공변환밸브(EPV)</b> → 복식역지밸브(D형) → <b>중계밸브(RV)</b> → 복식역지밸브(S형) → 제동통.', dur: 13000, focus: ['bk_epv', 'bk_rv2'] },
      { at: [800, 140], set: SETH('s21', 'h21', 'ok', true), cap: '<b>비상제동 (그림 6-21)</b>: 평상시 전 차량에 <b>비상제동 Loop 회로(31선 → 32선)</b>를 구성해 각 차 <b>비상제동밸브(EBV)</b>를 <b>상시 여자</b>.', dur: 10000, focus: [] },
      { at: [370, 110], set: SETH('s21', 'h21', 'ebs', false), cap: 'EBS 취급 · ATC/ATS(EMR1) · DSD(EMR2) · 주공기 압력 부족(MRPS) · 구원운전스위치 · 열차 분리 등으로 Loop가 끊기면 → 전 차량 EBV <b>무여자</b> → <b>응하중밸브(VLV)</b> 공기 → 중계밸브 → 비상제동. <b>Fail Safe</b>.', dur: 13000, focus: ['bk_ebv', 'bk_vlv'] },
      { at: [1040, 140], set: SETH('s21', 'h21', 'sep', false), cap: '<b>열차 분리</b>: 31 · 32선이 끊어지니 따로 신호가 없어도 비상제동이 자동으로 걸려요.', dur: 9000, focus: [] },
      { at: [105, 90], set: SETH('s22', 'h22', 'ok', true), cap: '<b>보안제동 (그림 6-22)</b>: 상용 · 비상을 모두 쓸 수 없을 때. 상용 · 비상과 <b>별개의 제어회로(33선)와 공기 경로</b>.', dur: 9000, focus: ['bk_scbs'] },
      { at: [520, 272], set: SETH('s22', 'h22', 'scbs', false), cap: '<b>ScBS</b> 취급 → 33선 → 각 차 <b>보안제동전자밸브(ScBV)</b> 여자 → <b>압력조정밸브에서 4㎏/㎠</b>로 조정된 <b>보안제동공기통(ScR)</b> 공기 → 이중역지밸브(S형) → 제동통.', dur: 12000, focus: ['bk_scbv', 'bk_scr', 'bk_prv'] },
      { at: [161, 330], set: SETH('s22', 'h22', 'nomr', true), cap: '주공기가 빠져도 <b>역지밸브</b>가 ScR 공기를 지켜서 보안제동은 동작해요.', dur: 11000, focus: ['bk_scr', 'bk_chk'] },
      { at: [420, 230], set: SETH('s23', 'h23', 'ok', true), cap: '<b>주차제동 (그림 6-23)</b>: TC차 앞 대차 각 축에 1개씩(2개). 평상시 <b>주공기관 공기</b>가 주차제동통의 <b>스프링을 눌러</b> 두어 완해.', dur: 10000, focus: ['bk_pbc', 'bk_pbs'] },
      { at: [420, 230], set: SETH('s23', 'h23', 'pbs', false), cap: '<b>PBS 주차 위치</b> → 주차제동통 공기를 대기로 배출 → <b>스프링 힘으로 제동</b>. <b>PBPS(6.0~7.0)</b>가 주차제동 상태를 모니터로 보내고 <b>동력 운전 회로를 차단</b>.', dur: 12000, focus: ['bk_pbs', 'bk_pbps'] },
      { at: [535, 545], set: SETH('s23', 'h23', 'low', true), cap: '장시간 주차로 <b>주공기 압력이 설정치 이하</b>로 떨어지면 스프링이 이겨 <b>자동으로 체결</b>돼요.', dur: 16000, focus: [] },
      { at: [800, 380], set: SETH('s20', 'h20', 'rel', true, { bkh20e: 'ok' }), cap: '위 <b>제동 시스템</b> 버튼으로 그림을 바꾸고, 아래 상황 버튼으로 직접 해 보세요.', dur: 8000, focus: [] },
    ] },
);
// 6.3 ~ 6.4.2 토픽(scenes23.js)이 같은 엔진 · 부품을 쓰도록 내보냄 (2026-12-31)
window.BKENG = { FIG, PARTS, C, INK, DIM, LINE, YEL, RED, GRN, V, f1, clamp, T, PART, box, dpath, zig, chk, arrowHead, MDEF, gfx, ball, LEAD, coilV, coilH, fatArrow, WALL, HOL, XF, grp, wl, chm, chmP, gapV, pack, setT, setD, setH, setTx, ease, dia, coilZ, coilZP, follow, LOCK, logEv, buildFig, rv3Svg, rv3Paint, rv3Flow, RVP, dcvSvg, dcvPaint, ebvSvg, ebvPaint, sbvSvg, sbvPaint, prvSvg, prvPaint, epvSvg, epvPaint, bc3Svg, bc3Paint, bc3Tank, emvSvg, emvPaint, emvFlow, wire, wirePaint, coil, coilPaint, gnd, brakeTick, blk, dchk, sigw, sigPaint, contact, contactPaint, SETB, CTL, sim: () => SIM };
})();
