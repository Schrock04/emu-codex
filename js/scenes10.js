/* =========================================================
   EMU CODEX 장면 10 — 새 헤더 '회로도' (전기동차 구조 및 기능 2장 특고압 회로)
   그림 2-22 103선 가압 회로 · 그림 2-24 운전실 선택 회로 · 그림 2-29 ACM 공기 배관 및 사용 기기
   - 기호는 교재 2장(표 2-1 ~ 2-6) 기준: 회로 차단기 · 스위치 · 연결점 · 계전기 코일 · a/b 연동 · 표시등 ·
     전자 접촉기 주 접점 · 기계적 보조 접점 · 점퍼선 · 다이오드 · LGS 및 접지
   - 회로는 그림을 보고 직접 다시 그림(벡터). 전기는 전원에서부터 길이 순서대로 차례로 흐르고,
     계전기 코일에 전기가 닿으면 잠시 뒤 여자 → 연동이 바뀌고 → 다시 흐름을 계산함.
   - 그림 속 제동 핸들(S2 · S9) · 푸시버튼 · 회로 차단기 · LGS · PanR · MCBR2 는 직접 눌러 조작.
   ========================================================= */
(() => {
Object.assign(window.OVCTL, {
  ck22: { scene: 'ck22', label: '상황', def: 'ok', opts: [['ok', '정상 (처음)'], ['nobat', '축전지 전압 없음'], ['kn1', '전부 BatKN1 차단'], ['kn2', 'T1 BatKN2 차단'], ['s2', '전부 S2 접점 불량'], ['lgs', '전부 LGS 차단']] },
  ck23: { scene: 'ck23', label: '상황', def: 'ok', opts: [['ok', '기동 전 (축전지)'], ['run', '기동 완료 (SIV)'], ['sivf', '전부 TC SIV 고장'], ['sivt', 'T1 SIV 고장 · ESK'], ['bcn', '전부 BCN 차단'], ['nobat', '축전지 전압 없음']] },
  ck24: { scene: 'ck24', label: '상황', def: 'ok', opts: [['ok', '정상 (103선 가압 완료)'], ['hcr2', '전부 HCR2 코일 단선'], ['hcrn', '전부 HCRN 차단'], ['dd1', '전부 Dd1 고장'], ['lgs', '후부 LGS 차단'], ['nobat', '103선 무가압']] },
  ck29: { scene: 'ck29', label: '상황', def: 'ok', opts: [['ok', '공기 없음 (처음)'], ['full', '공기 충분 (7.5 이상)'], ['acmg', 'ACMG 고장'], ['mcb', 'MCB 투입 후'], ['acmn', 'ACMN 차단'], ['nobat', '축전지 전압 없음']] },
  ck33: { scene: 'ck33', label: '상황', def: 'dc', opts: [['dc', '직류 · Pan 하강 (처음)'], ['ac', '교류 · Pan 하강'], ['mcb2', 'M′② MCB 투입'], ['egcs', '교류 EGCS 취급'], ['pvn', 'M′① PanVN 차단'], ['air', '공기 없음'], ['rear', '후부 운전실']] },
  ck36: { scene: 'ck36', label: '상황', def: 'acoff', opts: [['acoff', '교류 · MCB 차단 (처음)'], ['acon', '교류 · MCB 투입'], ['dcon', '직류 · MCB 투입'], ['dcn2', '직류 · M′① MCBN2 차단'], ['epan', 'EPanDS 취급'], ['pdn', 'PanDN 차단']] },
  ck41: { scene: 'ck41', label: '상황', def: 'dc', opts: [['dc', '직류 DC 1,500V'], ['ac', '교류 AC 25,000V'], ['dcdn', '직류 · Pan 하강'], ['acdn', '교류 · Pan 하강'], ['dcoff', '직류 · 단전'], ['acoff', '교류 · 단전']] },
  ck42: { scene: 'ck42', label: '상황', def: 'dc', opts: [['dc', '직류 · Pan 하강 (처음)'], ['dcup', '직류 · Pan 상승'], ['dead', '직류 · 잠깐 단전'], ['ac', '교류 · Pan 하강'], ['acup', '교류 · Pan 상승'], ['mcbn2', 'M′① MCBN2 차단'], ['mcbn1', 'M′① MCBN1 차단']] },
  ck43: { scene: 'ck43', label: '상황', def: 'dc', opts: [['dc', '직류 · Pan 하강 (처음)'], ['dcup', '직류 · Pan 상승'], ['ac', '교류 · Pan 하강'], ['dead', '직류 · 잠깐 단전'], ['plpn', 'M′① PLPN 차단'], ['mcbn2', 'M′① MCBN2 차단'], ['rear', '후부 운전실']] },
  ck52: { scene: 'ck52', label: '투입', def: 'ok', opts: [['ok', 'AC · MCB 차단 (처음)'], ['on', 'AC · MCB 투입 완료'], ['dcok', 'DC · MCB 차단'], ['dcon', 'DC · MCB 투입 완료'], ['inrush', '투입 때 돌입전류 (MCBTR)'], ['gap', '교-교 절연 구간 통과']] },
  ck58: { scene: 'ck58', label: '상황', def: 'off', opts: [['off', 'MCB 차단 (처음)'], ['close', '투입 (MCB-C 여자)'], ['hold', '투입 유지 (공기 배출)'], ['trip', '정상 차단 (MCB-T)'], ['acc', '사고 차단 (ACOCR)'], ['test', 'TEST SW (SqR2)'], ['cin', 'M차 CIN OFF (MCBOR)']] },
  ck66: { scene: 'ck66', label: '상황', def: 'ok', opts: [['ok', '정상 (MCB 투입)'], ['acocr', 'ACOCR 여자'], ['inrush', '투입 돌입전류 (MCBTR)'], ['mcbor', 'M′ MCBOR 무여자'], ['mcborm', 'M차 MCBOR 무여자'], ['vcos', 'VCOS (COR2) 뒤 MCBOR'], ['arr', 'ArrOCR 여자'], ['mcbn1', 'MCBN1 차단'], ['dc', '직류 구간']] },
  ck52n: { scene: 'ck52', label: '정상 차단', def: '-', opts: [['os', 'MCBOS (교류)'], ['dcos', 'MCBOS (직류 · L1)'], ['pands', 'PanDS (109선)'], ['epan', 'EPanDS'], ['adsx', 'ADS 취급'], ['adan', 'ADAN 차단 → 복귀']] },
  ck52f: { scene: 'ck52', label: '고장 · 사고 차단', def: '-', opts: [['cat', '교류 전차선 단전'], ['dccat', '직류 전차선 단전'], ['panps', 'PanPS 동작'], ['mtar', 'MTAR 동작'], ['acocr', '사고: ACOCR 여자'], ['mcbor', '사고: MCBOR 무여자'], ['arr', '사고: ArrOCR 여자'], ['mcbn1', 'MCBN1 차단 (차단 불능)']] },
  cks44: { scene: 'cks44', label: '상황', def: 'ok', opts: [['ok', '정상 운전 (처음)'], ['start', '기동'], ['stop', '정지 (IVCN 차단)'], ['warn', '경고장'], ['warn2', '경고장 → 중고장'], ['heavy', '중고장 · RESET'], ['ivf', 'IVF 용손'], ['ext', '외부전원 (SSS)']] },
  ckigbt: { scene: null, label: 'IGBT 속도', def: '0.1', opts: [['0', '❚❚ 멈춤'], ['step', '30° 한 칸'], ['0.05', '1주기 20초'], ['0.1', '1주기 10초'], ['0.25', '1주기 4초'], ['real', '실제 60Hz']] },
  cks411: { scene: 'cks411', label: '상황', def: 'ok', opts: [['ok', '정상 (처음)'], ['f1', '전부 SIV 고장'], ['f2', '중간 SIV 고장 · ESS ①'], ['f2b', '중간 SIV 고장 · ESS ②'], ['f3', '후부 SIV 고장'], ['pan', '2호차 Pan 하강 · EqRe'], ['essn', 'ESS 자차(N)'], ['esks', 'ESKS ⑧']] },
  ckspd: { scene: null, label: '흐름 속도', def: '1', opts: [['0', '❚❚ 정지'], ['0.25', '0.25배'], ['0.5', '0.5배'], ['1', '1배'], ['2', '2배']] },
  ckrst: { scene: null, label: '다시', def: 'x', opts: [['go', '↺ 처음 상태로']] },
  ckc: { scene: null, label: '', def: '', opts: [] },
});
OVCTL.ckspd.live = () => false;
['ck52', 'ck52n', 'ck52f'].forEach(k => { const o = OVCTL[k]; if (k !== 'ck52') Object.defineProperty(o, 'def', { get: () => { const S = window.__S; return (S && S.ck52) || 'ok'; } }); o.live = (v, S) => { S.ck52 = v; if (k !== 'ck52') delete S[k]; return false; }; });
OVCTL.ckigbt.live = (v, S) => { if (v === 'step') { if (SIM && SIM.q && SIM.q.inv) { SIM.ph = (Math.floor(SIM.ph / 30) * 30 + 30) % 360; if (SIM.F.igbt) SIM.F.igbt(SIM); } S.ckigbt = '0'; } return false; };
OVCTL.ckrst.live = (v, S) => { if (SIM) { initSim(SIM.fk, SIM.sk, document.getElementById('ckroot')); } S.ckrst = 'x'; return false; };
const V = (S, k) => S[k] || OVCTL[k].def;

/* ---------- 색 · 크기 ---------- */
const COL = { '1': '#5aa9ff', '1d': '#5aa9ff', '1e': '#5aa9ff', '1b': '#ffcf5a', '7': '#ffa64d', '7a': '#ffa64d', '8': '#5aa9ff', '8a': '#5aa9ff', '2': '#8a939b', '2b': '#8a939b', '9': '#b08cff', '9j': '#b08cff', '9m': '#b08cff', '130': '#ff5a5a', '108': '#b08cff', '109': '#ffa64d', '100d4': '#e08a8a', '100a': '#e08a8a', '100b2': '#e08a8a', '100b3': '#e08a8a', '100': '#e08a8a', '126': '#5aa9ff', '126a': '#5aa9ff', '127': '#ffa64d', '127a': '#ffa64d', hv: '#ff5a5a', sec: '#ffa64d', rect: '#ffcf5a', g: '#e08a8a', ac: '#8c7bff', '191': '#ff5a5a', '103': '#ff5a5a', '102': '#ffcf5a', '104': '#5aa9ff', '106': '#b08cff', '111': '#5aa9ff', '105': '#ffa64d', y: '#ffcf5a', r: '#ff5a5a', b: '#5aa9ff', p: '#b08cff', o: '#ffa64d', g: '#5fd38d' };
const DIM = '#3b4249', INK = '#c9d1d9', GRN = '#5fd38d', RED = '#ff4d4d', YEL = '#ffcf5a';
const SPEED = 300;            // 전기가 퍼지는 빠르기 (그림 px / 초, 1배)
const HOLD = 0.35;            // 코일에 전기가 닿은 뒤 여자까지
const HALF = { c: 19, nfb: 19, lgs: 19, pb: 19, mc: 11, coil: 22, lamp: 14, d: 10, mot: 18, res: 14, bk: 34, bat: 34, acmg: 19, jp: 14, siv: 2, vm: 20, ri: 0.1, mx: 20, ads: 24, pan: 30, ptp: 40, pts: 40, brg: 40, cap: 10, ld: 3, flt: 30, ms: 19, sw: 19, bz: 16, btn: 2, gate: 30, td: 56, fuse: 16, ind: 24, thy: 10 };
const PANUP = 6, PANDN = 3;   // Pan 상승 · 하강 화면 시간 (실제 10~14초 · 4~6초)

/* ---------- 모델 만들기 도구 ---------- */
const Mk = () => ({ N: {}, E: [], gnd: new Set(), src: [], csrc: [], deco: '', top: '' });
// 선 번호(ln)를 그대로 선 이름으로 (새 그림들)
const LNALL = M => M.E.forEach(e => { if ((e.k === 'w' || e.k === 'jp') && !e.nm && /^\d/.test(e.ln || '')) e.nm = e.ln; });
const nd = (M, p) => { if (typeof p === 'string') return p; const id = p[0] + ',' + p[1]; M.N[id] = p; return id; };
const W = (M, a, b, ln, via = [], o = {}) => { M.E.push(Object.assign({ k: 'w', a: nd(M, a), b: nd(M, b), ln, via }, o)); };
const Cp = (M, k, id, a, b, o = {}) => { const e = Object.assign({ k, id, a: nd(M, a), b: nd(M, b) }, o); M.E.push(e); return e; };
const GND = (M, p) => M.gnd.add(nd(M, p));
// 기호 없이 0V로 두는 귀선 (N32 같은 전원 − 쪽)
const GN = (M, p) => { const k = nd(M, p); M.gnd.add(k); (M.nog = M.nog || new Set()).add(k); };
// 선 이름을 직접 정함 (교재 그림에 번호 글자가 없는 곳): [['x,y', 'x,y', 이름], ...]
const NM = (M, list) => list.forEach(([a, b, n]) => M.E.forEach(e => { if (e.k === 'w' && ((e.a === a && e.b === b) || (e.a === b && e.b === a))) e.nm = n; }));
function bus(M, ln, y, xs) {
  let prev = null;
  xs.forEach(x => {
    if (typeof x === 'string') { const X = +x.slice(1), a = [X - 14, y], b = [X + 14, y]; if (prev) W(M, prev, a, ln); Cp(M, 'jp', null, a, b, { ln }); prev = b; }
    else { const p = [x, y]; if (prev) W(M, prev, p, ln); prev = p; }
  });
}
const tx = (x, y, s, cls = 'tiny', a = 'start', ex = '') => T(x, y, s, cls, a, ex);
const dashV = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" style="stroke:#5b636b;stroke-width:1.2;stroke-dasharray:14 4 2 4"/>`;
const segOf = pts => { let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return { d: 'M' + pts.map(p => p[0] + ' ' + p[1]).join(' L'), len }; };

function prep(M) {
  M.E.forEach((e, i) => { e.i = i; if (!e.id) e.id = 'e' + i; e.col = COL[e.ln] || M.defc || YEL; });
  M.E.forEach(e => {
    const A = M.N[e.a], B = M.N[e.b];
    if (e.k === 'w') { e.segs = [segOf([A, ...(e.via || []), B])]; e.len = e.segs[0].len; return; }
    if (e.k === 'ads') { e.ax = 'h'; e.c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; e.segs = []; e.len = Math.hypot(B[0] - A[0], B[1] - A[1]); return; }
    if (e.k === 'pan') { e.ax = 'v'; e.c = [A[0], (A[1] + B[1]) / 2]; e.segs = [segOf([[B[0], B[1] - 12], B])]; e.len = Math.abs(B[1] - A[1]); return; }
    if (e.k === 'brg' || e.k === 'pts') { e.ax = 'h'; e.c = [(A[0] + B[0]) / 2, A[1]]; e.segs = []; e.len = Math.abs(B[0] - A[0]); return; }
    const vert = A[0] === B[0]; e.ax = vert ? 'v' : 'h';
    const ia = vert ? 1 : 0, sg = Math.sign(B[ia] - A[ia]) || 1; e.sg = sg;
    const mid = e.at != null ? e.at : (A[ia] + B[ia]) / 2, h = e.hw || HALF[e.k] || 15;
    e.c = vert ? [A[0], mid] : [mid, A[1]];
    const t1 = vert ? [A[0], mid - sg * h] : [mid - sg * h, A[1]], t2 = vert ? [A[0], mid + sg * h] : [mid + sg * h, A[1]];
    if (e.k === 'jp') e.segs = [{ d: `M${A[0]} ${A[1]} Q${e.c[0]} ${e.c[1] + 30} ${B[0]} ${B[1]}`, len: 44 }];
    else e.segs = [[A, t1], [t2, B]].filter(p => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) > 0.5).map(segOf);
    e.len = e.segs.reduce((s, q) => s + q.len, 0) + (e.k === 'jp' ? 0 : 2 * h);
  });
  const deg = {}; M.E.forEach(e => { if (e.k === 'bat' || e.k === 'ads') return; deg[e.a] = (deg[e.a] || 0) + 1; deg[e.b] = (deg[e.b] || 0) + 1; });
  M.dots = Object.keys(deg).filter(k => deg[k] >= 3).map(k => M.N[k]);
}

/* =========================================================
   그림 2-22 103선 가압 회로
   ========================================================= */
const FIGS = {};
FIGS['22'] = {
  title: '[그림 2-22] 103선 가압 회로', def: 'ok', batV: 84,
  relays: { BatK_F: { nm: 'BatK (전부 TC)' }, BatK_T: { nm: 'BatK (T1)' }, BatK_R: { nm: 'BatK (후부 TC)' }, PanR: { nm: 'PanR (Pan 상승)', ext: 1 } },
  sc: {
    ok: { n: '정상 — 제동 핸들 취거, Pan 하강 상태에서 시작' },
    nobat: { n: '축전지 전압 없음 (방전)', batV: 0 },
    kn1: { n: '전부 TC BatKN1 차단 — 핸들을 넣어도 104선 무가압', off: ['BatKN1F'] },
    kn2: { n: 'T1 BatKN2 차단 — T1 BatK만 여자 안 됨', off: ['BatKN2T'] },
    s2: { n: '전부 S2 접점 불량 — 핸들 투입해도 104선 무가압', fault: ['S2F'] },
    lgs: { n: '전부 TC LGS(BatK 쪽) 차단 — 전부 TC BatK 여자 안 됨', off: ['LGS2F'] },
  },
  build(M) {
    M.defc = COL['103'];
    [450, 610, 790, 1030, 1190].forEach(x => M.deco += dashV(x, 30, 690));
    [['TC', 230], ["M · M'", 530], ["T · M'", 700], ['T1', 910], ["T · M · M'", 1110], ['TC', 1390]].forEach(([s, x]) => M.deco += tx(x, 40, s, 'lbl b', 'middle'));
    bus(M, '103', 110, [20, 315, 'J450', 'J610', 'J790', 920, 'J1030', 'J1190', 1320, 1580]);
    bus(M, '102', 160, [20, 90, 255, 'J450', 'J610', 'J790', 980, 'J1030', 'J1190', 1380, 1530, 1580]);
    bus(M, '104', 210, [20, 200, 370, 'J450', 'J610', 'J790', 860, 'J1030', 'J1190', 1260, 1440, 1580]);
    [[20, 104], [520, 104], [1500, 104]].forEach(([x, y]) => { M.deco += tx(x + 8, y - 2, '103') + tx(x + 8, y + 48, '102') + tx(x + 8, y + 98, '104'); });
    // ---- 전부 TC ----
    Cp(M, 'nfb', 'BatKN1F', [90, 160], [90, 290], { lab: 'BatKN1', ln: '102', click: 1, dk: 'BatKN1' });
    W(M, [90, 290], [90, 420], '102'); M.deco += tx(62, 365, '102a');
    Cp(M, 'bk', 'S2F', [90, 420], [200, 420], { lab: 'S2', ln: '104', click: 1, dk: 'S2', at: 145 });
    W(M, [200, 420], [200, 210], '104');
    Cp(M, 'nfb', 'BatN1F', [255, 160], [255, 300], { at: 205, lab: 'BatN1', ln: '102', click: 1, dk: 'BatN1', lp: [-24, 5, 'end'] });
    W(M, [255, 300], [255, 470], '102'); M.deco += tx(232, 400, '101', 'tiny', 'end');
    Cp(M, 'bat', 'BatF', [255, 470], [255, 560], { lab: 'Battery', dk: 'Bat', lp: [24, 5, 'start'] });
    Cp(M, 'lgs', 'LGS1F', [255, 560], [255, 640], { lab: 'LGS', click: 1, dk: 'LGS', ln: '102' }); GND(M, [255, 640]);
    W(M, [255, 470], [315, 470], '102');
    Cp(M, 'mc', 'BatKcF', [315, 470], [315, 310], { rel: 'BatK_F', lab: 'BatK', dk: 'BatKc', at: 420 });
    Cp(M, 'nfb', 'BatN2F', [315, 310], [315, 110], { lab: 'BatN2', click: 1, dk: 'BatN2', at: 258 });
    M.deco += tx(322, 300, '101a');
    W(M, [315, 310], [436, 310], '103'); Cp(M, 'jp', null, [436, 310], [464, 310], { ln: '103' });
    W(M, [464, 310], [500, 310], '103');
    Cp(M, 'c', 'PanRF', [500, 310], [560, 310], { rel: 'PanR', nc: 'a', lab: 'PanR', click: 'PanR', dk: 'PanR' });
    W(M, [560, 310], [464, 350], '103', [[590, 310], [590, 350]]); M.deco += tx(520, 368, '101b', 'tiny', 'middle');
    Cp(M, 'jp', null, [464, 350], [436, 350], { ln: '103' });
    Cp(M, 'd', 'Dd2F', [436, 350], [370, 350], { at: 405, lab: 'Dd', dk: 'Dd', lp: [0, -16, 'middle'] });
    Cp(M, 'd', 'Dd1F', [370, 210], [370, 350], { ln: '104', at: 290, lab: 'Dd', dk: 'Dd', lp: [16, 5, 'start'] }); M.deco += tx(382, 262, '104a');
    Cp(M, 'nfb', 'BatKN2F', [370, 350], [370, 450], { ln: '104', lab: 'BatKN2', click: 1, dk: 'BatKN2' });
    Cp(M, 'coil', 'BatKF', [370, 450], [370, 560], { ln: '104', rel: 'BatK_F', lab: 'BatK', dk: 'BatK' });
    Cp(M, 'lgs', 'LGS2F', [370, 560], [370, 640], { ln: '104', lab: 'LGS', click: 1, dk: 'LGS' }); GND(M, [370, 640]);
    M.deco += tx(145, 490, 'BRAKE SWITCH (Re-1~7-Em)', 'tiny', 'middle');
    // ---- T1 ----
    Cp(M, 'd', 'Dd1T', [860, 210], [860, 350], { ln: '104', at: 290, lab: 'Dd', dk: 'Dd', lp: [16, 5, 'start'] });
    Cp(M, 'nfb', 'BatKN2T', [860, 350], [860, 450], { ln: '104', lab: 'BatKN2', click: 1, dk: 'BatKN2', lp: [-24, 5, 'end'] });
    Cp(M, 'coil', 'BatKT', [860, 450], [860, 560], { ln: '104', rel: 'BatK_T', lab: 'BatK', dk: 'BatK', lp: [-28, 5, 'end'] });
    Cp(M, 'lgs', 'LGS2T', [860, 560], [860, 640], { ln: '104', lab: 'LGS', click: 1, dk: 'LGS', lp: [-24, 5, 'end'] }); GND(M, [860, 640]);
    Cp(M, 'nfb', 'BatN2T', [920, 110], [920, 310], { lab: 'BatN2', click: 1, dk: 'BatN2', at: 258 });
    Cp(M, 'mc', 'BatKcT', [920, 310], [920, 470], { rel: 'BatK_T', lab: 'BatK', dk: 'BatKc', at: 420 });
    W(M, [920, 470], [980, 470], '102');
    Cp(M, 'nfb', 'BatN1T', [980, 160], [980, 300], { at: 205, ln: '102', lab: 'BatN1', click: 1, dk: 'BatN1' });
    W(M, [980, 300], [980, 470], '102');
    Cp(M, 'bat', 'BatT', [980, 470], [980, 560], { lab: 'Battery', dk: 'Bat' });
    Cp(M, 'lgs', 'LGS1T', [980, 560], [980, 640], { ln: '102', lab: 'LGS', click: 1, dk: 'LGS' }); GND(M, [980, 640]);
    W(M, [920, 310], [804, 310], '103'); Cp(M, 'jp', null, [804, 310], [776, 310], { ln: '103' }); W(M, [776, 310], [740, 310], '103');
    Cp(M, 'c', 'PanRT', [740, 310], [680, 310], { rel: 'PanR', nc: 'a', lab: 'PanR', click: 'PanR', dk: 'PanR' });
    W(M, [680, 310], [776, 350], '103', [[650, 310], [650, 350]]);
    Cp(M, 'jp', null, [776, 350], [804, 350], { ln: '103' });
    Cp(M, 'd', 'Dd2T', [804, 350], [860, 350], { at: 832, lab: 'Dd', dk: 'Dd', lp: [0, -16, 'middle'] });
    // ---- 후부 TC ----
    Cp(M, 'd', 'Dd1R', [1260, 210], [1260, 350], { ln: '104', at: 290, lab: 'Dd', dk: 'Dd', lp: [16, 5, 'start'] });
    Cp(M, 'nfb', 'BatKN2R', [1260, 350], [1260, 450], { ln: '104', lab: 'BatKN2', click: 1, dk: 'BatKN2', lp: [-24, 5, 'end'] });
    Cp(M, 'coil', 'BatKR', [1260, 450], [1260, 560], { ln: '104', rel: 'BatK_R', lab: 'BatK', dk: 'BatK', lp: [-28, 5, 'end'] });
    Cp(M, 'lgs', 'LGS2R', [1260, 560], [1260, 640], { ln: '104', lab: 'LGS', click: 1, dk: 'LGS', lp: [-24, 5, 'end'] }); GND(M, [1260, 640]);
    Cp(M, 'nfb', 'BatN2R', [1320, 110], [1320, 310], { lab: 'BatN2', click: 1, dk: 'BatN2', at: 258 });
    Cp(M, 'mc', 'BatKcR', [1320, 310], [1320, 470], { rel: 'BatK_R', lab: 'BatK', dk: 'BatKc', at: 420 });
    W(M, [1320, 470], [1380, 470], '102');
    Cp(M, 'nfb', 'BatN1R', [1380, 160], [1380, 300], { at: 205, ln: '102', lab: 'BatN1', click: 1, dk: 'BatN1' });
    W(M, [1380, 300], [1380, 470], '102');
    Cp(M, 'bat', 'BatR', [1380, 470], [1380, 560], { lab: 'Battery', dk: 'Bat', lp: [-24, 5, 'end'] });
    Cp(M, 'lgs', 'LGS1R', [1380, 560], [1380, 640], { ln: '102', lab: 'LGS', click: 1, dk: 'LGS' }); GND(M, [1380, 640]);
    W(M, [1320, 310], [1204, 310], '103'); Cp(M, 'jp', null, [1204, 310], [1176, 310], { ln: '103' }); W(M, [1176, 310], [1150, 310], '103');
    Cp(M, 'c', 'PanRR', [1150, 310], [1090, 310], { rel: 'PanR', nc: 'a', lab: 'PanR', click: 'PanR', dk: 'PanR' });
    W(M, [1090, 310], [1176, 350], '103', [[1060, 310], [1060, 350]]);
    Cp(M, 'jp', null, [1176, 350], [1204, 350], { ln: '103' });
    Cp(M, 'd', 'Dd2R', [1204, 350], [1260, 350], { at: 1232, lab: 'Dd', dk: 'Dd', lp: [0, -16, 'middle'] });
    Cp(M, 'nfb', 'BatKN1R', [1530, 160], [1530, 290], { ln: '102', lab: 'BatKN1', click: 1, dk: 'BatKN1' });
    W(M, [1530, 290], [1530, 420], '102');
    Cp(M, 'bk', 'S2R', [1530, 420], [1440, 420], { lab: 'S2', ln: '104', click: 1, dk: 'S2', at: 1485 });
    W(M, [1440, 420], [1440, 210], '104');
    M.deco += tx(1485, 490, 'BRAKE SWITCH', 'tiny', 'middle') + tx(1485, 506, '(Re-1~7-Em)', 'tiny', 'middle');
    NM(M, [['920,310', '804,310', '101a'], ['776,310', '740,310', '101a'], ['680,310', '776,350', '101b'], ['1320,310', '1204,310', '101a'], ['1176,310', '1150,310', '101a'], ['1090,310', '1176,350', '101b'], ['920,470', '980,470', '101'], ['980,300', '980,470', '101'], ['1320,470', '1380,470', '101'], ['1380,300', '1380,470', '101'], ['1530,290', '1530,420', '102a']]);
  },
  meter(s) { const on = s.lit.size && [...s.lit.keys()].some(e => e.ln === '103' && e.k === 'w' && e.a === '20,110'); return `103선 축전지 전압계  <tspan style="fill:${on ? YEL : '#8a939b'}">${on ? 'DC ' + s.batV + 'V' : '0V'}</tspan>`; },
};

/* =========================================================
   그림 2-23 기동 완료 후 103선 전원 공급
   ========================================================= */
const SIVV = 100, ACV = 440;
FIGS['23'] = {
  title: '[그림 2-23] 기동 완료 후 103선 전원 공급', def: 'ok', batV: 84,
  relays: { BatK: { nm: 'BatK (전 · 후부 TC, T1)', ext: 1, def: 1 }, ESK1: { nm: 'ESK (M · M′ · T · M′ 구간)', ext: 1 }, ESK2: { nm: 'ESK (T · M · M′ 구간)', ext: 1 } },
  sc: {
    ok: { n: '기동 전 — SIV 정지, 축전지 전압(DC 84V)으로 103선 가압 (BatK 여자 상태)' },
    run: { n: '기동 완료 — SIV 3대가 DC 100V를 103선에 공급 · 축전지 충전', siv: 1 },
    sivf: { n: '전부 TC SIV 고장 — 나머지 SIV가 103선 공급 (103선은 편성 관통)', siv: 1, fault: ['SIV_F'] },
    sivt: { n: 'T1차 SIV 고장 — 연장급전 취급으로 ESK 투입', siv: 1, fault: ['SIV_T'] },
    bcn: { n: '전부 TC BCN 차단 — 전부 TC SIV의 DC 100V가 103선에 못 들어감', siv: 1, off: ['BCN_F'] },
    nobat: { n: '축전지 전압 없음 (방전) — 기동 전 103선 무가압', batV: 0 },
  },
  build(M) {
    M.defc = COL['103'];
    [440, 640, 960, 1160].forEach(x => M.deco += dashV(x, 30, 700));
    [['TC', 220], ["M · M′ · T · M′", 540], ['T1', 760], ["T · M · M′", 1060], ['TC', 1360]].forEach(([s, x]) => M.deco += tx(x, 40, s, 'lbl b', 'middle'));
    M.deco += tx(540, 322, '103', 'tiny', 'middle') + tx(1060, 322, '103', 'tiny', 'middle') + tx(40, 322, '103');
    M.deco += tx(310, 76, 'AC 3상 440V', 'tiny dim') + tx(1180, 76, 'AC 3상 440V', 'tiny dim');
    bus(M, '103', 330, [40, 120, 220, 320, 'J440', 'J640', 760, 840, 'J960', 'J1160', 1260, 1360, 1460, 1560]);
    // AC 3상 (SIV 출력 · 연장급전)
    const acn = { F: [], T: [], R: [] };
    [85, 110, 135].forEach((y, i) => {
      acn.F.push(nd(M, [290, y])); acn.T.push(nd(M, [690, y]), nd(M, [830, y])); acn.R.push(nd(M, [1290, y]));
      bus(M, 'ac', y, [290, 'J440', 527]);
      Cp(M, 'mc', 'ESK1_' + i, [527, y], [553, y], Object.assign({ ln: 'ac', rel: 'ESK1', dk: 'ESK' }, i === 1 ? { click: 'ESK1' } : {}, i === 2 ? { lab: 'ESK', lp: [0, 26, 'middle'] } : {}));
      bus(M, 'ac', y, [553, 'J640', 690]);
      bus(M, 'ac', y, [830, 'J960', 1047]);
      Cp(M, 'mc', 'ESK2_' + i, [1047, y], [1073, y], Object.assign({ ln: 'ac', rel: 'ESK2', dk: 'ESK' }, i === 1 ? { click: 'ESK2' } : {}, i === 2 ? { lab: 'ESK', lp: [0, 26, 'middle'] } : {}));
      bus(M, 'ac', y, [1073, 'J1160', 1290]);
    });
    // SIV → 191선 → BCN → 103선
    [['F', 220, 'TC'], ['T', 760, 'T1'], ['R', 1360, 'TC']].forEach(([k, x]) => {
      Cp(M, 'siv', 'SIV_' + k, [x, 110], [x, 155], { ln: '191', acn: acn[k], box: [x - 70, 65, 140, 90], click: 1, dk: 'SIV', lab: 'SIV', lp: [-60, -72, 'start'], at: 132 });
      W(M, [x, 155], [x, 200], '191'); M.deco += tx(x + 10, 182, '191', 'tiny');
      Cp(M, 'nfb', 'BCN_' + k, [x, 200], [x, 290], { ln: '191', lab: 'BCN', click: 1, dk: 'BCN' });
      W(M, [x, 290], [x, 330], '191');
    });
    // 축전지 전압계 (전 · 후부 TC)
    [['F', 120, 1], ['R', 1460, -1]].forEach(([k, x, d]) => {
      const lp = d > 0 ? undefined : [-26, 5, 'end'];
      Cp(M, 'nfb', 'VN_' + k, [x, 330], [x, 420], { ln: '103', lab: 'VN', click: 1, dk: 'VN', lp });
      Cp(M, 'vm', 'VM_' + k, [x, 420], [x, 520], { ln: '103', lab: '전압계', dk: 'VM', lp: lp || [28, 5, 'start'] });
      W(M, [x, 520], [x, 580], '103');
      Cp(M, 'lgs', 'LGSV_' + k, [x, 580], [x, 660], { ln: '103', lab: 'LGS', click: 1, dk: 'LGS', lp }); GND(M, [x, 660]);
    });
    // 축전지 쪽 (BatN2 · BatK 접점 · Battery)
    [['F', 320, 1], ['T', 840, 1], ['R', 1260, -1]].forEach(([k, x, d]) => {
      const lp = d > 0 ? undefined : [-26, 5, 'end'];
      Cp(M, 'nfb', 'BatN2_' + k, [x, 330], [x, 410], { ln: 'y', lab: 'BatN2', click: 1, dk: 'BatN2', lp });
      Cp(M, 'mc', 'BatK_' + k, [x, 410], [x, 460], { ln: 'y', rel: 'BatK', lab: 'BatK', dk: 'BatKc', lp });
      Cp(M, 'ri', 'Ri_' + k, [x, 460], [x, 490], { ln: 'y' });
      Cp(M, 'bat', 'Bat_' + k, [x, 490], [x, 580], { ln: 'y', lab: 'Battery', dk: 'Bat', lp: lp || [40, 5, 'start'] });
      Cp(M, 'lgs', 'LGSB_' + k, [x, 580], [x, 660], { ln: 'y', lab: 'LGS', click: 1, dk: 'LGS', lp }); GND(M, [x, 660]);
    });
  },
  meter(s) {
    const vm = id => { const e = s.M.E.find(x => x.id === id); return e ? nodeV(s, e.a) : 0; };
    const f = v => v < 0.5 ? '<tspan style="fill:#8a939b">0V</tspan>' : `<tspan style="fill:${v > 95 ? GRN : YEL}">DC ${v.toFixed(0)}V</tspan>`;
    return `축전지 전압계  전부 TC ${f(vm('VM_F'))}  ·  후부 TC ${f(vm('VM_R'))}   (기동 전 DC 84V 또는 92.5V · 기동 후 DC 100V)`;
  },
};

/* =========================================================
   그림 2-24 운전실 선택 회로
   ========================================================= */
FIGS['24'] = {
  title: '[그림 2-24] 운전실 선택 회로', def: 'ok', batV: 84,
  relays: { HCR_F: { nm: 'HCR1~4 (전부 TC)' }, TCR_F: { nm: 'TCR1 · 2 (전부 TC)' }, HCR_R: { nm: 'HCR1~4 (후부 TC)' }, TCR_R: { nm: 'TCR1 · 2 (후부 TC)' }, BatK_F: { nm: 'BatK', ext: 1, hide: 1 }, BatK_T: { nm: 'BatK', ext: 1, hide: 1 }, BatK_R: { nm: 'BatK', ext: 1, hide: 1 } },
  sc: {
    ok: { n: '정상 — 103선 가압 완료(BatK 여자), 제동 핸들은 양쪽 모두 취거', rel: { BatK_F: 1, BatK_T: 1, BatK_R: 1 } },
    hcr2: { n: '전부 TC HCR2 코일 단선 — 직렬이라 HCR1~4 모두 무여자', rel: { BatK_F: 1, BatK_T: 1, BatK_R: 1 }, fault: ['HCR2F'] },
    hcrn: { n: '전부 TC HCRN 차단 — S9까지 전원이 오지 않음', rel: { BatK_F: 1, BatK_T: 1, BatK_R: 1 }, off: ['HCRNF'] },
    dd1: { n: '전부 TC Dd1 고장(개방) — 전부 HCR은 여자, 106선 무가압 → 후부 TCR 무여자', rel: { BatK_F: 1, BatK_T: 1, BatK_R: 1 }, fault: ['Dd1F'] },
    lgs: { n: '후부 TC LGS 차단 — 후부 TCR1 · 2 여자 안 됨', rel: { BatK_F: 1, BatK_T: 1, BatK_R: 1 }, off: ['LGSR'] },
    nobat: { n: '103선 무가압 (축전지 전압 없음)', batV: 0 },
  },
  build(M) {
    M.defc = COL['103'];
    [520, 660, 820, 960].forEach(x => M.deco += dashV(x, 30, 690));
    [['TC', 250], ["M · M' · T · M'", 590], ['T1', 740], ["T · M · M'", 890], ['TC', 1300]].forEach(([s, x]) => M.deco += tx(x, 40, s, 'lbl b', 'middle'));
    bus(M, '103', 70, [30, 140, 420, 'J520', 'J660', 740, 'J820', 'J960', 1060, 1460, 1570]);
    M.deco += tx(36, 62, '103') + tx(600, 62, '103') + tx(1500, 62, '103');
    // 축전지 · BatK (103선 가압 상태를 만드는 쪽)
    [[420, 'F'], [740, 'T'], [1060, 'R']].forEach(([x, k]) => {
      Cp(M, 'nfb', 'BatN2' + k, [x, 70], [x, 160], { lab: 'BatN2', click: 1, dk: 'BatN2' });
      Cp(M, 'mc', 'BatKc' + k, [x, 160], [x, 220], { rel: 'BatK_' + k, lab: 'BatK', dk: 'BatKc' });
      Cp(M, 'bat', 'Bat' + k, [x, 220], [x, 320], { lab: 'Battery', dk: 'Bat' }); GND(M, [x, 320]);
    });
    // ---- 전부 TC ----
    Cp(M, 'nfb', 'HCRNF', [140, 70], [140, 170], { ln: '105', lab: 'HCRN', click: 1, dk: 'HCRN' });
    W(M, [140, 170], [140, 400], '105'); M.deco += tx(112, 300, '105a', 'tiny', 'end');
    Cp(M, 'bk', 'S9F', [140, 400], [470, 400], { ln: '105', lab: 'S9', click: 1, dk: 'S9', at: 255 });
    M.deco += tx(255, 338, 'BRAKE SWITCH (Re-1~7-Em)', 'tiny', 'middle');
    Cp(M, 'c', 'TCR1bF', [470, 400], [470, 490], { ln: '105', rel: 'TCR_F', nc: 'b', lab: 'TCR1', dk: 'TCRc' });
    Cp(M, 'coil', 'HCR1F', [470, 490], [380, 490], { ln: '105', rel: 'HCR_F', lab: 'HCR1', dk: 'HCR' });
    Cp(M, 'coil', 'HCR2F', [380, 490], [290, 490], { ln: '105', rel: 'HCR_F', lab: 'HCR2', dk: 'HCR' });
    Cp(M, 'coil', 'HCR3F', [290, 490], [200, 490], { ln: '105', rel: 'HCR_F', lab: 'HCR3', dk: 'HCR' });
    Cp(M, 'coil', 'HCR4F', [200, 490], [110, 490], { ln: '105', rel: 'HCR_F', lab: 'HCR4', dk: 'HCR' });
    W(M, [110, 490], [50, 590], '105', [[50, 490]]);
    Cp(M, 'c', 'HCR1aF', [470, 490], [470, 540], { ln: '106', rel: 'HCR_F', nc: 'a', lab: 'HCR1', dk: 'HCRc' });
    Cp(M, 'd', 'Dd1F', [470, 540], [470, 590], { ln: '106', lab: 'Dd1', dk: 'Dd' });
    bus(M, '106', 590, [470, 'J520', 'J660', 'J820', 'J960', 1130]);
    M.deco += tx(600, 608, '106', 'tiny', 'middle') + tx(890, 608, '106', 'tiny', 'middle');
    Cp(M, 'c', 'HCR1bF', [470, 590], [360, 590], { ln: '106', rel: 'HCR_F', nc: 'b', lab: 'HCR1', dk: 'HCRc', lp: [0, 34, 'middle'] });
    Cp(M, 'coil', 'TCR1F', [360, 590], [270, 590], { ln: '106', rel: 'TCR_F', lab: 'TCR1', dk: 'TCR' });
    Cp(M, 'coil', 'TCR2F', [270, 590], [180, 590], { ln: '106', rel: 'TCR_F', lab: 'TCR2', dk: 'TCR' });
    W(M, [180, 590], [50, 590], '106');
    Cp(M, 'lgs', 'LGSF', [50, 590], [50, 670], { ln: '106', lab: 'LGS', click: 1, dk: 'LGS' }); GND(M, [50, 670]);
    // ---- 후부 TC ----
    Cp(M, 'nfb', 'HCRNR', [1460, 70], [1460, 170], { ln: '105', lab: 'HCRN', click: 1, dk: 'HCRN', lp: [-24, 5, 'end'] });
    W(M, [1460, 170], [1460, 400], '105'); M.deco += tx(1488, 300, '105a');
    Cp(M, 'bk', 'S9R', [1460, 400], [1130, 400], { ln: '105', lab: 'S9', click: 1, dk: 'S9', at: 1345 });
    M.deco += tx(1345, 338, 'BRAKE SWITCH (Re-1~7-Em)', 'tiny', 'middle');
    Cp(M, 'c', 'TCR1bR', [1130, 400], [1130, 490], { ln: '105', rel: 'TCR_R', nc: 'b', lab: 'TCR1', dk: 'TCRc', lp: [-24, 5, 'end'] });
    Cp(M, 'coil', 'HCR1R', [1130, 490], [1220, 490], { ln: '105', rel: 'HCR_R', lab: 'HCR1', dk: 'HCR' });
    Cp(M, 'coil', 'HCR2R', [1220, 490], [1310, 490], { ln: '105', rel: 'HCR_R', lab: 'HCR2', dk: 'HCR' });
    Cp(M, 'coil', 'HCR3R', [1310, 490], [1400, 490], { ln: '105', rel: 'HCR_R', lab: 'HCR3', dk: 'HCR' });
    Cp(M, 'coil', 'HCR4R', [1400, 490], [1490, 490], { ln: '105', rel: 'HCR_R', lab: 'HCR4', dk: 'HCR' });
    W(M, [1490, 490], [1550, 590], '105', [[1550, 490]]);
    Cp(M, 'c', 'HCR1aR', [1130, 490], [1130, 540], { ln: '106', rel: 'HCR_R', nc: 'a', lab: 'HCR1', dk: 'HCRc', lp: [-24, 5, 'end'] });
    Cp(M, 'd', 'Dd1R', [1130, 540], [1130, 590], { ln: '106', lab: 'Dd1', dk: 'Dd', lp: [-16, 5, 'end'] });
    Cp(M, 'c', 'HCR1bR', [1130, 590], [1240, 590], { ln: '106', rel: 'HCR_R', nc: 'b', lab: 'HCR1', dk: 'HCRc', lp: [0, 34, 'middle'] });
    Cp(M, 'coil', 'TCR1R', [1240, 590], [1330, 590], { ln: '106', rel: 'TCR_R', lab: 'TCR1', dk: 'TCR' });
    Cp(M, 'coil', 'TCR2R', [1330, 590], [1420, 590], { ln: '106', rel: 'TCR_R', lab: 'TCR2', dk: 'TCR' });
    W(M, [1420, 590], [1550, 590], '106');
    Cp(M, 'lgs', 'LGSR', [1550, 590], [1550, 670], { ln: '106', lab: 'LGS', click: 1, dk: 'LGS', lp: [-24, 5, 'end'] }); GND(M, [1550, 670]);
    NM(M, [['110,490', '50,590', '100'], ['180,590', '50,590', '100'], ['1490,490', '1550,590', '100'], ['1420,590', '1550,590', '100']]);
  },
  meter(s) {
    const f = s.R.HCR_F.on ? '전부 운전실' : s.R.TCR_F.on ? '후부 운전실' : '선택 안 됨', r = s.R.HCR_R.on ? '전부 운전실' : s.R.TCR_R.on ? '후부 운전실' : '선택 안 됨';
    const c = t => t === '선택 안 됨' ? '#8a939b' : t === '전부 운전실' ? GRN : '#b08cff';
    return `왼쪽 TC <tspan style="fill:${c(f)}">${f}</tspan>   ·   오른쪽 TC <tspan style="fill:${c(r)}">${r}</tspan>`;
  },
};

/* =========================================================
   그림 2-29 ACM 공기 배관 및 사용 기기 (+ 그림 2-27 ACM 구동 회로)
   ========================================================= */
FIGS['29'] = {
  title: '[그림 2-29] ACM 공기 배관 및 사용 기기', def: 'ok', air: 1,
  relays: { ACMK: { nm: 'ACMK' }, MCBR2: { nm: 'MCBR2 (MCB 투입)', ext: 1 } },
  sc: {
    ok: { n: '공기가 없는 상태 — 제1 · 제2공기통 0, MCB 투입 전', P1: 0, P2: 0 },
    full: { n: '공기 충분 (7.5㎏/㎠ 이상) — ACMG가 회로를 끊어 ACM 구동 안 함', P1: 7.6, P2: 5 },
    acmg: { n: 'ACMG 고장 — 7.5㎏/㎠ 이상에서도 ACM을 멈추지 못함 → 안전밸브 배기', P1: 0, P2: 0, fault: ['ACMG'] },
    mcb: { n: 'MCB 투입 후 — MCBR2(b) 열림 → ACMCS를 눌러도 ACMK 여자 안 됨, MR(9) → 제1공기통', P1: 7, P2: 5, MR: 9, rel: { MCBR2: 1 } },
    acmn: { n: 'ACMN 차단 — ACMK는 누르는 동안만 여자, ACM 전원 없음', P1: 0, P2: 0, off: ['ACMN'] },
    nobat: { n: '축전지 전압 없음 — 103선 무가압', P1: 0, P2: 0, noSupply: 1 },
  },
  build(M) {
    M.defc = COL['103']; M.src = [nd(M, [30, 70])];
    [215, 290].forEach(x => M.deco += dashV(x, 30, 700));
    M.deco += tx(90, 40, 'TC', 'lbl b', 'middle') + tx(252, 40, 'M', 'lbl b', 'middle') + tx(560, 40, "M'", 'lbl b', 'middle') + tx(36, 62, '103 (축전지)') + tx(760, 62, '103', 'tiny', 'end') + tx(236, 112, '111');
    bus(M, '103', 70, [30, 90, 'J215', 'J290', 700, 790]);
    bus(M, '111', 120, [170, 'J215', 'J290', 420, 470]);
    // ---- TC ----
    Cp(M, 'nfb', 'HCRN', [90, 70], [90, 160], { lab: 'HCRN', click: 1, dk: 'HCRN' });
    Cp(M, 'pb', 'ACMCS_T', [90, 160], [90, 260], { ln: '111', lab: 'ACMCS', click: 1, dk: 'ACMCS' });
    W(M, [90, 260], [170, 120], '111', [[170, 260]]); M.deco += tx(130, 278, '111', 'tiny', 'middle');
    Cp(M, 'res', 'ReT', [90, 260], [90, 340], { ln: '111', lab: 'Re', dk: 'Re' });
    Cp(M, 'lamp', 'LpT', [90, 340], [90, 450], { ln: '111', lab: 'ACMLp', dk: 'ACMLp' });
    W(M, [90, 450], [90, 540], '111'); M.deco += tx(70, 500, '100c11', 'tiny', 'end');
    Cp(M, 'lgs', 'LGST', [90, 540], [90, 620], { ln: '111', lab: 'LGS', click: 1, dk: 'LGS' }); GND(M, [90, 620]);
    // ---- M' 전기 ----
    Cp(M, 'nfb', 'ACMKN', [420, 120], [420, 210], { ln: '111', lab: 'ACMKN', click: 1, dk: 'ACMKN' });
    W(M, [420, 210], [330, 210], '111');
    Cp(M, 'res', 'ReM', [330, 210], [330, 290], { ln: '111', lab: 'Re', dk: 'Re', lp: [-22, 5, 'end'] });
    Cp(M, 'lamp', 'LpM', [330, 290], [330, 420], { ln: '111', lab: 'ACMLp', dk: 'ACMLp', lp: [-22, 5, 'end'] }); M.deco += tx(318, 470, '111f', 'tiny', 'end');
    W(M, [330, 420], [330, 640], '111');
    W(M, [420, 210], [420, 345], '111'); W(M, [420, 345], [420, 450], '111'); M.deco += tx(408, 300, '111a', 'tiny', 'end');
    Cp(M, 'd', 'Dd12', [420, 345], [540, 345], { ln: '111', at: 480, lab: 'Dd12', dk: 'Dd', lp: [0, -16, 'middle'] });
    Cp(M, 'nfb', 'ACMN', [700, 70], [700, 165], { ln: '103', lab: 'ACMN', click: 1, dk: 'ACMN' });
    Cp(M, 'pb', 'ACMCS_M', [700, 165], [470, 165], { ln: '111', at: 590, lab: 'ACMCS', click: 1, dk: 'ACMCS' });
    W(M, [470, 165], [470, 120], '111');
    W(M, [700, 165], [700, 240], '103'); M.deco += tx(712, 205, '111b');
    Cp(M, 'd', 'Dd10', [700, 240], [540, 240], { ln: '103', at: 620, lab: 'Dd10', dk: 'Dd', lp: [0, -16, 'middle'] });
    Cp(M, 'c', 'ACMKa', [540, 240], [540, 345], { ln: '103', rel: 'ACMK', nc: 'a', lab: 'ACMK', dk: 'ACMKc', lp: [-24, 5, 'end'] }); M.deco += tx(552, 270, '111d');
    M.deco += tx(552, 362, '111e');
    Cp(M, 'c', 'MCBR2b', [540, 345], [540, 430], { ln: '111', rel: 'MCBR2', nc: 'b', lab: 'MCBR2', click: 'MCBR2', dk: 'MCBR2', at: 392 });
    W(M, [540, 430], [540, 470], '111'); M.deco += tx(552, 456, '111g');
    Cp(M, 'coil', 'ACMKcoil', [540, 470], [540, 580], { ln: '111', rel: 'ACMK', lab: 'ACMK', dk: 'ACMK', lp: [-28, 5, 'end'] });
    W(M, [540, 580], [540, 640], '111');
    W(M, [330, 640], [540, 640], '111'); W(M, [540, 640], [700, 640], '103'); M.deco += tx(430, 656, '100c2', 'tiny', 'middle') + tx(620, 656, '100d3', 'tiny', 'middle');
    Cp(M, 'lgs', 'LGSM', [540, 640], [540, 710], { ln: '111', lab: 'LGS', click: 1, dk: 'LGS', at: 672 }); GND(M, [540, 710]);
    Cp(M, 'acmg', 'ACMG', [700, 240], [700, 330], { ln: '103', lab: 'ACMG', dk: 'ACMG', lp: [-24, 5, 'end'] });
    Cp(M, 'mc', 'ACMKc', [700, 330], [700, 400], { ln: '103', rel: 'ACMK', lab: 'ACMK', dk: 'ACMKc' });
    W(M, [700, 400], [700, 450], '103'); M.deco += tx(712, 430, '111c');
    Cp(M, 'd', 'Dd11', [700, 450], [420, 450], { ln: '111', at: 620, lab: 'Dd11', dk: 'Dd', lp: [0, -16, 'middle'] });
    Cp(M, 'mot', 'ACM', [700, 450], [700, 640], { ln: '103', at: 545, lab: 'ACM', dk: 'ACM', lp: [-26, 5, 'end'] });
    // ---- 공기 배관 ----
    // data-cka = 누르면 그 자리의 압력을 실시간으로 보여 주는 공기 부품 (AIRD 사전)
    const K = k => `data-cka="${k}"`;
    const pipe = (g, d) => `<path data-air="${g}" d="${d}" style="fill:none;stroke:${DIM};stroke-width:7;stroke-linejoin:round"/><path data-airf="${g}" d="${d}" style="fill:none;stroke:#fff;stroke-width:1.6;stroke-dasharray:4 10;opacity:0"/><path data-cka="${g}" d="${d}" style="fill:none;stroke:transparent;stroke-width:16;pointer-events:stroke;cursor:help"/>`;
    const cv = (x, y, rot, lab, k) => `<g ${K(k)} transform="translate(${x} ${y}) rotate(${rot})"><rect x="-11" y="-9" width="22" height="18" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.4"/><path d="M-6 -6 L5 0 L-6 6" style="fill:none;stroke:${INK};stroke-width:1.6"/></g>` + (lab ? tx(x + 16, y + 4, lab) : '');
    const cock = (x, y, k) => `<g ${K(k)} transform="translate(${x} ${y})"><path d="M-10 -8 L10 8 L10 -8 L-10 8 Z" style="fill:#2a2e33;stroke:${INK};stroke-width:1.2"/><line x1="0" y1="0" x2="0" y2="-13" style="stroke:${INK};stroke-width:1.4"/></g>`;
    const box = (x, y, w, h, s, dev, k) => `<rect ${dev ? `data-dev="${dev}"` : ''} ${k ? `data-cka="${k}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.3;cursor:help"/>` + tx(x + w / 2, y + h / 2 + 5, s, 'tiny', 'middle').replace('<text ', '<text style="pointer-events:none" ');
    let a = '';
    a += pipe('c', 'M718 545 H870');
    a += pipe('mr', 'M760 690 H1570') + pipe('mr', 'M900 690 V570');
    a += pipe('p1', 'M900 400 V336') + pipe('p1', 'M900 336 V300') + pipe('p1', 'M900 380 H790 V285 H768');
    a += pipe('p2', 'M900 270 V240') + pipe('p2', 'M900 120 V85 H1010 V615');
    [[290, 1095, 0], [350, 1185, 1], [410, 1275, 1], [470, 1365, 1], [530, 1455, 1]].forEach(([y, x]) => a += pipe('p2', `M1010 ${y} H${x} V100`));
    a += pipe('p2', 'M1010 615 H1280');
    a += `<rect data-tank="p1" ${K('t1')} x="870" y="400" width="60" height="170" rx="14" style="fill:${YEL};fill-opacity:0;stroke:${INK};stroke-width:1.4;cursor:help"/>` + tx(900, 476, '제1', 'tiny', 'middle') + tx(900, 494, '공기통', 'tiny', 'middle');
    a += `<rect data-tank="p2" ${K('t2')} x="870" y="120" width="60" height="120" rx="14" style="fill:${YEL};fill-opacity:0;stroke:${INK};stroke-width:1.4;cursor:help"/>` + tx(900, 176, '제2', 'tiny', 'middle') + tx(900, 194, '공기통', 'tiny', 'middle');
    a += cv(812, 545, 0, '', 'cvA') + tx(812, 572, '역지밸브', 'tiny', 'middle') + cv(900, 625, -90, '역지밸브', 'cvM') + cv(900, 345, -90, '역지밸브', 'cvB');
    // 감압밸브: 교재 그림처럼 작은 사각 상자 (∧ 표시는 역지밸브)
    a += `<rect ${K('rv')} x="885" y="268" width="30" height="34" rx="2" style="fill:#2a2e33;stroke:${INK};stroke-width:1.4;cursor:help"/>` + tx(926, 282, '감압밸브') + tx(926, 298, '(5㎏/㎠)', 'tiny dim');
    a += `<g id="cksv" ${K('sv')}><line x1="760" y1="545" x2="760" y2="512" style="stroke:${INK};stroke-width:2"/><rect x="750" y="492" width="20" height="22" rx="4" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.4"/><path d="M752 492 Q760 480 768 492" style="fill:none;stroke:${INK};stroke-width:1.4"/></g>` + tx(760, 476, '안전밸브', 'tiny', 'middle') + `<text id="ckvent" x="790" y="500" class="tiny" style="fill:${RED};opacity:0">배기 ↗</text>`;
    a += `<rect x="1040" y="44" width="520" height="210" style="fill:rgba(255,255,255,.02);stroke:#5b636b;stroke-dasharray:4 4;pointer-events:none"/>` + tx(1050, 244, '옥상', 'tiny');
    a += box(1062, 62, 66, 38, 'ADCg', 'p2', 'ADCg') + box(1152, 62, 66, 38, 'MCB', 'p2', 'MCB') + box(1242, 62, 66, 38, 'EGS', 'p2', 'EGS') + box(1332, 62, 66, 38, 'Pan1', 'p2', 'Pan') + box(1422, 62, 66, 38, 'Pan2', 'p2', 'Pan');
    a += box(1080, 165, 30, 28, '', '', 'svA') + tx(1116, 184, '전자밸브', 'tiny') + box(1170, 165, 30, 28, '', '', 'svM') + tx(1206, 184, '전자밸브', 'tiny');
    a += cock(1045, 350, 'cock') + cock(1045, 410, 'cock') + cock(1045, 470, 'cock') + cock(1045, 530, 'cock') + tx(1045, 383, '차단 cock', 'tiny', 'middle');
    a += box(1098, 398, 44, 24, 'EGSV', '', 'EGSV') + box(1098, 458, 44, 24, 'PanV1', '', 'PanV') + box(1098, 518, 44, 24, 'PanV2', '', 'PanV');
    a += `<g ${K('PanPS')} transform="translate(1210 454)"><rect x="-10" y="-14" width="20" height="14" style="fill:#0b0d0f;stroke:${YEL}"/></g>` + tx(1210, 434, 'PanPS', 'tiny', 'middle') + `<g ${K('PanPS')} transform="translate(1210 514)"><rect x="-10" y="-14" width="20" height="14" style="fill:#0b0d0f;stroke:${YEL}"/></g>` + tx(1210, 494, 'PanPS', 'tiny', 'middle');
    a += cock(1300, 470, 'cock') + cock(1300, 530, 'cock');
    a += box(1280, 592, 130, 46, 'L1 · L2 · L3', 'p2', 'L');
    a += tx(1500, 682, 'MR', 'lbl b', 'end');
    a += `<text id="ckP1" x="940" y="430" class="lbl b" style="fill:${YEL}"></text><text id="ckL1" x="940" y="452" class="tiny" style="fill:#8a939b"></text><text id="ckL2" x="940" y="172" class="tiny" style="fill:#8a939b"></text><text id="ckP2" x="940" y="150" class="lbl b" style="fill:${YEL}"></text><text id="ckMR" x="1500" y="712" class="tiny" text-anchor="end" style="fill:#ff8a8a"></text>`;
    a += tx(1560, 740, '화면 시간은 실제보다 빠름 (실제 ACM 구동 5~6분 · 정격 10분)', 'tiny dim', 'end');
    M.top = a;
    NM(M, [['540,580', '540,640', '100c2']]);
  },
  meter(s) { const run = s.cur && [...s.cur].some(e => e.id === 'ACM'); return `ACM <tspan style="fill:${run ? GRN : '#8a939b'}">${run ? '구동 중' : '정지'}</tspan>   ·   ACMG <tspan style="fill:${s.acmgClosed ? GRN : '#8a939b'}">${s.acmgClosed ? '회로 연결 (6.5 이하에서 구동)' : '회로 차단 (7.5 이상)'}</tspan>`; },
};

/* =========================================================
   그림 2-33 Pan 제어회로 (TC-M′-M′) · 그림 2-36 / 2-37 PanR(O) 여자 회로 (AC · DC)
   - PanR · MCBHR = Keep Relay: (C) 코일로 Set, (O) 코일로 Reset, 전원이 끊겨도 상태 유지
   - Pan은 PanV1 · 2가 여자되는 동안 5㎏/㎠ 공기로 올라가고, 무여자되면 내려감
   ========================================================= */
const PANSC = { PanR_1: 1, PanR_2: 1, MCBHR: 1 };
function buildPan(M) {
  M.defc = COL['103'];
  [530, 1070].forEach(x => M.deco += dashV(x, 30, 690));
  [['TC', 270], ['M\u2032', 800], ['M\u2032', 1340]].forEach(([t, x]) => M.deco += tx(x, 40, t, 'lbl b', 'middle'));
  M.src.push(nd(M, [40, 70]), nd(M, [130, 110]));
  bus(M, '102', 70, [40, 'J530', 'J1070', 1580]);
  bus(M, '103', 110, [130, 210, 'J530', 880, 'J1070', 1420, 1580]);
  bus(M, '8', 150, [480, 'J530', 600, 'J1070', 1140, 1580]);
  bus(M, '108', 330, [400, 'J530', 790, 'J1070', 1330, 1580]);
  bus(M, '109', 655, [230, 290, 360, 'J530', 750, 'J1070', 1290, 1580]);
  M.deco += tx(48, 64, '102') + tx(140, 104, '103') + tx(560, 64, '102') + tx(560, 104, '103') + tx(560, 144, '8') + tx(560, 324, '108') + tx(560, 649, '109')
    + tx(1100, 64, '102') + tx(1100, 104, '103') + tx(1100, 144, '8') + tx(1100, 324, '108') + tx(1100, 649, '109') + tx(420, 324, '108') + tx(300, 649, '109');
  // ---- TC ----
  Cp(M, 'nfb', 'BatKN1', [40, 70], [40, 250], { ln: '102', at: 165, lab: 'BatKN1', click: 1, dk: 'BatKN1' });
  W(M, [40, 250], [160, 560], '102', [[40, 560]], { nm: 'BatKN1 → PanDS 사이 (102선 전원)' });
  Cp(M, 'pb', 'PanDS', [160, 560], [230, 560], { ln: '109', lab: 'PanDS', click: 1, dk: 'PanDS' });
  W(M, [230, 560], [290, 655], '109', [[290, 560]]);
  Cp(M, 'nfb', 'PanDN', [130, 110], [130, 250], { at: 180, lab: 'PanDN', click: 1, dk: 'PanDN' });
  W(M, [130, 250], [160, 655], '103', [[130, 655]], { nm: 'PanDN → EPanDS 사이 (103선 전원)' });
  Cp(M, 'pb', 'EPanDS_a', [160, 655], [230, 655], { ln: '109', grp: 'EPanDS', latch: 1, lab: 'EPanDS', click: 1, dk: 'EPanDS', lp: [0, -32, 'middle'] });
  Cp(M, 'd', 'DdO', [360, 655], [360, 600], { ln: '109', lab: 'Dd', dk: 'Dd', lp: [16, 5, 'start'] });
  Cp(M, 'coil', 'MCBHR_O', [360, 600], [360, 500], { ln: '109', rel: 'MCBHR', kr: 'O', lab: 'MCBHR(O)', dk: 'MCBHRO' });
  W(M, [360, 500], [430, 525], '100', [[430, 500]]); GND(M, [430, 525]);
  Cp(M, 'nfb', 'MCN', [210, 110], [210, 250], { at: 175, lab: 'MCN', click: 1, dk: 'MCN' });
  W(M, [210, 250], [210, 280], '103');
  W(M, [210, 280], [250, 150], '1', [[250, 280]]);
  Cp(M, 'c', 'MCBHRa', [250, 150], [320, 150], { ln: '1', rel: 'MCBHR', nc: 'a', lab: 'MCBHR', click: 'MCBHR', dk: 'MCBHRc' });
  W(M, [320, 150], [340, 150], '1', [], { nm: '1d' });
  Cp(M, 'pb', 'EPanDS_b', [340, 150], [410, 150], { ln: '1', nc: 'b', grp: 'EPanDS', latch: 1, lab: 'EPanDS', click: 1, dk: 'EPanDS', lp: [0, -34, 'middle'] });
  W(M, [410, 150], [430, 150], '1', [], { nm: '1e' });
  Cp(M, 'ads', 'ADS_DC', [430, 150], [480, 150], { ln: '8', grp: 'ADS', pos: 'DC', lab: 'ADS', click: 1, dk: 'ADS', box: [420, 124, 74, 76], lp: [0, 64, 'middle'], tp: [-6, -10] });
  Cp(M, 'ads', 'ADS_AC', [430, 150], [480, 185], { ln: '7', grp: 'ADS', pos: 'AC', tp: [-4, 20] });
  W(M, [480, 185], [515, 185], '7'); M.deco += tx(500, 178, '7');
  M.deco += tx(262, 144, '1') + tx(324, 172, '1d') + tx(414, 172, '1e');
  M.deco += `<path d="M375 170 V190 H470 V600 H195 V640" style="fill:none;stroke:#8a939b;stroke-width:1.2;stroke-dasharray:3 4"/>`;
  W(M, [210, 280], [240, 330], '103', [[210, 330]]);
  Cp(M, 'c', 'HCR3a', [240, 330], [310, 330], { rel: 'HCR3', nc: 'a', lab: 'HCR3', click: 'HCR3', dk: 'HCR3c' });
  W(M, [310, 330], [330, 330], '103');
  Cp(M, 'pb', 'PanUS', [330, 330], [400, 330], { ln: '108', lab: 'PanUS', click: 1, dk: 'PanUS' });
  // ---- M′ 두 량 ----
  [[540, 1], [1080, 2]].forEach(([o, k]) => {
    const X = d => o + d, n = ['', '①', '②'][k];
    Cp(M, 'nfb', 'ADDN_' + k, [X(60), 150], [X(60), 260], { ln: '8', at: 205, lab: 'ADDN', click: 1, dk: 'ADDN' });
    W(M, [X(60), 260], [X(60), 520], '8', [], { nm: 'ADDN → MCBN2 사이' });
    Cp(M, 'c', 'MCBN2_' + k, [X(60), 520], [X(130), 520], { ln: '8', rel: 'MCBN2_' + k, nc: 'b', lab: 'MCBN2', click: 'MCBN2_' + k, dk: 'MCBN2' });
    Cp(M, 'd', 'DdA_' + k, [X(130), 520], [X(185), 520], { ln: '109', lab: 'Dd', dk: 'Dd', lp: [0, 24, 'middle'] });
    W(M, [X(185), 520], [X(210), 520], '109');
    W(M, [X(210), 520], [X(240), 520], '109');
    Cp(M, 'c', 'ACVRb_' + k, [X(240), 520], [X(310), 520], { ln: '109', rel: 'ACVR_' + k, nc: 'b', lab: 'ACVR', dk: 'ACVRb' });
    W(M, [X(310), 520], [X(340), 520], '109');
    W(M, [X(210), 520], [X(210), 585], '109');
    Cp(M, 'd', 'DdB_' + k, [X(210), 655], [X(210), 585], { ln: '109', lab: 'Dd', dk: 'Dd', lp: [-16, 5, 'end'] });
    W(M, [X(210), 585], [X(235), 585], '109');
    Cp(M, 'mx', 'MCBxO_' + k, [X(235), 585], [X(305), 585], { ln: '109', rel: 'MCB_' + k, nc: 'b', lab: 'MCB', click: 'MCB_' + k, dk: 'MCBx', lp: [0, 30, 'middle'] });
    W(M, [X(305), 585], [X(340), 520], '109', [[X(340), 585]]);
    Cp(M, 'c', 'PanRo_' + k, [X(340), 520], [X(400), 520], { ln: '109', rel: 'PanR_' + k, nc: 'a', lab: 'PanR', dk: 'PanRk' });
    Cp(M, 'coil', 'PanRO_' + k, [X(400), 520], [X(475), 520], { ln: '109', rel: 'PanR_' + k, kr: 'O', lab: 'PanR(O)', dk: 'PanRO' });
    W(M, [X(475), 520], [X(500), 520], '100d4');
    // 108선 → MCB(차단) → EGSR(b) → PanR(C)
    W(M, [X(250), 330], [X(250), 400], '108');
    Cp(M, 'mx', 'MCBxC_' + k, [X(250), 400], [X(310), 400], { ln: '108', rel: 'MCB_' + k, nc: 'b', lab: 'MCB', click: 'MCB_' + k, dk: 'MCBx' });
    Cp(M, 'c', 'EGSR_' + k, [X(310), 400], [X(350), 400], { ln: '108', rel: 'EGSR_' + k, nc: 'b', lab: 'EGSR', click: 'EGSR_' + k, dk: 'EGSR' });
    W(M, [X(350), 400], [X(400), 400], '108');
    Cp(M, 'coil', 'PanRC_' + k, [X(400), 400], [X(475), 400], { ln: '108', rel: 'PanR_' + k, kr: 'C', lab: 'PanR(C)', dk: 'PanRC' });
    W(M, [X(475), 400], [X(500), 400], '100d4');
    // 103선 → PanVN → PanR(a) → PanV1 · 2
    Cp(M, 'nfb', 'PanVN_' + k, [X(340), 110], [X(340), 225], { at: 190, lab: 'PanVN', click: 1, dk: 'PanVN', lp: [-24, 5, 'end'] });
    W(M, [X(340), 225], [X(340), 250], '103');
    Cp(M, 'c', 'PanRv_' + k, [X(340), 250], [X(400), 250], { rel: 'PanR_' + k, nc: 'a', lab: 'PanR', dk: 'PanRk' });
    W(M, [X(400), 250], [X(400), 215], '103');
    Cp(M, 'coil', 'PanV1_' + k, [X(400), 215], [X(475), 215], { lab: 'PanV1', dk: 'PanV' });
    Cp(M, 'coil', 'PanV2_' + k, [X(400), 250], [X(475), 250], { lab: 'PanV2', dk: 'PanV', lp: [0, 30, 'middle'] });
    W(M, [X(475), 215], [X(500), 215], '100d4'); W(M, [X(475), 250], [X(500), 250], '100d4');
    W(M, [X(500), 215], [X(500), 250], '100d4'); W(M, [X(500), 250], [X(500), 400], '100d4'); W(M, [X(500), 400], [X(500), 520], '100d4'); W(M, [X(500), 520], [X(500), 610], '100d4'); GND(M, [X(500), 610]);
    M.deco += tx(X(492), 470, '100d4', 'tiny', 'end') + dashV(X(370), 264, 508).replace('14 4 2 4', '3 4');
    M.deco += `<g id="ckpan${k}"></g>`;
  });
  LNALL(M);
}
function panIcon(s, k) {
  const o = k === 1 ? 540 : 1080, X = d => o + d, p = s.pan[k] || 0, yh = 470 - p * 94, ym = (yh + 478) / 2, up = p >= 0.98;
  const cc = s.sect === 'AC' ? COL.ac : COL.hv, c = up ? YEL : INK;
  const st = up ? '상승' : p > 0.01 ? (s.panDir && s.panDir[k] > 0 ? `상승 중 ${Math.round(p * 100)}%` : `하강 중 ${Math.round(p * 100)}%`) : '하강';
  return `<line x1="${X(85)}" y1="372" x2="${X(232)}" y2="372" style="stroke:${cc};stroke-width:2.4"/>`
    + `<text x="${X(88)}" y="364" class="tiny" style="fill:${cc}">전차선 ${s.sect === 'AC' ? 'AC 25,000V' : 'DC 1,500V'}</text>`
    + `<rect x="${X(132)}" y="478" width="56" height="10" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.4"/>`
    + `<path d="M${X(160)} 478 L${X(142)} ${ym.toFixed(1)} L${X(160)} ${(yh + 5).toFixed(1)} L${X(178)} ${ym.toFixed(1)} Z" style="fill:none;stroke:${c};stroke-width:2"/>`
    + `<path d="M${X(133)} ${(yh + 7).toFixed(1)} Q${X(130)} ${yh.toFixed(1)} ${X(138)} ${yh.toFixed(1)} H${X(182)} Q${X(190)} ${yh.toFixed(1)} ${X(187)} ${(yh + 7).toFixed(1)}" style="fill:none;stroke:${c};stroke-width:3"/>`
    + `<text x="${X(196)}" y="470" class="tiny" style="fill:${up ? GRN : '#8a939b'}">Pan ${['', '①', '②'][k]}</text><text x="${X(196)}" y="486" class="tiny" style="fill:${up ? GRN : p > 0.01 ? YEL : '#8a939b'}">${st}</text>`;
}
const panFig = {
  batV: 84, sect: 'DC', spd: 1.5,
  relays: {
    PanR_1: { nm: 'PanR ①', keep: 1, t1: 'Set', t0: 'Reset' }, PanR_2: { nm: 'PanR ②', keep: 1, t1: 'Set', t0: 'Reset' },
    MCBHR: { nm: 'MCBHR', keep: 1, t1: 'Set', t0: 'Reset' },
    MCB_1: { nm: 'MCB ①', ext: 1, t1: '투입', t0: '차단' }, MCB_2: { nm: 'MCB ②', ext: 1, t1: '투입', t0: '차단' },
    HCR3: { nm: 'HCR3', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)', t0: '무여자 (후부 운전실)' },
    EGSR_1: { nm: 'EGSR ①', ext: 1, hide: 1 }, EGSR_2: { nm: 'EGSR ②', ext: 1, hide: 1 },
    MCBN2_1: { nm: 'MCBN2 ①', ext: 1, def: 1, hide: 1, t1: '투입', t0: '차단 (트립)' }, MCBN2_2: { nm: 'MCBN2 ②', ext: 1, def: 1, hide: 1, t1: '투입', t0: '차단 (트립)' },
    ACVR_1: { nm: 'ACVR ①', ext: 1, hide: 1 }, ACVR_2: { nm: 'ACVR ②', ext: 1, hide: 1 },
  },
  build: buildPan,
  paint(s) { [1, 2].forEach(k => { const g = s.root && s.root.querySelector('#ckpan' + k); if (g) g.innerHTML = panIcon(s, k); }); },
  tick(s, dt) {
    s.panDir = s.panDir || {};
    [1, 2].forEach(k => {
      const pv = s.M.E.some(e => (e.id === 'PanV1_' + k || e.id === 'PanV2_' + k) && s.cur.has(e) && shownEdge(s, e) === 1);
      const ok = pv && !s.fault.has('AIR'), p0 = s.pan[k] || 0;
      s.pan[k] = Math.max(0, Math.min(1, p0 + (ok ? dt / PANUP : -dt / PANDN)));
      s.panDir[k] = ok ? 1 : -1;
      if (s.pan[k] !== p0) {
        const g = s.root && s.root.querySelector('#ckpan' + k); if (g) g.innerHTML = panIcon(s, k);
        const n = ['', '①', '②'][k];
        if (s.pan[k] >= 0.98 && p0 < 0.98) logEv(s, `Pan ${n} 상승 완료`);
        if (s.pan[k] <= 0 && p0 > 0) { logEv(s, `Pan ${n} 하강 완료`); syncSyms(s); }
      }
      const R = s.R['ACVR_' + k], want = s.pan[k] >= 0.98 && s.sect === 'AC';
      if (R.on !== want) { R.on = want; logEv(s, `ACVR ${['', '①', '②'][k]} ${want ? '여자 (교류 구간 Pan 상승)' : '무여자'}`); update(s); }
    });
    if (pvMissing(s)) logEv(s, '공기 없음 — PanV가 여자돼도 Pan이 못 올라감');
  },
  meter(s) {
    const f = k => { const p = s.pan[k] || 0; return p >= 0.98 ? `<tspan style="fill:${GRN}">상승</tspan>` : p > 0.01 ? `<tspan style="fill:${YEL}">${s.panDir && s.panDir[k] > 0 ? '상승 중' : '하강 중'}</tspan>` : '<tspan style="fill:#8a939b">하강</tspan>'; };
    return `전차선 ${s.sect === 'AC' ? '교류 AC 25,000V' : '직류 DC 1,500V'} 구간 · ADS ${s.st.ADS} 위치 · Pan ① ${f(1)} · Pan ② ${f(2)}   (실제 상승 10~14초 · 하강 4~6초, 화면은 빠르게)`;
  },
};
function pvMissing(s) {
  if (!s.fault.has('AIR') || s.airWarn) return false;
  const pv = s.M.E.some(e => /^PanV/.test(e.id) && s.cur.has(e));
  if (pv) { s.airWarn = 1; return true; }
  return false;
}
FIGS['33'] = Object.assign({}, panFig, {
  title: '[그림 2-33] Pan 제어회로 (TC-M\u2032-M\u2032)', def: 'dc', ads: 'DC',
  sc: {
    dc: { n: '직류 구간 · Pan 하강 · 전체 MCB 차단 (처음)', sect: 'DC', ads: 'DC' },
    ac: { n: '교류 구간 · Pan 하강 · 전체 MCB 차단', sect: 'AC', ads: 'AC' },
    mcb2: { n: 'M\u2032② MCB 투입 상태 — 그 차 Pan만 안 올라감', sect: 'DC', ads: 'DC', rel: { MCB_2: 1 } },
    egcs: { n: '교류 구간 EGCS 취급 — EGSR 여자', sect: 'AC', ads: 'AC', rel: { EGSR_1: 1, EGSR_2: 1 } },
    pvn: { n: 'M\u2032① PanVN 차단 — PanR은 Set, PanV 무여자', sect: 'DC', ads: 'DC', off: ['PanVN_1'] },
    air: { n: '공기 없음 — 제2공기통 5㎏/㎠가 안 됨', sect: 'DC', ads: 'DC', fault: ['AIR'] },
    rear: { n: '후부 운전실에서 취급 — HCR3 무여자', sect: 'DC', ads: 'DC', rel: { HCR3: 0 } },
  },
});
FIGS['36'] = Object.assign({}, panFig, {
  title: '[그림 2-36 · 2-37] PanR(O) 여자 회로 — 교류 · 직류 구간 Pan 하강', def: 'acoff', ads: 'AC',
  sc: {
    acoff: { n: '교류 구간 · Pan 상승 · MCB 차단 (처음)', sect: 'AC', ads: 'AC', rel: Object.assign({ ACVR_1: 1, ACVR_2: 1 }, PANSC), pan: { 1: 1, 2: 1 } },
    acon: { n: '교류 구간 · Pan 상승 · MCB 투입', sect: 'AC', ads: 'AC', rel: Object.assign({ ACVR_1: 1, ACVR_2: 1, MCB_1: 1, MCB_2: 1 }, PANSC), pan: { 1: 1, 2: 1 } },
    dcon: { n: '직류 구간 · Pan 상승 · MCB 투입', sect: 'DC', ads: 'DC', rel: Object.assign({ MCB_1: 1, MCB_2: 1 }, PANSC), pan: { 1: 1, 2: 1 } },
    dcn2: { n: '직류 구간 · M\u2032① MCBN2 차단 (그림 2-37)', sect: 'DC', ads: 'DC', rel: Object.assign({ MCB_1: 1, MCB_2: 1 }, PANSC), pan: { 1: 1, 2: 1 }, go: 'rel:MCBN2_1:0' },
    epan: { n: '교류 구간 · EPanDS 취급', sect: 'AC', ads: 'AC', rel: Object.assign({ ACVR_1: 1, ACVR_2: 1 }, PANSC), pan: { 1: 1, 2: 1 }, go: 'tg:EPanDS:1' },
    pdn: { n: '교류 구간 · PanDN 차단 (EPanDS 전원 없음)', sect: 'AC', ads: 'AC', rel: Object.assign({ ACVR_1: 1, ACVR_2: 1 }, PANSC), pan: { 1: 1, 2: 1 }, off: ['PanDN'] },
  },
});

/* =========================================================
   그림 2-41 DC · AC 구간 PT 동작 회로 (M′차 1량)
   고압 쪽은 계산용 상대값으로 풀고, 화면에는 교재 값(DC 1,500V · AC 25,000V · AC 100V)만 보여 줌
   ========================================================= */
const ptLive = s => s.cat !== false && (s.st.Pan1 || s.st.Pan2);
FIGS['41'] = {
  title: '[그림 2-41] DC · AC 구간 PT 동작 회로 (M\u2032차)', def: 'dc', batV: 100, hv: 1, sect: 'DC',
  relays: { DCVR: { nm: 'DCVR', offDelay: 0.5 }, ACVR: { nm: 'ACVR', offDelay: 1.6 }, EGS: { nm: 'EGS', ext: 1, hide: 1 } },
  sc: {
    dc: { n: '직류 구간 — 전차선 DC 1,500V · Pan 상승', sect: 'DC' },
    ac: { n: '교류 구간 — 전차선 AC 25,000V · Pan 상승', sect: 'AC' },
    dcdn: { n: '직류 구간 — Pan 하강 상태', sect: 'DC', panDown: 1 },
    acdn: { n: '교류 구간 — Pan 하강 상태', sect: 'AC', panDown: 1 },
    acoff: { n: '교류 구간 — 전차선 단전 (ACVR은 잠시 뒤 무여자)', sect: 'AC', go: 'cat:x:0' },
    dcoff: { n: '직류 구간 — 전차선 단전', sect: 'DC', go: 'cat:x:0' },
  },
  build(M) {
    M.defc = COL.hv;
    M.deco += `<text id="ckcat" x="420" y="80" class="lbl b" style="fill:${COL.hv}">DC 1500V</text>`;
    M.csrc.push(nd(M, [60, 90]));
    bus(M, 'hv', 90, [60, 1000, 1160, 1540]);
    Cp(M, 'pan', 'Pan1', [1000, 90], [1000, 200], { ln: 'hv', lab: 'Pan1', click: 1, dk: 'Pan', lp: [-34, -22, 'end'] });
    Cp(M, 'pan', 'Pan2', [1160, 90], [1160, 200], { ln: 'hv', lab: 'Pan2', click: 1, dk: 'Pan', lp: [34, -22, 'start'] });
    W(M, [1000, 200], [1160, 240], 'hv', [[1000, 240]]);
    W(M, [1160, 200], [1160, 240], 'hv');
    W(M, [1160, 240], [1270, 240], 'hv');
    Cp(M, 'c', 'EGS', [1270, 240], [1340, 240], { ln: 'hv', rel: 'EGS', nc: 'a', lab: 'EGS', dk: 'EGS' });
    W(M, [1340, 240], [1400, 255], 'g', [[1400, 240]], { nm: '500선 (고압 접지)', vt: 'g' }); GND(M, [1400, 255]);
    W(M, [1160, 240], [1160, 310], 'hv');
    W(M, [1160, 310], [1160, 420], 'hv', [], { nm: 'MCB 전원 쪽' });
    M.deco += `<path d="M1144 428 Q1160 442 1176 428 M1144 454 Q1160 440 1176 454" style="fill:none;stroke:${INK};stroke-width:2"/><line x1="1160" y1="456" x2="1160" y2="560" style="stroke:#5b636b;stroke-width:2"/>` + tx(1186, 448, 'MCB', 'tiny');
    W(M, [1160, 310], [980, 310], 'hv');
    Cp(M, 'ptp', 'PTp', [980, 310], [800, 310], { ln: 'hv', at: 890, lab: 'PT', dk: 'PT', lp: [0, -26, 'middle'] });
    W(M, [800, 310], [640, 230], 'hv', [[800, 230]]);
    Cp(M, 'res', 'Re3', [640, 230], [520, 230], { ln: 'hv', lab: 'DCVRRe3', dk: 'DCVRRe' });
    W(M, [520, 230], [110, 245], 'g', [[110, 230]], { nm: '500선 (고압 접지)', vt: 'g' }); GND(M, [110, 245]);
    W(M, [800, 310], [720, 310], 'hv');
    Cp(M, 'res', 'Re1', [720, 310], [620, 310], { ln: 'hv', lab: 'DCVRRe1', dk: 'DCVRRe', lp: [0, 30, 'middle'] });
    W(M, [620, 310], [520, 310], 'hv');
    W(M, [520, 310], [480, 310], 'hv');
    Cp(M, 'res', 'Re2', [480, 310], [380, 310], { ln: 'hv', lab: 'DCVRRe2', dk: 'DCVRRe', lp: [0, 30, 'middle'] });
    W(M, [380, 310], [110, 325], 'g', [[110, 310]], { nm: '500선 (고압 접지)', vt: 'g' }); GND(M, [110, 325]);
    W(M, [520, 310], [520, 470], 'hv');
    Cp(M, 'coil', 'DCVRc', [520, 470], [340, 470], { ln: 'hv', at: 430, rel: 'DCVR', lab: 'DCVR', dk: 'DCVR' });
    W(M, [340, 470], [110, 485], 'g', [[110, 470]], { nm: '500선 (고압 접지)', vt: 'g' }); GND(M, [110, 485]);
    W(M, [520, 470], [520, 540], 'hv');
    Cp(M, 'cap', 'DCVRC', [520, 540], [340, 540], { ln: 'hv', at: 430, acpass: 1, lab: 'DCVRC', dk: 'DCVRC', lp: [0, 30, 'middle'] });
    W(M, [340, 540], [340, 470], 'g', [], { vt: 'g', nm: '500선 (고압 접지)' });
    [[118, 224], [118, 304], [118, 464], [1378, 234]].forEach(([x, y]) => M.deco += tx(x, y, '500'));
    // PT 2차 → 정류기 → ACVRRe1 → ACVR → 100선
    const on = s => s.sect === 'AC' && ptLive(s);
    M.deco += `<line x1="850" y1="328" x2="930" y2="328" style="stroke:${INK};stroke-width:1.6"/>`;
    Cp(M, 'pts', 'PTs', [850, 345], [930, 345], { ln: 'sec', dk: 'PTs', on, fix: { [nd(M, [850, 345])]: 100, [nd(M, [930, 345])]: 0 } });
    W(M, [850, 345], [840, 490], 'sec', [[820, 345], [820, 490]], { vt: 'sec', nm: 'PT 2차 (AC 100V)' });
    W(M, [930, 345], [940, 490], 'sec', [[960, 345], [960, 490]], { vt: 'sec', nm: 'PT 2차 (AC 100V)' });
    Cp(M, 'brg', 'BR', [840, 490], [940, 490], { ln: 'sec', lab: '정류기', dk: 'BR', lp: [76, 5, 'start'], on, fix: { [nd(M, [890, 540])]: 100 } });
    Cp(M, 'res', 'ACVRRe1', [890, 540], [890, 590], { ln: 'rect', lab: 'ACVRRe1', dk: 'ACVRRe' });
    Cp(M, 'coil', 'ACVRc', [890, 590], [660, 590], { ln: 'rect', at: 775, rel: 'ACVR', lab: 'ACVR', dk: 'ACVR' });
    W(M, [890, 440], [660, 440], 'g', [], { vt: 'g', nm: '100선 (정류기 −)' });
    W(M, [660, 440], [660, 590], 'g', [], { vt: 'g', nm: '100선 (정류기 −)' });
    W(M, [660, 590], [110, 605], 'g', [[110, 590]], { vt: 'g', nm: '100선' }); GND(M, [110, 605]); M.deco += tx(118, 584, '100');
    W(M, [890, 590], [890, 630], 'rect', [], { vt: 'rect', nm: '정류 출력 (ACVRRe1 뒤)' }); W(M, [660, 590], [660, 630], 'g', [], { vt: 'g', nm: '100선' });
    Cp(M, 'res', 'ACVRRe1b', [660, 630], [750, 630], { ln: 'rect', lab: 'ACVRRe1', dk: 'ACVRRe', lp: [0, 26, 'middle'] });
    W(M, [750, 630], [780, 630], 'rect', [], { vt: 'rect', nm: 'ACVRRe1 ~ ACVR(a) 사이' });
    Cp(M, 'c', 'ACVRa', [780, 630], [860, 630], { ln: 'rect', rel: 'ACVR', nc: 'a', lab: 'ACVR', dk: 'ACVRa', lp: [0, 26, 'middle'] });
    W(M, [860, 630], [890, 630], 'rect', [], { vt: 'rect', nm: '정류 출력 (ACVRRe1 뒤)' });
    W(M, [890, 630], [890, 670], 'rect', [], { vt: 'rect', nm: '정류 출력 (ACVRRe1 뒤)' }); W(M, [660, 630], [660, 670], 'g', [], { vt: 'g', nm: '100선' });
    Cp(M, 'cap', 'ACVRC', [890, 670], [660, 670], { ln: 'rect', at: 775, lab: 'ACVRC', dk: 'ACVRC', lp: [130, 5, 'start'] });
    M.deco += `<line x1="820" y1="600" x2="820" y2="618" style="stroke:#8a939b;stroke-width:1.2;stroke-dasharray:2 3"/>`;
    M.E.forEach(e => { if (e.k === 'w' && !e.vt) e.vt = e.ln === 'hv' ? 'cat' : e.ln === 'sec' ? 'sec' : e.ln === 'rect' ? 'rect' : 'g'; });
    // PT 1차 아래쪽(접지 측) 선은 저항으로 나뉜 전압
    const divNodes = new Set(['800,310', '640,230', '720,310', '620,310', '520,310', '480,310', '520,470', '520,540', '800,230']);
    M.E.forEach(e => { if (e.k === 'w' && e.ln === 'hv' && (divNodes.has(e.a) || divNodes.has(e.b))) { e.vt = 'div'; e.nm = e.nm || 'PT 1차 접지 측 (DCVRRe)'; } });
    M.E.forEach(e => { if (e.k === 'w' && e.ln === 'hv' && !e.nm) e.nm = e.vt === 'cat' ? '전차선 ~ Pan ~ PT 1차' : e.nm; });
  },
  paint(s) { const t = s.root && s.root.querySelector('#ckcat'); if (t) { t.textContent = s.cat === false ? '전차선 단전' : s.sect === 'AC' ? 'AC 25,000V' : 'DC 1,500V'; t.style.fill = s.cat === false ? '#8a939b' : s.sect === 'AC' ? COL.ac : COL.hv; } },
  tick(s) { if (s.lastCat !== s.cat + s.sect) { s.lastCat = s.cat + s.sect; this.paint(s); } },
  meter(s) {
    const r = k => s.R[k].on ? `<tspan style="fill:${GRN}">여자</tspan>` : '<tspan style="fill:#8a939b">무여자</tspan>';
    return `전차선 ${s.cat === false ? '단전' : s.sect === 'AC' ? 'AC 25,000V (교류 구간)' : 'DC 1,500V (직류 구간)'} · Pan ${s.st.Pan1 || s.st.Pan2 ? '상승' : '하강'} · DCVR ${r('DCVR')} · ACVR ${r('ACVR')}`;
  },
};

/* =========================================================
   그림 2-42 ACVRTR · DCVRTR 여자 (연동 동작) (M′-M′)
   ========================================================= */
FIGS['42'] = {
  title: '[그림 2-42] ACVRTR · DCVRTR 여자 회로 (M\u2032-M\u2032차)', def: 'dc', batV: 100, sect: 'DC', spd: 1.4,
  relays: Object.assign({}, ...[1, 2].map(k => { const n = ['', '①', '②'][k]; return {
    ['ACVR_' + k]: { nm: 'ACVR ' + n, ext: 1, hide: 1 }, ['DCVR_' + k]: { nm: 'DCVR ' + n, ext: 1, hide: 1 },
    ['ACVRTR_' + k]: { nm: 'ACVRTR ' + n, onDelay: 0.4, offDelay: 2.5 }, ['DCVRTR_' + k]: { nm: 'DCVRTR ' + n, onDelay: 0.4, offDelay: 2.5 } }; })),
  sc: {
    dc: { n: '직류 구간 · Pan 하강 (처음)', sect: 'DC' },
    dcup: { n: '직류 구간 · Pan 상승 (DCVR 여자)', sect: 'DC', panUp: 1, rel: { DCVR_1: 1, DCVR_2: 1 } },
    dead: { n: '직류 구간 · 잠깐 단전 (DCVRTR은 콘덴서로 유지)', sect: 'DC', panUp: 1, rel: { DCVR_1: 1, DCVR_2: 1 }, go: [[1.2, 'cat:x:0'], [2.6, 'cat:x:1']] },
    ac: { n: '교류 구간 · Pan 하강', sect: 'AC' },
    acup: { n: '교류 구간 · Pan 상승 (ACVR 여자)', sect: 'AC', panUp: 1, rel: { ACVR_1: 1, ACVR_2: 1 } },
    mcbn2: { n: '직류 구간 · M\u2032① MCBN2 차단', sect: 'DC', panUp: 1, rel: { DCVR_1: 1, DCVR_2: 1 }, off: ['MCBN2_1'] },
    mcbn1: { n: '교류 구간 · M\u2032① MCBN1 차단', sect: 'AC', panUp: 1, rel: { ACVR_1: 1, ACVR_2: 1 }, off: ['MCBN1_1'] },
  },
  build(M) {
    M.defc = COL['103'];
    M.deco += dashV(800, 30, 700);
    [['M\u2032 ①', 400], ['M\u2032 ②', 1200]].forEach(([t, x]) => M.deco += tx(x, 40, t, 'lbl b', 'middle'));
    M.src.push(nd(M, [30, 70]));
    const xs = o => [o + 60, o + 105, o + 150, o + 195];
    bus(M, '103', 70, [30, 155, 210, 'J800', 955, 1010, 1580]);
    bus(M, '7', 105, [30, 45, 'J800', 845, 1580]);
    bus(M, '8', 140, [30, 100, 'J800', 900, 1580]);
    M.deco += tx(40, 64, '103') + tx(40, 99, '7') + tx(40, 134, '8') + tx(840, 64, '103') + tx(840, 99, '7') + tx(840, 134, '8');
    [[0, 1], [800, 2]].forEach(([o, k]) => {
      const X = d => o + d;
      Cp(M, 'nfb', 'ADAN_' + k, [X(45), 105], [X(45), 200], { at: 160, ln: '7a', lab: 'ADAN', click: 1, dk: 'ADAN', rot: 1 });
      Cp(M, 'nfb', 'ADDN_' + k, [X(100), 140], [X(100), 200], { at: 170, ln: '8a', lab: 'ADDN', click: 1, dk: 'ADDN', rot: 1 });
      Cp(M, 'nfb', 'MCBN2_' + k, [X(155), 70], [X(155), 200], { at: 170, ln: '9m', lab: 'MCBN2', click: 1, dk: 'MCBN2N', rot: 1 });
      Cp(M, 'nfb', 'MCBN1_' + k, [X(210), 70], [X(210), 200], { at: 170, ln: '9', lab: 'MCBN1', click: 1, dk: 'MCBN1', rot: 1 });
      W(M, [X(45), 200], [X(45), 690], '7a'); W(M, [X(100), 200], [X(100), 690], '8a');
      M.deco += tx(X(33), 420, '7a', 'tiny', 'end') + tx(X(88), 420, '8a', 'tiny', 'end') + tx(X(145), 420, '9m', 'tiny', 'end') + tx(X(200), 420, '9', 'tiny', 'end');
      // 9선 → ACVR(a) → 9j → ACVRTR ∥ (Re – Re) ∥ (Re – C) → 100b2
      W(M, [X(210), 200], [X(210), 290], '9'); W(M, [X(210), 290], [X(210), 690], '9');
      W(M, [X(210), 290], [X(260), 290], '9');
      Cp(M, 'c', 'ACVRa_' + k, [X(260), 290], [X(330), 290], { ln: '9', rel: 'ACVR_' + k, nc: 'a', lab: 'ACVR', dk: 'ACVRa43' });
      W(M, [X(330), 290], [X(360), 290], '9j'); M.deco += tx(X(336), 282, '9j');
      W(M, [X(360), 290], [X(360), 220], '9j'); W(M, [X(360), 220], [X(420), 220], '9j');
      Cp(M, 'coil', 'ACVRTRc_' + k, [X(420), 220], [X(500), 220], { ln: '9j', rel: 'ACVRTR_' + k, lab: 'ACVRTR', dk: 'ACVRTR' });
      W(M, [X(500), 220], [X(580), 220], '100b2'); W(M, [X(580), 220], [X(580), 290], '100b2');
      W(M, [X(360), 290], [X(390), 290], '9j');
      Cp(M, 'res', 'ReA1_' + k, [X(390), 290], [X(440), 290], { ln: '9j', lab: 'Re', dk: 'Re', lp: [0, -14, 'middle'] });
      W(M, [X(440), 290], [X(490), 290], '9j');
      Cp(M, 'res', 'ReA2_' + k, [X(490), 290], [X(540), 290], { ln: '9j', lab: 'Re', dk: 'Re', lp: [0, -14, 'middle'] });
      W(M, [X(540), 290], [X(580), 290], '100b2');
      W(M, [X(360), 290], [X(360), 350], '9j'); W(M, [X(360), 350], [X(390), 350], '9j');
      Cp(M, 'res', 'ReA3_' + k, [X(390), 350], [X(440), 350], { ln: '9j', lab: 'Re', dk: 'Re', lp: [0, -14, 'middle'] });
      W(M, [X(440), 350], [X(490), 350], '9j');
      Cp(M, 'cap', 'CA_' + k, [X(490), 350], [X(530), 350], { ln: '9j', lab: 'C', dk: 'C43', lp: [0, -16, 'middle'] });
      W(M, [X(530), 350], [X(580), 350], '100b2'); W(M, [X(580), 350], [X(580), 290], '100b2');
      W(M, [X(580), 290], [X(700), 290], '100b2'); W(M, [X(700), 290], [X(700), 520], '100b2');
      // 9m선 → DCVR(a) → Re → DCVRTR ∥ (DCVRTR(a) – Re) ∥ C → 100b2
      W(M, [X(155), 200], [X(155), 520], '9m'); W(M, [X(155), 520], [X(155), 690], '9m');
      W(M, [X(155), 520], [X(260), 520], '9m');
      Cp(M, 'c', 'DCVRa_' + k, [X(260), 520], [X(330), 520], { ln: '9m', rel: 'DCVR_' + k, nc: 'a', lab: 'DCVR', dk: 'DCVRa43' });
      W(M, [X(330), 520], [X(350), 520], '9m');
      Cp(M, 'res', 'ReD_' + k, [X(350), 520], [X(400), 520], { ln: '9m', lab: 'Re', dk: 'Re', lp: [0, -14, 'middle'] });
      W(M, [X(400), 520], [X(430), 520], '9m');
      W(M, [X(430), 520], [X(430), 450], '9m'); W(M, [X(430), 450], [X(450), 450], '9m');
      Cp(M, 'c', 'DCVRTRs_' + k, [X(450), 450], [X(520), 450], { ln: '9m', rel: 'DCVRTR_' + k, nc: 'a', lab: 'DCVRTR', dk: 'DCVRTRs' });
      W(M, [X(520), 450], [X(550), 450], '9m');
      Cp(M, 'res', 'ReD2_' + k, [X(550), 450], [X(600), 450], { ln: '9m', lab: 'Re', dk: 'Re', lp: [0, -14, 'middle'] });
      W(M, [X(600), 450], [X(640), 450], '100b2'); W(M, [X(640), 450], [X(640), 520], '100b2');
      W(M, [X(430), 520], [X(480), 520], '9m');
      Cp(M, 'coil', 'DCVRTRc_' + k, [X(480), 520], [X(560), 520], { ln: '9m', rel: 'DCVRTR_' + k, lab: '', dk: 'DCVRTR' });
      W(M, [X(560), 520], [X(640), 520], '100b2');
      M.deco += `<path d="M${X(485)} 462 V506" style="stroke:#8a939b;stroke-width:1.1;stroke-dasharray:2 3"/>`;
      W(M, [X(430), 520], [X(430), 590], '9m'); W(M, [X(430), 590], [X(495), 590], '9m');
      Cp(M, 'cap', 'CD_' + k, [X(495), 590], [X(535), 590], { ln: '9m', lab: 'C', dk: 'C43', lp: [0, -16, 'middle'] });
      W(M, [X(535), 590], [X(640), 590], '100b2'); W(M, [X(640), 590], [X(640), 520], '100b2');
      W(M, [X(640), 520], [X(700), 520], '100b2'); W(M, [X(700), 520], [X(700), 640], '100b2'); GND(M, [X(700), 640]);
      M.deco += tx(X(708), 420, '100b2');
      // 콘덴서 방전 표시 (ACVR · DCVR 무여자인데 시한계전기는 아직 여자)
      const dis = (id, d, lx, ly) => { M.top += `<g id="${id}" style="display:none;pointer-events:none"><path d="${d}" class="cksig" style="fill:none;stroke:#7cc8ff;stroke-width:3"/><text x="${lx}" y="${ly}" class="tiny" style="fill:#7cc8ff">C 방전 → 시한 동안 여자 유지</text></g>`; };
      dis('ckdisA' + k, `M${X(510)} 350 H${X(580)} V220 H${X(500)} M${X(420)} 220 H${X(360)} V350 H${X(390)} M${X(440)} 350 H${X(490)}`, X(380), 378);
      dis('ckdisD' + k, `M${X(515)} 590 H${X(640)} V520 H${X(560)} M${X(480)} 520 H${X(430)} V590 H${X(495)}`, X(440), 618);
    });
    LNALL(M);
  },
  tick(s) {
    [1, 2].forEach(k => ['A', 'D'].forEach(c => { const g = s.root && s.root.querySelector('#ckdis' + c + k); if (g) { const hold = s.R[c + 'CVRTR_' + k].on && !s.R[c + 'CVR_' + k].on; const v = hold ? '' : 'none'; if (g.style.display !== v) g.style.display = v; } }));
    [1, 2].forEach(k => ['ACVR', 'DCVR'].forEach(nm => {
      const R = s.R[nm + '_' + k], want = !!s.panUp && s.cat !== false && s.sect === (nm === 'ACVR' ? 'AC' : 'DC');
      if (R.on === want || R.pend) return;
      R.pend = { want };
      s.ev.push({ at: s.T + (want ? 0.6 + 0.15 * k : 0.05), fn: () => { R.pend = null; const w2 = !!s.panUp && s.cat !== false && s.sect === (nm === 'ACVR' ? 'AC' : 'DC'); if (R.on !== w2) { R.on = w2; logEv(s, `${R.nm} ${w2 ? '여자 (PT 동작, 그림 2-41)' : '무여자'}`); update(s); } } });
    }));
  },
  meter(s) {
    const r = k => s.R[k].on ? `<tspan style="fill:${GRN}">여자</tspan>` : '<tspan style="fill:#8a939b">무여자</tspan>';
    return `전차선 ${s.cat === false ? '단전' : s.sect === 'AC' ? 'AC 25,000V (교류 구간)' : 'DC 1,500V (직류 구간)'} · Pan ${s.panUp ? '상승' : '하강'} · M\u2032① ACVR ${r('ACVR_1')} · DCVR ${r('DCVR_1')} · ACVRTR ${r('ACVRTR_1')} · DCVRTR ${r('DCVRTR_1')}`;
  },
};

/* =========================================================
   그림 2-43 DC등 점등 회로 (+ 그림 2-42 ACVRTR · DCVRTR 여자 회로를 각 M′차에 함께)
   ========================================================= */
FIGS['43'] = {
  title: '[그림 2-43] DC등 점등 회로 (+ 그림 2-42 시한계전기 여자)', def: 'dc', batV: 100, sect: 'DC', spd: 1.4,
  relays: Object.assign({ HCR3: { nm: 'HCR3', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)', t0: '무여자 (후부 운전실)' } },
    ...[1, 2, 3].map(k => { const n = ['', '①', '②', '③'][k]; return {
      ['ACVR_' + k]: { nm: 'ACVR ' + n, ext: 1, hide: 1 }, ['DCVR_' + k]: { nm: 'DCVR ' + n, ext: 1, hide: 1 },
      ['ACVRTR_' + k]: { nm: 'ACVRTR ' + n, onDelay: 0.4, offDelay: 2.5, hide: k > 1 }, ['DCVRTR_' + k]: { nm: 'DCVRTR ' + n, onDelay: 0.4, offDelay: 2.5, hide: k > 1 } }; })),
  sc: {
    dc: { n: '직류 구간 · Pan 하강 (처음)', sect: 'DC' },
    ac: { n: '교류 구간 · Pan 하강', sect: 'AC' },
    dcup: { n: '직류 구간 · Pan 상승 완료 (DC등 점등)', sect: 'DC', panUp: 1, rel: { DCVR_1: 1, DCVR_2: 1, DCVR_3: 1 } },
    dead: { n: '직류 구간 · Pan 상승 중 잠깐 단전 (시한계전기 유지)', sect: 'DC', panUp: 1, rel: { DCVR_1: 1, DCVR_2: 1, DCVR_3: 1 }, go: [[1.2, 'cat:x:0'], [2.6, 'cat:x:1']] },
    plpn: { n: 'M\u2032① PLPN 차단 — 다른 M\u2032차로 DC등은 점등', sect: 'DC', panUp: 1, rel: { DCVR_1: 1, DCVR_2: 1, DCVR_3: 1 }, off: ['PLPN_1'] },
    mcbn2: { n: 'M\u2032① MCBN2 차단 — DCVRTR ① 여자 안 됨', sect: 'DC', panUp: 1, rel: { DCVR_1: 1, DCVR_2: 1, DCVR_3: 1 }, off: ['MCBN2_1'] },
    rear: { n: '후부 운전실 (HCR3 무여자) — 표시등 안 켜짐', sect: 'DC', panUp: 1, rel: { HCR3: 0, DCVR_1: 1, DCVR_2: 1, DCVR_3: 1 } },
  },
  build(M) {
    M.defc = COL['103'];
    [330, 750, 1170].forEach(x => M.deco += dashV(x, 30, 690));
    [['TC', 170], ['M\u2032 ①', 545], ['M\u2032 ②', 965], ['M\u2032 ③', 1385]].forEach(([t, x]) => M.deco += tx(x, 40, t, 'lbl b', 'middle'));
    M.src.push(nd(M, [30, 70]));
    const xs103 = [30, 'J330']; [340, 760, 1180].forEach(o => xs103.push(o + 40, o + 170, o + 290)); xs103.splice(5, 0, 'J750'); xs103.splice(9, 0, 'J1170'); xs103.push(1580);
    bus(M, '103', 70, xs103);
    bus(M, '127', 520, [240, 'J330', 380, 'J750', 800, 'J1170', 1220, 1580]);
    bus(M, '126', 570, [240, 'J330', 470, 'J750', 890, 'J1170', 1310, 1580]);
    M.deco += tx(40, 64, '103') + tx(250, 514, '127') + tx(250, 564, '126');
    // ---- TC: 127 → Dd → 127a → ACV등 / 126 → Dd → 126a → DCV등 → HCR3(a) → 접지
    Cp(M, 'd', 'DdAC', [240, 520], [190, 520], { ln: '127', lab: 'Dd', dk: 'Dd', lp: [0, -16, 'middle'] });
    W(M, [190, 520], [150, 520], '127a'); M.deco += tx(170, 512, '127a', 'tiny', 'middle');
    Cp(M, 'lamp', 'ACV', [150, 520], [100, 520], { ln: '127a', lab: 'ACV', dk: 'ACVLp' });
    Cp(M, 'd', 'DdDC', [240, 570], [190, 570], { ln: '126', lab: 'Dd', dk: 'Dd', lp: [0, 24, 'middle'] });
    W(M, [190, 570], [150, 570], '126a'); M.deco += tx(170, 562, '126a', 'tiny', 'middle');
    Cp(M, 'lamp', 'DCV', [150, 570], [100, 570], { ln: '126a', lab: 'DCV', dk: 'DCVLp', lp: [0, 30, 'middle'] });
    W(M, [100, 520], [70, 570], '100', [[70, 520]]); W(M, [100, 570], [70, 570], '100'); W(M, [70, 570], [70, 600], '100');
    Cp(M, 'c', 'HCR3a', [70, 600], [70, 660], { ln: '100', rel: 'HCR3', nc: 'a', lab: 'HCR3', click: 'HCR3', dk: 'HCR3c' }); GND(M, [70, 660]);
    // ---- M′ 세 량 ----
    [[340, 1], [760, 2], [1180, 3]].forEach(([o, k]) => {
      const X = d => o + d, a = X(170), d = X(290);
      M.deco += tx(X(50), 64, '103') + tx(X(50), 514, '127') + tx(X(140), 564, '126');
      Cp(M, 'nfb', 'PLPN_' + k, [X(40), 70], [X(40), 170], { at: 120, lab: 'PLPN', click: 1, dk: 'PLPN', rot: 1 });
      W(M, [X(40), 170], [X(40), 190], '130');
      W(M, [X(40), 190], [X(130), 210], '130', [[X(130), 190]]); M.deco += tx(X(80), 184, '130');
      Cp(M, 'c', 'ACVRTRa_' + k, [X(40), 190], [X(40), 290], { rel: 'ACVRTR_' + k, nc: 'a', lab: 'ACVRTR', dk: 'ACVRTRc', rot: 1 });
      W(M, [X(40), 290], [X(40), 520], '127');
      Cp(M, 'c', 'DCVRTRa_' + k, [X(130), 210], [X(130), 290], { rel: 'DCVRTR_' + k, nc: 'a', lab: 'DCVRTR', dk: 'DCVRTRc', rot: 1 });
      W(M, [X(130), 290], [X(130), 570], '126');
      // 그림 2-42: 103 → MCBN1 → 9 → ACVR(a) → ACVRTR (Re · C 충전) / 103 → MCBN2 → 9m → DCVR(a) → Re → DCVRTR (C 충전)
      Cp(M, 'nfb', 'MCBN1_' + k, [a, 70], [a, 160], { at: 115, ln: '9', lab: 'MCBN1', click: 1, dk: 'MCBN1', rot: 1 });
      W(M, [a, 160], [a, 180], '9');
      Cp(M, 'c', 'ACVRa_' + k, [a, 180], [a, 240], { ln: '9', rel: 'ACVR_' + k, nc: 'a', lab: 'ACVR', dk: 'ACVRa43', rot: 1 });
      W(M, [a, 240], [a, 260], '9j');
      Cp(M, 'coil', 'ACVRTRc_' + k, [a, 260], [a, 340], { ln: '9j', rel: 'ACVRTR_' + k, lab: 'ACVRTR', dk: 'ACVRTR', rot: 1 });
      W(M, [a, 340], [a, 390], '100b2');
      // 그림 2-42: ACVRTR 코일 ∥ (Re – Re) ∥ (Re – C)
      W(M, [a, 260], [a + 45, 260], '9j'); W(M, [a + 45, 260], [a + 90, 260], '9j');
      Cp(M, 'res', 'ReA1_' + k, [a + 45, 260], [a + 45, 300], { ln: '9j', lab: 'Re', dk: 'Re', rot: 1 });
      Cp(M, 'res', 'ReA2_' + k, [a + 45, 300], [a + 45, 340], { ln: '9j', lab: 'Re', dk: 'Re', rot: 1 });
      Cp(M, 'res', 'ReA3_' + k, [a + 90, 260], [a + 90, 300], { ln: '9j', lab: 'Re', dk: 'Re', rot: 1 });
      Cp(M, 'cap', 'CA_' + k, [a + 90, 300], [a + 90, 340], { ln: '9j', lab: 'C', dk: 'C43', rot: 1 });
      W(M, [a + 45, 340], [a + 45, 390], '100b2'); W(M, [a + 90, 340], [a + 90, 390], '100b2');
      Cp(M, 'nfb', 'MCBN2_' + k, [d, 70], [d, 160], { at: 115, ln: '9m', lab: 'MCBN2', click: 1, dk: 'MCBN2N', rot: 1 });
      W(M, [d, 160], [d, 180], '9m');
      Cp(M, 'c', 'DCVRa_' + k, [d, 180], [d, 240], { ln: '9m', rel: 'DCVR_' + k, nc: 'a', lab: 'DCVR', dk: 'DCVRa43', rot: 1 });
      Cp(M, 'res', 'ReD_' + k, [d, 240], [d, 290], { ln: '9m', lab: 'Re', dk: 'Re', rot: 1 });
      // 그림 2-42: DCVRTR 코일 ∥ (DCVRTR(a) – Re) ∥ C
      Cp(M, 'coil', 'DCVRTRc_' + k, [d, 290], [d, 370], { ln: '9m', rel: 'DCVRTR_' + k, lab: 'DCVRTR', dk: 'DCVRTR', rot: 1 });
      W(M, [d, 370], [d, 390], '100b2');
      W(M, [d, 290], [d + 45, 290], '9m'); W(M, [d + 45, 290], [d + 90, 290], '9m');
      Cp(M, 'c', 'DCVRTRs_' + k, [d + 45, 290], [d + 45, 330], { ln: '9m', rel: 'DCVRTR_' + k, nc: 'a', lab: '', dk: 'DCVRTRs', rot: 1 });
      M.deco += `<path d="M${d + 12} 330 H${d + 30}" style="stroke:#8a939b;stroke-width:1.1;stroke-dasharray:2 3"/>`;
      Cp(M, 'res', 'ReD2_' + k, [d + 45, 330], [d + 45, 370], { ln: '9m', lab: 'Re', dk: 'Re', rot: 1 });
      Cp(M, 'cap', 'CD_' + k, [d + 90, 290], [d + 90, 370], { ln: '9m', lab: 'C', dk: 'C43', rot: 1 });
      W(M, [d + 45, 370], [d + 45, 390], '100b2'); W(M, [d + 90, 370], [d + 90, 390], '100b2');
      W(M, [a, 390], [a + 45, 390], '100b2'); W(M, [a + 45, 390], [a + 90, 390], '100b2'); W(M, [a + 90, 390], [d, 390], '100b2');
      W(M, [d, 390], [d + 45, 390], '100b2'); W(M, [d + 45, 390], [d + 90, 390], '100b2'); W(M, [d + 90, 390], [d + 90, 410], '100b2'); GND(M, [d + 90, 410]);
      M.deco += tx(a + 6, 174, '9') + tx(a + 6, 254, '9j') + tx(d + 6, 174, '9m') + tx(a + 96, 406, '100b2');
    });
    LNALL(M);
  },
  tick(s) {
    [1, 2, 3].forEach(k => ['ACVR', 'DCVR'].forEach(nm => {
      const R = s.R[nm + '_' + k], want = !!s.panUp && s.cat !== false && s.sect === (nm === 'ACVR' ? 'AC' : 'DC');
      if (R.on === want || R.pend) return;
      R.pend = { want };
      s.ev.push({ at: s.T + (want ? 0.6 + 0.15 * k : 0.05), fn: () => { R.pend = null; const w2 = !!s.panUp && s.cat !== false && s.sect === (nm === 'ACVR' ? 'AC' : 'DC'); if (R.on !== w2) { R.on = w2; logEv(s, `${R.nm} ${w2 ? '여자' : '무여자'}`); update(s); } } });
    }));
  },
  meter(s) {
    const lp = id => { const e = s.M.E.find(x => x.id === id); return e && s.cur.has(e); };
    return `전차선 ${s.cat === false ? '단전' : s.sect === 'AC' ? 'AC 25,000V (교류 구간)' : 'DC 1,500V (직류 구간)'} · Pan ${s.panUp ? '상승' : '하강'} · 전부 운전실 <tspan style="fill:${lp('ACV') ? YEL : '#8a939b'}">AC등 ${lp('ACV') ? '점등' : '소등'}</tspan> · <tspan style="fill:${lp('DCV') ? YEL : '#8a939b'}">DC등 ${lp('DCV') ? '점등' : '소등'}</tspan>`;
  },
};

/* =========================================================
   그림 2-52 MCB 투입 회로 (TC-M-M′) + 그림 2-64 MCB 차단 회로 (M′)
   ========================================================= */
// 잠깐 여자됐다가 돌아가는 계전기 (과전류 계전기 같은 것)
function pulse52(s, k, dur, why, tillTrip) {
  const R = s.R[k]; if (!R) return;
  R.on = true; R.pend = null; logEv(s, `${R.nm} 여자${why ? ' — ' + why : ''}`); update(s);
  const off = () => { if (R.on) { R.on = false; logEv(s, `${R.nm} 복귀 (무여자)`); update(s); } };
  // 사고 전류는 MCB가 끊을 때까지 계속 흐름 → MCB 차단 0.3초 뒤 복귀 (최대 dur초)
  if (tillTrip) { const t0 = s.T, chk = () => { if (!s.R.MCB.on) s.ev.push({ at: s.T + 0.3, fn: off }); else if (s.T - t0 > dur) off(); else s.ev.push({ at: s.T + 0.1, fn: chk }); }; s.ev.push({ at: s.T + 0.1, fn: chk }); }
  else s.ev.push({ at: s.T + dur, fn: off });
}
const ON52 = { MCBHR: 1, MCB: 1, MCBR1: 1, MCBR2: 1, ADAR: 1 };
const ON52D = { MCBHR: 1, MCB: 1, MCBR1: 1, MCBR2: 1, ADCg: 1, ADDR: 1, L1: 1, L1M: 1 };
FIGS['52'] = {
  title: '[그림 2-52] MCB 투입 회로 (TC-M-M\u2032차) · [그림 2-64] MCB 차단 회로', def: 'ok', batV: 100, ads: 'AC', sect: 'AC', spd: 3, view: [2880, 1200],
  relays: {
    MCBHR: { nm: 'MCBHR', keep: 1, t1: 'Set', t0: 'Reset' },
    ADCg: { nm: 'ADCg', keep: 1, air: 1, onDelay: 0.9, t1: 'DC 측', t0: 'AC 측' },
    ADAR: { nm: 'ADAR1 · 2' }, ADDR: { nm: 'ADDR1 · 2' },
    MCBR1: { nm: 'MCBR1' }, MCBR2: { nm: 'MCBR2' },
    MCB: { nm: 'MCB', keep: 1, air: 1, onDelay: 0.6, t1: '투입', t0: '차단' },
    MCBTR: { nm: 'MCBTR', offDelay: 0.5 },
    L1: { nm: 'L1 (M\u2032차)', onDelay: 0.2, t1: '투입', t0: '차단' }, L1M: { nm: 'L1 (M차)', onDelay: 0.2, t1: '투입', t0: '차단' },
    HCR3: { nm: 'HCR3', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)', t0: '무여자 (후부 운전실)' },
    HCR2: { nm: 'HCR2', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)', t0: '무여자' },
    MC: { nm: 'MC', ext: 1, hide: 1, t1: '역전 핸들 투입', t0: 'OFF' },
    ACVR: { nm: 'ACVR', ext: 1, hide: 1 }, DCVR: { nm: 'DCVR', ext: 1, hide: 1 },
    ACVRTR: { nm: 'ACVRTR', ext: 1, hide: 1 }, DCVRTR: { nm: 'DCVRTR', ext: 1, hide: 1 },
    MCBN1: { nm: 'MCBN1', ext: 1, def: 1, hide: 1, t1: '투입 (ON)', t0: '차단 (OFF)' }, MCBN2: { nm: 'MCBN2', ext: 1, def: 1, hide: 1, t1: '투입 (ON)', t0: '차단 (OFF)' },
    PanPS1: { nm: 'PanPS1', ext: 1, def: 1, t1: '공기 압력 정상 (연결)', t0: '4.2㎏/㎠ 이하 (개방)' }, PanPS2: { nm: 'PanPS2', ext: 1, def: 1, t1: '공기 압력 정상 (연결)', t0: '4.2㎏/㎠ 이하 (개방)' },
    UCORR: { nm: 'UCORR', ext: 1, t1: '여자 (Unit 개방)', t0: '무여자' }, MTAR: { nm: 'MTAR', ext: 1, t1: '여자 (MT 냉각 고장)', t0: '무여자' },
    SqR2: { nm: 'SqR2 (전체 M\u2032 · M차)', ext: 1, t1: '여자 (TEST SW 눌림)', t0: '무여자' },
    K: { nm: 'K (M\u2032차)', ext: 1, t1: '투입', t0: '차단' }, Km: { nm: 'K (M차)', ext: 1, t1: '투입', t0: '차단' },
    MCBOR: { nm: 'MCBOR (M\u2032차)', ext: 1, def: 1, t1: '여자 (T.C.U 정상)', t0: '무여자 (MT 2차 측 · C/I 고장)' }, MCBORm: { nm: 'MCBOR (M차)', ext: 1, def: 1, t1: '여자 (T.C.U 정상)', t0: '무여자 (MT 2차 측 · C/I 고장)' },
    COR1: { nm: 'COR1 (M\u2032차)', ext: 1, t1: '여자 (VCOS)', t0: '무여자' }, COR2: { nm: 'COR2 (M\u2032차)', ext: 1, t1: '여자 (VCOS)', t0: '무여자' },
    COR1m: { nm: 'COR1 (M차)', ext: 1, t1: '여자 (VCOS)', t0: '무여자' }, COR2m: { nm: 'COR2 (M차)', ext: 1, t1: '여자 (VCOS)', t0: '무여자' },
    ACOCR: { nm: 'ACOCR', ext: 1, t1: '여자 (MT 1차 측 과전류)', t0: '무여자' }, ArrOCR: { nm: 'ArrOCR', ext: 1, t1: '여자 (DCArr 동작)', t0: '무여자' },
  },
  sc: {
    ok: { n: '교류 구간 · Pan 상승 — MCB 차단 (MCBCS 누르기 전)', ads: 'AC', sect: 'AC' },
    on: { n: '교류 구간 — MCB 투입 완료 (MCBR1 · MCBR2 여자, MCB-C 무여자)', ads: 'AC', sect: 'AC', rel: ON52 },
    dcok: { n: '직류 구간 — ADCg DC 측, MCB 차단 (MCBCS 누르기 전)', ads: 'DC', sect: 'DC', rel: { ADCg: 1 } },
    dcon: { n: '직류 구간 — MCB 투입 완료 · L1 투입', ads: 'DC', sect: 'DC', rel: ON52D },
    os: { n: '정상 차단 — 교류 구간 MCBOS 취급 → 7선 무가압 → MCBR1 · 2 무여자 → MCB-T 여자', ads: 'AC', sect: 'AC', rel: ON52, go: 'pb:MCBOS:2' },
    dcos: { n: '정상 차단 — 직류 구간 MCBOS 취급 → L1이 먼저 부하 차단 → MCB-T 여자', ads: 'DC', sect: 'DC', rel: ON52D, go: 'pb:MCBOS:2' },
    pands: { n: '정상 차단 — PanDS 취급 → 109선 → MCBHR(O) 여자', ads: 'AC', sect: 'AC', rel: ON52, go: 'pb:PanDS:2' },
    epan: { n: '정상 차단 — EPanDS 취급 → 1d – 1e 차단', ads: 'AC', sect: 'AC', rel: ON52, go: 'tg:EPanDS:1' },
    adsx: { n: '정상 차단 — ADS 취급 (AC → DC 위치) → 7선 무가압', ads: 'AC', sect: 'AC', rel: ON52, go: 'ads:ADS:DC' },
    adan: { n: '정상 차단 — ADAN 차단 → MCBR1 · 2 무여자 (ADAN 복귀하면 자동 재투입)', ads: 'AC', sect: 'AC', rel: ON52, go: [[1.2, 'nfb:ADAN:0'], [8, 'nfb:ADAN:1']] },
    cat: { n: '고장 차단 — 교류 전차선 단전 → 급전돼도 MCBR2(b)로 재투입 안 됨', ads: 'AC', sect: 'AC', rel: ON52, go: [[1.2, 'cat:x:0'], [11, 'cat:x:1']] },
    dccat: { n: '고장 차단 — 직류 전차선 단전 → L1 차단 → MCB-T 여자', ads: 'DC', sect: 'DC', rel: ON52D, go: [[1.2, 'cat:x:0'], [12, 'cat:x:1']] },
    panps: { n: '고장 차단 — PanPS1 동작 (Pan 공기 4.2㎏/㎠ 이하)', ads: 'AC', sect: 'AC', rel: ON52, go: 'rel:PanPS1:0' },
    mtar: { n: '고장 차단 — MTAR 동작 (MT 냉각 계통 고장)', ads: 'AC', sect: 'AC', rel: ON52, go: 'rel:MTAR:1' },
    acocr: { n: '사고 차단 — ACOCR 여자 (MT 1차 측 과전류) → MCB-T 직접 여자', ads: 'AC', sect: 'AC', rel: ON52, go: 'pulse:ACOCR:0.8' },
    mcbor: { n: '사고 차단 — MCBOR 무여자 (MT 2차 측 · C/I 고장) → MCB-T 여자', ads: 'AC', sect: 'AC', rel: ON52, go: 'rel:MCBOR:0' },
    arr: { n: '사고 차단 — ArrOCR 여자 (DCArr 동작) → MCB-T 여자', ads: 'AC', sect: 'AC', rel: ON52, go: 'pulse:ArrOCR:0.8' },
    inrush: { n: 'MCB 투입 때 돌입전류로 ACOCR 순간 여자 → MCBTR(b)가 0.5초 열려 차단 안 됨', ads: 'AC', sect: 'AC', inrush: 1, go: 'pb:MCBCS:2.4' },
    gap: { n: '교-교 절연 구간 통과 (잠깐 단전) → ACVRTR · MCBTR로 MCB 유지', ads: 'AC', sect: 'AC', rel: ON52, go: [[1.2, 'cat:x:0'], [2.2, 'cat:x:1']] },
    mcbn1: { n: 'MCBN1 차단 — MCBR1이 무여자돼도 MCB-T 전원이 없어 차단 불능', ads: 'AC', sect: 'AC', rel: ON52, go: [[1.2, 'nfb:MCBN1:0'], [5, 'pb:MCBOS:2']] },
  },
  init(s) {
    const ac = s.cat !== false && s.sect === 'AC', dc = s.cat !== false && s.sect === 'DC';
    s.R.ACVR.on = s.R.ACVRTR.on = ac; s.R.DCVR.on = s.R.DCVRTR.on = dc;
    ['MCBN1', 'MCBN2'].forEach(k => { s.R[k].on = !!s.st[k]; });
    s.lastMcb = s.R.MCB.on;
  },
  cmd(s, a, id, v) {
    if (a === 'pulse') { pulse52(s, id, 8, id === 'ACOCR' ? 'MT 1차 측 과전류 (CT1 검지)' : id === 'ArrOCR' ? 'DCArr 동작 → 접지 전류 (CT2 검지)' : '', 1); return true; }
    if (a === 'vcos') { ['COR1', 'COR2'].forEach(k => { s.R[k].on = true; }); logEv(s, 'VCOS 취급 → COR1 · COR2 여자 (고장 C/I 개방)'); update(s); return true; }
    return false;
  },
  tick(s) {
    ['MCBN1', 'MCBN2'].forEach(k => { const on = !!s.st[k]; if (s.R[k].on !== on) { s.R[k].on = on; update(s); } });
    const vr = (k, want, dOn, dOff, why) => {
      const R = s.R[k];
      if (R.on === want) { if (R.pend) R.pend = null; return; }
      if (R.pend && R.pend.want === want) return;
      const ev = { want }; R.pend = ev;
      s.ev.push({ at: s.T + (want ? dOn : dOff), fn: () => { if (R.pend !== ev) return; R.pend = null; R.on = want; logEv(s, `${R.nm} ${want ? '여자' : '무여자'}${why ? ' ' + why(want) : ''}`); update(s); } });
    };
    const ac = s.cat !== false && s.sect === 'AC', dc = s.cat !== false && s.sect === 'DC';
    vr('ACVR', ac, 0.5, 0.05, w => w ? '(전차선 급전 · PT 동작)' : '(전차선 전압 없음)');
    vr('DCVR', dc, 0.5, 0.05, w => w ? '(전차선 급전)' : '(전차선 전압 없음)');
    vr('ACVRTR', s.R.ACVR.on, 0.4, 2.5, w => w ? '' : '(콘덴서 방전 시간 지남)');
    vr('DCVRTR', s.R.DCVR.on, 0.4, 2.5, w => w ? '' : '(콘덴서 방전 시간 지남)');
    if (s.sc.inrush && s.R.MCB.on && !s.lastMcb) pulse52(s, 'ACOCR', 0.4, '투입 순간 돌입전류');
    s.lastMcb = s.R.MCB.on;
  },
  build(M) {
    M.defc = COL['103'];
    M.deco += dashV(700, 30, 1190) + `<line x1="0" y1="930" x2="690" y2="930" style="stroke:#5b636b;stroke-width:1.2;stroke-dasharray:14 4 2 4"/>`;
    M.deco += tx(350, 40, 'TC', 'lbl b', 'middle') + tx(350, 960, 'M', 'lbl b', 'middle') + tx(1260, 40, 'M\u2032 — MCB 투입 회로 (그림 2-52)', 'lbl b', 'middle') + tx(2350, 40, 'M\u2032 — MCB 차단 회로 (그림 2-64)', 'lbl b', 'middle');
    M.deco += `<rect x="1820" y="250" width="1050" height="790" rx="6" style="fill:none;stroke:#5b636b;stroke-width:1.1;stroke-dasharray:6 5"/>`;
    M.src.push(nd(M, [60, 70]));
    bus(M, '103', 70, [60, 'J700', 1880, 1940, 2860]);
    bus(M, '7', 105, [530, 'J700', 770, 1790]);
    bus(M, '8', 140, [560, 'J700', 820, 1790]);
    bus(M, '2', 175, [400, 'J700', 1790]);
    M.deco += tx(70, 64, '103') + tx(720, 64, '103') + tx(720, 99, '7') + tx(720, 134, '8') + tx(720, 169, '2') + tx(540, 99, '7') + tx(570, 134, '8') + tx(410, 169, '2');
    // ---- TC (그림 2-45와 같은 부분) ----
    Cp(M, 'nfb', 'MCN', [60, 70], [60, 200], { at: 135, lab: 'MCN', click: 1, dk: 'MCN' });
    W(M, [60, 200], [60, 250], '103'); W(M, [60, 250], [60, 330], '103'); W(M, [60, 330], [60, 560], '103');
    W(M, [60, 250], [90, 250], '103');
    Cp(M, 'c', 'HCR3a', [90, 250], [160, 250], { rel: 'HCR3', nc: 'a', lab: 'HCR3', click: 'HCR3', dk: 'HCR3c' });
    W(M, [160, 250], [190, 250], '103'); W(M, [190, 250], [220, 250], '103');
    Cp(M, 'c', 'MCc', [220, 250], [320, 250], { ln: '2', rel: 'MC', nc: 'a', lab: 'MC', dk: 'MC', lp: [0, -30, 'middle'] });
    M.deco += `<rect x="206" y="214" width="128" height="56" style="fill:none;stroke:#8a939b;stroke-width:1.1;stroke-dasharray:3 3"/>` + tx(270, 266, 'F N OFF R', 'tiny dim', 'middle');
    W(M, [320, 250], [400, 250], '2'); W(M, [400, 250], [400, 175], '2'); M.deco += tx(380, 244, '2', 'tiny', 'middle');
    W(M, [400, 250], [400, 360], '2');
    Cp(M, 'c', 'HCR2b', [400, 360], [400, 410], { ln: '2', rel: 'HCR2', nc: 'b', lab: 'HCR2', dk: 'HCR2c' });
    W(M, [400, 410], [400, 490], '2b'); W(M, [400, 490], [230, 490], '2b'); M.deco += tx(408, 470, '2b');
    Cp(M, 'd', 'Dd2b', [230, 490], [230, 560], { ln: '2b', lab: 'Dd', dk: 'Dd', lp: [-16, 5, 'end'] });
    W(M, [60, 330], [220, 330], '1');
    Cp(M, 'c', 'MCBHRa', [220, 330], [290, 330], { ln: '1', rel: 'MCBHR', nc: 'a', lab: 'MCBHR', dk: 'MCBHRc' });
    W(M, [290, 330], [310, 330], '1d');
    Cp(M, 'pb', 'EPanDS_b', [310, 330], [380, 330], { ln: '1e', nc: 'b', grp: 'EPanDS', latch: 1, lab: 'EPanDS', click: 1, dk: 'EPanDS', lp: [0, -34, 'middle'] });
    W(M, [380, 330], [440, 330], '1e');
    Cp(M, 'ads', 'ADS_AC', [440, 330], [500, 305], { ln: '7', grp: 'ADS', pos: 'AC', tp: [8, -4] });
    Cp(M, 'ads', 'ADS_DC', [440, 330], [500, 355], { ln: '8', grp: 'ADS', pos: 'DC', lab: 'ADS', click: 1, dk: 'ADS', box: [428, 290, 96, 80], lp: [0, -60, 'middle'], tp: [8, 14] });
    W(M, [500, 305], [530, 105], '7', [[530, 305]]);
    W(M, [500, 355], [560, 140], '8', [[560, 355]]);
    M.deco += tx(120, 324, '1') + tx(300, 322, '1d', 'tiny', 'middle') + tx(420, 322, '1e', 'tiny', 'middle');
    W(M, [190, 250], [190, 430], '103');
    Cp(M, 'pb', 'MCBCS', [190, 430], [250, 430], { ln: '1b', lab: 'MCBCS', click: 1, dk: 'MCBCS' });
    W(M, [250, 430], [280, 430], '1b'); M.deco += tx(265, 422, '1b', 'tiny', 'middle');
    Cp(M, 'coil', 'MCBHR_C', [280, 430], [360, 430], { ln: '1b', rel: 'MCBHR', kr: 'C', lab: 'MCBHR(C)', dk: 'MCBHRC' });
    W(M, [360, 430], [620, 560], '100a', [[620, 430]]);
    W(M, [60, 560], [90, 560], '103');
    Cp(M, 'pb', 'MCBOS', [90, 560], [160, 560], { lab: 'MCBOS', click: 1, dk: 'MCBOS' });
    Cp(M, 'd', 'DdOS', [160, 560], [210, 560], { lab: 'Dd', dk: 'Dd', lp: [0, 26, 'middle'] });
    W(M, [210, 560], [230, 560], '103'); W(M, [230, 560], [250, 560], '103');
    Cp(M, 'c', 'MCBHRo', [250, 560], [320, 560], { rel: 'MCBHR', nc: 'a', lab: 'MCBHR', dk: 'MCBHRc' });
    W(M, [320, 560], [340, 560], '103');
    Cp(M, 'coil', 'MCBHR_O', [340, 560], [420, 560], { rel: 'MCBHR', kr: 'O', lab: 'MCBHR(O)', dk: 'MCBHRO' });
    W(M, [420, 560], [620, 560], '100a'); W(M, [620, 560], [620, 600], '100a'); GND(M, [620, 600]); M.deco += tx(628, 590, '100a');
    M.deco += `<path d="M320 440 V520 H285 V548 M255 342 V400 H320 V414" style="fill:none;stroke:#8a939b;stroke-width:1.1;stroke-dasharray:3 4"/>`;
    // 109선: PanDS (102선 전원) → 109 → Dd → MCBHR(O)
    M.src.push(nd(M, [30, 660]));
    W(M, [30, 660], [70, 660], '102');
    Cp(M, 'pb', 'PanDS', [70, 660], [140, 660], { ln: '109', lab: 'PanDS', click: 1, dk: 'PanDS' });
    W(M, [140, 660], [250, 660], '109'); W(M, [250, 660], [680, 660], '109');
    Cp(M, 'd', 'Dd109', [250, 660], [250, 560], { ln: '109', lab: 'Dd', dk: 'Dd', lp: [10, 5, 'start'], at: 615 });
    M.deco += tx(28, 650, '102선', 'tiny', 'start') + tx(180, 652, '109') + tx(560, 652, '109') + tx(684, 664, '→ 각 M\u2032', 'tiny dim', 'end');
    // ---- M′ 투입 회로 (그림 2-52) ----
    Cp(M, 'nfb', 'ADAN', [770, 105], [770, 230], { ln: '7', at: 188, lab: 'ADAN', click: 1, dk: 'ADAN', lp: [-24, 5, 'end'] });
    Cp(M, 'nfb', 'ADDN', [820, 140], [820, 230], { ln: '8', at: 188, lab: 'ADDN', click: 1, dk: 'ADDN' });
    const vs = (x, ys, ln) => { for (let i = 1; i < ys.length; i++) W(M, [x, ys[i - 1]], [x, ys[i]], ln); };
    vs(770, [230, 260, 360, 480, 600, 720], '7a'); vs(820, [230, 310, 410, 530, 650, 760], '8a');
    M.deco += tx(762, 250, '7a', 'tiny', 'end') + tx(828, 300, '8a');
    const RX = 1760;
    const coilRow = (y, x0, ln, mx, coils) => {
      W(M, [x0, y], [900, y], ln);
      Cp(M, 'mx', mx[0], [900, y], [960, y], { ln, rel: mx[1], nc: mx[2], lab: mx[3], dk: mx[4] });
      let x = 960;
      coils.forEach(([id, rel, kr, lab, dk], i) => { const xa = 1150 + i * 170; W(M, [x, y], [xa, y], ln); Cp(M, 'coil', id, [xa, y], [xa + 80, y], Object.assign({ ln, rel, lab, dk }, kr ? { kr } : {})); x = xa + 80; });
      W(M, [x, y], [RX, y], '100b3');
    };
    coilRow(260, 770, '7a', ['MCBxA', 'MCB', 'b', 'MCB', 'MCBx'], [['ADCg_AC', 'ADCg', 'O', 'ADCg(AC)', 'ADCgA']]);
    coilRow(310, 820, '8a', ['MCBxD', 'MCB', 'b', 'MCB', 'MCBx'], [['ADCg_DC', 'ADCg', 'C', 'ADCg(DC)', 'ADCgD']]);
    coilRow(360, 770, '7a', ['ADCgxA', 'ADCg', 'b', 'ADCg', 'ADCgx'], [['ADAR1', 'ADAR', null, 'ADAR1', 'ADAR'], ['ADAR2', 'ADAR', null, 'ADAR2', 'ADAR']]);
    coilRow(410, 820, '8a', ['ADCgxD', 'ADCg', 'a', 'ADCg', 'ADCgx'], [['ADDR1', 'ADDR', null, 'ADDR1', 'ADDR'], ['ADDR2', 'ADDR', null, 'ADDR2', 'ADDR']]);
    // 접점 줄 만들기: [[id, rel, nc, lab, dk, opts], ...] 를 x0부터 차례로 (접점 60 + 간격 gap)
    const chain = (y, x0, ln, list, gap = 30) => { let x = x0; list.forEach(([id, rel, nc, lab, dk, o], i) => { if (i) { W(M, [x, y], [x + gap, y], ln); x += gap; } Cp(M, o && o.mx ? 'mx' : 'c', id, [x, y], [x + 60, y], Object.assign({ ln, rel, nc, lab, dk }, o || {})); x += 60; }); return x; };
    // MCBR1: 7a → MCBN1(a) → ADAR1(a) → ACVRTR(a) → DCVRTR(b) ┐ / 8a → MCBN2(a) → ADDR1(a) → ACVRTR(b) → DCVRTR(a) ┘ → PanPS1 → PanPS2 → UCORR(b) → MTAR(b) → MCBR1
    W(M, [770, 480], [870, 480], '7a');
    let x = chain(480, 870, '7a', [['MCBN1c', 'MCBN1', 'a', 'MCBN1', 'MCBN1c'], ['ADAR1a5', 'ADAR', 'a', 'ADAR1', 'ADARc'], ['ACVRTRa5', 'ACVRTR', 'a', 'ACVRTR', 'ACVRTRa52'], ['DCVRTRb5', 'DCVRTR', 'b', 'DCVRTR', 'DCVRTRb52']]);
    W(M, [x, 480], [1270, 480], '7a');
    W(M, [820, 530], [870, 530], '8a');
    x = chain(530, 870, '8a', [['MCBN2c', 'MCBN2', 'a', 'MCBN2', 'MCBN2c'], ['ADDR1a6', 'ADDR', 'a', 'ADDR1', 'ADDRc'], ['ACVRTRb6', 'ACVRTR', 'b', 'ACVRTR', 'ACVRTRb52'], ['DCVRTRa6', 'DCVRTR', 'a', 'DCVRTR', 'DCVRTRa52']]);
    W(M, [x, 530], [1270, 530], '8a'); W(M, [1270, 530], [1270, 480], 'r1');
    W(M, [1270, 480], [1290, 480], 'r1');
    x = chain(480, 1290, 'r1', [['PanPS1c', 'PanPS1', 'a', 'PanPS1', 'PanPSc', { click: 'PanPS1' }], ['PanPS2c', 'PanPS2', 'a', 'PanPS2', 'PanPSc', { click: 'PanPS2' }], ['UCORRb', 'UCORR', 'b', 'UCORR', 'UCORRb', { click: 'UCORR' }], ['MTARb', 'MTAR', 'b', 'MTAR', 'MTARb', { click: 'MTAR' }]], 20);
    W(M, [x, 480], [1650, 480], 'r1');
    Cp(M, 'coil', 'MCBR1', [1650, 480], [1730, 480], { ln: 'r1', rel: 'MCBR1', lab: 'MCBR1', dk: 'MCBR1k' });
    W(M, [1730, 480], [RX, 480], '100b2');
    // MCBR2: 7a → ADAR1(a) / 8a → ADDR1(a) → MCBR2 → MCB(투입) ∥ MCBR2(a) → 접지
    W(M, [770, 600], [900, 600], '7a'); chain(600, 900, '7a', [['ADAR1a7', 'ADAR', 'a', 'ADAR1', 'ADARc']]); W(M, [960, 600], [1000, 600], '7a');
    W(M, [820, 650], [900, 650], '8a'); chain(650, 900, '8a', [['ADDR1a8', 'ADDR', 'a', 'ADDR1', 'ADDRc']]); W(M, [960, 650], [1000, 650], '8a'); W(M, [1000, 650], [1000, 600], 'r2');
    W(M, [1000, 600], [1250, 600], 'r2');
    Cp(M, 'coil', 'MCBR2', [1250, 600], [1330, 600], { ln: 'r2', rel: 'MCBR2', lab: 'MCBR2', dk: 'MCBR2k' });
    W(M, [1330, 600], [1420, 600], 'r2'); W(M, [1420, 600], [1520, 600], 'r2');
    Cp(M, 'mx', 'MCBa7', [1520, 600], [1580, 600], { ln: 'r2', rel: 'MCB', nc: 'a', lab: 'MCB', dk: 'MCBa52' });
    W(M, [1580, 600], [RX, 600], '100b3');
    W(M, [1420, 600], [1420, 650], 'r2'); W(M, [1420, 650], [1520, 650], 'r2');
    Cp(M, 'c', 'MCBR2a', [1520, 650], [1580, 650], { ln: 'r2', rel: 'MCBR2', nc: 'a', lab: 'MCBR2', dk: 'MCBR2c52', lp: [0, 30, 'middle'] });
    W(M, [1580, 650], [RX, 650], '100b3');
    // MCB-C: 7a → ADCg(AC) / 8a → ADCg(DC) → M차 [L1(C) → MCBOR(a) ∥ COR2 → SqR2(b) → K] → L1(C) → MCBOR(a) ∥ COR2 → SqR2(b) → K → MCBR1(a) → MCBR2(b) → MCBR2(b) → MCB-C
    W(M, [770, 720], [840, 720], '7a'); Cp(M, 'mx', 'ADCgxC1', [840, 720], [900, 720], { ln: '7a', rel: 'ADCg', nc: 'b', lab: 'ADCg', dk: 'ADCgx' }); W(M, [900, 720], [940, 720], 'mc');
    W(M, [820, 760], [840, 760], '8a'); Cp(M, 'mx', 'ADCgxC2', [840, 760], [900, 760], { ln: '8a', rel: 'ADCg', nc: 'a', lab: 'ADCg', dk: 'ADCgx', lp: [0, 36, 'middle'] }); W(M, [900, 760], [940, 760], 'mc');
    W(M, [940, 720], [940, 760], 'mc'); W(M, [940, 760], [940, 1060], 'mc');
    W(M, [940, 1060], [714, 1060], 'mc'); Cp(M, 'jp', null, [714, 1060], [686, 1060], { ln: 'mc' }); W(M, [686, 1060], [640, 1060], 'mc');
    Cp(M, 'mx', 'L1CM', [640, 1060], [580, 1060], { ln: 'mc', rel: 'L1M', nc: 'b', lab: 'L1(C)', dk: 'L1C' });
    W(M, [580, 1060], [560, 1060], 'mc');
    Cp(M, 'c', 'MCBORaM', [560, 1060], [500, 1060], { ln: 'mc', rel: 'MCBORm', nc: 'a', lab: 'MCBOR', dk: 'MCBORa', click: 'MCBORm' });
    W(M, [560, 1060], [560, 1105], 'mc'); Cp(M, 'c', 'COR2aM', [560, 1105], [500, 1105], { ln: 'mc', rel: 'COR2m', nc: 'a', lab: 'COR2', dk: 'COR2a', click: 'COR2m', lp: [0, 30, 'middle'] }); W(M, [500, 1105], [500, 1060], 'mc');
    W(M, [500, 1060], [480, 1060], 'mc');
    Cp(M, 'c', 'SqR2bM', [480, 1060], [420, 1060], { ln: 'mc', rel: 'SqR2', nc: 'b', lab: 'SqR2', dk: 'SqR2b', click: 'SqR2' });
    W(M, [420, 1060], [400, 1060], 'mc');
    Cp(M, 'mx', 'KxM', [400, 1060], [340, 1060], { ln: 'mc', rel: 'Km', nc: 'b', lab: 'K', dk: 'Kx' });
    W(M, [340, 1060], [200, 1060], 'mc'); W(M, [200, 1060], [200, 1150], 'mc');
    W(M, [200, 1150], [686, 1150], 'mc'); Cp(M, 'jp', null, [686, 1150], [714, 1150], { ln: 'mc' }); W(M, [714, 1150], [1000, 1150], 'mc'); W(M, [1000, 1150], [1000, 800], 'mc');
    M.deco += `<rect x="180" y="1015" width="480" height="160" style="fill:none;stroke:#8a939b;stroke-width:1;stroke-dasharray:3 4"/>` + tx(190, 1168, 'M차', 'tiny dim');
    W(M, [1000, 800], [1030, 800], 'mc');
    Cp(M, 'mx', 'L1Cx', [1030, 800], [1090, 800], { ln: 'mc', rel: 'L1', nc: 'b', lab: 'L1(C)', dk: 'L1C' });
    W(M, [1090, 800], [1105, 800], 'mc');
    Cp(M, 'c', 'MCBORa', [1105, 800], [1165, 800], { ln: 'mc', rel: 'MCBOR', nc: 'a', lab: 'MCBOR', dk: 'MCBORa', click: 'MCBOR' });
    W(M, [1165, 800], [1180, 800], 'mc');
    W(M, [1105, 800], [1105, 845], 'mc'); Cp(M, 'c', 'COR2a', [1105, 845], [1165, 845], { ln: 'mc', rel: 'COR2', nc: 'a', lab: 'COR2', dk: 'COR2a', click: 'COR2', lp: [0, 30, 'middle'] }); W(M, [1165, 845], [1180, 845], 'mc'); W(M, [1180, 845], [1180, 800], 'mc');
    x = chain(800, 1210, 'mc', [['SqR2b', 'SqR2', 'b', 'SqR2', 'SqR2b', { click: 'SqR2' }], ['Kx', 'K', 'b', 'K', 'Kx', { mx: 1 }], ['MCBR1a9', 'MCBR1', 'a', 'MCBR1', 'MCBR1c']], 20);
    W(M, [1180, 800], [1210, 800], 'mc');
    W(M, [x, 800], [1500, 800], 'mc'); W(M, [1500, 800], [1500, 880], 'mc'); W(M, [1500, 880], [1515, 880], 'mc');
    x = chain(880, 1515, 'mc', [['MCBR2b1', 'MCBR2', 'b', 'MCBR2', 'MCBR2c52'], ['MCBR2b2', 'MCBR2', 'b', 'MCBR2', 'MCBR2c52']], 15);
    W(M, [x, 880], [1665, 880], 'mc');
    Cp(M, 'coil', 'MCBC', [1665, 880], [1745, 880], { ln: 'mc', rel: 'MCB', kr: 'C', lab: 'MCB-C', dk: 'MCBC' });
    W(M, [1745, 880], [RX, 880], '100b3');
    vs(RX, [260, 310, 360, 410, 480, 600, 650, 880, 930], '100b3'); GND(M, [RX, 930]);
    M.deco += tx(RX + 8, 300, '100b3') + tx(RX - 30, 470, '100b2', 'tiny', 'middle');
    // ---- M′ 차단 회로 (그림 2-64) ----
    Cp(M, 'nfb', 'MCBN2', [1880, 70], [1880, 200], { at: 150, ln: '9m', lab: 'MCBN2', click: 1, dk: 'MCBN2N', rot: 1 });
    Cp(M, 'nfb', 'MCBN1', [1940, 70], [1940, 200], { at: 150, ln: '9', lab: 'MCBN1', click: 1, dk: 'MCBN1', rot: 1 });
    W(M, [820, 230], [1840, 230], '8a'); vs(1840, [230, 800], '8a');
    vs(1880, [200, 700], '9m'); vs(1940, [200, 280, 900, 1000], '9');
    M.deco += tx(1846, 222, '8a') + tx(1886, 230, '9m') + tx(1946, 230, '9');
    // 9 → DCVRTR(b) → A → ArrOCR(a) ─────────┐
    //                 A → ADCg(AC) → B → MCBR1(b) ┤
    //                     B → ACOCR(a) → MCBTR(b) ┤ T → Dd → MCB-T → MCB(투입) ∥ MCB(투입) → 접지
    //                     B → MCBOR(b) → COR2(b)  ┤
    //                     B → M차 COR2(b) → MCBOR(b) ┘
    W(M, [1940, 280], [1990, 280], '9'); chain(280, 1990, '9', [['DCVRTRbT', 'DCVRTR', 'b', 'DCVRTR', 'DCVRTRb52']]); W(M, [2050, 280], [2100, 280], 't');
    W(M, [2100, 280], [2300, 280], 't'); chain(280, 2300, 't', [['ArrOCRa', 'ArrOCR', 'a', 'ArrOCR', 'ArrOCRa', { click: 'ArrOCR' }]]); W(M, [2360, 280], [2540, 280], 't');
    W(M, [2100, 280], [2100, 330], 't'); W(M, [2100, 330], [2130, 330], 't');
    Cp(M, 'mx', 'ADCgxT', [2130, 330], [2190, 330], { ln: 't', rel: 'ADCg', nc: 'b', lab: 'ADCg', dk: 'ADCgx' }); W(M, [2190, 330], [2230, 330], 't');
    W(M, [2230, 330], [2360, 330], 't'); chain(330, 2360, 't', [['MCBR1bT', 'MCBR1', 'b', 'MCBR1', 'MCBR1c']]); W(M, [2420, 330], [2540, 330], 't');
    W(M, [2230, 330], [2230, 385], 't'); W(M, [2230, 385], [2290, 385], 't');
    x = chain(385, 2290, 't', [['ACOCRa', 'ACOCR', 'a', 'ACOCR', 'ACOCRa', { click: 'ACOCR' }], ['MCBTRb', 'MCBTR', 'b', 'MCBTR', 'MCBTRb']], 50); W(M, [x, 385], [2540, 385], 't');
    W(M, [2230, 385], [2230, 440], 't'); W(M, [2230, 440], [2290, 440], 't');
    x = chain(440, 2290, 't', [['MCBORb', 'MCBOR', 'b', 'MCBOR', 'MCBORb', { click: 'MCBOR' }], ['COR2b', 'COR2', 'b', 'COR2', 'COR2b', { click: 'COR2' }]], 50); W(M, [x, 440], [2540, 440], 't');
    W(M, [2230, 440], [2230, 505], 't'); W(M, [2230, 505], [2290, 505], 't');
    x = chain(505, 2290, 't', [['COR2bM', 'COR2m', 'b', 'COR2', 'COR2b', { click: 'COR2m' }], ['MCBORbM', 'MCBORm', 'b', 'MCBOR', 'MCBORb', { click: 'MCBORm' }]], 50); W(M, [x, 505], [2540, 505], 't');
    M.deco += `<rect x="2270" y="470" width="210" height="58" style="fill:none;stroke:#8a939b;stroke-width:1;stroke-dasharray:3 4"/>` + tx(2276, 524, 'M차', 'tiny dim');
    vs(2540, [280, 330, 385, 440, 505, 580], 't');
    Cp(M, 'd', 'DdT1', [2540, 580], [2600, 580], { ln: 't', lab: 'Dd', dk: 'Dd' }); W(M, [2600, 580], [2640, 580], 'mt');
    Cp(M, 'coil', 'MCBT', [2640, 580], [2720, 580], { ln: 'mt', rel: 'MCB', kr: 'O', lab: 'MCB-T', dk: 'MCBT' });
    W(M, [2720, 580], [2750, 580], 'mt');
    Cp(M, 'mx', 'MCBaT1', [2750, 580], [2810, 580], { ln: 'mt', rel: 'MCB', nc: 'a', lab: 'MCB', dk: 'MCBa52', lp: [0, 36, 'middle'] });
    W(M, [2750, 580], [2750, 530], 'mt'); Cp(M, 'mx', 'MCBaT2', [2750, 530], [2810, 530], { ln: 'mt', rel: 'MCB', nc: 'a', lab: 'MCB', dk: 'MCBa52' }); W(M, [2810, 530], [2840, 530], 'mt'); W(M, [2840, 530], [2840, 580], 'mt');
    W(M, [2810, 580], [2840, 580], 'mt'); W(M, [2840, 580], [2840, 630], '100'); GND(M, [2840, 630]);
    // 직류: 9m → ADCg(DC) → M차 L1(C) → L1(C) → MCBR1(b) → Dd → MCB-T
    W(M, [1880, 700], [1990, 700], '9m');
    Cp(M, 'mx', 'ADCgxT2', [1990, 700], [2050, 700], { ln: '9m', rel: 'ADCg', nc: 'a', lab: 'ADCg', dk: 'ADCgx' }); W(M, [2050, 700], [2120, 700], 'td');
    Cp(M, 'mx', 'L1CMT', [2120, 700], [2180, 700], { ln: 'td', rel: 'L1M', nc: 'b', lab: 'L1(C)', dk: 'L1C' }); W(M, [2180, 700], [2260, 700], 'td');
    Cp(M, 'mx', 'L1CT', [2260, 700], [2320, 700], { ln: 'td', rel: 'L1', nc: 'b', lab: 'L1(C)', dk: 'L1C' }); W(M, [2320, 700], [2400, 700], 'td');
    chain(700, 2400, 'td', [['MCBR1bT2', 'MCBR1', 'b', 'MCBR1', 'MCBR1c']]); W(M, [2460, 700], [2540, 700], 'td');
    Cp(M, 'd', 'DdT2', [2540, 700], [2600, 700], { ln: 'td', lab: 'Dd', dk: 'Dd' }); W(M, [2600, 700], [2640, 700], 'mt'); W(M, [2640, 700], [2640, 580], 'mt');
    M.deco += `<rect x="2100" y="668" width="100" height="60" style="fill:none;stroke:#8a939b;stroke-width:1;stroke-dasharray:3 4"/>` + tx(2106, 724, 'M차', 'tiny dim');
    // L1R: 8a → ADDR1(a) → MCBR1(a) → MCBR2(a) → COR1(b) → L1R (M′) / M차 COR1(b) → L1R
    W(M, [1840, 800], [1990, 800], '8a');
    x = chain(800, 1990, '8a', [['ADDR1aL', 'ADDR', 'a', 'ADDR1', 'ADDRc'], ['MCBR1aL', 'MCBR1', 'a', 'MCBR1', 'MCBR1c'], ['MCBR2aL', 'MCBR2', 'a', 'MCBR2', 'MCBR2c52']], 50);
    W(M, [x, 800], [2300, 800], 'l1'); W(M, [2300, 800], [2340, 800], 'l1');
    chain(800, 2340, 'l1', [['COR1b', 'COR1', 'b', 'COR1', 'COR1b', { click: 'COR1' }]]); W(M, [2400, 800], [2440, 800], 'l1');
    Cp(M, 'coil', 'L1R', [2440, 800], [2520, 800], { ln: 'l1', rel: 'L1', lab: 'L1R', dk: 'L1R' }); W(M, [2520, 800], [2580, 800], '100');
    W(M, [2300, 800], [2300, 860], 'l1'); W(M, [2300, 860], [2340, 860], 'l1');
    chain(860, 2340, 'l1', [['COR1bM', 'COR1m', 'b', 'COR1', 'COR1b', { click: 'COR1m' }]]); W(M, [2400, 860], [2440, 860], 'l1');
    Cp(M, 'coil', 'L1RM', [2440, 860], [2520, 860], { ln: 'l1', rel: 'L1M', lab: 'L1R', dk: 'L1R', lp: [0, 30, 'middle'] }); W(M, [2520, 860], [2580, 860], '100');
    W(M, [2580, 800], [2580, 860], '100'); W(M, [2580, 860], [2580, 890], '100'); GND(M, [2580, 890]);
    M.deco += `<rect x="2325" y="835" width="215" height="58" style="fill:none;stroke:#8a939b;stroke-width:1;stroke-dasharray:3 4"/>` + tx(2546, 880, 'M차', 'tiny dim');
    // MCBTR: 9 → ACVR(b) → ADAR1(a) ┐ P → MCBTR ∥ (Re – C) → 접지
    //        9 → MCB(차단)        ┘
    W(M, [1940, 900], [1990, 900], '9');
    x = chain(900, 1990, '9', [['ACVRbT', 'ACVR', 'b', 'ACVR', 'ACVRb52'], ['ADAR1aT', 'ADAR', 'a', 'ADAR1', 'ADARc']], 50);
    W(M, [x, 900], [2220, 900], 'tr'); W(M, [2220, 900], [2300, 900], 'tr');
    Cp(M, 'coil', 'MCBTRk', [2300, 900], [2380, 900], { ln: 'tr', rel: 'MCBTR', lab: 'MCBTR', dk: 'MCBTR' }); W(M, [2380, 900], [2480, 900], '100');
    W(M, [2220, 900], [2220, 950], 'tr'); W(M, [2220, 950], [2270, 950], 'tr');
    Cp(M, 'res', 'ReT', [2270, 950], [2330, 950], { ln: 'tr', lab: 'Re', dk: 'Re52', lp: [0, 26, 'middle'] }); W(M, [2330, 950], [2380, 950], 'tr');
    Cp(M, 'cap', 'CT', [2380, 950], [2420, 950], { ln: 'tr', lab: 'C', dk: 'C52', lp: [0, 30, 'middle'] }); W(M, [2420, 950], [2480, 950], '100');
    W(M, [1940, 1000], [1990, 1000], '9');
    Cp(M, 'mx', 'MCBbT', [1990, 1000], [2050, 1000], { ln: '9', rel: 'MCB', nc: 'b', lab: 'MCB', dk: 'MCBx' }); W(M, [2050, 1000], [2220, 1000], 'tr'); W(M, [2220, 1000], [2220, 950], 'tr');
    vs(2480, [900, 950, 1000], '100'); GND(M, [2480, 1000]);
    LNALL(M);
    NM(M, [['1270,530', '1270,480', 'MCBR1 회로 (7a · 8a 합류)'], ['1000,650', '1000,600', 'MCBR2 회로 (7a · 8a 합류)']]);
    M.E.forEach(e => { if (e.k !== 'w' || e.nm) return; e.nm = { r1: 'MCBR1 회로', r2: 'MCBR2 회로', mc: 'MCB-C 회로', t: '교류 MCB-T 회로 (9선 쪽)', td: '직류 MCB-T 회로 (9m선 쪽)', mt: 'MCB-T 코일 회로', l1: 'L1R 회로', tr: 'MCBTR 회로', g: '접지' }[e.ln]; });
  },
  meter(s) {
    const g = (k, on, off) => s.R[k].on ? `<tspan style="fill:${GRN}">${on || '여자'}</tspan>` : `<tspan style="fill:#8a939b">${off || '무여자'}</tspan>`;
    const lit = id => { const e = s.M.E.find(x => x.id === id); return e && s.cur.has(e); };
    const sec = s.cat === false ? `<tspan style="fill:${RED}">전차선 단전</tspan>` : s.sect === 'AC' ? 'AC 25,000V 구간' : 'DC 1,500V 구간';
    return `${sec} · ADS ${s.st.ADS} · MCBHR ${g('MCBHR', 'Set', 'Reset')} · MCBR1 ${g('MCBR1')} · MCBR2 ${g('MCBR2')} · MCB-C ${lit('MCBC') ? `<tspan style="fill:${YEL}">여자</tspan>` : '무여자'} · MCB-T ${lit('MCBT') ? `<tspan style="fill:${RED}">여자</tspan>` : '무여자'} · <tspan style="font-weight:700">MCB ${s.R.MCB.on ? `<tspan style="fill:${GRN}">투입</tspan>` : '<tspan style="fill:#ff8a5a">차단</tspan>'}${s.R.MCB.pend ? ' (동작 중)' : ''}</tspan>${s.sect === 'DC' ? ' · L1 ' + g('L1', '투입', '차단') : ''} · MCBTR ${g('MCBTR')}`;
  },
};

/* =========================================================
   그림 2-58 MCB-C 회로 + 그림 2-59 · 2-62 · 2-65 MCB 조작 기구 (투입 · 유지 · 차단)
   기구 좌표는 window.MCBG 하나로 2D 그림과 3D(view3d 'mcb3d')가 같이 씀
   ========================================================= */
window.MCBG = (() => {
  const Om = [900, 470], rad = d => d * Math.PI / 180;
  const rot = (pt, deg, pv) => { const a = rad(deg), c = Math.cos(a), s = Math.sin(a), x = pt[0] - pv[0], y = pt[1] - pv[1]; return [pv[0] + x * c - y * s, pv[1] + x * s + y * c]; };
  const P = { Om, Q: [970, 510], Pr: [890, 550], Sp: [960, 410], Ax: [850, 420], R0: [800, 640], SUP: [735, 760], L66: [1000, 720], HOOK: [1120, 820], TRIP: [1350, 850], AUX: [630, 395], ANC: [1250, 390] };
  const pose = (p, c, t) => {
    const am = -25 * p, r = pt => rot(pt, am, Om);
    const Q = r(P.Q), Pr = r(P.Pr), Sp = r(P.Sp), Ax = r(P.Ax);
    return { am, Q, Pr, Sp, Ax, R: [800 - 21 * p, 640 - 90 * p], dx: Pr[0] - P.Pr[0], cy: -90 * c, sup: -14 * t, l66: -15 * t, hook: -20 * t, trip: -22 * t, plg: 30 * t, aux: -35 + 70 * p };
  };
  // 3D가 사이트 상태 없이 열렸을 때 보여 줄 한 바퀴 (투입 → 유지 → Trip → 차단)
  const demo = T => {
    const u = T % 10; let p = 0, c = 0, t = 0, pr = 0, ci = 0, ti = 0;
    if (u < 2.5) { ci = 1; pr = Math.min(5, u * 3); c = Math.min(1, Math.max(0, (pr - 1) / 3)); p = c; }
    else if (u < 3.2) { ci = 1; pr = 5; c = 1; p = 1; }
    else if (u < 5.2) { pr = Math.max(0, 5 - (u - 3.2) * 3); c = Math.min(1, Math.max(0, (pr - 1) / 3)); p = 1; }
    else if (u < 5.6) { ti = 1; p = 1; t = (u - 5.2) / 0.4; }
    else if (u < 6.0) { ti = 1; t = 1; p = 1 - (u - 5.6) / 0.4; }
    else if (u < 6.8) { t = 1 - (u - 6.0) / 0.8; }
    return { p, c, t, pr, ci, ti };
  };
  return { P, rot, pose, demo };
})();
const MK_STATE = s => s.mk;
function mk58Step(s, dt) {
  const k = s.mk; if (!k) return;
  const eC = s.M.E.find(e => e.id === 'MCBC'), eT = s.M.E.find(e => e.id === 'MCBT');
  k.ci = !!(eC && s.cur.has(eC)); k.ti = !!(eT && s.cur.has(eT));
  k.v += ((k.ci ? 1 : 0) - k.v) * Math.min(1, dt * 6);
  // 공급 · 배기: 여자면 5㎏/㎠까지, 무여자면 배기로 빠짐
  k.pr += k.ci ? (5 - k.pr) * Math.min(1, dt * 0.9) : -k.pr * Math.min(1, dt * 1.0);
  const cT = Math.max(0, Math.min(1, (k.pr - 1) / 3));
  k.c += Math.sign(cT - k.c) * Math.min(Math.abs(cT - k.c), dt * 0.6);
  if (!k.latch) {
    if (k.p > k.c) k.p = Math.max(k.c, k.p - dt * (k.snap ? 3 : 0.6)); else k.p = k.c;
    if (k.p >= 0.999 && !k.ti) { k.p = 1; k.latch = true; k.snap = false; s.R.MCB.on = true; logEv(s, 'MCB 투입 완료 — 롤러가 패드 플레이트 · 서포팅 레버 사이에 고정, 보조 스위치 a접점'); update(s); }
  }
  k.t += k.ti ? Math.min(1 - k.t, dt * 1.4) : -Math.min(k.t, dt * 0.8);
  if (k.latch && k.t >= 0.85) { k.latch = false; k.snap = true; logEv(s, 'Hook · 66 · 서포팅 레버 반시계 회전 → 롤러가 아래로 → 신속 차단 스프링이 주 레버를 시계 방향으로'); }
  if (!k.latch && s.R.MCB.on && k.p < 0.5) { s.R.MCB.on = false; logEv(s, 'MCB 차단 — 가동 전극 개방, 보조 스위치 a접점 열림 → Trip 코일 무여자'); update(s); }
  if (k.snap && k.p <= k.c + 0.001 && k.t <= 0) k.snap = false;
  // MCBR2: MCB 투입 보조 접점으로 여자 → 자기 유지 (그림 2-60)
  if (s.R.MCB.on && !s.R.MCBR2.on && !k.r2t) k.r2t = s.T + 0.6;
  if (k.r2t && s.T >= k.r2t) { k.r2t = 0; if (s.R.MCB.on && s.R.MCBR1.on) { s.R.MCBR2.on = true; logEv(s, 'MCBR2 여자 (MCB 투입 보조 접점) → 자기 유지 → MCBR2(b) 열림 → MCB-C 무여자'); update(s); } }
}
function mk58Paint(s) {
  const k = s.mk, rt = s.root; if (!k || !rt) return;
  const G = window.MCBG, P = G.P, q = G.pose(k.p, k.c, k.t), $ = id => rt.querySelector('#' + id);
  const at = (id, a, v) => { const el = $(id); if (el) el.setAttribute(a, v); };
  const f = n => n.toFixed(1);
  at('mkMain', 'transform', `rotate(${f(q.am)} ${P.Om[0]} ${P.Om[1]})`);
  at('mkRod', 'transform', `translate(${f(q.dx)} 0)`);
  at('mkPis', 'transform', `translate(0 ${f(q.cy)})`);
  at('mkSup', 'transform', `rotate(${f(q.sup)} ${P.SUP[0]} ${P.SUP[1]})`);
  at('mk66', 'transform', `rotate(${f(q.l66)} ${P.L66[0]} ${P.L66[1]})`);
  at('mkHook', 'transform', `rotate(${f(q.hook)} ${P.HOOK[0]} ${P.HOOK[1]})`);
  at('mkTrip', 'transform', `rotate(${f(q.trip)} ${P.TRIP[0]} ${P.TRIP[1]})`);
  at('mkPlg', 'transform', `translate(${f(q.plg)} 0)`);
  at('mkAux', 'transform', `rotate(${f(q.aux)} ${P.AUX[0]} ${P.AUX[1]})`);
  at('mkVal', 'transform', `translate(0 ${f(-26 * k.v)})`);
  at('mkRol', 'cx', f(q.R[0])); at('mkRol', 'cy', f(q.R[1]));
  at('mkL70', 'd', `M${f(q.R[0])} ${f(q.R[1])} L${f((q.R[0] + q.Q[0]) / 2 + 6)} ${f((q.R[1] + q.Q[1]) / 2 + 10)} L${f(q.Q[0])} ${f(q.Q[1])}`);
  // 신속 차단 스프링 (주 레버 ↔ 고정점)
  const zig = (a, b, n, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; let d = `M${f(a[0])} ${f(a[1])}`; for (let i = 1; i < n; i++) { const t = i / n, s2 = i % 2 ? w : -w; d += ` L${f(a[0] + dx * t - uy * s2)} ${f(a[1] + dy * t + ux * s2)}`; } return d + ` L${f(b[0])} ${f(b[1])}`; };
  at('mkSpr', 'd', zig(q.Sp, P.ANC, 22, 13));
  // 실린더 안 스프링 (피스톤 위 ~ 실린더 덮개)
  const py = 905 + q.cy; at('mkCsp', 'd', zig([800, py - 2], [800, 800], 12, 26));
  at('mkAir', 'y', f(py + 14)); at('mkAir', 'height', f(Math.max(0, 950 - py - 14)));
  const op = Math.min(1, k.pr / 5);
  ['mkAir', 'mkPipeY'].forEach(id => at(id, 'opacity', (0.15 + 0.85 * op).toFixed(2)));
  at('mkAir', 'style', `fill:#ffd84a;display:${k.pr > 0.05 ? '' : 'none'}`); at('mkPipeY', 'style', `fill:none;stroke:#ffd84a;stroke-width:10;display:${k.pr > 0.05 ? '' : 'none'}`);
  const fl = $('mkFlow'); if (fl) { const mv = k.ci && k.pr < 4.9 ? 1 : !k.ci && k.pr > 0.08 ? -1 : 0; k.fo = (k.fo || 0) - mv * 2.2; fl.style.strokeDashoffset = k.fo.toFixed(1); fl.style.display = mv ? '' : 'none'; }
  const ex = $('mkExh'); if (ex) ex.style.display = !k.ci && k.pr > 0.08 ? '' : 'none';
  const sp = $('mkSupA'); if (sp) sp.style.display = k.ci ? '' : 'none';
  const pt = $('mkPr'); if (pt) pt.textContent = `제어 실린더 ${k.pr.toFixed(1)}㎏/㎠`;
  const lk = (id, a, b, dash) => at(id, 'd', `M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}`);
  lk('mkLk1', G.rot([958, 650], q.l66, P.L66), G.rot([772, 630], q.sup, P.SUP));
  lk('mkLk2', G.rot([1168, 846], q.hook, P.HOOK), G.rot([1340, 800], q.trip, P.TRIP));
  lk('mkLk3', q.Ax, G.rot([690, 395], q.aux, P.AUX));
  const cc = $('mkCoilC'); if (cc) cc.style.fill = k.ci ? 'rgba(255,207,90,.45)' : 'rgba(255,255,255,.04)';
  const tc = $('mkCoilT'); if (tc) tc.style.fill = k.ti ? 'rgba(255,77,77,.5)' : 'rgba(255,255,255,.04)';
  const gap = Math.max(0, 1516 - (1480 + q.dx) - 4);
  const stx = $('mkSt'); if (stx) { const txt = k.ti && k.latch ? 'Trip 코일 여자 — 레버 회전 중' : !k.latch && k.p > 0.02 && k.snap ? '차단 중 — 신속 차단 스프링' : k.latch && k.ci ? '투입 완료 (MCB-C 여자 중)' : k.latch ? '투입 상태 유지' : k.p > 0.02 ? '투입 중 — 피스톤 상승' : 'MCB 차단'; stx.textContent = txt; stx.style.fill = k.ti ? RED : k.latch ? GRN : k.p > 0.02 ? YEL : '#ff8a5a'; }
  const gt = $('mkGap'); if (gt) gt.textContent = gap < 0.5 ? '접촉 (투입)' : `틈 ${(gap / 3.6).toFixed(0)}㎜ (그림 비율)`;
  const ax = $('mkAuxT'); if (ax) ax.textContent = k.p > 0.9 ? 'a접점 닫힘' : k.p < 0.1 ? 'b접점 닫힘' : 'a · b 모두 열림';
  if (window.__S) window.__S.mcbM = { p: k.p, c: k.c, t: k.t, pr: k.pr, ci: k.ci ? 1 : 0, ti: k.ti ? 1 : 0, v: k.v, wall: performance.now() / 1000 };
}
function mk58Svg() {
  const G = window.MCBG, P = G.P, BR = 'fill:#5a4418;stroke:#d8b25a;stroke-width:2', BR2 = 'fill:#3e2f10;stroke:#d8b25a;stroke-width:1.6', GR = 'fill:#20252a;stroke:#8a939b;stroke-width:2', LB = (x, y, t, a = 'middle', c = '#d6e4f0') => `<text x="${x}" y="${y}" class="tiny" style="fill:${c};font-size:15px" text-anchor="${a}">${t}</text>`;
  const pin = (x, y) => `<circle cx="${x}" cy="${y}" r="6" style="fill:#0b0d0f;stroke:#d8b25a;stroke-width:1.6"/>`;
  const rel = (pts, o) => pts.map(([x, y]) => `${o[0] + x},${o[1] + y}`).join(' ');
  let h = '<g id="mkAll" style="pointer-events:none">';
  // 전자밸브 MCB-C
  h += `<rect x="90" y="430" width="240" height="210" rx="6" style="${GR}"/><rect id="mkCoilC" x="112" y="458" width="190" height="160" style="stroke:#b08cff;stroke-width:1.4"/><path d="M112 458 L207 618 M207 458 L112 618 M207 458 L302 618 M302 458 L207 618" style="stroke:#b08cff;stroke-width:1;opacity:.6"/><rect x="140" y="440" width="140" height="10" style="fill:#d6e4f0"/>`;
  h += `<rect x="330" y="470" width="140" height="170" style="${GR}"/><g id="mkVal"><rect x="385" y="520" width="30" height="60" style="fill:#8a939b"/><rect x="372" y="580" width="56" height="12" style="fill:#c9d1d9"/></g>`;
  h += `<path d="M400 470 V410" style="stroke:#8a939b;stroke-width:12;fill:none"/><path id="mkExh" d="M400 455 V400 M392 412 L400 398 L408 412" style="stroke:#ffd84a;stroke-width:2.5;fill:none;display:none"/>` + LB(400, 392, '배기');
  h += `<path d="M440 640 V700 H170" style="stroke:#8a939b;stroke-width:12;fill:none"/><path d="M440 640 V700 H170" style="stroke:#ffd84a;stroke-width:6;fill:none;opacity:.9"/><path id="mkSupA" d="M200 700 H430 V650" style="stroke:#fff3b0;stroke-width:2.2;fill:none;stroke-dasharray:6 8;display:none"/>` + LB(175, 724, '제어 공기 공급 5㎏/㎠', 'start', '#ffd84a');
  h += LB(210, 425, 'MCB-C (투입 전자밸브)', 'middle', '#ffcf5a');
  // 공기관 → 제어 실린더
  const pipe = 'M470 600 H620 V975 H800 V950';
  h += `<path d="${pipe}" style="stroke:#8a939b;stroke-width:16;fill:none"/><path id="mkPipeY" d="${pipe}" style="fill:none;stroke:#ffd84a;stroke-width:10;display:none"/><path id="mkFlow" d="${pipe}" style="fill:none;stroke:#fff6c8;stroke-width:3;stroke-dasharray:6 12;display:none"/>` + LB(640, 640, '제어공기', 'start', '#ffd84a');
  h += `<rect x="745" y="790" width="110" height="162" style="${GR}"/><rect id="mkAir" x="749" y="919" width="102" height="31" style="fill:#ffd84a;display:none"/><path id="mkCsp" d="" style="fill:none;stroke:#c9d1d9;stroke-width:2"/>`;
  h += `<g id="mkPis"><rect x="751" y="905" width="98" height="14" style="fill:#c9d1d9"/><path d="M800 905 V650" style="stroke:#c9d1d9;stroke-width:9"/><rect x="782" y="644" width="36" height="8" style="fill:#c9d1d9"/></g>` + `<text id="mkPr" x="870" y="940" class="tiny" style="fill:#ffd84a;font-size:15px"></text>`;
  // 서포팅 레버 · 패드 플레이트
  h += `<g id="mkSup"><path d="M722 765 L748 765 L790 590 L792 560 L770 560 L760 600 Z" style="${BR}"/>${pin(P.SUP[0], P.SUP[1])}</g>` + LB(690, 700, '서포팅레버', 'end');
  h += `<rect x="752" y="520" width="56" height="14" style="${BR2}"/>` + LB(735, 515, '패드 플레이트', 'end');
  // 66레버 · Hook 레버 · Trip 레버 · Trip Coil
  h += `<g id="mk66"><path d="M950 645 L968 640 L1068 790 L1050 800 Z" style="${BR}"/>${pin(P.L66[0], P.L66[1])}${pin(958, 650)}</g>` + LB(1075, 740, '66레버', 'start');
  h += `<g id="mkHook"><path d="M1110 810 L1176 840 L1172 858 L1150 852 L1106 832 Z" style="${BR}"/>${pin(P.HOOK[0], P.HOOK[1])}</g>` + LB(1100, 868, 'Hook 레버', 'end');
  h += `<g id="mkTrip"><path d="M1334 795 L1350 792 L1362 940 L1346 942 Z" style="${BR}"/>${pin(P.TRIP[0], P.TRIP[1])}</g>` + LB(1380, 850, 'Trip 레버', 'start');
  h += `<rect x="1180" y="895" width="110" height="60" rx="4" style="${GR}"/><rect id="mkCoilT" x="1192" y="903" width="86" height="44" style="stroke:#ff8a8a;stroke-width:1.2"/><path d="M1192 903 L1278 947 M1278 903 L1192 947" style="stroke:#ff8a8a;stroke-width:1;opacity:.6"/><g id="mkPlg"><rect x="1230" y="918" width="105" height="14" style="fill:#c9d1d9"/></g>` + LB(1235, 888, 'Trip Coil (MCB-T)', 'middle', '#ff8a8a');
  h += `<path id="mkLk1" d="" style="stroke:#d8b25a;stroke-width:4"/><path id="mkLk2" d="" style="stroke:#d8b25a;stroke-width:1.6;stroke-dasharray:5 4"/>`;
  // 롤러 · 70레버
  h += `<path id="mkL70" d="" style="fill:none;stroke:#d8b25a;stroke-width:16;stroke-linejoin:round"/><path d="" style="display:none"/><circle id="mkRol" r="12" cx="800" cy="640" style="fill:#0b0d0f;stroke:#ffe08a;stroke-width:3"/>` + LB(860, 640, '70레버 · 롤러', 'start');
  // 주 레버
  h += `<g id="mkMain"><polygon points="${rel([[-64, -60], [-40, -74], [72, -74], [84, -48], [86, 32], [72, 56], [4, 98], [-24, 94], [-34, 40], [-70, -30]], P.Om)}" style="${BR}"/>${pin(P.Om[0], P.Om[1])}${pin(P.Q[0], P.Q[1])}${pin(P.Pr[0], P.Pr[1])}${pin(P.Sp[0], P.Sp[1])}${pin(P.Ax[0], P.Ax[1])}<rect x="${P.Om[0] - 14}" y="${P.Om[1] - 52}" width="30" height="30" style="fill:#d6e4f0;opacity:.85"/></g>` + LB(1000, 470, '주 레버', 'start');
  // 신속 차단 스프링 · 고정점
  h += `<path id="mkSpr" d="" style="fill:none;stroke:#c9d1d9;stroke-width:2.4"/><path d="M${P.ANC[0]} ${P.ANC[1] - 30} V${P.ANC[1] + 30}" style="stroke:#8a939b;stroke-width:6"/>` + LB(1110, 362, '신속차단스프링');
  // 보조 스위치
  h += `<rect x="560" y="355" width="150" height="82" rx="4" style="${GR}"/><g id="mkAux"><path d="M${P.AUX[0]} ${P.AUX[1]} L692 ${P.AUX[1]}" style="stroke:#d8b25a;stroke-width:7;stroke-linecap:round"/>${pin(P.AUX[0], P.AUX[1])}</g>`;
  h += `<rect x="686" y="350" width="16" height="10" style="fill:#5fd38d"/><rect x="686" y="430" width="16" height="10" style="fill:#5aa9ff"/>` + LB(720, 362, 'a', 'start', '#5fd38d') + LB(720, 442, 'b', 'start', '#5aa9ff') + LB(635, 345, '보조스위치') + `<text id="mkAuxT" x="635" y="460" class="tiny" style="fill:#d6e4f0;font-size:13px" text-anchor="middle"></text>`;
  h += `<path id="mkLk3" d="" style="stroke:#d8b25a;stroke-width:3"/>`;
  // 로드 · 진공 차단부 (가동 전극 ← 로드, 고정 전극)
  h += `<rect x="1360" y="498" width="300" height="104" rx="10" style="fill:#14181c;stroke:#c9d1d9;stroke-width:2"/><path d="M1400 498 V602 M1620 498 V602" style="stroke:#3b4249;stroke-width:1.4"/>`;
  h += `<g id="mkRod"><path d="M${P.Pr[0]} ${P.Pr[1]} H1480" style="stroke:#d8b25a;stroke-width:9"/><rect x="1476" y="520" width="8" height="60" style="fill:#ffcf5a"/>${pin(P.Pr[0], P.Pr[1])}</g>`;
  h += `<rect x="1516" y="520" width="8" height="60" style="fill:#ffcf5a"/><path d="M1524 550 H1700" style="stroke:#c9d1d9;stroke-width:9"/>` + LB(1510, 488, '진공차단부') + LB(1450, 625, '가동 전극', 'middle', '#ffcf5a') + LB(1560, 625, '고정 전극', 'middle', '#ffcf5a') + LB(1250, 540, '로드', 'middle') + `<text id="mkGap" x="1510" y="650" class="tiny" style="fill:#d6e4f0;font-size:14px" text-anchor="middle"></text>`;
  h += `<text id="mkSt" x="1510" y="700" class="lbl b" style="font-size:24px" text-anchor="middle">MCB 차단</text>`;
  return h + '</g>';
}
FIGS['58'] = {
  title: '[그림 2-58] MCB-C 회로 · [그림 2-59 · 2-62 · 2-65] MCB 조작 기구 (투입 · 유지 · 차단)', def: 'off', batV: 100, ads: 'AC', sect: 'AC', spd: 1.6, view: [1900, 1060],
  relays: {
    MCB: { nm: 'MCB', ext: 1, t1: '투입', t0: '차단' },
    MCBR1: { nm: 'MCBR1', ext: 1, t1: '여자 (투입 조건 성립)', t0: '무여자' }, MCBR2: { nm: 'MCBR2', ext: 1, t1: '여자 (자기 유지)', t0: '무여자' },
    ADCg: { nm: 'ADCg', ext: 1, hide: 1, t1: 'DC 측', t0: 'AC 측' }, DCVRTR: { nm: 'DCVRTR', ext: 1, hide: 1 },
    MCBN1: { nm: 'MCBN1', ext: 1, def: 1, hide: 1, t1: '투입 (ON)', t0: '차단 (OFF)' },
    SqR2: { nm: 'SqR2 (전체)', ext: 1, t1: '여자 (TEST SW 눌림)', t0: '무여자' },
    K: { nm: 'K (M\u2032차)', ext: 1, hide: 1, t1: '투입', t0: '차단' }, Km: { nm: 'K (M차)', ext: 1, hide: 1, t1: '투입', t0: '차단' },
    L1: { nm: 'L1 (M\u2032차)', ext: 1, hide: 1, t1: '투입', t0: '차단' }, L1M: { nm: 'L1 (M차)', ext: 1, hide: 1, t1: '투입', t0: '차단' },
    MCBOR: { nm: 'MCBOR (M\u2032차)', ext: 1, def: 1, t1: '여자 (T.C.U 정상)', t0: '무여자 (CIN OFF · 고장)' }, MCBORm: { nm: 'MCBOR (M차)', ext: 1, def: 1, t1: '여자 (T.C.U 정상)', t0: '무여자 (CIN OFF · 고장)' },
    COR2: { nm: 'COR2 (M\u2032차)', ext: 1, hide: 1, t1: '여자 (VCOS)', t0: '무여자' }, COR2m: { nm: 'COR2 (M차)', ext: 1, hide: 1, t1: '여자 (VCOS)', t0: '무여자' },
    ACOCR: { nm: 'ACOCR', ext: 1, t1: '여자 (MT 1차 측 과전류)', t0: '무여자' },
  },
  sc: {
    off: { n: 'MCB 차단 — MCBR1 무여자 (MCBCS 누르기 전)', ads: 'AC' },
    close: { n: '투입 — MCBR1 여자 → MCB-C 여자 → 5㎏/㎠ 공기 → 피스톤 → 레버 → 가동 전극 접촉 (그림 2-59)', ads: 'AC', go: 'rel:MCBR1:1' },
    hold: { n: '투입 상태 유지 — MCBR2(b)로 MCB-C 무여자, 공기 배출 (그림 2-62)', ads: 'AC', rel: { MCB: 1, MCBR1: 1, MCBR2: 1 } },
    trip: { n: '정상 차단 — MCBOS → MCBR1 · 2 무여자 → MCBR1(b) → Trip Coil(MCB-T) 여자 (그림 2-65)', ads: 'AC', rel: { MCB: 1, MCBR1: 1, MCBR2: 1 }, go: 'os' },
    acc: { n: '사고 차단 — ACOCR 여자 → Trip Coil(MCB-T) 직접 여자', ads: 'AC', rel: { MCB: 1, MCBR1: 1, MCBR2: 1 }, go: 'pulse:ACOCR:8' },
    test: { n: 'TEST SW 눌림 (SqR2 여자) — MCBR1이 여자여도 MCB-C 여자 안 됨', ads: 'AC', rel: { SqR2: 1 }, go: 'rel:MCBR1:1' },
    cin: { n: 'M차 CIN OFF (MCBOR 무여자) — 그 Unit MCB 투입 안 됨', ads: 'AC', rel: { MCBORm: 0 }, go: 'rel:MCBR1:1' },
  },
  init(s) {
    s.R.MCBN1.on = !!s.st.MCBN1;
    const on = s.R.MCB.on;
    s.mk = { pr: 0, c: 0, p: on ? 1 : 0, latch: on, t: 0, v: 0, snap: false, ci: false, ti: false, r2t: 0 };
  },
  cmd(s, a, id, v) {
    if (a === 'os') { s.R.MCBR1.on = false; s.R.MCBR2.on = false; logEv(s, 'MCBOS 취급 → 7선 무가압 → MCBR1 · MCBR2 무여자'); update(s); return true; }
    if (a === 'pulse') { pulse52(s, id, +v || 8, 'MT 1차 측 과전류 (CT1 검지)', 1); return true; }
    return false;
  },
  act(s, e, how) {
    if (how !== 'down') return false;
    if (e.click === 'ACOCR') { if (!s.R.ACOCR.on) pulse52(s, 'ACOCR', 8, 'MT 1차 측 과전류 (CT1 검지)', 1); return true; }
    if (e.click === 'MCBR1') { const R = s.R.MCBR1; R.on = !R.on; if (!R.on) s.R.MCBR2.on = false; logEv(s, R.on ? 'MCBR1 여자 (MCBCS · 투입 조건 성립)' : 'MCBR1 무여자 (MCBOS 취급 — MCBR2도 무여자)'); update(s); return true; }
    return false;
  },
  tick(s, dt) {
    const on = !!s.st.MCBN1; if (s.R.MCBN1.on !== on) { s.R.MCBN1.on = on; update(s); }
    mk58Step(s, dt);
  },
  rt(s) { mk58Paint(s); },
  build(M) {
    M.defc = COL['103'];
    M.deco += tx(60, 40, '그림 2-58 AC 측 MCB-C 코일 여자 회로 (M\u2032 · M차)', 'lbl b', 'start') + tx(700, 1050, '그림 2-65 MCB 차단 회로 (M\u2032차)', 'tiny dim', 'start');
    // ---- 그림 2-58 ----
    M.src.push(nd(M, [40, 80]));
    W(M, [40, 80], [90, 80], '7');
    Cp(M, 'nfb', 'ADAN', [90, 80], [170, 80], { ln: '7', lab: 'ADAN', dk: 'ADAN' });
    W(M, [170, 80], [210, 80], '7a'); Cp(M, 'mx', 'ADCgx1', [210, 80], [270, 80], { ln: '7a', rel: 'ADCg', nc: 'b', lab: 'ADCg', dk: 'ADCgx' }); W(M, [270, 80], [330, 80], 'mc');
    W(M, [40, 130], [90, 130], '8'); Cp(M, 'nfb', 'ADDN', [90, 130], [170, 130], { ln: '8', lab: 'ADDN', dk: 'ADDN' });
    W(M, [170, 130], [210, 130], '8a'); Cp(M, 'mx', 'ADCgx2', [210, 130], [270, 130], { ln: '8a', rel: 'ADCg', nc: 'a', lab: 'ADCg', dk: 'ADCgx', lp: [0, 36, 'middle'] }); W(M, [270, 130], [330, 130], 'mc');
    W(M, [330, 80], [330, 130], 'mc'); W(M, [330, 130], [330, 220], 'mc');
    M.deco += tx(44, 72, '7') + tx(44, 122, '8') + tx(700, 40, 'M\u2032', 'lbl b', 'middle');
    const chain = (y, x0, ln, list, gap = 30) => { let x = x0; list.forEach(([id, rel, nc, lab, dk, o], i) => { if (i) { W(M, [x, y], [x + gap, y], ln); x += gap; } Cp(M, o && o.mx ? 'mx' : 'c', id, [x, y], [x + 60, y], Object.assign({ ln, rel, nc, lab, dk }, o || {})); x += 60; }); return x; };
    // M차 [L1(C) → MCBOR(a) ∥ COR2 → SqR2(b) → K]
    W(M, [330, 220], [360, 220], 'mc');
    chain(220, 360, 'mc', [['L1CM', 'L1M', 'b', 'L1(C)', 'L1C', { mx: 1 }]]); W(M, [420, 220], [440, 220], 'mc');
    Cp(M, 'c', 'MCBORaM', [440, 220], [500, 220], { ln: 'mc', rel: 'MCBORm', nc: 'a', lab: 'MCBOR', dk: 'MCBORa', click: 'MCBORm' });
    W(M, [440, 220], [440, 262], 'mc'); Cp(M, 'c', 'COR2aM', [440, 262], [500, 262], { ln: 'mc', rel: 'COR2m', nc: 'a', lab: 'COR2', dk: 'COR2a', lp: [0, 30, 'middle'] }); W(M, [500, 262], [500, 220], 'mc');
    W(M, [500, 220], [530, 220], 'mc'); const x1 = chain(220, 530, 'mc', [['SqR2bM', 'SqR2', 'b', 'SqR2', 'SqR2b', { click: 'SqR2' }], ['KxM', 'Km', 'b', 'K', 'Kx', { mx: 1 }]], 30);
    W(M, [x1, 220], [720, 220], 'mc'); W(M, [720, 220], [720, 80], 'mc'); W(M, [720, 80], [750, 80], 'mc');
    M.deco += `<rect x="345" y="180" width="365" height="108" style="fill:none;stroke:#8a939b;stroke-width:1;stroke-dasharray:14 4 2 4"/>` + tx(527, 300, 'M', 'lbl b', 'middle');
    // M′ L1(C) → MCBOR(a) ∥ COR2 → SqR2(b) → K → MCBR1(a) → MCBR2(b) → MCBR2(b) → MCB-C
    chain(80, 750, 'mc', [['L1Cx', 'L1', 'b', 'L1(C)', 'L1C', { mx: 1 }]]); W(M, [810, 80], [830, 80], 'mc');
    Cp(M, 'c', 'MCBORa', [830, 80], [890, 80], { ln: 'mc', rel: 'MCBOR', nc: 'a', lab: 'MCBOR', dk: 'MCBORa', click: 'MCBOR' });
    W(M, [830, 80], [830, 122], 'mc'); Cp(M, 'c', 'COR2a', [830, 122], [890, 122], { ln: 'mc', rel: 'COR2', nc: 'a', lab: 'COR2', dk: 'COR2a', lp: [0, 30, 'middle'] }); W(M, [890, 122], [890, 80], 'mc');
    W(M, [890, 80], [920, 80], 'mc');
    const x2 = chain(80, 920, 'mc', [['SqR2b', 'SqR2', 'b', 'SqR2', 'SqR2b', { click: 'SqR2' }], ['Kx', 'K', 'b', 'K', 'Kx', { mx: 1 }], ['MCBR1a', 'MCBR1', 'a', 'MCBR1', 'MCBR1c', { click: 'MCBR1' }], ['MCBR2b1', 'MCBR2', 'b', 'MCBR2', 'MCBR2c52'], ['MCBR2b2', 'MCBR2', 'b', 'MCBR2', 'MCBR2c52']], 30);
    W(M, [x2, 80], [1500, 80], 'mc'); W(M, [1500, 80], [1500, 330], 'mc'); W(M, [1500, 330], [40, 330], 'mc', [], { nm: 'MCB-C 코일로' });
    W(M, [40, 330], [40, 500], 'mc');
    Cp(M, 'coil', 'MCBC', [40, 500], [40, 580], { ln: 'mc', rel: 'MCB', kr: 'C', lab: 'MCB-C', dk: 'MCBC', lp: [-14, 5, 'end'] });
    W(M, [40, 580], [40, 640], '100'); GND(M, [40, 640]);
    M.deco += `<path d="M52 540 H88" style="stroke:#b08cff;stroke-width:1.2;stroke-dasharray:3 3"/>`;
    // ---- 그림 2-65 아래: 103 → MCBN1 → DCVRTR(b) → ADCg → MCBR1(b) ∥ ACOCR(a) → Trip Coil → MCB(투입) ----
    M.src.push(nd(M, [40, 1010]));
    W(M, [40, 1010], [80, 1010], '103'); Cp(M, 'nfb', 'MCBN1', [80, 1010], [160, 1010], { ln: '9', lab: 'MCBN1', click: 1, dk: 'MCBN1' });
    W(M, [160, 1010], [200, 1010], '9'); chain(1010, 200, '9', [['DCVRTRb', 'DCVRTR', 'b', 'DCVRTR', 'DCVRTRb52']]); W(M, [260, 1010], [330, 1010], 't');
    Cp(M, 'mx', 'ADCgxT', [330, 1010], [390, 1010], { ln: 't', rel: 'ADCg', nc: 'b', lab: 'ADCg', dk: 'ADCgx' }); W(M, [390, 1010], [440, 1010], 't');
    W(M, [440, 1010], [480, 1010], 't'); chain(1010, 480, 't', [['MCBR1b', 'MCBR1', 'b', 'MCBR1', 'MCBR1c', { click: 'MCBR1' }]]); W(M, [540, 1010], [600, 1010], 't');
    W(M, [440, 1010], [440, 962], 't'); W(M, [440, 962], [480, 962], 't'); chain(962, 480, 't', [['ACOCRa', 'ACOCR', 'a', 'ACOCR', 'ACOCRa', { click: 'ACOCR' }]]); W(M, [540, 962], [600, 962], 't'); W(M, [600, 962], [600, 1010], 't');
    W(M, [600, 1010], [1150, 1010], 't', [], { nm: 'Trip 코일로' });
    Cp(M, 'coil', 'MCBT', [1150, 1010], [1230, 1010], { ln: 't', rel: 'MCB', kr: 'O', lab: 'MCB-T', dk: 'MCBT', lp: [0, 30, 'middle'] }); W(M, [1230, 1010], [1300, 1010], 't');
    Cp(M, 'mx', 'MCBaT', [1300, 1010], [1360, 1010], { ln: 't', rel: 'MCB', nc: 'a', lab: 'MCB(투입)', dk: 'MCBa52', lp: [0, 36, 'middle'] }); W(M, [1360, 1010], [1420, 1010], '100'); W(M, [1420, 1010], [1420, 1040], '100'); GND(M, [1420, 1040]);
    M.deco += `<path d="M1190 990 V958" style="stroke:#ff8a8a;stroke-width:1.2;stroke-dasharray:3 3"/>` + tx(44, 1002, '103');
    M.top += mk58Svg();
    LNALL(M);
    M.E.forEach(e => { if (e.k === 'w' && !e.nm) e.nm = { mc: 'MCB-C 회로', t: 'MCB 차단 회로 (9선 → Trip 코일)' }[e.ln]; });
  },
  meter(s) {
    const k = s.mk || {}, g = (on, a, b, c) => on ? `<tspan style="fill:${c || GRN}">${a}</tspan>` : `<tspan style="fill:#8a939b">${b}</tspan>`;
    return `MCBR1 ${g(s.R.MCBR1.on, '여자', '무여자')} · MCBR2 ${g(s.R.MCBR2.on, '여자', '무여자')} · MCB-C ${g(k.ci, '여자 (공급)', '무여자 (배기)', YEL)} · 제어 실린더 <tspan style="fill:${YEL}">${(k.pr || 0).toFixed(1)}㎏/㎠</tspan> · Trip Coil ${g(k.ti, '여자', '무여자', RED)} · <tspan style="font-weight:700">MCB ${s.R.MCB.on ? `<tspan style="fill:${GRN}">투입</tspan>` : '<tspan style="fill:#ff8a5a">차단</tspan>'}</tspan>`;
  },
};

/* =========================================================
   그림 2-66 AC구간 MCB 사고 차단 회로 (M′ · M차)
   ========================================================= */
FIGS['66'] = {
  title: '[그림 2-66] AC구간 MCB 사고 차단 회로 (M\u2032 · M차)', def: 'ok', batV: 100, sect: 'AC', spd: 1.4,
  relays: {
    MCB: { nm: 'MCB', keep: 1, onDelay: 0.4, t1: '투입', t0: '차단' },
    MCBTR: { nm: 'MCBTR', offDelay: 0.5 },
    MCBR1: { nm: 'MCBR1', ext: 1, def: 1, t1: '여자', t0: '무여자' },
    ADCg: { nm: 'ADCg', ext: 1, hide: 1, t1: 'DC 측', t0: 'AC 측' }, DCVRTR: { nm: 'DCVRTR', ext: 1, hide: 1 },
    ACVR: { nm: 'ACVR', ext: 1, def: 1, hide: 1 }, ADAR: { nm: 'ADAR1', ext: 1, def: 1, hide: 1 },
    MCBOR: { nm: 'MCBOR (M\u2032차)', ext: 1, def: 1, t1: '여자 (T.C.U 정상)', t0: '무여자 (MT 2차 측 · C/I 고장)' }, MCBORm: { nm: 'MCBOR (M차)', ext: 1, def: 1, t1: '여자 (T.C.U 정상)', t0: '무여자 (MT 2차 측 · C/I 고장)' },
    COR2: { nm: 'COR2 (M\u2032차)', ext: 1, t1: '여자 (VCOS)', t0: '무여자' }, COR2m: { nm: 'COR2 (M차)', ext: 1, t1: '여자 (VCOS)', t0: '무여자' },
    ACOCR: { nm: 'ACOCR', ext: 1, t1: '여자 (MT 1차 측 과전류)', t0: '무여자' }, ArrOCR: { nm: 'ArrOCR', ext: 1, t1: '여자 (DCArr 동작)', t0: '무여자' },
  },
  sc: {
    ok: { n: '교류 구간 — MCB 투입, MCBOR 여자 (정상)', rel: { MCB: 1 } },
    acocr: { n: 'ACOCR 여자 — MT 1차 측 과전류 (CT1 검지) → MCB-T 여자 → 사고 차단', rel: { MCB: 1 }, go: 'pulse:ACOCR:8' },
    inrush: { n: 'MCB 투입 순간 돌입전류로 ACOCR이 잠깐 여자 → MCBTR(b)가 열려 있어 차단 안 됨', go: [[1.2, 'rel:MCB:1'], [1.3, 'pulse:ACOCR:0.5']] },
    mcbor: { n: 'M\u2032차 MCBOR 무여자 — MT 2차 측 과부하 · 접지 · C/I 소손 → MCB-T 여자', rel: { MCB: 1 }, go: 'rel:MCBOR:0' },
    mcborm: { n: 'M차 MCBOR 무여자 → M′차 MCB도 차단 (M차 COR2(b) · MCBOR(b))', rel: { MCB: 1 }, go: 'rel:MCBORm:0' },
    vcos: { n: 'VCOS 취급 (COR2 여자) 뒤 MCBOR 무여자 → COR2(b)가 열려 차단 방지', rel: { MCB: 1, COR2: 1 }, go: 'rel:MCBOR:0' },
    arr: { n: 'ArrOCR 여자 — DC 1,500V 회로에 AC 25,000V → DCArr 동작 → CT2 검지 → MCB-T', rel: { MCB: 1 }, go: 'pulse:ArrOCR:8' },
    mcbn1: { n: 'MCBN1 차단 상태에서 ACOCR 여자 → MCB-T 전원 없음 → 차단 불능', rel: { MCB: 1 }, off: ['MCBN1'], go: 'pulse:ACOCR:3' },
    dc: { n: '직류 구간 — DCVRTR(b) 열림 → 이 회로로는 차단 안 함 (DC는 L1 Trip)', sect: 'DC', rel: { MCB: 1, DCVRTR: 1, ADCg: 1, ACVR: 0, ADAR: 0 }, go: 'pulse:ACOCR:3' },
  },
  cmd(s, a, id, v) {
    if (a === 'pulse') { const d = +v || 8, why = id === 'ACOCR' ? (d < 1 ? '투입 순간 돌입전류' : 'MT 1차 측 과전류 (CT1 검지)') : 'DCArr 동작 → 접지 전류 (CT2 검지)'; pulse52(s, id, d, why, d >= 2); return true; }
    return false;
  },
  act(s, e, how) {
    if (how !== 'down') return false;
    if (e.click === 'ACOCR' || e.click === 'ArrOCR') { if (!s.R[e.click].on) pulse52(s, e.click, 8, e.click === 'ACOCR' ? 'MT 1차 측 과전류 (CT1 검지)' : 'DCArr 동작 → 접지 전류 (CT2 검지)', 1); return true; }
    if (e.click === 'MCBin') { if (!s.R.MCB.on) { s.R.MCB.on = true; logEv(s, 'MCB 투입 (그림 2-52 투입 회로)'); update(s); } return true; }
    return false;
  },
  build(M) {
    M.defc = COL['103'];
    M.deco += tx(700, 36, 'M\u2032', 'lbl b', 'middle');
    M.src.push(nd(M, [40, 90]));
    W(M, [40, 90], [80, 90], '103');
    Cp(M, 'nfb', 'MCBN1', [80, 90], [160, 90], { ln: '9', lab: 'MCBN1', click: 1, dk: 'MCBN1' });
    W(M, [160, 90], [190, 90], '9'); W(M, [190, 90], [220, 90], '9');
    const ct = (id, x, y, rel, nc, lab, dk, ln, o = {}) => Cp(M, 'c', id, [x, y], [x + 60, y], Object.assign({ ln, rel, nc, lab, dk }, o));
    ct('DCVRTRb', 220, 90, 'DCVRTR', 'b', 'DCVRTR', 'DCVRTRb52', '9'); W(M, [280, 90], [330, 90], 't');
    W(M, [330, 90], [700, 90], 't'); ct('ArrOCRa', 700, 90, 'ArrOCR', 'a', 'ArrOCR', 'ArrOCRa', 't', { click: 'ArrOCR' }); W(M, [760, 90], [1100, 90], 't');
    W(M, [330, 90], [330, 170], 't'); W(M, [330, 170], [360, 170], 't');
    Cp(M, 'mx', 'ADCgx', [360, 170], [420, 170], { ln: 't', rel: 'ADCg', nc: 'b', lab: 'ADCg', dk: 'ADCgx' }); W(M, [420, 170], [470, 170], 't');
    W(M, [470, 170], [700, 170], 't'); ct('MCBR1b', 700, 170, 'MCBR1', 'b', 'MCBR1', 'MCBR1c', 't', { click: 'MCBR1' }); W(M, [760, 170], [1100, 170], 't');
    W(M, [470, 170], [470, 240], 't'); W(M, [470, 240], [560, 240], 't');
    ct('ACOCRa', 560, 240, 'ACOCR', 'a', 'ACOCR', 'ACOCRa', 't', { click: 'ACOCR' }); W(M, [620, 240], [700, 240], 't'); ct('MCBTRb', 700, 240, 'MCBTR', 'b', 'MCBTR', 'MCBTRb', 't'); W(M, [760, 240], [1100, 240], 't');
    W(M, [470, 240], [470, 310], 't'); W(M, [470, 310], [560, 310], 't');
    ct('MCBORb', 560, 310, 'MCBOR', 'b', 'MCBOR', 'MCBORb', 't', { click: 'MCBOR' }); W(M, [620, 310], [700, 310], 't'); ct('COR2b', 700, 310, 'COR2', 'b', 'COR2', 'COR2b', 't', { click: 'COR2' }); W(M, [760, 310], [1100, 310], 't');
    W(M, [470, 310], [470, 390], 't'); W(M, [470, 390], [560, 390], 't');
    ct('COR2bM', 560, 390, 'COR2m', 'b', 'COR2', 'COR2b', 't', { click: 'COR2m' }); W(M, [620, 390], [700, 390], 't'); ct('MCBORbM', 700, 390, 'MCBORm', 'b', 'MCBOR', 'MCBORb', 't', { click: 'MCBORm' }); W(M, [760, 390], [1100, 390], 't');
    M.deco += `<rect x="520" y="352" width="290" height="70" style="fill:none;stroke:#8a939b;stroke-width:1.1;stroke-dasharray:14 4 2 4"/>` + tx(528, 416, 'M', 'lbl b', 'start');
    [90, 170, 240, 310, 390, 460].reduce((a, b) => { W(M, [1100, a], [1100, b], 't'); return b; });
    Cp(M, 'd', 'Dd', [1100, 460], [1160, 460], { ln: 't', lab: 'Dd', dk: 'Dd' }); W(M, [1160, 460], [1200, 460], 'mt');
    Cp(M, 'coil', 'MCBT', [1200, 460], [1280, 460], { ln: 'mt', rel: 'MCB', kr: 'O', lab: 'MCB-T', dk: 'MCBT' }); W(M, [1280, 460], [1320, 460], 'mt');
    Cp(M, 'mx', 'MCBa1', [1320, 460], [1380, 460], { ln: 'mt', rel: 'MCB', nc: 'a', lab: 'MCB', dk: 'MCBa52', lp: [0, 36, 'middle'], click: 'MCBin' }); W(M, [1380, 460], [1430, 460], 'mt');
    W(M, [1320, 460], [1320, 410], 'mt'); Cp(M, 'mx', 'MCBa2', [1320, 410], [1380, 410], { ln: 'mt', rel: 'MCB', nc: 'a', lab: 'MCB', dk: 'MCBa52', click: 'MCBin' }); W(M, [1380, 410], [1430, 410], 'mt'); W(M, [1430, 410], [1430, 460], 'mt');
    W(M, [1430, 460], [1430, 510], '100'); GND(M, [1430, 510]);
    // 계전기를 움직이는 것 (그림 밖 설명)
    M.deco += tx(690, 82, 'DCArr → CT2 →', 'tiny dim', 'end') + tx(552, 232, 'CT1(MT 1차) →', 'tiny dim', 'end') + tx(552, 302, 'T.C.U →', 'tiny dim', 'end') + tx(166, 84, '9', 'tiny');
    // MCBTR (그림 2-64): 9 → ACVR(b) → ADAR1(a) ∥ MCB(차단) → MCBTR
    W(M, [190, 90], [190, 560], '9'); W(M, [190, 560], [190, 620], '9');
    W(M, [190, 560], [240, 560], '9'); ct('ACVRb', 240, 560, 'ACVR', 'b', 'ACVR', 'ACVRb52', '9'); W(M, [300, 560], [340, 560], 'tr'); ct('ADAR1a', 340, 560, 'ADAR', 'a', 'ADAR1', 'ADARc', 'tr'); W(M, [400, 560], [460, 560], 'tr');
    W(M, [190, 620], [240, 620], '9'); Cp(M, 'mx', 'MCBb', [240, 620], [300, 620], { ln: '9', rel: 'MCB', nc: 'b', lab: 'MCB', dk: 'MCBx', lp: [0, 36, 'middle'] }); W(M, [300, 620], [460, 620], 'tr'); W(M, [460, 620], [460, 560], 'tr');
    W(M, [460, 560], [560, 560], 'tr'); Cp(M, 'coil', 'MCBTRk', [560, 560], [640, 560], { ln: 'tr', rel: 'MCBTR', lab: 'MCBTR', dk: 'MCBTR' }); W(M, [640, 560], [700, 560], '100'); W(M, [700, 560], [700, 600], '100'); GND(M, [700, 600]);
    M.deco += tx(720, 556, 'Re – C로 0.5초 유지 (그림 2-64)', 'tiny dim', 'start');
    LNALL(M);
    M.E.forEach(e => { if (e.k === 'w' && !e.nm) e.nm = { t: '사고 차단 회로 (9선 쪽)', mt: 'MCB-T 코일 회로', tr: 'MCBTR 회로' }[e.ln]; });
  },
  meter(s) {
    const g = (on, a, b, c) => on ? `<tspan style="fill:${c || GRN}">${a}</tspan>` : `<tspan style="fill:#8a939b">${b}</tspan>`;
    const lit = id => { const e = s.M.E.find(x => x.id === id); return e && s.cur.has(e); };
    return `${s.sect === 'AC' ? 'AC 25,000V 구간' : 'DC 1,500V 구간'} · MCBN1 ${s.st.MCBN1 ? '투입' : '<tspan style="fill:' + RED + '">차단</tspan>'} · ACOCR ${g(s.R.ACOCR.on, '여자', '무여자', RED)} · MCBOR ${g(s.R.MCBOR.on, '여자', '무여자')} / M차 ${g(s.R.MCBORm.on, '여자', '무여자')} · ArrOCR ${g(s.R.ArrOCR.on, '여자', '무여자', RED)} · MCBTR ${g(s.R.MCBTR.on, '여자', '무여자', YEL)} · MCB-T ${lit('MCBT') ? `<tspan style="fill:${RED}">여자</tspan>` : '무여자'} · <tspan style="font-weight:700">MCB ${s.R.MCB.on ? `<tspan style="fill:${GRN}">투입</tspan>` : '<tspan style="fill:#ff8a5a">차단</tspan>'}</tspan>`;
  },
};

/* =========================================================
   ATC 장치 (전기동차 구조 및 기능 7.3) — 신호 탭
   그림 7-36 Pick Up Coil · 7-40 ATC 운전 조건 · 7-41 전원 공급 회로 · 7-42 US 여자회로
   - ATC 전원은 DC 32V(B32 → N32): 계산은 N32를 0V로 둠
   - 지시속도(Vp)는 코드(990Hz가 1초에 켜졌다 꺼지는 횟수), 실제속도(Vt)는 화면 속 열차 속도
   ========================================================= */
const VPK = { '0': 0, '3.2': 25, '5.0': 25, '6.6': 40, '8.6': 60, '10.8': 70, '13.6': 80, '20.4': 100 };
const vpOf = s => { const R = s.R || {}; if (R.SS && R.SS.on) return 15; if (R.YARD2 && R.YARD2.on) return 25; return VPK[rxCode(s)] || 0; };
const vpShow = s => vpOf(s) || 15;
const ADUV = [15, 25, 40, 60, 70, 80, 100];
const CODEOF = { 15: '0', 25: '5.0', 40: '6.6', 60: '8.6', 70: '10.8', 80: '13.6', 100: '20.4' };
Object.assign(COL, { B32: '#ff5a5a', N32: '#5aa9ff', B15: '#ff7ad9', out: '#5aa9ff', rx: '#ffcf5a', alm: '#ff5a5a', g32: '#ffcf5a', a1: '#ff5a5a', a2: '#ff5a5a' });
// 원형 ADU (차내 신호기): 틀만 그리고 바뀌는 곳은 paintAdu
function aduSvg(id, cx, cy, r, cap) {
  const ang = v => (215 - (v / 110) * 250) * Math.PI / 180;
  const pt = (v, rr) => [+(cx + rr * Math.cos(ang(v))).toFixed(1), +(cy - rr * Math.sin(ang(v))).toFixed(1)];
  let h = `<g id="${id}" data-c="${cx},${cy},${r}">`;
  if (cap) h += tx(cx - r - 22, cy - r - 30, cap, 'tiny');
  h += `<rect x="${cx - r - 22}" y="${cy - r - 22}" width="${2 * r + 44}" height="${2 * r + 44}" rx="12" style="fill:#121518;stroke:#5b636b;stroke-width:1.6"/>`;
  const [ax, ay] = pt(0, r * 0.74), [bx, by] = pt(110, r * 0.74);
  h += `<path d="M${ax} ${ay} A${r * 0.74} ${r * 0.74} 0 1 1 ${bx} ${by}" style="fill:none;stroke:#2a2f35;stroke-width:${r * 0.09}"/>`;
  h += `<path data-adu="arc" d="" style="fill:none;stroke:#ffa64d;stroke-width:${r * 0.09}"/>`;
  for (let v = 0; v <= 110; v += 10) { const [x1, y1] = pt(v, r * 0.58), [x2, y2] = pt(v, r * 0.64); h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:#5b636b;stroke-width:1.2"/>`; }
  ADUV.forEach(v => { const [x, y] = pt(v, r * 1.0); h += `<circle data-adu="L${v}" cx="${x}" cy="${y}" r="${(r * 0.15).toFixed(1)}" style="fill:#1b1f23;stroke:#8a939b;stroke-width:1.4"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="font:600 ${Math.round(r * 0.13)}px sans-serif;fill:#c9d1d9" data-adu="T${v}">${v}</text>`; });
  h += `<text data-adu="vt" x="${cx}" y="${cy + r * 0.12}" text-anchor="middle" style="font:700 ${Math.round(r * 0.34)}px monospace;fill:#ff6b5a"></text>`;
  h += `<text x="${cx}" y="${cy + r * 0.3}" text-anchor="middle" style="font:${Math.round(r * 0.12)}px sans-serif;fill:#8a939b">km/h</text>`;
  h += `<rect data-adu="stop" x="${cx - r * 0.3}" y="${cy + r * 0.4}" width="${r * 0.6}" height="${r * 0.17}" style="fill:#2a1414;stroke:#5b3030"/><text x="${cx}" y="${cy + r * 0.53}" text-anchor="middle" style="font:700 ${Math.round(r * 0.12)}px sans-serif;fill:#0b0d0f">STOP</text>`;
  h += `<rect data-adu="yard" x="${cx - r * 0.3}" y="${cy + r * 0.62}" width="${r * 0.6}" height="${r * 0.17}" style="fill:#2a2614;stroke:#5b5530"/><text x="${cx}" y="${cy + r * 0.75}" text-anchor="middle" style="font:700 ${Math.round(r * 0.12)}px sans-serif;fill:#0b0d0f">YARD</text>`;
  return h + '</g>';
}
function paintAdu(s, id, o) {
  const g = s.root && s.root.querySelector('#' + id); if (!g) return;
  const q = k => g.querySelector(`[data-adu="${k}"]`), [cx, cy, r] = g.dataset.c.split(',').map(Number);
  ADUV.forEach(v => { const c = q('L' + v), lit = o.on && v === o.vp; c.style.fill = lit ? (v === 15 ? '#ff4d4d' : '#ffcf5a') : '#1b1f23'; c.style.stroke = lit ? '#fff' : '#8a939b'; q('T' + v).style.fill = lit ? '#0b0d0f' : '#c9d1d9'; });
  q('vt').textContent = o.on ? String(Math.round(o.vt)) : '';
  const ang = v => (215 - (v / 110) * 250) * Math.PI / 180, rr = r * 0.74, v = Math.min(110, o.vt);
  if (o.on && v > 0.3) { const a0 = ang(0), a1 = ang(v); q('arc').setAttribute('d', `M${(cx + rr * Math.cos(a0)).toFixed(1)} ${(cy - rr * Math.sin(a0)).toFixed(1)} A${rr} ${rr} 0 ${v > 110 * 180 / 250 ? 1 : 0} 1 ${(cx + rr * Math.cos(a1)).toFixed(1)} ${(cy - rr * Math.sin(a1)).toFixed(1)}`); }
  else q('arc').setAttribute('d', '');
  q('stop').style.fill = o.on && o.stop ? '#ff4d4d' : '#2a1414';
  q('yard').style.fill = o.on && o.yard ? '#ffcf5a' : '#2a2614';
}
// ---- 열차 속도 · 속도비교기 (그림 7-40 · 7-42 공통) ----
function atcInit(s) {
  const sc = s.sc; s.vt = sc.vt || 0; s.mode = sc.mode || 'N'; s.odo = 0;
  if (s.R.ACK) s.R.ACK.on = s.mode === 'B';
  s.cmp = vpOf(s) > s.vt;
}
function setMode(s, m) {
  if (s.mode === m) return;
  s.mode = m;
  logEv(s, m === 'B' ? '제동 핸들 1~7단 (S5 접점) → ACK 여자' : m === 'P' ? '역행 (동력운전) 취급' : '제동 핸들 완해 · 타행');
  s.R.ACK.on = m === 'B'; s.R.ACK.pend = null; update(s);
}
function atcTick(s, dt) {
  const us = s.R.US.on, vp = vpOf(s);
  const a = !us || s.mode === 'B' ? -3 : s.mode === 'P' ? 2.4 : -0.25;
  s.vt = Math.max(0, Math.min(105, s.vt + a * dt)); s.odo += s.vt * dt;
  const want = s.cmp ? vp > s.vt : vp > s.vt + 0.4;
  if (want !== s.cmp) { s.cmp = want; logEv(s, want ? '속도비교기 출력 ON (Vp > Vt)' : '속도비교기 출력 OFF (Vp ≤ Vt)'); update(s); }
}
const atcStatus = s => {
  const brk = !s.R.US.on, alm = [...s.cur].some(e => e.k === 'bz');
  return brk ? `<tspan style="fill:${RED}">ATC 상용 7단 제동 체결 · 동력운전 차단</tspan>${alm ? `<tspan style="fill:${RED}"> · 경보 “삐 —”</tspan>` : ' · 경보 멈춤 (확인 제동)'}` : `<tspan style="fill:${GRN}">정상 운전 (US 여자 · 동력운전 가능)</tspan>`;
};
const atcMeter = s => `지시속도 Vp <tspan style="fill:#5aa9ff">${s.code === '0' ? '0 (정지 신호 · ADU 15)' : vpOf(s) + ' km/h'}</tspan> · 실제속도 Vt <tspan style="fill:#ff6b5a">${s.vt.toFixed(0)} km/h</tspan> · 속도비교기 ${s.cmp ? `<tspan style="fill:${GRN}">출력 ON</tspan>` : `<tspan style="fill:${RED}">출력 OFF</tspan>`} · ` + atcStatus(s);
const atcAct = (s, e, how) => {
  if (how !== 'down') return false;
  if (e.k === 'btn' && e.m) { setMode(s, e.m); return true; }
  if (e.k === 'btn' && e.cd != null) { if (s.code !== e.cd) { s.code = e.cd; logEv(s, e.cd === '0' ? '정지 신호 (지시속도 코드 없음)' : `지시속도 ${VPK[e.cd]}km/h 코드 (${e.cd}Hz)`); update(s); } return true; }
  if (e.click === 'ACK') { setMode(s, s.mode === 'B' ? 'N' : 'B'); return true; }
  return false;
};
const atcCmd = (s, a, id, v) => {
  if (a === 'mode') { setMode(s, v); return true; }
  if (a === 'vt') { s.vt = +v; return true; }
  return false;
};
const atcSym = (s, e) => {
  if (e.k !== 'btn' || !e.m) return '';
  const [x, y, w, h] = e.box, on = s.mode === e.m;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:${on ? 'rgba(95,211,141,.18)' : '#121518'};stroke:${on ? GRN : '#5b636b'};stroke-width:1.6"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" class="tiny" text-anchor="middle" style="fill:${on ? GRN : '#c9d1d9'}">${e.t}</text>`;
};
const BTN = (M, id, x, y, w, h, o) => Cp(M, 'btn', id, [x + w / 2 - 2, y + h / 2], [x + w / 2 + 2, y + h / 2], Object.assign({ box: [x, y, w, h], click: 1 }, o));
const driveBtns = (M, x, y) => {
  M.deco += tx(x - 12, y + 27, '운전 취급', 'tiny', 'end');
  BTN(M, 'BtnP', x, y, 120, 42, { m: 'P', t: '역행 (동력운전)', dk: 'BtnP' });
  BTN(M, 'BtnN', x + 132, y, 120, 42, { m: 'N', t: '타행 · 완해', dk: 'BtnN' });
  BTN(M, 'BtnB', x + 264, y, 150, 42, { m: 'B', t: '제동 핸들 1~7단', dk: 'BtnB' });
};
const ATCSC = {
  run: { n: '40km/h 구간 · 30km/h로 역행 중 (US 여자)', code: '6.6', vt: 30, mode: 'P', rel: { US: 1 } },
  start: { n: '기동 — 정지 · 40km/h 코드 · 제동 핸들을 1~7단으로', code: '6.6', vt: 0, mode: 'N', go: [[1.2, 'mode:x:B']] },
  over: { n: '속도 초과 — 40km/h 구간에서 역행을 계속함', code: '6.6', vt: 36, mode: 'P', rel: { US: 1 } },
  down: { n: '지시속도가 60 → 25km/h로 낮아짐 (50km/h 타행)', code: '8.6', vt: 50, mode: 'N', rel: { US: 1 }, go: [[1.5, 'code:5.0']] },
  stop: { n: '정지 신호(0Hz) 수신 — 30km/h 타행 중', code: '8.6', vt: 30, mode: 'N', rel: { US: 1 }, go: [[1.5, 'code:0']] },
};
const atcRel = () => ({ US: { nm: 'US (저속도 계전기)' }, ACK: { nm: 'ACK (제동 확인 계전기)', ext: 1, t1: '여자 (제동 핸들 1~7단)', t0: '무여자' } });
const ATCW = 'ATC 전원은 전원 공급 장치(PSU)가 만든 DC 32V예요 (B32 → 기기 → N32). 누른 선의 전압이 실시간으로 바뀝니다.';
// US 여자회로 (그림 7-42 · 7-40 공통): 속도비교기 출력 → ACK(a) ∥ US(a) → US 코일 → N32
function usCircuit(M, o, x0, y, gnd) {
  const [ox, oy] = o;
  W(M, [ox, oy], [x0, y], 'out', ox === x0 || oy === y ? [] : [[ox, y]], { fix: { [nd(M, [ox, oy])]: 32 }, on: s => s.cmp && s.batV > 0, nm: '속도비교기 출력' });
  Cp(M, 'c', 'ACKa', [x0, y], [x0 + 140, y], { ln: 'out', rel: 'ACK', nc: 'a', lab: 'ACK', click: 'ACK', dk: 'ACKa' });
  W(M, [x0, y], [x0, y + 70], 'out');
  Cp(M, 'c', 'USa', [x0, y + 70], [x0 + 140, y + 70], { ln: 'out', rel: 'US', nc: 'a', lab: 'US', dk: 'USa', lp: [0, 32, 'middle'] });
  W(M, [x0 + 140, y + 70], [x0 + 140, y], 'out');
  W(M, [x0 + 140, y], [x0 + 220, y], 'out');
  Cp(M, 'coil', 'USc', [x0 + 220, y], [x0 + 340, y], { ln: 'out', rel: 'US', lab: 'US', dk: 'USc' });
  W(M, [x0 + 340, y], [x0 + 440, y], 'N32', gnd ? [[x0 + 440, y]] : [], { nm: 'N32' });
  if (gnd) { W(M, [x0 + 440, y], [x0 + 440, y + 20], 'N32', [], { nm: 'N32' }); GND(M, [x0 + 440, y + 20]); } else { GN(M, [x0 + 440, y]); M.deco += tx(x0 + 410, y - 10, 'N32'); }
}

/* ---------- 그림 7-42 US 여자회로 ---------- */
FIGS['a42'] = { man: 1,
  title: '[그림 7-42] US 여자회로 (ATC)', def: 'run', batV: 32, code: '6.6', vref: 'N32', wdesc: ATCW,
  relays: atcRel(), sc: ATCSC, init: atcInit, act: atcAct, cmd: atcCmd, sym: atcSym,
  build(M) {
    M.defc = COL.out;
    // 속도비교기
    M.deco += `<rect x="170" y="250" width="180" height="330" style="fill:rgba(95,211,141,.06);stroke:#8a939b;stroke-width:1.6"/>`
      + `<path d="M232 300 L232 390 L306 345 Z" style="fill:rgba(255,207,90,.12);stroke:#c9d1d9;stroke-width:1.8"/><circle cx="240" cy="325" r="6" style="fill:#0b0d0f;stroke:#c9d1d9"/><circle cx="240" cy="365" r="6" style="fill:#0b0d0f;stroke:#c9d1d9"/><line x1="214" y1="325" x2="234" y2="325" style="stroke:#ff5a5a;stroke-width:2"/><line x1="214" y1="365" x2="234" y2="365" style="stroke:#5aa9ff;stroke-width:2"/>`
      + tx(260, 450, '속도', 'lbl b', 'middle') + tx(260, 476, '비교기', 'lbl b', 'middle') + tx(260, 512, 'Speed', 'tiny', 'middle') + tx(260, 534, 'Driver', 'tiny', 'middle');
    // Vp 입력 (누르면 지시속도 바꿈)
    M.deco += tx(64, 286, 'Vp', 'lbl') + tx(64, 606, '누르면 지시속도 바꿈', 'tiny dim');
    ADUV.forEach((v, i) => { const y = 310 + i * 40; M.deco += `<line data-vp="${v}" x1="48" y1="${y}" x2="170" y2="${y}" style="stroke:#3b4f6b;stroke-width:2.4"/>` + `<text data-vpt="${v}" x="92" y="${y - 7}" class="tiny" text-anchor="middle">${v}</text>`; BTN(M, 'Vp' + v, 50, y - 28, 110, 34, { cd: CODEOF[v], dk: 'Vpin' }); });
    // Vt · B32 입력
    M.deco += `<line class="cksig" x1="212" y1="190" x2="212" y2="250" style="stroke:#d36bd8;stroke-width:2"/><line class="cksig" x1="232" y1="190" x2="232" y2="250" style="stroke:#d36bd8;stroke-width:2"/>` + tx(222, 180, 'Vt', 'lbl', 'middle') + tx(310, 200, 'B32', 'tiny');
    M.deco += `<text id="ckvtv" x="150" y="230" class="tiny" text-anchor="end" style="fill:#ff6b5a"></text>`;
    M.src.push(nd(M, [300, 190])); W(M, [300, 190], [300, 250], 'B32', [], { nm: 'B32 (속도비교기 전원)' });
    usCircuit(M, [350, 420], 440, 420, false);
    // Alarm: B32 → US(b) → ACK(b) → Alarm
    M.src.push(nd(M, [1000, 110])); M.deco += tx(1010, 130, 'B32');
    W(M, [1000, 110], [1000, 250], 'B32', [], { nm: 'B32' });
    Cp(M, 'c', 'USb', [1000, 250], [1140, 250], { ln: 'alm', rel: 'US', nc: 'b', lab: 'US', dk: 'USb' });
    Cp(M, 'c', 'ACKb', [1140, 250], [1280, 250], { ln: 'alm', rel: 'ACK', nc: 'b', lab: 'ACK', click: 'ACK', dk: 'ACKb' });
    W(M, [1280, 250], [1320, 250], 'alm', [], { nm: 'Alarm 회로' });
    Cp(M, 'bz', 'ALM', [1320, 250], [1380, 250], { ln: 'alm', lab: 'Alarm', dk: 'ALM', lp: [0, 40, 'middle'] });
    W(M, [1380, 250], [1460, 250], 'N32', [], { nm: 'N32' }); GN(M, [1460, 250]); M.deco += tx(1430, 240, 'N32');
    M.deco += aduSvg('ckadu', 1350, 470, 105, 'ADU (차내 신호기) — Alarm은 ADU 안 경보 장치');
    M.deco += `<text id="ckatcst" x="430" y="600" class="tiny"></text>`;
    driveBtns(M, 470, 620);
  },
  tick(s, dt) { atcTick(s, dt); this.paint(s); },
  paint(s) {
    if (!s.root) return;
    paintAdu(s, 'ckadu', { on: true, vp: vpShow(s), vt: s.vt, stop: s.code === '0' && s.vt > 0.5 });
    const vs = vpShow(s);
    s.root.querySelectorAll('[data-vp]').forEach(l => { const on = +l.dataset.vp === vs; l.style.stroke = on ? '#5aa9ff' : '#3b4f6b'; l.style.strokeWidth = on ? 4 : 2.4; });
    s.root.querySelectorAll('[data-vpt]').forEach(t => { t.style.fill = +t.dataset.vpt === vs ? '#5aa9ff' : '#c9d1d9'; });
    const v = s.root.querySelector('#ckvtv'); if (v) v.textContent = `실제속도 ${s.vt.toFixed(0)} km/h`;
    const st = s.root.querySelector('#ckatcst'); if (st && st.dataset.k !== String(!s.R.US.on) + s.cur.size) { st.dataset.k = String(!s.R.US.on) + s.cur.size; st.innerHTML = atcStatus(s); }
  },
  meter: atcMeter,
};

/* ---------- 그림 7-40 ATC 운전 조건 ---------- */
FIGS['a40'] = { man: 1,
  title: '[그림 7-40] ATC 운전 조건', def: 'run', batV: 32, code: '6.6', vref: 'N32', wdesc: ATCW,
  relays: atcRel(), sc: ATCSC, init: atcInit, act: atcAct, cmd: atcCmd, sym: atcSym,
  build(M) {
    M.defc = COL.out;
    // 선로 (위에서 본 모습) · 침목은 열차 속도에 따라 흐름
    let sl = ''; for (let x = 20; x <= 1150; x += 36) sl += `<rect x="${x}" y="98" width="12" height="114" style="fill:#2a2f35"/>`;
    M.deco += `<svg x="40" y="80" width="1080" height="150" viewBox="40 80 1080 150"><g id="ckslp">${sl}</g></svg>`;
    M.deco += `<rect x="330" y="96" width="790" height="118" style="fill:none;stroke:#c46bd8;stroke-width:1.4;stroke-dasharray:3 4"/>`;
    M.deco += `<rect id="ckrail" x="40" y="104" width="1080" height="8" style="fill:#7b848c"/><rect x="40" y="198" width="1080" height="8" style="fill:#7b848c"/>`;
    M.deco += `<g id="ckcode"><rect x="40" y="103" width="520" height="10" style="fill:#5aa9ff;opacity:.0"/><rect x="40" y="197" width="520" height="10" style="fill:#5aa9ff;opacity:.0"/></g>`;
    [560, 960].forEach(x => { M.deco += `<rect x="${x - 12}" y="122" width="24" height="66" style="fill:#0b0d0f;stroke:#c9d1d9;stroke-width:1.4"/><path d="M${x - 6} 128 Q${x + 8} 134 ${x - 6} 140 Q${x + 8} 146 ${x - 6} 152 Q${x + 8} 158 ${x - 6} 164 Q${x + 8} 170 ${x - 6} 176 Q${x + 8} 182 ${x - 6} 186" style="fill:none;stroke:#c9d1d9;stroke-width:1.4"/>`; });
    M.deco += tx(470, 160, '(F4)', 'lbl', 'middle') + tx(760, 160, '폐색구간(F1)', 'lbl', 'middle') + tx(1050, 160, '(F2)', 'lbl', 'middle') + tx(560, 236, 'Mini Bond', 'tiny', 'middle');
    M.deco += `<path d="M560 122 V60 H600" style="fill:none;stroke:#c9d1d9;stroke-width:1.6"/><path d="M600 54 L612 60 L600 66 Z" style="fill:#c9d1d9"/>` + tx(620, 46, '궤도주파수 송신기', 'tiny') + tx(620, 64, '궤도주파수 수신기', 'tiny') + tx(620, 82, '궤도계전기(TR)', 'tiny');
    // 대차 · 속도발전기 · Pick Up Coil
    M.deco += `<rect x="120" y="92" width="210" height="126" rx="6" style="fill:rgba(200,210,220,.06);stroke:#8a939b;stroke-width:1.4"/>`;
    [170, 280].forEach(x => { M.deco += `<line x1="${x}" y1="100" x2="${x}" y2="210" style="stroke:#c9d1d9;stroke-width:5"/><rect x="${x - 16}" y="96" width="32" height="24" rx="4" style="fill:#3b4249;stroke:#c9d1d9"/><rect x="${x - 16}" y="190" width="32" height="24" rx="4" style="fill:#3b4249;stroke:#c9d1d9"/>`; });
    M.deco += `<rect x="150" y="146" width="40" height="18" rx="3" style="fill:#4a2020;stroke:#ff5a5a"/>` + tx(140, 74, '속도발전기 (SG · 1km/h당 48Hz)', 'tiny');
    M.deco += `<line x1="170" y1="74" x2="170" y2="146" style="stroke:#8a939b;stroke-width:1;stroke-dasharray:2 3"/>`;
    M.deco += `<g id="ckpuc"><rect x="336" y="98" width="20" height="20" style="fill:#e8b04a;stroke:#fff"/><rect x="336" y="192" width="20" height="20" style="fill:#e8b04a;stroke:#fff"/></g>` + tx(346, 250, 'Pick Up Coil', 'tiny', 'middle');
    M.deco += `<path id="ckwave" d="M372 150 q6 -10 12 0 t12 0 t12 0 t12 0 t12 0" style="fill:none;stroke:#5aa9ff;stroke-width:2;opacity:0"/><text id="ckwavet" x="372" y="136" class="tiny" style="fill:#5aa9ff"></text>`;
    // 신호선 (판독기 · 파형제한기 · 속도비교기 · ADU)
    M.deco += `<path class="cksig" d="M346 118 V192 M346 155 H300 V470" style="fill:none;stroke:#5aa9ff;stroke-width:2.2"/>`;
    M.deco += `<path class="cksig" d="M170 164 V270 H70 V620 H290" style="fill:none;stroke:#ff5a5a;stroke-width:2.2"/>`;
    M.deco += `<rect x="250" y="470" width="150" height="66" style="fill:rgba(95,211,141,.08);stroke:#8a939b;stroke-width:1.6"/>` + tx(325, 498, 'Decoder', 'lbl b', 'middle') + tx(325, 520, '(판독기)', 'tiny', 'middle') + tx(250, 456, '지시속도(Vp)', 'tiny');
    M.deco += `<rect x="290" y="590" width="150" height="62" style="fill:rgba(255,90,90,.08);stroke:#8a939b;stroke-width:1.6"/>` + tx(365, 616, 'Shaper', 'lbl b', 'middle') + tx(365, 638, 'Limiter', 'tiny', 'middle') + tx(290, 576, '실제속도(Vt)', 'tiny');
    M.deco += `<path class="cksig" d="M400 503 H560" style="fill:none;stroke:#5aa9ff;stroke-width:2.2"/><path class="cksig" d="M440 621 H560" style="fill:none;stroke:#ff5a5a;stroke-width:2.2"/>`;
    M.deco += `<path class="cksig" d="M480 503 V666 H1300 V452" style="fill:none;stroke:#5aa9ff;stroke-width:2"/><path class="cksig" d="M500 621 V680 H1330 V452" style="fill:none;stroke:#ff5a5a;stroke-width:2"/>`;
    M.deco += `<circle cx="480" cy="503" r="4" style="fill:#5aa9ff"/><circle cx="500" cy="621" r="4" style="fill:#ff5a5a"/>`;
    M.deco += `<text id="ckvpv" x="410" y="494" class="tiny" style="fill:#5aa9ff"></text><text id="ckvtv" x="450" y="612" class="tiny" style="fill:#ff6b5a"></text>`;
    M.deco += `<rect x="560" y="430" width="200" height="236" style="fill:rgba(255,207,90,.07);stroke:#8a939b;stroke-width:1.8"/>` + tx(660, 466, '속도비교기', 'lbl b', 'middle') + tx(660, 488, '(Speed Governer', 'tiny', 'middle') + tx(660, 506, 'Driver)', 'tiny', 'middle');
    M.deco += `<text id="ckcon" x="660" y="560" class="lbl" text-anchor="middle">Vp＞Vt 출력ON</text><text id="ckcoff" x="660" y="610" class="lbl" text-anchor="middle">Vp≤Vt 출력OFF</text>`;
    usCircuit(M, [660, 430], 700, 330, true);
    M.deco += aduSvg('ckadu', 1360, 330, 100, 'ADU (차내 신호기)');
    M.deco += `<text id="ckatcst" x="800" y="560" class="tiny"></text>`;
    driveBtns(M, 850, 580);
  },
  tick(s, dt) { atcTick(s, dt); this.paint(s); },
  paint(s) {
    if (!s.root) return;
    const r = s.root, q = id => r.querySelector('#' + id);
    paintAdu(s, 'ckadu', { on: true, vp: vpShow(s), vt: s.vt, stop: s.code === '0' && s.vt > 0.5 });
    const sl = q('ckslp'); if (sl) sl.setAttribute('transform', `translate(${-((s.odo * 1.2) % 36).toFixed(1)} 0)`);
    const rate = parseFloat(s.code) || 0, ph = rate ? (s.T * rate) % 1 : 1, burst = rate && ph < 0.5;
    const cd = q('ckcode'); if (cd) [...cd.children].forEach(x => x.style.opacity = burst ? '.55' : '0');
    const wv = q('ckwave'); if (wv) wv.style.opacity = burst ? '1' : '0';
    const wt = q('ckwavet'); if (wt) wt.textContent = rate ? `990Hz × 1초에 ${s.code}번` : '코드 없음 (정지 신호)';
    const a = q('ckvpv'); if (a) a.textContent = s.code === '0' ? 'Vp 0' : `Vp ${vpOf(s)}`;
    const b = q('ckvtv'); if (b) b.textContent = `Vt ${s.vt.toFixed(0)}`;
    const on = q('ckcon'), off = q('ckcoff'); if (on) { on.style.fill = s.cmp ? GRN : '#5b636b'; off.style.fill = s.cmp ? '#5b636b' : RED; }
    const st = q('ckatcst'); if (st && st.dataset.k !== String(!s.R.US.on)) { st.dataset.k = String(!s.R.US.on); st.innerHTML = atcStatus(s); }
  },
  meter: atcMeter,
};

/* ---------- 그림 7-36 Pick Up Coil ---------- */
FIGS['a36'] = { man: 1,
  title: '[그림 7-36] Pick Up Coil (지시속도 수신)', def: 'c0', batV: 32, code: '0', vref: 'N32', wdesc: ATCW + ' 판독기를 통과한 코드만 해당 지시속도 계전기를 여자시켜요.',
  relays: { K25: { nm: '25KPH' }, K40: { nm: '40KPH' }, K60: { nm: '60KPH' } },
  sc: {
    c0: { n: '정지 신호 — 레일에 지시속도 코드 없음 (0Hz)', code: '0' },
    c50: { n: '25km/h 본선 — 990Hz가 1초에 5.0번', code: '5.0' },
    c66: { n: '40km/h — 990Hz가 1초에 6.6번', code: '6.6' },
    c86: { n: '60km/h — 990Hz가 1초에 8.6번', code: '8.6' },
    psn: { n: 'ATC 전원(B32) 없음 — ATCPSN 차단', code: '6.6', batV: 0 },
  },
  build(M) {
    M.defc = COL.rx;
    M.deco += `<g id="ckpuc"><rect x="60" y="270" width="34" height="34" style="fill:#3b4249;stroke:#c9d1d9;stroke-width:1.6"/><rect x="60" y="396" width="34" height="34" style="fill:#3b4249;stroke:#c9d1d9;stroke-width:1.6"/></g>`
      + `<path d="M94 287 H180 M94 413 H180" style="stroke:#c9d1d9;stroke-width:1.8"/>` + tx(77, 352, 'Pick Up', 'tiny', 'middle') + tx(77, 370, 'Coil', 'tiny', 'middle');
    M.deco += `<rect x="180" y="250" width="150" height="200" style="fill:#121518;stroke:#a5763c;stroke-width:4"/>` + tx(255, 340, '수신기', 'lbl b', 'middle') + tx(255, 364, 'Receiver', 'tiny', 'middle');
    M.src.push(nd(M, [260, 170])); W(M, [260, 170], [260, 250], 'B32', [], { nm: 'B32 (수신기 전원)' }); M.deco += tx(270, 190, 'B32');
    W(M, [330, 350], [380, 350], 'rx', [], { fix: { '330,350': 32 }, on: s => s.code && s.code !== '0' && s.batV > 0, nm: '수신기 출력 (990Hz 코드)' });
    W(M, [380, 350], [380, 250], 'rx'); W(M, [380, 350], [380, 450], 'rx');
    [[250, '5.0', 'K25', '25KPH', '#e8a55a'], [350, '6.6', 'K40', '40KPH', '#e8d84a'], [450, '8.6', 'K60', '60KPH', '#5fd38d']].forEach(([y, f, k, nm, fc]) => {
      W(M, [380, y], [400, y], 'rx');
      Cp(M, 'flt', 'F' + k, [400, y], [490, y], { ln: 'rx', f, fc, lab: f + 'Hz', dk: 'FLT', lp: [0, -24, 'middle'] });
      W(M, [490, y], [520, y], 'rx');
      Cp(M, 'coil', 'C' + k, [520, y], [640, y], { ln: 'rx', rel: k, lab: nm, dk: 'KPH' });
      W(M, [640, y], [700, y], 'N32', [], { nm: 'N32' });
      // 계전기 a접점 → Speed Governer GATE
      Cp(M, 'c', 'A' + k, [780, y], [900, y], { ln: 'g32', rel: k, nc: 'a', lab: nm, dk: 'KPHa' });
      W(M, [900, y], [1000, y], 'g32', [], { nm: nm + ' → GATE' });
      Cp(M, 'ld', 'G' + k, [1000, y], [1000, y + 26], { ln: 'g32', dk: 'GATE' }); GN(M, [1000, y + 26]);
    });
    W(M, [700, 250], [700, 350], 'N32'); W(M, [700, 350], [700, 450], 'N32'); W(M, [700, 450], [700, 520], 'N32'); GN(M, [700, 520]); M.deco += tx(710, 515, 'N32');
    M.src.push(nd(M, [780, 170])); W(M, [780, 170], [780, 250], 'B32', [], { nm: 'B32' }); W(M, [780, 250], [780, 350], 'B32'); W(M, [780, 350], [780, 450], 'B32'); M.deco += tx(790, 190, 'B32');
    M.deco += `<rect x="1000" y="220" width="200" height="290" style="fill:#121518;stroke:#c9d1d9;stroke-width:1.8"/>` + tx(1100, 300, 'Speed', 'lbl b', 'middle') + tx(1100, 326, 'Governer', 'lbl b', 'middle') + tx(1100, 352, 'GATE', 'lbl b', 'middle')
      + tx(1100, 420, '지시속도 Vp', 'tiny', 'middle') + `<text id="ckgate" x="1100" y="462" class="lbl b" text-anchor="middle" style="font-size:26px"></text>`;
    M.deco += tx(730, 560, '그림의 계전기 → GATE 선은 계전기 a접점으로 풀어 그렸어요 (해석)', 'tiny dim');
    M.deco += aduSvg('ckadu', 1420, 330, 96, 'ADU (차내 신호기)');
    // 레일 코드 (1초 동안)
    M.deco += `<rect x="40" y="560" width="620" height="110" rx="6" style="fill:#0f1215;stroke:#3b4249"/>` + tx(54, 584, '레일 → Pick Up Coil : 990Hz 지시속도 코드 (1초 동안)', 'tiny') + `<g id="ckpulse"></g><line id="ckph" x1="60" y1="596" x2="60" y2="660" style="stroke:#fff;stroke-width:1.6"/>`;
  },
  init(s) { s.lastCode = null; },
  tick(s) { if (s.lastCode !== s.code) this.paint(s); const ph = (s.T % 1), x = 60 + ph * 580, l = s.root && s.root.querySelector('#ckph'); if (l) { l.setAttribute('x1', x.toFixed(1)); l.setAttribute('x2', x.toFixed(1)); } const rate = parseFloat(s.code) || 0, on = rate && ((s.T * rate) % 1) < 0.5, pc = s.root && s.root.querySelector('#ckpuc'); if (pc) [...pc.children].forEach(r => { r.style.fill = on ? '#e8b04a' : '#3b4249'; }); },
  paint(s) {
    if (!s.root) return; s.lastCode = s.code;
    const rate = parseFloat(s.code) || 0, g = s.root.querySelector('#ckpulse');
    if (g) {
      let h = `<line x1="60" y1="640" x2="640" y2="640" style="stroke:#3b4249"/>`;
      if (!rate) h += tx(350, 630, '코드 없음 — 정지 신호 (ADU 15)', 'tiny', 'middle', `style="fill:${RED}"`);
      else { const per = 580 / rate; for (let t = 0; t < 580 - 1; t += per) { const w = Math.min(per / 2, 580 - t); let d = `M${60 + t} 640`; for (let u = 0; u < w; u += 6) d += ` l3 -16 l3 16`; h += `<path d="${d}" style="fill:none;stroke:#5aa9ff;stroke-width:1.4"/>`; } h += tx(640, 662, `1초에 ${s.code}번 켜졌다 꺼짐 → ${VPK[s.code]}km/h`, 'tiny', 'end', 'style="fill:#5aa9ff"'); }
      g.innerHTML = h;
    }
    const gt = s.root.querySelector('#ckgate'); const k = ['K25', 'K40', 'K60'].find(x => s.R[x].on); if (gt) gt.textContent = k ? s.R[k].nm.replace('KPH', ' km/h') : '—';
    paintAdu(s, 'ckadu', { on: s.batV > 0, vp: k ? +s.R[k].nm.replace('KPH', '') : 15, vt: 0 });
  },
  meter(s) {
    const k = ['K25', 'K40', 'K60'].find(x => s.R[x].on);
    return `ATC 전원 ${s.batV > 0 ? 'B32 DC 32V' : `<tspan style="fill:${RED}">없음</tspan>`} · 레일 코드 <tspan style="fill:#5aa9ff">${s.code === '0' ? '없음 (0Hz)' : s.code + 'Hz'}</tspan> · 여자된 지시속도 계전기 ${k ? `<tspan style="fill:${GRN}">${s.R[k].nm}</tspan>` : '없음'} · ADU ${k ? s.R[k].nm.replace('KPH', '') : 15} 현시`;
  },
};
// 7-36: 계전기가 바뀌면 GATE · ADU 다시 칠함
FIGS['a36'].tick = (orig => function (s, dt) { orig.call(this, s, dt); const k = ['K25', 'K40', 'K60'].map(x => +s.R[x].on).join(''); if (k !== s.lastK) { s.lastK = k; this.paint(s); } })(FIGS['a36'].tick);

/* ---------- 그림 7-41 전원 공급 회로 ---------- */
FIGS['a41'] = { man: 1,
  title: '[그림 7-41] ATC 전원 공급 회로', def: 'ok', batV: 100, ms: 'F', vref: 'N32 · 100선',
  wdesc: '103선은 DC 100V(기동 후 SIV 출력), 전원 공급 장치를 거친 B32는 DC 32V, B15는 DC 15V예요. 누른 선의 전압이 실시간으로 바뀝니다.',
  relays: { HCR: { nm: 'HCR', ext: 1, def: 1, t1: '여자 (전부 운전실)', t0: '무여자 (후부 운전실)' } },
  sc: {
    ok: { n: '전부 운전실 · 전·후진 핸들 F (정상)', ms: 'F', psu: 1 },
    off: { n: 'ATCN 차단 상태 — 눌러서 투입해 보세요', ms: 'F', off: ['ATCN'], psu: 0 },
    msoff: { n: '전부 운전실 · 전·후진 핸들 OFF — HCR(a)로 전원 공급', ms: 'OFF', psu: 1 },
    rear: { n: '후부 운전실 (HCR 무여자) · 전·후진 핸들 OFF', ms: 'OFF', rel: { HCR: 0 }, psu: 0 },
    psn: { n: 'ATCPSN 차단 (과부하로 트립)', ms: 'F', off: ['ATCPSN'], psu: 0 },
    cos: { n: 'ATCCOS 차단 취급', ms: 'F', off: ['ATCCOS'], psu: 1 },
  },
  init(s) { s.psu = !!s.sc.psu; },
  build(M) {
    M.defc = COL['103'];
    M.src.push(nd(M, [40, 90])); W(M, [40, 90], [180, 90], '103'); W(M, [180, 90], [320, 90], '103'); M.deco += tx(150, 80, '103');
    Cp(M, 'nfb', 'ATCN', [180, 90], [180, 200], { ln: 'a1', at: 145, lab: 'ATCN', click: 1, dk: 'ATCN' });
    W(M, [180, 200], [180, 230], 'a1', [], { nm: 'ATCN 뒤 (DC 100V)' });
    Cp(M, 'ms', 'MS10', [180, 230], [180, 330], { ln: 'a1', pos: ['F', 'N', 'R'], lab: 'MS10(F.N.R)', click: 1, dk: 'MS10' });
    W(M, [180, 230], [110, 230], 'a1', [], { nm: 'ATCN 뒤 (DC 100V)' });
    Cp(M, 'c', 'HCRa', [110, 230], [110, 330], { ln: 'a1', rel: 'HCR', nc: 'a', lab: 'HCR', click: 'HCR', dk: 'HCRatc', lp: [-26, 5, 'end'] });
    W(M, [110, 330], [180, 330], 'a2', [], { nm: '전원 공급 장치 입력 (DC 100V)' });
    W(M, [180, 330], [340, 460], 'a2', [[180, 460]], { nm: '전원 공급 장치 입력 (DC 100V)' });
    M.deco += `<rect x="300" y="400" width="490" height="190" rx="4" style="fill:rgba(232,165,90,.10);stroke:#e8a55a;stroke-width:2"/>` + tx(545, 428, '전원공급장치 (P.S.U)', 'lbl b', 'middle');
    Cp(M, 'nfb', 'ATCPSN', [340, 460], [450, 460], { ln: 'a2', lab: 'ATCPSN', click: 1, dk: 'ATCPSN', lp: [0, 36, 'middle'] });
    W(M, [450, 460], [490, 460], 'a2', [], { nm: '전원 공급 장치 입력 (DC 100V)' });
    Cp(M, 'ld', 'PSU', [490, 460], [490, 530], { ln: 'a2', dk: 'PSU', fix: { '770,440': 32, '770,560': 15 }, on: s => s.psu }); GN(M, [490, 530]);
    M.deco += `<rect x="560" y="448" width="120" height="66" style="fill:#121518;stroke:#c9d1d9;stroke-width:1.4"/>` + [0, 1, 2, 3, 4, 5].map(i => `<line x1="${572 + i * 12}" y1="458" x2="${572 + i * 12}" y2="504" style="stroke:#8a939b;stroke-width:3"/>`).join('') + `<rect x="652" y="458" width="18" height="46" rx="3" style="fill:#3b4f6b;stroke:#5aa9ff"/>`
      + tx(620, 534, '인버터 · 변압기 · 정류', 'tiny', 'middle') + `<text id="ckpsu" x="620" y="560" class="tiny" text-anchor="middle"></text>`;
    [[440, 'B32'], [500, 'N32'], [560, 'B15']].forEach(([y, t]) => { M.deco += tx(800, y - 8, t, 'tiny'); });
    W(M, [770, 440], [960, 440], 'B32', [], { nm: 'B32 (DC 32V)' });
    W(M, [770, 500], [1010, 500], 'N32', [], { nm: 'N32 (DC 32V −)' }); GN(M, [770, 500]);
    W(M, [770, 560], [1360, 560], 'B15', [], { nm: 'B15 (DC 15V)' });
    M.top += [440, 500, 560].map(y => `<circle cx="770" cy="${y}" r="9" style="fill:#0b0d0f;stroke:#c9d1d9;stroke-width:1.6"/>`).join('');
    // B32 · N32 세로선
    W(M, [960, 440], [960, 280], 'B32', [], { nm: 'B32 (DC 32V)' }); W(M, [960, 280], [960, 140], 'B32', [], { nm: 'B32 (DC 32V)' }); W(M, [960, 440], [960, 670], 'B32', [], { nm: 'B32 (DC 32V)' });
    W(M, [1010, 500], [1010, 470], 'N32', [], { nm: 'N32' }); W(M, [1010, 470], [1010, 320], 'N32', [], { nm: 'N32' }); W(M, [1010, 320], [1010, 180], 'N32', [], { nm: 'N32' }); W(M, [1010, 500], [1010, 630], 'N32', [], { nm: 'N32' });
    // 수신기: B32 → M.S(F) → ATCCOS
    W(M, [960, 140], [1040, 140], 'B32', [], { nm: 'B32 (DC 32V)' });
    Cp(M, 'ms', 'MSF', [1040, 140], [1120, 140], { ln: 'B32', pos: ['F'], lab: 'M.S(F)', click: 1, dk: 'MSF' });
    W(M, [1120, 140], [1170, 140], 'B32', [], { nm: 'M.S(F) ~ ATCCOS' });
    Cp(M, 'sw', 'ATCCOS', [1170, 140], [1250, 140], { ln: 'B32', lab: 'ATCCOS', click: 1, dk: 'ATCCOS' });
    W(M, [1250, 140], [1310, 140], 'B32', [], { nm: 'B32 (수신기)' });
    const dev = (id, yb, yn, top, bot, lab, dk) => {
      M.deco += `<rect x="1300" y="${top}" width="260" height="${bot - top}" style="fill:#121518;stroke:#8a939b;stroke-width:1.6"/>`;
      Cp(M, 'ld', id, [1310, yb], [1310, yn], { ln: 'B32', lab, dk, lp: [120, 5, 'middle'] });
      W(M, [1310, yn], [1010, yn], 'N32', [], { nm: 'N32' });
    };
    dev('RCV', 140, 180, 100, 205, '수신기 Receiver', 'RCV');
    W(M, [960, 280], [1310, 280], 'B32', [], { nm: 'B32 (DC 32V)' }); dev('SGD', 280, 320, 245, 350, '속도비교기 Speed Governer Driver', 'SGD');
    W(M, [960, 440], [1310, 440], 'B32', [], { nm: 'B32 (DC 32V)' }); dev('RLY', 440, 470, 400, 500, 'EBR · US · BA · ACK · YARD2 · VZ', 'RLY'); M.deco += tx(1430, 486, '계전기', 'tiny', 'middle');
    // ADU: B32 · N32 · B15
    M.deco += `<rect x="1300" y="520" width="260" height="170" style="fill:none;stroke:#8a939b;stroke-width:1.2;stroke-dasharray:4 4"/>`;
    W(M, [960, 670], [1330, 670], 'B32', [], { nm: 'B32 (ADU)' });
    Cp(M, 'ld', 'ADU', [1330, 670], [1330, 630], { ln: 'B32', dk: 'ADU', lab: 'ADU', lp: [-24, -118, 'start'] });
    W(M, [1330, 630], [1010, 630], 'N32', [], { nm: 'N32' });
    W(M, [1360, 560], [1360, 590], 'B15', [], { nm: 'B15 (DC 15V)' });
    Cp(M, 'ld', 'ADU15', [1360, 590], [1360, 630], { ln: 'B15', dk: 'ADU' });
    W(M, [1360, 630], [1330, 630], 'N32', [], { nm: 'N32' });
    M.deco += aduSvg('ckadu', 1470, 605, 58);
  },
  tick(s) {
    const e = s.psuE || (s.psuE = s.M.E.find(x => x.id === 'PSU'));
    const want = s.cur.has(e);
    if (want !== s.psu && !s.psuP) {
      s.psuP = 1;
      s.ev.push({ at: s.T + (want ? 0.6 : 0.15), fn: () => { s.psuP = 0; const w = s.cur.has(e); if (w !== s.psu) { s.psu = w; logEv(s, w ? '전원 공급 장치 → DC 32V · DC 15V 출력' : '전원 공급 장치 정지 → B32 · B15 무가압'); update(s); } } });
    }
    const k = s.psu + ':' + s.cur.size; if (k !== s.pk) { s.pk = k; this.paint(s); }
  },
  paint(s) {
    if (!s.root) return;
    const has = id => [...s.cur].some(e => e.id === id), adu = has('ADU') && has('ADU15');
    paintAdu(s, 'ckadu', { on: adu, vp: 25, vt: 0, yard: true });
    const t = s.root.querySelector('#ckpsu'); if (t) { t.textContent = s.psu ? 'DC 32V · DC 15V 출력 중' : '정지 (입력 없음)'; t.style.fill = s.psu ? GRN : '#8a939b'; }
  },
  ldTxt(s, e) {
    const on = s.cur.has(e);
    if (e.id === 'PSU') return on ? (s.psu ? '<b class="g">DC 100V 입력 → DC 32V · DC 15V 출력</b>' : '입력 받는 중 (곧 출력)') : '입력 없음 → 출력 없음';
    if (e.id === 'ADU' || e.id === 'ADU15') return on ? '<b class="g">전원 있음</b> → YARD등 · 25km/h 현시 (기동 시 구내운전 설정)' : '전원 없음 (소등)';
    return on ? '<b class="g">전원 공급 중 (동작)</b>' : '전원 없음 (정지)';
  },
  meter(s) {
    const has = id => [...s.cur].some(e => e.id === id);
    const ok = x => x ? `<tspan style="fill:${GRN}">동작</tspan>` : '<tspan style="fill:#8a939b">꺼짐</tspan>';
    return `전·후진 핸들(MS) ${s.st.MS} · HCR ${s.R.HCR.on ? '여자' : '무여자'} · 전원 공급 장치 ${s.psu ? `<tspan style="fill:${GRN}">32V · 15V 출력</tspan>` : '정지'} · 수신기 ${ok(has('RCV'))} · 속도비교기 ${ok(has('SGD'))} · 계전기 ${ok(has('RLY'))} · ADU ${ok(has('ADU'))}`;
  },
};

/* =========================================================
   ATC 그림 7-45 · 7-47 · 7-48 · 7-49 · 7-54 · 7-57 · 7-60 · 7-46 (전기동차 구조 및 기능 7.3.4 ~ 7.3.6)
   - 그림에 코일이 그려진 계전기는 전기 흐름으로 여자, 코일이 없는 계전기는 그림 밖 조건
     (궤도 코드 · 열차 속도 · 제동 핸들)으로 맞춤 → atcRule
   - 직접 조작 (F.man): 코일을 누르면 여자/무여자, 그림에 코일이 없는 계전기는 접점을 눌러 바꿈
   ========================================================= */
VPK['16.8'] = 0;
Object.assign(COL, { n20: '#5aa9ff', cap: '#d36bd8', b103: '#ff5a5a' });
const RXF = { '3.2': 'YARD2', '5.0': 'K25', '6.6': 'K40', '8.6': 'K60', '10.8': 'K70', '13.6': 'K80', '16.8': 'YCR', '20.4': 'K100' };
const KREL = ['K25', 'K40', 'K60', 'K70', 'K80', 'YCR', 'K100'];
const CODEN = { '0': '정지 신호 (코드 없음)', '3.2': '구내 경계 3.2Hz (YARD)', '5.0': '25km/h 5.0Hz', '6.6': '40km/h 6.6Hz', '8.6': '60km/h 8.6Hz', '10.8': '70km/h 10.8Hz', '13.6': '80km/h 13.6Hz', '16.8': 'YCR 16.8Hz', '20.4': '100km/h 20.4Hz' };
const rxCode = s => (s.st.ATCCOS === false || s.rxOff || s.pow === false) ? '0' : (s.code || '0');
const ATCRD = { US: 'US', ACK: 'ACK', VZ: 'VZ', BA: 'BA', ATCEBR: 'ATCEBR', SC: 'SC', SS: 'SS', YARD2: 'YARD2', YARD1: 'YARD1', K25: '25KPH', K40: '40KPH', K60: '60KPH', K70: '70KPH', K80: '80KPH', K100: '100KPH', YCR: 'YCR' };
// show: 아래 칩에 보일 계전기, coil: 이 그림에 코일이 그려진 계전기 (전기 흐름으로 여자)
function atcRels(show, coil, extra) {
  const o = {};
  Object.entries(ATCRD).forEach(([k, nm]) => { o[k] = { nm, sync: 1, ext: coil.includes(k) ? 0 : 1, hide: !show.includes(k) }; });
  o.ACK.ext = 1; o.ACK.t1 = '여자 (제동 1~7단)'; o.YARD2.keep = 1;
  return Object.assign(o, extra || {});
}
function atcRule(s, k, R) {
  const on = x => !!(s.R[x] && s.R[x].on), rx = rxCode(s), pw = s.pow !== false;
  if (KREL.includes(k)) return pw && RXF[rx] === k;
  switch (k) {
    case 'SC': return KREL.some(on);
    case 'YARD2': return rx === '3.2' && pw ? true : on('SC') ? false : R.on;
    case 'YARD1': return on('YARD2');
    case 'VZ': return pw && s.vt < 5;
    case 'US': return pw && s.cmp && (R.on || on('ACK'));
    case 'SS': return pw && !on('YARD2') && (!on('SC') || on('YCR')) && ((on('ACK') && on('VZ')) || R.on);
    case 'BA': return pw && s.dec >= 2.4;
    case 'ATCEBR': return pw && (on('VZ') || on('BA') || s.capQ > 0 || (R.on && on('US')));
    case 'ACK': return s.mode === 'B';
  }
  return null;
}
function atcSync(s) {
  let any = false;
  for (let n = 0; n < 8; n++) {
    let ch = false;
    Object.entries(s.R).forEach(([k, R]) => {
      if (!R.sync || !R.ext || R.man != null) return;
      const w = atcRule(s, k, R);
      if (w != null && w !== R.on) { R.on = w; R.pend = null; ch = true; if (!R.hide) logEv(s, `${R.nm} ${rTxt(R)}`); }
    });
    if (!ch) break; any = true;
  }
  return any;
}
const powNow = s => { const P = s.F.pwr; if (!P) return true; return ((s.Vn || {})[P] || 0) > 5; };
function atcInit2(s) {
  const sc = s.sc; s.vt = sc.vt || 0; s.mode = sc.mode || 'N'; s.odo = 0; s.capQ = 3; s.dec = 0; s.pow = true; s.cmp = false; s.rear = sc.rear || 0;
  if (s.R.ACK) s.R.ACK.on = s.mode === 'B';
  s.cmp = vpOf(s) > s.vt;
}
function atcSettle(s) {
  let ch = false;
  const p = powNow(s); if (p !== s.pow) { s.pow = p; ch = true; }
  if (s.F.post && s.F.post(s)) ch = true;
  const c = vpOf(s) > s.vt; if (c !== s.cmp) { s.cmp = c; ch = true; }
  return atcSync(s) || ch;
}
function atcTick2(s, dt) {
  const on = x => !!(s.R[x] && s.R[x].on), cos = s.st.ATCCOS === false;
  const us = s.R.US ? on('US') : true;
  const sb = s.R.ATCSBR ? on('ATCSBR') : (!us && !cos);
  const eb = s.R.EMR1 ? !on('EMR1') : (s.R.ATCEBR ? !on('ATCEBR') && !cos : false);
  const pw = s.R.BR ? on('BR') : (us || cos);
  let a = eb ? -4.5 : (sb || s.mode === 'B') ? (s.sc.weak ? -1.4 : -3) : (s.mode === 'P' && pw && !eb) ? 2.4 : -0.25;
  if (s.vt <= 0.01 && a < 0) a = 0;
  s.dec = a < -1 ? -a : 0;
  s.vt = Math.max(0, Math.min(105, s.vt + a * dt)); s.odo += s.vt * dt;
  s.eb = eb; s.sb = sb;
  let ch = false;
  if (s.R.US) { const q0 = s.capQ; s.capQ = on('US') && s.pow ? 3 : Math.max(0, s.capQ - dt); if ((q0 > 0) !== (s.capQ > 0)) ch = true; }
  const p = powNow(s); if (p !== s.pow) { s.pow = p; ch = true; logEv(s, p ? 'ATC 전원 (B32) 들어옴' : 'ATC 전원 (B32) 끊김'); }
  if (s.F.post && s.F.post(s)) ch = true;
  const vp = vpOf(s), want = s.cmp ? vp > s.vt : vp > s.vt + 0.4;
  if (want !== s.cmp) { s.cmp = want; ch = true; logEv(s, want ? '속도비교기 출력 ON (Vp > Vt)' : '속도비교기 출력 OFF (Vp ≤ Vt)'); }
  if (atcSync(s)) ch = true;
  if (ch) update(s);
  if (Math.floor(s.T * 5) !== Math.floor((s.T - dt) * 5) && s.M.E.some(e => e.k === 'td' && s.gt[e.id] > 0 && (e.off ? s.gs[e.id] : !s.gs[e.id]))) syncSyms(s);
  if (s.F.paint) s.F.paint(s);
}
const atcAct2 = (s, e, how) => {
  if (how !== 'down') return false;
  if (e.k === 'btn' && e.m) { setMode(s, e.m); return true; }
  if (e.k === 'btn' && e.cd != null) { if (s.code !== e.cd) { s.code = e.cd; logEv(s, `궤도회로 → ${CODEN[e.cd]} 송신`); s.puT = s.T; update(s); } return true; }
  if (e.click === 'ACK') { setMode(s, s.mode === 'B' ? 'N' : 'B'); return true; }
  return false;
};
const atcCmd2 = (s, a, id, v) => {
  if (a === 'mode') { setMode(s, v); return true; }
  if (a === 'vt') { s.vt = +v; return true; }
  if (a === 'cos') { s.st.ATCCOS = v === '1'; logEv(s, `ATCCOS ${s.st.ATCCOS ? '정상 위치' : '차단 취급'}`); update(s); return true; }
  if (a === 'pbx') { s.st[id] = v === '1'; logEv(s, `${id} ${s.st[id] ? '누름' : '뗌'}`); update(s); return true; }
  return false;
};
const atcSym2 = (s, e) => {
  if (e.k !== 'btn' || !e.t) return '';
  const [x, y, w, h] = e.box, on = e.m ? s.mode === e.m : s.code === e.cd;
  const c = on ? (e.cd != null ? '#5aa9ff' : GRN) : '#5b636b';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:${on ? (e.cd != null ? 'rgba(90,169,255,.2)' : 'rgba(95,211,141,.18)') : '#121518'};stroke:${c};stroke-width:1.6"/>` + e.t.split('|').map((t, i, a) => `<text x="${x + w / 2}" y="${y + h / 2 + 5 + (i - (a.length - 1) / 2) * 15}" class="tiny" text-anchor="middle" style="fill:${on ? c : '#c9d1d9'}">${t}</text>`).join('');
};
const codeBtns = (M, x, y, list, w = 112, h = 36, gap = 8, vert = false) => list.forEach(([cd, t], i) => BTN(M, 'Cd' + i, vert ? x : x + i * (w + gap), vert ? y + i * (h + gap) : y, w, h, { cd, t, dk: 'CodeBtn' }));
const atcStat2 = s => {
  const on = x => !!(s.R[x] && s.R[x].on), cos = s.st.ATCCOS === false;
  const t = [];
  if (s.pow === false) t.push(`<tspan style="fill:${RED}">ATC 전원 없음 → ADU 무현시</tspan>`);
  if (s.eb) t.push(`<tspan style="fill:${RED}">ATC 비상제동</tspan>`);
  else if (s.sb) t.push(`<tspan style="fill:${RED}">ATC 상용 7단 제동 · 동력운전 차단</tspan>`);
  if (cos) t.push(`<tspan style="fill:#ff9f4d">ATCCOS 차단 운전 (지령운전 45km/h 이하${s.vt > 15 ? ' · 속도초과 경보음' : ''})</tspan>`);
  if (on('SS')) t.push(`<tspan style="fill:#ffcf5a">확인 운전 (정지 후 진행 · 15km/h)</tspan>`);
  if (on('YARD2')) t.push(`<tspan style="fill:#ffcf5a">구내 운전 (YARD · 25km/h)</tspan>`);
  if (!t.length) t.push(`<tspan style="fill:${GRN}">정상 운전</tspan>`);
  return t.join(' · ');
};
const atcMeter2 = s => `궤도 코드 <tspan style="fill:#5aa9ff">${CODEN[rxCode(s)]}</tspan> · Vp <tspan style="fill:#5aa9ff">${vpOf(s) || '0'}</tspan> · Vt <tspan style="fill:#ff6b5a">${s.vt.toFixed(0)} km/h</tspan>${s.dec ? ` · 감속도 ${s.dec.toFixed(1)} km/h/s` : ''} · ` + atcStat2(s);
function atcPaint2(s) {
  if (!s.root) return;
  const on = x => !!(s.R[x] && s.R[x].on);
  if (s.root.querySelector('#ckadu')) paintAdu(s, 'ckadu', { on: s.pow !== false, vp: vpShow(s), vt: s.vt, stop: !vpOf(s) && !on('SS'), yard: on('YARD2') });
  const st = s.root.querySelector('#ckatcst'); if (st) { const h = atcStat2(s); if (st.dataset.k !== h) { st.dataset.k = h; st.innerHTML = h; } }
  // Pick Up Coil 반응: 코드가 바뀌면 파동이 퍼짐, 코드 주기로 깜박임
  const pu = s.root.querySelectorAll('[data-puc]'); if (pu.length) {
    const rate = parseFloat(rxCode(s)) || 0, ph = rate ? (s.T * rate) % 1 : 1, burst = rate && ph < 0.5;
    pu.forEach(el => { el.style.fill = burst ? '#ffcf5a' : '#3b3320'; el.style.stroke = burst ? '#fff' : '#8a7a40'; });
    const wv = s.root.querySelectorAll('[data-puw]'); wv.forEach(el => { el.style.opacity = burst ? '1' : '0'; });
    const rg = s.root.querySelector('#ckpur'); if (rg) { const k = Math.min(1, (s.T - (s.puT || -9)) / 1.2); rg.setAttribute('r', (10 + k * 70).toFixed(1)); rg.style.opacity = (1 - k).toFixed(2); }
    const t = s.root.querySelector('#ckput'); if (t) t.textContent = rate ? `990Hz × 1초에 ${rxCode(s)}번` : (s.st.ATCCOS === false ? '수신기 전원 없음 → 코드 0' : '코드 없음 (정지 신호)');
  }
}
// 원형 Pick Up Coil · 파동 (그림 7-46 · 7-47 · 7-57)
const pucSvg = (x, y) => `<rect data-puc="1" x="${x}" y="${y - 22}" width="18" height="18" style="fill:#3b3320;stroke:#8a7a40;stroke-width:1.4"/><rect data-puc="1" x="${x}" y="${y + 4}" width="18" height="18" style="fill:#3b3320;stroke:#8a7a40;stroke-width:1.4"/>`
  + `<circle id="ckpur" cx="${x + 9}" cy="${y}" r="10" style="fill:none;stroke:#5aa9ff;stroke-width:2;opacity:0"/>`
  + `<path data-puw="1" d="M${x + 24} ${y} q5 -8 10 0 t10 0 t10 0" style="fill:none;stroke:#5aa9ff;stroke-width:2;opacity:0"/>`;
const ATC2 = { batV: 32, man: 1, spd: 2.5, code: '6.6', vref: 'N32', wdesc: ATCW, init: atcInit2, settle: atcSettle, act: atcAct2, cmd: atcCmd2, sym: atcSym2, sync: (s, k, R) => atcRule(s, k, R), meter: atcMeter2,
  tick(s, dt) { atcTick2(s, dt); }, paint: atcPaint2 };
// 후부 TC차 (Y선): Y선 전압 +면 하부 코일(무여자), −20V면 상부 코일(여자)
const rearPost = (yk) => s => { const v = (s.Vn || {})[yk] || 0, r = v > 5 ? 0 : v < -5 ? 1 : s.rear; if (r !== s.rear) { s.rear = r; logEv(s, `후부 TC차 YARD2 ${r ? '여자 (−20V · Y선)' : '무여자 (B32 · Y선)'}`); } return false; };
const rearBox = (x, y, w = 200, h = 56) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" style="fill:#0f1a14;stroke:#8a939b;stroke-width:1.6"/>` + tx(x + w / 2, y + 22, '후부TC차 (Y선)', 'tiny', 'middle') + `<text id="ckrear" x="${x + w / 2}" y="${y + 44}" class="tiny" text-anchor="middle"></text>`;
const paintRear = s => { const t = s.root && s.root.querySelector('#ckrear'); if (t) { t.textContent = `YARD2 ${s.rear ? '여자' : '무여자'}`; t.style.fill = s.rear ? '#ffcf5a' : '#8a939b'; } };

/* ---------- 그림 7-45 ATCEBR 여자회로 ---------- */
FIGS['a45'] = Object.assign({}, ATC2, {
  title: '[그림 7-45] ATCEBR 여자회로', def: 'run', code: '8.6', pwr: '300,90',
  relays: atcRels(['ATCEBR', 'US', 'BA', 'VZ', 'ACK'], ['ATCEBR', 'BA']),
  sc: {
    run: { n: '60km/h 구간 · 40km/h 역행 (상부 코일로 유지)', code: '8.6', vt: 40, mode: 'P', rel: { US: 1, ATCEBR: 1 } },
    start: { n: '기동 — 정지 상태 (VZ 여자 → 하부 코일)', code: '6.6', vt: 0, mode: 'N' },
    over: { n: '속도 초과 → 7단 제동 · 감속도 충분 (BA 여자)', code: '6.6', vt: 46, mode: 'P', rel: { US: 1, ATCEBR: 1 } },
    weak: { n: '속도 초과 → 제동력 부족 (2.4km/h/s 미달)', code: '6.6', vt: 46, mode: 'P', weak: 1, rel: { US: 1, ATCEBR: 1 } },
    psn: { n: 'ATCPSN 차단 (ATC 전원 없음)', code: '8.6', vt: 40, mode: 'N', rel: { US: 1, ATCEBR: 1 }, off: ['ATCPSN'] },
  },
  build(M) {
    M.defc = COL.B32;
    M.src.push(nd(M, [40, 90])); M.deco += tx(36, 70, '전원') ;
    Cp(M, 'nfb', 'ATCN', [40, 90], [150, 90], { lab: 'ATCN', click: 1, dk: 'ATCN', ln: 'B32' });
    W(M, [150, 90], [170, 90], 'B32', [], { nm: 'ATCN ~ ATCPSN' });
    Cp(M, 'nfb', 'ATCPSN', [170, 90], [270, 90], { lab: 'ATCPSN', click: 1, dk: 'ATCPSN', ln: 'B32' });
    W(M, [270, 90], [300, 90], 'B32', [], { nm: 'B32 (DC 32V)' }); M.deco += tx(306, 74, 'B32') + dashV(160, 40, 140);
    M.deco += tx(20, 150, '(ATCN · ATCPSN 뒤 전원 공급 장치가 만든 DC 32V)', 'tiny dim');
    // B32 세로선
    [[90, 225], [225, 370]].forEach(([a, b]) => W(M, [300, a], [300, b], 'B32', [], { nm: 'B32 (DC 32V)' }));
    // 운행 중: B32 → ATCEBR(a) → US(a) → 3초 Time Delay → 상부 코일
    Cp(M, 'c', 'EBRa', [300, 90], [540, 90], { rel: 'ATCEBR', nc: 'a', lab: 'ATCEBR', dk: 'ATCEBRa', ln: 'B32' });
    Cp(M, 'c', 'USa', [540, 90], [700, 90], { rel: 'US', nc: 'a', lab: 'US', dk: 'USa', ln: 'B32' });
    Cp(M, 'td', 'TD', [700, 90], [960, 90], { box: [740, 62, 180, 56], td: 3, off: 1, hold: 'ATCEBR', t: '3초 Time|Delay', fill: 'rgba(90,169,255,.12)', dk: 'TD3', ln: 'B32' });
    W(M, [960, 90], [1040, 170], 'B32', [[1000, 90], [1000, 170]], { nm: '3초 Time Delay 출력', fix: { '960,90': 32 }, on: s => !!(s.gs && s.gs.TD) && s.pow !== false });
    Cp(M, 'coil', 'EBRu', [1040, 170], [1160, 170], { rel: 'ATCEBR', lab: 'ATCEBR 상부 Coil', dk: 'EBRu', ln: 'B32' });
    W(M, [1160, 170], [1300, 170], 'N32', [], { nm: 'N32' });
    // BA(a) → 하부 코일
    W(M, [540, 90], [540, 170], 'B32', [], { nm: 'ATCEBR(a) 뒤' });
    Cp(M, 'c', 'BAa', [540, 170], [740, 170], { rel: 'BA', nc: 'a', lab: 'BA', dk: 'BAa', ln: 'B32' });
    W(M, [740, 170], [740, 260], 'B32', [], { nm: '하부 코일 쪽' });
    // 하부 코일 선 (VZ 공통 단자 → 하부 코일)
    W(M, [500, 260], [740, 260], 'B32', [], { nm: '하부 코일 쪽' }); W(M, [740, 260], [900, 260], 'B32', [], { nm: '하부 코일 쪽' }); W(M, [900, 260], [1040, 260], 'B32', [], { nm: '하부 코일 쪽' });
    Cp(M, 'coil', 'EBRl', [1040, 260], [1160, 260], { rel: 'ATCEBR', lab: 'ATCEBR 하부 Coil', dk: 'EBRl', ln: 'B32', lp: [0, 34, 'middle'] });
    W(M, [1160, 260], [1200, 260], 'N32', [], { nm: 'N32' }); W(M, [1200, 260], [1300, 260], 'N32', [], { nm: 'N32' });
    M.deco += `<rect x="1022" y="138" width="156" height="148" rx="4" style="fill:none;stroke:#5fd38d;stroke-width:1;stroke-dasharray:4 4"/>`;
    // C5 (하부 코일과 병렬)
    W(M, [900, 260], [900, 330], 'B32', [], { nm: 'C5 회로' });
    Cp(M, 'res', 'R5', [900, 330], [1000, 330], { dk: 'C5', ln: 'B32' });
    Cp(M, 'cap', 'C5', [1000, 330], [1200, 330], { lab: 'C5', dk: 'C5', ln: 'B32', lp: [0, 34, 'middle'] });
    W(M, [1200, 330], [1200, 260], 'N32', [], { nm: 'N32' });
    // VZ 전환 접점: 여자(정지) → B32 / 무여자 → BA 전환 접점 쪽
    W(M, [300, 225], [450, 225], 'B32', [], { nm: 'B32 → VZ(a)' });
    CX(M, 'VZc', 'VZ', [500, 260], [450, 225], [450, 295], { ln: 'B32', lnb: 'cap', dk: 'VZc', lp: [-62, 5, 'end'] });
    W(M, [450, 295], [440, 540], 'cap', [[450, 315], [620, 315], [620, 540]], { nm: 'VZ(b) ~ BA 전환 접점' });
    // US 전환 접점: 여자 → B32로 콘덴서 충전 / 무여자 → BA 전환 접점 쪽
    W(M, [300, 370], [450, 370], 'B32', [], { nm: 'B32 → US(a)' });
    CX(M, 'USc', 'US', [500, 405], [450, 370], [450, 440], { ln: 'B32', lnb: 'cap', dk: 'USc', lp: [-62, 5, 'end'] });
    W(M, [500, 405], [760, 405], 'cap', [], { nm: '콘덴서 (4000µF · 9500µF)' }); W(M, [760, 405], [880, 405], 'cap', [], { nm: '콘덴서 (4000µF · 9500µF)' });
    W(M, [450, 440], [440, 480], 'cap', [[450, 470], [440, 470]], { nm: 'US(b) ~ BA(a)' });
    Cp(M, 'cap', 'C4000', [760, 405], [760, 600], { lab: '4000µF', dk: 'Cbank', ln: 'cap', lp: [-16, 5, 'end'] });
    Cp(M, 'cap', 'C9500', [880, 405], [880, 600], { lab: '9500µF', dk: 'Cbank', ln: 'cap', lp: [16, 5, 'start'] });
    // BA 전환 접점: 공통 = 2000µF · 여자 → US(b) 쪽 / 무여자 → VZ(b) 쪽
    CX(M, 'BAc', 'BA', [380, 510], [440, 480], [440, 540], { ln: 'cap', dk: 'BAc', lp: [12, -26, 'start'] });
    W(M, [380, 510], [340, 540], 'cap', [[340, 510]], { nm: '2000µF 쪽' });
    Cp(M, 'cap', 'C2000', [340, 540], [340, 600], { lab: '2000µF', dk: 'Cbank', ln: 'cap', lp: [-16, 5, 'end'] });
    [[340, 760], [760, 880], [880, 1300]].forEach(([a, b]) => W(M, [a, 600], [b, 600], 'N32', [], { nm: 'N32' }));
    [[170, 260], [260, 600]].forEach(([a, b]) => W(M, [1300, a], [1300, b], 'N32', [], { nm: 'N32' })); GN(M, [1300, 170]); M.deco += tx(1310, 160, 'N32');
    M.deco += `<text id="ckcapq" x="900" y="500" class="tiny"></text>`;
    // 감속계기 → BA 코일
    M.src.push(nd(M, [1450, 380])); M.deco += tx(1460, 372, 'B32');
    Cp(M, 'gate', 'DM', [1450, 380], [1450, 470], { box: [1385, 400, 130, 50], hw: 25, t: '감속계기|Decelero-Meter', fn: s => s.pow !== false && s.dec >= 2.4, dk: 'DM', txt: s => s.dec >= 2.4 ? `<b class="g">감속도 ${s.dec.toFixed(1)}km/h/s ≥ 2.4 → BA 여자</b>` : `감속도 ${s.dec.toFixed(1)}km/h/s (2.4 미만)`, ln: 'B32' });
    Cp(M, 'coil', 'BAc', [1450, 470], [1450, 600], { rel: 'BA', lab: 'BA', dk: 'BAc', ln: 'B32' });
    W(M, [1450, 600], [1300, 600], 'N32', [], { nm: 'N32' });
    M.deco += aduSvg('ckadu', 1470, 190, 62, 'ADU');
    M.deco += `<text id="ckatcst" x="1000" y="470" class="tiny"></text>`;
    driveBtns(M, 760, 630);
  },
  paint(s) {
    atcPaint2(s);
    const t = s.root && s.root.querySelector('#ckcapq'); if (!t) return;
    const us = s.R.US.on, g = s.gt && s.gt.TD || 0, hold = !us && s.gs && s.gs.TD;
    t.textContent = us ? 'US 여자 → 콘덴서(4000 · 9500µF) 충전 · 상부 코일 유지' : hold ? `US 무여자 → 3초 Time Delay가 상부 코일을 ${Math.max(0, 3 - g).toFixed(1)}초 더 유지` : (s.R.BA.on ? 'BA 여자 → ATCEBR(a) · BA(a)로 하부 코일 유지' : '상부 코일 무여자');
    t.style.fill = us ? '#8a939b' : hold ? '#ff9f43' : s.R.BA.on ? GRN : RED;
  },
});

/* ---------- 그림 7-47 YARD2 계전기 여자회로 ---------- */
FIGS['a47'] = Object.assign({}, ATC2, {
  title: '[그림 7-47] YARD2 계전기 여자회로', def: 'main', code: '6.6',
  relays: atcRels(['YARD2', 'YARD1', 'SC'], ['YARD2']),
  sc: {
    main: { n: '본선 운행 40km/h (SC 여자 · YARD2 무여자)', code: '6.6', vt: 30, mode: 'N', rel: { US: 1 } },
    yard: { n: '본선 → 구내 경계 지점 (3.2Hz 수신)', code: '6.6', vt: 20, mode: 'N', rel: { US: 1 }, go: [[1.5, 'code:3.2']] },
    enter: { n: '구내 → 본선 진입 (본선 지시속도 수신)', code: '3.2', vt: 20, mode: 'N', rel: { YARD2: 1, US: 1 }, rear: 1, go: [[1.5, 'code:6.6']] },
    rst: { n: '차량기지 기동 · YARD 미현시 → Restore', code: '0', vt: 0, mode: 'B', rel: { YARD2: 0 } },
  },
  post: rearPost('440,280'),
  build(M) {
    M.defc = COL.B32;
    // 픽업코일 → 수신기 → 3.2 Decoder → YARD2 상부 코일
    M.deco += pucSvg(60, 120) + `<rect x="130" y="92" width="110" height="56" rx="4" style="fill:#121518;stroke:#8a939b;stroke-width:1.6"/>` + tx(185, 126, '수신기', 'tiny', 'middle') + tx(70, 84, '픽업코일', 'tiny') + `<text id="ckput" x="60" y="178" class="tiny" style="fill:#5aa9ff"></text>`;
    M.deco += `<path class="cksig" d="M240 120 H300" style="fill:none;stroke:#5aa9ff;stroke-width:2"/>`;
    M.src.push(nd(M, [300, 120])); M.deco += tx(300, 104, 'B32', 'tiny', 'middle');
    Cp(M, 'flt', 'D32', [300, 120], [480, 120], { f: '3.2', fc: '#ffcf5a', dk: 'DEC32', ln: 'B32' });
    W(M, [480, 120], [600, 120], 'B32', [], { nm: '3.2 Decoder 출력' });
    Cp(M, 'coil', 'Y2u', [600, 120], [760, 120], { rel: 'YARD2', kr: 'C', lab: 'YARD2 상부', dk: 'Y2u', ln: 'B32' });
    W(M, [760, 120], [900, 120], 'N32', [], { nm: 'N32' }); W(M, [900, 120], [1000, 120], 'N32', [], { nm: 'N32' }); GN(M, [1000, 120]); M.deco += tx(980, 108, 'N32');
    // SC 전환 접점 (C연동): 공통 = Y선 · 여자 → B32 / 무여자 → YARD2(a) · YARD1(a) → −20V (Time Regulator)
    M.src.push(nd(M, [120, 250])); M.deco += tx(110, 244, 'B32', 'tiny', 'end');
    W(M, [120, 250], [330, 250], 'B32', [], { nm: 'B32 → SC(a)' });
    CX(M, 'SCc', 'SC', [380, 280], [330, 250], [330, 310], { ln: 'B32', lnb: 'n20', dk: 'SCc', lp: [-56, 5, 'end'] });
    W(M, [380, 280], [440, 280], 'B32', [], { nm: 'SC 전환 접점 (Y선)' });
    W(M, [120, 250], [120, 560], 'B32', [], { nm: 'B32' }); W(M, [120, 560], [940, 560], 'B32', [], { nm: 'B32 (Time Regulator)' });
    W(M, [440, 280], [600, 200], 'B32', [[440, 200]], { nm: 'YARD2 하부 코일 쪽' });
    Cp(M, 'coil', 'Y2l', [600, 200], [760, 200], { rel: 'YARD2', kr: 'O', pol: 1, lab: 'YARD2 하부', dk: 'Y2l', ln: 'B32', lp: [0, 34, 'middle'] });
    W(M, [760, 200], [900, 200], 'N32', [], { nm: 'N32' }); W(M, [900, 200], [900, 120], 'N32', [], { nm: 'N32' });
    M.deco += `<rect x="580" y="86" width="200" height="150" rx="4" style="fill:none;stroke:#5fd38d;stroke-width:1;stroke-dasharray:4 4"/>` + tx(680, 80, 'YARD2 (유지 계전기 · 코일 2개)', 'tiny', 'middle');
    W(M, [440, 280], [760, 280], 'B32', [], { nm: 'Y선 (후부 TC차로)' });
    Cp(M, 'ld', 'REAR', [760, 280], [1020, 280], { dk: 'REAR', ln: 'B32' }); GN(M, [1020, 280]);
    M.top += rearBox(790, 252, 200, 56); M.deco += `<path d="M1000 280 L1030 280" style="stroke:#c9d1d9;stroke-width:2"/>`;
    W(M, [330, 310], [440, 400], 'n20', [[330, 400]], { nm: 'SC(b) 쪽' });
    Cp(M, 'c', 'Y2a', [440, 400], [620, 400], { rel: 'YARD2', nc: 'a', lab: 'YARD2', dk: 'Y2a', ln: 'n20' });
    Cp(M, 'c', 'Y1a', [620, 400], [800, 400], { rel: 'YARD1', nc: 'a', lab: 'YARD1', dk: 'Y1a', ln: 'n20' });
    W(M, [800, 400], [880, 400], 'n20', [], { nm: '−20V 쪽' }); W(M, [880, 400], [940, 400], 'n20', [], { nm: '−20V (Time Regulator)', fix: { '940,400': -20 }, on: s => s.pow !== false });
    W(M, [440, 400], [440, 470], 'n20', [], { nm: 'Restore 회로' });
    Cp(M, 'pb', 'RST', [440, 470], [880, 470], { lab: 'Restore', click: 1, dk: 'RST', ln: 'n20', lp: [0, 36, 'middle'] });
    W(M, [880, 470], [880, 400], 'n20', [], { nm: 'Restore 회로' });
    M.deco += `<rect x="940" y="370" width="170" height="215" rx="4" style="fill:rgba(255,207,90,.10);stroke:#e8a55a;stroke-width:1.6"/>` + tx(950, 404, '−20V (8초 Alarm)', 'tiny') + tx(1025, 466, 'Time', 'lbl', 'middle') + tx(1025, 490, 'Regulator', 'lbl', 'middle') + tx(952, 565, 'B32', 'tiny');
    codeBtns(M, 120, 600, [['3.2', '3.2Hz|구내 경계'], ['6.6', '6.6Hz|본선 40'], ['8.6', '8.6Hz|본선 60'], ['0', '코드 없음|정지']], 120, 44);
    M.deco += tx(120, 590, '궤도회로 코드 보내기', 'tiny dim');
    M.deco += aduSvg('ckadu', 1400, 210, 75, 'ADU');
    M.deco += `<text id="ckatcst" x="660" y="626" class="tiny"></text>`;
  },
  tick(s, dt) {
    if (s.st.RST && s.R.YARD2 && !s.R.YARD2.on && !s.R.SC.on) { s.R.YARD2.on = true; s.R.YARD2.pend = null; logEv(s, 'Restore → 전부 YARD2 여자'); update(s); }
    atcTick2(s, dt);
  },
  paint(s) { atcPaint2(s); paintRear(s); },
});

/* ---------- 그림 7-48 SC 계전기 여자회로 ---------- */
FIGS['a48'] = Object.assign({}, ATC2, {
  title: '[그림 7-48] SC 계전기 여자회로', def: 'main', code: '8.6',
  relays: atcRels(['SC', 'YARD2', 'K25', 'K40', 'K60', 'K70', 'K80', 'YCR'], ['SC', 'YARD2']),
  sc: {
    main: { n: '본선 60km/h 코드 수신 (SC 여자)', code: '8.6', vt: 30, mode: 'N', rel: { US: 1 } },
    stop: { n: '본선 → 정지 신호 (지시속도 없음 · SC 무여자)', code: '8.6', vt: 20, mode: 'N', rel: { US: 1 }, go: [[1.5, 'code:0']] },
    yard: { n: '구내 운전 (YARD2 여자) → 본선 지시속도 수신', code: '3.2', vt: 15, mode: 'N', rel: { YARD2: 1, US: 1 }, rear: 1, go: [[1.5, 'code:6.6']] },
    ycr: { n: 'YCR 16.8Hz 수신', code: '3.2', vt: 0, mode: 'B', rel: { YARD2: 1 }, rear: 1, go: [[1.5, 'code:16.8']] },
  },
  post: rearPost('1080,300'),
  build(M) {
    M.defc = COL.B32;
    M.src.push(nd(M, [70, 100])); M.deco += tx(60, 92, 'B32', 'tiny', 'end');
    W(M, [70, 100], [140, 100], 'B32', [], { nm: 'B32' });
    const rows = [['K25', '25KPH'], ['K40', '40KPH'], ['K60', '60KPH'], ['K70', '70KPH'], ['K80', '80KPH'], ['YCR', 'YCR']];
    rows.forEach(([k, l], i) => {
      const y = 100 + i * 70;
      if (i) { W(M, [140, y - 70], [140, y], 'B32', [], { nm: 'B32' }); W(M, [340, y - 70], [340, y], 'B32', [], { nm: 'SC 코일 쪽' }); }
      Cp(M, 'c', k + 'a', [140, y], [340, y], { rel: k, nc: 'a', lab: l, dk: k === 'YCR' ? 'YCRa' : 'Ka', ln: 'B32' });
    });
    W(M, [340, 100], [420, 100], 'B32', [], { nm: 'SC 코일 쪽' });
    Cp(M, 'coil', 'SCc', [420, 100], [560, 100], { rel: 'SC', lab: 'SC', dk: 'SCc', ln: 'B32' });
    W(M, [560, 100], [660, 100], 'N32', [], { nm: 'N32' }); GN(M, [660, 100]); M.deco += tx(640, 88, 'N32');
    // 오른쪽: 3.2 → YARD2 상부, SC(a) → YARD2 하부 · 후부TC차(Y), SC(b) → (그림 7-47 −20V 쪽)
    M.src.push(nd(M, [820, 120])); M.deco += tx(810, 112, 'B32', 'tiny', 'end');
    W(M, [820, 120], [820, 270], 'B32', [], { nm: 'B32' });
    Cp(M, 'flt', 'D32', [820, 120], [1060, 120], { f: '3.2', fc: '#ffcf5a', dk: 'DEC32', ln: 'B32', at: 940 });
    W(M, [1060, 120], [1180, 120], 'B32', [], { nm: '3.2 Decoder 출력' });
    Cp(M, 'coil', 'Y2u', [1180, 120], [1340, 120], { rel: 'YARD2', kr: 'C', lab: 'YARD2 상부', dk: 'Y2u', ln: 'B32' });
    W(M, [1340, 120], [1460, 120], 'N32', [], { nm: 'N32' }); GN(M, [1460, 120]); M.deco += tx(1470, 112, 'N32');
    W(M, [820, 270], [1000, 270], 'B32', [], { nm: 'B32 → SC(a)' });
    CX(M, 'SCc', 'SC', [1050, 300], [1000, 270], [1000, 330], { ln: 'B32', lnb: 'n20', dk: 'SCc', lp: [-50, 5, 'end'] });
    W(M, [1050, 300], [1080, 300], 'B32', [], { nm: 'SC 전환 접점 (Y선)' });
    W(M, [1080, 300], [1180, 210], 'B32', [[1080, 210]], { nm: 'YARD2 하부 코일 쪽' });
    Cp(M, 'coil', 'Y2l', [1180, 210], [1340, 210], { rel: 'YARD2', kr: 'O', pol: 1, lab: 'YARD2 하부', dk: 'Y2l', ln: 'B32', lp: [0, 34, 'middle'] });
    W(M, [1340, 210], [1460, 210], 'N32', [], { nm: 'N32' }); W(M, [1460, 210], [1460, 120], 'N32', [], { nm: 'N32' });
    W(M, [1080, 300], [1200, 300], 'B32', [], { nm: 'Y선 (후부 TC차로)' });
    Cp(M, 'ld', 'REAR', [1200, 300], [1460, 300], { dk: 'REAR', ln: 'B32' }); GN(M, [1460, 300]);
    M.top += rearBox(1230, 272, 200, 56);
    W(M, [1000, 330], [1000, 420], 'n20', [], { nm: 'SC(b) 쪽' });
    W(M, [1000, 420], [1300, 420], 'n20', [], { nm: '→ YARD2(a) · YARD1(a) · −20V (그림 7-47)', fix: { '1300,420': -20 }, on: s => s.pow !== false && s.R.YARD2.on });
    M.deco += tx(1310, 426, '→ YARD2(a) · YARD1(a) · −20V', 'tiny') + tx(1310, 446, '(그림 7-47)', 'tiny dim');
    codeBtns(M, 60, 560, [['0', '0|정지'], ['3.2', '3.2Hz|구내'], ['5.0', '5.0Hz|25'], ['6.6', '6.6Hz|40'], ['8.6', '8.6Hz|60'], ['10.8', '10.8Hz|70'], ['13.6', '13.6Hz|80'], ['16.8', '16.8Hz|YCR']], 96, 44, 8);
    M.deco += tx(60, 548, '궤도회로 코드 보내기 (그림에 없는 판독기 · 속도 계전기가 대신 동작)', 'tiny dim');
    M.deco += aduSvg('ckadu', 1440, 560, 60, '');
    M.deco += `<text id="ckatcst" x="60" y="650" class="tiny"></text>`;
  },
  paint(s) { atcPaint2(s); paintRear(s); },
});

/* ---------- 그림 7-49 SS 계전기 여자회로 ---------- */
const ssIn = (s, k) => ((s.Vn || {})[k] || 0) > 5;
FIGS['a49'] = Object.assign({}, ATC2, {
  title: '[그림 7-49] SS 계전기 여자회로', def: 'stop', code: '8.6',
  relays: atcRels(['SS', 'ACK', 'VZ', 'YARD2', 'SC', 'YCR', 'YARD1'], ['SS', 'YARD1']),
  sc: {
    stop: { n: '본선 운행 중 정지 신호(0) 수신 → 정차 → 확인 제동', code: '8.6', vt: 24, mode: 'N', rel: { US: 1 }, go: [[1.5, 'code:0']] },
    ycr: { n: 'Y선 정차 · 입환신호기 정지 (YCR 16.8Hz)', code: '3.2', vt: 0, mode: 'B', rel: { YARD2: 1 }, go: [[1.5, 'code:16.8']] },
    proc: { n: '확인 운전(15km/h) 중 본선 지시속도 수신', code: '0', vt: 8, mode: 'P', rel: { SS: 1, US: 1 }, go: [[2.5, 'code:6.6']] },
    yard: { n: '구내 운전 (YARD2 여자) — SS 여자 안 됨', code: '3.2', vt: 0, mode: 'B', rel: { YARD2: 1 } },
  },
  build(M) {
    M.defc = COL.B32;
    // ⓐ SG → Sharp Limiter → ACK(a) → VZ(a)
    M.deco += `<path d="M40 150 H90" style="stroke:#ff5a5a;stroke-width:2.4"/>` + tx(50, 140, 'SG', 'tiny') + `<rect x="90" y="128" width="190" height="44" rx="6" style="fill:rgba(232,165,90,.14);stroke:#e8a55a;stroke-width:1.6"/>` + tx(185, 156, 'Sharp Limiter', 'tiny', 'middle');
    W(M, [280, 150], [340, 150], 'B32', [], { nm: 'Sharp Limiter 출력 (정지 검지)', fix: { '280,150': 32 }, on: s => s.pow !== false });
    Cp(M, 'c', 'ACKa', [340, 150], [480, 150], { rel: 'ACK', nc: 'a', lab: 'ACK', click: 'ACK', dk: 'ACKa', ln: 'B32' });
    Cp(M, 'c', 'VZa', [480, 150], [620, 150], { rel: 'VZ', nc: 'a', lab: 'VZ', dk: 'VZa', ln: 'B32' });
    W(M, [620, 150], [740, 150], 'B32', [], { nm: 'Latching and Gate 입력 ⓐ' }); M.deco += tx(700, 140, 'ⓐ', 'tiny', 'middle');
    // ⓑ B32 → YARD2(b) → SC(b) ∥ YCR(a)
    M.src.push(nd(M, [100, 295])); M.deco += tx(90, 300, 'B32', 'tiny', 'end');
    W(M, [100, 295], [160, 295], 'B32', [], { nm: 'B32' });
    CX(M, 'Y2c', 'YARD2', [160, 295], [210, 325], [210, 270], { ln: 'B32', dk: 'Y2c', lp: [-30, -26, 'middle'] });
    W(M, [210, 270], [420, 270], 'B32', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'SCb', [420, 270], [660, 270], { rel: 'SC', nc: 'b', lab: 'SC', dk: 'SCb', ln: 'B32' });
    W(M, [420, 270], [420, 340], 'B32', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'YCRa', [420, 340], [660, 340], { rel: 'YCR', nc: 'a', lab: 'YCR', dk: 'YCRa', ln: 'B32', lp: [0, 32, 'middle'] });
    W(M, [660, 340], [660, 270], 'B32', [], { nm: 'Latching and Gate 입력 ⓑ' });
    W(M, [660, 270], [740, 270], 'B32', [], { nm: 'Latching and Gate 입력 ⓑ' }); M.deco += tx(700, 260, 'ⓑ', 'tiny', 'middle');
    // YARD2(a) → YARD1
    W(M, [210, 325], [340, 420], 'B32', [[210, 420]], { nm: 'YARD2(a) 뒤' });
    W(M, [340, 420], [900, 420], 'B32', [], { nm: 'YARD1 코일 쪽' });
    Cp(M, 'coil', 'Y1c', [900, 420], [1060, 420], { rel: 'YARD1', lab: 'YARD1', dk: 'Y1c', ln: 'B32' });
    W(M, [1060, 420], [1180, 420], 'N32', [], { nm: 'N32' });
    // Latching and Gate → SS 코일
    M.src.push(nd(M, [820, 50])); M.deco += tx(830, 46, 'B32', 'tiny');
    Cp(M, 'gate', 'LAG', [820, 50], [820, 320], { box: [740, 100, 160, 200], hw: 100, t: 'Latching|and|Gate', ln: 'B32', dk: 'LAG',
      fn: s => s.pow !== false && ssIn(s, '740,270') && (ssIn(s, '740,150') || (s.R.SS && s.R.SS.on)),
      txt: s => { const a = ssIn(s, '740,150'), b = ssIn(s, '740,270'), ss = s.R.SS.on; return `ⓐ ACK · VZ ${a ? '<b class="g">있음</b>' : '없음'} · ⓑ YARD2 무여자 · SC 무여자(또는 YCR) ${b ? '<b class="g">있음</b>' : '없음'} → ${b && (a || ss) ? '<b class="g">출력 ON</b>' + (!a && ss ? ' (SS 여자 뒤라 ⓑ만으로 유지)' : '') : '출력 OFF'}`; } });
    W(M, [820, 320], [900, 320], 'B32', [], { nm: 'Latching and Gate 출력' }); W(M, [900, 320], [1000, 320], 'B32', [], { nm: 'Latching and Gate 출력' });
    Cp(M, 'coil', 'SSc', [1000, 320], [1120, 320], { rel: 'SS', lab: 'SS', dk: 'SSc', ln: 'B32' });
    W(M, [1120, 320], [1180, 320], 'N32', [], { nm: 'N32' });
    W(M, [1180, 320], [1180, 420], 'N32', [], { nm: 'N32' }); W(M, [1180, 220], [1180, 320], 'N32', [], { nm: 'N32' }); GN(M, [1180, 220]); M.deco += tx(1190, 214, 'N32');
    // SS 접점: SS(a) → 15 · SS(b) → Stop · Time Regulator → SS(a) → 8초 Alarm
    M.src.push(nd(M, [440, 510])); M.deco += tx(430, 504, 'B32', 'tiny', 'end');
    W(M, [440, 510], [540, 510], 'B32', [], { nm: 'B32' });
    Cp(M, 'c', 'SSa1', [540, 510], [720, 510], { rel: 'SS', nc: 'a', lab: 'SS', dk: 'SSa', ln: 'B32' });
    W(M, [720, 510], [1250, 510], 'B32', [], { nm: '15 (ADU 15km/h · 15KPH 속도비교기)' }); M.deco += tx(1150, 500, '15', 'tiny');
    W(M, [440, 510], [440, 570], 'B32', [], { nm: 'B32' }); W(M, [440, 570], [540, 570], 'B32', [], { nm: 'B32' });
    Cp(M, 'c', 'SSb', [540, 570], [720, 570], { rel: 'SS', nc: 'b', lab: '', dk: 'SSb', ln: 'B32' });
    W(M, [720, 570], [1250, 570], 'B32', [], { nm: 'Stop (ADU)' }); M.deco += tx(1150, 560, 'Stop', 'tiny');
    M.deco += `<rect x="250" y="610" width="170" height="46" rx="4" style="fill:rgba(255,207,90,.16);stroke:#e8b04a;stroke-width:1.6"/>` + tx(335, 630, 'Time', 'tiny', 'middle') + tx(335, 648, 'Regulator', 'tiny', 'middle');
    W(M, [420, 630], [540, 630], 'B32', [], { nm: 'Time Regulator 출력', fix: { '420,630': 32 }, on: s => s.pow !== false });
    Cp(M, 'c', 'SSa2', [540, 630], [720, 630], { rel: 'SS', nc: 'a', lab: '', dk: 'SSa8', ln: 'B32' });
    W(M, [720, 630], [900, 630], 'B32', [], { nm: '8초 Alarm' });
    Cp(M, 'bz', 'ALM8', [900, 630], [960, 630], { lab: '8초 Alarm', dk: 'ALM8', ln: 'B32', lp: [0, -22, 'middle'] });
    W(M, [960, 630], [1040, 630], 'N32', [], { nm: 'N32' }); GN(M, [1040, 630]);
    M.deco += `<line x1="630" y1="490" x2="630" y2="650" style="stroke:#5b636b;stroke-width:1.2;stroke-dasharray:3 3"/>`;
    M.deco += `<rect x="60" y="470" width="130" height="100" rx="4" style="fill:rgba(95,211,141,.10);stroke:#5b8fd8;stroke-width:1.6"/>` + tx(125, 508, '15KPH', 'tiny', 'middle') + tx(125, 528, '속도', 'tiny', 'middle') + tx(125, 548, '비교기', 'tiny', 'middle');
    M.deco += `<path class="cksig" d="M1250 510 V460 H40 V520 H60" style="fill:none;stroke:#5b8fd8;stroke-width:1.6"/>`;
    M.deco += aduSvg('ckadu', 1420, 470, 85, '');
    codeBtns(M, 990, 100, [['0', '0 정지'], ['6.6', '6.6 (40)'], ['16.8', '16.8 YCR'], ['3.2', '3.2 구내']], 100, 34, 8);
    M.deco += tx(990, 92, '궤도회로 코드 보내기', 'tiny dim') + `<text id="ckatcst" x="990" y="166" class="tiny"></text>`;
    driveBtns(M, 1110, 640);
  },
});

/* ---------- 그림 7-54 지시속도 초과 시 경보음 회로 ---------- */
FIGS['a54'] = Object.assign({}, ATC2, {
  title: '[그림 7-54] 지시속도 초과 시 경보음 회로', def: 'run', code: '6.6',
  relays: atcRels(['US', 'ACK', 'YARD2', 'SC', 'YCR', 'SS'], ['US']),
  sc: {
    run: { n: '40km/h 구간 · 30km/h 역행 (정상)', code: '6.6', vt: 30, mode: 'P', rel: { US: 1 } },
    over: { n: '지시속도 초과 — 40km/h 구간에서 역행 계속', code: '6.6', vt: 36, mode: 'P', rel: { US: 1 } },
    noack: { n: '속도 초과 뒤 확인 제동 안 함 (Alarm 계속)', code: '6.6', vt: 44, mode: 'N', rel: { US: 0 } },
    ss: { n: '정지 신호로 정차 → 확인 운전 (8초 경보)', code: '0', vt: 0, mode: 'B', rel: { SS: 1 } },
  },
  build(M) {
    M.defc = COL.B32;
    M.deco += `<rect x="60" y="100" width="170" height="80" rx="4" style="fill:rgba(255,207,90,.08);stroke:#8a939b;stroke-width:1.6"/>` + tx(145, 136, '속도', 'lbl b', 'middle') + tx(145, 160, '비교기', 'lbl b', 'middle');
    usCircuit(M, [230, 140], 300, 140, false);
    // B32 → US(b) → ACK(b) → Alarm, Time Regulator → SS(a) → Alarm (8초 경보)
    M.src.push(nd(M, [200, 330])); M.deco += tx(190, 322, 'B32', 'tiny', 'end');
    W(M, [200, 330], [240, 330], 'B32', [], { nm: 'B32' });
    Cp(M, 'c', 'USb', [240, 330], [400, 330], { rel: 'US', nc: 'b', lab: 'US', dk: 'USb', ln: 'alm' });
    W(M, [400, 330], [460, 330], 'alm', [], { nm: 'US(b) 뒤' });
    Cp(M, 'c', 'ACKb', [460, 330], [620, 330], { rel: 'ACK', nc: 'b', lab: 'ACK', click: 'ACK', dk: 'ACKb', ln: 'alm' });
    W(M, [620, 330], [680, 270], 'alm', [[680, 330]], { nm: 'Alarm' });
    M.deco += `<rect x="40" y="250" width="100" height="40" rx="4" style="fill:rgba(255,207,90,.16);stroke:#e8b04a;stroke-width:1.4"/>` + tx(90, 275, 'Time Reg.', 'tiny', 'middle');
    W(M, [140, 270], [160, 270], 'alm', [], { nm: 'Time Regulator 출력', fix: { '140,270': 32 }, on: s => s.pow !== false });
    Cp(M, 'c', 'SSa', [160, 270], [300, 270], { rel: 'SS', nc: 'a', lab: 'SS (8초 경보)', dk: 'SSa8', ln: 'alm' });
    W(M, [300, 270], [680, 270], 'alm', [], { nm: 'Alarm' }); W(M, [680, 270], [1120, 270], 'alm', [], { nm: 'Alarm' });
    Cp(M, 'bz', 'ALM', [1120, 270], [1200, 270], { lab: 'Alarm', dk: 'ALM', ln: 'alm', lp: [0, -24, 'middle'] });
    W(M, [1200, 270], [1260, 270], 'N32', [], { nm: 'N32' }); GN(M, [1260, 270]);
    // US(b) 뒤 → YARD2(b) → SC(b) ∥ YCR(a) → SS(b) → ADU,  Flash
    W(M, [460, 330], [460, 430], 'alm', [], { nm: 'US(b) 뒤' });
    Cp(M, 'c', 'Y2b', [460, 430], [620, 430], { rel: 'YARD2', nc: 'b', lab: 'YARD2', dk: 'Y2b', ln: 'alm' });
    W(M, [620, 430], [680, 430], 'alm', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'SCb', [680, 430], [860, 430], { rel: 'SC', nc: 'b', lab: 'SC', dk: 'SCb', ln: 'alm' });
    W(M, [680, 430], [680, 500], 'alm', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'YCRa', [680, 500], [860, 500], { rel: 'YCR', nc: 'a', lab: 'YCR', dk: 'YCRa', ln: 'alm', lp: [0, 32, 'middle'] });
    W(M, [860, 500], [860, 430], 'alm', [], { nm: 'SC(b) · YCR(a) 뒤' }); W(M, [860, 430], [920, 430], 'alm', [], { nm: 'SC(b) · YCR(a) 뒤' });
    Cp(M, 'c', 'SSb', [920, 430], [1080, 430], { rel: 'SS', nc: 'b', lab: 'SS', dk: 'SSb', ln: 'alm' });
    W(M, [1080, 430], [1300, 430], 'alm', [], { nm: '→ ADU' });
    W(M, [460, 430], [460, 580], 'alm', [], { nm: 'Flash' }); W(M, [460, 580], [1300, 580], 'alm', [], { nm: 'Flash (ADU 지시속도 막대그래프 점멸)' }); M.deco += tx(860, 570, 'Flash', 'tiny', 'middle');
    M.deco += aduSvg('ckadu', 1440, 470, 100, '');
    M.deco += `<text id="ckatcst" x="40" y="680" class="tiny"></text>`;
    driveBtns(M, 560, 610);
  },
  paint(s) {
    atcPaint2(s);
    const g = s.root && s.root.querySelector('#ckadu'); if (!g) return;
    const fl = [...s.lit.keys()].some(e => e.nm && e.nm.startsWith('Flash ('));
    const v = vpShow(s), c = g.querySelector(`[data-adu="L${v}"]`); if (c && fl && Math.floor(s.T * 3) % 2) { c.style.fill = '#1b1f23'; }
  },
});

/* ---------- 그림 7-57 YCR 여자 조건 ---------- */
FIGS['a57'] = Object.assign({}, ATC2, {
  title: '[그림 7-57] YCR 여자 조건', def: 'y', code: '3.2',
  relays: atcRels(['K80', 'YCR', 'K100', 'SC', 'YARD2', 'SS'], ['K80', 'YCR', 'K100', 'SC', 'YARD2']),
  sc: {
    y: { n: 'Y선 정차 (YARD2 여자) → 입환신호기 정지 (16.8Hz)', code: '3.2', vt: 0, mode: 'B', go: [[1.5, 'code:16.8']] },
    main: { n: 'Y선 정차 → 진로 개통 · 본선 80km/h 수신', code: '3.2', vt: 0, mode: 'B', go: [[1.5, 'code:13.6']] },
    run: { n: '본선 100km/h 코드 수신 중', code: '20.4', vt: 60, mode: 'N', rel: { US: 1 } },
  },
  post: rearPost('1160,380'),
  build(M) {
    M.defc = COL.B32;
    M.deco += pucSvg(40, 300) + `<rect x="100" y="200" width="100" height="200" rx="4" style="fill:#121518;stroke:#8a939b;stroke-width:1.6"/>` + tx(150, 296, '수신기', 'tiny', 'middle') + tx(150, 316, 'Receiver', 'tiny', 'middle') + `<text id="ckput" x="40" y="440" class="tiny" style="fill:#5aa9ff"></text>`;
    M.deco += `<path class="cksig" d="M200 300 H240" style="fill:none;stroke:#5aa9ff;stroke-width:2"/>`;
    M.src.push(nd(M, [240, 90])); M.deco += tx(250, 84, 'B32', 'tiny');
    [[90, 150], [150, 300], [300, 450]].forEach(([a, b]) => W(M, [240, a], [240, b], 'B32', [], { nm: 'B32 (수신기 · 판독기)' }));
    [['13.6', 'K80', '80KPH', 150], ['16.8', 'YCR', 'YCR', 300], ['20.4', 'K100', '100KPH', 450]].forEach(([f, k, l, y]) => {
      Cp(M, 'flt', 'D' + f, [240, y], [380, y], { f, fc: f === '16.8' ? '#ff9fbf' : '#5fd38d', dk: 'DEC', ln: 'B32' });
      W(M, [380, y], [420, y], 'B32', [], { nm: f + ' 판독기 출력' });
      Cp(M, 'coil', k + 'c', [420, y], [560, y], { rel: k, lab: l, dk: k === 'YCR' ? 'YCRc' : 'Kc', ln: 'B32' });
      W(M, [560, y], [640, y], 'N32', [], { nm: 'N32' });
    });
    [[90, 150], [150, 300], [300, 450]].forEach(([a, b]) => W(M, [640, a], [640, b], 'N32', [], { nm: 'N32' })); GN(M, [640, 90]); M.deco += tx(650, 84, 'N32', 'tiny');
    M.deco += `<rect x="700" y="130" width="110" height="340" rx="4" style="fill:rgba(255,207,90,.10);stroke:#e8a55a;stroke-width:1.6"/>` + tx(755, 290, 'Speed', 'lbl', 'middle') + tx(755, 314, 'GATE', 'lbl', 'middle');
    M.deco += `<text data-gt="K80" x="755" y="160" class="tiny" text-anchor="middle">80KPH</text><text data-gt="K100" x="755" y="455" class="tiny" text-anchor="middle">100KPH</text>`;
    M.deco += `<path class="cksig" d="M600 150 V170 H700 M600 450 V430 H700" style="fill:none;stroke:#8a939b;stroke-width:1.4"/>`;
    // B32 → YCR(a) → SC 코일
    M.src.push(nd(M, [900, 150])); M.deco += tx(890, 144, 'B32', 'tiny', 'end');
    Cp(M, 'c', 'YCRa', [900, 150], [1100, 150], { rel: 'YCR', nc: 'a', lab: 'YCR', dk: 'YCRa', ln: 'B32' });
    W(M, [1100, 150], [1180, 150], 'B32', [], { nm: 'SC 코일 쪽' });
    Cp(M, 'coil', 'SCc', [1180, 150], [1340, 150], { rel: 'SC', lab: 'SC', dk: 'SCc', ln: 'B32' });
    W(M, [1340, 150], [1460, 150], 'N32', [], { nm: 'N32' }); GN(M, [1460, 150]); M.deco += tx(1470, 144, 'N32', 'tiny');
    M.deco += tx(1000, 190, '(다른 지시속도 계전기 접점은 그림 7-48)', 'tiny dim', 'middle');
    // 3.2 → YARD2 상부 코일
    M.src.push(nd(M, [900, 250])); M.deco += tx(890, 244, '수신기', 'tiny', 'end');
    Cp(M, 'flt', 'D32', [900, 250], [1100, 250], { f: '3.2', fc: '#ffcf5a', dk: 'DEC32', ln: 'B32' });
    W(M, [1100, 250], [1180, 250], 'B32', [], { nm: '3.2 Decoder 출력' });
    Cp(M, 'coil', 'Y2u', [1180, 250], [1340, 250], { rel: 'YARD2', kr: 'C', lab: 'YARD2 상부', dk: 'Y2u', ln: 'B32' });
    W(M, [1340, 250], [1460, 250], 'N32', [], { nm: 'N32' }); W(M, [1460, 250], [1460, 150], 'N32', [], { nm: 'N32' });
    // SC 전환 접점
    M.src.push(nd(M, [900, 350])); M.deco += tx(890, 344, 'B32', 'tiny', 'end');
    W(M, [900, 350], [1080, 350], 'B32', [], { nm: 'B32 → SC(a)' });
    CX(M, 'SCc', 'SC', [1130, 380], [1080, 350], [1080, 410], { ln: 'B32', lnb: 'n20', dk: 'SCc', lp: [-50, 5, 'end'] });
    W(M, [1130, 380], [1160, 380], 'B32', [], { nm: 'SC 전환 접점 (Y선)' });
    W(M, [1160, 380], [1180, 320], 'B32', [[1160, 320]], { nm: 'YARD2 하부 코일 쪽' });
    Cp(M, 'coil', 'Y2l', [1180, 320], [1340, 320], { rel: 'YARD2', kr: 'O', pol: 1, lab: 'YARD2 하부', dk: 'Y2l', ln: 'B32', lp: [0, 34, 'middle'] });
    W(M, [1340, 320], [1460, 320], 'N32', [], { nm: 'N32' }); W(M, [1460, 320], [1460, 250], 'N32', [], { nm: 'N32' });
    W(M, [1160, 380], [1260, 380], 'B32', [], { nm: 'Y선 (후부 TC차로)' });
    Cp(M, 'ld', 'REAR', [1260, 380], [1500, 380], { dk: 'REAR', ln: 'B32' }); GN(M, [1500, 380]);
    M.top += rearBox(1280, 352, 200, 56).replace('후부TC차 (Y선)', '후부TC차(44)');
    W(M, [1080, 410], [1080, 480], 'n20', [], { nm: 'SC(b) 쪽' });
    W(M, [1080, 480], [1300, 480], 'n20', [], { nm: '−20V', fix: { '1300,480': -20 }, on: s => s.pow !== false }); M.deco += tx(1310, 486, '−20V', 'tiny');
    codeBtns(M, 40, 560, [['3.2', '3.2Hz|구내'], ['13.6', '13.6Hz|본선 80'], ['16.8', '16.8Hz|YCR'], ['20.4', '20.4Hz|본선 100'], ['0', '코드 없음|정지']], 120, 44);
    M.deco += tx(40, 548, '궤도회로 코드 보내기', 'tiny dim');
    M.deco += aduSvg('ckadu', 1450, 590, 55, '');
    M.deco += `<text id="ckatcst" x="40" y="640" class="tiny"></text>`;
  },
  paint(s) {
    atcPaint2(s); paintRear(s);
    s.root && s.root.querySelectorAll('[data-gt]').forEach(t => { const on = s.R[t.dataset.gt].on; t.style.fill = on ? GRN : '#8a939b'; t.style.fontWeight = on ? '700' : '400'; });
  },
});

/* ---------- 그림 7-60 ATCCOS 회로 구성 ---------- */
FIGS['a60'] = Object.assign({}, ATC2, {
  title: '[그림 7-60] ATCCOS 회로 구성', def: 'ok', batV: 100, code: '6.6', pwr: '110,320', vref: '접지 (100선)',
  wdesc: '오른쪽 103선 · 281선 쪽은 DC 100V, 왼쪽 ATCPSN 뒤 B32는 DC 32V예요. 누른 선의 전압이 실시간으로 바뀝니다.',
  relays: atcRels(['US', 'BA', 'ATCEBR'], [], {
    HCR: { nm: 'HCR', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)' }, FDR: { nm: 'FDR', ext: 1, def: 1, hide: 1, t1: '여자 (전·후진 F)' },
    EBR2: { nm: 'EBR2', ext: 1, def: 1, hide: 1 }, ATCR3: { nm: 'ATCR3', ext: 1, def: 1, hide: 1, t1: '여자 (ATC 구간)' },
    CgSRR: { nm: 'CgSRR', ext: 1, hide: 1 }, CNSR: { nm: 'CNSR', ext: 1, def: 1, hide: 1, t1: '여자 (ATC 신호 수신)' }, ATSEBR: { nm: 'ATSEBR', ext: 1, hide: 1 },
    BR: { nm: 'BR' }, ATCSBR: { nm: 'ATCSBR' }, EMR1: { nm: 'EMR1' } }),
  sc: {
    ok: { n: '정상 — ATC 구간 40km/h 코드 · 30km/h 역행', code: '6.6', vt: 30, mode: 'P', rel: { US: 1, ATCEBR: 1 } },
    over: { n: '정상 — 지시속도 초과 (ATCSBR 여자 → 7단 제동)', code: '6.6', vt: 38, mode: 'P', rel: { US: 1, ATCEBR: 1 } },
    cos: { n: 'ATCCOS 차단 취급 (관제 승인 후)', code: '6.6', vt: 30, mode: 'N', rel: { US: 1, ATCEBR: 1 }, go: [[1.5, 'cos:x:0']] },
    cosrun: { n: 'ATCCOS 차단 상태로 역행 (지령운전 45km/h 이하)', code: '6.6', vt: 10, mode: 'P', off: ['ATCCOS'] },
    psn: { n: 'ATCPSN 차단 → 복귀 불능 (비상제동)', code: '6.6', vt: 30, mode: 'N', rel: { US: 1, ATCEBR: 1 }, off: ['ATCPSN'] },
  },
  post(s) {
    const e = s.rcvE || (s.rcvE = s.M.E.find(x => x.id === 'RCV')), r = !s.cur.has(e);
    if (r !== !!s.rxOff) { s.rxOff = r; logEv(s, r ? '수신기 전원 없음 → 지시속도 “0” 으로 인식' : '수신기 동작'); return true; }
    return false;
  },
  build(M) {
    M.defc = COL.b103;
    // 왼쪽: 103 → ATCN → HCR → ATCPSN → (PSU) B32 → FDR → ATCCOS → 수신기
    M.src.push(nd(M, [110, 50])); M.deco += tx(122, 46, '103', 'tiny');
    Cp(M, 'nfb', 'ATCN', [110, 50], [110, 130], { lab: 'ATCN', click: 1, dk: 'ATCN', ln: 'b103', rot: 1 });
    Cp(M, 'c', 'HCRa', [110, 130], [110, 210], { rel: 'HCR', nc: 'a', lab: 'HCR', dk: 'HCRatc', ln: 'b103' });
    Cp(M, 'nfb', 'ATCPSN', [110, 210], [110, 290], { lab: 'ATCPSN', click: 1, dk: 'ATCPSN', ln: 'b103', rot: 1 });
    W(M, [110, 290], [110, 320], 'b103', [], { nm: '전원 공급 장치 입력 (DC 100V)' });
    Cp(M, 'ld', 'PSU', [110, 320], [300, 320], { dk: 'PSU', ln: 'b103' }); GN(M, [300, 320]);
    M.top += `<rect x="150" y="300" width="110" height="40" rx="4" style="fill:#16120c;stroke:#e8a55a;stroke-width:1.6"/>` + tx(205, 325, 'PSU', 'tiny', 'middle');
    W(M, [110, 380], [110, 400], 'B32', [], { nm: 'B32 (DC 32V)', fix: { '110,380': 32 }, on: s => s.pow !== false }); M.deco += tx(124, 378, 'B32', 'tiny') + `<line x1="110" y1="340" x2="110" y2="372" style="stroke:#5b636b;stroke-width:1.2;stroke-dasharray:3 3"/>`;
    Cp(M, 'c', 'FDRa', [110, 400], [110, 470], { rel: 'FDR', nc: 'a', lab: 'FDR (전·후진 F)', dk: 'FDR', ln: 'B32' });
    Cp(M, 'sw', 'COS1', [110, 470], [110, 540], { grp: 'ATCCOS', lab: 'ATCCOS', click: 1, dk: 'ATCCOS2', ln: 'B32' });
    W(M, [110, 540], [110, 570], 'B32', [], { nm: 'B32 (수신기)' });
    Cp(M, 'ld', 'RCV', [110, 570], [300, 570], { dk: 'RCV', ln: 'B32' }); GN(M, [300, 570]);
    M.top += `<rect x="90" y="550" width="150" height="56" rx="4" style="fill:#121518;stroke:#c9d1d9;stroke-width:1.8"/>` + tx(165, 583, 'Receiver', 'tiny', 'middle') + pucSvg(120, 640);
    M.deco += tx(250, 590, '→ To ATC Control', 'tiny') + `<text id="ckput" x="160" y="676" class="tiny" style="fill:#5aa9ff"></text>`;
    // 오른쪽: 103 → BVN1 → 281
    M.src.push(nd(M, [500, 50])); W(M, [500, 50], [760, 50], 'b103', [], { nm: '103선 (TC)' }); M.deco += tx(520, 40, '103', 'tiny') + tx(640, 40, 'TC', 'tiny');
    Cp(M, 'nfb', 'BVN1', [500, 50], [500, 120], { lab: 'BVN1', click: 1, dk: 'BVN1', ln: 'b103', rot: 1 });
    M.deco += tx(512, 112, '281', 'tiny');
    [[500, 840], [840, 1040], [1040, 1180], [1180, 1300], [1300, 1420]].forEach(([a, b]) => W(M, [a, 120], [b, 120], 'b103', [], { nm: '281선' }));
    Cp(M, 'c', 'HCR1a', [500, 120], [500, 190], { rel: 'HCR', nc: 'a', lab: 'HCR1', dk: 'HCRatc', ln: 'b103' }); M.deco += tx(512, 184, '281a', 'tiny');
    W(M, [500, 190], [600, 190], 'b103', [], { nm: '281a선' }); W(M, [600, 190], [740, 190], 'b103', [], { nm: '281a선' });
    // BR: US(a) · BA(b) ∥ ATCCOS 우회 → EBR2(a) → BR
    Cp(M, 'c', 'USa', [500, 190], [500, 260], { rel: 'US', nc: 'a', lab: 'US', dk: 'USa', ln: 'b103' });
    Cp(M, 'c', 'BAb', [500, 260], [500, 330], { rel: 'BA', nc: 'b', lab: 'BA', dk: 'BAb', ln: 'b103' });
    W(M, [500, 330], [500, 350], 'b103', [], { nm: 'BR 회로' });
    Cp(M, 'sw', 'COS2', [600, 190], [600, 330], { grp: 'ATCCOS', inv: 1, lab: 'ATCCOS', click: 1, dk: 'ATCCOSbp', ln: 'b103' });
    W(M, [600, 330], [500, 350], 'b103', [[600, 350]], { nm: 'BR 회로 (ATCCOS 우회)' });
    Cp(M, 'c', 'EBR2a', [500, 350], [500, 420], { rel: 'EBR2', nc: 'a', lab: 'EBR2', dk: 'EBR2', ln: 'b103' });
    Cp(M, 'coil', 'BRc', [500, 420], [500, 520], { rel: 'BR', lab: 'BR', dk: 'BRc', ln: 'b103' });
    W(M, [500, 520], [500, 560], 'b103', [], { nm: 'LGS 쪽' });
    // ATCSBR: US(b) → ATCCOS → ATCR3(a) → ATCSBR
    Cp(M, 'c', 'USb', [740, 190], [740, 260], { rel: 'US', nc: 'b', lab: 'US', dk: 'USb2', ln: 'b103' });
    Cp(M, 'sw', 'COS3', [740, 260], [740, 330], { grp: 'ATCCOS', lab: 'ATCCOS', click: 1, dk: 'ATCCOS3', ln: 'b103' });
    Cp(M, 'c', 'ATCR3a', [740, 330], [740, 400], { rel: 'ATCR3', nc: 'a', lab: 'ATCR3', dk: 'ATCR3', ln: 'b103' });
    Cp(M, 'coil', 'SBRc', [740, 400], [740, 520], { rel: 'ATCSBR', lab: 'ATCSBR', dk: 'ATCSBRc', ln: 'b103' });
    W(M, [740, 520], [740, 560], 'b103', [], { nm: 'LGS 쪽' });
    [[500, 740], [740, 1300]].forEach(([a, b]) => W(M, [a, 560], [b, 560], 'b103', [], { nm: 'LGS 쪽' }));
    Cp(M, 'lgs', 'LGS', [500, 560], [500, 630], { lab: 'LGS', click: 1, dk: 'LGS', ln: 'b103' }); GND(M, [500, 630]);
    // ATCSBR 접점 → 27 · 28 · 29, B.H(제동핸들)
    W(M, [840, 120], [840, 280], 'b103', [], { nm: '281선' }); W(M, [840, 280], [840, 330], 'b103', [], { nm: '281선' }); W(M, [840, 330], [840, 380], 'b103', [], { nm: '281선' });
    Cp(M, 'gate', 'BH', [1040, 120], [1040, 220], { box: [985, 138, 110, 62], hw: 30, t: 'B.H|(제동핸들)', fill: 'rgba(95,211,141,.18)', fn: s => s.mode === 'B', dk: 'BH', ln: 'b103', txt: s => s.mode === 'B' ? '<b class="g">제동 1~7단 → 27 · 28 · 29선 가압</b>' : '완해 · 역행 → 제동 지령 없음' });
    W(M, [1040, 220], [1040, 230], 'b103', [], { nm: '제동 지령' });
    [[27, 1000, 280], [28, 1040, 330], [29, 1080, 380]].forEach(([n, x, y]) => {
      Cp(M, 'c', 'SBRa' + n, [840, y], [960, y], { rel: 'ATCSBR', nc: 'a', lab: n === 27 ? 'ATCSBR' : '', dk: 'ATCSBRa', ln: 'b103' });
      W(M, [960, y], [x, y], 'b103', [], { nm: n + '선 (제동 지령)' });
      W(M, [1040, 230], [x, y], 'b103', x === 1040 ? [] : [[x, 230]], { nm: n + '선 (제동 지령)' });
      W(M, [x, y], [x, 530], 'b103', [], { nm: n + '선 (제동 지령 → 각 차 제동 장치)' });
      M.deco += `<path d="M${x - 6} 530 L${x} 544 L${x + 6} 530 Z" style="fill:#5aa9ff"/>` + tx(x, 562, String(n), 'tiny', 'middle');
    });
    // EMR1: (CgSRR(b)·CNSR(b)) ∥ ATCEBR(a) ∥ ATCCOS 우회 → 가운데 모선 → ATCR3(a) ∥ ATSEBR(b) ∥ ATSCOS 우회 → EMR1 (교재 그림 7-60)
    Cp(M, 'c', 'CgSRRb', [1180, 120], [1180, 190], { rel: 'CgSRR', nc: 'b', lab: 'CgSRR', dk: 'CgSRR', ln: 'b103' });
    Cp(M, 'c', 'CNSRb', [1180, 190], [1180, 260], { rel: 'CNSR', nc: 'b', lab: 'CNSR', dk: 'CNSR', ln: 'b103' });
    W(M, [1180, 260], [1180, 350], 'b103', [], { nm: 'EMR1 회로' });
    Cp(M, 'c', 'ATCR3e', [1180, 350], [1180, 450], { rel: 'ATCR3', nc: 'a', lab: 'ATCR3', dk: 'ATCR3e', ln: 'b103', lp: [-14, 5, 'end'] });
    W(M, [1180, 450], [1300, 470], 'b103', [[1180, 470]], { nm: 'EMR1 회로' });
    Cp(M, 'c', 'EBRa', [1300, 120], [1300, 330], { rel: 'ATCEBR', nc: 'a', lab: 'ATCEBR', dk: 'ATCEBRa', ln: 'b103' });
    W(M, [1300, 330], [1300, 350], 'b103', [], { nm: 'EMR1 회로' });
    Cp(M, 'sw', 'COS4', [1420, 120], [1420, 330], { grp: 'ATCCOS', inv: 1, lab: 'ATCCOS', click: 1, dk: 'ATCCOSbp', ln: 'b103' });
    W(M, [1420, 330], [1420, 350], 'b103', [], { nm: 'EMR1 회로' });
    W(M, [1180, 350], [1300, 350], 'b103', [], { nm: 'EMR1 회로' }); W(M, [1300, 350], [1420, 350], 'b103', [], { nm: 'EMR1 회로' });
    Cp(M, 'c', 'ATSEBRb', [1300, 350], [1300, 450], { rel: 'ATSEBR', nc: 'b', lab: 'ATSEBR', dk: 'ATSEBR', ln: 'b103' });
    Cp(M, 'sw', 'ATSCOS', [1420, 350], [1420, 450], { grp: 'ATSCOS', inv: 1, lab: 'ATSCOS', click: 1, dk: 'ATSCOS', ln: 'b103' });
    W(M, [1420, 450], [1300, 470], 'b103', [[1420, 470]], { nm: 'EMR1 회로' }); W(M, [1300, 450], [1300, 470], 'b103', [], { nm: 'EMR1 회로' });
    Cp(M, 'coil', 'EMR1c', [1300, 470], [1300, 545], { rel: 'EMR1', lab: 'EMR1', dk: 'EMR1c', ln: 'b103' });
    W(M, [1300, 545], [1300, 560], 'b103', [], { nm: 'LGS 쪽' });
    M.deco += aduSvg('ckadu', 1510, 600, 48, '');
    M.deco += `<text id="ckatcst" x="640" y="668" class="tiny"></text>`;
    driveBtns(M, 640, 600);
  },
});

/* ---------- 그림 7-46 ATC 회로도 (전체 동작) ---------- */
// 왼쪽 버튼으로 궤도회로에 코드를 보내면 Pick Up Coil → 수신기 → 판독기 → 지시속도 계전기 → SC · YARD2 · SS · US · ATCEBR · ADU
const A46B = [['0', '15|정지 신호'], ['3.2', '25|구내 운전'], ['5.0', '25|본선 운전'], ['6.6', '40'], ['8.6', '60'], ['10.8', '70'], ['13.6', '80'], ['20.4', '100'], ['16.8', 'YCR']];
const A46Y = i => 70 + i * 62;
const A46HL = { rx: [196, 52, 392, 548, '① 수신 · 판독 · 지시속도 계전기'], sc: [596, 150, 310, 450, '② SC (지시속도 계전기)'], us: [952, 52, 626, 150, '③ 속도 비교 · US (동력운전)'], ebr: [1052, 212, 526, 120, '④ ATCEBR (비상제동)'], ss: [872, 392, 576, 210, '⑤ SS (정지 후 진행) · YARD1'], alm: [1282, 340, 296, 50, '⑥ Alarm'], yard: [596, 600, 420, 72, '⑦ YARD2 (구내 운전) 복귀'] };
FIGS['a46'] = Object.assign({}, ATC2, {
  title: '[그림 7-46] ATC 회로도', def: 'main', code: '8.6',
  meter: s => atcMeter2(s) + ((s.sc.hl || []).length ? ' · 관련 회로 <tspan style="fill:#ffcf5a">' + s.sc.hl.map(k => A46HL[k][4]).join(' · ') + '</tspan>' : ''),
  relays: atcRels(['US', 'ACK', 'VZ', 'BA', 'ATCEBR', 'SC', 'SS', 'YARD2', 'YCR'], ['US', 'ATCEBR', 'SC', 'SS', 'YARD2', 'YARD1', 'K25', 'K40', 'K60', 'K70', 'K80', 'K100', 'YCR']),
  sc: {
    main: { n: '본선 60km/h 코드 · 40km/h 역행 (정상)', code: '8.6', vt: 40, mode: 'P', rel: { US: 1, ATCEBR: 1 }, hl: ['rx', 'sc', 'us'] },
    start: { n: '기동 — 정지 상태 · 본선 40km/h 코드', code: '6.6', vt: 0, mode: 'N', hl: ['us', 'ebr'] },
    over: { n: '지시속도 초과 → ATC 7단 제동 · 경보', code: '6.6', vt: 36, mode: 'P', rel: { US: 1, ATCEBR: 1 }, hl: ['us', 'ebr', 'alm'] },
    stop: { n: '정지 신호(0) → 정차 → 확인 제동 → 확인 운전', code: '8.6', vt: 24, mode: 'N', rel: { US: 1, ATCEBR: 1 }, go: [[1.5, 'code:0']], hl: ['sc', 'ss'] },
    yard: { n: '본선 → 구내 (3.2Hz · YARD2 · 25km/h)', code: '6.6', vt: 20, mode: 'N', rel: { US: 1, ATCEBR: 1 }, go: [[1.5, 'code:3.2']], hl: ['rx', 'yard'] },
    ycr: { n: 'Y선 정차 · 입환신호기 정지 (YCR)', code: '3.2', vt: 0, mode: 'B', rel: { YARD2: 1 }, go: [[1.5, 'code:16.8']], hl: ['rx', 'sc', 'yard', 'ss'] },
    cos: { n: 'ATCCOS 차단 (수신기 전원 차단 → 코드 0)', code: '8.6', vt: 30, mode: 'N', rel: { US: 1, ATCEBR: 1 }, go: [[1.5, 'cos:x:0']], hl: ['rx'] },
  },
  build(M) {
    M.defc = COL.B32;
    // 왼쪽: 궤도회로에 코드 보내기 버튼 → 레일 → Pick Up Coil
    M.deco += tx(18, 44, '궤도회로에 보내기', 'tiny yel');
    A46B.forEach(([cd, t], i) => BTN(M, 'Tx' + i, 18, A46Y(i) - 24, 112, 48, { cd, t, dk: 'TxBtn' }));
    M.deco += `<rect x="146" y="46" width="10" height="560" style="fill:#7b848c"/>` + tx(151, 624, '레일', 'tiny', 'middle');
    A46B.forEach((b, i) => { M.deco += `<path data-txl="${b[0]}" d="M130 ${A46Y(i)} H146" style="stroke:#3b4f6b;stroke-width:3"/>`; });
    M.deco += pucSvg(162, 318) + tx(180, 284, 'Pick Up', 'tiny', 'middle') + tx(180, 362, 'Coil', 'tiny', 'middle') + `<text id="ckput" x="160" y="650" class="tiny" style="fill:#5aa9ff"></text>`;
    M.deco += `<rect x="212" y="60" width="72" height="532" rx="4" style="fill:#121518;stroke:#8a939b;stroke-width:1.6"/>` + tx(248, 300, '수신기', 'tiny', 'middle') + tx(248, 318, 'Receiver', 'tiny', 'middle');
    // B32 → ATCCOS → 수신기 · 판독기 → 계전기 코일
    M.src.push(nd(M, [300, 30])); M.deco += tx(312, 34, 'B32 · M.S(F)', 'tiny');
    Cp(M, 'sw', 'COS', [300, 30], [300, 110], { grp: 'ATCCOS', lab: 'ATCCOS', click: 1, dk: 'ATCCOS', ln: 'B32', lp: [16, 5, 'start'] });
    const F = ['3.2', '5.0', '6.6', '8.6', '10.8', '13.6', '20.4', '16.8'], K = ['YARD2', 'K25', 'K40', 'K60', 'K70', 'K80', 'K100', 'YCR'], KL = ['YARD2 상부', '25KPH', '40KPH', '60KPH', '70KPH', '80KPH', '100KPH', 'YCR'];
    let prev = [300, 110];
    F.forEach((f, j) => {
      const y = A46Y(j + 1);
      W(M, prev, [300, y], 'B32', [], { nm: 'B32 (수신기 → 판독기)' }); prev = [300, y];
      Cp(M, 'flt', 'D' + f, [300, y], [400, y], { f, fc: f === '3.2' ? '#ffcf5a' : f === '16.8' ? '#ff9fbf' : '#5fd38d', dk: f === '3.2' ? 'DEC32' : 'DEC', ln: 'B32' });
      W(M, [400, y], [430, y], 'B32', [], { nm: f + ' 판독기 출력' });
      Cp(M, 'coil', 'C' + K[j], [430, y], [540, y], Object.assign({ rel: K[j], lab: KL[j], dk: K[j] === 'YARD2' ? 'Y2u' : K[j] === 'YCR' ? 'YCRc' : 'Kc', ln: 'B32', lp: [0, -20, 'middle'] }, K[j] === 'YARD2' ? { kr: 'C' } : {}));
      W(M, [540, y], [570, y], 'N32', [], { nm: 'N32' });
      if (j) W(M, [570, A46Y(j)], [570, y], 'N32', [], { nm: 'N32' });
    });
    GN(M, [570, A46Y(1)]); M.deco += tx(576, A46Y(1) - 8, 'N32', 'tiny');
    // SC: 지시속도 계전기 a접점 병렬 → SC 코일
    M.src.push(nd(M, [620, 160])); M.deco += tx(626, 156, 'B32', 'tiny');
    W(M, [620, 160], [620, A46Y(2)], 'B32', [], { nm: 'B32' });
    K.slice(1).forEach((k, j) => {
      const y = A46Y(j + 2);
      if (j) { W(M, [620, A46Y(j + 1)], [620, y], 'B32', [], { nm: 'B32' }); W(M, [740, A46Y(j + 1)], [740, y], 'B32', [], { nm: 'SC 코일 쪽' }); }
      Cp(M, 'c', k + 'a', [620, y], [740, y], { rel: k, nc: 'a', lab: KL[j + 1], dk: k === 'YCR' ? 'YCRa' : 'Ka', ln: 'B32', lp: [0, -14, 'middle'] });
    });
    W(M, [740, A46Y(2)], [780, A46Y(2)], 'B32', [], { nm: 'SC 코일 쪽' });
    Cp(M, 'coil', 'CSC', [780, A46Y(2)], [880, A46Y(2)], { rel: 'SC', lab: 'SC', dk: 'SCc', ln: 'B32' });
    W(M, [880, A46Y(2)], [900, A46Y(2)], 'N32', [], { nm: 'N32' }); GN(M, [900, A46Y(2)]);
    // SC(a) → YARD2 하부 코일 (본선 진입 시 구내 운전 해제)
    M.src.push(nd(M, [620, 630])); M.deco += tx(612, 626, 'B32', 'tiny', 'end');
    Cp(M, 'c', 'SCa', [620, 630], [740, 630], { rel: 'SC', nc: 'a', lab: 'SC', dk: 'SCa', ln: 'B32' });
    W(M, [740, 630], [840, 630], 'B32', [], { nm: 'SC(a) → YARD2 하부 · Y선' });
    Cp(M, 'coil', 'Y2l', [840, 630], [960, 630], { rel: 'YARD2', kr: 'O', pol: 1, lab: 'YARD2 하부', dk: 'Y2l', ln: 'B32', lp: [0, -20, 'middle'] });
    W(M, [960, 630], [1000, 630], 'N32', [], { nm: 'N32' }); GN(M, [1000, 630]);
    M.deco += tx(790, 662, '→ Y선 · 후부TC차 (그림 7-47)', 'tiny dim', 'middle');
    // Speed GATE · 속도비교기 · US
    M.deco += `<rect x="960" y="60" width="96" height="134" rx="4" style="fill:rgba(255,207,90,.08);stroke:#e8a55a;stroke-width:1.6"/>` + tx(1008, 80, 'Speed GATE', 'tiny', 'middle');
    ADUV.forEach((v, i) => { M.deco += `<text data-g46="${v}" x="${i < 4 ? 984 : 1032}" y="${104 + (i % 4) * 22}" class="tiny" text-anchor="middle">${v}</text>`; });
    M.deco += `<path class="cksig" d="M1056 110 H1090" style="fill:none;stroke:#5aa9ff;stroke-width:2"/><rect x="1090" y="60" width="130" height="110" rx="4" style="fill:rgba(255,207,90,.06);stroke:#8a939b;stroke-width:1.6"/>` + tx(1155, 84, '속도비교기', 'tiny', 'middle') + `<text id="ckvp46" x="1155" y="108" class="tiny" text-anchor="middle" style="fill:#5aa9ff"></text><text id="ckvt46" x="1155" y="128" class="tiny" text-anchor="middle" style="fill:#ff6b5a"></text><text id="ckcmp46" x="1155" y="152" class="tiny" text-anchor="middle"></text>`;
    W(M, [1220, 110], [1250, 110], 'out', [], { fix: { '1220,110': 32 }, on: s => s.cmp && s.pow !== false, nm: '속도비교기 출력 (Vp > Vt)' });
    Cp(M, 'c', 'ACKa', [1250, 110], [1350, 110], { rel: 'ACK', nc: 'a', lab: 'ACK', click: 'ACK', dk: 'ACKa', ln: 'out' });
    W(M, [1250, 110], [1250, 170], 'out'); Cp(M, 'c', 'USa', [1250, 170], [1350, 170], { rel: 'US', nc: 'a', lab: 'US', dk: 'USa', ln: 'out', lp: [0, 30, 'middle'] }); W(M, [1350, 170], [1350, 110], 'out');
    W(M, [1350, 110], [1400, 110], 'out');
    Cp(M, 'coil', 'CUS', [1400, 110], [1510, 110], { rel: 'US', lab: 'US', dk: 'USc', ln: 'out' });
    W(M, [1510, 110], [1570, 110], 'N32', [], { nm: 'N32' }); GN(M, [1570, 110]);
    // ATCEBR: B32 → ATCEBR(a) → US(a) → 3초 → 상부 / B32 → VZ(a) ∥ (ATCEBR(a) → BA(a)) → 하부
    M.src.push(nd(M, [1080, 240])); M.deco += tx(1072, 236, 'B32', 'tiny', 'end');
    W(M, [1080, 240], [1080, 300], 'B32', [], { nm: 'B32' });
    Cp(M, 'c', 'EBRa', [1080, 240], [1180, 240], { rel: 'ATCEBR', nc: 'a', lab: 'ATCEBR', dk: 'ATCEBRa', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1180, 240], [1200, 240], 'B32', [], { nm: 'ATCEBR(a) 뒤' });
    Cp(M, 'c', 'USa2', [1200, 240], [1290, 240], { rel: 'US', nc: 'a', lab: 'US', dk: 'USa', ln: 'B32', lp: [0, -14, 'middle'] });
    Cp(M, 'td', 'TD', [1290, 240], [1410, 240], { box: [1300, 222, 100, 36], td: 3, t: '3초 Delay', fill: 'rgba(90,169,255,.12)', dk: 'TD3', ln: 'B32', hw: 50 });
    Cp(M, 'coil', 'EBRu', [1410, 240], [1520, 240], { rel: 'ATCEBR', lab: 'ATCEBR 상부', dk: 'EBRu', ln: 'B32', lp: [0, -18, 'middle'] });
    W(M, [1520, 240], [1570, 240], 'N32', [], { nm: 'N32' }); W(M, [1570, 240], [1570, 300], 'N32', [], { nm: 'N32' }); GN(M, [1570, 240]);
    Cp(M, 'c', 'VZa2', [1080, 300], [1160, 300], { rel: 'VZ', nc: 'a', lab: 'VZ', dk: 'VZa', ln: 'B32', lp: [0, 30, 'middle'] });
    W(M, [1160, 300], [1200, 300], 'B32', [], { nm: '하부 코일 쪽' });
    Cp(M, 'c', 'BAa', [1200, 240], [1200, 300], { rel: 'BA', nc: 'a', lab: 'BA', dk: 'BAa', ln: 'B32', lp: [12, 5, 'start'] });
    W(M, [1200, 300], [1300, 300], 'B32', [], { nm: '하부 코일 쪽' }); W(M, [1300, 300], [1410, 300], 'B32', [], { nm: '하부 코일 쪽' });
    W(M, [1300, 326], [1300, 300], 'cap', [], { nm: '콘덴서 방전 (그림 7-45 · US(b) → BA(b) → VZ(b))', fix: { '1300,326': 32 }, on: s => !s.R.US.on && s.capQ > 0 && !s.R.BA.on && !s.R.VZ.on });
    M.deco += tx(1300, 340, '콘덴서 3초', 'tiny dim', 'middle');
    Cp(M, 'coil', 'EBRl', [1410, 300], [1520, 300], { rel: 'ATCEBR', lab: 'ATCEBR 하부', dk: 'EBRl', ln: 'B32', lp: [0, 26, 'middle'] });
    W(M, [1520, 300], [1570, 300], 'N32', [], { nm: 'N32' });
    // Alarm: B32 → US(b) → ACK(b) → Alarm
    M.src.push(nd(M, [1300, 370])); M.deco += tx(1294, 374, 'B32', 'tiny', 'end');
    Cp(M, 'c', 'USb', [1300, 370], [1390, 370], { rel: 'US', nc: 'b', lab: 'US', dk: 'USb', ln: 'alm', lp: [0, -14, 'middle'] });
    Cp(M, 'c', 'ACKb', [1390, 370], [1480, 370], { rel: 'ACK', nc: 'b', lab: 'ACK', click: 'ACK', dk: 'ACKb', ln: 'alm', lp: [0, -14, 'middle'] });
    Cp(M, 'bz', 'ALM', [1480, 370], [1540, 370], { lab: '', dk: 'ALM', ln: 'alm' });
    W(M, [1540, 370], [1570, 370], 'N32', [], { nm: 'N32' }); GN(M, [1570, 370]); M.deco += tx(1510, 400, 'Alarm', 'tiny', 'middle');
    // SS: ⓐ ACK(a) · VZ(a), ⓑ YARD2(b) → SC(b) ∥ YCR(a) → Latching and Gate → SS / YARD2(a) → YARD1
    W(M, [900, 430], [940, 430], 'B32', [], { nm: 'Sharp Limiter 출력', fix: { '900,430': 32 }, on: s => s.pow !== false }); M.deco += tx(894, 434, 'SG', 'tiny', 'end');
    Cp(M, 'c', 'ACKa2', [940, 430], [1030, 430], { rel: 'ACK', nc: 'a', lab: 'ACK', click: 'ACK', dk: 'ACKa', ln: 'B32', lp: [0, -14, 'middle'] });
    Cp(M, 'c', 'VZa', [1030, 430], [1120, 430], { rel: 'VZ', nc: 'a', lab: 'VZ', dk: 'VZa', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1120, 430], [1180, 430], 'B32', [], { nm: 'Latching and Gate 입력 ⓐ' });
    M.src.push(nd(M, [900, 500])); M.deco += tx(894, 504, 'B32', 'tiny', 'end');
    Cp(M, 'c', 'Y2b', [900, 500], [1000, 500], { rel: 'YARD2', nc: 'b', lab: 'YARD2', dk: 'Y2b', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1000, 500], [1020, 500], 'B32', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'SCb', [1020, 500], [1120, 500], { rel: 'SC', nc: 'b', lab: 'SC', dk: 'SCb', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1020, 500], [1020, 550], 'B32', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'YCRa2', [1020, 550], [1120, 550], { rel: 'YCR', nc: 'a', lab: 'YCR', dk: 'YCRa', ln: 'B32', lp: [0, 28, 'middle'] });
    W(M, [1120, 550], [1120, 500], 'B32', [], { nm: 'Latching and Gate 입력 ⓑ' }); W(M, [1120, 500], [1180, 500], 'B32', [], { nm: 'Latching and Gate 입력 ⓑ' });
    M.src.push(nd(M, [1230, 410])); M.deco += tx(1238, 414, 'B32', 'tiny');
    Cp(M, 'gate', 'LAG', [1230, 410], [1230, 570], { box: [1180, 420, 100, 120], hw: 60, t: 'Latching|and|Gate', ln: 'B32', dk: 'LAG',
      fn: s => s.pow !== false && ssIn(s, '1180,500') && (ssIn(s, '1180,430') || s.R.SS.on) });
    W(M, [1230, 570], [1320, 570], 'B32', [], { nm: 'Latching and Gate 출력' });
    Cp(M, 'coil', 'CSS', [1320, 570], [1420, 570], { rel: 'SS', lab: 'SS', dk: 'SSc', ln: 'B32' });
    W(M, [1420, 570], [1440, 570], 'N32', [], { nm: 'N32' }); GN(M, [1440, 570]);
    W(M, [900, 500], [900, 590], 'B32', [], { nm: 'B32' });
    Cp(M, 'c', 'Y2a', [900, 590], [1010, 590], { rel: 'YARD2', nc: 'a', lab: 'YARD2', dk: 'Y2a', ln: 'B32', lp: [0, 28, 'middle'] });
    W(M, [1010, 590], [1050, 590], 'B32', [], { nm: 'YARD1 코일 쪽' });
    Cp(M, 'coil', 'CY1', [1050, 590], [1150, 590], { rel: 'YARD1', lab: 'YARD1', dk: 'Y1c', ln: 'B32', lp: [0, 28, 'middle'] });
    W(M, [1150, 590], [1170, 590], 'N32', [], { nm: 'N32' }); GN(M, [1170, 590]);
    // 기능 구역 표시 (상황마다 관련 구역이 밝아짐)
    Object.entries(A46HL).forEach(([k, [x, y, w, h, t]]) => { M.deco += `<g data-hl="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:none;stroke:#3b4249;stroke-width:1.2;stroke-dasharray:6 5"/><circle cx="${x}" cy="${y}" r="10" style="fill:#0b0d0f;stroke:#5b636b;stroke-width:1.2"/><text x="${x}" y="${y + 4}" class="tiny" text-anchor="middle" style="fill:#8a939b">${t[0]}</text></g>`; });
    M.deco += aduSvg('ckadu', 1520, 620, 44, '');
    M.deco += `<text id="ckatcst" x="380" y="44" class="tiny"></text>`;
    driveBtns(M, 1060, 640);
  },
  paint(s) {
    atcPaint2(s);
    const r = s.root; if (!r) return;
    const hl = s.sc.hl || [];
    r.querySelectorAll('[data-hl]').forEach(g => { const on = hl.includes(g.dataset.hl), [b, c, t] = g.children; b.style.stroke = on ? '#ffcf5a' : '#3b4249'; b.style.strokeWidth = on ? 2 : 1.2; c.style.stroke = on ? '#ffcf5a' : '#5b636b'; t.style.fill = on ? '#ffcf5a' : '#8a939b'; });
    const rx = rxCode(s), vp = vpOf(s), vs = vpShow(s);
    r.querySelectorAll('[data-txl]').forEach(l => { const on = l.dataset.txl === s.code; l.style.stroke = on ? (rx === s.code ? '#5aa9ff' : '#8a939b') : '#3b4f6b'; });
    r.querySelectorAll('[data-g46]').forEach(t => { const on = +t.dataset.g46 === vs; t.style.fill = on ? '#ffcf5a' : '#8a939b'; t.style.fontWeight = on ? '700' : '400'; });
    const q = id => r.querySelector('#' + id);
    if (q('ckvp46')) { q('ckvp46').textContent = `Vp ${vp || 0}${vp ? '' : ' (정지)'}`; q('ckvt46').textContent = `Vt ${s.vt.toFixed(0)} km/h`; q('ckcmp46').textContent = s.cmp ? 'Vp > Vt 출력 ON' : 'Vp ≤ Vt 출력 OFF'; q('ckcmp46').style.fill = s.cmp ? GRN : RED; }
  },
});

/* ---------- 그림 7-46 ATC 회로도 — 전체 한 화면 (103선 전원부터) ---------- */
// 큰 도면(2560×1140)을 그려 화면에 맞춰 줄임 (F.view)
const A46WY = i => 384 + i * 64;
FIGS['a46w'] = Object.assign({}, ATC2, {
  title: '[그림 7-46] ATC 회로도 — 전체', def: 'main', code: '8.6', batV: 100, ms: 'F', view: [2560, 1140], pwr: '450,150', post: rearPost('850,1060'),
  relays: atcRels(['US', 'ACK', 'VZ', 'BA', 'ATCEBR', 'SC', 'SS', 'YARD2', 'YCR'], ['US', 'ATCEBR', 'SC', 'SS', 'YARD2', 'YARD1', 'K25', 'K40', 'K60', 'K70', 'K80', 'K100', 'YCR'], {
    HCR: { nm: 'HCR', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)', t0: '무여자 (후부 운전실)' } }),
  sc: {
    main: { n: '본선 60km/h 코드 · 40km/h 역행 (정상)', code: '8.6', vt: 40, mode: 'P', rel: { US: 1, ATCEBR: 1 } },
    start: { n: '기동 — 정지 상태 · 본선 40km/h 코드', code: '6.6', vt: 0, mode: 'N' },
    over: { n: '지시속도 초과 → ATC 7단 제동 · 경보', code: '6.6', vt: 46, mode: 'P', rel: { US: 1, ATCEBR: 1 } },
    stop: { n: '정지 신호(0) → 정차 → 확인 제동 → 확인 운전', code: '8.6', vt: 24, mode: 'N', rel: { US: 1, ATCEBR: 1 }, go: [[1.5, 'code:0']] },
    yard: { n: '본선 → 구내 (3.2Hz · YARD2 · 25km/h)', code: '6.6', vt: 20, mode: 'N', rel: { US: 1, ATCEBR: 1 }, go: [[1.5, 'code:3.2']] },
    ycr: { n: 'Y선 정차 · 입환신호기 정지 (YCR)', code: '3.2', vt: 0, mode: 'B', rel: { YARD2: 1 }, go: [[1.5, 'code:16.8']] },
    psn: { n: 'ATCPSN 차단 (ATC 전원 없음)', code: '8.6', vt: 40, mode: 'N', rel: { US: 1, ATCEBR: 1 }, off: ['ATCPSN'] },
    cos: { n: 'ATCCOS 차단 (수신기 전원 차단 → 코드 0)', code: '8.6', vt: 30, mode: 'N', rel: { US: 1, ATCEBR: 1 }, go: [[1.5, 'cos:x:0']] },
  },
  build(M) {
    M.defc = COL.B32;
    const box = (x, y, w, h, t, st = 'fill:#121518;stroke:#8a939b') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" style="${st};stroke-width:1.8"/>` + t.split('|').map((l, i, a) => tx(x + w / 2, y + h / 2 + 6 + (i - (a.length - 1) / 2) * 20, l, 'tiny', 'middle')).join('');
    const taps = { 60: [650], 95: [640], 130: [650, 760] };
    const tap = (y, x) => { taps[y].push(x); return [x, y]; };
    // ① 전원: 103 → ATCN → HCR(a) ∥ MS(전·중·후) → ATCPSN → 전원 공급 장치(P.S.U) → B32 · N32 · B15
    M.src.push(nd(M, [40, 150])); M.deco += tx(20, 104, '103선 (DC 100V)', 'tiny');
    Cp(M, 'nfb', 'ATCN', [40, 150], [130, 150], { lab: 'ATCN', click: 1, dk: 'ATCN', ln: 'b103' });
    W(M, [130, 150], [170, 150], 'b103', [], { nm: '103선' });
    Cp(M, 'c', 'HCRa', [170, 150], [270, 150], { rel: 'HCR', nc: 'a', lab: 'HCR', dk: 'HCRatc', ln: 'b103' });
    W(M, [170, 150], [170, 200], 'b103', [], { nm: '103선' });
    Cp(M, 'ms', 'MS10', [170, 200], [270, 200], { pos: ['F', 'N', 'R'], lab: 'MS10(F.N.R)', click: 1, dk: 'MS10', ln: 'b103', lp: [0, 34, 'middle'] });
    W(M, [270, 200], [270, 150], 'b103', [], { nm: '103선' }); W(M, [270, 150], [310, 150], 'b103', [], { nm: '103선' });
    Cp(M, 'nfb', 'ATCPSN', [310, 150], [410, 150], { lab: 'ATCPSN', click: 1, dk: 'ATCPSN', ln: 'b103' });
    W(M, [410, 150], [450, 150], 'b103', [], { nm: '전원 공급 장치 입력' });
    M.deco += `<rect x="440" y="36" width="200" height="140" rx="6" style="fill:rgba(255,207,90,.08);stroke:#e8c24a;stroke-width:2"/>` + tx(540, 92, '전원 공급 장치', 'tiny', 'middle') + tx(540, 114, 'P.S.U', 'tiny', 'middle');
    Cp(M, 'ld', 'PSU', [450, 150], [630, 150], { dk: 'PSU', ln: 'b103' }); GN(M, [630, 150]);
    W(M, [640, 60], [650, 60], 'B32', [], { nm: 'B32 (DC 32V)', fix: { '640,60': 32 }, on: s => s.pow !== false });
    W(M, [640, 130], [650, 130], 'B15', [], { nm: 'B15 (DC 15V)', fix: { '640,130': 15 }, on: s => s.pow !== false });
    GN(M, [640, 95]);
    M.deco += tx(660, 52, 'B32', 'tiny') + tx(660, 88, 'N32', 'tiny') + tx(660, 123, 'B15', 'tiny');
    // ② 속도 발전기 → Shaper Limiter → VZ (5km/h 이하) · 실제속도 Vt
    M.deco += `<circle cx="60" cy="275" r="26" style="fill:#121518;stroke:#e8c24a;stroke-width:3"/>` + tx(60, 281, 'SG', 'tiny', 'middle') + tx(18, 240, '속도 발전기 SG', 'tiny', 'start');
    M.deco += `<path class="cksig" d="M86 275 H150" style="fill:none;stroke:#ff5a5a;stroke-width:2.4"/>` + box(150, 240, 130, 70, 'Shaper|Limiter', 'fill:rgba(124,200,255,.08);stroke:#5aa9ff');
    W(M, [140, 350], [170, 350], 'B32', [], { nm: 'Shaper Limiter → VZ (5km/h 이하)', fix: { '140,350': 32 }, on: s => s.pow !== false && s.vt < 5 });
    Cp(M, 'coil', 'CVZ', [170, 350], [270, 350], { rel: 'VZ', lab: 'VZ', dk: 'VZc0', ln: 'B32', lp: [0, 30, 'middle'] }); GN(M, [270, 350]);
    M.deco += `<path class="cksig" d="M280 262 H700 V240 H1090 V760" style="fill:none;stroke:#ff5a5a;stroke-width:2;stroke-dasharray:6 4"/>` + tx(720, 232, '실제속도 (Vt)', 'tiny');
    // ③ 궤도회로 코드 버튼 → 레일 → Pick Up Coil → 수신기 (B32 → MS(F) → ATCCOS)
    M.deco += tx(10, 340, '궤도회로에 보내기', 'tiny yel');
    A46B.forEach(([cd, t], i) => BTN(M, 'Tx' + i, 8, A46WY(i) - 26, 112, 52, { cd, t: t.replace('|', ' '), dk: 'TxBtn' }));
    M.deco += `<rect x="134" y="360" width="10" height="620" style="fill:#7b848c"/>` + tx(139, 1000, '레일', 'tiny', 'middle');
    A46B.forEach((b, i) => { M.deco += `<path data-txl="${b[0]}" d="M120 ${A46WY(i)} H134" style="stroke:#3b4f6b;stroke-width:3"/>`; });
    M.deco += pucSvg(150, 640) + tx(159, 590, 'Pick Up', 'tiny', 'middle') + tx(159, 610, 'Coil', 'tiny', 'middle') + `<text id="ckput" x="150" y="1030" class="tiny" style="fill:#5aa9ff"></text>`;
    M.deco += box(200, 560, 96, 230, '수신기|Receiver', 'fill:#121518;stroke:#5aa9ff');
    W(M, [650, 60], [650, 215], 'B32', [], { nm: 'B32 (수신기 쪽)' }); W(M, [650, 215], [320, 215], 'B32', [], { nm: 'B32 (수신기 쪽)' }); W(M, [320, 215], [320, 400], 'B32', [], { nm: 'B32 (수신기 쪽)' });
    Cp(M, 'ms', 'MSF', [320, 400], [320, 470], { pos: ['F'], lab: 'M.S(F)', click: 1, dk: 'MSF', ln: 'B32', lp: [16, 5, 'start'] });
    Cp(M, 'sw', 'COS', [320, 470], [320, 550], { grp: 'ATCCOS', lab: 'ATCCOS', click: 1, dk: 'ATCCOS', ln: 'B32', lp: [14, 5, 'start'] });
    const F = ['5.0', '6.6', '8.6', '10.8', '13.6', '16.8', '20.4', '3.2'], K = ['K25', 'K40', 'K60', 'K70', 'K80', 'YCR', 'K100', 'YARD2'], KL = ['25KPH', '40KPH', '60KPH', '70KPH', '80KPH', 'YCR', '100KPH', 'YARD2 상부'];
    const DY = j => j < 7 ? 590 + j * 58 : 1000;
    let prev = [320, 550];
    F.forEach((f, j) => {
      const y = DY(j);
      W(M, prev, [320, y], 'B32', [], { nm: '수신기 → 판독기 (Decoder)' }); prev = [320, y];
      Cp(M, 'flt', 'D' + f, [320, y], [440, y], { f, fc: f === '3.2' ? '#ffcf5a' : f === '16.8' ? '#ff9fbf' : '#5fd38d', dk: f === '3.2' ? 'DEC32' : 'DEC', ln: 'B32' });
      W(M, [440, y], [470, y], 'B32', [], { nm: f + ' 판독기 출력' });
      Cp(M, 'coil', 'C' + K[j], [470, y], [580, y], Object.assign({ rel: K[j], lab: KL[j], dk: K[j] === 'YARD2' ? 'Y2u' : K[j] === 'YCR' ? 'YCRc' : 'Kc', ln: 'B32', lp: [0, -20, 'middle'] }, K[j] === 'YARD2' ? { kr: 'C' } : {}));
      W(M, [580, y], [610, y], 'N32', [], { nm: 'N32' }); GN(M, [610, y]);
    });
    // ④ GATE (지시속도 계전기 → 지시속도 Vp) · SC (지시속도 계전기 a접점 병렬)
    M.deco += box(660, 420, 90, 560, '', 'fill:rgba(255,207,90,.06);stroke:#e8a55a') + tx(705, 446, 'GATE', 'tiny', 'middle');
    ['15', '25', '40', '60', '70', '80', '100'].forEach((v, i) => { M.deco += `<text data-g46="${v}" x="705" y="${520 + i * 62}" class="tiny" text-anchor="middle">${v}KPH</text>`; });
    ['15', '25', '40', '60', '70', '80', '100'].forEach((v, i) => { M.deco += `<path class="cksig" d="M750 ${790 + i * 28} H1000" style="fill:none;stroke:#5aa9ff;stroke-width:1.6;opacity:.7"/>` + `<text data-g46="${v}" x="770" y="${785 + i * 28}" class="tiny">${v}</text>`; });
    M.deco += tx(560, 405, '지시속도 계전기 → GATE', 'tiny dim', 'middle');
    W(M, tap(60, 820), [820, 430], 'B32', [], { nm: 'B32 (SC 회로)' });
    const SK = ['K25', 'K40', 'K60', 'K70', 'K80', 'K100', 'YCR'];
    SK.forEach((k, j) => {
      const y = 430 + j * 46;
      if (j) { W(M, [820, 430 + (j - 1) * 46], [820, y], 'B32', [], { nm: 'B32 (SC 회로)' }); W(M, [920, 430 + (j - 1) * 46], [920, y], 'B32', [], { nm: 'SC 코일 쪽' }); }
      Cp(M, 'c', k + 'a', [820, y], [920, y], { rel: k, nc: 'a', lab: k === 'YCR' ? 'YCR' : ATCRD[k], dk: k === 'YCR' ? 'YCRa' : 'Ka', ln: 'B32', lp: [0, -14, 'middle'] });
    });
    W(M, [920, 430], [960, 380], 'B32', [[920, 380]], { nm: 'SC 코일 쪽' });
    Cp(M, 'coil', 'CSC', [960, 380], [1060, 380], { rel: 'SC', lab: 'SC', dk: 'SCc', ln: 'B32' }); GN(M, [1060, 380]);
    // ⑤ 속도비교기 (Vp > Vt) → ACK(a) ∥ US(a) → US 코일
    M.deco += box(1000, 760, 190, 220, '', 'fill:rgba(255,207,90,.07);stroke:#5a6fd8') + tx(1095, 790, 'Vp>Vt 출력 ON', 'tiny', 'middle') + tx(1095, 816, '속도비교기', 'tiny', 'middle') + tx(1095, 838, 'Speed Governor Driver', 'tiny dim', 'middle');
    M.deco += `<text id="ckvp46" x="1095" y="880" class="tiny" text-anchor="middle" style="fill:#5aa9ff"></text><text id="ckvt46" x="1095" y="904" class="tiny" text-anchor="middle" style="fill:#ff6b5a"></text><text id="ckcmp46" x="1095" y="940" class="tiny" text-anchor="middle"></text>`;
    M.deco += box(1240, 900, 110, 70, 'To Wheel|Dia') + `<path d="M1190 935 H1240" style="stroke:#8a939b;stroke-width:1.6"/>`;
    W(M, [1190, 800], [1240, 800], 'out', [], { fix: { '1190,800': 32 }, on: s => s.cmp && s.pow !== false, nm: '속도비교기 출력 (Vp > Vt)' });
    Cp(M, 'c', 'ACKa', [1240, 800], [1340, 800], { rel: 'ACK', nc: 'a', lab: 'ACK', click: 'ACK', dk: 'ACKa', ln: 'out' });
    W(M, [1240, 800], [1240, 856], 'out'); Cp(M, 'c', 'USa', [1240, 856], [1340, 856], { rel: 'US', nc: 'a', lab: 'US', dk: 'USa', ln: 'out', lp: [0, 30, 'middle'] }); W(M, [1340, 856], [1340, 800], 'out');
    W(M, [1340, 800], [1380, 800], 'out');
    Cp(M, 'coil', 'CUS', [1380, 800], [1480, 800], { rel: 'US', lab: 'US', dk: 'USc', ln: 'out' }); GN(M, [1500, 800]); W(M, [1480, 800], [1500, 800], 'N32', [], { nm: 'N32' });
    // ⑥ S5 (제동 핸들 1~7단) → ACK
    W(M, tap(60, 900), [900, 150], 'B32', [], { nm: 'B32 → S5' });
    Cp(M, 'gate', 'S5', [900, 150], [1010, 150], { box: [910, 130, 90, 40], hw: 55, t: 'S5 (제동)', fn: s => s.mode === 'B', dk: 'S5', ln: 'B32' });
    Cp(M, 'coil', 'CACK', [1010, 150], [1110, 150], { rel: 'ACK', lab: 'ACK', dk: 'ACKc', ln: 'B32' });
    W(M, [1110, 150], tap(95, 1110), 'N32', [[1110, 150]], { nm: 'N32' });
    // ⑦ SS: ⓐ Sharp Limiter → ACK(a) → VZ(a), ⓑ YARD2 전환 접점(b) → SC(b) ∥ YCR(a) → Latching and Gate → SS / YARD2(a) → YARD1
    W(M, [1190, 205], [1220, 205], 'B32', [], { nm: 'Sharp Limiter 출력 (정지 검지)', fix: { '1190,205': 32 }, on: s => s.pow !== false }); M.deco += tx(1186, 210, 'SG · Sharp Limiter', 'tiny', 'end');
    Cp(M, 'c', 'ACKa2', [1220, 205], [1310, 205], { rel: 'ACK', nc: 'a', lab: 'ACK', click: 'ACK', dk: 'ACKa', ln: 'B32', lp: [0, -14, 'middle'] });
    Cp(M, 'c', 'VZa', [1310, 205], [1400, 205], { rel: 'VZ', nc: 'a', lab: 'VZ', dk: 'VZa', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1400, 205], [1440, 205], 'B32', [], { nm: 'Latching and Gate 입력 ⓐ' });
    W(M, tap(60, 1150), [1150, 280], 'B32', [], { nm: 'B32 → YARD2 전환 접점' });
    CX(M, 'Y2c', 'YARD2', [1150, 280], [1195, 310], [1195, 262], { ln: 'B32', dk: 'Y2c', lp: [-44, -6, 'end'] });
    W(M, [1195, 262], [1230, 262], 'B32', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'SCb', [1230, 262], [1320, 262], { rel: 'SC', nc: 'b', lab: 'SC', dk: 'SCb', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1230, 262], [1230, 300], 'B32', [], { nm: 'YARD2(b) 뒤' });
    Cp(M, 'c', 'YCRa2', [1230, 300], [1320, 300], { rel: 'YCR', nc: 'a', lab: 'YCR', dk: 'YCRa', ln: 'B32', lp: [0, 28, 'middle'] });
    W(M, [1320, 300], [1320, 262], 'B32', [], { nm: 'Latching and Gate 입력 ⓑ' }); W(M, [1320, 262], [1440, 262], 'B32', [], { nm: 'Latching and Gate 입력 ⓑ' });
    W(M, [1195, 310], [1300, 360], 'B32', [[1195, 360]], { nm: 'YARD2(a) → YARD1' });
    Cp(M, 'coil', 'CY1', [1300, 360], [1400, 360], { rel: 'YARD1', lab: 'YARD1', dk: 'Y1c', ln: 'B32', lp: [0, 28, 'middle'] }); GN(M, [1420, 360]); W(M, [1400, 360], [1420, 360], 'N32', [], { nm: 'N32' });
    W(M, tap(60, 1490), [1490, 180], 'B32', [], { nm: 'B32 → Latching and Gate' });
    Cp(M, 'gate', 'LAG', [1490, 180], [1490, 300], { box: [1440, 185, 100, 110], hw: 60, t: 'Latching|and|Gate', ln: 'B32', dk: 'LAG',
      fn: s => s.pow !== false && ssIn(s, '1440,262') && (ssIn(s, '1440,205') || s.R.SS.on) });
    W(M, [1490, 300], [1540, 320], 'B32', [[1490, 320]], { nm: 'Latching and Gate 출력' });
    Cp(M, 'coil', 'CSS', [1540, 320], [1640, 320], { rel: 'SS', lab: 'SS', dk: 'SSc', ln: 'B32' });
    W(M, [1640, 320], tap(95, 1660), 'N32', [[1660, 320]], { nm: 'N32' });
    // ⑧ ATCEBR (그림 7-45): ATCEBR(a) → US(a) → 3초 Time Delay → 상부 / ATCEBR(a) → BA(a) · VZ 전환 접점 → 하부
    W(M, tap(60, 1740), [1740, 160], 'B32', [], { nm: 'B32 (ATCEBR 회로)' }); W(M, [1740, 160], [1740, 215], 'B32', [], { nm: 'B32 (ATCEBR 회로)' }); W(M, [1740, 215], [1740, 330], 'B32', [], { nm: 'B32 (ATCEBR 회로)' });
    Cp(M, 'c', 'EBRa', [1740, 160], [1840, 160], { rel: 'ATCEBR', nc: 'a', lab: 'ATCEBR', dk: 'ATCEBRa', ln: 'B32', lp: [0, -14, 'middle'] });
    Cp(M, 'c', 'USa2', [1860, 160], [1950, 160], { rel: 'US', nc: 'a', lab: 'US', dk: 'USa', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1840, 160], [1860, 160], 'B32', [], { nm: 'ATCEBR(a) 뒤' });
    Cp(M, 'td', 'TD', [1950, 160], [2110, 160], { box: [1965, 134, 130, 52], td: 3, off: 1, hold: 'ATCEBR', t: '3초 Time|Delay', fill: 'rgba(90,169,255,.12)', dk: 'TD3', ln: 'B32', hw: 80 });
    W(M, [2110, 160], [2160, 160], 'B32', [], { nm: '3초 Time Delay 출력', fix: { '2110,160': 32 }, on: s => !!(s.gs && s.gs.TD) && s.pow !== false });
    Cp(M, 'coil', 'EBRu', [2160, 160], [2260, 160], { rel: 'ATCEBR', lab: 'ATCEBR 상부', dk: 'EBRu', ln: 'B32', lp: [0, -18, 'middle'] });
    W(M, [2260, 160], [2300, 160], 'N32', [], { nm: 'N32' });
    W(M, [1860, 160], [1860, 205], 'B32', [], { nm: 'ATCEBR(a) 뒤' });
    Cp(M, 'c', 'BAa', [1860, 205], [1960, 205], { rel: 'BA', nc: 'a', lab: 'BA', dk: 'BAa', ln: 'B32', lp: [0, -14, 'middle'] });
    W(M, [1960, 205], [1960, 240], 'B32', [], { nm: '하부 코일 쪽' });
    W(M, [1740, 215], [1770, 215], 'B32', [], { nm: 'B32 → VZ(a)' });
    CX(M, 'VZc', 'VZ', [1800, 240], [1770, 215], [1770, 265], { ln: 'B32', lnb: 'cap', dk: 'VZc', lp: [-46, 34, 'end'] });
    W(M, [1800, 240], [1960, 240], 'B32', [], { nm: '하부 코일 쪽' }); W(M, [1960, 240], [2080, 240], 'B32', [], { nm: '하부 코일 쪽' }); W(M, [2080, 240], [2160, 240], 'B32', [], { nm: '하부 코일 쪽' });
    Cp(M, 'coil', 'EBRl', [2160, 240], [2260, 240], { rel: 'ATCEBR', lab: 'ATCEBR 하부', dk: 'EBRl', ln: 'B32', lp: [0, 30, 'middle'] });
    W(M, [2260, 240], [2300, 240], 'N32', [], { nm: 'N32' });
    M.deco += `<rect x="2140" y="126" width="140" height="146" rx="4" style="fill:none;stroke:#5fd38d;stroke-width:1;stroke-dasharray:4 4"/>`;
    W(M, [2080, 240], [2080, 300], 'B32', [], { nm: 'C5 회로' }); Cp(M, 'res', 'R5', [2080, 300], [2140, 300], { dk: 'C5', ln: 'B32' });
    Cp(M, 'cap', 'C5', [2140, 300], [2260, 300], { lab: 'C5', dk: 'C5', ln: 'B32', lp: [0, 30, 'middle'] }); W(M, [2260, 300], [2260, 240], 'N32', [], { nm: 'N32' });
    W(M, [1740, 330], [1770, 330], 'B32', [], { nm: 'B32 → US(a)' });
    CX(M, 'USc', 'US', [1800, 360], [1770, 330], [1770, 390], { ln: 'B32', lnb: 'cap', dk: 'USc', lp: [-46, 34, 'end'] });
    W(M, [1800, 360], [2000, 360], 'cap', [], { nm: '콘덴서 (4000µF · 9500µF)' }); W(M, [2000, 360], [2100, 360], 'cap', [], { nm: '콘덴서 (4000µF · 9500µF)' });
    Cp(M, 'cap', 'C4000', [2000, 360], [2000, 540], { lab: '4000µF', dk: 'Cbank', ln: 'cap', lp: [-14, 5, 'end'] });
    Cp(M, 'cap', 'C9500', [2100, 360], [2100, 540], { lab: '9500µF', dk: 'Cbank', ln: 'cap', lp: [14, 5, 'start'] });
    W(M, [1770, 390], [1770, 430], 'cap', [], { nm: 'US(b) ~ BA(a)' });
    CX(M, 'BAc', 'BA', [1720, 460], [1770, 430], [1770, 490], { ln: 'cap', dk: 'BAc', lp: [40, -26, 'start'] });
    W(M, [1770, 265], [1770, 490], 'cap', [[1870, 265], [1870, 520], [1770, 520]], { nm: 'VZ(b) ~ BA(b)' });
    W(M, [1720, 460], [1690, 480], 'cap', [[1690, 460]], { nm: '2000µF 쪽' });
    Cp(M, 'cap', 'C2000', [1690, 480], [1690, 540], { lab: '2000µF', dk: 'Cbank', ln: 'cap', lp: [-14, 5, 'end'] });
    [[1690, 2000], [2000, 2100], [2100, 2300], [2300, 2340]].forEach(([a, b]) => W(M, [a, 540], [b, 540], 'N32', [], { nm: 'N32' }));
    [[160, 240], [240, 540]].forEach(([a, b]) => W(M, [2300, a], [2300, b], 'N32', [], { nm: 'N32' })); W(M, tap(95, 2300), [2300, 160], 'N32', [], { nm: 'N32' });
    W(M, tap(60, 2400), [2400, 380], 'B32', [], { nm: 'B32 → 감속계기' });
    Cp(M, 'gate', 'DM', [2400, 380], [2400, 460], { box: [2335, 392, 130, 56], hw: 40, t: '감속계기|DeceleroMeter', fn: s => s.pow !== false && s.dec >= 2.4, dk: 'DM', ln: 'B32' });
    Cp(M, 'coil', 'BAc0', [2400, 460], [2400, 540], { rel: 'BA', lab: 'BA', dk: 'BAc', ln: 'B32', lp: [16, 5, 'start'] }); W(M, [2400, 540], [2340, 540], 'N32', [], { nm: 'N32' });
    // ⑨ ADU: 지시속도 계전기 · YARD1 · SS a접점 → ADU 표시, US(b) → ACK(b) → Alarm
    W(M, [1560, 610], [1600, 610], 'B32', [], { nm: 'B32 (ADU 회로)', fix: { '1560,610': 32 }, on: s => s.pow !== false }); M.deco += tx(1552, 614, 'B32', 'tiny', 'end');
    const AR = [['K100', '100'], ['K80', '80'], ['K70', '70'], ['K60', '60'], ['K40', '40'], ['K25', '25'], ['YARD1', 'YARD'], ['SS', '15 (확인)']];
    AR.forEach(([k, t], j) => {
      const y = 630 + j * 50;
      W(M, [1600, j ? 630 + (j - 1) * 50 : 610], [1600, y], 'B32', [], { nm: 'B32 (ADU 회로)' });
      Cp(M, 'c', 'Ad' + k, [1600, y], [1700, y], { rel: k, nc: 'a', lab: ATCRD[k] || k, dk: k === 'SS' ? 'SSa' : k === 'YARD1' ? 'Y1a' : 'Ka', ln: 'B32', lp: [0, -12, 'middle'] });
      Cp(M, 'ld', 'AdL' + k, [1700, y], [1960, y], { dk: 'ADU', ln: 'B32' }); GN(M, [1960, y]); M.deco += tx(1950, y - 6, t, 'tiny', 'end');
    });
    W(M, [1600, 630 + 7 * 50], [1600, 1060], 'B32', [], { nm: 'B32 (경보 회로)' });
    Cp(M, 'c', 'USb', [1600, 1060], [1690, 1060], { rel: 'US', nc: 'b', lab: 'US', dk: 'USb', ln: 'alm', lp: [0, -14, 'middle'] });
    Cp(M, 'c', 'ACKb', [1690, 1060], [1780, 1060], { rel: 'ACK', nc: 'b', lab: 'ACK', click: 'ACK', dk: 'ACKb', ln: 'alm', lp: [0, -14, 'middle'] });
    Cp(M, 'bz', 'ALM', [1780, 1060], [1840, 1060], { dk: 'ALM', ln: 'alm' }); W(M, [1840, 1060], [1860, 1060], 'N32', [], { nm: 'N32' }); GN(M, [1860, 1060]); M.deco += tx(1810, 1094, 'Alarm', 'tiny', 'middle');
    M.deco += `<rect x="1980" y="600" width="560" height="500" rx="8" style="fill:#0d1013;stroke:#5b636b;stroke-width:1.6"/>` + aduSvg('ckadu', 2260, 850, 150, 'ADU (차내 신호기)');
    // ⑩ YARD2 하부 · Y선 (그림 7-47): SC 전환 접점 → Y선 · YARD2 하부 · 후부 TC차 / SC(b) → YARD2(a) → YARD1(a) → −20V
    W(M, [660, 1030], [720, 1030], 'B32', [], { nm: 'B32 → SC(a)', fix: { '660,1030': 32 }, on: s => s.pow !== false }); M.deco += tx(652, 1034, 'B32', 'tiny', 'end');
    CX(M, 'SCc', 'SC', [770, 1060], [720, 1030], [720, 1090], { ln: 'B32', lnb: 'n20', dk: 'SCc', lp: [-40, 6, 'end'] });
    W(M, [770, 1060], [850, 1060], 'B32', [], { nm: 'Y선' }); W(M, [850, 1060], [900, 1060], 'B32', [], { nm: 'YARD2 하부 코일 쪽' });
    Cp(M, 'coil', 'Y2l', [900, 1060], [1000, 1060], { rel: 'YARD2', kr: 'O', pol: 1, lab: 'YARD2 하부', dk: 'Y2l', ln: 'B32', lp: [0, -20, 'middle'] }); W(M, [1000, 1060], [1020, 1060], 'N32', [], { nm: 'N32' }); GN(M, [1020, 1060]);
    W(M, [850, 1060], [1080, 1030], 'B32', [[850, 1030]], { nm: 'Y선 (후부 TC차로)' });
    Cp(M, 'ld', 'REAR', [1080, 1030], [1300, 1030], { dk: 'REAR', ln: 'B32' }); GN(M, [1300, 1030]);
    M.top += rearBox(1090, 1000, 200, 56);
    W(M, [720, 1090], [780, 1120], 'n20', [[720, 1120]], { nm: 'SC(b) 쪽' });
    Cp(M, 'c', 'Y2a', [780, 1120], [880, 1120], { rel: 'YARD2', nc: 'a', lab: 'YARD2', dk: 'Y2a', ln: 'n20', lp: [0, -12, 'middle'] });
    W(M, [880, 1120], [940, 1120], 'n20', [], { nm: 'YARD2(a) ~ YARD1(a)' });
    Cp(M, 'c', 'Y1a', [940, 1120], [1040, 1120], { rel: 'YARD1', nc: 'a', lab: 'YARD1', dk: 'Y1a', ln: 'n20', lp: [0, -12, 'middle'] });
    W(M, [1040, 1120], [1340, 1120], 'n20', [], { nm: '−20V (Time Regulator)', fix: { '1340,1120': -20 }, on: s => s.pow !== false });
    M.deco += box(1340, 1066, 200, 70, '−20V · Time|Regulator', 'fill:rgba(255,207,90,.10);stroke:#e8a55a');
    // 운전 취급 · 상태
    M.deco += `<text id="ckatcst" x="1200" y="600" class="tiny"></text>`;
    M.deco += tx(1188, 498, '운전 취급', 'tiny', 'end');
    BTN(M, 'BtnP', 1200, 470, 170, 48, { m: 'P', t: '역행 (동력운전)', dk: 'BtnP' });
    BTN(M, 'BtnN', 1380, 470, 150, 48, { m: 'N', t: '타행 · 완해', dk: 'BtnN' });
    BTN(M, 'BtnB', 1200, 526, 200, 48, { m: 'B', t: '제동 핸들 1~7단', dk: 'BtnB' });
    // 모선 (B32 · N32 · B15)
    Object.entries(taps).forEach(([y, xs]) => { const ln = y === '60' ? 'B32' : y === '95' ? 'N32' : 'B15', u = [...new Set(xs)].sort((a, b) => a - b);
      for (let i = 0; i < u.length - 1; i++) W(M, [u[i], +y], [u[i + 1], +y], ln, [], { nm: ln === 'B32' ? 'B32 (DC 32V)' : ln === 'N32' ? 'N32' : 'B15 (DC 15V)' }); });
  },
  paint(s) {
    atcPaint2(s); paintRear(s);
    const r = s.root; if (!r) return;
    const rx = rxCode(s), vp = vpOf(s), vs = vpShow(s);
    r.querySelectorAll('[data-txl]').forEach(l => { const on = l.dataset.txl === s.code; l.style.stroke = on ? (rx === s.code ? '#5aa9ff' : '#8a939b') : '#3b4f6b'; });
    r.querySelectorAll('[data-g46]').forEach(t => { const on = +t.dataset.g46 === vs; t.style.fill = on ? '#ffcf5a' : '#8a939b'; t.style.fontWeight = on ? '700' : '400'; });
    const q = id => r.querySelector('#' + id);
    if (q('ckvp46')) { q('ckvp46').textContent = `지시속도 Vp ${vp || 0}${vp ? '' : ' (정지)'}`; q('ckvt46').textContent = `실제속도 Vt ${s.vt.toFixed(0)} km/h`; q('ckcmp46').textContent = s.cmp ? 'Vp > Vt → 출력 ON' : 'Vp ≤ Vt → 출력 OFF'; q('ckcmp46').style.fill = s.cmp ? GRN : RED; }
  },
});

/* =========================================================
   그림 4-11 연장급전 간략도 (고압보조 장치)
   ========================================================= */
// 10량 편성: 전부 Unit(0~2호차, TC1 SIV) · 중간 Unit(3~5호차, T1 SIV) · 후부 Unit(6~9호차, TC2 SIV)
const U411 = [
  { k: 1, car: 'TC1', ex: 223, pan: 442, mcb: 'MCB2', siv: [223, 580], ac: [92, 121, 152], acc: [140, 'AC440V 60Hz'] },
  { k: 2, car: 'T1', ex: 925, pan: 735, mcb: 'MCB4', siv: [735, 580], ac: [790, 810, 830], acc: [810, 'AC440V 60Hz'] },
  { k: 3, car: 'TC2', ex: 1388, pan: 1296, mcb: 'MCB8', siv: [1400, 580], ac: [1460, 1480, 1500], acc: [1480, 'AC440V 60Hz'] },
];
// SIV 입력 DC 1,500V: 자기 Unit Pan · MCB가 없어도 EqRe(전류 평형용 저항기)로 이웃 Unit에서 받으면 정지하지 않음 (교재 4.2.3.1 (8))
const dc411 = (s, u) => { const v = (s.Vn || {})[`${u.pan},438`]; return v == null ? (!!s.st['Pan' + u.k] && s.R[u.mcb].on && s.cat !== false) : v > 50; };
const sivWant411 = (s, u) => dc411(s, u) && s.R['IVCN' + u.k].on && !s.fault.has('SIV' + u.k);
const unitAC411 = (s, u) => ((s.Vn || {})[`${u.ac[0]},640`] || 0) > 30;
FIGS['s411'] = {
  title: '[그림 4-11] 연장급전 간략도', def: 'ok', batV: 100, hv: 1, sect: 'AC', spd: 1.6, view: [1600, 750],
  relays: {
    ESK1: { nm: 'ESK (3호차 T)', t1: '여자 → 투입', t0: '무여자 → 개방' }, ESK2: { nm: 'ESK (6호차 T)', t1: '여자 → 투입', t0: '무여자 → 개방' },
    MCB2: { hide: 1, nm: 'MCB (2호차 M′)', ext: 1, def: 1, t1: '투입', t0: '차단' }, MCB4: { hide: 1, nm: 'MCB (4호차 M′)', ext: 1, def: 1, t1: '투입', t0: '차단' }, MCB8: { hide: 1, nm: 'MCB (8호차 M′)', ext: 1, def: 1, t1: '투입', t0: '차단' },
    IVCN1: { nm: 'IVCN (TC1)', ext: 1, def: 1, t1: '투입 (ON)', t0: '차단 (OFF)' }, IVCN2: { nm: 'IVCN (T1)', ext: 1, def: 1, t1: '투입 (ON)', t0: '차단 (OFF)' }, IVCN3: { nm: 'IVCN (TC2)', ext: 1, def: 1, t1: '투입 (ON)', t0: '차단 (OFF)' },
  },
  sc: {
    ok: { n: '정상 — SIV 3대가 각 Unit에 AC 440V 공급 (ESK 개방)' },
    f1: { n: '전부 Unit(TC1) SIV 중고장 → ESPS 취급 → 3호차 ESK 투입', go: [[1.5, 'flt:1:1'], [4.5, 'esps:x:1']] },
    f2: { n: '중간 Unit(T1) SIV 중고장 → ESPS · ESS ① → 3호차 ESK (전부 SIV가 공급)', go: [[1.5, 'flt:2:1'], [4.5, 'esps:x:1']] },
    f2b: { n: '중간 Unit SIV 중고장 · ESS ② 위치 → 6호차 ESK (후부 SIV가 공급)', st: { ESS2: '②' }, go: [[1.5, 'flt:2:1'], [4.5, 'esps:x:1']] },
    f3: { n: '후부 Unit(TC2) SIV 중고장 → ESPS 취급 → 6호차 ESK 투입', go: [[1.5, 'flt:3:1'], [4.5, 'esps:x:1']] },
    pan: { n: '2호차 Pan 하강 (완전부동) → EqRe로 SIV 계속 가동 → IVCN 직접 차단 → 연장급전', go: [[1.5, 'pdn:1:0'], [5, 'ivcn:1:0']] },
    essn: { n: '고장차 ESS가 자차(N) 위치 → 연장급전 안 됨', st: { ESS1: 'N' }, go: [[1.5, 'flt:1:1'], [4.5, 'esps:x:1']] },
    esks: { n: '3호차 ESKS가 ⑧ 위치 → 연장급전 안 됨', st: { ESKS1: '⑧' }, go: [[1.5, 'flt:1:1'], [4.5, 'esps:x:1']] },
  },
  init(s) { s.siv = {}; s.sivT = {}; U411.forEach(u => { s.siv['SIV' + u.k] = sivWant411(s, u); }); },
  settle(s) { let ch = false; U411.forEach(u => { const w = sivWant411(s, u); if (s.siv['SIV' + u.k] !== w) { s.siv['SIV' + u.k] = w; ch = true; } }); return ch; },
  act(s, e, how) {
    if (e.k !== 'siv') return false;
    if (how === 'down') { const on = !s.fault.has(e.id); if (on) s.fault.add(e.id); else s.fault.delete(e.id); logEv(s, `${U411[+e.id.slice(3) - 1].car} SIV ${on ? '중고장 → 정지 (SIVFR 여자)' : '고장 복귀 (RS)'}`); update(s); this.paint(s); }
    return true;
  },
  tick(s, dt) {
    let ch = false;
    U411.forEach(u => {
      const id = 'SIV' + u.k, w = sivWant411(s, u);
      if (!w) { s.sivT[id] = 0; if (s.siv[id]) { s.siv[id] = false; logEv(s, `${u.car} SIV 정지 → 그 Unit AC 440V 끊김`); ch = true; } return; }
      if (s.siv[id]) return;
      s.sivT[id] = (s.sivT[id] || 0) + dt;
      if (s.sivT[id] >= 2.5) { s.siv[id] = true; logEv(s, `${u.car} SIV 기동 → AC 440V 출력`); ch = true; }
    });
    if (ch) update(s);
    if (ch || Math.floor(s.T * 4) !== Math.floor((s.T - dt) * 4)) this.paint(s);
  },
  cmd(s, a, id, v) {
    const u = U411.find(x => String(x.k) === id);
    if (a === 'flt') { s.fault.add('SIV' + id); logEv(s, `${u.car} SIV 중고장 → SIVFR 여자 (Fault등 · 차측등)`); update(s); return true; }
    if (a === 'esps') {
      logEv(s, '운전실 ESPS 취급 → ESAR 여자');
      U411.forEach(x => { if (s.fault.has('SIV' + x.k) && s.R['IVCN' + x.k].on) { s.R['IVCN' + x.k].on = false; logEv(s, `고장차(${x.car}) SIVFR(a) → IVCN Trip 코일 → IVCN 자체 차단`); } });
      update(s); return true;
    }
    if (a === 'pdn') { s.st['Pan' + id] = false; logEv(s, `${id === '1' ? 2 : id === '2' ? 4 : 8}호차 Pan 하강 → 이웃 Unit DC 1,500V가 EqRe로 들어와 SIV는 계속 가동`); update(s); return true; }
    if (a === 'ivcn') { s.R['IVCN' + id].on = v === '1'; logEv(s, `${u.car} 배전반 IVCN ${v === '1' ? '투입' : '수동 차단'}`); update(s); return true; }
    return false;
  },
  build(M) {
    M.defc = COL['102'];
    // 전차선 · Pan · MCB
    M.deco += tx(800, 46, '전차선 전원 : AC 25kV (DC 1.5kV)', 'tiny', 'middle');
    M.csrc.push(nd(M, [40, 58]));
    bus(M, 'hv', 58, [40, 442, 735, 1296, 1560]);
    // 차량 (10량)
    const CAR = [['TC1', 0], ['M', 1], ['M′', 2], ['T', 3], ['M′', 4], ['T1', 5], ['T', 6], ['M', 7], ['M′', 8], ['TC2', 9]];
    CAR.forEach(([t, i]) => {
      const x = 96 + i * 141, un = i < 3 ? 1 : i < 6 ? 2 : 3;
      M.deco += `<rect data-unit="${un}" x="${x}" y="160" width="141" height="56" style="fill:#14181c;stroke:#5b636b;stroke-width:1.4"/>` + tx(x + 8, 178, t, 'tiny') + tx(x + 30, 206, String(i), 'lbl b', 'middle');
    });
    U411.forEach(u => {
      Cp(M, 'pan', 'Pan' + u.k, [u.pan, 58], [u.pan, 138], { ln: 'hv', lab: 'Pan', click: 1, dk: 'Pan', lp: [-34, -6, 'end'] });
      W(M, [u.pan, 138], [u.pan, 160], 'hv', [], { vt: 'dc1500', nm: 'Pan → MCB' });
      Cp(M, 'mc', u.mcb, [u.pan, 160], [u.pan, 200], { ln: 'hv', rel: u.mcb, click: u.mcb, lab: 'MCB', dk: 'MCB411', lp: [26, 5, 'start'] });
    });
    // 103선
    M.src.push(nd(M, [40, 240])); M.deco += `<circle cx="40" cy="240" r="5" style="fill:#0b0d0f;stroke:#c9d1d9;stroke-width:1.6"/><circle cx="1560" cy="240" r="5" style="fill:#0b0d0f;stroke:#c9d1d9;stroke-width:1.6"/>` + tx(820, 232, '103선', 'tiny', 'middle');
    bus(M, '102', 240, [40, 223, 925, 1388, 1560]);
    // AC 3상 440V (U401 · V401 · W401) — ESK 주 접점(3 · 6호차)으로 Unit 사이를 잇고 끊음
    const ACY = [372, 394, 416], PH = ['U401', 'V401', 'W401'];
    ACY.forEach((y, i) => {
      bus(M, 'ac', y, [60, U411[0].ac[i], 529]);
      Cp(M, 'mc', 'ESK1_' + i, [529, y], [551, y], Object.assign({ ln: 'ac', rel: 'ESK1', dk: 'ESKm' }, i === 0 ? { lab: 'ESK', lp: [0, -24, 'middle'] } : {}));
      bus(M, 'ac', y, [551, U411[1].ac[i], 984]);
      Cp(M, 'mc', 'ESK2_' + i, [984, y], [1006, y], Object.assign({ ln: 'ac', rel: 'ESK2', dk: 'ESKm' }, i === 0 ? { lab: 'ESK', lp: [0, -24, 'middle'] } : {}));
      bus(M, 'ac', y, [1006, U411[2].ac[i], 1540]);
      M.deco += `<circle cx="54" cy="${y}" r="5" style="fill:#0b0d0f;stroke:#c9d1d9;stroke-width:1.6"/><circle cx="1546" cy="${y}" r="5" style="fill:#0b0d0f;stroke:#c9d1d9;stroke-width:1.6"/>`;
      [330, 700, 1180].forEach(x => { M.deco += tx(x, y - 5, PH[i], 'tiny dim', 'middle'); });
    });
    M.deco += dashV(540, 384, 640) + dashV(995, 384, 640);
    // 각 Unit: SIV → AC 3상 → 부하 (화살표)
    U411.forEach(u => {
      const [sx, sy] = u.siv, r = 28;
      u.ac.forEach((x, i) => {
        const yt = ACY[i], ys = sy - 14 + i * 14;
        W(M, [x, yt], [x, ys], 'ac'); W(M, [x, ys], [x, 640], 'ac');
        Cp(M, 'ld', 'LD' + u.k + i, [x, 640], [x, 646], { ln: 'ac', dk: 'ACload' }); GN(M, [x, 646]);
        M.deco += `<path d="M${x - 6} 646 L${x} 660 L${x + 6} 646 Z" style="fill:${COL.ac}"/>`;
        const ex = x < sx ? sx - Math.sqrt(r * r - (ys - sy) ** 2) - 1 : sx + Math.sqrt(r * r - (ys - sy) ** 2) + 1;
        W(M, [x, ys], [Math.round(ex), ys], 'ac');
      });
      M.deco += tx(u.acc[0], 680, u.acc[1], 'tiny', 'middle');
      const acn = u.ac.map((x, i) => nd(M, [x, sy - 14 + i * 14]));
      const left = u.ac[0] < sx;
      if (u.k === 2) Cp(M, 'siv', 'SIV2', [sx, sy - r], [sx, sy + r - 2], { ln: 'hv', circ: r, acn, click: 1, dk: 'SIV411', at: sy });
      else Cp(M, 'siv', 'SIV' + u.k, left ? [sx + r, sy] : [sx - r, sy], left ? [sx - r + 2, sy] : [sx + r - 2, sy], { ln: 'hv', circ: r, acn, click: 1, dk: 'SIV411', at: sx });
    });
    // DC 1,500V (MCB → SIV) · EqRe
    W(M, [442, 200], [442, 438], 'hv', [], { vt: 'dc1500', nm: 'DC 1,500V (2호차 → TC1 SIV)' }); W(M, [442, 438], [251, 580], 'hv', [[442, 580]], { vt: 'dc1500', nm: 'DC 1,500V (2호차 → TC1 SIV)' });
    W(M, [735, 200], [735, 438], 'hv', [], { vt: 'dc1500', nm: 'DC 1,500V (4호차 → T1 SIV)' }); W(M, [735, 438], [735, 552], 'hv', [], { vt: 'dc1500', nm: 'DC 1,500V (4호차 → T1 SIV)' });
    W(M, [1296, 200], [1296, 438], 'hv', [], { vt: 'dc1500', nm: 'DC 1,500V (8호차 → TC2 SIV)' }); W(M, [1296, 438], [1372, 580], 'hv', [[1296, 580]], { vt: 'dc1500', nm: 'DC 1,500V (8호차 → TC2 SIV)' });
    M.deco += tx(330, 572, 'DC1500V', 'tiny', 'middle') + tx(1330, 600, 'DC1500V', 'tiny', 'middle');
    [[442, 570, 610, 735], [735, 1030, 1070, 1296]].forEach(([a, b1, b2, c]) => {
      W(M, [a, 438], [b1, 438], 'hv', [], { vt: 'dc1500', nm: 'EqRe 쪽 (DC 1,500V)' }); W(M, [b2, 438], [c, 438], 'hv', [], { vt: 'dc1500', nm: 'EqRe 쪽 (DC 1,500V)' });
      Cp(M, 'res', 'EqRe' + (a === 442 ? 1 : 2), [b1, 438], [b2, 438], { ln: 'hv', lab: 'EqRe', dk: 'EqRe', lp: [0, 30, 'middle'] });
    });
    // 연장급전 제어: 103선 → ESKN → IVCN(b) → ESS → 168선 → ESKS ⑩ → ESK 코일
    U411.forEach(u => {
      const x = u.ex, k = u.k;
      Cp(M, 'nfb', 'ESKN' + k, [x, 240], [x, 290], { ln: '102', lab: 'ESKN', click: 1, dk: 'ESKN', lp: [22, 5, 'start'] });
      Cp(M, 'c', 'IVCNb' + k, [x, 290], [x, 340], { ln: '102', rel: 'IVCN' + k, nc: 'b', click: 'IVCN' + k, lab: 'IVCN', dk: 'IVCNb', lp: [22, 5, 'start'] });
      W(M, [x, 340], [x, 452], '102', [], { vt: 'd100', nm: 'IVCN(b) → ESS (169c)' });
      const box = [x - 44, 444, 88, 54], o = { grp: 'ESS' + k, opts: ['①', 'N', '②'], def: k === 1 ? '②' : '①', glab: `${u.car} ESS`, ln: '104', dk: 'ESS' };
      Cp(M, 'ads', 'ESS' + k + 'a', [x, 452], [x - 30, 488], Object.assign({ pos: '①', tp: [-22, 4], click: 1, box, lab: 'ESS', lp: [40, -6, 'start'] }, o));
      Cp(M, 'ads', 'ESS' + k + 'n', [x, 452], [x, 492], Object.assign({ pos: 'N', tp: [-4, 20] }, o));
      Cp(M, 'ads', 'ESS' + k + 'b', [x, 452], [x + 30, 488], Object.assign({ pos: '②', tp: [8, 4] }, o));
    });
    // 168선 (ESS → T차 ESKS)
    const B = (a, b) => W(M, a, b, '104', [], { vt: 'd100', nm: '168선 (ESS → ESKS · ESK 코일)' });
    B([193, 488], [193, 520]); B([253, 488], [253, 520]); B([895, 488], [895, 520]);
    bus(M, '104', 520, [193, 253, 515, 895]);
    B([955, 488], [955, 520]); B([1358, 488], [1358, 520]); B([1418, 488], [1418, 520]);
    bus(M, '104', 520, [955, 1019, 1358, 1418]);
    [[1, 515], [2, 1019]].forEach(([k, x]) => {
      B([x, 520], [x, 546]);
      const box = [x - 18, 538, 62, 54], o = { grp: 'ESKS' + k, opts: ['⑩', '⑧'], def: '⑩', glab: `${k === 1 ? 3 : 6}호차 ESKS`, ln: '104', dk: 'ESKS' };
      Cp(M, 'ads', 'ESKS' + k + 't', [x, 546], [x, 584], Object.assign({ pos: '⑩', tp: [-26, 0], click: 1, box, lab: 'ESKS', lp: [30, 0, 'start'] }, o));
      Cp(M, 'ads', 'ESKS' + k + 'n', [x, 546], [x + 26, 570], Object.assign({ pos: '⑧', tp: [8, -4] }, o));
      Cp(M, 'coil', 'ESKc' + k, [x, 584], [x, 640], { ln: '104', rel: 'ESK' + k, lab: 'ESK', dk: 'ESKc', lp: [22, 5, 'start'] }); GND(M, [x, 640]);
    });
    M.E.forEach(e => { if (e.k === 'w' && !e.vt) e.vt = e.ln === 'hv' ? (M.N[e.a][1] === 58 ? 'cat' : 'dc1500') : e.ln === 'ac' ? 'ac440' : 'd100'; });
    M.deco += tx(307, 712, '3량 (전부 Unit · 0~2호차)', 'tiny', 'middle') + tx(730, 712, '3량 (중간 Unit · 3~5호차)', 'tiny', 'middle') + tx(1225, 712, '4량 (후부 Unit · 6~9호차)', 'tiny', 'middle');
  },
  paint(s) {
    const r = s.root; if (!r) return;
    r.querySelectorAll('[data-unit]').forEach(el => { const u = U411[+el.dataset.unit - 1], on = unitAC411(s, u); el.style.fill = on ? 'rgba(140,123,255,.16)' : 'rgba(255,90,90,.10)'; el.style.stroke = on ? '#8c7bff' : '#a04848'; });
  },
  meter(s) {
    const st = u => s.fault.has('SIV' + u.k) ? `<tspan style="fill:${RED}">고장</tspan>` : s.siv['SIV' + u.k] ? `<tspan style="fill:${GRN}">가동</tspan>` : '정지';
    const ac = u => unitAC411(s, u) ? `<tspan style="fill:#b6a8ff">AC 440V</tspan>` : `<tspan style="fill:${RED}">없음</tspan>`;
    return `SIV  TC1 ${st(U411[0])} · T1 ${st(U411[1])} · TC2 ${st(U411[2])}   |   ESK 3호차 ${s.R.ESK1.on ? `<tspan style="fill:${GRN}">투입</tspan>` : '개방'} · 6호차 ${s.R.ESK2.on ? `<tspan style="fill:${GRN}">투입</tspan>` : '개방'}   |   전원  전부 ${ac(U411[0])} · 중간 ${ac(U411[1])} · 후부 ${ac(U411[2])}`;
  },
  stTxt(s, e) {
    if (e.k === 'siv') { const k = +e.id.slice(3), u = U411[k - 1]; return s.fault.has(e.id) ? '<b class="r">중고장 — 정지 (SIVFR 여자)</b>' : s.siv[e.id] ? '<b class="g">가동</b> → AC 3상 440V' : (!s.st['Pan' + k] || !s.R[u.mcb].on ? 'DC 1,500V 없음 → 정지' : !s.R['IVCN' + k].on ? 'IVCN 차단 → 정지 (연장급전 받는 쪽)' : '기동 중…'); }
    if (e.k === 'ld') return s.cur.has(e) ? '<b class="g">AC 440V 공급 중</b> (CM · 냉난방 · 객실 AC등 등)' : '<b class="r">전원 없음</b>';
    return '';
  },
};

/* =========================================================
   그림 4-4 SIV 주 회로도 (고압보조 장치)
   ========================================================= */
// 기동 순서 (4.2.3.1): 115 · 114 · 701 확인 → HK 동작 → IVHB 투입 → FC 초기충전 → BT 점호 → 쵸퍼 → 인버터 (30° 위상차) → SIVK 투입
const SQ44 = [['hk', 1.0, 'HK 동작 (방전회로 차단)'], ['ivhb', 2.0, 'IVHB 투입 → RC를 거쳐 FC1 · FC2 초기충전 (2분압)'], ['bt', 4.0, 'BT(보조 Thyristor) 점호 → DC 1,500V 공급'], ['ch', 5.5, '쵸퍼 CH1 · CH2 (GTO) 교호 동작'], ['inv', 7.0, '인버터 2대 30° 위상차 운전 → TR1 · TR2 합성'], ['sivk', 9.0, 'AC 440V 60Hz 확보 → SIVK 투입 → 부하 공급']];
const LEG44 = [860, 990, 1120], TAPA = [300, 330, 360], TAPB = [500, 530, 560], ACY44 = [516, 530, 544];
const v44 = (s, k) => (s.Vn || {})[k] || 0;
const igOn = (th, i, sh) => (((th - sh - i * 120) % 360) + 360) % 360 < 180;   // 위 IGBT 180° ON (6상 구형파)
function sq44(th) { const S = a => (((th - a) % 360 + 360) % 360) < 180 ? 1 : -1; return (2 * S(0) - S(120) - S(240)) / 3; }
FIGS['s44'] = {
  title: '[그림 4-4] SIV 주 회로도', def: 'ok', batV: 100, hv: 1, sect: 'DC', view: [1900, 960], spd: 1.4,
  relays: {
    HK: { nm: 'HK (방전 접촉기)', t1: '동작 → 방전회로 열림', t0: '복귀 → 닫힘 (FC 방전)' }, IVHB: { nm: 'IVHB', t1: '투입', t0: '차단' }, SIVFR: { nm: 'SIVFR', t1: '여자 (중고장)', t0: '무여자' },
    SIVK: { nm: 'SIVK', ext: 1, t1: '투입', t0: '개방' }, SSK: { nm: 'SSK', ext: 1, hide: 1, t1: '투입', t0: '개방' },
    L1RR: { nm: 'L1RR', ext: 1, hide: 1, def: 1, t1: '여자 (직류 구간 L1 투입)', t0: '무여자' }, SIVSR: { nm: 'SIVSR', ext: 1, hide: 1, t1: '여자 (교류 구간 SIV 기동)', t0: '무여자' },
  },
  sc: {
    ok: { n: 'SIV 정상 운전 — AC 440V 60Hz · DC 100V (103선 충전)', run: 1 },
    start: { n: '기동 — Pan 상승 · MCB 투입 → 701선 DC 1,500V → 순서대로 기동', cat: 0, rel: { L1RR: 0 }, go: [[1.0, 'cat:x:1'], [2.0, 'rel:L1RR:1']] },
    stop: { n: '정지 제어 — IVCN 차단 (제어전원 차단)', run: 1, go: [[2.0, 'nfb:IVCN:0']] },
    warn: { n: '경고장 → 정지 → 3초 후 자동 재기동 (60초 감시)', run: 1, go: [[2.0, 'warn:x:1']] },
    warn2: { n: '경고장 → 재기동 후 60초 안에 재고장 → 중고장 (SIVFR)', run: 1, go: [[2.0, 'warn:x:1'], [17, 'warn:x:1']] },
    heavy: { n: '중고장 (AC 출력회로 단락 ASOC 등) → SIVFR → RESET SW로 복귀', run: 1, go: [[2.0, 'heavy:x:1']] },
    ivf: { n: 'IVF 용손 (중고장 · 리셋 불가) → 연장급전 대상', run: 1, go: [[2.0, 'ivf:x:1']] },
    ext: { n: '외부전원 공급 (SSS) — SIV 구동 없이 AC 440V 공급', cat: 0, ext: 1, rel: { SSK: 1 } },
  },
  init(s) {
    s.q = {}; s.qT = 0; s.fr = false; s.frHard = false; s.wt = 0; s.watch = 0; s.ext = !!s.sc.ext; s.ph = 0; s.rs = false;
    if (s.sc.run) { SQ44.forEach(([k]) => { s.q[k] = true; }); s.qT = 10; s.R.SIVK.on = true; }
    s.rf = !!s.sc.run || s.ext;
  },
  settle(s) { const rf = v44(s, '1462,400') > 30; if (rf !== s.rf) { s.rf = rf; return true; } return false; },
  tick(s, dt) {
    let ch = false;
    const c115 = v44(s, '1420,760') > 50, c114 = v44(s, '1420,800') > 50, c701 = v44(s, '170,230') > 50;
    if (s.wt > 0) { s.wt -= dt; if (s.wt <= 0) { s.wt = 0; s.watch = 60; logEv(s, '3초 지남 → 자동 Reset 신호로 재기동 (60초 감시 시작)'); } }
    if (s.watch > 0) s.watch = Math.max(0, s.watch - dt);
    const ok = c115 && c114 && c701 && !s.fr && !(s.wt > 0);
    if (!ok) {
      if (SQ44.some(([k]) => s.q[k])) {
        SQ44.forEach(([k]) => { s.q[k] = false; }); s.qT = 0; s.R.SIVK.on = false;
        logEv(s, `SIV 정지 (${!c701 ? '701선 DC 1,500V 없음' : !c115 ? '115선 없음 — IVCN 차단' : !c114 ? '114b선 기동명령 없음' : s.fr ? '중고장' : '경고장'}) → IVHB 차단 · HK 닫힘 (FC 방전)`); ch = true;
      }
    } else {
      s.qT += dt;
      SQ44.forEach(([k, t, m]) => { if (!s.q[k] && s.qT >= t) { s.q[k] = true; logEv(s, m); ch = true; if (k === 'sivk') s.R.SIVK.on = true; } });
    }
    // RESET SW (6선)
    const rs = v44(s, '1420,840') > 50;
    if (rs && !s.rs) { if (s.fr && !s.frHard) { s.fr = false; s.watch = 0; logEv(s, 'RESET SW 취급 → 중고장 복귀 · SIVFR 무여자 → 재기동'); ch = true; } else if (s.frHard) logEv(s, 'IVF 용손은 Reset으로 복귀 안 됨 → 연장급전 취급'); }
    s.rs = rs;
    const rf = v44(s, '1462,400') > 30; if (rf !== s.rf) { s.rf = rf; ch = true; }
    if (ch) update(s);
    if (ch || Math.floor(s.T * 4) !== Math.floor((s.T - dt) * 4)) this.paint(s);
  },
  // IGBT 스위칭은 실제 60Hz라 너무 빨라서 따로 느리게 (아래 'IGBT 속도' 버튼)
  rt(s, dtR, S) {
    const v = S.ckigbt || '0.1', f = v === 'real' ? 60 : +v || 0;
    if (s.q.inv && f) s.ph = (s.ph + 360 * f * dtR) % 360;
    this.igbt(s);
  },
  cmd(s, a, id, v) {
    if (a === 'warn') {
      if (s.watch > 0) { s.fr = true; logEv(s, '감시 60초 안에 재고장 → 중고장 · SIVFR 여자 (Fault등 · 차측등) · 자동 Reset Locking'); }
      else { s.wt = 3; logEv(s, '경고장 (쵸퍼 과전압 CHOVD 등) → IVHB 차단 · SIV 정지 (모니터 표시 없음)'); }
      this.tick(s, 0.0001); return true;
    }
    if (a === 'heavy') { s.fr = true; logEv(s, '중고장 (AC 출력회로 단락 ASOC) → SIVFR 여자 → Fault등 · 차측등 · "SIV 고장"'); this.tick(s, 0.0001); return true; }
    if (a === 'ivf') { s.fault.add('IVF'); s.fr = true; s.frHard = true; logEv(s, 'IVF 용손 → 701선 DC 1,500V 끊김 · 중고장 (SIVFR 여자)'); update(s); this.tick(s, 0.0001); return true; }
    return false;
  },
  build(M) {
    M.defc = COL['102'];
    const box = (x, y, w, h, t, st = 'fill:#121518;stroke:#8a939b') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" style="${st};stroke-width:1.6"/>` + t.split('|').map((l, i, a) => tx(x + w / 2, y + h / 2 + 6 + (i - (a.length - 1) / 2) * 20, l, 'tiny', 'middle')).join('');
    // 구역 표시
    [['입력부', 150, 330], ['쵸퍼부', 500, 260], ['인버터부', 800, 380], ['출력부', 1200, 200], ['충전장치', 1410, 190]].forEach(([t, x, w]) => { M.deco += `<rect x="${x}" y="40" width="${w}" height="40" style="fill:none;stroke:#6b6a3a;stroke-width:1.2;stroke-dasharray:3 4"/>` + tx(x + w / 2, 67, t, 'tiny', 'middle'); });
    // ── 입력부: 701 → IVF → IVS → 703 → IVHB → FL → BT(RC) ──
    M.csrc.push(nd(M, [110, 96])); M.deco += tx(122, 104, '701', 'tiny');
    Cp(M, 'fuse', 'IVF', [110, 96], [110, 136], { ln: 'hv', lab: 'IVF', dk: 'IVF', lp: [20, 5, 'start'] });
    W(M, [110, 136], [110, 150], 'hv'); W(M, [110, 150], [170, 150], 'hv');
    Cp(M, 'sw', 'IVS', [170, 150], [170, 230], { ln: 'hv', lab: 'IVS', click: 1, dk: 'IVS', lp: [20, 5, 'start'] });
    M.deco += tx(150, 250, '703', 'tiny', 'end');
    W(M, [170, 230], [214, 230], 'hv');
    Cp(M, 'mc', 'IVHBm', [214, 230], [236, 230], { ln: 'hv', rel: 'IVHB', lab: 'IVHB', dk: 'IVHB', lp: [0, 34, 'middle'] });
    W(M, [236, 230], [255, 230], 'hv');
    Cp(M, 'ind', 'FL', [255, 230], [315, 230], { ln: 'hv', lab: 'FL', dk: 'FL', lp: [0, -28, 'middle'] });
    W(M, [315, 230], [340, 230], 'hv');
    Cp(M, 'thy', 'BT', [340, 230], [390, 230], { ln: 'hv', lab: 'BT', dk: 'BT', lp: [0, 30, 'middle'], fn: s => !!s.q.bt });
    W(M, [340, 230], [340, 190], 'hv'); Cp(M, 'res', 'RC', [340, 190], [390, 190], { ln: 'hv', lab: 'RC', dk: 'RC', lp: [0, -16, 'middle'] }); W(M, [390, 190], [390, 230], 'hv');
    W(M, [390, 230], [440, 230], 'hv');
    // HV (전차선 전압계) · HGS
    W(M, [110, 150], [110, 300], 'hv');
    Cp(M, 'res', 'HVR', [110, 300], [110, 350], { ln: 'hv', dk: 'HVR' });
    W(M, [110, 350], [110, 400], 'hv');
    Cp(M, 'vm', 'HV', [110, 400], [110, 460], { ln: 'hv', lab: 'HV', dk: 'HV', lp: [-28, 5, 'end'] });
    W(M, [110, 460], [110, 640], 'hv');
    Cp(M, 'sw', 'HGS', [110, 640], [110, 700], { ln: 'g', lab: 'HGS', dk: 'HGS', lp: [20, 5, 'start'] }); GND(M, [110, 700]);
    // ── 쵸퍼부: FC1 · FC2 · HK · CH1 · CH2 · 환류 다이오드 · SL · FC3 · FC4 · CMD ──
    W(M, [440, 230], [470, 230], 'hv');
    W(M, [470, 230], [470, 270], 'hv'); W(M, [470, 270], [470, 300], 'hv');
    Cp(M, 'cap', 'FC1', [470, 300], [470, 360], { ln: 'hv', lab: 'FC1', dk: 'FC', lp: [-18, 5, 'end'] });
    W(M, [470, 360], [470, 435], 'o', [], { nm: '712 (FC 중간점)' });
    W(M, [470, 435], [470, 500], 'o', [], { nm: '712 (FC 중간점)' });
    Cp(M, 'cap', 'FC2', [470, 500], [470, 560], { ln: 'hv', lab: 'FC2', dk: 'FC', lp: [-18, 5, 'end'] });
    W(M, [470, 560], [470, 640], 'g');
    W(M, [470, 270], [400, 400], 'hv', [[400, 270]]);
    Cp(M, 'mc', 'HKm', [400, 400], [400, 440], { ln: 'hv', rel: 'HK', nc: 'b', lab: 'HK', dk: 'HK', lp: [-22, 5, 'end'] });
    W(M, [400, 440], [400, 640], 'g');
    W(M, [470, 230], [520, 230], 'hv');
    Cp(M, 'thy', 'CH1', [520, 230], [580, 230], { ln: 'hv', lab: 'CH1', dk: 'CH', lp: [0, 30, 'middle'], fn: s => !!s.q.ch });
    M.deco += `<path d="M520 230 V196 H580 V230" style="fill:none;stroke:#5b636b;stroke-width:1.6"/><path d="M556 188 L544 196 L556 204 Z M543 188 V204" style="fill:#5b636b;stroke:#5b636b;stroke-width:1.4"/>`;
    W(M, [580, 230], [620, 230], 'o'); W(M, [620, 230], [640, 230], 'o');
    Cp(M, 'ind', 'SL', [640, 230], [700, 230], { ln: 'o', lab: 'SL', dk: 'SL', lp: [0, -28, 'middle'] });
    W(M, [700, 230], [740, 230], 'o', [], { nm: '711' }); M.deco += tx(712, 218, '711', 'tiny');
    // 환류 다이오드 (712 → 711 쪽, 713 → 712)
    W(M, [620, 435], [620, 380], 'o'); Cp(M, 'd', 'Dp', [620, 380], [620, 290], { ln: 'o', dk: 'Dfw' }); W(M, [620, 290], [620, 230], 'o');
    W(M, [620, 640], [620, 580], 'g'); Cp(M, 'd', 'Dn', [620, 580], [620, 490], { ln: 'o', dk: 'Dfw' }); W(M, [620, 490], [620, 435], 'o');
    W(M, [470, 435], [620, 435], 'o', [], { nm: '712 (FC 중간점)' });
    W(M, [620, 435], [650, 435], 'o', [], { nm: '712' }); Cp(M, 'res', 'CMD', [650, 435], [700, 435], { ln: 'o', lab: 'CMD', dk: 'CMD', lp: [0, -16, 'middle'] }); W(M, [700, 435], [740, 435], 'o', [], { nm: '712' });
    M.deco += tx(712, 456, '712', 'tiny');
    W(M, [740, 230], [740, 300], 'o'); Cp(M, 'cap', 'FC3', [740, 300], [740, 360], { ln: 'o', lab: 'FC3', dk: 'FC', lp: [-18, 5, 'end'] }); W(M, [740, 360], [740, 435], 'o');
    W(M, [740, 435], [740, 500], 'o'); Cp(M, 'cap', 'FC4', [740, 500], [740, 560], { ln: 'o', lab: 'FC4', dk: 'FC', lp: [-18, 5, 'end'] }); W(M, [740, 560], [740, 640], 'g');
    // 아래 모선 (713) · CH2
    W(M, [110, 640], [400, 640], 'g', [], { nm: '귀선 (713 쪽)' }); W(M, [400, 640], [470, 640], 'g', [], { nm: '귀선 (713 쪽)' }); W(M, [470, 640], [510, 640], 'g', [], { nm: '귀선 (713 쪽)' });
    Cp(M, 'thy', 'CH2', [570, 640], [510, 640], { ln: 'g', lab: 'CH2', dk: 'CH', lp: [0, -22, 'middle'], fn: s => !!s.q.ch });
    W(M, [570, 640], [620, 640], 'g', [], { nm: '713' }); W(M, [620, 640], [740, 640], 'g', [], { nm: '713' }); M.deco += tx(700, 660, '713', 'tiny');
    // ── 인버터부: 12상 (6상 인버터 2대, 30° 위상차) ──
    const P = [740, ...LEG44];
    for (let i = 0; i < 3; i++) { W(M, [P[i], 230], [P[i + 1], 230], 'o', [], { nm: '711' }); W(M, [P[i], 435], [P[i + 1], 435], 'o', [], { nm: '712' }); W(M, [P[i], 640], [P[i + 1], 640], 'g', [], { nm: '713' }); }
    LEG44.forEach((x, i) => {
      Cp(M, 'ld', 'LA' + i, [x, 230], [x, 435], { ln: 'o', dk: 'IGBT', hw: 2, fn: s => !!s.q.inv });
      Cp(M, 'ld', 'LB' + i, [x, 435], [x, 640], { ln: 'o', dk: 'IGBT', hw: 2, fn: s => !!s.q.inv });
      W(M, [x, TAPA[i]], [1241, TAPA[i]], 'r', [], { nm: `인버터 1 ${'UVW'[i]}상 → TR1`, vt: 'ac220', fix: { [`${x},${TAPA[i]}`]: 100 }, on: s => !!s.q.inv });
      W(M, [x, TAPB[i]], [1241, TAPB[i]], 'r', [], { nm: `인버터 2 ${'UVW'[i]}상 → TR2`, vt: 'ac220', fix: { [`${x},${TAPB[i]}`]: 100 }, on: s => !!s.q.inv });
    });
    // IGBT 기호 (위 U · V · W, 아래 X · Y · Z) — 켜진 IGBT는 초록
    const ig = (id, x, y, lb) => `<g data-ig="${id}"><line x1="${x - 12}" y1="${y - 14}" x2="${x - 12}" y2="${y + 14}" style="stroke-width:3"/><path d="M${x - 8} ${y - 8} L${x} ${y - 16} M${x - 8} ${y + 8} L${x} ${y + 16}" style="fill:none;stroke-width:2.2"/><line x1="${x - 8}" y1="${y - 16}" x2="${x - 8}" y2="${y + 16}" style="stroke-width:2.4"/><path d="M${x - 30} ${y + 2} H${x - 16}" style="stroke-width:2"/><path data-gt="1" d="M${x - 22} ${y - 3} L${x - 16} ${y + 2} L${x - 22} ${y + 7} Z"/><circle data-glow="1" cx="${x - 4}" cy="${y}" r="20" style="fill:none;stroke-width:5;opacity:0"/></g>` + tx(x - 36, y - 12, lb, 'tiny', 'end');
    LEG44.forEach((x, i) => {
      const u = 'UVW'[i], l = 'XYZ'[i];
      M.top += ig('A' + i + 'u', x, 262, u) + ig('A' + i + 'l', x, 400, l) + ig('B' + i + 'u', x, 470, u) + ig('B' + i + 'l', x, 606, l);
      [262, 400, 470, 606].forEach(y => { M.deco += `<path data-gl="${y < 435 ? 'A' : 'B'}${i}${y === 262 || y === 470 ? 'u' : 'l'}" d="M${x - 30} ${y + 2} H${x - 56} V720" style="fill:none;stroke:#2f5d3c;stroke-width:1.2;stroke-dasharray:3 3"/>`; });
    });
    M.deco += tx(800, 120, '인버터 1 (6상) → TR1', 'tiny dim') + tx(800, 700, '인버터 2 (6상, 30° 늦게) → TR2', 'tiny dim');
    // ── 출력부: TR1 · TR2 (300/220) 합성 → AC 440V 60Hz → ACC · SIVK ──
    const trc = (x, y, id) => `<g data-tr="${id}"><circle cx="${x - 10}" cy="${y}" r="26" style="fill:none;stroke-width:2"/><circle cx="${x + 10}" cy="${y}" r="26" style="fill:none;stroke-width:2"/></g>`;
    M.deco += trc(1268, 330, 1) + trc(1268, 530, 2) + tx(1238, 290, 'TR1 300/220', 'tiny', 'end') + tx(1238, 590, 'TR2 300/220', 'tiny', 'end');
    M.deco += `<g data-trs="1">${[1260, 1270, 1280].map(x => `<line x1="${x}" y1="356" x2="${x}" y2="504" style="stroke-width:2"/>`).join('')}</g>` + tx(1280, 580, 'N', 'tiny');
    ACY44.forEach((y, i) => {
      W(M, [1296, y], [1340, y], 'ac', [], { fix: { [`1296,${y}`]: 440 }, on: s => !!s.q.inv });
      W(M, [1340, y], [1380, y], 'ac');
      Cp(M, 'mc', 'SIVK' + i, [1380, y - 0], [1402, y], Object.assign({ ln: 'ac', rel: 'SIVK', dk: 'SIVK' }, i === 0 ? { lab: 'SIVK', lp: [0, -26, 'middle'] } : {}));
      const tp = [1426, 1462, 1498][i];
      W(M, [1402, y], [tp, y], 'ac'); W(M, [tp, y], [1560, y], 'ac');
      Cp(M, 'ld', 'AL' + i, [1560, y], [1566, y], { ln: 'ac', dk: 'ACload' }); GN(M, [1566, y]);
      M.deco += `<path d="M1566 ${y - 5} L1580 ${y} L1566 ${y + 5} Z" style="fill:${COL.ac}"/>`;
      // BCT → RF (충전장치)
      W(M, [tp, y], [tp, 470], 'ac'); W(M, [tp, 470], [tp, 400], 'ac', [], { nm: 'BCT (AC 440V → AC 76V)', vt: 'ac76' });
      // SSK · SSCN · SSS (외부전원)
      W(M, [tp, y], [tp, 590], 'ac');
      Cp(M, 'mc', 'SSK' + i, [tp, 590], [tp, 616], Object.assign({ ln: 'ac', rel: 'SSK', click: 'SSK', dk: 'SSK' }, i === 2 ? { lab: 'SSK', lp: [20, 5, 'start'] } : {}));
      W(M, [tp, 616], [tp, 630], 'ac');
      Cp(M, 'nfb', 'SSCN' + i, [tp, 630], [tp, 676], Object.assign({ ln: 'ac', click: 1, dk: 'SSCN' }, i === 2 ? { lab: 'SSCN', lp: [20, 5, 'start'] } : {}));
      W(M, [tp, 676], [tp, 694], 'ac', [], { vt: 'ext', nm: 'SSS (외부전원 공급)', fix: { [`${tp},694`]: 440 }, on: s => !!s.ext });
    });
    M.deco += tx(1584, 534, 'AC440V60Hz', 'tiny');
    M.deco += `<g>${[1340].map(x => ACY44.map(y => `<circle cx="${x}" cy="${y}" r="3" style="fill:#c9d1d9"/>`).join('')).join('')}<path d="M1340 516 V600 M1330 600 H1350 M1330 606 H1350 M1340 606 V620" style="fill:none;stroke:#8a939b;stroke-width:1.6"/></g>` + tx(1352, 630, 'ACC', 'tiny');
    M.deco += ` <rect x="1410" y="694" width="104" height="22" rx="3" style="fill:#121518;stroke:#8a939b;stroke-width:1.4"/>` + tx(1520, 712, 'SSS (외부전원공급)', 'tiny');
    M.deco += ` <ellipse data-bct="1" cx="1462" cy="440" rx="52" ry="12" style="fill:none;stroke-width:2"/>` + tx(1520, 444, 'BCT', 'tiny');
    M.deco += box(1408, 350, 108, 50, '▶| RF', 'fill:#121518;stroke:#8a939b');
    W(M, [1462, 350], [1462, 330], 'r', [], { vt: 'd100', nm: 'RF 출력 (DC 100V)', fix: { '1462,350': 100 }, on: s => !!s.rf });
    Cp(M, 'nfb', 'BCN', [1462, 330], [1462, 260], { ln: 'r', lab: 'BCN', click: 1, dk: 'BCN', lp: [20, 5, 'start'] });
    W(M, [1462, 260], [1462, 210], 'r', [], { vt: 'd100', nm: 'BCN → 103선' });
    // ── 103선 · IVCN(115선) · AMCN · L1RR(a) ∥ SIVSR(a) (114b선) · RESET SW (6선) ──
    M.src.push(nd(M, [1400, 210]));
    bus(M, '102', 210, [1400, 1462, 1600, 1720, 1760]);
    M.deco += tx(1400, 198, '103선', 'tiny') + tx(1500, 198, 'TC(T1)', 'tiny') + tx(1740, 198, 'M′', 'tiny') + dashV(1660, 180, 260) + dashV(1660, 770, 830);
    Cp(M, 'nfb', 'IVCN', [1600, 210], [1600, 270], { ln: '102', lab: 'IVCN', click: 1, dk: 'IVCN44', lp: [20, 5, 'start'] });
    W(M, [1600, 270], [1420, 760], '102', [[1600, 760]], { vt: 'd100', nm: '115선 (IVCN → SIV 제어장치)' });
    Cp(M, 'ld', 'CI115', [1420, 760], [1410, 760], { ln: '102', dk: 'CI' }); GN(M, [1410, 760]); M.deco += tx(1430, 752, '115', 'tiny');
    Cp(M, 'nfb', 'AMCN', [1720, 210], [1720, 270], { ln: '102', lab: 'AMCN', click: 1, dk: 'AMCN', lp: [20, 5, 'start'] });
    W(M, [1720, 270], [1720, 300], '102'); W(M, [1720, 300], [1690, 320], '102', [[1690, 300]]); W(M, [1720, 300], [1750, 320], '102', [[1750, 300]]);
    Cp(M, 'c', 'SIVSRa', [1690, 320], [1690, 380], { ln: '102', rel: 'SIVSR', nc: 'a', click: 'SIVSR', lab: 'SIVSR', dk: 'SIVSR', lp: [-18, 5, 'end'] });
    Cp(M, 'c', 'L1RRa', [1750, 320], [1750, 380], { ln: '102', rel: 'L1RR', nc: 'a', click: 'L1RR', lab: 'L1RR', dk: 'L1RR', lp: [18, 5, 'start'] });
    W(M, [1690, 380], [1720, 400], '102', [[1690, 400]]); W(M, [1750, 380], [1720, 400], '102', [[1750, 400]]);
    W(M, [1720, 400], [1420, 800], '102', [[1720, 800]], { vt: 'd100', nm: '114b선 (SIV 기동명령)' });
    Cp(M, 'ld', 'CI114', [1420, 800], [1410, 800], { ln: '102', dk: 'CI' }); GN(M, [1410, 800]); M.deco += tx(1430, 792, '114', 'tiny');
    W(M, [1760, 210], [1760, 840], '102', [], { vt: 'd100', nm: '2선' }); M.deco += tx(1768, 836, '2', 'tiny');
    W(M, [1760, 840], [1620, 840], '102', [], { vt: 'd100', nm: '2선' });
    Cp(M, 'pb', 'RS44', [1620, 840], [1560, 840], { ln: '102', lab: 'RESET SW', click: 1, dk: 'RS44', lp: [0, 34, 'middle'] });
    W(M, [1560, 840], [1420, 840], '102', [], { vt: 'd100', nm: '6선 (RESET)' });
    Cp(M, 'ld', 'CI6', [1420, 840], [1410, 840], { ln: '102', dk: 'CI' }); GN(M, [1410, 840]); M.deco += tx(1430, 832, '6', 'tiny');
    // ── SIV 제어장치 ──
    M.deco += `<rect x="380" y="730" width="1040" height="200" style="fill:rgba(255,90,90,.04);stroke:#c0392b;stroke-width:2.4"/>` + tx(1240, 752, 'SIV 제어장치', 'lbl b', 'middle');
    M.deco += box(460, 770, 170, 40, 'CH출력전압검출', 'fill:#2a2118;stroke:#e8a55a') + box(460, 840, 170, 40, 'GATE회로', 'fill:#173a2c;stroke:#5fd38d');
    M.deco += `<path d="M720 790 L800 830 L720 870 Z M900 790 L980 830 L900 870 Z" style="fill:#2f3520;stroke:#a8b26b;stroke-width:1.6"/>` + tx(760, 780, '전압Control', 'tiny', 'middle') + tx(940, 780, 'V/F Control', 'tiny', 'middle') + tx(760, 900, '정전압기준', 'tiny', 'middle') + tx(940, 900, '정전압기준', 'tiny', 'middle');
    M.deco += box(1050, 800, 150, 46, '출력전압검출', 'fill:#2a2118;stroke:#e8a55a');
    M.deco += `<path data-gch="1" d="M630 860 H500 V720 M500 720 V236 M630 860 H560 V646" style="fill:none;stroke:#5aa9ff;stroke-width:1.2;stroke-dasharray:4 3"/>`;
    M.deco += `<text id="cksq44" x="1410" y="920" class="tiny" text-anchor="end"></text>`;
    // 제어장치 → HK · IVHB · SIVFR 코일
    [['HK', 'HKc', 150, 760, s => !!s.q.hk], ['IVHB', 'IVHBc', 230, 790, s => !!s.q.ivhb], ['SIVFR', 'SIVFRc', 310, 820, s => !!s.fr]].forEach(([rel, id, x, y, on]) => {
      W(M, [380, y], [x, y], '102', [], { vt: 'd100', nm: `제어장치 → ${rel} 코일`, fix: { [`380,${y}`]: 100 }, on });
      W(M, [x, y], [x, 840], '102');
      Cp(M, 'coil', id, [x, 840], [x, 900], { ln: '102', rel, lab: rel, dk: rel === 'SIVFR' ? 'SIVFR' : rel + 'c', lp: [18, 5, 'start'] }); GND(M, [x, 900]);
    });
    // IGBT 파형 (느리게 보기)
    M.deco += `<rect x="1620" y="14" width="270" height="170" rx="6" style="fill:#0d1013;stroke:#5b636b;stroke-width:1.4"/>` + tx(1630, 34, 'IGBT 출력 (U상)', 'tiny');
    const pth = (fn, y0, a) => { let d = ''; for (let t = 0; t <= 360; t += 2) d += (t ? 'L' : 'M') + (1636 + t * 210 / 360).toFixed(1) + ' ' + (y0 - fn(t) * a).toFixed(1) + ' '; return d; };
    M.deco += `<path d="${pth(t => igOn(t, 0, 0) ? 1 : -1, 70, 12)}" style="fill:none;stroke:#5fd38d;stroke-width:1.6"/>` + tx(1884, 74, '1', 'tiny', 'end');
    M.deco += `<path d="${pth(t => igOn(t, 0, 30) ? 1 : -1, 108, 12)}" style="fill:none;stroke:#5aa9ff;stroke-width:1.6"/>` + tx(1884, 112, '2', 'tiny', 'end');
    M.deco += `<path d="${pth(t => Math.sin(t * Math.PI / 180 - Math.PI / 12), 152, 18)}" style="fill:none;stroke:#3b4249;stroke-width:1"/><path d="${pth(t => (sq44(t) + sq44(t - 30)) / 2.6, 152, 18)}" style="fill:none;stroke:#b6a8ff;stroke-width:1.8"/>` + tx(1886, 176, '합성', 'tiny', 'end');
    M.deco += `<line id="ckcur44" x1="1636" y1="46" x2="1636" y2="176" style="stroke:#ffcf5a;stroke-width:1.6"/><text id="ckph44" x="1884" y="34" class="tiny" text-anchor="end" style="fill:#ffcf5a"></text>`;
    // 선 종류 → 전압 글자
    M.E.forEach(e => { if (e.k === 'w' && !e.vt) e.vt = e.ln === 'hv' ? 'dc1500' : e.ln === 'o' ? 'chop' : e.ln === 'g' ? 'g' : e.ln === 'r' ? 'ac220' : e.ln === 'ac' ? 'ac440' : 'd100'; });
  },
  igbt(s) {
    const r = s.root; if (!r) return;
    const run = !!s.q.inv, th = s.ph;
    r.querySelectorAll('[data-ig]').forEach(g => {
      const id = g.dataset.ig, br = id[0], i = +id[1], up = id[2] === 'u', on = run && (igOn(th, i, br === 'B' ? 30 : 0) === up);
      const c = on ? '#5fd38d' : '#6b747c';
      g.querySelectorAll('line,path').forEach(p => { p.style.stroke = c; }); const gt = g.querySelector('[data-gt]'); gt.style.fill = on ? '#5fd38d' : '#3b4249'; gt.style.stroke = 'none';
      g.querySelector('[data-glow]').style.stroke = c; g.querySelector('[data-glow]').style.opacity = on ? '.35' : '0';
      const gl = r.querySelector(`[data-gl="${id}"]`); if (gl) gl.style.stroke = on ? '#5fd38d' : '#2f5d3c';
    });
    const cur = r.querySelector('#ckcur44'); if (cur) { const x = 1636 + th * 210 / 360; cur.setAttribute('x1', x.toFixed(1)); cur.setAttribute('x2', x.toFixed(1)); cur.style.opacity = run ? 1 : 0.25; }
    const ph = r.querySelector('#ckph44'); if (ph) ph.textContent = run ? `θ = ${th.toFixed(0)}°` : '인버터 정지';
  },
  paint(s) {
    const r = s.root; if (!r) return;
    const inv = !!s.q.inv;
    r.querySelectorAll('[data-tr] circle').forEach(c => { c.style.stroke = inv ? '#b6a8ff' : '#6b747c'; });
    r.querySelectorAll('[data-trs] line').forEach(c => { c.style.stroke = inv ? COL.ac : '#3b4249'; });
    const b = r.querySelector('[data-bct]'); if (b) b.style.stroke = s.rf ? COL.ac : '#6b747c';
    const g = r.querySelector('[data-gch]'); if (g) g.style.stroke = s.q.ch ? '#5aa9ff' : '#2b3b4f';
    const t = r.querySelector('#cksq44');
    if (t) {
      const n = SQ44.filter(([k]) => s.q[k]).length;
      t.innerHTML = s.fr ? `<tspan style="fill:${RED}">중고장 — SIVFR 여자 · 자동 Reset Locking${s.frHard ? ' (IVF 용손: Reset 불가)' : ' → RESET SW로 복귀'}</tspan>`
        : s.wt > 0 ? `<tspan style="fill:#ff9f43">경고장 — ${s.wt.toFixed(1)}초 뒤 자동 재기동</tspan>`
        : n === SQ44.length ? `<tspan style="fill:${GRN}">정상 운전</tspan>${s.watch > 0 ? ` · 감시 ${s.watch.toFixed(0)}초 남음` : ''}`
        : n ? `기동 중 ${n}/${SQ44.length} — ${SQ44[n - 1][2]}` : '정지';
    }
    this.igbt(s);
  },
  meter(s) {
    const n = SQ44.filter(([k]) => s.q[k]).length, o = (b, t) => b ? `<tspan style="fill:${GRN}">${t}</tspan>` : t;
    return `기동 순서  ${SQ44.map(([k], i) => o(s.q[k], ['HK', 'IVHB', 'BT', '쵸퍼', '인버터', 'SIVK'][i])).join(' → ')}   |   115 ${o(v44(s, '1420,760') > 50, '●')} · 114 ${o(v44(s, '1420,800') > 50, '●')} · 701 ${o(v44(s, '170,230') > 50, '●')}   |   103선 충전 ${o(s.rf && s.st.BCN, 'DC 100V')}${n ? '' : ''}`;
  },
  stTxt(s, e) {
    if (e.k === 'thy') return s.fault.has(e.id) ? '<b class="r">고장</b>' : e.fn(s) ? '<b class="g">게이트 점호 → 도통 (ON)</b>' : '게이트 신호 없음 (OFF)';
    if (e.id === 'HGS') return '닫힘 (교재 본문에 설명이 없어 그림대로 표시만)';
    if (e.k === 'ld' && /^L[AB]/.test(e.id)) return s.q.inv ? '<b class="g">IGBT 스위칭 중</b> (아래 "IGBT 속도"로 느리게)' : '정지';
    if (e.k === 'ld' && /^CI/.test(e.id)) return s.cur.has(e) ? '<b class="g">입력 있음</b>' : '입력 없음';
    if (e.k === 'ld' && /^AL/.test(e.id)) return s.cur.has(e) ? '<b class="g">AC 440V 공급 중</b> (CM · MT 냉각 · C/I 송풍기 · 냉난방 · 객실 AC등)' : '<b class="r">전원 없음</b>';
    return '';
  },
};

/* =========================================================
   기호 (교재 2장 기준)
   ========================================================= */
function symbol(s, e) {
  const [cx, cy] = e.c, vert = e.ax === 'v';
  const P = (u, v) => vert ? [cx - v, cy + u] : [cx + u, cy + v];
  const f = n => +n.toFixed(1);
  const L = (u1, v1, u2, v2, c, w = 2, x = '') => { const a = P(u1, v1), b = P(u2, v2); return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" style="stroke:${c};stroke-width:${w}${x}"/>`; };
  const Cc = (u, v, r, c, fill = '#0b0d0f', w = 1.8) => { const a = P(u, v); return `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${r}" style="fill:${fill};stroke:${c};stroke-width:${w}"/>`; };
  const Pd = (cmds, c, w = 2, fill = 'none') => `<path d="${cmds.map(x => x[0] + x.slice(1).reduce((s, n, i, arr) => i % 2 ? s : s + ' ' + P(n, arr[i + 1]).map(f).join(' '), '')).join(' ')}" style="fill:${fill};stroke:${c};stroke-width:${w};stroke-linejoin:round"/>`;
  const on = conducts(s, e), lit = s.lit.has(e), cur = s.cur.has(e), col = e.col;
  const term = lit && on ? col : INK;
  let h = '';
  switch (e.k) {
    case 'c': {
      const a = e.nc === 'a', v = a ? (on ? -7.6 : -13) : (on ? 7.6 : 13);
      h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term) + L(-19, v, 19, v, on && lit ? col : INK, 4);
      break;
    }
    case 'nfb': {
      const ok = s.st[e.id];
      h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term);
      h += ok ? Pd([['M', -13, -5], ['Q', 0, -26, 13, -5]], lit ? col : INK, 2.2) : Pd([['M', -13, -5], ['Q', -16, -26, 6, -30]], RED, 2.4);
      break;
    }
    case 'lgs': {
      const ok = s.st[e.id];
      h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term) + (ok ? L(-9, -3, 15, -10, lit ? col : INK, 2.4) : L(-9, -3, 8, -26, RED, 2.4));
      break;
    }
    case 'pb': {
      const b = e.nc === 'b', pr = !!s.st[e.grp || e.id], pv = b ? (pr ? 13 : 6.5) : (pr ? -6.5 : -13), top = b ? (pr ? -8 : -14) : pv - 11;
      h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term) + L(-17, pv, 17, pv, on && lit ? col : INK, 3.2) + L(0, pv, 0, top, INK, 2);
      h += Pd([['M', -12, top], ['Q', 0, top - 15, 12, top], ['Z']], pr ? GRN : INK, 1.8, pr ? 'rgba(95,211,141,.35)' : '#1b2025');
      if (!b && !e.latch) h += Pd([['M', -4, pv + 3], ['L', 4, pv + 6], ['L', -4, pv + 9], ['L', 4, pv + 12]], '#6b747c', 1.2);
      if (e.latch && pr && e.click) { const q = P(0, b ? 28 : 24); h += `<text x="${f(q[0])}" y="${f(q[1])}" class="tiny" text-anchor="middle" style="fill:${RED}">취급 중</text>`; }
      break;
    }
    case 'mx': {
      // 표 2-4 · 2-5: 접점이 닿아 회로를 만들면 원 두 개가 상자 안, 떨어져 끊기면 상자가 위로 떨어지고 원은 아래
      const c = on && lit ? col : INK, v0 = on ? -9 : -22, v1 = on ? 9 : -10;
      const a = P(-16, v0), bb = P(16, v1);
      h += `<rect x="${f(Math.min(a[0], bb[0]))}" y="${f(Math.min(a[1], bb[1]))}" width="${f(Math.abs(bb[0] - a[0]))}" height="${f(Math.abs(bb[1] - a[1]))}" style="fill:#0b0d0f;stroke:${c};stroke-width:1.6"/>`;
      h += L(-20, 0, -11.2, 0, c, 2) + L(11.2, 0, 20, 0, c, 2) + Cc(-7, 0, 4.2, c) + Cc(7, 0, 4.2, c);
      break;
    }
    case 'ads': {
      const A = s.M.N[e.a], B = s.M.N[e.b], sel = e.rel ? !!s.R[e.rel].on === (e.pos === 'a') : s.st[e.grp] === e.pos, dx = B[0] - A[0], dy = B[1] - A[1], ln = Math.hypot(dx, dy) || 1;
      const c = sel && lit ? col : INK;
      h += `<circle cx="${B[0]}" cy="${B[1]}" r="5" style="fill:#0b0d0f;stroke:${c};stroke-width:1.8"/>`;
      if (e.click || e.com) h += `<circle cx="${A[0]}" cy="${A[1]}" r="5" style="fill:#0b0d0f;stroke:${lit ? col : INK};stroke-width:1.8"/>`;
      if (sel) h += `<line x1="${A[0] + dx / ln * 5}" y1="${A[1] + dy / ln * 5}" x2="${f(B[0] - dx / ln * 6)}" y2="${f(B[1] - dy / ln * 6)}" style="stroke:${c};stroke-width:2.8;stroke-linecap:round"/>`;
      const tp = e.tp || [8, 4];
      if (!e.rel) h += `<text x="${B[0] + tp[0]}" y="${B[1] + tp[1]}" class="tiny" style="fill:${sel ? YEL : '#8a939b'}">${e.pos}</text>`;
      break;
    }
    case 'pan': {
      const up = !!s.st[e.id], A = s.M.N[e.a], B = s.M.N[e.b], x = A[0], yh = up ? A[1] + 4 : A[1] + 44, yb = B[1] - 12, ym = (yh + yb) / 2, c = up && lit ? col : INK;
      h += `<rect x="${x - 22}" y="${yb}" width="44" height="10" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.6"/>`;
      h += `<path d="M${x} ${yb} L${x - 16} ${ym} L${x} ${yh + 6} L${x + 16} ${ym} Z" style="fill:none;stroke:${c};stroke-width:2"/>`;
      h += `<path d="M${x - 26} ${yh + 8} Q${x - 30} ${yh} ${x - 22} ${yh} H${x + 22} Q${x + 30} ${yh} ${x + 26} ${yh + 8}" style="fill:none;stroke:${c};stroke-width:3"/>`;
      h += `<text x="${x}" y="${yb + 26}" class="tiny" text-anchor="middle" style="fill:${up ? GRN : '#8a939b'}">${up ? '상승' : '하강'}</text>`;
      break;
    }
    case 'ptp': case 'pts': {
      const live = e.k === 'ptp' ? s.cur.has(e) : !!(e.on && e.on(s)), c = live ? (e.k === 'pts' ? COL.sec : col) : INK, sgn = e.k === 'ptp' ? -1 : 1;
      const cmd = [['M', -40, 0]]; for (let i = 0; i < 6; i++) cmd.push(['Q', -40 + i * 13.33 + 6.67, sgn * 16, -40 + (i + 1) * 13.33, 0]);
      h += Pd(cmd, c, 2);
      if (e.k === 'ptp') h += L(-40, 8, 40, 8, INK, 1.6) + L(-40, 12, 40, 12, INK, 1.6);
      break;
    }
    case 'brg': {
      const c = s.cur.has(e) ? COL.sec : INK, w = (s.M.N[e.b][0] - s.M.N[e.a][0]) / 2;
      h += Pd([['M', -w, 0], ['L', 0, -w], ['L', w, 0], ['L', 0, w], ['Z']], c, 2) + Pd([['M', -9, -9], ['L', 9, -9], ['L', 0, 5], ['Z']], c, 1.4, c) + L(-9, 6, 9, 6, c, 2.4);
      [[-w, 0], [0, -w], [w, 0], [0, w]].forEach(([u, v]) => { h += Cc(u, v, 3.4, INK, INK, 1); });
      break;
    }
    case 'cap': {
      const c = on && lit ? col : (lit ? col : INK);
      h += L(-10, 0, -3.5, 0, c, 2) + L(-3.5, -11, -3.5, 11, c, 2.6) + L(3.5, -11, 3.5, 11, c, 2.6) + L(3.5, 0, 10, 0, c, 2);
      break;
    }
    case 'mc': {
      // 표 2-4 접촉기 주 접점(접촉 편): 검은 막대 두 개와 그 사이 점선, 투입이면 막대가 붙음
      const g = on ? 1.6 : 5, c = on && lit ? col : INK, bar = u => { const a = P(u, -15), b = P(u + (u < 0 ? -5 : 5), 15); return `<rect x="${f(Math.min(a[0], b[0]))}" y="${f(Math.min(a[1], b[1]))}" width="${f(Math.abs(b[0] - a[0]))}" height="${f(Math.abs(b[1] - a[1]))}" style="fill:${c};stroke:${c};stroke-width:.6"/>`; };
      h += L(-11, 0, -g - 5, 0, c, 2) + L(g + 5, 0, 11, 0, c, 2) + bar(-g) + bar(g) + L(0, -17, 0, 17, on ? c : '#8a939b', 1.2, ';stroke-dasharray:2.4 2');
      if (e.nc === 'b') h += L(-12, 16, 12, -16, c, 1.8);   // b형 접촉기 (평상시 닫힘, 동작하면 열림)
      break;
    }
    case 'fuse': {
      const bad = s.fault.has(e.id), c = bad ? RED : (lit ? col : INK), a = P(-14, -7), b = P(14, 7);
      h += `<rect x="${f(Math.min(a[0], b[0]))}" y="${f(Math.min(a[1], b[1]))}" width="${f(Math.abs(b[0] - a[0]))}" height="${f(Math.abs(b[1] - a[1]))}" style="fill:#0b0d0f;stroke:${c};stroke-width:1.8"/>` + L(-10, 7, 10, -7, c, 1.8);
      if (bad) { const q = P(0, -16); h += `<text x="${f(q[0])}" y="${f(q[1])}" class="tiny" text-anchor="middle" style="fill:${RED}">용손</text>`; }
      break;
    }
    case 'ind': {
      const c = lit ? col : INK, cmd = [['M', -24, 0]];
      for (let i = 0; i < 4; i++) cmd.push(['Q', -24 + i * 12 + 6, -14, -24 + (i + 1) * 12, 0]);
      h += Pd(cmd, c, 2) + L(-22, -16, 22, -16, c, 1.6) + L(-22, -20, 22, -20, c, 1.6);
      break;
    }
    case 'thy': {
      const k = e.sg, g = on, c = s.fault.has(e.id) ? RED : (lit && g ? col : INK);
      h += Pd([['M', -7 * k, -8], ['L', -7 * k, 8], ['L', 7 * k, 0], ['Z']], c, 1.6, g ? c : '#0b0d0f') + L(7 * k, -8, 7 * k, 8, c, 2.4) + L(7 * k, 6, 13 * k, 14, g ? GRN : '#5b636b', 1.8);
      break;
    }
    case 'siv': if (e.circ) {
      const run = s.siv && s.siv[e.id] && !s.fault.has(e.id), bad = s.fault.has(e.id), r = e.circ;
      h += `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${run ? '#e8c24a' : '#2a2612'};stroke:${bad ? RED : run ? '#ffe27a' : '#8a7a40'};stroke-width:2.4"/>`;
      h += `<text x="${cx}" y="${cy + 6}" class="lbl b" text-anchor="middle" style="fill:${run ? '#1b1606' : bad ? RED : '#c9b56a'}">SIV</text>`;
      h += `<text x="${cx}" y="${cy + r + 18}" class="tiny" text-anchor="middle" style="fill:${bad ? RED : run ? GRN : '#8a939b'}">${bad ? '고장 (정지)' : run ? '가동' : '정지'}</text>`;
      if (bad) h += L(-r * 0.6, -r * 0.6, r * 0.6, r * 0.6, RED, 2.4) + L(r * 0.6, -r * 0.6, -r * 0.6, r * 0.6, RED, 2.4);
      break;
    } else {
      const [bx, by, bw, bh] = e.box, run = s.siv && s.siv[e.id] && !s.fault.has(e.id), bad = s.fault.has(e.id);
      h += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" style="fill:${run ? 'rgba(95,211,141,.10)' : '#0b0d0f'};stroke:${bad ? RED : run ? GRN : INK};stroke-width:2"/>`;
      h += `<text x="${bx + bw / 2}" y="${by + 40}" class="lbl b" text-anchor="middle" style="fill:${bad ? RED : '#e8ecef'}">SIV</text>`;
      h += `<text x="${bx + bw / 2}" y="${by + 62}" class="tiny" text-anchor="middle" style="fill:${bad ? RED : run ? GRN : '#8a939b'}">${bad ? '고장 (출력 없음)' : run ? 'DC 100V · AC 440V' : '정지 (기동 전)'}</text>`;
      break;
    }
    case 'vm': {
      const v = nodeV(s, e.a), c = v >= 0.5 ? (v > 95 ? GRN : YEL) : INK;
      h += Cc(0, 0, 18, c, '#0b0d0f', 2) + `<text x="${cx}" y="${cy + 6}" class="lbl b" text-anchor="middle" style="fill:${c}">V</text>`;
      break;
    }
    case 'ri': break;
    case 'coil': {
      const Rm = e.rel && s.R[e.rel], mn = Rm && Rm.man != null;
      const cp = cur && (!e.pol || ((s.Vn || {})[e.a] || 0) - ((s.Vn || {})[e.b] || 0) > 0.5);
      const c = (mn ? Rm.on : cp) ? GRN : (s.fault.has(e.id) ? RED : INK);
      if (mn) { const q = P(0, -30); h += `<text x="${f(q[0])}" y="${f(q[1])}" class="tiny" text-anchor="middle" style="fill:#ff9f4d">손 ${Rm.on ? '여자' : '무여자'}</text>`; }
      h += Cc(-18, 0, 4.5, term) + Cc(18, 0, 4.5, term) + Pd([['M', -15, -3], ['L', -8, -16], ['L', 0, -7], ['L', 8, -16], ['L', 15, -3]], c, 2.2);
      if (s.fault.has(e.id)) h += L(-6, -22, 6, -2, RED, 2) + L(6, -22, -6, -2, RED, 2);
      break;
    }
    case 'lamp': {
      h += Cc(0, 0, 13, cur ? YEL : INK, cur ? 'rgba(255,207,90,.45)' : '#0b0d0f', 2) + L(-9, -9, 9, 9, cur ? YEL : INK, 1.8) + L(-9, 9, 9, -9, cur ? YEL : INK, 1.8);
      if (cur) h += Cc(0, 0, 20, 'rgba(255,207,90,.35)', 'none', 6);
      break;
    }
    case 'd': {
      const k = e.sg, c = s.fault.has(e.id) ? RED : (lit ? col : INK);
      h += Pd([['M', -7 * k, -8], ['L', -7 * k, 8], ['L', 7 * k, 0], ['Z']], c, 1.6, c) + L(7 * k, -8, 7 * k, 8, c, 2.4);
      break;
    }
    case 'mot': {
      const run = cur;
      h += Cc(0, 0, 17, run ? GRN : INK, '#0b0d0f', 2.2) + `<text x="${cx}" y="${cy + 6}" class="lbl b" text-anchor="middle" style="fill:${run ? GRN : INK}">M</text>`;
      h += `<line id="ckmot${e.i}" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 14}" style="stroke:${run ? GRN : 'transparent'};stroke-width:2"/>`;
      break;
    }
    case 'res': {
      const a = P(-13, -6), b = P(13, 6);
      h += `<rect x="${f(Math.min(a[0], b[0]))}" y="${f(Math.min(a[1], b[1]))}" width="${f(Math.abs(b[0] - a[0]))}" height="${f(Math.abs(b[1] - a[1]))}" style="fill:#0b0d0f;stroke:${lit ? col : INK};stroke-width:1.6"/>`;
      break;
    }
    case 'bk': {
      const pr = s.st[e.id], g = pr ? 1.8 : 5.5, c = pr && lit && on ? col : INK;
      h += Cc(-22, 0, 5, term) + Cc(22, 0, 5, term) + L(-17, 0, -g, 0, c, 2) + L(17, 0, g, 0, c, 2) + L(-g, -9, -g, 9, c, 3) + L(g, -9, g, 9, c, 3);
      if (s.fault.has(e.id)) h += `<text x="${cx}" y="${cy + 30}" class="tiny" text-anchor="middle" style="fill:${RED}">접점 불량</text>`;
      h += `<text x="${cx}" y="${cy + (s.fault.has(e.id) ? 46 : 30)}" class="tiny" text-anchor="middle" style="fill:${pr ? GRN : '#8a939b'}">제동 핸들 ${pr ? '투입' : '취거'}</text>`;
      break;
    }
    case 'bat': {
      const c = s.batV > 0 ? YEL : RED, a = P(-34, -16), b = P(34, 16);
      h += `<rect x="${f(Math.min(a[0], b[0]))}" y="${f(Math.min(a[1], b[1]))}" width="${f(Math.abs(b[0] - a[0]))}" height="${f(Math.abs(b[1] - a[1]))}" style="fill:#0b0d0f;stroke:#8a939b;stroke-width:1.2;stroke-dasharray:3 3"/>`;
      h += L(-34, 0, -24, 0, INK, 2) + L(-24, -12, -24, 12, c, 2.6) + L(-17, -6, -17, 6, c, 4) + L(-17, 0, 10, 0, INK, 2, ';stroke-dasharray:4 4') + L(10, -12, 10, 12, c, 2.6) + L(17, -6, 17, 6, c, 4) + L(17, 0, 34, 0, INK, 2);
      break;
    }
    case 'acmg': {
      const c = on && lit ? col : INK, v = on ? -7.6 : -13;
      h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term) + L(-19, v, 19, v, c, 4);
      h += `<g id="ckgin" data-cka="acmg" style="cursor:help">${acmgCyl(s, cx, cy)}</g>`;
      if (s.fault.has('ACMG')) h += `<text x="${cx - 60}" y="${cy + 30}" class="tiny" text-anchor="middle" style="fill:${RED}">고장 (계속 연결)</text>`;
      break;
    }
    case 'jp': h += Cc(-13, 0, 4.5, INK) + Cc(13, 0, 4.5, INK); break;
    case 'sw': {
      if (e.grp) { h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term) + (on ? L(-9, -3, 15, -6, lit ? col : INK, 2.4) : L(-9, -3, 8, -26, e.inv ? INK : RED, 2.4)); break; }
      const ok = s.st[e.id];
      h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term) + (ok ? L(-9, -3, 15, -6, lit ? col : INK, 2.4) : L(-9, -3, 8, -26, RED, 2.4));
      break;
    }
    case 'ms': {
      const c = on && lit ? col : INK, k = on ? 0 : 5;
      h += Cc(0, 0, 14, on ? c : '#8a939b', '#0b0d0f', 1.8) + L(-19, 0, -k - 3, 0, c, 2) + L(k + 3, 0, 19, 0, c, 2) + L(-k - 3, -7, -k - 3, 7, c, 2.6) + L(k + 3, -7, k + 3, 7, c, 2.6);
      if (on) h += L(-3, 0, 3, 0, c, 2.6);
      break;
    }
    case 'flt': {
      const c = on && lit ? (e.fc || col) : INK, a = P(-26, -16), b = P(26, 16);
      h += `<rect x="${f(Math.min(a[0], b[0]))}" y="${f(Math.min(a[1], b[1]))}" width="${f(Math.abs(b[0] - a[0]))}" height="${f(Math.abs(b[1] - a[1]))}" style="fill:${on && lit ? 'rgba(255,207,90,.18)' : '#0b0d0f'};stroke:${c};stroke-width:2"/>` + `<text x="${cx}" y="${cy + 6}" class="lbl b" text-anchor="middle" style="fill:${on && lit ? YEL : '#c9d1d9'}">${e.f}</text>`;
      break;
    }
    case 'gate': case 'td': {
      const [bx, by, bw, bh] = e.box, c = on ? (e.k === 'td' ? '#5aa9ff' : GRN) : '#8a939b', ls = (e.t || '').split('|');
      h += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4" style="fill:${on ? 'rgba(95,211,141,.14)' : (e.fill || '#121518')};stroke:${c};stroke-width:1.8"/>`;
      ls.forEach((t, i) => { h += `<text x="${bx + bw / 2}" y="${by + bh / 2 + 5 + (i - (ls.length - 1) / 2) * 17}" class="tiny" text-anchor="middle" style="fill:${on ? GRN : INK}">${t}</text>`; });
      if (e.k === 'td' && e.off && on && s.gt[e.id] > 0) h += `<rect x="${bx + 4}" y="${by + bh - 7}" width="${((bw - 8) * Math.max(0, 1 - s.gt[e.id] / e.td)).toFixed(1)}" height="4" style="fill:#ff9f43"/>`;
      if (e.k === 'td' && !e.off && !on && s.gt[e.id] > 0) h += `<rect x="${bx + 4}" y="${by + bh - 7}" width="${((bw - 8) * Math.min(1, s.gt[e.id] / e.td)).toFixed(1)}" height="4" style="fill:#5aa9ff"/>`;
      break;
    }
    case 'bz': {
      const c = cur ? RED : INK;
      h += Pd([['M', -9, 8], ['L', -9, -2], ['Q', -9, -14, 0, -14], ['Q', 9, -14, 9, -2], ['L', 9, 8], ['Z']], c, 2, cur ? 'rgba(255,77,77,.3)' : '#0b0d0f') + L(-13, 8, 13, 8, c, 2.4) + Cc(0, 12, 2.6, c, c, 1);
      if (cur) h += `<g class="ckrg"><path d="M${cx + 16} ${cy - 12} Q${cx + 24} ${cy - 2} ${cx + 16} ${cy + 8} M${cx - 16} ${cy - 12} Q${cx - 24} ${cy - 2} ${cx - 16} ${cy + 8}" style="fill:none;stroke:${RED};stroke-width:2"/></g>`;
      break;
    }
  }
  if (s.F.sym) h += s.F.sym(s, e) || '';
  if (s.fault.has(e.id) && /^(d|c)$/.test(e.k)) h += `<text x="${cx + (vert ? 0 : 0)}" y="${cy - 22}" class="tiny" text-anchor="middle" style="fill:${RED}">고장</text>`;
  return h;
}
// ACMG 압력 실린더 (교재 그림 2-28 · 2-29 모양: 접점 ← 막대 ← 피스톤 · 스프링 ← 제1공기통 공기)
function acmgCyl(s, cx, cy) {
  const x0 = cx + 28, x1 = cx + 68, y0 = cy - 14, k = Math.max(0, Math.min(1, s.P1 / 7.5)), px = x0 + 26 - 16 * k;
  let sp = `M${x0 + 2} ${cy}`; const n = 7; for (let i = 1; i <= n; i++) sp += ` L${(x0 + 2 + (px - x0 - 2) * i / n).toFixed(1)} ${i % 2 ? cy - 9 : cy + 9}`;
  return `<line x1="${cx + 14}" y1="${cy}" x2="${px}" y2="${cy}" style="stroke:#8a939b;stroke-width:2"/>`
    + `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="28" rx="5" style="fill:#15181b;stroke:#8a939b;stroke-width:1.4"/>`
    + `<rect x="${(px + 4).toFixed(1)}" y="${y0 + 3}" width="${(x1 - 3 - px - 4).toFixed(1)}" height="22" style="fill:${YEL};fill-opacity:${(0.12 + 0.75 * k).toFixed(2)}"/>`
    + `<path d="${sp}" style="fill:none;stroke:#c9d1d9;stroke-width:1.2"/>`
    + `<rect x="${px.toFixed(1)}" y="${y0 + 2}" width="4" height="24" style="fill:#e8ecef"/>`;
}
function hitBox(e) {
  if (e.box) { const [bx, by, bw, bh] = e.box; return `<rect class="ckhit" data-ckc="${e.id}" x="${bx - 6}" y="${by - 6}" width="${bw + 12}" height="${bh + 12}" rx="6"/>`; }
  const [cx, cy] = e.c, vert = e.ax === 'v', H = HALF[e.k] + 6, Wd = e.k === 'bk' ? 26 : e.ln === 'ac' ? 32 : 24;
  const r = vert ? [cx - Wd, cy - H, Wd * 2, H * 2] : [cx - H, cy - Wd - 4, H * 2, Wd * 2];
  return `<rect class="ckhit" data-ckc="${e.id}" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="6"/>`;
}

/* =========================================================
   전기 흐름 계산
   ========================================================= */
function conducts(s, e) {
  if (e.k === 'acmg') return s.acmgClosed;
  if (s.fault.has(e.id)) return false;
  switch (e.k) {
    case 'w': case 'jp': case 'res': case 'coil': case 'lamp': case 'mot': case 'd': case 'ri': case 'vm': case 'ptp': case 'brg': case 'fuse': case 'ind': return true;
    case 'thy': return !!(e.fn && e.fn(s));
    case 'nfb': case 'lgs': case 'bk': case 'pan': return !!s.st[e.id];
    case 'pb': { const p = !!s.st[e.grp || e.id]; return e.nc === 'b' ? !p : p; }
    case 'ads': return e.rel ? !!s.R[e.rel].on === (e.pos === 'a') : s.st[e.grp] === e.pos;
    case 'cap': return !!e.acpass && s.sect === 'AC';
    case 'c': case 'mx': { const r = s.R[e.rel].on; return e.nc === 'a' ? r : !r; }
    case 'mc': return e.nc === 'b' ? !s.R[e.rel].on : s.R[e.rel].on;
    case 'ld': return e.fn ? !!e.fn(s) : true;
    case 'bz': return true;
    case 'sw': { const v = !!s.st[e.grp || e.id]; return e.inv ? !v : v; }
    case 'gate': case 'td': return !!(s.gs && s.gs[e.id]) && !e.off;   // Off Delay는 자기 전원으로 출력 (입력 · 출력 따로)
    case 'flt': return s.code === e.f;
    case 'ms': return e.pos.includes(s.st.MS);
    default: return false;
  }
}
// 실제처럼 마디 전압을 풀어서 계산 (코일 · 표시등 · 전동기 = 부하, 선 · 닫힌 접점 = 도체, 다이오드 = 한 방향)
const GW = 1e5, GL = 1;
function gOf(s, e, dOn) {
  if (e.k === 'bat' || !conducts(s, e)) return 0;
  if (e.k === 'd') return dOn[e.i] ? GW : 0;
  if (e.k === 'vm') return 1e-5;
  return /^(coil|lamp|mot|res|ri|ptp|brg|ld|bz)$/.test(e.k) ? GL : GW;
}
function solve(s) {
  const M = s.M, fixed = {};
  M.gnd.forEach(n => fixed[n] = 0);
  const src = [];
  if (s.batV > 0) {
    const adj = {}; M.E.forEach(e => { if (e.k !== 'bat' && e.k !== 'd' && conducts(s, e)) { (adj[e.a] = adj[e.a] || []).push(e.b); (adj[e.b] = adj[e.b] || []).push(e.a); } });
    M.E.forEach(e => {
      if (e.k !== 'bat') return;
      const seen = new Set([e.b]), q = [e.b]; let g = M.gnd.has(e.b);
      while (q.length && !g) { const u = q.pop(); (adj[u] || []).forEach(v => { if (v !== e.a && !seen.has(v)) { seen.add(v); q.push(v); if (M.gnd.has(v)) g = true; } }); }
      if (g) src.push(e.a);
    });
    if (s.supply) M.src.forEach(n => src.push(n));
  }
  src.forEach(n => fixed[n] = s.batV);
  M.E.forEach(e => { if (e.k !== 'siv' || !s.siv || !s.siv[e.id] || s.fault.has(e.id)) return; fixed[e.b] = SIVV; src.push(e.b); (e.acn || []).forEach(k => { fixed[k] = ACV; src.push(k); }); });
  // 전차선 · PT 2차 · 정류기 출력 같은 고정 전원 (그림 2-41)
  if (s.cat !== false) M.csrc.forEach(k => { fixed[k] = s.batV; src.push(k); });
  M.E.forEach(e => { if (!e.fix || !e.on || !e.on(s)) return; Object.entries(e.fix).forEach(([k, v]) => { fixed[k] = v; if (v > 0) src.push(k); }); });
  const keys = Object.keys(M.N).filter(k => !(k in fixed)), idx = {}; keys.forEach((k, i) => idx[k] = i);
  const n = keys.length, dOn = {}; M.E.forEach(e => { if (e.k === 'd') dOn[e.i] = false; });
  let Vn = {};
  for (let it = 0; it < 12; it++) {
    const A = Array.from({ length: n }, () => new Float64Array(n)), B = new Float64Array(n);
    for (let i = 0; i < n; i++) A[i][i] = 1e-6;
    M.E.forEach(e => {
      const g = gOf(s, e, dOn); if (!g) return;
      const u = idx[e.a], v = idx[e.b], fu = fixed[e.a], fv = fixed[e.b];
      if (u != null) { A[u][u] += g; if (v != null) A[u][v] -= g; else B[u] += g * fv; }
      if (v != null) { A[v][v] += g; if (u != null) A[v][u] -= g; else B[v] += g * fu; }
    });
    for (let c = 0; c < n; c++) {
      let pr = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[pr][c])) pr = r;
      if (pr !== c) { const t = A[c]; A[c] = A[pr]; A[pr] = t; const tb = B[c]; B[c] = B[pr]; B[pr] = tb; }
      const d = A[c][c]; if (Math.abs(d) < 1e-14) continue;
      for (let r = c + 1; r < n; r++) { const f = A[r][c] / d; if (!f) continue; const Ar = A[r], Ac = A[c]; for (let k = c; k < n; k++) Ar[k] -= f * Ac[k]; B[r] -= f * B[c]; }
    }
    const X = new Float64Array(n);
    for (let r = n - 1; r >= 0; r--) { let t = B[r]; for (let k = r + 1; k < n; k++) t -= A[r][k] * X[k]; X[r] = Math.abs(A[r][r]) < 1e-14 ? 0 : t / A[r][r]; }
    Vn = Object.assign({}, fixed); keys.forEach((k, i) => Vn[k] = X[i]);
    let ch = false;
    M.E.forEach(e => { if (e.k !== 'd' || !conducts(s, e)) return; const fw = Vn[e.a] - Vn[e.b]; if (dOn[e.i] && fw < -0.01) { dOn[e.i] = false; ch = true; } else if (!dOn[e.i] && fw > 0.01) { dOn[e.i] = true; ch = true; } });
    if (!ch) break;
  }
  const Vs = Math.max(1, s.batV, ...src.map(n => fixed[n])), lit = new Map(), cur = new Set(), I = {};
  // 도착 순서: 전원에서 (켜진 선만 따라) 거리
  const on = [];
  M.E.forEach(e => {
    const g = gOf(s, e, dOn); if (!g) return;
    const i = g * (Vn[e.a] - Vn[e.b]); I[e.i] = i;
    const vmax = Math.max(Vn[e.a] || 0, Vn[e.b] || 0);
    const load = g === GL;
    if (Math.abs(i) > (load ? 2 : 0.3) || vmax > 0.05 * Vs) { on.push(e); if (Math.abs(i) > (load ? 2 : 0.3)) cur.add(e); }
  });
  const adj = {}; on.forEach(e => { (adj[e.a] = adj[e.a] || []).push([e.b, e]); if (e.k !== 'd') (adj[e.b] = adj[e.b] || []).push([e.a, e]); });
  const dist = {}, pq = []; src.forEach(k => { dist[k] = 0; pq.push(k); });
  while (pq.length) {
    let bi = 0; for (let i = 1; i < pq.length; i++) if (dist[pq[i]] < dist[pq[bi]]) bi = i;
    const u = pq.splice(bi, 1)[0];
    (adj[u] || []).forEach(([v, e]) => { const d = dist[u] + e.len; if (dist[v] == null || d < dist[v] - 1e-6) { dist[v] = d; pq.push(v); } });
  }
  on.forEach(e => {
    const da = dist[e.a], db = dist[e.b];
    let from = da == null ? (db == null ? (I[e.i] >= 0 ? e.a : e.b) : e.b) : (db == null || da <= db ? e.a : e.b);
    lit.set(e, { from, sd: dist[from] != null ? dist[from] : 0, i: I[e.i] });
  });
  return { lit, cur, dist, V: Vn };
}

/* =========================================================
   시뮬레이션
   ========================================================= */
let SIM = null, lastCmd = null; window.__ckdbg = () => ({ SIM, wireName });
function initSim(fk, sk, root) {
  const F = FIGS[fk], M = Mk(); F.build(M); prep(M);
  const sc = F.sc[sk] || F.sc[F.def];
  const s = { fk, sk, key: fk + ':' + sk, F, M, sc, T: 0, st: {}, R: {}, fault: new Set(sc.fault || []), ev: [], vis: {}, lit: new Map(), cur: new Set(),
    batV: sc.batV != null ? sc.batV : (F.batV || 84), supply: !sc.noSupply, P1: sc.P1 || 0, P2: sc.P2 || 0, MR: sc.MR || 0, acmgClosed: true, log: [],
    sect: sc.sect || F.sect || 'DC', cat: sc.cat == null ? true : !!sc.cat, panUp: !!sc.panUp, pan: Object.assign({}, sc.pan || {}) };
  if (sc.noSupply) s.batV = 0;
  s.siv = {}; M.E.forEach(e => { if (e.k === 'siv') s.siv[e.id] = !!sc.siv; });
  Object.entries(F.relays).forEach(([k, r]) => s.R[k] = Object.assign({}, r, { on: sc.rel && k in sc.rel ? !!sc.rel[k] : !!r.def, ext: !!r.ext, nm: r.nm, hide: r.hide, pend: null }));
  M.E.forEach(e => {
    if (e.k === 'nfb' || e.k === 'lgs') s.st[e.id] = !(sc.off || []).includes(e.id);
    if (e.k === 'bk' || e.k === 'pb') s.st[e.grp || e.id] = false;
    if (e.k === 'ads' && !e.rel && !(e.grp in s.st)) s.st[e.grp] = (sc.st && sc.st[e.grp]) || e.def || sc.ads || F.ads || 'DC';
    if (e.k === 'pan') s.st[e.id] = !sc.panDown;
    if (e.k === 'sw') s.st[e.grp || e.id] = !(sc.off || []).includes(e.grp || e.id);
  });
  if (M.E.some(e => e.k === 'ms')) s.st.MS = sc.ms || F.ms || 'F';
  s.code = sc.code != null ? sc.code : F.code;
  if (F.init) F.init(s);
  if (F.air) s.acmgClosed = s.fault.has('ACMG') || s.P1 < 7.5;
  s.gs = {}; s.gt = {}; if (F.man) manMark(M);
  M.E.forEach(e => { if (e.k === 'td' && e.off && e.hold && sc.rel && sc.rel[e.hold]) s.gs[e.id] = true; });   // 처음부터 여자된 계전기를 붙잡던 Off Delay
  // 처음 상태는 바로 맞춰 둠 (애니메이션 없이)
  for (let n = 0; n < 24; n++) {
    const r = solve(s); s.lit = r.lit; s.cur = r.cur; s.Vn = r.V;
    let ch = false;
    if (gateSet(s, 0, true)) continue;
    Object.entries(s.R).forEach(([k, R]) => { if (R.ext) return; const want = wantOf(s, k, R, r.cur); if (want !== R.on) { R.on = want; ch = true; } });
    if (F.settle && F.settle(s)) ch = true;
    if (!ch) break;
  }
  s.lit.forEach((v, e) => s.vis[e.i] = { st: 'on', rev: v.from === e.b });
  // 처음 몇 초 뒤 저절로 일어나는 상황 (예: 그림 2-37 MCBN2 차단)
  (Array.isArray(sc.go) ? sc.go : sc.go ? [[1.2, sc.go]] : []).forEach(([t, c]) => s.ev.push({ at: t, fn: () => runCmd(s, c) }));
  SIM = s; window.__CKSIM = s; attach(s, root);
}
function attach(s, root) {
  s.root = root; if (!root) return;
  const M = s.M;
  s.segEls = M.E.map(e => [...root.querySelectorAll(`[data-l="${e.i}"]`)]);
  s.curEls = M.E.map(e => [...root.querySelectorAll(`[data-q="${e.i}"]`)]);
  s.symEl = root.querySelector('#cksym'); s.chipEl = root.querySelector('#ckchips'); s.meterEl = root.querySelector('#ckmeter');
  s.air = { g: [...root.querySelectorAll('[data-air]')], f: [...root.querySelectorAll('[data-airf]')], t: [...root.querySelectorAll('[data-tank]')], d: [...root.querySelectorAll('[data-dev]')] };
  M.E.forEach(e => paintEdge(s, e, true));
  syncSyms(s);
  if (s.F.paint) s.F.paint(s);
}
// 계전기가 되고 싶은 상태: 보통 계전기 = 코일 전류, Keep Relay = (C) 코일로 Set · (O) 코일로 Reset, 둘 다 없으면 그대로
function wantOf(s, k, R, cur) {
  if (R.man != null) return R.man;
  const cs = s.M.E.filter(e => e.k === 'coil' && e.rel === k);
  if (!R.keep) return cs.some(e => cur.has(e));
  if (R.air && s.fault.has('AIR')) return R.on;
  const pos = e => cur.has(e) && (!e.pol || ((s.Vn || {})[e.a] || 0) - ((s.Vn || {})[e.b] || 0) > 0.5);
  const o = cs.some(e => e.kr === 'O' && pos(e)), c = cs.some(e => e.kr === 'C' && pos(e));
  return o ? false : c ? true : R.on;
}
const rTxt = R => R.on ? (R.t1 || '여자') : (R.t0 || '무여자');
function logEv(s, t) { s.log.unshift(t); s.log.length = Math.min(s.log.length, 4); }
// ---- 직접 조작 (신호 탭 ATC 그림): 코일을 누르면 여자/무여자, 코일이 그림에 없으면 접점을 눌러 계전기를 바꿈 ----
// C연동(전환) 접점: 공통 단자 C — 여자면 A(a)쪽, 무여자면 B(b)쪽에 붙음 (ADS 기호와 같은 모양)
function CX(M, id, rel, C, A, B, o = {}) {
  const xs = [C[0], A[0], B[0]], ys = [C[1], A[1], B[1]], box = [Math.min(...xs) - 8, Math.min(...ys) - 8, Math.max(...xs) - Math.min(...xs) + 16, Math.max(...ys) - Math.min(...ys) + 16];
  Cp(M, 'ads', id + 'a', C, A, Object.assign({ rel, pos: 'a', com: 1, lab: rel, dk: id, box }, o));
  Cp(M, 'ads', id + 'b', C, B, { rel, pos: 'b', dk: o.dk || id, ln: o.lnb || o.ln });
}
function manMark(M) {
  const has = new Set(M.E.filter(e => e.k === 'coil' && e.rel).map(e => e.rel));
  M.E.forEach(e => {
    if (e.click || !e.rel) return;
    if (e.k === 'coil' || ((e.k === 'c' || e.k === 'mx' || (e.k === 'ads' && e.com)) && !has.has(e.rel))) { e.click = 1; e.man = 1; }
  });
}
function manToggle(s, e) {
  const R = s.R[e.rel]; if (!R) return;
  const want = !R.on; R.man = null;
  const auto = R.ext ? (R.sync && s.F.sync ? s.F.sync(s, e.rel, R) : null) : wantOf(s, e.rel, R, s.cur);
  R.man = auto === want ? null : want; R.on = want; R.pend = null;
  logEv(s, `${R.nm} 직접 ${want ? '여자' : '무여자'}${R.man == null ? '' : ' (손으로 고정 · 다시 누르면 풀림)'}`);
  update(s);
}
// 논리 기기 (Latching and Gate · 속도비교기 출력 · 감속계기) 와 시한 기기 (3초 Time Delay)
function gateSet(s, dt, init) {
  let ch = false;
  s.M.E.forEach(e => {
    if (e.k !== 'gate' && e.k !== 'td') return;
    let want;
    if (e.k === 'td') {
      const inV = (s.Vn && s.Vn[e.a] || 0) > 3;
      if (e.off) {   // 끊긴 뒤에도 e.td 초 동안 출력 유지 (Off Delay)
        if (init) { want = inV || !!s.gs[e.id]; s.gt[e.id] = 0; } else if (inV) { s.gt[e.id] = 0; want = true; } else { s.gt[e.id] = (s.gt[e.id] || 0) + dt; want = !!s.gs[e.id] && s.gt[e.id] < e.td && s.pow !== false; }
      } else if (init) { want = inV; s.gt[e.id] = inV ? e.td : 0; } else { s.gt[e.id] = inV ? (s.gt[e.id] || 0) + dt : 0; want = s.gt[e.id] >= e.td; }
    } else want = !!e.fn(s);
    if (want !== !!s.gs[e.id]) { s.gs[e.id] = want; ch = true; if (!init && e.t) logEv(s, `${e.t.replace(/\|/g, ' ')} ${want ? (e.k === 'td' ? (e.off ? '입력 → 출력' : e.td + '초 지남 → 출력') : '출력 ON') : (e.k === 'td' && e.off ? e.td + '초 지남 → 출력 OFF' : '출력 OFF')}`); }
  });
  return ch;
}
function update(s) {
  const r = solve(s), now = s.T, M = s.M;
  const newOn = [], newOff = [];
  r.lit.forEach((v, e) => { if (!s.lit.has(e)) newOn.push([e, v]); });
  s.lit.forEach((v, e) => { if (!r.lit.has(e)) newOff.push([e, v]); });
  const d0 = Math.min(...newOn.map(x => x[1].sd)), d1 = Math.min(...newOff.map(x => x[1].sd));
  const SP = SPEED * (s.F.spd || 1);
  newOn.forEach(([e, v]) => { s.vis[e.i] = { st: 'draw', t0: now + (v.sd - d0) / SP, dur: Math.max(0.12, e.len / SP), rev: v.from === e.b }; });
  newOff.forEach(([e, v]) => { const o = s.vis[e.i]; s.vis[e.i] = { st: 'dead', t0: now + (v.sd - d1) / SP, rev: o ? o.rev : false }; });
  s.Vold = s.Vn || {}; s.lit = r.lit; s.cur = r.cur; s.Vn = r.V;
  Object.entries(s.R).forEach(([k, R]) => {
    if (R.ext) return;
    const coils = M.E.filter(e => e.k === 'coil' && e.rel === k);
    const want = wantOf(s, k, R, r.cur);
    if (want === R.on) { R.pend = null; return; }
    if (R.pend && R.pend.want === want) return;
    const drv = R.keep ? coils.filter(e => e.kr === (want ? 'C' : 'O')) : coils;
    const at = (R.keep || want) ? Math.max(now, ...drv.map(e => { const vi = s.vis[e.i]; return vi && vi.st === 'draw' ? vi.t0 + vi.dur : now; })) + HOLD + (R.onDelay || 0)
      : Math.max(now, ...coils.map(e => { const vi = s.vis[e.i]; return vi && vi.st === 'dead' ? vi.t0 : now; })) + HOLD + (R.offDelay || 0);
    const ev = { at, want, k }; R.pend = ev; s.ev.push(ev);
  });
  syncSyms(s);
}
function tickEvents(s) {
  let ran = true;
  while (ran) {
    ran = false;
    const due = s.ev.filter(ev => ev.at <= s.T).sort((a, b) => a.at - b.at)[0];
    if (!due) break;
    s.ev.splice(s.ev.indexOf(due), 1); ran = true;
    if (due.fn) { due.fn(); continue; }
    const R = s.R[due.k]; if (R.pend !== due) continue;
    R.pend = null; R.on = due.want; logEv(s, `${R.nm} ${rTxt(R)}`); update(s);
  }
}
function paintEdge(s, e, now) {
  const els = s.segEls[e.i]; if (!els || !els.length) return;
  const v = s.vis[e.i], lit = s.lit.has(e);
  if (!v || (!lit && v.st !== 'dead')) { els.forEach(p => { p.style.strokeDashoffset = '1'; p.style.opacity = '0'; }); return; }
  if (v.st === 'on') { els.forEach(p => { p.style.stroke = e.col; p.style.opacity = '1'; p.style.strokeDashoffset = '0'; }); }
}
function frame(s) {
  const M = s.M, T = s.T;
  M.E.forEach(e => {
    const v = s.vis[e.i], els = s.segEls[e.i]; if (!v || !els || !els.length) return;
    if (v.st === 'draw') {
      const p = Math.max(0, Math.min(1, (T - v.t0) / v.dur));
      const tot = e.segs.reduce((a, q) => a + q.len, 0) || 1; let acc = 0;
      const order = v.rev ? [...e.segs.keys()].reverse() : [...e.segs.keys()];
      order.forEach(si => { const q = e.segs[si], pi = Math.max(0, Math.min(1, (p * tot - acc) / q.len)); acc += q.len; const el = els[si]; el.style.stroke = e.col; el.style.opacity = '1'; el.style.strokeDashoffset = String(v.rev ? pi - 1 : 1 - pi); });
      if (p >= 1) v.st = 'on';
    } else if (v.st === 'dead') {
      const k = T - v.t0;
      els.forEach(el => { el.style.strokeDashoffset = '0'; if (k < 0) { el.style.opacity = '1'; } else if (k < 1) { el.style.stroke = RED; el.style.opacity = '1'; } else if (k < 1.8) { el.style.stroke = RED; el.style.opacity = String(1 - (k - 1) / 0.8); } else { el.style.opacity = '0'; } });
      if (k >= 1.8) v.st = 'off';
    }
    const ce = s.curEls[e.i];
    if (ce && ce.length) {
      const show = s.cur.has(e) && v.st === 'on';
      const dir = ((s.lit.get(e) || {}).i || 0) < 0 ? 1 : -1;
      ce.forEach(el => { el.style.opacity = show ? '.75' : '0'; if (show) el.style.strokeDashoffset = String(dir * T * 46); });
    }
  });
  // 모터 회전
  M.E.forEach(e => { if (e.k === 'mot' && s.cur.has(e)) { const l = s.root && s.root.querySelector('#ckmot' + e.i); if (l) l.setAttribute('transform', `rotate(${(T * 540) % 360} ${e.c[0]} ${e.c[1]})`); } });
}

/* ---------- 공기 ---------- */
function airTick(s, dt) {
  if (!dt) { airPaint(s, 0); return; }
  const run = [...s.cur].some(e => e.id === 'ACM');
  const p0 = s.P1, q0 = s.P2;
  // 안전밸브 (ACM ~ 역지밸브 사이): ACM 쪽 압력 8.5부터 열리기 시작해 9.0 전에 다 열림 → 그 이상 못 올라감
  const pc = s.P1 + 0.3, ven = run ? Math.max(0, Math.min(1.3, (pc - 8.5) / 0.4)) : 0;
  if (run) s.P1 = Math.min(8.7, s.P1 + 0.5 * dt * (1 - ven));
  s.vent = run && pc >= 8.5;
  if (s.MR > s.P1) s.P1 = Math.min(s.MR, s.P1 + 1.4 * dt);
  // 공기통 누설 · 기기 사용으로 서서히 빠짐 (화면 시간은 빠르게): 제2공기통이 더 빨리 빠지고 감압밸브로 제1공기통에서 다시 채움
  s.P1 = Math.max(0, s.P1 - 0.012 * dt * Math.min(1, s.P1));
  s.P2 = Math.max(0, s.P2 - 0.06 * dt * Math.min(1, s.P2));
  // 감압밸브: 제2공기통이 4.8 아래로 내려가면 열려 5.0까지 채우고 닫힘
  if (s.P2 <= 4.8) s.rvOpen = true; else if (s.P2 >= 4.999) s.rvOpen = false;
  if (s.rvOpen && s.P1 > s.P2) { const d = Math.max(0, Math.min(0.7 * dt, Math.min(s.P1, 5) - s.P2)); s.P2 += d; s.P1 = Math.max(0, s.P1 - d * 0.35); }
  s.leak1 = s.P1 < p0 - 1e-6 && s.P1 > 0.05; s.leak2 = s.P2 < q0 - 1e-6 && s.P2 > 0.05;
  if (!s.fault.has('ACMG')) {
    if (s.acmgClosed && s.P1 >= 7.5) { s.acmgClosed = false; logEv(s, 'ACMG 회로 차단 (7.5 이상)'); update(s); }
    else if (!s.acmgClosed && s.P1 <= 6.5) { s.acmgClosed = true; logEv(s, s.R.ACMK && s.R.ACMK.on ? 'ACMG 회로 연결 (6.5 이하) → ACMK 자기유지로 ACM 재구동' : 'ACMG 회로 연결 (6.5 이하)'); update(s); }
  }
  s.rise = { c: run, p1: s.P1 > p0 + 1e-6, p2: s.P2 > q0 + 1e-6, mr: false };
  airPaint(s);
}
function airPaint(s) {
  if (!s.air) return;
  const run = [...s.cur].some(e => e.id === 'ACM');
  const P = { c: run ? s.P1 : 0, p1: s.P1, p2: s.P2, mr: s.MR };
  s.air.g.forEach(el => { const g = el.dataset.air, k = Math.min(1, P[g] / 9); el.style.stroke = k > 0.01 ? (g === 'mr' ? `rgba(255,90,90,${0.25 + 0.75 * k})` : `rgba(255,207,90,${0.2 + 0.8 * k})`) : DIM; });
  const rise = s.rise || {};
  s.air.f.forEach(el => { const g = el.dataset.airf; el.style.opacity = rise[g] ? '.85' : '0'; el.style.strokeDashoffset = String(-s.T * 50); });
  s.air.t.forEach(el => { el.style.fillOpacity = String(Math.min(1, P[el.dataset.tank] / 9) * 0.75); });
  s.air.d.forEach(el => { const ok = s.P2 >= 4.5; el.style.fill = ok ? 'rgba(255,207,90,.22)' : '#0b0d0f'; el.style.stroke = ok ? YEL : INK; });
  const t = (id, v) => { const el = s.root.querySelector('#' + id); if (el) el.textContent = v; };
  t('ckL1', s.leak1 ? '↓ 서서히 빠지는 중' : ''); t('ckL2', s.leak2 ? '↓ 서서히 빠지는 중' : (s.rvOpen && s.P2 > 0.05 && s.P2 < 5 ? '↑ 감압밸브로 보충' : '')); t('ckP1', s.P1.toFixed(1) + ' ㎏/㎠'); t('ckP2', s.P2.toFixed(1) + ' ㎏/㎠'); t('ckMR', 'MR ' + s.MR.toFixed(1) + ' ㎏/㎠' + (s.R.MCBR2 && s.R.MCBR2.on ? ' (CM 가동)' : ''));
  const gi = s.root.querySelector('#ckgin'); if (gi && Math.abs((s.gP || -1) - s.P1) > 0.02) { s.gP = s.P1; gi.innerHTML = acmgCyl(s, 700, 285); }
  const vt = s.root.querySelector('#ckvent'); if (vt) vt.style.opacity = s.vent ? String(0.4 + 0.6 * Math.abs(Math.sin(s.T * 5))) : '0';
}

/* ---------- 기호 · 상태 줄 다시 그리기 ---------- */
function syncSyms(s) {
  if (!s.root) return;
  if (s.symEl) s.symEl.innerHTML = s.M.E.map(e => e.k === 'w' ? '' : `<g data-y="${e.i}">${symbol(s, e)}</g>`).join('');
  if (s.chipEl) {
    // 계전기 · 스위치 상태 칩: 한 줄에 다 안 들어가면 여러 줄로 감싸고, 그래도 넘치면 작게 줄여 화면 안(760 높이)에 다 보이게
    const tw = t => [...t].reduce((a, ch) => a + (/[\u3131-\uD79D]/.test(ch) ? 12.5 : 7.6), 0);
    const it = Object.values(s.R).filter(R => !R.hide).map(R => { const t = `${R.nm} · ${rTxt(R)}`, w = Math.round(tw(t)) + 30; return { w, g: x => `<g transform="translate(${x} 0)"><rect width="${w}" height="26" rx="13" style="fill:${R.on ? 'rgba(95,211,141,.14)' : 'rgba(255,255,255,.03)'};stroke:${R.on ? GRN : '#3a3f45'}"/><text x="14" y="18" class="tiny" style="fill:${R.on ? GRN : '#8a939b'}">${t}</text></g>` }; });
    if (s.log.length) { const t = `▶ ${s.log.slice(0, 3).join('  ◂ ')}`; it.push({ w: Math.round(tw(t)) + 10, g: x => `<text x="${x + 4}" y="18" class="tiny" style="fill:#ffcf5a">${t}</text>` }); }
    const pack = mw => { const rows = [[]]; let x = 0; it.forEach(o => { if (x && x + o.w > mw) { rows.push([]); x = 0; } rows[rows.length - 1].push([x, o]); x += o.w + 10; }); return rows; };
    let k = 1, rows = pack(1560);
    for (const kk of [1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.52, 0.45]) { k = kk; rows = pack(1560 / kk); if ((rows.length * 30 - 4) * kk <= 44) break; }
    let h = `<g transform="translate(20 ${rows.length * 30 * k > 34 ? 712 : 714}) scale(${k})">`;
    rows.forEach((r, i) => { h += `<g transform="translate(0 ${i * 30})">${r.map(([x, o]) => o.g(x)).join('')}</g>`; });
    h += '</g>';
    s.chipEl.innerHTML = h;
  }
  if (s.meterEl && s.F.meter) s.meterEl.innerHTML = s.F.meter(s);
}

/* ---------- 그리기 ---------- */
function render(fk, sk) {
  const F = FIGS[fk], M = Mk(); F.build(M); prep(M); if (F.man) manMark(M);
  const sc = F.sc[sk] || F.sc[F.def];
  let h = `<g id="ckroot" data-key="${fk}:${sk}">`;
  h += `<text x="20" y="22" class="tiny dim">${F.title} — 교재 그림을 2장 기호로 다시 그림 · 점선 테두리 기기는 눌러서 조작</text>`;
  h += `<text x="1580" y="22" class="tiny yel" text-anchor="end">상황: ${sc.n}</text>`;
  if (F.view) { const [vw, vh] = F.view, k = Math.min(1580 / vw, 660 / vh); h += `<g class="${k < 0.8 ? 'wide' : 'wide2'}" transform="translate(${((1600 - vw * k) / 2).toFixed(1)} 34) scale(${k.toFixed(4)})">`; }
  h += M.deco;
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path d="${q.d}" style="fill:none;stroke:${DIM};stroke-width:2"/>`).join('')).join('') + '</g>';
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path data-l="${e.i}" d="${q.d}" pathLength="1" style="fill:none;stroke:${e.col};stroke-width:3;stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0;stroke-linejoin:round"/>`).join('')).join('') + '</g>';
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path data-q="${e.i}" d="${q.d}" style="fill:none;stroke:#fff;stroke-width:1.5;stroke-dasharray:3 11;opacity:0;pointer-events:none"/>`).join('')).join('') + '</g>';
  h += M.dots.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" style="fill:${INK}"/>`).join('');
  [...M.gnd].filter(k => !(M.nog && M.nog.has(k))).forEach(k => { const [x, y] = M.N[k]; h += `<path d="M${x - 11} ${y} H${x + 11} M${x - 7} ${y + 5} H${x + 7} M${x - 3} ${y + 10} H${x + 3}" style="stroke:${INK};stroke-width:1.8"/>`; });
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path class="ckwh" data-ckw="${e.i}" d="${q.d}"/>`).join('') + (e.k === 'w' || e.k === 'jp' ? '' : (() => { const a = (HALF[e.k] || 16) + 4, b = 16, v = e.ax === 'v'; return `<rect class="ckwb" data-ckw="${e.i}" x="${e.c[0] - (v ? b : a)}" y="${e.c[1] - (v ? a : b)}" width="${2 * (v ? b : a)}" height="${2 * (v ? a : b)}"/>`; })())).join('') + '</g>';
  h += M.top;
  h += '<g id="cksym"></g>';
  M.E.forEach(e => {
    if (e.lab && e.rot) {
      const [cx, cy] = e.c, lp = e.lp || [-14, 0], x = cx + lp[0], y = cy + lp[1], w = e.lab.length * 8 + 10;
      h += `<text x="${x}" y="${y}" class="tiny" text-anchor="middle" transform="rotate(-90 ${x} ${y})" style="fill:${e.click ? YEL : '#d8dde2'};paint-order:stroke;stroke:#0b0d0f;stroke-width:4px;stroke-linejoin:round">${e.lab}</text>`;
      h += `<rect class="cklb" data-ckl="${e.i}" x="${x - 14}" y="${y - w / 2}" width="18" height="${w}" rx="3"/>`;
    } else if (e.lab) {
      const [cx, cy] = e.c, vert = e.ax === 'v';
      const lp = e.lp || (vert ? [26, 5, 'start'] : [0, e.k === 'bk' ? -30 : -24, 'middle']);
      const x = cx + lp[0], y = cy + lp[1], w = e.lab.length * 8 + 10, x0 = lp[2] === 'start' ? x - 4 : lp[2] === 'end' ? x - w + 4 : x - w / 2;
      h += `<text x="${x}" y="${y}" class="tiny" text-anchor="${lp[2]}" style="fill:${e.click ? YEL : '#d8dde2'};paint-order:stroke;stroke:#0b0d0f;stroke-width:4px;stroke-linejoin:round">${e.lab}</text>`;
      h += `<rect class="cklb" data-ckl="${e.i}" x="${x0}" y="${y - 14}" width="${w}" height="20" rx="3"/>`;
    }
    if (e.click) h += hitBox(e);
  });
  if (F.view) h += '</g>';
  h += `<text id="ckmeter" x="20" y="700" class="tiny"></text>`;
  h += `<g id="ckchips"></g>`;
  return h + '</g>';
}

/* ---------- 조작 ---------- */
function act(s, id, how) {
  const e = s.M.E.find(x => x.id === id); if (!e) return;
  if (how === 'down' && !e.man && s.R) { const fr = Object.values(s.R).filter(R => R.man != null); if (fr.length) { fr.forEach(R => { R.man = null; }); logEv(s, `손으로 고정한 ${fr.map(R => R.nm).join(' · ')} 풀림 → 회로대로 동작`); } }
  if (s.F.act && s.F.act(s, e, how)) return;
  if (e.man && how === 'down') { manToggle(s, e); return; }
  if (e.k === 'sw' && e.grp) { if (how !== 'down') return; s.st[e.grp] = !s.st[e.grp]; logEv(s, `${e.grp} ${s.st[e.grp] ? '정상 위치' : '차단 취급'}`); update(s); return; }
  if (e.k === 'ms') { if (how !== 'down') return; const o = ['OFF', 'F', 'N', 'R']; s.st.MS = o[(o.indexOf(s.st.MS) + 1) % 4]; logEv(s, `역전 핸들(MS) → ${s.st.MS} 위치`); update(s); return; }
  if (e.k === 'sw') { if (how !== 'down') return; s.st[id] = !s.st[id]; logEv(s, `${e.lab} ${s.st[id] ? '정상 (연결)' : '개방 (차단)'}`); update(s); return; }
  if (e.k === 'pb') {
    if (how !== 'down') return;
    if (e.latch) { const g = e.grp || id; s.st[g] = !s.st[g]; logEv(s, s.st[g] ? `${e.lab} 취급 (눌림 유지)` : `${e.lab} 수동 복귀`); update(s); return; }
    s.st[id] = true; s.pbDown = id; s.pbT = s.T; logEv(s, `${e.lab} 누름`); update(s);
    return;
  }
  if (how !== 'down') return;
  if (e.k === 'ads' && e.rel) return;
  if (e.k === 'ads') { const g = e.grp, o = e.opts || ['DC', 'AC']; s.st[g] = o[(o.indexOf(s.st[g]) + 1) % o.length]; logEv(s, `${e.glab || g} → ${s.st[g]} 위치`); update(s); return; }
  if (e.k === 'pan') { s.st[id] = !s.st[id]; logEv(s, `${e.lab} ${s.st[id] ? '상승' : '하강'}`); update(s); return; }
  if (e.click && s.R[e.click] && s.R[e.click].keep) { const R = s.R[e.click]; R.on = !R.on; R.pend = null; logEv(s, `${R.nm} ${rTxt(R)} (직접 조작)`); update(s); return; }
  if (e.k === 'siv') {
    if (s.fault.has(id)) { logEv(s, 'SIV 고장 — 출력 안 됨'); syncSyms(s); return; }
    s.siv[id] = !s.siv[id]; logEv(s, s.siv[id] ? 'SIV 기동 → DC 100V · AC 440V 출력' : 'SIV 정지'); update(s); return;
  }
  if (e.click && e.click !== 'PanR' && e.click !== 'MCBR2' && s.R[e.click] && s.R[e.click].ext) { const R = s.R[e.click]; R.on = !R.on; logEv(s, `${R.nm} ${R.t1 ? rTxt(R) : (R.on ? '투입' : '개방')}`); update(s); return; }
  if (e.click === 'PanR') { s.R.PanR.on = !s.R.PanR.on; logEv(s, s.R.PanR.on ? 'Pan 상승 → PanR 여자' : 'Pan 하강 → PanR 무여자'); update(s); return; }
  if (e.click === 'MCBR2') { setMcb(s, !s.R.MCBR2.on); return; }
  if (e.k === 'bk') { s.st[id] = !s.st[id]; logEv(s, `제동 핸들 ${s.st[id] ? '투입' : '취거'} (${e.lab})`); update(s); return; }
  if (e.k === 'nfb' || e.k === 'lgs') { s.st[id] = !s.st[id]; logEv(s, `${e.lab} ${s.st[id] ? '투입(ON)' : '차단(OFF)'}`); update(s); }
}
function release(s, id, minHold = 1.6) {
  const e = s.M.E.find(x => x.id === id); if (!e) return;
  const at = Math.max(s.T, (s.pbT || 0) + minHold);
  const t0 = s.T, go = () => {
    // 손을 떼기 전에, 막 여자되려는 계전기가 있으면 붙을 때까지 누르고 있음 (최대 8초)
    if (s.T - t0 < 8 && Object.values(s.R).some(R => !R.ext && R.pend && (R.pend.want || R.keep))) { s.ev.push({ at: s.T + 0.2, fn: go }); return; }
    s.st[id] = false; logEv(s, `${e.lab} 뗌`); update(s);
  };
  s.ev.push({ at, fn: go });
  s.pbDown = null;
}
function setMcb(s, on) {
  s.R.MCBR2.on = on; logEv(s, on ? 'MCB 투입 → MCBR2 여자' : 'MCB 차단 → MCBR2 무여자'); update(s);
  if (on) s.ev.push({ at: s.T + 1.5, fn: () => { if (s.R.MCBR2.on) { s.MR = 9; logEv(s, '주공기압축기(CM) → MR 9㎏/㎠'); syncSyms(s); } } });
}
function runCmd(s, c) {
  const [a, id, v] = c.split(':');
  if (s.F.cmd && s.F.cmd(s, a, id, v)) return;
  if (a === 'ms') { s.st.MS = id; logEv(s, `역전 핸들(MS) → ${id} 위치`); update(s); return; }
  if (a === 'code') { s.code = id; logEv(s, id === '0' ? '지시속도 코드 없음 (정지 신호 0Hz)' : `지시속도 코드 ${id}Hz 수신`); update(s); return; }
  if (a === 'bk') { const on = v === '1'; if (!!s.st[id] !== on) act(s, id, 'down'); }
  else if (a === 'pan') { const on = v === '1'; if (s.R.PanR.on !== on) { s.R.PanR.on = on; logEv(s, on ? 'Pan 상승 → PanR 여자' : 'Pan 하강'); update(s); } }
  else if (a === 'pb') { act(s, id, 'down'); s.pbT = s.T; release(s, id, +v || 2.4); }
  else if (a === 'mcb') setMcb(s, v === '1');
  else if (a === 'siv') { const on = v === '1'; let n = 0; s.M.E.forEach(e => { if (e.k === 'siv' && (id === 'all' || e.id === id) && !s.fault.has(e.id) && s.siv[e.id] !== on) { s.siv[e.id] = on; n++; } }); if (n) { logEv(s, on ? 'SIV 기동 → DC 100V · AC 440V 출력' : 'SIV 정지'); update(s); } }
  else if (a === 'rel') { const R = s.R[id], on = v === '1'; if (R && R.on !== on) { R.on = on; R.pend = null; logEv(s, `${R.nm} ${R.t1 ? rTxt(R) : (on ? '투입' : '개방')}`); update(s); } }
  else if (a === 'sect') { s.sect = v; logEv(s, v === 'AC' ? '교류 구간' : '직류 구간'); update(s); }
  else if (a === 'cat') { s.cat = v === '1'; logEv(s, s.cat ? '전차선 급전' : '전차선 단전'); update(s); }
  else if (a === 'up') { const on = v === '1'; s.panUp = on; s.M.E.forEach(e => { if (e.k === 'pan') s.st[e.id] = on; }); logEv(s, on ? 'Pan 상승' : 'Pan 하강'); update(s); }
  else if (a === 'ads') { s.st[id] = v; logEv(s, `${id} → ${v} 위치`); update(s); }
  else if (a === 'nfb') { const on = v === '1'; if (!!s.st[id] !== on) { s.st[id] = on; logEv(s, `${id} ${on ? '투입' : '차단'}`); update(s); } }
  else if (a === 'tg') { s.st[id] = v === '1'; logEv(s, `${id} ${s.st[id] ? '취급' : '복귀'}`); update(s); }
}

/* ---------- 프레임 루프 ---------- */
let lastTs = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  const dtR = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000)); lastTs = ts;
  const S = window.__S, root = document.getElementById('ckroot');
  if (!root || !S) return;
  const key = root.dataset.key;
  if (!SIM || SIM.key !== key) { const [fk, sk] = key.split(':'); initSim(fk, sk, root); }
  else if (SIM.root !== root) attach(SIM, root);
  const s = SIM;
  if (S.ckc && S.ckc !== lastCmd) {
    const [k, c] = S.ckc.split('|');
    if (k === s.key) { lastCmd = S.ckc; if (c === 'reset') initSim(s.fk, s.sk, root); else runCmd(SIM, c); }
    else if (!k.startsWith(s.fk + ':')) lastCmd = S.ckc;
  }
  const sp = +(S.ckspd || '1'); const dt = dtR * (isNaN(sp) ? 1 : sp);
  if (SIM.F.rt) SIM.F.rt(SIM, dtR, S);
  SIM.T += dt; tickEvents(SIM); if (SIM.F.air) airTick(SIM, dt); if (dt && gateSet(SIM, dt)) update(SIM); if (SIM.F.tick && dt) SIM.F.tick(SIM, dt); frame(SIM);
  if (POP && ts - (POP.tr || 0) > 150) { POP.tr = ts; refreshPop(SIM); }
  if (dt && Math.floor(SIM.T * 4) !== Math.floor((SIM.T - dt) * 4) && SIM.meterEl && SIM.F.meter) SIM.meterEl.innerHTML = SIM.F.meter(SIM);
}
requestAnimationFrame(loop);

/* ---------- 누르기 · 설명창 ---------- */
document.addEventListener('pointerdown', e => {
  const h = e.target.closest && e.target.closest('[data-ckc]'); if (!h || !SIM) return;
  e.stopPropagation(); e.preventDefault(); act(SIM, h.dataset.ckc, 'down');
}, true);
document.addEventListener('pointerup', () => { if (SIM && SIM.pbDown) release(SIM, SIM.pbDown); }, true);
document.addEventListener('click', e => {
  const h = e.target.closest && e.target.closest('[data-ckc]');
  if (h) { e.stopPropagation(); e.preventDefault(); return; }
  const l = e.target.closest && e.target.closest('.cklb');
  if (l && SIM) { e.stopPropagation(); e.preventDefault(); showPop(SIM, +l.dataset.ckl, e.clientX, e.clientY); return; }
  const w = e.target.closest && e.target.closest('[data-ckw]');
  if (w && SIM) { e.stopPropagation(); e.preventDefault(); const ed = SIM.M.E[+w.dataset.ckw]; if (ed.k === 'w') showWire(SIM, ed.i, e.clientX, e.clientY); else showPop(SIM, ed.i, e.clientX, e.clientY); return; }
  const ak = e.target.closest && e.target.closest('[data-cka]');
  if (ak && SIM && SIM.F.air) { e.stopPropagation(); e.preventDefault(); showAir(SIM, ak.dataset.cka, e.clientX, e.clientY); }
}, true);

const DESC = {
  // 그림 4-4 · 4-11 (고압보조 장치)
  IVF: ['SIV 퓨즈', 'IVF : SIV Fuse', 'SIV 입력전원(DC 1,500V)의 과전류 시 SIV 장치를 보호해요. Fuse Box 안에 있어요. 용손되면 중고장(Reset으로 복귀 불가).'],
  IVS: ['Knife Switch', 'IVS', 'SIV 유지보수 · 점검 때 점검자의 안전을 위해 수동으로 취급하는 스위치. 방전 회로를 구성해요. 눌러서 투입 · 개방.'],
  IVHB: ['SIV 고속도차단기', 'IVHB', '정상 구동 · 정지 때 투입 · 차단되고, 보호장치가 동작하면 신속하게 차단해 SIV를 보호해요. 제어장치가 코일을 여자시켜 투입.'],
  IVHBc: ['IVHB 코일', 'IVHB', 'SIV 제어장치가 기동 순서에 따라 여자시켜요. 여자 → IVHB 투입, 무여자 → 차단.'],
  HK: ['방전 Contactor', 'HK', 'Normal Close Type(동작하면 열리는 형태). SIV 정상 구동 중에는 항상 동작(열림)해 있고, SIV가 정지하면 닫혀 FC에 충전된 전하를 안전하게 방전해요.'],
  HKc: ['HK 코일', 'HK', '기동 때 제어장치가 가장 먼저 HK를 동작시켜 방전회로를 차단해요. 정지하면 무여자 → HK 닫힘(방전).'],
  FL: ['Filter 리액터', 'FL', '입력전원(DC 1,500V)의 Ripple 전류를 평활하게 하고, FC와 함께 L-C 공진회로로 고조파를 제거해요.'],
  SL: ['Smoothing 리액터', 'SL', '인버터부의 Chopper 작용 · Switching 작용으로 생길 수 있는 Ripple 전류와 고조파를 제거해요.'],
  BT: ['보조 Thyristor', 'BT', 'FC1 · FC2가 RC를 거쳐 초기충전(2분압)된 뒤 게이트 점호로 ON → DC 1,500V를 바로 공급하고 쵸퍼가 동작을 시작해요.'],
  RC: ['초기충전 저항 (RC)', 'RC', 'BT와 병렬. BT가 꺼져 있는 동안 이 저항을 거쳐 FC1 · FC2가 천천히 초기충전돼요 (교재 4.2.3.1 (5)).'],
  FC: ['Filter Capacitor', 'FC', 'FL과 함께 입력전압 · 입력전류를 Filtering해 안정된 전원으로 SIV가 구동하게 해요. FC1 · FC2는 쵸퍼 입력, FC3 · FC4는 인버터 입력 쪽.'],
  CH: ['쵸퍼 (Chopper)', 'CH1 · CH2 : GTO Thyristor', '상하 2중 Chopper로 SIV 제어장치가 교호로 동작시켜 인버터에 일정한 전원을 공급해요.'],
  Dfw: ['다이오드', '쵸퍼부', '쵸퍼가 꺼진 동안 전류가 돌아 흐르는 길 (교재 그림 기호대로).'],
  CMD: ['CMD', '쵸퍼부 중간점', '712선(FC 중간점)과 인버터 중간점 사이 기기. 교재 본문에 설명이 없어 그림대로만 그렸어요.'],
  HV: ['전차선 전압계', 'HV', '701선 DC 1,500V가 들어오면 동작해요 (교재 3장).'],
  HVR: ['저항', 'HV 회로', '전차선 전압계(HV) 쪽 저항.'],
  HGS: ['HGS', '접지 쪽 스위치', '교재 본문에 설명이 없어 그림대로 표시만 했어요 (닫힘).'],
  IGBT: ['인버터부 IGBT', 'Insulated Gate Bipolar Transistor', 'FC의 직류를 구형파 교류로 바꿔요. 12상 구조 = 6상 인버터 2대를 30° 위상차로 운전. 각 상의 위(U · V · W) · 아래(X · Y · Z) IGBT가 180°씩 번갈아 켜져요. 실제는 1초에 60번이라, 아래 "IGBT 속도"로 느리게 보세요.'],
  SIVK: ['SIV 출력 접촉기', 'SIVK', '출력이 부하에 공급할 수 있는 충분한 전압 · 주파수(AC 3상 440V 60Hz)가 되면 제어장치가 투입하고, 부족하면 자동 차단해요.'],
  SSK: ['외부전원 접촉기', 'SSK', 'SIV를 구동하지 않고 외부(SSS)에서 AC 3상 440V를 받아 고압보조 장치를 점검 · 정비할 때 투입. 눌러서 투입 · 개방.'],
  SSCN: ['외부전원 회로차단기', 'SSCN', '외부전원 공급 장치(SSS) → SSCN → SSK → 고압보조 부하. 눌러서 투입 · 차단.'],
  IVCN44: ['SIV 제어 NFB', 'IVCN', '103선 → IVCN → 115선 → SIV 제어장치(기동 준비). 차단하면 SIV가 정지하고 연장급전 회로가 구성돼요. 눌러서 투입 · 차단.'],
  AMCN: ['AMCN', 'M′차 103선', 'M′차 103선 → AMCN → L1RR(a)(직류 구간) 또는 SIVSR(a)(교류 구간) → 114b선 → SIV 기동명령. 눌러서 투입 · 차단.'],
  L1RR: ['L1RR (a)', 'L1 투입 확인 계전기', '직류 구간에서 L1이 투입되면 여자 → 114b선으로 SIV 기동명령 (교재 3장). 눌러서 여자 · 무여자.'],
  SIVSR: ['SIVSR (a)', 'SIV Start Relay', '교류 구간에서 SIV 기동 계전기 여자 → 114b선으로 SIV 기동명령. 눌러서 여자 · 무여자.'],
  RS44: ['RESET SW', 'Reset Switch', '6선 → SIV 제어장치. 중고장(SIVFR 여자) 뒤 눌러서 복귀시켜요. 운전실에서는 MCBOS → RS → 3초 후 MCBCS 순서로 취급.'],
  SIVFR: ['SIV Fault Relay', 'SIVFR', 'SIV 중고장이면 제어장치가 여자시켜 TGIS "SIV 고장", Fault등 · 차측등이 켜져요. ESPS 연장급전은 SIVFR이 여자된 경우에만 돼요.'],
  CI: ['SIV 제어장치 입력', 'SIV PLC', '115선(IVCN) · 114b선(기동명령) · 6선(RESET)이 들어오는 곳. 115 · 114b · 701 DC 1,500V 셋 중 하나라도 없으면 SIV는 구동하지 않아요.'],
  ACload: ['고압보조 부하', 'AC 440V 60Hz', '충전장치 · CM(공기압축기) · MT 냉각장치 · C/I 송풍기 · 냉난방 · 객실 AC등.'],
  MCB411: ['주회로 차단기', 'MCB', 'M′차 옥상. 투입되면 Pan의 전기가 SIV 쪽(DC 1,500V)으로 가요. 눌러서 투입 · 차단.'],
  SIV411: ['보조전원장치', 'SIV', 'DC 1,500V를 받아 AC 3상 440V 60Hz를 만들어 그 Unit에 공급해요. TC1 · T1 · TC2에 1대씩. 눌러서 고장 ↔ 복귀.'],
  ESKN: ['연장급전 회로차단기', 'ESKN', '103선 → ESKN(on) → IVCN(b) → ESS → 168선. 눌러서 투입 · 차단.'],
  IVCNb: ['IVCN (b) 연동', 'SIV 제어 NFB', 'IVCN이 차단되어야 닫히는 연동. SIV 고장이면 ESPS 취급으로 IVCN이 자동 차단(Trip), Pan 하강 등은 배전반 IVCN을 직접 차단 → 연장급전. 눌러서 IVCN 투입 · 차단.'],
  ESS: ['연장급전 선택 스위치', 'ESS', '"①" · "자차(N)" · "②" 3위치. TC1은 ②, TC2는 ①로 설정(어느 쪽이든 같은 168선이라 의미 없음), T1은 선택 가능하지만 ①로 설정. 자차(N)면 연장급전이 안 돼요. 눌러서 위치 바꾸기.'],
  ESKS: ['연장급전 접촉기 스위치', 'ESKS', 'ESK가 있는 T차(3 · 6호차) 배전반. 6 · 10량 편성은 "T"(⑩) 위치, 8량은 "N" 위치. 연장급전이 안 되면 확인해요. 눌러서 ⑩ ↔ ⑧.'],
  ESKc: ['ESK 투입 코일', 'ESK', '168선 → T차 ESKS ⑩ → ESK 투입 코일 여자 → ESK 투입.'],
  ESKm: ['연장급전 접촉기', 'ESK : Extension Supply Contactor', 'T차(3 · 6호차) 하부. 투입되면 정상 SIV의 AC 440V를 고장 Unit에 공급해요.'],
  EqRe: ['전류 평형용 저항기', 'EqRe', 'Unit 사이 DC 1,500V 선을 잇는 저항. AC 구간 교-교 절연구간을 지날 때처럼 한 Unit의 Pan에 전기가 없어도, 정상인 Unit의 전원이 EqRe로 들어와 평형을 맞추므로 SIV가 정지하지 않고 통과해요 (교재 4.2.3.1 (8), 그림 4-5).'],
  BatKN1: ['축전지 접촉기 회로차단기 1', 'NFB BatK', '102선 → BatKN1 → 102a선 → 제동 제어기 접점(S2) → 104선. 제동 핸들을 투입한 TC차에서 104선에 축전지 전압을 보냅니다.'],
  BatKN2: ['축전지 접촉기 회로차단기 2', 'NFB BatK', '104선 → Dd → BatKN2 → BatK 코일 → LGS. 전 · 후부 TC차와 T1차에 있습니다.'],
  BatN1: ['축전지 회로차단기 1', 'NFB Battery', 'Bat → 101선 → BatN1 → 102선. 102선에는 항상 축전지 전압이 가압되어 있습니다.'],
  BatN2: ['축전지 회로차단기 2', 'NFB Battery', 'Bat → 101선 → BatK 접점 → 101a선 → BatN2 → 103선.'],
  BatK: ['축전지 접촉기 코일', 'Battery Contactor', '코일이 여자되면 BatK 접점이 닫혀 축전지 전압(DC 84V 또는 92.5V)이 103선에 가압됩니다. 전 · 후부 TC차와 T1차에 있습니다.'],
  BatKc: ['축전지 접촉기 접점', 'Battery Contactor', '전자 접촉기 주 접점(표 2-4). BatK 코일이 여자되면 닫혀 Bat → 101a선 → BatN2 → 103선을 연결합니다.'],
  S2: ['제동 제어기 접점 S2', 'Brake Switch', '제동 핸들 위치 완해 · 1~7단 · 비상제동에서 닫힘 → 103선 가압 회로 연결 (그림 2-21). 눌러서 제동 핸들을 투입 · 취거합니다.'],
  S9: ['제동 제어기 접점 S9', 'Brake Switch', '제동 핸들 위치 완해 · 1~7단 · 비상제동에서 닫힘 → 운전실 선택 회로 연결 (그림 2-21). 눌러서 제동 핸들을 투입 · 취거합니다.'],
  PanR: ['팬터그래프 제어 계전기 연동', 'Pantograph Relay', "M'차 PanR(a). Pan이 상승하면 닫혀 Bat → BatK 접점 → 101a → PanR(a) → 101b → Dd → BatKN2 → BatK로 BatK를 계속 여자시킵니다. 그래서 제동 핸들을 취거해도 103선 가압이 유지됩니다. 눌러서 Pan 상승 · 하강."],
  Dd: ['다이오드', 'Diode', '전류를 한 방향으로만 흐르게 합니다 (표 2-6).'],
  LGS: ['저압 접지 스위치 및 접지', 'LGS', '저압 회로에서 사용 후 남은 전류의 통로 (표 2-6). 눌러서 투입 · 차단.'],
  Bat: ['축전지', 'Battery', 'DC 84V 또는 92.5V. 전 · 후부 TC차와 T1차에 있습니다.'],
  HCRN: ['전부차 제어계전기 회로차단기', 'Head Control Relay NFB', '그림 2-24: 103선 → HCRN → S9 → TCR1(b) → HCR1~4. 그림 2-29: 103선 → HCRN → ACMCS → 111선.'],
  HCR: ['전부차 제어계전기 코일', 'Head Control Relay', '제동 핸들을 투입한 운전실 쪽에서 HCR1~4가 여자되어 전부 운전실이 됩니다. 4개가 직렬이라 1개만 단선돼도 모두 무여자 (한 운전실에서 모든 제어를 동시에 하도록).'],
  HCRc: ['전부차 제어계전기 연동', 'Head Control Relay', 'HCR1(a): 여자되면 닫혀 Dd1 → 106선으로 후부 TCR을 여자. HCR1(b): 무여자일 때 닫혀 있다가 여자되면 열림 (전부 TC의 TCR 회로 차단).'],
  TCR: ['후부차 제어계전기 코일', 'Tail Control Relay', '106선 → 후부 TC차 HCR1(b) → TCR1 · 2 → LGS. 후부 TC차가 후부 운전실이 됩니다.'],
  TCRc: ['후부차 제어계전기 연동 TCR1(b)', 'Tail Control Relay', '무여자일 때 닫혀 있음. 후부 운전실에서 TCR이 여자되면 열려, 후부 운전실에서 제동 핸들을 투입해도 운전실 선택이 되지 않습니다.'],
  ACMCS: ['보조공기압축기 스위치 (푸시버튼스위치)', 'ACM Control Switch', '누르는 동안만 회로를 연결 (표 2-2). 전부 TC: 103 → HCRN → ACMCS → 111선. M\u2032차: 103 → ACMN → ACMCS → 111선. 눌러 보세요.'],
  ACMKN: ['보조공기압축기 접촉기 회로차단기', 'ACMK NFB', '111선 → ACMKN → 111a선 → Dd12 → MCBR2(b) → ACMK 코일.'],
  ACMN: ['보조공기압축기 회로차단기', 'ACM NFB', '103선 → ACMN → 111b선 → ACMG → ACMK 접점 → ACM (구동) / → Dd10 → 111d → ACMK(a) (자기유지).'],
  ACMK: ['보조공기압축기 접촉기 코일', 'ACM Contactor', '여자되면 ACMK 접점으로 ACM을 구동하고, ACMK(a)로 MCB 투입 전까지 자기유지합니다.'],
  ACMKc: ['보조공기압축기 접촉기 접점', 'ACM Contactor', '주 접점: 111b → ACMG → ACMK → 111c → ACM. 보조(a): 111d → ACMK(a) → 111e (자기유지).'],
  ACMG: ['보조공기압축기 조압기', 'ACM Governor', '제1공기통 압력 6.5㎏/㎠ 이하에서 회로 연결(ACM 구동), 7.5㎏/㎠ 이상에서 차단(정지). 고장 나면 7.5 이상에서도 ACM을 멈추지 못해 안전밸브가 공기를 대기로 배출합니다.'],
  ACMLp: ['보조공기압축기 구동지시등', 'ACM Lamp', 'ACM이 구동되는 동안 점등. 전체 M\u2032차 ACM 압력이 7.5㎏/㎠ 이상이 되면 소등 → 운전실에서는 소등으로 압력 확보를 판단 (10분 넘게 안 꺼지면 그대로 기동 취급).'],
  MCBR2: ['주차단기 제2계전기 연동 MCBR2(b)', 'MCB Relay 2', 'MCB가 투입되면 MCBR2가 여자되어 (b)가 열림 → ACMK 무여자, 이후 ACMCS를 눌러도 ACM 구동 안 됨. 눌러서 MCB 투입 · 차단.'],
  ACM: ['보조공기압축기 (전동기)', 'Auxiliary Compressor Motor', 'M\u2032차 차내, DC 84V 또는 92.5V로 구동되는 직류 직권전동기. 정상 구동 5~6분, 정격 10분. 압축 공기 6.5~7.5㎏/㎠.'],
  Re: ['저항', 'Resistor', '표시등 회로의 저항.'],
  SIV: ['보조전원장치', 'Static Inverter', '기동이 완료되면 AC 3상 440V와 DC 100V를 출력합니다. DC 100V는 191선 → BCN → 103선으로 들어가 제어 전원으로 쓰고 축전지도 충전합니다. 전 · 후부 TC차와 T1차에 있습니다. 눌러서 기동 · 정지.'],
  BCN: ['축전지 충전 회로차단기', 'Battery Charge NFB', 'SIV → 191선 → BCN → 103선. 차단하면 그 차 SIV의 DC 100V가 103선에 들어가지 못합니다. 눌러서 투입 · 차단.'],
  VN: ['(축전지) 전압계 회로차단기', 'DC Voltmeter NFB', '103선 → VN → 축전지 전압계 → LGS. 눌러서 투입 · 차단.'],
  VM: ['축전지 전압계', 'DC Voltmeter', '기동 전에는 DC 84V 또는 92.5V(축전지 전압), 기동 후에는 DC 100V(SIV 출력)를 현시합니다.'],
  ESK: ['연장급전 접촉기', 'Extension Supply Contactor', 'T차 하부에 있습니다. 1개 Unit의 Pan을 내리거나 SIV가 고장 나면 연장급전 취급으로 ESK를 투입해 이웃 SIV의 AC 440V를 공급합니다. 눌러서 투입 · 개방.'],
};
Object.assign(DESC, {
  PanDS: ['팬터그래프 하강 스위치 (푸시버튼스위치)', 'Pantograph Down Switch', '102선 → BatKN1 → PanDS → 109선 → 각 M\u2032차 Dd → ACVR(b) 또는 MCB(차단) → PanR(a) → PanR(O) 여자. 109선 → TC차 Dd → MCBHR(O)로 MCB 투입 회로도 차단. 102선 전원이라 103선과 관계없이, 전 · 후부 운전실 모두 취급할 수 있어요. 누르는 동안만 연결.'],
  EPanDS: ['비상 팬터그래프 하강 스위치', 'Emergency Pan Down Switch', '아래 접점: 103선 → PanDN → EPanDS → 109선 (PanDS와 같은 하강 순서 · 시간). 위 b접점(점선으로 연동): 1선 MCB 제어회로를 직접 차단. PanDS로 안 내려가거나 전차선 고장 등으로 급히 내릴 때 취급하고, 반드시 수동으로 복귀합니다 — 다시 누르면 복귀.'],
  PanUS: ['팬터그래프 상승 스위치 (푸시버튼스위치)', 'Pantograph Up Switch', 'TC차 103선 → MCN → HCR3(a) → PanUS → 108선 → 각 M\u2032차 MCB(차단) → EGSR(b) → PanR(C) → 100d4선. 손을 떼면 108선은 끊기지만 PanR이 Keep Relay라 Pan은 계속 올라가 있어요.'],
  PanDN: ['팬터그래프 하강 회로차단기', 'NFB "Pan D"', '103선 → PanDN → EPanDS → 109선. EPanDS 취급 전원 (교재 각주 21).'],
  MCN: ['주간제어기 회로차단기', 'NFB for "MC"', '103선 → MCN → 1선(MCB 제어) · HCR3(a) → PanUS · MCBCS, MCBOS. 전부 운전실의 MCN · HCRN이 ON이어야 Pan이 올라갑니다 (교재 각주 15).'],
  MCBHRc: ['주차단기 유지 계전기 연동 MCBHR(a)', 'MCB Holding Relay', 'MCBHR이 Set이면 닫혀 1선 → 1d선 MCB 제어회로를 연결. MCBCS로 Set, MCBOS · PanDS · EPanDS로 Reset(MCBHR(O))됩니다. 그림 2-33 · 2-36에는 MCBHR(C) 코일이 없어 이 접점을 눌러 Set · Reset할 수 있게 했어요 (MCBCS 대신).'],
  MCBHRO: ['주차단기 유지 계전기 Open 코일', 'MCBHR(O)', '여자되면 MCBHR이 Reset → MCBHR(a) 열림 → MCB 투입 제어회로 차단. PanDS · EPanDS(109선 → TC Dd) 또는 MCBOS로 여자됩니다.'],
  MCBHRC: ['주차단기 유지 계전기 Close 코일', 'MCBHR(C)', '103 → MCN → HCR3(a) → MCBCS → 1b → MCBHR(C) → 100a. 손을 떼도 Locking되어 MCBOS로 MCBHR(O)가 여자될 때까지 MCBHR(a)가 1 – 1d선을 연결하는 유지 계전기(Holding Relay).'],
  PanVN: ['팬터그래프 전자밸브 회로차단기', 'NFB PanV', '103선 → PanVN → PanR(a) → PanV1 · 2 → 100d4선. Pan 전자밸브 코일 전원.'],
  PanRk: ['팬터그래프 제어 계전기 연동 PanR(a)', 'Pantograph Relay (Keep)', 'PanR(C)로 Set되면 닫히고 PanR(O)로 Reset될 때까지 유지. 위: PanV1 · 2 전원, 아래: PanR(O) 코일 회로, 그리고 103선 가압 유지회로(그림 2-22)에 쓰여요.'],
  PanRC: ['팬터그래프 제어 계전기 (Close)', 'PanR(C)', 'PanUS로 108선이 가압되면 여자 → PanR Set. Keep Relay라 PanUS에서 손을 떼도 Set 상태 유지.'],
  PanRO: ['팬터그래프 제어 계전기 (Open)', 'PanR(O)', 'PanDS · EPanDS로 109선이 가압되고 ACVR(b) 또는 MCB(차단) 조건이 맞으면 여자 → PanR Reset → PanR(a) 열림 → PanV1 · 2 무여자 → Pan 하강.'],
  PanV: ['팬터그래프 전자밸브 1 · 2', 'Pan Valve', 'M\u2032차 객실 의자 밑. 여자되면 배기 통로는 막고 공급 통로를 열어 ACM 제2공기통의 5㎏/㎠ 공기를 Pan 실린더로 → Pan 상승(보통 10~14초). 무여자되면 실린더 공기를 대기로 배출 → 하강(4~6초).'],
  ADDN: ['교직절환 DC용 회로차단기', 'NFB DC Selection', '8선 → ADDN → 8a선 (교재 각주 19). 그림 2-33 · 2-37: 8 → ADDN → MCBN2(b) → PanR(O). 그림 2-45: 8a → MCB(차단) → ADCg DC 측 코일.'],
  ADAN: ['교직절환 AC용 회로차단기', 'NFB AC Selection', '7선 → ADAN → 7a선 → MCB(차단) → ADCg AC 측 코일 / ADCg(AC 보조) → ADAR1 · 2.'],
  MCBN2: ['주차단기 제어 회로차단기 2 연동 MCBN2(b)', 'NFB for "MCB" — 직류 구간용 (교재 각주 20)', '<b>MCBN2</b>는 M′차 배전반에 있는 <b>직류 구간 MCB 제어용 NFB</b>예요 (교류 구간은 MCBN1). 103선 전원을 MCB 제어 회로에 보내요:<br>① <b>MCB 투입</b>: 8a선 → MCBN2 → ADDR1(a) → … → MCBR1 여자 (2.3.4)<br>② <b>MCB 차단</b>: 103선 → MCBN2 → 9m선 → ADCg → L1(C) → MCBR1(b) → MCB-T 코일 (2.3.5)<br>③ <b>DCVRTR</b>: 103선 → MCBN2 → 9m선 → DCVR(a) → DCVRTR (그림 2-42)<br>그래서 MCBN2가 차단(트립)되면 그 M′차는 <b>MCB 투입도, 차단도 안 돼요</b>. 이때를 대비한 것이 이 <b>MCBN2(b) 연동</b>: MCBN2가 꺼지면 닫혀서 8선 → ADDN → MCBN2(b) → ACVR(b) → PanR(O) 여자 → PanR(a) 열림 → PanV 무여자 → <b>그 차 Pan만 하강</b>해 부하 전류를 끊어요 (그림 2-37). 운전실 MCB 표시등은 양 소등. 눌러서 MCBN2 투입 · 차단.'],
  ACVRb: ['교류전압계전기 연동 ACVR(b)', 'AC Voltage Relay', '교류 구간 Pan 상승 상태에서는 ACVR 여자 → (b) 열림 → MCB가 차단돼야만 Pan 하강. 직류 구간은 ACVR 무여자 → (b) 닫힘 → MCB가 투입돼 있어도 Pan 하강 (MCB가 직류 부하 전류를 차단할 수 없어서).'],
  MCBx: ['MCB 차단 보조 접점', 'MCB 기계적 보조 접점', 'MCB가 차단되어 있을 때만 닫힙니다. Pan 상승 · 하강 회로와 ADCg 절환 회로에 들어 있어요. 눌러서 MCB 투입 · 차단.'],
  EGSR: ['비상접지스위치 보조계전기 연동 EGSR(b)', 'EGS Relay', '교류 구간에서 EGCS를 취급하면 EGS가 동작하고 EGSR 여자 → (b) 열림 → PanR(C) 여자 안 됨 → 전체 M\u2032차 Pan 상승 안 됨. 직류 구간은 EGCS를 취급해도 EGS가 동작하지 않아요. 눌러서 EGSR 여자 · 무여자.'],
  HCR3c: ['전부차 제어계전기 연동 HCR3(a)', 'Head Control Relay', '전부 운전실(HCR 여자)에서만 닫힘 → 전부 운전실에서만 PanUS · MCBCS 취급, AC등 · DC등도 전부 운전실만 점등. 눌러서 전부 · 후부 운전실 바꾸기.'],
  ADS: ['교직 절환 스위치', 'AC-DC Change Over Switch', '1e선 → ADS → AC 위치: 7선 / DC 위치: 8선. 전차선 전기방식에 맞춰 돌리고 MCBCS를 누르면 ADCg가 절환됩니다. MCB가 차단된 조건이 아니면 ADS를 돌려도 ADCg는 절환되지 않아요. 눌러서 AC · DC 바꾸기.'],
  Pan: ['팬터그래프', 'Pantograph', 'M\u2032차 옥상. 전차선 전기를 받아 PT 1차와 MCB로 보냅니다. 눌러서 상승 · 하강.'],
  PT: ['계기용 변압기', 'Potential Transformer', 'M\u2032차 옥상. 전차선에 전기가 있고 Pan이 올라가 있는 동안 항상 동작. 1차 코일은 Pan에, 2차 코일은 정류기 · 저항을 거쳐 ACVR에 접속. 교류 구간: AC 25,000V → AC 100V. 직류 구간: 1차 코일로 흐르는 전류로 DCVR이 동작.'],
  PTs: ['PT 2차 코일', 'Potential Transformer', '교류 구간에서만 AC 100V가 생겨 정류기로 보냅니다. 직류는 변압이 안 되어 2차에 전압이 없어요.'],
  DCVRRe: ['직류전압계전기용 저항기', 'DCVR Resistor', 'PT 1차 접지 측 저항. Pan → PT 1차 → DCVRRe3 → 500선(고압 접지), PT 1차 → DCVRRe1 → DCVR → 500선. 저항 값은 교재에 없어요.'],
  DCVR: ['직류전압계전기', 'DC Voltage Relay', '직류 구간: 전차선 → Pan → PT 1차 → DCVRRe1 → DCVR → 500선으로 여자 → DCVRTR · DC등 · MCB 투입 회로로. 교류 구간에서는 여자되지 않아요.'],
  DCVRC: ['DCVR 콘덴서', 'Capacitor', 'DCVR 코일과 병렬. 교류는 통과하고 직류는 막아, 교류 구간에서는 전류가 코일 대신 콘덴서로 흘러 DCVR이 여자되지 않게 그렸어요 (교재 본문에 설명은 없고 그림으로 해석).'],
  BR: ['정류기', 'Rectifier', 'PT 2차 AC 100V를 직류로 바꿔 ACVRRe1 → ACVR → 100선으로 보냅니다.'],
  ACVRRe: ['교류전압계전기용 저항기', 'ACVR Resistor', '정류기 → ACVRRe1 → ACVR → 100선. 아래쪽 저항은 ACVR(a)와 직렬로 ACVR 코일에 병렬로 들어가요 (교재 그림에 두 저항 모두 ACVRRe1로 적혀 있어 그대로 둠). 값은 교재에 없어요.'],
  ACVR: ['교류전압계전기', 'AC Voltage Relay', '교류 구간: 전차선 → Pan → PT 1차(AC 25,000V) → 2차(AC 100V) → 정류기 → ACVRRe1 → ACVR → 100선으로 여자 → ACVRTR · AC등 · Pan 하강 회로(ACVR(b)).'],
  ACVRC: ['ACVR 콘덴서', 'Capacitor', 'ACVR 코일에 병렬. 정류된 전압을 고르게 하고, 전원이 끊기면 방전으로 ACVR을 잠깐 유지하도록 그렸어요 (교재 본문에 설명 없음 · 회로 해석).'],
  ACVRa: ['교류전압계전기 연동 ACVR(a)', 'AC Voltage Relay', 'ACVR이 여자되면 닫혀 아래 저항을 코일에 병렬로 넣습니다 (교재 본문에 설명 없음 · 회로 해석).'],
  EGS: ['비상 접지 스위치', 'Emergency Ground Switch', 'Pan → EGS → 500선(고압 접지). 평상시 열림. 교류 구간에서 EGCS를 취급하면 동작해요.'],
  PLPN: ['지시등 회로차단기', 'NFB "Pilot Lamp"', '각 M\u2032차 103선 → PLPN → ACVRTR(a) → 127선 / DCVRTR(a) → 126선 → TC차 AC등 · DC등 (교재 각주 22).'],
  MCBN1: ['주차단기 제어 회로차단기 1 (교류 구간)', 'NFB for "MCB" — M′차 배전반', '교류 구간 MCB 제어용 NFB. ① MCB 투입: 7a → <b>MCBN1(a)</b> → … → MCBR1 ② MCB 차단: 103 → <b>MCBN1 → 9선</b> → DCVRTR(b) → … → MCB-T (그림 2-64) ③ 103 → MCBN1 → 9선 → ACVR(a) → ACVRTR (그림 2-42). 교류 구간에서 차단되면 그 차는 MCBR1이 무여자돼도 MCB-T를 여자시킬 수 없어 <b>MCB 차단 불능</b>이에요 (2.3.4.4 (1) 4) ③). 눌러서 투입 · 차단.'],
  // ---- 그림 2-52 · 2-64 MCB 투입 · 차단 회로 ----
  MCBa52: ['MCB 투입 보조 접점', 'MCB 기계적 보조 접점 (a)', 'MCB가 <b>투입</b>되어 있을 때만 닫혀요. ① MCBR2 회로: 7a → ADAR1(a) → MCBR2 → <b>MCB(투입)</b> → 접지 (MCB 투입이 끝나야 MCBR2 여자, 2.3.4.3 (5)) ② 차단 회로: MCB-T → <b>MCB(투입)</b> → 접지 — MCB가 차단되면 열려서 MCB-T 코일을 스스로 끊어요 (그림 2-65 ④).'],
  MCBN1c: ['MCBN1(a)', 'NFB for "MCB" 연동', 'MCBN1 NFB가 ON일 때 닫혀 MCBR1 회로를 연결해요 (교재 2.3.4.3 (3) 1) ①). 교류 구간 MCBR1 회로: 7a → <b>MCBN1(a)</b> → ADAR1(a) → ACVRTR(a) → DCVRTR(b) → … → MCBR1.'],
  MCBN2c: ['MCBN2(a)', 'NFB for "MCB" 연동', 'MCBN2 NFB가 ON일 때 닫혀요. 직류 구간 MCBR1 회로: 8a → <b>MCBN2(a)</b> → ADDR1(a) → ACVRTR(b) → DCVRTR(a) → … → MCBR1. MCBN2가 OFF면 그 차는 Pan도 올라가지 않아요 (Pan 하강 회로).'],
  ADARc: ['ADAR1(a)', 'AC Selection Relay 연동', 'ADCg가 AC 측이면 ADAR1 · 2 여자 → 닫힘. 교류 구간 <b>MCBR1</b> · <b>MCBR2</b> 회로와 MCBTR 회로에 들어가요. 전차선 전원과 ADCg 위치가 다르면 MCB가 투입되지 않아요.'],
  ADDRc: ['ADDR1(a)', 'DC Selection Relay 연동', 'ADCg가 DC 측이면 ADDR1 · 2 여자 → 닫힘. 직류 구간 <b>MCBR1</b> · <b>MCBR2</b> 회로와 <b>L1R</b> 회로(그림 2-64)에 들어가요.'],
  ACVRTRa52: ['ACVRTR(a)', 'AC Voltage Time Relay 연동', '교류 구간에서 전차선 급전 · Pan 상승이면 ACVRTR 여자 → 닫혀 MCBR1 회로 연결. <b>시한계전기</b>라 교-교 절연 구간(약 9m 무전압)을 지날 때 ACVR이 잠깐 떨어져도 콘덴서 전기로 여자 유지 → MCB가 차단되지 않아요 (그림 2-57).'],
  ACVRTRb52: ['ACVRTR(b)', 'AC Voltage Time Relay 연동', '직류 구간 MCBR1 회로에 들어가요. 교류 전압이 들어오면(ACVRTR 여자) 열려서 직류 쪽 MCBR1 회로를 끊어요 → 전차선과 ADS · ADCg가 다르면 MCB 투입 안 됨.'],
  DCVRTRa52: ['DCVRTR(a)', 'DC Voltage Time Relay 연동', '직류 구간에서 DCVRTR 여자 → 닫혀 MCBR1 회로 연결. DC 구간은 강체 가선이라 Pan이 순간적으로 떨어져 DCVR이 잠깐 무여자돼도 시한계전기로 MCB가 차단되지 않아요.'],
  DCVRTRb52: ['DCVRTR(b)', 'DC Voltage Time Relay 연동', '직류 전압이 있으면 열려요. ① 교류 구간 MCBR1 회로 ② 교류 차단 회로: 103 → MCBN1 → 9 → <b>DCVRTR(b)</b> → ADCg(AC) / ArrOCR … → MCB-T. 직류 구간에서는 이 교류용 차단 회로를 막아요.'],
  PanPSc: ['PanPS1 · 2', 'Pantograph Pressure Switch', 'Pan 실린더로 가는 공기 압력으로 MCBR1 회로를 잇거나 끊는 <b>공기압력 스위치</b>. 정상 5㎏/㎠ (최소 4.4㎏/㎠). 두 Pan 중 하나라도 <b>4.2㎏/㎠ 이하</b>면 열려 MCBR1 무여자 → MCB 투입 안 됨 / 투입 중이면 차단 (동작 압력 4.2~4.4㎏/㎠, 교재 2.3.4.3). 눌러서 동작 · 복귀.'],
  UCORRb: ['UCORR(b)', 'Unit Cut-Out Repeat Relay (Unit 개방 반복계전기)', 'MTAR 복귀 불능으로 VCOS를 취급하면 UCORR 여자 → 열려서 MCB를 투입할 수 없어요 (교재 각주 24). 직류 구간에서는 동작하지 않아요. 눌러서 여자 · 무여자.'],
  MTARb: ['MTAR(b)', 'Main Transformer Aux-Relay (주변압기 보조계전기)', 'MTBMN · MTOMN이 OFF거나 MT 냉각 계통 고장이면 MTAR 여자 → 열려 MCBR1 무여자 → MCB 차단 · 투입 불가 (교재 각주 25). 고장 복귀는 <b>MCBOS → RS → MCBCS</b>. 눌러서 여자 · 무여자.'],
  MCBR1k: ['MCBR1 코일', 'MCB Relay 1 (주차단기 제1계전기)', '<b>MCB를 넣어도 되는 조건</b>이 모두 맞으면 여자: 7a(8a) → MCBN1(2)(a) → ADAR1(ADDR1)(a) → ACVRTR · DCVRTR → PanPS1 → PanPS2 → UCORR(b) → MTAR(b) → <b>MCBR1</b> → 100b2. 여자 → MCB-C 회로의 MCBR1(a) 닫힘. <b>MCB 투입 뒤 MCBR1이 무여자되면 MCBR1(b)로 MCB-T가 여자 → MCB 차단</b> (2.3.4.3 (3) 3)).'],
  MCBR1c: ['MCBR1 연동', 'MCB Relay 1', '(a): MCB-C 회로 · L1R 회로 — MCBR1이 여자여야 닫힘. (b): 차단 회로 — MCBR1이 무여자되면 닫혀 <b>MCB-T 여자</b> (교류 9선 쪽 · 직류 9m선 쪽 모두).'],
  MCBR2k: ['MCBR2 코일', 'MCB Relay 2 (주차단기 제2계전기)', 'MCB 투입이 끝나면 7a → ADAR1(a) → <b>MCBR2</b> → MCB(투입) → 접지로 여자, 이어서 <b>MCBR2(a)로 자기 유지</b> — 7선(8선)을 끊지 않는 한 MCB가 차단돼도 계속 여자 (2.3.4.3 (5)). 그래서 고장 · 사고로 차단된 뒤 원인이 없어져도 <b>MCB-C 회로의 MCBR2(b)가 열려 저절로 재투입되지 않아요</b> → MCBOS로 MCBR2를 풀고 MCBCS.'],
  MCBR2c52: ['MCBR2 연동', 'MCB Relay 2', '(a): MCBR2 자기 유지 · L1R 회로. (b) 두 개: MCB-C 회로 — MCBR2가 무여자여야 MCB-C가 여자, MCB 투입 → MCBR2 여자 → 열려 <b>MCB-C 무여자</b> (2.3.4.3 (6)).'],
  L1C: ['L1(C)', 'L1 차단 보조 접점 (기계적 보조 접점)', '<b>L1</b>(주회로 접촉기)이 <b>차단</b>되어 있을 때 닫혀요. ① MCB-C 회로: M′ · M차 L1이 차단돼 주회로가 구성되지 않은 상태에서만 MCB 투입 (2.3.4.3 (4) ③). ② 직류 차단 회로: 9m → ADCg(DC) → <b>M차 L1(C) → M′ L1(C)</b> → MCBR1(b) → MCB-T — L1이 먼저 부하를 끊은 뒤에 MCB-T 여자.'],
  L1R: ['L1R', 'L1 계전기 (L1 투입)', '직류 구간: 8a → ADDR1(a) → MCBR1(a) → MCBR2(a) → COR1(b) → <b>L1R</b> → 접지로 여자 → L1 투입. MCBOS · 단전 등으로 MCBR1 · 2가 무여자되면 L1R 무여자 → <b>L1 차단</b> (M차 L1R도 같이) (2.3.4.4 (1) 2) ③).'],
  MCBORa: ['MCBOR(a)', 'MCB Open Relay (주차단기 차단계전기)', 'M′차 · M차 <b>T.C.U</b> 안의 계전기로 CIN(103선) 전원으로 <b>항상 여자</b> → (a) 닫혀 MCB-C 회로 연결. CIN이 OFF거나 MT 2차 측 · C/I 고장이면 무여자 → 그 Unit MCB 투입 안 됨 (각주 29). 옆의 COR2(a)는 VCOS 때 이 접점을 우회해요. 눌러서 여자 · 무여자.'],
  MCBORb: ['MCBOR(b)', 'MCB Open Relay (주차단기 차단계전기)', '<b>사고 차단</b>: MT 2차 측 과부하 · 2차 측 접지 · C/I 전력변환소자 소손이면 MCBOR 무여자 → (b) 닫힘 → 103 → MCBN1 → DCVRTR(b) → ADCg(AC) → <b>MCBOR(b) → COR2(b)</b> → MCB-T → MCB 차단. M′차나 M차 어느 쪽이든 차단돼요. 눌러서 여자 · 무여자.'],
  COR2a: ['COR2(a)', 'Cut-out Relay 2 (차단계전기)', 'VCOS 취급 → COR2 여자 → 닫혀 MCBOR(a)를 우회 → 고장 C/I를 떼고 <b>MCB 투입</b> 가능 (2.3.4.4 (3) 2) ②).'],
  COR2b: ['COR2(b)', 'Cut-out Relay 2 (차단계전기)', 'MCBOR(b)와 직렬. VCOS 취급 → COR2 여자 → 열려 MCBOR 무여자에 의한 <b>MCB 차단을 막아요</b>.'],
  COR1b: ['COR1(b)', 'Cut-out Relay 1 (차단계전기)', 'L1R 회로. VCOS 취급 → COR1 여자 → 열려 그 차의 <b>L1 투입을 막아요</b> (고장 C/I 개방).'],
  SqR2b: ['SqR2(b)', 'Sequence Relay 2', '전부 또는 후부 운전실 <b>TEST SW</b>를 누르면 전체 M′ · M차 SqR1 · 2 여자 → (b) 열림 → <b>전체 MCB 투입 안 됨</b> (2.3.4.3 (4) ②). 눌러서 여자 · 무여자.'],
  Kx: ['K (차단 보조 접점)', 'K 접촉기 기계적 보조 접점', 'K가 <b>차단</b>되어 있을 때 닫혀요. L1(C)와 함께 주회로가 구성되지 않은 상태에서만 MCB를 투입하게 해요 (2.3.4.3 (4) ③).'],
  MCBC: ['MCB-C', 'MCB Close — MCB 투입 전자밸브 코일', '7a(8a) → ADCg → M차 [L1(C) → MCBOR(a) → SqR2(b) → K] → L1(C) → MCBOR(a) → SqR2(b) → K → MCBR1(a) → MCBR2(b) → MCBR2(b) → <b>MCB-C</b> → 접지. 여자 → 배기 통로 막고 공급 통로 열어 <b>5㎏/㎠ 공기</b>가 제어 실린더로 → 피스톤 · 70레버 · 주 레버 → 가동 전극이 고정 전극에 닿아 <b>MCB 투입</b> (그림 2-59). 투입 뒤 MCBR2(b)로 무여자 → 공기 배출, MCB는 레버로 투입 유지 (그림 2-62).'],
  MCBT: ['MCB-T', 'MCB Trip — 주차단기 차단 코일', '여자되면 Trip 로드 → Trip · Hook 레버 → 66레버 · 서포팅 레버 → 70레버 · 롤러가 빠지고 <b>신속 차단 스프링</b>의 힘으로 가동 전극이 열려 <b>MCB 차단</b> (그림 2-65). 보조 스위치 a접점이 열리면 MCB-T도 무여자.<br>교류: 103 → <b>MCBN1</b> → 9 → DCVRTR(b) → ADCg(AC) → MCBR1(b) / ACOCR(a) · MCBTR(b) / MCBOR(b) · COR2(b) / ArrOCR(a) → Dd → MCB-T → MCB(투입) → 접지<br>직류: 103 → <b>MCBN2</b> → 9m → ADCg(DC) → M차 L1(C) → L1(C) → MCBR1(b) → Dd → MCB-T<br>그래서 MCBN1(교류) · MCBN2(직류)가 차단되면 그 차는 <b>MCB 차단 불능</b>.'],
  ACOCRa: ['ACOCR(a)', 'AC Over Current Relay (교류과전류 계전기)', 'CT1이 <b>MT 1차 측 과전류</b>를 검지하면 여자 → 닫힘 → 9 → DCVRTR(b) → ADCg(AC) → ACOCR(a) → MCBTR(b) → MCB-T → <b>사고 차단</b> (각주 28). 눌러서 여자.'],
  MCBTRb: ['MCBTR(b)', 'MCB Time Relay (주차단기 시한계전기)', 'ACOCR(a)와 직렬. MCB 투입 · 교-교 절연 구간 통과 · 순간 단전 뒤 급전 때 <b>돌입전류</b>로 ACOCR이 동작해도 MCBTR이 0.5초 여자 상태 → (b) 열림 → 차단 안 돼요 (2.3.4.4 (3) 1) ②).'],
  MCBTR: ['MCBTR 코일', 'MCB Time Relay (주차단기 시한계전기)', '103 → MCBN1 → 9 → <b>ACVR(b) → ADAR1(a)</b> 또는 <b>MCB(차단 보조)</b> → MCBTR ∥ (Re – C) → 접지. MCB가 차단돼 있거나 교류 전압이 잠깐 없으면 여자, 조건이 풀려도 <b>콘덴서로 0.5초 더 여자</b> 유지 → 그동안 MCBTR(b)이 ACOCR 차단 회로를 열어 둬요.'],
  ACVRb52: ['ACVR(b)', 'AC Voltage Relay 연동', '교류 전압이 없으면(ACVR 무여자) 닫혀 MCBTR 여자 → 급전돼 ACVR이 다시 붙어도 MCBTR은 0.5초 더 여자 → 돌입전류로 인한 ACOCR 차단을 막아요.'],
  ArrOCRa: ['ArrOCR(a)', 'Arrester Over Current Relay (피뢰기과전류 계전기)', 'DC 1,500V 회로에 AC 25,000V가 들어오면 <b>DCArr</b>이 동작해 접지 → 그 전류를 CT2가 검지 → ArrOCR 여자 → 103 → MCBN1 → DCVRTR(b) → <b>ArrOCR(a)</b> → MCB-T → 사고 차단 (ADCg를 거치지 않음, 각주 30). 동작한 차는 완전 부동 취급 · 연장 급전. 눌러서 여자.'],
  Re52: ['Re', '저항기', 'MCBTR 코일과 병렬인 Re – C (콘덴서) 회로. 콘덴서에 충전된 전기로 MCBTR을 0.5초 동안 여자 상태로 유지해요.'],
  C52: ['C', '콘덴서', 'MCBTR 시한용 콘덴서. MCBTR 회로가 끊겨도 방전하면서 0.5초 동안 MCBTR을 붙잡아 둬요.'],
  MCBN2N: ['주차단기 제어 회로차단기 2 (직류 구간)', 'NFB for "MCB" — M′차 배전반', '직류 구간 MCB 제어용 NFB (교류 구간은 MCBN1). 103선 → MCBN2 → 9m선 → DCVR(a) → Re → DCVRTR (그림 2-42). 같은 9m선으로 MCB-T(차단 코일) 회로, 8a선 쪽으로 MCBR1(투입) 회로에도 들어가요. 차단(트립)되면 그 M′차는 DCVRTR 무여자 · MCB 투입 불능 · 차단 불능 → 직류 구간에서는 MCBN2(b)로 Pan이 하강해 부하를 끊어요 (그림 2-37).'],
  ACVRa43: ['교류전압계전기 연동 ACVR(a)', 'AC Voltage Relay', '교류 구간에서 Pan이 올라가면 ACVR 여자(그림 2-41) → 닫힘 → ACVRTR 여자, 콘덴서 C 충전.'],
  DCVRa43: ['직류전압계전기 연동 DCVR(a)', 'DC Voltage Relay', '직류 구간에서 Pan이 올라가면 DCVR 여자(그림 2-41) → 닫힘 → Re → DCVRTR 여자, 콘덴서 C 충전.'],
  ACVRTR: ['교류전압 시한계전기', 'AC Voltage Time Relay', '9선 → ACVR(a) → ACVRTR → 100b2. ACVR이 무여자돼도 콘덴서에 충전된 전기로 일정 시간 여자 유지. 연동은 AC등 회로와 MCB 제어회로에 써요.'],
  DCVRTR: ['직류전압 시한계전기', 'DC Voltage Time Relay', '9m선 → DCVR(a) → Re → DCVRTR → 100b2. DCVR이 무여자돼도 콘덴서에 충전된 전기로 일정 시간 여자 유지. 연동은 DC등 회로와 MCB 제어회로에 써요.'],
  ACVRTRc: ['교류전압 시한계전기 연동 ACVRTR(a)', 'AC Voltage Time Relay', '닫히면 103선 → PLPN → 130선 → ACVRTR(a) → 127선 → TC차 127선 → Dd → 127a선 → AC등(ACV) → HCR3(a) → 100선. MCB 투입 회로(MCBR1)에도 쓰여요: AC 구간 ACVRTR(a), DC 구간 ACVRTR(b).'],
  DCVRTRc: ['직류전압 시한계전기 연동 DCVRTR(a)', 'DC Voltage Time Relay', '닫히면 103선 → PLPN → 130선 → DCVRTR(a) → 126선 → TC차 126선 → Dd → 126a선 → DC등(DCV) → HCR3(a) → 100선. MCB 투입 회로(MCBR1)에도 쓰여요: DC 구간 DCVRTR(a), AC 구간 DCVRTR(b).'],
  DCVRTRs: ['DCVRTR(a) (코일과 병렬)', 'DC Voltage Time Relay 연동', '그림 2-42에서 DCVRTR 코일과 병렬로 DCVRTR(a) – Re가 그려져 있어요. DCVRTR이 여자되면 이 접점이 닫혀 Re가 코일과 병렬로 들어가요. 교재 본문에 따로 풀이는 없어요.'],
  C43: ['콘덴서', 'Capacitor', '시한계전기 쪽에 충전해 두었다가, ACVR · DCVR이 무여자되면 일정 시간 시한계전기를 여자 상태로 유지시킵니다. 화면에서는 2.5초쯤 유지.'],
  ACVLp: ['AC등 (전차선 전원 표시등)', 'AC Voltage Lamp', '교류 구간에서 Pan이 올라가면 전부 운전실에 점등 → 전차선 급전 상태와 Pan 상승 여부를 확인.'],
  DCVLp: ['DC등 (전차선 전원 표시등)', 'DC Voltage Lamp', '직류 구간에서 Pan이 올라가면 전부 운전실에 점등. 순서: ① 전차선 DC 1,500V → DCVR 여자 ② 103선 → DCVR(a) → DCVRTR 여자 ③ 103선 → DCVRTR(a) → DC등.'],
  MCBCS: ['주차단기 투입 스위치 (푸시버튼스위치)', 'MCB Close Switch', '전부 TC 103 → MCN → HCR3(a) → MCBCS → 1b → MCBHR(C) → 100a → MCBHR Set. 그러면 1선 → MCBHR(a) → 1d → EPanDS → 1e → ADS → 7 · 8선이 가압되어 ADCg가 절환돼요.'],
  MCBOS: ['주차단기 차단 스위치 (푸시버튼스위치)', 'MCB Open Switch', '103 → MCN → MCBOS → Dd → MCBHR(a) → MCBHR(O) → 100a → MCBHR Reset → 1선 MCB 제어회로 무가압.'],
  MC: ['주간제어기 (역전 핸들 접점)', 'Master Controller', '교재 그림의 MC(F · N · OFF · R) 접점 → 2선. 이 그림의 ADCg 절환과는 직접 관계없어 OFF로 두었어요 (교재에 이 부분 설명 없음).'],
  HCR2c: ['전부차 제어계전기 연동 HCR2(b)', 'Head Control Relay', '2선 → HCR2(b) → 2b → Dd → MCBHR(O). 전부 운전실은 HCR2가 여자되어 열려 있어요 (교재에 이 부분 설명 없음).'],
  ADCgA: ['ADCg AC 측 코일 (전자밸브)', 'ADCg AC', '7 → ADAN → 7a → MCB(차단) → 7b → ADCg AC 측 코일 → 100b3. 5㎏/㎠ 공기로 블레이드를 AC 측 고정 접촉부로 돌립니다.'],
  ADCgD: ['ADCg DC 측 코일 (전자밸브)', 'ADCg DC', '8 → ADDN → 8a → MCB(차단) → 8b → ADCg DC 측 코일 → 100b3. 공급 통로가 열려 5㎏/㎠ 공기가 실린더 좌측실로 → 피스톤이 밀고 블레이드가 60° 돌아 DC 측 고정 접촉부에 투입.'],
  ADCgx: ['ADCg 보조 접점', 'ADCg 기계적 보조 접점', '조작 로드로 움직이는 보조 스위치. ADCg가 DC 측이면 DC 쪽이 닫혀 ADDR1 · 2, AC 측이면 AC 쪽이 닫혀 ADAR1 · 2가 여자돼요.'],
  ADAR: ['교직절환 AC용 계전기', 'AC Selection Relay', 'ADCg가 AC 측일 때 여자. 연동은 MCB 투입 회로에 쓰여, 전차선 전원과 ADCg 위치가 다르면 MCB가 투입되지 않아요 (교재 각주 23).'],
  ADDR: ['교직절환 DC용 계전기', 'DC Selection Relay', 'ADCg가 DC 측일 때 여자. 연동은 MCB 투입 회로에 쓰여, 전차선 전원과 ADCg 위치가 다르면 MCB가 투입되지 않아요 (교재 각주 23).'],
});
Object.assign(DESC, {
  ATCN: ['ATC 회로 차단기', 'N.F.B For ATC', '103선 → ATCN → HCR(a) 또는 MS10(F · N · R) → ATCPSN → 전원 공급 장치. 눌러서 투입 · 차단.'],
  ATCPSN: ['ATC 전원 공급 회로 차단기', 'N.F.B for ATC Power Supply', '전원 공급 장치 입력 차단기. 운행 중 과부하로 차단되면 복귀하기 쉽도록 ATC 함에 ATCPSN 복귀 개폐문이 따로 있어요 (7.3.2.1). 눌러서 투입 · 차단.'],
  HCRatc: ['전부차 제어계전기 연동 HCR(a)', 'Head Control Relay', '그림 7-41에서 MS10(F.N.R)과 병렬. 전부 운전실(HCR 여자)이면 전·후진 핸들 위치와 관계없이 전원 공급 장치에 103선 전원을 줘요. 눌러서 전부 · 후부 운전실 바꾸기.'],
  MS10: ['주간제어기 전·후진 핸들 접점 MS10(F.N.R)', 'Master S/W', '전·후진 핸들이 F(전진) · N(중립) · R(후진)이면 닫히고 OFF에서만 열려요. 눌러서 핸들 위치 바꾸기 (OFF → F → N → R).'],
  MSF: ['주간제어기 전·후진 핸들 접점 M.S(F)', 'Master S/W', '전·후진 핸들이 F(전진) 위치일 때만 닫혀 수신기에 B32를 줘요 (그림 7-41). 눌러서 핸들 위치 바꾸기.'],
  ATCCOS: ['“ATC” 차단 스위치', 'ATC Cut-Out Switch', 'B32 → M.S(F) → ATCCOS → 수신기 (그림 7-41). 차단 취급하면 수신기 전원이 끊겨요. 실제로는 ATC 고장으로 복귀가 안 될 때 관제 승인을 받고 차단해 지령운전(45km/h 이하)을 해요 (7.3.6.2). 눌러서 정상 · 차단.'],
  PSU: ['전원 공급 장치', 'P.S.U : Power Supply Unit', '직류 인통선 103선의 DC 100V를 받아 인버터의 변압기(Trans) 작용으로 강압하고 정류해 DC 32V(B32 · N32)와 DC 15V(B15)를 만들어 수신기 · 속도비교기 · 차내 신호기 · 주요 계전기에 공급해요 (7.3.3.1).'],
  RCV: ['수신기', 'Receiver', 'Pick Up Coil이 받은 990Hz 지시속도 코드를 받아 판독기(Decoder)로 보내요. 전원은 B32 → M.S(F) → ATCCOS.'],
  SGD: ['속도비교기 (조속기)', 'Speed Governor Driver', '지시속도(Vp)와 실제속도(Vt)를 비교해 Vp > Vt면 출력이 나와 US를 여자시키고, Vp ≤ Vt면 출력이 없어 US 무여자 → ATC 상용 7단 제동 · 동력운전 차단 (7.3.2.2 · 7.3.3.4).'],
  RLY: ['ATC 주요 계전기', 'EBR · US · BA · ACK · YARD2 · VZ', 'ATC RACK 안 계전기들 (그림 7-41 표기 그대로). B32 · N32로 동작 전원을 받아요.'],
  ADU: ['차내 신호기', 'ADU : Aspect Display Unit', '지시속도(원형등) · 실제속도 · YARD등 · STOP등 · Alarm · 8초 Alarm. 구내에서 기동하면 YARD2가 설정되어 YARD등 점등 · 25km/h 현시 (7.3.3.7 · 7.3.3.8). B32 · N32와 B15를 받아요.'],
  USc: ['저속도 계전기 US', 'Under Speed Relay', '속도비교기 출력(Vp > Vt)으로 여자되어 동력운전 조건을 만들어요. 최초 여자는 제동 핸들 1~7단의 ACK(a)로, 그다음은 US(a)로 자기유지. 속도 초과(Vp < Vt)면 출력이 없어 무여자 → ATC 상용 7단 제동 · 동력운전 차단 (7.3.4.1).'],
  USa: ['저속도 계전기 연동 US(a)', 'Under Speed Relay', 'US가 여자되면 닫혀 ACK(a)와 병렬로 US 자기유지 회로를 만들어요. 그래서 제동 핸들을 완해해도 US가 유지돼요.'],
  USb: ['저속도 계전기 연동 US(b)', 'Under Speed Relay', 'US가 무여자(속도 초과)면 닫혀 Alarm 회로를 연결해요.'],
  ACKa: ['제동 확인 계전기 연동 ACK(a)', 'Brake Acknowledge Relay', '제동 핸들 1~7단(S5 접점)이면 ACK가 무조건 여자 → 닫혀 US를 최초로 여자시키고, 속도 초과 뒤 다시 여자시켜요. 그래서 기동할 때와 속도 초과 뒤에는 제동 핸들이 상용제동 위치에 있어야 해요. 눌러서 제동 핸들 1~7단 ↔ 완해.'],
  ACKb: ['제동 확인 계전기 연동 ACK(b)', 'Brake Acknowledge Relay', '확인 제동(제동 핸들 1~7단)으로 ACK가 여자되면 열려 Alarm 경보가 멈춰요. 제동 작용은 계속돼요. 눌러서 제동 핸들 1~7단 ↔ 완해.'],
  ALM: ['경보 (Alarm)', 'ADU 내장 경보 장치', '지시속도를 넘으면 즉시 “삐” 경보음이 울리고, 확인 제동(제동 핸들 1~7단)을 취급하면 멈춰요 (7.3.3.4 · 7.3.3.8).'],
  FLT: ['판독기 (지시속도 코드)', 'Decoder', '수신기 출력 가운데 정해진 코드(990Hz가 1초에 켜졌다 꺼지는 횟수)만 통과시켜 그 지시속도 계전기를 여자시켜요. 예: 1초에 5.0번 → 25KPH (7.3.3.2).'],
  KPH: ['지시속도 계전기', 'SC : Speed Command Relay', '25KPH · 40KPH · 60KPH. 맞는 코드가 오면 여자되어 Speed Governer GATE에 지시속도를 줘요.'],
  KPHa: ['지시속도 계전기 연동 (a)', 'SC : Speed Command Relay', '그 지시속도 계전기가 여자되면 닫혀 GATE에 지시속도를 넣어요. 교재 그림의 계전기 → GATE 선을 a접점으로 풀어 그렸어요 (해석).'],
  GATE: ['Speed Governer GATE', '속도비교기 입력', '여자된 지시속도 계전기로 지시속도(Vp)를 받아 속도비교기로 넘겨요.'],
  Vpin: ['지시속도 입력 Vp', '판독기 → 속도비교기', '여자된 지시속도 계전기 선이 속도비교기에 지시속도를 줘요. 숫자를 누르면 지시속도 코드가 바뀌어요.'],
  BtnP: ['역행 (동력운전)', '운전 취급 (그림에 없음)', 'US가 여자돼 있어야 동력운전이 돼요. 속도가 올라가요.'],
  BtnN: ['타행 · 제동 핸들 완해', '운전 취급 (그림에 없음)', '노치를 끄고 제동 핸들을 완해 위치로. ACK 무여자.'],
  BtnB: ['제동 핸들 1~7단 (확인 제동)', '운전 취급 (그림에 없음)', '제동 핸들 1~7단(S5 접점) → ACK 여자. 속도 초과 경보가 멈추고, 지시속도 아래로 떨어지면 ACK(a)로 US가 다시 여자돼요.'],
});
const KIND = { gate: '논리 · 측정 기기', td: '시한 기기 (Time Delay)', ld: '장치', flt: '판독기 (코드 주파수 필터)', ms: '주간제어기(역전 핸들) 캠 접점', sw: '스위치', bz: '경보 (Alarm)', btn: '운전 취급', c: '연동 (계전기 접점)', nfb: '회로 차단기', lgs: 'LGS 및 접지', pb: '푸시버튼 스위치', mc: '전자 접촉기 주 접점', coil: '계전기 · 접촉기 코일', lamp: '표시등', d: '다이오드', mot: '전동기', res: '저항', bk: '제동 제어기 접점', bat: '축전지', acmg: '조압기 (압력 스위치)', siv: '정지형 인버터', vm: '전압계', ads: '선택 스위치', mx: '기계적 보조 접점', pan: '팬터그래프', ptp: '계기용 변압기 1차', pts: '계기용 변압기 2차', brg: '정류기', cap: '콘덴서' };
function stateTxt(s, e) {
  const on = conducts(s, e);
  if (s.F.stTxt) { const t = s.F.stTxt(s, e, on); if (t) return t; }
  switch (e.k) {
    case 'nfb': case 'lgs': return s.st[e.id] ? '투입 (ON)' : '<b class="r">차단 (OFF)</b>';
    case 'sw': return e.grp ? `${e.grp} ${s.st[e.grp] ? '정상 위치' : '<b class="r">차단 취급</b>'} → 이 접점 ${on ? '<b class="g">닫힘</b>' : '열림'}${e.inv ? ' (차단 취급하면 닫히는 우회 접점)' : ''}` : s.st[e.id] ? '정상 (연결)' : '<b class="r">개방 (차단)</b>';
    case 'gate': return (e.txt && e.txt(s)) || (on ? '<b class="g">출력 ON</b>' : '출력 OFF');
    case 'td': if (e.off) return on ? (s.gt[e.id] > 0 ? `<b class="g">입력 끊김 · ${(e.td - s.gt[e.id]).toFixed(1)}초 더 출력 유지</b>` : '<b class="g">입력 있음 → 출력</b>') : '출력 없음';
      return on ? `<b class="g">${e.td}초 지남 → 출력</b>` : (s.gt[e.id] > 0 ? `입력 있음 · ${(e.td - s.gt[e.id]).toFixed(1)}초 뒤 출력` : '입력 없음');
    case 'ms': return `역전 핸들(MS) <b>${s.st.MS}</b> 위치 → 이 접점(${e.pos.join(' · ')} 위치에서 닫힘) ${on ? '<b class="g">닫힘</b>' : '열림'}`;
    case 'flt': return on ? `<b class="g">${e.f}Hz 코드와 일치 → 통과</b>` : `지금 코드 ${s.code}Hz → 이 판독기(${e.f}Hz)는 통과 안 함`;
    case 'bz': return s.cur.has(e) ? '<b class="r">경보음 울림 (삐 —)</b>' : '조용함';
    case 'ld': return (s.F.ldTxt && s.F.ldTxt(s, e)) || (s.cur.has(e) ? '<b class="g">전원 공급 중 (동작)</b>' : '전원 없음 (정지)');
    case 'bk': return (s.st[e.id] ? '제동 핸들 투입 → 접점 닫힘' : '제동 핸들 취거 → 접점 열림') + (s.fault.has(e.id) ? ' · <b class="r">접점 불량</b>' : '');
    case 'pb': { const p = !!s.st[e.grp || e.id], b = e.nc === 'b'; return (e.latch ? (p ? '<b class="r">취급 중</b> (수동 복귀 필요)' : '복귀 상태') : (p ? '누르는 중' : '뗀 상태')) + ` → ${b ? 'b' : 'a'}접점 ${on ? '닫힘 (연결)' : '열림'}`; }
    case 'mx': { const R = s.R[e.rel]; return `${R.nm} ${R.on ? '<b class="g">' + rTxt(R) + '</b>' : rTxt(R)} → 보조 접점 ${on ? '닫힘' : '열림'}`; }
    case 'ads': if (e.rel) { const R = s.R[e.rel]; return `${R.nm} ${R.on ? '<b class="g">' + rTxt(R) + '</b> → 위(a)쪽' : rTxt(R) + ' → 아래(b)쪽'} · 이 쪽 ${on ? '<b class="g">연결</b>' : '열림'}`; }
      return `<b class="g">${s.st[e.grp]} 위치</b> → ${e.pos} 쪽 ${on ? '연결' : '열림'}`;
    case 'pan': return s.st[e.id] ? '<b class="g">상승</b> (전차선에 닿음)' : '하강';
    case 'ptp': return s.cur.has(e) ? (s.sect === 'AC' ? '1차 AC 25,000V → 2차 AC 100V로 변환' : '1차 코일로 직류 전류가 흐름 (2차에는 전압이 생기지 않음)') : '무가압';
    case 'pts': return e.on && e.on(s) ? '<b class="g">AC 100V 출력</b>' : (s.sect === 'DC' ? '직류라 유도 안 됨 → 출력 없음' : '출력 없음');
    case 'brg': return s.cur.has(e) ? '<b class="g">교류 → 직류 정류 중</b>' : '출력 없음';
    case 'cap': return e.acpass ? (s.sect === 'AC' && s.lit.has(e) ? '교류는 통과 → DCVR 코일을 우회 (DCVR 여자 안 됨)' : '직류는 통과 못 함') : (s.lit.has(e) ? '충전됨' : '방전 상태');
    case 'c': { const R = s.R[e.rel]; return `${R.nm} ${R.on ? '<b class="g">' + rTxt(R) + '</b>' : rTxt(R)} → ${e.nc}접점 ${on ? '닫힘' : '열림'}`; }
    case 'mc': { const R = s.R[e.rel]; return `${R.nm} ${R.on ? '<b class="g">여자</b>' : '무여자'} → 주 접점 ${on ? '닫힘' : '열림'}`; }
    case 'coil': { const R = e.rel && s.R[e.rel]; return (s.fault.has(e.id) ? '<b class="r">코일 단선</b>' : s.cur.has(e) ? '<b class="g">여자</b> (전류 흐름)' : '무여자') + (R && R.keep ? ` · ${R.nm} 지금 <b>${rTxt(R)}</b> (Keep Relay라 전원이 끊겨도 유지)` : ''); }
    case 'lamp': return s.cur.has(e) ? '<b class="g">점등</b>' : '소등';
    case 'mot': return s.cur.has(e) ? '<b class="g">구동</b>' : '정지';
    case 'd': return s.fault.has(e.id) ? '<b class="r">고장 (개방)</b>' : '정상';
    case 'acmg': return `제1공기통 ${s.P1.toFixed(1)}㎏/㎠ → ${on ? '회로 연결' : '회로 차단'}` + (s.fault.has('ACMG') ? ' · <b class="r">고장</b>' : '');
    case 'bat': {
      const ri = s.M.E.find(x => x.k === 'ri' && x.b === e.a), I = ri && s.Vn ? (s.Vn[ri.a] || 0) - (s.Vn[ri.b] || 0) : 0;
      const base = s.batV > 0 ? `DC ${s.batV}V` : '<b class="r">전압 없음 (방전)</b>';
      return base + (ri && s.cur.has(ri) ? (I > 0 ? ' · <b class="g">충전 중 (SIV DC 100V)</b>' : ' · 103선에 공급 중') : '');
    }
    case 'siv': return s.fault.has(e.id) ? '<b class="r">고장 — 출력 없음</b>' : s.siv[e.id] ? '<b class="g">가동</b> → DC 100V (191선) · AC 3상 440V' : '정지 (기동 전)';
    case 'vm': { const v = nodeV(s, e.a); return v >= 0.5 ? `지시 <b class="${v > 95 ? 'g' : ''}">DC ${v.toFixed(0)}V</b>` : '지시 0V'; }
    default: return s.lit.has(e) ? '가압' : '무가압';
  }
}
/* ---------- 눌러 본 곳의 전압 · 압력 (실시간) ---------- */
let POP = null;
function shownEdge(s, e) {
  const v = s.vis[e.i]; if (!v) return 0;
  if (v.st === 'on') return 1;
  if (v.st === 'draw') return s.T >= v.t0 + v.dur * 0.5 ? 1 : 0;
  if (v.st === 'dead') return s.T < v.t0 ? 2 : 0;   // 2 = 아직 끊김이 닿기 전 (옛 전압)
  return 0;
}
function nodeV(s, k) {
  const M = s.M; if (!M.inc) { M.inc = {}; M.E.forEach(e => { (M.inc[e.a] = M.inc[e.a] || []).push(e); (M.inc[e.b] = M.inc[e.b] || []).push(e); }); }
  let v = 0;
  (M.inc[k] || []).forEach(e => { const st = shownEdge(s, e); if (st === 1) v = Math.max(v, (s.Vn || {})[k] || 0); else if (st === 2) v = Math.max(v, (s.Vold || {})[k] || 0); });
  return v;
}
function hvTxt(s, t) {
  const ac = s.sect === 'AC';
  switch (t) {
    case 'cat': case 'pri': return ac ? 'AC 25,000 V' : 'DC 1,500 V';
    case 'div': return ac ? '교류 (저항을 거친 전압 · 값은 교재에 없음)' : '직류 (저항으로 나뉜 전압 · 값은 교재에 없음)';
    case 'sec': return 'AC 100 V (PT 2차)';
    case 'rect': return '직류 (정류된 전압 · 값은 교재에 없음)';
    case 'dc1500': return 'DC 1,500 V';
    case 'd100': return 'DC 100 V';
    case 'ac440': return 'AC 3상 440 V 60Hz';
    case 'ac220': return 'AC 3상 220 V (변압기 1차 · 구형파)';
    case 'ac76': return 'AC 76 V (충전용 변압기 2차)';
    case 'fc': return '직류 (FC 초기충전 · 값은 교재에 없음)';
    case 'chop': return '직류 (쵸퍼 출력 · 값은 교재에 없음)';
    case 'ext': return 'AC 3상 440 V (외부 전원)';
    default: return '가압';
  }
}
const fV = v => v < 0.5 ? '<b class="v0">0 V</b>' : `<b class="v">DC ${v.toFixed(1)} V</b>`;
const fP = p => p < 0.05 ? '<b class="v0">0.0 ㎏/㎠</b>' : `<b class="v">${p.toFixed(2)} ㎏/㎠</b>`;
const row = (a, b) => `<div class="ap-row"><span>${a}</span><p>${b}</p></div>`;
function liveHtml(s) {
  if (!POP) return '';
  if (POP.t === 'w') {
    const e = s.M.E[POP.k], va = nodeV(s, e.a), vb = nodeV(s, e.b), v = Math.max(va, vb), flow = s.cur.has(e) && shownEdge(s, e) === 1;
    if (e.ln === 'ac') return row('전압', v >= 0.5 ? '<b class="v">AC 3상 440 V</b>' : '<b class="v0">0 V</b>') + row('상태', v >= 0.5 ? '가압 (SIV 출력)' : '무가압');
    if (s.F.hv) { const fl = s.cur.has(e) && shownEdge(s, e) === 1; return row('전압', v >= 0.5 ? `<b class="v">${hvTxt(s, e.vt)}</b>` : '<b class="v0">0 V</b>' + (e.vt === 'g' ? ' <span class="tiny dim">(접지)</span>' : '')) + row('상태', v >= 0.5 ? (fl ? '가압 · <b class="g">전류 흐름</b>' : '가압 (전류는 흐르지 않음)') : (fl ? '<b class="g">전류 흐름</b> → 접지로 돌아감' : '무가압')); }
    return row('전압', fV(v) + ` <span class="tiny dim">(${s.F.vref || '100선'} 기준)</span>`) + row('상태', v >= 0.5 ? (flow ? '가압 · <b class="g">전류 흐름</b>' : '가압 (전류는 흐르지 않음)') : '무가압');
  }
  if (POP.t === 'e') {
    const e = s.M.E[POP.k];
    if (e.k === 'bat') return row('지금', stateTxt(s, e)) + row('단자 전압', fV(s.supply || s.batV ? s.batV : 0));
    const va = nodeV(s, e.a), vb = nodeV(s, e.b), hi = Math.max(va, vb), lo = Math.min(va, vb);
    const load = /^(coil|lamp|mot|res|vm|ptp|brg|ld|bz)$/.test(e.k);
    if (s.F.hv) return row('지금', stateTxt(s, e)) + row('전압', hi >= 0.5 ? (load && hi - lo >= 0.5 ? '양단에 전압이 걸림 <span class="tiny dim">(값은 교재에 없음)</span>' : '가압') : '<b class="v0">0 V</b>');
    const vr = load ? row('양단 전압', fV(hi - lo) + (hi >= 0.5 ? ` <span class="tiny dim">(${hi.toFixed(1)} → ${lo.toFixed(1)} V)</span>` : ''))
      : row('양쪽 전압', `${fV(hi)} / ${fV(lo)}` + (hi - lo >= 0.5 ? ' <span class="tiny dim">→ 전압 차 있음 (열려 있음)</span>' : ''));
    return row('지금', stateTxt(s, e)) + vr;
  }
  if (POP.t === 'a') { const A = AIRD[POP.k]; return A ? A[3](s) : ''; }
  return '';
}
function openPop(s, head, x, y) {
  let el = document.getElementById('atspop');
  if (!el) { el = document.createElement('div'); el.id = 'atspop'; document.body.appendChild(el); }
  el.innerHTML = `<button class="ap-x" aria-label="닫기">×</button>${head}<div class="ap-live">${liveHtml(s)}</div>`;
  el.style.display = 'block';
  const Wd = el.offsetWidth, H = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(innerWidth - Wd - 8, x + 14)) + 'px';
  el.style.top = Math.max(8, Math.min(innerHeight - H - 8, y + 14)) + 'px';
  POP.el = el; POP.last = '';
}
function refreshPop(s) {
  if (!POP || !POP.el) return;
  if (POP.el.style.display === 'none' || POP.key !== s.key) { POP = null; return; }
  const h = liveHtml(s); if (h === POP.last) return; POP.last = h;
  const l = POP.el.querySelector('.ap-live'); if (l) l.innerHTML = h;
}
function showPop(s, i, x, y) {
  const e = s.M.E[i]; if (!e) return;
  const D = DESC[e.dk] || [e.lab, '', ''];
  POP = { t: 'e', k: i, key: s.key };
  openPop(s, `<div class="ap-h"><b>${e.lab}</b><em>${KIND[e.k] || ''}</em></div><div class="ap-n">${D[0]}${D[1] ? ' · ' + D[1] : ''}</div><p class="ap-d">${D[2]}</p>` + (e.click ? row('조작', '그림에서 이 기기를 눌러 바꿀 수 있어요.') : ''), x, y);
}
const LNAME = { '1': '1선 (MCB 제어)', '1b': '1b선 (MCBHR(C))', '1d': '1d선', '1e': '1e선', '2': '2선', '2b': '2b선', '7': '7선 (AC 측 선택)', '7a': '7a선', '7b': '7b선', '8': '8선 (DC 측 선택)', '8a': '8a선', '8b': '8b선', '9': '9선 (ACVRTR)', '9j': '9j선 (ACVR(a) 뒤 · ACVRTR)', '9m': '9m선 (DCVRTR)', '130': '130선 (PLPN 뒤 · 표시등 전원, 5장 그림 5-16)', '108': '108선 (Pan 상승 · PanR(C))', '109': '109선 (Pan 하강 · PanR(O))', '100d4': '100d4선 (귀선)', '100a': '100a선 (귀선)', '100b2': '100b2선 (귀선)', '100b3': '100b3선 (귀선)', '126': '126선 (DC등)', '126a': '126a선', '127': '127선 (AC등)', '127a': '127a선', '100': '100선 (귀선 · −)', '101': '101선 (축전지)', '102': '102선 (축전지 상시 가압)', '103': '103선 (제어 전원)', '104': '104선 (BatK 여자)', '105': '105a선', '106': '106선 (후부 TCR 여자)', '111': '111선 (ACM 제어)' };
Object.assign(LNAME, { B32: 'B32 (ATC 전원 DC 32V)', N32: 'N32 (ATC 전원 −)', B15: 'B15 (DC 15V)' });
// 선 이름: 선끼리만 이어진 묶음마다 가장 가까운 선 번호 글자(교재 표기)를 붙임
function wireName(M, e) {
  if (!M.wn) {
    M.wn = {};
    const labs = []; const re = /<text[^>]*x="([\d.]+)" y="([\d.]+)"[^>]*>(\d{3}[a-z]?\d*)(?: \([^<]*\))?<\/text>/g; let m;
    while ((m = re.exec(M.deco))) labs.push([+m[1], +m[2], m[3]]);
    const wl = M.E.filter(x => x.k === 'w' || x.k === 'jp'), par = {}, f = k => par[k] === k || par[k] == null ? (par[k] = k) : (par[k] = f(par[k]));
    const deg = {}; M.E.forEach(x => { if (x.k !== 'w' && x.k !== 'jp') { deg[x.a] = 1; deg[x.b] = 1; } });
    wl.forEach(x => { const ra = f(x.a), rb = f(x.b); par[ra] = rb; });
    const grp = {}; wl.forEach(x => { const r = f(x.a); (grp[r] = grp[r] || []).push(x); });
    const dseg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L2)); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); };
    Object.values(grp).forEach(g => {
      let best = null, bd = 70;
      labs.forEach(([lx, ly, t]) => g.forEach(x => { const pts = [M.N[x.a], ...(x.via || []), M.N[x.b]]; for (let i = 1; i < pts.length; i++) { const d = dseg(lx, ly - 4, pts[i - 1], pts[i]); if (d < bd) { bd = d; best = t; } } }));
      g.forEach(x => {
        let own = null, od = 26; const pts = [M.N[x.a], ...(x.via || []), M.N[x.b]];
        labs.forEach(([lx, ly, t]) => { for (let i = 1; i < pts.length; i++) { const d = dseg(lx, ly - 4, pts[i - 1], pts[i]); if (d < od) { od = d; own = t; } } });
        M.wn[x.i] = own || best;
      });
    });
  }
  return e.nm || M.wn[e.i] || e.ln;
}
function showWire(s, i, x, y) {
  const e = s.M.E[i]; if (!e) return;
  POP = { t: 'w', k: i, key: s.key };
  const nm = e.ln === 'ac' ? 'AC 3상 440V선 (SIV 출력)' : wireName(s.M, e);
  const dsc = e.ln === 'ac' ? 'SIV가 만든 AC 3상 440V가 지나가는 선(3가닥). 연장급전 때는 ESK로 이웃 구간에 공급됩니다.'
    : s.F.wdesc ? s.F.wdesc
    : s.F.hv ? '고압 회로. 전차선(DC 1,500V · AC 25,000V)과 PT 2차(AC 100V)는 교재 값이고, 저항 · 정류기를 거친 중간 전압은 교재에 값이 없어 숫자 없이 보여 줍니다.'
    : '누른 선의 전압이 실시간으로 바뀝니다. 축전지 전압은 DC 84V(또는 92.5V), 기동 후 SIV 출력은 DC 100V이고, 접점 · 스위치가 열리면 그 뒤로는 0 V가 됩니다.';
  openPop(s, `<div class="ap-h"><b>${LNAME[nm] || (/^\d/.test(nm) ? nm + '선' : nm)}</b><em>전선</em></div><p class="ap-d">${dsc}</p>`, x, y);
}
function showAir(s, k, x, y) {
  const A = AIRD[k]; if (!A) return;
  POP = { t: 'a', k, key: s.key };
  openPop(s, `<div class="ap-h"><b>${A[0]}</b><em>${A[1]}</em></div><p class="ap-d">${A[2]}</p>`, x, y);
}
const acmRun = s => [...s.cur].some(e => e.id === 'ACM');
const pC = s => acmRun(s) ? Math.min(s.P1 + 0.3, 9.0) : 0;
const flowTxt = on => on ? '<b class="g">공기 흐름</b>' : '흐름 없음';
const AIRD = {
  c: ['ACM 토출관', '공기관', 'ACM → 역지밸브 → 제1공기통. ACM이 압축한 공기가 지나가는 관입니다.', s => row('압력', fP(pC(s))) + row('상태', acmRun(s) ? '<b class="g">ACM 구동 → 압축 공기 보냄</b>' : 'ACM 정지')],
  p1: ['제1공기통 계통', '공기관', '제1공기통 → ACMG 실린더 · 역지밸브 → 감압밸브로 가는 관. 제1공기통과 같은 압력입니다.', s => row('압력', fP(s.P1)) + row('상태', flowTxt(s.rise && (s.rise.p1 || s.rise.p2)))],
  p2: ['감압 후 계통 (5㎏/㎠)', '공기관', '감압밸브 → 제2공기통 → 옥상 기기(ADCg · MCB · EGS · Pan) · EGSV · PanV · L1 · L2 · L3. 감압밸브가 5㎏/㎠로 맞춥니다.', s => row('압력', fP(s.P2)) + row('상태', flowTxt(s.rise && s.rise.p2))],
  mr: ['MR관 (주공기관)', '공기관', 'TC · T1차 CM이 만든 공기(9㎏/㎠). MCB 투입 후 ACM이 멈추면 MR관 → 역지밸브 → 제1공기통 → 감압밸브(5) → 제2공기통 → 각종 기기 순서로 공급됩니다.', s => row('압력', fP(s.MR)) + row('CM', s.R.MCBR2 && s.R.MCBR2.on ? '<b class="g">가동 (MCB 투입)</b>' : '정지 (MCB 투입 전)')],
  t1: ['제1공기통', '공기통', 'ACM 또는 MR관에서 온 공기를 모읍니다. 이 압력으로 ACMG가 ACM을 구동(6.5 이하) · 정지(7.5 이상)시킵니다. 누설과 제2공기통 보충으로 압력이 서서히 내려가고, 6.5㎏/㎠ 이하가 되면 ACMK 자기유지 회로로 ACM이 다시 돌아 채웁니다.', s => row('압력', fP(s.P1)) + row('ACMG', s.acmgClosed ? '회로 연결 → ACM 구동 가능' : '회로 차단 → ACM 정지') + row('변화', s.rise && s.rise.p1 ? '<b class="g">채워지는 중</b>' : s.leak1 ? '서서히 빠지는 중 (누설 · 제2공기통 보충)' : '그대로')],
  t2: ['제2공기통', '공기통', '감압밸브에서 5㎏/㎠로 낮춘 공기를 모아 M\u2032차 Pan · MCB · ADCg · EGS · L1 · L2 · L3에 공급합니다. 쓰거나 새면 감압밸브가 제1공기통 공기로 다시 5㎏/㎠까지 채웁니다.', s => row('압력', fP(s.P2)) + row('기기 동작', s.P2 >= 4.5 ? '<b class="g">가능</b>' : '압력 부족') + row('변화', s.rise && s.rise.p2 ? '<b class="g">채워지는 중 (감압밸브 열림)</b>' : s.leak2 ? '서서히 빠지는 중 (누설 · 기기 사용)' : '그대로')],
  cvA: ['역지밸브 (ACM 출구)', '역지밸브', 'ACM → 제1공기통 한 방향으로만 공기를 보냅니다. ACM이 멈추면 제1공기통 공기가 거꾸로 새지 않게 막습니다.', s => row('ACM 쪽', fP(pC(s))) + row('제1공기통 쪽', fP(s.P1)) + row('밸브', acmRun(s) ? '<b class="g">열림 (공기 통과)</b>' : '닫힘')],
  cvB: ['역지밸브 (제1공기통 → 감압밸브)', '역지밸브', '제1공기통 → 감압밸브 한 방향으로만 보냅니다.', s => row('들어오는 쪽', fP(s.P1)) + row('나가는 쪽', fP(Math.min(s.P1, Math.max(s.P2, s.P1)))) + row('밸브', s.rise && s.rise.p2 ? '<b class="g">열림 (공기 통과)</b>' : '닫힘 (압력 같음)')],
  cvM: ['역지밸브 (MR관 → 제1공기통)', '역지밸브', 'MR관 공기는 제1공기통 쪽으로만 들어갑니다. 그래서 ACM에서 압축한 공기는 M\u2032차에서만 쓰입니다 (교재 2.2 (5)).', s => row('MR 쪽', fP(s.MR)) + row('제1공기통 쪽', fP(s.P1)) + row('밸브', s.MR > s.P1 + 0.01 ? '<b class="g">열림 (MR → 제1공기통)</b>' : '닫힘')],
  rv: ['감압밸브', '압력 조정', '제1공기통 압력을 5㎏/㎠로 낮춰(압력 변환) 제2공기통으로 보냅니다. 교재 그림의 감압밸브는 작은 사각 상자이고, 꺾쇠(∧) 상자는 역지밸브입니다.', s => row('들어오는 압력', fP(s.P1)) + row('나가는 압력', fP(s.P2)) + row('설정', '5.0 ㎏/㎠')],
  sv: ['안전밸브', '안전밸브', 'ACM과 제1공기통 사이에 있습니다. ACMG가 고장 나 ACM이 계속 압축하면 일정 이상의 압력을 대기로 내보냅니다. 교재에는 동작 압력 값이 없어 8.5~9.0㎏/㎠에서 열리게 했습니다 (8.5부터 열리기 시작).', s => row('압력', fP(pC(s))) + row('밸브', s.vent ? '<b class="r">열림 → 대기로 배기 중</b>' : '닫힘') + row('여는 압력', '8.5 ~ 9.0 ㎏/㎠')],
  acmg: ['ACMG 압력 실린더', '조압기', '제1공기통 공기가 피스톤을 밀어 스프링을 누르면 막대가 접점을 엽니다. 7.5㎏/㎠ 이상 차단(ACM 정지), 6.5㎏/㎠ 이하 연결(ACM 구동).', s => row('실린더 압력', fP(s.P1)) + row('접점', s.acmgClosed ? '연결 (ACM 구동 회로)' : '차단') + (s.fault.has('ACMG') ? row('고장', '<b class="r">압력이 올라도 접점이 안 열림</b>') : '')],
  ADCg: ['ADCg', '교직절환기', 'M\u2032차 옥상. 교류 · 직류 구간에 맞춰 회로를 바꿉니다. 5㎏/㎠ 공기로 동작합니다.', s => row('공급 압력', fP(s.P2))],
  MCB: ['MCB', '주차단기', 'M\u2032차 옥상. 5㎏/㎠ 공기로 투입 · 차단 동작합니다.', s => row('공급 압력', fP(s.P2))],
  EGS: ['EGS', '비상 접지 스위치', 'M\u2032차 옥상. EGSV(전자밸브)를 거친 5㎏/㎠ 공기로 동작합니다.', s => row('공급 압력', fP(s.P2))],
  Pan: ['Pan', '팬터그래프', 'PanV1 · 2(전자밸브)가 열리면 제2공기통의 5㎏/㎠ 공기가 Pan 실린더에 들어가 상승합니다.', s => row('공급 압력', fP(s.P2))],
  svA: ['전자밸브 (ADCg)', '전자밸브', 'ADCg로 가는 공기를 열고 닫습니다.', s => row('들어오는 압력', fP(s.P2))],
  svM: ['전자밸브 (MCB)', '전자밸브', 'MCB로 가는 공기를 열고 닫습니다.', s => row('들어오는 압력', fP(s.P2))],
  EGSV: ['EGSV', '전자밸브', 'EGS로 가는 공기를 열고 닫는 전자밸브.', s => row('들어오는 압력', fP(s.P2))],
  PanV: ['PanV', 'Pan 전자밸브', '코일이 여자되면 배기 통로는 막고 공급 통로는 열어 제2공기통의 5㎏/㎠ 공기를 Pan 실린더로 보냅니다.', s => row('들어오는 압력', fP(s.P2))],
  PanPS: ['PanPS', '팬터그래프 압력 스위치', 'Pan으로 가는 공기 압력을 감지합니다.', s => row('감지 압력', fP(s.P2))],
  cock: ['차단 cock', '차단 콕', '평상시 열림. 닫으면 그 기기로 가는 공기를 끊습니다.', s => row('압력', fP(s.P2)) + row('콕', '열림')],
  L: ['L1 · L2 · L3', '차단기 (Line Breaker)', '주회로 차단기 L1 · L2 · L3. 5㎏/㎠ 공기로 동작합니다.', s => row('공급 압력', fP(s.P2))],
};
document.addEventListener('click', e => { const el = document.getElementById('atspop'); if (!el || el.style.display === 'none') return; if (e.target.closest && e.target.closest('.ap-x')) el.style.display = 'none'; }, false);
if (!document.getElementById('ckcss')) {
  const st = document.createElement('style'); st.id = 'ckcss';
  st.textContent = '.ckhit{fill:rgba(255,207,90,.04);stroke:rgba(255,207,90,.5);stroke-width:1.2;stroke-dasharray:4 3;cursor:pointer;pointer-events:all}.ckhit:hover{fill:rgba(255,207,90,.16);stroke:#ffcf5a;stroke-width:2}.cklb{fill:transparent;cursor:help;pointer-events:all}.cklb:hover{fill:rgba(255,255,255,.08)}#ckroot text{pointer-events:none}#cksym{pointer-events:none}#cksym [data-cka]{pointer-events:all}.ckwh{fill:none;stroke:transparent;stroke-width:14;pointer-events:stroke;cursor:crosshair}.ckwh:hover{stroke:rgba(255,255,255,.07)}.ckwb{fill:transparent;cursor:help;pointer-events:all}.ckwb:hover{fill:rgba(255,255,255,.05)}[data-cka]{cursor:help}[data-cka]:hover{filter:brightness(1.5)}#atspop .ap-live b.v{font-size:16px;color:#ffcf5a}#atspop .ap-live b.v0{font-size:16px;color:#8a939b}@keyframes ckrg{0%{opacity:1}100%{opacity:.1}}.ckrg{animation:ckrg .35s ease-in-out infinite alternate}@keyframes ckdash{to{stroke-dashoffset:-28}}.cksig{stroke-dasharray:9 5;animation:ckdash 1s linear infinite}';
  document.head.appendChild(st);
}

/* ---------- 장면 · 목차 ---------- */
/* =========================================================
   그림 2-81 축전지 방전 방지 회로 (TC-M′-T1-TC) — 2.5.1
   ========================================================= */
const T3 = 12;   // PDARTR 시한 3분 → 화면 12초
Object.assign(DESC, {
  PDARTR: ['축전지 방전 방지 시한 계전기 코일', 'PDARTR', '138선 → PDARTRN → PDARTR. 전 · 후부 TC차 · T1차 중 SIV가 1개만 기동되어 있어도 138선이 가압되어 여자돼요. SIV가 모두 정지하면 무여자 (그림 2-81).'],
  PDARTRb: ['PDARTR(b) 시한 연동', 'PDARTR', 'PDARTR이 무여자되고 3분 뒤 닫혀요(시한 연동). 제동 핸들 취거 조건(HCR4(b) · TCR1(b))이면 103선 → PanDN → HCR4(b) → TCR1(b) → PDARTR(b) → 109선 → 각 M\u2032차 PanR(O) · TC차 MCBHR(O) 여자 → Pan 하강. 화면은 3분을 12초로 줄였어요.'],
  PDARTRN: ['PDARTR 회로차단기', 'PDARTRN', '138선 → PDARTRN → PDARTR 코일 전원 (그림 2-81).'],
  HCR4b: ['전부차 제어계전기 연동 HCR4(b)', 'Head Control Relay', '제동 핸들을 투입한 전부 운전실에서 HCR이 여자되면 열려요. 제동 핸들을 취거하면 닫힘 → 방전 방지 회로 조건. 눌러서 그 운전실 제동 핸들 투입 · 취거.'],
  TCR1b81: ['후부차 제어계전기 연동 TCR1(b)', 'Tail Control Relay', '후부 운전실이 되면(TCR 여자) 열려요. 양쪽 운전실 모두 제동 핸들을 취거해야 HCR4(b) · TCR1(b)가 함께 닫혀 Pan 하강 회로가 구성돼요.'],
  SIVKa81: ['SIV 출력 접촉기 연동 SIVK(a)', 'SIVK', '103선 → PLPN → SIVK(a) → 138선. 그 차의 SIV가 가동(SIVK 투입)되면 닫혀 138선을 가압해요. 전 · 후부 TC차와 T1차에 있어요.'],
  PLPN81: ['지시등 회로차단기', 'NFB "Pilot Lamp"', '103선 → PLPN → SIVK(a) → 138선 (그림 2-81). 138선은 운전실 SIV등과 PDARTR로 가요.'],
  MC82: ['주간제어기 (전 · 후진 핸들)', 'Master Controller', '전진(F)이면 103 → MCN → HCR3(a) → MC(F) → 2선. 운전실 교환에서 신 운전실이 전진 위치로 하면 2선 → 도착 운전실 HCR(b) → Dd → MCBHR(O) → 도착 운전실 쪽 MCB 투입 회로가 차단돼요 (2.5.2.2). 눌러서 OFF · 전진.'],
  HCR2c82: ['전부차 제어계전기 연동 HCR(b)', 'Head Control Relay', '제동 핸들을 취거한 운전실은 HCR 무여자 → HCR(b) 닫힘. 신 운전실 2선 → 도착 운전실 HCR(b) → Dd → MCBHR(O). 제동 핸들을 투입한 운전실은 열려 있어요. 눌러서 그 운전실 제동 핸들 투입 · 취거.'],
  HCR3c82: ['전부차 제어계전기 연동 HCR3(a)', 'Head Control Relay', '제동 핸들을 투입한 운전실만 닫혀요 → 그 운전실에서만 MCBCS · MC(2선) 취급이 돼요. 눌러서 그 운전실 제동 핸들 투입 · 취거.'],
});
function pan81(s) {
  const p = (s.pan && s.pan[1]) || 0, yh = 392 - p * 50, ym = (yh + 400) / 2, up = p >= 0.98, c = up ? YEL : INK;
  const cc = s.cat === false ? '#5b636b' : COL.ac;
  return `<line x1="600" y1="334" x2="880" y2="334" style="stroke:${cc};stroke-width:2.4${s.cat === false ? ';stroke-dasharray:10 6' : ''}"/>`
    + `<text x="604" y="326" class="tiny" style="fill:${s.cat === false ? RED : cc}">${s.cat === false ? '전차선 단전' : '전차선 AC 25,000V'}</text>`
    + `<rect x="672" y="400" width="56" height="10" style="fill:#0b0d0f;stroke:${INK};stroke-width:1.4"/>`
    + `<path d="M700 400 L682 ${ym.toFixed(1)} L700 ${(yh + 5).toFixed(1)} L718 ${ym.toFixed(1)} Z" style="fill:none;stroke:${c};stroke-width:2"/>`
    + `<path d="M673 ${(yh + 7).toFixed(1)} Q670 ${yh.toFixed(1)} 678 ${yh.toFixed(1)} H722 Q730 ${yh.toFixed(1)} 727 ${(yh + 7).toFixed(1)}" style="fill:none;stroke:${c};stroke-width:3"/>`
    + `<text x="740" y="396" class="tiny" style="fill:${up ? GRN : p > 0.01 ? YEL : '#8a939b'}">Pan ${up ? '상승' : p > 0.01 ? (s.panDir > 0 ? '상승 중' : '하강 중') : '하강'}</text>`;
}
FIGS['81'] = {
  title: '[그림 2-81] 축전지 방전 방지 회로 (TC-M\u2032-T1-TC)', def: 'park', batV: 100, sect: 'AC', spd: 2, view: [1800, 830],
  relays: {
    SIVK_L: { nm: 'SIVK (전부 TC)', ext: 1, t1: '투입 (SIV 가동)', t0: '개방 (SIV 정지)' }, SIVK_T: { nm: 'SIVK (T1)', ext: 1, t1: '투입 (SIV 가동)', t0: '개방 (SIV 정지)' }, SIVK_R: { nm: 'SIVK (후부 TC)', ext: 1, t1: '투입 (SIV 가동)', t0: '개방 (SIV 정지)' },
    PDARTR_L: { nm: 'PDARTR (전부 TC)', def: 1, offDelay: T3, t1: '여자', t0: '무여자 (3분 지남)' }, PDARTR_R: { nm: 'PDARTR (후부 TC)', def: 1, offDelay: T3, t1: '여자', t0: '무여자 (3분 지남)' },
    HCR4_L: { nm: 'HCR4 (전부 TC)', ext: 1, t1: '여자 (제동 핸들 투입)', t0: '무여자 (제동 핸들 취거)' }, TCR1_L: { nm: 'TCR1 (전부 TC)', ext: 1, hide: 1 },
    HCR4_R: { nm: 'HCR4 (후부 TC)', ext: 1, hide: 1 }, TCR1_R: { nm: 'TCR1 (후부 TC)', ext: 1, t1: '여자 (후부 운전실)', t0: '무여자 (제동 핸들 취거)' },
    PanR: { nm: 'PanR (M\u2032)', keep: 1, def: 1, t1: 'Set', t0: 'Reset' },
    MCBHR_L: { nm: 'MCBHR (전부 TC)', keep: 1, def: 1, t1: 'Set', t0: 'Reset' }, MCBHR_R: { nm: 'MCBHR (후부 TC)', keep: 1, def: 1, hide: 1, t1: 'Set', t0: 'Reset' },
  },
  sc: {
    park: { n: '유치 중 — 제동 핸들 취거 · 기동 상태 (MCB 투입 · SIV 가동)', rel: { SIVK_L: 1, SIVK_T: 1, SIVK_R: 1 } },
    cut: { n: '유치 중 전차선 단전 → MCB 차단 · SIV 정지 → 3분 뒤 Pan 하강', rel: { SIVK_L: 1, SIVK_T: 1, SIVK_R: 1 }, go: [[1.5, 'cat:x:0']] },
    back: { n: '단전 뒤 급전돼도 MCB 재투입 안 됨 → 그대로 방전 방지 동작', rel: { SIVK_L: 1, SIVK_T: 1, SIVK_R: 1 }, go: [[1.5, 'cat:x:0'], [6, 'cat:x:1']] },
    run: { n: '운행 중 단전 (제동 핸들 투입) → 방전 방지 회로 동작 안 함', rel: { SIVK_L: 1, SIVK_T: 1, SIVK_R: 1, HCR4_L: 1, TCR1_R: 1 }, go: [[1.5, 'cat:x:0']] },
    one: { n: 'SIV 1개(T1)만 가동 → 138선 가압 → PDARTR 여자 유지', rel: { SIVK_T: 1 }, fault: ['SIV_L', 'SIV_R'] },
    rec: { n: '방전 방지 동작 뒤 → 제동 핸들 투입 → Pan 상승 → MCB 투입 (다시 기동)', rel: { PanR: 0, MCBHR_L: 0, MCBHR_R: 0 }, cat: 1, pdar: 1, go: [[2, 'hdl:x:1'], [4.5, 'panup:x:1'], [10, 'mcb:x:1']] },
  },
  init(s) {
    s.pan = { 1: s.R.PanR.on ? 1 : 0 }; s.mcb = !s.sc.pdar; s.bat = 100;
    if (s.sc.pdar) { s.batV = 0; s.dead103 = 1; }
  },
  cmd(s, a, id, v) {
    if (a === 'hdl') { s.R.HCR4_L.on = s.R.TCR1_R.on = v === '1'; if (s.dead103) { s.dead103 = 0; s.batV = 100; } logEv(s, v === '1' ? '전부 운전실 제동 핸들 투입 → HCR4 · 후부 TCR1 여자 → 103선 가압' : '제동 핸들 취거 → HCR4 · TCR1 무여자'); update(s); return true; }
    if (a === 'panup') { s.R.PanR.on = true; logEv(s, 'PanUS → PanR(C) → PanR Set → Pan 상승'); update(s); return true; }
    if (a === 'mcb') { s.mcb = true; s.R.MCBHR_L.on = true; logEv(s, 'MCBCS → MCB 투입 → SIV 기동'); update(s); return true; }
    return false;
  },
  act(s, e, how) {
    if (how !== 'down') return false;
    const m = /^(HCR4|TCR1)b_(L|R)$/.exec(e.id); if (!m) return false;
    const L = m[2] === 'L', on = !(L ? s.R.HCR4_L.on : s.R.HCR4_R.on);
    s.R.HCR4_L.on = L && on; s.R.TCR1_R.on = L && on; s.R.HCR4_R.on = !L && on; s.R.TCR1_L.on = !L && on;
    if (on && s.dead103) { s.dead103 = 0; s.batV = 100; }
    logEv(s, on ? `${L ? '왼쪽' : '오른쪽'} TC 제동 핸들 투입 → HCR4 · 반대쪽 TCR1 여자 (b접점 열림)` : '제동 핸들 취거 → HCR4(b) · TCR1(b) 닫힘'); update(s); return true;
  },
  tick(s, dt) {
    const want = s.cat !== false && s.mcb && s.pan[1] >= 0.98 && s.batV > 0;
    if (s.cat === false && s.mcb) { s.mcb = false; logEv(s, '전차선 단전 → 전체 MCB 차단 (급전돼도 재투입 안 됨)'); }
    [['L', 'SIV_L'], ['T', 'SIV_T'], ['R', 'SIV_R']].forEach(([k, f]) => { const R = s.R['SIVK_' + k], w = want && !s.fault.has(f); if (R.on !== w) { R.on = w; logEv(s, `${R.nm} ${w ? '투입' : '개방 — SIV 정지'}`); update(s); } });
    const pv = s.M.E.some(e => (e.id === 'PanV1' || e.id === 'PanV2') && s.cur.has(e) && shownEdge(s, e) === 1), p0 = s.pan[1];
    s.pan[1] = Math.max(0, Math.min(1, p0 + (pv ? dt / PANUP : -dt / PANDN))); s.panDir = pv ? 1 : -1;
    if (s.pan[1] !== p0) { this.paint(s); if (s.pan[1] <= 0 && p0 > 0) logEv(s, 'Pan 하강 완료'); if (s.pan[1] >= 0.98 && p0 < 0.98) logEv(s, 'Pan 상승 완료'); }
    // Pan 하강 → PanR 연동으로 유지되던 103선 가압 회로 차단 (제동 핸들 취거 상태)
    const hdl = s.R.HCR4_L.on || s.R.HCR4_R.on;
    if (!s.dead103 && !hdl && !s.R.PanR.on && s.pan[1] <= 0 && s.batV > 0) { s.dead103 = 1; s.batV = 0; logEv(s, 'PanR 연동이 103선 가압 회로 차단 → 축전지 방전 방지'); update(s); }
    if (s.batV > 0 && !Object.keys(s.R).some(k => /^SIVK/.test(k) && s.R[k].on)) s.bat = Math.max(0, s.bat - dt * 1.2);
    else if (s.batV > 0) s.bat = Math.min(100, s.bat + dt * 2);
  },
  paint(s) { const g = s.root && s.root.querySelector('#ck81pan'); if (g) g.innerHTML = pan81(s); },
  build(M) {
    M.defc = COL['103'];
    [580, 900, 1220].forEach(x => M.deco += dashV(x, 30, 820));
    [['TC', 290], ['M\u2032', 740], ['T1', 1060], ['TC', 1510]].forEach(([t, x]) => M.deco += tx(x, 40, t, 'lbl b', 'middle'));
    M.src.push(nd(M, [250, 110]));
    bus(M, '103', 110, [250, 360, 440, 'J580', 640, 'J900', 1000, 'J1220', 1360, 1440]);
    bus(M, '138', 430, [380, 440, 'J580', 'J900', 1000, 'J1220', 1360, 1420]);
    bus(M, '109', 730, [300, 520, 'J580', 700, 'J900', 'J1220', 1280, 1500]);
    M.deco += tx(256, 104, '103') + tx(1450, 104, '103') + tx(470, 424, '138') + tx(1300, 424, '138') + tx(330, 724, '109') + tx(1460, 724, '109');
    M.deco += tx(374, 434, '← SIV등', 'tiny dim', 'end') + tx(1426, 434, 'SIV등 →', 'tiny dim');
    // 양쪽 TC (오른쪽은 좌우 대칭)
    [['L', false], ['R', true]].forEach(([k, mir]) => {
      const X = x => mir ? 1800 - x : x, P = (x, y) => [X(x), y], an = mir ? 'end' : 'start', an2 = mir ? 'start' : 'end';
      // 102 → BatKN1 → PanDS → 109
      M.src.push(nd(M, P(40, 60)));
      Cp(M, 'nfb', 'BatKN1_' + k, P(40, 60), P(40, 170), { ln: '102', at: 115, lab: 'BatKN1', click: 1, dk: 'BatKN1', rot: 1 });
      W(M, P(40, 170), P(40, 190), '102');
      Cp(M, 'pb', 'PanDS_' + k, P(40, 190), P(130, 190), { ln: '109', lab: 'PanDS', click: 1, dk: 'PanDS', lp: [0, -26, 'middle'] });
      W(M, P(130, 190), P(300, 190), '109'); W(M, P(300, 190), P(300, 300), '109'); W(M, P(300, 300), P(300, 650), '109'); W(M, P(300, 650), P(300, 730), '109');
      M.deco += tx(X(48), 56, '102', 'tiny', an);
      // 103 → PanDN → EPanDS → 109 / → HCR4(b) → TCR1(b) → PDARTR(b) → 109
      Cp(M, 'nfb', 'PanDN_' + k, P(360, 110), P(360, 230), { at: 170, lab: 'PanDN', click: 1, dk: 'PanDN', rot: 1 });
      W(M, P(360, 230), P(360, 300), '103');
      Cp(M, 'pb', 'EPanDS_' + k, P(360, 300), P(300, 300), { ln: '109', grp: 'EPanDS_' + k, latch: 1, lab: 'EPanDS', click: 1, dk: 'EPanDS', lp: [0, -26, 'middle'] });
      W(M, P(360, 300), P(360, 330), '103');
      Cp(M, 'c', 'HCR4b_' + k, P(360, 330), P(360, 410), { ln: '103', rel: 'HCR4_' + k, nc: 'b', lab: 'HCR4', dk: 'HCR4b', click: 'HCR4_' + k, rot: 1 });
      W(M, P(360, 410), P(360, 450), '103');
      Cp(M, 'c', 'TCR1b_' + k, P(360, 450), P(360, 530), { ln: '103', rel: 'TCR1_' + k, nc: 'b', lab: 'TCR1', dk: 'TCR1b81', click: 'TCR1_' + k, rot: 1 });
      W(M, P(360, 530), P(360, 560), '103');
      Cp(M, 'c', 'PDARTRb_' + k, P(360, 560), P(360, 640), { ln: '109', rel: 'PDARTR_' + k, nc: 'b', lab: 'PDARTR', dk: 'PDARTRb', rot: 1 });
      M.deco += tx(X(368), 660, '시한 3분', 'tiny yel', an);
      W(M, P(360, 640), P(300, 650), '109', [P(360, 650)]);
      M.deco += tx(X(292), 260, '109', 'tiny', an2);
      // 103 → PLPN → SIVK(a) → 138 → PDARTRN → PDARTR
      Cp(M, 'nfb', 'PLPN_' + k, P(440, 110), P(440, 220), { at: 165, lab: 'PLPN', click: 1, dk: 'PLPN81', rot: 1 });
      W(M, P(440, 220), P(440, 260), '103');
      Cp(M, 'c', 'SIVKa_' + k, P(440, 260), P(440, 340), { ln: '138', rel: 'SIVK_' + k, nc: 'a', lab: 'SIVK', dk: 'SIVKa81', rot: 1 });
      W(M, P(440, 340), P(440, 430), '138');
      W(M, P(440, 430), P(440, 460), '138');
      Cp(M, 'nfb', 'PDARTRN_' + k, P(440, 460), P(440, 560), { ln: '138', at: 510, lab: 'PDARTRN', click: 1, dk: 'PDARTRN', rot: 1 });
      W(M, P(440, 560), P(440, 580), '138');
      Cp(M, 'coil', 'PDARTRc_' + k, P(440, 580), P(440, 660), { ln: '138', rel: 'PDARTR_' + k, lab: 'PDARTR', dk: 'PDARTR', rot: 1 });
      W(M, P(440, 660), P(440, 680), '100'); GND(M, P(440, 680));
      // 109 → Dd → MCBHR(O)
      Cp(M, 'd', 'DdHR_' + k, P(520, 730), P(520, 680), { ln: '109', lab: 'Dd', dk: 'Dd', rot: 1 });
      W(M, P(520, 680), P(520, 660), '109');
      Cp(M, 'coil', 'MCBHRO_' + k, P(520, 660), P(520, 580), { ln: '109', rel: 'MCBHR_' + k, kr: 'O', lab: 'MCBHR(O)', dk: 'MCBHRO', rot: 1 });
      W(M, P(520, 580), P(520, 560), '100'); W(M, P(520, 560), P(556, 600), '100', [P(556, 560)]); GND(M, P(556, 600));
    });
    // M′: 103 → PanVN → PanR(a) → PanV1 · 2 / 109 → PanR(O)
    Cp(M, 'nfb', 'PanVN', [640, 110], [640, 220], { at: 165, lab: 'PanVN', click: 1, dk: 'PanVN', rot: 1 });
    W(M, [640, 220], [640, 260], '103');
    Cp(M, 'c', 'PanRv', [640, 260], [710, 260], { rel: 'PanR', nc: 'a', lab: 'PanR', dk: 'PanRk', click: 'PanR' });
    W(M, [710, 260], [740, 260], '103'); W(M, [740, 260], [740, 220], '103');
    Cp(M, 'coil', 'PanV1', [740, 220], [820, 220], { lab: 'PanV1', dk: 'PanV' });
    Cp(M, 'coil', 'PanV2', [740, 260], [820, 260], { lab: 'PanV2', dk: 'PanV', lp: [0, 30, 'middle'] });
    W(M, [820, 220], [850, 220], '100d4'); W(M, [850, 220], [850, 260], '100d4'); W(M, [820, 260], [850, 260], '100d4'); W(M, [850, 260], [850, 290], '100d4'); GND(M, [850, 290]);
    W(M, [700, 730], [700, 640], '109');
    Cp(M, 'coil', 'PanRO', [700, 640], [780, 640], { ln: '109', rel: 'PanR', kr: 'O', lab: 'PanR(O)', dk: 'PanRO' });
    W(M, [780, 640], [820, 640], '100'); W(M, [820, 640], [820, 680], '100'); GND(M, [820, 680]);
    M.deco += `<path d="M675 274 V600 H740 V622" style="fill:none;stroke:#8a939b;stroke-width:1.1;stroke-dasharray:3 4"/>`;
    M.deco += `<g id="ck81pan"></g>`;
    // T1: 103 → PLPN → SIVK(a) → 138
    Cp(M, 'nfb', 'PLPN_T', [1000, 110], [1000, 220], { at: 165, lab: 'PLPN', click: 1, dk: 'PLPN81', rot: 1 });
    W(M, [1000, 220], [1000, 260], '103');
    Cp(M, 'c', 'SIVKa_T', [1000, 260], [1000, 340], { ln: '138', rel: 'SIVK_T', nc: 'a', lab: 'SIVK', dk: 'SIVKa81', rot: 1 });
    W(M, [1000, 340], [1000, 430], '138');
    LNALL(M);
  },
  meter(s) {
    const R = s.R, nS = ['L', 'T', 'R'].filter(k => R['SIVK_' + k].on).length;
    const pd = ['L', 'R'].map(k => R['PDARTR_' + k]).find(r => r.pend && !r.pend.want);
    const left = pd ? Math.min(T3, Math.max(0, pd.pend.at - s.T)) : 0, real = Math.round(left * 180 / T3);
    const pdt = pd ? `<tspan style="fill:${YEL}">시한 진행 — 남은 ${Math.floor(real / 60)}분 ${real % 60}초 (화면 ${left.toFixed(0)}초)</tspan>` : R.PDARTR_L.on || R.PDARTR_R.on ? `<tspan style="fill:${GRN}">여자</tspan>` : `<tspan style="fill:${RED}">무여자 → b접점 닫힘</tspan>`;
    const b = s.dead103 ? `<tspan style="fill:${GRN}">103선 차단 — 방전 방지</tspan>` : nS ? `<tspan style="fill:${GRN}">충전 중</tspan>` : `<tspan style="fill:${RED}">방전 중 ${s.bat.toFixed(0)}%</tspan>`;
    return `전차선 ${s.cat === false ? `<tspan style="fill:${RED}">단전</tspan>` : '급전'} · MCB ${s.mcb ? '투입' : `<tspan style="fill:${RED}">차단</tspan>`} · SIV ${nS}/3 가동 · PDARTR ${pdt} · 축전지 ${b}`;
  },
};

/* =========================================================
   2.5.2 운전실 교환 — 그림 2-52 MCB 전체 회로 + 신(新) 운전실 TC (그림 2-82 대신)
   왼쪽 TC = 도착 운전실, 오른쪽 TC = 신 운전실. 그림 2-64 차단 회로 자리는 신 운전실로 바꾸고, MCB 차단은 동작만 반영.
   ========================================================= */
function tcCab(M, ox, sf) {
  const P = (x, y) => [x + ox, y], X = x => x + ox, I = n => n + sf, r = n => n + sf;
  Cp(M, 'nfb', I('MCN'), P(60, 70), P(60, 200), { at: 135, lab: 'MCN', click: 1, dk: 'MCN' });
  W(M, P(60, 200), P(60, 250), '103'); W(M, P(60, 250), P(60, 330), '103'); W(M, P(60, 330), P(60, 560), '103');
  W(M, P(60, 250), P(90, 250), '103');
  Cp(M, 'c', I('HCR3a'), P(90, 250), P(160, 250), { rel: r('HCR3'), nc: 'a', lab: 'HCR3', click: r('HCR3'), dk: 'HCR3c82' });
  W(M, P(160, 250), P(190, 250), '103'); W(M, P(190, 250), P(220, 250), '103');
  Cp(M, 'c', I('MCc'), P(220, 250), P(320, 250), { ln: '2', rel: r('MC'), nc: 'a', lab: 'MC', dk: 'MC82', click: r('MC'), lp: [0, -30, 'middle'] });
  M.deco += `<rect x="${X(206)}" y="214" width="128" height="56" style="fill:none;stroke:#8a939b;stroke-width:1.1;stroke-dasharray:3 3"/>` + tx(X(270), 266, 'F N OFF R', 'tiny dim', 'middle');
  W(M, P(320, 250), P(400, 250), '2'); W(M, P(400, 250), P(400, 175), '2'); M.deco += tx(X(380), 244, '2', 'tiny', 'middle');
  W(M, P(400, 250), P(400, 360), '2');
  Cp(M, 'c', I('HCR2b'), P(400, 360), P(400, 410), { ln: '2', rel: r('HCR2'), nc: 'b', lab: 'HCR', dk: 'HCR2c82', click: r('HCR2') });
  W(M, P(400, 410), P(400, 490), '2b'); W(M, P(400, 490), P(230, 490), '2b'); M.deco += tx(X(408), 470, '2b');
  Cp(M, 'd', I('Dd2b'), P(230, 490), P(230, 560), { ln: '2b', lab: 'Dd', dk: 'Dd', lp: [-16, 5, 'end'] });
  W(M, P(60, 330), P(220, 330), '1');
  Cp(M, 'c', I('MCBHRa'), P(220, 330), P(290, 330), { ln: '1', rel: r('MCBHR'), nc: 'a', lab: 'MCBHR', dk: 'MCBHRc' });
  W(M, P(290, 330), P(310, 330), '1d');
  Cp(M, 'pb', I('EPanDS_b'), P(310, 330), P(380, 330), { ln: '1e', nc: 'b', grp: I('EPanDS'), latch: 1, lab: 'EPanDS', click: 1, dk: 'EPanDS', lp: [0, -34, 'middle'] });
  W(M, P(380, 330), P(440, 330), '1e');
  Cp(M, 'ads', I('ADS_AC'), P(440, 330), P(500, 305), { ln: '7', grp: I('ADS'), pos: 'AC', tp: [8, -4] });
  Cp(M, 'ads', I('ADS_DC'), P(440, 330), P(500, 355), { ln: '8', grp: I('ADS'), pos: 'DC', lab: 'ADS', click: 1, dk: 'ADS', box: [X(428), 290, 96, 80], lp: [0, -60, 'middle'], tp: [8, 14] });
  W(M, P(500, 305), P(530, 105), '7', [P(530, 305)]);
  W(M, P(500, 355), P(560, 140), '8', [P(560, 355)]);
  M.deco += tx(X(120), 324, '1') + tx(X(300), 322, '1d', 'tiny', 'middle') + tx(X(420), 322, '1e', 'tiny', 'middle');
  W(M, P(190, 250), P(190, 430), '103');
  Cp(M, 'pb', I('MCBCS'), P(190, 430), P(250, 430), { ln: '1b', lab: 'MCBCS', click: 1, dk: 'MCBCS' });
  W(M, P(250, 430), P(280, 430), '1b'); M.deco += tx(X(265), 422, '1b', 'tiny', 'middle');
  Cp(M, 'coil', I('MCBHR_C'), P(280, 430), P(360, 430), { ln: '1b', rel: r('MCBHR'), kr: 'C', lab: 'MCBHR(C)', dk: 'MCBHRC' });
  W(M, P(360, 430), P(620, 560), '100a', [P(620, 430)]);
  W(M, P(60, 560), P(90, 560), '103');
  Cp(M, 'pb', I('MCBOS'), P(90, 560), P(160, 560), { lab: 'MCBOS', click: 1, dk: 'MCBOS' });
  Cp(M, 'd', I('DdOS'), P(160, 560), P(210, 560), { lab: 'Dd', dk: 'Dd', lp: [0, 26, 'middle'] });
  W(M, P(210, 560), P(230, 560), '103'); W(M, P(230, 560), P(250, 560), '103');
  Cp(M, 'c', I('MCBHRo'), P(250, 560), P(320, 560), { rel: r('MCBHR'), nc: 'a', lab: 'MCBHR', dk: 'MCBHRc' });
  W(M, P(320, 560), P(340, 560), '103');
  Cp(M, 'coil', I('MCBHR_O'), P(340, 560), P(420, 560), { rel: r('MCBHR'), kr: 'O', lab: 'MCBHR(O)', dk: 'MCBHRO' });
  W(M, P(420, 560), P(620, 560), '100a'); W(M, P(620, 560), P(620, 600), '100a'); GND(M, P(620, 600)); M.deco += tx(X(628), 590, '100a');
  M.deco += `<path d="M${X(320)} 440 V520 H${X(285)} V548 M${X(255)} 342 V400 H${X(320)} V414" style="fill:none;stroke:#8a939b;stroke-width:1.1;stroke-dasharray:3 4"/>`;
  M.src.push(nd(M, P(30, 660)));
  W(M, P(30, 660), P(70, 660), '102');
  Cp(M, 'pb', I('PanDS'), P(70, 660), P(140, 660), { ln: '109', lab: 'PanDS', click: 1, dk: 'PanDS' });
  W(M, P(140, 660), P(250, 660), '109'); W(M, P(250, 660), P(680, 660), '109');
  Cp(M, 'd', I('Dd109'), P(250, 660), P(250, 560), { ln: '109', lab: 'Dd', dk: 'Dd', lp: [10, 5, 'start'], at: 615 });
  M.deco += tx(X(28), 650, '102선', 'tiny', 'start') + tx(X(180), 652, '109') + tx(X(560), 652, '109');
}
const OX82 = 1880;
const A82 = { HCR3: 1, HCR2: 1, MC: 1 }, D82 = { HCR3: 0, HCR2: 0, MC: 0 };
const R82 = (...o) => Object.assign({}, ON52, ...o);
FIGS['82'] = Object.assign({}, FIGS['52'], {
  title: '2.5.2 운전실 교환 — 그림 2-52 MCB 투입 회로에 신(新) 운전실 TC를 붙임 (그림 2-82 대신)', def: 'arr', view: [2600, 1200],
  relays: Object.assign({}, FIGS['52'].relays, {
    HCR3: { nm: 'HCR (도착 운전실)', ext: 1, def: 1, t1: '여자 (제동 핸들 투입)', t0: '무여자 (제동 핸들 취거)' }, HCR2: { nm: 'HCR2 (도착)', ext: 1, def: 1, hide: 1 },
    MC: { nm: 'MC (도착)', ext: 1, t1: '전진 (F)', t0: 'OFF' }, MCBHR: { nm: 'MCBHR (도착)', keep: 1, t1: 'Set', t0: 'Reset' },
    HCR3n: { nm: 'HCR (신 운전실)', ext: 1, t1: '여자 (제동 핸들 투입)', t0: '무여자 (제동 핸들 취거)' }, HCR2n: { nm: 'HCR2 (신)', ext: 1, hide: 1 },
    MCn: { nm: 'MC (신)', ext: 1, t1: '전진 (F)', t0: 'OFF' }, MCBHRn: { nm: 'MCBHR (신)', keep: 1, t1: 'Set', t0: 'Reset' },
  }),
  sc: {
    arr: { n: '종착역 도착 직후 — 도착 운전실에서 MCB 투입 중 (신 운전실 제동 핸들 없음)', ads: 'AC', sect: 'AC', rel: R82(A82) },
    seq: { n: '정상 순서 — 도착: MC OFF → 제동 핸들 취거 / 신: 제동 핸들 투입 → ADS 확인 → MCBCS → 전진', ads: 'AC', sect: 'AC', rel: R82(A82), go: [[1.5, 'mc:A:0'], [3.5, 'hdl:A:0'], [6.5, 'hdl:N:1'], [8.5, 'note:ADS:1'], [10, 'pb:MCBCSn:2.4'], [15.5, 'mc:N:1']] },
    wrong: { n: '잘못된 순서 — 신 운전실에서 MCBCS 전에 전진 → 도착 쪽 MCB 차단 → MCBCS로 재투입', ads: 'AC', sect: 'AC', rel: R82(A82), go: [[1.5, 'mc:A:0'], [3.5, 'hdl:A:0'], [6.5, 'hdl:N:1'], [9, 'mc:N:1'], [17, 'pb:MCBCSn:2.4']] },
    d1: { n: '교환 중 단전 → 3분 뒤 축전지 방전 방지 동작 → 신: 제동 핸들 → Pan 상승 → MCBCS', ads: 'AC', sect: 'AC', rel: R82(D82), go: [[1.5, 'cat:x:0'], [7, 'pdar:x:1'], [11, 'cat:x:1'], [13, 'hdl:N:1'], [15, 'pan:x:1'], [21, 'pb:MCBCSn:2.4'], [27, 'mc:N:1']] },
    d2: { n: '교환 중 단전 → MCB만 차단 → 신: 제동 핸들 → 전진 → MCBCS (바른 재투입)', ads: 'AC', sect: 'AC', rel: R82(D82), go: [[1.5, 'cat:x:0'], [7, 'cat:x:1'], [10.5, 'hdl:N:1'], [12.5, 'mc:N:1'], [22, 'pb:MCBCSn:2.4']] },
    d3: { n: '교환 중 단전 → MCBCS 먼저 → MCBR2 여자 그대로라 투입 안 됨', ads: 'AC', sect: 'AC', rel: R82(D82), go: [[1.5, 'cat:x:0'], [7, 'cat:x:1'], [10.5, 'hdl:N:1'], [12.5, 'pb:MCBCSn:2.4'], [18, 'mc:N:1'], [23, 'pb:MCBOSn:2'], [28, 'pb:MCBCSn:2.4']] },
  },
  init(s) { s.st.MCBN1 = s.st.MCBN2 = true; FIGS['52'].init(s); s.pdn = false; },
  cmd(s, a, id, v) {
    const N = id === 'N';
    if (a === 'hdl') {
      const on = v === '1'; s.R[N ? 'HCR3n' : 'HCR3'].on = s.R[N ? 'HCR2n' : 'HCR2'].on = on;
      if (on && s.dead103) { s.dead103 = 0; s.batV = 100; logEv(s, '제동 핸들 투입 → 103선 다시 가압'); }
      logEv(s, `${N ? '신' : '도착'} 운전실 제동 핸들 ${on ? '투입 → HCR 여자 (운전실 선택)' : '취거 → HCR 무여자 (MCBHR은 Set 유지)'}`); update(s); return true;
    }
    if (a === 'mc') { const on = v === '1'; s.R[N ? 'MCn' : 'MC'].on = on; logEv(s, `${N ? '신' : '도착'} 운전실 전 · 후진 핸들 ${on ? '전진 (F) → 2선 가압' : 'OFF → MC Key 취거'}`); update(s); return true; }
    if (a === 'note') { logEv(s, '신 운전실 ADS 위치 확인 (AC)'); return true; }
    if (a === 'pdar') {
      s.pdn = true; ['MCBHR', 'MCBHRn'].forEach(k => { s.R[k].on = false; s.R[k].pend = null; });
      logEv(s, 'PDARTR 3분 → 109선 → PanR(O) · MCBHR(O) → Pan 하강');
      s.ev.push({ at: s.T + 1.5, fn: () => { s.dead103 = 1; s.batV = 0; logEv(s, '103선 차단 → 출입문 닫힘 (축전지 방전 방지)'); update(s); } });
      update(s); return true;
    }
    if (a === 'pan') { s.pdn = false; logEv(s, 'PanUS → Pan 상승'); update(s); return true; }
    return FIGS['52'].cmd(s, a, id, v);
  },
  act(s, e, how) {
    if (how !== 'down') return false;
    const m = /^(HCR3a|HCR2b)(n?)$/.exec(e.id); if (!m) return false;
    runCmd(s, `hdl:${m[2] ? 'N' : 'A'}:${s.R[m[2] ? 'HCR3n' : 'HCR3'].on ? 0 : 1}`); return true;
  },
  tick(s) {
    const c0 = s.cat; s.cat = s.cat !== false && !s.pdn; FIGS['52'].tick(s); s.cat = c0;
    // 그림 2-64 차단 회로는 그리지 않음: MCBR1 무여자 → MCB-T → MCB 차단 (동작만 반영)
    if (s.R.MCB.on && !s.R.MCBR1.on && !s.R.MCBR1.pend && !s.tripEv) {
      s.tripEv = 1; s.ev.push({ at: s.T + 0.4, fn: () => { s.tripEv = 0; if (s.R.MCB.on && !s.R.MCBR1.on) { s.R.MCB.on = false; s.R.MCB.pend = null; logEv(s, 'MCBR1 무여자 → MCBR1(b) → MCB-T 여자 → MCB 차단'); update(s); } } });
    }
  },
  build(M) {
    FIGS['52'].build(M);
    // 그림 2-64 차단 회로 자리(x ≥ 1800)를 비우고 신 운전실 TC를 그림
    const far = k => k && M.N[k] && M.N[k][0] >= 1800;
    M.E = M.E.filter(e => !(far(e.a) || far(e.b)));
    [...M.gnd].forEach(k => { if (far(k)) M.gnd.delete(k); });
    M.deco = M.deco.replace(/<(text|rect|line)\b[^>]*\bx1?="(\d+(?:\.\d+)?)"[^>]*?(\/>|>[^<]*<\/\1>)/g, (t, tag, x) => +x >= 1800 ? '' : t)
      .replace(/<path d="M(\d+)[^"]*"[^>]*\/>/g, (t, x) => +x >= 1800 ? '' : t)
      .replace('>TC<', '>TC — 도착 운전실<');
    M.E.forEach(e => { if (e.id === 'MCc') { e.click = 'MC'; e.dk = 'MC82'; } if (e.id === 'HCR2b') { e.click = 'HCR2'; e.dk = 'HCR2c82'; e.lab = 'HCR'; } if (e.id === 'HCR3a') e.dk = 'HCR3c82'; });
    M.deco += dashV(1830, 30, 1190) + tx(OX82 + 350, 40, 'TC — 신(新) 운전실', 'lbl b', 'middle');
    bus(M, '103', 70, [714, 'J1830', OX82 + 60]);
    bus(M, '7', 105, [1790, 'J1830', OX82 + 530]);
    bus(M, '8', 140, [1790, 'J1830', OX82 + 560]);
    bus(M, '2', 175, [1790, 'J1830', OX82 + 400]);
    tcCab(M, OX82, 'n');
    LNALL(M);
  },
  meter(s) {
    const R = s.R, cab = (h, mc, hr) => `제동 핸들 ${R[h].on ? '<tspan style="fill:' + GRN + '">투입</tspan>' : '취거'} · MC ${R[mc].on ? '<tspan style="fill:' + YEL + '">전진</tspan>' : 'OFF'} · MCBHR ${R[hr].on ? '<tspan style="fill:' + GRN + '">Set</tspan>' : 'Reset'}`;
    return `도착 [${cab('HCR3', 'MC', 'MCBHR')}]  신 [${cab('HCR3n', 'MCn', 'MCBHRn')}]  · 전차선 ${s.cat === false ? `<tspan style="fill:${RED}">단전</tspan>` : '급전'}${s.pdn ? ' · Pan 하강' : ''}${s.dead103 ? ` · <tspan style="fill:${RED}">103선 무가압</tspan>` : ''} · MCB ${R.MCB.on ? `<tspan style="fill:${GRN}">투입</tspan>` : `<tspan style="fill:${RED}">차단</tspan>`} · MCBR2 ${R.MCBR2.on ? '여자' : '무여자'}`;
  },
});
Object.assign(window.OVCTL, {
  ck81: { scene: 'ck81', label: '상황', def: 'park', opts: [['park', '유치 중 (처음)'], ['cut', '유치 중 단전'], ['back', '단전 뒤 급전'], ['run', '운행 중 단전'], ['one', 'SIV 1개만 가동'], ['rec', '다시 기동']] },
  ck82: { scene: 'ck82', label: '운전실 교환', def: 'arr', opts: [['arr', '도착 직후 (처음)'], ['seq', '정상 순서'], ['wrong', 'MCBCS 전에 전진']] },
  ck82c: { scene: 'ck82', label: '교환 중 단전', def: '-', opts: [['d1', '방전 방지 동작'], ['d2', 'MCB 차단 · 바른 재투입'], ['d3', 'MCBCS 먼저 (투입 안 됨)']] },
});
['ck82', 'ck82c'].forEach(k => { const o = OVCTL[k]; if (k !== 'ck82') Object.defineProperty(o, 'def', { get: () => { const S = window.__S; return (S && S.ck82) || 'arr'; } }); o.live = (v, S) => { S.ck82 = v; if (k !== 'ck82') delete S[k]; return false; }; });

['22', '23', '24', '29', '33', '36', '41', '42', '43', '52', '58', '66', '81', '82', 's44', 's411', 'a36', 'a40', 'a41', 'a42', 'a45', 'a46', 'a46w', 'a47', 'a48', 'a49', 'a54', 'a57', 'a60'].forEach(fk => { SC['ck' + fk] = { cams: { full: [800, 380, 1600] }, sigx: S => V(S, 'ck' + fk), build: S => render(fk, V(S, 'ck' + fk)) }; });
const SET = (fk, sk, c) => { const o = { ['ck' + fk]: sk }; Object.defineProperty(o, 'ckc', { enumerable: true, get: () => `${fk}:${sk}|${c}|${Math.random().toString(36).slice(2, 7)}` }); return o; };
TABS.splice(TABS.findIndex(t => t.id === 'car') + 1, 0, { id: 'ckt', code: 'CKT', name: '회로도' });
// ---- ATC (신호 탭, ATS 회로도 다음) ----
Object.assign(window.OVCTL, {
  cka36: { scene: 'cka36', label: '상황 (레일 코드)', def: 'c0', opts: [['c0', '정지 신호 0Hz (처음)'], ['c50', '25km/h · 5.0Hz'], ['c66', '40km/h · 6.6Hz'], ['c86', '60km/h · 8.6Hz'], ['psn', 'ATC 전원 없음']] },
  cka40: { scene: 'cka40', label: '상황', def: 'run', opts: [['run', '40 구간 역행 중 (처음)'], ['start', '기동 (정지 상태)'], ['over', '속도 초과'], ['down', '지시속도 60 → 25'], ['stop', '정지 신호 수신']] },
  cka41: { scene: 'cka41', label: '상황', def: 'ok', opts: [['ok', '정상 (처음)'], ['off', 'ATCN 차단'], ['msoff', '전·후진 핸들 OFF'], ['rear', '후부 운전실'], ['psn', 'ATCPSN 차단'], ['cos', 'ATCCOS 차단']] },
  cka42: { scene: 'cka42', label: '상황', def: 'run', opts: [['run', '40 구간 역행 중 (처음)'], ['start', '기동 (정지 상태)'], ['over', '속도 초과'], ['down', '지시속도 60 → 25'], ['stop', '정지 신호 수신']] },
});
const ATCT = [
  { id: 'cka36', tab: 'sig', ic: 'PUC', name: 'ATC Pick Up Coil (그림 7-36)', scene: 'cka36', ctl: ['ov_cka36', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1200, 600], set: SET('a36', 'c0', 'reset'), cap: '<b>Pick Up Coil</b>은 TC차 차륜 앞에 1개씩 모두 2개. 레일(AF 궤도회로)의 코드화된 <b>990Hz</b> 지시속도를 받아 <b>수신기(Receiver)</b>로 보내요. 지금은 코드 없음 = <b>정지 신호</b> → 지시속도 계전기 모두 무여자 · ADU 15', dur: 9000, focus: [] },
      { at: [1200, 600], set: SET('a36', 'c0', 'code:5.0'), cap: '990Hz가 <b>1초에 5.0번</b> 켜졌다 꺼짐 → <b>5.0 판독기</b>만 통과 → <b>25KPH</b> 여자 → a접점으로 <b>Speed Governer GATE</b>에 25km/h → ADU 25 현시', dur: 9000, focus: [] },
      { at: [1200, 600], set: SET('a36', 'c0', 'code:6.6'), cap: '<b>1초에 6.6번</b> → 6.6 판독기 → <b>40KPH</b> 여자 (25KPH는 무여자) → ADU 40', dur: 8000, focus: [] },
      { at: [1200, 600], set: SET('a36', 'c0', 'code:8.6'), cap: '<b>1초에 8.6번</b> → <b>60KPH</b> 여자 → ADU 60. 지시속도는 990Hz 자체가 아니라 <b>1초에 켜졌다 꺼지는 횟수(코드)</b>로 구분해요', dur: 8000, focus: [] },
      { at: [1200, 600], set: SET('a36', 'c0', 'none'), cap: '직접 해 보세요: 아래 <b>상황</b> 버튼으로 코드를 바꿔요. 선 · 기기를 누르면 전압과 설명이 보여요. 그림에는 25 · 40 · 60 판독기만 있어요 (나머지 코드는 7.3.1.1 표).', dur: 7000, focus: [] },
    ] },
  { id: 'cka40', tab: 'sig', ic: 'VpVt', name: 'ATC 운전 조건 (그림 7-40)', scene: 'cka40', ctl: ['ov_cka40', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1150, 500], set: SET('a40', 'run', 'reset'), cap: '레일 → <b>Pick Up Coil</b>이 받은 지시속도(Vp)는 <b>Decoder(판독기)</b>로, 차축 <b>속도발전기</b>가 만든 실제속도(Vt)는 <b>Shaper Limiter(파형제한기)</b>로 → 둘 다 <b>속도비교기</b>와 ADU로 들어가요', dur: 9000, focus: [] },
      { at: [1150, 500], set: SET('a40', 'run', 'none'), cap: '<b>Vp > Vt</b> → 속도비교기 출력 ON → <b>US 여자</b> (US(a)로 자기유지) → 동력운전 조건 형성 → 정상 운행', dur: 8000, focus: [] },
      { at: [1150, 500], set: SET('a40', 'over', 'reset'), cap: '역행을 계속해 Vt가 40을 넘으면 <b>Vp ≤ Vt</b> → 출력 OFF → <b>US 무여자</b> → 동력운전 차단 · <b>ATC 상용 7단 제동</b> 자동 체결 (기관사 제동 취급과 관계없이)', dur: 9000, focus: [] },
      { at: [1150, 500], set: SET('a40', 'over', 'mode:x:B'), cap: '기관사가 <b>확인 제동(제동 핸들 1~7단)</b> → <b>ACK 여자</b>. 지시속도 아래로 떨어지면 <b>ACK(a)</b>로 US가 다시 여자돼요', dur: 9000, focus: [] },
      { at: [1150, 500], set: SET('a40', 'over', 'mode:x:N'), cap: 'US가 여자된 뒤 제동 핸들을 <b>완해</b>하면 US(a) 자기유지로 정상 운전 복귀. 직접 해 보세요: 아래 버튼으로 역행 · 타행 · 제동, 상황 버튼으로 지시속도 변화 · 정지 신호', dur: 9000, focus: [] },
    ] },
  { id: 'cka41', tab: 'sig', ic: 'PSU', name: 'ATC 전원 공급 회로 (그림 7-41)', scene: 'cka41', ctl: ['ov_cka41', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [600, 650], set: SET('a41', 'off', 'reset'), cap: 'ATCN이 차단된 상태. ATC 전원은 직류 인통선 <b>103선 DC 100V</b>에서 받아요. 그림의 <b>ATCN</b>을 눌러 투입해 보세요.', dur: 6000, focus: [] },
      { at: [600, 650], set: SET('a41', 'off', 'nfb:ATCN:1'), cap: '<b>103선 → ATCN → HCR(a) 또는 MS10(F.N.R) → ATCPSN → 전원 공급 장치(PSU)</b>', dur: 7000, focus: [] },
      { at: [600, 650], set: SET('a41', 'off', 'none'), cap: 'PSU가 인버터의 변압기(Trans)로 강압 · 정류해 <b>DC 32V(B32 · N32)</b>와 <b>DC 15V(B15)</b> → 속도비교기 · 계전기(EBR · US · BA · ACK · YARD2 · VZ) · ADU에 공급. ADU는 YARD등 · 25 현시', dur: 9000, focus: [] },
      { at: [600, 650], set: SET('a41', 'off', 'none'), cap: '수신기는 <b>B32 → M.S(F) → ATCCOS</b>로 받아요 → 전·후진 핸들이 <b>F(전진)</b>일 때만 수신기 동작', dur: 8000, focus: [] },
      { at: [600, 650], set: SET('a41', 'off', 'ms:OFF'), cap: '전·후진 핸들 OFF: MS10은 열리지만 전부 운전실 <b>HCR(a)</b>로 PSU 전원은 유지. <b>M.S(F)</b>가 열려 수신기만 꺼져요', dur: 8000, focus: [] },
      { at: [600, 650], set: SET('a41', 'off', 'none'), cap: '직접 해 보세요: 그림의 <b>ATCN · HCR · MS10 · M.S(F) · ATCCOS · ATCPSN</b>을 눌러요. 선을 누르면 전압(DC 100V · 32V · 15V)이 보여요.', dur: 7000, focus: [] },
    ] },
  { id: 'cka42', tab: 'sig', ic: 'US', name: 'ATC US 여자회로 (그림 7-42)', scene: 'cka42', ctl: ['ov_cka42', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [700, 200], set: SET('a42', 'start', 'reset'), cap: '기동: US 최초 여자는 <b>제동 핸들 1~7단(S5 접점)</b>에서 여자되는 <b>ACK(a)</b>로 → <b>속도비교기 출력 → ACK(a) → US → N32</b>', dur: 8000, focus: [] },
      { at: [700, 200], set: SET('a42', 'start', 'mode:x:N'), cap: 'US 여자 → <b>US(a)</b> 닫힘 → ACK(a)와 병렬로 <b>자기유지</b>. 제동 핸들을 완해해도 US는 그대로', dur: 7000, focus: [] },
      { at: [700, 200], set: SET('a42', 'over', 'reset'), cap: '속도 초과(<b>Vp < Vt</b>) → 속도비교기 출력 없음 → <b>US 무여자</b> → ATC 상용 7단 제동 · 동력운전 차단, <b>US(b) → ACK(b) → Alarm</b> “삐”', dur: 9000, focus: [] },
      { at: [700, 200], set: SET('a42', 'over', 'mode:x:B'), cap: '<b>확인 제동(제동 핸들 1~7단)</b> → ACK 여자 → <b>ACK(b) 열림 → Alarm 멈춤</b> (제동은 계속). 지시속도 아래로 떨어지면 <b>ACK(a)</b>로 US 다시 여자', dur: 10000, focus: [] },
      { at: [700, 200], set: SET('a42', 'over', 'mode:x:N'), cap: 'US 여자 뒤 제동 핸들 완해 → 정상 운전 복귀. 직접 해 보세요: 왼쪽 숫자(Vp)를 눌러 지시속도를 바꾸고, 아래 버튼으로 역행 · 타행 · 제동', dur: 9000, focus: [] },
    ] },
];
{ const i = TOPICS.findIndex(t => t.id === 'atsfig'); TOPICS.splice(i < 0 ? TOPICS.length : i + 1, 0, ...ATCT); }
// ---- ATC 그림 7-45 ~ 7-60 · 7-46 기기 설명 ----
Object.assign(DESC, {
  ATCEBRa: ['ATC 비상제동 계전기 연동 ATCEBR(a)', 'ATC Emergency Brake Relay', 'ATCEBR이 여자되어 있으면 닫혀요. B32 → ATCEBR(a) → US(a) → 3초 Time Delay → 상부 코일 (자기유지). 그림 7-60에서는 EMR1 여자 회로(281 → ATCEBR(a) → ATSEBR(b) → EMR1)에 들어가요.'],
  TD3: ['3초 Time Delay', 'Time Delay', 'US(a)를 거쳐 들어온 전기를 ATCEBR 상부 코일로 내보내요. 속도 초과로 US(a)가 열려도 3초 동안 출력을 유지 → 그 안에 감속도 2.4km/h/s를 확보(BA 여자)하지 못하면 ATCEBR 무여자 (교재 본문 “3초 이내”를 Off Delay로 해석).'],
  VZc: ['정지속도 계전기 VZ 전환 접점 (C연동)', 'Zero Velocity Relay', '공통 단자는 하부 코일 쪽. VZ 여자(열차 정지 · 5km/h 이하) → 위(a)쪽 B32에 붙어 하부 코일 여자. 무여자(운행 중) → 아래(b)쪽, BA 전환 접점 · 2000µF 쪽에 붙어요.'],
  USc: ['저속도 계전기 US 전환 접점 (C연동)', 'Under Speed Relay', '공통 단자는 콘덴서(4000µF · 9500µF) 쪽. US 여자 → 위(a)쪽 B32에 붙어 콘덴서 충전. 무여자(속도 초과) → 아래(b)쪽, BA 전환 접점의 a쪽에 붙어요.'],
  BAc: ['제동력 보증 계전기 BA 전환 접점 (C연동)', 'Brake Assurance Relay', '공통 단자는 2000µF 쪽. BA 무여자 → b쪽(VZ 전환 접점 쪽), BA 여자 → a쪽(US 전환 접점 쪽)에 붙어요. 교재에 콘덴서 동작 풀이는 없어 연결만 그림대로 그렸어요.'],
  EBRu: ['ATCEBR 상부 코일', 'ATCEBR Upper Coil', '운행 중 여자: B32 → ATCEBR(a) → US(a) → 3초 Time Delay → 상부 코일. 정상 운행 때는 상부 코일만 여자돼요.'],
  EBRl: ['ATCEBR 하부 코일', 'ATCEBR Lower Coil', '기동 시(열차 정지) B32 → VZ(a) → 하부 코일, 속도 초과 때는 BA(a)로 여자돼요. 상부 · 하부 코일이 모두 무여자여야 비상제동이 걸려요.'],
  BAa: ['제동력 보증 계전기 연동 BA(a)', 'Brake Assurance Relay', '7단 제동 중 감속도 2.4km/h/s 이상이면 BA 여자 → 닫혀 ATCEBR 하부 코일을 여자 → 속도 초과 때 ATC 비상제동이 걸리지 않게 해요.'],
  BAb: ['제동력 보증 계전기 연동 BA(b)', 'Brake Assurance Relay', 'BA 무여자일 때 닫혀요. 콘덴서 → US(b) → BA(b) → VZ(b) → 하부 코일 길 (회로 해석).'],
  VZa: ['정지속도 계전기 연동 VZ(a)', 'Zero Velocity Relay', '실제속도 5km/h 이하(열차 정지)에서 VZ 여자 → 닫힘. 기동 시 ATCEBR 하부 코일을 여자시키고, 정지신호 때 확인운전 회로(SS)를 만들어요.'],
  VZb: ['정지속도 계전기 연동 VZ(b)', 'Zero Velocity Relay', '열차가 움직이면(VZ 무여자) 닫혀요. 콘덴서 쪽 회로 (회로 해석).'],
  USa2: ['저속도 계전기 연동 US(a)', 'Under Speed Relay', 'US 여자 시 닫혀 콘덴서(4000µF · 9500µF)를 충전해요 (회로 해석).'],
  C5: ['콘덴서 C5', 'Capacitor', 'ATCEBR 하부 코일과 병렬 (교재 그림 7-45).'],
  Cbank: ['콘덴서', 'Capacitor', '교재 그림 7-45의 콘덴서(2000µF · 4000µF · 9500µF). VZ · US · BA 전환 접점으로 이어져요. 교재에 콘덴서 동작 풀이가 없어 연결만 그림대로 그렸어요.'],
  DM: ['감속계기', 'Decelero-Meter', '초당 감속도를 측정해 2.4km/h/s 이상이면 BA를 여자시켜요.'],
  BAc: ['제동력 보증 계전기 BA', 'Brake Assurance Relay', '지시속도 초과로 ATC 상용 7단 제동 시 감속도 2.4km/h/s 이상 확보되면 여자 → ATCEBR 하부 코일 여자 → 비상제동 방지.'],
  DEC32: ['3.2 판독기', 'Decoder 3.2', '궤도회로 3.2Hz(구내 운전 경계) 코드를 받으면 YARD2 상부 코일을 여자시켜요.'],
  DEC: ['판독기', 'Decoder', '수신기가 받은 코드(990Hz가 1초에 켜졌다 꺼지는 횟수)와 같은 판독기만 통과 → 해당 지시속도 계전기 여자.'],
  Y2u: ['YARD2 상부 코일', 'YARD2 (구내 운전)', '3.2Hz 수신 → 3.2 Decoder → 상부 코일 → YARD2 여자 (유지 계전기, 전원이 끊겨도 유지).'],
  Y2l: ['YARD2 하부 코일', 'YARD2 (구내 운전)', '본선 지시속도 수신 → SC 여자 → B32 → SC(a) → 하부 코일 → YARD2 무여자.'],
  Y2a: ['구내 운전 계전기 연동 YARD2(a)', 'YARD2', 'YARD2 여자 시 닫혀요.'], Y2b: ['구내 운전 계전기 연동 YARD2(b)', 'YARD2', 'YARD2 무여자(본선) 일 때 닫혀요 → SS 입력 ⓑ.'],
  Y1a: ['YARD1 연동 (a)', 'YARD1', 'YARD2에 의해 YARD1이 여자되면 닫혀요. SC(b) → YARD2(a) → YARD1(a) → −20V → 후부 차 YARD2 여자.'],
  Y1c: ['YARD1 코일', 'YARD1', 'YARD2(a)로 여자돼요 (YARD2에 의하여 YARD1 계전기도 여자).'],
  REAR: ['후부 TC차 YARD2 (Y선)', 'Y선 인통선', 'Y선 전압이 B32(SC(a))면 후부 YARD2 무여자, −20V(SC(b) · YARD2(a) · YARD1(a))면 후부 YARD2 여자 → 전·후부가 동시에 여자 · 무여자.'],
  RST: ['Restore 스위치', 'Restore Switch', '차량기지 구내에서 기동 시 YARD가 현시되지 않으면 ATC Rack의 Restore 스위치를 눌러 전·후부 YARD2를 여자시켜요.'],
  CodeBtn: ['궤도회로 코드', 'Track Code', '눌러서 궤도회로에 지시속도 코드를 보내요 (Pick Up Coil → 수신기 → 판독기).'],
  TxBtn: ['궤도회로에 코드 보내기', 'Track Code', '15(정지 신호 · 코드 없음) · 25 구내(3.2Hz) · 25 본선(5.0) · 40(6.6) · 60(8.6) · 70(10.8) · 80(13.6) · 100(20.4) · YCR(16.8Hz). 누르면 Pick Up Coil이 그 코드에 반응해요.'],
  Ka: ['지시속도 계전기 연동 (a)', 'Speed Relay', '해당 판독기로 지시속도 계전기가 여자되면 닫혀 SC를 여자시켜요.'],
  Kc: ['지시속도 계전기', 'Speed Relay (KPH)', '판독기 출력으로 여자 → a접점으로 Speed GATE · SC 회로.'],
  YCRa: ['YCR 연동 (a)', 'YARD Cancel Relay', '16.8Hz 수신으로 YCR 여자 → 닫힘 → SC 여자 · SS 입력 ⓑ.'],
  YCRc: ['YCR (YARD Cancel Relay)', 'YARD Cancel Relay', '16.8Hz 수신 → 여자 → SC 여자로 YARD2 무여자 → SS 여자 → ADU 15km/h(정지 신호). Y선 진로 미개통 · 차량기지 입고 중 정지신호 때 안전 확보.'],
  SCc: ['지시속도 계전기 SC', 'Speed Command Relay', '본선 지시속도 신호가 있으면 여자 → YARD2 무여자 · 정상 운전. 지시속도가 없으면 무여자 → SS 여자 회로 → 확인 운전.'],
  Y2c: ['YARD2 전환 접점 (C연동)', 'Yard Relay 2', '공통 단자는 B32 쪽. YARD2 무여자(본선) → 위(b)쪽 SC(b) ∥ YCR(a) → Latching and Gate ⓑ. YARD2 여자(구내) → 아래(a)쪽 YARD1 코일 여자 (교재 그림 7-49).'],
  SCc: ['SC 전환 접점 (C연동)', 'Speed Command Relay', '공통 단자는 Y선(YARD2 하부 코일 · 후부 TC차) 쪽. SC 여자(본선 지시속도 수신) → 위(a)쪽 B32에 붙어 YARD2 하부 코일 여자(Reset). SC 무여자 → 아래(b)쪽, YARD2(a) · YARD1(a) → −20V(Time Regulator)에 붙어 후부 YARD2도 여자 (교재 그림 7-47).'],
  SCa: ['SC 연동 (a)', 'Speed Command Relay', 'SC 여자 시 B32 → SC(a) → YARD2 하부 코일 · Y선(후부 차).'],
  SCb: ['SC 연동 (b)', 'Speed Command Relay', 'SC 무여자 시 닫혀요 → YARD2 여자 회로(−20V) / SS 입력 ⓑ.'],
  LAG: ['Latching and Gate', 'Latching AND Gate', 'ⓐ ACK 여자 · VZ 여자 와 ⓑ YARD2 무여자 · SC 무여자(또는 YCR 여자)가 모두 들어오면 SS 여자. 한 번 여자되면 ⓑ만 있어도 유지.'],
  SSc: ['정지 후 진행 계전기 SS', 'Stop and Proceed', '정지 신호로 정차 후 확인 제동 → 여자 → 속도비교기에 15km/h · ADU 15km/h · 8초 Alarm.'],
  SSa: ['SS 연동 (a) → 15', 'Stop and Proceed', 'SS 여자 시 15km/h를 속도비교기 · ADU에 입력.'], SSb: ['SS 연동 (b) → Stop', 'Stop and Proceed', 'SS 무여자 시 닫혀요 (Stop 표시 쪽).'],
  SSa8: ['SS 연동 (a) → 8초 Alarm', 'Stop and Proceed', 'Time Regulator(Time 조정기) → SS(a) → 8초 Alarm 경보.'],
  ALM8: ['8초 Alarm', 'Alarm', 'SS 여자 시 Time 조정기에 의한 8초 Alarm 경보 동작.'],
  FDR: ['FDR (전·후진 제어기 “F”)', 'Forward Relay', '전·후진 제어기가 F(전진)일 때 닫혀 수신기에 B32를 보내요.'],
  ATCCOS2: ['ATCCOS (수신기 전원)', 'ATC Cut-Out Switch', '차단하면 수신기 전원이 끊겨 지시속도 “0” → ADU 15km/h · 8초 Alarm.'],
  ATCCOS3: ['ATCCOS (ATCSBR 회로)', 'ATC Cut-Out Switch', '차단하면 ATCSBR 여자 회로가 끊겨 지시속도를 넘어도 ATC 상용 7단 제동이 걸리지 않아요.'],
  ATCCOSbp: ['ATCCOS By-Pass 접점', 'ATC Cut-Out Switch', '평상시 열림. 차단 취급하면 닫혀 BR(동력운전) 또는 EMR1(비상제동 회로) 을 우회해서 여자시켜요.'],
  BVN1: ['BVN1', 'NFB', '103선 → BVN1 → 281선 (TC차). 비상제동 회로 · 동력운전 · ATC 상용제동 회로 전원.'],
  USb2: ['저속도 계전기 연동 US(b)', 'Under Speed Relay', '지시속도 초과(US 무여자) 시 닫혀 ATCSBR을 여자시켜요.'],
  EBR2: ['EBR2 연동 (a)', 'Emergency Brake Relay 2', '비상제동 Loop가 정상이면 여자 → 닫힘 (6장).'],
  BRc: ['BR 계전기', 'BR', '동력운전 회로를 구성하는 계전기. US(a) · BA(b)로 여자, ATCCOS 차단 시 By-Pass로 여자.'],
  ATCR3: ['ATCR3 연동 (a)', 'ATC Relay 3', 'ATC 구간(ATS/ATC 절환 ATC 위치)에서 여자 → 닫힘.'],
  ATCR3e: ['ATCR3 연동 (a)', 'ATC Relay 3', 'ATC 구간(ATS/ATC 절환 ATC 위치)에서 여자 → 닫혀 ATSEBR(b)와 나란히 EMR1 회로를 이어요 (교재 그림 7-60 · 6장 본문 “ATC 구간은 ATCEBR의 여자로 … ATCR3(a)”).'],
  CgSRR: ['CgSRR (절환신호 보조계전기)', 'Change Signal Relay', 'ATS/ATC 절환 때 동작 (2.7). 평상시 무여자 → b접점 닫힘.'], CNSR: ['CNSR (정상신호 계전기)', 'Normal Signal Relay', 'ATC 차상 장치가 ATC 신호를 받으면 여자 (2.5.4.2). ATC 구간에서는 여자 → b접점 열림 → ATCEBR(a)가 EMR1 회로를 맡아요.'],
  ATSEBR: ['ATSEBR (ATS 비상제동 계전기) 연동 (b)', 'ATS Emergency Brake Relay', '103선 → BVN1 → HCR1(a) → ATCEBR(a) → ATSEBR(b) → EMR1 (6장).'],
  ATSCOS: ['ATSCOS', 'ATS Cut-Out Switch', '차단 취급하면 닫혀 ATSEBR을 우회해요.'],
  EMR1c: ['EMR1', 'Emergency Magnet Relay 1', '비상제동 회로 계전기. 무여자 → 비상제동.'],
  ATCSBRc: ['ATCSBR (ATC 상용제동 계전기)', 'ATC Service Brake Relay', '지시속도 초과(US 무여자) → US(b) → ATCCOS → ATCR3(a) → 여자 → 27 · 28 · 29선 → ATC 상용 7단 제동.'],
  ATCSBRa: ['ATCSBR 연동 (a)', 'ATC Service Brake Relay', 'ATCSBR 여자 → 281선을 27 · 28 · 29선(제동 지령)으로 연결 → 7단 제동.'],
  BH: ['B.H (제동핸들)', 'Brake Handle', '제동 1~7단 위치에서 27 · 28 · 29선 제동 지령.'],
});
Object.assign(window.OVCTL, {
  cka45: { scene: 'cka45', label: '상황', def: 'run', opts: [['run', '정상 운행 (처음)'], ['start', '기동 (정지)'], ['over', '속도 초과 · BA'], ['weak', '제동력 부족'], ['psn', 'ATCPSN 차단']] },
  cka47: { scene: 'cka47', label: '상황', def: 'main', opts: [['main', '본선 (처음)'], ['yard', '구내 경계 3.2Hz'], ['enter', '본선 진입'], ['rst', 'Restore']] },
  cka48: { scene: 'cka48', label: '상황', def: 'main', opts: [['main', '본선 60 (처음)'], ['stop', '정지 신호'], ['yard', '구내 → 본선'], ['ycr', 'YCR 수신']] },
  cka49: { scene: 'cka49', label: '상황', def: 'stop', opts: [['stop', '정지 신호 → 정차 (처음)'], ['ycr', 'Y선 YCR'], ['proc', '확인 운전 → 본선'], ['yard', '구내 운전']] },
  cka54: { scene: 'cka54', label: '상황', def: 'run', opts: [['run', '정상 (처음)'], ['over', '지시속도 초과'], ['noack', '확인 제동 안 함'], ['ss', '확인 운전 · 8초 경보']] },
  cka57: { scene: 'cka57', label: '상황', def: 'y', opts: [['y', 'Y선 · YCR (처음)'], ['main', '진로 개통 · 80'], ['run', '본선 100']] },
  cka60: { scene: 'cka60', label: '상황', def: 'ok', opts: [['ok', '정상 (처음)'], ['over', '속도 초과'], ['cos', 'ATCCOS 차단'], ['cosrun', '차단 운전'], ['psn', 'ATCPSN 차단']] },
  cka46: { scene: 'cka46', label: '상황', def: 'main', opts: [['main', '본선 60 (처음)'], ['start', '기동'], ['over', '속도 초과'], ['stop', '정지 신호 · 확인 운전'], ['yard', '구내 운전'], ['ycr', 'YCR'], ['cos', 'ATCCOS 차단']] },
  cka46w: { scene: 'cka46w', label: '상황', def: 'main', opts: [['main', '본선 60 (처음)'], ['start', '기동'], ['over', '속도 초과'], ['stop', '정지 신호 · 확인 운전'], ['yard', '구내 운전'], ['ycr', 'YCR'], ['psn', 'ATCPSN 차단'], ['cos', 'ATCCOS 차단']] },
});
const ATCT2 = [
  { id: 'cka45', tab: 'sig', ic: 'EBR', name: 'ATCEBR 여자회로 (그림 7-45)', scene: 'cka45', ctl: ['ov_cka45', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 300], set: SET('a45', 'start', 'reset'), cap: '<b>ATCEBR(ATC 비상제동 계전기)</b>는 상부 · 하부 <b>코일 2개</b>, 둘 다 무여자여야 비상제동. 기동 시 열차 정지 → <b>B32 → VZ(a) → 하부 코일</b> 여자 (VZ는 5km/h 이하에서 여자)', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a45', 'start', 'mode:x:B'), cap: '제동 핸들 1~7단 → ACK → <b>US 여자</b> → <b>B32 → ATCEBR(a) → US(a) → 3초 Time Delay → 상부 코일</b>', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a45', 'start', 'mode:x:P'), cap: '역행 → 5km/h 이상이면 <b>VZ 무여자</b> → 하부 코일 무여자. 상부 코일은 <b>ATCEBR 자기 연동</b>으로 자기유지 → 정상 운행', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a45', 'over', 'reset'), cap: '지시속도 초과 → <b>US 무여자</b> → US(a) 열림 · <b>ATC 상용 7단 제동</b>. <b>3초 Time Delay</b>가 3초 동안 상부 코일을 유지해요 (주황 막대). US 전환 접점은 아래(b)쪽으로 넘어가요', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a45', 'over', 'none'), cap: '감속도 <b>2.4km/h/s 이상</b> → 감속계기 → <b>BA 여자</b> → <b>ATCEBR(a) → BA(a) → 하부 코일</b> → 비상제동 안 걸림', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a45', 'weak', 'reset'), cap: '제동력 부족: <b>3초 이내 감속도 2.4km/h/s 미달</b> → BA 무여자 → 두 코일 모두 무여자 → <b>ATCEBR 무여자 → 비상제동</b> (안전 Loop 차단 → EBV 무여자)', dur: 10000, focus: [] },
      { at: [800, 300], set: SET('a45', 'psn', 'reset'), cap: '<b>ATCN · ATCPSN 차단</b> → B32 없음 → ATCEBR 무여자 → 비상제동 · ADU 무현시. 그림의 ATCPSN을 눌러 다시 투입해 보세요. 코일 · 접점을 눌러 직접 여자/무여자도 바꿀 수 있어요', dur: 8000, focus: [] },
    ] },
  { id: 'cka47', tab: 'sig', ic: 'YD2', name: 'YARD2 계전기 여자회로 (그림 7-47)', scene: 'cka47', ctl: ['ov_cka47', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [700, 300], set: SET('a47', 'main', 'reset'), cap: '<b>YARD2(구내 운전 계전기)</b>는 상부 · 하부 코일의 <b>유지 계전기</b>: 한 번 여자되면 전원이 끊겨도 유지, 전·후부가 동시에 여자 · 무여자. 지금은 본선 → SC 여자 · YARD2 무여자', dur: 8000, focus: [] },
      { at: [700, 300], set: SET('a47', 'main', 'code:3.2'), cap: '본선과 구내 경계 지점에서 <b>3.2Hz</b> 수신 → <b>B32 → 3.2 Decoder → YARD2 상부 코일</b> 여자 → YARD1도 여자 → ADU <b>YARD등 · 25km/h</b>', dur: 8000, focus: [] },
      { at: [700, 300], set: SET('a47', 'main', 'none'), cap: '<b>SC(b) → YARD2(a) → YARD1(a) → −20V(Time Regulator)</b> 회로 → Y선 → <b>후부 차 YARD2도 여자</b>', dur: 8000, focus: [] },
      { at: [700, 300], set: SET('a47', 'main', 'code:6.6'), cap: '본선 진입 → 본선 지시속도 수신 → <b>SC 여자 → B32 → SC(a) → YARD2 하부 코일</b> → YARD2 무여자, 인통선 Y선으로 <b>후부 차 YARD2도 무여자</b>', dur: 8000, focus: [] },
      { at: [700, 300], set: SET('a47', 'rst', 'reset'), cap: '차량기지 구내에서 기동 시 YARD가 현시되지 않으면 ATC Rack의 <b>Restore</b> 스위치 → 전·후부 YARD2 여자. 그림의 <b>Restore</b>를 눌러 보세요', dur: 8000, focus: [] },
    ] },
  { id: 'cka48', tab: 'sig', ic: 'SC', name: 'SC 계전기 여자회로 (그림 7-48)', scene: 'cka48', ctl: ['ov_cka48', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [700, 300], set: SET('a48', 'main', 'reset'), cap: '<b>SC(지시속도 계전기)</b>: <b>B32 → 25KPH ∥ 40 ∥ 60 ∥ 70 ∥ 80KPH ∥ YCR (a접점) → SC → N32</b>. 본선 지시속도 신호가 있으면 여자 → YARD2 무여자 · 정상 운전', dur: 8000, focus: [] },
      { at: [700, 300], set: SET('a48', 'main', 'code:0'), cap: '본선 지시속도가 없으면(정지 신호) <b>SC 무여자</b> → 정지신호 계전기 <b>SS</b> 여자 회로 → 확인 운전 (그림 7-49)', dur: 7000, focus: [] },
      { at: [700, 300], set: SET('a48', 'yard', 'reset'), cap: '구내 운전(YARD2 여자) 중 본선 지시속도 수신 → <b>SC 여자 → SC(a) → YARD2 하부 코일</b> → YARD2 무여자 · Y선으로 후부 차도 무여자', dur: 8000, focus: [] },
      { at: [700, 300], set: SET('a48', 'yard', 'none'), cap: '구내 운전 때는 SC가 <b>무여자</b>인 상태에서 전·후부 YARD2 여자 회로(SC(b) → YARD2(a) → YARD1(a) → −20V)를 만들어요. 직접 해 보세요: 아래 코드 버튼, 접점 · 코일을 눌러요', dur: 8000, focus: [] },
    ] },
  { id: 'cka49', tab: 'sig', ic: 'SS', name: 'SS 계전기 여자회로 (그림 7-49)', scene: 'cka49', ctl: ['ov_cka49', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 300], set: SET('a49', 'stop', 'reset'), cap: '본선 운행 중 <b>정지 신호(지시속도 없음)</b> → 속도 초과로 <b>ATC 상용 7단 제동</b> → 열차 정차. SS는 2가지 조건이 모두 있어야 여자하는 <b>AND Gate</b> 회로', dur: 12000, focus: [] },
      { at: [800, 300], set: SET('a49', 'stop', 'mode:x:B'), cap: '정차 후 <b>확인 제동(1~7단)</b> → ⓐ <b>ACK 여자 · VZ 여자</b>, ⓑ <b>YARD2 무여자 · SC 무여자</b> → <b>Latching and Gate → SS 여자</b> → ADU 15km/h · 8초 Alarm', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a49', 'stop', 'mode:x:N'), cap: 'SS는 일단 여자되면 ⓐ 없이 <b>ⓑ만으로 유지</b> → 제동 핸들을 풀어도 유지 → <b>SS(a) → 15</b> (속도비교기 · ADU 15km/h) 확인 운전', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a49', 'ycr', 'reset'), cap: '구내에서도 입환신호기 정지 → <b>YCR 수신</b> → SC 여자 → YARD2 무여자 → ⓑ는 <b>YCR(a)</b>로 → SS 여자 → ADU 15km/h', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a49', 'proc', 'reset'), cap: '확인 운전 중 본선 지시속도 수신 → SC 여자 → <b>SC(b) 열림 → ⓑ 없음 → SS 무여자</b> → 자동 전환, ADU 지시속도대로 운행', dur: 8000, focus: [] },
    ] },
  { id: 'cka54', tab: 'sig', ic: 'ALM', name: '지시속도 초과 경보음 회로 (그림 7-54)', scene: 'cka54', ctl: ['ov_cka54', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 300], set: SET('a54', 'over', 'reset'), cap: '지시속도 초과 → <b>US 무여자</b> → <b>B32 → US(b) → ACK(b) → Alarm</b> “삐—”, ADU 지시속도 막대그래프 <b>점멸(Flash)</b>, 자동으로 <b>ATC 상용 7단 제동</b>', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a54', 'over', 'mode:x:B'), cap: '<b>확인 제동(제동핸들 1~7단)</b> → ACK 여자 → <b>ACK(b) 열림 → 경보음 멈춤</b>. 동력 운전 중이면 동력 핸들 OFF', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a54', 'over', 'none'), cap: '실제속도가 지시속도 이하 → 속도비교기 출력 → <b>ACK(a) → US 여자</b> → US(a) 자기유지 → 제동핸들 완해 위치로', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a54', 'noack', 'reset'), cap: '확인 제동을 하지 않으면 “Alarm 경보음”과 함께 <b>ATC 상용 7단 제동으로 정차</b>. ATC 제동 중 3초 이내 감속도 2.4km/h/s 부족이면 비상제동 (그림 7-45)', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a54', 'ss', 'reset'), cap: '정지 신호로 정차 후 SS 여자 → <b>Time Regulator → SS(a) → Alarm</b> (8초 경보). 직접 해 보세요: 아래 버튼으로 역행 · 제동, 코일 · 접점을 눌러요', dur: 8000, focus: [] },
    ] },
  { id: 'cka57', tab: 'sig', ic: 'YCR', name: 'YCR 여자 조건 (그림 7-57)', scene: 'cka57', ctl: ['ov_cka57', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 300], set: SET('a57', 'y', 'reset'), cap: 'Y선 · 인상선 진입 시 구내 운전(YARD등 · 25km/h). 본선 진로가 개통 안 되면 입환신호기 정지 + 궤도회로 조건에 <b>YCR(16.8Hz)</b>', dur: 7000, focus: [] },
      { at: [800, 300], set: SET('a57', 'y', 'none'), cap: '<b>16.8Hz → YCR 여자</b> → <b>B32 → YCR(a) → SC 여자</b> → SC(a) → <b>YARD2 하부 코일 → YARD2 무여자</b> (후부 TC차도)', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a57', 'y', 'none'), cap: '<b>SS 여자 → ADU 15km/h(정지 신호)</b> · 8초 Alarm. 운전취급역 Y선 · 인상선의 ADU 15km/h는 <b>절대정지</b> → 진출하면 안 돼요', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a57', 'main', 'reset'), cap: '진로가 개통되어 본선 지시속도(예: 13.6Hz → 80KPH) 수신 → 본선 운전 Mode, 입환 신호기 진행 시 진출 가능', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a57', 'run', 'reset'), cap: '<b>13.6Hz → 80KPH</b>, <b>16.8Hz → YCR</b>, <b>20.4Hz → 100KPH</b> → Speed GATE. 직접 해 보세요: 아래 코드 버튼, 코일을 눌러요', dur: 7000, focus: [] },
    ] },
  { id: 'cka60', tab: 'sig', ic: 'COS', name: 'ATCCOS 회로 구성 (그림 7-60)', scene: 'cka60', ctl: ['ov_cka60', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 300], set: SET('a60', 'ok', 'reset'), cap: '정상(ATCCOS 정상 위치). 왼쪽 <b>103 → ATCN → HCR → ATCPSN → B32 → FDR(F) → ATCCOS → Receiver</b>, 오른쪽 <b>103 → BVN1 → 281 → HCR1 → 281a</b>', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a60', 'ok', 'none'), cap: '동력운전: <b>281a → US(a) → BA(b) → EBR2(a) → BR</b> 여자. 비상제동 회로: <b>281 → ATCEBR(a) → ATSEBR(b) → EMR1</b> 여자', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a60', 'over', 'reset'), cap: '지시속도 초과 → US 무여자 → <b>281a → US(b) → ATCCOS → ATCR3(a) → ATCSBR</b> 여자 → <b>ATCSBR(a) → 27 · 28 · 29선</b> → ATC 상용 7단 제동, BR 무여자 (동력 차단)', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a60', 'cos', 'reset'), cap: 'ATCCOS 차단(반드시 관제 승인 후): ① 수신기 전원 차단 → <b>“0” 인식 → ADU 15km/h · 8초 Alarm</b> ② <b>ATCSBR 회로 차단</b> → 지시속도를 넘어도 7단 제동 없음', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a60', 'cos', 'none'), cap: '③ <b>By-Pass로 BR 여자</b> → 동력운전 가능 ④ <b>ATCEBR By-Pass로 EMR1 여자</b> → 비상제동 안 걸림. 15km/h 이상이면 경보음만 (비상제동 X)', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a60', 'cosrun', 'reset'), cap: '차단 운전: 지령운전 <b>45km/h 이하</b>(속도는 TGIS), 비상제동 완해는 TGIS · BC 압력계로 확인. 차단하는 경우: ATCPSN · ATCN 복귀 불능, 차상 장치 고장, 대용 폐색, 구원열차', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a60', 'psn', 'reset'), cap: '<b>ATCPSN 차단</b> → ATC 전원 없음 → ATCEBR 무여자 → EMR1 무여자 → <b>비상제동</b>. 복귀 불능이면 관제 승인 후 그림의 <b>ATCCOS</b>를 눌러 차단해 보세요', dur: 10000, focus: [] },
    ] },
  { id: 'cka46', tab: 'sig', ic: 'ATC+', name: 'ATC 회로도 (그림 7-46) — 직접 코드 보내기', scene: 'cka46', ctl: ['ov_cka46', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 300], set: SET('a46', 'main', 'reset'), cap: 'ATC 전체 회로. 왼쪽 버튼으로 <b>궤도회로에 코드</b>를 보내면 <b>Pick Up Coil</b>이 반응 → 수신기 → 판독기 → 지시속도 계전기. 지금은 <b>60(8.6Hz)</b> → 60KPH → SC 여자 → Speed GATE 60 → Vp 60 > Vt → <b>US 여자</b> → 정상 운행', dur: 10000, focus: [] },
      { at: [800, 300], set: SET('a46', 'main', 'code:13.6'), cap: '<b>80(13.6Hz)</b> 송신 → 80KPH 여자 · 60KPH 무여자 → Speed GATE 80 → ADU 80', dur: 7000, focus: [] },
      { at: [800, 300], set: SET('a46', 'over', 'reset'), cap: '지시속도 초과 → 속도비교기 출력 OFF → <b>US 무여자</b> → ATC 상용 7단 제동 · 동력운전 차단 · <b>US(b) → ACK(b) → Alarm</b>. 콘덴서로 ATCEBR 하부 코일 유지 → 감속도 2.4 이상이면 <b>BA 여자</b>', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a46', 'over', 'mode:x:B'), cap: '확인 제동 → ACK 여자 → 경보 멈춤. Vt < Vp가 되면 <b>ACK(a) → US 여자</b> → 3초 뒤 ATCEBR 상부 코일', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a46', 'stop', 'reset'), cap: '<b>15(정지 신호)</b> 송신 → 지시속도 계전기 모두 무여자 → SC 무여자 → Vp 0 → 7단 제동으로 정차', dur: 11000, focus: [] },
      { at: [800, 300], set: SET('a46', 'stop', 'mode:x:B'), cap: '정차 후 확인 제동 → ⓐ ACK · VZ, ⓑ YARD2(b) · SC(b) → <b>Latching and Gate → SS 여자</b> → Vp 15 → ADU 15 · 확인 운전', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a46', 'yard', 'reset'), cap: '<b>25 구내 운전(3.2Hz)</b> → YARD2 상부 코일 → <b>YARD2 · YARD1 여자</b> → ADU YARD등 · 25km/h. 본선 코드를 다시 보내면 SC 여자 → <b>SC(a) → YARD2 하부</b> → 구내 운전 해제', dur: 10000, focus: [] },
      { at: [800, 300], set: SET('a46', 'ycr', 'reset'), cap: '<b>YCR(16.8Hz)</b> → YCR 여자 → SC 여자 → YARD2 무여자 → ⓑ YCR(a) → <b>SS 여자 → ADU 15</b> (Y선 입환신호기 정지)', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a46', 'cos', 'reset'), cap: 'ATCCOS 차단 → 수신기 전원 차단 → 코드 “0” → ADU 15 (그림 7-60). 직접 해 보세요: 왼쪽 버튼으로 코드를 보내고, 코일 · 접점 · ATCCOS를 눌러 여자/무여자를 바꿔요', dur: 9000, focus: [] },
    ] },
  { id: 'cka46w', tab: 'sig', ic: 'ATC⊞', name: 'ATC 전체 회로도 (그림 7-46) — 103선부터 한 화면', scene: 'cka46w', ctl: ['ov_cka46w', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 300], set: SET('a46w', 'start', 'reset'), cap: '그림 7-46 전체를 한 화면에. <b>① 103선(DC 100V)</b> → ATCN → HCR(a) 또는 MS10(F.N.R) → ATCPSN → <b>전원 공급 장치(P.S.U)</b> → B32(32V) · N32 · B15. 아래 모든 회로가 이 B32를 써요', dur: 10000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'main', 'reset'), cap: '<b>② 궤도 → Pick Up Coil</b>: 왼쪽 버튼으로 궤도회로에 코드를 보내면 레일 위 Pick Up Coil이 받아 <b>수신기</b>로. 수신기 전원은 B32 → M.S(F) → ATCCOS. 지금은 <b>60(8.6Hz)</b> → 8.6 판독기 → 60KPH 여자 → GATE 60 · SC 여자', dur: 10000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'main', 'code:13.6'), cap: '<b>80(13.6Hz)</b> 송신 → 60KPH 무여자 · 80KPH 여자 → GATE 80 → 지시속도 Vp 80 → ADU 80', dur: 8000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'main', 'reset'), cap: '<b>③ 속도비교기</b>: 속도 발전기(SG) → Shaper Limiter → 실제속도 Vt, GATE → 지시속도 Vp. <b>Vp > Vt</b>면 출력 ON → ACK(a) ∥ US(a) → <b>US 여자</b> → 동력운전 가능. US(a) → 3초 Time Delay → ATCEBR 상부 코일', dur: 10000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'over', 'reset'), cap: '지시속도 초과 → 속도비교기 출력 OFF → <b>US 무여자</b> → 7단 제동 · US(b) → ACK(b) → <b>Alarm</b>. 3초 Time Delay가 ATCEBR를 잠시 유지, 그 사이 감속도 2.4km/h/s 이상이면 감속계기 → <b>BA 여자</b> → ATCEBR 하부 코일 유지', dur: 11000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'over', 'mode:x:B'), cap: '제동 핸들 1~7단(S5) → <b>ACK 여자</b> → 경보 멈춤. Vt < Vp가 되면 ACK(a) → US 여자', dur: 9000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'stop', 'reset'), cap: '<b>15(정지 신호)</b> → 지시속도 계전기 모두 무여자 → SC 무여자 → Vp 0 → 정차. 정차 후 확인 제동 → ⓐ ACK · VZ, ⓑ YARD2(b) · SC(b) → <b>Latching and Gate → SS 여자</b> → ADU 15 · 확인 운전', dur: 12000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'yard', 'reset'), cap: '<b>3.2Hz(구내)</b> → YARD2 상부 코일 → YARD2 · YARD1 여자 → ADU YARD · 25km/h. 본선 코드가 오면 SC 여자 → SC 전환 접점 → Y선 → <b>YARD2 하부</b> → 해제 (아래 줄, 그림 7-47)', dur: 11000, focus: [] },
      { at: [800, 300], set: SET('a46w', 'psn', 'reset'), cap: '<b>ATCPSN 차단</b> → 전원 공급 장치 정지 → B32 없음 → 모든 계전기 무여자 → ATCEBR 무여자 → 비상제동. 직접 해 보세요: 그림의 ATCN · ATCPSN · MS · ATCCOS를 누르고, 왼쪽 버튼으로 코드를 보내 보세요', dur: 10000, focus: [] },
    ] },
];
{ const i = TOPICS.findIndex(t => t.id === 'cka42'); TOPICS.splice(i < 0 ? TOPICS.length : i + 1, 0, ...ATCT2); }
TOPICS.push(
  { id: 'ck81', tab: 'ckt', ic: 'BAT', name: '축전지 방전 방지 회로 (그림 2-81)', scene: 'ck81', ctl: ['ov_ck81', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1300, 640], set: SET('81', 'park', 'reset'), cap: '<b>왜 필요해?</b> 제동 핸들을 빼고(취거) 기동된 채로 차량을 세워 둔(유치) 상태에서 전차선이 끊기면 → MCB 차단 → <b>SIV 정지 → 축전지 충전 불능</b>. 그런데 Pan은 올라가 있어 103선은 계속 가압 → <b>축전지가 계속 방전</b> → 일정 전압 아래면 운행 불능!', dur: 11000, focus: [] },
      { at: [1300, 640], set: SET('81', 'park', 'none'), cap: '<b>전원 공급</b>: 전 · 후부 TC차 · T1차 <b>103선 → PLPN → SIVK(a) → 138선</b> → TC차 <b>138선 → PDARTRN → PDARTR</b> 여자. SIV가 <b>1개만 기동</b>되어 있어도 138선이 가압되어 PDARTR은 여자돼요.', dur: 10000, focus: [] },
      { at: [1300, 640], set: SET('81', 'cut', 'none'), cap: '① 유치 중 <b>전차선 단전</b> → 전체 MCB 차단 → SIV 정지 → <b>SIVK 무여자</b> → SIVK(a) 열림 → 138선 무가압 → <b>PDARTR 무여자</b>. 이제 <b>시한 3분</b> 시작 (화면 12초).', dur: 12000, focus: [] },
      { at: [1300, 640], set: SET('81', 'cut', 'none'), cap: '② 3분 뒤 <b>PDARTR(b)</b> 닫힘 → <b>103선 → PanDN → HCR4(b) → TCR1(b) → PDARTR(b) → 109선</b> → 각 M\u2032차 <b>PanR(O)</b> 여자 + TC차 109선 → Dd → <b>MCBHR(O)</b> 여자. HCR4(b) · TCR1(b)는 <b>제동 핸들 취거</b> 상태라야 닫혀 있어요.', dur: 14000, focus: [] },
      { at: [1300, 640], set: SET('81', 'cut', 'none'), cap: '③ PanR Reset → <b>PanVN → PanR(a) → PanV1 · 2</b> 무여자 → <b>Pan 하강</b> → PanR 연동으로 유지되던 <b>103선 가압 회로 차단</b> → 축전지 방전 방지!', dur: 10000, focus: [] },
      { at: [1300, 640], set: SET('81', 'back', 'none'), cap: '단전 뒤 곧 급전돼도 <b>MCB는 다시 투입되지 않아요</b> → SIV는 계속 정지 → 3분 뒤 똑같이 Pan 하강.', dur: 12000, focus: [] },
      { at: [1300, 640], set: SET('81', 'run', 'none'), cap: '<b>조건</b>: 제동 핸들이 투입된 운행 중이면 전부 <b>HCR4(b)</b> · 후부 <b>TCR1(b)</b>가 열려 있어 → <b>운행 중 단전에는 동작하지 않아요</b>. 그림의 HCR4 · TCR1을 눌러 제동 핸들 투입 · 취거를 바꿔 볼 수 있어요.', dur: 12000, focus: [] },
      { at: [1300, 640], set: SET('81', 'one', 'none'), cap: 'SIV가 <b>T1차 1개만</b> 가동해도 T1 SIVK(a) → 138선 가압 → 양쪽 TC <b>PDARTR 여자 유지</b> → 방전 방지 회로가 동작하지 않아요 (충전이 되니까).', dur: 10000, focus: [] },
      { at: [1300, 640], set: SET('81', 'rec', 'none'), cap: '방전 방지가 동작한 뒤에는: <b>제동 핸들 투입</b> → 103선 가압 → <b>Pan 상승</b>(PanUS) → <b>MCB 투입</b>(MCBCS) → SIV 기동 → 138선 → PDARTR 다시 여자.', dur: 13000, focus: [] },
      { at: [1300, 640], set: SET('81', 'park', 'none'), cap: '<b>참고 (2.5.1 (3))</b>: 운행 중 <b>장시간 단전</b>으로 서서 기다릴 때는 <b>EOCN</b>을 투입해 열차 무선전화 · 객실 비상등(방공등) · 방송 장치만 쓰게 하고, Pan 하강 · 제동 핸들 취거로 <b>축전지 사용을 최소화</b>해요.', dur: 11000, focus: [] },
    ] },
  { id: 'ck82', tab: 'ckt', ic: 'CAB', name: '운전실 교환 · 교환 중 단전 (2.5.2 · MCB 전체 회로)', scene: 'ck82', ctl: ['ov_ck82', 'ov_ck82c', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1250, 640], set: SET('82', 'arr', 'reset'), cap: '종착역 도착 직후. <b>왼쪽 TC = 도착 운전실</b>, 가운데 M\u2032 MCB 투입 회로(그림 2-52), <b>오른쪽 TC = 신(新) 운전실</b>. 손님이 타고 내리는 동안 <b>MCB는 계속 투입</b>돼 있어야 해요 (객실 서비스 전원).', dur: 10000, focus: [] },
      { at: [1250, 640], set: SET('82', 'seq', 'none'), cap: '<b>도착 운전실</b>: ① 전 · 후진 핸들 <b>OFF</b> (103 → MCN → HCR3(a) → MC(OFF), 2선 무가압) → MC Key 취거 → ② <b>제동 핸들 취거</b> → HCR 무여자. 그래도 <b>MCBHR(C)는 유지 계전기</b>라 Set 그대로 → 103 → MCN → MCBHR(a) → ADS(AC) → <b>7선</b> → 각 M\u2032 ADAN → MCBR1 · MCBR2 여자 유지.', dur: 14000, focus: [] },
      { at: [1250, 640], set: SET('82', 'seq', 'none'), cap: '<b>신 운전실</b>: ③ <b>제동 핸들 투입</b> → 운전실 선택 완료 ④ <b>ADS 위치 확인</b> ⑤ <b>MCBCS</b> → 103 → MCN → HCR3(a) → MCBCS → 100a → 신 <b>MCBHR(C)</b> 여자 → 신 운전실에서도 7선 가압 → <b>양쪽에서 동시에 MCB 투입 회로</b>.', dur: 14000, focus: [] },
      { at: [1250, 640], set: SET('82', 'seq', 'none'), cap: '⑥ MC Key 삽입 → <b>전 · 후진 핸들 전진</b> → 신 103 → MCN → HCR3(a) → MC(F) → <b>2선</b> → <b>도착 운전실 HCR(b)</b> → Dd → <b>MCBHR(O)</b> → 도착 쪽 MCBHR(a) 열림 → <b>도착 운전실 쪽 MCB 투입 회로 차단</b>. MCB는 끊기지 않고 교환 완료!', dur: 14000, focus: [] },
      { at: [1250, 640], set: SET('82', 'wrong', 'none'), cap: '<b>잘못된 순서</b>: 신 운전실에서 MCBCS <b>전에</b> 전진 → 2선이 도착 쪽 MCBHR을 Reset → 7선 무가압 → MCBR1 · 2 무여자 → <b>MCB 차단</b> (승객 불편). 이때는 MCBCS로 <b>MCB를 재투입</b>해야 해요.', dur: 30000, focus: [] },
      { at: [1250, 640], set: SET('82', 'd1', 'none'), cap: '<b>교환 중 단전 ①</b> 양쪽 제동 핸들이 빠진 상태라 <b>축전지 방전 방지 회로(그림 2-81)</b>가 3분 뒤 동작 → <b>Pan 하강 · 103선 차단 → 출입문 닫힘</b>. 급전 확인 뒤 신 운전실에서 <b>제동 핸들 투입 → Pan 상승 → MCB 투입</b>. 출입문이 먼저면 제동 핸들 투입 → 출입문 개방 → 기동 순서.', dur: 38000, focus: [] },
      { at: [1250, 640], set: SET('82', 'd2', 'none'), cap: '<b>교환 중 단전 ② MCB만 차단</b>: 단전 → MCBR1 무여자 → MCB 차단. 이때 <b>MCBR2는 자기 유지로 여자</b> 그대로(도착 쪽 7선). 바른 순서: <b>제동 핸들 투입 → 전 · 후진 핸들 전진</b>(2선으로 도착 쪽 MCBR2 회로 차단) <b>→ MCBCS</b> → MCB 투입.', dur: 33000, focus: [] },
      { at: [1250, 640], set: SET('82', 'd3', 'none'), cap: '<b>MCBCS를 먼저</b> 누르면: MCBR1은 여자되지만 <b>MCBR2가 여자 그대로</b> → MCB-C 회로의 MCBR2(b)가 열려 <b>MCB 투입 안 됨</b>. 화면은 그 뒤 전진 → MCBOS → MCBCS로 풀어 봤어요 (MCBOS로 푸는 부분은 회로를 따라 해석한 것, 교재는 순서만 안내).', dur: 40000, focus: [] },
      { at: [1250, 640], set: SET('82', 'arr', 'none'), cap: '직접 해 보세요: 그림의 <b>HCR3 · HCR</b>(누르면 그 운전실 제동 핸들 투입 · 취거), <b>MC</b>(전진 · OFF), <b>MCBCS · MCBOS · ADS</b>를 눌러요. 아래 버튼으로 교환 순서 · 교환 중 단전을 골라요. ※ 그림 2-64 차단 회로 자리는 신 운전실로 바꿨고, MCB 차단은 동작만 반영했어요.', dur: 12000, focus: [] },
    ] },
);

TOPICS.push(
  { id: 'ck22', tab: 'ckt', ic: '103', name: '103선 가압 회로 (그림 2-22)', scene: 'ck22', ctl: ['ov_ck22', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [700, 600], set: SET('22', 'ok', 'reset'), cap: '처음 상태: <b>Bat → 101선 → BatN1 → 102선</b>. 102선에는 항상 축전지 전압이 있어요 (전 · 후부 TC, T1). 점선 테두리 기기는 직접 눌러 볼 수 있어요.', dur: 7000, focus: [] },
      { at: [700, 600], set: SET('22', 'ok', 'bk:S2F:1'), cap: '전부 TC 제동 핸들 투입 → <b>BatKN1 → 102a → S2 → 104선</b> → 각 차 <b>Dd → BatKN2 → BatK → LGS</b> → BatK 여자 (전 · 후부 TC, T1)', dur: 9000, focus: [] },
      { at: [700, 600], set: SET('22', 'ok', 'none'), cap: 'BatK 접점 닫힘 → <b>Bat → 101 → BatK 접점 → 101a → BatN2 → 103선</b> 가압 (DC 84V 또는 92.5V)', dur: 7000, focus: [] },
      { at: [700, 600], set: SET('22', 'ok', 'pan:x:1'), cap: "기동 완료로 Pan 상승 → <b>M'차 PanR(a)</b> 닫힘 → <b>101a → PanR(a) → 101b → Dd → BatKN2 → BatK</b> (자기유지 길)", dur: 8000, focus: [] },
      { at: [700, 600], set: SET('22', 'ok', 'bk:S2F:0'), cap: '제동 핸들을 취거해도 104선만 끊기고 <b>PanR(a)로 BatK 여자 유지 → 103선 가압 유지</b>', dur: 8000, focus: [] },
      { at: [700, 600], set: SET('22', 'ok', 'none'), cap: '직접 해 보세요: 그림의 <b>S2 · 차단기 · LGS · PanR</b>을 누르면 동작해요. 아래 <b>상황</b> 버튼으로 고장을 골라요.', dur: 7000, focus: [] },
    ] },
  { id: 'ck23', tab: 'ckt', ic: 'SIV', name: '기동 완료 후 103선 전원 공급 (그림 2-23)', scene: 'ck23', ctl: ['ov_ck23', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [640, 430], set: SET('23', 'ok', 'reset'), cap: '기동 전: <b>Bat → BatK 접점 → BatN2 → 103선</b>. 축전지 전압계는 <b>DC 84V</b>(또는 92.5V). 103선 가압은 그림 2-22에서 만든 상태예요.', dur: 7000, focus: [] },
      { at: [640, 430], set: SET('23', 'ok', 'siv:all:1'), cap: '기동 완료 → SIV가 <b>AC 3상 440V와 DC 100V</b> 출력. <b>SIV → 191선 → BCN → 103선</b> (전 · 후부 TC, T1)', dur: 8000, focus: [] },
      { at: [640, 430], set: SET('23', 'ok', 'none'), cap: '103선 DC 100V는 <b>제어 전원</b>으로 쓰고 <b>축전지도 충전</b>해요 (103선 → BatN2 → BatK → Bat). 전압계는 <b>DC 100V</b> 현시', dur: 8000, focus: [] },
      { at: [640, 430], set: SET('23', 'sivt', 'none'), cap: 'T1차 SIV 고장: 103선은 <b>편성 관통</b>이라 전 · 후부 TC SIV가 계속 DC 100V 공급. T1 구간 AC 440V만 끊김', dur: 7000, focus: [] },
      { at: [640, 430], set: SET('23', 'sivt', 'rel:ESK1:1'), cap: '연장급전 취급으로 <b>ESK 투입</b> → 이웃 SIV의 <b>AC 440V</b>를 고장 난 구간까지 공급', dur: 7000, focus: [] },
      { at: [640, 430], set: SET('23', 'ok', 'none'), cap: '직접 해 보세요: 그림의 <b>SIV · BCN · VN · BatN2 · ESK · LGS</b>를 누르면 동작해요. 선을 누르면 전압이 보여요.', dur: 7000, focus: [] },
    ] },
  { id: 'ck24', tab: 'ckt', ic: 'SEL', name: '운전실 선택 회로 (그림 2-24)', scene: 'ck24', ctl: ['ov_ck24', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [790, 470], set: SET('24', 'ok', 'reset'), cap: '103선 가압 완료 상태(BatK 여자). 결선도는 모든 계전기가 <b>무여자</b>인 상태로 그려요.', dur: 6000, focus: [] },
      { at: [790, 470], set: SET('24', 'ok', 'bk:S9F:1'), cap: '왼쪽 TC 제동 핸들 투입 → <b>103 → HCRN → S9 → TCR1(b) → HCR1 · 2 · 3 · 4 → LGS</b> → HCR 여자 = 전부 운전실', dur: 8000, focus: [] },
      { at: [790, 470], set: SET('24', 'ok', 'none'), cap: '<b>HCR1(a) → Dd1 → 106선</b> → 후부 TC <b>HCR1(b) → TCR1 · 2 → LGS</b> → TCR 여자 = 후부 운전실. 후부 <b>TCR1(b) 열림</b>', dur: 8000, focus: [] },
      { at: [790, 470], set: SET('24', 'ok', 'bk:S9R:1'), cap: '후부에서 제동 핸들을 투입해도 <b>TCR1(b)가 열려</b> 회로가 안 만들어져요 → 운전실 선택 불가', dur: 7000, focus: [] },
      { at: [790, 470], set: SET('24', 'hcr2', 'bk:S9F:1'), cap: 'HCR1~4는 <b>직렬</b>: HCR2 코일 하나만 단선돼도 <b>모두 무여자</b> → ATS 전원 · PanUS · MCBCS를 한 운전실에서 동시에 못 쓰는 일을 막음', dur: 8000, focus: [] },
    ] },
  { id: 'ck29', tab: 'ckt', ic: 'ACM', name: 'ACM 공기 배관 · 사용 기기 (그림 2-29)', scene: 'ck29', ctl: ['ov_ck29', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1300, 300], set: SET('29', 'ok', 'reset'), cap: '공기가 없는 상태. 기동에 필요한 <b>5㎏/㎠</b> 공기를 만들려고 ACMCS를 눌러 ACM을 구동해요. 그림 속 <b>ACMCS</b>를 직접 눌러도 돼요.', dur: 6000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'pb:ACMCS_T:2.4'), cap: '전부 운전실 ACMCS → <b>103 → HCRN → 111선 → ACMKN → 111a → Dd12 → MCBR2(b) → 111g → ACMK → LGS</b> 여자, ACMLp 점등', dur: 7000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: 'ACMK 접점 → <b>103 → ACMN → 111b → ACMG → ACMK → 111c → ACM</b> 구동. <b>ACMCS(푸시버튼스위치)</b>에서 손을 떼도 <b>103 → ACMN → Dd10 → 111d → ACMK 접점 → 111e → MCBR2(b) → 111g → ACMK</b>로 자기유지(Self Hold)', dur: 7000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: '공기: <b>ACM → 역지밸브 → 제1공기통 → 역지밸브 → 감압밸브(5) → 제2공기통 → Pan · MCB · ADCg · EGS · L1 · L2 · L3</b>', dur: 8000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: '<b>7.5㎏/㎠ 이상 → ACMG가 111b · 111c 차단</b> → ACM 정지 · ACMLp 소등 (ACMK는 자기유지)', dur: 8000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: '공기통 공기가 <b>서서히 빠지다가</b> 제1공기통이 <b>6.5㎏/㎠ 이하</b>가 되면 ACMG 연결 → <b>ACMK 자기유지</b>(Dd10 → 111d → ACMK(a))로 ACM이 <b>다시 구동</b>해 채워요', dur: 30000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'mcb:x:1'), cap: '<b>MCB 투입 → MCBR2(b) 열림 → ACMK 무여자</b>. 이후 공기는 <b>CM → MR관(9㎏/㎠) → 역지밸브 → 제1공기통 → 감압밸브(5)</b>', dur: 8000, focus: [] },
    ] },
  { id: 'ck33', tab: 'ckt', ic: 'PAN', name: 'Pan 제어회로 (그림 2-33)', scene: 'ck33', ctl: ['ov_ck33', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [300, 470], set: SET('33', 'dc', 'reset'), cap: '처음: Pan 하강 · 전체 M\u2032차 MCB 차단 · 103선 가압. 전부 운전실의 <b>MCN · HCRN</b>이 ON이어야 해요. 점선 테두리 기기는 직접 눌러 볼 수 있어요.', dur: 7000, focus: [] },
      { at: [300, 470], set: SET('33', 'dc', 'pb:PanUS:2.4'), cap: 'PanUS → <b>103 → MCN → HCR3(a) → PanUS → 108선 → 각 M\u2032차 MCB(차단) → EGSR(b) → PanR(C) → 100d4</b> → PanR Set', dur: 8000, focus: [] },
      { at: [300, 470], set: SET('33', 'dc', 'none'), cap: 'PanR(a) 닫힘 → <b>103 → PanVN → PanR(a) → PanV1 · 2 → 100d4</b>: 전자밸브 여자 → 제2공기통 <b>5㎏/㎠</b> 공기 → Pan 상승. <b>PanUS(푸시버튼스위치)</b>에서 손을 떼면 108선 전원은 끊기지만 <b>PanR(C)는 Keep Relay</b>라 여자 상태 유지 → PanV1 · 2도 계속 여자', dur: 9000, focus: [] },
      { at: [300, 470], set: SET('33', 'mcb2', 'pb:PanUS:2.4'), cap: 'M\u2032② <b>MCB가 투입</b>돼 있으면 MCB(차단 보조 접점)이 열려 그 차 PanR(C)가 여자되지 않아요 → <b>M\u2032② Pan만</b> 안 올라감', dur: 10000, focus: [] },
      { at: [300, 470], set: SET('33', 'egcs', 'pb:PanUS:2.4'), cap: '교류 구간에서 <b>EGCS</b>를 취급하면 EGS 동작 · <b>EGSR 여자 → EGSR(b) 열림</b> → 전체 M\u2032차 Pan이 안 올라가요 (직류 구간은 EGCS를 취급해도 EGS 동작 안 함)', dur: 8000, focus: [] },
      { at: [300, 470], set: SET('33', 'dc', 'none'), cap: '직접 해 보세요: 그림의 <b>PanUS · PanDS · EPanDS · MCB · EGSR · ADS · 차단기</b>를 눌러요. 아래 <b>상황</b> 버튼으로 공기 없음 · PanVN 차단 · 후부 운전실을 골라요.', dur: 7000, focus: [] },
    ] },
  { id: 'ck36', tab: 'ckt', ic: 'PDN', name: 'Pan 하강 PanR(O) 여자 AC · DC (그림 2-36 · 2-37)', scene: 'ck36', ctl: ['ov_ck36', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [300, 470], set: SET('36', 'acoff', 'reset'), cap: 'Pan 상승 상태 (PanR Set · PanV1 · 2 여자). <b>교류 구간 · MCB 차단</b>. 정상 하강 순서는 MCBOS로 MCB를 먼저 차단하고 PanDS를 취급해요.', dur: 7000, focus: [] },
      { at: [300, 470], set: SET('36', 'acoff', 'pb:PanDS:2.4'), cap: 'PanDS → <b>102 → BatKN1 → PanDS → 109선</b> → 각 M\u2032차 <b>Dd → ACVR(b) 또는 MCB(차단 보조 접점) → PanR(a) → PanR(O) → 100d4</b>. 109선 → TC Dd → <b>MCBHR(O)</b>로 MCB 투입 회로도 차단', dur: 8000, focus: [] },
      { at: [300, 470], set: SET('36', 'acoff', 'none'), cap: 'PanR(O) 여자 → PanR Reset → <b>PanR(a) 열림 → PanV1 · 2 무여자</b> → 실린더 공기 배출 → Pan 하강 (보통 4~6초)', dur: 7000, focus: [] },
      { at: [300, 470], set: SET('36', 'acon', 'pb:PanDS:2.4'), cap: '교류 구간 <b>MCB 투입</b> 상태: ACVR 여자라 <b>ACVR(b) 열림</b>, MCB(차단)도 열림 → PanR(O)가 여자 안 됨 → <b>Pan이 안 내려가요</b>. 교류 구간은 MCB가 차단된 조건에서만 하강', dur: 9000, focus: [] },
      { at: [300, 470], set: SET('36', 'dcon', 'pb:PanDS:2.4'), cap: '<b>직류 구간</b>: Pan 상승 상태에서 DCVR 여자 · ACVR 무여자 → <b>ACVR(b) 닫힘</b> → MCB가 투입돼 있어도 PanR(O) 여자 → Pan 하강 (MCB는 직류 부하 전류를 차단할 수 없어서)', dur: 9000, focus: [] },
      { at: [300, 470], set: SET('36', 'dcn2', 'none'), cap: '그림 2-37: 직류 구간에서 M\u2032① <b>MCBN2 차단</b> → <b>103 → MCN → 1 → MCBHR(a) → EPanDS → ADS(DC) → 8선 → ADDN → MCBN2(b) → ACVR(b) → PanR(O)</b> → M\u2032① Pan만 하강', dur: 11000, focus: [] },
      { at: [300, 470], set: SET('36', 'epan', 'none'), cap: '<b>EPanDS</b> 취급 → <b>103 → PanDN → EPanDS → 109선</b> (PanDS와 같은 하강) + 위 b접점이 <b>1선 MCB 제어회로를 직접 차단</b>. 취급 후에는 반드시 수동 복귀 (다시 누르기)', dur: 9000, focus: [] },
      { at: [300, 470], set: SET('36', 'acoff', 'none'), cap: '직접 해 보세요: <b>PanDS · EPanDS · MCB · MCBN2 · ADS</b>를 눌러요. Pan을 다시 올리려면 그림 2-33(PanUS)에서. 아래 <b>상황</b> 버튼으로 AC · DC · MCB 투입을 골라요.', dur: 7000, focus: [] },
    ] },
  { id: 'ck41', tab: 'ckt', ic: 'PT', name: 'PT 동작 회로 DC · AC (그림 2-41)', scene: 'ck41', ctl: ['ov_ck41', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1350, 470], set: SET('41', 'dcdn', 'reset'), cap: '<b>PT(계기용 변압기)</b>는 M\u2032차 옥상에 있고, 전차선 급전 중 <b>Pan이 올라가 있는 동안 항상 동작</b>해요. 지금은 Pan 하강.', dur: 7000, focus: [] },
      { at: [1350, 470], set: SET('41', 'dcdn', 'none'), cap: '<b>1차 코일</b>은 Pan에, 1차 접지 측은 저항기(<b>DCVRRe</b> = 직류전압계전기용 저항기)를 거쳐 <b>500선(고압 접지)</b>, 그 저항기 도중에 <b>DCVR</b>(직류전압계전기). <b>2차 코일</b>은 정류기 · <b>ACVRRe1</b>(교류전압계전기용 저항기)을 거쳐 <b>ACVR</b>(교류전압계전기)에 연결돼요.', dur: 9000, focus: [] },
      { at: [1350, 470], set: SET('41', 'dcdn', 'up:all:1'), cap: '<b>직류 구간</b> Pan 상승 → <b>전차선 DC 1,500V → Pan → PT 1차 → DCVRRe1 → DCVR → 500선</b> → DCVR 여자. 한편 PT 1차 → DCVRRe3 → 500선으로 접지', dur: 9000, focus: [] },
      { at: [1350, 470], set: SET('41', 'dc', 'none'), cap: '직류는 변압이 안 되어 PT 2차에 전압이 없어요 → 정류기 출력 없음 → <b>ACVR 무여자</b>', dur: 7000, focus: [] },
      { at: [1350, 470], set: SET('41', 'acdn', 'up:all:1'), cap: '<b>교류 구간</b> Pan 상승 → <b>전차선 → Pan → PT 1차 (AC 25,000V) → PT 2차 (AC 100V) → 정류기 → ACVRRe1 → ACVR → 100선</b> → ACVR 여자', dur: 9000, focus: [] },
      { at: [1350, 470], set: SET('41', 'ac', 'none'), cap: '교류 구간에서는 DCVR 코일과 병렬인 <b>DCVRC</b>(콘덴서)로 교류가 흘러 <b>DCVR은 여자 안 됨</b> (교재 그림으로 해석)', dur: 8000, focus: [] },
      { at: [1350, 470], set: SET('41', 'ac', 'cat:x:0'), cap: '전차선이 끊기면 ACVR은 ACVRC 방전으로 <b>잠깐 뒤</b> 무여자 (회로 해석).', dur: 7000, focus: [] },
      { at: [1350, 470], set: SET('41', 'dc', 'none'), cap: '다음 단계: <b>ACVR · DCVR 여자 → 시한계전기 ACVRTR · DCVRTR 여자(그림 2-42) → 운전실 AC등 · DC등 점등(그림 2-43)</b> → MCB 투입 회로 조건. 직접 해 보세요: 그림의 <b>Pan1 · Pan2</b>를 눌러 올리고 내려요. 선을 누르면 전압이 보여요.', dur: 9000, focus: [] },
    ] },
  { id: 'ck42', tab: 'ckt', ic: 'VRTR', name: 'ACVRTR · DCVRTR 여자 (그림 2-42)', scene: 'ck42', ctl: ['ov_ck42', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1200, 640], set: SET('42', 'dc', 'reset'), cap: '그림 2-41에서 PT가 <b>ACVR</b>(교류) 또는 <b>DCVR</b>(직류)을 여자시키면, 그 a접점으로 <b>시한계전기 ACVRTR · DCVRTR</b>이 여자돼요. 각 M\u2032차 103선에서 <b>MCBN1 → 9선</b>, <b>MCBN2 → 9m선</b>. 지금은 직류 구간 · Pan 하강.', dur: 9000, focus: [] },
      { at: [1200, 640], set: SET('42', 'dc', 'up:all:1'), cap: '① Pan 상승 → 전차선 <b>DC 1,500V → PT 1차 → DCVRRe1 → DCVR</b> 여자 (그림 2-41)', dur: 6000, focus: [] },
      { at: [1200, 640], set: SET('42', 'dcup', 'none'), cap: '② <b>103선 → MCBN2 → 9m선 → DCVR(a) → Re → DCVRTR → 100b2</b> → DCVRTR(직류전압 시한계전기) 여자. 동시에 <b>DCVR(a) → Re → C(콘덴서)</b>에 충전', dur: 9000, focus: [] },
      { at: [1200, 640], set: SET('42', 'dcup', 'none'), cap: 'DCVRTR이 여자되면 코일과 병렬인 <b>DCVRTR(a) – Re</b>도 닫혀요 (그림에 있는 연동, 본문 풀이는 없음)', dur: 7000, focus: [] },
      { at: [1200, 640], set: SET('42', 'dead', 'none'), cap: '전원이 잠깐 끊겨 <b>DCVR이 무여자</b>돼도 → 콘덴서에 충전된 전기로 <b>일정 시한 동안 DCVRTR 여자 유지</b> → 짧은 단전에 DC등 · MCB 회로가 바로 끊기지 않아요 (화면에서는 2.5초쯤)', dur: 9000, focus: [] },
      { at: [1200, 640], set: SET('42', 'ac', 'up:all:1'), cap: '교류 구간: <b>AC 25,000V → PT → 정류기 → ACVR</b> 여자 → <b>103선 → MCBN1 → 9선 → ACVR(a) → 9j선 → ACVRTR → 100b2</b> → ACVRTR(교류전압 시한계전기) 여자. 한편 <b>ACVR(a) → Re → C</b> 충전. ACVRTR 코일과 병렬로 <b>Re – Re</b>, <b>Re – C</b>', dur: 10000, focus: [] },
      { at: [1200, 640], set: SET('42', 'acup', 'none'), cap: '용도: <b>ACVRTR(a) · DCVRTR(a)</b> → 운전실 <b>AC등 · DC등 점등</b>(다음 그림 2-43), 그리고 <b>MCB 투입 회로(MCBR1)</b> 조건. ※ 교재 본문은 ACVRTR 뒤를 \u2018102b2선\u2019으로 적었지만 그림은 <b>100b2</b>라 그림대로 그렸어요', dur: 9000, focus: [] },
      { at: [1200, 640], set: SET('42', 'dc', 'none'), cap: '직접 해 보세요: 그림의 <b>MCBN1 · MCBN2 · ADAN · ADDN</b>을 눌러요. 구간 · Pan 상승 · 단전은 아래 <b>상황</b> 버튼. 7a · 8a선은 이 그림에서는 다른 회로(ADCg 절환 · MCB 투입)로 이어져요', dur: 8000, focus: [] },
    ] },
  { id: 'ck43', tab: 'ckt', ic: 'LMP', name: 'DC등 점등 회로 (그림 2-43)', scene: 'ck43', ctl: ['ov_ck43', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [170, 300], set: SET('43', 'dc', 'reset'), cap: '직류 구간 · Pan 하강. 103선 가압, 각 M\u2032차 <b>PLPN · MCBN1 · MCBN2</b> ON. 시한계전기 회로(그림 2-42)를 각 M\u2032차에 함께 그렸어요.', dur: 7000, focus: [] },
      { at: [170, 300], set: SET('43', 'dc', 'up:all:1'), cap: '① Pan 상승 → 전차선 <b>DC 1,500V → 각 M\u2032차 DCVR 여자</b> (그림 2-41)', dur: 6000, focus: [] },
      { at: [170, 300], set: SET('43', 'dc', 'none'), cap: '② <b>103선 → MCBN2 → 9m선 → DCVR(a) → Re → DCVRTR → 100b2</b> 여자. 동시에 <b>DCVR(a) → Re → C(콘덴서)</b>로 충전 (그림 2-42)', dur: 7000, focus: [] },
      { at: [170, 300], set: SET('43', 'dc', 'none'), cap: '③ <b>103선 → PLPN → 130선 → DCVRTR(a) → 126선 → TC차 126선 → Dd → 126a선 → DC등(DCV) → HCR3(a) → 100선</b> → 전부 운전실 DC등 점등. HCR3(a)는 전부 운전실만 닫혀 있어 <b>전부 운전실</b>만 켜져요', dur: 9000, focus: [] },
      { at: [170, 300], set: SET('43', 'dc', 'none'), cap: '그림 2-42 시한계전기 회로: <b>ACVRTR 코일 ∥ (Re – Re) ∥ (Re – C)</b>, <b>DCVRTR 코일 ∥ (DCVRTR(a) – Re) ∥ C</b>. 콘덴서에 충전해 두었다가 ACVR · DCVR이 무여자되면 <b>일정 시한 동안</b> 시한계전기를 여자 상태로 유지해요', dur: 9000, focus: [] },
      { at: [170, 300], set: SET('43', 'dead', 'none'), cap: '잠깐 전원이 끊겨 DCVR이 무여자돼도 <b>DCVRTR은 콘덴서로 일정 시간 여자 유지</b> → DC등이 바로 꺼지지 않아요', dur: 8000, focus: [] },
      { at: [170, 300], set: SET('43', 'ac', 'up:all:1'), cap: '교류 구간: ACVR 여자 → <b>103 → MCBN1 → 9 → ACVR(a) → 9j → ACVRTR → 100b2</b> 여자 → <b>103 → PLPN → 130선 → ACVRTR(a) → 127선 → TC차 127선 → Dd → 127a선 → AC등(ACV) → HCR3(a) → 100선</b> → AC등 점등', dur: 9000, focus: [] },
      { at: [170, 300], set: SET('43', 'dc', 'none'), cap: '시한계전기의 용도(2.3.4 MCB 투입): <b>MCBR1</b> 회로에 AC 구간은 <b>ACVRTR(a) · DCVRTR(b)</b>, DC 구간은 <b>ACVRTR(b) · DCVRTR(a)</b>가 들어가요 → Pan 하강 · 단전 · 구간 불일치면 <b>MCB 투입 안 됨</b>', dur: 9000, focus: [] },
      { at: [170, 300], set: SET('43', 'dc', 'none'), cap: '직접 해 보세요: <b>PLPN · MCBN1 · MCBN2 · HCR3</b>를 눌러요. Pan 상승 · 구간은 아래 <b>상황</b> 버튼으로 골라요. ※ 교재 본문은 ACVRTR 뒤를 ‘102b2선’으로 적었지만 그림 2-42는 <b>100b2</b>라 그림대로 그렸어요', dur: 9000, focus: [] },
    ] },
  { id: 'ck52', tab: 'ckt', ic: 'MCB', name: 'MCB 투입 · 차단 회로 (그림 2-52 · 2-64)', scene: 'ck52', ctl: ['ov_ck52', 'ov_ck52n', 'ov_ck52f', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1200, 630], set: SET('52', 'ok', 'reset'), cap: '교류 구간, Pan 상승, <b>MCB 차단</b>. 왼쪽 위 <b>TC</b> · 왼쪽 아래 <b>M차</b> · 가운데 <b>M′ 투입 회로(그림 2-52)</b> · 오른쪽 <b>M′ 차단 회로(그림 2-64)</b>. 점선 테두리 기기는 직접 눌러 볼 수 있어요.', dur: 8000, focus: [] },
      { at: [1200, 630], set: SET('52', 'ok', 'pb:MCBCS:2.4'), cap: '① <b>MCBCS</b> → 103 → MCN → HCR3(a) → MCBCS → 1b → <b>MCBHR(C)</b> → Set → MCBHR(a)로 <b>1 – 1d</b> 연결 → EPanDS → 1e → <b>ADS(AC) → 7선</b> → 각 M′차 <b>ADAN → 7a</b>', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'ok', 'none'), cap: '② ADS 위치대로 ADCg 절환: 7a → MCB(차단 보조) → <b>ADCg(AC)</b> (이미 AC 측) → ADCg AC 측 보조 접점 → <b>ADAR1 · 2 여자</b>', dur: 7000, focus: [] },
      { at: [1200, 630], set: SET('52', 'ok', 'none'), cap: '③ <b>MCBR1 여자</b>: 7a → MCBN1(a) → ADAR1(a) → <b>ACVRTR(a) → DCVRTR(b)</b> → PanPS1 → PanPS2 → UCORR(b) → MTAR(b) → MCBR1 → 100b2. 구간이 맞지 않거나 Pan 공기가 4.2㎏/㎠ 이하면 여기서 막혀요.', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'ok', 'none'), cap: '④ <b>MCB-C(투입 전자밸브) 여자</b>: 7a → ADCg(AC) → M차 [L1(C) → MCBOR(a) → SqR2(b) → K] → M′ L1(C) → MCBOR(a) → SqR2(b) → K → <b>MCBR1(a) → MCBR2(b) → MCBR2(b)</b> → MCB-C → 5㎏/㎠ 공기 → <b>MCB 투입</b>', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('52', 'ok', 'none'), cap: '⑤ MCB 투입 보조 접점 닫힘 → 7a → ADAR1(a) → <b>MCBR2</b> → MCB(투입) → 여자 → <b>MCBR2(a)로 자기 유지</b> ⑥ MCBR2(b) 열림 → <b>MCB-C 무여자</b>. MCB는 기계적으로 투입 상태를 유지해요 (그림 2-62).', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('52', 'os', 'reset'), cap: '<b>정상 차단</b> (2.3.4.4): MCBOS → MCBHR(O) → MCBHR(a)가 <b>1 – 1d 차단</b> → 7선 무가압 → 전체 M′차 <b>MCBR1 · MCBR2 무여자</b>', dur: 7000, focus: [] },
      { at: [1200, 630], set: SET('52', 'os', 'none'), cap: '<b>MCB-T(차단 코일) 여자</b>: 103 → <b>MCBN1 → 9선</b> → DCVRTR(b) → ADCg(AC) → <b>MCBR1(b)</b> → Dd → MCB-T → MCB(투입) → 접지 → MCB 차단 → MCB(투입) 보조 접점이 열려 MCB-T도 무여자', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'dcos', 'reset'), cap: '<b>직류 구간 정상 차단</b>: MCBOS → 8선 무가압 → MCBR1 · 2 무여자 → 8a → ADDR1(a) → MCBR1(a) → MCBR2(a) → COR1(b) → <b>L1R 무여자 → L1 차단</b>(M차도) → 103 → MCBN2 → 9m → ADCg(DC) → <b>M차 L1(C) → L1(C)</b> → MCBR1(b) → Dd → MCB-T. 직류는 <b>L1이 부하를 끊고</b> MCB는 회로만 열어요.', dur: 12000, focus: [] },
      { at: [1200, 630], set: SET('52', 'pands', 'reset'), cap: '그 밖의 정상 차단: <b>PanDS</b> → 109선 → Dd → MCBHR(O) / <b>EPanDS</b> → 1d – 1e 차단 / <b>ADS</b> 취급 → 7 · 8선 차단 / <b>ADAN · ADDN</b> 차단 → 그 차만 MCBR1 · 2 무여자 (복귀하면 자동 재투입). 아래 <b>정상 차단</b> 버튼으로 하나씩 볼 수 있어요.', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('52', 'cat', 'reset'), cap: '<b>고장 차단 — 전차선 단전</b>: ACVR 무여자 → ACVRTR 무여자(콘덴서 시간 뒤) → <b>MCBR1 무여자</b> → MCB-T 여자 → MCB 차단. 이때 <b>MCBR2는 자기 유지로 여자 그대로</b>예요.', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'cat', 'none'), cap: '급전되면 ACVRTR → MCBR1 다시 여자. 그래도 MCB-C 회로의 <b>MCBR2(b)가 열려 있어 재투입 안 됨</b> → 고장 차단 뒤 저절로 다시 들어가는 걸 막아요.', dur: 7000, focus: [] },
      { at: [1200, 630], set: SET('52', 'cat', 'pb:MCBOS:2'), cap: '재투입은 <b>MCBOS</b>로 7선을 끊어 <b>MCBR2 무여자</b>로 만든 뒤 →', dur: 6000, focus: [] },
      { at: [1200, 630], set: SET('52', 'cat', 'pb:MCBCS:2.4'), cap: '→ <b>MCBCS</b> 취급. MCBR1 → MCB-C → MCB 투입 → MCBR2 여자 순서로 다시 들어가요. PanPS 동작도 같은 방법(MCBOS → MCBCS), <b>MTAR</b>은 MCBOS → <b>RS</b> → MCBCS.', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('52', 'acocr', 'reset'), cap: '<b>사고 차단 — ACOCR 여자</b> (MT 1차 측 과전류, CT1 검지): 103 → MCBN1 → 9 → DCVRTR(b) → ADCg(AC) → <b>ACOCR(a) → MCBTR(b)</b> → Dd → MCB-T → 바로 차단. MCBR2가 여자 그대로라 <b>재투입 안 됨</b>.', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'mcbor', 'reset'), cap: '<b>사고 차단 — MCBOR 무여자</b> (T.C.U가 MT 2차 측 과부하 · 접지 · C/I 소손 검지): MCBOR(b) → COR2(b) → MCB-T 여자 → 차단. MCB-C 회로의 MCBOR(a)도 열려 투입 불가.', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'mcbor', 'vcos'), cap: '복귀 안 되면 <b>VCOS</b> 취급 → <b>COR1 · COR2 여자</b>: COR2(b)가 차단 회로를 끊고 COR2(a)가 MCBOR(a)를 우회 → 고장 C/I 개방 · MCB 차단 방지 · MCB 투입 가능', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'mcbor', 'pb:MCBOS:2'), cap: 'MCBOS로 MCBR2를 풀고 →', dur: 5000, focus: [] },
      { at: [1200, 630], set: SET('52', 'mcbor', 'pb:MCBCS:2.4'), cap: '→ MCBCS → COR2(a)로 MCB-C 여자 → MCB 재투입', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('52', 'arr', 'reset'), cap: '<b>사고 차단 — ArrOCR 여자</b>: DC 1,500V 회로에 AC 25,000V가 들어오면 DCArr 동작 → 접지 전류를 CT2가 검지 → 103 → MCBN1 → DCVRTR(b) → <b>ArrOCR(a)</b> → MCB-T. ADCg를 거치지 않아요. 동작한 차는 완전 부동 취급 · 연장 급전.', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('52', 'inrush', 'reset'), cap: '<b>MCBTR</b>(주차단기 시한계전기): MCB 차단 중엔 MCB(차단 보조)로 여자. MCB를 투입하는 순간 돌입전류로 ACOCR이 잠깐 붙어도 <b>MCBTR이 0.5초 더 여자 → MCBTR(b) 열림</b> → 차단 안 돼요. 교-교 절연 구간 · 순간 단전 뒤 급전 때도 같아요 (ACVR(b) → ADAR1(a)).', dur: 12000, focus: [] },
      { at: [1200, 630], set: SET('52', 'mcbn1', 'reset'), cap: '<b>MCBN1 차단</b>: MCBN1(a)로 MCBR1은 무여자인데 MCB-T 전원(103 → MCBN1 → 9선)도 없어서 <b>MCB 차단 불능</b>. MCBOS를 눌러도 그대로예요. 직류 구간은 MCBN2 차단 → Pan 하강으로 부하를 끊어요 (그림 2-37).', dur: 11000, focus: [] },
      { at: [1200, 630], set: SET('52', 'on', 'reset'), cap: '정리: <b>MCB 투입 완료 = MCBR1 · MCBR2 여자, MCB-C 무여자</b>. 정상 차단은 MCBR1 · 2 둘 다 무여자 → 자동 재투입(ADAN · ADDN) 가능, 고장 · 사고 차단은 <b>MCBR2가 남아 재투입 막음</b> → MCBOS → MCBCS. 아래 버튼으로 상황을 골라 직접 해 보세요.', dur: 10000, focus: [] },
    ] },
  { id: 'ck58', tab: 'ckt', ic: 'MCB', name: 'MCB-C 회로 · 조작 기구 (그림 2-58 · 2-59 · 2-65)', scene: 'ck58', ctl: ['ov_ck58', 'ov_ckspd', 'ov_ckrst'], pins: [],
    steps: [
      { at: [1200, 630], set: SET('58', 'off', 'reset'), cap: '<b>그림 2-58 MCB-C 회로</b> (위): 7선 → ADAN → ADCg(AC 측) → <b>M차 [L1(C) → MCBOR(a) → SqR2(b) → K]</b> → M′ L1(C) → MCBOR(a) → SqR2(b) → K → <b>MCBR1(a) → MCBR2(b) → MCBR2(b)</b> → MCB-C → 접지. 아래는 MCB 조작 기구, 맨 아래는 MCB-T(Trip) 회로예요.', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('58', 'off', 'none'), cap: '조건 ① M′ · M차 <b>CIN</b>이 ON → T.C.U의 <b>MCBOR 여자</b> ② 운전실 <b>TEST SW</b>가 안 눌림 → SqR2(b) 닫힘 ③ <b>L1 · K 차단 보조 접점</b> → 주회로가 안 만들어진 상태에서만 투입 ④ <b>MCBR1 여자 · MCBR2 무여자</b> (2.3.4.3 (4))', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('58', 'close', 'reset'), cap: '<b>MCBR1 여자 → MCB-C 여자</b>: 전자밸브가 <b>배기 통로를 막고 공급 통로를 열어</b> 5㎏/㎠ 압축공기가 <b>제어 실린더</b>로 (노란색 = 공기, 실린더 압력 숫자를 보세요)', dur: 7000, focus: [] },
      { at: [1200, 630], set: SET('58', 'close', 'none'), cap: '피스톤이 올라가며 <b>70레버</b>를 밀어 올리고, 롤러는 <b>서포팅 레버 면</b>을 따라 올라가요 → <b>주 레버 반시계</b> 회전 → <b>로드가 오른쪽</b>으로, <b>신속 차단 스프링은 늘어남</b>, 보조 스위치는 b → a 쪽으로 (그림 2-59 ①~③)', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('58', 'close', 'none'), cap: '롤러가 <b>패드 플레이트</b>에 닿아 서포팅 레버 위와 패드 플레이트 사이에 <b>고정</b> → <b>가동 전극이 고정 전극에 접촉</b> = MCB 투입 완료, 보조 스위치 <b>a접점</b> (④ ⑤)', dur: 8000, focus: [] },
      { at: [1200, 630], set: SET('58', 'close', 'none'), cap: '투입 보조 접점 → <b>MCBR2 여자 · 자기 유지</b> → MCBR2(b) 열림 → <b>MCB-C 무여자</b> → 공기는 <b>배기 통로</b>로 빠지고 피스톤은 스프링으로 내려가요. 70레버가 고정돼 있어 <b>MCB는 투입 상태 유지</b> (그림 2-62). 공기를 빼 두는 건 차단을 빠르게 하려는 것.', dur: 11000, focus: [] },
      { at: [1200, 630], set: SET('58', 'trip', 'reset'), cap: '<b>정상 차단</b>: MCBOS → MCBR1 · 2 무여자 → 103 → MCBN1 → DCVRTR(b) → ADCg → <b>MCBR1(b)</b> → <b>Trip Coil(MCB-T)</b> → MCB(투입) → 접지 → Trip 로드가 오른쪽으로 (그림 2-65 ①)', dur: 8000, focus: [] },
      { at: [1200, 630], set: SET('58', 'trip', 'none'), cap: '<b>Trip 레버 · Hook 레버</b> 반시계 → <b>66레버 · 서포팅 레버</b> 반시계 → 70레버와 롤러가 아래로 빠짐 → <b>신속 차단 스프링</b>이 되돌아가며 <b>주 레버 시계</b> 방향 → 로드 왼쪽 → <b>가동 전극 개방</b> (② ③)', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('58', 'trip', 'none'), cap: '보조 스위치 <b>a접점이 열려 Trip 코일 무여자</b>(MCB-T 회로의 MCB(투입) 접점) → 레버들이 복귀하고 <b>b접점</b>과 접촉, 차단 상태 유지 (④ ⑤)', dur: 8000, focus: [] },
      { at: [1200, 630], set: SET('58', 'acc', 'reset'), cap: '<b>사고 차단</b>: ACOCR(MT 1차 측 과전류) 등은 MCBR1과 상관없이 <b>MCB-T를 직접 여자</b> → 같은 기구로 차단. MCBR2는 여자 그대로라 원인이 없어져도 <b>저절로 재투입 안 됨</b>.', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('58', 'off', 'reset'), cap: '직접 해 보세요: <b>MCBR1</b> 접점(위 · 아래 아무거나)을 누르면 투입 / 차단, <b>ACOCR</b>은 사고 차단, <b>SqR2 · MCBOR</b>는 투입 막힘. 아래 <b>흐름 속도 0.25배</b>로 느리게, 오른쪽 위 <b>3D로 돌려보기</b>로 기구를 돌려 볼 수 있어요 (같이 움직여요).', dur: 10000, focus: [] },
    ] },
  { id: 'ck66', tab: 'ckt', ic: 'OCR', name: 'AC구간 MCB 사고 차단 회로 (그림 2-66)', scene: 'ck66', ctl: ['ov_ck66', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1200, 630], set: SET('66', 'ok', 'reset'), cap: '<b>사고 차단</b> (2.3.4.4 (3)): AC 구간에서 <b>ACOCR 여자 · MCBOR 무여자 · ArrOCR 여자</b>가 되면 MCBR1과 상관없이 <b>MCB-T를 직접 여자</b>시켜 MCB를 차단해요. 전원은 103 → <b>MCBN1 → 9선 → DCVRTR(b)</b>.', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('66', 'acocr', 'reset'), cap: '<b>ACOCR</b>(교류과전류 계전기): <b>CT1</b>이 MT 1차 측 과전류를 검지 → 103 → MCBN1 → DCVRTR(b) → ADCg(AC) → <b>ACOCR(a) → MCBTR(b)</b> → Dd → MCB-T → MCB(투입) → 접지 → MCB 차단', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('66', 'inrush', 'reset'), cap: '<b>MCBTR</b>(주차단기 시한계전기): MCB를 투입할 때 · 교-교 절연 구간 · 순간 단전 뒤 급전될 때 <b>돌입전류</b>로 ACOCR이 동작해도, MCBTR이 <b>0.5초</b> 여자 상태를 유지해 <b>MCBTR(b)가 열려</b> 있어서 차단 안 돼요.', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('66', 'mcbor', 'reset'), cap: '<b>MCBOR</b>(주차단기 차단계전기): M′ · M차 <b>T.C.U</b>에서 항상 여자. MT 2차 측 과부하 · 2차 측 접지 · C/I 전력변환소자 소손이면 <b>무여자</b> → <b>MCBOR(b) → COR2(b)</b> → MCB-T → 차단', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('66', 'mcborm', 'reset'), cap: '<b>M차</b> MCBOR이 무여자돼도 M차 [COR2(b) → MCBOR(b)]로 <b>M′차 MCB-T</b>가 여자 → 그 Unit MCB 차단 (M차는 Pan · MCB가 없어 M′차 MCB로 끊어요)', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('66', 'vcos', 'reset'), cap: 'MCBOR 무여자와 함께 <b>CIFR</b> 여자 → 고장 복귀가 안 되면 <b>VCOS</b> 취급 → <b>COR1 · 2 여자</b> → <b>COR2(b)가 열려 MCB 차단 방지</b>, 고장 C/I 개방 · 고장 표시등 소등 · MCB 투입 가능', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('66', 'arr', 'reset'), cap: '<b>ArrOCR</b>(피뢰기과전류 계전기): DC 1,500V 회로에 AC 25,000V가 들어오면 <b>DCArr</b>이 접지 회로를 만들고 <b>CT2</b>가 검지 → 103 → MCBN1 → DCVRTR(b) → <b>ArrOCR(a)</b> → MCB-T (ADCg를 거치지 않아요). 변전소도 급전 차단기 · HSCB가 끊겨 전차선 단전 → 그 차는 완전 부동 취급 · 연장 급전', dur: 11000, focus: [] },
      { at: [1200, 630], set: SET('66', 'mcbn1', 'reset'), cap: '<b>MCBN1이 차단</b>되어 있으면 사고가 나도 MCB-T에 전원이 없어 <b>MCB 차단 불능</b>이에요.', dur: 8000, focus: [] },
      { at: [1200, 630], set: SET('66', 'dc', 'reset'), cap: '<b>직류 구간</b>은 DCVRTR 여자 → <b>DCVRTR(b)</b>가 열려 이 회로는 동작하지 않아요. DC 구간은 MCB가 사고 전류를 끊지 못하고 <b>L1 Trip</b>으로 차단해요.', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('66', 'ok', 'reset'), cap: '직접 해 보세요: <b>ACOCR · ArrOCR</b>을 누르면 사고, <b>MCBOR</b>(M′ · M차)을 누르면 무여자, <b>COR2</b>는 VCOS, <b>MCBN1</b>은 NFB, <b>MCB</b> 보조 접점을 누르면 다시 투입. 사고 차단 뒤 실제 재투입은 MCBOS → MCBCS (그림 2-52).', dur: 10000, focus: [] },
    ] },
  { id: 'cks44', tab: 'ckt', ic: 'SIV', name: 'SIV 주 회로도 (그림 4-4)', scene: 'cks44', ctl: ['ov_cks44', 'ov_ckigbt', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 380], set: SET('s44', 'ok', 'reset'), cap: 'SIV = <b>입력부 → 쵸퍼부 → 인버터부 → 출력부 → 충전장치</b>. 701선 DC 1,500V → IVF → IVS → IVHB → FL → BT → 쵸퍼(CH1 · CH2) → SL → 12상 IGBT 인버터 → TR1 · TR2 → <b>AC 440V 60Hz</b> → SIVK → 부하, BCT → RF → BCN → <b>103선 DC 100V</b>', dur: 13000, focus: [] },
      { at: [800, 380], set: SET('s44', 'ok', 'none'), cap: '<b>인버터부</b>: 6상 인버터 2대를 <b>30° 위상차</b>로 운전 → 변압기에서 합성. IGBT는 실제 60Hz(1주기 1/60초)라 너무 빨라서, 아래 <b>IGBT 속도</b>로 1주기 10초 · 20초 · 30° 한 칸씩 볼 수 있어요. 초록 = 켜진 IGBT', dur: 14000, focus: [] },
      { at: [800, 380], set: SET('s44', 'start', 'reset'), cap: '<b>기동</b>: ① 103 → IVCN → <b>115선</b> ② Pan · MCB → <b>701선 DC 1,500V</b> ③ M′차 103 → AMCN → L1RR(a) · SIVSR(a) → <b>114b선</b>(기동명령). 셋 다 있으면 → HK 동작 → IVHB 투입 → FC 초기충전(RC) → BT 점호 → 쵸퍼 → 인버터 → <b>SIVK 투입</b>', dur: 16000, focus: [] },
      { at: [800, 380], set: SET('s44', 'stop', 'reset'), cap: '<b>정지 제어</b>: Pan 하강 · MCB 차단, IVCN · AMCN 차단, 보호장치 동작 → <b>IVHB 차단 · HK 닫힘</b>(FC 방전)', dur: 9000, focus: [] },
      { at: [800, 380], set: SET('s44', 'warn', 'reset'), cap: '<b>경고장</b>: 즉시 IVHB 차단 → 정지 → <b>3초 후 자동 Reset</b>으로 재기동 → 60초 감시 (모니터 표시 · Fault등 없음)', dur: 16000, focus: [] },
      { at: [800, 380], set: SET('s44', 'warn2', 'reset'), cap: '감시 60초 안에 재고장 → <b>중고장</b> → SIVFR 여자 (Fault등 · 차측등 · "SIV 고장") · 자동 Reset Locking', dur: 22000, focus: [] },
      { at: [800, 380], set: SET('s44', 'heavy', 'reset'), cap: '<b>중고장</b> → SIVFR 여자. 그림의 <b>RESET SW</b>를 누르면 복귀 → 재기동. IVF 용손처럼 Reset으로 안 되면 <b>연장급전</b>(그림 4-11)', dur: 12000, focus: [] },
      { at: [800, 380], set: SET('s44', 'ext', 'reset'), cap: '<b>외부전원 공급(SSS)</b>: SIV를 구동하지 않고 외부 AC 3상 440V → SSCN → SSK → 고압보조 부하 · 충전장치. 직접 해 보세요: <b>IVS · IVCN · AMCN · L1RR · SIVSR · BCN · SSK · SSCN · RESET SW</b>를 눌러요', dur: 12000, focus: [] },
    ] },
  { id: 'cks411', tab: 'ckt', ic: 'ESK', name: '연장급전 간략도 (그림 4-11)', scene: 'cks411', ctl: ['ov_cks411', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [800, 380], set: SET('s411', 'ok', 'reset'), cap: '10량 편성은 SIV 3대(<b>TC1 · T1 · TC2</b>)가 3개 Unit(3량 · 3량 · 4량)에 따로 AC 440V를 공급해요. M′차 Pan → MCB → <b>DC 1,500V</b> → SIV → <b>U401 · V401 · W401</b>. Unit 사이는 3 · 6호차 T차의 <b>ESK(연장급전 접촉기)</b>로 끊겨 있어요', dur: 11000, focus: [] },
      { at: [800, 380], set: SET('s411', 'f1', 'reset'), cap: '<b>전부 Unit SIV 중고장</b> → 그 Unit AC 440V 끊김 → 운전실 <b>ESPS</b> 취급 → 고장차 IVCN 자체 차단 → <b>103선 → ESKN → IVCN(b) → ESS ② → 168선 → 3호차 ESKS ⑩ → ESK 코일</b> → ESK 투입 → 중간 Unit SIV가 전부 Unit까지 공급', dur: 13000, focus: [] },
      { at: [800, 380], set: SET('s411', 'f2', 'reset'), cap: '<b>중간 Unit(T1) SIV 고장</b> → ESS <b>①</b>(설정 위치) → 3호차 ESK → <b>전부 SIV</b>가 6량 담당. ② 위치면 6호차 ESK → 후부 SIV가 7량을 맡아 부하가 커서 ①로 둬요', dur: 12000, focus: [] },
      { at: [800, 380], set: SET('s411', 'f3', 'reset'), cap: '<b>후부 Unit SIV 고장</b> → 후부 TC차 IVCN 차단 → ESS → 168선 → <b>6호차 ESKS ⑩ → ESK</b> 투입 → 중간 Unit SIV가 후부 Unit 공급', dur: 11000, focus: [] },
      { at: [800, 380], set: SET('s411', 'pan', 'reset'), cap: '2호차 Pan을 내려도 중간 Unit DC 1,500V가 <b>EqRe(전류 평형용 저항기)</b>로 들어와 TC1 SIV는 멈추지 않아요(절연구간 통과용). SIV 고장이 아닌 경우(Pan 하강 · 완전부동 등)는 ESPS로 안 되고 <b>고장차 배전반 IVCN을 직접 차단</b>해야 연장급전이 돼요', dur: 15000, focus: [] },
      { at: [800, 380], set: SET('s411', 'essn', 'reset'), cap: '연장급전이 안 되면 <b>ESS가 자차(N)</b> 위치인지, T차 <b>ESKS가 ⑩(T) 위치</b>인지 확인해요. 직접 해 보세요: 그림의 <b>Pan · MCB · ESKN · IVCN · ESS · ESKS</b>를 누르고, <b>SIV</b>를 누르면 고장 ↔ 복귀', dur: 12000, focus: [] },
    ] }
);
})();
