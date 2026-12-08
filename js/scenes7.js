/* =========================================================
   EMU CODEX 장면 7 — 신호 (도시철도 시스템 일반 6.2 신호기 장치 · 궤도회로 장치)
   새 헤더 '신호' (sig): 궤도회로 · 신호기 · 임시신호기 · 수신호 · 표지 + 기존 폐색 · ATS/ATC/ATP/ATO
   ========================================================= */
(() => {
Object.assign(window.OVCTL, {
  trc: { scene: 'trc', label: '궤도 상태', def: 'empty', opts: [['empty', '열차 없음'], ['train', '열차 진입'], ['fault', '레일 절손 (고장)']] },
  trk: { scene: 'trck', label: '분류', def: 'closed', opts: [['closed', '폐전로식'], ['open', '개전로식'], ['ins', '유절연'], ['af', 'AF (무절연)']] },
  ib: { scene: 'ibond', label: '보기', def: 'bond', opts: [['bond', '임피던스 본드'], ['pos', '궤도 절연 위치'], ['tr', '궤도계전기']] },
  sg: { scene: 'sigtype', label: '신호기 분류', def: 'func', opts: [['func', '기능별'], ['struct', '구조별'], ['asp', '현시별 (3~5현시)'], ['op', '조작 · 상태별']] },
  tmp: { scene: 'tmpsig', label: '구간', def: 'ats', opts: [['ats', 'ATS 지상 구간'], ['atc', 'ATC (지하) 구간']] },
  hs: { scene: 'hand', label: '수신호', def: 'day', opts: [['day', '주간 (기)'], ['night', '야간 (등)']] },
});
const V = (S, k) => S[k] || OVCTL[k].def;
const C = { y: '#ffcf5a', g: '#5fd38d', r: '#ff4d4d', b: '#7cc8ff', p: '#b08cff', o: '#ffa64d', w: '#e9eef3', d: '#5b636b', s: '#8a939b' };
const st = (c, w = 1.6, x = '') => `style="fill:none;stroke:${c};stroke-width:${w}${x ? ';' + x : ''}"`;
const L = (x1, y1, x2, y2, c, w = 1.4, x) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st(c, w, x)}/>`;
const P = (d, c, w = 1.4, x) => `<path d="${d}" ${st(c, w, x)}/>`;
const R = (x, y, w, h, c, f = 'none', x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${f};stroke:${c};stroke-width:1.4${x2 ? ';' + x2 : ''}"/>`;
const CIR = (x, y, r, c, f = 'none', w = 1.4) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${f};stroke:${c};stroke-width:${w}"/>`;
const FLW = (d, k = 'elec', on = true) => `<path class="flow ${k} ${on ? '' : 'off'}" d="${d}"/>`;
const NOTE = (x, y, w, lines, title) => { let s = R(x, y, w, 30 + lines.length * 22, '#2a2e33', 'rgba(0,0,0,.8)'); if (title) s += T(x + 14, y + 22, title, 'lbl b'); lines.forEach((l, i) => s += T(x + 14, y + (title ? 48 : 24) + i * 22, l, 'tiny')); return s; };
const DIM = (x1, y, x2, t, c = C.s) => P(`M${x1} ${y} H${x2} M${x1} ${y - 6} V${y + 6} M${x2} ${y - 6} V${y + 6}`, c, 1) + T((x1 + x2) / 2, y - 8, t, 'tiny', 'middle');
const LC = { R: C.r, Y: C.y, G: C.g, W: '#f4f4f4' };
// 색등식 신호기: lamps = 위→아래 색, on = 켜진 색 목록(같은 색 여러 개면 위에서부터)
function SIGH(x, y, lamps, on, id, r = 11, pole = 120) {
  const h = lamps.length * (r * 2 + 6) + 8; let s = R(x - r - 6, y, r * 2 + 12, h, '#8a939b', '#0b0d0f') + L(x, y + h, x, y + h + pole, '#8a939b', 3);
  const used = {}; lamps.forEach((c, i) => { const cy = y + 4 + r + 1 + i * (r * 2 + 6); const n = on.filter(o => o === c).length; used[c] = (used[c] || 0) + 1; const lit = used[c] <= n; s += CIR(x, cy, r, LC[c], lit ? LC[c] : 'rgba(255,255,255,.03)', 1.2); });
  return id ? PART(id, 'signal', s) : s;
}
const ASPN = { G: '진행', YG: '감속', Y: '주의', YY: '경계', R: '정지' };

/* =========================================================
   1. 궤도회로 구조 · 원리
   ========================================================= */
SC.trc = {
  cams: { full: [800, 380, 1600], src: [380, 430, 700], tr: [1200, 430, 700] },
  sigx: S => V(S, 'trc'),
  build(S) {
    const m = V(S, 'trc'), tr = m === 'empty';
    let h = T(40, 36, '궤도회로 — 위에서 본 1개 궤도회로 (폐전로식)', 'ttl');
    const yA = 250, yB = 350, x0 = 150, x1 = 1450, j0 = 260, j1 = 1340;
    // 인접 궤도회로 + 레일
    // 도상(자갈) · PC침목 · 레일(저부 + 두부) · 체결장치
    h += `<rect x="${x0}" y="${yA - 46}" width="${x1 - x0}" height="${yB - yA + 92}" style="fill:#121416;stroke:none"/>`;
    for (let x = x0 + 14; x < x1; x += 30) h += `<rect x="${x - 7}" y="${yA - 30}" width="14" height="${yB - yA + 60}" rx="2" style="fill:#2b2f34;stroke:#3a3f45;stroke-width:1"/>` + [yA, yB].map(y => `<rect x="${x - 5}" y="${y - 9}" width="10" height="18" style="fill:none;stroke:#5b636b;stroke-width:1"/>`).join('');
    const RAIL = (xa, xb, y, hc, bc) => xb <= xa ? '' : `<rect x="${xa}" y="${y - 7}" width="${xb - xa}" height="14" style="fill:${bc};stroke:none"/><rect x="${xa}" y="${y - 3}" width="${xb - xa}" height="6" style="fill:${hc};stroke:none"/>`;
    [yA, yB].forEach(y => { h += RAIL(x0, j0 - 6, y, '#6b747e', '#33383e') + RAIL(j1 + 6, x1, y, '#6b747e', '#33383e'); });
    h += PART('rail', 'track', RAIL(j0 + 6, m === 'fault' ? 940 : j1 - 6, yA, '#d6dde4', '#5b636b') + (m === 'fault' ? RAIL(960, j1 - 6, yA, '#d6dde4', '#5b636b') : '') + RAIL(j0 + 6, j1 - 6, yB, '#d6dde4', '#5b636b'));
    h += T(x0, yA - 34, '← 인접 궤도회로', 'tiny dim') + T(x1, yA - 34, '인접 궤도회로 →', 'tiny dim', 'end');
    // 궤도 절연
    h += PART('tins', 'tins', [j0, j1].map(x => [yA, yB].map(y => R(x - 6, y - 9, 12, 18, C.y, 'rgba(255,207,90,.35)')).join('')).join(''));
    h += T(j0, yB + 44, '궤도 절연', 'tiny yel', 'middle') + T(j1, yB + 44, '궤도 절연', 'tiny yel', 'middle');
    // 레일 본드 (이음매)
    h += PART('rbond', 'rbond', [560, 800, 1080].map(x => [yA, yB].map(y => P(`M${x - 12} ${y - 3} q12 -14 24 0`, C.o, 2) + L(x, y - 7, x, y + 7, '#000', 2)).join('')).join(''));
    h += T(560, yA - 26, '레일 본드 (이음매 접속 저항 ↓)', 'tiny', 'middle', `style="fill:${C.o}"`);
    // 송전단: 전원장치 + 한류장치
    const sx = 330;
    h += PART('psu', 'psu', R(sx - 60, 470, 120, 50, C.s, '#0b0d0f') + T(sx, 492, '전원장치', 'tiny', 'middle') + T(sx, 510, '궤도변압기 · 정류기', 'tiny dim', 'middle'));
    h += PART('lim', 'lim', P(`M${sx - 30} 440 l6 -8 l8 16 l8 -16 l8 16 l8 -16 l8 16 l6 -8`, C.o, 1.6) + T(sx + 44, 444, '한류장치', 'tiny', 'start', `style="fill:${C.o}"`));
    h += L(sx - 30, 440, sx - 30, yA, C.s, 1.2) + L(sx + 30, 440, sx + 30, yB, C.s, 1.2) + L(sx - 30, 440, sx - 30, 470, C.s, 1.2) + L(sx + 30, 470, sx + 30, 440, C.s, 1.2);
    h += T(sx, 548, '송신단 (송전단)', 'tiny dim', 'middle');
    // 착전단: 궤도계전기
    const rx = 1270;
    h += PART('trly', 'tr', R(rx - 60, 470, 120, 50, tr ? C.g : C.r, tr ? 'rgba(95,211,141,.12)' : 'rgba(255,77,77,.12)') + T(rx, 492, '궤도계전기 TR', 'tiny', 'middle') + T(rx, 510, tr ? '여자 (전류 있음)' : '무여자 (전류 없음)', 'tiny', 'middle', `style="fill:${tr ? C.g : C.r}"`));
    h += L(rx - 30, 470, rx - 30, yA, C.s, 1.2) + L(rx + 30, 470, rx + 30, yB, C.s, 1.2);
    h += T(rx, 548, '착신단 (착전단)', 'tiny dim', 'middle');
    // 전류 흐름
    if (m === 'empty') h += FLW(`M${sx - 30} 470 V${yA + 8} H${rx - 30} V470 M${rx + 30} 470 V${yB - 8} H${sx + 30} V470`);
    if (m === 'train') h += FLW(`M${sx - 30} 470 V${yA + 8} H700 V${yB - 8} H${sx + 30} V470`);
    if (m === 'fault') h += FLW(`M${sx - 30} 470 V${yA + 8} H930`) + P(`M930 ${yA - 16} l30 32 M960 ${yA - 16} l-30 32`, C.r, 2.4) + T(945, yA - 34, '레일 절손 · 단선', 'tiny', 'middle', `style="fill:${C.r}"`);
    // 열차 (차축이 레일을 단락)
    if (m === 'train') {
      // 위에서 본 전동차: 차체(반투명) · 대차 2개 · 차축 4개 · 차륜 8개
      const tx0 = 640, tx1 = 1060, bog = [[700, 790], [910, 1000]];
      let tr = `<path d="M${tx0 + 20} ${yA - 40} H${tx1} V${yB + 40} H${tx0 + 20} Q${tx0} ${yB + 40} ${tx0} ${yB + 20} V${yA - 20} Q${tx0} ${yA - 40} ${tx0 + 20} ${yA - 40} Z" style="fill:rgba(124,200,255,.05);stroke:${C.b};stroke-width:1.2;stroke-dasharray:6 4"/>`;
      bog.forEach(([a, b]) => { tr += R(a - 16, yA - 20, b - a + 32, yB - yA + 40, C.s, 'rgba(138,147,155,.08)'); [a, b].forEach(x => { tr += L(x, yA - 12, x, yB + 12, C.y, 5) + [yA, yB].map(y => `<rect x="${x - 18}" y="${y + (y === yA ? -15 : 3)}" width="36" height="12" rx="3" style="fill:#1b1e22;stroke:${C.y};stroke-width:1.4"/>`).join(''); }); });
      h += PART('axle', 'axle', tr) + T(745, yA - 52, '대차', 'tiny dim', 'middle') + T(955, yA - 52, '대차', 'tiny dim', 'middle') + T(tx0 + 4, yA - 52, '← 앞', 'tiny dim');
      h += T(850, yB + 70, '열차 차축(차륜 + 차축) → 두 레일을 단락 (전류가 TR까지 못 감)', 'tiny yel', 'middle');
    }
    // 신호기 제어
    const asp = tr ? 'G' : 'R';
    h += SIGH(150, 420, ['G', 'R'], [asp], 'trsig', 12, 60) + T(118, 440, '신호기', 'tiny', 'end');
    h += P(`M${rx} 520 V600 H150 V${420 + 130}`, C.s, 1, 'stroke-dasharray:5 5') + T(740, 594, tr ? 'TR 여자 접점 → 녹색등 (진행)' : 'TR 무여자 접점 → 적색등 (정지)', 'tiny', 'middle', `style="fill:${tr ? C.g : C.r}"`);
    h += NOTE(40, 630, 760, ['전원장치 · 한류장치 · 궤도 절연 · 궤도계전기(TR)', '열차 없음 → TR 여자 / 열차 있음 · 고장 → TR 무여자'], '궤도회로 구성');
    h += NOTE(830, 630, 730, [m === 'fault' ? '고장이 나도 TR 무여자 → 정지 신호 = 안전 측 (Fail-safe)' : '사구간: 분기기 · 크로싱처럼 단락이 안 되는 곳, 7m 이하', '단락 감도: 임피던스 본드 · AF 구간 0.06Ω 이상, 그 밖 0.1Ω 이상'], m === 'fault' ? '왜 폐전로식인가?' : '기준값');
    return h;
  },
};

/* =========================================================
   2. 궤도회로 종류 · 분류 (AF 궤도회로)
   ========================================================= */
function miniTC(x, y, kind, train) {
  // 작은 궤도회로: 전원 → 레일 → 계전기
  let h = L(x, y, x + 380, y, C.w, 3) + L(x, y + 60, x + 380, y + 60, C.w, 3);
  h += R(x - 40, y + 14, 34, 32, C.s, '#0b0d0f') + T(x - 23, y + 35, 'E', 'tiny', 'middle') + L(x - 6, y + 22, x, y) + L(x - 6, y + 38, x, y + 60);
  const on = kind === 'closed' ? !train : train;
  h += R(x + 386, y + 14, 40, 32, on ? C.g : C.r, on ? 'rgba(95,211,141,.12)' : 'rgba(255,77,77,.12)') + T(x + 406, y + 35, 'TR', 'tiny', 'middle') + L(x + 380, y, x + 386, y + 22) + L(x + 380, y + 60, x + 386, y + 38);
  if (kind === 'open') h += L(x + 300, y, x + 300, y + 60, C.d, 1) + T(x + 300, y - 6, '전원 · 계전기가 같은 쪽', 'tiny dim', 'middle');
  if (train) h += L(x + 190, y - 8, x + 190, y + 68, C.y, 4) + T(x + 190, y + 86, '차축', 'tiny yel', 'middle');
  h += T(x + 450, y + 35, on ? '여자' : '무여자', 'tiny', 'start', `style="fill:${on ? C.g : C.r}"`);
  return h;
}
SC.trck = {
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'trk'),
  build(S) {
    const m = V(S, 'trk');
    let h = T(40, 36, '궤도회로 분류', 'ttl');
    // 오른쪽: 분류표
    const tbl = [
      ['사용 전원', ['직류 궤도회로', '교류 궤도회로', '정류 궤도회로', '코드 궤도회로', 'AF 궤도회로 (가청주파수)', '고전압 임펄스 (3Hz · 코레일)'], m === 'af' ? 4 : -1],
      ['회로 구성', ['개전로식 — 평상시 전류 없음', '폐전로식 — 평상시 전류 흐름'], m === 'open' ? 0 : m === 'closed' ? 1 : -1],
      ['궤도 절연', ['유절연 — 절연체로 끊음 (단궤조 · 복궤조)', '무절연 — 주파수 공진으로 전기적 절연'], m === 'ins' ? 0 : m === 'af' ? 1 : -1],
    ];
    let ty = 80; tbl.forEach(([t, rows, hi]) => { h += T(1060, ty, t + '에 따른 분류', 'lbl b'); ty += 12; rows.forEach((r, i) => { h += R(1060, ty, 500, 28, '#2a2e33', i === hi ? 'rgba(255,207,90,.14)' : 'none') + T(1074, ty + 19, r, i === hi ? 'tiny yel' : 'tiny'); ty += 30; }); ty += 26; });
    // 위에서 본 선로 (자갈 · PC침목 · 체결장치 · 레일 두부/저부) — 궤도회로 구조 화면과 같은 그림
    const TOP = (x0, x1, yA, yB, cuts = []) => {
      let g = `<rect x="${x0}" y="${yA - 34}" width="${x1 - x0}" height="${yB - yA + 68}" style="fill:#121416;stroke:none"/>`;
      for (let x = x0 + 12; x < x1; x += 26) g += `<rect x="${x - 6}" y="${yA - 22}" width="12" height="${yB - yA + 44}" rx="2" style="fill:#2b2f34;stroke:#3a3f45;stroke-width:1"/>` + [yA, yB].map(y => `<rect x="${x - 4}" y="${y - 8}" width="8" height="16" style="fill:none;stroke:#5b636b;stroke-width:1"/>`).join('');
      const seg = [x0, ...cuts.flatMap(c => [c - 5, c + 5]), x1];
      for (let i = 0; i < seg.length; i += 2) [yA, yB].forEach(y => g += `<rect x="${seg[i]}" y="${y - 6}" width="${seg[i + 1] - seg[i]}" height="12" style="fill:#5b636b;stroke:none"/><rect x="${seg[i]}" y="${y - 2.5}" width="${seg[i + 1] - seg[i]}" height="5" style="fill:#d6dde4;stroke:none"/>`);
      return g;
    };
    // 위에서 본 대차 1개 (차축 2 · 차륜 4)
    const BOGIE = (xc, yA, yB) => { let g = R(xc - 62, yA - 18, 124, yB - yA + 36, C.s, 'rgba(138,147,155,.08)'); [xc - 40, xc + 40].forEach(x => { g += L(x, yA - 10, x, yB + 10, C.y, 5) + [yA, yB].map(y => `<rect x="${x - 16}" y="${y + (y === yA ? -13 : 2)}" width="32" height="11" rx="3" style="fill:#1b1e22;stroke:${C.y};stroke-width:1.4"/>`).join(''); }); return g; };
    const CAR = (x0, x1, yA, yB) => `<path d="M${x0 + 18} ${yA - 36} H${x1} V${yB + 36} H${x0 + 18} Q${x0} ${yB + 36} ${x0} ${yB + 18} V${yA - 18} Q${x0} ${yA - 36} ${x0 + 18} ${yA - 36} Z" style="fill:rgba(124,200,255,.05);stroke:${C.b};stroke-width:1.2;stroke-dasharray:6 4"/>`;
    // 송신단 전원 · 수신단 계전기
    const BOX = (x, y, t1, t2, col, fill) => R(x - 54, y, 108, 44, col, fill) + T(x, y + 19, t1, 'tiny', 'middle') + (t2 ? T(x, y + 36, t2, 'tiny', 'middle', `style="fill:${col}"`) : '');
    if (m === 'open' || m === 'closed') {
      const k = m, cl = k === 'closed';
      h += T(60, 74, cl ? '폐전로식 궤도회로' : '개전로식 궤도회로', 'lbl b');
      [[150, false], [345, true]].forEach(([yA, train]) => {
        const yB = yA + 56, x0 = 100, x1 = 980, ex = 190, rx = 890;
        let g = TOP(x0, x1, yA, yB, [140, 940]);
        [140, 940].forEach(x => [yA, yB].forEach(y => g += R(x - 5, y - 8, 10, 16, C.y, 'rgba(255,207,90,.35)')));
        if (train) g += CAR(470, 760, yA, yB) + BOGIE(560, yA, yB) + BOGIE(690, yA, yB);
        // 송신단 (전원 + 한류장치) — 선로 아래
        const by = yB + 44;
        g += BOX(ex, by, '전원 E', '', C.s, '#0b0d0f') + L(ex - 30, by, ex - 30, yA + 4, C.s, 1.2) + L(ex + 30, by, ex + 30, yB, C.s, 1.2);
        g += P(`M${ex + 30} ${yB + 12} l4 -5 l5 10 l5 -10 l5 10 l4 -5`, C.o, 1.4) ;
        // 수신단 TR
        const on = cl ? !train : train;
        g += BOX(rx, by, 'TR', on ? '여자' : '무여자', on ? C.g : C.r, on ? 'rgba(95,211,141,.12)' : 'rgba(255,77,77,.12)') + L(rx - 30, by, rx - 30, yA + 4, C.s, 1.2) + L(rx + 30, by, rx + 30, yB, C.s, 1.2);
        // 전류 흐름
        if (cl && !train) g += FLW(`M${ex - 30} ${by} V${yA + 3} H${rx - 30} V${by} M${rx + 30} ${by} V${yB - 3} H${ex + 30} V${by}`);
        if (cl && train) g += FLW(`M${ex - 30} ${by} V${yA + 3} H520 V${yB - 3} H${ex + 30} V${by}`);
        if (!cl && train) g += FLW(`M${ex - 30} ${by} V${yA + 3} H520 V${yB - 3} H${ex + 30} V${by}`) + FLW(`M${rx - 30} ${by} V${yA + 3} H650 V${yB - 3} H${rx + 30} V${by}`);
        h += PART(train ? 'tck2' : 'tck', 'trck', g);
        h += T(1000, yA + 24, train ? '열차 있음' : '열차 없음', 'tiny dim') + T(1000, yA + 46, on ? 'TR 여자' : 'TR 무여자', 'tiny', 'start', `style="fill:${on ? C.g : C.r}"`);
        if (train) h += T(615, yA - 46, '차축이 두 레일을 단락', 'tiny yel', 'middle');
      });
      h += T(140, 120, '궤도 절연', 'tiny yel', 'middle');
      h += NOTE(60, 540, 980, cl
        ? ['평상시 폐회로로 전류가 흐르다가 차축이 단락하면 TR 무여자', '장점: 전원 고장 · 단선 · 레일 절손이어도 TR 무여자 → 안전 측 동작', '단점: 항상 전류가 흘러 전력 소모가 많음  →  일반적으로 가장 많이 사용 (1872년 개량)']
        : ['평상시 회로가 열려 있다가 열차가 들어오면 차축으로 전류가 흘러 TR 여자', '장점: 전력 소모가 적음 (1869년 최초 방식)', '단점: 전원 고장 · 단선 · 레일 절손 때 열차를 검지 못함 (위험)  →  특수한 경우에만 사용'], cl ? '폐전로식' : '개전로식');
    } else if (m === 'ins') {
      h += T(60, 74, '유절연 궤도회로 — 레일을 끊고 절연체를 끼움', 'lbl b');
      const yA = 160, yB = 216, jx = 540;
      h += TOP(80, 1000, yA, yB, [jx]);
      h += PART('ijoint', 'tins', [yA, yB].map(y => R(jx - 30, y - 11, 60, 22, C.y, 'rgba(255,207,90,.25)') + [-20, -8, 8, 20].map(d => `<circle cx="${jx + d}" cy="${y + (y === yA ? -9 : 9)}" r="2.4" style="fill:${C.y}"/>`).join('')).join(''));
      h += T(300, yA - 44, '궤도회로 A', 'tiny', 'middle') + T(780, yA - 44, '궤도회로 B', 'tiny', 'middle') + T(jx, yB + 56, '궤도 절연 (위에서 본 모습)', 'tiny yel', 'middle');
      // 옆에서 본 절연 이음매 확대
      const sy = 330, cx = 540;
      let z = R(140, sy - 30, 800, 190, '#2a2e33', 'rgba(255,255,255,.02)') + T(160, sy - 8, '옆에서 본 절연 이음매 (확대)', 'tiny dim');
      [[220, cx - 5], [cx + 5, 860]].forEach(([a, b2]) => {
        z += `<path d="M${a} ${sy + 30} H${b2} V${sy + 52} H${a} Z M${a} ${sy + 52} H${b2} V${sy + 64} H${a} Z M${a} ${sy + 64} H${b2} V${sy + 82} H${a} Z" style="fill:#3b4148;stroke:#8a939b;stroke-width:1"/>`;
      });
      z += `<rect x="${cx - 5}" y="${sy + 26}" width="10" height="60" style="fill:${C.y};opacity:.85"/>`;
      z += `<rect x="${cx - 150}" y="${sy + 46}" width="300" height="26" rx="3" style="fill:rgba(255,207,90,.12);stroke:${C.y};stroke-width:1.4"/>`;
      [-110, -50, 50, 110].forEach(d => z += `<circle cx="${cx + d}" cy="${sy + 59}" r="7" style="fill:#1b1e22;stroke:#d6dde4;stroke-width:1.4"/><circle cx="${cx + d}" cy="${sy + 59}" r="10" style="fill:none;stroke:${C.y};stroke-width:1;stroke-dasharray:2 2"/>`);
      z += `<rect x="200" y="${sy + 82}" width="680" height="16" style="fill:#2b2f34;stroke:#3a3f45"/>`;
      z += T(cx, sy + 120, '절연 엔드포스트 (레일 끝 사이)', 'tiny yel', 'middle') + T(cx + 160, sy + 18, '절연 이음매판 + 볼트 절연 부싱', 'tiny', 'start', `style="fill:${C.y}"`) + T(240, sy + 22, '레일 두부', 'tiny dim') + T(866, sy + 62, '복부·저부', 'tiny dim');
      h += PART('ijoint2', 'tins', z);
      h += NOTE(60, 560, 940, ['레일에 물리적인 절연체를 넣어 전기를 끊는 방식', '전기적 연속성은 끊고 이음매판의 기계적 강도는 확보해야 함', '단궤조식: 한쪽 레일만 절연 · 복궤조식: 양쪽 레일 모두 절연 → 전철 구간은 임피던스 본드 필요'], '유절연 궤도회로');
    } else {
      // AF 궤도회로
      h += T(60, 74, 'AF 궤도회로 — 가청주파수(16~20,000Hz) · 무절연', 'lbl b');
      const yA = 170, yB = 226, x0 = 60, x1 = 1000;
      h += TOP(x0, x1, yA, yB);
      // 공진 유닛(동조 유닛) — 선로 옆 함 + 리드선
      [140, 560, 980].forEach((x, i) => {
        h += PART('tuned' + i, 'aftc', L(x - 14, yA, x - 14, yB + 30, C.y, 1.4) + L(x + 14, yB, x + 14, yB + 30, C.y, 1.4) + R(x - 34, yB + 30, 68, 40, C.y, 'rgba(255,207,90,.15)') + T(x, yB + 48, '공진', 'tiny', 'middle') + T(x, yB + 63, '유닛', 'tiny', 'middle'));
        h += `<circle cx="${x - 14}" cy="${yA}" r="4" style="fill:${C.y}"/><circle cx="${x + 14}" cy="${yB}" r="4" style="fill:${C.y}"/>`;
      });
      h += T(620, yB + 92, '공진 회로 = 전기적 절연 (경계) · 레일은 이어져 있음 (장대레일 가능)', 'tiny yel');
      h += `<rect x="150" y="${yA - 30}" width="400" height="6" style="fill:${C.b};opacity:.35"/><rect x="570" y="${yA - 30}" width="400" height="6" style="fill:${C.p};opacity:.35"/>`;
      h += T(350, yA - 38, '궤도회로 1 · f1', 'tiny', 'middle', `style="fill:${C.b}"`) + T(770, yA - 38, '궤도회로 2 · f2', 'tiny', 'middle', `style="fill:${C.p}"`);
      // 열차: 대차 2 + 첫 차축 앞 픽업 코일
      const tx = 240;
      let tr = CAR(tx, tx + 300, yA, yB) + BOGIE(tx + 80, yA, yB) + BOGIE(tx + 230, yA, yB);
      [yA, yB].forEach(y => tr += R(tx + 12, y - 9, 14, 18, C.o, 'rgba(255,166,77,.35)'));
      h += PART('pick', 'aftc', tr);
      h += T(tx + 18, yA - 66, '첫 차축 앞 Pick-up 코일 (레일 위)', 'tiny', 'start', `style="fill:${C.o}"`) + P(`M${tx + 19} ${yA - 60} V${yA - 12}`, C.o, 1);
      // 신호 전송: 기계실 → 레일 → 픽업 → ADU
      h += R(500, 360, 200, 54, C.s, '#0b0d0f') + T(600, 383, 'ATC 지상장치 (기계실)', 'tiny', 'middle') + T(600, 401, '송신기 · 수신기', 'tiny dim', 'middle');
      h += P(`M560 ${yB + 70} V360 M600 360 V330 H980 V${yB + 70}`, C.s, 1, 'stroke-dasharray:4 4');
      h += FLW(`M560 ${yB + 66} V${yB + 2} H${tx + 26}`, 'elec');
      h += R(60, 360, 300, 54, C.b, '#0b0d0f') + T(80, 383, 'ADU (차내신호기)', 'tiny') + T(80, 403, '지시속도 표시 → 초과 시 자동 감속', 'tiny yel');
      h += FLW(`M${tx + 19} ${yA - 10} H${tx - 20} V360`, 'elec');
      h += NOTE(60, 470, 940, ['열차 검지 주파수: 열차 유무 검지 · 차상 신호 주파수: 점유 중에만 차상으로 전송 (예 990Hz)', '지시 속도 코드: 앞 열차 간격 · 진로에 따른 속도 → ADU에 표시', 'ATC · ATO · 무인운전용, 지상 신호기 없는 차내 신호', '분기부 · 차량기지 빼고 본선 전 구간 사용'], 'AF 궤도회로가 보내는 것');
    }
    return h;
  },
};

