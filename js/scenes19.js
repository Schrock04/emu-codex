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
st.textContent = '.xc1{font-size:17px;fill:#e8ecef;font-family:var(--kr);font-weight:500}.xc2{font-size:13.5px;fill:#d8dde2;font-family:var(--kr)}.xc3{font-size:12px;fill:#aab3ba;font-family:var(--kr)}.xcm{font-size:11px;fill:#d8dde2;font-family:var(--mono)}.xcs{font-size:9.5px;fill:#c3cad0;font-family:var(--mono)}';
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
      const seg = (a, b) => `<path d="M${a} ${y}H${b}" stroke="${lv ? YEL : LINE}" stroke-width="${lv ? 2.4 : 1.6}"/>`;
      if (r.join != null && i === n) break;
      h += seg(px, x - 14);
      if (t === 'a' || t === 'b' || t === 'k') {
        const c = closed(it), col = c ? (lv ? YEL : INK) : '#8a939b';
        h += `<circle cx="${x - 9}" cy="${y}" r="3" fill="none" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + 9}" cy="${y}" r="3" fill="none" stroke="${INK}" stroke-width="1.3"/>` + `<path d="M${x - 14} ${y}H${x - 12}M${x + 12} ${y}H${x + 14}" stroke="${lv ? YEL : LINE}" stroke-width="1.6"/>`;
        const by = t === 'b' ? (c ? y + 3 : y + 9) : (c ? y - 3 : y - 9);
        h += `<path d="M${x - 13} ${by}H${x + 13}" stroke="${col}" stroke-width="2.6"/>`;
        h += T(x, y - 14, nm + (t === 'b' ? '(b)' : ''), 'xcs', 'middle', c ? '#e8ecef' : '#8a939b');
      } else if (t === 'n') {
        h += `<path d="M${x - 14} ${y}H${x - 9}M${x + 9} ${y}H${x + 14}" stroke="${lv ? YEL : LINE}" stroke-width="1.6"/><path d="M${x - 9} ${y}A9 9 0 0 1 ${x + 9} ${y}" fill="none" stroke="${lv ? YEL : INK}" stroke-width="1.6"/>` + T(x, y - 14, nm, 'xcs', 'middle');
      } else if (t === 'p') {
        const w = Math.max(28, nm.length * 6.5 + 8);
        h += `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="3" fill="#0d1114" stroke="${lv ? YEL : INK}" stroke-width="1.3"/>` + T(x, y + 4, nm, 'xcs', 'middle');
        if (w > 28) h += `<path d="M${x - 14} ${y}H${x - w / 2}M${x + w / 2} ${y}H${x + 14}" stroke="${lv ? YEL : LINE}" stroke-width="1.6"/>`;
      } else if (t === 'c') {
        const on = !!s[nm], d = `M${x - 14} ${y} q3.5 -9 7 0 q3.5 9 7 0 q3.5 -9 7 0 q3.5 9 7 0`;
        h += `<path d="${d}" fill="none" stroke="${on ? YEL : INK}" stroke-width="${on ? 2.6 : 1.6}"/>` + T(x, y - 14, DISP[nm] || nm, 'xcs', 'middle', on ? YEL : null) + (r.note ? T(x + 22, y + 4, r.note, 'xc3', 'start', on ? YEL : null) : '');
      } else if (t === 'z') {
        const on = !!s[nm]; h += `<circle cx="${x}" cy="${y}" r="13" fill="#0d1114" stroke="${on ? YEL : INK}" stroke-width="${on ? 2.4 : 1.4}"/>` + T(x, y + 4, 'BZ', 'xcs', 'middle', on ? YEL : null);
        if (on) h += `<circle class="xbz" cx="${x}" cy="${y}" r="18" fill="none" stroke="${YEL}" stroke-width="1.2"/>`;
        h += T(x + 24, y + 5, r.note || '', 'xc2', 'start', on ? YEL : '#8a939b');
      } else if (t === 'ads') {
        const ac = s.ADS === 'AC';
        h += `<circle cx="${x - 10}" cy="${y}" r="3.5" fill="${INK}"/><path d="M${x - 10} ${y}L${x + 14} ${ac ? y - 16 : y + 16}" stroke="${lv ? YEL : INK}" stroke-width="2.6"/><circle cx="${x + 16}" cy="${y - 18}" r="3" fill="none" stroke="${INK}"/><circle cx="${x + 16}" cy="${y + 18}" r="3" fill="none" stroke="${INK}"/>`;
        h += `<path d="M${x + 19} ${y - 18}H${o.x1}M${x + 19} ${y + 18}H${o.x1}" stroke="${LINE}" stroke-width="1.6"/><path d="M${x + 19} ${ac ? y - 18 : y + 18}H${o.x1}" stroke="${lv ? YEL : LINE}" stroke-width="2.4"/>`;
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
        h += `<path d="M${px} ${y}H${jx}V${ys[ri - 1]}" fill="none" stroke="${all ? YEL : LINE}" stroke-width="${all ? 2.4 : 1.6}"/><circle cx="${jx}" cy="${ys[ri - 1]}" r="3" fill="${INK}"/>`;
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
   ========================================================= */
Object.assign(window.OVCTL, {
  kxdir: { label: '절환 방향', def: 'ad', rebuild: true, opts: [['ad', '직류 절환 (AC → DC)'], ['da', '교류 절환 (DC → AC)']] },
  kxph: { label: '구간', def: 'pre', rebuild: true, opts: [['pre', '① 진입 전'], ['in', '② 절연구간 진입 중'], ['post', '③ 통과 후'], ['all', '처음부터 끝까지']] },
  kxads: { label: 'ADS', def: 'ok', rebuild: true, opts: [['ok', 'ADS 전환함'], ['no', 'ADS 전환 안 함 (모진 보호)']] },
  kxcar: { label: '회로 볼 차', def: '0', opts: [['0', "맨 앞 M′차"], ['1', "가운데 M′차"], ['2', "맨 뒤 M′차"]] },
  kxgo: { label: '다시', def: 'x', opts: [['go', '▶ 이 구간 다시']], live: () => { SC.xc83.reset = 1; return false; } },
});
const NZ0 = 700, NZ1 = 865;                        // 절연구간 66m (열차 200m = 500px 기준)
const PH = { pre: [0, 12], in: [12, 26], post: [26, 38], all: [0, 38] };
const FX = [[0, 250], [12, 690], [26, 1010], [38, 1420]];
const fx = t => { if (t <= 0) return 250; for (let i = 1; i < FX.length; i++) if (t <= FX[i][0]) { const [a, xa] = FX[i - 1], [b, xb] = FX[i]; return xa + (xb - xa) * (t - a) / (b - a); } return 1420; };
const T_ADS = 12 * (520 - 250) / (690 - 250);
const CARS = ['TC', 'M', "M′", 'T', "M′", 'T1', 'T', 'M', "M′", 'TC'];   // 맨 앞부터
const MP = [2, 4, 8];                                                       // M′차 자리
const CW = 50, NUM = ['①', '②', '③'];
const panX = (f, i) => f - MP[i] * CW - CW / 2;

function initCar(src) {
  const ac = src === 'AC';
  return { line: src, ACVR: ac, DCVR: !ac, ACVRTR: ac, DCVRTR: !ac, ADCg: src, ADAR1: ac, ADDR1: !ac, MCBR1: true, MCBR2: true, MCB: true, MCBC: false, MCBT: false, L1R: !ac, L1: !ac, tm: {} };
}
// 한 M′차 계전기 동작 (dt초)
function stepCar(c, g, dt, log, i) {
  const tm = c.tm, hold = (k, want, d) => { if (c[k] === want) { tm[k] = 0; return; } tm[k] = (tm[k] || 0) + dt; if (tm[k] >= d) { c[k] = want; tm[k] = 0; return true; } };
  const nm = `M′${NUM[i]}`;
  c.ACVR = c.line === 'AC'; c.DCVR = c.line === 'DC';
  if (hold('ACVRTR', c.ACVR, 0.3)) log(c.ACVRTR ? `${nm} 교류 구간 진입 → ACVR 여자 → ACVRTR 여자` : `${nm} ${c.line ? '직류 구간' : '절연구간'} 진입 → ACVR 무여자 → ACVRTR 무여자`);
  if (hold('DCVRTR', c.DCVR, 0.3)) log(c.DCVRTR ? `${nm} 직류 구간 진입 → DCVR 여자 → DCVRTR 여자` : `${nm} ${c.line ? '교류 구간' : '절연구간'} 진입 → DCVR 무여자 → DCVRTR 무여자`);
  const w7 = g.ADS === 'AC', w8 = !w7;
  const want = c.MCB ? c.ADCg : (w7 ? 'AC' : 'DC');
  if (hold('ADCg', want, 0.6)) log(`${nm} MCB 차단 보조 접점 → ADCg ${c.ADCg} 측 절환 → ${c.ADCg === 'AC' ? 'ADAR1 · 2' : 'ADDR1 · 2'} 여자`);
  c.ADAR1 = w7 && c.ADCg === 'AC'; c.ADDR1 = w8 && c.ADCg === 'DC';
  const r1 = (w7 && c.ADAR1 && c.ACVRTR && !c.DCVRTR) || (w8 && c.ADDR1 && !c.ACVRTR && c.DCVRTR);
  if (r1 !== c.MCBR1) { c.MCBR1 = r1; if (r1) log(`${nm} MCBR1 여자 → MCB-C 여자`); else log(`${nm} MCBR1 무여자`); }
  hold('MCBR2', (c.ADAR1 || c.ADDR1) && c.MCB && c.MCBR1, 0.2);
  c.MCBC = c.MCBR1 && !c.MCBR2 && !c.MCB;
  c.L1R = w8 && c.ADDR1 && c.MCBR1 && c.MCBR2; c.L1 = c.L1R;
  c.MCBT = c.MCB && !c.MCBR1 && ((c.ADCg === 'AC' && !c.DCVR) || (c.ADCg === 'DC' && !c.L1));
  if (c.MCBC) { tm.on = (tm.on || 0) + dt; if (tm.on > 0.7) { c.MCB = true; tm.on = 0; log(`${nm} MCB 투입 → MCBR2 여자 → MCB-C 무여자`); } } else tm.on = 0;
  if (c.MCBT) { tm.off = (tm.off || 0) + dt; if (tm.off > 0.3) { c.MCB = false; tm.off = 0; log(`${nm} MCB-T 여자 → MCB 차단`); } } else tm.off = 0;
}
function simTo(me, S, t1) {
  const src = V(S, 'kxdir') === 'ad' ? 'AC' : 'DC', dst = src === 'AC' ? 'DC' : 'AC', doAds = V(S, 'kxads') === 'ok';
  while (me.t < t1 - 1e-6) {
    const dt = Math.min(0.05, t1 - me.t); me.t += dt;
    if (doAds && !me.adsDone && me.t >= T_ADS) { me.adsDone = true; me.g.ADS = dst; me.log(`ADS ${src} → ${dst} 전환 → ${dst === 'DC' ? '7선 차단 · 8선 가압' : '8선 차단 · 7선 가압'} → 전체 MCBR1 · MCBR2 무여자`); }
    const f = fx(me.t);
    me.cars.forEach((c, i) => { const px = panX(f, i); c.line = px < NZ0 ? src : px <= NZ1 ? null : dst; stepCar(c, me.g, dt, me.log, i); });
  }
}
function resetMT(S) {
  const me = SC.xc83, src = V(S, 'kxdir') === 'ad' ? 'AC' : 'DC', ph = PH[V(S, 'kxph')];
  me.cars = [0, 1, 2].map(() => initCar(src)); me.g = { ADS: src }; me.adsDone = false; me.t = 0; me.logs = []; me.sig = '';
  me.log = s => { me.logs.push([me.t, s]); if (me.logs.length > 40) me.logs.shift(); };
  simTo(me, S, ph[0]); me.logs = me.logs.filter(l => l[0] > ph[0] - 3); me.reset = 0;
}

function buildMT(S) {
  const src = V(S, 'kxdir') === 'ad' ? 'AC' : 'DC', dst = src === 'AC' ? 'DC' : 'AC';
  const cs = k => k === 'AC' ? ORG : YEL, nm = k => k === 'AC' ? 'AC 25,000V' : 'DC 1,500V';
  let h = T(30, 30, `2.5.3 교-직 절환 — ${src === 'AC' ? '직류 절환 (AC → DC)' : '교류 절환 (DC → AC)'}`, 'xc1');
  // 위 띠: 구역
  h += `<rect x="0" y="44" width="${NZ0}" height="122" fill="${cs(src)}" opacity="0.06"/><rect x="${NZ0}" y="44" width="${NZ1 - NZ0}" height="122" fill="#fff" opacity="0.05"/><rect x="${NZ1}" y="44" width="${1600 - NZ1}" height="122" fill="${cs(dst)}" opacity="0.06"/>`;
  h += `<path d="M0 62H${NZ0 - 6}" stroke="${cs(src)}" stroke-width="2.4"/><path d="M${NZ0 + 6} 62H${NZ1 - 6}" stroke="#8a939b" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M${NZ1 + 6} 62H1600" stroke="${cs(dst)}" stroke-width="2.4"/>`;
  [NZ0, NZ1].forEach(x => h += `<rect x="${x - 6}" y="57" width="12" height="10" rx="2" fill="#0d1114" stroke="${INK}"/>`);
  h += T(10, 56, nm(src), 'xcm', 'start', cs(src)) + T((NZ0 + NZ1) / 2, 56, '절연체 · 66m', 'xcm', 'middle', '#aab3ba') + T(1590, 56, nm(dst), 'xcm', 'end', cs(dst));
  // 표지 (그림 2-83 순서)
  [[380, '절연구간 예고'], [520, '타행'], [NZ0 - 14, '절연구간'], [1380, '전기동차 역행']].forEach(([x, s]) => h += `<path d="M${x} 150V88" stroke="${INK}" stroke-width="1" stroke-dasharray="2 3"/><rect x="${x - 36}" y="72" width="72" height="15" rx="2" fill="#141a1e" stroke="${INK}" stroke-width="1"/>` + T(x, 83, s, 'xcs', 'middle'));
  h += T(520, 100, '← ADS 전환', 'xcs', 'start', BLU);
  h += `<path d="M0 150H1600" stroke="#5b636b" stroke-width="2"/>`;
  h += `<g id="xcTrain"></g>`;
  h += T(NZ0 / 2, 184, '① 절연구간 진입 전', 'xc2', 'middle', '#c9d0d6') + T((NZ0 + NZ1) / 2, 184, '② 절연구간', 'xc2', 'middle', '#c9d0d6') + T((NZ1 + 1600) / 2, 184, '③ 통과 후', 'xc2', 'middle', '#c9d0d6');
  // 운전실 표시등 · ADS
  h += `<g id="xcLamps"></g>`;
  // 회로 3칸
  h += `<rect x="12" y="246" width="410" height="452" rx="8" fill="none" stroke="#2a3036"/>` + T(24, 266, 'PT 회로 — 전차선 전압 검지', 'xc2', 'start', BLU);
  h += `<rect x="432" y="246" width="676" height="452" rx="8" fill="none" stroke="#2a3036"/>` + T(444, 266, 'MCB 투입 회로 (그림 2-84 · 2-85)', 'xc2', 'start', BLU);
  h += `<rect x="1118" y="246" width="472" height="452" rx="8" fill="none" stroke="#2a3036"/>` + T(1130, 266, 'MCB 차단 회로 (그림 2-86 · 2-90)', 'xc2', 'start', BLU);
  h += `<g id="xcCk"></g><g id="xcLog"></g>`;
  return h;
}
// 회로 줄
const PTR = [
  { lab: 'Pan', src: 'PAN', it: ['p:PT', 'p:정류', 'c:ACVR'], note: 'AC 25kV일 때' },
  { lab: 'Pan', src: 'PAN', it: ['p:DCVRRe', 'c:DCVR'], note: 'DC 1,500V일 때' },
  { lab: '103', it: ['a:ACVR', 'c:ACVRTR'] },
  { lab: '103', it: ['a:DCVR', 'c:DCVRTR'] },
];
const ONR = [
  { lab: 'TC 103', it: ['n:MCN', 'a:MCBHR', 'p:EPanDS', 'ads'], gap: 58 },
  { lab: '7a', src: 'W7', it: ['b:MCB', 'c:ADCgA'], note: 'ADCg AC 측으로' },
  { lab: '8a', src: 'W8', it: ['b:MCB', 'c:ADCgD'], note: 'ADCg DC 측으로' },
  { lab: '7a', src: 'W7', it: ['k:ADCg(AC):gA', 'c:ADAR1'], note: 'ADAR1 · 2' },
  { lab: '8a', src: 'W8', it: ['k:ADCg(DC):gD', 'c:ADDR1'], note: 'ADDR1 · 2', gap: 52 },
  { lab: '7a', src: 'W7', it: ['n:MCBN1', 'a:ADAR1', 'a:ACVRTR', 'b:DCVRTR', 'p:PanPS1·2', 'b:UCORR', 'b:MTAR', 'c:MCBR1'] },
  { lab: '8a', src: 'W8', it: ['n:MCBN2', 'a:ADDR1', 'b:ACVRTR', 'a:DCVRTR'], join: 4, gap: 50 },
  { lab: '103', it: ['a:MCBR1', 'b:MCBR2', 'c:MCBC'], note: 'MCB-C (투입 코일)' },
  { lab: '7a/8a', src: 'W78', it: ['k:ADAR1/ADDR1:AR', 'a:MCB', 'c:MCBR2'] },
];
const OFFR = [
  { lab: 'AC 103', it: ['n:MCBN1', 'b:DCVR', 'k:ADCg(AC):gA', 'b:MCBR1', 'a:MCB', 'c:MCBTa'], gap: 62 },
  { lab: 'DC 103', it: ['n:MCBN2', 'k:ADCg(DC):gD', 'k:L1(C):L1C', 'b:MCBR1', 'a:MCB', 'c:MCBTd'], gap: 62 },
  { lab: '8a', src: 'W8', it: ['n:ADDN', 'a:ADDR1', 'a:MCBR1', 'a:MCBR2', 'c:L1R'], note: 'L1 투입 (DC)' },
];
function ckState(c, g) {
  const w7 = g.ADS === 'AC';
  return Object.assign({}, c, {
    PAN: !!c.line, '103': true, W7: w7, W8: !w7, W78: true, MCBHR: true, gA: c.ADCg === 'AC', gD: c.ADCg === 'DC', L1C: !c.L1,
    ADCgA: w7 && !c.MCB, ADCgD: !w7 && !c.MCB, AR: c.ADAR1 || c.ADDR1, MCBTa: c.MCBT && c.ADCg === 'AC', MCBTd: c.MCBT && c.ADCg === 'DC', UCORR: false, MTAR: false, ADS: g.ADS,
  });
}
function renderMT(S, me) {
  const $ = id => document.getElementById(id); if (!$('xcCk')) return;
  const f = fx(me.t), src = V(S, 'kxdir') === 'ad' ? 'AC' : 'DC', sel = +V(S, 'kxcar');
  // 열차 (매 프레임)
  let tr = '';
  CARS.forEach((n, k) => { const x1 = f - k * CW, x0 = x1 - CW + 4, mi = MP.indexOf(k), on = mi === sel;
    tr += `<rect x="${f1(x0)}" y="${k === 0 ? 106 : 104}" width="${CW - 4}" height="34" rx="${k === 0 ? 8 : 3}" fill="${on ? '#1f2a33' : '#151b20'}" stroke="${on ? BLU : '#8a939b'}" stroke-width="${on ? 2 : 1.2}"/>` + T(f1(x0 + (CW - 4) / 2), 126, n, 'xcs', 'middle');
    if (mi >= 0) { const c = me.cars[mi], px = x0 + (CW - 4) / 2, col = c.line === 'AC' ? ORG : c.line === 'DC' ? YEL : '#8a939b';
      tr += `<path d="M${f1(px - 12)} 104L${f1(px)} 64L${f1(px + 12)} 104" fill="none" stroke="${col}" stroke-width="2"/>` + T(f1(px), 100, NUM[mi], 'xcs', 'middle', BLU) + `<rect x="${f1(px - 20)}" y="142" width="40" height="13" rx="2" fill="${c.MCB ? '#12301f' : '#3a1010'}"/>` + T(f1(px), 152, c.MCB ? 'MCB ON' : 'MCB OFF', 'xcs', 'middle', c.MCB ? GRN : RED); } });
  $('xcTrain').innerHTML = tr;
  // 상태가 바뀔 때만 회로 다시 그림
  const c = me.cars[sel], s = ckState(c, me.g);
  const sig = JSON.stringify([sel, me.g.ADS, me.cars.map(c => [c.line, c.ACVR, c.DCVR, c.ACVRTR, c.DCVRTR, c.ADCg, c.MCBR1, c.MCBR2, c.MCB, c.MCBC, c.MCBT, c.L1]), me.logs.length && me.logs[me.logs.length - 1][1]]);
  if (sig === me.sig) return; me.sig = sig;
  // 표시등
  const anyAC = me.cars.some(c => c.ACVR), anyDC = me.cars.some(c => c.DCVR), allOn = me.cars.every(c => c.MCB), allOff = me.cars.every(c => !c.MCB);
  const lamp = (x, t, on, col) => `<circle cx="${x}" cy="222" r="9" fill="${on ? col : '#151a1e'}" stroke="${on ? col : '#5b636b'}"/>` + T(x + 14, 227, t, 'xc3', 'start', on ? '#fff' : '#6b747c');
  let lp = T(24, 227, '운전실 제어대', 'xc3') + lamp(130, 'AC등', anyAC, ORG) + lamp(210, 'DC등', anyDC, YEL) + lamp(290, 'MCB ON', allOn, GRN) + lamp(390, 'MCB OFF', allOff, RED);
  lp += T(500, 227, !allOn && !allOff ? '→ MCB 양 소등 (차마다 다름)' : '', 'xc3', 'start', '#ffb36b');
  lp += T(760, 227, `ADS: ${me.g.ADS} 위치 · ${me.g.ADS === 'AC' ? '7선' : '8선'} 가압`, 'xc2', 'start', BLU);
  const ph = me.t < T_ADS ? '진입 전 (ADS 전환 전)' : panX(f, 2) > NZ1 ? '통과 완료' : panX(f, 0) >= NZ0 ? '절연구간 진입 중' : '진입 전 (ADS 전환 후)';
  lp += T(1580, 227, `${ph} · 아래 회로: M′차${NUM[sel]}`, 'xc2', 'end', '#e8ecef');
  $('xcLamps').innerHTML = lp;
  // 회로
  let ck = rungsSvg(PTR, s, { x0: 60, x1: 410, y0: 302, dy: 46, sp: 96 });
  // 3대 상태 표
  const rows = [['Pan 위치', c => c.line ? (c.line === 'AC' ? 'AC 구간' : 'DC 구간') : '절연구간'], ['ACVR · TR', c => (c.ACVR ? '여자' : '—') + ' · ' + (c.ACVRTR ? '여자' : '—')], ['DCVR · TR', c => (c.DCVR ? '여자' : '—') + ' · ' + (c.DCVRTR ? '여자' : '—')], ['ADCg', c => c.ADCg + ' 측'], ['MCBR1', c => c.MCBR1 ? '여자' : '—'], ['MCB', c => c.MCB ? '투입' : '차단']];
  ck += T(24, 498, '세 M′차 한눈에', 'xc3', 'start', BLU);
  ['', "M′①", "M′②", "M′③"].forEach((t, j) => ck += T(j ? 150 + (j - 1) * 90 : 24, 520, t, 'xcm', 'start', j - 1 === sel ? BLU : '#aab3ba'));
  rows.forEach(([n, fn], r) => { ck += T(24, 542 + r * 24, n, 'xc3'); me.cars.forEach((c, j) => { const v = fn(c); ck += T(150 + j * 90, 542 + r * 24, v, 'xcm', 'start', /차단|—|절연/.test(v) ? '#8a939b' : /투입|여자/.test(v) ? YEL : '#d8dde2'); }); });
  ck += rungsSvg(ONR, s, { x0: 494, x1: 1096, y0: 304, dy: 40, sp: 64 });
  ck += rungsSvg(OFFR, s, { x0: 1176, x1: 1578, y0: 314, dy: 62, sp: 62 });
  ck += T(1130, 480, '· AC: MCBR1 무여자 → MCBR1(b) 붙음 → MCB-T 여자 → 차단', 'xc3') + T(1130, 500, '· DC: L1이 먼저 부하를 끊음(L1(C) 붙음) → MCB-T → 차단', 'xc3');
  ck += T(1130, 520, '※ MCB(a)는 교재에선 MCB-T 뒤 (같은 직렬). MCB-C · MCBR2 줄은 간단히', 'xcs', 'start', '#8a939b');
  $('xcCk').innerHTML = ck;
  // 일어난 일
  const L = me.logs.slice(-3);
  $('xcLog').innerHTML = L.map(([t, s], i) => T(24, 716 + i * 18, `${f1(t)}초  ${s}`, 'xc3', 'start', i === L.length - 1 ? YEL : '#aab3ba')).join('');
}
SC.xc83 = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => ['kxdir', 'kxph', 'kxads'].map(k => V(S, k)).join('|'),
  build: S => { resetMT(S); return `<g id="xcroot">${buildMT(S)}</g>`; },
  tick: (dt, S) => { const me = SC.xc83; if (!document.getElementById('xcroot')) return; if (me.reset) resetMT(S); const end = PH[V(S, 'kxph')][1] + 4; simTo(me, S, Math.min(me.t + dt, end)); renderMT(S, me); },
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
const A1 = [1360, 700], A2 = [1360, 700];
const K = (o, cap, dur, at = A1) => ({ set: o, cap, dur, at });
TOPICS.push({
  id: 'ck83', tab: 'ckt', ic: 'A/D', name: '교-직 절환 — 진입 전 · 절연구간 · 통과 후 (2.5.3, 그림 2-83 ~ 2-92)', scene: 'xc83', pins: [], no3d: true,
  get ctl() { return ['ov_kxdir', 'ov_kxph', 'ov_kxads', 'ov_kxcar', 'ov_kxgo']; },
  steps: [
    K({ kxdir: 'ad', kxph: 'pre', kxads: 'ok', kxcar: '0' }, '<b>교직 절연구간</b>: AC 25,000V와 DC 1,500V 사이를 <b>66m</b> 동안 전기가 안 통하게 절연체로 나눈 곳. <b>무동력</b>으로 지나가요. 진입 전 <b>ADS를 DC로</b> 돌리면 7선 차단 · 8선 가압 → 전체 <b>MCBR1 무여자 → MCB-T → 일제 차단</b> → MCB 차단 보조 접점으로 <b>ADCg가 DC 측</b>으로.', 16000),
    K({ kxdir: 'ad', kxph: 'in', kxads: 'ok', kxcar: '0' }, '<b>진입 중</b>: 절연구간에 들어간 M′차부터 <b>ACVR → ACVRTR 무여자</b>. 통과해 DC 구간에 닿으면 <b>DCVR → DCVRTR 여자</b> → 8a선 MCBN2 · ADDR1 · ACVRTR(b) · DCVRTR(a)로 <b>MCBR1 여자 → MCB-C → MCB 투입 → MCBR2</b>. 표시등은 AC등 · DC등 같이, MCB 양 소등.', 18000),
    K({ kxdir: 'ad', kxph: 'in', kxads: 'ok', kxcar: '1' }, '<b>가운데 M′차</b>를 골라 보면: 절연구간 안이라 ACVR · DCVR 모두 무여자 → MCBR1이 못 붙어요. <b>그림 2-89</b> 상황 (맨 앞 DC · 가운데 절연구간 · 맨 뒤 AC).', 14000),
    K({ kxdir: 'ad', kxph: 'post', kxads: 'ok', kxcar: '2' }, '<b>통과 후</b>: M′차가 <b>들어간 순서대로</b> MCB가 투입(순차 투입). 맨 뒤 M′차까지 지나면 <b>MCB ON등</b>. 정리: <b>일제 차단 → ADCg 절환 → 순차 투입</b>.', 16000),
    K({ kxdir: 'da', kxph: 'pre', kxads: 'ok', kxcar: '0' }, '<b>교류 절환 (DC → AC)</b>: ADS를 AC로 → 8선 차단 · 7선 가압 → MCBR1 무여자 → <b>L1이 먼저 부하를 끊고</b>(L1(C) 붙음) → MCB-T → 일제 차단 → ADCg <b>AC 측</b>.', 16000),
    K({ kxdir: 'da', kxph: 'in', kxads: 'ok', kxcar: '0' }, '절연구간 진입 순서대로 <b>DCVR → DCVRTR 무여자</b>, AC 구간에 닿으면 <b>ACVR → ACVRTR 여자 → MCBR1 → MCB 자동 투입</b>. 교류회로에 AC 25,000V 공급.', 18000),
    K({ kxdir: 'da', kxph: 'post', kxads: 'ok', kxcar: '2' }, '맨 뒤 M′차가 AC 구간에 들어가면 순차 투입 완료 → <b>MCB ON등</b>.', 13000),
    K({ kxdir: 'ad', kxph: 'all', kxads: 'no', kxcar: '0' }, '<b>ADS를 안 돌렸다면 (2.5.3.3 모진 보호)</b>: 절연구간에 들어간 M′차부터 <b>ACVR → ACVRTR → MCBR1 무여자 → MCB-T → 자동 차단</b>. DC 구간에 들어가도 <b>자동 투입 안 됨</b> → ADS를 DC로 돌려야 투입. (차단이 안 되면 직류 모진 → MFs 용단)', 44000, A2),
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
