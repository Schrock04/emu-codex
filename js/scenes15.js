/* =========================================================
   EMU CODEX 장면 15 — 2.4 비상 보호 회로
   · ck70 : 2.4.1 EGS(Emergency Ground Switch) — 구조(그림 2-69) · 제어회로(2-70) · 동작(2-71) ·
            복귀 및 용착(2-72) · Pan 상승 순간 단전(2-73)
   사용자 요청 2026-12-28: EGS 설명 + 2-70 제어 회로 + 2-71 · 2-72로 복귀 · 용착 · 동작 방법 자세히.
   왼쪽 회로와 오른쪽 기구가 같이 움직임 (EGCS를 누르면 → 113선 → EGSV · EGSR → 공기 → 레버 → 접지).
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#5b636b', LINE = '#8a939b', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', PUR = '#b08cff', ORG = '#ffa64d', AIR = '#ffcf5a', GRY = '#2a3036';
const V = (S, k) => S[k] || OVCTL[k].def;
const f1 = x => (+x).toFixed(1);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

Object.assign(window.OVCTL, {
  egv: { label: '보기', def: 'main', rebuild: true, opts: [['main', '제어회로 + 동작 (그림 2-70 · 2-71 · 2-72)'], ['weld', '용착 차량 찾기 (그림 2-73)']] },
  egm: { label: 'EGCS', def: 'norm', opts: [['norm', '평상 (취급 안 함)'], ['on', 'EGCS 취급 (누름)'], ['off', 'EGCS 복귀'], ['weld', 'EGCS 복귀 · 접점 용착']] },
  egsys: { label: '구간', def: 'AC', opts: [['AC', '교류 구간'], ['DC', '직류 구간']] },
  egw: { label: '용착 확인 순서', def: 'all', opts: [['all', '① EGCS 복귀 · Pan 상승'], ['p1', "② M'1만 Pan 상승"], ['p2', "③ M'2 Pan 상승"], ['fix', '④ 용착 차량 조치']] },
});

/* ---------- 시뮬 상태 ---------- */
const SIM = { m: null, P: 0, lev: 0, weld: false, cat: 1, trip: 0, t: 0, refeed: 0, arc: 0, log: [], panUp: true };
function reset(m) { Object.assign(SIM, { m, t: 0, log: [] }); if (m === 'norm') Object.assign(SIM, { P: 0, lev: 0, weld: false, cat: 1, trip: 0, refeed: 0, panUp: true }); }

