/* =========================================================
   EMU CODEX 장면 8 — ATS 회로도 (전기동차 구조 및 기능 7.2.1 ~ 7.2.5)
   교재 그림을 그대로 쓰고(어두운 화면용으로 색만 반전), 그 위에
   상황 버튼별로 전기가 흐르는 길을 천천히 그려 주고 계전기 접점을 움직임
   ========================================================= */
(() => {
const FIG = window.ATSFIG = {};
const GD = 1.5, DR = 1.3;              // 한 구간이 나타나는 간격 · 그려지는 시간(초)
const C = { y: '#ffcf5a', g: '#5fd38d', r: '#ff4d4d', b: '#7cc8ff' };

// 시간 창: ts 에 나타나고 te 에 사라짐
function win(s, ts, te, fd = 0.35) {
  if (ts > 0.01) s = `<g style="opacity:0;animation:fin ${fd}s linear ${ts.toFixed(2)}s forwards">${s}</g>`;
  if (te != null) s = `<g style="animation:fout ${fd}s linear ${te.toFixed(2)}s forwards">${s}</g>`;
  return s;
}
// 경로: 천천히 그려진 뒤 흐름 점선 (dead = 끊긴 회로 → 빨강)
const pd = pts => 'M' + pts.map(p => p.join(' ')).join(' L');
function wirePath(pts, t, col, dead, dur = DR) {
  const d = pd(pts), c = dead ? C.r : col;
  return `<path d="${d}" pathLength="1" style="fill:none;stroke:${c};stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:.8;stroke-dasharray:1;stroke-dashoffset:1;animation:fwd ${dur.toFixed(2)}s linear ${t.toFixed(2)}s forwards"/>` +
    `<g style="opacity:0;animation:fin .4s linear ${(t + dur).toFixed(2)}s forwards"><path class="flow elec" d="${d}" style="stroke:${dead ? '#ffc2c2' : '#fff'};stroke-width:3"/></g>`;
}
// 상태가 바뀐 뒤 덮어 그리는 경로 (흐름 계속 · 색만 바뀜)
// 끊긴(빨간) 회로: 3초 뒤 전기를 받던 쪽(경로 시작)부터 서서히 지워짐
const RED_HOLD = 3, RED_ERASE = 2;
let mid = 0;
function eraseFrom(inner, pts, t, hold = RED_HOLD, dur = RED_ERASE) {
  const id = 'aer' + (++mid);
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="20000" height="20000"><path d="${pd(pts)}" pathLength="1" style="fill:none;stroke:#fff;stroke-width:18;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;animation:ers ${dur}s ease-in-out ${(t + hold).toFixed(2)}s forwards"/></mask><g mask="url(#${id})">${inner}</g>`;
}
const wireOver = (pts, col, dead) => { const d = pd(pts); return `<path d="${d}" style="fill:none;stroke:${dead ? C.r : col};stroke-width:8;stroke-linecap:round;stroke-linejoin:round"/><path class="flow elec" d="${d}" style="stroke:${dead ? '#ffc2c2' : '#fff'};stroke-width:3"/>`; };
// 접점: [x, y, 'h'|'v', 반길이, 'a'|'b', 계전기] — segs: [{on, ts, te}]
function contact([x, y, dir, hl, k], segs) {
  // a접점: 막대가 위(세로면 오른쪽)에 떨어져 있다가 여자되면 붙음
  // b접점: 막대가 아래(세로면 왼쪽)에 붙어 있다가 여자되면 그쪽으로 떨어짐 (교재 기호)
  //   (b는 닫혀 있어도 막대가 단자 아래쪽에 닿아 있게 그려 a와 구별)
  const h = dir === 'h', B = k === 'b';
  const on0 = B ? (h ? [0, 6] : [-7, 0]) : [0, 0], off = B ? (h ? [0, 11] : [-15, 0]) : (h ? [0, -14] : [14, 0]);
  const pa = h ? `x="${x - hl - 10}" y="${B ? y - 10 : y - 15}" width="${2 * hl + 20}" height="${B ? 23 : 25}"` : `x="${B ? x - 18 : x - 15}" y="${y - hl - 10}" width="${B ? 26 : 31}" height="${2 * hl + 20}"`;
  const tm = h ? [[x - hl, y], [x + hl, y]] : [[x, y - hl], [x, y + hl]];
  const bar = h ? [x - hl - 8, y, x + hl + 8, y] : [x, y - hl - 8, x, y + hl + 8];
  let s = `<rect ${pa} style="fill:#000"/>` + tm.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="7" style="fill:#000;stroke:#d8dde2;stroke-width:2.6"/>`).join('');
  segs.forEach((g, i) => {
    const closed = k === 'a' ? g.on : !g.on, bo = closed ? on0 : off, ot = closed ? off : on0;
    let mv = '';
    if (i > 0 || g.ts > 0.01) { const from = [ot[0] - bo[0], ot[1] - bo[1]]; mv = `--dx:${from[0]}px;--dy:${from[1]}px;animation:ctmv .7s ease-out ${g.ts.toFixed(2)}s backwards;`; }
    s += win(`<line x1="${bar[0] + bo[0]}" y1="${bar[1] + bo[1]}" x2="${bar[2] + bo[0]}" y2="${bar[3] + bo[1]}" style="stroke:${closed ? C.y : '#e9eef3'};stroke-width:5;stroke-linecap:round;${mv}"/>`, i ? g.ts : 0, g.te, 0.05);
  });
  return s;
}
// 전환 접점: [공통 x, y, 위 x, y, 아래 x, y, 계전기] — 여자되면 위쪽 단자로
function tcontact([cx, cy, ux, uy, lx, ly], segs) {
  const a1 = Math.atan2(uy - cy, ux - cx), a2 = Math.atan2(ly - cy, lx - cx);
  let s = `<line x1="${cx}" y1="${cy}" x2="${(cx + (lx - cx) * 1.7).toFixed(1)}" y2="${(cy + (ly - cy) * 1.7).toFixed(1)}" style="stroke:#000;stroke-width:10;stroke-linecap:round"/>` + [[cx, cy], [ux, uy], [lx, ly]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" style="fill:#000;stroke:#d8dde2;stroke-width:2.4"/>`).join('');
  segs.forEach((g, i) => {
    const [tx, ty] = g.on ? [ux, uy] : [lx, ly];
    const da = ((g.on ? a2 - a1 : a1 - a2) * 180 / Math.PI).toFixed(1);
    const mv = (i > 0 || g.ts > 0.01) ? `transform-box:view-box;transform-origin:${cx}px ${cy}px;--a:${da}deg;animation:ctrot .7s ease-out ${g.ts.toFixed(2)}s backwards;` : '';
    s += win(`<line x1="${cx}" y1="${cy}" x2="${(cx + (tx - cx) * 1.25).toFixed(1)}" y2="${(cy + (ty - cy) * 1.25).toFixed(1)}" style="stroke:${C.y};stroke-width:4.5;stroke-linecap:round;${mv}"/>`, i ? g.ts : 0, g.te, 0.05);
  });
  return s;
}
const xmark = ([x, y]) => `<path d="M${x - 22} ${y - 22} L${x + 22} ${y + 22} M${x + 22} ${y - 22} L${x - 22} ${y + 22}" style="stroke:${C.r};stroke-width:6;stroke-linecap:round"/>`;
// 코일 · 램프: [x, y, 이름, 반지름, 램프색] — 여자: 초록 빛 + 맥동 + 퍼지는 고리 / 무여자(떨어짐): 빨간 고리
function coil([x, y, , rad = 30, lc], segs) {
  let s = '';
  segs.forEach((g, i) => {
    const fo = 'transform-box:fill-box;transform-origin:center;';
    if (g.on) {
      const col = lc ? '#fff' : C.g, fill = lc || 'rgba(95,211,141,.32)';
      s += win(`<circle cx="${x}" cy="${y}" r="${rad}" style="fill:${fill};stroke:${col};stroke-width:3.5;${fo}animation:cpul 1s ease-in-out infinite"/>` +
        `<circle cx="${x}" cy="${y}" r="${rad}" style="fill:none;stroke:${lc ? '#ffe9a8' : C.g};stroke-width:3;${fo}animation:crip 1.4s ease-out infinite"/>`, g.ts, g.te, 0.4);
    } else if (i > 0) {
      s += win(`<circle cx="${x}" cy="${y}" r="${rad}" style="fill:rgba(255,77,77,.14);stroke:${C.r};stroke-width:3.5;stroke-dasharray:7 5"/>` +
        `<circle cx="${x}" cy="${y}" r="${rad}" style="fill:none;stroke:${C.r};stroke-width:4;${fo}opacity:0;animation:cdrop 1s ease-out ${g.ts.toFixed(2)}s 2"/>`, g.ts, g.te, 0.3);
    }
  });
  return s;
}
// 이름 · 상태말
const NM = { N2: 'ATSN2', COS: 'ATSCOS', ON: 'ON등', OFF: 'OFF등', DC: 'DC등', PG: 'Pattern Gen.', ASO: 'ASO등' };
const WD = { N2: ['투입', '차단'], COS: ['취급', '복귀'], PG: ['동작', '정지'], BELL: ['울림', '멈춤'], CHIME: ['울림', '멈춤'] };
const lampOf = (F, n) => (F.co || []).some(c => c[2] === n && c[4]);
const word = (F, n, on) => (WD[n] || (lampOf(F, n) ? ['점등', '소등'] : ['여자', '무여자']))[on ? 0 : 1];
// 점과 꺾은선 사이 거리
function dist(p, pts) {
  let m = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const u = L ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L)) : 0;
    m = Math.min(m, Math.hypot(ax + u * dx - p[0], ay + u * dy - p[1]));
  }
  return m;
}
// 글자 폭 대강 (한글 넓게)
const tw = (s, f) => [...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? f * 1.02 : f * 0.6), 0);