/* =========================================================
   3. 궤도 절연 · 임피던스 본드 · 궤도계전기
   ========================================================= */
SC.ibond = {
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'ib'),
  build(S) {
    const m = V(S, 'ib');
    let h = '';
    if (m === 'bond') {
      h += T(40, 36, '임피던스 본드 — 신호 전류는 막고 전차(귀선) 전류는 통과', 'ttl');
      const yA = 200, yB = 420, jx = 800;
      [yA, yB].forEach(y => h += L(100, y, jx - 8, y, C.w, 5) + L(jx + 8, y, 1500, y, C.w, 5) + R(jx - 6, y - 10, 12, 20, C.y, 'rgba(255,207,90,.35)'));
      h += T(400, yA - 24, '궤도회로 A', 'lbl', 'middle') + T(1200, yA - 24, '궤도회로 B', 'lbl', 'middle') + T(jx, yA - 24, '궤도 절연', 'tiny yel', 'middle');
      // 본드 2개 (코일 + 중성점)
      const bond = (x, s) => { let c = ''; for (let i = 0; i < 6; i++) c += `<path d="M${x - 10} ${yA + 40 + i * 28} a14 14 0 0 ${s > 0 ? 1 : 0} 0 28" ${st(C.y, 1.8)}/>`; return R(x - 46, yA + 28, 72, 196, C.s, 'rgba(255,255,255,.02)') + P(`M${x - 10} ${yA} V${yA + 40} M${x - 10} ${yA + 208} V${yB}`, C.y, 1.8) + c; };
      h += PART('bondA', 'ibond', bond(jx - 90, 1)) + PART('bondB', 'ibond', bond(jx + 110, -1));
      const mid = (yA + yB) / 2;
      h += PART('neut', 'ibond', P(`M${jx - 100} ${mid} H${jx + 100}`, C.o, 3)) + T(jx, mid - 12, '중성점끼리 연결', 'tiny', 'middle', `style="fill:${C.o}"`);
      // 전차 전류 (귀선): 위 · 아래 레일 → 코일 반반 → 중성점 → 다음 본드 → 레일
      h += FLW(`M120 ${yA + 8} H${jx - 100} V${mid - 4} M120 ${yB - 8} H${jx - 100} V${mid + 4} M${jx - 100} ${mid + 6} H${jx + 100} M${jx + 100} ${mid} V${yA + 8} H1480 M${jx + 100} ${mid} V${yB - 8} H1480`, 'mech');
      // 신호 전류: 궤도회로 A 안에서만
      h += FLW(`M${jx - 100} ${yA - 8} H200 V${yB + 8} H${jx - 100}`, 'elec');
      h += T(160, yB + 60, '파랑 = 신호 전류: 궤도회로 A 안에서만 돎', 'tiny', 'start', `style="fill:${C.b}"`) + T(160, yB + 84, '주황 = 전차(귀선) 전류: 코일을 반반씩 반대 방향으로 지나 변전소까지', 'tiny', 'start', `style="fill:${C.o}"`);
      h += NOTE(1040, 470, 520, ['전철 구간은 귀선 전류와 신호 전류가 같은 레일을 씀', '귀선 전류는 코일 반반을 반대로 흘러 철심이 자화 안 됨 → 통과', '신호 전류는 한쪽으로만 흘러 큰 임피던스 → 막힘', '복궤조 궤도회로의 경계점에 설치'], '원리');
    } else if (m === 'pos') {
      h += T(40, 36, '궤도 절연 설치 위치', 'ttl');
      const y = 260;
      h += L(80, y, 1520, y, C.w, 5) + L(80, y + 60, 1520, y + 60, C.w, 5);
      const sx = 700; h += SIGH(sx, y - 210, ['G', 'Y', 'R'], ['R'], 'possig', 11) + T(sx + 20, y - 220, '신호기', 'tiny');
      h += T(260, y + 110, '← 외방 (열차가 오는 쪽)', 'tiny dim') + T(1300, y + 110, '내방 (신호기가 지키는 쪽) →', 'tiny dim', 'end');
      h += P(`M150 ${y + 30} h60 m-12 -8 l12 8 l-12 8`, C.b, 2) + T(150, y + 18, '열차 진행', 'tiny', 'start', `style="fill:${C.b}"`);
      [[sx - 80, '외방 2m 이내'], [sx + 160, '내방: 정거장 안 6m · 정거장 밖 12m 이내']].forEach(([x, t], i) => { h += PART('pins' + i, 'tins', R(x - 6, y - 10, 12, 20, C.y, 'rgba(255,207,90,.35)') + R(x - 6, y + 50, 12, 20, C.y, 'rgba(255,207,90,.35)')); h += L(x, y + 80, x, y + 150, C.y, 1, 'stroke-dasharray:4 4'); });
      h += L(sx, y - 90, sx, y + 150, C.s, 1, 'stroke-dasharray:4 4');
      h += DIM(sx - 80, y + 170, sx, '2m 이내') + DIM(sx, y + 170, sx + 160, '6m (역 밖 12m) 이내');
      h += NOTE(80, 500, 700, ['원래 절연 위치 = 신호기 · 열차 정지 표지 · 차량 접촉 한계 표지 위치', '지형 · 건축한계 · 레일 길이 때문에 딱 맞추기 어려움', '→ 신호기 기준 내방 6m(역 밖 12m), 외방 2m 이내 허용'], '왜 범위가 있나?');
      h += NOTE(820, 500, 740, ['차량 접촉 한계 표지는 표지보다 내방 쪽으로', '유효장에 지장이 없는 범위에 궤도 절연 설치', '(분기선 차량이 본선 차량과 닿지 않는 한계)'], '차량 접촉 한계 표지');
    } else {
      h += T(40, 36, '궤도계전기 (TR, Track Relay)', 'ttl');
      // 계전기 그림: 코일 + 접점
      const x = 360, y = 220;
      h += PART('trc2', 'tr', R(x - 140, y - 60, 400, 270, C.s, '#0b0d0f'));
      let coil = ''; for (let i = 0; i < 7; i++) coil += `<path d="M${x - 60} ${y - 20 + i * 16} a10 8 0 0 1 0 16" ${st(C.y, 1.6)}/>`;
      h += coil + T(x - 90, y + 40, '코일', 'tiny', 'end') + L(x - 60, y + 92, x + 40, y + 92, C.s, 2);
      h += L(x + 40, y + 92, x + 90, y + 60, C.w, 2.4) + CIR(x + 96, y + 56, 4, C.g, C.g) + CIR(x + 96, y + 130, 4, C.r, 'none') + T(x + 106, y + 60, 'a접점 (여자)', 'tiny', 'start', `style="fill:${C.g}"`) + T(x + 106, y + 134, 'b접점 (무여자)', 'tiny', 'start', `style="fill:${C.r}"`);
      h += T(x + 60, y + 240, '궤도 전류가 오면 끌어당김 → a접점', 'tiny', 'middle');
      h += NOTE(700, 120, 840, ['궤도회로에 흐르는 전류(또는 주파수) 유무로 열차 유무를 검지', '여자 = 열차 없음 → 신호기 진행 현시', '무여자 = 열차 있음 · 고장 → 신호기 정지 현시', '열차가 지나는 동안 선로전환기를 전환 못 하게 쇄정 조건을 줌'], '하는 일');
      h += NOTE(700, 360, 840, ['직류 궤도회로: 정류기 · 축전지 전원', '교류 궤도회로: 궤도변압기 · 주파수변환기 · 송신기 전원', '한류장치: 차축 단락 때 전원 과전류 제한 · 전압 조정'], '전원 쪽 기기');
    }
    return h;
  },
};

