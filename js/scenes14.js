/* =========================================================
   EMU CODEX 장면 14 — 2장 특고압 회로 추가분
   · ck67 : 2.3.5 주변압기 MT (그림 2-67 → 3D 'mt3d' · 표 2-9) + 2.3.8 종합 회로 (그림 2-68 주 회로도)
            AC · DC 구간 전원 공급 순서 (기동 · 동력 운전 · 회생제동) + 2.3.8.3 고장 시 (C/I · SIV · 송풍기)
   사용자 요청 2026-12-28: MT 구조가 먼저 → 3D로 위치 · 명칭, 그다음 2-68 공급 순서와 고장 설명.
   그림은 교재 그림을 보고 벡터로 다시 그림 (한 Unit: 왼쪽 M차 · 가운데 MT(M'차) · 오른쪽 M'차).
   ========================================================= */
(() => {
const INK = '#c9d0d6', DIM = '#5b636b', LINE = '#8a939b', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', PUR = '#b08cff', ORG = '#ffa64d', GRY = '#2a3036';
const V = (S, k) => S[k] || OVCTL[k].def;
const f1 = x => (+x).toFixed(1);

Object.assign(window.OVCTL, {
  mtsys: { label: '구간', def: 'AC', rebuild: true, opts: [['AC', '교류 구간 (AC 25kV)'], ['DC', '직류 구간 (DC 1,500V)']] },
  mtrun: { label: '보기', def: 'start', rebuild: true, opts: [['start', '기동 (SIV까지)'], ['pow', '동력 운전'], ['regen', '회생제동'], ['flt', '고장 나면?']] },
  mtfa: { label: '교류 구간 고장', def: 'mpci', opts: [['mpci', "M'차 C/I 고장"], ['siv', 'SIV 고장'], ['mpbm', "M'차 송풍기 고장"], ['mci', 'M차 C/I 고장'], ['mbm', 'M차 송풍기 고장']] },
  mtfd: { label: '직류 구간 고장', def: 'dci', opts: [['dci', "M · M'차 C/I 고장"], ['dbm', '송풍기 고장'], ['dsiv', 'SIV 고장']] },
  mtspd: { label: '흐름 속도', def: 'mid', opts: [['slow', '느리게'], ['mid', '보통'], ['fast', '빠르게']] },
  mtgo: { label: '다시', def: 'x', opts: [['go', '▶ 처음부터 다시']], live: () => { SC.mt68.t = 0; return false; } },
});

/* ---------- 그림 도우미 ---------- */
const T = (x, y, s, c = 'mt2', a = 'start', fill) => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const L = (pts, c = LINE, w = 2, extra = '') => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const P = (id, inner) => `<g class="mtp" id="mp-${id}">${inner}</g>`;
const GND = (x, y) => `<path d="M${x - 9} ${y}H${x + 9}M${x - 6} ${y + 4}H${x + 6}M${x - 3} ${y + 8}H${x + 3}" stroke="${LINE}" stroke-width="1.6"/>`;
const BOX = (x, y, w, h, lab, sub, ls = 'mt2') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="pb"/>` + T(x + w / 2, y + (sub ? h / 2 - 2 : h / 2 + 5), lab, ls, 'middle') + (sub ? T(x + w / 2, y + h / 2 + 16, sub, 'mt3', 'middle') : '');
const CONT = (x, y, lab, up = true) => `<rect x="${x - 11}" y="${y - 9}" width="22" height="18" class="pb"/><path d="M${x - 6} ${y - 5}V${y + 5}M${x + 6} ${y - 5}V${y + 5}" class="pk" stroke-width="2.5"/>` + T(x, up ? y - 15 : y + 26, lab, 'mtm', 'middle');
const COIL = (x0, x1, y, lab) => { let d = `M${x0} ${y}`; const n = 4, w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` a${w / 2} ${w / 2} 0 0 1 ${w} 0`; return `<path d="${d}" fill="none" class="pk" stroke-width="2"/>` + T((x0 + x1) / 2, y - 16, lab, 'mtm', 'middle'); };
const VCOIL = (x, y0, y1, side = 1) => { let d = `M${x} ${y0}`; const n = 4, h = (y1 - y0) / n; for (let i = 0; i < n; i++) d += ` a${h / 2} ${h / 2} 0 0 ${side > 0 ? 1 : 0} 0 ${h}`; return `<path d="${d}" fill="none" class="pk" stroke-width="2"/>`; };
const RES = (x0, x1, y, lab) => `<rect x="${x0}" y="${y - 6}" width="${x1 - x0}" height="12" class="pb"/>` + T((x0 + x1) / 2, y - 11, lab, 'mtm', 'middle');
const DIODE = (x, y, dir, lab, lx = 0) => { const s = dir === 'r' ? `M${x - 7} ${y - 8}L${x + 7} ${y}L${x - 7} ${y + 8}ZM${x + 7} ${y - 8}V${y + 8}` : `M${x - 8} ${y + 7}L${x} ${y - 7}L${x + 8} ${y + 7}ZM${x - 8} ${y - 7}H${x + 8}`; return `<path d="${s}" class="pk" fill="#111" stroke-width="1.8"/>` + T(x + lx, y - 13, lab, 'mtm', 'middle'); };
const TM = (x, y, n) => `<circle cx="${x}" cy="${y}" r="19" class="pb"/>` + T(x, y + 5, 'TM' + n, 'mtm', 'middle');
const ARR = (x, y, lab) => `<rect x="${x - 9}" y="${y}" width="18" height="24" class="pb"/><path d="M${x} ${y + 4}V${y + 20}M${x - 4} ${y + 14}L${x} ${y + 20}L${x + 4} ${y + 14}" class="pk" stroke-width="1.6"/>` + T(x + 14, y + 16, lab, 'mtm');
const CT = (x, y, lab, la = 'start') => `<circle cx="${x}" cy="${y}" r="9" class="pb" fill="none"/><circle cx="${x}" cy="${y}" r="4" class="pb" fill="none"/>` + T(la === 'start' ? x + 14 : x - 14, y + 5, lab, 'mtm', la);
const HOP = (x, y) => `M${x - 8} ${y} A8 8 0 0 1 ${x + 8} ${y}`;

/* 좌표 (한 Unit) */
const X = { L: { link: 330, inv: [190, 290], conv: [420, 600], tm: 120 }, R: { link: 1270, inv: [1310, 1410], conv: [1000, 1180], tm: 1480 } };
const BUSY = 250, SECY = [357, 427];

/* ---------- 흐름 구간 (점 목록 · 켜지는 부품 · 꼬리표) ---------- */
const SEG = {
  pan: { pts: [[800, 34], [800, 205]], parts: ['pan', 'mcb'] },
  adcAC: { pts: [[800, 205], [770, 232], [770, 308], [800, 308], [800, 322]], parts: ['adcg', 'mfs', 'ct1', 'mt'] },
  secR: { pts: [[865, 335], [1052, 335]], parts: ['convR'], also: [[[865, 380], [1072, 380], [1072, 335], [1092, 335]], [[865, 405], [1040, 405], [1040, 440], [1052, 440]], [[865, 450], [875, 450], [875, 462], [1072, 462], [1072, 440], [1092, 440]]] },
  cR: { pts: [[1092, 306], [1180, 306], [1180, 395], [1270, 395]], parts: ['fcR'], also: [[[1092, 410], [1180, 410], [1180, 395]]] },
  toSivAC: { pts: [[1270, 395], [1270, BUSY], [1130, BUSY], [1130, 200], [1350, 200], [1560, 200], [1560, 625]], parts: ['l3R', 'add2', 'bf2', 'siv'], tag: 'sivfeed' },
  loadsAC: { pts: [[1500, 680], [1500, 725], [330, 725]], parts: ['cm', 'cibmR', 'cibmL', 'mtom', 'mtbm'], tag: 'loads' },
  iR: { pts: [[1270, 395], [1300, 395], [1300, 345], [1394, 345]], parts: ['invR'], tag: 'tmR' },
  tmR: { pts: [[1410, 395], [1440, 395], [1440, 320], [1461, 320]], parts: ['tmR'], also: [[[1440, 370], [1461, 370]], [[1440, 420], [1461, 420]], [[1440, 395], [1440, 470], [1461, 470]]], tag: 'tmR' },
  tmL: { pts: [[190, 395], [160, 395], [160, 320], [139, 320]], parts: ['tmL'], also: [[[160, 370], [139, 370]], [[160, 420], [139, 420]], [[160, 395], [160, 470], [139, 470]]], tag: 'tmL' },
  adcDC: { pts: [[800, 205], [830, 232], [830, BUSY], [975, BUSY]], parts: ['adcg', 'l1R'] },
  toSivDC: { pts: [[975, BUSY], [975, 200], [1350, 200], [1560, 200], [1560, 625]], parts: ['add1', 'bf2', 'siv'], tag: 'sivfeed' },
  loadsDC: { pts: [[1500, 680], [1500, 725], [330, 725]], parts: ['cm', 'cibmR', 'cibmL', 'flbmR', 'flbmL'], tag: 'loads' },
  busR: { pts: [[975, BUSY], [1270, BUSY], [1270, 395]], parts: ['flR', 'chrR', 'l2R', 'l3R', 'fcR'] },
  busL: { pts: [[830, BUSY], [778, BUSY], [762, BUSY], [330, BUSY], [330, 395]], parts: ['bf1', 'l1L', 'flL', 'chrL', 'l2L', 'l3L', 'fcL'] },
};
// 왼쪽(M차)은 오른쪽(M′차)을 x = 800 기준으로 뒤집은 것
const MIR = pts => pts.map(([x, y]) => [1600 - x, y]);
[['secR', 'secL', 'convL'], ['cR', 'cL', 'fcL'], ['iR', 'iL', 'invL']].forEach(([a, b, part]) => { const o = SEG[a]; SEG[b] = { pts: MIR(o.pts), parts: [part], also: (o.also || []).map(MIR), tag: o.tag && o.tag.replace('R', 'L') }; });
const ROUTE = {
  AC: { start: ['pan', 'adcAC', 'secR', 'cR', 'toSivAC', 'loadsAC'], pow: ['pan', 'adcAC', ['secR', 'secL'], ['cR', 'cL'], ['iR', 'iL'], ['tmR', 'tmL']] },
  DC: { start: ['pan', 'adcDC', 'toSivDC', 'loadsDC'], pow: ['pan', 'adcDC', ['busR', 'busL'], ['iR', 'iL'], ['tmR', 'tmL']] },
};
const pathD = pts => {
  // 왼쪽 직류 모선이 AC 가지(x=770)를 넘는 곳은 반원
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) d += ` L${pts[i][0]} ${pts[i][1]}`;
  return d;
};
/* 고장 시나리오 (2.3.8.3) — [초, 부품, 상태 bad/stop/trip, 설명, 끄는 흐름 꼬리표] */
const FLT = {
  mpci: [[0.5, 'convR', 'bad', "M'차 C/I 고장 → Converter DC 1,800V 출력 없음", ['sivfeed']], [1.5, 'invR', 'stop', '', ['tmR']], [2, 'siv', 'stop', '해당 Unit SIV 정지 (SIV 입력이 M\'차 Converter 출력이므로)', ['loads']], [3, 'cm cibmR cibmL mtbm', 'stop', '해당 Unit 고압 보조기기 모두 정지'], [3.5, 'mtom', 'stop', 'MTOM(MT 오일펌프 모터) 정지 → 60초 시한 시작', [], 'timer'], [13.5, 'mcb', 'trip', 'MTAR 여자 → MCB 차단', ['all']]],
  siv: [[0.5, 'siv', 'bad', 'SIV 고장', ['loads']], [1.5, 'cm cibmR cibmL mtbm', 'stop', '해당 Unit 고압 보조기기 모두 정지'], [2.5, 'convR invR', 'stop', "송풍기(CIBM) 고장 신호로 M'차 C/I 정지", ['tmR', 'sivfeed']], [3, 'convL invL', 'stop', 'M차 C/I도 정지 (해당 Unit SIV 고장)', ['tmL']], [3.5, 'mtom', 'stop', 'MTOM 정지 → 60초 시한 시작', [], 'timer'], [13.5, 'mcb', 'trip', "MTAR 여자 → M'차 MCB 차단", ['all']]],
  mpbm: [[0.5, 'cibmR', 'bad', "M'차 송풍기(CIBM) 정지", []], [1.5, 'convR invR', 'stop', "송풍기 고장 신호로 M'차 C/I 정지", ['tmR', 'sivfeed']], [2.5, 'siv', 'stop', 'C/I 정지 → 해당 Unit SIV 정지', ['loads']], [3, 'cm cibmL mtbm', 'stop', '해당 Unit 고압 보조기기 정지'], [3.5, 'mtom', 'stop', 'MTOM 정지 → 60초 시한 시작', [], 'timer'], [13.5, 'mcb', 'trip', 'MTAR 여자 → MCB 차단', ['all']]],
  mci: [[0.5, 'convL invL', 'bad', 'M차 C/I 고장', ['tmL']], [1.5, 'tmL', 'stop', 'M차만 동력 운전 · 회생제동 불능 (MCB · SIV는 그대로)']],
  mbm: [[0.5, 'cibmL', 'bad', 'M차 송풍기(CIBM) 고장', []], [1.5, 'convL invL', 'stop', 'M차 C/I 정지', ['tmL']], [2, 'tmL', 'stop', 'M차만 동력 운전 · 회생제동 불능']],
  dci: [[0.5, 'invL invR', 'bad', "M차 · M'차 C/I 고장 (직류 구간은 동력 · 제동 지령 때만 기동)", ['tmL', 'tmR']], [1.5, 'tmL tmR', 'stop', '해당 차량 동력 운전 · 회생제동만 불능. SIV는 L1으로 계속 공급']],
  dbm: [[0.5, 'cibmR', 'bad', "M'차 송풍기 고장 (예)", []], [1.5, 'invR', 'stop', '해당 차량 C/I만 정지', ['tmR']], [2, 'tmR', 'stop', '그 차만 동력 · 회생 불능']],
  dsiv: [[0.5, 'siv', 'bad', 'SIV 고장', ['loads']], [1.5, 'cm cibmR cibmL flbmR flbmL', 'stop', '해당 Unit 고압 보조기기 정지'], [2.5, 'invL invR', 'stop', "M차 · M'차 C/I 정지", ['tmL', 'tmR']]],
};


/* ---------- C/I 속 (교재 그림 2-68: Converter 브리지 2개 · K · AK · CRe · FC1 / Inverter 3상 · FC2 · DCHRe · OVRe · OVCRf) ----------
   오른쪽(M′차) 좌표로 그리고, 왼쪽(M차)은 x = 800 기준으로 뒤집음 (글자는 따로 뒤집지 않음) */
function ciSide(r) {
  const s = r ? 'R' : 'L', tx = [];
  const t = (x, y, str, a = 'middle', c = 'mts', rot) => tx.push([x, y, str, a, c, rot]);
  const sw = (x, y) => `<path d="M${x - 7} ${y + 6}L${x} ${y - 6}L${x + 7} ${y + 6}Z" class="pk" fill="#111" stroke-width="1.4"/><path d="M${x - 7} ${y - 6}H${x + 7}" class="pk" stroke-width="1.6"/><path d="M${x} ${y - 12}H${x - 13}V${y + 12}H${x}M${x - 17} ${y - 5}V${y + 5}" class="pk" stroke-width="1.4" fill="none"/>`;
  const W = d => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="1.8"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="${INK}"/>`;
  let k = '', ak = '', cre = '', cv = '';
  // 2차 권선 2개 → K(AK+CRe 병렬) → 브리지
  [[335, 380, 306, 365, -20], [405, 450, 410, 469, 20]].forEach(([ya, yb, yp, yn, dy], i) => {
    const ym = (yp + yn) / 2 | 0, by = ya + dy;
    k += CONT(988, ya, '', true); cv += W(`M865 ${ya}H977M999 ${ya}H${i ? 1040 : 1052}${i ? `V${ym}H1052` : ''}`);
    cv += W(`M935 ${ya}V${by}H944M966 ${by}H975M1010 ${by}H1025V${ya}`) + dot(935, ya) + dot(1025, ya);
    ak += CONT(955, by, '', true); cre += RES(975, 1010, by, '');
    t(988, i ? ya - 8 : ya + 24, 'K'); t(955, i ? by + 22 : by - 13, 'AK'); t(992, i ? by + 22 : by - 13, 'CRe');
    cv += W(i ? `M865 ${yb}H875V462H1072V${ym}H1092` : `M865 ${yb}H1072V${ym}H1092`);
    // 브리지: 다리 2개(1052 · 1092), 소자 4개 = IGBT + 역병렬 다이오드
    cv += W(`M1046 ${yp}H1180M1046 ${yn}H1160`.replace(i ? 'H1180' : '@', i ? 'H1152A8 8 0 0 1 1168 ' + yp + 'H1180' : '@'));
    [1052, 1092].forEach(x => { cv += W(`M${x} ${yp}V${yn}`) + sw(x, (yp + ym) / 2) + sw(x, (ym + yn) / 2) + dot(x, ym); });
    cv += W(`M1125 ${yp}V${ym - 4}M1125 ${ym + 4}V${yn}`) + `<path d="M1115 ${ym - 4}H1135M1115 ${ym + 4}H1135" class="pk" stroke-width="2.6"/>`;
    t(1129, ym - 9, 'FC1', 'start');
  });
  cv += W('M1160 365V486M1180 306V410') + GND(1160, 488) + `<rect x="1030" y="296" width="120" height="182" fill="none" stroke="${BLU}" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.7"/>`;
  t(1087, 292, 'Converter', 'middle', 'mtm');
  // Inverter: 3상 다리 (U · V · W), DC 링크에서 들어옴
  let iv = W('M1270 395H1300V345H1394M1318 445H1394M1361 445V458') + GND(1361, 460);
  [[1328, 385, 'U'], [1361, 395, 'V'], [1394, 405, 'W']].forEach(([x, ym, ph]) => { iv += W(`M${x} 345V445`) + sw(x, (345 + ym) / 2) + sw(x, (ym + 445) / 2) + dot(x, ym) + W(`M${x} ${ym}H1420`); });
  iv += W('M1420 385V405M1420 395H1440') + `<rect x="1306" y="333" width="108" height="124" fill="none" stroke="${BLU}" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.7"/>`;
  t(1360, 328, 'Inverter', 'middle', 'mtm');
  // DC 링크 쪽: FC2 · DCHRe · OVRe + OVCRf (과전압 방전)
  let lk = W('M1196 395V430M1196 438V460') + `<path d="M1188 430H1204M1188 438H1204" class="pk" stroke-width="2.6"/>` + GND(1196, 462);
  lk += W('M1226 395V410M1226 440V460') + `<rect x="1221" y="410" width="10" height="30" class="pb"/>` + GND(1226, 462);
  lk += W('M1252 395V403M1252 421V430M1252 442V460') + `<rect x="1247" y="403" width="10" height="18" class="pb"/><path d="M1245 430H1259L1252 442ZM1245 442H1259M1256 437L1263 443" class="pk" fill="#111" stroke-width="1.4"/>` + GND(1252, 462);
  lk += dot(1196, 395) + dot(1226, 395) + dot(1252, 395);
  t(1216, 418, 'FC2', 'middle', 'mts', 1); t(1242, 425, 'DCHRe', 'middle', 'mts', 1); t(1268, 428, 'OVRe·OVCRf', 'middle', 'mts', 1);
  const g = P('k' + s, k) + P('ak' + s, ak) + P('cre' + s, cre) + P('conv' + s, cv) + P('inv' + s, iv) + P('ovc' + s, lk);
  const geo = r ? g : `<g transform="translate(1600 0) scale(-1 1)">${g}</g>`;
  const flip = { start: 'end', end: 'start', middle: 'middle' };
  return geo + tx.map(([x, y, str, a, c, rot]) => { const X = r ? x : 1600 - x + (rot ? 10 : 0); const e = T(X, y, str, c, r ? a : flip[a]); return rot ? e.replace('<text ', `<text transform="rotate(-90 ${X} ${y})" `) : e; }).join('');
}

function build(S) {
  const sys = V(S, 'mtsys'), run = V(S, 'mtrun'), ac = sys === 'AC';
  let h = `<g id="mtroot">`;
  h += T(40, 40, `[그림 2-68] 주 회로도 — ${ac ? '교류 구간' : '직류 구간'} · ${{ start: '기동 (SIV까지)', pow: '동력 운전', regen: '회생제동', flt: '고장 나면?' }[run]}`, 'mt1');
  h += T(40, 62, '한 Unit = 왼쪽 M차 + 가운데 MT · 특고압 기기(M′차) + 오른쪽 M′차 · 아래 SIV(TC차)와 고압 보조기기', 'mt3');
  // 전차선 · Pan
  h += L([[620, 34], [980, 34]], ac ? '#ff8a5a' : '#ffcf5a', 2) + T(990, 38, ac ? '전차선 AC 25,000V' : '전차선 DC 1,500V', 'mt3');
  h += P('pan', `<path d="M775 58L800 38L825 58M780 58H820" class="pk" stroke-width="2.2" fill="none"/>`) + T(760, 56, 'Pan', 'mtm', 'end');
  h += L([[800, 58], [800, 118]]) + L([[800, 146], [800, 205]]);
  h += P('pt', `<rect x="690" y="80" width="46" height="26" class="pb"/>` + T(713, 98, 'PT', 'mtm', 'middle')) + L([[800, 92], [736, 92]]);
  h += P('egs', `<path d="M800 92H848M848 92L878 80M884 92H896" class="pk" stroke-width="2" fill="none"/>`) + GND(896, 96) + T(864, 76, 'EGS', 'mtm', 'middle');
  h += P('mcb', `<rect x="786" y="118" width="28" height="28" class="pb"/><path d="M793 125L807 139M807 125L793 139" class="pk mcbx" stroke-width="2"/>`) + T(778, 137, 'MCB', 'mtm', 'end');
  h += L([[800, 166], [850, 166]]) + P('acarr', ARR(850, 154, '')) + GND(850, 182) + T(866, 166, 'ACArr', 'mtm');
  // ADCg
  h += P('adcg', `<circle cx="800" cy="205" r="4" fill="${INK}"/><line x1="800" y1="205" x2="${ac ? 770 : 830}" y2="232" class="pk" stroke-width="3"/><circle cx="770" cy="232" r="3.5" fill="${INK}"/><circle cx="830" cy="232" r="3.5" fill="${INK}"/>`) + T(742, 214, 'ADCg', 'mtm', 'end') + T(760, 246, 'AC', 'mtm', 'end') + T(840, 228, 'DC', 'mtm');
  // AC 가지: MFs → MT 1차 → CT1(ACOCR) → 접지
  h += L([[770, 232], [770, 258]]);
  h += P('mfs', `<rect x="762" y="258" width="16" height="24" class="pb"/><line x1="770" y1="261" x2="770" y2="279" class="pk" stroke-width="1.5"/>`) + T(756, 276, 'MFs', 'mtm', 'end');
  h += L([[770, 282], [770, 287]]) + P('ct1', CT(770, 296, '', 'end')) + T(756, 300, 'CT1', 'mtm', 'end') + T(728, 300, '→ ACOCR', 'mts', 'end') + L([[770, 305], [770, 308], [800, 308], [800, 322]]);
  h += P('mt', `<rect x="715" y="312" width="170" height="160" rx="6" class="pb" stroke-dasharray="6 4"/>` + VCOIL(800, 322, 458, 1) + VCOIL(735, 335, 380, -1) + VCOIL(735, 405, 450, -1) + VCOIL(865, 335, 380, 1) + VCOIL(865, 405, 450, 1)) + T(800, 492, '', 'mtm');
  h += T(712, 492, 'MT (주변압기)', 'mt2', 'end') + T(810, 400, '1차', 'mtm') + T(810, 416, '25kV', 'mtm') + T(712, 395, '840V', 'mtm', 'end') + T(890, 395, '840V', 'mtm');
  h += L([[800, 458], [800, 492]]) + GND(800, 494);
  // DC 가지: DCArr · CT2 · 직류 모선
  h += L([[830, 232], [830, BUSY]]);
  h += L([[830, BUSY], [778, BUSY]]) + `<path d="${HOP(770, BUSY)}" fill="none" stroke="${LINE}" stroke-width="2"/>` + L([[762, BUSY], [330, BUSY]]);
  h += L([[830, BUSY], [1270, BUSY]]);
  h += L([[905, BUSY], [905, 262]]) + P('dcarr', ARR(905, 262, '')) + L([[905, 286], [905, 293]]) + P('ct2', CT(905, 302, '')) + T(893, 307, 'CT2 → ArrOCR', 'mts', 'end') + L([[905, 311], [905, 318]]) + GND(905, 320) + T(895, 280, 'DCArr', 'mtm', 'end');
  // 왼쪽 M차 직류 모선 기기 (BF1 · L1 · FL · L2+CHR · L3)
  h += P('bf1', CONT(720, BUSY, 'BF1')) + P('l1L', CONT(650, BUSY, 'L1')) + P('flL', `<rect x="560" y="${BUSY - 9}" width="50" height="18" fill="#000"/>` + COIL(560, 610, BUSY, 'FL')) + P('l2L', CONT(500, BUSY, 'L2', false)) + P('chrL', RES(485, 515, BUSY - 32, 'CHR')) + L([[470, BUSY], [470, BUSY - 32], [485, BUSY - 32]]) + L([[515, BUSY - 32], [530, BUSY - 32], [530, BUSY]]) + P('l3L', CONT(420, BUSY, 'L3'));
  // 오른쪽 M'차 (L1 · FL · L2+CHR · L3 · ADd1 · ADd2 · BF2)
  h += P('l1R', CONT(945, BUSY, 'L1', false)) + P('flR', `<rect x="1000" y="${BUSY - 9}" width="50" height="18" fill="#000"/>` + COIL(1000, 1050, BUSY, 'FL')) + P('l2R', CONT(1090, BUSY, 'L2', false)) + P('chrR', RES(1075, 1105, BUSY - 32, 'CHR')) + L([[1062, BUSY], [1062, BUSY - 32], [1075, BUSY - 32]]) + L([[1105, BUSY - 32], [1118, BUSY - 32], [1118, BUSY]]) + P('l3R', CONT(1190, BUSY, 'L3', false));
  h += `<circle cx="975" cy="${BUSY}" r="3.5" fill="${INK}"/><circle cx="1140" cy="${BUSY}" r="3.5" fill="${INK}"/>` + L([[975, BUSY], [975, 200], [1560, 200], [1560, 625]]) + L([[1140, BUSY], [1140, 200]]);
  h += P('add1', DIODE(1040, 200, 'r', 'ADd1')) + P('add2', DIODE(1140, 222, 'u', 'ADd2', 30)) + P('bf2', CONT(1350, 200, 'BF2')) + T(1552, 420, '701선', 'mtm', 'end') + T(1552, 438, '→ SIV', 'mtm', 'end');
  // C/I (Converter · FC · Inverter · TM)
  ['L', 'R'].forEach(s => {
    const x = X[s], r = s === 'R';
    h += ciSide(r);
    h += L([[x.link, BUSY], [x.link, 500]]) + `<circle cx="${x.link}" cy="${BUSY}" r="3.5" fill="${INK}"/>`;
    h += P('fc' + s, `<path d="M${x.link - 14} 500H${x.link + 14}M${x.link - 14} 510H${x.link + 14}" class="pk" stroke-width="3"/>` + T(x.link + (r ? -20 : 20), 510, 'FC', 'mtm', r ? 'end' : 'start')) + L([[x.link, 510], [x.link, 520]]) + GND(x.link, 522);
    h += L([[x.conv[r ? 1 : 0], 395], [x.link, 395]]);
    const tx = x.tm, bx = r ? 1440 : 160;
    h += L([[x.inv[r ? 1 : 0], 395], [bx, 395]]) + L([[bx, 320], [bx, 470]]);
    h += P('tm' + s, [320, 370, 420, 470].map((y, i) => L([[bx, y], [tx + (r ? -19 : 19), y]]) + TM(tx, y, i + 1)).join(''));
  });
  if (ac) h += T(1080, 548, '기동: L3 → L2 → AK 투입 → CRe로 FC 초기 충전 → K 투입 → AK 차단 → DC 1,800V', 'mt3', 'middle', '#9aa4ad');
  else h += T(1080, 548, '직류 구간 Converter는 안 씀 · 동력 지령 때 CHR → L3로 FC 초기 충전 → L2 투입', 'mt3', 'middle', '#9aa4ad');
  // SIV · 고압 보조기기 (AC 3상 440V)
  h += P('siv', BOX(1450, 625, 130, 55, 'SIV', 'TC차 · AC 3상 440V'));
  h += L([[1500, 680], [1500, 725], [330, 725]], PUR, 2);
  const LD = [['cm', 1400, 'CM', 'TC'], ['mtom', 1300, 'MTOM', "M'"], ['mtbm', 1210, 'MTBM', "M'"], ['cibmR', 1120, 'CIBM', "M'"], ['flbmR', 1030, 'FLBM', "M'"], ['cibmL', 470, 'CIBM', 'M'], ['flbmL', 380, 'FLBM', 'M']];
  LD.forEach(([id, x, n, car]) => { const off = (ac && id.startsWith('flbm')) || (!ac && (id === 'mtom' || id === 'mtbm')); h += L([[x, 725], [x, 708]], PUR, 1.5) + P(id, `<circle cx="${x}" cy="694" r="15" class="pb"${off ? ' stroke-dasharray="3 3"' : ''}/>` + T(x, 698, n, 'mts', 'middle', off ? DIM : null) + T(x, 750, car, 'mts', 'middle', DIM)); });
  h += T(560, 742, 'AC 3상 440V → CM · CIBM · ' + (ac ? 'MTOM · MTBM (FLBM은 직류 구간용)' : 'FLBM (MTOM · MTBM은 교류 구간용)'), 'mt3', 'start', PUR);
  // 흐름 오버레이
  const keys = run === 'flt' ? [...new Set(ROUTE[sys].start.concat(ROUTE[sys].pow).flat())] : ROUTE[sys][run === 'regen' ? 'pow' : run].flat();
  keys.forEach(k => { const sg = SEG[k]; [sg.pts, ...(sg.also || [])].forEach((pts, j) => { const p = run === 'regen' ? pts.slice().reverse() : pts; h += `<path class="mtf" data-k="${k}" data-tag="${sg.tag || ''}" d="${pathD(p)}" fill="none" stroke="${run === 'regen' ? GRN : YEL}" stroke-width="3.2" stroke-linecap="round" opacity="0"/>`; }); });
  // 설명 줄 (고장 · 순서)
  h += `<g id="mtlog">${[0, 1, 2, 3, 4, 5, 6].map(i => `<text x="370" y="${560 + i * 19}" class="mt3" id="mtl${i}"></text>`).join('')}</g>`;
  return h + `</g>`;
}

const ORDERTXT = {
  AC: {
    start: ['전차선(AC 25kV) → Pan → MCB → ADCg → MT(AC 840V) → Converter(DC 1,800V)', '→ L3 → ADd2 → BF2 → SIV (SIV 자동 기동)', 'SIV AC 3상 440V → CM · M차와 M′차 CIBM · M′차 MTOM · MTBM → 기동 완료'],
    pow: ['동력 신호가 T.C.U에 입력되면 Inverter 기동', '전차선(AC 25kV) → Pan → MCB → ADCg → MT → Converter → Inverter → TM', 'Inverter: 전압 0~1,100V · 주파수 0~200Hz로 바꿔 TM 회전력 · 회전수 제어'],
    regen: ['제동 신호가 T.C.U에 입력되면 TM이 발전', 'TM → Inverter → Converter → MT → ADCg → MCB → Pan → 전차선 (회생제동)'],
  },
  DC: {
    start: ['전차선(DC 1,500V) → Pan → MCB → ADCg → L1 → ADd1 → BF2 → SIV (SIV 자동 기동)', 'L1은 MCB 투입이 끝난 뒤 MCBR1 · MCBR2 여자로 투입', 'SIV AC 3상 440V → CM · M차와 M′차 CIBM · FLBM → 기동 완료'],
    pow: ['동력 신호가 T.C.U에 입력되면 L3, L2 순서로 투입', '① CHR(충전 저항기) → L3로 FC 초기 충전 ② 충전 후 L2 → L3 → Inverter 기동', '전차선(DC 1,500V) → Pan → MCB → ADCg → L1 → L2 → L3 → Inverter → TM (0~1,100V · 0~200Hz)'],
    regen: ['제동 신호가 T.C.U에 입력되면 TM이 발전', 'TM → Inverter → L3 → L2 → L1 → ADCg → MCB → Pan → 전차선 (회생제동)'],
  },
};

SC.mt68 = {
  t: 0,
  cams: { full: [800, 380, 1600] },
  sigx: S => ['mtsys', 'mtrun', 'mtfa', 'mtfd'].map(k => V(S, k)).join('|'),
  build: S => { SC.mt68.t = 0; SC.mt68.len = null; return build(S); },
  tick: (dt, S) => {
    const me = SC.mt68, root = document.getElementById('mtroot'); if (!root) return;
    const sys = V(S, 'mtsys'), run = V(S, 'mtrun'), sp = { slow: 0.5, mid: 1, fast: 2 }[V(S, 'mtspd')];
    me.t += dt * sp;
    const flows = [...root.querySelectorAll('.mtf')];
    if (!me.len) me.len = flows.map(f => f.getTotalLength());
    const parts = id => document.getElementById('mp-' + id);
    root.querySelectorAll('.mtp').forEach(p => p.classList.remove('on', 'bad', 'stop', 'trip'));
    const lines = [];
    if (run !== 'flt') {
      // 구간을 차례로: 한 묶음(배열)은 동시에
      const order = ROUTE[sys][run === 'regen' ? 'pow' : run].slice(); if (run === 'regen') order.reverse();
      const SPD = 420; let t0 = 0; const st = {};
      order.forEach(g => { const ks = [].concat(g); const d = Math.max(...ks.map(k => { const i = flows.findIndex(f => f.dataset.k === k); return i < 0 ? 0 : me.len[i]; })) / SPD + 0.35; ks.forEach(k => (st[k] = [t0, d])); t0 += d; });
      flows.forEach((f, i) => {
        const [s0, d] = st[f.dataset.k] || [0, 1], p = Math.max(0, Math.min(1, (me.t - s0) / d)), Ln = me.len[i];
        f.setAttribute('opacity', p > 0 ? 1 : 0);
        if (p < 1) { f.setAttribute('stroke-dasharray', `${Ln} ${Ln}`); f.setAttribute('stroke-dashoffset', f1(Ln * (1 - p))); }
        else { f.setAttribute('stroke-dasharray', '3 13'); f.setAttribute('stroke-dashoffset', f1(-me.t * 60)); }
        if (p > 0) (SEG[f.dataset.k].parts || []).forEach(id => parts(id)?.classList.add('on'));
      });
      if (sys === 'AC') {
        // Converter 기동: AK 투입 → CRe로 FC 초기 충전 → K 투입 → AK 차단
        if (run === 'start') { const ph = me.t - (st.secR ? st.secR[0] : 0); if (ph > 0 && ph < 3) { ['akR', 'creR'].forEach(id => parts(id)?.classList.add('on')); } else if (ph >= 3) parts('kR')?.classList.add('on'); }
        else ['kR', 'kL'].forEach(id => parts(id)?.classList.add('on'));
      }
      const TX = ORDERTXT[sys][run]; const n = Math.min(TX.length, 1 + Math.floor(me.t / Math.max(1.5, t0 / TX.length)));
      TX.slice(0, n).forEach(s => lines.push(s));
    } else {
      const sc = FLT[V(S, sys === 'AC' ? 'mtfa' : 'mtfd')], off = new Set(); let timer = null;
      flows.forEach(f => (SEG[f.dataset.k].parts || []).forEach(id => parts(id)?.classList.add('on')));
      sc.forEach(([t, ids, stt, txt, kill = [], tm]) => {
        if (me.t < t) return;
        ids.split(' ').forEach(id => { const p = parts(id); if (p) { p.classList.remove('on'); p.classList.add(stt); } });
        kill.forEach(k => off.add(k)); if (txt) lines.push(txt);
        if (tm) timer = t;
      });
      flows.forEach(f => { const dead = off.has('all') || off.has(f.dataset.tag); f.setAttribute('opacity', dead ? 0.12 : 1); f.setAttribute('stroke-dasharray', '3 13'); f.setAttribute('stroke-dashoffset', dead ? 0 : f1(-me.t * 60)); f.setAttribute('stroke', dead ? DIM : YEL); });
      if (timer != null && me.t < timer + 10) lines.push(`⏱ MTAR 시한 ${Math.max(0, Math.ceil(60 - (me.t - timer) * 6))}초 남음 (화면은 6배 빠르게)`);
      if (off.has('all')) { lines.push('→ MCB 차단: 이 Unit은 전차선 전원을 못 받음'); }
    }
    for (let i = 0; i < 7; i++) { const e = document.getElementById('mtl' + i); if (e) { const s = lines[i] || ''; if (e.textContent !== s) e.textContent = s; } }
  },
};

/* ---------- 탭 · 토픽 ---------- */
const st = document.createElement('style');
st.textContent = `.mt1{font-size:18px;fill:#e8ecef;font-family:var(--kr);font-weight:500}.mt2{font-size:14.5px;fill:#d8dde2;font-family:var(--kr)}.mt3{font-size:13px;fill:#b8c0c7;font-family:var(--kr)}.mtm{font-size:12.5px;fill:#d8dde2;font-family:var(--mono)}.mts{font-size:10.5px;fill:#d8dde2;font-family:var(--mono)}
#mtroot .pb{fill:#0b0d0f;stroke:${LINE};stroke-width:1.6}#mtroot .pk{stroke:${INK}}
#mtroot .mtp.on .pb{stroke:${YEL};fill:#1a1608}#mtroot .mtp.on .pk{stroke:${YEL}}
#mtroot .mtp.bad .pb{stroke:${RED};fill:#2a0b0b}#mtroot .mtp.bad .pk{stroke:${RED}}
#mtroot .mtp.stop .pb{stroke:${ORG};fill:#120d06;stroke-dasharray:4 3}#mtroot .mtp.stop .pk{stroke:${ORG}}
#mtroot .mtp.trip .pb{stroke:${RED};fill:#3a0b0b}#mtroot .mtp .mcbx{display:none}#mtroot .mtp.trip .mcbx{display:inline;stroke:${RED}}`;
document.head.appendChild(st);

TABLES.ck67 = [{ title: '[표 2-9] MT 정격', head: ['정격', '1차 권선', "2차 권선 (M'차)", '2차 권선 (M차)'], rows: [['용량 (kVA)', '1,790', '990', '800'], ['정격 (V)', '25,000', '2 × 840', '2 × 840'], ['전류 (A)', '71.6', '589', '476'], ['주파수 (Hz)', '60', '60', '60']] }];

const AT = [1100, 610];
const S2 = (o, extra = {}) => ({ scene: 'mt68', at: AT, set: o, ...extra });
TOPICS.push({
  id: 'ck67', tab: 'ckt', ic: 'MT', name: '주변압기 MT · 주 회로도 공급 순서 (그림 2-67 · 2-68)', scene: 'mt68', pins: [], no3d: true,
  get ctl() { const S = window.__S || {}; const sys = V(S, 'mtsys'), run = V(S, 'mtrun'); return ['ov_mtsys', 'ov_mtrun', ...(run === 'flt' ? [sys === 'AC' ? 'ov_mtfa' : 'ov_mtfd'] : []), 'ov_mtspd', 'ov_mtgo']; },
  steps: [
    { v3d: 'Mp', hl: ['mt'], focus: ['mt'], cap: '<b>MT(Main Transformer, 주변압기)</b>는 <b>M′차 하부</b>(바닥 밑)에 있어요. Pan으로 받은 <b>AC 25kV</b>를 <b>AC 840V</b>로 낮춰 C/I의 Converter에 보내요. 마우스로 돌려 보세요.', dur: 11000 },
    { v3d: 'mt3d', hl: [], cap: '<b>그림 2-67</b>을 보고 다시 만든 MT. 본체(철심 · 권선이 <b>실리콘 오일</b>에 잠김) 둘레에 냉각 · 감시 장치가 붙어 있어요. 교류 구간에서는 동력 · 전기제동 · SIV 전원으로 전류가 계속 흘러 <b>냉각을 강화한 구조</b>예요.', dur: 12000 },
    { v3d: 'mt3d', hl: ['mt_tom'], focus: ['mt_tom'], cap: '<b>MTOM</b>(MT Oil pump Motor, 오일펌프 모터): 실리콘 오일을 <b>강제로 돌려</b> MT에서 나는 열을 흡수해요. 보라 점선 = 오일이 도는 길.', dur: 10000 },
    { v3d: 'mt3d', hl: ['mt_bm', 'mt_cool'], focus: ['mt_bm', 'mt_cool'], cap: '<b>MTBM</b>(MT Blower Motor, 송풍기 모터): 바깥 공기를 빨아들여 냉각기 속 <b>오일을 식혀요</b>.', dur: 9000 },
    { v3d: 'mt3d', hl: ['mt_ofr'], focus: ['mt_ofr'], cap: '<b>유류 계전기</b>(Oil Flow Relay, MTOFR): 오일펌프로 도는 오일이 정상인지 봐요. 오일이 <b>멈추면</b> 마이크로 스위치 접점을 닫아 이상을 알려요.', dur: 9000 },
    { v3d: 'mt3d', hl: ['mt_thr', 'mt_prv', 'mt_tb'], focus: ['mt_thr'], cap: '<b>온도 계전기</b>(Temperature Relay): 오일 온도가 <b>100℃</b>가 되면 접점을 닫아 이상을 알려요. 위쪽의 <b>압력완해밸브</b>, 옆의 <b>단자함</b>도 그림 2-67에 이름이 나와요.', dur: 10000 },
    S2({ mtsys: 'AC', mtrun: 'pow' }, { focus: [], cap: '<b>[M′+M]차가 1개 동력 Unit</b>: 집전장치(Pan)가 없는 M차에도 M′차 MT의 2차 AC 840V를 보내요. M′차 · M차 Converter는 각 <b>2대</b>, 2차 권선도 각각 <b>2개</b>(840V×2). 아래 표 2-9 정격 참고.', dur: 12000 }),
    S2({ mtsys: 'AC', mtrun: 'start' }, { cap: '<b>2.3.8.1 교류 구간 기동</b>: 전차선 AC 25kV → Pan → MCB → ADCg → MT(840V) → Converter(DC 1,800V) → L3 → ADd2 → BF2 → SIV. MCB만 넣으면 SIV가 <b>자동으로</b> 기동돼요.', dur: 14000 }),
    S2({ mtsys: 'AC', mtrun: 'start' }, { cap: 'Converter 기동: MCB 투입 신호가 T.C.U에 들어가면 <b>L3 → L2 → AK 투입 → CRe(충전 저항기)</b>로 FC 초기 충전 → 충전이 끝나면 <b>K 투입 → AK 차단</b> → DC 1,800V 출력. SIV의 AC 3상 440V로 CM · CIBM · MTOM · MTBM이 돌면 기동 완료.', dur: 14000 }),
    S2({ mtsys: 'AC', mtrun: 'pow' }, { cap: '<b>교류 구간 동력 운전</b>: 전차선 → Pan → MCB → ADCg → MT → Converter → Inverter → TM. Inverter가 <b>전압 0~1,100V · 주파수 0~200Hz</b>로 바꿔 TM 회전력과 회전수를 제어해요 (3장 VVVF 화면 참고).', dur: 13000 }),
    S2({ mtsys: 'AC', mtrun: 'regen' }, { cap: '<b>교류 구간 회생제동</b>: 거꾸로 TM → Inverter → Converter → MT → ADCg → MCB → Pan → 전차선. TM이 만든 전기를 전차선으로 돌려보내요 (초록).', dur: 11000 }),
    S2({ mtsys: 'DC', mtrun: 'start' }, { cap: '<b>2.3.8.2 직류 구간 기동</b>: 전차선 DC 1,500V → Pan → MCB → ADCg → <b>L1 → ADd1</b> → BF2 → SIV. MT · Converter는 안 거쳐요. L1은 MCB 투입 뒤 <b>MCBR1 · MCBR2 여자</b>로 들어가요. SIV 440V → CM · CIBM · <b>FLBM</b>.', dur: 14000 }),
    S2({ mtsys: 'DC', mtrun: 'pow' }, { cap: '<b>직류 구간 동력 운전</b>: 동력 신호 → <b>CHR → L3</b>로 FC 초기 충전 → <b>L2</b> 투입 → 전차선 → Pan → MCB → ADCg → L1 → L2 → L3 → Inverter → TM. 직류를 바로 3상 교류로 바꿔요.', dur: 14000 }),
    S2({ mtsys: 'DC', mtrun: 'regen' }, { cap: '<b>직류 구간 회생제동</b>: TM → Inverter → L3 → L2 → L1 → ADCg → MCB → Pan → 전차선.', dur: 9000 }),
    S2({ mtsys: 'AC', mtrun: 'flt', mtfa: 'mpci' }, { cap: '<b>2.3.8.3 고장 — 교류 구간 M′차 C/I 고장</b>: SIV 입력(Converter 출력)이 끊겨 <b>SIV 정지</b> → 고압 보조기기 모두 정지 → <b>MTOM 정지로 60초 뒤 MTAR 여자 → MCB 차단</b>.', dur: 16000 }),
    S2({ mtsys: 'AC', mtrun: 'flt', mtfa: 'siv' }, { cap: '<b>SIV 고장</b>: 고압 보조기기 정지 → <b>송풍기 고장 신호로 C/I 정지</b> → MTOM 정지 60초 뒤 MTAR → MCB 차단.', dur: 16000 }),
    S2({ mtsys: 'AC', mtrun: 'flt', mtfa: 'mpbm' }, { cap: '<b>M′차 송풍기 정지</b>: 송풍기 고장 신호로 C/I 정지 → 해당 Unit SIV 정지 → MTOM 정지 60초 뒤 MCB 차단. 정리: <b>M′차 C/I · 송풍기 · 해당 Unit SIV 중 하나라도 고장 나면 MCB 차단</b>.', dur: 16000 }),
    S2({ mtsys: 'AC', mtrun: 'flt', mtfa: 'mci' }, { cap: '<b>M차 C/I 고장</b>(또는 M차 송풍기 고장): M차 C/I는 동력 · 제동 지령이 있을 때만 동작 → <b>그 차의 동력 운전 · 회생제동만 불능</b>. MCB · SIV는 그대로. (해당 Unit SIV가 고장 나면 M차 C/I도 정지)', dur: 14000 }),
    S2({ mtsys: 'DC', mtrun: 'flt', mtfd: 'dci' }, { cap: '<b>직류 구간</b>: C/I는 동력 · 제동 지령이 있을 때만 기동, SIV는 L1으로 전차선에서 바로 받아요. C/I 고장 → 해당 차 동력 · 회생만 불능, 송풍기 고장 → 해당 차 C/I만 정지, <b>SIV 고장 → M · M′차 C/I 정지</b>.', dur: 14000 }),
  ],
});
})();