function applyRate() {
  const S = window.__S || {}, el = document.getElementById('scene');
  if (!el || S.scene !== 'atsfig' || !el.getAnimations) return;
  const r = +(S.atsspd || '1') || 0;
  el.getAnimations({ subtree: true }).forEach(a => { if (a.playbackRate !== r) a.playbackRate = r; });
}
function render(fk, S) {
  if ((S.atsspd || '1') !== '0') S.atsLast = S.atsspd || '1';
  if (S['f' + fk] === 'man') return renderMan(fk, S);
  const F = FIG[fk], key = S['f' + fk] || F.def, sc = F.sc[key] || F.sc[F.def];
  const s = Math.min(1560 / F.w, 640 / F.h), ox = (1600 - F.w * s) / 2, oy = 50;
  let h = T(24, 30, F.title, 'ttl') + T(1576, 30, sc.n, 'lbl b', 'end', `style="fill:${C.y}"`);
  h += `<g transform="translate(${ox.toFixed(1)} ${oy}) scale(${s.toFixed(4)})"><image href="${F.img}" x="0" y="0" width="${F.w}" height="${F.h}"/>`;
  const seq = sc.seq || [], pre = new Set(sc.pre || []);
  // ---- 경로 기하: 길이 비율 · 지나가는 접점 ----
  const cumL = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
  const fracOf = (pts, p) => { const c = cumL(pts), L = c[c.length - 1] || 1; let best = 1e9, f = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
      const u = l2 ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l2)) : 0, d = Math.hypot(ax + u * dx - p[0], ay + u * dy - p[1]);
      if (d < best) { best = d; f = (c[i] + u * Math.sqrt(l2)) / L; } }
    return f; };
  const subP = (pts, a, b) => { const c = cumL(pts), L = c[c.length - 1] || 1, A = a * L, B = b * L;
    const at = D => { for (let i = 0; i < pts.length - 1; i++) if (D <= c[i + 1] + 1e-6) { const u = (D - c[i]) / ((c[i + 1] - c[i]) || 1); return [+(pts[i][0] + u * (pts[i + 1][0] - pts[i][0])).toFixed(1), +(pts[i][1] + u * (pts[i + 1][1] - pts[i][1])).toFixed(1)]; } return pts[pts.length - 1]; };
    const o = [at(A)]; for (let i = 1; i < pts.length - 1; i++) if (c[i] > A + 1e-6 && c[i] < B - 1e-6) o.push(pts[i]); o.push(at(B)); return o; };
  const geo = pts => { const deps = [];
    (F.ct || []).forEach(c => { if (dist([c[0], c[1]], pts) < 7) deps.push({ n: c[5], need: c[4] === 'a', f: fracOf(pts, [c[0], c[1]]) }); });
    (F.tc || []).forEach(c => { const dc = dist([c[0], c[1]], pts), du = dist([c[2], c[3]], pts), dl = dist([c[4], c[5]], pts);
      if (dc < 8 && du < 8 && dl >= 8) deps.push({ n: c[6], need: true, f: fracOf(pts, [c[0], c[1]]) }); else if (dc < 8 && dl < 8 && du >= 8) deps.push({ n: c[6], need: false, f: fracOf(pts, [c[0], c[1]]) }); });
    (F.co || []).forEach(c => { if (dist([c[0], c[1]], pts) < 4) deps.push({ n: c[2], coil: true, f: fracOf(pts, [c[0], c[1]]) }); });
    return deps.sort((a, b) => a.f - b.f); };
  // ---- 시간표: 전기가 접점에 닿으면, 그 접점이 닫힐 때까지 기다렸다가 흐름 ----
  const MV = 0.7, HOLD = 0.3;     // 접점 움직임 시간 · 도착 후 닫히기까지
  const ev = [], plan = [], fadeT = {};
  let TT = 0;
  // 처음부터 여자된 계전기에 전기를 주던 길 (sc.pp 로 직접 줄 수도 있음)
  const seqIds = new Set(seq.flatMap(g => g.p || []));
  const preIds = (sc.pp || Object.keys(F.P).filter(id => (F.co || []).some(c => pre.has(c[2]) && dist([c[0], c[1]], F.P[id]) < 4))).filter(id => !seqIds.has(id));
  const preG = F.preWith ? seq.findIndex(g => (g.p || []).includes(F.preWith)) : -1;   // 전원이 그 길까지 온 뒤 함께 흐름
  seq.forEach((g, i) => {
    (g.fade || []).forEach(id => { fadeT[id] = TT; });
    const ons = (g.on || []).map(n => ({ n: n.replace(/^-/, ''), on: !n.startsWith('-') }));
    const paths = [...(g.p || []), ...(i === preG ? preIds : [])].map(id => { const pts = F.P[id]; if (!pts) console.warn('ATS path?', fk, id); return pts ? { id, pts, deps: geo(pts), col: g.c || C.y } : null; }).filter(Boolean);
    if (!paths.length) { ons.forEach(o => ev.push({ t: TT + 0.2, ...o })); TT += GD; return; }
    const enT = {};
    ons.forEach(o => paths.forEach(p => p.deps.forEach(d => { if (!d.coil && d.n === o.n && d.need === o.on) { const ta = TT + DR * d.f + HOLD; if (enT[o.n] == null || ta < enT[o.n]) enT[o.n] = ta; } })));
    let gEnd = TT;
    paths.forEach(p => {
      let t = TT, f0 = 0; p.segs = []; p.T0 = TT;
      p.deps.forEach(d => { const tc = enT[d.n]; if (d.coil || tc == null) return; const o = ons.find(x => x.n === d.n); if (!o || o.on !== d.need || d.f <= f0) return;
        const arr = t + DR * (d.f - f0); if (tc + MV > arr + 0.05) { p.segs.push({ a: f0, b: d.f, ts: t, dur: Math.max(0.05, DR * (d.f - f0)) }); t = Math.max(arr, tc + MV); f0 = d.f; } });
      p.segs.push({ a: f0, b: 1, ts: t, dur: Math.max(0.05, DR * (1 - f0)) }); p.end = t + DR * (1 - f0); gEnd = Math.max(gEnd, p.end);
    });
    ons.forEach(o => ev.push({ t: enT[o.n] != null ? enT[o.n] : gEnd, ...o }));
    plan.push(paths);
    TT = Math.max(TT + GD, gEnd + 0.25);
  });
  ev.sort((a, b) => a.t - b.t);
  const stAt = (n, t) => { let v = pre.has(n); ev.forEach(e => { if (e.n === n && e.t <= t + 1e-3) v = e.on; }); return v; };
  const segsOf = n => { const r = [{ on: pre.has(n), ts: 0, te: null }]; ev.forEach(e => { if (e.n === n && e.on !== r[r.length - 1].on) { r[r.length - 1].te = e.t; r.push({ on: e.on, ts: e.t, te: null }); } }); return r; };
  // 자라나는 덮개 (끊긴 접점에서 양쪽으로 빨강이 퍼짐)
  const grow = (pts, ts, dur, col, dead) => { const d = pd(pts); return `<path d="${d}" pathLength="1" style="fill:none;stroke:${dead ? C.r : col};stroke-width:8;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:fwd ${dur.toFixed(2)}s linear ${ts.toFixed(2)}s forwards"/>` +
    `<g style="opacity:0;animation:fin .3s linear ${(ts + dur).toFixed(2)}s forwards"><path class="flow elec" d="${d}" style="stroke:${dead ? '#ffc2c2' : '#fff'};stroke-width:3"/></g>`; };
  const drawP = (p, instant) => {
    const { pts, deps, col } = p, t0 = instant ? 0 : p.T0, tEnd = instant ? 0 : p.end;
    // 코일: 여자 상태에서 떨어지면 끊김
    const alive = t => deps.every(d => d.coil ? !(!stAt(d.n, t) && ev.some(e => e.n === d.n && !e.on && e.t <= t + 1e-3 && e.t >= t0 - 1e-3)) : stAt(d.n, t) === d.need);
    const forcedRed = col === C.r;
    const a0 = forcedRed || alive(tEnd);
    if (instant && !a0) return;
    const ts = [...new Set(ev.filter(e => e.t > tEnd + 1e-3 && deps.some(d => d.n === e.n)).map(e => e.t))].sort((x, y) => x - y);
    let cur = a0; const segs = [];
    ts.forEach(t => { const a = forcedRed || alive(t); if (a === cur) return;
      // 끊긴 원인 접점: 그 순간 움직인 접점 → 다 열린 뒤(MV) 그 자리에서 양쪽으로 빨강
      const cut = !a && deps.find(d => !d.coil && ev.some(e => e.n === d.n && Math.abs(e.t - t) < 1e-3) && stAt(d.n, t) !== d.need);
      const st = cut ? t + MV : t, sp = 0.6;
      const cover = cut ? st + DR * Math.max(cut.f, 1 - cut.f) * sp : st + 0.5;
      if (segs.length) segs[segs.length - 1].te = cover;
      segs.push({ a, ts: st, te: null, cut, cover, sp }); cur = a; });
    const baseTe = a0 && segs.length ? segs[0].cover : null;
    const base = instant ? wireOver(pts, col, false) : p.segs.map(s => wirePath(subP(pts, s.a, s.b), s.ts, col, !a0, s.dur)).join('');
    h += win(a0 ? base : eraseFrom(base, pts, tEnd), 0, baseTe, 0.1);
    segs.forEach(sg => {
      let inner;
      if (!sg.a && sg.cut) { const f = sg.cut.f; inner = (f < 0.999 ? grow(subP(pts, f, 1), sg.ts, Math.max(0.05, DR * (1 - f) * sg.sp), col, true) : '') + (f > 0.001 ? grow(subP(pts, 0, f).reverse(), sg.ts, Math.max(0.05, DR * f * sg.sp), col, true) : '');
        h += win(eraseFrom(inner, pts, sg.cover), 0, sg.te, 0.5); }
      else h += win(sg.a ? wireOver(pts, col, false) : eraseFrom(wireOver(pts, col, true), pts, sg.ts), sg.ts, sg.te, 0.5);
    });
  };
  // 처음부터 여자된 계전기에 전기를 주던 길 (처음 상태)
  if (preG < 0) preIds.forEach(id => drawP({ pts: F.P[id], deps: geo(F.P[id]), col: C.y }, true));
  // 지상자를 순간 지나간 신호: 계전기가 자기유지된 뒤 BPF 쪽 흐름은 원래 색 그대로 전원 쪽부터 사라짐
  plan.forEach(paths => paths.forEach(p => { const h0 = h.length; drawP(p, false);
    if (fadeT[p.id] != null) h = h.slice(0, h0) + eraseFrom(h.slice(h0), p.pts, fadeT[p.id], 0, 1.6); }));
  (F.ct || []).forEach(c => h += contact(c, segsOf(c[5])));
  (F.tc || []).forEach(c => h += tcontact(c, segsOf(c[6])));
  (F.co || []).forEach(c => { const cc = c.length < 4 && F.cr ? [c[0], c[1], c[2], F.cr] : c; h += coil(cc, segsOf(c[2])); });
  (sc.x || []).forEach(m => h += xmark(m));
  // 이름 누르면 설명 (교재 그림 속 글자 위치)
  ((window.ATSLB || {})[fk] || []).map((l, i) => [l, i]).sort((x, y) => y[0][2] * y[0][3] - x[0][2] * x[0][3]).forEach(([l, i]) => h += `<rect class="atslb" data-ats="${fk}:${i}" x="${l[0] - 3}" y="${l[1] - 3}" width="${l[2] + 6}" height="${l[3] + 6}" rx="4"/>`);
  h += '</g>';
  // 설명창이 쓸 상황 끝 상태
  const used = new Set([...pre, ...ev.map(e => e.n)]), fin = new Set([...used].filter(n => stAt(n, 1e9)));
  window.ATS_NOW = { fk, sc: sc.b || sc.n, used, fin };
  // 아래 상황 표시줄: 계전기가 바뀔 때마다 하나씩 나타남
  const fs = 17, y = 724; let x = 24;
  const chip = (txt, col, bg, t) => {
    const w = tw(txt, fs) + 22; if (x + w > 1580) return '';
    const r = win(`<rect x="${x}" y="${y - 19}" width="${w.toFixed(0)}" height="30" rx="4" style="fill:${bg};stroke:${col};stroke-width:1.5"/><text x="${(x + 11).toFixed(0)}" y="${y + 2}" style="fill:${col};font-size:${fs}px;font-weight:700">${txt}</text>`, t, null, 0.4);
    x += w + 8; return r;
  };
  const arrow = t => { const r = win(`<text x="${x}" y="${y + 2}" style="fill:#8a939b;font-size:${fs}px">▶</text>`, t, null, 0.4); x += 24; return r; };
  h += `<text x="${x}" y="${y + 2}" style="fill:#8a939b;font-size:15px">상황</text>`; x += 50;
  if (pre.size) h += chip('처음: ' + [...pre].map(n => (NM[n] || n) + ' ' + word(F, n, true)).join(' · '), '#c9d1d9', 'rgba(255,255,255,.05)', 0);
  let lastT = -1;
  ev.forEach(e => {
    if (stAt(e.n, e.t - 0.01) === e.on && e.t > 0.3) return;   // 바뀌지 않은 사건은 빼기
    if (x > 24 + 50 + 2) h += e.t === lastT ? '' : arrow(e.t);
    h += chip((NM[e.n] || e.n) + ' ' + word(F, e.n, e.on), e.on ? C.g : C.r, e.on ? 'rgba(95,211,141,.12)' : 'rgba(255,77,77,.14)', e.t);
    lastT = e.t;
  });
  // 배속은 그린 뒤 애니메이션 재생 속도로 (정지해도 처음부터 다시 그리지 않음)
  setTimeout(applyRate, 0); requestAnimationFrame(() => requestAnimationFrame(applyRate));
  return h;
}

/* ---------- 직접 조작: 스위치 · 버튼 → (없으면) 코일 → (없으면) 접점을 눌러 상태를 바꿈 ---------- */
// F.man = { from: 시작 상황, x: [쓰지 않는 경로], g: {경로: 조건 이름|[..]} ('!이름' = 꺼져야 통함),
//           btn: {이름: [x, y, 글자, 켜짐말, 꺼짐말, 처음]}, off: {계전기: 초}, dis: {계전기: 경로}, lit: [항상 켜진 경로] }
const MAN = window.ATSMAN = { fk: null, st: {}, force: {}, btn: {}, tm: {}, v: 0 };
const mCum = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
function mFrac(pts, p) { const c = mCum(pts), L = c[c.length - 1] || 1; let best = 1e9, f = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const u = l2 ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l2)) : 0, d = Math.hypot(ax + u * dx - p[0], ay + u * dy - p[1]);
    if (d < best) { best = d; f = (c[i] + u * Math.sqrt(l2)) / L; } }
  return f; }
function mAt(pts, f) { const c = mCum(pts), L = c[c.length - 1] || 1, D = f * L;
  for (let i = 0; i < pts.length - 1; i++) if (D <= c[i + 1] + 1e-6) { const u = (D - c[i]) / ((c[i + 1] - c[i]) || 1); return [pts[i][0] + u * (pts[i + 1][0] - pts[i][0]), pts[i][1] + u * (pts[i + 1][1] - pts[i][1])]; }
  return pts[pts.length - 1]; }
