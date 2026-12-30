/* =========================================================
   EMU CODEX 장면 20 — 3장 견인 장치의 기기
   · ovc323 : 3.2.2.3 과전압 방전 사이리스터 OVCRf (그림 3-24) · 3.2.2.4 방전 저항기 DCHRe
   · fl323  : 3.2.3 필터리액터 FL — 역할(전기 필터) · 구조(그림 3-25)
   · lb324  : 3.2.4 차단기(Line Breaker) — L1 고속도차단기 기구(그림 3-27 ~ 3-30) · L2 · CHR · L3(그림 3-31)
   사용자 요청 2026-12-30. 글씨 클래스는 scenes21.js의 q1 · q2 · q3 · qm · qs.
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#4b535b', LINE = '#7d868e', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', ORG = '#ff8a5a', PUR = '#b08cff';
const V = (S, k) => S[k] || OVCTL[k].def;
const f0 = x => Math.round(+x), f1 = x => (+x).toFixed(1);
const T = (x, y, s, c = 'q2', a = 'start', fill) => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const P = (d, on, c = YEL, w = 2.6) => `<path d="${d}" fill="none" stroke="${on ? c : LINE}" stroke-width="${on ? w : 1.7}"${on ? ' class="qlv"' : ''}/>`;
const BOX = (x, y, w, h, t, on, c = YEL, sub) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${on ? 'rgba(255,207,90,0.10)' : '#0d1114'}" stroke="${on ? c : INK}" stroke-width="1.7"/>` + T(x + w / 2, y + h / 2 + (sub ? -3 : 5), t, 'q3', 'middle', on ? c : '#d8dde2') + (sub ? T(x + w / 2, y + h / 2 + 14, sub, 'qs', 'middle') : '');
const RES = (x, y, len, on, c = ORG, lab) => { let d = `M${x} ${y}`; const n = 6, st = len / n; for (let i = 0; i < n; i++) d += `l${i % 2 ? -7 : 7} ${st / 2}l${i % 2 ? 7 : -7} ${st / 2}`; return `<path d="${d}" fill="none" stroke="${on ? c : INK}" stroke-width="${on ? 2.6 : 1.8}"/>` + (lab ? T(x + 14, y + len / 2 + 5, lab, 'qm', 'start', on ? c : null) : ''); };
const CAPV = (x, y, on) => `<path d="M${x - 14} ${y}H${x + 14}M${x - 14} ${y + 9}H${x + 14}" stroke="${on ? YEL : INK}" stroke-width="2.6"/>`;
const $ = id => document.getElementById(id);
const graph = (x, y, w, h, hist, tmax, lines, ylab, vm = 1) => {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0a0d10" stroke="#3a4148"/>` + T(x, y - 8, ylab, 'q3', 'start');
  lines.forEach(([v, lab, c]) => { const yy = y + h - v / vm * h; g += `<path d="M${x} ${yy}H${x + w}" stroke="${c}" stroke-width="1.2" stroke-dasharray="6 5"/>` + T(x + w - 4, yy - 5, lab, 'qs', 'end', c); });
  if (hist.length > 1) g += `<path d="M${hist.map(([t, v]) => `${(x + Math.min(1, t / tmax) * w).toFixed(1)} ${(y + h - Math.max(0, Math.min(1.08, v / vm)) * h).toFixed(1)}`).join('L')}" fill="none" stroke="${YEL}" stroke-width="2.2"/>`;
  g += T(x + w, y + h + 16, '시간 →', 'qs', 'end');
  return g;
};

/* =========================================================
   ovc323 — OVCRf (그림 3-24) · DCHRe
   ========================================================= */
