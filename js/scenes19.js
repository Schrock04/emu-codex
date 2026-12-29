/* =========================================================
   EMU CODEX 장면 19 — 2장 2.5.3 교-직 절환 · 2.5.4 절연구간 및 ATC/ATS 절환구간 예고방송
   · ck83  : 위 띠 = 열차가 [진입 전 | 교-직 절연구간 66m | 통과 후]를 지나감,
             아래 = 고른 M′차의 PT 회로 · MCB 투입 회로(그림 2-84 · 2-85) · MCB 차단 회로(그림 2-86 · 2-90)
   · ck101 : 그림 2-101 ATC/ATS 절환 회로 (절연구간 예고 방송 · ATS 절환 방송 · ATC 절환 방송)
   사용자 요청 2026-12-29: 운전 취급은 빼고 간단히, 진입 전 · 진입 중 · 통과 후 회로 동작을 보여 줄 것.
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#4b535b', LINE = '#7d868e', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', ORG = '#ff8a5a', PUR = '#b08cff';
const V = (S, k) => S[k] || OVCTL[k].def;
const f1 = x => (+x).toFixed(1);
const T = (x, y, s, c = 'xc2', a = 'start', fill, ex = '') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''} ${ex}>${s}</text>`;
const st = document.createElement('style');
st.textContent = '.xc1{font-size:17px;fill:#e8ecef;font-family:var(--kr);font-weight:500}.xc2{font-size:13.5px;fill:#d8dde2;font-family:var(--kr)}.xc3{font-size:12px;fill:#aab3ba;font-family:var(--kr)}.xcm{font-size:11px;fill:#d8dde2;font-family:var(--mono)}.xcs{font-size:9.5px;fill:#c3cad0;font-family:var(--mono)}.xlv{stroke-dasharray:9 5;animation:xlv .7s linear infinite}@keyframes xlv{to{stroke-dashoffset:-14}}.xhl{animation:xhl 1.2s ease-in-out infinite}@keyframes xhl{50%{stroke-opacity:.35}}';
document.head.appendChild(st);

const DISP = { ADCgA: 'ADCg(AC)', ADCgD: 'ADCg(DC)', MCBC: 'MCB-C', MCBTa: 'MCB-T', MCBTd: 'MCB-T' };
/* ---------- 사다리 회로 그리기 (접점 상태 → 통전) ----------
   항목: 'a:X' a접점, 'b:X' b접점, 'n:X' 회로차단기(늘 붙음), 'p:X' 기기 상자(늘 통함), 'k:X:Y' 조건 접점(이름 X, 상태 키 Y),
         'c:X' 코일, 'z:X' 버저, 'ads' ADS 절환 스위치 */
function rungsSvg(R, s, o) {
  // o = {x0, x1, y0, dy, sp}
  let h = '', y = o.y0; const ys = [];
  const closed = it => { const [t, n, key] = it.split(':'); if (t === 'a') return !!s[n]; if (t === 'b') return !s[n]; if (t === 'k') return !!s[key]; return true; };
  const live = (r, upto) => { if (!s[r.src || '103']) return false; for (let i = 0; i < upto; i++) if (!closed(r.it[i])) return false; return true; };
  R.forEach((r, ri) => {
    ys[ri] = y; const n = r.it.length, X = i => o.x0 + 46 + i * o.sp;
    const isEnd = it => /^(c|z):/.test(it);
    // 합류 줄: 위 줄의 j번째 항목 앞에서 만남
    const nx = R[ri + 1];
    const L = i => live(r, i) || (!!nx && nx.join != null && i >= nx.join && live(nx, nx.it.length) && r.it.slice(nx.join, i).every(closed));
    let px = o.x0;
    h += T(o.x0 - 6, y + 4, r.lab || '', 'xcm', 'end', s[r.src || '103'] ? YEL : DIM);
    for (let i = 0; i < n; i++) {
      const it = r.it[i], x = r.xs ? r.xs[i] : X(i), [t, nm] = it.split(':'), lv = L(i);
      const seg = (a, b) => `<path d="M${a} ${y}H${b}" stroke="${lv ? YEL : LINE}" stroke-width="${lv ? 2.4 : 1.6}"${lv ? ' class="xlv"' : ''}/>`;
      const key = t === 'k' ? it.split(':')[1] : t === 'ads' ? 'ADS' : nm;
      if (o.hl && o.hl.includes(key)) h += `<rect x="${x - 26}" y="${y - 30}" width="52" height="${t === 'ads' ? 64 : 44}" rx="7" fill="${BLU}" fill-opacity="0.12" stroke="${BLU}" stroke-width="1.6" class="xhl"/>`;
      if (r.join != null && i === n) break;
      h += seg(px, x - 14);
      if (t === 'a' || t === 'b' || t === 'k') {
        const c = closed(it), col = c ? (lv ? YEL : INK) : '#8a939b';
        h += `<circle cx="${x - 9}" cy="${y}" r="3" fill="none" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + 9}" cy="${y}" r="3" fill="none" stroke="${INK}" stroke-width="1.3"/>` + `<path d="M${x - 14} ${y}H${x - 12}M${x + 12} ${y}H${x + 14}" stroke="${lv ? YEL : LINE}" stroke-width="1.6"/>`;
        const by = t === 'b' ? (c ? y + 3 : y + 9) : (c ? y - 3 : y - 9);
        h += `<path d="M${x - 13} ${by}H${x + 13}" stroke="${col}" stroke-width="2.6"/>`;
        h += T(x, y - 14, nm + (t === 'b' ? '(b)' : ''), o.big ? 'xcm' : 'xcs', 'middle', c ? '#e8ecef' : '#8a939b');
      } else if (t === 'n') {
        h += `<path d="M${x - 14} ${y}H${x - 9}M${x + 9} ${y}H${x + 14}" stroke="${lv ? YEL : LINE}" stroke-width="1.6"/><path d="M${x - 9} ${y}A9 9 0 0 1 ${x + 9} ${y}" fill="none" stroke="${lv ? YEL : INK}" stroke-width="1.6"/>` + T(x, y - 14, nm, o.big ? 'xcm' : 'xcs', 'middle');
      } else if (t === 'p') {
        const w = Math.max(28, nm.length * 6.5 + 8);
        h += `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="3" fill="#0d1114" stroke="${lv ? YEL : INK}" stroke-width="1.3"/>` + T(x, y + 4, nm, 'xcs', 'middle');
        if (w > 28) h += `<path d="M${x - 14} ${y}H${x - w / 2}M${x + w / 2} ${y}H${x + 14}" stroke="${lv ? YEL : LINE}" stroke-width="1.6"/>`;
      } else if (t === 'c') {
        const on = !!s[nm], d = `M${x - 14} ${y} q3.5 -9 7 0 q3.5 9 7 0 q3.5 -9 7 0 q3.5 9 7 0`;
        h += `<path d="${d}" fill="none" stroke="${on ? YEL : INK}" stroke-width="${on ? 2.6 : 1.6}"/>` + T(x, y - 14, DISP[nm] || nm, o.big ? 'xcm' : 'xcs', 'middle', on ? YEL : null) + (r.note ? T(x + 22, y + 4, r.note, 'xc3', 'start', on ? YEL : null) : '');
      } else if (t === 'z') {
        const on = !!s[nm]; h += `<circle cx="${x}" cy="${y}" r="13" fill="#0d1114" stroke="${on ? YEL : INK}" stroke-width="${on ? 2.4 : 1.4}"/>` + T(x, y + 4, 'BZ', 'xcs', 'middle', on ? YEL : null);
        if (on) h += `<circle class="xbz" cx="${x}" cy="${y}" r="18" fill="none" stroke="${YEL}" stroke-width="1.2"/>`;
        h += T(x + 24, y + 5, r.note || '', 'xc2', 'start', on ? YEL : '#8a939b');
      } else if (t === 'ads') {
        const ac = s.ADS === 'AC';
        h += `<circle cx="${x - 10}" cy="${y}" r="3.5" fill="${INK}"/><path d="M${x - 10} ${y}L${x + 14} ${ac ? y - 16 : y + 16}" stroke="${lv ? YEL : INK}" stroke-width="2.6"/><circle cx="${x + 16}" cy="${y - 18}" r="3" fill="none" stroke="${INK}"/><circle cx="${x + 16}" cy="${y + 18}" r="3" fill="none" stroke="${INK}"/>`;
        h += `<path d="M${x + 19} ${y - 18}H${o.x1}M${x + 19} ${y + 18}H${o.x1}" stroke="${LINE}" stroke-width="1.6"/><path d="M${x + 19} ${ac ? y - 18 : y + 18}H${o.x1}" stroke="${lv ? YEL : LINE}" stroke-width="2.4"${lv ? ' class="xlv"' : ''}/>`;
        h += T(x + 30, y - 22, 'AC → 7선', 'xcs', 'start', ac && lv ? YEL : null) + T(x + 30, y + 32, 'DC → 8선', 'xcs', 'start', !ac && lv ? YEL : null) + T(x - 10, y - 14, 'ADS', 'xcs', 'middle');
        px = null; break;
      }
      px = x + 14;
    }
    if (px != null) {
      const last = r.it[n - 1], all = live(r, n);
      if (r.join != null) {
        // 위 줄 j번째 앞에서 합류
        const jx = (R[ri - 1].xs ? R[ri - 1].xs[r.join] : X(r.join)) - 26;
        h += `<path d="M${px} ${y}H${jx}V${ys[ri - 1]}" fill="none" stroke="${all ? YEL : LINE}" stroke-width="${all ? 2.4 : 1.6}"${all ? ' class="xlv"' : ''}/><circle cx="${jx}" cy="${ys[ri - 1]}" r="3" fill="${INK}"/>`;
      } else if (r.note && /^c:/.test(last)) {
      } else if (!/^(z):/.test(last)) {
        h += `<path d="M${px} ${y}H${o.x1}" stroke="${s[last.split(':')[1]] ? YEL : LINE}" stroke-width="1.6"/>`;
      } else h += `<path d="M${(r.xs ? r.xs[n - 1] : X(n - 1)) + 13} ${y}H${o.x1}" stroke="${LINE}" stroke-width="1.4" opacity="0.5"/>`;
    }
    y += r.gap || o.dy;
  });
  return h;
}