function mSub(pts, a, b) { const c = mCum(pts), L = c[c.length - 1] || 1, A = a * L, B = b * L, r = p => [+p[0].toFixed(1), +p[1].toFixed(1)];
  const o = [r(mAt(pts, a))]; for (let i = 1; i < pts.length - 1; i++) if (c[i] > A + 1e-6 && c[i] < B - 1e-6) o.push(pts[i]); o.push(r(mAt(pts, b))); return o; }
// 그림 하나의 회로망: 경로를 점(마디)으로 쪼개 방향 있는 가지로
function manNet(F) {
  if (F._net) return F._net;
  const cfg = F.man || {}, X = new Set(cfg.x || []), ids = Object.keys(F.P).filter(id => !X.has(id));
  const nodes = [], node = p => { let k = nodes.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 5); if (k < 0) { nodes.push([p[0], p[1]]); k = nodes.length - 1; } return k; };
  const edges = [], coilAt = [];
  ids.forEach(id => {
    const pts = F.P[id], marks = [];
    pts.forEach(p => marks.push({ f: mFrac(pts, p), p }));
    ids.forEach(j => { if (j === id) return; F.P[j].forEach(p => { if (dist(p, pts) < 4) marks.push({ f: mFrac(pts, p), p }); }); });
    (F.ct || []).forEach(c => { if (dist([c[0], c[1]], pts) < 7) { const f = mFrac(pts, [c[0], c[1]]); marks.push({ f, p: mAt(pts, f), ct: { n: c[5], need: c[4] === 'a' } }); } });
    (F.tc || []).forEach(c => { const dc = dist([c[0], c[1]], pts), du = dist([c[2], c[3]], pts), dl = dist([c[4], c[5]], pts);
      const need = dc < 8 && du < 8 && dl >= 8 ? true : dc < 8 && dl < 8 && du >= 8 ? false : null;
      if (need != null) { const f = mFrac(pts, [c[0], c[1]]); marks.push({ f, p: mAt(pts, f), ct: { n: c[6], need } }); } });
    (cfg.vc || []).forEach(c => { if (dist([c[0], c[1]], pts) < 7) { const f = mFrac(pts, [c[0], c[1]]); marks.push({ f, p: mAt(pts, f), ct: { n: c[2], need: c[3] !== false } }); } });
    (F.co || []).forEach((c, ci) => { if (dist([c[0], c[1]], pts) < (c[4] ? (c[3] || F.cr || 30) + 8 : 4)) { const f = mFrac(pts, [c[0], c[1]]); marks.push({ f, p: mAt(pts, f), co: ci }); } });
    marks.sort((a, b) => a.f - b.f);
    const ms = []; marks.forEach(m => { const l = ms[ms.length - 1]; if (l && m.f - l.f < 0.004) { if (m.ct) l.ct = m.ct; if (m.co != null) l.co = m.co; } else ms.push({ ...m }); });
    ms.forEach(m => { m.k = node(m.p); if (m.co != null) coilAt.push([m.co, m.k]); });
    for (let i = 0; i < ms.length - 1; i++) edges.push({ id, a: ms[i].k, b: ms[i + 1].k, fa: ms[i].f, fb: ms[i + 1].f, ct: ms[i].ct, g: (cfg.g || {})[id] });
  });
  const inc = new Set(edges.map(e => e.b)), roots = [...new Set(edges.filter(e => e.fa < 1e-3 && !inc.has(e.a)).map(e => e.a))];
  return (F._net = { edges, roots, coilAt });
}
const mBtn = (F, n) => (F.man || {}).btn && (F.man.btn || {})[n];
const mVal = (F, n) => { const neg = n[0] === '!', k = neg ? n.slice(1) : n, v = mBtn(F, k) ? !!MAN.btn[k] : !!MAN.st[k]; return neg ? !v : v; };
// 지금 상태로 전기가 닿는 곳
function manFlow(F) {
  const N = manNet(F), reach = new Set(N.roots), lit = new Set();
  let ch = true;
  while (ch) { ch = false;
    N.edges.forEach((e, i) => { if (!reach.has(e.a) || lit.has(i)) return;
      if (e.g && ![].concat(e.g).every(n => mVal(F, n))) return;
      if (e.ct && mVal(F, e.ct.n) !== e.ct.need) return;
      lit.add(i); if (!reach.has(e.b)) { reach.add(e.b); ch = true; } }); }
  const fed = {}; N.coilAt.forEach(([ci, k]) => { const n = F.co[ci][2]; if (reach.has(k)) fed[n] = true; });
  const litIds = new Set([...lit].map(i => N.edges[i].id));
  Object.entries((F.man || {}).need || {}).forEach(([n, ids]) => { fed[n] = ids.some(id => litIds.has(id)); });
  return { lit, fed };
}
const coilNames = F => [...new Set([...(F.co || []).map(c => c[2]), ...Object.keys((F.man || {}).need || {})])];
const isLamp = (F, n) => (F.co || []).some(c => c[2] === n && c[4]);
function manInit(fk) {
  const F = FIG[fk], cfg = F.man || {}, sc = F.sc[cfg.from || F.def] || {};
  const on = new Set(sc.pre || []); (sc.seq || []).forEach(g => (g.on || []).forEach(n => n[0] === '-' ? on.delete(n.slice(1)) : on.add(n)));
  Object.assign(MAN, { fk, st: {}, force: {}, btn: {}, tm: {} });
  on.forEach(n => { MAN.st[n] = true; });
  Object.entries(cfg.btn || {}).forEach(([n, b]) => { MAN.btn[n] = on.has(n) || !!b[5]; MAN.st[n] = MAN.btn[n]; });
  manSolve(F);
}
// 코일이 있는 계전기는 전기가 닿으면 여자 (손으로 바꾼 것은 그대로) · 시한 계전기는 늦게 떨어짐
function manSolve(F) {
  const cfg = F.man || {}, cn = coilNames(F), now = performance.now();
  let fl;
  for (let it = 0; it < 40; it++) {
    fl = manFlow(F); let ch = false;
    cn.forEach(n => {
      let w = MAN.force[n] != null ? MAN.force[n] : !!fl.fed[n];
      const d = (cfg.off || {})[n];
      if (d && MAN.force[n] == null) {
        if (w) delete MAN.tm[n];
        else if (MAN.st[n]) { if (MAN.tm[n] == null) { MAN.tm[n] = now; setTimeout(() => { if (MAN.fk === F.key) { MAN.v++; const S = window.__S; if (S) S.dirty = true; } }, d * 1000 + 30); }
          if (now - MAN.tm[n] < d * 1000) w = true; else delete MAN.tm[n]; }
      }
      if (!!MAN.st[n] !== w) { MAN.st[n] = w; ch = true; }
    });
    if (!ch) break;
  }
  // 손으로 바꾼 값이 회로가 저절로 만드는 값과 같아지면 손을 뗌 (자기유지 확인)
  Object.keys(MAN.force).forEach(n => { if (!!fl.fed[n] === MAN.force[n]) delete MAN.force[n]; });
  return fl;
}
function manClick(fk, kind, n) {
  const F = FIG[fk]; if (MAN.fk !== fk) manInit(fk);
  if (kind === 'reset') manInit(fk);
  else if (kind === 'b') { const c = F.man || {}; MAN.btn[n] = MAN.st[n] = !MAN.btn[n];
    (c.fx || {})[n] && c.fx[n].forEach(r => { MAN.st[r] = MAN.btn[n]; });
    if (MAN.btn[n] && (c.drop || {})[n]) c.drop[n].forEach(r => { MAN.st[r] = false; delete MAN.force[r]; }); }
  else if (kind === 'c') { const want = !MAN.st[n]; MAN.force[n] = want; MAN.st[n] = want; delete MAN.tm[n]; }
  else if (kind === 'k') MAN.st[n] = !MAN.st[n];
  manSolve(F);
  MAN.v++; const S = window.__S; if (S) S.dirty = true;
}
function renderMan(fk, S) {
  const F = FIG[fk], cfg = F.man || {}; F.key = fk;
  if (MAN.fk !== fk) manInit(fk);
  const fl = manSolve(F), N = manNet(F);
  const s = Math.min(1560 / F.w, 640 / F.h), ox = (1600 - F.w * s) / 2, oy = 50, cr = F.cr || 30;
  let h = T(24, 30, F.title, 'ttl') + T(1576, 30, '직접 조작 — 스위치 · 버튼 · 코일 · 접점을 눌러 보세요', 'lbl b', 'end', `style="fill:${C.y}"`);
  h += `<g transform="translate(${ox.toFixed(1)} ${oy}) scale(${s.toFixed(4)})"><image href="${F.img}" x="0" y="0" width="${F.w}" height="${F.h}"/>`;
  // 전기가 닿은 가지: 같은 경로에서 이어진 가지는 한 줄로
  const byId = {}; [...fl.lit].sort((a, b) => a - b).forEach(i => { const e = N.edges[i], r = byId[e.id] || (byId[e.id] = []), l = r[r.length - 1];
    if (l && Math.abs(l[1] - e.fa) < 1e-4) l[1] = e.fb; else r.push([e.fa, e.fb]); });
  Object.entries(byId).forEach(([id, rs]) => rs.forEach(([a, b]) => { if (b - a > 1e-3) h += wireOver(mSub(F.P[id], a, b), C.y, false); }));
  // 시한 계전기가 버티는 동안 (콘덴서 방전)
  Object.entries(cfg.dis || {}).forEach(([n, id]) => { if (MAN.tm[n] != null && F.P[id]) h += wireOver(F.P[id], C.b, false); });
  const one = n => [{ on: !!MAN.st[n], ts: 0, te: null }];
  (F.ct || []).forEach(c => h += contact(c, one(c[5])));
  (F.tc || []).forEach(c => h += tcontact(c, one(c[6])));
  (F.co || []).forEach(c => { const cc = c.length < 4 && F.cr ? [c[0], c[1], c[2], F.cr] : c; h += coil(cc, one(c[2])); });
  // 이름 누르면 설명 (글자 자리)
  ((window.ATSLB || {})[fk] || []).map((l, i) => [l, i]).sort((x, y) => y[0][2] * y[0][3] - x[0][2] * x[0][3]).forEach(([l, i]) => h += `<rect class="atslb" data-ats="${fk}:${i}" x="${l[0] - 3}" y="${l[1] - 3}" width="${l[2] + 6}" height="${l[3] + 6}" rx="4"/>`);
  // 누르는 자리: 버튼 · 스위치 → 코일(코일이 그림에 있는 계전기) → 접점(코일이 없는 계전기)
  const cn = new Set(coilNames(F));
  (F.co || []).forEach(c => { const n = c[2], r = (c[3] || cr) + 6; if (isLamp(F, n)) return;
    h += `<circle class="atsman" data-man="${fk}:c:${n}" cx="${c[0]}" cy="${c[1]}" r="${r}"/>`;
    const tag = MAN.force[n] != null ? ['손 ' + (MAN.force[n] ? '여자' : '무여자'), '#ff9f43'] : MAN.tm[n] != null ? ['시한 유지', C.b] : null;
    if (tag) h += `<text x="${c[0]}" y="${c[1] - r - 8}" text-anchor="middle" style="fill:${tag[1]};font-size:${Math.max(15, 17 / s).toFixed(0)}px;font-weight:700;paint-order:stroke;stroke:#000;stroke-width:5">${tag[0]}</text>`; });
  (F.ct || []).forEach(c => { if (cn.has(c[5]) || mBtn(F, c[5])) return; const w = c[2] === 'h' ? 2 * c[3] + 30 : 40, hh = c[2] === 'h' ? 40 : 2 * c[3] + 30;
    h += `<rect class="atsman" data-man="${fk}:k:${c[5]}" x="${c[0] - w / 2}" y="${c[1] - hh / 2}" width="${w}" height="${hh}" rx="6"/>`; });
  (F.tc || []).forEach(c => { if (cn.has(c[6]) || mBtn(F, c[6])) return; const xs = [c[0], c[2], c[4]], ys = [c[1], c[3], c[5]], x0 = Math.min(...xs) - 14, y0 = Math.min(...ys) - 14;
    h += `<rect class="atsman" data-man="${fk}:k:${c[6]}" x="${x0}" y="${y0}" width="${Math.max(...xs) + 14 - x0}" height="${Math.max(...ys) + 14 - y0}" rx="6"/>`; });
  const fs = Math.max(16, 18 / s), bxs = [];
  const bdraw = (n, b, x, y, w, f) => { const [, , t, on = '투입', off = '차단'] = b, v = !!MAN.btn[n], txt = t + ' ' + (v ? on : off), hh = f + 18;
    w = w || tw(txt, f) + 26;
    return `<g class="atsman" data-man="${fk}:b:${n}"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - hh / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${hh}" rx="6" style="fill:${v ? 'rgba(20,60,38,.92)' : 'rgba(0,0,0,.88)'};stroke:${v ? C.g : '#ff9f43'};stroke-width:2.5"/>` +
      `<text x="${x}" y="${(y + f * 0.36).toFixed(1)}" text-anchor="middle" style="fill:${v ? C.g : '#ff9f43'};font-size:${f.toFixed(0)}px;font-weight:700">${txt}</text></g>`; };
  Object.entries(cfg.btn || {}).forEach(([n, b]) => { if (b[0] != null) h += bdraw(n, b, b[0], b[1], 0, fs); else bxs.push([n, b]); });
  h += '</g>';
  // 위치를 정하지 않은 버튼은 그림 왼쪽 빈자리에 세로로
  if (bxs.length) { const cw = Math.min(250, ox - 20), cx = 10 + cw / 2;
    h += `<text x="${cx}" y="76" text-anchor="middle" style="fill:#8a939b;font-size:15px">스위치 · 신호 (누르기)</text>`;
    bxs.forEach(([n, b], i) => { h += bdraw(n, b, cx, 108 + i * 52, cw, 16); }); }
  // 설명창용 지금 상태
  const all = new Set([...Object.keys(MAN.st), ...(F.ct || []).map(c => c[5]), ...(F.tc || []).map(c => c[6]), ...cn]);
  window.ATS_NOW = { fk, sc: '직접 조작', used: all, fin: new Set([...all].filter(n => MAN.st[n])) };
  // 아래 줄: 처음 상태로 + 지금 여자된 것
  const y = 724; let x = 24;
  const rb = '↺ 처음 상태로', rw = tw(rb, 17) + 22;
  h += `<g class="atsman" data-man="${fk}:reset:"><rect x="${x}" y="${y - 19}" width="${rw.toFixed(0)}" height="30" rx="4" style="fill:rgba(255,207,90,.1);stroke:#ffcf5a;stroke-width:1.5"/><text x="${x + 11}" y="${y + 2}" style="fill:#ffcf5a;font-size:17px;font-weight:700">${rb}</text></g>`;
  x += rw + 16;
  const ons = [...all].filter(n => MAN.st[n] && !mBtn(F, n)).sort();
  let line = ons.length ? '지금 ' + ons.map(n => (NM[n] || n) + ' ' + word(F, n, true)).join(' · ') : '지금 여자된 계전기 없음';
  while (tw(line, 16) > 1576 - x && line.length > 10) line = line.slice(0, -6).replace(/ · [^·]*$/, '') + ' …';
  h += `<text x="${x}" y="${y + 2}" style="fill:#c9d1d9;font-size:16px">${line}</text>`;
  return h;
}

