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
  ckspd: { scene: null, label: '흐름 속도', def: '1', opts: [['0', '❚❚ 정지'], ['0.25', '0.25배'], ['0.5', '0.5배'], ['1', '1배'], ['2', '2배']] },
  ckrst: { scene: null, label: '다시', def: 'x', opts: [['go', '↺ 처음 상태로']] },
  ckc: { scene: null, label: '', def: '', opts: [] },
});
OVCTL.ckspd.live = () => false;
OVCTL.ckrst.live = (v, S) => { if (SIM) { initSim(SIM.fk, SIM.sk, document.getElementById('ckroot')); } S.ckrst = 'x'; return false; };
const V = (S, k) => S[k] || OVCTL[k].def;

/* ---------- 색 · 크기 ---------- */
const COL = { ac: '#8c7bff', '191': '#ff5a5a', '103': '#ff5a5a', '102': '#ffcf5a', '104': '#5aa9ff', '106': '#b08cff', '111': '#5aa9ff', '105': '#ffa64d', y: '#ffcf5a', r: '#ff5a5a', b: '#5aa9ff', p: '#b08cff', o: '#ffa64d', g: '#5fd38d' };
const DIM = '#3b4249', INK = '#c9d1d9', GRN = '#5fd38d', RED = '#ff4d4d', YEL = '#ffcf5a';
const SPEED = 300;            // 전기가 퍼지는 빠르기 (그림 px / 초, 1배)
const HOLD = 0.35;            // 코일에 전기가 닿은 뒤 여자까지
const HALF = { c: 19, nfb: 19, lgs: 19, pb: 19, mc: 7, coil: 22, lamp: 14, d: 10, mot: 18, res: 14, bk: 34, bat: 34, acmg: 19, jp: 14, siv: 2, vm: 20, ri: 0.1 };