/* =========================================================
   4. 신호기 분류 · 현시 방식
   ========================================================= */
function semaphore(x, y, go) {
  let h = L(x, y, x, y + 260, C.s, 4) + CIR(x, y + 30, 5, C.s, C.s);
  const a = go ? 45 : 0, rad = a * Math.PI / 180, ex = x + 110 * Math.cos(rad), ey = y + 30 + 110 * Math.sin(rad);
  h += `<line x1="${x}" y1="${y + 30}" x2="${ex}" y2="${ey}" style="stroke:${C.r};stroke-width:16"/>` + L(x + 80 * Math.cos(rad), y + 30 + 80 * Math.sin(rad) - 8 * Math.cos(rad), x + 80 * Math.cos(rad) + 0.01, y + 30 + 80 * Math.sin(rad) + 8, '#fff', 3);
  return h;
}
function posLight(x, y, kind) {
  let h = CIR(x, y, 42, C.s, '#0b0d0f'); const d = 22;
  const lit = { go: [[0, -d], [0, 0], [0, d]], lim: [[-d, -d], [0, 0], [d, d]], stop: [[-d, 0], [0, 0], [d, 0]], call: [[-d * 0.8, d * 0.8], [d * 0.8, -d * 0.8]] }[kind];
  lit.forEach(([dx, dy]) => h += CIR(x + dx, y + dy, 7, LC.W, LC.W));
  return h;
}
SC.sigtype = {
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'sg'),
  build(S) {
    const m = V(S, 'sg');
    let h = T(40, 36, '신호기 장치 — 신호 · 전호 · 표지 중 "신호"를 현시하는 설비', 'ttl');
    if (m === 'func') {
      const col = (x, title, color, items, id) => { let s = R(x, 80, 470, 52, color, 'rgba(255,255,255,.03)') + T(x + 16, 112, title, 'lbl b'); items.forEach(([n, d], i) => { const y = 150 + i * 72; s += PART(id + i, 'signal', R(x, y, 470, 62, '#2a2e33', 'rgba(0,0,0,.5)') + T(x + 16, y + 24, n, 'tiny yel') + T(x + 16, y + 46, d, 'tiny')); }); return s; };
      h += col(40, '주 신호기 — 일정한 방호 구역을 가짐', C.y, [['장내신호기 (Home)', '정거장에 들어갈 열차에 진입 여부 지시'], ['출발신호기 (Starting)', '정거장에서 나갈 열차에 진출 여부 지시'], ['폐색신호기 (Block)', '폐색구간에 들어갈 진입 여부 지시'], ['유도신호기 (Caller)', '장내 정지 현시에도 유도받는 열차 진입 지시'], ['엄호신호기 (Protecting)', '특별히 방호가 필요한 지점 통과 여부'], ['입환신호기 (Shunting)', '입환 차량의 진입 여부 지시']], 'mn');
      h += col(560, '종속 신호기 — 주 신호기 인식 거리를 보충', C.g, [['원방신호기 (Distance)', '비자동 구간 장내에 종속 · 현시를 예고'], ['통과신호기 (Passing)', '출발에 종속 · 장내 아래 · 통과 여부 예고'], ['중계신호기 (Repeating)', '자동 구간 장내 · 출발 · 폐색 신호를 중계']], 'sb');
      h += col(1080, '신호 부속기 — 주 신호기 지시 보완', C.b, [['진로표시기 (Route)', '주 신호기 아래 · 2 이상 선로의 개통 방향']], 'ap');
      h += NOTE(1080, 260, 480, ['신호 = 운행 조건 지시 (신호기)', '전호 = 종사원끼리 의사 표시', '표지 = 장소의 상태 표시', '상치신호기 = 항상 같은 곳에 설치', '임시신호기 = 공사 · 고장 때 임시 설치'], '구분');
    } else if (m === 'struct') {
      h += T(60, 90, '① 완목식 (기계 구간)', 'lbl b');
      h += PART('sem0', 'signal', semaphore(120, 130, false)) + T(120, 420, '수평 = 정지', 'tiny', 'middle', `style="fill:${C.r}"`);
      h += PART('sem1', 'signal', semaphore(330, 130, true)) + T(330, 420, '45° 아래 = 진행', 'tiny', 'middle', `style="fill:${C.g}"`);
      h += T(60, 460, '야간: 완목의 색유리 등 (적색 정지 · 녹색 진행)', 'tiny dim');
      h += T(560, 90, '② 색등식 — 다등형 (현재 주로 사용)', 'lbl b');
      h += SIGH(640, 130, ['G', 'Y', 'R'], ['G'], 'col0', 14) + SIGH(760, 130, ['Y', 'G', 'Y', 'R'], ['Y', 'G'], 'col1', 14);
      h += T(640, 380, '3현시', 'tiny', 'middle') + T(760, 380, '4~5현시', 'tiny', 'middle');
      h += T(560, 420, '주간에도 800m에서 확인 가능', 'tiny yel') + T(560, 444, '단등형(색유리가 움직임)은 현재 사용 안 함', 'tiny dim');
      h += T(1060, 90, '③ 등열식 — 백색등 배열', 'lbl b');
      h += PART('pl0', 'signal', posLight(1120, 180, 'call')) + T(1120, 250, '유도 (45° 2등)', 'tiny', 'middle');
      h += PART('pl1', 'signal', posLight(1260, 180, 'go')) + T(1260, 250, '진행 중계', 'tiny', 'middle');
      h += PART('pl2', 'signal', posLight(1400, 180, 'lim')) + T(1400, 250, '제한 중계', 'tiny', 'middle');
      h += PART('pl3', 'signal', posLight(1260, 340, 'stop')) + T(1260, 410, '정지 중계', 'tiny', 'middle');
      h += NOTE(1060, 450, 500, ['유도신호기: 평상시 소등(무현시)이 정위', '중계신호기: 주 신호기 제어 계전기와 같은 접점 사용'], '등열식');
    } else if (m === 'asp') {
      const sets = [['3현시', [['R', ['R']], ['Y', ['Y']], ['G', ['G']]], ['G', 'Y', 'R']], ['4현시 (지상)', [['R', ['R']], ['Y', ['Y']], ['YG', ['Y', 'G']], ['G', ['G']]], ['Y', 'G', 'Y', 'R']], ['4현시 (지하)', [['R', ['R']], ['YY', ['Y', 'Y']], ['Y', ['Y']], ['G', ['G']]], ['Y', 'G', 'Y', 'R']], ['5현시', [['R', ['R']], ['YY', ['Y', 'Y']], ['Y', ['Y']], ['YG', ['Y', 'G']], ['G', ['G']]], ['Y', 'G', 'Y', 'R']]];
      let y = 80;
      sets.forEach(([name, asps, lamps], r) => {
        h += T(60, y + 70, name, 'lbl b');
        asps.forEach(([a, on], i) => { const x = 260 + i * 120; h += SIGH(x, y, lamps, on, `as${r}${i}`, 9, 6) + T(x, y + lamps.length * 24 + 32, `${ASPN[a]} (${a})`, 'tiny', 'middle'); });
        y += lamps.length * 24 + 56;
      });
      h += NOTE(960, 80, 600, ['2위식: 정지/진행 · 주의/진행 · 소등/점등 두 가지', '  (입환 · 원방 · 엄호 · 비자동 출발 · ATC 진입 허용)', '3위식: 등황 · 적 · 녹으로 정지 ~ 진행', '경계(YY)는 지하 4현시 · 5현시에서 사용', '감속(YG)은 지상 4현시 · 5현시에서 사용'], '현시별 분류');
      h += T(960, 300, '※ 경계(YY) · 감속(YG)은 등 2개를 함께 켜서 현시 · 등 배치는 이해를 돕기 위한 그림', 'tiny dim');
    } else {
      h += NOTE(60, 80, 720, ['수동 신호기: 신호 취급자가 취급 (비자동 구간)', '자동 신호기: 궤도회로로 자동 현시, 취급자 조작 불가', '  → 자동폐색 구간의 폐색신호기', '반자동 신호기: 자동 현시 + 취급자도 조작 가능', '  → 자동 구간의 장내 · 출발신호기 (자동 진로 설정)'], '조작상 분류');
      h += NOTE(60, 290, 720, ['절대 신호: 진행 지시가 아니면 절대로 내방 진입 불가', '허용 신호: 정지 현시라도 일단정지 후 제한속도로 진입 가능', '  (자동폐색 식별 표지가 붙은 폐색신호기 → 15km/h 이하)'], '신호 현시 상태별 분류');
      h += SIGH(1000, 100, ['G', 'Y', 'R'], ['R'], 'abs', 14) + T(1000, 380, '절대 신호 (장내 · 출발)', 'tiny', 'middle');
      h += SIGH(1300, 100, ['G', 'Y', 'R'], ['R'], 'perm', 14) + CIR(1300, 300, 26, C.w, '#fff') + T(1300, 306, '12', 'tiny', 'middle', 'style="fill:#000"') + T(1300, 380, '허용 신호 (자동폐색 식별 표지)', 'tiny', 'middle');
    }
    return h;
  },
};