const ORDER = [];
const add = (fk, def, ic, name) => {
  const F = FIG[fk]; F.def = def; F.ic = ic; F.name = name;
  F.sc.man = { b: '✋ 직접 조작', n: '직접 조작' };
  window.OVCTL['f' + fk] = { scene: 'atsfig', label: '상황 (' + ic + ')', def, opts: Object.entries(F.sc).map(([k, v]) => [k, v.b || v.n]) };
  ORDER.push(fk);
};

/* =========================================================
   그림 7-12 ATS 수신기부 출력 계전기
   ========================================================= */
FIG['12'] = {
  title: '[그림 7-12] ATS 수신기부 출력 계전기', img: 'img/ats/f12.jpg', w: 1119, h: 979,
  ct: [[741, 77, 'v', 18, 'b', 'MBR'], [802, 140, 'h', 17, 'a', 'STR'], [802, 193, 'h', 17, 'a', 'OPR'], [802, 311, 'h', 17, 'a', '25PR'],
    [802, 429, 'h', 17, 'a', 'STR'], [802, 476, 'h', 17, 'a', '45PR'], [802, 595, 'h', 17, 'a', 'FPR'],
    [140, 205, 'v', 20, 'a', '15KR'], [140, 362, 'v', 20, 'b', '15KR'], [702, 815, 'h', 16, 'a', 'AESRR']],
  co: [[962, 243, 'OPR'], [962, 358, '25PR'], [962, 522, '45PR'], [962, 642, 'FPR'], [962, 742, 'DSSPR'], [645, 845, '3TR']],
  P: {
    osc: [[150, 44], [285, 44], [333, 44], [333, 763]], oscB: [[150, 85], [285, 85], [370, 85], [370, 721]],
    r1: [[285, 44], [333, 44], [333, 220], [950, 220], [962, 243], [950, 265], [370, 265], [370, 85], [285, 85]],
    yy: [[285, 44], [333, 44], [333, 335], [950, 335], [962, 358], [950, 380], [370, 380], [370, 85], [285, 85]],
    y: [[285, 44], [333, 44], [333, 500], [950, 500], [962, 522], [950, 545], [370, 545], [370, 85], [285, 85]],
    f: [[285, 44], [333, 44], [333, 620], [950, 620], [962, 642], [950, 665], [370, 665], [370, 85], [285, 85]],
    df: [[285, 85], [370, 85], [370, 721], [950, 721], [962, 742], [950, 763], [333, 763], [333, 44], [285, 44]],
    dfrc: [[767, 721], [767, 793], [870, 793], [870, 763]],
    ref: [[285, 44], [741, 44], [741, 120]],
    hOP: [[741, 120], [741, 193], [866, 193], [866, 220], [950, 220], [962, 243], [950, 265], [698, 265], [698, 85], [610, 85]],
    h25: [[741, 120], [741, 311], [866, 311], [866, 335], [950, 335], [962, 358], [950, 380], [698, 380], [698, 85], [610, 85]],
    h45: [[741, 120], [741, 476], [866, 476], [866, 500], [950, 500], [962, 522], [950, 545], [698, 545], [698, 85], [610, 85]],
    hF: [[741, 120], [741, 595], [866, 595], [866, 620], [950, 620], [962, 642], [950, 665], [698, 665], [698, 85], [610, 85]],
    str45: [[265, 282], [140, 282], [140, 430], [866, 430], [866, 500], [950, 500], [962, 522], [950, 545], [698, 545]],
    str0: [[265, 282], [140, 282], [140, 140], [866, 140], [866, 220], [950, 220], [962, 243], [950, 265], [698, 265]],
    t3a: [[915, 915], [915, 815], [590, 815]], t3b: [[590, 815], [590, 830], [640, 830], [645, 845]],
  },
  sc: {
    init: { b: '기지 출발 (STR)', n: '기지 출발 · 제동핸들 투입 → STR → 45PR', seq: [{ p: ['str45'], on: ['STR', '45PR'] }, { p: ['ref'] }, { p: ['h45'], on: ['-STR'] }] },
    f: { b: '진행 · 감속 98kHz', n: '지상자 순간 통과 98kHz → FPR 여자 → 78kHz(Ref) + FPR(a) 자기유지', pre: ['45PR'], seq: [{ p: ['f'], on: ['-45PR', 'FPR'] }, { p: ['ref'] }, { p: ['hF'] }, { fade: ['f'] }] },
    y: { b: '주의 106kHz', n: '지상자 순간 통과 106kHz → 45PR 여자 → 78kHz(Ref) + 45PR(a) 자기유지', seq: [{ p: ['y'], on: ['45PR'] }, { p: ['ref'] }, { p: ['h45'] }, { fade: ['y'] }] },
    yy: { b: '경계 114kHz', n: '지상자 순간 통과 114kHz → 25PR 여자 → 78kHz(Ref) + 25PR(a) 자기유지', pre: ['45PR'], seq: [{ p: ['yy'], on: ['-45PR', '25PR'] }, { p: ['ref'] }, { p: ['h25'] }, { fade: ['yy'] }] },
    r1: { b: '정지 R1 122kHz', n: '지상자 순간 통과 122kHz → OPR 여자 → 78kHz(Ref) + OPR(a) 자기유지', pre: ['25PR'], seq: [{ p: ['r1'], on: ['-25PR', 'OPR'] }, { p: ['ref'] }, { p: ['hOP'] }, { fade: ['r1'] }] },
    r0: { b: '정지 R0 130kHz', n: '정지 R0 130kHz → 130kHz BPF 없음 → PR 없음', pre: ['45PR'], seq: [{ p: ['osc', 'oscB'], on: ['-45PR'] }] },
    df: { b: '절연구간 68kHz', n: '절연구간 68kHz → BPF(DF) → DSSPR', seq: [{ p: ['df'] }, { p: ['dfrc'], on: ['DSSPR'] }] },
    k15: { b: '15KS 취급', n: '15KS 취급 (핸들 4단↑) → MBR · 15KR · STR → OPR', pre: ['OPR'], seq: [{ on: ['MBR', '15KR', 'STR', '-OPR'] }, { p: ['str0'], on: ['OPR'] }] },
    asos: { b: 'ASOS 취급', n: 'ASOS 취급 → MBR (이전 기억 차단)', pre: ['45PR'], seq: [{ p: ['ref'] }, { on: ['MBR', '-45PR'] }] },
    over: { b: '속도 초과 (3TR)', n: '속도 초과 → AESRR1(a) 열림 → 3초 TIMER가 3TR을 3초 더 유지 → 3TR 무여자', pre: ['45PR', 'AESRR', '3TR'], pp: ['ref', 'h45', 't3a', 't3b'], seq: [{ on: ['-AESRR'] }, {}, {}, { on: ['-3TR'] }] },
  },
};
add('12', 'init', '7-12', '그림 7-12 수신기부 출력 계전기');

/* =========================================================
   그림 7-9 ATS System 동작 과정
   ========================================================= */
FIG['09'] = {
  title: '[그림 7-9] ATS System 동작 과정', img: 'img/ats/f09.jpg', w: 1134, h: 717, cr: 26,
  co: [[815, 268, 'AESR'], [597, 684, 'ON', 30, 'rgba(255,207,90,.6)']],
  P: {
    pw: [[10, 505], [425, 505]], pwR: [[395, 505], [395, 290]], pwL: [[395, 358], [650, 358], [650, 322]],
    p24: [[462, 450], [462, 300]], p24b: [[462, 388], [718, 388], [718, 322]], pRel: [[580, 505], [700, 505]], pMet: [[478, 560], [478, 612], [905, 612]],
    on: [[239, 504], [239, 628], [373, 628], [373, 555], [93, 555], [93, 684], [840, 684]],
    sig: [[215, 345], [258, 345], [258, 280]], sig2: [[295, 225], [295, 163], [350, 163]],
    vp: [[505, 160], [555, 160]], vt: [[850, 160], [785, 160]], aesr: [[760, 247], [790, 247], [815, 268], [790, 295], [760, 295]],
    aesrD: [[820, 300], [820, 440]], eb: [[870, 473], [915, 473]], alm: [[870, 505], [915, 505]], met: [[870, 538], [935, 538], [935, 565]],
  },
  sc: {
    pw: { b: '전원 투입', n: '103 → MCN → HCR → 402 → ATSN1 → P100A → 전원부 · ATS ON등', seq: [{ p: ['pw'] }, { p: ['pwR', 'pwL'] }, { p: ['p24', 'p24b'] }, { p: ['pRel', 'pMet'] }, { p: ['on'], on: ['ON'] }] },
    ok: { b: '정상 (Vp > Vt)', n: '지상자 → 차상자 → 수신기부 → Vp · Vt 비교 → AESR 여자', pre: ['ON'], seq: [{ p: ['sig', 'sig2'] }, { p: ['vp', 'vt'] }, { p: ['aesr'], on: ['AESR'] }, { p: ['aesrD'] }] },
    over: { b: '속도 초과 (Vt > Vp)', n: 'Vt > Vp → AESR 무여자 → 계전기논리부 → 비상제동 · 경보 · 속도계', pre: ['ON', 'AESR'], seq: [{ p: ['sig', 'sig2'] }, { p: ['vp', 'vt'], on: ['-AESR'] }, { p: ['aesrD'], c: C.r }, { p: ['eb', 'alm', 'met'], c: C.r }] },
  },
};
add('09', 'pw', '7-9', '그림 7-9 ATS System 동작 과정');

/* =========================================================
   그림 7-13 속도 계전기(SR) · NSR 회로
   ========================================================= */