/* ---------- 모델 만들기 도구 ---------- */
const Mk = () => ({ N: {}, E: [], gnd: new Set(), src: [], deco: '', top: '' });
const nd = (M, p) => { if (typeof p === 'string') return p; const id = p[0] + ',' + p[1]; M.N[id] = p; return id; };
const W = (M, a, b, ln, via = [], o = {}) => { M.E.push(Object.assign({ k: 'w', a: nd(M, a), b: nd(M, b), ln, via }, o)); };
const Cp = (M, k, id, a, b, o = {}) => { const e = Object.assign({ k, id, a: nd(M, a), b: nd(M, b) }, o); M.E.push(e); return e; };
const GND = (M, p) => M.gnd.add(nd(M, p));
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
    const vert = A[0] === B[0]; e.ax = vert ? 'v' : 'h';
    const ia = vert ? 1 : 0, sg = Math.sign(B[ia] - A[ia]) || 1; e.sg = sg;
    const mid = e.at != null ? e.at : (A[ia] + B[ia]) / 2, h = HALF[e.k] || 15;
    e.c = vert ? [A[0], mid] : [mid, A[1]];
    const t1 = vert ? [A[0], mid - sg * h] : [mid - sg * h, A[1]], t2 = vert ? [A[0], mid + sg * h] : [mid + sg * h, A[1]];
    if (e.k === 'jp') e.segs = [{ d: `M${A[0]} ${A[1]} Q${e.c[0]} ${e.c[1] + 30} ${B[0]} ${B[1]}`, len: 44 }];
    else e.segs = [[A, t1], [t2, B]].filter(p => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) > 0.5).map(segOf);
    e.len = e.segs.reduce((s, q) => s + q.len, 0) + (e.k === 'jp' ? 0 : 2 * h);
  });
  const deg = {}; M.E.forEach(e => { if (e.k === 'bat') return; deg[e.a] = (deg[e.a] || 0) + 1; deg[e.b] = (deg[e.b] || 0) + 1; });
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
      const pr = s.st[e.id], pv = pr ? -6.5 : -13;
      h += Cc(-13, 0, 5, term) + Cc(13, 0, 5, term) + L(-17, pv, 17, pv, pr && lit ? col : INK, 3.2) + L(0, pv, 0, pv - 11, INK, 2);
      h += Pd([['M', -12, pv - 11], ['Q', 0, pv - 26, 12, pv - 11], ['Z']], pr ? GRN : INK, 1.8, pr ? 'rgba(95,211,141,.35)' : '#1b2025');
      h += Pd([['M', -4, pv + 3], ['L', 4, pv + 6], ['L', -4, pv + 9], ['L', 4, pv + 12]], '#6b747c', 1.2);
      break;
    }
    case 'mc': {
      const g = on ? 2.6 : 7, c = on && lit ? col : INK;
      h += L(-g, -12, -g, 12, c, 4.5, ';stroke-linecap:butt') + L(g, -12, g, 12, c, 4.5, ';stroke-linecap:butt');
      break;
    }
    case 'siv': {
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
      const c = cur ? GRN : (s.fault.has(e.id) ? RED : INK);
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
  }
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
  if (e.k === 'siv') { const [bx, by, bw, bh] = e.box; return `<rect class="ckhit" data-ckc="${e.id}" x="${bx - 6}" y="${by - 6}" width="${bw + 12}" height="${bh + 12}" rx="6"/>`; }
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
    case 'w': case 'jp': case 'res': case 'coil': case 'lamp': case 'mot': case 'd': case 'ri': case 'vm': return true;
    case 'nfb': case 'lgs': case 'bk': case 'pb': return !!s.st[e.id];
    case 'c': { const r = s.R[e.rel].on; return e.nc === 'a' ? r : !r; }
    case 'mc': return s.R[e.rel].on;
    default: return false;
  }
}
// 실제처럼 마디 전압을 풀어서 계산 (코일 · 표시등 · 전동기 = 부하, 선 · 닫힌 접점 = 도체, 다이오드 = 한 방향)
const GW = 1e5, GL = 1;
function gOf(s, e, dOn) {
  if (e.k === 'bat' || !conducts(s, e)) return 0;
  if (e.k === 'd') return dOn[e.i] ? GW : 0;
  if (e.k === 'vm') return 1e-5;
  return /^(coil|lamp|mot|res|ri)$/.test(e.k) ? GL : GW;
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
    batV: sc.batV != null ? sc.batV : (F.batV || 84), supply: !sc.noSupply, P1: sc.P1 || 0, P2: sc.P2 || 0, MR: sc.MR || 0, acmgClosed: true, log: [] };
  if (sc.noSupply) s.batV = 0;
  s.siv = {}; M.E.forEach(e => { if (e.k === 'siv') s.siv[e.id] = !!sc.siv; });
  Object.entries(F.relays).forEach(([k, r]) => s.R[k] = { on: sc.rel && k in sc.rel ? !!sc.rel[k] : !!r.def, ext: !!r.ext, nm: r.nm, hide: r.hide, pend: null });
  M.E.forEach(e => { if (e.k === 'nfb' || e.k === 'lgs') s.st[e.id] = !(sc.off || []).includes(e.id); if (e.k === 'bk' || e.k === 'pb') s.st[e.id] = false; });
  if (F.air) s.acmgClosed = s.fault.has('ACMG') || s.P1 < 7.5;
  // 처음 상태는 바로 맞춰 둠 (애니메이션 없이)
  for (let n = 0; n < 12; n++) {
    const r = solve(s); s.lit = r.lit; s.cur = r.cur; s.Vn = r.V;
    let ch = false;
    Object.entries(s.R).forEach(([k, R]) => { if (R.ext) return; const want = M.E.some(e => e.k === 'coil' && e.rel === k && r.cur.has(e)); if (want !== R.on) { R.on = want; ch = true; } });
    if (!ch) break;
  }
  s.lit.forEach((v, e) => s.vis[e.i] = { st: 'on', rev: v.from === e.b });
  SIM = s; attach(s, root);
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
}
function logEv(s, t) { s.log.unshift(t); s.log.length = Math.min(s.log.length, 4); }
function update(s) {
  const r = solve(s), now = s.T, M = s.M;
  const newOn = [], newOff = [];
  r.lit.forEach((v, e) => { if (!s.lit.has(e)) newOn.push([e, v]); });
  s.lit.forEach((v, e) => { if (!r.lit.has(e)) newOff.push([e, v]); });
  const d0 = Math.min(...newOn.map(x => x[1].sd)), d1 = Math.min(...newOff.map(x => x[1].sd));
  newOn.forEach(([e, v]) => { s.vis[e.i] = { st: 'draw', t0: now + (v.sd - d0) / SPEED, dur: Math.max(0.12, e.len / SPEED), rev: v.from === e.b }; });
  newOff.forEach(([e, v]) => { const o = s.vis[e.i]; s.vis[e.i] = { st: 'dead', t0: now + (v.sd - d1) / SPEED, rev: o ? o.rev : false }; });
  s.Vold = s.Vn || {}; s.lit = r.lit; s.cur = r.cur; s.Vn = r.V;
  Object.entries(s.R).forEach(([k, R]) => {
    if (R.ext) return;
    const coils = M.E.filter(e => e.k === 'coil' && e.rel === k);
    const want = coils.some(e => r.cur.has(e));
    if (want === R.on) { R.pend = null; return; }
    if (R.pend && R.pend.want === want) return;
    const at = want ? Math.max(...coils.map(e => { const vi = s.vis[e.i]; return vi && vi.st === 'draw' ? vi.t0 + vi.dur : now; })) + HOLD
      : Math.max(...coils.map(e => { const vi = s.vis[e.i]; return vi && vi.st === 'dead' ? vi.t0 : now; })) + HOLD;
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
    R.pend = null; R.on = due.want; logEv(s, `${R.nm} ${due.want ? '여자' : '무여자'}`); update(s);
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
    let x = 20, h = '';
    Object.values(s.R).filter(R => !R.hide).forEach(R => { const w = R.nm.length * 11 + 70; h += `<g transform="translate(${x} 0)"><rect width="${w}" height="26" rx="13" style="fill:${R.on ? 'rgba(95,211,141,.14)' : 'rgba(255,255,255,.03)'};stroke:${R.on ? GRN : '#3a3f45'}"/><text x="14" y="18" class="tiny" style="fill:${R.on ? GRN : '#8a939b'}">${R.nm} · ${R.on ? '여자' : '무여자'}</text></g>`; x += w + 10; });
    if (s.log.length) h += `<text x="${Math.max(x + 10, 760)}" y="18" class="tiny" style="fill:#ffcf5a">▶ ${s.log.slice(0, 3).join('  ◂ ')}</text>`;
    s.chipEl.innerHTML = h;
  }
  if (s.meterEl && s.F.meter) s.meterEl.innerHTML = s.F.meter(s);
}

/* ---------- 그리기 ---------- */
function render(fk, sk) {
  const F = FIGS[fk], M = Mk(); F.build(M); prep(M);
  const sc = F.sc[sk] || F.sc[F.def];
  let h = `<g id="ckroot" data-key="${fk}:${sk}">`;
  h += `<text x="20" y="22" class="tiny dim">${F.title} — 교재 그림을 2장 기호로 다시 그림 · 점선 테두리 기기는 눌러서 조작</text>`;
  h += `<text x="1580" y="22" class="tiny yel" text-anchor="end">상황: ${sc.n}</text>`;
  h += M.deco;
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path d="${q.d}" style="fill:none;stroke:${DIM};stroke-width:2"/>`).join('')).join('') + '</g>';
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path data-l="${e.i}" d="${q.d}" pathLength="1" style="fill:none;stroke:${e.col};stroke-width:3;stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0;stroke-linejoin:round"/>`).join('')).join('') + '</g>';
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path data-q="${e.i}" d="${q.d}" style="fill:none;stroke:#fff;stroke-width:1.5;stroke-dasharray:3 11;opacity:0;pointer-events:none"/>`).join('')).join('') + '</g>';
  h += M.dots.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" style="fill:${INK}"/>`).join('');
  [...M.gnd].forEach(k => { const [x, y] = M.N[k]; h += `<path d="M${x - 11} ${y} H${x + 11} M${x - 7} ${y + 5} H${x + 7} M${x - 3} ${y + 10} H${x + 3}" style="stroke:${INK};stroke-width:1.8"/>`; });
  h += '<g>' + M.E.map(e => e.segs.map(q => `<path class="ckwh" data-ckw="${e.i}" d="${q.d}"/>`).join('') + (e.k === 'w' || e.k === 'jp' ? '' : (() => { const a = (HALF[e.k] || 16) + 4, b = 16, v = e.ax === 'v'; return `<rect class="ckwb" data-ckw="${e.i}" x="${e.c[0] - (v ? b : a)}" y="${e.c[1] - (v ? a : b)}" width="${2 * (v ? b : a)}" height="${2 * (v ? a : b)}"/>`; })())).join('') + '</g>';
  h += M.top;
  h += '<g id="cksym"></g>';
  M.E.forEach(e => {
    if (e.lab) {
      const [cx, cy] = e.c, vert = e.ax === 'v';
      const lp = e.lp || (vert ? [26, 5, 'start'] : [0, e.k === 'bk' ? -30 : -24, 'middle']);
      const x = cx + lp[0], y = cy + lp[1], w = e.lab.length * 8 + 10, x0 = lp[2] === 'start' ? x - 4 : lp[2] === 'end' ? x - w + 4 : x - w / 2;
      h += `<text x="${x}" y="${y}" class="tiny" text-anchor="${lp[2]}" style="fill:${e.click ? YEL : '#d8dde2'};paint-order:stroke;stroke:#0b0d0f;stroke-width:4px;stroke-linejoin:round">${e.lab}</text>`;
      h += `<rect class="cklb" data-ckl="${e.i}" x="${x0}" y="${y - 14}" width="${w}" height="20" rx="3"/>`;
    }
    if (e.click) h += hitBox(e);
  });
  h += `<text id="ckmeter" x="20" y="700" class="tiny"></text>`;
  h += `<g id="ckchips" transform="translate(0 714)"></g>`;
  return h + '</g>';
}

