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
      const f = e.g * dp;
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
  h += `<text x="20" y="22" class="tiny dim">${F.title} — 교재 그림을 보고 다시 그림 · 점 = 공기 알갱이 (색 = 장치별 공기, 꼬리가 길수록 빠르게 흐름, 촘촘할수록 압력이 높음)</text>`;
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
  const s = { fk, F, key: fk, T: 0, Tr: 0, P: {}, dP: {}, q: {}, op: {}, src: {}, set: {}, el: {}, log: [], m: {} };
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
  const F = s.F;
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
    if (F.ctl) F.ctl(s, dt);
    const P0 = { ...s.P };
    airStep(s, dt);
    Object.keys(s.P).forEach(k => { const r = (s.P[k] - P0[k]) / dt; s.dP[k] = (s.dP[k] || 0) * 0.85 + r * 0.15; });
    if (F.tick) F.tick(s, dt);
  }
  frame(s, dt);
}
requestAnimationFrame(loop);

/* ===== 공통: 제어밸브(삼동변) — 6-8 · 6-12 에서 같이 씀 =====
   큰막판: 아래 = 제어공기통(CR), 위 = 제동관(BP) / 작은막판: 위 = 제동통(BC)
   힘 F = (CR − BP) − 0.4 × BC  → +면 위로(공급밸브 열림 = 제동), −면 아래로(작용밸브 열림 = 배기 = 완해), 0 근처 = 유지 */
const CVK = 0.4;
function cvState(st, CR, BP, BC, cap) {
  const F = (CR - BP) - CVK * BC;
  if (F > 0.06 && !(cap && BC >= cap)) return 'up';
  if (F < -0.06) return 'down';
  if (st === 'up' && (F < 0 || (cap && BC >= cap))) return 'lap';
  if (st === 'down' && F > 0) return 'lap';
  return st;
}
// 제어밸브 그림 (로컬 200 × 220) → 월드 좌표: ox + lx·k, oy + ly·k
function cvGeo(ox, oy, k) {
  const L = (x, y) => [ox + x * k, oy + y * k];
  return { L, k, ar: L(200, 27), bc: L(200, 82), ex: L(14, 95), bp: L(0, 147), cr: L(0, 195), crB: L(110, 220),
    ch: { ar: [ox + 120 * k, oy + 27 * k, 136 * k, 34 * k], bc: [ox + 120 * k, oy + 82 * k, 136 * k, 46 * k], bp: [ox + 110 * k, oy + 147 * k, 176 * k, 34 * k], cr: [ox + 110 * k, oy + 195 * k, 176 * k, 34 * k] } };
}
function cvSvg(id, ox, oy, k, o = {}) {
  const sw = 1.6 / k;
  let h = `<g transform="translate(${ox} ${oy}) scale(${k})">`;
  h += `<rect x="0" y="0" width="200" height="220" rx="8" class="blk" style="fill:#101316;stroke:${o.hl ? YEL : LINE};stroke-width:${(o.hl ? 2.6 : 1.6) / k}"/>`;
  // 칸 (공급 · 제동통 · 제동관 · 제어공기통)
  const ch = (x, y, w, hh, c) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="3" style="fill:${C[c]};fill-opacity:.1;stroke:${C[c]};stroke-opacity:.55;stroke-width:${sw}"/>`;
  h += ch(52, 10, 136, 34, 'AR') + ch(52, 59, 136, 46, 'BC') + ch(22, 130, 176, 34, 'BP') + ch(22, 178, 176, 34, 'CR');
  // 칸막이 (공급 ↔ 제동통 사이, 구멍 92~128)
  h += `<path d="M48 50 H92 M128 50 H192" style="stroke:${INK};stroke-width:${3 / k}"/>`;
  h += `<path d="M48 120 H192 M18 170 H22" style="stroke:#3a4148;stroke-width:${sw}"/>`;
  // 배기 통로 (왼쪽)
  h += `<path d="M52 88 H14 M52 102 H14" style="stroke:${LINE};stroke-width:${sw}"/>`;
  h += '</g>';
  // 움직이는 부분 (작용밸브 축 · 작은막판 · 큰막판) — paint 에서 translate
  h += `<g transform="translate(${ox} ${oy}) scale(${k})"><g id="${id}-stem">`;
  h += `<rect x="104" y="50" width="12" height="122" style="fill:#2a3035;stroke:${INK};stroke-width:${sw}"/><path d="M110 56 V150" style="stroke:#0b0d0f;stroke-width:${3 / k}"/>`;
  h += `<path d="M54 116 Q 70 108 82 116 T 110 116 T 138 116 T 166 116 T 186 116" style="fill:none;stroke:#7fb4ff;stroke-width:${2.4 / k}"/>`;
  h += `<path d="M24 172 Q 46 162 66 172 T 110 172 T 154 172 T 196 172" style="fill:none;stroke:#7fb4ff;stroke-width:${3 / k}"/>`;
  h += '</g>';
  h += `<g id="${id}-sv"><rect x="90" y="36" width="40" height="13" rx="3" style="fill:#3b4249;stroke:${INK};stroke-width:${sw}"/><path d="M110 36 V20" style="stroke:${INK};stroke-width:${sw}"/></g>`;
  h += '</g>';
  return h;
}
function cvPaint(s, id, ox, oy, k, st) {
  const tgt = st === 'up' ? -7 : st === 'down' ? 7 : 0;
  const key = id + 'y'; s.m[key] = s.m[key] ?? tgt; s.m[key] += clamp(tgt - s.m[key], -25 * 0.016, 25 * 0.016);
  const y = s.m[key], stem = s.el[id + '-stem'], sv = s.el[id + '-sv'];
  if (stem) stem.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
  if (sv) sv.setAttribute('transform', `translate(0 ${Math.min(0, y).toFixed(2)})`);
}
function cvLabels(L, side = 'r') {
  const p = (x, y, s, a = 'start') => T(L(x, y)[0], L(x, y)[1], s, { a, cls: 'bkS' });
  return p(-8, 31, '공급밸브 ▸', 'end') + p(-8, 64, '작용밸브 ▸', 'end') + p(-30, 86, '배기', 'end') + p(214, 123, '작은막판') + p(214, 150, '제동관 (위)') + p(214, 178, '큰막판') + p(214, 203, '제어공기통 (아래)');
}

/* ===== 그림 6-1 답면 제동 장치 ===== */
{
  const WC = [250, 390], WR = 300, TANA = 0.35, GAP = 14;
  FIG['61'] = {
    title: '그림 6-1 답면 제동 장치',
    legend: [['BC', '제동통 공기 (압축공기)'], ['EX', '대기로 배기']],
    nodes: { BC: { v: 0.8, p0: 0, c: 'BC', max: 4 } },
    edges: [{ id: 'sup', a: 'SRC', b: 'BC', g: 0.45, src: 3.5 }, { id: 'ex', a: 'BC', b: 'ATM', g: 0.5 }],
    pipes: [{ pts: [[1010, 64], [1010, 108], [880, 108], [880, 150]], c: 'BC', n: 'BC', e: [['sup', 1], ['ex', -1]], w: 12, ref: 4 }],
    tanks: [{ n: 'BC', c: 'BC', box: s => { const y = 168 + (s.m.dy || 0); return [810, (152 + y) / 2, 130, Math.max(8, y - 152)]; }, dens: 160, ref: 4 }],
    puffs: [{ x: 1010, y: 62, a: -90, e: [['ex', 1]], c: 'BC', sp: 70 }],
    vals: [['BC', 1030, 140, 'start']],
    gauge: [['BC', '제동통 압력']],
    start(s) { s.m = { dy: 0, dx: 0, v: 1, th: 0, heat: 0 }; },
    setMode(s, m, first) { s.src.sup = m === 'half' ? 1.6 : 3.5; if (!first) logEv(s, m === 'rel' ? '완해: 제동통 공기 배기 → 피스톤 스프링 · 복귀 스프링이 되돌림' : '제동: 압축공기 → 제동통 (피스톤 아래로)'); },
    ctl(s) { const b = s.mode !== 'rel'; s.op.sup = b && s.P.BC < s.src.sup; s.op.ex = !b || s.P.BC > s.src.sup + 0.05; },
    tick(s, dt) {
      const P = s.P.BC, m = s.m;
      const want = clamp((P - 0.35) / 0.65, 0, 1) * (GAP / TANA); // 피스톤 행정 (쐐기 아래로)
      m.dy += clamp(want - m.dy, -60 * dt, 60 * dt);
      m.dx = -m.dy * TANA; // 전면베어링 · 슈홀더 · 제륜자 왼쪽으로
      const force = Math.max(0, P - 1.0); m.f = force;
      if (m.dy >= GAP / TANA - 0.5 && force > 0) m.v = Math.max(0, m.v - force * 0.03 * dt); // 바퀴 감속
      m.th += m.v * 0.9 * dt; m.heat += ((force > 0 && m.v > 0.02 ? 1 : 0) - m.heat) * dt * 1.5;
    },
    svg() {
      let h = '';
      // 바퀴
      h += PART('bk_wheel', `<circle cx="${WC[0]}" cy="${WC[1]}" r="${WR}" class="blk wheel" style="fill:#121518;stroke:${LINE};stroke-width:2"/><circle cx="${WC[0]}" cy="${WC[1]}" r="${WR - 26}" style="fill:none;stroke:#3a4148;stroke-width:1.5"/><g id="bk61w">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${WC[0] + Math.cos(a) * 120} ${WC[1] + Math.sin(a) * 120} L${WC[0] + Math.cos(a) * (WR - 34)} ${WC[1] + Math.sin(a) * (WR - 34)}" style="stroke:#2c3237;stroke-width:6"/>`; }).join('')}<circle cx="${WC[0] + WR - 12}" cy="${WC[1]}" r="5" style="fill:${YEL}"/></g>${T(WC[0] + 120, WC[1] + 250, '차륜')}`);
      // 행거 (슈홀더 링크 고정점)
      h += `<circle cx="660" cy="150" r="9" style="fill:#1a1f23;stroke:${INK};stroke-width:2"/><path d="M640 128 H680" style="stroke:${LINE};stroke-width:3"/>`;
      // 실린더 · 하우징
      h += PART('bk_cyl1', `${box(720, 150, 180, 150, { rx: 4 })}<rect x="738" y="150" width="144" height="146" style="fill:#0d1012;stroke:none"/>` + T(800, 142, '제동통 (피스톤 실린더)', { cls: 'bkS' }));
      h += `<path d="M700 330 H900 V500 H700" style="fill:none;stroke:${LINE};stroke-width:2"/><path d="M700 330 V372 M700 428 V500" style="stroke:${LINE};stroke-width:2"/>`;
      h += `<circle cx="866" cy="400" r="17" style="fill:#2a3035;stroke:${INK};stroke-width:2"/>` + T(930, 408, '후부베어링', { a: 'start' });
      h += T(1010, 52, '압축공기 (제동 장치에서)', { a: 'middle', cls: 'bkS' });
      return h;
    },
    top() {
      let h = '';
      // 피스톤 + 쐐기 (아래로)
      h += `<g id="bk61p">` + PART('bk_piston1', `<rect x="740" y="168" width="140" height="16" rx="3" style="fill:#3b4249;stroke:${INK};stroke-width:2"/><path d="M810 184 V300" style="stroke:${INK};stroke-width:6"/>`) +
        PART('bk_wedge', `<path d="M767 300 L850 300 L850 482 L830 482 Z" style="fill:#4a4f3a;stroke:${YEL};stroke-width:2"/>`) + '</g>';
      h += `<path id="bk61ps" style="fill:none;stroke:#9aa3ab;stroke-width:2"/>`;
      h += T(910, 196, '피스톤', { a: 'start' }) + T(910, 250, '피스톤 스프링', { a: 'start' }) + T(870, 520, '쐐기 (wedge)', { a: 'start' });
      // 움직이는 쪽: 전면베어링 · 로드 · 슈홀더 · 제륜자
      const a0 = -0.24, a1 = 0.24, r0 = WR + GAP, r1 = WR + GAP + 30;
      const arc = (r, a) => [WC[0] + Math.cos(a) * r, WC[1] + Math.sin(a) * r];
      const shoe = `M${arc(r0, a0).join(' ')} A${r0} ${r0} 0 0 1 ${arc(r0, a1).join(' ')} L${arc(r1, a1).join(' ')} A${r1} ${r1} 0 0 0 ${arc(r1, a0).join(' ')} Z`;
      h += `<g id="bk61m">` + PART('bk_shoe', `<path id="bk61sh" d="${shoe}" class="shoe blk" style="fill:#3a2e24;stroke:#ffa64d;stroke-width:2"/>`) +
        PART('bk_holder', `<rect x="${WC[0] + r1 - 4}" y="330" width="44" height="140" rx="6" style="fill:#262b30;stroke:${INK};stroke-width:2"/>`) +
        `<path d="M${WC[0] + r1 + 40} 400 H770" style="stroke:${INK};stroke-width:7"/>` +
        PART('bk_fbear', `<circle cx="786" cy="400" r="17" style="fill:#2a3035;stroke:${INK};stroke-width:2"/>`) + '</g>';
      h += `<path id="bk61lk" style="stroke:${INK};stroke-width:5;stroke-linecap:round"/>`;
      h += `<path id="bk61rs" style="fill:none;stroke:#9aa3ab;stroke-width:2"/>`;
      h += T(WC[0] + r1 + 20, 316, '슈홀더') + T(705, 210, '슈홀더 링크', { a: 'end' }) + T(WC[0] + r0 + 10, 560, '제륜자') + T(786, 440, '전면베어링') + T(660, 368, '복귀스프링');
      // 힘 화살표
      h += `<g id="bk61fa"></g>`;
      h += `<text id="bk61st" x="1040" y="300" class="bkV" text-anchor="start" style="fill:${YEL}"></text><text id="bk61st2" x="1040" y="326" class="bkS" text-anchor="start"></text><text id="bk61st3" x="1040" y="350" class="bkS" text-anchor="start"></text>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el;
      e.bk61p && e.bk61p.setAttribute('transform', `translate(0 ${m.dy.toFixed(2)})`);
      e.bk61m && e.bk61m.setAttribute('transform', `translate(${m.dx.toFixed(2)} 0)`);
      e.bk61w && e.bk61w.setAttribute('transform', `rotate(${(-m.th * 57.3 % 360).toFixed(2)} ${WC[0]} ${WC[1]})`);
      const hx = WC[0] + WR + GAP + 50 + m.dx;
      e.bk61lk && e.bk61lk.setAttribute('d', `M660 150 L${hx.toFixed(1)} 332`);
      e.bk61rs && e.bk61rs.setAttribute('d', zig(700, 380, hx + 2, 380, 6, 7));
      e.bk61ps && e.bk61ps.setAttribute('d', zig(780, 184 + m.dy, 780, 296, 5, 14) + zig(840, 184 + m.dy, 840, 296, 5, 14).replace('M', ' M'));
      e.bk61sh && (e.bk61sh.style.stroke = m.heat > 0.05 ? `rgba(255,${Math.round(166 - 120 * m.heat)},77,1)` : '#ffa64d', e.bk61sh.style.fill = m.heat > 0.05 ? `rgba(255,90,40,${(0.15 + 0.45 * m.heat).toFixed(2)})` : '#3a2e24');
      const fP = s.P.BC, fa = e.bk61fa;
      if (fa) { let h = ''; if (fP > 0.1) h += `<path d="M960 170 V${170 + 22 * fP}" style="stroke:${C.BC};stroke-width:4"/>` + arrowHead(960, 176 + 22 * fP, 90, C.BC) + T(975, 190, '피스톤을 미는 힘', { a: 'start', cls: 'bkS' }); if (m.f > 0) { const L = 30 + 36 * m.f / TANA * 0.5; h += `<path d="M${WC[0] + WR + GAP + 60 + m.dx + L} 460 H${WC[0] + WR + GAP + 60 + m.dx}" style="stroke:${RED};stroke-width:6"/>` + arrowHead(WC[0] + WR + GAP + 52 + m.dx, 460, 180, RED, 12) + T(WC[0] + WR + GAP + 66 + m.dx + L / 2, 486, '제륜자 압력 (쐐기로 증폭)', { cls: 'bkS', st: `fill:${RED}` }); } fa.innerHTML = h; }
      const st = m.f > 0 ? '제동 중 — 제륜자가 차륜 답면을 누름' : m.dy > 0.5 ? (s.P.BC > 0.36 && s.mode !== 'rel' ? '피스톤 · 쐐기 내려가는 중' : '완해 중 — 스프링이 되돌림') : '완해 — 제륜자가 차륜에서 떨어짐';
      e.bk61st && (e.bk61st.textContent = st);
      e.bk61st2 && (e.bk61st2.textContent = `피스톤 행정 ${Math.round(m.dy / (GAP / TANA) * 100)}%  ·  제륜자 이동 ${(-m.dx).toFixed(0)}/${GAP}`);
      e.bk61st3 && (e.bk61st3.textContent = m.v < 0.02 ? '차륜 정지' : `차륜 회전 ${Math.round(m.v * 100)}%`);
    },
  };
}

/* ===== 그림 6-2 디스크 제동 장치 ===== */
{
  const PV = 760, A = 330, Bl = 150, GAP = 12; // 지지점 x · 제동통~지지점 · 지지점~제륜자
  FIG['62'] = {
    title: '그림 6-2 디스크 제동 장치 (위에서 본 그림)',
    legend: [['BC', '제동통 공기 (압축공기)'], ['EX', '대기로 배기']],
    nodes: { BC: { v: 0.8, p0: 0, c: 'BC', max: 4 } },
    edges: [{ id: 'sup', a: 'SRC', b: 'BC', g: 0.45, src: 3.5 }, { id: 'ex', a: 'BC', b: 'ATM', g: 0.5 }],
    pipes: [{ pts: [[150, 360], [404, 360]], c: 'BC', n: 'BC', e: [['sup', 1], ['ex', -1]], w: 12, ref: 4 }],
    tanks: [{ n: 'BC', c: 'BC', box: [430, 360, 44, 100], sh: 'r', dens: 120, ref: 4, noDraw: true }],
    puffs: [{ x: 150, y: 360, a: 180, e: [['ex', 1]], c: 'BC', sp: 70 }],
    vals: [['BC', 430, 470]],
    gauge: [['BC', '제동통 압력']],
    start(s) { s.m = { d: 0, v: 1, ph: 0, heat: 0 }; },
    setMode(s, m, first) { s.src.sup = m === 'half' ? 1.6 : 3.5; if (!first) logEv(s, m === 'rel' ? '완해: 제동통 공기 배기 → 제륜자가 디스크에서 떨어짐' : '제동: 압축공기 → 제동통 → 제동레버 → 제륜자가 디스크를 양쪽에서 잡음'); },
    ctl(s) { const b = s.mode !== 'rel'; s.op.sup = b && s.P.BC < s.src.sup; s.op.ex = !b || s.P.BC > s.src.sup + 0.05; },
    tick(s, dt) {
      const m = s.m, P = s.P.BC; const want = clamp((P - 0.3) / 0.6, 0, 1) * GAP;
      m.d += clamp(want - m.d, -30 * dt, 30 * dt); m.f = Math.max(0, P - 0.9);
      if (m.d >= GAP - 0.3 && m.f > 0) m.v = Math.max(0, m.v - m.f * 0.03 * dt);
      m.ph += m.v * 160 * dt; m.heat += ((m.f > 0 && m.v > 0.02 ? 1 : 0) - m.heat) * dt * 1.5;
    },
    svg() {
      let h = '';
      h += '<defs><clipPath id="bk62cd"><rect x="840" y="330" width="460" height="60"/></clipPath><clipPath id="bk62cw"><rect x="700" y="540" width="740" height="80"/></clipPath></defs>';
      h += PART('bk_axle', `<rect x="1040" y="70" width="60" height="258" class="blk" style="fill:#1a1e22;stroke:${LINE};stroke-width:2"/><rect x="1040" y="392" width="60" height="298" class="blk" style="fill:#1a1e22;stroke:${LINE};stroke-width:2"/>`) + T(1110, 100, '차축 (윤축)', { a: 'start' });
      h += PART('bk_disk', `<rect x="840" y="330" width="460" height="60" class="disc blk" id="bk62dk" style="fill:#3d4220;stroke:#d8e05a;stroke-width:2"/><g clip-path="url(#bk62cd)"><g id="bk62v">${Array.from({ length: 26 }, (_, i) => `<rect x="${830 + i * 20}" y="340" width="8" height="40" rx="2" style="fill:#1a1d10"/>`).join('')}</g></g>`) + T(1310, 350, '디스크 (Disk)', { a: 'start' }) + T(1310, 372, '통풍구 (열을 식힘)', { a: 'start', cls: 'bkS' });
      h += PART('bk_wheel2', `<rect x="700" y="540" width="740" height="80" rx="10" class="wheel blk" style="fill:#16191c;stroke:${LINE};stroke-width:2"/><g clip-path="url(#bk62cw)"><g id="bk62w">${Array.from({ length: 40 }, (_, i) => `<path d="M${690 + i * 20} 545 V615" style="stroke:#262b30;stroke-width:3"/>`).join('')}</g></g>`) + T(1450, 586, '차륜', { a: 'start' });
      // 지지점 (대차에 고정)
      h += PART('bk_fulcrum', `<path d="M${PV} 286 V434" style="stroke:#7b828a;stroke-width:10"/><circle cx="${PV}" cy="290" r="9" style="fill:#0b0d0f;stroke:${YEL};stroke-width:2.5"/><circle cx="${PV}" cy="430" r="9" style="fill:#0b0d0f;stroke:${YEL};stroke-width:2.5"/>`) + T(PV - 14, 362, '지지점', { a: 'end' });
      return h;
    },
    top() {
      let h = '';
      const lev = (id, y0, y1, ySide) => `<g id="${id}">` + `<path d="M${PV - A} ${y0} L${PV} ${y1} L${PV + Bl} ${ySide}" style="fill:none;stroke:#b5b98a;stroke-width:16;stroke-linejoin:round;stroke-linecap:round;opacity:.85"/><circle cx="${PV - A}" cy="${y0}" r="7" style="fill:#0b0d0f;stroke:${INK};stroke-width:2"/>` +
        `</g><g id="${id}h"><circle cx="${PV + Bl}" cy="${ySide}" r="6" style="fill:#0b0d0f;stroke:${INK};stroke-width:2"/><rect x="${PV + Bl - 50}" y="${ySide < 360 ? ySide - 20 : ySide - 6}" width="100" height="26" rx="5" style="fill:#2a3035;stroke:${INK};stroke-width:2"/><rect x="${PV + Bl - 40}" y="${ySide < 360 ? ySide + 6 : ySide - 18}" width="80" height="12" rx="3" class="shoe" style="fill:#3a2e24;stroke:#ffa64d;stroke-width:2" id="${id}pd"/></g>`;
      h += PART('bk_lever', lev('bk62u', 250, 290, 302 - GAP) + lev('bk62l', 470, 430, 418 + GAP));
      h += PART('bk_cyl2', `<g id="bk62c"><rect x="405" y="310" width="50" height="100" rx="6" class="blk" style="fill:#14181b;stroke:${LINE};stroke-width:2"/></g><path id="bk62r1" style="stroke:${INK};stroke-width:7"/><path id="bk62r2" style="stroke:${INK};stroke-width:7"/>`);
      h += T(470, 316, '제동통', { a: 'start' }) + T(600, 236, '제동레버', { a: 'middle' }) + T(PV + Bl, 252, '제륜자 Head') + T(PV + Bl + 70, 312, '제륜자 (brake pad)', { a: 'start', cls: 'bkS' });
      h += `<g id="bk62fa"></g>`;
      h += `<path d="M${PV - A} 520 H${PV} M${PV} 520 H${PV + Bl}" style="stroke:#5b636b;stroke-width:1.2;stroke-dasharray:4 4"/>` + T((2 * PV - A) / 2, 512, `제동통 ~ 지지점 (${A})`, { cls: 'bkS' }) + T(PV + Bl / 2, 512, `지지점 ~ 제륜자 (${Bl})`, { cls: 'bkS' });
      h += `<text id="bk62st" x="40" y="600" class="bkV" text-anchor="start" style="fill:${YEL}"></text><text id="bk62st2" x="40" y="626" class="bkS" text-anchor="start"></text><text id="bk62st3" x="40" y="650" class="bkS" text-anchor="start"></text>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, th = Math.atan(m.d / Bl) * 57.3, ext = A * Math.tan(th / 57.3);
      e.bk62u && e.bk62u.setAttribute('transform', `rotate(${th.toFixed(3)} ${PV} 290)`);
      e.bk62l && e.bk62l.setAttribute('transform', `rotate(${(-th).toFixed(3)} ${PV} 430)`);
      e.bk62uh && e.bk62uh.setAttribute('transform', `translate(0 ${m.d.toFixed(2)})`);
      e.bk62lh && e.bk62lh.setAttribute('transform', `translate(0 ${(-m.d).toFixed(2)})`);
      e.bk62r1 && e.bk62r1.setAttribute('d', `M430 310 V${(250 - ext + 4).toFixed(1)}`);
      e.bk62r2 && e.bk62r2.setAttribute('d', `M430 410 V${(470 + ext - 4).toFixed(1)}`);
      e.bk62v && e.bk62v.setAttribute('transform', `translate(${(m.ph % 20).toFixed(2)} 0)`);
      e.bk62w && e.bk62w.setAttribute('transform', `translate(${(m.ph * 1.6 % 20).toFixed(2)} 0)`);
      if (e.bk62dk) e.bk62dk.style.fill = m.heat > 0.05 ? `rgb(${Math.round(61 + 105 * m.heat)},${Math.round(66 - 10 * m.heat)},32)` : '#3d4220';
      const fa = e.bk62fa; if (fa) {
        let h = ''; const P = s.P.BC;
        if (P > 0.1) { const L = 14 + 10 * P; h += `<path d="M430 ${250 - ext - 6} V${250 - ext - 6 - L}" style="stroke:${C.BC};stroke-width:4"/>` + arrowHead(430, 250 - ext - 12 - L, -90, C.BC) + `<path d="M430 ${470 + ext + 6} V${470 + ext + 6 + L}" style="stroke:${C.BC};stroke-width:4"/>` + arrowHead(430, 470 + ext + 12 + L, 90, C.BC) + T(450, 250 - ext - L, '제동통이 미는 힘', { a: 'start', cls: 'bkS' }); }
        if (m.f > 0) { const L = 14 + 10 * m.f * A / Bl; h += `<path d="M${PV + Bl} ${262 - L} V262" style="stroke:${RED};stroke-width:6"/>` + arrowHead(PV + Bl, 270, 90, RED, 12) + `<path d="M${PV + Bl} ${458 + L} V458" style="stroke:${RED};stroke-width:6"/>` + arrowHead(PV + Bl, 450, -90, RED, 12) + T(PV + Bl + 20, 262 - L / 2, `제륜자 압력 ≈ ${(A / Bl).toFixed(1)}배 (지레)`, { a: 'start', cls: 'bkS', st: `fill:${RED}` }); }
        fa.innerHTML = h;
      }
      e.bk62st && (e.bk62st.textContent = m.f > 0 && m.d >= GAP - 0.3 ? '제동 중 — 제륜자가 디스크를 양쪽에서 잡음' : m.d > 0.3 ? (s.mode !== 'rel' ? '제동레버가 움직이는 중' : '완해 중') : '완해 — 제륜자가 디스크에서 떨어짐');
      e.bk62st2 && (e.bk62st2.textContent = `제동레버 ${th.toFixed(1)}° 회전 · 제륜자 이동 ${m.d.toFixed(0)}/${GAP}`);
      e.bk62st3 && (e.bk62st3.textContent = m.v < 0.02 ? '차축 정지' : `차축 회전 ${Math.round(m.v * 100)}%`);
    },
  };
}