function srFig(id, title, img, w, h, g) {
  const { L, R, B, top, rows, rx, tr, sr, nsr } = g;   // 왼쪽 x, 오른쪽 접점 묶음 x, 아래 y, 위 y, PR 줄 y, 접점 x, 전환접점, SR 코일, NSR 코일
  const P = {}, chain = [[L, tr[0][1]], [tr[0][0], tr[0][1]]];
  ['OPR', '25PR', '45PR', 'FPR'].forEach((n, i) => {
    P['n' + i] = i === 0 ? [[L, B], [L, top], [nsr[1][0] + 40, top], [g.RR, top], [g.RR, B]] : [[L, B], [L, rows[i]], [R, rows[i]], [R, top], [g.RR, top], [g.RR, B]];
    const [cx, cy, ux, uy] = tr[i];
    P['s' + i] = [[L, B], ...chain, [ux, uy], [g.RR, uy], [g.RR, B]];
    const [, , , , lx, ly] = tr[i]; if (tr[i + 1]) chain.push([lx, ly], [lx, tr[i + 1][1]], [tr[i + 1][0], tr[i + 1][1]]);
  });
  FIG[id] = {
    title, img, w, h, cr: 24,
    ct: ['OPR', '25PR', '45PR', 'FPR'].map((n, i) => [rx, rows[i], 'h', g.hl, 'a', n]),
    tc: ['OPR', '25PR', '45PR', 'FPR'].map((n, i) => [...tr[i], n]),
    co: [[...nsr[0], 'NSR'], [...nsr[1], 'NSR'], [...sr[0], 'OSR'], [...sr[1], '25SR'], [...sr[2], '45SR'], [...sr[3], 'FSR']],
    P,
    sc: {
      r1: { b: '정지 R1 (OPR)', n: 'OPR 여자 → NSR1 · NSRR1 · OSR', seq: [{ on: ['OPR'] }, { p: ['n0'], on: ['NSR'] }, { p: ['s0'], on: ['OSR'] }] },
      yy: { b: '경계 (25PR)', n: '25PR 여자 → NSR1 · NSRR1 · 25SR', seq: [{ on: ['25PR'] }, { p: ['n1'], on: ['NSR'] }, { p: ['s1'], on: ['25SR'] }] },
      y: { b: '주의 · 초기설정 (45PR)', n: '45PR 여자 → NSR1 · NSRR1 · 45SR', seq: [{ on: ['45PR'] }, { p: ['n2'], on: ['NSR'] }, { p: ['s2'], on: ['45SR'] }] },
      f: { b: '진행 · 감속 (FPR)', n: 'FPR 여자 → NSR1 · NSRR1 · FSR', seq: [{ on: ['FPR'] }, { p: ['n3'], on: ['NSR'] }, { p: ['s3'], on: ['FSR'] }] },
      r0: { b: '정지 R0 (PR 없음)', n: 'R0 → 여자된 PR 없음 → NSR1 · NSRR1 무여자', pre: ['NSR', '45PR', '45SR'], seq: [{ on: ['-45PR'] }, { on: ['-NSR', '-45SR'] }] },
    },
  };
}
srFig('13', '[그림 7-13] 속도 계전기(SR) 회로', 'img/ats/f13.jpg', 957, 650, {
  L: 56, R: 262, B: 600, top: 84, rows: [84, 158, 229, 295], rx: 157, hl: 19, RR: 905,
  tr: [[300, 342, 335, 320, 335, 358], [375, 395, 410, 375, 410, 413], [450, 450, 485, 428, 485, 467], [525, 505, 560, 483, 560, 522]],
  sr: [[770, 320], [770, 375], [770, 428], [770, 483]], nsr: [[672, 84], [805, 84]] });
add('13', 'y', '7-13', '그림 7-13 속도 계전기(SR) 회로');

/* =========================================================
   그림 7-14 운전 논리부의 구성도
   ========================================================= */
FIG['14'] = {
  title: '[그림 7-14] 운전 논리부의 구성도', img: 'img/ats/f14.jpg', w: 1263, h: 711, cr: 26,
  ct: [[233, 206, 'h', 20, 'b', '15KR'], [333, 206, 'h', 20, 'a', 'OSR'], [233, 283, 'h', 20, 'b', 'ASOR'], [333, 283, 'h', 20, 'a', '25SR'],
    [260, 357, 'h', 20, 'a', '45SR'], [260, 428, 'h', 20, 'a', 'FSR'], [260, 498, 'h', 20, 'a', 'ASOR'], [318, 562, 'h', 20, 'a', '15KR']],
  co: [[435, 206, 'OSRR'], [435, 283, '25SRR'], [435, 357, '45SRR'], [435, 562, '15KRR'], [1093, 162, 'FDR'], [1093, 317, 'AESR'], [1093, 485, 'SDR'], [690, 340, 'PG', 40, 'rgba(124,200,255,.35)']],
  P: {
    osr: [[100, 206], [168, 206], [497, 206], [497, 615]], s25: [[100, 206], [168, 206], [168, 283], [497, 283], [497, 615]],
    s45: [[100, 206], [168, 206], [168, 357], [497, 357], [497, 615]], sf: [[100, 206], [168, 206], [168, 428], [355, 428], [355, 357], [497, 357], [497, 615]],
    saso: [[100, 206], [168, 206], [168, 498], [355, 498], [355, 357], [497, 357], [497, 615]], s15: [[100, 206], [168, 206], [168, 562], [497, 562], [497, 615]],
    g25: [[435, 290], [435, 310], [600, 310]], g45: [[435, 365], [435, 385], [600, 385]], g15: [[435, 570], [435, 577], [520, 577], [520, 445], [600, 445]],
    pg: [[612, 322], [655, 322]], whl: [[688, 495], [688, 415]],
    pgo: [[722, 337], [848, 337]], pgF: [[745, 337], [745, 183], [848, 183]], pgS: [[745, 337], [745, 505], [848, 505]],
    sg: [[135, 44], [272, 44]], sgb: [[135, 84], [272, 84]], ws: [[630, 70], [775, 70], [775, 297], [848, 297]], wF: [[775, 142], [848, 142]], wS: [[775, 297], [775, 465], [848, 465]],
    oF: [[1015, 142], [1088, 142], [1095, 162], [1088, 182], [1015, 182]], oA: [[1015, 297], [1088, 297], [1095, 317], [1088, 337], [1015, 337]], oS: [[1015, 465], [1088, 465], [1095, 485], [1088, 505], [1015, 505]],
  },
  sc: {
    y: { b: '주의 · 초기 45km/h', n: '45SR → 45SRR → Pattern Generator 45km/h → Comparator → AESR', seq: [{ on: ['45SR'], p: ['s45'] }, { p: ['g45'], on: ['45SRR'] }, { p: ['pg', 'whl'], on: ['PG'] }, { p: ['sg', 'sgb', 'ws', 'wF', 'wS'] }, { p: ['pgo', 'pgF', 'pgS'] }, { p: ['oA', 'oF'], on: ['AESR', 'FDR'] }] },
    f: { b: '진행 (FSR)', n: 'FSR → 45SRR → 45km/h 패턴', seq: [{ on: ['FSR'], p: ['sf'] }, { p: ['g45'], on: ['45SRR'] }, { p: ['pg', 'whl'], on: ['PG'] }, { p: ['sg', 'sgb', 'ws', 'wF'] }, { p: ['pgo', 'pgF'] }, { p: ['oA', 'oF'], on: ['AESR', 'FDR'] }] },
    yy: { b: '경계 25km/h', n: '25SR → ASOR3(b) → 25SRR → 25km/h 패턴', seq: [{ on: ['25SR'], p: ['s25'] }, { p: ['g25'], on: ['25SRR'] }, { p: ['pg', 'whl'], on: ['PG'] }, { p: ['sg', 'sgb', 'ws', 'wF'] }, { p: ['pgo', 'pgF'] }, { p: ['oA', 'oF'], on: ['AESR', 'FDR'] }] },
    k15: { b: '15KS 15km/h', n: '15KR2(a) → 15KRR → 15km/h 패턴 (15KR2(b)로 OSRR 끊김)', seq: [{ on: ['15KR'], p: ['s15'] }, { p: ['g15'], on: ['15KRR'] }, { p: ['pg', 'whl'], on: ['PG'] }, { p: ['sg', 'sgb', 'ws', 'wF'] }, { p: ['pgo', 'pgF'] }, { p: ['oA', 'oF'], on: ['AESR', 'FDR'] }] },
    asos: { b: 'ASOS 45km/h', n: 'ASOR2(a) → 45SRR → 45km/h 패턴 (ASOR3(b)로 25SRR 끊김)', seq: [{ on: ['ASOR'], p: ['saso'] }, { p: ['g45'], on: ['45SRR'] }, { p: ['pg', 'whl'], on: ['PG'] }, { p: ['sg', 'sgb', 'ws', 'wF'] }, { p: ['pgo', 'pgF'] }, { p: ['oA', 'oF'], on: ['AESR', 'FDR'] }] },
    r1: { b: '정지 R1 (OSR)', n: 'OSR → OSRR → Pattern 입력 없음 → AESR 무여자', seq: [{ on: ['OSR'], p: ['osr'] }, { on: ['OSRR'] }, { p: ['sg', 'sgb', 'ws', 'wF'] }, { p: ['oF'], on: ['FDR'] }] },
    over: { b: '속도 초과', n: 'Vt > Vp → Comparator 출력 OFF → AESR 무여자', pre: ['45SR', '45SRR', 'PG', 'AESR', 'FDR'], seq: [{ p: ['s45', 'g45'] }, { p: ['pg', 'sg', 'sgb', 'ws', 'wF'] }, { p: ['pgo', 'pgF', 'oF'], on: ['-AESR'] }] },
    stop: { b: '정차 (5km/h 이하)', n: 'Stop Detector → SDR 여자', pre: ['45SR', '45SRR', 'PG', 'AESR', 'FDR'], seq: [{ p: ['sg', 'sgb', 'ws', 'wS', 'pgo', 'pgS'] }, { p: ['oS'], on: ['SDR'] }] },
    fdr: { b: 'SG 단선 · 고장', n: 'Disconnect Detector → FDR 무여자', pre: ['45SR', '45SRR', 'PG', 'AESR', 'FDR'], seq: [{ p: ['pgo', 'pgF'], on: ['-FDR'] }], x: [[200, 64]] },
  },
};
add('14', 'y', '7-14', '그림 7-14 운전 논리부의 구성도');

/* =========================================================
   그림 7-15 속도 비교기의 출력
   ========================================================= */
FIG['15'] = {
  title: '[그림 7-15] 속도 비교기의 출력', img: 'img/ats/f15.jpg', w: 1287, h: 533, cr: 30,
  co: [[1135, 268, 'AESR']],
  P: { sg: [[200, 116], [290, 116]], ws: [[515, 108], [600, 108], [600, 236], [640, 236]], ps: [[200, 423], [295, 423]], pg: [[517, 424], [600, 424], [600, 311], [640, 311]],
    amp: [[817, 268], [895, 268]], out: [[1055, 240], [1120, 240], [1135, 268], [1120, 294], [1055, 294]] },
  sc: {
    ok: { b: 'Vt < Vp (정상)', n: 'Vt < Vp → AESR 여자 : 정상운행', seq: [{ p: ['sg', 'ps'] }, { p: ['ws', 'pg'] }, { p: ['amp'] }, { p: ['out'], on: ['AESR'] }] },
    over: { b: 'Vt > Vp (제동조건)', n: 'Vt > Vp → AESR 소자 : 제동조건', pre: ['AESR'], seq: [{ p: ['sg', 'ps'] }, { p: ['ws', 'pg'] }, { on: ['-AESR'] }] },
  },
};
add('15', 'ok', '7-15', '그림 7-15 속도 비교기의 출력');

/* =========================================================
   그림 7-17 ATS 전원 공급 회로
   ========================================================= */