/* =========================================================
   5. 상치신호기 건식 · 확인 거리 · 정위
   ========================================================= */
SC.sigpost = {
  cams: { full: [800, 380, 1600], top: [500, 260, 1000] },
  build(S) {
    let h = T(40, 36, '상치신호기 건식 — 위에서 본 정거장 (좌측통행)', 'ttl');
    const ys = [150, 230, 310], x0 = 60, x1 = 940;
    ys.forEach((y, i) => { h += L(x0, y - 12, x1, y - 12, C.w, 2) + L(x0, y + 12, x1, y + 12, C.w, 2); h += T(x1 + 8, y + 4, ['1번선', '2번선', '3번선'][i], 'tiny dim'); });
    h += P(`M${x0 + 80} ${ys[1]} C${x0 + 200} ${ys[1]} ${x0 + 220} ${ys[0]} ${x0 + 330} ${ys[0]} M${x0 + 80} ${ys[1]} C${x0 + 200} ${ys[1]} ${x0 + 220} ${ys[2]} ${x0 + 330} ${ys[2]}`, C.d, 2);
    // 장내신호기 3기: 같은 지점 · 선로 배열 순서
    const sx = 380; ys.forEach((y, i) => h += PART('hs' + i, 'signal', CIR(sx, y - 34, 9, C.y, 'rgba(255,207,90,.25)') + L(sx, y - 25, sx, y - 12, C.s, 1)));
    h += T(sx, ys[0] - 54, '장내신호기 3기', 'tiny yel', 'middle');
    h += P(`M90 ${ys[1] + 34} h60 m-10 -7 l10 7 l-10 7`, C.b, 2) + T(90, ys[1] + 56, '열차', 'tiny', 'start', `style="fill:${C.b}"`);
    h += NOTE(60, 380, 880, ['① 소속선 바로 위 또는 왼쪽 (우측통행 구간은 오른쪽)', '② 2 이상 진입선에 같은 신호기를 같은 지점에 → 선로 배열과 같은 순서', '③ 1진로 1신호기 원칙', '④ 같은 선에서 갈라지는 진로의 같은 신호기는 같은 지점 · 같은 신호기주', '⑤ 정해진 확인 거리를 확보'], '건식 원칙');
    // 확인 거리 막대
    const rows = [['장내 · 출발 · 폐색', 600], ['입환', 200], ['원방', 200], ['중계', 200], ['진로표시기 (주 신호용)', 200], ['유도', 100], ['진로표시기 (입환 표지용)', 100]];
    h += T(1000, 90, '확인 거리 (이상)', 'lbl b');
    rows.forEach(([n, d], i) => { const y = 112 + i * 36; h += PART('cd' + i, 'signal', R(1180, y, d * 0.6, 22, C.y, 'rgba(255,207,90,.2)')) + T(1170, y + 16, n, 'tiny', 'end') + T(1188 + d * 0.6, y + 16, d + 'm', 'tiny yel'); });
    h += NOTE(1000, 390, 560, ['정위 = 취급하기 전 평상시 상태', '정지: 장내 · 출발 · 엄호 · 단선 폐색 · 입환', '주의: 원방신호기', '진행: 복선 구간 폐색신호기', '소등(무현시): 유도신호기'], '신호기의 정위');
    return h;
  },
};