/* ===== 그림 6-8 · 6-9 자동공기 제동 (완해 · 제동 · 유지) ===== */
{
  const G = cvGeo(330, 340, 1.3), BV = [155, 165];
  FIG['69'] = {
    title: '그림 6-8 · 6-9 자동공기 제동 — 완해 · 제동 · 유지',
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
      { pts: [[860, 165], [790, 165]], c: 'MR', n: 'MR', e: [['comp', 1]], ref: 10 },
      { pts: [[490, 165], [330, 165]], c: 'MR', n: 'MR', e: [['feed', 1]], ref: 10 },
      { pts: [[290, 165], [205, 165]], c: 'BP', n: 'BP', e: [['feed', 1]], ref: 6 },
      { pts: [[115, 190], [70, 190]], c: 'BP', e: [['bvex', 1]] },
      { pts: [[BV[0], 212], [BV[0], 300]], c: 'BP', n: 'BP', e: [['feed', 1], ['bvex', -1]], ref: 6 },
      { pts: [[BV[0], 300], [1250, 300]], c: 'BP', n: 'BP', e: [['chkAR', 1], ['burst', 1]], ref: 6 },
      { pts: [[1250, 300], [1490, 300]], c: 'BP', n: 'BP', e: [['burst', 1]], ref: 6 },
      { pts: [[BV[0], 300], [BV[0], G.bp[1]], [G.bp[0], G.bp[1]]], c: 'BP', n: 'BP', e: [['chkCR', 1]], ref: 6 },
      { pts: [[BV[0], G.bp[1]], [BV[0], G.cr[1]], [192, G.cr[1]]], c: 'BP', n: 'BP', e: [['chkCR', 1]], ref: 6, w: 8 },
      { pts: [[214, G.cr[1]], [G.cr[0], G.cr[1]]], c: 'CR', n: 'CR', e: [['chkCR', 1]], ref: 6, w: 8 },
      { pts: [[G.crB[0], G.crB[1]], [G.crB[0], 646]], c: 'CR', n: 'CR', ref: 6, w: 8 },
      { pts: [[1250, 300], [1250, G.ar[1]], [1214, G.ar[1]]], c: 'BP', n: 'BP', e: [['chkAR', 1]], ref: 6, w: 8 },
      { pts: [[1186, G.ar[1]], [1140, G.ar[1]]], c: 'AR', n: 'AR', e: [['chkAR', 1]], ref: 6, w: 8 },
      { pts: [[880, G.ar[1]], [G.ar[0], G.ar[1]]], c: 'AR', n: 'AR', e: [['sup', 1]], ref: 6 },
      { pts: [[G.bc[0], G.bc[1]], [700, G.bc[1]], [700, 560], [770, 560]], c: 'BC', n: 'BC', e: [['sup', 1], ['cvex', -1]], ref: 6 },
      { pts: [[G.ex[0], G.ex[1]], [300, G.ex[1]]], c: 'BC', e: [['cvex', 1]], w: 8 },
    ],
    tanks: [
      { n: 'MR', box: [640, 165, 300, 84], lab: '주공기통', part: 'bk_mr', ref: 10 },
      { n: 'AR', box: [1010, G.ar[1], 260, 66], lab: '보조공기통', part: 'bk_ar', ref: 6 },
      { n: 'CR', box: [G.crB[0], 666, 170, 36], part: 'bk_cr', ref: 6 },
      { n: 'AR', box: G.ch.ar, noDraw: true, ref: 6, dens: 220 },
      { n: 'BC', box: G.ch.bc, noDraw: true, ref: 6, dens: 220 },
      { n: 'BP', box: G.ch.bp, noDraw: true, ref: 6, dens: 220 },
      { n: 'CR', box: G.ch.cr, noDraw: true, ref: 6, dens: 220 },
      { n: 'BC', box: s => { const x = 800 + (s.m.st || 0); return [(772 + x) / 2, 560, Math.max(8, x - 772), 60]; }, ref: 6, dens: 140 },
    ],
    puffs: [{ x: 70, y: 190, a: 180, e: [['bvex', 1]], c: 'BP' }, { x: 300, y: G.ex[1], a: 180, e: [['cvex', 1]], c: 'BC' }, { x: 1490, y: 300, a: 0, e: [['burst', 1]], c: 'BP', sp: 70 }],
    vals: [['MR', 640, 172], ['BP', 900, 290], ['AR', 1010, G.ar[1] + 7], ['CR', G.crB[0] + 100, 672, 'start'], ['BC', 836, 612]],
    gauge: [['MR', '주공기통'], ['BP', '제동관'], ['AR', '보조공기통'], ['CR', '제어공기통'], ['BC', '제동통']],
    start(s, m) {
      s.m = { cv: 'down', h: 0, st: 0, v: 1, th: 0 };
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
      const prev = mm.cv; mm.cv = cvState(mm.cv, P.CR, P.BP, P.BC);
      if (prev !== mm.cv) logEv(s, { up: '삼동변 → 제동 위치: 공급밸브 열림 (보조공기통 → 제동통)', down: '삼동변 → 완해 위치: 작용밸브 열림 (제동통 → 배기)', lap: '삼동변 → 유지 위치: 공급 · 배기 모두 닫힘' }[mm.cv]);
      s.op.sup = mm.cv === 'up'; s.op.cvex = mm.cv === 'down';
    },
    tick(s, dt) {
      const m = s.m, P = s.P.BC;
      const tg = { rel: -48, lap: 0, brk: 48 }[m.hnd] || 0; m.h += clamp(tg - m.h, -90 * dt, 90 * dt);
      const want = clamp((P - 0.3) / 0.7, 0, 1) * 40; m.st += clamp(want - m.st, -50 * dt, 50 * dt);
      m.f = Math.max(0, P - 1);
      if (m.st > 39 && m.f > 0) m.v = Math.max(0, m.v - m.f * 0.02 * dt);
      m.th += m.v * 1.2 * dt;
    },
    svg() {
      let h = '';
      // 제동밸브
      h += PART('bk_bv', `<path d="M${BV[0] - 40} 130 Q${BV[0] - 44} 212 ${BV[0] - 20} 212 H${BV[0] + 20} Q${BV[0] + 44} 212 ${BV[0] + 40} 130 Z" class="blk" style="fill:#1c2125;stroke:${LINE};stroke-width:2"/><rect x="${BV[0] - 44}" y="120" width="88" height="14" rx="4" style="fill:#2a3035;stroke:${LINE};stroke-width:1.6"/>`) + T(BV[0], 236, '제동밸브', { a: 'end', st: 'transform:translate(-50px,0)' });
      h += T(70, 214, '배기', { a: 'middle', cls: 'bkS' });
      h += PART('bk_rv', box(290, 150, 40, 30, { rx: 4 })) + T(310, 142, '압력조정밸브', { cls: 'bkS' }) + T(310, 202, '5㎏/㎠', { cls: 'bkS', st: `fill:${C.BP}` });
      h += PART('bk_cm', `${box(860, 132, 84, 66, { rx: 8 })}<circle cx="902" cy="165" r="18" style="fill:none;stroke:${LINE};stroke-width:2"/>`) + T(902, 122, '공기압축기');
      // 역지밸브
      h += PART('bk_chk', chk(1200, G.ar[1], 180) + chk(203, G.cr[1], 0)) + T(1200, G.ar[1] + 26, '역지밸브', { cls: 'bkS' }) + T(203, G.cr[1] + 26, '역지밸브', { cls: 'bkS' });
      h += T(1490, 290, '제동관 → 다음 차량', { a: 'end', cls: 'bkS' }) + T(G.crB[0] - 96, 672, '제어공기통', { a: 'end' });
      h += `<path d="M${BV[0]} 300 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M${BV[0]} ${G.bp[1]} m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M1250 300 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0" style="fill:${INK}"/>`;
      // 제동통 · 바퀴
      h += PART('bk_bc', `<rect x="770" y="528" width="140" height="64" rx="6" class="blk" style="fill:#101316;stroke:${LINE};stroke-width:2"/>`) + T(840, 520, '제동통');
      h += PART('bk_wheel', `<circle cx="1110" cy="560" r="86" class="wheel blk" style="fill:#121518;stroke:${LINE};stroke-width:2"/><g id="bk69w">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${1110 + Math.cos(a) * 24} ${560 + Math.sin(a) * 24} L${1110 + Math.cos(a) * 74} ${560 + Math.sin(a) * 74}" style="stroke:#2c3237;stroke-width:5"/>`; }).join('')}<circle cx="1110" cy="482" r="4" style="fill:${YEL}"/></g>`) + T(1110, 668, '차륜');
      return h;
    },
    mid() {
      let h = PART('bk_cv', cvSvg('bk69cv', 330, 340, 1.3, { hl: true }));
      h += cvLabels(G.L);
      h += T(G.L(100, -12)[0], G.L(100, -12)[1], '제어밸브 (삼동변)', { cls: 'bkV', st: `fill:${YEL}` });
      return h;
    },
    top() {
      let h = '';
      h += `<g id="bk69h"><path d="M${BV[0]} 127 L${BV[0]} 68" style="stroke:${INK};stroke-width:7;stroke-linecap:round"/><circle cx="${BV[0]}" cy="64" r="10" style="fill:#d8dde2"/></g><circle cx="${BV[0]}" cy="127" r="7" style="fill:#2a3035;stroke:${INK};stroke-width:2"/>`;
      h += T(BV[0] - 84, 92, '완해', { cls: 'bkS' }) + T(BV[0], 44, '유지', { cls: 'bkS' }) + T(BV[0] + 84, 92, '제동', { cls: 'bkS' });
      h += `<g id="bk69pc"><rect x="796" y="530" width="10" height="60" style="fill:#3b4249;stroke:${INK};stroke-width:1.6"/><path d="M806 560 H1004" style="stroke:${INK};stroke-width:6"/><rect x="1004" y="532" width="12" height="56" rx="3" class="shoe" id="bk69sh" style="fill:#3a2e24;stroke:#ffa64d;stroke-width:2"/></g>`;
      h += T(1010, 520, '제륜자', { a: 'end', cls: 'bkS' });
      // 삼동변 상태판
      h += `<g transform="translate(1290 410)"><rect width="300" height="250" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(150, 26, '제어밸브 (삼동변) 지금', { cls: 'bkV', st: `fill:${YEL}` })}<text id="bk69c1" x="16" y="60" class="bkS"></text><text id="bk69c2" x="16" y="86" class="bkS"></text><text id="bk69c3" x="16" y="112" class="bkS"></text><text id="bk69c4" x="16" y="146" class="bkV" style="fill:${YEL}"></text><text id="bk69c5" x="16" y="174" class="bkS"></text><text id="bk69c6" x="16" y="200" class="bkS"></text><text id="bk69c7" x="16" y="226" class="bkS"></text></g>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, P = s.P;
      e.bk69h && e.bk69h.setAttribute('transform', `rotate(${m.h.toFixed(1)} ${BV[0]} 127)`);
      cvPaint(s, 'bk69cv', 330, 340, 1.3, m.cv);
      e.bk69pc && e.bk69pc.setAttribute('transform', `translate(${(m.st || 0).toFixed(1)} 0)`);
      e.bk69w && e.bk69w.setAttribute('transform', `rotate(${(-m.th * 57.3 % 360).toFixed(1)} 1110 560)`);
      const up = (P.CR - P.BP), dn = CVK * P.BC;
      const t = (id, v) => { if (e[id]) e[id].textContent = v; };
      t('bk69c1', `큰막판 아래  제어공기통 ${f1(P.CR)}  ↑`);
      t('bk69c2', `큰막판 위    제동관   ${f1(P.BP)}  ↓`);
      t('bk69c3', `작은막판 위  제동통 ${f1(P.BC)} × 0.4  ↓`);
      t('bk69c4', { up: '▲ 제동 위치', down: '▼ 완해 위치', lap: '■ 유지 위치' }[m.cv]);
      t('bk69c5', { up: '공급밸브 열림 · 배기 닫힘', down: '작용밸브 열림 → 배기', lap: '공급 · 배기 모두 닫힘' }[m.cv]);
      t('bk69c6', { up: '보조공기통 → 제동통', down: '제동통 → 대기', lap: '제동통 압력 그대로 유지' }[m.cv]);
      t('bk69c7', `위아래 차이 ${f1(up - dn)} (0 근처 = 균형)`);
      const sh = e.bk69sh; if (sh) { const hot = m.f > 0 && m.v > 0.02; sh.style.fill = hot ? 'rgba(255,90,40,.5)' : '#3a2e24'; }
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
// 전자밸브: 몸통 + 안쪽 문(열리면 위로)
const solv = (id, x, y, w, h) => `${box(x, y, w, h, { rx: 5 })}<path d="M${x + 6} ${y + h / 2} H${x + w - 6}" style="stroke:#2a3035;stroke-width:${h * 0.34}"/><rect id="${id}-g" x="${x + w / 2 - 7}" y="${y + 6}" width="14" height="${h - 12}" rx="3" style="fill:#59616a;stroke:${INK};stroke-width:1.4"/>`;
const solPaint = (s, id, open, h) => { const e = s.el[id + '-g']; if (!e) return; const k = id + 'o'; s.m[k] = (s.m[k] ?? (open ? 1 : 0)); s.m[k] += clamp((open ? 1 : 0) - s.m[k], -0.08, 0.08); e.setAttribute('transform', `translate(0 ${(-s.m[k] * (h * 0.36)).toFixed(1)})`); e.style.fill = open ? '#ffcf5a' : '#59616a'; };
const BVsvg = (cx, top, part = 'bk_bv') => PART(part, `<path d="M${cx - 40} ${top + 10} Q${cx - 44} ${top + 92} ${cx - 20} ${top + 92} H${cx + 20} Q${cx + 44} ${top + 92} ${cx + 40} ${top + 10} Z" class="blk" style="fill:#1c2125;stroke:${LINE};stroke-width:2"/><rect x="${cx - 44}" y="${top}" width="88" height="14" rx="4" style="fill:#2a3035;stroke:${LINE};stroke-width:1.6"/>`);
const BVhandle = (id, cx, py) => `<g id="${id}"><path d="M${cx} ${py} L${cx} ${py - 56}" style="stroke:${INK};stroke-width:7;stroke-linecap:round"/><circle cx="${cx}" cy="${py - 60}" r="10" style="fill:#d8dde2"/></g><circle cx="${cx}" cy="${py}" r="7" style="fill:#2a3035;stroke:${INK};stroke-width:2"/>` + T(cx - 80, py - 34, '완해', { cls: 'bkS' }) + T(cx, py - 80, '유지', { cls: 'bkS' }) + T(cx + 80, py - 34, '제동', { cls: 'bkS' });
const handleTick = (s, dt) => { const m = s.m, tg = { rel: -48, lap: 0, brk: 48 }[m.hnd] || 0; m.h = (m.h || 0) + clamp(tg - (m.h || 0), -90 * dt, 90 * dt); };
const wheelSvg = (id, cx, cy, r, part = 'bk_wheel') => PART(part, `<circle cx="${cx}" cy="${cy}" r="${r}" class="wheel blk" style="fill:#121518;stroke:${LINE};stroke-width:2"/><g id="${id}">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${cx + Math.cos(a) * r * 0.28} ${cy + Math.sin(a) * r * 0.28} L${cx + Math.cos(a) * r * 0.86} ${cy + Math.sin(a) * r * 0.86}" style="stroke:#2c3237;stroke-width:5"/>`; }).join('')}<circle cx="${cx}" cy="${cy - r + 8}" r="4" style="fill:${YEL}"/></g>`);
// 제동통 (가로) : 피스톤이 오른쪽으로 st 만큼
const bcSvg = (id, x, y, w, h) => PART('bk_bc', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="blk" style="fill:#101316;stroke:${LINE};stroke-width:2"/>`);
const bcTop = (id, x, y, h, rodTo) => `<g id="${id}"><rect x="${x + 26}" y="${y + 2}" width="10" height="${h - 4}" style="fill:#3b4249;stroke:${INK};stroke-width:1.6"/><path d="M${x + 36} ${y + h / 2} H${rodTo}" style="stroke:${INK};stroke-width:6"/><rect x="${rodTo}" y="${y + h / 2 - 26}" width="12" height="52" rx="3" class="shoe" id="${id}sh" style="fill:#3a2e24;stroke:#ffa64d;stroke-width:2"/></g>`;
function brakeTick(s, dt, k, P) { const m = s.m, want = clamp((P - 0.3) / 0.7, 0, 1) * 14; m['st' + k] = (m['st' + k] || 0) + clamp(want - (m['st' + k] || 0), -30 * dt, 30 * dt); const f = Math.max(0, P - 1); if (m['st' + k] > 13.5 && f > 0) m['v' + k] = Math.max(0, (m['v' + k] ?? 1) - f * 0.02 * dt); m['th' + k] = (m['th' + k] || 0) + (m['v' + k] ?? 1) * 1.2 * dt; m['f' + k] = f; }
function brakePaint(s, k, id, wid, cx, cy) { const m = s.m, e = s.el; e[id] && e[id].setAttribute('transform', `translate(${(m['st' + k] || 0).toFixed(1)} 0)`); e[wid] && e[wid].setAttribute('transform', `rotate(${(-(m['th' + k] || 0) * 57.3 % 360).toFixed(1)} ${cx} ${cy})`); const sh = e[id + 'sh']; if (sh) sh.style.fill = (m['f' + k] > 0 && (m['v' + k] ?? 1) > 0.02) ? 'rgba(255,90,40,.5)' : '#3a2e24'; }