FIG['17'] = {
  title: '[그림 7-17] ATS 전원 공급 회로', img: 'img/ats/f17.jpg', w: 1277, h: 1002, cr: 26, preWith: 'a402',
  ct: [[555, 790, 'h', 17, 'b', 'AEmR'], [460, 919, 'h', 17, 'a', 'N2R']],
  co: [[700, 790, 'ATSEBR'], [460, 848, 'N2R'], [342, 370, 'DC', 22, 'rgba(255,140,170,.7)'], [802, 460, 'L24', 22, 'rgba(255,140,170,.7)'], [850, 460, 'L5', 22, 'rgba(255,140,170,.7)'],
    [612, 563, 'ON', 26, 'rgba(255,207,90,.75)'], [697, 918, 'OFF', 26, 'rgba(255,140,170,.8)']],
  P: {
    a103: [[70, 73], [70, 272]], a402: [[70, 272], [342, 272]], aB: [[342, 272], [942, 272], [1013, 272]], aRel: [[942, 272], [942, 182], [1013, 182]], aLog: [[942, 272], [942, 437], [1013, 437]],
    aLF: [[342, 272], [342, 337], [418, 337]], aDC: [[342, 337], [342, 405]], a24: [[522, 337], [637, 337]], a24o: [[765, 337], [1013, 337]],
    a24b: [[915, 337], [915, 650], [1013, 650]], a24c: [[915, 467], [1013, 467]], a24d: [[915, 560], [1013, 560]], a5: [[765, 405], [1013, 405]], a5b: [[968, 405], [968, 625], [1013, 625]],
    aV24: [[802, 337], [802, 516]], aV5: [[850, 405], [850, 516]],
    aON: [[70, 272], [70, 725], [542, 725], [542, 608], [297, 608], [297, 348], [128, 348], [128, 563], [850, 563], [850, 678], [1220, 678], [1220, 950]],
    aAlm: [[70, 725], [432, 725], [776, 725]], aEB: [[432, 725], [432, 790], [1220, 790], [1220, 950]],
    aN2R: [[70, 725], [70, 852], [1220, 852]], aOFF: [[70, 915], [1220, 915], [1220, 950]],
  },
  sc: {
    on: { b: '전원 투입', n: '103 → MCN → HCR → 402 → ATSN1 → P100A · P100B → Line Filter → AVR → 24P · 5P', pre: ['AEmR'],
      seq: [{ p: ['a103'] }, { p: ['a402'] }, { p: ['aB', 'aRel', 'aLog', 'aLF', 'aDC'], on: ['DC'] }, { p: ['a24', 'a24o', 'a5', 'aV24', 'aV5'], on: ['L24', 'L5'] }, { p: ['a24b', 'a24c', 'a24d', 'a5b'] }, { p: ['aON', 'aAlm'], on: ['ON'] }] },
    eb: { b: 'AEmR 무여자 (ATS 비상제동)', n: '402 → ATSN2 → AEmR(b) → ATSEBR 여자 → 비상제동', pre: ['AEmR', 'ON', 'DC', 'L24', 'L5'], seq: [{ p: ['a103'] }, { p: ['a402', 'aON'] }, { on: ['-AEmR'] }, { p: ['aEB'], on: ['ATSEBR'], c: C.r }] },
    n1: { b: 'ATSN1 차단', n: 'ATSN1 차단 → P100A · 24P 없음 → AEmR 무여자 → ATSEBR 여자', pre: ['AEmR'], x: [[210, 272]], seq: [{ p: ['a103'] }, { on: ['-AEmR'] }, { p: ['aAlm', 'aEB'], on: ['ATSEBR'], c: C.r }] },
    n2: { b: 'ATSN2 차단', n: 'ATSN2 차단 → ATSN2R 여자 → ATS OFF등 (ATSEBR 전원 없음)', pre: ['AEmR', 'ON', 'DC', 'L24', 'L5'], x: [[210, 725]], seq: [{ p: ['a103'] }, { p: ['a402'], on: ['-ON'] }, { p: ['aN2R'], on: ['N2R'] }, { p: ['aOFF'], on: ['OFF'] }] },
  },
};
add('17', 'on', '7-17', '그림 7-17 ATS 전원 공급 회로');

/* =========================================================
   그림 7-18 ATS 속도계 표시등
   ========================================================= */
const LR = 'rgba(255,77,77,.75)';
FIG['18'] = {
  title: '[그림 7-18] ATS 속도계(Speedmeter) 표시등', img: 'img/ats/f18.jpg', w: 1272, h: 643, cr: 34,
  ct: [[157, 203, 'h', 20, 'b', 'AESRR'], [202, 487, 'h', 20, 'a', 'NSRR'], [420, 487, 'h', 20, 'a', '15KR'], [420, 550, 'h', 20, 'a', 'ASOR'], [202, 600, 'h', 20, 'b', 'NSRR']],
  tc: [[232, 203, 267, 181, 267, 222, 'OPR'], [308, 260, 343, 236, 343, 276, '25PR'], [385, 314, 420, 291, 420, 332, '45PR']],
  co: [[805, 137, 'L45', 36, LR], [760, 237, 'L25', 36, LR], [780, 342, 'L15', 36, LR], [860, 420, 'LR1', 36, LR], [975, 450, 'LR0', 36, LR]],
  P: {
    p45: [[55, 203], [232, 203], [267, 222], [267, 260], [308, 260], [343, 276], [343, 314], [385, 314], [420, 291], [626, 291], [626, 135], [770, 135]],
    p25: [[55, 203], [232, 203], [267, 222], [267, 260], [308, 260], [343, 236], [725, 236]],
    pR1: [[55, 203], [232, 203], [267, 181], [542, 181], [542, 422], [828, 422]],
    p15: [[55, 487], [297, 487], [676, 487], [676, 346], [745, 346]], pAso: [[297, 487], [297, 550], [626, 550], [626, 291], [626, 135], [770, 135]],
    pR0: [[55, 487], [107, 487], [107, 600], [980, 600], [980, 495]],
  },
  sc: {
    y: { b: '45km/h 초과', n: '45PR · AESRR2(b) → 속도계 45등', pre: ['45PR', 'NSRR', 'AESRR'], seq: [{ on: ['-AESRR'] }, { p: ['p45'], on: ['L45'] }] },
    yy: { b: '25km/h 초과', n: '25PR · AESRR2(b) → 속도계 25등', pre: ['25PR', 'NSRR', 'AESRR'], seq: [{ on: ['-AESRR'] }, { p: ['p25'], on: ['L25'] }] },
    r1: { b: 'R1 위반', n: 'OPR · AESRR2(b) → 속도계 R1등', pre: ['OPR', 'NSRR', 'AESRR'], seq: [{ on: ['-AESRR'] }, { p: ['pR1'], on: ['LR1'] }] },
    r0: { b: 'R0 위반', n: 'NSRR1 무여자 → NSRR1(b) → 속도계 R0등', pre: ['NSRR', 'AESRR'], seq: [{ on: ['-NSRR', '-AESRR'] }, { p: ['pR0'], on: ['LR0'] }] },
    k15: { b: '15KS 취급', n: 'NSRR1 · 15KR3 → 속도계 15등', pre: ['AESRR'], seq: [{ on: ['NSRR', '15KR'] }, { p: ['p15'], on: ['L15'] }] },
    asos: { b: 'ASOS 취급', n: 'NSRR1 · ASOR3 → 속도계 45등', pre: ['AESRR'], seq: [{ on: ['NSRR', 'ASOR'] }, { p: ['pAso'], on: ['L45'] }] },
  },
};
add('18', 'y', '7-18', '그림 7-18 ATS 속도계 표시등');

/* =========================================================
   그림 7-19 ATS 표시등 및 경보회로
   ========================================================= */
FIG['19'] = {
  title: '[그림 7-19] ATS 표시등 및 경보회로', img: 'img/ats/f19.jpg', w: 1101, h: 711, cr: 28,
  ct: [[460, 190, 'h', 20, 'b', 'NSR'], [460, 258, 'h', 20, 'b', 'AESRR'], [505, 326, 'h', 20, 'a', 'NSRR'], [750, 326, 'h', 20, 'a', '15KR'], [750, 398, 'h', 20, 'a', 'ASOR'],
    [505, 467, 'h', 20, 'a', '15KR'], [255, 540, 'h', 20, 'b', 'N2'], [630, 612, 'h', 20, 'a', 'N2R']],
  co: [[928, 100, 'ON', 30, 'rgba(255,207,90,.75)'], [928, 188, 'BELL', 32, 'rgba(255,77,77,.75)'], [928, 326, 'CHIME', 32, 'rgba(190,110,230,.75)'], [928, 400, 'ASO', 30, 'rgba(255,207,90,.75)'],
    [928, 467, 'L15', 30, 'rgba(255,207,90,.75)'], [928, 612, 'OFF', 30, 'rgba(255,140,170,.8)'], [630, 540, 'N2R']],
  P: {
    on: [[40, 102], [1045, 102]], bus: [[353, 102], [353, 467]],
    bN: [[353, 188], [1045, 188]], bA: [[353, 258], [595, 258], [595, 188], [1045, 188]],
    ch: [[353, 326], [1045, 326]], aso: [[353, 326], [657, 326], [657, 400], [1045, 400]], k15: [[353, 467], [1045, 467]],
    n2r: [[157, 102], [157, 540], [1045, 540]], off: [[45, 612], [1045, 612]],
  },
  sc: {
    ok: { b: '정상', n: '402 → ATSN2 · ATSN1 → ATS ON등', pre: ['NSR', 'AESRR', 'N2'], seq: [{ p: ['on'], on: ['ON'] }] },
    over: { b: '속도 초과', n: 'AESRR1 무여자 → AESRR1(b) → Alarm Bell', pre: ['NSR', 'AESRR', 'N2', 'ON'], seq: [{ p: ['on', 'bus'] }, { on: ['-AESRR'] }, { p: ['bA'], on: ['BELL'] }] },
    r0: { b: 'R0 · 무신호', n: 'NSR1 무여자 → NSR1(b) → Alarm Bell', pre: ['NSR', 'AESRR', 'N2', 'ON'], seq: [{ p: ['on', 'bus'] }, { on: ['-NSR', '-AESRR'] }, { p: ['bN', 'bA'], on: ['BELL'] }] },
    k15: { b: '15KS 취급', n: 'NSRR1 · 15KR2 → Chime Bell, 15KR3 → 15K등', pre: ['NSR', 'AESRR', 'N2', 'ON'], seq: [{ p: ['on', 'bus'] }, { on: ['NSRR', '15KR'] }, { p: ['ch', 'k15'], on: ['CHIME', 'L15'] }] },
    asos: { b: 'ASOS 취급', n: 'NSRR1 · ASOR2 → ASO등', pre: ['NSR', 'AESRR', 'N2', 'ON'], seq: [{ p: ['on', 'bus'] }, { on: ['NSRR', 'ASOR'] }, { p: ['aso'], on: ['ASO'] }] },
    n2: { b: 'ATSN2 차단', n: 'ATSN2 차단 → ATSN2R 여자 → ATS OFF등', pre: ['NSR', 'AESRR', 'N2', 'ON'], x: [[255, 102]], seq: [{ on: ['-N2', '-ON'] }, { p: ['n2r'], on: ['N2R'] }, { p: ['off'], on: ['OFF'] }] },
  },
};
add('19', 'ok', '7-19', '그림 7-19 ATS 표시등 및 경보회로');

/* =========================================================
   그림 7-21 ATS 회로
   ========================================================= */