/* =========================================================
   6. 임시신호기
   ========================================================= */
SC.tmpsig = {
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'tmp'),
  build(S) {
    const a = V(S, 'tmp') === 'ats';
    let h = T(40, 36, `임시신호기 — 선로 작업 · 고장으로 서행이 필요할 때 (${a ? 'ATS 지상 구간' : 'ATC 구간'}) · 교재 그림 6-10`, 'ttl');
    const y = 420, xa = 230, xb = 760, xc = 1040, xd = a ? 1300 : 1400;
    h += L(60, y, 1540, y, C.w, 3) + L(60, y + 14, 1540, y + 14, '#2a2e33', 8);
    h += R(80, y - 34, 70, 22, C.g, 'rgba(95,211,141,.5)') + `<path d="M150 ${y - 34} l18 11 l-18 11 Z" style="fill:#ff8fa3"/>` + T(115, y + 44, '열차', 'tiny', 'middle');
    const plate = (x, yy) => R(x - 26, yy, 52, 30, '#000', '#fff', 'stroke-width:1.4') + T(x, yy + 21, '30', 'lbl b', 'middle', 'style="fill:#000"');
    const lamp = (x, yy, inner) => L(x, yy + 30, x, yy + 52, C.s, 2) + R(x - 9, yy + 52, 18, 14, C.s, '#0b0d0f') + inner + `<path d="M${x - 4} ${yy - 30} h8 l2 8 h-12 Z" style="fill:#c9c9c9"/>`;
    const post = (x, top) => L(x, y, x, top, '#c9c9c9', 4);
    // 서행 예고: 흰 삼각형 + 검은 삼각형 3개 · 속도판 / 야간등
    const tri = (cx, cy, r) => `<path d="M${cx} ${cy - r} L${cx + r * 0.87} ${cy + r / 2} L${cx - r * 0.87} ${cy + r / 2} Z"`;
    const T1 = 160, k = 52;
    h += PART('tw', 'tmpw', post(xa, T1 + 40) + tri(xa, T1, k * 1.2) + ` style="fill:#fff;stroke:#000;stroke-width:1.5"/>` + [[0, -k * 0.55], [-k * 0.48, k * 0.28], [k * 0.48, k * 0.28]].map(([dx, dy]) => tri(xa + dx, T1 + dy, k * 0.42) + ` style="fill:#000"/>`).join('') + plate(xa, T1 + 60)
      + lamp(xa - 110, 190, `<circle cx="${xa - 110}" cy="190" r="26" style="fill:#fff;stroke:#000;stroke-width:1.5"/>` + [[0, -11], [-10, 7], [10, 7]].map(([dx, dy]) => tri(xa - 110 + dx, 190 + dy, 9) + ` style="fill:#000"/>`).join('')));
    h += T(xa - 110, 150, '야간', 'tiny dim', 'middle') + T(xa, T1 - 80, '주야간 · 220mm', 'tiny dim', 'middle');
    // 서행: 등황색 원판(흰 테두리) · 속도판 / 야간 등황색등
    h += PART('ts', 'tmps', post(xb, 220) + `<circle cx="${xb}" cy="170" r="64" style="fill:#fff;stroke:#000;stroke-width:1.5"/><circle cx="${xb}" cy="170" r="54" style="fill:${C.y};stroke:#000;stroke-width:1"/>` + T(xb, 175, '등황색', 'tiny', 'middle', 'style="fill:#000"') + plate(xb, 250)
      + lamp(xb - 120, 210, `<circle cx="${xb - 120}" cy="210" r="24" style="fill:${C.y};stroke:#000"/>`));
    h += T(xb, 92, '200mm 원판 · 180mm 등황색', 'tiny dim', 'middle') + T(xb - 120, 172, '야간', 'tiny dim', 'middle');
    // 서행 해제: 녹색 원판(흰 테두리) / 야간 녹색등
    h += PART('tr', 'tmpr', post(xd, 220) + `<circle cx="${xd}" cy="170" r="64" style="fill:#fff;stroke:#000;stroke-width:1.5"/><circle cx="${xd}" cy="170" r="54" style="fill:#7cc242;stroke:#000;stroke-width:1"/>` + T(xd, 175, '녹색', 'tiny', 'middle', 'style="fill:#000"')
      + lamp(xd - 120, 230, `<circle cx="${xd - 120}" cy="230" r="24" style="fill:#7cc242;stroke:#000"/>`));
    h += T(xd - 120, 192, '야간', 'tiny dim', 'middle') + DIM(xd + 90, 110, xd + 90, '') + P(`M${xd + 90} 106 V${y}`, C.s, 1) + T(xd + 100, 270, '1,870mm', 'tiny');
    h += PART('work', 'tmps', R(xc - 60, y - 34, 120, 26, '#8a5a2b', 'rgba(110,70,30,.8)')) + T(xc, y - 44, '지장 개소', 'tiny', 'middle', `style="fill:${C.o}"`);
    h += R(xb, y + 60, xd - xb, 24, C.y, 'rgba(255,207,90,.1)') + T((xb + xd) / 2, y + 77, '서행 구역', 'tiny yel', 'middle');
    h += T(xa, y + 40, '서행 예고 신호기', 'lbl', 'middle') + T(xb, y + 40, '서행 신호기', 'lbl', 'middle') + T(xd, y + 40, '서행 해제 신호기', 'lbl', 'middle');
    h += DIM(xa, y + 120, xb, a ? '400m 이상 (최고 130km/h 이상 지상: 700m)' : '200m 이상 (지하 구간)') + DIM(xb, y + 120, xc - 60, '50m') + DIM(xc + 60, y + 120, xd, a ? '50m' : '50m + 열차장');
    h += NOTE(60, 590, 920, ['서행 예고: 서행 신호기 외방 400m 이상 (130km/h 이상 지상 700m · 지하 200m 이상) · 속도판 표시', '서행: 지장 개소 앞 50m · 서행 해제: 지장 개소 뒤 50m' + (a ? '' : ' (ATC 구간은 + 열차 길이)'), '야간에는 오른쪽처럼 등으로 표시'], '설치 거리');
    return h;
  },
};