/* ===== 그림 6-10 · 6-11 전자 직통공기 제동 ===== */
{
  const BX = 200;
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
      { pts: [[1080, 100], [970, 100]], c: 'MR', n: 'MR', e: [['comp', 1]], ref: 10 },
      { pts: [[670, 100], [290, 100], [290, 185], [242, 185]], c: 'MR', n: 'MR', e: [['bvf', 1]], ref: 10 },
      { pts: [[158, 225], [110, 225]], c: 'CP', e: [['bvx', 1]], w: 8 },
      { pts: [[BX, 262], [BX, 415], [302, 415]], c: 'CP', n: 'CP', e: [['bvf', 1], ['bvx', -1]], ref: 5 },
      { pts: [[720, 100], [720, 340], [770, 340]], c: 'MR', n: 'MR', e: [['bmv', 1]], ref: 10 },
      { pts: [[850, 340], [900, 340], [900, 520]], c: 'BC', n: 'SAP', e: [['bmv', 1]], ref: 5 },
      { pts: [[1000, 520], [1000, 370]], c: 'BC', n: 'SAP', e: [['rmv', 1]], ref: 5 },
      { pts: [[1040, 340], [1100, 340]], c: 'BC', e: [['rmv', 1]], w: 8 },
      { pts: [[60, 520], [1590, 520]], c: 'BC', n: 'SAP', ref: 5, w: 12, e: [['bmv', 0.4], ['rmv', -0.4]] },
      { pts: [[580, 520], [580, 415], [540, 415]], c: 'BC', n: 'SAP', ref: 5, w: 8 },
      { pts: [[700, 520], [700, 620], [770, 620]], c: 'BC', n: 'SAP', ref: 5, e: [['bmv', 0.4], ['rmv', -0.4]] },
    ],
    tanks: [
      { n: 'MR', box: [820, 100, 300, 64], lab: '주공기통', part: 'bk_mr', ref: 10 },
      { n: 'CP', box: s => { const px = 380 + (s.m.dx || 0); return [(304 + px) / 2, 415, Math.max(6, px - 304), 56]; }, ref: 5, dens: 120 },
      { n: 'SAP', box: s => { const px = 392 + (s.m.dx || 0); return [(px + 538) / 2, 415, Math.max(6, 538 - px), 56]; }, ref: 5, dens: 260 },
      { n: 'SAP', box: s => { const x = 796 + (s.m.st1 || 0); return [(772 + x) / 2, 620, Math.max(8, x - 772), 56]; }, ref: 5, dens: 140 },
    ],
    puffs: [{ x: 110, y: 225, a: 180, e: [['bvx', 1]], c: 'CP' }, { x: 1100, y: 340, a: 0, e: [['rmv', 1]], c: 'BC' }],
    vals: [['MR', 820, 107], ['CP', BX + 12, 330, 'start'], ['SAP', 1200, 508]],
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
      if (F > 0.08) m.ct = 'b'; else if (F < -0.08) m.ct = 'r'; else if ((m.ct === 'b' && F < 0) || (m.ct === 'r' && F > 0)) m.ct = 'n';
      if (pr !== m.ct) logEv(s, { b: '직통제어기 피스톤 → 오른쪽: 접점이 제동선 쪽 → 제동전자밸브 여자', r: '직통제어기 피스톤 → 왼쪽: 접점이 완해선 쪽 → 완해전자밸브 여자', n: '직통제어기 균형 → 접점 중립 (유지)' }[m.ct]);
      s.op.bmv = m.ct === 'b'; s.op.rmv = m.ct === 'r';
    },
    tick(s, dt) {
      const m = s.m; handleTick(s, dt);
      const tg = { b: 12, r: -12, n: 0 }[m.ct]; m.dx += clamp(tg - m.dx, -40 * dt, 40 * dt);
      brakeTick(s, dt, 1, s.P.SAP);
    },
    svg() {
      let h = '';
      h += BVsvg(BX, 160) + T(BX + 14, 262, '제동밸브', { a: 'start' }) + T(110, 246, '배기', { cls: 'bkS' });
      h += PART('bk_cm', `${box(1080, 70, 80, 60, { rx: 8 })}<circle cx="1120" cy="100" r="16" style="fill:none;stroke:${LINE};stroke-width:2"/>`) + T(1120, 60, '공기압축기');
      h += T(480, 92, '주공기관', { cls: 'bkS' }) + T(250, 470, '제어관', { cls: 'bkS', st: `fill:${C.CP}` });
      // 직통제어기
      h += PART('bk_sc', `${box(300, 384, 240, 62, { rx: 6 })}`) + T(420, 470, '직통제어기');
      // 전선: 전원선 · 제동선 · 완해선
      h += wire('P', [[60, 296], [330, 296]], '#e8e8e8') + T(60, 288, '전원선', { a: 'start', cls: 'bkS' });
      h += wire('B', [[412, 330], [412, 262], [1590, 262]], '#ffa64d') + T(1590, 254, '제동선 →', { a: 'end', cls: 'bkS', st: 'fill:#ffa64d' });
      h += wire('R', [[360, 330], [360, 236], [1590, 236]], '#d8dde2') + T(1590, 228, '완해선 →', { a: 'end', cls: 'bkS' });
      h += `<circle cx="360" cy="330" r="5" style="fill:#0b0d0f;stroke:${INK};stroke-width:2"/><circle cx="412" cy="330" r="5" style="fill:#0b0d0f;stroke:${INK};stroke-width:2"/>`;
      // 전자밸브
      h += wire('Bc', [[810, 262], [810, 282]], '#ffa64d') + wire('Rc', [[1000, 236], [1000, 282]], '#d8dde2');
      h += PART('bk_bmv', coil('bk611bc', 810, 296) + `<path d="M810 310 V310" />` + solv('bk611b', 770, 312, 80, 56) + gnd(836, 300)) + T(810, 394, '제동전자밸브', { cls: 'bkS' });
      h += PART('bk_rmv', coil('bk611rc', 1000, 296) + solv('bk611r', 960, 312, 80, 56) + gnd(1026, 300)) + T(1012, 394, '완해전자밸브', { cls: 'bkS', a: 'start' });
      h += T(1100, 362, '배기', { cls: 'bkS' }) + T(1590, 546, '직통관 → 다음 차량', { a: 'end', cls: 'bkS' });
      h += bcSvg('bk611bc', 770, 592, 140, 56) + T(840, 584, '제동통');
      h += wheelSvg('bk611w', 1080, 620, 70) + T(1080, 706, '');
      return h;
    },
    top() {
      let h = BVhandle('bk611h', BX, 157);
      h += `<g id="bk611pc">` + PART('bk_scp', `<rect x="380" y="388" width="12" height="54" rx="2" style="fill:#59616a;stroke:${INK};stroke-width:1.6"/><path d="M386 388 V338" style="stroke:${INK};stroke-width:4"/><rect x="368" y="326" width="36" height="8" rx="2" style="fill:${YEL}"/>`) + '</g>';
      h += `<path id="bk611sp" style="fill:none;stroke:#9aa3ab;stroke-width:2"/><path id="bk611ld" style="fill:none;stroke:#e8e8e8;stroke-width:2"/>`;
      h += T(360, 352, '완해', { cls: 'bkS', a: 'end', st: 'transform:translate(-8px,0)' }) + T(420, 352, '제동', { cls: 'bkS', a: 'start', st: 'transform:translate(8px,0)' });
      h += bcTop('bk611p', 770, 592, 56, 996);
      h += `<g transform="translate(40 560)"><rect width="560" height="120" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(16, 28, '직통제어기 지금', { a: 'start', cls: 'bkV', st: `fill:${YEL}` })}<text id="bk611c1" x="16" y="56" class="bkS"></text><text id="bk611c2" x="16" y="80" class="bkS"></text><text id="bk611c3" x="16" y="106" class="bkV" style="fill:${YEL}"></text></g>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, P = s.P;
      e.bk611h && e.bk611h.setAttribute('transform', `rotate(${(m.h || 0).toFixed(1)} ${BX} 157)`);
      e.bk611pc && e.bk611pc.setAttribute('transform', `translate(${m.dx.toFixed(1)} 0)`);
      e.bk611sp && e.bk611sp.setAttribute('d', zig(392 + m.dx, 415, 536, 415, 6, 12));
      e.bk611ld && e.bk611ld.setAttribute('d', `M330 296 L${(386 + m.dx).toFixed(1)} 326`);
      wirePaint(s, 'P', true); wirePaint(s, 'B', m.ct === 'b'); wirePaint(s, 'Bc', m.ct === 'b'); wirePaint(s, 'R', m.ct === 'r'); wirePaint(s, 'Rc', m.ct === 'r');
      coilPaint(s, 'bk611bc', m.ct === 'b'); coilPaint(s, 'bk611rc', m.ct === 'r');
      solPaint(s, 'bk611b', m.ct === 'b', 56); solPaint(s, 'bk611r', m.ct === 'r', 56);
      brakePaint(s, 1, 'bk611p', 'bk611w', 1080, 620);
      const t = (id, v) => { if (e[id]) e[id].textContent = v; };
      t('bk611c1', `왼쪽 제어공기실 ${f1(P.CP)} → 피스톤을 오른쪽으로`);
      t('bk611c2', `오른쪽 스프링 + 직통관 ${f1(P.SAP)} → 피스톤을 왼쪽으로`);
      t('bk611c3', { b: '▶ 접점 → 제동선: 제동전자밸브 여자 (주공기 → 직통관 · 제동통)', r: '◀ 접점 → 완해선: 완해전자밸브 여자 (직통관 · 제동통 → 대기)', n: '■ 중립: 두 전자밸브 모두 무여자 (유지)' }[m.ct]);
    },
  };
}

/* ===== 그림 6-12 · 6-13 전자 자동공기 제동 (맨 앞차 · 맨 뒤차) ===== */
{
  const K = 0.95, CY = 330, G1 = cvGeo(70, CY, K), G2 = cvGeo(870, CY, K);
  const carPipes = (i, ox, G) => [
    { pts: [[ox + 560, 255], [ox + 560, 356], [ox + 530, 356]], c: 'MR', n: 'MR', e: [['srf' + i, 1]], ref: 10, w: 8 },
    { pts: [[ox + 504, 356], [ox + 495, 356]], c: 'SR', n: 'SR' + i, e: [['srf' + i, 1]], ref: 10, w: 8 },
    { pts: [[ox + 325, 356], [G.ar[0], G.ar[1]]], c: 'SR', n: 'SR' + i, e: [['sup' + i, 1]], ref: 10, w: 8 },
    { pts: [[G.bc[0], G.bc[1]], [ox + 340, G.bc[1]], [ox + 340, 470], [ox + 380, 470]], c: 'BC', n: 'BC' + i, e: [['sup' + i, 1], ['cvx' + i, -1]], ref: 5, w: 8 },
    { pts: [[ox + 40, 285], [ox + 40, G.bp[1]], [G.bp[0], G.bp[1]]], c: 'BP', n: 'BP' + i, e: [['crc' + i, 1]], ref: 6, w: 8 },
    { pts: [[ox + 40, G.bp[1]], [ox + 40, G.cr[1]], [ox + 50, G.cr[1]]], c: 'BP', n: 'BP' + i, e: [['crc' + i, 1]], ref: 6, w: 6 },
    { pts: [[ox + 64, G.cr[1]], [G.cr[0], G.cr[1]]], c: 'CR', n: 'CR' + i, ref: 6, w: 6 },
    { pts: [[G.crB[0], G.crB[1]], [G.crB[0], 558]], c: 'CR', n: 'CR' + i, ref: 6, w: 6 },
    { pts: [[G.ex[0], G.ex[1]], [ox + 50, G.ex[1]]], c: 'BC', e: [['cvx' + i, 1]], w: 6 },
    { pts: [[ox + 675, 285], [ox + 675, 200]], c: 'BP', n: 'BP' + i, e: [['emv' + i, 1]], ref: 6, w: 8 },
    { pts: [[ox + 710, 175], [ox + 745, 175]], c: 'BP', e: [['emv' + i, 1]], w: 6 },
  ];
  const carTanks = (i, ox, G) => [
    { n: 'SR' + i, box: [ox + 410, 356, 170, 50], lab: '공급공기통', part: 'bk_sr', ref: 10, c: 'SR' },
    { n: 'CR' + i, box: [ox + G.crB[0] - ox, 575, 130, 32], part: 'bk_cr', ref: 6 },
    { n: 'SR' + i, box: G.ch.ar, noDraw: true, ref: 10, dens: 200, c: 'SR' },
    { n: 'BC' + i, box: G.ch.bc, noDraw: true, ref: 5, dens: 200 },
    { n: 'BP' + i, box: G.ch.bp, noDraw: true, ref: 6, dens: 200 },
    { n: 'CR' + i, box: G.ch.cr, noDraw: true, ref: 6, dens: 200 },
    { n: 'BC' + i, box: s => { const x = ox + 406 + (s.m['st' + i] || 0); return [(ox + 382 + x) / 2, 470, Math.max(6, x - ox - 382), 44]; }, ref: 5, dens: 120 },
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
      { pts: [[470, 165], [430, 165]], c: 'MR', n: 'MR', e: [['comp', 1]], ref: 10 },
      { pts: [[230, 165], [200, 165]], c: 'MR', n: 'MR', e: [['feed', 1]], ref: 10 },
      { pts: [[170, 165], [120, 165]], c: 'BP', n: 'BP1', e: [['feed', 1]], ref: 6 },
      { pts: [[80, 202], [80, 285]], c: 'BP', n: 'BP1', e: [['feed', 1], ['bvx', -1]], ref: 6 },
      { pts: [[40, 185], [10, 185]], c: 'BP', e: [['bvx', 1]], w: 6 },
      { pts: [[330, 192], [330, 255]], c: 'MR', n: 'MR', ref: 10 },
      { pts: [[20, 255], [1580, 255]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['rmv2', 0.6], ['srf2', 0.3]] },
      { pts: [[20, 285], [800, 285]], c: 'BP', n: 'BP1', ref: 6, w: 10, e: [['link', 1], ['feed', 0.5]] },
      { pts: [[800, 285], [1580, 285]], c: 'BP', n: 'BP2', ref: 6, w: 10, e: [['link', 1], ['rmv2', -0.5]] },
      { pts: [[1260, 255], [1260, 222]], c: 'MR', n: 'MR', e: [['rmv2', 1]], ref: 10, w: 8 },
      { pts: [[1260, 202], [1260, 175], [1300, 175]], c: 'BP', n: 'BP2', e: [['rmv2', 1]], ref: 6, w: 8 },
      { pts: [[1370, 175], [1395, 175], [1395, 285]], c: 'BP', n: 'BP2', e: [['rmv2', 1]], ref: 6, w: 8 },
      ...carPipes(1, 0, G1), ...carPipes(2, 800, G2),
    ],
    tanks: [{ n: 'MR', box: [330, 165, 200, 54], lab: '주공기통', part: 'bk_mr', ref: 10 }, ...carTanks(1, 0, G1), ...carTanks(2, 800, G2)],
    puffs: [{ x: 10, y: 185, a: 180, e: [['bvx', 1]], c: 'BP' }, { x: 745, y: 175, a: 0, e: [['emv1', 1]], c: 'BP' }, { x: 1545, y: 175, a: 0, e: [['emv2', 1]], c: 'BP' }, { x: 50, y: G1.ex[1], a: 180, e: [['cvx1', 1]], c: 'BC' }, { x: 850, y: G2.ex[1], a: 180, e: [['cvx2', 1]], c: 'BC' }],
    vals: [['MR', 330, 172], ['BP1', 600, 306], ['BP2', 1100, 306], ['SR1', 410, 363], ['SR2', 1210, 363], ['BC1', 430, 520], ['BC2', 1230, 520], ['CR1', 245, 581, 'start'], ['CR2', 1045, 581, 'start']],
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
        const pr = m['cv' + i]; m['cv' + i] = cvState(m['cv' + i], P['CR' + i], P['BP' + i], P['BC' + i], 3.6);
        if (pr !== m['cv' + i]) logEv(s, `${i === 1 ? '앞차' : '뒤차'} 제어밸브 → ${{ up: '제동 (공급공기통 → 제동통)', down: '완해 (제동통 → 배기)', lap: '유지' }[m['cv' + i]]}`);
        s.op['sup' + i] = m['cv' + i] === 'up'; s.op['cvx' + i] = m['cv' + i] === 'down';
      });
    },
    tick(s, dt) { handleTick(s, dt); brakeTick(s, dt, 1, s.P.BC1); brakeTick(s, dt, 2, s.P.BC2); },
    svg() {
      let h = '';
      h += `<path d="M800 40 V640" style="stroke:#3a4148;stroke-dasharray:6 6"/>` + T(800, 660, '… 중간 차량 …', { cls: 'bkS' });
      h += T(400, 640, '맨 앞차', { cls: 'bkV', st: `fill:${YEL}` }) + T(1200, 640, '맨 뒤차 (완해전자밸브 있음)', { cls: 'bkV', st: `fill:${YEL}` });
      h += BVsvg(80, 112) + T(80, 222, '제동밸브', { cls: 'bkS', st: 'transform:translate(-36px,0)' });
      h += PART('bk_rv', box(170, 152, 30, 26, { rx: 4 })) + T(185, 145, '압력조정밸브', { cls: 'bkS' });
      h += PART('bk_cm', `${box(470, 140, 60, 50, { rx: 8 })}<circle cx="500" cy="165" r="13" style="fill:none;stroke:${LINE};stroke-width:2"/>`) + T(500, 130, '공기압축기', { cls: 'bkS' });
      h += T(130, 247, '주공기관', { a: 'start', cls: 'bkS' }) + T(130, 306, '제동관', { a: 'start', cls: 'bkS' });
      // 전선
      h += wire('B', [[104, 112], [104, 70], [1580, 70]], '#ffa64d') + T(1580, 64, '제동선', { a: 'end', cls: 'bkS', st: 'fill:#ffa64d' });
      h += wire('R', [[118, 112], [118, 94], [1580, 94]], '#d8dde2') + T(1580, 112, '완해선', { a: 'end', cls: 'bkS' });
      [0, 800].forEach((ox, j) => {
        const i = j + 1, G = j ? G2 : G1;
        h += wire('Bc' + i, [[ox + 675, 70], [ox + 675, 116]], '#ffa64d');
        h += PART('bk_emv', coil(`bk613ec${i}`, ox + 675, 130) + solv(`bk613e${i}`, ox + 640, 150, 70, 50) + gnd(ox + 700, 122)) + T(ox + 655, 112, '제동전자밸브', { cls: 'bkS', a: 'end' }) + T(ox + 760, 168, '배기', { cls: 'bkS' });
        h += PART('bk_chk', chk(ox + 517, 356, 180, 0.8) + chk(ox + 57, G.cr[1], 0, 0.55));
        h += PART('bk_cv', cvSvg(`bk613cv${i}`, ox + 70, CY, K, { hl: true })) + T(G.L(100, -12)[0], G.L(100, -12)[1] + 4, '제어밸브 (삼동변)', { cls: 'bkS', st: `fill:${YEL}` });
        h += T(ox + 175, 604, '제어공기통', { cls: 'bkS' });
        h += bcSvg('', ox + 380, 448, 100, 44) + T(ox + 430, 440, '제동통', { cls: 'bkS' });
        h += wheelSvg(`bk613w${i}`, ox + 580, 470, 52);
      });
      // 뒤차 완해전자밸브 · 압력조정밸브
      h += wire('Rc2', [[1335, 94], [1335, 116]], '#d8dde2');
      h += PART('bk_rmv', coil('bk613rc', 1335, 130) + solv('bk613r', 1300, 150, 70, 50) + gnd(1360, 122)) + T(1335, 222, '완해전자밸브', { cls: 'bkS' });
      h += PART('bk_rv', box(1246, 202, 28, 20, { rx: 4 })) + T(1236, 216, '압력조정밸브', { a: 'end', cls: 'bkS' });
      // 연결 호스
      h += `<path d="M790 255 q10 -12 20 0 M790 285 q10 -12 20 0" style="fill:none;stroke:${INK};stroke-width:2"/>`;
      return h;
    },
    top() {
      let h = `<g id="bk613h"><path d="M80 109 L80 56" style="stroke:${INK};stroke-width:6;stroke-linecap:round"/><circle cx="80" cy="52" r="8" style="fill:#d8dde2"/></g><circle cx="80" cy="109" r="6" style="fill:#2a3035;stroke:${INK};stroke-width:2"/>`;
      h += `<text id="bk613on" x="150" y="60" class="bkV" style="fill:#ffa64d"></text>`;
      [0, 800].forEach((ox, j) => { h += bcTop(`bk613p${j + 1}`, ox + 380, 448, 44, ox + 512); });
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el;
      e.bk613h && e.bk613h.setAttribute('transform', `rotate(${(m.h || 0).toFixed(1)} 80 109)`);
      wirePaint(s, 'B', m.bl); wirePaint(s, 'Bc1', m.bl); wirePaint(s, 'Bc2', m.bl); wirePaint(s, 'R', m.rl); wirePaint(s, 'Rc2', m.rl);
      coilPaint(s, 'bk613ec1', m.bl); coilPaint(s, 'bk613ec2', m.bl); coilPaint(s, 'bk613rc', m.rl);
      solPaint(s, 'bk613e1', m.bl, 50); solPaint(s, 'bk613e2', m.bl, 50); solPaint(s, 'bk613r', m.rl, 50);
      cvPaint(s, 'bk613cv1', 70, CY, K, m.cv1); cvPaint(s, 'bk613cv2', 870, CY, K, m.cv2);
      brakePaint(s, 1, 'bk613p1', 'bk613w1', 580, 470); brakePaint(s, 2, 'bk613p2', 'bk613w2', 1380, 470);
      if (e.bk613on) e.bk613on.textContent = m.bl ? '제동선 ON' : m.rl ? '완해선 ON' : s.mode === 'auto' ? '전선 OFF (제동밸브만)' : '';
    },
  };
}

/* ===== 그림 6-17 · 6-18 · 6-19 중계밸브 — 제동 · 완해 · 유지 작용 ===== */
{
  const OX = 520, OY = 80, K = 1.4, L = (x, y) => [OX + x * K, OY + y * K];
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
      { pts: [[1180, L(300, 55)[1]], [L(300, 55)[0], L(300, 55)[1]]], c: 'MR', n: 'MR', e: [['sup', 1]], ref: 10, w: 12 },
      { pts: [[L(0, 124)[0], L(0, 124)[1]], [420, L(0, 124)[1]]], c: 'BC', n: 'BCS', e: [['sup', 1], ['ex', -1]], ref: 4, w: 12 },
      { pts: [L(156, 166), L(300, 166), [1000, L(0, 166)[1]]], c: 'BC', e: [['ex', 1]], w: 10 },
      { pts: [L(40, 128), L(22, 128), L(22, 205), L(40, 205)], c: 'BC', n: 'BCS', e: [['choke', 1]], ref: 4, w: 6 },
      { pts: [[440, L(0, 265)[1]], L(0, 265)], c: 'CP', n: 'CTL', e: [['cin', 1], ['cex', -1]], ref: 4, w: 12 },
    ],
    tanks: [
      { n: 'MR', box: [1300, L(0, 55)[1], 240, 70], lab: '공급공기 (주공기)', part: 'bk_mr', ref: 10 },
      { n: 'MR', box: [L(170, 55)[0], L(170, 55)[1], 200 * K, 56 * K], noDraw: true, ref: 10, dens: 300 },
      { n: 'BCS', box: [L(150, 124)[0], L(150, 124)[1], 200 * K, 42 * K], noDraw: true, ref: 4, dens: 260 },
      { n: 'UP', box: s => { const d = s.m.dz || 0; return [L(150, 205)[0], L(150, 205 + d / 2)[1], 200 * K, (60 + d) * K]; }, ref: 4, dens: 260 },
      { n: 'CTL', box: s => { const d = s.m.dz || 0; return [L(150, 264)[0], L(150, 264 + d / 2)[1], 200 * K, (36 - d) * K]; }, ref: 4, dens: 200 },
      { n: 'BCS', box: s => { const x = 314 - (s.m.st1 || 0); return [(x + 418) / 2, L(0, 124)[1], Math.max(6, 418 - x), 52]; }, ref: 4, dens: 120 },
    ],
    puffs: [{ x: 1000, y: L(0, 166)[1], a: 0, e: [['ex', 1]], c: 'BC' }, { x: 300, y: L(0, 265)[1] - 14, a: 180, e: [['cex', 1]], c: 'CP' }],
    vals: [['MR', 1300, L(0, 55)[1] + 7], ['BCS', 360, L(0, 124)[1] + 52], ['UP', L(-8, 224)[0], L(-8, 224)[1], 'end'], ['CTL', 370, L(0, 265)[1] + 50]],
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
      if ((m.v === 'up' && F < 0) || (m.v === 'down' && F > 0)) m.v = 'lap'; else if (m.v !== 'down' && F > 0.1) m.v = 'up'; else if (m.v !== 'up' && F < -0.2) m.v = 'down';
      if (pr !== m.v) logEv(s, { up: '고무막판 ↑ → 배기밸브가 공급밸브를 밀어 올림 → 공급공기 → 제동통 (제동 작용)', down: '고무막판 ↓ → 배기밸브가 공급밸브에서 떨어짐 → 제동통 공기 → 배기구 (완해 작용)', lap: '상부실 압력 ≈ 제어공기 → 균형: 공급 · 배기 모두 막힘 (유지 작용)' }[m.v]);
      s.op.sup = m.v === 'up'; s.op.ex = m.v === 'down';
    },
    tick(s, dt) { const m = s.m, tg = { up: -8, lap: 0, down: 8 }[m.v]; m.dz += clamp(tg - m.dz, -16 * dt, 16 * dt); brakeTick(s, dt, 1, s.P.BCS); },
    svg() {
      let h = `<g transform="translate(${OX} ${OY}) scale(${K})">`;
      const sw = 1.6 / K, ch = (x, y, w, hh, c) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="3" style="fill:${C[c]};fill-opacity:.1;stroke:${C[c]};stroke-opacity:.55;stroke-width:${sw}"/>`;
      h += `<rect x="0" y="0" width="300" height="300" rx="10" class="blk" style="fill:#101316;stroke:${YEL};stroke-width:${2.4 / K}"/>`;
      h += ch(60, 20, 220, 70, 'MR') + ch(40, 98, 220, 52, 'BC') + ch(40, 172, 220, 68, 'BC') + ch(40, 242, 220, 45, 'CP');
      h += `<path d="M36 94 H135 M165 94 H264" style="stroke:${INK};stroke-width:${4 / K}"/>`; // 공급밸브 자리
      h += `<path d="M36 156 H144 M156 156 H300 M36 168 H144 M156 168 H300" style="stroke:#3a4148;stroke-width:${3 / K}"/>`; // 칸막이 · 배기 통로
      h += `<path d="M24 120 V214" style="stroke:none"/>`;
      h += '</g>';
      h += PART('bk_relay', `<rect x="${OX}" y="${OY}" width="${300 * K}" height="${300 * K}" style="fill:none;stroke:none"/>`);
      h += T(L(150, -8)[0], L(150, -8)[1], '중계밸브 (제어밸브와 같은 원리의 공기 제동 작용 기기)', { cls: 'bkV', st: `fill:${YEL}` });
      // 제동통 · 바퀴 (왼쪽)
      h += PART('bk_bc', `<rect x="300" y="${L(0, 124)[1] - 30}" width="120" height="60" rx="6" class="blk" style="fill:#101316;stroke:${LINE};stroke-width:2"/>`) + T(360, L(0, 124)[1] - 38, '제동통');
      h += wheelSvg('bk617w', 150, L(0, 124)[1], 80) + T(150, L(0, 124)[1] + 104, '차륜');
      // 제어공기 공급
      h += PART('bk_ctlsrc', box(300, L(0, 265)[1] - 34, 140, 60, { rx: 6 })) + T(370, L(0, 265)[1] - 8, '제어공기', { cls: 'bkS' }) + T(370, L(0, 265)[1] + 12, '(EPV · 제동밸브)', { cls: 'bkS' });
      h += T(1000, L(0, 166)[1] - 14, '배기구', { a: 'end', cls: 'bkS' });
      return h;
    },
    top() {
      let h = `<g transform="translate(${OX} ${OY}) scale(${K})">`;
      const sw = 1.6 / K;
      h += `<path id="bk617rs" style="fill:none;stroke:#9aa3ab;stroke-width:${sw}"/>`;
      h += `<g id="bk617sv">` + PART('bk_supv', `<rect x="122" y="66" width="56" height="26" rx="4" style="fill:#3b4249;stroke:${INK};stroke-width:${sw}"/>`) + '</g>';
      h += `<g id="bk617st">` + PART('bk_exv', `<rect x="140" y="96" width="20" height="146" style="fill:#2a3035;stroke:${INK};stroke-width:${sw}"/><path d="M150 100 V166 H164" style="fill:none;stroke:#0b0d0f;stroke-width:${5 / K}"/><path d="M134 96 H166" style="stroke:${INK};stroke-width:${3 / K}"/>`) +
        PART('bk_dia', `<path d="M40 242 Q 70 232 95 242 T 150 242 T 205 242 T 260 242" style="fill:none;stroke:#7fb4ff;stroke-width:${3.4 / K}"/>`) + '</g>';
      h += `<path id="bk617ds" style="fill:none;stroke:#9aa3ab;stroke-width:${sw}"/>`;
      h += PART('bk_choke', `<rect x="18" y="150" width="12" height="20" rx="2" style="fill:#0b0d0f;stroke:${YEL};stroke-width:${sw}"/>`);
      h += '</g>';
      const lb = (x, y, s, a = 'start') => T(L(x, y)[0], L(x, y)[1], s, { a, cls: 'bkS' });
      h += lb(310, 40, '공급공기 칸') + lb(195, 58, '공급밸브') + lb(310, 86, '공급밸브 복귀 스프링') + lb(310, 128, '제동통 쪽') + lb(184, 118, '배기밸브 (가운데 통로)') + lb(-6, 176, '초크 (choke)', 'end') + lb(310, 208, '고무막판 상부실 (스프링)') + lb(310, 246, '고무막판') + lb(310, 270, '제어공기실');
      h += bcTop('bk617p', 300, L(0, 124)[1] - 30, 60, 244).replace(`translate(0 0)`, '');
      h += `<g transform="translate(1160 330)"><rect width="430" height="300" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(215, 28, '고무막판의 힘 겨루기', { cls: 'bkV', st: `fill:${YEL}` })}<text id="bk617c1" x="16" y="62" class="bkS"></text><text id="bk617c2" x="16" y="88" class="bkS"></text><text id="bk617c3" x="16" y="124" class="bkV" style="fill:${YEL}"></text><text id="bk617c4" x="16" y="152" class="bkS"></text>` +
        ['17|제동 작용|up', '18|완해 작용|down', '19|유지 작용|lap'].map((q, i) => { const [n, nm, k] = q.split('|'); return `<g transform="translate(${14 + i * 136} 180)"><rect id="bk617f${k}" width="128" height="100" rx="8" style="fill:rgba(255,255,255,.03);stroke:#3a3f45"/>${T(64, 40, '그림 6-' + n, { cls: 'bkS' })}${T(64, 68, nm, { cls: 'bkV' })}</g>`; }).join('') + '</g>';
      // 브레이크 슈 · 피스톤은 왼쪽으로 움직임 → bcTop 을 뒤집어 씀
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, P = s.P, d = m.dz;
      e.bk617st && e.bk617st.setAttribute('transform', `translate(0 ${d.toFixed(2)})`);
      e.bk617sv && e.bk617sv.setAttribute('transform', `translate(0 ${Math.min(0, d).toFixed(2)})`);
      e.bk617rs && e.bk617rs.setAttribute('d', zig(150, 22, 150, 66 + Math.min(0, d), 4, 10));
      e.bk617ds && e.bk617ds.setAttribute('d', zig(100, 172, 100, 240 + d, 4, 8) + zig(200, 172, 200, 240 + d, 4, 8).replace('M', ' M'));
      const st = m.st1 || 0; e.bk617p && e.bk617p.setAttribute('transform', `translate(${(-st).toFixed(1)} 0)`);
      e.bk617w && e.bk617w.setAttribute('transform', `rotate(${(-(m.th1 || 0) * 57.3 % 360).toFixed(1)} 150 ${L(0, 124)[1]})`);
      const t = (id, v) => { if (e[id]) e[id].textContent = v; };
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
  const bou = (i, ox) => ({
    pipes: [
      { pts: [[ox + 75, 640], [ox + 75, 355], [ox + 90, 355]], c: 'MR', n: 'MR', e: [['epv' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 250, 355], [ox + 300, 355], [ox + 300, 400], [ox + 322, 400]], c: 'CP', n: 'P' + i, e: [['epv' + i, 1], ['epx' + i, -1]], ref: 4, w: 8 },
      { pts: [[ox + 430, 355], [ox + 380, 355], [ox + 380, 400], [ox + 358, 400]], c: 'SR', w: 8 },
      { pts: [[ox + 340, 412], [ox + 340, 450]], c: 'CP', n: 'P' + i, ref: 4, w: 8 },
      { pts: [[ox + 75, 480], [ox + 270, 480]], c: 'MR', n: 'MR', e: [['rv' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 410, 480], [ox + 500, 480], [ox + 500, 553]], c: 'BC', n: 'B' + i, e: [['rv' + i, 1], ['rvx' + i, -1]], ref: 4, w: 8 },
      { pts: [[ox + 620, 565], [ox + 516, 565]], c: 'SB', w: 8 },
      { pts: [[ox + 500, 577], [ox + 500, 600]], c: 'BC', n: 'B' + i, ref: 4, w: 8 },
    ],
    tanks: [{ n: 'P' + i, box: [ox + 340, 480, 120, 40], ref: 4, dens: 160 }, { n: 'B' + i, box: [ox + 500, 615, 70, 22], ref: 4, dens: 90 }],
    puffs: [{ x: ox + 340, y: 512, a: 90, e: [['rvx' + i, 1]], c: 'BC' }, { x: ox + 170, y: 382, a: 90, e: [['epx' + i, 1]], c: 'CP' }],
    svg: blk(ox + 90, 330, 160, 50, '전공변환밸브', '(EPV)', 'bk_epv') + blk(ox + 430, 330, 160, 50, '비상제동밸브', '(EBV)', 'bk_ebv') + PART('bk_dchk', dchk(ox + 340, 400, '')) + T(ox + 340, 438, '복식역지밸브 (D형)', { cls: 'bkS', a: 'start', st: 'transform:translate(12px,0)' }) +
      blk(ox + 270, 450, 140, 60, '중계밸브', '(RV)', 'bk_rv2') + PART('bk_dchk', dchk(ox + 500, 565, '')) + T(ox + 516, 590, '복식역지밸브 (S형)', { cls: 'bkS', a: 'start' }) + T(ox + 625, 569, '← 보안제동', { cls: 'bkS', a: 'start' }) +
      blk(ox + 90, 560, 160, 50, '공전전환기', '(PEC)', 'bk_pec') + `<path d="M${ox + 500} 590 H${ox + 250}" style="stroke:#8a939b;stroke-width:1.4;stroke-dasharray:5 4"/>` + T(ox + 375, 584, '제동통압력 검지', { cls: 'bkS' }) + cyl(ox + 500, 600, '') + T(ox + 560, 622, '제동통으로', { cls: 'bkS', a: 'start' }),
  });
  const A = bou('M', 0), B = bou('T', 780);
  FIG.h20 = {
    ok: 'bkh20', title: '그림 6-20 상용제동시스템 개념도',
    legend: [['MR', '주공기'], ['CP', '공기제동지령 압력 (EPV)'], ['BC', '제동통'], ['EX', '배기']],
    nodes: { MR: { v: 80, p0: 9, c: 'MR', max: 10 }, PM: { v: 0.4, p0: 0, c: 'CP', max: 4 }, BM: { v: 2, p0: 0, c: 'BC', max: 4 }, PT: { v: 0.4, p0: 0, c: 'CP', max: 4 }, BT: { v: 2, p0: 0, c: 'BC', max: 4 } },
    edges: ['M', 'T'].flatMap(i => [{ id: 'epv' + i, a: 'MR', b: 'P' + i, g: 0.5, set: 0 }, { id: 'epx' + i, a: 'P' + i, b: 'ATM', g: 0.5 }, { id: 'rv' + i, a: 'MR', b: 'B' + i, g: 0.45 }, { id: 'rvx' + i, a: 'B' + i, b: 'ATM', g: 0.45 }]).concat([{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }]),
    pipes: [{ pts: [[40, 640], [1580, 640]], c: 'MR', n: 'MR', ref: 10, w: 10 }, ...A.pipes, ...B.pipes],
    tanks: [...A.tanks, ...B.tanks],
    puffs: [...A.puffs, ...B.puffs],
    vals: [['PM', 300 - 8, 340, 'end'], ['BM', 560, 540, 'start'], ['PT', 1080 - 8, 340, 'end'], ['BT', 1340, 540, 'start']],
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
      ['M', 'T'].forEach(i => { const tg = (i === 'M' ? m.AM : m.AT) * 3.5; s.set['epv' + i] = tg; s.op['epv' + i] = P['P' + i] < tg - 0.02; s.op['epx' + i] = P['P' + i] > tg + 0.03; s.op['rv' + i] = P['P' + i] > P['B' + i] + 0.04; s.op['rvx' + i] = P['B' + i] > P['P' + i] + 0.04; });
      if (P.MR < 8.5) m.comp = true; if (P.MR > 9) m.comp = false; s.op.comp = !!m.comp;
    },
    svg() {
      let h = '';
      [62, 82, 102].forEach((y, b) => { h += wire('L' + b, [[60, y], [1560, y]], '#ffa64d') + T(52, y + 4, ['27', '28', '29'][b], { a: 'end', cls: 'bkS' }) + `<circle cx="${150 + b * 25}" cy="${y}" r="3.5" style="fill:${INK}"/><path d="M${150 + b * 25} ${y} V150" style="stroke:#5b636b;stroke-width:1.4"/>`; });
      h += `<path d="M790 50 V112 M810 50 V112" style="stroke:#3a4148;stroke-dasharray:4 4"/>`;
      h += blk(90, 150, 240, 80, '제동제어장치 (EOD)', '제동패턴 연산', 'bk_eod') + blk(470, 150, 230, 80, '견인제어장치 (TCU)', '유도전동기 전기제동', 'bk_tcu');
      h += `<path d="M20 172 H86 M20 206 H86" style="stroke:#7fb4ff;stroke-width:3"/>` + arrowHead(90, 172, 0, '#7fb4ff') + arrowHead(90, 206, 0, '#7fb4ff') + T(20, 248, '공기스프링 (응하중)', { a: 'start', cls: 'bkS', st: 'fill:#7fb4ff' });
      h += sigw('pat', [[330, 172], [466, 172]], RED, '제동패턴', [398, 164]) + sigw('fb', [[470, 210], [334, 210]], '#5aa9ff', '피드백', [402, 228]);
      h += sigw('acM', [[150, 230], [150, 326]], '#ffa64d', '공기제동지령', [160, 290, 'start']) + sigw('acT', [[260, 230], [260, 272], [940, 272], [940, 326]], '#ffa64d', '공기제동지령 → 부수차', [600, 264]);
      h += `<rect x="60" y="300" width="700" height="368" rx="10" style="fill:none;stroke:#5b636b;stroke-dasharray:6 5"/><rect x="840" y="300" width="720" height="368" rx="10" style="fill:none;stroke:#5b636b;stroke-dasharray:6 5"/>`;
      h += T(70, 318, '구동차 (M · M′) — 제동작용장치 BOU', { a: 'start', cls: 'bkS', st: `fill:${YEL}` }) + T(850, 318, '부수차 (TC · T1 · T) — BOU', { a: 'start', cls: 'bkS', st: `fill:${YEL}` }) + T(40, 632, '주공기', { a: 'start', cls: 'bkS' });
      h += A.svg + B.svg;
      h += `<path d="M90 585 H70 V236 H90" style="fill:none;stroke:#8a939b;stroke-width:1.4;stroke-dasharray:5 4"/>` + T(870, 620, '→ EOD 로', { cls: 'bkS', a: 'start' });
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
  const car = (i, ox) => ({
    pipes: [
      { pts: [[ox + 440, 640], [ox + 440, 340]], c: 'MR', n: 'MR', e: [['ebv' + i, 1], ['rv' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 330, 315], [ox + 305, 315]], c: 'SR', n: 'E' + i, e: [['ebv' + i, 1]], ref: 5, w: 8 },
      { pts: [[ox + 240, 340], [ox + 240, 388]], c: 'SR', n: 'E' + i, e: [['ebv' + i, 1], ['ebx' + i, -1]], ref: 5, w: 8 },
      { pts: [[ox + 120, 400], [ox + 224, 400]], c: 'CP', w: 8 },
      { pts: [[ox + 240, 412], [ox + 240, 450]], c: 'SR', n: 'E' + i, ref: 5, w: 8 },
      { pts: [[ox + 440, 475], [ox + 310, 475]], c: 'MR', n: 'MR', e: [['rv' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 240, 500], [ox + 240, 560]], c: 'BC', n: 'B' + i, e: [['rv' + i, 1], ['rvx' + i, -1]], ref: 5, w: 8 },
    ],
    tanks: [{ n: 'B' + i, box: [ox + 240, 575, 70, 22], ref: 5, dens: 90 }],
    puffs: [{ x: ox + 170, y: 490, a: 180, e: [['rvx' + i, 1]], c: 'BC' }, { x: ox + 175, y: 330, a: 180, e: [['ebx' + i, 1]], c: 'SR' }],
    svg: `<rect x="${ox}" y="250" width="460" height="418" rx="10" style="fill:none;stroke:#5b636b;stroke-dasharray:6 5"/>` + T(ox + 10, 268, 'B.O.U', { a: 'start', cls: 'bkS', st: `fill:${YEL}` }) +
      wire('c' + i, [[ox + 235, 170], [ox + 235, 205]], GRN) + coil(`bk21c${i}`, ox + 235, 220) + gnd(ox + 235, 238) + blk(ox + 175, 290, 130, 50, '비상제동밸브', '(EBV)', 'bk_ebv') + blk(ox + 330, 290, 120, 50, '응하중밸브', '(VLV)', 'bk_vlv') +
      `<path d="M${ox + 470} 300 H${ox + 452}" style="stroke:#7fb4ff;stroke-width:3"/>` + T(ox + 452, 286, '공기스프링 →', { a: 'end', cls: 'bkS', st: 'fill:#7fb4ff;transform:translate(0px,0)' }) +
      PART('bk_dchk', dchk(ox + 240, 400, '')) + T(ox + 258, 428, '복식역지밸브', { a: 'start', cls: 'bkS' }) + T(ox + 115, 392, '전공변환밸브에서', { a: 'end', cls: 'bkS', st: 'transform:translate(100px,-14px)' }) +
      blk(ox + 170, 450, 140, 50, '중계밸브', '(RV)', 'bk_rv2') + cyl(ox + 240, 560, '') + T(ox + 290, 582, '제동통으로', { a: 'start', cls: 'bkS' }),
  });
  const cars = FR.map(([ox], j) => car(j + 1, ox));
  FIG.h21 = {
    ok: 'bkh21', title: '그림 6-21 비상제동시스템 개념도 — 비상제동 Loop (31선 → 32선)',
    legend: [['MR', '주공기'], ['SR', '비상제동 공기 (응하중)'], ['BC', '제동통'], ['EX', '배기']],
    nodes: { MR: { v: 60, p0: 9, c: 'MR', max: 10 }, ...Object.fromEntries([1, 2, 3].flatMap(i => [['E' + i, { v: 0.4, p0: 0, c: 'SR', max: 5 }], ['B' + i, { v: 2, p0: 0, c: 'BC', max: 5 }]])) },
    edges: [1, 2, 3].flatMap(i => [{ id: 'ebv' + i, a: 'MR', b: 'E' + i, g: 0.5, set: 4.2 }, { id: 'ebx' + i, a: 'E' + i, b: 'ATM', g: 0.5 }, { id: 'rv' + i, a: 'MR', b: 'B' + i, g: 0.5 }, { id: 'rvx' + i, a: 'B' + i, b: 'ATM', g: 0.5 }]).concat([{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }, { id: 'leak', a: 'MR', b: 'ATM', g: 4 }]),
    pipes: [{ pts: [[40, 640], [1560, 640]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['leak', -1]] }, ...cars.flatMap(c => c.pipes)],
    tanks: cars.flatMap(c => c.tanks),
    puffs: [...cars.flatMap(c => c.puffs), { x: 40, y: 640, a: 180, e: [['leak', 1]], c: 'MR', sp: 60 }],
    vals: [['MR', 1560, 632, 'end'], ['E1', 250, 370, 'start'], ['B1', 250, 620, 'start'], ['E2', 750, 370, 'start'], ['B2', 750, 620, 'start'], ['E3', 1250, 370, 'start'], ['B3', 1250, 620, 'start']],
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
      [1, 2, 3].forEach(i => { s.op['ebv' + i] = !loop; s.op['ebx' + i] = loop; s.op['rv' + i] = P['E' + i] > P['B' + i] + 0.04; s.op['rvx' + i] = P['B' + i] > P['E' + i] + 0.04; });
    },
    svg() {
      let h = '';
      h += wire('31', [[60, 110], [1500, 110]], '#ffa64d', 2.4) + wire('32', [[1500, 110], [1500, 170], [60, 170]], '#ffa64d', 2.4);
      h += T(52, 114, '31', { a: 'end', cls: 'bkS' }) + T(52, 174, '32', { a: 'end', cls: 'bkS' }) + T(60, 92, '제동제어기 (전원) →', { a: 'start', cls: 'bkS', st: 'transform:translate(-6px,-14px)' });
      h += `<rect x="64" y="128" width="26" height="24" rx="3" style="fill:none;stroke:#8a939b;stroke-dasharray:3 3"/>` + T(77, 162, '', {}) + T(100, 145, 'EBCOS', { a: 'start', cls: 'bkS', st: 'font-size:11px' });
      CT.forEach(([k, x, a, b]) => { h += PART('bk_' + k.replace(/R$/, '').replace(/\d$/, ''), contact('bk21k' + k, x, 110, a, b)); });
      [540, 1040].forEach(x => { h += `<path d="M${x} 96 V184" style="stroke:#3a4148;stroke-dasharray:4 4"/><path id="bk21x${x}" d="M${x - 9} 101 L${x + 9} 119 M${x + 9} 101 L${x - 9} 119 M${x - 9} 161 L${x + 9} 179 M${x + 9} 161 L${x - 9} 179" style="stroke:${RED};stroke-width:3;opacity:0"/>`; });
      FR.forEach(([ox, nm], j) => { h += cars[j].svg + T(ox + 30, 256, nm, { cls: 'bkV', a: 'start', st: `fill:${YEL}` }); });
      h += T(40, 632, '주공기', { a: 'start', cls: 'bkS' });
      h += `<text id="bk21st" x="800" y="232" class="bkV" text-anchor="middle"></text>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, op = m.open || {};
      wirePaint(s, '31', m.loop); wirePaint(s, '32', m.loop);
      CT.forEach(([k, x]) => contactPaint(s, 'bk21k' + k, x, 110, !!op[k]));
      [1, 2, 3].forEach(i => { wirePaint(s, 'c' + i, m.loop); coilPaint(s, `bk21c${i}`, m.loop); });
      const x = e.bk21x1040; if (x) x.style.opacity = s.mode === 'sep' ? 1 : 0;
      if (e.bk21st) { e.bk21st.textContent = m.loop ? 'Loop 구성 → EBV 여자 (평상: 비상제동 안 걸림)' : 'Loop 끊어짐 → EBV 무여자 → 전 차량 비상제동'; e.bk21st.style.fill = m.loop ? GRN : RED; }
    },
  };
}

{ // 그림 6-22 보안제동
  const car = (i, ox) => ({
    pipes: [
      { pts: [[ox + 120, 600], [ox + 120, 520]], c: 'MR', n: 'MR', e: [['chk' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 120, 490], [ox + 120, 432]], c: 'SB', n: 'R' + i, e: [['chk' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 282, 405], [ox + 340, 405]], c: 'SB', n: 'R' + i, e: [['sc' + i, 1]], ref: 10, w: 8 },
      { pts: [[ox + 420, 405], [ox + 520, 405], [ox + 520, 262]], c: 'BC', n: 'S' + i, e: [['sc' + i, 1], ['scx' + i, -1]], ref: 5, w: 8 },
      { pts: [[ox + 570, 230], [ox + 640, 230], [ox + 640, 322]], c: 'BC', n: 'S' + i, e: [['sc' + i, 1], ['scx' + i, -1]], ref: 5, w: 8 },
      { pts: [[ox + 710, 300], [ox + 710, 335], [ox + 656, 335]], c: 'BC', w: 8 },
      { pts: [[ox + 640, 350], [ox + 640, 420]], c: 'BC', n: 'S' + i, ref: 5, w: 8 },
    ],
    tanks: [{ n: 'R' + i, box: [ox + 170, 405, 220, 52], lab: '보안제동공기통 (ScR)', part: 'bk_scr', ref: 10, c: 'SB' }, { n: 'S' + i, box: [ox + 640, 435, 70, 22], ref: 5, dens: 90 }],
    puffs: [{ x: ox + 470, y: 250, a: 180, e: [['scx' + i, 1]], c: 'BC' }],
    svg: wire('c' + i, [[ox + 520, 90], [ox + 520, 150]], '#b08cff') + coil(`bk22c${i}`, ox + 520, 164) + gnd(ox + 546, 156) + PART('bk_scbv', solv(`bk22v${i}`, ox + 470, 200, 100, 60)) + T(ox + 470, 192, '보안제동전자밸브 (ScBV)', { a: 'end', cls: 'bkS' }) +
      PART('bk_chk', chk(ox + 120, 505, 90, 0.9)) + T(ox + 136, 510, '역지밸브', { a: 'start', cls: 'bkS' }) +
      blk(ox + 340, 385, 80, 40, 'PRV', '', 'bk_prv') + T(ox + 380, 446, '압력조정밸브 4㎏/㎠', { cls: 'bkS' }) +
      blk(ox + 660, 250, 100, 50, 'BOU', '(상용 & 비상)', 'bk_bou') + PART('bk_dchk', dchk(ox + 640, 335, '')) + T(ox + 660, 372, '이중역지밸브 (S형)', { a: 'start', cls: 'bkS' }) + cyl(ox + 640, 420, '') + T(ox + 690, 442, '제동통으로', { a: 'start', cls: 'bkS' }),
  });
  const cars = [car(1, 0), car(2, 780)];
  FIG.h22 = {
    ok: 'bkh22', title: '그림 6-22 보안제동시스템 개념도',
    legend: [['MR', '주공기'], ['SB', '보안제동공기통 공기'], ['BC', '제동통으로'], ['EX', '배기']],
    nodes: { MR: { v: 30, p0: 9, c: 'MR', max: 10 }, R1: { v: 4, p0: 9, c: 'SB', max: 10 }, R2: { v: 4, p0: 9, c: 'SB', max: 10 }, S1: { v: 1.5, p0: 0, c: 'BC', max: 5 }, S2: { v: 1.5, p0: 0, c: 'BC', max: 5 } },
    edges: [1, 2].flatMap(i => [{ id: 'chk' + i, a: 'MR', b: 'R' + i, g: 0.4, chk: true }, { id: 'sc' + i, a: 'R' + i, b: 'S' + i, g: 0.4, set: 4 }, { id: 'scx' + i, a: 'S' + i, b: 'ATM', g: 0.5 }]).concat([{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }, { id: 'leak', a: 'MR', b: 'ATM', g: 3 }]),
    pipes: [{ pts: [[40, 600], [1560, 600]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['leak', -1]] }, ...cars.flatMap(c => c.pipes)],
    tanks: cars.flatMap(c => c.tanks),
    puffs: [...cars.flatMap(c => c.puffs), { x: 40, y: 600, a: 180, e: [['leak', 1]], c: 'MR', sp: 60 }],
    vals: [['MR', 1560, 592, 'end'], ['R1', 170, 470], ['R2', 950, 470], ['S1', 650, 480, 'start'], ['S2', 1430, 480, 'start']],
    gauge: [['MR', '주공기'], ['R1', '보안제동공기통'], ['S1', '앞차 제동통'], ['S2', '뒤차 제동통']],
    start(s) { s.m = {}; },
    setMode(s, m, first) { if (!first) logEv(s, { ok: '평상: ScBS 정상 → 33선 무가압', scbs: 'ScBS 취급 → 33선 → 각 차 ScBV 여자 → 4㎏/㎠ 공기 → 제동통', nomr: '주공기가 빠짐(상용 · 비상 불가) → ScBS 취급: 역지밸브 덕에 ScR 공기로 제동', off: 'ScBS 복귀 → ScBV 무여자 → 제동통 공기 배기 (완해)' }[m]); },
    ctl(s) { const md = s.mode, P = s.P, on = md === 'scbs' || md === 'nomr'; s.m.on = on; s.op.leak = md === 'nomr' && P.MR > 0.05; s.op.comp = md !== 'nomr' && P.MR < 8.5; [1, 2].forEach(i => { s.op['chk' + i] = true; s.op['sc' + i] = on; s.op['scx' + i] = !on; }); },
    svg() {
      let h = wire('33', [[150, 90], [1540, 90]], '#b08cff', 2.4) + T(1540, 82, '33선', { a: 'end', cls: 'bkS' });
      h += PART('bk_scbs', `${box(60, 70, 90, 40, { rx: 6 })}<path id="bk22sw" d="M80 98 L130 98" style="stroke:${INK};stroke-width:3;stroke-linecap:round"/>`) + T(105, 128, '보안제동스위치 (ScBS)', { cls: 'bkS' });
      h += `<path d="M800 60 V600" style="stroke:#3a4148;stroke-dasharray:6 6"/>` + T(400, 660, '앞 TC', { cls: 'bkV', st: `fill:${YEL}` }) + T(1180, 660, '다른 차량', { cls: 'bkV', st: `fill:${YEL}` }) + T(40, 592, '주공기', { a: 'start', cls: 'bkS' });
      h += cars.map(c => c.svg).join('');
      h += `<text id="bk22st" x="800" y="40" class="bkV" text-anchor="middle" style="transform:translate(-300px,0)"></text>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el; wirePaint(s, '33', m.on);
      [1, 2].forEach(i => { wirePaint(s, 'c' + i, m.on); coilPaint(s, `bk22c${i}`, m.on); solPaint(s, `bk22v${i}`, m.on, 60); });
      if (e.bk22sw) e.bk22sw.setAttribute('d', m.on ? 'M80 98 L130 82' : 'M80 98 L130 98');
      if (e.bk22st) { e.bk22st.textContent = s.mode === 'nomr' ? (s.P.MR < 1 ? '주공기 없음 — 상용 · 비상 불가, 보안제동은 ScR 공기로 동작' : '주공기가 빠지는 중 …') : m.on ? '보안제동 체결 (상용 · 비상과 별개의 회로 · 공기 경로)' : '보안제동 완해'; e.bk22st.style.fill = m.on ? '#ffa64d' : '#b8c0c7'; }
    },
  };
}