const T = (x, y, s, c = 'eg2', a = 'start', fill, id) => `<text${id ? ` id="${id}"` : ''} x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const W = (id, d, extra = '') => `<path id="${id}" d="${d}" class="egw" ${extra}/>`;
const GND = (x, y) => `<path d="M${x - 10} ${y}H${x + 10}M${x - 6} ${y + 5}H${x + 6}M${x - 2} ${y + 10}H${x + 2}" stroke="${LINE}" stroke-width="1.6"/>`;
/* 접점: a = 평상 열림(막대 위), b = 평상 닫힘(막대 아래) — 상태에 따라 날이 붙음 */
const CON = (id, x, y, lab, kind = 'a') => `<g id="${id}"><circle cx="${x - 14}" cy="${y}" r="3.5" class="egn"/><circle cx="${x + 14}" cy="${y}" r="3.5" class="egn"/><line class="egbl" x1="${x - 16}" y1="${y - 8}" x2="${x + 16}" y2="${y - 8}"/></g>` + T(x, y - 16, lab, 'egm', 'middle');
const COIL = (id, x, y, lab) => `<g id="${id}"><path d="M${x - 24} ${y} q6 -12 12 0 q6 -12 12 0 q6 -12 12 0 q6 -12 12 0" class="egc" fill="none"/></g>` + T(x, y - 16, lab, 'egm', 'middle');
const NFB = (x, y0, y1, lab) => `<path d="M${x} ${y0} q14 ${(y1 - y0) / 2} 0 ${y1 - y0}" class="egw0" fill="none"/>` + T(x - 10, (y0 + y1) / 2 + 4, lab, 'egm', 'end');

/* ---------- 왼쪽: 제어회로 (그림 2-70, TC + M'차 1량. M'차 3량 모두 같음) ---------- */
function circuit() {
  let h = '';
  h += T(30, 92, '[그림 2-70] EGS 제어회로 (TC-M′-M′-M′ 중 TC + M′차 하나)', 'eg2');
  h += `<line x1="250" y1="100" x2="250" y2="590" stroke="${GRY}" stroke-dasharray="8 4 2 4"/>` + T(60, 122, 'TC', 'egm') + T(500, 122, "M'", 'egm');
  // 103선
  h += W('w103', 'M50 130H780') + T(110, 124, '103', 'egm');
  // TC: PanDN → 다이오드 → EGCS → 113 · EPanDS → 109
  h += W('wTc1', 'M70 130V160') + NFB(70, 160, 200, 'PanDN') + W('wTc2', 'M70 200V222') + `<path d="M62 222H78L70 236Z" fill="${LINE}"/><line x1="62" y1="238" x2="78" y2="238" stroke="${LINE}" stroke-width="2"/>`;
  h += W('wTc3', 'M70 238V260H120') + `<g id="egcsTC"><circle cx="124" cy="260" r="3.5" class="egn"/><circle cx="176" cy="260" r="3.5" class="egn"/><line class="egpb" x1="118" y1="250" x2="182" y2="250"/><line class="egpb" x1="150" y1="250" x2="150" y2="236"/><path class="egpb" d="M138 236 q12 -12 24 0" fill="none"/></g>` + T(150, 222, 'EGCS', 'egm', 'middle', YEL);
  h += W('w113a', 'M176 260H300') + T(200, 254, '113', 'egm');
  h += `<path d="M70 260V430H120" class="egw0"/><circle cx="124" cy="430" r="3.5" class="egn"/><circle cx="176" cy="430" r="3.5" class="egn"/><line x1="118" y1="420" x2="182" y2="420" class="egw0"/>` + T(150, 410, 'EPanDS', 'egm', 'middle') + `<path d="M176 430H230" class="egw0"/>` + T(206, 424, '109', 'egm');
  // M'차: 103 → EGCN → EGCS(배전반) → 113
  h += W('wMp1', 'M330 130V150') + NFB(330, 150, 186, 'EGCN') + `<path d="M330 186V200M330 236V260" class="egw0"/><circle cx="330" cy="203" r="3.5" class="egn"/><circle cx="330" cy="233" r="3.5" class="egn"/><line x1="342" y1="198" x2="342" y2="238" class="egw0"/>` + T(350, 222, 'EGCS (M′ 배전반)', 'egm');
  // 113선 → 3가지 길 → EGSV ∥ EGSR → LGS → 접지
  h += W('w113b', 'M300 260H560') + T(470, 254, '113', 'egm');
  h += W('wA', 'M380 260V440');
  h += W('wB1', 'M380 310H386') + CON('cDCVR', 400, 310, 'DCVR(b)', 'b') + W('wB1b', 'M414 310H436') + `<g id="cADCg"><rect x="436" y="300" width="44" height="20" class="egbx"/><circle cx="450" cy="314" r="3.5" class="egn"/><circle cx="466" cy="314" r="3.5" class="egn"/></g>` + T(458, 338, 'ADCg (AC 측)', 'egm', 'middle') + W('wB1c', 'M480 310H570');
  h += W('wB2', 'M380 375H436') + CON('cACVR', 450, 375, 'ACVR(a)') + W('wB2b', 'M464 375H570');
  h += W('wB3', 'M380 440H436') + `<g id="cEGS"><rect x="434" y="428" width="32" height="14" class="egbx"/><circle cx="440" cy="448" r="3.5" class="egn"/><circle cx="460" cy="448" r="3.5" class="egn"/></g>` + T(450, 422, 'EGS 보조 접점', 'egm', 'middle') + W('wB3b', 'M466 440H570');
  h += W('wN', 'M570 310V440');
  h += W('wV1', 'M570 310H596') + COIL('kEGSV', 620, 310, 'EGSV (전자밸브)') + W('wV2', 'M644 310H700V440');
  h += W('wR1', 'M570 440H596') + COIL('kEGSR', 620, 440, 'EGSR') + W('wR2', 'M644 440H700');
  h += W('wL1', 'M700 440V490') + W('wL2', 'M700 520V545') + GND(700, 547) + T(716, 510, 'LGS', 'egm');
  h += T(30, 610, '청색선(113) → 황색선(조건 접점 뒤) → 적색선(EGS 보조 접점) 순서로 보면 쉬워요', 'eg3', 'start', '#9aa4ad');
  return h;
}
/* LGS를 세로로 그리기 위한 보정 — 위 CON은 가로라서 따로 그림 */
function lgs() { return `<g id="cLGSv"><circle cx="700" cy="490" r="3.5" class="egn"/><circle cx="700" cy="520" r="3.5" class="egn"/><line class="egbl" x1="692" y1="488" x2="692" y2="522"/></g>`; }

/* ---------- 오른쪽: 기구 (그림 2-69 · 2-71 · 2-72) ---------- */
const PIV = [1240, 560], LEN = 230, A0 = -18, A1 = 52; // 레버 회전 (°, 위가 +)
const lever = k => { const a = (A0 + (A1 - A0) * k) * Math.PI / 180; return [PIV[0] + LEN * Math.cos(a), PIV[1] - LEN * Math.sin(a)]; };
const FIX = lever(1);
function mech() {
  let h = '';
  h += T(830, 92, '[그림 2-71 · 2-72] EGS 동작 · 복귀 — M′차 옥상', 'eg2');
  // 전차선 · 변전소 · Pan
  h += `<line id="egCat" x1="830" y1="150" x2="1580" y2="150" stroke-width="3"/>` + T(1580, 140, '전차선 AC 25kV', 'egm', 'end', null, 'egCatT');
  h += `<g id="egSub"><rect x="1110" y="98" width="260" height="30" rx="3" class="egbx"/></g>` + `<text id="egSubT" x="1240" y="118" class="egm" text-anchor="middle"></text>`;
  h += `<g id="egPan"><path d="M${FIX[0] - 30} 182L${FIX[0]} 156L${FIX[0] + 30} 182M${FIX[0] - 24} 182H${FIX[0] + 24}" stroke="${INK}" stroke-width="2.4" fill="none"/></g>` + T(FIX[0] + 40, 178, 'Pan', 'egm');
  h += W('wPan', `M${FIX[0]} 182V${FIX[1] - 22}`) + T(FIX[0] + 14, 230, 'Pan 집전 전원', 'eg3');
  // 고정측: 지지애자 + 고정 접점
  for (let i = 0; i < 6; i++) h += `<ellipse cx="${FIX[0] + 70}" cy="${FIX[1] + 18 + i * 26}" rx="22" ry="8" fill="#0b0d0f" stroke="#8fa0ad" stroke-width="1.5"/>`;
  h += `<line x1="${FIX[0] + 70}" y1="${FIX[1] + 10}" x2="${FIX[0] + 70}" y2="${FIX[1] + 170}" stroke="#8fa0ad" stroke-width="2"/><path d="M${FIX[0] + 40} ${FIX[1] + 175}H${FIX[0] + 100}" stroke="${LINE}" stroke-width="3"/>`;
  h += `<path d="M${FIX[0]} ${FIX[1] - 22}H${FIX[0] + 70}V${FIX[1] + 10}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
  h += `<g id="egFix"><rect x="${FIX[0] - 12}" y="${FIX[1] - 30}" width="24" height="16" rx="2" class="egbx"/></g>` + T(FIX[0] + 60, FIX[1] - 40, '고정 접점 (고정측)', 'eg3') + T(FIX[0] + 98, FIX[1] + 90, '지지애자', 'eg3');
  // 가동측: 실린더 · 피스톤 · 주 스프링 · 레버 · 가동 접점 · Micro Switch Box
  h += `<rect x="1010" y="520" width="170" height="72" rx="6" fill="#0b0d0f" stroke="${LINE}" stroke-width="2"/>` + T(1095, 614, '실린더', 'eg3', 'middle');
  h += `<rect id="egAirC" x="1012" y="522" width="10" height="68" fill="${AIR}" opacity=".0"/>`;
  h += `<path id="egSpr" d="" stroke="#9fb0bd" stroke-width="2" fill="none"/>` + `<g id="egPis"><rect x="0" y="524" width="14" height="64" fill="#3a4148" stroke="${INK}"/></g><line id="egRod" y1="556" y2="556" stroke="${INK}" stroke-width="6"/>`;
  h += T(1130, 512, '주 스프링', 'eg3', 'middle', null, 'egSprT');
  h += `<line id="egLink" stroke="${INK}" stroke-width="5"/>`;
  h += `<g id="egLev"><line x1="${PIV[0]}" y1="${PIV[1]}" x2="${PIV[0] + LEN}" y2="${PIV[1]}" stroke="#aeb8c1" stroke-width="12" stroke-linecap="round"/><rect x="${PIV[0] + LEN - 16}" y="${PIV[1] - 10}" width="22" height="20" rx="3" fill="#3a4148" stroke="${INK}" id="egMov"/></g>`;
  h += `<circle cx="${PIV[0]}" cy="${PIV[1]}" r="9" fill="#111" stroke="${INK}" stroke-width="2"/>` + `<path d="M${PIV[0] - 40} 620H${PIV[0] + 40}" stroke="${LINE}" stroke-width="3"/>` + W('wGnd', `M${PIV[0]} 569V625`) + GND(PIV[0], 627) + T(PIV[0] + 16, 640, '500 (접지)', 'egm');
  h += T(PIV[0] + 30, 690, '레버 · 가동 접점 (가동측)', 'eg3');
  h += `<g id="egMsb"><rect x="1120" y="440" width="86" height="40" rx="3" class="egbx"/><circle cx="1150" cy="470" r="3.5" class="egn"/><circle cx="1176" cy="470" r="3.5" class="egn"/><line id="egMsbBl" x1="1143" x2="1183" y1="454" y2="454" stroke="${INK}" stroke-width="2.5"/></g>` + T(1163, 432, 'Micro Switch Box (보조 접점)', 'eg3', 'middle');
  // 전자밸브 EGSV · 제어공기
  h += `<g id="egVal"><rect x="860" y="500" width="120" height="96" rx="4" class="egbx"/><rect x="872" y="512" width="54" height="72" fill="#1a1d22" stroke="#d9a0c8"/></g>` + T(899, 554, 'Coil', 'egm', 'middle') + T(920, 618, 'EGSV 전자밸브', 'eg3', 'middle') + T(920, 636, '(M′차 객실 의자 밑)', 'eg3', 'middle', '#8f99a2');
  h += `<path id="egSup" d="M940 596V680H1060" stroke-width="10" fill="none"/>` + T(1068, 684, 'ACM 제2공기통 5㎏/㎠ (제어공기)', 'eg3');
  h += `<path id="egPipe" d="M980 556H1012" stroke-width="10" fill="none"/>`;
  h += `<path id="egExh" d="M955 500V470" stroke-width="6" fill="none"/>` + T(955, 462, '배출통로', 'eg3', 'middle');
  h += `<text id="egPT" x="1095" y="636" class="egm" text-anchor="middle"></text>`;
  // 접지 전류 · 아크
  h += `<path id="egFault" d="M${FIX[0]} 182V${FIX[1] - 20}L${FIX[0]} ${FIX[1]}L${PIV[0]} ${PIV[1]}V625" stroke="${RED}" stroke-width="4" fill="none" stroke-dasharray="6 6" opacity="0"/>`;
  h += `<g id="egArc" opacity="0"><path d="M${FIX[0] - 18} ${FIX[1] - 6}l10 -8l6 10l8 -12l6 12l10 -6" stroke="#fff" stroke-width="3" fill="none"/><circle cx="${FIX[0]}" cy="${FIX[1] - 8}" r="16" fill="${RED}" opacity=".45"/></g>`;
  h += T(FIX[0] - 30, FIX[1] - 44, '', 'eg2', 'end', RED, 'egWeldT');
  return h;
}