FIG['21'] = {
  title: '[그림 7-21] ATS 회로', img: 'img/ats/f21.jpg', w: 1278, h: 713, cr: 20, preWith: 'bus',
  ct: [[460, 93, 'h', 15, 'b', 'AEmR'], [630, 157, 'h', 14, 'a', 'AESRR'],
    [316, 265, 'v', 12, 'a', '15KR'], [316, 320, 'v', 12, 'b', '25SR'], [316, 381, 'v', 12, 'b', '45SR'], [316, 436, 'v', 12, 'b', 'FSR'], [362, 350, 'v', 12, 'a', 'SBR'],
    [420, 265, 'v', 12, 'a', 'ASOR'], [420, 322, 'v', 12, 'b', 'OSR'], [420, 381, 'v', 12, 'b', '25SR'], [420, 436, 'v', 12, 'b', 'FSR'], [471, 310, 'v', 12, 'b', '15KR'], [471, 400, 'v', 12, 'a', 'SBR'],
    [520, 330, 'v', 12, 'a', 'FSR'], [570, 291, 'v', 12, 'a', 'AESR'], [570, 370, 'v', 12, 'a', 'FDR'], [621, 325, 'v', 12, 'a', 'AESRR'],
    [674, 268, 'v', 12, 'b', 'ASOR'], [674, 320, 'v', 12, 'b', 'OSR'], [674, 390, 'v', 12, 'a', '3TR'], [674, 465, 'v', 12, 'a', 'NSR'], [674, 545, 'v', 12, 'b', 'BMR'],
    [750, 390, 'v', 12, 'a', 'ABR'], [750, 465, 'v', 12, 'a', 'ASORR'], [797, 293, 'v', 12, 'b', 'AESRR'], [797, 370, 'v', 12, 'a', 'ABR'],
    [855, 293, 'v', 12, 'b', 'AESRR'], [855, 370, 'v', 12, 'a', '3TR'], [855, 485, 'v', 12, 'a', 'BVR4'],
    [923, 325, 'v', 12, 'b', 'SBR'], [923, 455, 'v', 12, 'b', 'AEmR'], [975, 455, 'v', 12, 'a', 'BMR'], [1013, 313, 'v', 12, 'a', 'BVR'], [1013, 415, 'v', 12, 'a', 'SDR'],
    [1098, 296, 'v', 12, 'b', 'ASOR'], [1098, 373, 'v', 12, 'b', '15KR'], [1165, 314, 'v', 12, 'a', 'BVR'], [1165, 501, 'v', 12, 'b', 'STRR']],
  co: [[672, 92, 'ATSEBR'], [733, 156, '3TR'], [224, 580, 'BVR'], [283, 580, 'BVR'], [362, 555, '15KR', 22], [471, 555, 'ASOR', 22], [570, 550, 'AESRR', 22],
    [674, 620, 'AEmR'], [855, 595, 'ABR'], [923, 595, 'BMR'], [1013, 595, 'SBR'], [1098, 503, 'STRR'], [1165, 595, 'STR']],
  P: {
    in: [[47, 231], [224, 231]], bus: [[224, 231], [1180, 231]], bvr: [[224, 231], [224, 670]], bvr2: [[224, 413], [283, 413], [283, 670]],
    str: [[1165, 231], [1165, 670], [1230, 670]], strr: [[1098, 231], [1098, 540]], sbr: [[1013, 231], [1013, 670]],
    aesr: [[570, 231], [570, 670]], fsr: [[520, 231], [520, 425], [570, 425], [570, 670]],
    em: [[621, 231], [621, 430], [674, 430], [674, 670]], em3: [[674, 231], [674, 670]], em3ac: [[674, 231], [674, 430]], emA: [[621, 231], [621, 430], [674, 430]], em3a: [[674, 231], [674, 355]], em3c: [[674, 355], [674, 430]], em3b: [[674, 430], [674, 670]], emB: [[674, 355], [750, 355], [750, 430], [674, 430]], emS: [[674, 430], [750, 430], [750, 500], [674, 500]],
    t3: [[590, 231], [590, 156], [792, 156], [792, 92], [870, 92]], t3a: [[590, 231], [590, 156], [683, 156]], t3c: [[683, 156], [792, 156], [792, 92], [870, 92]], dis: [[792, 156], [792, 187], [683, 187], [683, 156], [733, 156]], ab: [[855, 231], [855, 670]], abT: [[855, 231], [855, 423]], abL: [[855, 423], [855, 670]], abH: [[797, 231], [797, 423], [855, 423]],
    eb: [[224, 231], [224, 93], [870, 93]], bm: [[923, 231], [923, 670]], bmH: [[923, 397], [975, 397], [975, 508], [923, 508]],
    k15: [[224, 231], [224, 185], [362, 185], [362, 670]], k15h: [[316, 231], [316, 467], [362, 467]],
    aso: [[224, 231], [224, 142], [467, 142], [471, 160], [471, 670]], asoh: [[420, 231], [420, 467], [471, 467]],
  },
  sc: {
    init: { b: '초기설정 (BVR · STR)', n: '제동핸들 투입 → BVR1 · BVR2 → STR → 200ms 뒤 STRR', seq: [{ p: ['in'] }, { p: ['bus'] }, { p: ['bvr', 'bvr2'], on: ['BVR'] }, { p: ['str'], on: ['STR'] }, { p: ['strr'], on: ['STRR', '-STR'] }] },
    ok: { b: '정상 운행 (AEmR)', n: 'AESR → AESRR1·2 → AESRR1.2(a) → AEmR 여자, AESRR1(a) → 3TR 여자 (3TR(a)도 AEmR 쪽에 연결)', pre: ['BVR', 'STRR', 'FDR', 'NSR'], seq: [{ p: ['in'] }, { p: ['bus'] }, { p: ['aesr'], on: ['AESR', 'AESRR'] }, { p: ['emA'] }, { p: ['em3b'], on: ['AEmR'] }, { p: ['t3'], on: ['3TR'] }, { p: ['em3ac'] }] },
    g: { b: '진행 (FSR)', n: 'FSR(a) → AESRR1·2 유지 (속도제한 없음) → AEmR · 3TR 여자', pre: ['BVR', 'STRR', 'FDR', 'NSR', 'FSR'], seq: [{ p: ['in'] }, { p: ['bus'] }, { p: ['fsr'], on: ['AESRR'] }, { p: ['emA'] }, { p: ['em3b'], on: ['AEmR'] }, { p: ['t3'], on: ['3TR'] }, { p: ['em3ac'] }] },
    over: { b: '속도 초과 (3TR)', n: 'AESR · AESRR1.2 무여자 → AESRR1(a) 열림 → 콘덴서 방전으로 3TR 3초 유지 → 3TR(a)로 AEmR 유지', pre: ['BVR', 'STRR', 'FDR', 'NSR', 'AESR', 'AESRR', 'AEmR', '3TR'], pp: ['bvr', 'bvr2', 'strr', 't3a', 't3c', 'emA', 'em3ac', 'em3b'], seq: [{ p: ['in'] }, { p: ['bus'], on: ['-AESR', '-AESRR'] }, { p: ['dis'], c: C.b }] },
    ack: { b: '3초 안 4단↑ (ABR)', n: '3TR 유지 중 제동핸들 4단↑ → BVR1 → ABR 여자 · 자기유지 → 3초 뒤 3TR 무여자 → ABR(a)로 AEmR 유지', pre: ['BVR', 'STRR', 'FDR', 'NSR', '3TR', 'AEmR'], pp: ['bvr', 'bvr2', 'strr', 't3c', 'em3a', 'em3c', 'em3b'], seq: [{ p: ['in'] }, { p: ['bus'] }, { p: ['dis'], c: C.b }, { p: ['abT'] }, { on: ['BVR4'], p: ['abL'] }, { on: ['ABR'], p: ['abH'] }, { p: ['emB'] }, { on: ['-3TR'] }] },
    eb: { b: '3초 지남 → 비상제동', n: '콘덴서 방전 끝 → 3TR 무여자 → AEmR 무여자 → AEmR(b) → ATSEBR 여자 · BMR 여자', pre: ['BVR', 'STRR', 'FDR', 'NSR', '3TR', 'AEmR'], pp: ['bvr', 'bvr2', 'strr', 't3c', 'em3a', 'em3c', 'em3b'], seq: [{ p: ['in'] }, { p: ['bus'] }, { p: ['dis'], c: C.b }, {}, { on: ['-3TR'] }, { on: ['-AEmR'] }, { p: ['eb'], on: ['ATSEBR'], c: C.r }, { p: ['bm'], on: ['BMR'] }, { p: ['bmH'] }] },
    r1: { b: '정지 R1 위반', n: 'OSR 여자 → OSR(b) 열림 · AESR 무여자 → AEmR 무여자 → ATSEBR', pre: ['BVR', 'STRR', 'FDR', 'NSR', 'AESR', 'AESRR', 'AEmR', '3TR'], pp: ['bvr', 'bvr2', 'strr', 't3a', 't3c', 'emA', 'em3ac', 'em3b'], seq: [{ p: ['in'] }, { p: ['bus'], on: ['OSR', '-AESR', '-AESRR'] }, { on: ['-AEmR'] }, { p: ['eb'], on: ['ATSEBR'], c: C.r }] },
    r0: { b: '정지 R0 위반', n: 'NSR1 무여자 → AEmR 무여자 → ATSEBR 여자', pre: ['BVR', 'STRR', 'FDR', 'NSR', 'AESR', 'AESRR', 'AEmR', '3TR'], pp: ['bvr', 'bvr2', 'strr', 't3a', 't3c', 'emA', 'em3ac', 'em3b'], seq: [{ p: ['in'] }, { p: ['bus'], on: ['-NSR', '-AESR', '-AESRR'] }, { on: ['-AEmR'] }, { p: ['eb'], on: ['ATSEBR'], c: C.r }] },
    k15: { b: '15KS 취급', n: '정차(SBR1) 중 15KS → 15KR1·2·3 여자 → 15KR1로 자기유지 (AESR · AESRR · AEmR · 3TR은 그대로 여자)', pre: ['BVR', 'STRR', 'FDR', 'NSR', 'AESR', 'AESRR', 'AEmR', '3TR', 'SBR', 'SDR'], pp: ['bvr', 'bvr2', 'strr', 'aesr', 't3a', 't3c', 'emA', 'em3ac', 'em3b'], seq: [{ p: ['in'] }, { p: ['bus'] }, { p: ['k15'], on: ['15KR'] }, { p: ['k15h'] }] },
    asos: { b: 'ASOS 취급', n: '정차(SBR1) 중 ASOS → 15KR3(b) → ASOR1·2·3 여자 → ASOR1로 자기유지 (AESR · AESRR · AEmR · 3TR은 그대로 여자)', pre: ['BVR', 'STRR', 'FDR', 'NSR', 'AESR', 'AESRR', 'AEmR', '3TR', 'SBR', 'SDR'], pp: ['bvr', 'bvr2', 'strr', 'aesr', 't3a', 't3c', 'emA', 'em3ac', 'em3b'], seq: [{ p: ['in'] }, { p: ['bus'] }, { p: ['aso'], on: ['ASOR'] }, { p: ['asoh'] }] },
  },
};
add('21', 'init', '7-21', '그림 7-21 ATS 회로');

/* =========================================================
   그림 7-28 비상제동(안전 LOOP) 회로 — ATS 구간
   ========================================================= */
FIG['28'] = {
  title: '[그림 7-28] 비상제동(안전 LOOP) 회로', img: 'img/ats/f28.jpg', w: 1297, h: 893, cr: 24,
  ct: [[385, 308, 'h', 15, 'a', 'ATCEBR'], [627, 308, 'h', 16, 'b', 'ATSEBR'], [513, 352, 'h', 15, 'a', 'ATSR3'], [515, 248, 'h', 15, 'a', 'COS'], [133, 338, 'v', 16, 'a', 'EMR1']],
  co: [[730, 352, 'EMR1'], [133, 785, 'EBV'], [513, 785, 'EBV'], [665, 785, 'EBV'], [810, 785, 'EBV'], [1145, 785, 'EBV'], [240, 785, 'EBR1'], [1050, 785, 'EBR1'], [340, 785, 'EBR2'], [950, 785, 'EBR2']],
  P: {
    feed: [[210, 66], [210, 143], [330, 143], [330, 308]],
    ats: [[330, 308], [473, 308], [565, 308], [688, 308], [688, 352]],
    ats2: [[330, 308], [330, 352], [565, 352], [565, 308]],
    cos: [[473, 308], [473, 248], [605, 248], [688, 248], [688, 352]],
    emr: [[688, 352], [770, 352], [770, 505]],
    loop: [[133, 66], [133, 586], [1145, 586], [1145, 705]],
    l32: [[1145, 705], [133, 705]],
    v1: [[133, 705], [133, 830]], v2: [[513, 705], [513, 830]], v3: [[665, 705], [665, 830]], v4: [[810, 705], [810, 830]], v5: [[1145, 705], [1145, 830]],
    r1: [[240, 705], [240, 830]], r2: [[1050, 705], [1050, 830]], r3: [[340, 705], [340, 830]], r4: [[950, 705], [950, 830]],
  },
  sc: {
    ok: { b: '정상 (EMR1 여자)', n: '103 → BVN1 → HCR1 → ATCEBR(a) · (CgSRR · CNSR · ATSR3(a)) → ATSEBR(b) → EMR1 여자 → EMR1(a) → 안전 Loop(31선) → 후부 TC2 RSOS1 · TCR2 → 32선 → EBV · EBR 여자 (완해)', pre: ['ATCEBR', 'ATSR3'], seq: [{ p: ['feed'] }, { p: ['ats', 'ats2'] }, { p: ['emr'], on: ['EMR1'] }, { p: ['loop'] }, { p: ['l32'] }, { p: ['v1', 'v2', 'v3', 'v4', 'v5', 'r1', 'r2', 'r3', 'r4'], on: ['EBV', 'EBR1', 'EBR2'] }] },
    eb: { b: 'ATS 비상제동', n: 'ATSEBR 여자 → ATSEBR(b) 열림 → EMR1 무여자 → EMR1(a) 열림 → 안전 Loop 끊김 → EBV 무여자 → 비상제동', pre: ['ATCEBR', 'ATSR3', 'EMR1', 'EBV', 'EBR1', 'EBR2'], pp: ['feed', 'ats', 'ats2', 'emr', 'loop', 'l32', 'v1', 'v2', 'v3', 'v4', 'v5', 'r1', 'r2', 'r3', 'r4'], seq: [{ p: ['feed'], on: ['ATSEBR'] }, { on: ['-EMR1'] }, { on: ['-EBV', '-EBR1', '-EBR2'] }] },
    cos: { b: 'ATSCOS 차단운전', n: 'ATSEBR 여자 중 ATSCOS 취급 → ATCEBR(a) → ATSCOS → ATSEBR(b) By-Pass → EMR1 여자 → 안전 Loop → EBV 여자 (완해)', pre: ['ATCEBR', 'ATSR3', 'ATSEBR'], seq: [{ p: ['feed'] }, { p: ['ats'] }, { on: ['COS'], p: ['cos'] }, { p: ['emr'], on: ['EMR1'] }, { p: ['loop'] }, { p: ['l32'] }, { p: ['v1', 'v2', 'v3', 'v4', 'v5', 'r1', 'r2', 'r3', 'r4'], on: ['EBV', 'EBR1', 'EBR2'] }] },
  },
};
add('28', 'ok', '7-28', '그림 7-28 비상제동(안전 LOOP) 회로');