{ // 그림 6-23 주차제동
  const WX = 300, WY = 530, WR = 80;
  FIG.h23 = {
    ok: 'bkh23', title: '그림 6-23 주차제동시스템 개념도 (TC차 앞 대차)',
    legend: [['MR', '주공기관'], ['SR', '주차제동통 공기'], ['BC', 'BOU (상용 · 비상)'], ['EX', '배기']],
    nodes: { MR: { v: 20, p0: 9, c: 'MR', max: 10 }, PL: { v: 1, p0: 9, c: 'SR', max: 10 }, PC: { v: 1.2, p0: 9, c: 'SR', max: 10 }, BO: { v: 0.8, p0: 0, c: 'BC', max: 5 } },
    edges: [{ id: 'comp', a: 'SRC', b: 'MR', g: 3, src: 9.6 }, { id: 'leak', a: 'MR', b: 'ATM', g: 1.5 }, { id: 'pbs', a: 'MR', b: 'PL', g: 0.5 }, { id: 'pbx', a: 'PL', b: 'ATM', g: 0.45 }, { id: 'dA', a: 'PL', b: 'PC', g: 0.8 }, { id: 'dB', a: 'BO', b: 'PC', g: 0.8 }, { id: 'bou', a: 'SRC', b: 'BO', g: 0.5, src: 3.0 }, { id: 'boux', a: 'BO', b: 'ATM', g: 0.5 }],
    pipes: [
      { pts: [[60, 150], [900, 150]], c: 'MR', n: 'MR', ref: 10, w: 10, e: [['pbs', 1], ['leak', -1]] },
      { pts: [[360, 150], [360, 200]], c: 'MR', n: 'MR', e: [['pbs', 1]], ref: 10, w: 8 },
      { pts: [[300, 245], [262, 245]], c: 'SR', e: [['pbx', 1]], w: 6 },
      { pts: [[360, 262], [360, 360], [558, 360]], c: 'SR', n: 'PL', e: [['pbs', 1], ['pbx', -1]], ref: 10, w: 8 },
      { pts: [[460, 360], [460, 430]], c: 'SR', n: 'PL', ref: 10, w: 6 },
      { pts: [[720, 360], [592, 360]], c: 'BC', n: 'BO', e: [['dB', 1]], ref: 5, w: 8 },
      { pts: [[575, 374], [575, 470], [600, 470], [600, 498]], c: 'SR', n: 'PC', e: [['dA', 1], ['dB', 1]], ref: 10, w: 8 },
    ],
    tanks: [{ n: 'PC', box: s => { const px = 700 - (s.m.d || 0); return [(562 + px) / 2, 530, Math.max(8, px - 562), 52]; }, ref: 10, dens: 110 }, { n: 'BO', box: [780, 360, 100, 40], ref: 5, dens: 120, c: 'BC' }],
    puffs: [{ x: 262, y: 245, a: 180, e: [['pbx', 1]], c: 'SR' }, { x: 60, y: 150, a: 180, e: [['leak', 1]], c: 'MR', sp: 60 }, { x: 840, y: 392, a: 90, e: [['boux', 1]], c: 'BC' }],
    vals: [['MR', 900, 140, 'end'], ['PL', 370, 320, 'start'], ['PC', 640, 610], ['BO', 850, 420]],
    gauge: [['MR', '주공기관'], ['PL', '주차제동 스위치 뒤'], ['PC', '주차제동통'], ['BO', 'BOU 상용']],
    start(s) { s.m = { d: 0, pbps: false }; },
    setMode(s, m, first) { if (!first) logEv(s, { ok: '평상: PBS 완해 위치 → 주공기가 주차제동통 스프링을 눌러 둠', pbs: 'PBS 주차 위치 → 주차제동통 공기 배출 → 스프링 힘으로 제동', rel: 'PBS 완해 위치 → 주공기 공급 → 스프링 눌림 → 완해', low: '주공기 압력이 떨어지는 중 → 스프링이 이기면 자동 체결', svc: 'PBS 주차 + 상용제동: 이중역지밸브가 높은 쪽(BOU) 공기를 주차제동통으로' }[m]); },
    ctl(s) {
      const md = s.mode, P = s.P, m = s.m, park = md === 'pbs' || md === 'svc';
      s.op.leak = md === 'low' && P.MR > 2; s.op.comp = md !== 'low' && P.MR < 8.5;
      s.op.pbs = !park; s.op.pbx = park; s.op.bou = md === 'svc' && P.BO < 3; s.op.boux = md !== 'svc';
      s.op.dA = P.PL >= P.BO; s.op.dB = P.BO > P.PL;
      const was = m.pbps; if (P.PL < 6.0) m.pbps = true; if (P.PL > 7.0) m.pbps = false; if (was !== m.pbps) logEv(s, m.pbps ? 'PBPS: 6.0 밑 → 주차제동 체결 신호 (모니터 · 동력 운전 차단)' : 'PBPS: 7.0 넘음 → 주차제동 완해 신호');
      m.park = park;
    },
    tick(s, dt) { const m = s.m, f = clamp((5 - s.P.PC) / 3.5, 0, 1); m.f = f; m.d += clamp(f * 14 - m.d, -20 * dt, 20 * dt); },
    svg() {
      let h = T(60, 140, '주공기관', { a: 'start', cls: 'bkS' });
      h += PART('bk_pbs', box(300, 200, 120, 62, { rx: 6 })) + T(430, 236, '주차제동 스위치 (PBS)', { cls: 'bkS', a: 'start' }) + T(262, 268, '배기', { cls: 'bkS' });
      h += PART('bk_dchk', dchk(575, 360, '')) + T(575, 336, '이중역지밸브', { cls: 'bkS' });
      h += blk(720, 330, 120, 60, 'BOU', '(상용 & 비상)', 'bk_bou');
      h += PART('bk_pbps', box(420, 430, 90, 44, { rx: 6 }) + `<circle id="bk23lp" cx="530" cy="452" r="9" style="fill:#14181b;stroke:${LINE};stroke-width:2"/>`) + T(465, 494, '주차제동 압력스위치 (PBPS)', { cls: 'bkS' }) + T(465, 514, '6.0~7.0㎏/㎠', { cls: 'bkS' }) + T(465, 457, 'PBPS', { cls: 'bkS' });
      h += PART('bk_pbc', `<rect x="560" y="500" width="320" height="60" rx="6" class="blk" style="fill:#101316;stroke:${LINE};stroke-width:2"/>`) + T(720, 590, '주차제동통 (스프링 + 공기)', { cls: 'bkS', st: 'transform:translate(80px,0)' });
      h += wheelSvg('bk23w', WX, WY, WR) + T(WX, WY + WR + 22, '차륜');
      h += `<g transform="translate(980 200)"><rect width="600" height="240" rx="10" style="fill:rgba(255,207,90,.05);stroke:${YEL};stroke-opacity:.6"/>${T(300, 28, '주차제동통 지금', { cls: 'bkV', st: `fill:${YEL}` })}<text id="bk23c1" x="20" y="64" class="bkS"></text><text id="bk23c2" x="20" y="92" class="bkS"></text><text id="bk23c3" x="20" y="130" class="bkV"></text><text id="bk23c4" x="20" y="168" class="bkS"></text><text id="bk23c5" x="20" y="196" class="bkS"></text><text id="bk23c6" x="20" y="222" class="bkS"></text></g>`;
      return h;
    },
    top() {
      let h = `<g id="bk23pb"><path d="M330 231 L390 231" style="stroke:${INK};stroke-width:6;stroke-linecap:round"/></g>` + T(330, 285, '완해', { cls: 'bkS' }) + T(395, 285, '주차', { cls: 'bkS' });
      h += `<g id="bk23p"><rect x="700" y="503" width="12" height="54" style="fill:#3b4249;stroke:${INK};stroke-width:1.6"/><path d="M700 530 H${WX + WR + 26}" style="stroke:${INK};stroke-width:6"/><rect x="${WX + WR + 14}" y="504" width="12" height="52" rx="3" id="bk23sh" style="fill:#3a2e24;stroke:#ffa64d;stroke-width:2"/></g>`;
      h += `<path id="bk23sp" style="fill:none;stroke:#e8e8e8;stroke-width:2.4"/>`;
      return h;
    },
    paint(s) {
      const m = s.m, e = s.el, P = s.P;
      e.bk23p && e.bk23p.setAttribute('transform', `translate(${(-m.d).toFixed(1)} 0)`);
      e.bk23sp && e.bk23sp.setAttribute('d', zig(712 - m.d, 530, 876, 530, 7, 20));
      e.bk23pb && e.bk23pb.setAttribute('transform', m.park ? 'rotate(30 330 231)' : 'rotate(-10 330 231)');
      if (e.bk23lp) { e.bk23lp.style.fill = m.pbps ? RED : '#14181b'; e.bk23lp.style.stroke = m.pbps ? RED : LINE; }
      const t = (id, v) => { if (e[id]) e[id].textContent = v; };
      t('bk23c1', `주차제동통 공기 ${f1(P.PC)} ㎏/㎠ → 스프링을 오른쪽으로 눌러 둠`);
      t('bk23c2', `주차제동 스프링 → 제륜자를 차륜 쪽으로 밂`);
      t('bk23c3', m.f > 0.95 ? '▶ 주차제동 체결 (스프링 힘)' : m.f > 0.02 ? `▶ 스프링이 일부 이김 (${Math.round(m.f * 100)}%)` : '■ 주차제동 완해 (공기가 스프링을 누름)');
      if (e.bk23c3) e.bk23c3.style.fill = m.f > 0.02 ? RED : GRN;
      t('bk23c4', `PBS ${m.park ? '주차 위치 (공기 배출)' : '완해 위치 (주공기 공급)'}`);
      t('bk23c5', m.pbps ? 'PBPS 동작: 주차제동 체결 → 모니터 표시 · 동력 운전 차단' : 'PBPS: 주차제동 완해 상태');
      t('bk23c6', s.mode === 'svc' ? 'BOU 상용 공기가 이중역지밸브로 들어와 스프링을 눌러요 (해석)' : '');
      if (e.bk23sh) e.bk23sh.style.fill = m.f > 0.5 ? 'rgba(255,90,40,.35)' : '#3a2e24';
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
  bk_holder: { n: '슈홀더', en: 'Shoe Holder', loc: '답면 제동 장치', d: '제륜자를 붙잡는 틀. 위쪽은 슈홀더 링크로 매달려 있고, 복귀 스프링이 완해 때 되돌려요.', f: [] },
  bk_shoe: { n: '제륜자', en: 'Brake Shoe', loc: '차륜 답면 앞', d: '차륜 답면에 밀착되어 마찰력으로 제동해요. 운동에너지는 마찰열로 바뀌어요.', f: [] },
  bk_axle: { n: '차축 (윤축)', en: 'Axle', loc: '대차', d: '디스크와 차륜이 같이 끼워져 함께 돌아요. 디스크를 잡으면 차축 · 차륜이 같이 느려져요.', f: [] },
  bk_disk: { n: '디스크', en: 'Brake Disk', loc: '차축', d: '차축에 따로 설치한 원판. 제륜자(brake pad)가 양쪽에서 밀착해 마찰력으로 제동해요. 통풍구가 공기와 닿는 면을 늘려 제동 열을 식혀요.', f: [] },
  bk_fulcrum: { n: '지지점', en: 'Fulcrum', loc: '디스크 제동 장치 (대차에 고정)', d: '제동레버가 이 점을 중심으로 돌아요. 제륜자 압력 = 제동통 힘 × (제동통~지지점 거리 ÷ 지지점~제륜자 거리) — 지레의 원리 (교재 그림 6-2 설명).', f: [] },
  bk_lever: { n: '제동레버 · 제륜자 Head', en: 'Brake Lever', loc: '디스크 제동 장치', d: '제동통이 레버 끝을 벌리면 지지점을 중심으로 돌아 반대쪽 제륜자 Head가 디스크를 양쪽에서 잡아요.', f: [] },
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
st.textContent = '.bkL{font-size:14px;fill:#d8dde2;font-family:var(--mono);paint-order:stroke;stroke:#0b0d0f;stroke-width:4px;stroke-linejoin:round}.bkS{font-size:12.5px;fill:#b8c0c7;font-family:var(--mono);paint-order:stroke;stroke:#0b0d0f;stroke-width:3px;stroke-linejoin:round}.bkV{font-size:15px;font-weight:700;fill:#d8dde2;font-family:var(--mono);paint-order:stroke;stroke:#0b0d0f;stroke-width:4px;stroke-linejoin:round}';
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
      { at: [800, 240], set: SETB('61', 'rel', true), cap: '<b>답면 제동</b>: 제륜자를 <b>차륜 답면</b>에 밀착시켜 마찰로 제동. 전기동차에서는 동력을 내는 <b>구동차(M · M′차)</b>에 장착돼 있어요. 지금은 완해 — 제동통에 공기가 없어요.', dur: 8000, focus: [] },
      { at: [880, 120], set: SETB('61', 'brk'), cap: '<b>제동</b>: 압축공기(하늘색 점)가 <b>제동통</b>으로 → 피스톤 위에 압력이 쌓이며 <b>피스톤과 쐐기가 수직으로 아래로</b> 밀려요.', dur: 8000, focus: ['bk_cyl1', 'bk_piston1', 'bk_wedge'] },
      { at: [786, 400], set: SETB('61', 'brk'), cap: '내려가는 <b>쐐기</b>가 <b>전면 베어링</b>을 수평으로 밀고 → 슈홀더 → <b>제륜자가 차륜 답면에 밀착</b>. 뒤쪽은 후부 베어링이 받쳐요.', dur: 9000, focus: ['bk_wedge', 'bk_fbear', 'bk_holder', 'bk_shoe'] },
      { at: [600, 460], set: SETB('61', 'brk'), cap: '제륜자 압력은 <b>쐐기의 각도에 따라 증폭</b>돼요(빨간 화살표가 하늘색보다 큼). 이렇게 제동통 힘을 키워 주는 장치를 <b>기초제동 장치</b>, 그 비를 <b>제동배율</b>이라고 해요 (6.1.2.5).', dur: 10000, focus: ['bk_wedge', 'bk_shoe'] },
      { at: [1010, 80], set: SETB('61', 'rel'), cap: '<b>완해</b>: 제동통 공기가 대기로 빠지면(회색으로 흩어짐) <b>피스톤 스프링</b>이 피스톤 · 쐐기를 올리고, <b>복귀 스프링</b>이 제륜자를 차륜에서 떼어요.', dur: 9000, focus: [] },
      { at: [800, 240], set: SETB('61', 'half'), cap: '<b>약한 제동</b>: 제동통 압력이 낮으면 쐐기는 끝까지 내려가도 미는 힘이 작아 제륜자 압력도 작아요. 아래 버튼으로 직접 바꿔 보세요.', dur: 9000, focus: [] },
    ] },
  { id: 'bk62', tab: 'brk', ic: '디스크', name: '디스크 제동 장치 (그림 6-2)', scene: 'bk62', ctl: CTL('bk62'), pins: [], no3d: true,
    steps: [
      { at: [1070, 360], set: SETB('62', 'rel', true), cap: '<b>디스크 제동</b>: 차축에 따로 <b>디스크</b>를 달고, 제륜자(brake pad)를 디스크에 밀착시켜 그 마찰력으로 제동. 전기동차에서는 <b>부수차(TC · T1 · T차)</b>에 장착 (위에서 본 그림).', dur: 9000, focus: [] },
      { at: [430, 360], set: SETB('62', 'brk'), cap: '<b>제동</b>: 압축공기가 <b>제동통</b>에 들어가면 피스톤이 밀려(작은 화살표) 제동레버 끝을 벌려요.', dur: 8000, focus: ['bk_cyl2', 'bk_lever'] },
      { at: [760, 360], set: SETB('62', 'brk'), cap: '레버는 <b>지지점</b>을 중심으로 돌아 반대쪽 <b>제륜자 Head와 제륜자</b>가 디스크를 양쪽에서 잡아요(큰 화살표).', dur: 9000, focus: ['bk_fulcrum', 'bk_lever', 'bk_disk'] },
      { at: [760, 512], set: SETB('62', 'brk'), cap: '<b>지레의 원리</b>: 제륜자 압력 = 제동통 힘 × (제동통~지지점 거리 ÷ 지지점~제륜자 거리). 이 그림은 330 : 150 → 약 2.2배로 그렸어요.', dur: 10000, focus: ['bk_fulcrum'] },
      { at: [1070, 360], set: SETB('62', 'brk'), cap: '마찰열은 디스크의 <b>통풍구</b>로 공기와 닿는 면을 늘려 식혀요 (디스크 색이 달아오름).', dur: 8000, focus: ['bk_disk'] },
      { at: [150, 360], set: SETB('62', 'rel'), cap: '<b>완해</b>: 제동통 공기가 대기로 빠지면 레버가 돌아오고 제륜자가 디스크에서 떨어져요. 아래 버튼으로 직접 해 보세요.', dur: 8000, focus: [] },
    ] },
  { id: 'bk69', tab: 'brk', ic: '자동', name: '자동공기 제동 — 완해 · 제동 · 유지 (그림 6-8 · 6-9)', scene: 'bk69', ctl: CTL('bk69'), pins: [], no3d: true,
    steps: [
      { at: [640, 165], set: SETB('69', 'chg', true), cap: '<b>자동공기 제동</b>: 주공기통 · 제동밸브 · 제동관 · <b>제어밸브(삼동변)</b> · 제동통을 연결. 평상시 제동관을 압축공기로 가득 채워 두었다가, <b>제동관 공기를 빼면 자동으로 제동</b>돼요. 먼저 빈 상태에서 공기를 채워 볼게요.', dur: 10000, focus: [] },
      { at: [310, 165], set: SETB('69', 'chg'), cap: '<b>완해(충기) 작용 (그림 6-8)</b>: 주공기통(빨강) → <b>압력조정밸브에서 5㎏/㎠</b>로 조정 → 제동밸브 → 제동관(초록) → 역지밸브 → <b>보조공기통(노랑)</b>과 <b>제어공기통(분홍)</b>에 충만.', dur: 12000, focus: ['bk_rv', 'bk_bv', 'bk_ar', 'bk_cr', 'bk_chk'] },
      { at: [475, 470], set: SETB('69', 'rel', true), cap: '<b>삼동변(제어밸브)</b>을 보세요. 큰막판 <b>아래 = 제어공기통</b>, <b>위 = 제동관</b>. 둘이 같으면(5 = 5) 막판이 내려가 있어 <b>작용밸브가 열려</b> 제동통 공기가 배기 → 완해.', dur: 11000, focus: ['bk_cv'] },
      { at: [155, 120], set: SETB('69', 'brk'), cap: '<b>제동 작용 (그림 6-9)</b>: 제동밸브를 <b>제동 위치</b> → 제동관 공기가 제동밸브 배기구로 빠져요(초록 점이 거꾸로 흐름). 제동관 압력이 천천히 내려가요.', dur: 9000, focus: ['bk_bv'] },
      { at: [475, 470], set: SETB('69', 'brk'), cap: '제동관 < 제어공기통 → <b>큰막판이 위로</b> 밀려 작용밸브가 <b>공급밸브를 열어요</b> → <b>보조공기통(노랑) 공기가 제동통으로</b>. 오른쪽 판에서 위아래 힘을 확인하세요.', dur: 11000, focus: ['bk_cv', 'bk_ar', 'bk_bc'] },
      { at: [1110, 560], set: SETB('69', 'brk'), cap: '제동통 압력이 오르면 피스톤이 제륜자를 차륜에 밀착. 제동을 계속하면 보조공기통과 제동통이 <b>같은 압력이 될 때</b>까지 올라가요 (최대 제동).', dur: 9000, focus: ['bk_bc', 'bk_wheel'] },
      { at: [155, 120], set: SETB('69', 'lap', true), cap: '<b>유지 작용</b>: 완해 상태에서 조금 감압한 뒤 제동밸브를 <b>유지(중립)</b> 위치로. 제동관 압력이 멈추면 …', dur: 9000, focus: ['bk_bv'] },
      { at: [475, 470], set: SETB('69', 'lap'), cap: '… 제동통 압력이 <b>작은막판을 눌러</b> 위아래 힘이 균형 → 삼동변이 <b>유지 위치</b>(공급 · 배기 모두 닫힘). 제동통 압력이 그대로 유지돼요.', dur: 11000, focus: ['bk_cv'] },
      { at: [155, 120], set: SETB('69', 'rel'), cap: '다시 <b>완해</b>: 제동관에 공기 공급 → 보조공기통이 다시 채워지고, 큰막판이 내려가 <b>작용밸브가 열려</b> 제동통 공기가 배기돼요.', dur: 10000, focus: ['bk_bv', 'bk_cv'] },
      { at: [1490, 300], set: SETB('69', 'burst'), cap: '<b>장애 시 안전 (Fail Safe)</b>: 열차 분리 · 제동관 파열로 제동관 공기가 빠지면 삼동변이 <b>자동으로 제동</b>. 직통공기 제동의 단점(직통관 파손 · 열차 분리 때 제동 불가)을 보완한 관통제동이에요.', dur: 12000, focus: [] },
      { at: [800, 300], set: SETB('69', 'rel', true), cap: '아래 버튼 <b>완해 · 제동 · 유지</b>를 직접 눌러 보세요. 버튼을 누르면 지금 상태에서 이어서 천천히 바뀌어요. 빠르기 버튼으로 속도를 바꿀 수 있어요.', dur: 9000, focus: [] },
    ] },
  { id: 'bk611', tab: 'brk', ic: '전직', name: '전자 직통공기 제동 (그림 6-10 · 6-11)', scene: 'bk611', ctl: CTL('bk611'), pins: [], no3d: true,
    steps: [
      { at: [420, 415], set: SETB('611', 'rel', true), cap: '<b>전자 직통공기 제동</b>: 각 차량에 <b>전자밸브</b>를 두고, 제동밸브 조작에 따라 <b>직통제어기</b>의 전기 신호로 전자밸브를 작동. 제동선 · 완해선이 전 차량에 인통돼 <b>전 편성이 동시에</b> 제동 · 완해 → 차량 간 제동력 불균형 해소.', dur: 12000, focus: [] },
      { at: [420, 415], set: SETB('611', 'rel'), cap: '<b>완해 작용 (그림 6-10)</b>: 제어관 공기가 제동밸브 배기구로 빠지면 직통제어기 피스톤이 <b>오른쪽 스프링</b>에 밀려 왼쪽으로 → 접점이 <b>완해선</b> 쪽.', dur: 10000, focus: ['bk_sc', 'bk_scp'] },
      { at: [1000, 330], set: SETB('611', 'rel'), cap: '완해선에 전원 → <b>완해전자밸브 여자</b> → 직통관 · 제동통의 공기가 완해전자밸브를 거쳐 <b>대기로</b> → 완해.', dur: 9000, focus: ['bk_rmv'] },
      { at: [200, 120], set: SETB('611', 'brk'), cap: '<b>제동 작용 (그림 6-11)</b>: 제동밸브를 제동 위치 → <b>주공기관과 제어관이 연결</b>돼 직통제어기 제어공기실(보라)에 압력이 생겨요.', dur: 9000, focus: ['bk_bv'] },
      { at: [420, 415], set: SETB('611', 'brk'), cap: '피스톤이 스프링을 이기고 <b>오른쪽</b>으로 → 접점이 <b>제동선</b> 쪽 → <b>제동전자밸브 여자</b> → 주공기통 공기가 <b>직통관과 제동통</b>으로 → 제동.', dur: 11000, focus: ['bk_sc', 'bk_bmv'] },
      { at: [420, 415], set: SETB('611', 'lap'), cap: '<b>유지</b>: 직통관 압력은 직통제어기 오른쪽에도 걸려요. 제동밸브를 유지 위치에 두면 직통관 압력 + 스프링이 제어 압력과 <b>균형</b> → 접점 <b>중립</b> → 두 전자밸브 모두 무여자 (교재 그림에 없는 상태라 그림 구조로 해석).', dur: 12000, focus: ['bk_sc'] },
      { at: [800, 520], set: SETB('611', 'rel'), cap: '아래 버튼으로 <b>완해 · 제동 · 유지</b>를 직접 바꿔 보세요. 직통관은 다음 차량까지 이어져 모든 차가 같이 움직여요.', dur: 8000, focus: [] },
    ] },
  { id: 'bk613', tab: 'brk', ic: '전자', name: '전자 자동공기 제동 (그림 6-12 · 6-13)', scene: 'bk613', ctl: CTL('bk613'), pins: [], no3d: true,
    steps: [
      { at: [800, 285], set: SETB('613', 'rel', true), cap: '<b>전자 자동공기 제동</b>: 편성이 긴 자동공기 제동은 공기가 앞에서 뒤로 가는 시간 때문에 <b>앞 · 뒤 차의 제동력이 달라요</b>. 이를 보완해 제동밸브 조작에 따라 <b>전기 제어로 전자밸브</b>를 작동시켜요.', dur: 11000, focus: [] },
      { at: [675, 175], set: SETB('613', 'brk'), cap: '<b>제동 작용 (그림 6-13)</b>: 제동밸브로 제동 → <b>제동선 ON</b> → <b>각 차의 제동전자밸브</b> 여자 → 차량마다 그 자리에서 제동관 공기를 배기 → 제어밸브가 <b>공급공기통 → 제동통</b>.', dur: 12000, focus: ['bk_emv', 'bk_cv'] },
      { at: [1100, 285], set: SETB('613', 'brk'), cap: '앞차 · 뒤차 제동관이 <b>거의 같이</b> 내려가 제동통 압력도 같이 올라요 (아래 압력 막대 비교).', dur: 9000, focus: [] },
      { at: [1355, 175], set: SETB('613', 'rel'), cap: '<b>완해(충기) 작용 (그림 6-12)</b>: 맨 앞차 제동밸브로만 공급하면 완해가 늦어져요. 그래서 맨 뒤차에 <b>완해전자밸브</b>를 두어 <b>완해선 ON</b> → 압력조정밸브에서 조정한 주공기관 공기를 <b>제동관에 바로</b> 공급 → 빠른 완해.', dur: 13000, focus: ['bk_rmv', 'bk_rv'] },
      { at: [800, 285], set: SETB('613', 'auto'), cap: '비교: <b>제동선 없이</b>(자동공기 제동처럼) 맨 앞차 제동밸브로만 배기하면 → 뒤차 제동관이 <b>늦게</b> 내려가고 뒤차 제동이 늦어요.', dur: 12000, focus: [] },
      { at: [800, 285], set: SETB('613', 'rel'), cap: '그래서 자동공기 제동보다 <b>차량 간 불균형이 적고, 제동 · 완해가 빨라요</b>. 기존 자동공기 제동 차량과 연결해 운행도 가능. 아래 버튼으로 직접 해 보세요.', dur: 10000, focus: [] },
    ] },
  { id: 'bk617', tab: 'brk', ic: '중계', name: '공기 제동의 작용 — 제동 · 완해 · 유지 (그림 6-17 · 6-18 · 6-19)', scene: 'bk617', ctl: CTL('bk617'), pins: [], no3d: true,
    steps: [
      { at: [792, 300], set: SETB('617', 'rel', true), cap: '공기 제동의 작용: 제동을 체결하고 균형을 유지하며 완해하는 기기 — <b>삼동변 · 제어밸브 · 중계밸브</b>. 교재는 <b>중계밸브</b>로 세 가지 작용(제동 · 완해 · 유지)을 설명해요. 위(빨강)=공급공기, 가운데(하늘)=제동통 쪽, 아래(보라)=제어공기실.', dur: 12000, focus: ['bk_relay'] },
      { at: [370, 486], set: SETB('617', 'brk'), cap: '<b>제동 작용 (그림 6-17)</b>: 제어공기실에 압축공기 → 압력이 스프링을 이기고 <b>고무막판</b>을 밀어 올려 <b>배기밸브</b>를 올려요.', dur: 9000, focus: ['bk_dia', 'bk_exv'] },
      { at: [792, 170], set: SETB('617', 'brk'), cap: '배기밸브가 위의 <b>공급밸브를 들어 올려</b> 통로가 열림 → 공급공기가 <b>제동통 쪽</b>으로 → 제동. 동시에 좁은 <b>초크</b>로 고무막판 상부실에도 압력이 천천히 차요.', dur: 11000, focus: ['bk_supv', 'bk_choke'] },
      { at: [592, 395], set: SETB('617', 'lap'), cap: '<b>유지 작용 (그림 6-19)</b>: 초크로 차오른 <b>상부실 압력이 제어공기와 균형</b>을 이루면 복귀 스프링이 공급밸브를 내려 막음 → 공급도, 배기도 막힘 = <b>제동 후 유지</b>.', dur: 12000, focus: ['bk_choke', 'bk_supv', 'bk_exv'] },
      { at: [1050, 332], set: SETB('617', 'rel'), cap: '<b>완해 작용 (그림 6-18)</b>: 제어공기실 공기를 빼면 상부실 압력 + 스프링이 고무막판을 내리고, 배기밸브가 공급밸브에서 떨어져 → 제동통 쪽 공기가 <b>배기밸브 가운데 통로 → 배기구</b>로.', dur: 12000, focus: ['bk_exv', 'bk_dia'] },
      { at: [592, 395], set: SETB('617', 'step', true), cap: '<b>완해 후 유지</b>: 제동 균형에서 제어공기를 <b>조금만</b> 빼면, 뺀 만큼만 제동통 압력을 배기해 제동을 조금 풀고 다시 균형 → 유지.', dur: 16000, focus: [] },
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
      { at: [520, 230], set: SETH('s22', 'h22', 'scbs', false), cap: '<b>ScBS</b> 취급 → 33선 → 각 차 <b>보안제동전자밸브(ScBV)</b> 여자 → <b>압력조정밸브에서 4㎏/㎠</b>로 조정된 <b>보안제동공기통(ScR)</b> 공기 → 이중역지밸브(S형) → 제동통.', dur: 12000, focus: ['bk_scbv', 'bk_scr', 'bk_prv'] },
      { at: [170, 405], set: SETH('s22', 'h22', 'nomr', true), cap: '주공기가 빠져도 <b>역지밸브</b>가 ScR 공기를 지켜서 보안제동은 동작해요.', dur: 11000, focus: ['bk_scr', 'bk_chk'] },
      { at: [360, 230], set: SETH('s23', 'h23', 'ok', true), cap: '<b>주차제동 (그림 6-23)</b>: TC차 앞 대차 각 축에 1개씩(2개). 평상시 <b>주공기관 공기</b>가 주차제동통의 <b>스프링을 눌러</b> 두어 완해.', dur: 10000, focus: ['bk_pbc', 'bk_pbs'] },
      { at: [360, 230], set: SETH('s23', 'h23', 'pbs', false), cap: '<b>PBS 주차 위치</b> → 주차제동통 공기를 대기로 배출 → <b>스프링 힘으로 제동</b>. <b>PBPS(6.0~7.0)</b>가 주차제동 상태를 모니터로 보내고 <b>동력 운전 회로를 차단</b>.', dur: 12000, focus: ['bk_pbs', 'bk_pbps'] },
      { at: [60, 150], set: SETH('s23', 'h23', 'low', true), cap: '장시간 주차로 <b>주공기 압력이 설정치 이하</b>로 떨어지면 스프링이 이겨 <b>자동으로 체결</b>돼요.', dur: 16000, focus: [] },
      { at: [800, 380], set: SETH('s20', 'h20', 'rel', true, { bkh20e: 'ok' }), cap: '위 <b>제동 시스템</b> 버튼으로 그림을 바꾸고, 아래 상황 버튼으로 직접 해 보세요.', dur: 8000, focus: [] },
    ] },
);
})();