/* ---------- 용착 차량 찾기 (그림 2-73) ---------- */
function weldView(S) {
  const w = V(S, 'egw');
  let h = T(30, 50, '[그림 2-73] Pan 상승 순간 EGS 용착 차량에 의한 단전 — 용착 차량 찾기', 'eg1');
  const xs = [280, 760, 1240], st = { all: [1, 1, 1], p1: [1, 0, 0], p2: [1, 1, 0], fix: [1, 0, 1] }[w];
  const cut = w === 'all' || w === 'p2';
  h += `<line x1="60" y1="150" x2="1560" y2="150" stroke="${cut ? DIM : RED}" stroke-width="3" ${cut ? 'stroke-dasharray="10 8"' : ''}/>` + T(1560, 138, cut ? '전차선 단전!' : '전차선 AC 25kV', 'eg2', 'end', cut ? RED : INK);
  xs.forEach((x, i) => {
    const up = st[i], welded = i === 1, dead = w === 'fix' && welded;
    h += `<rect x="${x - 200}" y="300" width="400" height="120" rx="10" fill="#0b0d0f" stroke="${dead ? ORG : LINE}" stroke-width="2"/>` + T(x, 370, `M′${i + 1}차`, 'eg1', 'middle', dead ? ORG : INK);
    h += up ? `<path d="M${x - 40} 300L${x - 10} 240L${x + 30} 160M${x} 160H${x + 60}" stroke="${YEL}" stroke-width="3" fill="none"/>` : `<path d="M${x - 40} 300L${x + 30} 285M${x + 10} 285H${x + 60}" stroke="${DIM}" stroke-width="3" fill="none"/>`;
    h += T(x + 70, up ? 200 : 290, up ? 'Pan 상승' : 'Pan 하강', 'eg3', 'start', up ? YEL : DIM);
    h += `<rect x="${x + 110}" y="270" width="60" height="26" rx="3" fill="#111" stroke="${welded ? RED : GRN}"/>` + T(x + 140, 288, 'EGS', 'egm', 'middle', welded ? RED : GRN) + T(x + 140, 262, welded ? '용착!' : '정상', 'eg3', 'middle', welded ? RED : GRN);
    if (welded && up && cut) h += `<circle cx="${x + 30}" cy="160" r="24" fill="${RED}" opacity=".45"/><path d="M${x + 14} 152l8 -8l6 10l8 -10l6 10" stroke="#fff" stroke-width="3" fill="none"/>`;
    if (dead) h += T(x, 450, '완전 부동 취급 + 연장 급전', 'eg2', 'middle', ORG);
  });
  const TX = {
    all: ['EGCS를 복귀하면 EGSR이 무여자 → Pan 상승 가능 → Pan을 올리는 순간 단전!', 'EGS가 용착된 차량이 Pan 회로를 계속 접지하고 있기 때문 → 용착 차량이 있는지 확인해야 함'],
    p1: ['M′차 Pan을 순서대로 하나씩 올려서 확인 (M′1만 상승)', '단전이 안 됨 → M′1은 정상'],
    p2: ['M′2 Pan을 올리는 순간 단전 → M′2가 EGS 용착 차량'],
    fix: ['용착된 차량(M′2)은 완전 부동 취급과 연장 급전 조치를 하고 운행', '참고: 교류 피뢰기(ACArr)가 동작한 경우는 MCB 투입 순간 단전, EGS 용착은 Pan 상승 순간 단전 → 이걸로 구분'],
  }[w];
  TX.forEach((s, i) => (h += T(80, 540 + i * 30, s, 'eg2', 'start', i ? '#b8c0c7' : INK)));
  return h;
}