/* =========================================================
   ck83 — 교-직 절환
   열차가 지점(ADS 전환 · 절연구간 진입 · 새 구간 진입)에 닿으면 잠깐 멈추고,
   그때 쓰이는 교재 회로를 하나씩 크게 띄워 연동 순서대로 보여 줌 (사용자 요청 2026-12-29 2차).
   ========================================================= */
Object.assign(window.OVCTL, {
  kxdir: { label: '절환 방향', def: 'ad', rebuild: true, opts: [['ad', '직류 절환 (AC → DC)'], ['da', '교류 절환 (DC → AC)']] },
  kxph: { label: '구간', def: 'all', rebuild: true, opts: [['pre', '① 진입 전'], ['in', '② 절연구간 진입 중'], ['post', '③ 통과 후'], ['all', '처음부터 끝까지']] },
  kxads: { label: 'ADS', def: 'ok', rebuild: true, opts: [['ok', 'ADS 전환함'], ['no', 'ADS 전환 안 함 (모진 보호)']] },
  kxgo: { label: '다시', def: 'x', opts: [['go', '▶ 이 구간 다시']], live: () => { SC.xc83.reset = 1; return false; } },
});
const NZ0 = 700, NZ1 = 865;                        // 절연구간 66m (열차 200m = 500px 기준)
const CARS = ['TC', 'M', "M′", 'T', "M′", 'T1', 'T', 'M', "M′", 'TC'];   // 맨 앞부터
const MP = [2, 4, 8], CW = 50, NUM = ['①', '②', '③'], F0 = 250, FEND = 1420, SPD = 46;
const panX = (f, i) => f - MP[i] * CW - CW / 2;
const fIn = i => NZ0 + MP[i] * CW + CW / 2, fOut = i => NZ1 + MP[i] * CW + CW / 2;

function initCar(src) {
  const ac = src === 'AC';
  return { line: src, ACVR: ac, DCVR: !ac, ACVRTR: ac, DCVRTR: !ac, ADCg: src, ADAR1: ac, ADDR1: !ac, MCBR1: true, MCBR2: true, MCB: true, MCBC: false, MCBT: false, L1R: !ac, L1: !ac, tm: {} };
}
// 한 M′차 계전기 동작. al(k) = 지금 그 동작이 허용되는지 (회로 화면 차례)
function stepCar(c, g, dt, log, i, al) {
  const tm = c.tm, nm = `M′${NUM[i]}`;
  const hold = (k, want, d, gk) => { if (c[k] === want || !al(gk)) { tm[k] = 0; return false; } tm[k] = (tm[k] || 0) + dt; if (tm[k] >= d) { c[k] = want; tm[k] = 0; return true; } return false; };
  c.ACVR = c.line === 'AC'; c.DCVR = c.line === 'DC';
  if (hold('ACVRTR', c.ACVR, 1.2, 'vrtr')) log(`${nm} ACVR ${c.ACVR ? '여자' : '무여자'} → ACVRTR ${c.ACVRTR ? '여자' : '무여자'}`);
  if (hold('DCVRTR', c.DCVR, 1.2, 'vrtr')) log(`${nm} DCVR ${c.DCVR ? '여자' : '무여자'} → DCVRTR ${c.DCVRTR ? '여자' : '무여자'}`);
  const w7 = g.ADS === 'AC', w8 = !w7;
  if (hold('ADCg', c.MCB ? c.ADCg : (w7 ? 'AC' : 'DC'), 1.5, 'adcg')) log(`${nm} ADCg ${c.ADCg} 측 절환 → ${c.ADCg === 'AC' ? 'ADAR1 · 2' : 'ADDR1 · 2'} 여자`);
  c.ADAR1 = w7 && c.ADCg === 'AC'; c.ADDR1 = w8 && c.ADCg === 'DC';
  const r1 = (w7 && c.ADAR1 && c.ACVRTR && !c.DCVRTR) || (w8 && c.ADDR1 && !c.ACVRTR && c.DCVRTR);
  if (hold('MCBR1', r1, 1.0, 'r1')) log(`${nm} MCBR1 ${c.MCBR1 ? '여자' : '무여자'}`);
  c.MCBC = c.MCBR1 && !c.MCBR2 && !c.MCB;
  if (c.MCBC && hold('MCB', true, 1.6, 'close')) log(`${nm} MCB-C 여자 → MCB 투입`);
  if (hold('MCBR2', (c.ADAR1 || c.ADDR1) && c.MCB && c.MCBR1, 0.5, c.MCBR1 ? 'close' : 'r1')) log(`${nm} MCBR2 ${c.MCBR2 ? '여자 → MCB-C 무여자' : '무여자'}`);
  c.MCBC = c.MCBR1 && !c.MCBR2 && !c.MCB;
  const l1 = w8 && c.ADDR1 && c.MCBR1 && c.MCBR2;
  if (hold('L1R', l1, 1.2, l1 ? 'l1' : 'trip')) log(`${nm} L1 ${c.L1R ? '투입' : '차단 (부하 차단)'}`);
  c.L1 = c.L1R;
  c.MCBT = c.MCB && !c.MCBR1 && ((c.ADCg === 'AC' && !c.DCVR) || (c.ADCg === 'DC' && !c.L1));
  if (c.MCBT && hold('MCB', false, 1.6, 'trip')) log(`${nm} MCB-T 여자 → MCB 차단`);
}