/* =========================================================
   7. 수신호 · 특수신호 · 전호
   ========================================================= */
function person(x, y, arms) {
  let h = CIR(x, y, 14, C.w) + L(x, y + 14, x, y + 90, C.w, 2) + L(x, y + 90, x - 20, y + 150, C.w, 2) + L(x, y + 90, x + 20, y + 150, C.w, 2);
  return h + arms;
}
const FLAG = (x, y, c, dx = 1) => L(x, y, x, y - 60, '#c9c9c9', 2) + `<path d="M${x} ${y - 60} l${dx * 40} 10 l${-dx * 40} 12 Z" style="fill:${c};stroke:${c}"/>`;
SC.hand = {
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'hs'),
  build(S) {
    const day = V(S, 'hs') === 'day';
    let h = T(40, 36, '수신호 — 신호기가 고장 나 진행 신호를 못 낼 때 사람이 현시', 'ttl');
    const cols = [['정지', C.r], ['서행', C.y], ['진행', C.g]];
    cols.forEach(([n, c], i) => {
      const x = 150 + i * 300, y = 140;
      let arms = '';
      if (day) {
        if (i === 0) arms = L(x, y + 40, x + 50, y + 60, C.w, 2) + FLAG(x + 50, y + 60, C.r);
        if (i === 1) arms = L(x, y + 40, x - 30, y - 30, C.w, 2) + L(x, y + 40, x + 30, y - 30, C.w, 2) + L(x - 40, y - 50, x + 40, y - 10, C.r, 6) + L(x + 40, y - 50, x - 40, y - 10, C.g, 6);
        if (i === 2) arms = L(x, y + 40, x + 50, y + 60, C.w, 2) + FLAG(x + 50, y + 60, C.g);
      } else {
        const lc = i === 0 ? C.r : C.g;
        arms = L(x, y + 40, x + 50, y + 70, C.w, 2) + R(x + 44, y + 70, 16, 22, C.s, '#0b0d0f') + `<circle cx="${x + 52}" cy="${y + 64}" r="9" style="fill:${lc}"${i === 1 ? ' class="blinkL"' : ''}/>`;
      }
      h += PART('hs' + i, 'hand', person(x, y, arms)) + T(x, y + 190, n + ' 신호', 'lbl b', 'middle', `style="fill:${c}"`);
      const desc = day ? ['적색기', '적색기 · 녹색기 기폭을 걷어잡고 머리 위에서 교차', '녹색기'][i] : ['적색등', '깜박이는 녹색등', '녹색등'][i];
      h += T(x, y + 214, desc, 'tiny', 'middle');
    });
    h += T(60, 420, '대용 수신호 · 통과 수신호 · 임시 수신호 — 선로전환기 개통 방향과 쇄정을 확인한 뒤 현시', 'tiny dim');
    // 특수신호
    h += T(980, 80, '특수 신호 — 낙석 · 낙뢰 · 강풍 등 긴급 방호', 'lbl b');
    h += PART('spa', 'special', R(980, 100, 580, 92, C.r, 'rgba(255,77,77,.06)') + T(996, 126, '발보 신호 (열차 무선 방호 장치)', 'tiny b') + T(996, 150, '경보음으로 1km 이내 열차를 정차시킴', 'tiny') + T(996, 174, '→ 안전 확인 후 운행', 'tiny dim'));
    let lamps = ''; for (let i = 0; i < 5; i++) lamps += `<circle cx="${1360 + i * 36}" cy="236" r="10" style="fill:${C.r};animation-delay:${i * 0.2}s" class="blinkL"/>`;
    h += PART('spb', 'special', R(980, 204, 580, 92, C.r, 'rgba(255,77,77,.06)') + T(996, 230, '발광 신호 (특수 신호 발광기)', 'tiny b') + T(996, 254, '평상시 소등 · 경계 필요 시 적색등 순환 점등', 'tiny') + T(996, 278, '건널목 지장 · 궤도 불량 · 강풍 · 지진', 'tiny dim') + lamps);
    // 전호
    h += NOTE(980, 330, 580, ['출발 전호: 역장 · 차장이 열차 출발 지시', '전철 전호: 선로전환기 개통 상태를 알림', '입환 전호: 입환 때 수전호 또는 전호기로', '제동 시험 전호: 열차 조성 · 해결 때 제동 시험', '대용 수신호 현시 전호: 상치신호기 고장 · 사용 중지 때'], '전호 — 종사원끼리 의사 전달');
    return h;
  },
};

/* =========================================================
   8. 표지
   ========================================================= */
// [id, 이름, 그림 파일, 출처] — 그림은 교재 그림을 그대로 잘라 씀 (기능교재 6.82 각종 표지 · 도시철도 시스템 일반 그림 6-11 사진)
const MARKS = [
  ['mk1', '자동폐색 식별 표지', 'ph_auto.jpg', '도시철도 6-11'], ['mk15', '폐색신호기 식별 표지', 'b15.png', '기능 6.82'], ['mk14', '폐색 경계 표지', 'b14.png', '기능 6.82'], ['mk12', '궤도회로 경계 표지', 'ph_tcb.jpg', '도시철도 6-11'],
  ['mk16', '장내 경계 표지', 'b12.png', '기능 6.82'], ['mk17', '출발 경계 표지', 'b13.png', '기능 6.82'], ['mk3', '출발신호기 반응 표지', 'ph_start.jpg', '도시철도 6-11'], ['mk11', '속도제한 표지', 'ph_speed.jpg', '도시철도 6-11'],
  ['mk5', '열차 정지 표지', 'a06.png', '기능 6.82'], ['mk8', '차량 정지 표지', 'a07.png', '기능 6.82'], ['mk10', '차량 접촉 한계 표지', 'a08.png', '기능 6.82'], ['mk9', '차막이 표지', 'b09.png', '기능 6.82'],
  ['mk20', '교-직 절연 구간 표지', 'a01.png', '기능 6.82'], ['mk21', '교-교 절연 구간 표지', 'a04.png', '기능 6.82'], ['mk22', '절연 구간 예고 표지', 'a03.png', '기능 6.82'], ['mk23', '타행 표지', 'a02.png', '기능 6.82'],
  ['mk24', '전기동차용 역행 표지', 'a05.png', '기능 6.82'], ['mk25', '전차선 구분 표지', 'b10.png', '기능 6.82'], ['mk6', '가선 종단 표지', 'b11.png', '기능 6.82'], ['mk26', '전차선로 작업 표지', 'b16.png', '기능 6.82'],
  ['mk2', '서행 허용 표지', '', ''], ['mk4', '입환 표지', '', ''], ['mk7', '출발선 식별 표지', '', ''],
];
SC.marker = {
  cams: { full: [800, 380, 1600] },
  build(S) {
    let h = T(40, 30, '표지 — 장소의 상태를 표시 · 그림: 기능교재 6.82 각종 표지 / 도시철도 시스템 일반 그림 6-11 (누르면 설명)', 'ttl');
    MARKS.forEach(([id, n, img, src], i) => {
      const x = 40 + (i % 8) * 192, y = 50 + Math.floor(i / 8) * 236, w = 180, hh = 224;
      let c = R(x, y, w, hh, '#2a2e33', 'rgba(255,255,255,.02)');
      if (img) c += `<rect x="${x + 14}" y="${y + 12}" width="${w - 28}" height="150" style="fill:#fff;stroke:none"/><image href="img/sign/${img}" x="${x + 18}" y="${y + 16}" width="${w - 36}" height="142" preserveAspectRatio="xMidYMid meet"/>`;
      else c += `<rect x="${x + 14}" y="${y + 12}" width="${w - 28}" height="150" style="fill:none;stroke:#3a3f45;stroke-dasharray:5 5"/>` + T(x + w / 2, y + 84, '교재에 그림 없음', 'tiny dim', 'middle') + T(x + w / 2, y + 104, '(설명만 있음)', 'tiny dim', 'middle');
      c += T(x + w / 2, y + 188, n, 'tiny', 'middle') + (src ? T(x + w / 2, y + 208, src, 'tiny dim', 'middle') : '');
      h += PART(id, id, c);
    });
    return h;
  },
};