Object.assign(window.OVCTL, {
  ovs: { label: '상황', def: 'ok', rebuild: true, opts: [['ok', '정상 회생제동'], ['ov', '직류 과전압 (Pan 이선 · 정전)'], ['gp', '소자 제어 전원 저하'], ['dch', 'Pan 내림 → DCHRe 자연 방전']] },
  ovgo: { label: '다시', def: 'x', opts: [['go', '▶ 처음부터']], live: () => { SC.ovc.t = 0; SC.ovc.st = null; return false; } },
});
const OVTXT = {
  ok: [[0, '회생제동: 유도전동기(발전기) → 인버터가 직류로 → <b>FC</b> → 전차선으로 되돌림']],
  ov: [[0, '회생제동 중'], [3, '<b>팬터그래프 이선 · 전차선 정전</b> → 회생 전력이 나갈 곳이 없음 → FC 전압 급상승'], [4.2, '주 변환장치가 먼저 <b>전기제동 출력을 줄임</b>'], [6, 'DCPT가 FC 전압 <b>설정치 초과</b> 검출 → 제어회로 → 게이트 신호'], [6.3, '<b>OVCRf ON</b> → FC 전하를 <b>과전압 저항기(OVRe)</b>로 방전 → 주 변환장치 · SIV 보호']],
  gp: [[0, '동력 · 제동 운전 중'], [3, '<b>전력변환 소자의 제어 전원 저하</b> (게이트 전원 이상 검지) → 스위칭 불가 → 소자 파괴 우려'], [3.3, '<b>즉시 소자 OFF</b> + 동시에 <b>OVCRf ON</b> → FC 방전 → 확실히 보호']],
  dch: [[0, '팬터그래프 상승, FC 충전된 상태'], [2, '<b>팬터그래프 내림</b> (견인 회로 전원 차단) → FC에 <b>잔류 전하</b>'], [2.4, 'FC에 병렬인 <b>방전 저항기(DCHRe)</b>가 잔류 전하를 <b>자연 방전</b> (실제 수 분 → 화면 15초)'], [17, '검수 작업은 Pan을 내리고 <b>수 분</b> 기다린 뒤 <b>FC 전압을 다시 확인</b>하고 시작']],
};
function ovState(sc, t) {
  // 반환: v(FC 전압, 정격 = 0.8), rg(회생 전류 0~1), ov(OVCRf 통전), out(전차선으로 나감), inv(소자 동작), dch(DCHRe 전류), pan
  const r = { v: 0.8, rg: 1, ov: 0, out: 1, inv: 1, dch: 0.05, pan: 1, gate: 0, det: 0, gpe: 0 };
  if (sc === 'ok') return r;
  if (sc === 'ov') {
    if (t < 3) return r;
    r.out = 0; r.pan = 0;
    const vv = t < 4.2 ? 0.8 + 0.12 * (t - 3) : 0.944 + 0.06 * (t - 4.2);
    if (t < 6.3) { r.rg = t < 4.2 ? 1 : Math.max(0.35, 1 - (t - 4.2) * 0.4); r.v = vv; r.det = t > 5.4 ? 1 : 0; if (t >= 6) r.gate = 1; return r; }
    r.rg = 0; r.inv = 0; r.gate = 1; r.det = 1; const vt = 0.944 + 0.06 * 2.1; r.v = vt * Math.exp(-(t - 6.3) / 0.6); r.ov = r.v > 0.03 ? 1 : 0; if (!r.ov) r.gate = 0; return r;
  }
  if (sc === 'gp') {
    if (t < 3) return r;
    r.gpe = 1; r.inv = 0; r.rg = 0; if (t < 3.3) return r;
    r.gate = 1; r.v = 0.8 * Math.exp(-(t - 3.3) / 0.6); r.ov = r.v > 0.03 ? 1 : 0; if (!r.ov) r.gate = 0; return r;
  }
  // dch
  r.rg = 0; r.inv = 0; r.out = 0;
  if (t < 2) { r.dch = 0.05; return r; }
  r.pan = 0; r.v = 0.8 * Math.exp(-(t - 2) / 4.5); r.dch = r.v; return r;
}
function buildOVC(S) {
  return `<g id="ovroot"></g>`;
}
function renderOVC(S, me) {
  const sc = V(S, 'ovs'), t = me.t, r = ovState(sc, t);
  if (!me.h || me.sc !== sc) { me.h = []; me.sc = sc; }
  if (!me.h.length || t - me.h[me.h.length - 1][0] > 0.05) me.h.push([t, r.v]);
  let h = '';
  const YT = 200, YB = 470, xF = 420, xD = 520, xO = 640, xP = 760;
  h += T(20, 30, sc === 'dch' ? '3.2.2.4 방전 저항기 (DCHRe : DisCHarge Resistor)' : '3.2.2.3 과전압 방전 사이리스터 (OVCRf : Over Voltage Discharging Thyristor) — 그림 3-24', 'q1', 'start', '#e8ecef');
  // 전차선 · Pan · 전차선 쪽 기기
  h += `<path d="M40 80H330" stroke="${INK}" stroke-width="2"/>` + T(40, 72, '전차선', 'q3', 'start');
  const py = r.pan ? 82 : 100;
  h += `<path d="M110 ${py}L130 ${py + 18}L150 ${py}M130 ${py + 18}V130" fill="none" stroke="${r.pan ? INK : RED}" stroke-width="2"/>` + (r.pan ? '' : T(160, 112, sc === 'dch' ? 'Pan 내림' : 'Pan 이선!', 'q3', 'start', RED));
  h += `<path d="M130 130V150" stroke="${INK}" stroke-width="2"/>` + BOX(70, 150, 200, 46, '전차선 쪽 기기', r.out && r.pan, BLU, '직류: L1 · FL / 교류: 컨버터 · MT');
  const back = r.out && r.pan && r.rg > 0;
  h += P(`M270 ${YT}H${xP + 70}`, back || r.v > 0.05, back ? BLU : YEL) + P(`M330 ${YB}H${xP + 70}`, back || r.v > 0.05, back ? BLU : YEL) + P(`M270 190V${YT}`, back, BLU) + `<path d="M170 196V${YB}H330" fill="none" stroke="${LINE}" stroke-width="1.7"/>`;
  if (back) h += `<path d="M360 ${YT - 10}l-14 -6v12z" fill="${BLU}"/>` + T(380, YT - 12, '회생 전력 → 전차선', 'qs', 'start', BLU);
  h += T(xP + 76, YT + 5, 'DC +', 'qs', 'start') + T(xP + 76, YB + 5, 'DC −', 'qs', 'start');
  // FC
  h += `<path d="M${xF} ${YT}V320M${xF} 329V${YB}" stroke="${INK}" stroke-width="2"/>` + CAPV(xF, 320, r.v > 0.05) + T(xF - 22, 330, 'FC', 'qm', 'end', r.v > 0.05 ? YEL : null);
  const fr = Math.min(1, r.v / 1.1);
  h += `<rect x="${xF + 22}" y="280" width="12" height="90" fill="none" stroke="${LINE}"/><rect x="${xF + 22}" y="${370 - 90 * fr}" width="12" height="${90 * fr}" fill="${r.v > 0.95 ? RED : YEL}" opacity="0.85"/>`;
  // DCHRe
  h += `<path d="M${xD} ${YT}V290" stroke="${INK}" stroke-width="2"/>` + RES(xD, 290, 70, r.dch > 0.1, ORG, 'DCHRe') + `<path d="M${xD} 360V${YB}" stroke="${INK}" stroke-width="2"/>`;
  if (r.dch > 0.1) h += P(`M${xF + 40} 250H${xD - 12}V300`, true, ORG, 2) + T(xD - 12, 245, '잔류 전하 방전', 'qs', 'end', ORG);
  // OVRe + OVCRf
  h += `<path d="M${xO} ${YT}V240" stroke="${INK}" stroke-width="2"/>` + RES(xO, 240, 60, r.ov, RED, 'OVRe') + `<path d="M${xO} 300V330" stroke="${INK}" stroke-width="2"/>`;
  h += `<path d="M${xO - 12} 330H${xO + 12}L${xO} 348Z" fill="${r.ov ? RED : 'none'}" stroke="${r.ov ? RED : INK}" stroke-width="1.8"/><path d="M${xO - 12} 348H${xO + 12}M${xO} 348V${YB}" stroke="${r.ov ? RED : INK}" stroke-width="2"/><path d="M${xO - 4} 343L${xO - 22} 360" stroke="${r.gate ? YEL : INK}" stroke-width="1.6"/>` + T(xO + 18, 345, 'OVCRf', 'qm', 'start', r.ov ? RED : null);
  if (r.ov) h += P(`M${xO + 30} ${YT + 12}V${YB - 14}`, true, RED, 2) + T(xO + 36, 400, '방전 전류', 'qs', 'start', RED);
  // DCPT
  h += `<path d="M${xP} ${YT}V230" stroke="${INK}" stroke-width="2"/>` + RES(xP, 230, 50, r.det, BLU, 'DCPTre') + `<path d="M${xP} 280V310" stroke="${INK}" stroke-width="2"/>` + BOX(xP - 36, 310, 72, 34, 'DCPT', r.det, BLU) + `<path d="M${xP} 344V${YB}" stroke="${INK}" stroke-width="2"/>`;
  h += P(`M${xP + 36} 327H${xP + 70}V560H600`, r.det, BLU, 2);
  // INV · IM
  h += BOX(xP + 110, 270, 90, 130, r.inv ? (r.rg > 0 ? '인버터 (회생)' : '인버터') : '소자 OFF', r.inv, GRN) + `<path d="M${xP + 70} ${YT}H${xP + 155}V270M${xP + 70} ${YB}H${xP + 155}V400" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
  h += `<circle cx="${xP + 155}" cy="${YB + 70}" r="30" fill="#0d1114" stroke="${r.rg > 0 ? GRN : INK}" stroke-width="2"/>` + T(xP + 155, YB + 75, 'IM', 'qm', 'middle') + T(xP + 155, YB + 118, r.rg > 0 ? '발전기로 작용' : '', 'qs', 'middle', GRN);
  h += `<path d="M${xP + 155} 400V${YB + 40}" stroke="${r.rg > 0 ? GRN : INK}" stroke-width="2"/>`;
  // 게이트 회로 (그림 3-24 왼쪽)
  h += BOX(60, 520, 110, 30, 'DC 100V', true, INK) + `<path d="M115 550V570" stroke="${INK}" stroke-width="1.8"/>` + BOX(60, 570, 110, 40, '게이트 전원', !r.gpe, r.gpe ? RED : YEL) + (r.gpe ? T(115, 630, '전원 이상!', 'qs', 'middle', RED) : '');
  h += P('M115 610V650', r.gpe, RED, 2) + BOX(50, 650, 130, 40, '제어회로로', r.gpe, RED, '(전원 이상검지)');
  h += `<path d="M170 590H220" stroke="${INK}" stroke-width="1.8"/>` + BOX(220, 570, 110, 40, '게이트 회로', r.gate, YEL) + BOX(220, 650, 110, 40, '게이트 신호', r.gate, YEL) + P('M275 650V610', r.gate, YEL, 2);
  h += P(`M330 590H${xO - 40}V360H${xO - 22}`, r.gate, YEL, 2) + T(600, 556, '제어회로 (설정치 비교)', 'qs', 'end', r.det ? BLU : null);
  h += `<path d="M600 560H400V670H330" fill="none" stroke="${r.det ? BLU : LINE}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  // 오른쪽: 그래프 + 설명
  const gx = 1040, gy = 90;
  h += graph(gx, gy, 520, 230, me.h, sc === 'dch' ? 20 : 12, [[0.8, '평소', LINE], [1.05, '설정치', RED]], 'FC 전압 (이해용 모양, 교재에 수치 없음)', 1.25);
  const L = OVTXT[sc].filter(([tt]) => tt <= t);
  L.slice(-4).forEach(([tt, s], i, a) => { h += `<foreignObject x="${gx}" y="${360 + i * 46}" width="530" height="46"><div xmlns="http://www.w3.org/1999/xhtml" style="font:14px var(--kr);line-height:1.35;color:${i === a.length - 1 ? '#ffcf5a' : '#aab3ba'}">${f1(tt)}초 · ${s}</div></foreignObject>`; });
  $('ovroot').innerHTML = h;
}
SC.ovc = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'ovs'),
  build: S => { SC.ovc.t = 0; SC.ovc.h = []; return `<g id="ovroot"></g>`; },
  tick: (dt, S) => { const me = SC.ovc; if (!$('ovroot')) return; me.t += Math.min(dt, 0.1); renderOVC(S, me); },
};
TOPICS.push({
  id: 'ovc323', tab: 'ch3', ic: 'OVR', name: '과전압 방전 사이리스터 OVCRf · 방전 저항기 DCHRe (3.2.2.3 · 3.2.2.4, 그림 3-24)', scene: 'ovc', pins: [], no3d: true,
  get ctl() { return ['ov_ovs', 'ov_ovgo']; },
  steps: [
    { set: { ovs: 'ok' }, cap: '<b>OVCRf</b> = Over Voltage Discharging Thyristor. 평소 회생제동: 유도전동기가 발전기 → 인버터가 직류로 → <b>FC</b> → 전차선으로 되돌림. OVCRf는 꺼져 있어요.', dur: 9000 },
    { set: { ovs: 'ov' }, cap: '<b>(1) 개요 · (3) 1) 직류 과전압</b>: 회생 중 <b>정전 · 팬터그래프 이선</b> → 회생 못 한 전력 → FC 전압 급상승 → 먼저 전기제동 출력 감소 → 그래도 기준치 초과 → <b>OVCRf ON</b> → FC 전하를 <b>OVRe</b>로 방전. 주 변환장치 · SIV를 직류 과전압에서 보호.', dur: 14000 },
    { set: { ovs: 'ov' }, cap: '<b>(2) 구성 (그림 3-24)</b>: 게이트 회로 · 게이트 전원(DC 100V) · <b>과전압 저항기(OVRe)</b> · FC 전압 검출용 <b>직류 계기용변압기(DCPT)</b>. DCPT 검출값이 설정치를 넘으면 제어회로 → 게이트 신호.', dur: 13000 },
    { set: { ovs: 'gp' }, cap: '<b>(3) 2) 소자 제어 전원 저하</b>: 스위칭이 안 되면 소자가 파괴될 수 있음 → <b>즉시 소자 OFF</b> + 동시에 <b>OVCRf</b>로 FC 방전 → 확실히 보호.', dur: 11000 },
    { set: { ovs: 'dch' }, cap: '<b>3.2.2.4 방전 저항기 DCHRe</b>(DisCHarge Resistor): Pan을 내리거나 견인 회로 전원을 끊어도 FC에 <b>잔류 전하</b> → FC에 <b>병렬</b>인 DCHRe가 <b>자연 방전</b>. 검수 땐 Pan 내리고 <b>수 분</b> 뒤 FC 전압을 <b>다시 확인</b>하고 작업.', dur: 21000 },
  ].map(x => ({ at: [1300, 772], ...x })),
});
TABLES.ovc323 = [{ title: 'OVCRf · DCHRe 비교', head: ['', 'OVCRf (과전압 방전 사이리스터)', 'DCHRe (방전 저항기)'], rows: [
  ['언제', '직류 과전압 검지 시 (회생 중 정전 · Pan 이선) · 소자 제어 전원 저하 시', 'Pan을 내리거나 견인 회로 전원을 차단한 뒤'],
  ['어떻게', 'DCPT가 FC 전압 설정치 초과 검출 → 게이트 신호 → OVCRf ON → OVRe로 방전 (빠름)', 'FC에 병렬로 늘 연결 → 잔류 전하 자연 방전 (수 분)'],
  ['구성', '게이트 회로 · 게이트 전원(DC 100V) · OVRe · DCPT', '저항기'],
  ['목적', '주 변환장치 · SIV를 직류 과전압으로부터 보호', '잔류 전하 제거 → 검수 시 안전 (수 분 뒤 FC 전압 재확인)'],
] }];