/* ---------- 회로 화면 (교재 그림) ---------- */
const FIGR = {
  ads: [{ lab: 'TC 103', it: ['n:MCN', 'a:MCBHR', 'p:EPanDS', 'ads'], gap: 74 },
    { lab: '7a', src: 'W7', it: ['n:MCBN1', 'a:ADAR1', 'a:ACVRTR', 'b:DCVRTR', 'p:PanPS1·2', 'b:UCORR', 'b:MTAR', 'c:MCBR1'] },
    { lab: '8a', src: 'W8', it: ['n:MCBN2', 'a:ADDR1', 'b:ACVRTR', 'a:DCVRTR'], join: 4, gap: 64 },
    { lab: '7a/8a', src: 'W78', it: ['k:ADAR1/ADDR1:AR', 'a:MCB', 'c:MCBR2'] }],
  r1: [{ lab: '7a', src: 'W7', it: ['n:MCBN1', 'a:ADAR1', 'a:ACVRTR', 'b:DCVRTR', 'p:PanPS1·2', 'b:UCORR', 'b:MTAR', 'c:MCBR1'] },
    { lab: '8a', src: 'W8', it: ['n:MCBN2', 'a:ADDR1', 'b:ACVRTR', 'a:DCVRTR'], join: 4 }],
  trA: [{ lab: '103', it: ['n:MCBN1', 'b:DCVR', 'k:ADCg(AC):gA', 'b:MCBR1', 'c:MCBTa', 'a:MCB'] }],
  trD: [{ lab: '8a', src: 'W8', it: ['n:ADDN', 'a:ADDR1', 'a:MCBR1', 'a:MCBR2', 'p:COR1', 'c:L1R'], note: 'L1 (M차 · M′차)', gap: 80 },
    { lab: '103', it: ['n:MCBN2', 'k:ADCg(DC):gD', 'k:L1(C):L1C', 'b:MCBR1', 'c:MCBTd', 'a:MCB'] }],
  adcg: [{ lab: '7a', src: 'W7', it: ['b:MCB', 'c:ADCgA'], note: 'ADCg AC 측으로' },
    { lab: '8a', src: 'W8', it: ['b:MCB', 'c:ADCgD'], note: 'ADCg DC 측으로', gap: 66 },
    { lab: '7a', src: 'W7', it: ['k:ADCg(AC):gA', 'c:ADAR1'], note: 'ADAR1 · ADAR2' },
    { lab: '8a', src: 'W8', it: ['k:ADCg(DC):gD', 'c:ADDR1'], note: 'ADDR1 · ADDR2' }],
  pt: [{ lab: 'Pan', src: 'PAN', it: ['p:PT', 'p:정류', 'c:ACVR'], note: '전차선 AC 25kV일 때' },
    { lab: 'Pan', src: 'PAN', it: ['p:DCVRRe', 'c:DCVR'], note: '전차선 DC 1,500V일 때', gap: 70 },
    { lab: '103', it: ['a:ACVR', 'c:ACVRTR'], note: '시한 계전기' },
    { lab: '103', it: ['a:DCVR', 'c:DCVRTR'], note: '시한 계전기' }],
  on: [{ lab: '7a', src: 'W7', it: ['n:MCBN1', 'a:ADAR1', 'a:ACVRTR', 'b:DCVRTR', 'p:PanPS1·2', 'b:UCORR', 'b:MTAR', 'c:MCBR1'] },
    { lab: '8a', src: 'W8', it: ['n:MCBN2', 'a:ADDR1', 'b:ACVRTR', 'a:DCVRTR'], join: 4, gap: 64 },
    { lab: '103', it: ['a:MCBR1', 'b:MCBR2', 'c:MCBC'], note: 'MCB-C (투입 코일)' },
    { lab: '7a/8a', src: 'W78', it: ['k:ADAR1/ADDR1:AR', 'a:MCB', 'c:MCBR2'] }],
};
FIGR.l1 = [FIGR.trD[0]];
const CHIP = { ads: '2-84 ADS 절환', r1: '2-85 MCBR1 회로', trA: '2-86 MCB 일제 차단', trD: '2-90 L1 · 일제 차단', adcg: '2-87 ADCg 절환', pt: 'PT · 전압 계전기', on: 'MCB 자동 투입', l1: 'L1 투입', seq: '순차 투입 상황' };
const FIGT = { ads: '그림 2-84 ADS 절환', r1: '그림 2-85 MCBR1 여자 회로', trA: '그림 2-86 MCB 일제 차단 (AC 측 차단 회로)', trD: '그림 2-90 L1 차단 → MCB 일제 차단 (DC 측)', adcg: '그림 2-87 ADCg 절환', pt: 'PT · 전압 계전기 (그림 2-88 특고압 회로)', on: 'MCB 자동 투입', l1: 'L1 투입', seq: '순차 투입 과정' };

