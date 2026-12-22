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
  ck45: { scene: 'ck45', label: '상황', def: 'ok', opts: [['ok', 'ADCg AC 측 (처음)'], ['dcset', 'ADS DC로 돌려 둠'], ['mcbon', 'MCB 투입 상태'], ['tods', '교류 구간으로 (AC 절환)'], ['air', '공기 없음'], ['addn', 'ADDN 차단'], ['epan', 'EPanDS 취급']] },
  ckspd: { scene: null, label: '흐름 속도', def: '1', opts: [['0', '❚❚ 정지'], ['0.25', '0.25배'], ['0.5', '0.5배'], ['1', '1배'], ['2', '2배']] },
  ckrst: { scene: null, label: '다시', def: 'x', opts: [['go', '↺ 처음 상태로']] },
  ckc: { scene: null, label: '', def: '', opts: [] },
});
OVCTL.ckspd.live = () => false;
OVCTL.ckrst.live = (v, S) => { if (SIM) { initSim(SIM.fk, SIM.sk, document.getElementById('ckroot')); } S.ckrst = 'x'; return false; };
const V = (S, k) => S[k] || OVCTL[k].def;

/* ---------- 색 · 크기 ---------- */
const COL = { '1': '#5aa9ff', '1d': '#5aa9ff', '1e': '#5aa9ff', '1b': '#ffcf5a', '7': '#ffa64d', '7a': '#ffa64d', '8': '#5aa9ff', '8a': '#5aa9ff', '2': '#8a939b', '2b': '#8a939b', '9': '#b08cff', '9j': '#b08cff', '9m': '#b08cff', '130': '#ff5a5a', '108': '#b08cff', '109': '#ffa64d', '100d4': '#e08a8a', '100a': '#e08a8a', '100b2': '#e08a8a', '100b3': '#e08a8a', '100': '#e08a8a', '126': '#5aa9ff', '126a': '#5aa9ff', '127': '#ffa64d', '127a': '#ffa64d', hv: '#ff5a5a', sec: '#ffa64d', rect: '#ffcf5a', g: '#e08a8a', ac: '#8c7bff', '191': '#ff5a5a', '103': '#ff5a5a', '102': '#ffcf5a', '104': '#5aa9ff', '106': '#b08cff', '111': '#5aa9ff', '105': '#ffa64d', y: '#ffcf5a', r: '#ff5a5a', b: '#5aa9ff', p: '#b08cff', o: '#ffa64d', g: '#5fd38d' };
const DIM = '#3b4249', INK = '#c9d1d9', GRN = '#5fd38d', RED = '#ff4d4d', YEL = '#ffcf5a';
const SPEED = 300;            // 전기가 퍼지는 빠르기 (그림 px / 초, 1배)
const HOLD = 0.35;            // 코일에 전기가 닿은 뒤 여자까지
const HALF = { c: 19, nfb: 19, lgs: 19, pb: 19, mc: 11, coil: 22, lamp: 14, d: 10, mot: 18, res: 14, bk: 34, bat: 34, acmg: 19, jp: 14, siv: 2, vm: 20, ri: 0.1, mx: 20, ads: 24, pan: 30, ptp: 40, pts: 40, brg: 40, cap: 10, ld: 3, flt: 30, ms: 19, sw: 19, bz: 16, btn: 2 };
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
    const mid = e.at != null ? e.at : (A[ia] + B[ia]) / 2, h = HALF[e.k] || 15;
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
   그림 2-45 ADCg DC측 절환 회로 (TC-M′)
   ADCg = 공기로 움직이는 절환기: DC 측 코일 → DC 쪽, AC 측 코일 → AC 쪽 (Keep처럼 위치 유지)
   ========================================================= */