/* ---------- 조작 ---------- */
function act(s, id, how) {
  const e = s.M.E.find(x => x.id === id); if (!e) return;
  if (e.k === 'pb') {
    if (how === 'down') { s.st[id] = true; s.pbDown = id; s.pbT = s.T; logEv(s, `${e.lab} 누름`); update(s); }
    return;
  }
  if (how !== 'down') return;
  if (e.k === 'siv') {
    if (s.fault.has(id)) { logEv(s, 'SIV 고장 — 출력 안 됨'); syncSyms(s); return; }
    s.siv[id] = !s.siv[id]; logEv(s, s.siv[id] ? 'SIV 기동 → DC 100V · AC 440V 출력' : 'SIV 정지'); update(s); return;
  }
  if (e.click && e.click !== 'PanR' && e.click !== 'MCBR2' && s.R[e.click] && s.R[e.click].ext) { const R = s.R[e.click]; R.on = !R.on; logEv(s, `${R.nm} ${R.on ? '투입' : '개방'}`); update(s); return; }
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
    if (s.T - t0 < 8 && Object.values(s.R).some(R => !R.ext && R.pend && R.pend.want)) { s.ev.push({ at: s.T + 0.2, fn: go }); return; }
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
  if (a === 'bk') { const on = v === '1'; if (!!s.st[id] !== on) act(s, id, 'down'); }
  else if (a === 'pan') { const on = v === '1'; if (s.R.PanR.on !== on) { s.R.PanR.on = on; logEv(s, on ? 'Pan 상승 → PanR 여자' : 'Pan 하강'); update(s); } }
  else if (a === 'pb') { act(s, id, 'down'); s.pbT = s.T; release(s, id, +v || 2.4); }
  else if (a === 'mcb') setMcb(s, v === '1');
  else if (a === 'siv') { const on = v === '1'; let n = 0; s.M.E.forEach(e => { if (e.k === 'siv' && (id === 'all' || e.id === id) && !s.fault.has(e.id) && s.siv[e.id] !== on) { s.siv[e.id] = on; n++; } }); if (n) { logEv(s, on ? 'SIV 기동 → DC 100V · AC 440V 출력' : 'SIV 정지'); update(s); } }
  else if (a === 'rel') { const R = s.R[id], on = v === '1'; if (R && R.on !== on) { R.on = on; logEv(s, `${R.nm} ${on ? '투입' : '개방'}`); update(s); } }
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
  SIM.T += dt; tickEvents(SIM); if (SIM.F.air) airTick(SIM, dt); frame(SIM);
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
  ACMCS: ['보조공기압축기 스위치 (푸시버튼)', 'ACM Control Switch', '누르는 동안만 회로를 연결 (표 2-2). 전부 TC: 103 → HCRN → ACMCS → 111선. M\u2032차: 103 → ACMN → ACMCS → 111선. 눌러 보세요.'],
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
const KIND = { c: '연동 (계전기 접점)', nfb: '회로 차단기', lgs: 'LGS 및 접지', pb: '푸시버튼 스위치', mc: '전자 접촉기 주 접점', coil: '계전기 · 접촉기 코일', lamp: '표시등', d: '다이오드', mot: '전동기', res: '저항', bk: '제동 제어기 접점', bat: '축전지', acmg: '조압기 (압력 스위치)', siv: '정지형 인버터', vm: '전압계' };
function stateTxt(s, e) {
  const on = conducts(s, e);
  switch (e.k) {
    case 'nfb': case 'lgs': return s.st[e.id] ? '투입 (ON)' : '<b class="r">차단 (OFF)</b>';
    case 'bk': return (s.st[e.id] ? '제동 핸들 투입 → 접점 닫힘' : '제동 핸들 취거 → 접점 열림') + (s.fault.has(e.id) ? ' · <b class="r">접점 불량</b>' : '');
    case 'pb': return s.st[e.id] ? '누르는 중 → 연결' : '뗌 → 열림';
    case 'c': { const R = s.R[e.rel]; return `${R.nm} ${R.on ? '<b class="g">여자</b>' : '무여자'} → ${e.nc}접점 ${on ? '닫힘' : '열림'}`; }
    case 'mc': { const R = s.R[e.rel]; return `${R.nm} ${R.on ? '<b class="g">여자</b>' : '무여자'} → 주 접점 ${on ? '닫힘' : '열림'}`; }
    case 'coil': return s.fault.has(e.id) ? '<b class="r">코일 단선</b>' : s.cur.has(e) ? '<b class="g">여자</b> (전류 흐름)' : '무여자';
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
const fV = v => v < 0.5 ? '<b class="v0">0 V</b>' : `<b class="v">DC ${v.toFixed(1)} V</b>`;
const fP = p => p < 0.05 ? '<b class="v0">0.0 ㎏/㎠</b>' : `<b class="v">${p.toFixed(2)} ㎏/㎠</b>`;
const row = (a, b) => `<div class="ap-row"><span>${a}</span><p>${b}</p></div>`;
function liveHtml(s) {
  if (!POP) return '';
  if (POP.t === 'w') {
    const e = s.M.E[POP.k], va = nodeV(s, e.a), vb = nodeV(s, e.b), v = Math.max(va, vb), flow = s.cur.has(e) && shownEdge(s, e) === 1;
    if (e.ln === 'ac') return row('전압', v >= 0.5 ? '<b class="v">AC 3상 440 V</b>' : '<b class="v0">0 V</b>') + row('상태', v >= 0.5 ? '가압 (SIV 출력)' : '무가압');
    return row('전압', fV(v) + ' <span class="tiny dim">(100선 기준)</span>') + row('상태', v >= 0.5 ? (flow ? '가압 · <b class="g">전류 흐름</b>' : '가압 (전류는 흐르지 않음)') : '무가압');
  }
  if (POP.t === 'e') {
    const e = s.M.E[POP.k];
    if (e.k === 'bat') return row('지금', stateTxt(s, e)) + row('단자 전압', fV(s.supply || s.batV ? s.batV : 0));
    const va = nodeV(s, e.a), vb = nodeV(s, e.b), hi = Math.max(va, vb), lo = Math.min(va, vb);
    const load = /^(coil|lamp|mot|res|vm)$/.test(e.k);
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
const LNAME = { '100': '100선 (귀선 · −)', '101': '101선 (축전지)', '102': '102선 (축전지 상시 가압)', '103': '103선 (제어 전원)', '104': '104선 (BatK 여자)', '105': '105a선', '106': '106선 (후부 TCR 여자)', '111': '111선 (ACM 제어)' };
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
  openPop(s, `<div class="ap-h"><b>${LNAME[nm] || (/^\d/.test(nm) ? nm + '선' : nm)}</b><em>전선</em></div><p class="ap-d">${e.ln === 'ac' ? 'SIV가 만든 AC 3상 440V가 지나가는 선(3가닥). 연장급전 때는 ESK로 이웃 구간에 공급됩니다.' : '누른 선의 전압이 실시간으로 바뀝니다. 축전지 전압은 DC 84V(또는 92.5V), 기동 후 SIV 출력은 DC 100V이고, 접점 · 스위치가 열리면 그 뒤로는 0 V가 됩니다.'}</p>`, x, y);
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
  st.textContent = '.ckhit{fill:rgba(255,207,90,.04);stroke:rgba(255,207,90,.5);stroke-width:1.2;stroke-dasharray:4 3;cursor:pointer;pointer-events:all}.ckhit:hover{fill:rgba(255,207,90,.16);stroke:#ffcf5a;stroke-width:2}.cklb{fill:transparent;cursor:help;pointer-events:all}.cklb:hover{fill:rgba(255,255,255,.08)}#ckroot text{pointer-events:none}#cksym{pointer-events:none}#cksym [data-cka]{pointer-events:all}.ckwh{fill:none;stroke:transparent;stroke-width:14;pointer-events:stroke;cursor:crosshair}.ckwh:hover{stroke:rgba(255,255,255,.07)}.ckwb{fill:transparent;cursor:help;pointer-events:all}.ckwb:hover{fill:rgba(255,255,255,.05)}[data-cka]{cursor:help}[data-cka]:hover{filter:brightness(1.5)}#atspop .ap-live b.v{font-size:16px;color:#ffcf5a}#atspop .ap-live b.v0{font-size:16px;color:#8a939b}';
  document.head.appendChild(st);
}

/* ---------- 장면 · 목차 ---------- */
['22', '23', '24', '29'].forEach(fk => { SC['ck' + fk] = { cams: { full: [800, 380, 1600] }, sigx: S => V(S, 'ck' + fk), build: S => render(fk, V(S, 'ck' + fk)) }; });
const SET = (fk, sk, c) => { const o = { ['ck' + fk]: sk }; Object.defineProperty(o, 'ckc', { enumerable: true, get: () => `${fk}:${sk}|${c}|${Math.random().toString(36).slice(2, 7)}` }); return o; };
TABS.splice(TABS.findIndex(t => t.id === 'car') + 1, 0, { id: 'ckt', code: 'CKT', name: '회로도' });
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
      { at: [1300, 300], set: SET('29', 'ok', 'pb:ACMCS_T:2.4'), cap: '전부 운전실 ACMCS → <b>103 → HCRN → 111선 → ACMKN → 111a → Dd12 → MCBR2(b) → ACMK</b> 여자, ACMLp 점등', dur: 7000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: 'ACMK 접점 → <b>103 → ACMN → 111b → ACMG → ACMK → 111c → ACM</b> 구동. 손을 떼도 <b>Dd10 → 111d → ACMK(a) → 111e</b>로 자기유지', dur: 7000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: '공기: <b>ACM → 역지밸브 → 제1공기통 → 역지밸브 → 감압밸브(5) → 제2공기통 → Pan · MCB · ADCg · EGS · L1 · L2 · L3</b>', dur: 8000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: '<b>7.5㎏/㎠ 이상 → ACMG가 111b · 111c 차단</b> → ACM 정지 · ACMLp 소등 (ACMK는 자기유지)', dur: 8000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'none'), cap: '공기통 공기가 <b>서서히 빠지다가</b> 제1공기통이 <b>6.5㎏/㎠ 이하</b>가 되면 ACMG 연결 → <b>ACMK 자기유지</b>(Dd10 → 111d → ACMK(a))로 ACM이 <b>다시 구동</b>해 채워요', dur: 30000, focus: [] },
      { at: [1300, 300], set: SET('29', 'ok', 'mcb:x:1'), cap: '<b>MCB 투입 → MCBR2(b) 열림 → ACMK 무여자</b>. 이후 공기는 <b>CM → MR(9) → 역지밸브 → 제1공기통 → 감압밸브(5)</b>', dur: 8000, focus: [] },
    ] },
);
})();