// 사건(열차가 멈추는 지점)과 그때 띄우는 회로 화면들. gate = 이 화면에서 허용하는 동작
const Fr = (fig, gate, txt, hl = [], dur = 5) => ({ fig, gate, txt, hl, dur });
function events(dir, ads) {
  const ad = dir === 'ad', S = ad ? 'AC' : 'DC', D = ad ? 'DC' : 'AC', sv = S + 'VR', dv = D + 'VR', ALL = ['vrtr', 'r1', 'trip', 'adcg', 'close', 'l1'];
  const E = [];
  if (ads) E.push({ id: 'ADS', f: 520, car: 0, ads: true, frames: [
    Fr('ads', ['r1'], [`ADS를 ${S} → ${D}로 전환`, ad ? '→ 7선 차단 · 8선 가압' : '→ 8선 차단 · 7선 가압', '→ 전체 M′차 MCBR1 · MCBR2 무여자'], ['ADS', 'MCBR1', 'MCBR2']),
    Fr('r1', ['r1'], ad ? ['8선이 가압돼도 아직 AC 구간 (ACVR 여자)', '8선 – ADDN – MCBN2 – ADDR1 – ACVRTR(b)에서 막힘', '→ MCBR1은 여자 안 됨'] : ['7선이 가압돼도 아직 DC 구간 (DCVR 여자)', 'ADAR1 · DCVRTR(b)에서 막힘', '→ MCBR1은 여자 안 됨'], ad ? ['ACVRTR', 'ADDR1'] : ['ADAR1', 'DCVRTR']),
    ad ? Fr('trA', ['r1', 'trip'], ['MCBR1 무여자 → MCBR1(b) 붙음', '103 – MCBN1 – DCVR(b) – ADCg(AC) – MCBR1(b)', '– MCB-T – MCB(보조 접점) → MCB 일제 차단', '→ 운전실 MCB OFF등'], ['MCBR1', 'MCBTa', 'MCB'])
       : Fr('trD', ['r1', 'trip'], ['MCBR1 무여자 → L1 회로 끊겨 L1이 먼저 부하 차단', 'L1(C) 붙음 → 103 – MCBN2 – ADCg(DC 보조)', '– L1(C) – MCBR1(b) – MCB-T – MCB → MCB 일제 차단'], ['L1R', 'L1(C)', 'MCBTd', 'MCB'], 6),
    Fr('adcg', ['r1', 'trip', 'adcg'], ad ? ['8선 – ADDN – MCB(차단 보조 접점) – ADCg(DC 측)', '→ ADCg가 DC 측으로 절환', 'ADCg(DC 보조) – ADDR1 – ADDR2 여자'] : ['7선 – ADAN – MCB(차단 보조 접점) – ADCg(AC 측)', '→ ADCg가 AC 측으로 절환', 'ADCg(AC 보조) – ADAR1 – ADAR2 여자'], ad ? ['ADCgD', 'ADDR1'] : ['ADCgA', 'ADAR1'], 5.5)] });
  [0, 1, 2].forEach(i => {
    const first = i === 0, last = i === 2;
    // 절연구간 진입
    const nf = ads ? [Fr('pt', ['vrtr'], [`M′차${NUM[i]} Pan이 절연구간으로 → 전차선 전압 없음`, `${sv} 무여자 → ${sv}TR 무여자`, ads ? `(MCB는 이미 차단, ADCg는 ${D} 측)` : ''], [sv, sv + 'TR'], first ? 5 : 3.5)]
      : [Fr('pt', ['vrtr'], [`M′차${NUM[i]} 절연구간 진입 (ADS는 그대로 ${S})`, `${sv} 무여자 → ${sv}TR 무여자`], [sv, sv + 'TR'], first ? 5 : 3.5),
         ...(first ? [Fr('r1', ['vrtr', 'r1'], [`${ad ? '7a 줄의 ACVRTR(a)' : '8a 줄의 DCVRTR(a)'}가 떨어져`, '→ MCBR1 무여자'], ['MCBR1', sv + 'TR'])] : []),
         ad ? Fr('trA', ALL, ['MCBR1(b) → MCB-T 여자 → MCB 자동 차단', '(그림 2-96 모진 보호)'], ['MCBR1', 'MCBTa', 'MCB'], first ? 5 : 3.5)
            : Fr('trD', ALL, ['L1 차단 → MCB-T 여자 → MCB 자동 차단', '(모진 보호)'], ['L1R', 'MCBTd', 'MCB'], first ? 5.5 : 3.5)];
    E.push({ id: 'N' + i, f: fIn(i), car: i, frames: nf });
    // 새 구간 진입
    let df;
    if (!ads) df = first ? [Fr('pt', ['vrtr'], [`M′차① ${D} 구간 진입 → ${dv} 여자 → ${dv}TR 여자`], [dv, dv + 'TR']), Fr('r1', ALL, [`ADS가 아직 ${S} 위치 → ${ad ? '8선' : '7선'}이 없음`, '→ MCBR1 여자 못 함 → MCB 자동 투입 안 됨', `→ ADS를 ${D}로 돌려야 투입`], ['MCBR1'], 6)]
      : [Fr('pt', ALL, [`M′차${NUM[i]}도 ${D} 구간 → MCB는 차단 그대로`], [dv], 3)];
    else if (first) df = [
      Fr('pt', ['vrtr'], [`M′차① Pan이 ${D} 구간으로`, `${dv} 여자 → ${dv}TR 여자`], [dv, dv + 'TR']),
      Fr('r1', ['vrtr', 'r1'], ad ? ['8a – MCBN2 – ADDR1 – ACVRTR(b) – DCVRTR(a)', '– PanPS1 · 2 – UCORR – MTAR – MCBR1', '→ MCBR1 여자'] : ['7a – MCBN1 – ADAR1 – ACVRTR(a) – DCVRTR(b)', '– PanPS1 · 2 – UCORR – MTAR – MCBR1', '→ MCBR1 여자'], ['MCBR1', dv + 'TR']),
      Fr('on', ['vrtr', 'r1', 'close'], ['MCBR1(a) – MCBR2(b) → MCB-C 여자 → MCB 투입', 'MCB(a) → MCBR2 여자 → MCB-C 무여자', '(MCB-C는 투입 뒤 공기를 빼서 바로 차단할 수 있게)'], ['MCBC', 'MCB', 'MCBR2'], 6),
      ...(ad ? [Fr('l1', ALL, ['8 – ADDN – ADDR1 – MCBR1 – MCBR2 – COR1 – L1R', '→ M차 · M′차 L1 투입', '→ 직류회로에 전차선 DC 1,500V 공급'], ['L1R'])] : []),
      Fr('seq', ALL, [`그림 ${ad ? '2-89' : '2-92'}: 맨 앞 ${D} · 가운데 절연구간 · 맨 뒤 ${S}`, '운전실 표시등: AC등 · DC등 동시 점등, MCB 양 소등'], [], 5.5)];
    else df = [Fr('on', ALL, [`M′차${NUM[i]}도 ${D} 구간 → ${dv}TR → MCBR1 → MCB 투입 (같은 순서)`], ['MCB', 'MCBR1'], 4.5), ...(last ? [Fr('seq', ALL, ['맨 뒤 M′차까지 투입 → 순차 투입 완료', '운전실 MCB ON등 점등'], [], 5)] : [])];
    E.push({ id: 'D' + i, f: fOut(i), car: i, frames: df });
  });
  return E.sort((a, b) => a.f - b.f);
}
// 시뮬레이터 (DOM 없음): 같은 설정이면 늘 같은 결과 → 구간 시작으로 빨리 감기
function newSim(dir, ads) {
  const src = dir === 'ad' ? 'AC' : 'DC', dst = src === 'AC' ? 'DC' : 'AC';
  const m = { dir, ads, src, dst, t: 0, f: F0, cars: [0, 1, 2].map(() => initCar(src)), g: { ADS: src }, E: events(dir, ads), ei: 0, pause: null, logs: [], done: false };
  m.log = s => { m.logs.push([m.t, s]); if (m.logs.length > 40) m.logs.shift(); };
  return m;
}
function simStep(m, dt) {
  m.t += dt;
  if (m.pause) {
    const p = m.pause, ev = m.E[p.ei]; p.ft += dt;
    if (p.ft >= ev.frames[p.fi].dur) { p.ft = 0; p.fi++; if (p.fi >= ev.frames.length) { m.pause = null; m.ei = p.ei + 1; } }
  } else if (m.f < FEND) {
    const nx = m.E[m.ei]; m.f = Math.min(FEND, m.f + SPD * dt);
    if (nx && m.f >= nx.f) { m.f = nx.f; m.pause = { ei: m.ei, fi: 0, ft: 0 }; if (nx.ads) { m.g.ADS = m.dst; m.log(`ADS ${m.src} → ${m.dst} 전환`); } }
  } else m.done = true;
  const gates = m.pause ? new Set(m.E[m.pause.ei].frames.slice(0, m.pause.fi + 1).flatMap(f => f.gate)) : null;
  const al = k => !gates || gates.has(k);
  m.cars.forEach((c, i) => { const px = panX(m.f, i); c.line = px < NZ0 ? m.src : px <= NZ1 ? null : m.dst; stepCar(c, m.g, dt, m.log, i, al); });
}
// 구간 경계: pre = 처음 ~ 절연구간 진입 직전, in = ~ 맨 앞 M′차가 새 구간에 닿기 전, post = 그 뒤 끝까지
const atCP = (m, k) => k === 'pre' ? true : k === 'in' ? (!m.pause && m.f >= fIn(0) - 60) : k === 'post' ? (m.pause && m.E[m.pause.ei].id === 'D0') : m.done;
const NEXT = { pre: 'in', in: 'post', post: 'end', all: 'end' };
function ffTo(m, k) { let n = 0; while (!atCP(m, k) && n++ < 20000) simStep(m, 0.05); }
const PHT = {};
['ad', 'da'].forEach(d => [true, false].forEach(a => { const m = newSim(d, a), t = {}; ['in', 'post', 'end'].forEach(k => { ffTo(m, k); t[k] = m.t; }); t.pre = 0; PHT[d + (a ? 1 : 0)] = t; }));