FIGS['45'] = {
  title: '[그림 2-45] ADCg DC측 절환 회로 (TC-M\u2032)', def: 'ok', batV: 100, ads: 'AC', spd: 1.8,
  relays: {
    MCBHR: { nm: 'MCBHR', keep: 1, t1: 'Set', t0: 'Reset' },
    ADCg: { nm: 'ADCg', keep: 1, air: 1, onDelay: 0.9, t1: 'DC 측', t0: 'AC 측' },
    ADAR: { nm: 'ADAR1 · 2' }, ADDR: { nm: 'ADDR1 · 2' },
    MCB: { nm: 'MCB', ext: 1, t1: '투입', t0: '차단' },
    HCR3: { nm: 'HCR3', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)', t0: '무여자 (후부 운전실)' },
    HCR2: { nm: 'HCR2', ext: 1, def: 1, hide: 1, t1: '여자 (전부 운전실)', t0: '무여자' },
    MC: { nm: 'MC', ext: 1, hide: 1, t1: '역전 핸들 투입', t0: 'OFF' },
  },
  sc: {
    ok: { n: 'Pan 상승 · DC등 점등 확인 — ADS AC 위치, ADCg AC 측, MCB 차단 (처음)', ads: 'AC' },
    dcset: { n: 'ADS를 DC 위치로 돌려 둔 상태 (MCBCS 누르기 전)', ads: 'DC' },
    mcbon: { n: 'MCB 투입 상태에서 ADS를 DC로 전환', ads: 'DC', rel: { MCB: 1, MCBHR: 1 } },
    tods: { n: '교류 구간 (AC등 점등) — ADCg DC 측, ADS를 AC로 돌려 둠', ads: 'AC', rel: { ADCg: 1 } },
    air: { n: '공기 없음 — ADCg가 움직이지 못함', ads: 'DC', fault: ['AIR'] },
    addn: { n: 'M\u2032 ADDN 차단', ads: 'DC', off: ['ADDN'] },
    epan: { n: 'EPanDS 취급 상태 — 1선 MCB 제어회로 차단', ads: 'DC', go: 'tg:EPanDS:1' },
  },
  build(M) {
    M.defc = COL['103'];
    M.deco += dashV(700, 30, 690);
    [['TC', 350], ['M\u2032', 1140]].forEach(([t, x]) => M.deco += tx(x, 40, t, 'lbl b', 'middle'));
    M.src.push(nd(M, [60, 70]));
    bus(M, '103', 70, [60, 'J700', 1580]);
    bus(M, '7', 105, [530, 'J700', 770, 1580]);
    bus(M, '8', 140, [560, 'J700', 820, 1580]);
    bus(M, '2', 175, [400, 'J700', 1580]);
    M.deco += tx(70, 64, '103') + tx(720, 64, '103') + tx(720, 99, '7') + tx(720, 134, '8') + tx(720, 169, '2') + tx(540, 99, '7') + tx(570, 134, '8') + tx(410, 169, '2');
    // ---- TC ----
    Cp(M, 'nfb', 'MCN', [60, 70], [60, 200], { at: 135, lab: 'MCN', click: 1, dk: 'MCN' });
    W(M, [60, 200], [60, 250], '103'); W(M, [60, 250], [60, 330], '103'); W(M, [60, 330], [60, 560], '103');
    // 1줄: HCR3(a) → MC → 2선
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
    // 2줄: 1선 → MCBHR(a) → 1d → EPanDS → 1e → ADS → 7 · 8선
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
    // 3줄: MCBCS → 1b → MCBHR(C) → 100a
    W(M, [190, 250], [190, 430], '103');
    Cp(M, 'pb', 'MCBCS', [190, 430], [250, 430], { ln: '1b', lab: 'MCBCS', click: 1, dk: 'MCBCS' });
    W(M, [250, 430], [280, 430], '1b'); M.deco += tx(265, 422, '1b', 'tiny', 'middle');
    Cp(M, 'coil', 'MCBHR_C', [280, 430], [360, 430], { ln: '1b', rel: 'MCBHR', kr: 'C', lab: 'MCBHR(C)', dk: 'MCBHRC' });
    W(M, [360, 430], [620, 560], '100a', [[620, 430]]);
    // 4줄: MCBOS → Dd → MCBHR(a) → MCBHR(O) → 100a
    W(M, [60, 560], [90, 560], '103');
    Cp(M, 'pb', 'MCBOS', [90, 560], [160, 560], { lab: 'MCBOS', click: 1, dk: 'MCBOS' });
    Cp(M, 'd', 'DdOS', [160, 560], [210, 560], { lab: 'Dd', dk: 'Dd', lp: [0, 26, 'middle'] });
    W(M, [210, 560], [230, 560], '103'); W(M, [230, 560], [250, 560], '103');
    Cp(M, 'c', 'MCBHRo', [250, 560], [320, 560], { rel: 'MCBHR', nc: 'a', lab: 'MCBHR', dk: 'MCBHRc' });
    W(M, [320, 560], [340, 560], '103');
    Cp(M, 'coil', 'MCBHR_O', [340, 560], [420, 560], { rel: 'MCBHR', kr: 'O', lab: 'MCBHR(O)', dk: 'MCBHRO' });
    W(M, [420, 560], [620, 560], '100a'); W(M, [620, 560], [620, 600], '100a'); GND(M, [620, 600]); M.deco += tx(628, 590, '100a');
    M.deco += `<path d="M320 440 V520 H285 V548 M255 342 V400 H320 V414" style="fill:none;stroke:#8a939b;stroke-width:1.1;stroke-dasharray:3 4"/>`;
    // ---- M′ ----
    Cp(M, 'nfb', 'ADAN', [770, 105], [770, 250], { ln: '7', at: 205, lab: 'ADAN', click: 1, dk: 'ADAN', lp: [-24, 5, 'end'] });
    Cp(M, 'nfb', 'ADDN', [820, 140], [820, 250], { ln: '8', at: 205, lab: 'ADDN', click: 1, dk: 'ADDN' });
    W(M, [770, 250], [770, 290], '7a'); W(M, [770, 290], [770, 430], '7a');
    W(M, [820, 250], [820, 350], '8a'); W(M, [820, 350], [820, 500], '8a');
    M.deco += tx(760, 380, '7a', 'tiny', 'end') + tx(828, 420, '8a');
    const row = (y, x0, ln, mxId, mxRel, mxNc, mxLab, mxDk, coils, alt) => {
      W(M, [x0, y], [940, y], ln);
      Cp(M, 'mx', mxId, [940, y], [1000, y], Object.assign({ ln, rel: mxRel, nc: mxNc, lab: mxLab, dk: mxDk }, mxRel === 'MCB' ? { click: 'MCB' } : {}, alt ? { alt: 1 } : {}));
      let x = 1000;
      coils.forEach(([id, rel, kr, lab, dk], i) => { const xa = 1180 + i * 160; W(M, [x, y], [xa, y], ln, [], i === 0 && mxRel === 'MCB' ? { nm: ln.replace('a', 'b') } : {}); Cp(M, 'coil', id, [xa, y], [xa + 80, y], Object.assign({ ln, rel, lab, dk }, kr ? { kr } : {})); x = xa + 80; });
      W(M, [x, y], [1500, y], '100b3');
    };
    row(290, 770, '7a', 'MCBxA', 'MCB', 'b', 'MCB', 'MCBx', [['ADCg_AC', 'ADCg', 'O', 'ADCg(AC)', 'ADCgA']]);
    row(350, 820, '8a', 'MCBxD', 'MCB', 'b', 'MCB', 'MCBx', [['ADCg_DC', 'ADCg', 'C', 'ADCg(DC)', 'ADCgD']]);
    row(430, 770, '7a', 'ADCgxA', 'ADCg', 'b', 'ADCg', 'ADCgx', [['ADAR1', 'ADAR', null, 'ADAR1', 'ADAR'], ['ADAR2', 'ADAR', null, 'ADAR2', 'ADAR']]);
    row(500, 820, '8a', 'ADCgxD', 'ADCg', 'a', 'ADCg', 'ADCgx', [['ADDR1', 'ADDR', null, 'ADDR1', 'ADDR'], ['ADDR2', 'ADDR', null, 'ADDR2', 'ADDR']], 1);
    W(M, [1500, 290], [1500, 350], '100b3'); W(M, [1500, 350], [1500, 430], '100b3'); W(M, [1500, 430], [1500, 500], '100b3'); W(M, [1500, 500], [1500, 590], '100b3'); GND(M, [1500, 590]);
    M.deco += tx(1508, 560, '100b3');
    LNALL(M);
  },
  meter(s) {
    const g = s.R.ADCg.on ? `<tspan style="fill:${GRN}">DC 측</tspan>` : `<tspan style="fill:${COL['7']}">AC 측</tspan>`;
    return `ADS ${s.st.ADS} 위치 · ADCg ${g}${s.R.ADCg.pend ? ' (절환 중 · 5㎏/㎠ 공기)' : ''} · MCB ${s.R.MCB.on ? '투입' : '차단'} · ADDR ${s.R.ADDR.on ? '<tspan style="fill:' + GRN + '">여자</tspan>' : '무여자'} · ADAR ${s.R.ADAR.on ? '<tspan style="fill:' + GRN + '">여자</tspan>' : '무여자'}${s.fault.has('AIR') ? ' · <tspan style="fill:' + RED + '">공기 없음</tspan>' : ''}`;
  },
};