/* ---------- 부품 · 용어 설명 ---------- */
Object.assign(PARTS, {
  tins: { n: '궤도 절연', en: 'Insulated Rail Joint', loc: '궤도회로 경계', d: '이웃한 궤도회로와 전기적으로 끊기 위해 레일 이음매에 넣는 절연. 신호기 · 열차 정지 표지 위치와 맞춰야 하지만 어려우면 신호기 내방 6m(정거장 밖 12m), 외방 2m 이내에 설치합니다.', f: [] },
  rbond: { n: '레일 본드', en: 'Rail Bond', loc: '레일 이음매', d: '궤도회로 안의 레일 이음매 접속 저항을 줄이려고 레일끼리 전선으로 이어 주는 것입니다.', f: [] },
  psu: { n: '전원장치 (궤도회로)', en: 'Power Supply Equipment', loc: '궤도회로 송신단', d: '직류 궤도회로는 정류기 · 축전지, 교류 궤도회로는 궤도변압기 · 주파수변환기 · 송신기를 씁니다.', f: [] },
  lim: { n: '한류장치', en: 'Current Limiting Equipment', loc: '궤도회로 송신단', d: '열차 차축이 궤도회로를 단락했을 때 전원에 과전류가 흐르지 않게 막고 전압을 조정합니다.', f: [] },
  tr: { n: '궤도계전기 (TR)', en: 'Track Relay', loc: '궤도회로 착신단', d: '궤도회로 전류(또는 주파수) 유무로 열차 유무를 검지합니다. 열차 없음 = 여자(진행), 열차 있음 · 고장 = 무여자(정지). 열차 통과 중 선로전환기 전환을 막는 쇄정 조건도 줍니다.', f: [] },
  axle: { n: '차축 단락', en: 'Axle Shunt', loc: '열차 차륜 · 차축', d: '쇠로 된 차륜과 차축이 두 레일을 이어(단락) 궤도 전류가 궤도계전기까지 가지 못하게 합니다.', f: [] },
  trck: { n: '궤도회로 분류', en: 'Track Circuit Types', loc: '-', d: '사용 전원(직류 · 교류 · 정류 · 코드 · AF · 고전압 임펄스), 회로 구성(개전로식 · 폐전로식), 궤도 절연 유무(유절연 · 무절연)로 나눕니다.', f: [] },
  aftc: { n: 'AF 궤도회로', en: 'Audio Frequency Track Circuit', loc: '본선 (분기부 · 기지 제외)', d: '16~20,000Hz 가청주파수를 쓰는 무절연 궤도회로입니다. 열차 검지 주파수 · 차상 신호 주파수 · 지시 속도 코드를 첫 차축 앞 Pick-up 코일로 보내 ATC · ATO에 씁니다.', f: [] },
  ibond: { n: '임피던스 본드', en: 'Impedance Bond', loc: '복궤조 궤도회로 경계', d: '귀선(전차) 전류는 코일 반반을 반대로 흘러 그대로 통과시키고, 신호 전류는 큰 임피던스로 막아 한 궤도회로 안에만 흐르게 합니다. 이웃 본드의 중성점끼리 연결합니다.', f: [] },
  signal: { n: '신호기', en: 'Signal', loc: '선로변', d: '색이나 모양으로 열차 운행 조건을 지시합니다. 기능별(주 · 종속 · 부속기), 구조별(완목식 · 색등식 · 등열식), 현시별(2위식 · 3위식) 등으로 나눕니다.', f: [] },
  tmpw: { n: '서행 예고 신호기', en: 'Slow Speed Approach Signal', loc: '서행 신호기 외방 400m 이상', d: '앞에 서행 신호기가 있음을 예고합니다. 130km/h 이상 지상 구간은 700m, 지하 구간은 200m 이상 지점에 둡니다.', f: [] },
  tmps: { n: '서행 신호기', en: 'Slow Speed Signal', loc: '지장 개소 앞', d: '서행이 필요한 구역을 지나는 열차에 제한속도로 서행하라고 지시합니다.', f: [] },
  tmpr: { n: '서행 해제 신호기', en: 'Slow Speed Release Signal', loc: '지장 개소 뒤', d: '서행 구간을 벗어난 열차에 서행이 해제되었음을 알립니다.', f: [] },
  hand: { n: '수신호', en: 'Hand Signal', loc: '선로변 (사람)', d: '장내 · 출발 · 엄호 신호기가 진행 신호를 못 낼 때 선로전환기 개통 방향과 쇄정을 확인하고 현시합니다. 정지: 적색기/적색등, 서행: 적 · 녹색기 머리 위 교차/깜박이는 녹색등, 진행: 녹색기/녹색등.', f: [] },
  special: { n: '특수 신호', en: 'Special Signal', loc: '경계 필요 개소', d: '낙석 · 낙뢰 · 강풍 등 긴급 방호 때 빛이나 소리로 알립니다. 발보 신호(1km 이내 열차 정차)와 발광 신호(적색등 순환 점등)가 있습니다.', f: [] },
  mk1: { n: '자동폐색 식별 표지', en: '', loc: '자동폐색신호기 아래', d: '폐색신호기가 정지 현시여도 일단정지 후 15km/h 이하로 진입해도 된다는 표지. 흰 원판 가운데 폐색신호기 번호를 표시합니다.', f: [] },
  mk2: { n: '서행 허용 표지', en: '', loc: '1,000분의 10 이상 상구배 자동폐색신호기 아래', d: '정지 현시여도 일단정지하지 않고 서행으로 진입할 수 있음을 표시합니다.', f: [] },
  mk3: { n: '출발신호기 반응 표지', en: '', loc: '승강장', d: '역장 · 기관사가 출발신호를 직접 볼 수 없는 정거장에서 백색등으로 출발신호를 표시합니다.', f: [] },
  mk4: { n: '입환 표지', en: '', loc: '입환 선로', d: '입환 선로의 개통 상태를 표시합니다. 입환신호기와 달리 무유도 표시등이 없어 수송원의 유도가 필요합니다.', f: [] },
  mk5: { n: '열차 정지 표지', en: '', loc: '정거장', d: '열차가 정차할 한계. 도착 열차는 이 표지를 지나서 정차할 수 없습니다.', f: [] },
  mk6: { n: '가선 종단 표지', en: '', loc: '가공 전차선로 끝', d: '전차선로가 끝나는 지점에 설치합니다. 전동차는 가선 종단 표지를 넘어서 진행할 수 없습니다.', f: [] },
  mk7: { n: '출발선 식별 표지', en: '', loc: '출발신호기', d: '출발신호기 2기 이상이 나란히 있어 헷갈릴 때 해당 선로 번호를 표시합니다.', f: [] },
  mk8: { n: '차량 정지 표지', en: '', loc: '정거장 · 측선', d: '입환 전호 없이 입환할 때 운전 구간 끝이나 정지 위치를 표시. 입환 차량은 이 표지를 지나서 정차할 수 없습니다.', f: [] },
  mk9: { n: '차막이 표지', en: '', loc: '본선 · 주요 측선 끝', d: '선로 끝 지점에 설치합니다.', f: [] },
  mk10: { n: '차량 접촉 한계 표지', en: '', loc: '분기 · 교차 지점', d: '인접 선로를 달리는 차량과 닿지 않는 한계를 표시합니다.', f: [] },
  mk11: { n: '속도제한 표지', en: '', loc: '속도 제한 구역', d: '선로의 속도를 제한해야 하는 구역에 설치합니다.', f: [] },
  mk14: { n: '폐색 경계 표지', en: '', loc: 'ATC 구간 궤도회로 경계', d: '차내신호 폐색식(ATC) 시행 구간에서 궤도회로 경계 지점에 순차적으로 설치합니다. (흰 원판 · 검은 원 안에 번호)', f: [] },
  mk15: { n: '폐색신호기 식별 표지', en: '', loc: '자동폐색신호기', d: '자동폐색신호기를 식별할 수 있도록 도착역 장내신호기 다음 폐색신호기부터 순차적으로 번호를 부여합니다.', f: [] },
  mk16: { n: '장내 경계 표지', en: '', loc: 'ATC 구간 정거장 진입부', d: '차내신호 폐색식(ATC) 시행 구간에서 정거장에 진입하는 열차에 장내 진로의 경계를 표시합니다.', f: [] },
  mk17: { n: '출발 경계 표지', en: '', loc: 'ATC 구간 정거장 진출부', d: '차내신호 폐색식(ATC) 시행 구간의 정거장에서 진출하는 열차에 출발 진로의 경계를 표시합니다.', f: [] },
  mk20: { n: '교-직 절연 구간 표지', en: '', loc: '교-직 절연 구간 시작', d: '교-직 절연 구간의 시작 지점에 설치. 표지 설치 구간을 동력 운전하면 안 됩니다.', f: [] },
  mk21: { n: '교-교 절연 구간 표지', en: '', loc: '교-교 절연 구간 시작', d: '교-교 절연 구간의 시작 지점에 설치. 표지 설치 구간을 동력 운전하면 안 됩니다.', f: [] },
  mk22: { n: '절연 구간 예고 표지', en: '', loc: '절연 구간 표지 400m 앞', d: '가선 절연 구간 표지가 있음을 예고하려고 절연 구간 표지 400m 앞쪽에 설치합니다.', f: [] },
  mk23: { n: '타행 표지', en: '', loc: '절연 구간 앞', d: '교류/직류 절연 구간 150~200m 앞, 교류/교류 절연 구간 100~200m 앞에 설치. 타행 표지부터 역행 표지까지 무동력 운전해야 합니다.', f: [] },
  mk24: { n: '전기동차용 역행 표지', en: '', loc: '절연 구간을 지난 지점', d: '전차선로 절연 구간을 지난 지점에 설치. 역행 표지부터는 동력 운전할 수 있습니다.', f: [] },
  mk25: { n: '전차선 구분 표지', en: '', loc: '급전 구분 장치 시작', d: '급전 구분 장치의 시작 지점에 설치. 부득이 정차할 때 Pan이 전차선 구분 장치에 걸리지 않게 해야 합니다.', f: [] },
  mk26: { n: '전차선로 작업 표지', en: '', loc: '작업 지점 200m 앞', d: '전기 직원이 본선에서 작업할 때 작업 지점 200m 전방에 설치. 확인하면 주의 기적을 울려 열차 접근을 알려야 합니다.', f: [] },
  mk12: { n: '궤도회로 경계 표지', en: '', loc: '자동폐색 궤도회로 경계', d: '신호 원격제어 구간에서 역간 궤도회로 고장 때 운행을 원활하게 하려고 경계 지점에 설치합니다.', f: [] },
});