function resetMT(S) {
  const me = SC.xc83, ph = V(S, 'kxph'), ads = V(S, 'kxads') === 'ok';
  me.m = newSim(V(S, 'kxdir'), ads); if (ph !== 'all') ffTo(me.m, ph);
  me.m.logs = me.m.logs.slice(-2); me.stopK = NEXT[ph]; me.sig = ''; me.reset = 0;
}
function buildMT(S) {
  const src = V(S, 'kxdir') === 'ad' ? 'AC' : 'DC', dst = src === 'AC' ? 'DC' : 'AC';
  const cs = k => k === 'AC' ? ORG : YEL, nm = k => k === 'AC' ? 'AC 25,000V' : 'DC 1,500V';
  let h = T(30, 30, `2.5.3 교-직 절환 — ${src === 'AC' ? '직류 절환 (AC → DC)' : '교류 절환 (DC → AC)'}${V(S, 'kxads') === 'ok' ? '' : ' · ADS 전환 안 함'}`, 'xc1');
  h += `<rect x="0" y="44" width="${NZ0}" height="122" fill="${cs(src)}" opacity="0.06"/><rect x="${NZ0}" y="44" width="${NZ1 - NZ0}" height="122" fill="#fff" opacity="0.05"/><rect x="${NZ1}" y="44" width="${1600 - NZ1}" height="122" fill="${cs(dst)}" opacity="0.06"/>`;
  h += `<path d="M0 62H${NZ0 - 6}" stroke="${cs(src)}" stroke-width="2.4"/><path d="M${NZ0 + 6} 62H${NZ1 - 6}" stroke="#8a939b" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M${NZ1 + 6} 62H1600" stroke="${cs(dst)}" stroke-width="2.4"/>`;
  [NZ0, NZ1].forEach(x => h += `<rect x="${x - 6}" y="57" width="12" height="10" rx="2" fill="#0d1114" stroke="${INK}"/>`);
  h += T(10, 56, nm(src), 'xcm', 'start', cs(src)) + T((NZ0 + NZ1) / 2, 56, '절연체 · 66m', 'xcm', 'middle', '#aab3ba') + T(1590, 56, nm(dst), 'xcm', 'end', cs(dst));
  [[380, '절연구간 예고'], [520, '타행'], [NZ0 - 14, '절연구간'], [1380, '전기동차 역행']].forEach(([x, s]) => h += `<path d="M${x} 150V88" stroke="${INK}" stroke-width="1" stroke-dasharray="2 3"/><rect x="${x - 36}" y="72" width="72" height="15" rx="2" fill="#141a1e" stroke="${INK}" stroke-width="1"/>` + T(x, 83, s, 'xcs', 'middle'));
  if (V(S, 'kxads') === 'ok') h += T(520, 100, '← ADS 전환', 'xcs', 'start', BLU);
  h += `<path d="M0 150H1600" stroke="#5b636b" stroke-width="2"/><g id="xcTrain"></g>`;
  h += T(NZ0 / 2, 184, '① 절연구간 진입 전', 'xc2', 'middle', '#c9d0d6') + T((NZ0 + NZ1) / 2, 184, '② 절연구간', 'xc2', 'middle', '#c9d0d6') + T((NZ1 + 1600) / 2, 184, '③ 통과 후', 'xc2', 'middle', '#c9d0d6');
  h += `<g id="xcLamps"></g>`;
  h += `<rect x="12" y="250" width="1150" height="448" rx="8" fill="none" stroke="#2a3036"/><rect x="1172" y="250" width="416" height="448" rx="8" fill="none" stroke="#2a3036"/>`;
  h += `<g id="xcCk"></g><g id="xcLog"></g>`;
  return h;
}
function ckState(c, g) {
  const w7 = g.ADS === 'AC';
  return Object.assign({}, c, {
    PAN: !!c.line, '103': true, W7: w7, W8: !w7, W78: true, MCBHR: true, gA: c.ADCg === 'AC', gD: c.ADCg === 'DC', L1C: !c.L1,
    ADCgA: w7 && !c.MCB, ADCgD: !w7 && !c.MCB, AR: c.ADAR1 || c.ADDR1, MCBTa: c.MCBT && c.ADCg === 'AC', MCBTd: c.MCBT && c.ADCg === 'DC', UCORR: false, MTAR: false, ADS: g.ADS,
  });
}
function renderMT(S, me) {
  const $ = id => document.getElementById(id); if (!$('xcCk')) return;
  const m = me.m, f = m.f, p = m.pause, ev = p ? m.E[p.ei] : null, fr = ev ? ev.frames[p.fi] : null, sel = ev ? ev.car : -1;
  let tr = '';
  CARS.forEach((n, k) => { const x1 = f - k * CW, x0 = x1 - CW + 4, mi = MP.indexOf(k), on = mi >= 0 && mi === sel;
    tr += `<rect x="${f1(x0)}" y="${k === 0 ? 106 : 104}" width="${CW - 4}" height="34" rx="${k === 0 ? 8 : 3}" fill="${on ? '#1f2a33' : '#151b20'}" stroke="${on ? BLU : '#8a939b'}" stroke-width="${on ? 2.4 : 1.2}"/>` + T(f1(x0 + (CW - 4) / 2), 126, n, 'xcs', 'middle');
    if (mi >= 0) { const c = m.cars[mi], px = x0 + (CW - 4) / 2, col = c.line === 'AC' ? ORG : c.line === 'DC' ? YEL : '#8a939b';
      tr += `<path d="M${f1(px - 12)} 104L${f1(px)} 64L${f1(px + 12)} 104" fill="none" stroke="${col}" stroke-width="2"/>` + T(f1(px), 100, NUM[mi], 'xcs', 'middle', BLU) + `<rect x="${f1(px - 20)}" y="142" width="40" height="13" rx="2" fill="${c.MCB ? '#12301f' : '#3a1010'}"/>` + T(f1(px), 152, c.MCB ? 'MCB ON' : 'MCB OFF', 'xcs', 'middle', c.MCB ? GRN : RED); } });
  if (p) tr += `<text x="${f1(f + 12)}" y="128" class="xc3" style="fill:${BLU}">⏸</text>`;
  $('xcTrain').innerHTML = tr;
  const c = m.cars[sel < 0 ? 0 : sel], s = ckState(c, m.g);
  const sig = JSON.stringify([p && [p.ei, p.fi], m.g.ADS, m.cars.map(c => [c.line, c.ACVRTR, c.DCVRTR, c.ADCg, c.MCBR1, c.MCBR2, c.MCB, c.MCBC, c.MCBT, c.L1])]);
  if (sig === me.sig) return; me.sig = sig;
  const anyAC = m.cars.some(c => c.ACVR), anyDC = m.cars.some(c => c.DCVR), allOn = m.cars.every(c => c.MCB), allOff = m.cars.every(c => !c.MCB);
  const lamp = (x, t, on, col) => `<circle cx="${x}" cy="222" r="9" fill="${on ? col : '#151a1e'}" stroke="${on ? col : '#5b636b'}"/>` + T(x + 14, 227, t, 'xc3', 'start', on ? '#fff' : '#6b747c');
  let lp = T(24, 227, '운전실 제어대', 'xc3') + lamp(130, 'AC등', anyAC, ORG) + lamp(210, 'DC등', anyDC, YEL) + lamp(290, 'MCB ON', allOn, GRN) + lamp(390, 'MCB OFF', allOff, RED);
  lp += T(500, 227, !allOn && !allOff ? '→ MCB 양 소등' : '', 'xc3', 'start', '#ffb36b') + T(760, 227, `ADS: ${m.g.ADS} 위치 · ${m.g.ADS === 'AC' ? '7선' : '8선'} 가압`, 'xc2', 'start', BLU);
  $('xcLamps').innerHTML = lp;
  // 회로 화면
  let ck = '';
  if (!fr) {
    ck += T(587, 440, me.end ? '끝 — 다른 구간 · 방향 버튼을 눌러 보세요' : '열차가 다음 지점으로 가는 중…', 'xc1', 'middle', '#8a939b') + T(587, 470, '지점에 닿으면 멈추고 그때 동작하는 회로가 차례로 나와요', 'xc3', 'middle');
  } else {
    // 이 지점의 회로 차례 (칩)
    ev.frames.forEach((q, j) => { const x = 28 + j * 186, now = j === p.fi, dn = j < p.fi; ck += `<rect x="${x}" y="262" width="178" height="24" rx="12" fill="${now ? '#1d2f3a' : '#0d1114'}" stroke="${now ? BLU : dn ? '#3d6b52' : '#2a3036'}"/>` + T(x + 89, 279, `${dn ? '✓ ' : ''}${CHIP[q.fig]}`, 'xcs', 'middle', now ? '#fff' : dn ? GRN : '#6b747c'); });
    ck += T(28, 318, `${FIGT[fr.fig]} — M′차${NUM[sel]}`, 'xc1', 'start', '#fff');
    if (fr.fig === 'seq') {
      const rows = [['Pan 위치', c => c.line ? `${c.line} 구간` : '절연구간'], ['ACVR · ACVRTR', c => c.ACVRTR ? '여자' : '무여자'], ['DCVR · DCVRTR', c => c.DCVRTR ? '여자' : '무여자'], ['ADCg', c => c.ADCg + ' 측'], ['MCBR1', c => c.MCBR1 ? '여자' : '무여자'], ['MCB', c => c.MCB ? '투입' : '차단']];
      ["", "맨 앞 M′①", "가운데 M′②", "맨 뒤 M′③"].forEach((t, j) => ck += T(j ? 300 + (j - 1) * 240 : 60, 370, t, 'xc2', 'start', BLU));
      rows.forEach(([n, fn], r) => { ck += T(60, 410 + r * 40, n, 'xc2'); m.cars.forEach((c, j) => { const v = fn(c); ck += T(300 + j * 240, 410 + r * 40, v, 'xc1', 'start', /차단|무여자|절연/.test(v) ? '#8a939b' : /투입|여자/.test(v) ? YEL : '#e8ecef'); }); });
    } else {
      const R = FIGR[fr.fig], big = { x0: 110, x1: 1140, y0: 380, dy: 76, sp: 118, big: 1, hl: fr.hl };
      ck += rungsSvg(R, s, big);
    }
  }
  // 오른쪽: 지금 일어나는 일 + 세 M′차
  ck += T(1188, 276, '지금 일어나는 일', 'xc2', 'start', BLU);
  (fr ? fr.txt : ['']).forEach((t, i) => ck += T(1188, 306 + i * 24, t, 'xc2', 'start', i === 0 ? '#fff' : '#d8dde2'));
  ck += T(1188, 438, '세 M′차', 'xc3', 'start', BLU);
  ["M′①", "M′②", "M′③"].forEach((t, j) => ck += T(1300 + j * 92, 438, t, 'xcm', 'start', j === sel ? BLU : '#aab3ba'));
  [['위치', c => c.line ? c.line : '절연'], ['ACVRTR', c => c.ACVRTR ? '여자' : '—'], ['DCVRTR', c => c.DCVRTR ? '여자' : '—'], ['ADCg', c => c.ADCg], ['MCBR1', c => c.MCBR1 ? '여자' : '—'], ['MCB', c => c.MCB ? '투입' : '차단']].forEach(([n, fn], r) => { ck += T(1188, 464 + r * 24, n, 'xc3'); m.cars.forEach((c, j) => { const v = fn(c); ck += T(1300 + j * 92, 464 + r * 24, v, 'xcm', 'start', /차단|—|절연/.test(v) ? '#8a939b' : /투입|여자/.test(v) ? YEL : '#d8dde2'); }); });
  ck += T(1188, 628, '※ MCB-C · MCBR2 줄은 간단히 그림', 'xcs', 'start', '#8a939b') + T(1188, 646, '※ 노란 점선 = 전기가 흐르는 길, 파란 테두리 = 지금 바뀐 곳', 'xcs', 'start', '#8a939b');
  $('xcCk').innerHTML = ck;
  const L = m.logs.slice(-2);
  $('xcLog').innerHTML = L.map(([t, s], i) => T(24, 724 + i * 20, `${f1(t)}초  ${s}`, 'xc3', 'start', i === L.length - 1 ? YEL : '#aab3ba')).join('');
}
SC.xc83 = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => ['kxdir', 'kxph', 'kxads'].map(k => V(S, k)).join('|'),
  build: S => { resetMT(S); return `<g id="xcroot">${buildMT(S)}</g>`; },
  tick: (dt, S) => { const me = SC.xc83; if (!document.getElementById('xcroot')) return; if (me.reset) resetMT(S); me.end = atCP(me.m, me.stopK); if (!me.end) simStep(me.m, Math.min(dt, 0.1)); renderMT(S, me); },
};