/* =========================================================
   ATC 장치 (전기동차 구조 및 기능 7.3) — 신호 탭
   그림 7-36 Pick Up Coil · 7-40 ATC 운전 조건 · 7-41 전원 공급 회로 · 7-42 US 여자회로
   - ATC 전원은 DC 32V(B32 → N32): 계산은 N32를 0V로 둠
   - 지시속도(Vp)는 코드(990Hz가 1초에 켜졌다 꺼지는 횟수), 실제속도(Vt)는 화면 속 열차 속도
   ========================================================= */
const VPK = { '0': 0, '3.2': 25, '5.0': 25, '6.6': 40, '8.6': 60, '10.8': 70, '13.6': 80, '20.4': 100 };
const vpOf = s => VPK[s.code] || 0;
const vpShow = s => !s.code || s.code === '0' ? 15 : VPK[s.code];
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
FIGS['a42'] = {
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
FIGS['a40'] = {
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
FIGS['a36'] = {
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
FIGS['a41'] = {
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
      const A = s.M.N[e.a], B = s.M.N[e.b], sel = s.st[e.grp] === e.pos, dx = B[0] - A[0], dy = B[1] - A[1], ln = Math.hypot(dx, dy) || 1;
      const c = sel && lit ? col : INK;
      h += `<circle cx="${B[0]}" cy="${B[1]}" r="5" style="fill:#0b0d0f;stroke:${c};stroke-width:1.8"/>`;
      if (e.click) h += `<circle cx="${A[0]}" cy="${A[1]}" r="5" style="fill:#0b0d0f;stroke:${lit ? col : INK};stroke-width:1.8"/>`;
      if (sel) h += `<line x1="${A[0] + dx / ln * 5}" y1="${A[1] + dy / ln * 5}" x2="${f(B[0] - dx / ln * 6)}" y2="${f(B[1] - dy / ln * 6)}" style="stroke:${c};stroke-width:2.8;stroke-linecap:round"/>`;
      const tp = e.tp || [8, 4];
      h += `<text x="${B[0] + tp[0]}" y="${B[1] + tp[1]}" class="tiny" style="fill:${sel ? YEL : '#8a939b'}">${e.pos}</text>`;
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
    case 'sw': {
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
    case 'w': case 'jp': case 'res': case 'coil': case 'lamp': case 'mot': case 'd': case 'ri': case 'vm': case 'ptp': case 'brg': return true;
    case 'nfb': case 'lgs': case 'bk': case 'pan': return !!s.st[e.id];
    case 'pb': { const p = !!s.st[e.grp || e.id]; return e.nc === 'b' ? !p : p; }
    case 'ads': return s.st[e.grp] === e.pos;
    case 'cap': return !!e.acpass && s.sect === 'AC';
    case 'c': case 'mx': { const r = s.R[e.rel].on; return e.nc === 'a' ? r : !r; }
    case 'mc': return s.R[e.rel].on;
    case 'ld': case 'bz': return true;
    case 'sw': return !!s.st[e.id];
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
    if (e.k === 'ads' && !(e.grp in s.st)) s.st[e.grp] = sc.ads || F.ads || 'DC';
    if (e.k === 'pan') s.st[e.id] = !sc.panDown;
    if (e.k === 'sw') s.st[e.id] = !(sc.off || []).includes(e.id);
  });
  if (M.E.some(e => e.k === 'ms')) s.st.MS = sc.ms || F.ms || 'F';
  s.code = sc.code != null ? sc.code : F.code;
  if (F.init) F.init(s);
  if (F.air) s.acmgClosed = s.fault.has('ACMG') || s.P1 < 7.5;
  // 처음 상태는 바로 맞춰 둠 (애니메이션 없이)
  for (let n = 0; n < 12; n++) {
    const r = solve(s); s.lit = r.lit; s.cur = r.cur; s.Vn = r.V;
    let ch = false;
    Object.entries(s.R).forEach(([k, R]) => { if (R.ext) return; const want = wantOf(s, k, R, r.cur); if (want !== R.on) { R.on = want; ch = true; } });
    if (!ch) break;
  }
  s.lit.forEach((v, e) => s.vis[e.i] = { st: 'on', rev: v.from === e.b });
  // 처음 몇 초 뒤 저절로 일어나는 상황 (예: 그림 2-37 MCBN2 차단)
  (Array.isArray(sc.go) ? sc.go : sc.go ? [[1.2, sc.go]] : []).forEach(([t, c]) => s.ev.push({ at: t, fn: () => runCmd(s, c) }));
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
  if (s.F.paint) s.F.paint(s);
}
// 계전기가 되고 싶은 상태: 보통 계전기 = 코일 전류, Keep Relay = (C) 코일로 Set · (O) 코일로 Reset, 둘 다 없으면 그대로
function wantOf(s, k, R, cur) {
  const cs = s.M.E.filter(e => e.k === 'coil' && e.rel === k);
  if (!R.keep) return cs.some(e => cur.has(e));
  if (R.air && s.fault.has('AIR')) return R.on;
  const o = cs.some(e => e.kr === 'O' && cur.has(e)), c = cs.some(e => e.kr === 'C' && cur.has(e));
  return o ? false : c ? true : R.on;
}
const rTxt = R => R.on ? (R.t1 || '여자') : (R.t0 || '무여자');
function logEv(s, t) { s.log.unshift(t); s.log.length = Math.min(s.log.length, 4); }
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
    let x = 20, h = '';
    const tw = t => [...t].reduce((a, ch) => a + (/[\u3131-\uD79D]/.test(ch) ? 12.5 : 7.6), 0);
    Object.values(s.R).filter(R => !R.hide).forEach(R => { const t = `${R.nm} · ${rTxt(R)}`, w = Math.round(tw(t)) + 30; h += `<g transform="translate(${x} 0)"><rect width="${w}" height="26" rx="13" style="fill:${R.on ? 'rgba(95,211,141,.14)' : 'rgba(255,255,255,.03)'};stroke:${R.on ? GRN : '#3a3f45'}"/><text x="14" y="18" class="tiny" style="fill:${R.on ? GRN : '#8a939b'}">${t}</text></g>`; x += w + 10; });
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
  h += `<text id="ckmeter" x="20" y="700" class="tiny"></text>`;
  h += `<g id="ckchips" transform="translate(0 714)"></g>`;
  return h + '</g>';
}

/* ---------- 조작 ---------- */
function act(s, id, how) {
  const e = s.M.E.find(x => x.id === id); if (!e) return;
  if (s.F.act && s.F.act(s, e, how)) return;
  if (e.k === 'ms') { if (how !== 'down') return; const o = ['OFF', 'F', 'N', 'R']; s.st.MS = o[(o.indexOf(s.st.MS) + 1) % 4]; logEv(s, `역전 핸들(MS) → ${s.st.MS} 위치`); update(s); return; }
  if (e.k === 'sw') { if (how !== 'down') return; s.st[id] = !s.st[id]; logEv(s, `${e.lab} ${s.st[id] ? '정상 (연결)' : '개방 (차단)'}`); update(s); return; }
  if (e.k === 'pb') {
    if (how !== 'down') return;
    if (e.latch) { const g = e.grp || id; s.st[g] = !s.st[g]; logEv(s, s.st[g] ? `${e.lab} 취급 (눌림 유지)` : `${e.lab} 수동 복귀`); update(s); return; }
    s.st[id] = true; s.pbDown = id; s.pbT = s.T; logEv(s, `${e.lab} 누름`); update(s);
    return;
  }
  if (how !== 'down') return;
  if (e.k === 'ads') { const g = e.grp; s.st[g] = s.st[g] === 'DC' ? 'AC' : 'DC'; logEv(s, `${g} → ${s.st[g]} 위치`); update(s); return; }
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
  SIM.T += dt; tickEvents(SIM); if (SIM.F.air) airTick(SIM, dt); if (SIM.F.tick && dt) SIM.F.tick(SIM, dt); frame(SIM);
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
  MCBN2: ['주차단기 제어 회로차단기 2 연동 MCBN2(b)', 'NFB for "MCB" (직류 구간)', 'MCBN2가 차단(트립)되면 닫히는 접점. 직류 구간에서 MCBN2가 차단된 M\u2032차는 8선 → ADDN → MCBN2(b) → Dd → ACVR(b) → PanR(a) → PanR(O)로 그 차 Pan만 내려갑니다 (그림 2-37). 눌러서 MCBN2 투입 · 차단.'],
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
  MCBN1: ['주차단기 제어 회로차단기 1 (교류 구간)', 'NFB for "MCB"', '103선 → MCBN1 → 9선 → ACVR(a) → ACVRTR (그림 2-42).'],
  MCBN2N: ['주차단기 제어 회로차단기 2 (직류 구간)', 'NFB for "MCB"', '103선 → MCBN2 → 9m선 → DCVR(a) → Re → DCVRTR (그림 2-42).'],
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
const KIND = { ld: '장치', flt: '판독기 (코드 주파수 필터)', ms: '주간제어기(역전 핸들) 캠 접점', sw: '스위치', bz: '경보 (Alarm)', btn: '운전 취급', c: '연동 (계전기 접점)', nfb: '회로 차단기', lgs: 'LGS 및 접지', pb: '푸시버튼 스위치', mc: '전자 접촉기 주 접점', coil: '계전기 · 접촉기 코일', lamp: '표시등', d: '다이오드', mot: '전동기', res: '저항', bk: '제동 제어기 접점', bat: '축전지', acmg: '조압기 (압력 스위치)', siv: '정지형 인버터', vm: '전압계', ads: '선택 스위치', mx: '기계적 보조 접점', pan: '팬터그래프', ptp: '계기용 변압기 1차', pts: '계기용 변압기 2차', brg: '정류기', cap: '콘덴서' };
function stateTxt(s, e) {
  const on = conducts(s, e);
  switch (e.k) {
    case 'nfb': case 'lgs': return s.st[e.id] ? '투입 (ON)' : '<b class="r">차단 (OFF)</b>';
    case 'sw': return s.st[e.id] ? '정상 (연결)' : '<b class="r">개방 (차단)</b>';
    case 'ms': return `역전 핸들(MS) <b>${s.st.MS}</b> 위치 → 이 접점(${e.pos.join(' · ')} 위치에서 닫힘) ${on ? '<b class="g">닫힘</b>' : '열림'}`;
    case 'flt': return on ? `<b class="g">${e.f}Hz 코드와 일치 → 통과</b>` : `지금 코드 ${s.code}Hz → 이 판독기(${e.f}Hz)는 통과 안 함`;
    case 'bz': return s.cur.has(e) ? '<b class="r">경보음 울림 (삐 —)</b>' : '조용함';
    case 'ld': return (s.F.ldTxt && s.F.ldTxt(s, e)) || (s.cur.has(e) ? '<b class="g">전원 공급 중 (동작)</b>' : '전원 없음 (정지)');
    case 'bk': return (s.st[e.id] ? '제동 핸들 투입 → 접점 닫힘' : '제동 핸들 취거 → 접점 열림') + (s.fault.has(e.id) ? ' · <b class="r">접점 불량</b>' : '');
    case 'pb': { const p = !!s.st[e.grp || e.id], b = e.nc === 'b'; return (e.latch ? (p ? '<b class="r">취급 중</b> (수동 복귀 필요)' : '복귀 상태') : (p ? '누르는 중' : '뗀 상태')) + ` → ${b ? 'b' : 'a'}접점 ${on ? '닫힘 (연결)' : '열림'}`; }
    case 'mx': { const R = s.R[e.rel]; return `${R.nm} ${R.on ? '<b class="g">' + rTxt(R) + '</b>' : rTxt(R)} → 보조 접점 ${on ? '닫힘' : '열림'}`; }
    case 'ads': return `<b class="g">${s.st[e.grp]} 위치</b> → ${e.pos} 쪽 ${on ? '연결' : '열림'}`;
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
['22', '23', '24', '29', '33', '36', '41', '42', '43', '45', 'a36', 'a40', 'a41', 'a42'].forEach(fk => { SC['ck' + fk] = { cams: { full: [800, 380, 1600] }, sigx: S => V(S, 'ck' + fk), build: S => render(fk, V(S, 'ck' + fk)) }; });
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
  { id: 'ck45', tab: 'ckt', ic: 'ADC', name: 'ADCg DC측 절환 회로 (그림 2-45)', scene: 'ck45', ctl: ['ov_ck45', 'ov_ckspd', 'ov_ckrst'], pins: [], no3d: true,
    steps: [
      { at: [1200, 630], set: SET('45', 'ok', 'reset'), cap: 'Pan 상승 후 전부 운전실 <b>DC등 점등</b> → 직류 구간. 지금 ADCg는 <b>AC 측</b>, ADS는 AC 위치, MCB 차단. 점선 테두리 기기는 직접 눌러 볼 수 있어요.', dur: 7000, focus: [] },
      { at: [1200, 630], set: SET('45', 'ok', 'ads:ADS:DC'), cap: '<b>ADS를 DC 위치로</b> 전환 (MCB가 차단된 조건이어야 ADCg가 절환돼요)', dur: 5000, focus: [] },
      { at: [1200, 630], set: SET('45', 'ok', 'pb:MCBCS:2.4'), cap: 'MCBCS → <b>103 → MCN → HCR3(a) → MCBCS → 1b → MCBHR(C) → 100a</b> → MCBHR Set (Holding Relay) → MCBHR(a)가 1 – 1d선 연결', dur: 7000, focus: [] },
      { at: [1200, 630], set: SET('45', 'ok', 'none'), cap: '<b>1 → MCBHR(a) → 1d → EPanDS → 1e → ADS(DC) → 8선 → ADDN → 8a → MCB(차단 보조) → 8b → ADCg DC 측 코일 → 100b3</b> → 5㎏/㎠ 공기로 ADCg가 DC 측으로 절환', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('45', 'ok', 'none'), cap: 'ADCg DC 측 보조 접점 닫힘 → <b>8a → ADCg(DC) → ADDR1 · 2</b> 여자. ADDR 연동은 MCB 투입 회로에 쓰여 전차선 전원과 회로가 맞지 않으면 <b>MCB 투입 안 됨</b>', dur: 9000, focus: [] },
      { at: [1200, 630], set: SET('45', 'mcbon', 'none'), cap: '<b>MCB가 투입된 채</b> ADS를 돌리면 MCB(차단 보조 접점)이 열려 있어 <b>ADCg가 절환되지 않아요</b>', dur: 8000, focus: [] },
      { at: [1200, 630], set: SET('45', 'tods', 'pb:MCBCS:2.4'), cap: '교류 구간(AC등 점등): ADS AC → MCBCS → <b>7선 → ADAN → 7a → MCB(차단) → 7b → ADCg AC 측 코일 → 100b3</b> → AC 측 절환 → <b>ADAR1 · 2</b> 여자', dur: 10000, focus: [] },
      { at: [1200, 630], set: SET('45', 'ok', 'none'), cap: '직접 해 보세요: <b>ADS · MCBCS · MCBOS · EPanDS · MCB · ADAN · ADDN</b>을 눌러요. MCBOS를 누르면 MCBHR(O) → Reset → 1선 무가압.', dur: 7000, focus: [] },
    ] }
);
})();
