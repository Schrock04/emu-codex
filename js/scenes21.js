/* =========================================================
   EMU CODEX 장면 21 — 3장 3.3 견인 장치의 제어
   · cc332  : 3.3.1 개요 · 3.3.2.1 주간제어기(그림 3-32 · 3-33) · 3.3.2.2 제동제어기(그림 3-35 · 3-36)
   · tcu332 : 3.3.2.3 견인제어장치 TCU — 주요 기능 4가지 · 입출력 신호(그림 3-37 · 표 3-5)
   · pc3331 : 3.3.3 동력 제어회로 — 간략도(그림 3-38 · 표 3-6) + 3.3.3.1 직류 구간 기동 · 동력 제어
              (그림 3-39 ~ 3-47, 회로가 동작 순서대로 한 장씩 크게 나옴)
   사용자 요청 2026-12-30.
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#4b535b', LINE = '#7d868e', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', ORG = '#ff8a5a', PUR = '#b08cff';
const V = (S, k) => S[k] || OVCTL[k].def;
const f1 = x => (+x).toFixed(1), f0 = x => Math.round(+x);
const T = (x, y, s, c = 'q2', a = 'start', fill, ex = '') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''} ${ex}>${s}</text>`;
const B = s => `<tspan style="fill:#fff;font-weight:600">${s}</tspan>`;
const st = document.createElement('style');
st.textContent = '.q1{font-size:18px;fill:#e8ecef;font-family:var(--kr);font-weight:500}.q2{font-size:14px;fill:#d8dde2;font-family:var(--kr)}.q3{font-size:12.5px;fill:#aab3ba;font-family:var(--kr)}.qm{font-size:12px;fill:#d8dde2;font-family:var(--mono)}.qs{font-size:10.5px;fill:#c3cad0;font-family:var(--mono)}.qlv{stroke-dasharray:9 5;animation:qlv .7s linear infinite}@keyframes qlv{to{stroke-dashoffset:-14}}.qhl{animation:qhl 1.1s ease-in-out infinite}@keyframes qhl{50%{stroke-opacity:.3}}';
document.head.appendChild(st);
const $ = id => document.getElementById(id);

/* ---------------------------------------------------------
   NET — 점과 선으로 그린 회로: 닫힌 소자끼리 이어진 점은 같은 전위 → 전원(103)과 이어지면 통전
   소자: w 전선, n 회로차단기(NFB), a a접점, b b접점, k 조건 접점(f(s)), ma/mb 기계적 보조 접점(상자),
         c 코일(→ 접지 막대), in TCU 입력, ld 부하 상자, p 통과 상자(인코더 등)
   --------------------------------------------------------- */