/* =========================================================
   ck101 — 그림 2-101 ATC/ATS 절환 회로 (예고 방송)
   ========================================================= */
Object.assign(window.OVCTL, {
  kyv: { label: '상황', def: 'dead', rebuild: true, opts: [['dead', '절연구간 예고 방송'], ['ats', 'ATC → ATS 절환 방송'], ['atc', 'ATS → ATC 절환 방송']] },
  kygo: { label: '다시', def: 'x', opts: [['go', '▶ 처음부터']], live: () => { SC.xc101.t = 0; SC.xc101.sig = ''; return false; } },
});
// 시나리오: [초, 바꿀 상태, 설명]  (실제 50초는 화면에서 10초 = 5배 빠르게)
const YSC = {
  dead: { pos: [[0, 120], [3, 520], [16, 1300]], mark: [520, '절연구간 검지용 지상자 (68kHz)'], zones: [['교류 구간', 0, 1600]], ev: [[0, { ATCCgS: 'ATS' }, '열차가 절연구간 쪽으로 달리는 중'], [3, { DSSR: true }, 'ATS 차상장치가 68kHz 수신 → DSSR 50초 여자'], [3.4, { DSSRR: true }, 'DSSR(a) → DSSRR 여자'], [3.6, { BZ1: true }, 'DSSRR(a) → 버저: 절연구간 예고 방송 (50초)'], [13, { DSSR: false }, '50초 지남 → DSSR 무여자'], [13.3, { DSSRR: false, BZ1: false }, 'DSSRR 무여자 → 방송 끝']] },
  ats: { pos: [[0, 120], [3, 640], [8, 900], [13, 900]], mark: [640, 'ATS 지상자 절환 신호 (Ro)'], zones: [['ATC 구간', 0, 700], ['ATS 구간', 700, 1600]], ev: [[0, { ATCCgS: 'ATC' }, 'ATC 구간 운행 중 (ATCCgS = ATC, 잠금)'], [3, { CgSR: true }, 'Ro 수신 → 차상장치가 CgSR 여자'], [3.4, { CgSRR: true }, 'CgSR(a) → CgSRR 여자'], [3.6, { BZ2: true }, 'ATCCgS(ATC) · CgSRR(a) → ATS 절환 방송'], [6, { B4R: true }, '제동 4단 이상 → B4R 여자'], [6.3, { LOCR: true }, 'CgSRR(a) · B4R(a) → LOCR 여자 → ATCCgS 잠금 풀림'], [9, { ATCCgS: 'ATS' }, 'ATCCgS를 ATS 위치로'], [9.2, { BZ2: false }, '→ ATS 절환 방송 정지']] },
  atc: { pos: [[0, 120], [3, 700], [7, 960], [13, 960]], mark: [700, 'ATC 신호 수신'], zones: [['ATS 구간', 0, 700], ['ATC 구간', 700, 1600]], ev: [[0, { ATCCgS: 'ATS' }, 'ATS 구간 운행 중 (ATCCgS = ATS)'], [3, { SC: true }, 'ATC 차상장치가 ATC 신호 수신 (지령속도 SC)'], [3.4, { CNSR: true }, 'SC(a) → CNSR 여자'], [3.6, { BZ3: true }, 'ATCCgS(ATS) · CgSRR(b) · CNSR(a) → ATC 절환 방송'], [7, { ZVR: true }, '정차 → ZVR 여자'], [7.5, { EBRSR: true }, '비상제동 위치 → EBRSR 여자'], [7.8, { LOCR: true }, 'ZVR(a) · EBRSR(a) → LOCR 여자 → 잠금 풀림'], [10, { ATCCgS: 'ATC' }, 'ATCCgS를 ATC 위치로'], [10.2, { BZ3: false }, '→ ATC 절환 방송 정지']] },
};
const Y101 = [
  { lab: '', it: ['a:CgSRR', 'a:B4R', 'c:LOCR'], note: 'ATCCgS 잠금 해제', xs: [380, 470, 800] },
  { lab: '', it: ['a:ZVR', 'a:EBRSR'], join: 2, xs: [380, 470], gap: 48 },
  { lab: '', it: ['a:SC', 'c:CNSR'], note: 'CNSR (정상신호)', xs: [380, 800] },
  { lab: '', it: ['a:YRD1'], join: 1, xs: [380], gap: 48 },
  { lab: '', it: ['a:CgSR', 'c:CgSRR'], note: 'CgSRR (절환신호 보조)', xs: [380, 800], gap: 44 },
  { lab: '', it: ['a:DSSR', 'c:DSSRR'], note: 'DSSRR (절연구간 표시 보조)', xs: [380, 800], gap: 52 },
  { lab: '', it: ['a:DSSRR', 'z:BZ1'], note: '절연구간 예고 방송', xs: [470, 800] },
  { lab: '', it: ['k:ATCCgS(ATC):cgATC', 'a:CgSRR', 'z:BZ2'], note: 'ATS 절환 방송', xs: [380, 560, 800] },
  { lab: '', it: ['k:ATCCgS(ATS):cgATS', 'b:CgSRR', 'a:CNSR', 'z:BZ3'], note: 'ATC 절환 방송', xs: [380, 560, 650, 800] },
];
function buildY(S) {
  const sc = YSC[V(S, 'kyv')];
  let h = T(30, 30, '2.5.4 절연구간 및 ATC/ATS 절환구간 예고방송 — 그림 2-101 ATC/ATS 절환 회로', 'xc1');
  sc.zones.forEach(([n, a, b], i) => h += `<rect x="${a}" y="44" width="${b - a}" height="104" fill="${i ? BLU : ORG}" opacity="0.05"/>` + T((a + b) / 2, 62, n, 'xc3', 'middle'));
  h += `<path d="M0 140H1600" stroke="#5b636b" stroke-width="2"/><rect x="${sc.mark[0] - 16}" y="134" width="32" height="8" fill="${BLU}"/>` + T(sc.mark[0], 162, sc.mark[1], 'xc3', 'middle', BLU) + `<g id="xyTrain"></g>`;
  h += `<rect x="12" y="180" width="1576" height="500" rx="8" fill="none" stroke="#2a3036"/>`;
  h += `<g id="xyCk"></g><g id="xyLog"></g>`;
  return h;
}
function renderY(S, me) {
  const $ = id => document.getElementById(id); if (!$('xyCk')) return;
  const sc = YSC[V(S, 'kyv')], t = me.t; let x = sc.pos[0][1];
  for (let i = 1; i < sc.pos.length; i++) { const [a, xa] = sc.pos[i - 1], [b, xb] = sc.pos[i]; if (t >= a) x = t >= b ? xb : xa + (xb - xa) * (t - a) / (b - a); }
  let tr = ''; for (let k = 0; k < 4; k++) { const x1 = x - k * 52; tr += `<rect x="${f1(x1 - 48)}" y="104" width="48" height="30" rx="${k ? 3 : 8}" fill="#151b20" stroke="#8a939b"/>`; }
  $('xyTrain').innerHTML = tr;
  const s = { '103': true }; const done = [];
  sc.ev.forEach(([tt, o, txt]) => { if (t >= tt) { Object.assign(s, o); done.push([tt, txt]); } });
  s.cgATC = s.ATCCgS === 'ATC'; s.cgATS = s.ATCCgS === 'ATS';
  const sig = JSON.stringify(s); if (sig !== me.sig) {
    me.sig = sig;
    let ck = `<path d="M330 214V628" stroke="${YEL}" stroke-width="2.4"/><path d="M1540 214V628" stroke="${LINE}" stroke-width="1.6"/>`;
    ck += T(330, 204, '103선 → ASCCN → HCR4(a) (전부 운전실)', 'xc3', 'middle', YEL) + T(1540, 204, 'LGS → 접지', 'xc3', 'middle');
    ck += rungsSvg(Y101, s, { x0: 330, x1: 1540, y0: 232, dy: 44, sp: 90 });
    ck += T(40, 236, '잠금 해제', 'xc3', 'start', BLU) + T(40, 318, 'ATC 신호', 'xc3', 'start', BLU) + T(40, 410, 'ATS 차상장치', 'xc3', 'start', BLU) + T(40, 504, '방송 (MULTI BUZZER)', 'xc3', 'start', BLU);
    const cg = s.ATCCgS;
    ck += `<rect x="1180" y="226" width="340" height="96" rx="6" fill="#0d1114" stroke="#2a3036"/>` + T(1196, 250, 'ATCCgS (ATC/ATS 절환 스위치)', 'xc2', 'start', BLU) + T(1196, 278, `위치: ${cg}`, 'xc2', 'start', '#fff') + T(1196, 304, s.LOCR ? '잠금 풀림 → 돌릴 수 있음' : (cg === 'ATC' ? 'ATC 위치에서는 잠김' : ''), 'xc3', 'start', s.LOCR ? GRN : '#aab3ba');
    $('xyCk').innerHTML = ck;
    $('xyLog').innerHTML = done.slice(-3).map(([tt, txt], i, a) => T(24, 706 + i * 19, `${f1(tt)}초  ${txt}`, 'xc3', 'start', i === a.length - 1 ? YEL : '#aab3ba')).join('') + (V(S, 'kyv') === 'dead' ? T(1580, 744, '화면은 50초를 10초로 (5배 빠르게)', 'xcs', 'end', '#8a939b') : '');
  }
}
SC.xc101 = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'kyv'),
  build: S => { SC.xc101.t = 0; SC.xc101.sig = ''; return `<g id="xyroot">${buildY(S)}</g>`; },
  tick: (dt, S) => { const me = SC.xc101; if (!document.getElementById('xyroot')) return; me.t = Math.min(me.t + dt, 16); renderY(S, me); },
};