/* =========================================================
   fl323 — 필터리액터 (그림 3-25)
   ========================================================= */
Object.assign(window.OVCTL, {
  flv: { label: '보기', def: 'flt', rebuild: true, opts: [['flt', '① 역할 (전기 필터)'], ['str', '② 구조 (그림 3-25)']] },
  flin: { label: '전차선', def: 'rip', opts: [['rip', '맥류 · 고조파'], ['sur', '이상 충격전압']] },
  flsys: { label: '구간', def: 'DC', opts: [['DC', '직류 구간'], ['AC', '교류 구간']] },
});
function renderFL(S, me) {
  const v = V(S, 'flv'), t = me.t; let h = '';
  if (v === 'flt') {
    const sys = V(S, 'flsys'), dc = sys === 'DC', sur = V(S, 'flin') === 'sur', y = 200;
    h += T(20, 30, '3.2.3.1 필터리액터의 역할 — 직류 구간에서만 사용', 'q1', 'start', '#e8ecef');
    h += `<path d="M40 70H360" stroke="${INK}" stroke-width="2"/>` + T(40, 62, dc ? '전차선 DC 1,500V (변전소에서 교류를 정류한 맥류)' : '전차선 AC 25,000V', 'q3', 'start');
    h += `<path d="M100 72L120 90L140 72M120 90V${y}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    h += P(`M120 ${y}H180`, true, dc ? YEL : ORG) + `<path d="M180 ${y}a8 8 0 0 1 16 0" fill="none" stroke="${YEL}" stroke-width="2"/>` + T(188, y - 16, 'MCB', 'qs', 'middle');
    // 교직절환기
    h += P(`M196 ${y}H240`, true, dc ? YEL : ORG) + `<circle cx="244" cy="${y}" r="3" fill="${INK}"/><path d="M244 ${y}L272 ${dc ? y - 14 : y + 14}" stroke="${INK}" stroke-width="2.2"/>` + T(258, y - 26, '교직절환기', 'qs', 'middle') + T(280, y - 14, 'DC', 'qs', 'start', dc ? YEL : null) + T(280, y + 24, 'AC → MT · 컨버터', 'qs', 'start', !dc ? ORG : null);
    if (!dc) h += P(`M276 ${y + 14}V${y + 90}H420`, true, ORG) + BOX(420, y + 70, 160, 40, '주변압기 · 컨버터', true, ORG) + P(`M580 ${y + 90}H700V${y + 10}`, true, YEL);
    h += P(`M276 ${y - 14}V${y}H330`, dc, YEL);
    h += `<path d="M330 ${y}H338M358 ${y}H366" stroke="${INK}" stroke-width="2"/><path d="M338 ${y - 9}V${y + 9}M358 ${y - 9}V${y + 9}" stroke="${dc ? YEL : INK}" stroke-width="3"/>` + T(348, y - 16, 'L1', 'qm', 'middle');
    h += P(`M366 ${y}H420`, dc, YEL);
    h += `<path d="M420 ${y} q8 -16 16 0 q8 -16 16 0 q8 -16 16 0 q8 -16 16 0 q8 -16 16 0" fill="none" stroke="${dc ? YEL : INK}" stroke-width="2.6"/>` + T(460, y + 28, 'FL (필터리액터)', 'qm', 'middle', dc ? YEL : null);
    h += P(`M500 ${y}H560`, dc, YEL) + `<path d="M560 ${y}H568M588 ${y}H596" stroke="${INK}" stroke-width="2"/><path d="M568 ${y - 9}V${y + 9}M588 ${y - 9}V${y + 9}" stroke="${dc ? YEL : INK}" stroke-width="3"/>` + T(578, y - 16, 'L2', 'qm', 'middle');
    h += P(`M596 ${y}H760`, true, YEL) + `<path d="M700 ${y}V${y + 34}M686 ${y + 34}H714M686 ${y + 42}H714M700 ${y + 42}V${y + 70}" stroke="${INK}" stroke-width="2.2"/>` + T(724, y + 44, 'FC', 'qm', 'start');
    h += BOX(760, y - 30, 120, 60, '주 변환장치', true, GRN, '(인버터)');
    if (dc) h += `<rect x="404" y="${y - 50}" width="330" height="140" rx="10" fill="none" stroke="${BLU}" stroke-width="1.4" stroke-dasharray="6 5"/>` + T(570, y + 110, '리액터(FL) + 콘덴서(FC) = 전기 필터 회로', 'q3', 'middle', BLU);
    // 파형
    const wave = (x0, y0, w, hh, f, lab, col) => { let d = ''; for (let i = 0; i <= 120; i++) { const tt = t * 1.2 + i / 120 * 2, vv = f(tt); d += (i ? 'L' : 'M') + (x0 + i / 120 * w).toFixed(1) + ' ' + (y0 + hh / 2 - vv * hh / 2).toFixed(1); } return `<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" fill="#0a0d10" stroke="#3a4148"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>` + T(x0, y0 - 8, lab, 'q3', 'start'); };
    const sp = tt => sur ? Math.max(0, 1 - Math.abs(((tt + 0.3) % 2) - 1) * 14) * 0.9 : 0;
    const raw = tt => 0.45 + 0.22 * Math.abs(Math.sin(tt * Math.PI * 6)) - 0.11 + 0.06 * Math.sin(tt * 61) + sp(tt);
    const flt = tt => 0.45 + 0.012 * Math.sin(tt * Math.PI * 6) + sp(tt) * 0.08;
    if (dc) { h += wave(100, 440, 400, 150, raw, '전차선 쪽 전압 (맥류 · 고조파 · ' + (sur ? '이상 충격전압' : '리플') + ')', ORG) + wave(620, 440, 400, 150, flt, '주 변환장치 입력 (FC 전압)', YEL); h += `<path d="M520 515H600" stroke="${BLU}" stroke-width="2"/><path d="M600 515l-12 -6v12z" fill="${BLU}"/>` + T(560, 505, 'FL + FC', 'qs', 'middle', BLU); }
    else h += T(100, 470, '교류 구간: 교직절환기가 AC 쪽 → 주변압기 · 컨버터로 직류를 만듦 → 필터리액터는 쓰지 않음', 'q2', 'start', ORG);
    h += `<foreignObject x="1100" y="60" width="470" height="420"><div xmlns="http://www.w3.org/1999/xhtml" style="font:14.5px var(--kr);line-height:1.55;color:#d8dde2">
      <b style="color:#ffcf5a">어디에</b>: M · M′차의 <b>L1 차단기와 L2 차단기 사이</b>에 직렬 접속.<br><br>
      <b style="color:#ffcf5a">왜</b>: 직류 1,500V는 철도변전소에서 교류를 정류한 <b>맥류</b> → 고조파 전압(<b>ripple voltage</b>)이 많음.<br><br>
      <b style="color:#ffcf5a">어떻게</b>: 뒤의 <b>FC</b>와 함께 리액터 + 콘덴서 <b>전기 필터</b> → 견인 · 고압회로의 <b>고조파</b>, 전차선의 <b>이상 충격전압</b> 등 노이즈(기계 작동을 방해하는 불필요한 전기신호)를 흡수 → 주 변환장치 입력부에 이상전압이 못 들어감.</div></foreignObject>`;
  } else {
    h += T(20, 30, '3.2.3.2 필터리액터의 구조 (그림 3-25)', 'q1', 'start', '#e8ecef');
    const cx = 520, cy = 360, R = 150, Lh = 420; // 옆으로 누운 빈 원통
    h += `<ellipse cx="${cx - Lh / 2}" cy="${cy}" rx="60" ry="${R}" fill="#0d1114" stroke="${INK}" stroke-width="2"/>`;
    h += `<path d="M${cx - Lh / 2} ${cy - R}H${cx + Lh / 2}M${cx - Lh / 2} ${cy + R}H${cx + Lh / 2}" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i < 16; i++) { const x = cx - Lh / 2 + 30 + i * 24; h += `<path d="M${x} ${cy - R}a52 ${R} 0 0 1 0 ${2 * R}" fill="none" stroke="${ORG}" stroke-width="5" opacity="0.75"/>`; }
    h += `<ellipse cx="${cx + Lh / 2}" cy="${cy}" rx="60" ry="${R}" fill="#0d1114" stroke="${INK}" stroke-width="2"/><ellipse cx="${cx + Lh / 2}" cy="${cy}" rx="30" ry="${R * 0.55}" fill="#05070a" stroke="${INK}" stroke-width="1.6"/>`;
    h += `<rect x="${cx - Lh / 2 - 70}" y="${cy - R - 20}" width="22" height="${2 * R + 40}" fill="none" stroke="${BLU}" stroke-width="2"/><rect x="${cx + Lh / 2 + 48}" y="${cy - R - 20}" width="22" height="${2 * R + 40}" fill="none" stroke="${BLU}" stroke-width="2"/>`;
    // 바람
    for (let i = 0; i < 10; i++) { const k = ((t * 0.5 + i / 10) % 1), x = cx - Lh / 2 - 40 + k * (Lh + 140), yy = cy + (i % 5 - 2) * 22; h += `<path d="M${x} ${yy}h-26" stroke="${BLU}" stroke-width="2" opacity="${0.3 + 0.7 * Math.sin(k * Math.PI)}"/>`; }
    // 송풍기
    const fx = cx - Lh / 2 - 150, a = (t * 600) % 360;
    h += `<circle cx="${fx}" cy="${cy}" r="62" fill="#0d1114" stroke="${GRN}" stroke-width="2"/><g transform="rotate(${a} ${fx} ${cy})">${[0, 120, 240].map(d => `<path d="M${fx} ${cy}l${(48 * Math.cos(d * Math.PI / 180)).toFixed(1)} ${(48 * Math.sin(d * Math.PI / 180)).toFixed(1)}" stroke="${GRN}" stroke-width="9" stroke-linecap="round" opacity="0.7"/>`).join('')}</g>`;
    h += T(fx, cy + 90, '송풍 전동기 FLBFM', 'qm', 'middle', GRN) + T(fx, cy + 110, '(Filter Reactor Fan Motor)', 'qs', 'middle') + T(fx, cy - 80, '필터리액터 송풍기 측', 'q3', 'middle');
    h += BOX(fx - 70, 120, 140, 40, 'SIV 출력 AC 440V', true, GRN) + P(`M${fx} 160V${cy - 62}`, true, GRN) + T(fx + 10, 220, '송풍기모터 단자', 'qs', 'start');
    h += T(cx, cy - R - 34, '필터리액터 측 — 가운데가 빈 원통형', 'q3', 'middle') + T(cx, cy + R + 36, '코일: 평각 알루미늄 선을 원통형으로 감아 절연통에 세로로 넣음', 'q3', 'middle', ORG) + T(cx + Lh / 2 + 60, cy + R + 60, '양쪽 알루미늄 프레임으로 고정', 'q3', 'middle', BLU);
    h += `<foreignObject x="1110" y="90" width="460" height="400"><div xmlns="http://www.w3.org/1999/xhtml" style="font:14.5px var(--kr);line-height:1.6;color:#d8dde2">
      ① <b>가운데가 빈 원통형</b><br>② 코일 = <b style="color:#ff8a5a">평각 알루미늄 선</b>을 원통형으로 감아 <b>절연통</b>에 <b>세로 방향</b>으로 넣음<br>③ 양측을 <b style="color:#5ad1ff">알루미늄 프레임</b>으로 고정<br>④ 생기는 열은 <b style="color:#5fd38d">송풍 전동기(FLBFM)</b> 바람으로 <b>강제 냉각</b><br>⑤ FLBFM은 <b>SIV 출력 전원(AC 440V)</b>으로 회전</div></foreignObject>`;
  }
  $('flroot').innerHTML = h;
}
SC.fl = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'flv'),
  build: S => { SC.fl.t = 0; return `<g id="flroot"></g>`; },
  tick: (dt, S) => { const me = SC.fl; if (!$('flroot')) return; me.t += Math.min(dt, 0.1); renderFL(S, me); },
};
TOPICS.push({
  id: 'fl323', tab: 'ch3', ic: 'FL', name: '필터리액터 FL — 역할 · 구조 (3.2.3, 그림 3-25)', scene: 'fl', pins: [], no3d: true,
  get ctl() { return V(window.__S || {}, 'flv') === 'flt' ? ['ov_flv', 'ov_flsys', 'ov_flin'] : ['ov_flv']; },
  steps: [
    { set: { flv: 'flt', flsys: 'DC', flin: 'rip' }, cap: '<b>필터리액터(FL)</b>는 <b>직류 구간</b>에서만 사용. 전차선 DC 1,500V는 변전소에서 교류를 정류한 <b>맥류</b> → 고조파(리플) 전압이 많아요. FL은 <b>L1과 L2 사이</b>에 직렬.', dur: 12000 },
    { set: { flv: 'flt', flsys: 'DC', flin: 'sur' }, cap: '뒤의 <b>FC</b>와 함께 <b>리액터 + 콘덴서 필터</b> → 고조파 · <b>이상 충격전압</b> 같은 노이즈를 흡수 → 주 변환장치 입력부에 이상전압이 못 들어가요.', dur: 11000 },
    { set: { flv: 'flt', flsys: 'AC' }, cap: '<b>교류 구간</b>에서는 교직절환기가 AC 쪽 → 주변압기 · 컨버터 → 필터리액터는 쓰지 않아요.', dur: 8000 },
    { set: { flv: 'str' }, cap: '<b>구조 (그림 3-25)</b>: 가운데가 빈 원통형. 코일은 <b>평각 알루미늄 선</b>을 원통형으로 감아 절연통에 세로로 넣고 양쪽을 알루미늄 프레임으로 고정. 열은 <b>FLBFM</b>(SIV AC 440V로 회전) 바람으로 강제 냉각.', dur: 13000 },
  ].map(x => ({ at: [1300, 772], ...x })),
});

/* =========================================================
   lb324 — 차단기 (Line Breaker): L1 고속도차단기 기구 · L2 · CHR · L3
   ========================================================= */
Object.assign(window.OVCTL, {
  lbv: { label: '보기', def: 'mech', rebuild: true, opts: [['box', '① 차단기 함 (그림 3-26)'], ['mech', '② L1 고속도차단기 (그림 3-27 ~ 3-30)'], ['l23', '③ L2 · CHR · L3 (그림 3-31)']] },
  lbs: { label: 'L1', def: 'pre', opts: [['pre', '투입 전'], ['on', '투입'], ['off', '평상시 차단'], ['trip', '사고 차단'], ['rst', '사고 후 복귀']], live: () => true },
  lbq: { label: '순서', def: 'on', rebuild: true, opts: [['on', '투입 (L3 → L2)'], ['off', '차단 (L2 → L3)'], ['bad', 'CHR 없이 바로 넣었다면']] },
});
const LBT = {
  pre: ['그림 3-27 L1 투입 전', '이동 접촉부가 고정 접촉부에서 떨어져 있음 → 팬터그래프에서 오는 전력 공급 중단. 롤러는 <b>지지 레버의 홈</b>에 끼어 있음.'],
  on: ['그림 3-28 L1 투입', '<b>L1 전자코일 여자</b> → <b>투입 코어</b>를 밂 → 복귀 스프링을 누르고, 회전 레버가 <b>롤러를 지점</b>으로 밀려 <b>차단 스프링</b> 힘을 이기고 이동 접촉부가 고정 접촉부에 접촉 → SIV 회로 · 견인 회로(인버터)에 전력. <b>L1(C)</b>는 투입 코어와 연동 → <b>a접점</b> 붙음.'],
  off: ['그림 3-29 L1 평상시 차단', '<b>L1 전자코일 무여자</b> → 회전 레버가 <b>복귀 스프링</b> 힘으로 되돌아가 이동 접촉부가 떨어짐 → SIV 회로 · 견인 회로 개방. L1(C)는 투입 코어와 함께 이동 → <b>a접점 개방, b접점</b> 붙음.'],
  trip: ['그림 3-30 L1 사고 차단', '과전류 등 → <b>L1(T) 트립 코일</b> 여자 → 트립 코어가 <b>트립 레버</b>를 밂 → <b>지지 레버</b>가 아래로 → 롤러가 홈에서 <b>벗겨짐</b> → <b>차단 스프링</b> 힘으로 회전 레버가 빠르게 움직여 접촉부가 신속히 떨어짐. L1은 여자 유지 → <b>L1(C) a + L1(T) a</b> 둘 다 접촉.'],
  rst: ['사고 차단 후 복귀', '운전실 <b>MCBOS</b>와 <b>리셋 스위치(RS)</b> 취급 → L1(C) 전자코일 무여자 → 투입 코어가 복귀 스프링으로 돌아오며 회전 레버 복원 → 롤러가 지지 레버의 홈에 <b>다시 끼워짐</b> → 평상시 차단 상태.'],
};
// 기구 목표 값: c 투입 코어(0~1), k 접촉(0~1), tr 롤러 빠짐(0~1), tc 트립 코어
const LBG = { pre: { c: 0, k: 0, tr: 0, tc: 0 }, on: { c: 1, k: 1, tr: 0, tc: 0 }, off: { c: 0, k: 0, tr: 0, tc: 0 }, trip: { c: 1, k: 0, tr: 1, tc: 1 }, rst: { c: 0, k: 0, tr: 0, tc: 0 } };
function renderLB(S, me, dt) {
  const v = V(S, 'lbv'); let h = '';
  if (v === 'box') {
    h += T(20, 30, '3.2.4 차단기 (Line Breaker) — 차단기 함 (그림 3-26)', 'q1', 'start', '#e8ecef');
    h += `<rect x="80" y="90" width="820" height="420" rx="10" fill="#0d1114" stroke="${INK}" stroke-width="2"/>` + T(490, 80, 'M · M′차 차체 측면 프레임 밑 차단기 함(Box)', 'q3', 'middle');
    const it = [[110, 130, 220, 150, 'L1', '고속도차단기 1개', YEL], [360, 130, 160, 150, 'L2', '차단기', GRN], [550, 130, 160, 150, 'L3', '차단기', GRN], [110, 320, 220, 150, 'L1용 강제 차단 기구', '', RED], [360, 320, 160, 150, 'CHR', '충전 저항기', ORG], [550, 320, 320, 150, '계전기 유닛 (Unit)', '', BLU]];
    it.forEach(([x, y, w, hh, a, b, c]) => { h += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="8" fill="none" stroke="${c}" stroke-width="2"/>` + T(x + w / 2, y + hh / 2, a, 'q1', 'middle', c) + T(x + w / 2, y + hh / 2 + 24, b, 'q3', 'middle'); });
    h += `<foreignObject x="960" y="100" width="610" height="420"><div xmlns="http://www.w3.org/1999/xhtml" style="font:15px var(--kr);line-height:1.6;color:#d8dde2">
      <b style="color:#ffcf5a">어디에</b>: 유도전동기가 달린 <b>구동차(M, M′차)</b> 차체 측면 프레임 밑 함 속.<br>
      <b style="color:#ffcf5a">무엇이</b>: 고속도차단기 <b>L1</b> 1개, 차단기 <b>L2 · L3</b> 2개, <b>충전 저항기(CHR)</b>, 계전기 유닛, L1용 강제 차단 기구.<br>
      <b style="color:#ffcf5a">역할</b>: L1 · L2 · L3는 <b>SIV 회로와 견인 회로를 개폐</b>. 특히 <b>L1</b>은 <b>직류 구간</b> 운행 중 견인 회로 이상 시 주 접촉부를 차단해 SIV 회로 · 견인 회로를 보호하는 <b>고속도차단기</b>.</div></foreignObject>`;
  } else if (v === 'mech') {
    const sk = V(S, 'lbs'), g = LBG[sk]; me.g = me.g || { ...LBG.pre };
    const G = me.g, sp = sk === 'trip' ? 9 : 3.2;
    Object.keys(g).forEach(k => { const d = g[k] - G[k]; G[k] += Math.sign(d) * Math.min(Math.abs(d), dt * (k === 'k' && sk === 'trip' ? 12 : sp)); });
    if (sk === 'rst' && G.tr > 0.02) G.c = Math.max(G.c, 0); // 복귀: 코어 먼저 돌아오고 롤러가 홈으로
    const closed = G.k > 0.92, Lc = G.c > 0.5, Ta = G.tr > 0.5;
    h += T(20, 30, `3.2.4.1 L1 차단기 (고속도차단기 : High Speed Circuit Breaker) — ${LBT[sk][0]}`, 'q1', 'start', '#e8ecef');
    h += T(20, 54, '교재 각주: 그림 3-27 ~ 3-30은 작동 · 보조 접점 설명용 그림으로 실제 차량의 구조와 다름', 'q3', 'start', '#8a939b');
    // 주 회로 (왼쪽 → 위 → 접촉부 → 오른쪽)
    const on = closed;
    h += `<path d="M90 110l20 -20l20 20l-20 20z M140 110l20 -20l20 20l-20 20z" fill="none" stroke="${INK}" stroke-width="2"/>` + T(200, 104, '팬터그래프', 'qs', 'start');
    h += P('M135 130V170', true) + `<path d="M126 172a9 9 0 0 1 18 0M126 182a9 9 0 0 1 18 0" fill="none" stroke="${YEL}" stroke-width="2"/>` + T(150, 182, '주차단기', 'qs', 'start');
    h += P('M135 184V230L160 262', true) + T(150, 236, '교직절환기', 'qs', 'start') + T(164, 280, 'DC', 'qs', 'start');
    h += P('M160 262V300H290V170H560', true);
    // 고정 접촉부 · 이동 접촉부
    const pvx = 640, pvy = 520, topY = 230, topX = 600 + G.k * 52 - G.tr * 8, rx = pvx - G.tr * 10, ry = pvy + G.tr * 26;
    h += P(`M560 170H${topX - 4}V${topY - 18}`, true) + `<rect x="${topX - 10}" y="${topY - 18}" width="12" height="26" fill="${on ? YEL : '#d9a63b'}"/>`;
    h += `<rect x="664" y="${topY - 20}" width="14" height="30" fill="#d9a63b"/><rect x="678" y="${topY - 26}" width="70" height="42" rx="4" fill="#1a2030" stroke="${PUR}" stroke-width="1.6"/>` + T(700, topY + 40, '고정 접촉부', 'qs', 'middle') + T(topX - 4, topY - 30, '이동 접촉부', 'qs', 'middle', on ? YEL : null);
    h += P(`M748 ${topY - 5}H900V560`, on) + `<path d="M900 300 q-14 10 0 20 q-14 10 0 20 q-14 10 0 20" fill="none" stroke="${on ? YEL : INK}" stroke-width="2"/>` + T(916, 330, '필터리액터', 'qs', 'start');
    h += `<path d="M900 140V${topY - 5}" stroke="${on ? GRN : LINE}" stroke-width="2"/><path d="M900 132l-7 12h14z" fill="${on ? GRN : LINE}"/>` + T(916, 140, 'SIV', 'qs', 'start', on ? GRN : null);
    h += `<path d="M886 420H914M886 428H914M886 470H914M886 478H914" stroke="${INK}" stroke-width="2"/>` + T(924, 430, 'L2', 'qs', 'start') + T(924, 480, 'L3', 'qs', 'start') + `<path d="M900 560l-7 -12h14z" fill="${on ? YEL : LINE}"/>` + T(916, 566, '인버터', 'qs', 'start');
    if (on) h += `<path d="M300 160h40" stroke="${BLU}" stroke-width="3"/><path d="M344 160l-10 -6v12z" fill="${BLU}"/><path d="M800 ${topY - 15}h40" stroke="${BLU}" stroke-width="3"/><path d="M844 ${topY - 15}l-10 -6v12z" fill="${BLU}"/>`;
    // 회전 레버 (롤러 → 위 접촉부)
    h += `<path d="M${rx} ${ry}L${topX + 2} ${topY + 8}" stroke="${PUR}" stroke-width="9" stroke-linecap="round" opacity="0.85"/>` + T(rx + 40, (ry + topY) / 2 + 30, '회전레버', 'qs', 'start');
    h += `<circle cx="${rx}" cy="${ry}" r="9" fill="#0d1114" stroke="${INK}" stroke-width="2"/>` + T(rx - 16, ry + 26, '로울러', 'qs', 'end');
    // 차단 스프링 (왼쪽 고정점 → 레버 위)
    const sx0 = 400, sy = topY - 2, sx1 = topX - 8; let sd = `M${sx0} ${sy}`; const nn = 12; for (let i = 0; i < nn; i++) sd += `L${(sx0 + (sx1 - sx0) * (i + 0.5) / nn).toFixed(1)} ${sy + (i % 2 ? 8 : -8)}`; sd += `L${sx1} ${sy}`;
    h += `<path d="M${sx0} ${sy - 18}V${sy + 18}" stroke="${INK}" stroke-width="3"/><path d="${sd}" fill="none" stroke="${INK}" stroke-width="1.8"/>` + T((sx0 + sx1) / 2, sy - 18, '차단스프링', 'qs', 'middle');
    // L1 전자코일 · 투입 코어 · 복귀 스프링
    const cy0 = 330, coreX = 470 + G.c * 46;
    h += `<rect x="330" y="${cy0 - 34}" width="190" height="68" fill="#0d1114" stroke="${Lc ? YEL : INK}" stroke-width="2.4"/>` + T(360, cy0 - 44, 'L1', 'q1', 'middle', Lc ? YEL : BLU) + T(420, cy0 + 56, '복귀스프링', 'qs', 'middle');
    h += `<path d="M350 ${cy0 + 14}l10 -22l10 22l10 -22l10 22" fill="none" stroke="${Lc ? YEL : INK}" stroke-width="1.6"/>`;
    let rs = `M${coreX - 90} ${cy0 + 18}`; for (let i = 0; i < 8; i++) rs += `l${(70 - G.c * 30) / 8} ${i % 2 ? 7 : -7}`; h += `<path d="${rs}" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
    h += `<rect x="${coreX - 100}" y="${cy0 - 8}" width="150" height="16" fill="#8a939b"/><rect x="${coreX + 50}" y="${cy0 - 22}" width="10" height="44" fill="#d8dde2"/>` + T(coreX - 20, cy0 - 14, '투입코어', 'qs', 'middle');
    // 레버를 미는 자리
    const ly = cy0, lxp = rx + (topX + 2 - rx) * ((ry - ly) / (ry - topY - 8));
    h += `<path d="M${coreX + 60} ${cy0}H${lxp}" stroke="${G.c > 0.5 ? RED : LINE}" stroke-width="2" stroke-dasharray="${G.c > 0.5 && G.tr < 0.5 ? '0' : '4 3'}"/>`;
    // L1(C) 보조 접점 (투입 코어와 연동)
    const ax = 540, ay = 400;
    h += `<path d="M${coreX + 55} ${cy0 + 22}V${ay - 14}" stroke="${INK}" stroke-width="1.6"/><circle cx="${ax - 10}" cy="${ay}" r="3" fill="none" stroke="${INK}"/><circle cx="${ax + 30}" cy="${ay}" r="3" fill="none" stroke="${INK}"/><path d="M${coreX + 45} ${ay - 2}h20" stroke="${Lc ? YEL : INK}" stroke-width="3"/>` + T(ax + 10, ay + 22, `L1(C) ${Lc ? 'a접점 붙음' : 'b접점 붙음'}`, 'qm', 'middle', Lc ? YEL : BLU);
    // L1(T) 트립 코일 · 트립 코어 · 트립 레버 · 지지 레버
    const ty0 = 520, tcx = 470 + G.tc * 30;
    h += `<rect x="330" y="${ty0 - 30}" width="190" height="60" fill="#0d1114" stroke="${G.tc > 0.5 ? RED : INK}" stroke-width="2.4"/>` + T(360, ty0 + 52, 'L1(T)', 'q1', 'middle', G.tc > 0.5 ? RED : RED) + T(470, ty0 + 52, '트립코어', 'qs', 'middle');
    h += `<path d="M350 ${ty0 + 12}l10 -22l10 22l10 -22l10 22" fill="none" stroke="${G.tc > 0.5 ? RED : INK}" stroke-width="1.6"/><rect x="${tcx - 60}" y="${ty0 - 7}" width="110" height="14" fill="#8a939b"/>`;
    h += `<path d="M${tcx + 50} ${ty0}H${tcx + 70}" stroke="${INK}" stroke-width="3"/><path d="M${tcx + 70} ${ty0 + 10}L${tcx + 82} ${ty0 - 20}" stroke="#e9d8a6" stroke-width="7" stroke-linecap="round"/>` + T(tcx + 90, ty0 + 34, '트립레버', 'qs', 'start');
    const sl0 = [pvx - 18, pvy + 10], sl1 = [800, pvy - 14 + G.tr * 30];
    h += `<path d="M${sl0[0]} ${sl0[1] + G.tr * 22}L${sl1[0]} ${sl1[1]}" stroke="#e9d8a6" stroke-width="10" stroke-linecap="round" opacity="0.9"/><path d="M${pvx - 6} ${pvy + 4 + G.tr * 20}a10 10 0 0 0 16 0" fill="none" stroke="#5a5040" stroke-width="3"/><rect x="800" y="${pvy - 36}" width="26" height="60" fill="#555c63"/>` + T(760, pvy + 40, '지지레버', 'qs', 'middle');
    // L1(T) 보조 접점
    const bx = 780, by = 430;
    h += `<path d="M${bx} ${sl1[1] - 6}V${by + 14}" stroke="${INK}" stroke-width="1.4"/><circle cx="${bx - 16}" cy="${by}" r="3" fill="none" stroke="${INK}"/><circle cx="${bx + 16}" cy="${by}" r="3" fill="none" stroke="${INK}"/><path d="M${bx - 14} ${by + (Ta ? -2 : 10)}h28" stroke="${Ta ? RED : INK}" stroke-width="3"/>` + T(bx, by - 14, `L1(T) ${Ta ? 'a접점 붙음' : 'a접점 떨어짐'}`, 'qm', 'middle', Ta ? RED : null);
    if (sk === 'trip') h += `<path d="M${tcx - 80} ${ty0 - 40}h60" stroke="${RED}" stroke-width="4"/><path d="M${tcx - 14} ${ty0 - 40}l-14 -8v16z" fill="${RED}"/>`;
    if (sk === 'on') h += `<path d="M${coreX - 140} ${cy0 - 50}h60" stroke="${RED}" stroke-width="4"/><path d="M${coreX - 74} ${cy0 - 50}l-14 -8v16z" fill="${RED}"/>`;
    // 오른쪽 설명 · 접점 표
    h += `<foreignObject x="1010" y="80" width="570" height="300"><div xmlns="http://www.w3.org/1999/xhtml" style="font:14.5px var(--kr);line-height:1.55;color:#d8dde2"><b style="color:#ffcf5a">${LBT[sk][0]}</b><br>${LBT[sk][1]}</div></foreignObject>`;
    const rows = [['', '투입 전', '투입', '평상시 차단', '사고 차단'], ['주 접촉부', '떨어짐', '접촉', '떨어짐', '떨어짐'], ['L1 전자코일', '무여자', '여자', '무여자', '여자 유지'], ['L1(C) a', '×', '◯', '×', '◯'], ['L1(T) a', '×', '×', '×', '◯']];
    const col = { pre: 1, rst: 1, on: 2, off: 3, trip: 4 }[sk];
    rows.forEach((r, i) => r.forEach((c, j) => { const x = 1020 + j * 110, y = 420 + i * 30; h += `<rect x="${x}" y="${y}" width="110" height="30" fill="${j === col && i ? 'rgba(255,207,90,0.14)' : 'none'}" stroke="#3a4148"/>` + T(x + 55, y + 20, c, i && j ? 'qm' : 'q3', 'middle', j === col && i ? YEL : null); }));
    h += T(1020, 590, 'L1이 트립되는 때: 직류 구간에서 SIV 회로 · 견인 회로의 직류전류가', 'q3', 'start') + T(1020, 610, '1,600A를 넘거나, 주 변환장치의 전력변환 소자 소손 시', 'q3', 'start', YEL);
  } else {
    const q = V(S, 'lbq'), t = me.t; me.h = me.h || [];
    // 시간 줄: on: 1초 L3 투입, 4초 L2 투입 / off: 1초 L2 차단, 2.6초 L3 차단 / bad: 1초 한 번에
    let L2 = false, L3 = false, I = 0, vc = 0;
    if (q === 'on') { L3 = t >= 1; L2 = t >= 4; const v4 = 1 - Math.exp(-3 / 0.9); if (!L3) { vc = 0; I = 0; } else if (!L2) { vc = 1 - Math.exp(-(t - 1) / 0.9); I = 0.28 * Math.exp(-(t - 1) / 0.9); } else { vc = 1 - (1 - v4) * Math.exp(-(t - 4) / 0.08); I = 0.28 * (1 - v4) / 0.08 * 0.9 * Math.exp(-(t - 4) / 0.08); } }
    if (q === 'off') { L2 = t < 1; L3 = t < 2.6; vc = 1; I = t < 1 ? 0.7 : t < 2.6 ? 0.18 : 0; }
    if (q === 'bad') { L2 = L3 = t >= 1; vc = t < 1 ? 0 : 1 - Math.exp(-(t - 1) / 0.06); I = t < 1 ? 0 : 1.0 * Math.exp(-(t - 1) / 0.12); }
    if (!me.h.length || t - me.h[me.h.length - 1][0] > 0.03) me.h.push([t, I]);
    const chr = L3 && !L2 && (q === 'on' ? t < 4 : true);
    h += T(20, 30, '3.2.4.2 L2, L3 차단기 (Unit Contactor) — 그림 3-31 L2, CHR과 L3 회로', 'q1', 'start', '#e8ecef');
    const y = 260;
    h += T(60, y - 20, 'ADCg에서', 'q3', 'start') + P(`M60 ${y}H150`, true) + `<path d="M150 ${y}H158M178 ${y}H186" stroke="${INK}" stroke-width="2"/><path d="M158 ${y - 10}V${y + 10}M178 ${y - 10}V${y + 10}" stroke="${YEL}" stroke-width="3"/>` + T(168, y - 18, 'L1', 'qm', 'middle', YEL);
    h += P(`M186 ${y}H230`, true) + `<path d="M230 ${y} q8 -16 16 0 q8 -16 16 0 q8 -16 16 0 q8 -16 16 0" fill="none" stroke="${YEL}" stroke-width="2.4"/>` + T(262, y + 28, 'FL', 'qm', 'middle') + P(`M294 ${y}H360`, true);
    h += P(`M330 ${y}V${y - 110}H400`, true, GRN) + BOX(400, y - 130, 120, 40, 'SIV로', true, GRN) + T(540, y - 104, '직류구간 / 교류구간', 'qs', 'start');
    h += P(`M360 ${y}V${y - 50}H460`, true) + P(`M360 ${y}V${y + 50}H440`, true);
    const ct = (x, yy, on, lab) => `<path d="M${x - 8} ${yy}H${x + 10 - (on ? 3 : 10)}M${x + 10 + (on ? 3 : 10)} ${yy}H${x + 28}" stroke="${on ? YEL : INK}" stroke-width="2"/><path d="M${x + 10 - (on ? 3 : 10)} ${yy - 10}V${yy + 10}M${x + 10 + (on ? 3 : 10)} ${yy - 10}V${yy + 10}" stroke="${on ? YEL : INK}" stroke-width="3.2"/>` + T(x + 10, yy - 18, lab, 'qm', 'middle', on ? YEL : null);
    h += ct(468, y - 50, L2, 'L2') + `<rect x="440" y="${y + 42}" width="60" height="16" fill="none" stroke="${chr ? ORG : INK}" stroke-width="2"/>` + T(470, y + 80, q === 'bad' ? 'CHR 없음 (가정)' : 'CHR (충전 저항기)', 'qs', 'middle', chr ? ORG : null);
    if (q === 'bad') h += `<path d="M436 ${y + 36}L504 ${y + 64}M436 ${y + 64}L504 ${y + 36}" stroke="${RED}" stroke-width="2"/>`;
    h += P(`M496 ${y - 50}H560V${y}`, L2 && L3) + P(`M500 ${y + 50}H560V${y}`, chr, ORG) + P(`M560 ${y}H600`, L3);
    h += ct(608, y, L3, 'L3') + P(`M636 ${y}H760`, L3) + `<path d="M700 ${y}V${y + 40}M686 ${y + 40}H714M686 ${y + 48}H714M700 ${y + 48}V${y + 80}" stroke="${INK}" stroke-width="2.2"/>` + T(724, y + 50, `FC ${f0(vc * 100)}%`, 'qm', 'start', vc > 0.95 ? YEL : null) + BOX(760, y - 24, 110, 48, 'C/I로', L3, GRN);
    h += graph(80, 430, 760, 220, me.h, 6, [], q === 'off' ? '견인 회로 전류 (이해용 모양)' : 'FC 충전 전류 (이해용 모양)');
    const msg = q === 'on' ? (t < 1 ? 'L3 · L2 모두 떨어진 상태' : t < 4 ? '<b>L3 먼저 투입</b> → L2가 아직이어도 L2와 병렬인 <b>CHR</b>을 거쳐 전류가 <b>약하게</b> 흘러 FC 충전' : '그 후 <b>L2 투입</b> → 정상 회로 구성. 전기적인 충격을 줄여 줌') : q === 'off' ? (t < 1 ? '견인 회로에 전류가 흐르는 중' : t < 2.6 ? '<b>L2가 먼저</b> 끊김 → CHR을 거쳐 약하게 흐르는 상태' : '그 상태에서 <b>L3</b>이 회로를 완전히 개방 → 차단 시 충격을 줄여 줌') : (t < 1 ? '가정: CHR 없이 한 번에 넣는다면' : '빈 FC로 큰 <b>돌입 전류</b>가 한꺼번에 → 전기적인 충격 (그래서 CHR을 둠)');
    h += `<foreignObject x="1000" y="150" width="570" height="260"><div xmlns="http://www.w3.org/1999/xhtml" style="font:15px var(--kr);line-height:1.6;color:#d8dde2"><b style="color:#ffcf5a">L2 · L3</b> = 견인 회로를 끊거나 투입하는 접촉기. 전자코일에 전원이 들어가면 접촉자를 붙이는 <b>전자공기식 접촉기</b>.<br><br><span style="color:#ffcf5a">${f1(Math.min(t, 6))}초</span> · ${msg}</div></foreignObject>`;
    h += T(1000, 470, q === 'bad' ? '※ 비교용 가정 그림 (교재 그림 아님)' : '투입: L3 → (CHR) → L2 / 차단: L2 → (CHR) → L3', 'q3', 'start', q === 'bad' ? RED : null);
    if (t > 7) { me.t = 0; me.h = []; }
  }
  $('lbroot').innerHTML = h;
}
SC.lb = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'lbv') + V(S, 'lbq'),
  build: S => { const me = SC.lb; me.t = 0; me.h = []; me.g = null; return `<g id="lbroot"></g>`; },
  tick: (dt, S) => { const me = SC.lb; if (!$('lbroot')) return; const d = Math.min(dt, 0.1); me.t += d; renderLB(S, me, d); },
};
TOPICS.push({
  id: 'lb324', tab: 'ch3', ic: 'LB', name: '차단기 (Line Breaker) L1 · L2 · L3 — 고속도차단기 기구 · CHR (3.2.4, 그림 3-26 ~ 3-31)', scene: 'lb', pins: [], no3d: true,
  get ctl() { const v = V(window.__S || {}, 'lbv'); return ['ov_lbv', ...(v === 'mech' ? ['ov_lbs'] : v === 'l23' ? ['ov_lbq'] : [])]; },
  steps: [
    { set: { lbv: 'box' }, cap: '<b>차단기 함</b>: 구동차(M, M′차) 차체 측면 프레임 밑. <b>L1</b>(고속도차단기) 1개 · <b>L2 · L3</b> · <b>충전 저항기 CHR</b> · 계전기 유닛 · L1용 강제 차단 기구. L1 · L2 · L3는 <b>SIV 회로 · 견인 회로</b>를 개폐.', dur: 11000 },
    { set: { lbv: 'mech', lbs: 'pre' }, cap: '<b>L1 = 전자식 유닛 스위치</b>, 고속으로 작동하는 차단 기구. 직류 구간에서 전류가 <b>1,600A 초과</b>하거나 <b>소자 소손</b> 시 Trip → 주 접촉부 개방. (그림 3-27 투입 전)', dur: 9000 },
    { set: { lbv: 'mech', lbs: 'on' }, cap: '<b>(1) 투입</b>: L1 전자코일 여자 → 투입 코어 → 회전 레버가 <b>롤러를 지점</b>으로 → 차단 스프링을 이기고 <b>접촉</b>. L1(C) a 붙음 (그림 3-28).', dur: 10000 },
    { set: { lbv: 'mech', lbs: 'off' }, cap: '<b>(2) 평상시 차단</b>: 코일 무여자 → <b>복귀 스프링</b>으로 레버 복귀 → 떨어짐. L1(C) a 개방 · b 붙음 (그림 3-29).', dur: 9000 },
    { set: { lbv: 'mech', lbs: 'on' }, cap: '다시 투입한 뒤…', dur: 4000 },
    { set: { lbv: 'mech', lbs: 'trip' }, cap: '<b>(3) 사고 시 차단</b>: 과전류 → <b>L1(T)</b> 여자 → 트립 코어 → 트립 레버 → <b>지지 레버</b>가 아래로 → 롤러가 홈에서 벗겨짐 → <b>차단 스프링</b>으로 빠르게 떨어짐. L1은 여자 유지 → <b>L1(C) a + L1(T) a</b> (그림 3-30).', dur: 13000 },
    { set: { lbv: 'mech', lbs: 'rst' }, cap: '<b>(4) 복귀</b>: <b>MCBOS · RS</b> 취급 → 코일 무여자 → 투입 코어 복귀 · 레버 복원 → 롤러가 <b>지지 레버 홈</b>에 다시 끼워짐 → 평상시 차단 상태.', dur: 10000 },
    { set: { lbv: 'l23', lbq: 'on' }, cap: '<b>L2 · L3</b>(Unit Contactor) = 전자공기식 접촉기. L2에는 <b>CHR</b>이 병렬 → <b>L3 먼저</b> 투입 → CHR로 약하게 FC 충전 → 그 후 <b>L2</b> 투입 → 충격 감소 (그림 3-31).', dur: 9000 },
    { set: { lbv: 'l23', lbq: 'off' }, cap: '끊을 때는 <b>L2가 먼저</b> → CHR로 약하게 흐르는 상태에서 <b>L3</b>이 완전히 개방 → 차단 시 충격 감소.', dur: 8000 },
    { set: { lbv: 'l23', lbq: 'bad' }, cap: '비교 (가정): CHR 없이 한 번에 넣으면 빈 FC로 큰 돌입 전류 → 그래서 CHR과 L3 → L2 순서를 둬요.', dur: 7000 },
  ].map(x => ({ at: [1300, 772], ...x })),
});
TABLES.lb324 = [{ title: '차단기 L1 · L2 · L3', head: ['', 'L1 (고속도차단기)', 'L2', 'L3'], rows: [
  ['종류', '전자식 유닛 스위치 (고속 차단 기구)', '전자공기식 접촉기 (Unit Contactor)', '전자공기식 접촉기 (Unit Contactor)'],
  ['역할', 'SIV 회로 · 견인 회로 개폐 + 직류 구간 견인 회로 이상 시 차단 보호', '견인 회로 개폐 (CHR 병렬)', '견인 회로 개폐'],
  ['차단 조건', '직류 1,600A 초과 · 전력변환 소자 소손 → Trip', 'TCU 신호 (동력 OFF 시 먼저)', 'TCU 신호 (L2 다음)'],
  ['투입 순서', 'MCB 투입 → L1R → L1', 'L3A 받고 0.6초 뒤', '동력 운전 신호 받고 0.3초 뒤 (먼저)'],
  ['보조 접점', 'L1(C) — 투입 코어 연동 / L1(T) — 지지 레버 연동', 'L2(a) → TCU L2A, L2(b) → L3 회로', 'L3(a) → 자기 유지 · TCU L3A, L3(b) → L1 회로'],
] }];
})();