SC.egs70 = {
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'egv') + (V(S, 'egv') === 'weld' ? V(S, 'egw') : ''),
  build: S => {
    if (V(S, 'egv') === 'weld') return `<g id="egroot">${weldView(S)}</g>`;
    return `<g id="egroot">` + T(30, 50, 'EGS (Emergency Ground Switch, 비상 접지 스위치) — EGCS를 누르면 Pan 회로를 접지시켜 전차선을 단전', 'eg1') + circuit() + lgs() + mech() + `<g id="eglog">${[0, 1, 2, 3, 4].map(i => `<text id="egl${i}" x="30" y="${640 + i * 22}" class="eg3"></text>`).join('')}</g></g>`;
  },
  tick: (dt, S) => {
    if (V(S, 'egv') !== 'main' || !document.getElementById('egroot')) return;
    const m = V(S, 'egm'), ac = V(S, 'egsys') === 'AC', $ = id => document.getElementById(id);
    if (SIM.m !== m) { reset(m); if (m === 'weld' && SIM.lev > 0.95) SIM.weld = true; if (m === 'on') SIM.weld = false; }
    SIM.t += dt;
    // --- 회로 판단 ---
    const egcs = m === 'on' || (m === 'weld' && !SIM.weld); // 용착 보기: 아직 안 붙었으면 한 번 동작시킨 뒤 복귀
    const catLive = SIM.cat > 0.5;
    const acvr = ac && SIM.panUp && catLive, dcvr = !ac && SIM.panUp && catLive;
    const egsAux = SIM.lev > 0.95;
    const b1 = !dcvr && ac, b2 = acvr, b3 = egsAux;
    const coil = egcs && (b1 || b2 || b3);
    // --- 공기 · 기구 ---
    const tgtP = coil ? 5 : 0; SIM.P += (tgtP - SIM.P) * Math.min(1, dt * (coil ? 1.6 : 2.2));
    const want = clamp((SIM.P - 1.2) / 3, 0, 1);
    if (!SIM.weld) SIM.lev += (want - SIM.lev) * Math.min(1, dt * 3);
    if (m === 'weld' && SIM.lev > 0.97) SIM.weld = true;
    const touch = SIM.lev > 0.97;
    // 접지 → 변전소 단락 검지 → 급전 차단
    if (touch && SIM.panUp && SIM.cat > 0.5) { SIM.arc = 0.6; SIM.trip = 1; SIM.cat = 0; }
    if (!touch && SIM.trip) { SIM.refeed += dt; if (SIM.refeed > 2.5) { SIM.trip = 0; SIM.cat = 1; SIM.refeed = 0; } } else SIM.refeed = 0;
    SIM.arc = Math.max(0, SIM.arc - dt);
    // --- 그리기: 통전 선 ---
    const live = new Set();
    live.add('w103'); live.add('wTc1'); live.add('wTc2'); live.add('wTc3'); live.add('wMp1');
    if (egcs) { ['w113a', 'w113b', 'wA', 'wB1', 'wB2', 'wB3'].forEach(k => live.add(k)); if (b1) ['wB1b', 'wB1c'].forEach(k => live.add(k)); if (b2) live.add('wB2b'); if (b3) live.add('wB3b'); if (coil) ['wN', 'wV1', 'wV2', 'wR1', 'wR2', 'wL1', 'wL2'].forEach(k => live.add(k)); }
    document.querySelectorAll('#egroot .egw').forEach(e => { const on = live.has(e.id); e.style.stroke = on ? (['w103', 'wTc1', 'wTc2', 'wTc3', 'wMp1'].includes(e.id) ? '#ff8a5a' : (e.id.startsWith('w113') || e.id === 'wA' || /^wB\d$/.test(e.id) ? BLU : (e.id === 'wB3b' ? RED : YEL))) : ''; e.style.strokeWidth = on ? 3 : ''; });
    const pb = $('egcsTC'); if (pb) pb.setAttribute('transform', egcs ? 'translate(0 10)' : '');
    const setC = (id, closed) => { const g = $(id); if (!g) return; const bl = g.querySelector('.egbl'); if (bl) { bl.style.stroke = closed ? YEL : ''; bl.setAttribute('transform', closed ? `translate(0 5)` : ''); } };
    setC('cDCVR', !dcvr); setC('cACVR', acvr); const lb = document.querySelector('#cLGSv .egbl'); if (lb) lb.style.stroke = coil ? YEL : '';
    const ad = $('cADCg'); if (ad) ad.querySelector('rect').style.stroke = ac ? YEL : '';
    const eg = $('cEGS'); if (eg) { eg.querySelector('rect').setAttribute('y', egsAux ? 438 : 428); eg.querySelector('rect').style.stroke = egsAux ? RED : ''; }
    ['kEGSV', 'kEGSR'].forEach(id => { const c = $(id); if (c) c.querySelector('path').style.stroke = coil ? YEL : ''; });
    // 기구
    const cat = $('egCat'); if (cat) cat.style.stroke = SIM.cat > 0.5 ? RED : DIM;
    const ct = $('egCatT'); if (ct) { ct.textContent = SIM.cat > 0.5 ? '전차선 AC 25kV (가압)' : '전차선 단전'; ct.style.fill = SIM.cat > 0.5 ? INK : RED; }
    const sb = $('egSubT'); if (sb) { sb.textContent = '변전소 급전 차단기 — ' + (SIM.trip ? '단락 검지 → 차단!' : '투입'); sb.style.fill = SIM.trip ? RED : GRN; }
    $('egSub')?.querySelector('rect').style.setProperty('stroke', SIM.trip ? RED : GRN);
    const wp = $('wPan'); if (wp) { wp.style.stroke = SIM.cat > 0.5 ? '#ff8a5a' : ''; wp.style.strokeWidth = SIM.cat > 0.5 ? 3 : ''; }
    const pos = 1024 + SIM.lev * 60; const pis = $('egPis'); if (pis) pis.setAttribute('transform', `translate(${f1(pos)} 0)`);
    const air = $('egAirC'); if (air) { air.setAttribute('width', f1(pos - 1012)); air.setAttribute('opacity', f1(Math.min(0.75, SIM.P / 5 * 0.8))); }
    const spr = $('egSpr'); if (spr) { const x0 = pos + 14, x1 = 1172, n = 8; let d = `M${f1(x0)} 556`; for (let i = 1; i <= n * 2; i++) d += ` L${f1(x0 + (x1 - x0) * i / (n * 2))} ${i % 2 ? 532 : 580}`; spr.setAttribute('d', d); }
    const rod = $('egRod'); if (rod) { rod.setAttribute('x1', f1(pos + 14)); rod.setAttribute('x2', f1(pos + 110)); }
    const a = (A0 + (A1 - A0) * SIM.lev); const lv = $('egLev'); if (lv) lv.setAttribute('transform', `rotate(${f1(-a)} ${PIV[0]} ${PIV[1]})`);
    const lk = $('egLink'); if (lk) { const th = (a + 165) * Math.PI / 180; lk.setAttribute('x1', f1(pos + 110)); lk.setAttribute('y1', 556); lk.setAttribute('x2', f1(PIV[0] + 34 * Math.cos(th))); lk.setAttribute('y2', f1(PIV[1] - 34 * Math.sin(th))); }
    const msb = $('egMsbBl'); if (msb) { msb.setAttribute('y1', egsAux ? 466 : 454); msb.setAttribute('y2', egsAux ? 466 : 454); msb.style.stroke = egsAux ? RED : ''; }
    const val = $('egVal'); if (val) val.querySelector('rect:nth-child(2)').style.fill = coil ? '#4a3a12' : '#1a1d22';
    const sup = $('egSup'); if (sup) sup.style.stroke = AIR;
    const pipe = $('egPipe'); if (pipe) { pipe.style.stroke = SIM.P > 0.3 ? AIR : '#33393f'; pipe.style.opacity = f1(0.35 + Math.min(0.65, SIM.P / 5)); }
    const ex = $('egExh'); if (ex) { const exh = !coil && SIM.P > 0.2; ex.style.stroke = exh ? '#aab3bb' : '#33393f'; ex.setAttribute('stroke-dasharray', exh ? '4 4' : ''); ex.setAttribute('stroke-dashoffset', f1(SIM.t * 30)); }
    const pt = $('egPT'); if (pt) pt.textContent = `${SIM.P.toFixed(1)} ㎏/㎠`;
    const fl = $('egFault'); if (fl) { const on = touch && (SIM.cat > 0.5 || SIM.arc > 0); fl.setAttribute('opacity', on ? 1 : 0); fl.setAttribute('stroke-dashoffset', f1(-SIM.t * 60)); }
    const arc = $('egArc'); if (arc) arc.setAttribute('opacity', f1(SIM.arc > 0 ? 0.6 + 0.4 * Math.sin(SIM.t * 40) : (SIM.weld ? 0.5 : 0)));
    const wt = $('egWeldT'); if (wt) wt.textContent = SIM.weld ? '용착! (접점이 붙어 안 떨어짐)' : '';
    // 설명
    let L = [];
    if (m === 'norm') L = ['평상: EGCS를 안 눌렀으니 113선 무가압 → EGSV · EGSR 무여자 → 실린더 공기 없음 → 레버는 아래로 (Pan 회로와 떨어짐)'];
    if (m === 'on') {
      if (!ac) L = ['직류 구간: DCVR 여자 → DCVR(b) 열림, ADCg는 DC 측, ACVR 무여자 → 세 길이 모두 막힘', '→ EGCS를 눌러도 EGS가 동작하지 않음 (교류 구간에서만 동작)'];
      else L = ['① EGCS 취급 → 103선 → EGCS → 113선 가압 (청색)', '② 113선 → DCVR(b) · ADCg(AC 측) 또는 ACVR(a) → EGSV · EGSR → LGS → 접지 : 전체 M′차 EGSV 여자 (EGSR 여자 → Pan 상승 불가)',
        SIM.P > 0.5 ? `③ EGSV가 열려 ACM 제2공기통 제어공기(5㎏/㎠) → 실린더 ${SIM.P.toFixed(1)}㎏/㎠ → 주 스프링을 누르며 피스톤 이동 → 레버 회전` : '', touch ? '④ 가동 접점이 고정 접점에 닿음 → Pan 회로 접지 → 변전소가 단락 고장으로 검지 → 급전 차단기 차단 → 전차선 단전' : '',
        egsAux ? '⑤ Micro Switch Box 보조 접점 동작 → 113선 – EGS(보조 접점) – EGSV · EGSR로 자기 유지 (단전으로 ACVR이 떨어져도 계속 동작)' : ''];
    }
    if (m === 'off') L = ['① EGCS 복귀 → 113선 무가압 → EGSV · EGSR 무여자 (EGSR 무여자 → Pan 상승 가능)', SIM.P > 0.2 ? `② 실린더 공기가 전자밸브 배출통로로 배기 (${SIM.P.toFixed(1)}㎏/㎠)` : '② 실린더 공기 배기 완료', SIM.lev < 0.9 ? '③ 주 스프링이 피스톤을 되밀어 레버 복귀 → 가동 접점이 고정측에서 분리, 보조 접점도 차단 위치' : '', SIM.cat > 0.5 ? '④ 접지가 풀려 변전소 재급전 (화면용)' : ''];
    if (m === 'weld') L = ['EGS 용착: 동작할 때 아크로 가동 접점 · 고정 접점이 녹아 붙음', 'EGCS를 복귀해 공기를 빼도 접점이 안 떨어짐 → Pan 회로 접지가 그대로', 'EGSR 무여자 → Pan 상승 → 상승 순간 단전 → 용착 차량 찾기 (보기: 용착 차량 찾기)'];
    L = L.filter(Boolean);
    for (let i = 0; i < 5; i++) { const e = $('egl' + i); if (e && e.textContent !== (L[i] || '')) e.textContent = L[i] || ''; }
  },
};