/* ---------- 토픽 ---------- */
const K = (o, cap) => { const ph = o.kxph, t = PHT[o.kxdir + (o.kxads === 'ok' ? 1 : 0)], nx = NEXT[ph]; return { set: o, cap, dur: Math.round(((t[nx] || t.end) - (t[ph] || 0)) * 1000) + 2500, at: [1380, 772] }; };
TOPICS.push({
  id: 'ck83', tab: 'ckt', ic: 'A/D', name: '교-직 절환 — 진입 전 · 절연구간 · 통과 후 (2.5.3, 그림 2-83 ~ 2-92)', scene: 'xc83', pins: [], no3d: true,
  get ctl() { return ['ov_kxdir', 'ov_kxph', 'ov_kxads', 'ov_kxgo']; },
  steps: [
    K({ kxdir: 'ad', kxph: 'pre', kxads: 'ok' }, '<b>교직 절연구간</b> = AC와 DC 사이 <b>66m</b>를 절연체로 나눈 곳, 무동력으로 통과. <b>진입 전</b> ADS를 DC로 → 회로가 차례로 나와요.'),
    K({ kxdir: 'ad', kxph: 'in', kxads: 'ok' }, '<b>절연구간 진입 중</b>: 들어간 M′차부터 ACVR · ACVRTR 무여자.'),
    K({ kxdir: 'ad', kxph: 'post', kxads: 'ok' }, '<b>통과 후</b>: DC 구간에 닿은 M′차부터 MCB <b>순차 투입</b>.'),
    K({ kxdir: 'da', kxph: 'all', kxads: 'ok' }, '<b>교류 절환 (DC → AC)</b>: L1이 먼저 부하를 끊고 MCB 일제 차단 → 통과한 차부터 순차 투입.'),
    K({ kxdir: 'ad', kxph: 'all', kxads: 'no' }, '<b>ADS를 안 돌렸다면 (2.5.3.3 모진 보호)</b>: 절연구간에서 자동 차단, 새 구간에서 자동 투입 안 됨.'),
  ],
});
const Y = (v, cap, dur) => ({ set: { kyv: v }, cap, dur, at: [1380, 660] });
TOPICS.push({
  id: 'ck101', tab: 'ckt', ic: 'BZ', name: '절연구간 및 ATC/ATS 절환구간 예고방송 (2.5.4, 그림 2-101)', scene: 'xc101', pins: [], no3d: true,
  get ctl() { return ['ov_kyv', 'ov_kygo']; },
  steps: [
    Y('dead', '<b>절연구간 예고 방송</b>: 교-직 · 교-교 절연구간 앞에 <b>절연구간 검지용 지상자</b>. 열차가 지나며 <b>68kHz</b>를 받으면 ATS 차상장치가 <b>DSSR을 50초</b> 여자 → DSSRR 여자 → <b>DSSRR(a)로 버저 50초 방송</b>. (DSSR = 절연구간 표시 계전기)', 17000),
    Y('ats', '<b>ATC → ATS</b>: ATS 지상자 절환 신호(<b>Ro</b>) 수신 → <b>CgSR → CgSRR</b> 여자 → <b>ATS 절환 방송</b>. ATC 위치에선 ATCCgS가 잠겨 있다가 <b>제동 4단 이상(B4R)</b>이면 LOCR로 풀림 → ATS로 돌리면 방송 정지. 방송이 안 나오면 <b>정차 후 비상제동</b> 위치에서 풀려요.', 17000),
    Y('atc', '<b>ATS → ATC</b>: ATC 신호 수신 → <b>CNSR</b>(정상신호 계전기) 여자 → <b>ATC 절환 방송</b>. <b>정차(ZVR) + 비상제동(EBRSR)</b> → 잠금 풀림 → ATCCgS를 ATC로 → 방송 정지.', 17000),
  ],
});
// 2장 회로도 탭: 2.5.2 운전실 교환(ck82) 뒤에 2.5.3 · 2.5.4
})();