function Net(gx) {
  const E = [], X = [];
  const n = {
    E, X, gx, src: [],
    w(...pts) { E.push({ t: 'w', pts }); return n; },
    el(t, nm, x, y, o = {}) { const hw = o.hw || (t === 'in' || t === 'ld' || t === 'p' ? (o.bw || 70) / 2 : 16); E.push({ t, nm, x, y, hw, ...o }); return n; },
    // 한 줄: (x0,y)에서 시작해 차례로 소자를 놓고 사이를 전선으로 이음. 코일이면 접지 막대까지
    row(x0, y, items, xe) {
      let px = x0;
      items.forEach(([t, nm, x, o = {}]) => { const hw = o.hw || (t === 'in' || t === 'ld' || t === 'p' ? (o.bw || 70) / 2 : 16); if (x - hw > px) n.w([px, y], [x - hw, y]); n.el(t, nm, x, y, o); px = x + hw; if (t === 'c') { n.w([px, y], [gx, y]); px = null; } });
      if (px != null && xe != null) n.w([px, y], [xe, y]);
      return n;
    },
    t(x, y, s, c = 'qs', a = 'middle', col) { X.push([x, y, s, c, a, col]); return n; },
  };
  return n;
}
const K = p => p[0] + ',' + p[1];
// 연동기 위치: s.__p[key] = 0(무여자 자리) ~ 1(여자 끝). 없으면 접점 상태로
const ease = x => x * x * (3 - 2 * x);
const posOf = (e, s) => { const k = e.key || e.nm, P = s.__p; if (P && k in P) return ease(P[k]); if (P && k === 'L1C' && 'L1' in P) return ease(P.L1); return s[k] ? 1 : 0; };
function closedOf(e, s) {
  switch (e.t) {
    case 'w': case 'n': case 'p': return true;
    case 'a': case 'ma': return !!s[e.key || e.nm];
    case 'b': case 'mb': return !s[e.key || e.nm];
    case 'k': case 'sw': return !!e.f(s);
    default: return false; // c · in · ld 은 부하 (건너가지 않음)
  }
}
function solve(N, s) {
  const P = {}, f = k => { while (P[k] !== k) k = P[k] = P[P[k]]; return k; }, add = k => { if (!(k in P)) P[k] = k; }, un = (a, b) => { add(a); add(b); P[f(a)] = f(b); };
  N.E.forEach(e => {
    if (e.t === 'w') { e.pts.forEach(p => add(K(p))); for (let i = 1; i < e.pts.length; i++) un(K(e.pts[i - 1]), K(e.pts[i])); return; }
    const a = K([e.x - e.hw, e.y]), b = K([e.x + e.hw, e.y]); add(a); add(b);
    if (closedOf(e, s)) un(a, b);
  });
  const live = new Set(N.src.filter(p => s[p[2] || '103'] !== false).map(p => f(K(p))));
  return k => (k in P) && live.has(f(k));
}
// 그리기
function drawNet(N, s, hl = []) {
  const lv = solve(N, s); let h = '';
  const wl = (a, b, on) => `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${on ? YEL : LINE}" stroke-width="${on ? 2.5 : 1.6}"${on ? ' class="qlv"' : ''}/>`;
  const lab = (e, txt, dy = -15) => T(e.x, e.y + dy, txt, 'qs', 'middle', e.on === false ? '#8a939b' : null);
  N.E.forEach(e => {
    const L = e.t === 'w' ? null : lv(K([e.x - e.hw, e.y])), R = e.t === 'w' ? null : lv(K([e.x + e.hw, e.y]));
    if (hl.includes(e.key || e.nm) && e.t !== 'w') h += `<rect x="${e.x - e.hw - 8}" y="${e.y - 32}" width="${2 * e.hw + 16}" height="48" rx="7" fill="${BLU}" fill-opacity="0.12" stroke="${BLU}" stroke-width="1.6" class="qhl"/>`;
    const x = e.x, y = e.y;
    switch (e.t) {
      case 'w': { const on = lv(K(e.pts[0])); h += `<path d="M${e.pts.map(p => p.join(' ')).join('L')}" fill="none" stroke="${on ? YEL : LINE}" stroke-width="${on ? 2.5 : 1.6}"${on ? ' class="qlv"' : ''}/>`; e.pts.slice(1, -1).forEach(p => { if (e.dot) h += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${INK}"/>`; }); break; }
      case 'n': h += wl([x - 16, y], [x - 9, y], L) + wl([x + 9, y], [x + 16, y], R) + `<path d="M${x - 9} ${y}A9 9 0 0 1 ${x + 9} ${y}" fill="none" stroke="${L ? YEL : INK}" stroke-width="1.7"/>` + lab(e, e.lb || e.nm); break;
      case 'a': case 'b': case 'k': case 'sw': {
        const c = closedOf(e, s), col = c ? (L ? YEL : INK) : '#8a939b', isB = e.t === 'b' || e.bb;
        h += wl([x - 16, y], [x - 12, y], L) + wl([x + 12, y], [x + 16, y], R) + `<circle cx="${x - 9}" cy="${y}" r="3" fill="none" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + 9}" cy="${y}" r="3" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
        const pp = (e.t === 'a' || e.t === 'b') ? posOf(e, s) : (c ? 1 : 0), mv = pp > 0.01 && pp < 0.99;
        const by = e.t === 'k' || e.t === 'sw' ? (isB ? (c ? y + 3 : y + 9) : (c ? y - 3 : y - 9)) : isB ? y + 3 + 6 * pp : y - 9 + 6 * pp;
        if (e.t === 'a' || e.t === 'b') h += `<path d="M${x} ${by}V${isB ? by + 9 : by - 9}" stroke="${mv ? BLU : '#7a838b'}" stroke-width="1.4" stroke-dasharray="2 2"/>`;
        h += `<path d="M${x - 13} ${by}H${x + 13}" stroke="${mv ? BLU : col}" stroke-width="2.6"/>` + T(x, y - 15, (e.lb || e.nm) + (e.t === 'b' ? '(b)' : e.t === 'a' ? '(a)' : ''), 'qs', 'middle', c ? '#e8ecef' : '#8a939b');
        break;
      }
      case 'ma': case 'mb': { // 기계적 보조 접점 (표 2-4 · 2-5): 이어지면 원 두 개가 상자 안, 끊기면 상자가 위로
        const c = closedOf(e, s), pq = s.__p && (e.key || e.nm) in s.__p ? posOf(e, s) : null, oy = pq == null ? (c ? 0 : -11) : e.t === 'ma' ? -11 * (1 - pq) : -11 * pq;
        h += wl([x - 16, y], [x - 9, y], L) + wl([x + 9, y], [x + 16, y], R) + `<circle cx="${x - 7}" cy="${y}" r="2.6" fill="none" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + 7}" cy="${y}" r="2.6" fill="none" stroke="${INK}" stroke-width="1.3"/><rect x="${x - 13}" y="${y - 6 + oy}" width="26" height="12" fill="none" stroke="${c ? (L ? YEL : INK) : '#8a939b'}" stroke-width="1.8"/>` + T(x, y - 19, (e.lb || e.nm) + (e.t === 'mb' ? '(b)' : '(a)'), 'qs', 'middle', c ? '#e8ecef' : '#8a939b');
        break;
      }
      case 'c': {
        const on = L, d = `M${x - 16} ${y} q4 -9 8 0 q4 9 8 0 q4 -9 8 0 q4 9 8 0`, pp = posOf(e, s), bl = s.__bl == null ? 1 : s.__bl, ay = y + 9 + 7 * pp;
        h += `<path d="${d}" fill="none" stroke="${on ? YEL : INK}" stroke-opacity="${on ? bl : 1}" stroke-width="${on ? 2.9 : 1.7}"/>` + (on ? `<path d="${d}" fill="none" stroke="${YEL}" stroke-opacity="${0.35 * bl}" stroke-width="8"/>` : '');
        h += `<rect x="${x - 17}" y="${ay}" width="34" height="5" rx="1.5" fill="${pp > 0.01 && pp < 0.99 ? BLU : pp >= 0.99 ? YEL : '#5a636b'}"/><path d="M${x} ${ay + 5}V${ay + 10}" stroke="#7a838b" stroke-width="1.4" stroke-dasharray="2 2"/>`;
        h += T(x, y - 15, e.lb || e.nm, 'qm', 'middle', on ? YEL : null) + (e.note ? T(x, y + 36, e.note, 'q3', 'middle', on ? YEL : null) : '');
        break;
      }
      case 'in': case 'ld': case 'p': {
        const on = L, w = e.hw * 2;
        h += `<rect x="${x - e.hw}" y="${y - 12}" width="${w}" height="24" rx="4" fill="${on && e.t !== 'p' ? 'rgba(255,207,90,0.16)' : '#0d1114'}" stroke="${on ? YEL : INK}" stroke-width="1.5" ${e.t === 'in' ? 'stroke-dasharray="4 3"' : ''}/>` + T(x, y + 5, e.lb || e.nm, 'qs', 'middle', on ? YEL : null);
        break;
      }
    }
  });
  // 접지 막대
  if (N.gy) h += `<path d="M${N.gx} ${N.gy[0]}V${N.gy[1]}" stroke="${LINE}" stroke-width="1.6"/><path d="M${N.gx - 12} ${N.gy[1]}H${N.gx + 12}M${N.gx - 8} ${N.gy[1] + 5}H${N.gx + 8}M${N.gx - 4} ${N.gy[1] + 10}H${N.gx + 4}" stroke="${LINE}" stroke-width="1.6"/>`;
  N.X.forEach(([x, y, t, c, a, col]) => { h += T(x, y, t, c, a, col); });
  (N.dash || []).forEach(d => { h += `<path d="${d}" fill="none" stroke="#6b747c" stroke-width="1.2" stroke-dasharray="6 5"/>`; });
  (N.src).forEach(p => { h += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${lv(K(p)) ? YEL : INK}"/>`; });
  N._lv = lv;
  return h;
}
window.QNET = { Net, drawNet, solve };

/* =========================================================
   pc3331 — 3.3.3 동력 제어회로 · 3.3.3.1 직류 구간의 기동 및 동력 제어
   ========================================================= */
const SLOW = 10;                  // 교재 0.3 · 0.6 · 0.1초 → 화면 3 · 6 · 1초
const GX = 930;
// 그림마다 회로 (좌표: 아래 패널 안, 0~980 × 0~420)
const FIG = {
  39: () => { const N = Net(GX); N.src = [[40, 60]]; N.gy = [60, 190];
    N.row(40, 60, [['n', 'MCN', 100], ['a', 'MCBHR', 170], ['k', 'ADS', 255, { lb: 'ADS(DC)', f: s => s.ADS === 'DC' }], ['n', 'ADDN', 400], ['a', 'ADDR1', 470], ['a', 'MCBR1', 545], ['a', 'MCBR2', 620]], 700);
    N.row(700, 60, [['b', 'COR1', 770], ['c', 'L1R', 860, { note: 'M′차' }]]);
    N.w([700, 60], [700, 160]).row(700, 160, [['b', 'COR1m', 770, { lb: 'COR1' }], ['c', 'L1Rm', 860, { lb: 'L1R', note: 'M차' }]]);
    N.t(40, 44, '103', 'qm', 'start').t(330, 52, '8', 'qm').t(160, 26, 'TC차', 'q2').t(520, 26, 'M′차', 'q2').t(640, 196, 'M차', 'q2');
    N.dash = ['M330 20V230', 'M660 110H900', 'M680 110V230'];
    return N; },
  40: () => { const N = Net(GX); N.src = [[40, 40]]; N.gy = [40, 340];
    N.row(40, 40, [['n', 'CIN', 100, { lb: 'CIN(2)(A)' }], ['k', 'CCOS', 170, { lb: 'CCOS(N)', f: s => s.CCOS === 'N' }]], 240);
    N.row(240, 40, [['a', 'L1R', 310], ['a', 'L1R2', 390, { lb: 'L1R', key: 'L1R' }]], 450).row(450, 40, [['a', 'L1RR', 520]], 590).row(590, 40, [['c', 'L1', 700, { lb: 'L1', note: '고속도차단기 L1' }]]);
    N.w([450, 40], [450, 90]).row(450, 90, [['b', 'L3', 520]], 590).w([590, 90], [590, 40]);
    N.w([240, 40], [240, 150], [240, 230], [240, 330]);
    N.row(240, 150, [['b', 'RSR', 310], ['ma', 'L1T', 400, { lb: 'L1(T)' }]], 590).w([590, 150], [590, 90]);
    N.row(240, 230, [['a', 'L1C', 310, { lb: 'L1(C)' }], ['mb', 'L1T2', 400, { lb: 'L1(T)', key: 'L1T' }]], 480).row(480, 230, [['c', 'L1RR', 700]]);
    N.w([480, 230], [480, 290]).row(480, 290, [['in', 'L1A', 560, { lb: 'TCU L1A', bw: 96 }]]);
    N.row(240, 330, [['ma', 'L1T3', 310, { lb: 'L1(T)', key: 'L1T' }], ['c', 'L1FR', 700]]);
    N.t(40, 24, '103', 'qm', 'start').t(800, 300, '(M′차 · M차 같음)', 'q3', 'middle');
    N.dash = ['M500 270H620V312H500Z'];
    return N; },
  41: () => { const N = Net(GX); N.src = [[40, 60]];
    N.row(40, 60, [['n', 'AMCN', 110], ['b', 'BF2', 210]], 280).row(280, 60, [['a', 'SIVSR', 350]], 430).row(430, 60, [['ld', 'SIVST', 640, { lb: 'SIV (TC · T1차)', bw: 140 }]]);
    N.w([280, 60], [280, 120]).row(280, 120, [['a', 'L1RR', 350]], 430).w([430, 120], [430, 60]);
    N.t(40, 44, '103', 'qm', 'start').t(160, 52, '114c', 'qs').t(250, 52, '114a', 'qs').t(480, 52, '114b', 'qs').t(250, 24, 'M′차', 'q2').t(640, 24, 'TC · T1차', 'q2').t(640, 100, 'IVCN · 115선 = SIV 제어 전원', 'q3').t(640, 120, '701선 = 팬터그래프 DC 구간 (L1 뒤 DC 1,500V)', 'q3');
    N.dash = ['M540 20V160'];
    return N; },
  42: () => { const N = Net(GX); N.src = [[40, 60]]; N.gy = [60, 110];
    N.row(40, 60, [['n', 'CIN', 110], ['k', 'CCOS', 200, { lb: 'CCOS(N)', f: s => s.CCOS === 'N' }], ['b', 'SqR1', 300], ['b', 'COR1', 400], ['c', 'SqHR', 560, { note: '시퀀스 유지계전기' }]]);
    N.t(40, 44, '103', 'qm', 'start').t(40, 150, '그림의 TEST SW · SqR2 · MCBAR · ACAR · SqAR 줄은 시험 · 교류용이라 여기선 줄여 그림', 'q3', 'start');
    return N; },
  43: () => { const N = Net(GX); N.src = [[40, 40]];
    N.row(40, 40, [['n', 'MCN', 100], ['a', 'HCR3', 180], ['k', 'MCF', 290, { lb: '전후진제어기', f: s => s.mc !== 'off' }]], 380).w([380, 40], [900, 40]);
    N.w([380, 40], [380, 120], [380, 200]);
    N.row(380, 120, [['k', 'MS4', 440, { f: s => s.mc === 'f' }], ['n', 'CN1', 600], ['k', 'CCOS', 690, { lb: 'CCOS(N)', f: s => s.CCOS === 'N' }], ['in', 'F', 840, { lb: 'TCU F (전진)', bw: 110 }]]);
    N.row(380, 200, [['k', 'MS5', 440, { f: s => s.mc === 'r' }], ['n', 'CN1b', 600, { lb: 'CN1' }], ['k', 'CCOSb', 690, { lb: 'CCOS(N)', f: s => s.CCOS === 'N' }], ['in', 'R', 840, { lb: 'TCU R (후진)', bw: 110 }]]);
    N.t(40, 24, '103', 'qm', 'start').t(140, 52, '1', 'qs').t(400, 32, '2선', 'qm').t(520, 112, '4', 'qm').t(650, 112, '4a', 'qs').t(760, 112, '4b', 'qs').t(520, 192, '5', 'qm').t(650, 192, '5a', 'qs').t(760, 192, '5b', 'qs').t(250, 16, 'TC차', 'q2').t(650, 16, 'M · M′차', 'q2');
    N.dash = ['M540 10V240'];
    return N; },
  44: () => { const N = Net(GX); N.src = [[40, 60, '2']];
    N.row(40, 60, [['a', 'BR', 100]], 150).row(150, 60, [['b', 'ELBR', 210]], 270).row(270, 60, [['k', 'PBPS', 330, { lb: 'PBPS(정상)', f: s => s.PBPS }]], 390).row(390, 60, [['a', 'DIR1', 440], ['a', 'DIR1b', 500, { lb: 'DIR1', key: 'DIR1' }]], 560).row(560, 60, [['k', 'PS2', 615, { f: s => s.nt > 0 }], ['n', 'CN3', 720], ['k', 'CCOS', 790, { lb: 'CCOS(N)', f: s => s.CCOS === 'N' }], ['in', 'P', 880, { lb: 'TCU P', bw: 80 }]]);
    N.w([150, 60], [150, 18]).row(150, 18, [['a', 'ZVR', 210]], 270).w([270, 18], [270, 60]);
    N.w([390, 60], [390, 110], [390, 160]).row(390, 110, [['a', 'DIR1c', 440, { lb: 'DIR1', key: 'DIR1' }], ['a', 'DIR1d', 500, { lb: 'DIR1', key: 'DIR1' }]], 560).w([560, 110], [560, 60]);
    N.row(390, 160, [['k', 'DIRS', 470, { f: s => s.dirs }]], 560).w([560, 160], [560, 110]);
    N.w([40, 60], [40, 250]).row(40, 250, [['k', 'MS9', 100, { f: s => s.mc === 'f' || s.mc === 'r' }], ['p', 'ENC', 220, { lb: '전위차계 · 인코더', bw: 130 }], ['k', 'PS6', 370, { f: s => s.nt > 0 }], ['in', 'NT', 880, { lb: 'TCU NT', bw: 80 }]]);
    N.t(40, 44, '2선', 'qm', 'end').t(470, 240, '34 · 35선 (PS6 · PS7, PWM 신호)', 'q3', 'start').t(660, 52, '11', 'qm').t(650, 290, `동력핸들 ${s0.nt}단`, 'q3');
    N.t(250, 210, 'BR · ELBR · ZVR · PBPS: 교재에 따로 설명이 없어 평상 운전 상태(붙어 있음)로 그림', 'q3', 'start', '#8a939b');
    N.dash = ['M680 0V300'];
    return N; },
  45: () => { const N = Net(GX); N.src = [[40, 60], [40, 250, 'tcu']]; N.gy = [60, 250];
    N.row(40, 60, [['n', 'CIN', 100]], 160).row(160, 60, [['a', 'L3R', 230], ['a', 'L3R2', 310, { lb: 'L3R', key: 'L3R' }]], 380).row(380, 60, [['b', 'L2', 450]], 520).row(520, 60, [['c', 'L3', 650, { note: '차단기 L3' }]]);
    N.w([380, 60], [380, 14]).row(380, 14, [['a', 'L3b', 450, { lb: 'L3', key: 'L3' }]], 520).w([520, 14], [520, 60]);
    N.w([160, 60], [160, 150]).row(160, 150, [['k', 'CCOS', 230, { lb: 'CCOS(N)', f: s => s.CCOS === 'N' }], ['a', 'L3c', 330, { lb: 'L3', key: 'L3' }], ['in', 'L3A', 470, { lb: 'TCU L3A', bw: 96 }]]);
    N.row(40, 250, [['k', 'tL3R', 110, { lb: 'TCU L3R', f: s => s.tL3R }], ['a', 'SqHR', 230], ['c', 'L3R', 650]]);
    N.t(40, 44, '103', 'qm', 'start').t(190, 52, '40', 'qm').t(40, 234, 'TCU', 'qm', 'start');
    return N; },
  46: () => { const N = Net(GX); N.src = [[40, 60], [40, 250, 'tcu']]; N.gy = [60, 250];
    N.row(40, 60, [['n', 'CIN', 100]], 160).row(160, 60, [['a', 'L2R', 230], ['a', 'L2R2', 310, { lb: 'L2R', key: 'L2R' }], ['c', 'L2', 650, { note: '차단기 L2' }]]);
    N.w([160, 60], [160, 150]).row(160, 150, [['k', 'CCOS', 230, { lb: 'CCOS(N)', f: s => s.CCOS === 'N' }], ['a', 'L2c', 330, { lb: 'L2', key: 'L2' }], ['in', 'L2A', 470, { lb: 'TCU L2A', bw: 96 }]]);
    N.row(40, 250, [['k', 'tL2R', 110, { lb: 'TCU L2R', f: s => s.tL2R }], ['a', 'SqHR', 230], ['c', 'L2R', 650]]);
    N.t(40, 44, '103', 'qm', 'start').t(190, 52, '40', 'qm').t(40, 234, 'TCU', 'qm', 'start');
    return N; },
};
let s0 = { nt: 0 };
const FIGT = { 39: '그림 3-39 L1R 여자 회로', 40: '그림 3-40 L1 여자 회로', 41: '그림 3-41 보조전원장치(SIV) 기동 신호', 42: '그림 3-42 시퀀스 유지계전기(SqHR) 여자회로', 43: '그림 3-43 전 · 후진 제어회로', 44: '그림 3-44 전 · 후진 제어 및 동력 운전 제어 신호', 45: '그림 3-45 L3 투입 회로', 46: '그림 3-46 L2 여자 및 L2 투입 신호 회로' };
// 코일 · 신호가 바뀌면 보여 줄 그림과 설명
const EVT = {
  L1R: [39, on => on ? 'MCB 투입 → MCBHR · ADDR1 · MCBR1 · MCBR2 (a) → COR1(b) → <b>L1R 여자</b> (M′ · M차)' : 'L1R 무여자'],
  L1: [40, on => on ? 'L1R(a) · L1R(a) · L3(b) → <b>L1 전자코일 여자</b> → 고속도차단기 L1 투입' : 'L1 전자코일 무여자'],
  L1RR: [40, on => on ? 'L1(C) a 붙음 → L1(T) → <b>L1RR 여자</b> → TCU에 L1A, L1RR(a)로 L1 자기 유지' : 'L1RR 무여자 (L1A 꺼짐)'],
  L1FR: [40, on => on ? 'L1(T) a → <b>L1FR 여자</b> (L1 트립 표시)' : 'L1FR 무여자'],
  SIV: [41, on => on ? 'L1RR(a) → 114b → <b>SIV 기동 신호</b> → L1 뒤 DC 1,500V로 SIV 기동' : 'SIV 정지'],
  SqHR: [42, on => on ? 'CCOS(N) · SqR1(b) · COR1(b) → <b>SqHR 여자</b> (L2R · L3R 회로 준비)' : 'SqHR 무여자'],
  F: [43, on => on ? '전후진 핸들 <b>전진</b> → 2선 → MS4 → <b>4선</b> → TCU F' : 'TCU F 꺼짐'],
  R: [43, on => on ? '전후진 핸들 <b>후진</b> → 2선 → MS5 → <b>5선</b> → TCU R' : 'TCU R 꺼짐'],
  P: [44, on => on ? '동력핸들 1~4단 → PS2 → <b>11선</b> → TCU P (동력 운전 신호, 출입문 DIR1 연동)' : '11선 무가압 → TCU P 꺼짐'],
  tL3R: [45, on => on ? 'TCU: P 받고 <b>0.3초</b> → L3R 출력 → SqHR(a) → <b>L3R 여자</b>' : 'TCU L3R 출력 끊음'],
  L3: [45, on => on ? 'L3R(a) · L3R(a) · L2(b) → <b>L3 투입</b> → CHR 거쳐 FC 충전 (L3A, L3(a)로 자기 유지)' : '<b>L3 차단</b>'],
  tL2R: [46, on => on ? 'TCU: L3A 받고 <b>0.6초</b> → L2R 출력 → <b>L2R 여자</b>' : 'TCU L2R 출력 끊음 → <b>L2 먼저</b> 차단'],
  L2: [46, on => on ? 'L2R(a) · L2R(a) → <b>L2 투입</b> → TCU L2A → 견인 회로 구성' : '<b>L2 차단</b> (CHR로 약하게 흐르는 중)'],
  INV: [46, on => on ? 'L1A ~ L3A 다 받고 <b>0.1초</b> → <b>인버터 기동</b> → 유도전동기 제어' : '인버터 소자 OFF'],
  L1T: [40, on => on ? '<b>과전류</b> → L1(T) 트립 코일 여자 → 지지 레버가 밀려 <b>L1 주 접촉부 차단</b>' : 'L1 기구 복귀 (평상시 차단 상태)'],
  RSR: [40, on => on ? 'MCBOS · 리셋 스위치(RS) → <b>RSR 여자</b> → RSR(b)가 떨어져 L1 전자코일 무여자' : 'RSR 무여자'],
  COR1: [39, on => on ? 'VCOS(차량차단스위치) → <b>COR1 여자</b> → COR1(b)가 L1R · SqHR 회로를 끊음' : 'VRS → COR1 무여자 (복귀)'],
};
const COILS = ['L1R', 'L1Rm', 'L1', 'L1RR', 'L1FR', 'SqHR', 'L3R', 'L3', 'L2R', 'L2', 'RSR'];
const FIGOF = k => ({ L1Rm: 39, L3R: 45, L2R: 46 })[k] || EVT[k][0];
// 2026-12-30 사용자: 여자되면 연동기가 천천히 내려가 a · b접점이 붙게, 그림 넘김도 천천히
const PICK = 1.8, DROP = 1.0;     // 연동기가 내려가는 / 올라오는 시간 (초)
const DWELL = 3.0, IDLE = 1.8, FADE = 1.0; // 그림 하나를 보여 주는 최소 시간 · 마지막 움직임 뒤 기다리는 시간 · 새 그림이 나타난 뒤 접점이 움직이기 시작하기까지
function newPC(sc) {
  const s = { ADS: 'DC', CCOS: 'N', HCR3: true, BR: true, ELBR: false, PBPS: true, ZVR: true, BF2: false, SIVSR: false, SqR1: false, COR1: false, COR1m: false, mc: 'off', nt: 0, DIR1: true, dirs: false, tcu: true, '2': false };
  const m = { s, t: 0, tm: {}, logs: [], fig: 39, figT: 0, q: [], need: new Map(), p: {}, lastMove: 0, auto: true, hist: {}, fc: 0, ichr: 0, v: 0, inp: { mcb: false, mc: 'off', nt: 0, door: 'cl', dirs: false, vcos: false, rs: 0, trip: false }, scr: [], done: {}, tcuT: { w: 0, l3: 0, inv: 0, off: 0 } };
  return m;
}
const NETS = {}; Object.keys(FIG).forEach(k => { NETS[k] = null; });
function netOf(k) { return NETS[k] || (NETS[k] = FIG[k]()); }
function pcLog(m, key, on, quiet) {
  const ev = EVT[key]; if (!ev) return;
  m.hist[key] = m.t;
  if (quiet) return;
  m.logs.push([m.t, ev[1](on)]);
  if (m.logs.length > 40) m.logs.shift();
  if (!COILS.includes(key) && key !== 'X' && !m.q.includes(ev[0])) m.q.push(ev[0]);
}
function pcStep(m, dt, quiet) {
  const s = m.s, I = m.inp; m.t += dt;
  // 스크립트 (장면 설명용 자동 조작)
  // 스크립트 시계는 연동기가 다 멈추고 기다리는 그림이 없을 때만 감 (천천히 보여 주는 동안 다음 조작이 끼어들지 않게)
  const settled = quiet || !m.auto || (!m.need.size && !COILS.some(k => m.p[k] > 0 && m.p[k] < 1));
  if (settled) m.st = (m.st || 0) + dt;
  while (m.scr.length && m.scr[0][0] <= m.st) { const [, f] = m.scr.shift(); f(m); }
  // 입력 → 조건 접점
  const mcbOn = I.mcb;
  ['MCBHR', 'ADDR1', 'MCBR1', 'MCBR2'].forEach(k => { s[k] = mcbOn; });
  s.mc = I.mc; s.nt = (I.mc === 'f' || I.mc === 'r') ? I.nt : 0; s.DIR1 = I.door === 'cl'; s.dirs = I.dirs;
  s.ZVR = m.v < 0.5; s.COR1 = s.COR1m = I.vcos;
  if (I.rs > 0 && s.RSR) I.rs -= dt;   // RS는 RSR이 붙은 뒤 1.6초 동안 누르고 있음
  if (!!I.vcos !== !!m.vc0) { m.vc0 = I.vcos; pcLog(m, 'COR1', !!I.vcos, quiet); }
  // 회로 풀기 → 코일 목표
  const want = {};
  const l39 = solve(netOf(39), s), l40 = solve(netOf(40), s), l41 = solve(netOf(41), s), l42 = solve(netOf(42), s), l43 = solve(netOf(43), s);
  s['2'] = l43(K([380, 40]));
  const l44 = solve(netOf(44), s), l45 = solve(netOf(45), s), l46 = solve(netOf(46), s);
  want.L1R = l39(K([844, 60])); want.L1Rm = l39(K([844, 160]));
  want.L1 = l40(K([684, 40])); want.L1RR = l40(K([684, 230])); want.L1FR = l40(K([684, 330]));
  want.SqHR = l42(K([544, 60]));
  want.L3 = l45(K([634, 60])); want.L3R = l45(K([634, 250]));
  want.L2 = l46(K([634, 60])); want.L2R = l46(K([634, 250]));
  want.RSR = I.rs > 0;
  const inp = { L1A: l40(K([512, 290])), F: l43(K([785, 120])), R: l43(K([785, 200])), P: l44(K([840, 60])), NT: l44(K([840, 250])), L3A: l45(K([422, 150])), L2A: l46(K([422, 150])), SIVST: l41(K([570, 60])) };
  // 코일: 전기가 닿으면 연동기가 PICK초 동안 내려가 끝에 닿을 때 a접점 붙고 b접점 떨어짐, 끊기면 DROP초 동안 올라옴.
  // 자동 그림일 때는 그 코일이 있는 그림이 화면에 나온 뒤에야 움직이기 시작함
  const prevNeed = m.need; m.need = new Map();
  COILS.forEach(k => {
    const w = !!want[k], P = m.p; if (!(k in P)) P[k] = s[k] ? 1 : 0;
    const tg = w ? 1 : 0;
    if (P[k] === tg) { if (!!s[k] !== w) { s[k] = w; pcLog(m, k === 'L1Rm' ? 'X' : k, w, quiet); } return; }
    if ((P[k] === 0 || P[k] === 1) && !quiet && m.auto) { const f = FIGOF(k); if (f !== m.fig) { m.need.set(f, Math.min(m.need.get(f) ?? 1e9, prevNeed.get(f) ?? m.t)); return; } if (m.figT < FADE) return; }
    P[k] = w ? Math.min(1, P[k] + dt / PICK) : Math.max(0, P[k] - dt / DROP); if (FIGOF(k) === m.fig) m.lastMove = m.t;
    if (P[k] === tg && !!s[k] !== w) { s[k] = w; pcLog(m, k === 'L1Rm' ? 'X' : k, w, quiet); }
  });
  s.L1C = s.L1;                          // L1(C)는 투입 코어와 함께 움직임
  // L1 사고 차단 (과전류)
  if (I.trip) { I.trip = false; if (s.L1 && !s.L1T) { s.L1T = true; pcLog(m, 'L1T', true, quiet); m.mcbOffAt = m.t + 1.2; } }
  if (m.mcbOffAt && m.t >= m.mcbOffAt) { m.mcbOffAt = 0; I.mcb = false; if (!quiet) { m.logs.push([m.t, 'L1FR · L1TA → <b>MCB 일제 차단</b> (그림 2-90) → MCBR1 · MCBR2 무여자 → L1R 무여자']); } }
  if (s.L1T && !s.L1) { /* 코일이 떨어지면 기구 복귀 */ s.L1T = false; pcLog(m, 'L1T', false, quiet); }
  const L1main = s.L1 && !s.L1T;
  // TCU 입력 신호
  Object.entries(inp).forEach(([k, v]) => { const was = !!s['i' + k]; s['i' + k] = v; if (v !== was && (k === 'F' || k === 'R' || k === 'P')) pcLog(m, k, v, quiet); });
  // TCU 순차 제어 (교재 0.3 · 0.6 · 0.1초 → 화면 SLOW배)
  const tt = m.tcuT, dirOK = s.iF !== s.iR, wantP = s.iP && dirOK && s.iL1A && !s.L1T && !I.vcos;
  const setT = (k, v) => { if (!!s[k] !== v) { s[k] = v; pcLog(m, k, v, quiet); } };
  if (wantP) {
    tt.off = 0;
    if (!s.tL3R) { tt.w += dt; if (tt.w >= 0.3 * SLOW) setT('tL3R', true); }
    if (s.tL3R && s.iL3A && !s.tL2R) { tt.l3 += dt; if (tt.l3 >= 0.6 * SLOW) setT('tL2R', true); }
    if (s.iL1A && s.iL2A && s.iL3A && !s.INV) { tt.inv += dt; if (tt.inv >= 0.1 * SLOW) setT('INV', true); }
  } else {
    tt.w = tt.l3 = tt.inv = 0;
    if (s.INV) setT('INV', false);
    if (s.tL2R) setT('tL2R', false);
    if (s.tL3R) { tt.off += dt; if (tt.off >= 1.2) setT('tL3R', false); }
  }
  if (s.INV && !(s.iL1A && s.iL2A && s.iL3A)) setT('INV', false);
  // SIV
  const sivW = !!(L1main && s.iSIVST);
  if (sivW !== !!s.SIV) { m.tm.SIV = (m.tm.SIV || 0) + dt; if (m.tm.SIV > (sivW ? 1.5 : 0.2)) { s.SIV = sivW; m.tm.SIV = 0; pcLog(m, 'SIV', sivW, quiet); } } else m.tm.SIV = 0;
  // 주 회로: FC 충전 (L3만 = CHR 거쳐 천천히, L2도 = 바로) · DCHRe로 천천히 방전
  const into = L1main && s.L3, tau = s.L2 ? 0.35 : 2.6, e0 = m.fc;
  if (into) m.fc += (1500 - m.fc) * (1 - Math.exp(-dt / tau)); else m.fc *= Math.exp(-dt / 30);
  m.ichr = into && !s.L2 ? Math.max(0, (m.fc - e0) / dt) * 0.4 : 0;
  // 유도전동기 · 속도
  const nt = s.INV ? s.nt : 0, vmax = [0, 25, 45, 70, 95][nt];
  if (nt > 0 && m.v < vmax) m.v = Math.min(vmax, m.v + dt * (2.6 - m.v / 60));
  else m.v = Math.max(0, m.v - dt * 0.25);
  // 순서 표 ①~⑦
  const D = m.done; if (mcbOn && !D[1]) D[1] = m.t; if (L1main && !D[2]) D[2] = m.t; if (s.SIV && !D[3]) D[3] = m.t; if (s.L3 && !D[4]) D[4] = m.t; if (s.L2 && !D[5]) D[5] = m.t; if (s.INV && !D[6]) D[6] = m.t; if (s.INV && nt > 0 && m.v > 3 && !D[7]) D[7] = m.t;
}
// 시나리오: 처음 상태로 미리 돌려 놓고(조용히), 그 다음 자동 조작
const SCN = {
  boot: { pre: () => {}, scr: [[1, m => { m.inp.mcb = true; m.logs.push([m.t, '① 팬터그래프 상승 · <b>MCB 투입</b>']); }]] },
  dir: { pre: m => { m.inp.mcb = true; }, scr: [[1.5, m => { m.inp.mc = 'f'; }]] },
  pow: { pre: m => { m.inp.mcb = true; m.inp.mc = 'f'; }, scr: [[1.5, m => { m.inp.nt = 1; m.logs.push([m.t, '동력핸들 <b>1단</b>']); }]] },
  run: { pre: m => { m.inp.mcb = true; m.inp.mc = 'f'; m.inp.nt = 1; }, scr: [[1, m => { m.inp.nt = 4; m.logs.push([m.t, '동력핸들 <b>4단</b> → 인코더 신호 커짐 → TCU가 출력 전압 · 주파수를 올림']); }]] },
  off: { pre: m => { m.inp.mcb = true; m.inp.mc = 'f'; m.inp.nt = 2; }, scr: [[1.5, m => { m.inp.nt = 0; m.logs.push([m.t, '동력핸들 <b>OFF</b>']); }]] },
  door: { pre: m => { m.inp.mcb = true; m.inp.mc = 'f'; m.inp.door = 'op'; }, scr: [[1.5, m => { m.inp.nt = 1; m.logs.push([m.t, '출입문 1개 열린 채 동력 1단 → DIR1 떨어져 <b>11선 안 감</b>']); }], [7, m => { m.inp.dirs = true; m.logs.push([m.t, '<b>DIRS</b>(출입문 비연동스위치) 취급 → 11선 가압']); }]] },
  trip: { pre: m => { m.inp.mcb = true; m.inp.mc = 'f'; m.inp.nt = 2; }, scr: [[2, m => { m.inp.trip = true; m.logs.push([m.t, '직류 1,600A 넘는 <b>과전류</b> 발생']); }], [6, m => { m.inp.nt = 0; m.inp.rs = 1.6; m.logs.push([m.t, '동력 OFF · <b>MCBOS → RS</b> 취급']); }], [9, m => { m.inp.mcb = true; m.logs.push([m.t, '<b>MCBCS</b> → MCB 다시 투입']); }]] },
  vcos: { pre: m => { m.inp.mcb = true; m.inp.mc = 'f'; m.inp.nt = 2; }, scr: [[2, m => { m.inp.vcos = true; m.logs.push([m.t, '고장 차 <b>VCOS</b> 취급']); }], [6, m => { m.inp.vcos = false; m.logs.push([m.t, '<b>VRS</b>(차량차단복귀스위치) 취급']); }]] },
};
function resetPC(S) {
  const me = SC.pc33, sc = V(S, 'pcsc'), m = newPC(sc), d = SCN[sc];
  d.pre(m);
  for (let i = 0; i < 600; i++) pcStep(m, 0.05, true);
  m.t = 0; m.st = 0; m.logs = []; m.q = []; m.need = new Map(); m.lastMove = 0; m.hist = {}; m.done = sc === 'boot' ? {} : m.done; Object.keys(m.done).forEach(k => { m.done[k] = -1; });
  m.scr = d.scr.map(x => x.slice());
  m.fig = { boot: 39, dir: 43, pow: 44, run: 46, off: 46, door: 44, trip: 40, vcos: 39 }[sc]; m.figT = 0;
  me.m = m; me.reset = 0; me.sc = sc;
  ['pcmc', 'pcnt', 'pcdoor'].forEach(k => { delete S[k]; });
}
// 접촉기 주 접점 (표 2-x: 검은 막대 둘, 투입이면 붙음). x = 왼쪽 막대, 폭 20
const CT = (x, y, on) => { const g = on ? 3 : 10, c = x + 10; return `<path d="M${x - 8} ${y}H${c - g}M${c + g} ${y}H${x + 28}" stroke="${on ? YEL : INK}" stroke-width="2"/><path d="M${c - g} ${y - 9}V${y + 9}M${c + g} ${y - 9}V${y + 9}" stroke="${on ? YEL : INK}" stroke-width="3.2"/>`; };
// 위 띠: 주 회로 (그림 3-38 · 3-47의 M′차 직류 구간)
function topStrip(m) {
  const s = m.s, L1m = s.L1 && !s.L1T, mcb = m.inp.mcb, y = 110;
  const on = { cat: true, pm: mcb, l1: mcb, siv: L1m, fl: L1m, l2: L1m && s.L2, chr: L1m && s.L3 && !s.L2, l3: L1m && s.L3, inv: s.INV };
  const P = (d, o, c = YEL) => `<path d="${d}" fill="none" stroke="${o ? c : LINE}" stroke-width="${o ? 3 : 1.8}"${o ? ' class="qlv"' : ''}/>`;
  let h = '';
  h += T(20, 22, '주 회로 (M′차, 직류 구간) — 그림 3-38 · 3-47', 'q2', 'start', '#e8ecef');
  h += `<path d="M40 40H330" stroke="${INK}" stroke-width="2"/>` + T(40, 34, '전차선 DC 1,500V', 'q3', 'start');
  // Pan
  h += `<path d="M78 42L96 58L114 42M96 58V70" fill="none" stroke="${INK}" stroke-width="2"/>`;
  h += P(`M96 70V${y}H130`, true) + `<path d="M130 ${y}a8 8 0 0 1 16 0" fill="none" stroke="${mcb ? YEL : INK}" stroke-width="2"/>` + T(138, y - 16, 'MCB', 'qs', 'middle', mcb ? YEL : null);
  h += P(`M146 ${y}H190`, mcb) + `<circle cx="196" cy="${y}" r="3" fill="${INK}"/><path d="M196 ${y}L222 ${y - 12}" stroke="${INK}" stroke-width="2.2"/>` + T(205, y - 22, '교직절환기 DC', 'qs', 'middle');
  h += P(`M226 ${y - 12}V${y}H262`, mcb);
  // L1
  h += CT(270, y, L1m) + T(280, y - 16, 'L1', 'qm', 'middle', L1m ? YEL : null) + (s.L1T ? T(280, y + 28, '트립!', 'qs', 'middle', RED) : '');
  h += P(`M298 ${y}H420`, L1m) + P(`M340 ${y}V52H380`, L1m, GRN);
  h += `<rect x="380" y="38" width="80" height="28" rx="4" fill="${s.SIV ? 'rgba(95,211,141,0.15)' : '#0d1114'}" stroke="${s.SIV ? GRN : INK}" stroke-width="1.6"/>` + T(420, 57, s.SIV ? 'SIV 가동' : 'SIV', 'qs', 'middle', s.SIV ? GRN : null);
  // FL
  h += `<path d="M420 ${y} q6 -12 12 0 q6 -12 12 0 q6 -12 12 0 q6 -12 12 0" fill="none" stroke="${L1m ? YEL : INK}" stroke-width="2"/>` + T(444, y + 24, 'FL', 'qm', 'middle');
  h += P(`M468 ${y}H500`, L1m) + P(`M500 ${y}V${y - 22}H530`, L1m) + P(`M500 ${y}V${y + 22}H530`, L1m);
  // L2 (위) · CHR (아래)
  h += CT(540, y - 22, s.L2) + T(550, y - 38, 'L2', 'qm', 'middle', s.L2 ? YEL : null);
  h += `<rect x="534" y="${y + 15}" width="32" height="14" fill="none" stroke="${on.chr ? ORG : INK}" stroke-width="1.8"/>` + T(550, y + 46, 'CHR', 'qs', 'middle', on.chr ? ORG : null);
  h += P(`M570 ${y - 22}H600V${y}`, on.l2) + P(`M566 ${y + 22}H600V${y}`, on.chr, ORG) + P(`M600 ${y}H630`, on.l3);
  h += CT(638, y, s.L3) + T(648, y - 16, 'L3', 'qm', 'middle', s.L3 ? YEL : null);
  h += P(`M666 ${y}H760`, on.l3 || m.fc > 50);
  // FC
  const fr = Math.min(1, m.fc / 1500);
  h += `<path d="M700 ${y}V${y + 22}M688 ${y + 22}H712M688 ${y + 30}H712M700 ${y + 30}V${y + 60}" stroke="${INK}" stroke-width="2"/><rect x="718" y="${y + 6}" width="10" height="50" fill="none" stroke="${LINE}"/><rect x="718" y="${y + 56 - 50 * fr}" width="10" height="${50 * fr}" fill="${YEL}" opacity="0.8"/>` + T(734, y + 70, `FC ${f0(m.fc)}V`, 'qm', 'start', fr > 0.9 ? YEL : null);
  // INV · IM
  h += `<rect x="760" y="${y - 26}" width="90" height="52" rx="5" fill="${s.INV ? 'rgba(255,207,90,0.12)' : '#0d1114'}" stroke="${s.INV ? YEL : INK}" stroke-width="1.8"/>` + T(805, y + 5, s.INV ? '인버터 ON' : '인버터', 'qs', 'middle', s.INV ? YEL : null);
  h += P(`M850 ${y}H900`, s.INV && s.nt > 0, GRN);
  const ang = (m.v * 40 * m.t) % 360;
  h += `<circle cx="930" cy="${y}" r="28" fill="#0d1114" stroke="${s.INV && s.nt > 0 ? GRN : INK}" stroke-width="2"/><g transform="rotate(${ang} 930 ${y})"><path d="M930 ${y - 20}V${y + 20}M910 ${y}H950" stroke="${INK}" stroke-width="2"/></g>` + T(930, y + 48, '유도전동기 IM', 'qs', 'middle');
  h += `<path d="M700 ${y + 60}H900" stroke="${LINE}" stroke-width="1.4" stroke-dasharray="4 4"/>` + T(830, y + 74, '레일 (귀선)', 'qs', 'middle');
  // 계기
  h += T(1000, 50, `속도 ${f0(m.v)} km/h`, 'q1', 'start', m.v > 1 ? GRN : null) + T(1000, 78, `CHR 충전 전류 ${m.ichr > 1 ? '흐름' : '-'}`, 'q3', 'start', m.ichr > 1 ? ORG : null);
  h += T(1000, 104, `전후진 ${({ off: '차단', n: '중립', f: '전진', r: '후진' })[s.mc]} · 동력핸들 ${s.nt ? s.nt + '단' : 'OFF'} · 출입문 ${m.inp.door === 'cl' ? '닫힘' : '열림'}${m.inp.dirs ? ' (DIRS)' : ''}`, 'q3', 'start');
  h += T(1000, 130, 'M차도 같은 순서로 (M′차 팬터그래프의 전기를 받음)', 'q3', 'start', '#8a939b');
  const rg = !s.INV ? '' : m.v < 25 ? '저속: 정 토크 제어 (주파수 · 전압 같이 ↑)' : m.v < 60 ? '중속: 정 출력 제어 (주파수 · 슬립주파수 같이 ↑)' : '고속: 특성 제어 (주파수만 최대로)';
  h += T(1000, 156, rg, 'q3', 'start', GRN);
  h += `<path d="M10 208H1590" stroke="#2a3036" stroke-width="1"/>`;
  return h;
}
const SEQ = [[1, '팬터그래프 상승 · MCB 투입', ''], [2, 'L1 투입', ''], [3, 'SIV 기동', ''], [4, 'L3 투입', '동력 신호 0.3초 뒤'], [5, 'L2 투입', 'L3A 0.6초 뒤'], [6, '인버터 기동', 'L2A 0.1초 뒤'], [7, '유도전동기 동력 제어', '']];
function rightPanel(m) {
  const s = m.s; let h = '';
  const x0 = 1030;
  h += T(x0, 240, '기동 · 동력 제어 순서 (그림 3-47)', 'q2', 'start', '#e8ecef');
  SEQ.forEach(([k, t, n], i) => {
    const d = m.done[k], ok = d != null, y = 268 + i * 26;
    h += `<circle cx="${x0 + 10}" cy="${y - 5}" r="9" fill="${ok ? 'rgba(255,207,90,0.2)' : 'none'}" stroke="${ok ? YEL : LINE}" stroke-width="1.5"/>` + T(x0 + 10, y - 1, '①②③④⑤⑥⑦'[i], 'qs', 'middle', ok ? YEL : null) + T(x0 + 28, y, t, 'q2', 'start', ok ? '#e8ecef' : '#8a939b') + T(x0 + 280, y, n, 'q3', 'start');
  });
  // TCU 입력 · 출력 램프
  const LM = [['F', s.iF], ['R', s.iR], ['P', s.iP], ['NT', s.iNT], ['L1A', s.iL1A], ['L3A', s.iL3A], ['L2A', s.iL2A]], OU = [['L3R', s.tL3R], ['L2R', s.tL2R], ['인버터', s.INV]];
  h += `<rect x="${x0}" y="462" width="550" height="74" rx="6" fill="#0d1114" stroke="#3a4148"/>` + T(x0 + 12, 482, 'TCU 입력', 'q3', 'start') + T(x0 + 12, 522, 'TCU 출력', 'q3', 'start');
  LM.forEach(([k, v], i) => { h += `<rect x="${x0 + 90 + i * 64}" y="468" width="56" height="22" rx="4" fill="${v ? 'rgba(255,207,90,0.18)' : 'none'}" stroke="${v ? YEL : LINE}"/>` + T(x0 + 118 + i * 64, 484, k, 'qs', 'middle', v ? YEL : null); });
  OU.forEach(([k, v], i) => { h += `<rect x="${x0 + 90 + i * 90}" y="507" width="80" height="22" rx="4" fill="${v ? 'rgba(95,211,141,0.18)' : 'none'}" stroke="${v ? GRN : LINE}"/>` + T(x0 + 130 + i * 90, 523, k, 'qs', 'middle', v ? GRN : null); });
  h += T(x0 + 370, 523, `시간: 교재의 ${SLOW}배 느리게`, 'q3', 'start');
  return h;
}
function renderPC(S, me, dt) {
  const m = me.m, s = m.s; s0 = s;
  // 그림 고르기: 자동이면 최근 일이 일어난 그림을 3.5초 이상씩 보여 줌
  const pin = V(S, 'pcfig'); m.auto = pin === 'auto';
  if (!m.auto) { m.fig = +pin; m.figT = 9; }
  else {
    // 다음 그림: 움직이려고 기다리는 코일의 그림 먼저, 없으면 일이 일어난 그림. 지금 그림에서 연동기가 움직이는 중이면 기다림
    m.figT += dt;
    m.q = m.q.filter(f => f !== m.fig);
    const busy = COILS.some(k => FIGOF(k) === m.fig && m.p[k] > 0 && m.p[k] < 1);
    const nd = [...m.need].filter(([f]) => f !== m.fig).sort((a, b) => a[1] - b[1]);  // 가장 오래 기다린 코일의 그림부터
    const nf = nd.length ? nd[0][0] : m.q[0];
    if (nf != null && !busy && m.figT > DWELL && m.t - m.lastMove > IDLE) { m.fig = nf; m.figT = 0; m.lastMove = m.t; m.q = m.q.filter(f => f !== nf); }
    m.wait = nf != null;
  }
  s.__p = m.p; s.__bl = 0.6 + 0.4 * Math.cos(performance.now() / 1000 * Math.PI * 2 / 0.9);
  const recent = Object.entries(m.hist).filter(([, t]) => m.t - t < 2.2).map(([k]) => k);
  const hl = recent.flatMap(k => ({ L1: ['L1', 'L1C', 'L1T2'], L1RR: ['L1RR', 'L1A'], L3: ['L3', 'L3c', 'L3b'], L2: ['L2', 'L2c'], tL3R: ['tL3R', 'L3R'], tL2R: ['tL2R', 'L2R'], F: ['MS4', 'F'], R: ['MS5', 'R'], P: ['PS2', 'P', 'DIRS'], L1T: ['L1T', 'L1T2', 'L1T3'], RSR: ['RSR'], COR1: ['COR1', 'COR1m'], SIV: ['SIVST', 'L1RR'], SqHR: ['SqHR'], L1R: ['L1R', 'L1Rm'] })[k] || [k]);
  NETS[44] = null; // 동력핸들 단 표시가 바뀌므로 다시 만듦
  const N = netOf(m.fig);
  $('pcTop').innerHTML = topStrip(m);
  $('pcFig').innerHTML = `<rect x="10" y="222" width="1000" height="510" rx="8" fill="#0a0d10" stroke="#3a4148"/>` + T(30, 250, FIGT[m.fig], 'q1', 'start', '#e8ecef') + T(990, 250, pin === 'auto' ? (m.wait ? '다음 그림 준비 중…' : '동작 순서대로 자동으로 바뀜') : '고정해서 보는 중', 'q3', 'end') + `<g transform="translate(30 290)" opacity="${Math.min(1, 0.15 + m.figT / 0.8)}">${drawNet(N, s, hl)}</g>` + `<path d="M20 652H1000" stroke="#2a3036"/>` + T(30, 672, '지금 일어나는 일', 'q3', 'start') + m.logs.slice(-3).map(([t, x], i, L) => `<foreignObject x="30" y="${676 + i * 18}" width="960" height="20"><div xmlns="http://www.w3.org/1999/xhtml" style="font:13px var(--kr);color:${i === L.length - 1 ? '#ffcf5a' : '#8a939b'};white-space:nowrap;overflow:hidden">${f1(t)}초 · ${x}</div></foreignObject>`).join('');
  $('pcRight').innerHTML = rightPanel(m);
}
Object.assign(window.OVCTL, {
  pcsc: { label: '장면', def: 'boot', rebuild: true, opts: [['boot', '① 기동 (MCB → L1 → SIV)'], ['dir', '② 전 · 후진'], ['pow', '③ 동력 1단 (L3 → L2 → 인버터)'], ['run', '④ 4단 가속'], ['off', '⑤ 동력핸들 OFF'], ['door', '⑥ 출입문 연동 · DIRS'], ['trip', '⑦ L1 사고 차단 · 복귀'], ['vcos', '⑧ VCOS 고장 차 차단']] },
  pcmc: { label: '전후진 핸들', def: 'x', opts: [['off', '차단'], ['n', '중립'], ['f', '전진'], ['r', '후진']], live: v => { const m = SC.pc33.m; if (!m) return true; if (m.inp.nt > 0 && v !== m.inp.mc) { m.logs.push([m.t, '동력핸들이 0일 때만 운전 방향을 바꿀 수 있어요 (주간제어기 취급)']); return true; } m.inp.mc = v; return true; } },
  pcnt: { label: '동력핸들', def: 'x', opts: [['0', 'OFF'], ['1', '1단'], ['2', '2단'], ['3', '3단'], ['4', '4단']], live: v => { const m = SC.pc33.m; if (!m) return true; if (+v > 0 && !(m.inp.mc === 'f' || m.inp.mc === 'r')) { m.logs.push([m.t, '전후진 핸들이 전진 · 후진일 때만 동력 1~4단을 쓸 수 있어요']); return true; } m.inp.nt = +v; return true; } },
  pcdoor: { label: '출입문', def: 'x', opts: [['cl', '모두 닫힘'], ['op', '1개 열림'], ['dirs', 'DIRS 취급'], ['nodirs', 'DIRS 복귀']], live: v => { const m = SC.pc33.m; if (!m) return true; if (v === 'dirs') m.inp.dirs = true; else if (v === 'nodirs') m.inp.dirs = false; else m.inp.door = v; return true; } },
  pcev: { label: '상황', def: 'x', opts: [['trip', 'L1 과전류'], ['rs', 'MCBOS · RS'], ['mcb', 'MCBCS 투입'], ['vcos', 'VCOS'], ['vrs', 'VRS']], live: v => { const m = SC.pc33.m; if (!m) return true; const I = m.inp; if (v === 'trip') { I.trip = true; m.logs.push([m.t, '직류 1,600A 넘는 <b>과전류</b>']); } if (v === 'rs') { I.rs = 1.6; } if (v === 'mcb') I.mcb = true; if (v === 'vcos') I.vcos = true; if (v === 'vrs') I.vcos = false; return true; } },
  pcfig: { label: '회로', def: 'auto', opts: [['auto', '자동'], ['39', '3-39'], ['40', '3-40'], ['41', '3-41'], ['42', '3-42'], ['43', '3-43'], ['44', '3-44'], ['45', '3-45'], ['46', '3-46']], live: () => false },
  pcgo: { label: '다시', def: 'x', opts: [['go', '▶ 이 장면 처음부터']], live: () => { SC.pc33.reset = 1; return false; } },
});
SC.pc33 = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'pcsc'),
  build: S => { resetPC(S); return `<g id="pcroot"><g id="pcTop"></g><g id="pcFig"></g><g id="pcRight"></g></g>`; },
  tick: (dt, S) => { const me = SC.pc33; if (!$('pcroot')) return; if (me.reset) resetPC(S); pcStep(me.m, Math.min(dt, 0.1)); renderPC(S, me, Math.min(dt, 0.1)); },
};
const PC = (sc, cap, dur, ex = {}) => ({ set: { pcsc: sc, pcfig: 'auto', ...ex }, cap, dur, at: [1300, 772] });
TOPICS.push({
  id: 'pc3331', tab: 'ch3', ic: 'PWR', name: '동력 제어회로 — 직류 구간 기동 · 동력 제어 (3.3.3 · 3.3.3.1, 그림 3-38 ~ 3-47)', scene: 'pc33', pins: [], no3d: true,
  get ctl() { return ['ov_pcsc', 'ov_pcmc', 'ov_pcnt', 'ov_pcdoor', 'ov_pcev', 'ov_pcfig', 'ov_pcgo']; },
  steps: [
    PC('boot', '<b>3.3.3 동력 제어</b>: 주간제어기 신호로 TCU가 제어. <b>직류 구간</b> 주 전력 = 전차선 → 팬터그래프 → MCB → 교직절환기 → <b>L1 · L2 · L3</b> → 인버터 → 유도전동기. 먼저 <b>기동</b>: MCB 투입 → L1R → L1 → SIV (그림 3-39 ~ 3-42).', 22000),
    PC('dir', '<b>전 · 후진 핸들</b> 전진(F)/후진(R): 103 → MCN → HCR3(a) → 전후진제어기 → <b>2선</b> → MS4 → <b>4선</b>(전진) 또는 MS5 → <b>5선</b>(후진) → TCU F/R = 운전 방향 (그림 3-43).', 9000),
    PC('pow', '<b>동력핸들 1~4단</b> → PS2 · PS6 · PS7 → <b>11선</b>(동력 운전 신호 P) · 34 · 35선(인코더 신호). 0.3초 뒤 <b>L3</b> → CHR로 FC 충전 → 0.6초 뒤 <b>L2</b> → 0.1초 뒤 <b>인버터 기동</b> (그림 3-44 ~ 3-46). 화면은 10배 느리게.', 30000),
    PC('run', '<b>4단</b>: TCU가 인코더 출력 · 속도 · 하중(응하중)에 맞는 인장력이 되게 인버터 출력 전압 · 전류 · 주파수를 정함. 저속 <b>정 토크</b> → 중속 <b>정 출력</b> → 고속 <b>특성 제어</b>.', 20000),
    PC('off', '<b>동력핸들 OFF</b>: 11선 무가압 → TCU가 <b>L2 먼저</b> 끊고 CHR로 약하게 흐르는 동안 <b>L3</b>이 완전히 끊음(충격 완화) + 인버터 소자 OFF → 무동력 운전.', 16000),
    PC('door', '<b>출입문 연동</b>: 출입문이 다 닫혀야 DIR1(a)가 붙어 11선이 감. 문 고장이면 <b>DIRS</b>(출입문 비연동스위치)로 DIR1 없이 동력 회로 구성.', 30000),
    PC('trip', '<b>L1 사고 차단</b>: 직류 1,600A 초과 · 소자 소손 → L1(T) 트립 → L1 주 접촉부 차단, L1 전자코일은 RSR(b) · L1(T)(a)로 여자 유지 → <b>MCBOS · RS</b>로 RSR 여자 → 코일 무여자 → 기구 복귀 → MCB 재투입.', 55000),
    PC('vcos', '<b>VCOS</b>(차량차단스위치) → <b>COR1</b> 여자 → COR1(b)가 L1R · SqHR 회로를 끊어 그 차의 견인 회로 개방. <b>VRS</b>로 복귀.', 62000),
  ],
});
TABLES.pc3331 = [{ title: '표 3-6 견인 장치의 작동 (◯ 투입 · Gate 제어, × 개방 · Gate OFF, △ FC 충전 때까지 접촉 후 개방)', head: ['차', '구간', '상태', 'L1', 'L2', 'L3', 'AK', 'K', '컨버터', '인버터'], rows: [
  ['M′차', '교류', 'P/B', '×', '◯', '◯', '△', '◯', '◯', '◯'], ['M′차', '교류', 'OFF', '×', '◯', '◯', '△', '◯', '◯', '×'],
  ['M′차', '직류', 'P/B', '◯', '◯', '◯', '×', '×', '×', '◯'], ['M′차', '직류', 'OFF', '◯', '×', '×', '×', '×', '×', '×'],
  ['M차', '교류', 'P/B', '×', '×', '×', '△', '◯', '◯', '◯'], ['M차', '교류', 'OFF', '×', '×', '×', '△', '◯', '◯', '×'],
  ['M차', '직류', 'P/B', '◯', '◯', '◯', '×', '×', '×', '◯'], ['M차', '직류', 'OFF', '◯', '×', '×', '×', '×', '×', '×'],
] }, { title: '직류 구간 기동 · 동력 제어 순서 (그림 3-47)', head: ['순서', '작용', '조건'], rows: [
  ['①', '팬터그래프 상승 · MCB 투입', ''], ['②', 'L1 투입', 'L1R 여자 → L1 여자 (L1R(a) · L3(b))'], ['③', 'SIV 기동', 'L1RR(a) → 114b → SIV 기동 신호'],
  ['④', 'L3 투입', '동력 운전 신호(11선) 받고 0.3초 뒤'], ['⑤', 'L2 투입', 'L3 투입 신호(L3A) 받고 0.6초 뒤'], ['⑥', '인버터 기동', 'L2 투입 신호(L2A) 받고 0.1초 뒤 (L1A ~ L3A 모두)'], ['⑦', '유도전동기 동력 제어', '저속 정 토크 · 중속 정 출력 · 고속 특성 제어'],
] }];
// 3장 차례: … VVVF(3.2.2.2) → OVCRf · DCHRe(3.2.2.3 · 4) → FL(3.2.3) → 차단기(3.2.4) → 제어기기(3.3.1 · 3.3.2) → TCU(3.3.2.3) → 동력 제어회로(3.3.3)
(() => { const ids = ['vvvf', 'ovc323', 'fl323', 'lb324', 'cc332', 'tcu332', 'pc3331'], ts = ids.map(id => TOPICS.find(t => t.id === id)).filter(Boolean); const first = Math.min(...ts.map(t => TOPICS.indexOf(t))); ts.forEach(t => TOPICS.splice(TOPICS.indexOf(t), 1)); TOPICS.splice(first, 0, ...ts); })();
})();