const st = document.createElement('style');
st.textContent = `.eg1{font-size:18px;fill:#e8ecef;font-family:var(--kr);font-weight:500}.eg2{font-size:14.5px;fill:#d8dde2;font-family:var(--kr)}.eg3{font-size:13px;fill:#b8c0c7;font-family:var(--kr)}.egm{font-size:12.5px;fill:#d8dde2;font-family:var(--mono)}
#egroot .egw{fill:none;stroke:${LINE};stroke-width:2}#egroot .egw0{fill:none;stroke:${LINE};stroke-width:2}#egroot .egn{fill:#111;stroke:${INK};stroke-width:1.5}#egroot .egbl{stroke:${INK};stroke-width:2.5}#egroot .egc{stroke:${INK};stroke-width:2}#egroot .egbx{fill:#0b0d0f;stroke:${LINE};stroke-width:1.6}#egroot .egpb{stroke:${YEL};stroke-width:2.5}`;
document.head.appendChild(st);

const AT = [600, 190];
const SE = (o, extra = {}) => ({ scene: 'egs70', at: AT, set: { egv: 'main', ...o }, ...extra });
TOPICS.push({
  id: 'ck70', tab: 'ckt', ic: 'EGS', name: 'EGS 비상 접지 스위치 — 제어 · 동작 · 복귀 · 용착 (그림 2-69 ~ 2-73)', scene: 'egs70', pins: [], no3d: true,
  get ctl() { return V(window.__S || {}, 'egv') === 'weld' ? ['ov_egv', 'ov_egw'] : ['ov_egv', 'ov_egm', 'ov_egsys']; },
  steps: [
    { v3d: 'Mp', hl: ['egs'], cap: '<b>EGS</b>(Emergency Ground Switch, 비상 접지 스위치)는 <b>M′차 옥상</b>에 있어요. 운전실에서 <b>EGCS</b>를 취급하면 동작해 <b>Pan 회로를 접지</b>시켜요.', dur: 10000 },
    SE({ egm: 'norm', egsys: 'AC' }, { cap: 'Pan 회로가 접지되면 변전소는 <b>전차선 단락 고장</b>으로 검지 → 급전 측 차단기 차단 → <b>전차선 단전</b>. 쓰는 때: 교류 구간에서 전차선 중대 고장으로 급히 단전해야 할 때, EPanDS를 눌렀는데 MCB 고장 등으로 Pan이 안 내려갈 때. <b>비상 외에는 취급 금지</b>. 정비 때 고압 회로 점검 안전 확보용으로도 써요.', dur: 15000 }),
    SE({ egm: 'norm' }, { cap: '<b>구조 (그림 2-69)</b>: <b>가동측</b> = 실린더 · 피스톤으로 움직이는 <b>레버</b>와 <b>가동 접점</b>, 보조 접점이 든 <b>Micro Switch Box</b>. <b>고정측</b> = 지지애자 위의 <b>고정 접점</b>과 지지 장치.', dur: 12000 }),
    SE({ egm: 'on', egsys: 'AC' }, { cap: '<b>제어회로 (그림 2-70)</b>: TC차 103선 → EGCS → <b>113선 가압</b> → 각 M′차 113선 → <b>DCVR(b) – ADCg(AC 측 보조 접점)</b> → <b>EGSV</b>(전자밸브 코일) · <b>EGSR</b> → LGS. 또 113선 → <b>ACVR(a)</b>로도 여자. 그래서 <b>교류 구간에서만</b> 동작해요.', dur: 15000 }),
    SE({ egm: 'on', egsys: 'AC' }, { cap: '<b>동작 (그림 2-71)</b>: EGSV 여자 → <b>ACM 제2공기통 5㎏/㎠</b> 제어공기가 실린더로 → <b>주 스프링을 누르며</b> 피스톤 이동 → 연결된 <b>레버 회전</b> → 레버 끝 가동 접점이 고정 접점에 닿아 <b>Pan 회로 접지</b>.', dur: 14000 }),
    SE({ egm: 'on', egsys: 'AC' }, { cap: '<b>자기 유지</b>: 레버와 함께 Micro Switch Box 보조 접점이 동작 → 113선 – <b>EGS(보조 접점)</b> – EGSV · EGSR → EGCS를 복귀할 때까지 유지. (단전되면 ACVR이 떨어지는데, 보조 접점이 대신 이어 줘요 — 해석) <b>EGSR 여자 → 전체 Pan 상승 불가</b>.', dur: 15000 }),
    SE({ egm: 'on', egsys: 'DC' }, { cap: '<b>직류 구간</b>에서 EGCS를 눌러 보면: DCVR 여자로 DCVR(b)가 열리고 ADCg는 DC 측, ACVR도 무여자 → <b>EGS가 동작하지 않아요</b>. M′차 배전반에도 EGCS(103선 – EGCN – EGCS – 113선)가 있고 후부 운전실에서도 취급 가능.', dur: 13000 }),
    SE({ egm: 'off', egsys: 'AC' }, { cap: '<b>복귀 (그림 2-72 위)</b>: EGCS 복귀 → 전자밸브 무여자 → 실린더 공기가 <b>전자밸브 배출통로</b>로 배기 → <b>주 스프링</b>이 피스톤을 되밀어 레버 복귀 → 가동 접점이 고정측에서 분리, 보조 접점도 차단 위치.', dur: 14000 }),
    SE({ egm: 'on', egsys: 'AC' }, { cap: '다시 EGCS 취급 → 동작 중 접점 사이에 <b>아크</b>(불꽃)가 생겨요…', dur: 7000 }),
    SE({ egm: 'weld', egsys: 'AC' }, { cap: '<b>용착 (그림 2-72 아래)</b>: 아크로 가동 · 고정 접점이 <b>녹아 붙으면</b>, EGCS를 복귀해 공기를 빼도 <b>안 떨어져서</b> Pan 회로 접지가 유지돼요. EGSR은 무여자 → Pan이 올라가면 → <b>올라가는 순간 단전</b>.', dur: 14000 }),
    { scene: 'egs70', at: [800, 650], set: { egv: 'weld', egw: 'all' }, cap: '<b>그림 2-73</b>: EGCS 복귀 후 Pan 상승 순간 단전이 나면 <b>EGS 용착 차량</b>이 있는지 확인해야 해요.', dur: 10000 },
    { scene: 'egs70', at: [800, 650], set: { egv: 'weld', egw: 'p1' }, cap: '확인 방법: <b>M′차 Pan을 순서대로 하나씩</b> 올려요. M′1만 올림 → 단전 없음 → 정상.', dur: 9000 },
    { scene: 'egs70', at: [800, 650], set: { egv: 'weld', egw: 'p2' }, cap: 'M′2 Pan을 올리는 순간 단전 → <b>M′2가 용착 차량</b>.', dur: 8000 },
    { scene: 'egs70', at: [800, 650], set: { egv: 'weld', egw: 'fix' }, cap: '용착 차량은 <b>완전 부동 취급</b>과 <b>연장 급전</b> 조치 후 운행. (교류 피뢰기 동작은 MCB 투입 순간 단전, EGS 용착은 Pan 상승 순간 단전 → 구분 가능)', dur: 11000 },
  ],
});
})();