/* ---------- 직접 조작 설정 (그림별) ----------
   btn: [x, y (없으면 그림 왼쪽 줄), 글자, 켜짐말, 꺼짐말, 처음 켜짐]  vc: 그림 속 스위치 자리 [x, y, 이름, a(true)|b(false)]
   g: 경로 전체가 통하는 조건  need: 그 경로에 전기가 오면 켜지는 램프 · 장치  fx: 버튼을 바꾸면 같이 바뀌는 계전기 */
const NFB = (t, d = true) => [null, null, t, '투입', '차단', d];
FIG['09'].man = { from: 'ok',
  btn: { N1: NFB('ATSN1'), N2: NFB('ATSN2'), OVER: [null, null, '열차 속도', 'Vt > Vp', 'Vt < Vp'] },
  vc: [[302, 505, 'N1'], [302, 555, 'N1'], [302, 628, 'N2']],
  g: { sig: 'N1', sig2: 'N1', vp: 'N1', vt: 'N1', pRel: 'N1', pMet: 'N1', aesr: ['N1', '!OVER'], aesrD: ['N1', 'AESR'], eb: ['N1', '!AESR'], alm: ['N1', '!AESR'], met: ['N1', '!AESR'] } };
FIG['12'].man = { from: 'init', x: ['dfrc'],
  btn: { R1: [null, null, 'BPF(R1) 122kHz', '수신', '없음'], YY: [null, null, 'BPF(YY) 114kHz', '수신', '없음'], Y: [null, null, 'BPF(Y) 106kHz', '수신', '없음'],
    F: [null, null, 'BPF(Free) 98kHz', '수신', '없음'], DF: [null, null, 'BPF(DF) 68kHz', '수신', '없음'] },
  g: { r1: 'R1', yy: 'YY', y: 'Y', f: 'F', df: 'DF' }, need: { DSSPR: ['df'] },
  drop: { R1: ['25PR', '45PR', 'FPR'], YY: ['OPR', '45PR', 'FPR'], Y: ['OPR', '25PR', 'FPR'], F: ['OPR', '25PR', '45PR'] } };
FIG['14'].man = { from: 'y',
  btn: { SG: [null, null, '속도발전기', '정상', '단선', true], OVER: [null, null, '열차 속도', '초과', '정상'], STOP: [null, null, '5km/h 이하', '예', '아니오'] },
  g: { g25: '25SRR', g45: '45SRR', g15: '15KRR', pg: 'PG', whl: 'PG', pgo: 'PG', pgF: 'PG', pgS: 'PG', sg: 'SG', sgb: 'SG', ws: 'SG', wF: 'SG', wS: 'SG',
    oF: 'SG', oA: ['SG', 'PG', '!OVER'], oS: ['SG', 'STOP'] },
  need: { PG: ['g25', 'g45', 'g15'] } };
FIG['15'].man = { from: 'ok', btn: { OVER: [733, 172, '열차 속도', 'Vt > Vp', 'Vt < Vp'] }, g: { out: '!OVER' } };
FIG['17'].man = { from: 'on',
  btn: { N1: NFB('ATSN1'), N2: NFB('ATSN2') }, fx: { N1: ['AEmR'] }, g: { a24: 'N1', a24o: 'N1', a5: 'N1' },
  vc: [[208, 272, 'N1'], [208, 350, 'N1'], [212, 725, 'N2'], [212, 851, 'N2', false]] };
FIG['19'].man = { from: 'ok', btn: { N1: NFB('ATSN1'), N2: NFB('ATSN2') }, vc: [[256, 102, 'N2'], [646, 102, 'N1']] };
FIG['21'].man = { from: 'ok', x: ['dis'], off: { '3TR': 3 }, dis: { '3TR': 'dis' },
  btn: { N1: NFB('ATSN1'), N2: NFB('ATSN2'), K15: [null, null, '15KS', '누름', '뗌'], ASOS: [null, null, 'ASOS', '누름', '뗌'] },
  vc: [[273, 231, 'N1'], [270, 93, 'N2'], [316, 185, 'K15'], [393, 142, 'ASOS']] };
FIG['28'].man = { from: 'ok',
  btn: { BVN1: NFB('BVN1'), BVN2: NFB('BVN2'), EBS1: [null, null, 'EBS1', '누름', '뗌'] },
  g: { feed: 'BVN1', loop: 'BVN2' }, vc: [[380, 586, 'EBS1', false]] };

/* ---------- 하나의 항목으로: 그림은 아래 버튼에서 고름 ---------- */
ORDER.sort();
const fkOf = S => FIG[S.atsfig] ? S.atsfig : '12';
window.OVCTL.atsfig = { scene: 'atsfig', label: '그림', def: '12', rebuild: true, opts: ORDER.map(k => [k, FIG[k].ic]) };
window.OVCTL.atsspd = { scene: 'atsfig', label: '흐름 속도', def: '1', opts: [['0', '❚❚ 정지'], ['0.2', '0.2배'], ['0.4', '0.4배'], ['0.6', '0.6배'], ['0.8', '0.8배'], ['1', '1배']] };
// 흐름 속도 · 정지: 다시 그리지 않고 지금 화면의 애니메이션 재생 속도만 바꿈
window.OVCTL.atsspd.live = (v, S) => { if (v !== '0') S.atsLast = v; applyRate(); return v === '0'; };
SC.atsfig = { cams: { full: [800, 380, 1600] }, sigx: S => fkOf(S) + ':' + (S['f' + fkOf(S)] || FIG[fkOf(S)].def) + ':' + (S['f' + fkOf(S)] === 'man' ? MAN.v : ''), build: S => render(fkOf(S), S) };
const topic = { id: 'atsfig', tab: 'sig', ic: 'ATS', name: 'ATS 회로도 (그림 7-9 ~ 7-28)', scene: 'atsfig', pins: [], no3d: true,
  get ctl() { return ['ov_atsfig', 'ov_atsspd', 'ov_f' + fkOf(window.__S || {})]; },
  steps: ORDER.map(k => { const F = FIG[k], sc = F.sc[F.def]; return { set: { atsfig: k, ['f' + k]: F.def }, cap: F.name + ' — ' + sc.n, base: Math.round(Math.max(7000, (sc.seq || []).length * GD * 1000 + 5000)), get dur() { return Math.round(this.base / (+((window.__S || {}).atsLast || '1') || 1)); }, focus: [] }; }) };
const i = TOPICS.findIndex(t => t.id === 'safety');
TOPICS.splice(i < 0 ? TOPICS.length : i + 1, 0, topic);
window.ATS_ADD = add;

/* ---------- 이름 누르면 설명창 ---------- */
const KIND = {
  a: ['a접점', '코일이 여자되면 닫히고, 무여자면 열려 있는 접점 (메이크 접점).'],
  b: ['b접점', '코일이 무여자일 때 닫혀 있고, 여자되면 열리는 접점 (브레이크 접점).'],
  t: ['전환 접점', '무여자면 아래(b)쪽, 여자되면 위(a)쪽 단자로 넘어가는 접점.'],
  c: ['계전기 코일', '전기가 흐르면 여자되어 이 계전기의 a접점은 닫고 b접점은 연다.'],
  sw: ['스위치 · 차단기', '사람이 취급하거나 조건에 따라 열고 닫힌다.'],
  lp: ['표시등 · 경보', ''], dv: ['장치', ''], wr: ['전선', ''],
};
const SCN = { ATSN2R: 'N2R', ATSN2: 'N2', ATSCOS: 'COS' };
function normTxt(kind, nm) {
  if (nm == null) return '';
  if (typeof nm === 'string') {
    if (kind === 'a') return nm + ' — 코일이 여자일 때만 이 접점이 닫힘';
    if (kind === 'b') return nm + ' — 코일이 무여자일 때만 이 접점이 닫힘';
    return nm;
  }
  const on = !!nm;
  if (kind === 'c') return on ? '<b class="g">여자</b>' : '<b class="r">무여자</b>';
  if (kind === 'a') return `코일 ${on ? '여자' : '무여자'} → 이 a접점은 ${on ? '<b class="g">닫힘</b> (전기 통함)' : '<b class="r">열림</b> (전기 끊김)'}`;
  if (kind === 'b') return `코일 ${on ? '여자' : '무여자'} → 이 b접점은 ${on ? '<b class="r">열림</b> (전기 끊김)' : '<b class="g">닫힘</b> (전기 통함)'}`;
  if (kind === 't') return `코일 ${on ? '여자 → 위(a)쪽' : '무여자 → 아래(b)쪽'}에 붙어 있음`;
  return on ? '여자 · 동작' : '무여자 · 꺼짐';
}
function nowTxt(kind, key) {
  const N = window.ATS_NOW; if (!N || !key) return '';
  const n = SCN[key] || key; if (!N.used.has(n)) return '';
  const on = N.fin.has(n), lamp = kind === 'lp';
  const bell = /BELL|CHIME/.test(key);
  let t = lamp ? (on ? (bell ? '울림' : '켜짐') : (bell ? '멈춤' : '꺼짐')) : (on ? '여자' : '무여자');
  if (kind === 'a') t += ` → a접점 ${on ? '닫힘' : '열림'}`;
  if (kind === 'b') t += ` → b접점 ${on ? '열림' : '닫힘'}`;
  if (kind === 't') t += on ? ' → 위(a)쪽' : ' → 아래(b)쪽';
  return `<div class="ap-row"><span>지금 상황 (${N.sc}) 끝</span><p>${t}</p></div>`;
}
function showPop(fk, i, x, y) {
  const l = ((window.ATSLB || {})[fk] || [])[i]; if (!l) return;
  const [, , , , name, kind, k0] = l, key = k0 || (window.ATSKEY && ATSKEY(name)), D = (window.ATSDEV || {})[key] || {};
  const K = KIND[kind] || ['', ''];
  let el = document.getElementById('atspop');
  if (!el) { el = document.createElement('div'); el.id = 'atspop'; document.body.appendChild(el); }
  const nt = normTxt(kind, D.nm);
  el.innerHTML = `<button class="ap-x" aria-label="닫기">×</button><div class="ap-h"><b>${name}</b>${K[0] ? `<em>${K[0]}</em>` : ''}</div>` +
    (D.n && D.n !== name ? `<div class="ap-n">${D.n}</div>` : '') + (D.d ? `<p class="ap-d">${D.d}</p>` : '<p class="ap-d">교재에 이 기기의 설명이 따로 없어요.</p>') +
    (K[1] ? `<div class="ap-row"><span>${K[0]}이란</span><p>${K[1]}</p></div>` : '') +
    (nt ? `<div class="ap-row"><span>평상시</span><p>${nt}</p></div>` : '') + nowTxt(kind, key);
  el.style.display = 'block';
  const W = el.offsetWidth, H = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(innerWidth - W - 8, x + 14)) + 'px';
  el.style.top = Math.max(8, Math.min(innerHeight - H - 8, y + 14)) + 'px';
  document.querySelectorAll('.atslb.sel').forEach(r => r.classList.remove('sel'));
  const r = document.querySelector(`.atslb[data-ats="${fk}:${i}"]`); if (r) r.classList.add('sel');
}
const hidePop = () => { const el = document.getElementById('atspop'); if (el) el.style.display = 'none'; document.querySelectorAll('.atslb.sel').forEach(r => r.classList.remove('sel')); };
document.addEventListener('click', e => {
  const m = e.target.closest && e.target.closest('.atsman');
  if (m) { e.stopPropagation(); e.preventDefault(); hidePop(); const [fk, kind, n] = m.dataset.man.split(':'); manClick(fk, kind, n); return; }
  const r = e.target.closest && e.target.closest('.atslb');
  if (r) { e.stopPropagation(); e.preventDefault(); const [fk, i] = r.dataset.ats.split(':'); showPop(fk, +i, e.clientX, e.clientY); return; }
  if (e.target.closest && e.target.closest('#atspop')) { if (e.target.closest('.ap-x')) hidePop(); return; }
  hidePop();
}, true);
})();