/* ---------- 목차: 새 헤더 '신호' ---------- */
TABS.splice(TABS.findIndex(t => t.id === 'track') + 1, 0, { id: 'sig', code: 'SIG', name: '신호' });
const NEW = [
  { id: 'circuit', tab: 'sig', ic: 'TRC', name: '궤도회로 구조 · 원리', scene: 'trc', ctl: ['ov_trc'], pins: [],
    steps: [
      { set: { trc: 'empty' }, cam: 'full', cap: '<b>궤도회로</b>: 레일을 전기회로의 일부로 써서, 차축이 레일을 단락하는지로 <b>열차 유무</b>를 감시합니다. 양 끝은 <b>궤도 절연</b>으로 이웃 회로와 끊습니다.', at: 'tins', focus: ['tins', 'rail'] },
      { set: { trc: 'empty' }, cam: 'src', cap: '한쪽 끝(송신단)에 <b>전원장치</b>와 <b>한류장치</b>, 이음매에는 <b>레일 본드</b>를 달아 접속 저항을 줄입니다.', at: 'psu', focus: ['psu', 'lim', 'rbond'] },
      { set: { trc: 'empty' }, cam: 'tr', cap: '다른 끝(착신단)의 <b>궤도계전기(TR)</b>. 열차가 없으면 전류가 와서 <b>여자</b> → 여자 접점으로 <em>녹색(진행)</em>.', at: 'trly', focus: ['trly', 'trsig'] },
      { set: { trc: 'train' }, cam: 'full', cap: '열차가 들어오면 <b>차축이 두 레일을 단락</b> → 전류가 TR까지 못 가서 <b>무여자</b> → <em>적색(정지)</em>.', at: 'axle', focus: ['axle', 'trly', 'trsig'] },
      { set: { trc: 'fault' }, cam: 'full', cap: '레일이 끊기거나 전원이 고장 나도 TR은 <b>무여자 → 정지</b>. 고장이 안전 쪽으로 나는 <b>폐전로식</b>이라 가장 많이 씁니다.', at: 'trly', focus: ['trly'] },
      { set: { trc: 'empty' }, cam: 'full', cap: '<b>사구간</b>(분기기 · 크로싱처럼 단락이 안 되는 곳)은 <b>7m 이하</b>, <b>단락 감도</b>는 임피던스 본드 · AF 구간 <b>0.06Ω</b>, 그 밖 <b>0.1Ω</b> 이상. 아래 버튼으로 상태를 바꿔 보세요.', at: 'rail', focus: [] },
    ] },
  { id: 'trck', tab: 'sig', ic: 'AF', name: '궤도회로 종류 · 분류 (AF)', scene: 'trck', ctl: ['ov_trk'], pins: [],
    steps: [
      { set: { trk: 'closed' }, cap: '<b>폐전로식</b>: 평상시 전류가 흐르다 차축이 단락하면 무여자. 고장 때도 무여자라 <b>안전 측</b>.', at: 'tck', focus: ['tck', 'tck2'] },
      { set: { trk: 'open' }, cap: '<b>개전로식</b>: 평상시 전류가 없다가 열차가 오면 여자. 전력은 적게 들지만 고장 때 열차를 <b>못 찾는</b> 위험이 있어 특수한 곳에만 씁니다.', at: 'tck', focus: ['tck', 'tck2'] },
      { set: { trk: 'ins' }, cap: '<b>유절연</b>: 레일을 끊고 절연체를 끼움 (단궤조식 · 복궤조식). <b>무절연</b>은 주파수 공진으로 전기적으로만 끊습니다.', at: 'ijoint', focus: ['ijoint', 'ijoint2'] },
      { set: { trk: 'af' }, cap: '<b>AF 궤도회로</b>: 가청주파수(16~20,000Hz) 무절연. 열차 검지 + <b>차상 신호 주파수 · 지시속도 코드</b>를 Pick-up 코일로 보내 <b>ATC · ATO</b>에 씁니다.', at: 'pick', focus: ['pick', 'tuned0', 'tuned1', 'tuned2'] },
      { cam: 'full', set: { trk: 'closed' }, cap: '사용 전원별로는 직류 · 교류 · 정류 · 코드 · <b>AF</b> · 고전압 임펄스(코레일 3Hz, AF로 바뀌는 중). 아래 버튼으로 비교해 보세요.', at: 'tck', focus: [] },
    ] },
  { id: 'ibond', tab: 'sig', ic: 'IB', name: '궤도 절연 · 임피던스 본드 · 궤도계전기', scene: 'ibond', ctl: ['ov_ib'], pins: [],
    steps: [
      { set: { ib: 'bond' }, cap: '전철 구간은 <b>귀선 전류</b>와 <b>신호 전류</b>가 같은 레일을 씁니다. <b>임피던스 본드</b>는 신호 전류는 한 궤도회로에 가두고 귀선 전류는 변전소까지 통과시킵니다.', at: 'bondA', focus: ['bondA', 'bondB'] },
      { set: { ib: 'bond' }, cap: '귀선 전류는 코일을 <b>반반씩 반대로</b> 흘러 철심이 자화하지 않아 그대로 통과, 신호 전류는 한 방향이라 막힙니다. 두 본드는 <b>중성점</b>끼리 연결합니다.', at: 'neut', focus: ['neut'] },
      { set: { ib: 'pos' }, cap: '<b>궤도 절연 위치</b>: 신호기 기준 <b>내방 6m</b>(정거장 밖 <b>12m</b>) 이내, <b>외방 2m</b> 이내.', at: 'pins1', focus: ['pins0', 'pins1'] },
      { set: { ib: 'tr' }, cap: '<b>궤도계전기(TR)</b>: 여자 = 열차 없음 → 진행, 무여자 = 열차 있음 · 고장 → 정지. 열차 통과 중 선로전환기 <b>쇄정</b> 조건도 줍니다.', at: 'trc2', focus: ['trc2'] },
    ] },
  { id: 'sigtype', tab: 'sig', ic: 'SG', name: '신호기 분류 · 신호 방식', scene: 'sigtype', ctl: ['ov_sg'], pins: [],
    steps: [
      { set: { sg: 'func' }, cap: '<b>기능별</b>: 방호 구역을 가진 <b>주 신호기</b>(장내 · 출발 · 폐색 · 유도 · 엄호 · 입환), 인식 거리를 보충하는 <b>종속 신호기</b>(원방 · 통과 · 중계), <b>신호 부속기</b>(진로표시기).', at: 'mn0', focus: ['mn0', 'mn1', 'mn2'] },
      { set: { sg: 'struct' }, cap: '<b>구조별</b>: 완목식(수평 정지 · 45° 하향 진행), <b>색등식 다등형</b>(주간 800m 확인), 등열식(백색등 배열 — 유도 · 중계).', at: 'col0', focus: ['sem0', 'sem1', 'col0', 'pl0'] },
      { set: { sg: 'asp' }, cap: '<b>현시별</b>: 3현시 R · Y · G. 4현시 지상은 <b>감속(YG)</b>, 지하는 <b>경계(YY)</b>를 씁니다. 5현시는 R · YY · Y · YG · G.', at: 'as30', focus: [] },
      { set: { sg: 'op' }, cap: '<b>조작상</b>: 수동 · 자동(폐색신호기) · 반자동(장내 · 출발). <b>절대 신호</b>는 진행 아니면 진입 불가, <b>허용 신호</b>는 일단정지 후 제한속도로 진입 가능.', at: 'perm', focus: ['abs', 'perm'] },
    ] },
  { id: 'sigpost', tab: 'sig', ic: 'POS', name: '상치신호기 건식 · 확인 거리', scene: 'sigpost', ctl: [], pins: [],
    steps: [
      { cam: 'top', cap: '<b>건식</b>: 신호기는 소속선 <b>바로 위 또는 왼쪽</b>(우측통행은 오른쪽). 같은 지점의 여러 신호기는 <b>선로 배열 순서</b>대로, <b>1진로 1신호기</b>가 원칙입니다.', at: 'hs1', focus: ['hs0', 'hs1', 'hs2'] },
      { cam: 'full', cap: '<b>확인 거리</b>: 장내 · 출발 · 폐색 <b>600m</b>, 입환 · 원방 · 중계 · 진로표시기(주 신호용) <b>200m</b>, 유도 · 진로표시기(입환 표지용) <b>100m</b> 이상.', at: 'cd0', focus: ['cd0'] },
      { cam: 'full', cap: '<b>정위</b>(평상시): 장내 · 출발 · 엄호 · 단선 폐색 · 입환은 <b>정지</b>, 원방은 <b>주의</b>, 복선 폐색은 <b>진행</b>, 유도는 <b>소등</b>.', at: 'cd6', focus: [] },
    ] },
  { id: 'tmpsig', tab: 'sig', ic: 'TMP', name: '임시신호기', scene: 'tmpsig', ctl: ['ov_tmp'], pins: [],
    steps: [
      { set: { tmp: 'ats' }, cap: '<b>임시신호기</b>: 선로 작업 · 고장으로 정상 속도를 못 낼 때 임시로 세웁니다. <b>서행 예고 → 서행 → 서행 해제</b> 순서.', at: 'ts', focus: ['tw', 'ts', 'tr'] },
      { set: { tmp: 'ats' }, cap: '<b>서행 예고</b>는 서행 신호기 외방 <b>400m 이상</b>(최고 130km/h 이상 지상 <b>700m</b>). 서행 · 해제는 지장 개소 앞뒤 <b>50m</b>.', at: 'tw', focus: ['tw'] },
      { set: { tmp: 'atc' }, cap: '<b>지하(ATC) 구간</b>은 서행 예고를 <b>200m 이상</b> 지점에 둡니다. 버튼으로 두 구간을 비교해 보세요.', at: 'tw', focus: ['tw'] },
    ] },
  { id: 'hand', tab: 'sig', ic: 'HS', name: '수신호 · 특수신호 · 전호', scene: 'hand', ctl: ['ov_hs'], pins: [],
    steps: [
      { set: { hs: 'day' }, cap: '<b>수신호</b>: 장내 · 출발 · 엄호 신호기가 진행을 못 낼 때 선로전환기 개통 · 쇄정을 확인하고 사람이 현시합니다. 주간 = <b>기</b>.', at: 'hs1', focus: ['hs0', 'hs1', 'hs2'] },
      { set: { hs: 'night' }, cap: '야간 = <b>등</b>: 정지 <em>적색등</em>, 서행 <em>깜박이는 녹색등</em>, 진행 <em>녹색등</em>.', at: 'hs1', focus: ['hs1'] },
      { cap: '<b>특수 신호</b>: 발보 신호는 경보음으로 <b>1km 이내</b> 열차를 세우고, 발광 신호는 평상시 소등 · 경계 때 <b>적색등 순환 점등</b>.', at: 'spb', focus: ['spa', 'spb'] },
      { cap: '<b>전호</b>: 종사원끼리 의사 전달 — 출발 · 전철 · 입환 · 제동 시험 · 대용 수신호 현시 전호.', at: 'spb', focus: [] },
    ] },
  { id: 'marker', tab: 'sig', ic: 'MK', name: '표지', scene: 'marker', ctl: [], pins: [], no3d: true,
    steps: [
      { cap: '<b>표지</b>는 장소의 상태를 표시합니다. <b>자동폐색 식별 표지</b>: 정지 현시여도 일단정지 후 <b>15km/h 이하</b>로 진입 가능.', at: 'mk1', focus: ['mk1'] },
      { cap: '<b>서행 허용 표지</b>: 1,000분의 10 이상 상구배의 폐색신호기 아래 → 일단정지 없이 진입. <b>열차 정지 표지</b>: 이 표지를 지나서 정차 불가.', at: 'mk5', focus: ['mk2', 'mk5'] },
      { cap: '<b>차량 접촉 한계 표지</b>: 분기 · 교차 지점에서 인접 선로 차량과 닿지 않는 한계. 차량은 표지 안쪽에 유치합니다.', at: 'mk10', focus: ['mk10'] },
      { cap: '<b>절연 구간</b>: 예고 표지(400m 앞) → <b>타행 표지</b>부터 무동력 → 교-직 · 교-교 절연 구간 표지 → <b>역행 표지</b>부터 동력 운전. 표지를 눌러 설명을 확인해 보세요.', at: 'mk23', focus: ['mk22', 'mk23', 'mk20', 'mk21', 'mk24'] },
    ] },
];
NEW.filter(t => ['marker', 'hand', 'sigtype', 'sigpost', 'tmpsig'].includes(t.id)).forEach(t => t.no3d = true);
// 기존 신호 메뉴를 '신호' 헤더로 옮기고 순서 정리
const pull = id => { const i = TOPICS.findIndex(t => t.id === id); return i < 0 ? null : TOPICS.splice(i, 1)[0]; };
pull('circuit');
const blk = pull('ublock'), safe = pull('safety');
if (blk) { blk.tab = 'sig'; blk.no3d = true; blk.name = '폐색 방식 · CBTC'; }
if (safe) { safe.tab = 'sig'; safe.name = '열차자동방호 (ATS · ATC · ATP · ATO)'; }
TOPICS.push(...NEW.slice(0, 3), ...(blk ? [blk] : []), ...NEW.slice(3), ...(safe ? [safe] : []));
})();
