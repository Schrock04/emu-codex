/* =========================================================
   EMU CODEX 장면 4 — 선로전환기 (분기기) : 구조 · 종류 · 대향/배향 · 쇄정 불량 · 탈선
   좌표(m): x = 첨단(포인트) 0 기준 길이 방향, y = 분기 쪽(+)  ·  3D 모델(view3d turnout)과 같은 값
   ========================================================= */
(() => {
const R = 120, HL = 7, HY = 1.435 / 2 + 0.0325, XF = Math.sqrt(2 * R * 2 * HY), yc = x => (x > 0 ? x * x / (2 * R) : 0);
const K = 26, X = x => 330 + x * K, Y = y => 230 + y * K, TH2 = 0.45, BS = 13.8;
const f1 = v => v.toFixed(1);
const P = pts => 'M' + pts.map(([x, y]) => `${f1(X(x))} ${f1(Y(y))}`).join(' L');
const seq = (x0, x1, f, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, f(x)]; });
const RAIL = (pts, cls = '') => `<path class="sw-rail ${cls}" d="${P(pts)}"/>`;
const bladeD = k => [P(seq(0.05, HL, x => HY - (0.09 + TH2 * k) * Math.max(0, 1 - x / HL), 10)), P(seq(0.05, HL, x => yc(x) - HY + (0.09 + TH2 * (1 - k)) * Math.max(0, 1 - x / HL), 12))];
const pos = b => [b.x, b.r === 'R' ? yc(b.x) : 0];
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const set = (id, a, v) => { const e = document.getElementById(id); if (e) e.setAttribute(a, v); };
const cls = (id, c) => { const e = document.getElementById(id); if (e && e.getAttribute('class') !== c) e.setAttribute('class', c); };
const txt = (id, s, c) => { const e = document.getElementById(id); if (e) { if (e.textContent !== s) e.textContent = s; if (c) cls(id, c); } };

function startPose(S) {
  return S.swDir === 'trail' ? { f: { x: 46, r: 'N' }, r: { x: 46 + BS, r: 'N' }, v: -6 } : { f: { x: -14, r: 'N' }, r: { x: -14 - BS, r: 'N' }, v: 6 };
}
function reset(S, on) {
  S.swRun = !!on; S.swTr = startPose(S); S.swDerail = false; S.swDerT = 0; S.swBroken = false; S.swForce = null; S.swDone = false;
  S.swMsg = on ? (S.swDir === 'trail' ? ['', '배향: 열차가 크로싱 쪽에서 들어옵니다…'] : ['', '대향: 열차가 첨단(포인트) 쪽에서 들어옵니다…']) : ['', ''];
  pose(S);
}
window.SWRUN = on => { const S = window.__S; if (S) { reset(S, on); S.dirty = true; } };

function pose(S) {
  const tr = S.swTr || (S.swTr = startPose(S));
  const a = pos(tr.f), b = pos(tr.r), [A, B] = a[0] > b[0] ? [a, b] : [b, a];
  let yaw = Math.atan2(A[1] - B[1], A[0] - B[0]), cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2, roll = 0, z = 0;
  if (S.swDerail) { const e = ease(S.swDerT); yaw += 0.16 * e * (tr.f.r === 'N' ? 1 : -1); cy += 0.7 * e * (tr.f.r === 'N' ? 1 : -1); roll = 0.3 * e * (tr.f.r === 'N' ? 1 : -1); z = -0.12 * e; }
  S.swCar = { x: cx, y: cy, yaw, roll, z };
}
function run(dt, S) {
  const C = window.SIMCTL || {}; if (C.pause) return; dt *= C.spd || 1;
  const tr = S.swTr || (S.swTr = startPose(S));
  if (S.swRun && !S.swDone && !S.swDerail) {
    const dx = tr.v * dt;
    [tr.f, tr.r].forEach(b => { const nx = b.x + dx; if (tr.v > 0 && b.x < 0.6 && nx >= 0.6) b.r = S.swK < 0.5 ? 'N' : 'R'; b.x = nx; });
    if (tr.v > 0) {
      if (tr.f.x > 0.6 && tr.f.x - dx <= 0.6) S.swMsg = ['', `텅레일이 ${tr.f.r === 'N' ? '직진(정위)' : '분기(반위)'} 쪽으로 열차를 안내합니다.`];
      if (S.swLock === 'bad' && tr.f.x > 1.5 && tr.r.x < 0.6 && S.swForce == null) { S.swForce = tr.f.r === 'N' ? 1 : 0; S.swMsg = ['bad', '쇄정이 안 된 텅레일이 열차 진동에 밀려 반대쪽으로 움직임!']; }
      if (tr.r.r !== tr.f.r && tr.r.x > 2.5) { S.swDerail = true; S.swDerT = 0; S.swMsg = ['bad', '탈선! 앞 대차와 뒤 대차가 서로 다른 선로로 갈라짐 (쇄정 불량 대향 통과)']; }
    } else if (!tr.chk && tr.f.x < HL) {
      tr.chk = true;
      if (S.swK > 0.5) {
        S.swForce = 0;
        if (S.ptype === 'spring') { tr.spring = true; S.swMsg = ['good', '발조: 차륜이 텅레일을 밀고 지나감 → 통과 후 스프링으로 원위치 (할출 허용)']; }
        else { S.swBroken = true; S.swMsg = ['bad', '할출! 반위로 잠긴 텅레일을 차륜이 억지로 밀어 젖힘 → 동작간 · 전철기 파손']; }
      } else S.swMsg = ['good', '배향: 텅레일 방향이 맞아(정위) 그대로 합류 통과'];
    }
    if (tr.spring && tr.r.x < -1) { tr.spring = false; S.swForce = null; }
    if ((tr.v > 0 && tr.r.x > 64) || (tr.v < 0 && tr.r.x < -34)) { S.swDone = true; if (S.swMsg[0] !== 'bad') S.swMsg = ['good', '통과 완료. 다른 조건으로 다시 해보세요.']; }
  }
  if (S.swDerail && S.swDerT < 1) { S.swDerT = Math.min(1, S.swDerT + dt * 0.7); const dx = tr.v * dt * (1 - S.swDerT); tr.f.x += dx; tr.r.x += dx; }
  pose(S);
}


/* ---------- 분기기 종류: 고른 배치를 위쪽에 크게 ---------- */
const KG = [
  ['편개 분기기', () => [[-25, 45, () => 0], [0, 45, x => x * x / 240]], [[1, 0, '텅레일 (분기 시작)'], [26.8, HY, '크로싱']]],
  ['양개 분기기', () => [[-25, 0, () => 0], [0, 45, x => x * x / 480], [0, 45, x => -x * x / 480]], [[1, 0, '텅레일'], [19, 0, '크로싱']]],
  ['곡선 분기기', () => [[-25, 45, x => (x > -15 ? (x + 15) ** 2 / 1200 : 0)], [0, 45, x => (x + 15) ** 2 / 1200 + x * x / 300]], [[1, 0.2, '텅레일'], [28, 3.8, '곡선 위에서 분기']]],
  ['삼지 분기기', () => [[-25, 45, () => 0], [0, 45, x => x * x / 320], [0, 45, x => -x * x / 320]], [[1, 0, '텅레일 2쌍'], [22, HY, '크로싱'], [22, -HY, '크로싱']]],
  ['다이아몬드 크로싱', () => [[-25, 25, x => x * 0.16], [-25, 25, x => -x * 0.16]], [[-4.7, 0, '예각 크로싱'], [4.7, 0, '예각 크로싱'], [0, -HY, '둔각 크로싱'], [0, HY, '둔각 크로싱']]],
  ['슬립 스위치', () => [[-25, 25, x => x * 0.16], [-25, 25, x => -x * 0.16], [-10, 10, x => -1.6 + 0.35 * (1 - (x / 10) ** 2)], [-10, 10, x => 1.6 - 0.35 * (1 - (x / 10) ** 2)]], [[-9, -1.6, '건넘 텅레일'], [0, -1.3, '안쪽 건넘 연결'], [4.7, 0, '예각 크로싱']]],
  ['건넘선 (크로스오버)', () => [[-25, 45, () => 0], [-25, 45, () => 4.5], [0, 30, x => { const t = Math.max(0, Math.min(1, x / 30)); return 4.5 * t * t * (3 - 2 * t); }]], [[0, 0, '분기기 ①'], [30, 4.5, '분기기 ②']]],
  ['승월 분기기', () => [[-25, 45, () => 0], [0, 45, x => x * x / 240]], [[1, 0, '텅레일'], [20, HY, '본선 레일 위로 올라타 넘어감 (본선 레일은 그대로)']]],
];
function kindTop(S) {
  const i = S.swKind || 0, [name, fn, notes] = KG[i], K2 = 20, X2 = x => 540 + x * K2, Y2 = y => 230 + y * K2;
  const trk = (a, b, f, cls, st) => { const n = 80, pts = []; for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; pts.push([x, f(x)]); }
    const nrm = k => { const p = pts[Math.max(0, k - 1)], q = pts[Math.min(n, k + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
    let ties = ''; for (let k = 0; k <= n; k += 2) { const p = pts[k], m = nrm(k); ties += `M${f1(X2(p[0] - m[0] * 1.25))} ${f1(Y2(p[1] - m[1] * 1.25))} L${f1(X2(p[0] + m[0] * 1.25))} ${f1(Y2(p[1] + m[1] * 1.25))} `; }
    let h = `<path class="sw-tie" d="${ties}" style="stroke-width:4;opacity:.5"/>`;
    [-HY, HY].forEach(o => { h += `<path class="sw-rail ${cls}" ${st || ''} d="M${pts.map((p, k) => { const m = nrm(k); return `${f1(X2(p[0] + m[0] * o))} ${f1(Y2(p[1] + m[1] * o))}`; }).join(' L')}"/>`; });
    return h; };
  let h = T(24, 34, `분기기 종류 › ${name} · 위에서 본 배치`, 'ttl');
  fn().forEach(([a, b, f], j) => (h += trk(a, b, f, '', j ? 'style="stroke:#ffcf5a"' : '')));
  if (i === 7) { let d = ''; for (let x = 12; x <= 26; x += 0.5) d += (d ? ' L' : 'M') + `${f1(X2(x))} ${f1(Y2(x * x / 240 - HY) - 6 * Math.sin((x - 12) / 14 * Math.PI))}`; h += `<path d="${d}" style="stroke:#ff7a7a;stroke-width:3;fill:none"/>`; }
  notes.forEach(([x, y, t], k) => { const py = Y2(y), up = k % 2 ? 40 : -40; h += `<circle cx="${X2(x)}" cy="${py}" r="6" style="fill:none;stroke:#ffcf5a;stroke-width:1.5"/><line x1="${X2(x)}" y1="${py}" x2="${X2(x)}" y2="${py + up}" style="stroke:#6b747e"/>` + T(X2(x), py + up + (up < 0 ? -6 : 16), t, 'tiny yel', 'middle'); });
  const D = (window.SWKIND_D || [])[i] || '', L = []; let cur = '';
  D.split(' ').forEach(w => { if ((cur + w).length > 62) { L.push(cur); cur = ''; } cur += w + ' '; }); L.push(cur);
  h += `<rect class="drv-card on" x="40" y="${400 - 4}" width="1520" height="${22 + L.length * 22}" rx="4"/>` + T(56, 418, name, 'lbl b') + L.map((l, k) => T(260, 418 + k * 22, l, 'tiny')).join('');
  return h;
}

/* ---------- 분기기 종류 미니 그림 ---------- */
function kinds(S) {
  const items = [
    ['편개 분기기', '직선에서 한쪽으로 분기 (가장 많이 씀)', 'M20 60 H340 M110 60 Q220 60 340 108'],
    ['양개 분기기', '좌우 대칭으로 갈라짐', 'M20 60 H110 M110 60 Q225 60 340 16 M110 60 Q225 60 340 104'],
    ['곡선 분기기', '곡선 위에서 분기 (내방 · 외방)', 'M20 90 Q180 40 340 30 M110 62 Q220 60 340 100'],
    ['삼지 분기기', '한 곳에서 세 방향 (직진 · 좌 · 우)', 'M20 60 H340 M110 60 Q225 60 340 14 M110 60 Q225 60 340 106'],
    ['다이아몬드 크로싱', '두 선로가 평면으로 교차 (진로 변경 없음)', 'M20 20 L340 100 M20 100 L340 20'],
    ['슬립 스위치', '다이아몬드 크로싱 안에 건넘 연결', 'M20 25 L340 95 M20 95 L340 25 M110 45 Q180 60 250 45'],
    ['건넘선 (크로스오버)', '나란한 두 선로를 분기기 2개로 연결', 'M20 30 H340 M20 90 H340 M110 30 L250 90'],
    ['승월 분기기', '본선 레일을 끊지 않고 넘어가는 임시 분기', 'M20 60 H340 M110 60 Q220 58 340 104 M150 62 l30 4'],
  ];
  let h = T(40, 488, '분기기 종류 (선로 배치 · 평면) — 상자를 누르면 설명 · 3D가 바뀝니다', 'ttl');
  items.forEach(([n, d, path], i) => {
    const ox = 40 + (i % 4) * 385, oy = 500 + Math.floor(i / 4) * 125;
    h += PART('k' + i, 'swk' + i, `<rect class="drv-card${(S.swKind || 0) === i ? ' on' : ''}" x="${ox}" y="${oy}" width="370" height="115"/><g transform="translate(${ox + 5} ${oy - 8}) scale(1 0.85)"><path class="sw-rail" d="${path}" style="stroke-width:3"/></g>${T(ox + 12, oy + 102, n, 'lbl b')}${T(ox + 358, oy + 102, d, 'tiny', 'end')}`);
  });
  return h;
}

/* ---------- 전철기 내부 (아래쪽 확대) ---------- */
function machine(S) {
  const t = S.ptype || 'elec';
  let h = T(40, 488, t === 'elec' ? '전기 선로전환기 (NS형 · MJ81형 등) — 위에서 본 내부' : t === 'spring' ? '발조(스프링) 선로전환기 — 위에서 본 모습' : '수동 선로전환기 (추 · 전철표지)', 'ttl');
  h += `<rect class="drv-card" x="30" y="500" width="760" height="240"/>`;
  // 레일 (세로로 본 포인트부)
  h += `<path class="sw-rail" d="M640 508 V732 M740 508 V732"/>` + T(640, 506, '기본레일', 'tiny', 'middle') + T(740, 506, '기본레일', 'tiny', 'middle');
  h += `<g id="swd-rodg"><path id="swd-b1" class="sw-blade" d="M652 516 V724"/><path id="swd-b2" class="sw-blade" d="M728 516 V724"/></g>`;
  h += T(690, 728, '첨단레일 2개 (함께 이동)', 'tiny yel', 'middle');
  if (t === 'elec') {
    h += PART('pmd', 'turnout', `<rect class="sbox" x="50" y="520" width="450" height="200"/>`) + T(60, 540, '선로전환기 본체', 'tiny b');
    h += `<circle class="smot" cx="110" cy="600" r="26"/>` + T(110, 605, 'M', 'bt', 'middle') + T(110, 645, '전동기', 'tiny', 'middle');
    h += `<rect class="sbox" x="160" y="580" width="80" height="40"/>` + T(200, 605, '감속기', 'bs', 'middle') + `<rect class="sbox" x="260" y="585" width="60" height="30"/>` + T(290, 604, '클러치', 'bs', 'middle');
    h += `<path class="sw" d="M136 600 H160 M240 600 H260 M320 600 H360"/>`;
    // 동작간 · 쇄정간 · 표시간 (함께 이동)
    h += `<g id="swd-rods">`;
    h += PART('rodd', 'turnout', `<line class="sw-rod" x1="360" y1="600" x2="740" y2="600"/><rect class="sbox" x="380" y="592" width="30" height="16"/>`);
    h += PART('lockd', 'turnout', `<line class="sw-rod" x1="360" y1="650" x2="740" y2="650"/><path class="sw" d="M420 650 v-8 h14 v8 M470 650 v-8 h14 v8"/>`);
    h += PART('detd', 'turnout', `<line class="sw-rod" x1="360" y1="690" x2="740" y2="690"/><rect class="sbox" x="440" y="683" width="12" height="14"/>`);
    h += `</g>`;
    h += T(520, 594, '동작간 → 텅레일을 밀고 당김', 'tiny', 'start') + T(520, 644, '쇄정간 (홈에 쇄정자가 들어가면 잠김)', 'tiny', 'start') + T(520, 684, '표시간 (밀착 검지)', 'tiny', 'start');
    h += `<rect id="swd-dog" class="sbox" x="${436 - 9}" y="624" width="18" height="18"/>` + T(380, 632, '쇄정자', 'bs', 'end');
    h += `<rect id="swd-ct" class="sbox" x="430" y="704" width="34" height="12"/>` + T(380, 716, '표시 접점', 'bs', 'end');
    h += T(60, 712, '전환 → 밀착 → 쇄정 → 표시를 한 장치가 차례로', 'tiny');
  } else if (t === 'spring') {
    h += PART('pmd', 'turnout', `<rect class="sbox" x="50" y="560" width="300" height="90"/>`) + T(60, 580, '스프링 · 유압 완충기 상자', 'tiny b');
    h += `<g id="swd-rods"><line class="sw-rod" x1="350" y1="605" x2="740" y2="605"/></g>`;
    h += `<path id="swd-spr" class="sw" d="M80 605 l15 -14 l15 28 l15 -28 l15 28 l15 -28 l15 28 l15 -14 H260"/><rect class="sbox" x="260" y="592" width="80" height="26"/>` + T(300, 609, '완충기', 'bs', 'middle') + T(130, 640, '스프링', 'tiny', 'middle');
    h += T(60, 690, '평소: 스프링이 텅레일을 한쪽(정해진 방향)에 붙여 둠', 'tiny') + T(60, 710, '배향 열차: 차륜이 밀고 지나감 → 지나간 뒤 스프링이 원위치 (할출 허용)', 'tiny yel');
  } else {
    h += PART('pmd', 'turnout', `<rect class="sbox" x="90" y="610" width="230" height="40"/>`) + T(100, 668, '전환 레버 받침대', 'tiny');
    h += `<g id="swd-lever" transform="rotate(0 205 630)"><line class="sw-rod" x1="205" y1="630" x2="205" y2="530"/><circle class="smot" cx="205" cy="530" r="16"/></g>` + T(240, 530, '추(무게추) 달린 레버', 'tiny');
    h += `<g id="swd-rods"><line class="sw-rod" x1="320" y1="630" x2="740" y2="630"/></g>`;
    h += `<line class="sw" x1="560" y1="520" x2="560" y2="580"/><circle id="swd-sign" class="sw-sig" cx="560" cy="520" r="16"/>` + T(585, 524, '전철표지 (방향 표시)', 'tiny');
    h += T(60, 712, '사람이 레버를 넘겨 전환 · 표지로 방향 확인 (기지 · 측선)', 'tiny');
  }
  return h;
}
/* ---------- 연동 순서 · 결과 (오른쪽 아래) ---------- */
function chain() {
  const st = ['전환 지령', '텅레일 이동', '밀착', '쇄정', '표시 (검지)', '신호 진행'];
  let h = T(820, 488, '연동 순서 — 하나라도 안 되면 신호는 정지', 'ttl') + `<rect class="drv-card" x="810" y="500" width="760" height="240"/>`;
  h += PART('chain', 'turnout', st.map((s, i) => { const x = 830 + i * 122; return `<rect id="ch${i}" class="sbox" x="${x}" y="520" width="108" height="44"/>${T(x + 54, 547, s, 'bs', 'middle')}${i < 5 ? `<path class="sw" d="M${x + 108} 542 h14"/>` : ''}`; }).join(''));
  h += T(830, 600, '', 'lbl b', 'start', 'id="sw-state"') + T(830, 636, '', 'lbl', 'start', 'id="sw-msg"');
  h += T(830, 680, '대향 = 첨단 쪽에서 진입 (텅레일이 진로를 결정, 쇄정 불량 시 탈선 위험)', 'tiny') + T(830, 700, '배향 = 크로싱 쪽에서 진입 (합류, 반대로 잠겨 있으면 할출)', 'tiny') + T(830, 720, '정위 = 평소 위치(직진) · 반위 = 반대 위치(분기)', 'tiny');
  return h;
}

SC.turnout = {
  cams: { point: [470, 210, 720], frog: [820, 260, 760], detail: [410, 615, 830], chain: [1190, 615, 830], top: [800, 250, 1500] },
  sigx: S => [S.ptype || 'elec', S.swDir || 'face', S.swKind || 0].join(),
  build(S) {
    if (!S.sw) S.sw = 'N'; if (!S.swDir) S.swDir = 'face'; if (!S.swLock) S.swLock = 'ok';
    if (S.ptype === 'kinds') return kindTop(S) + kinds(S);
    let h = T(24, 34, '선로전환기 (분기기) · 위에서 본 모습', 'ttl');
    // 구간 표시
    h += PART('zp', 'turnout', `<rect class="sw-zone" x="${X(-0.6)}" y="${Y(-2.1)}" width="${(HL + 0.6) * K}" height="${4.6 * K}"/>`) + T(X(HL / 2), Y(-2.3), '① 포인트부', 'tiny b', 'middle');
    h += PART('zl', 'turnout', `<rect class="sw-zone" x="${X(HL)}" y="${Y(-2.1)}" width="${(XF - 1 - HL) * K}" height="${5.4 * K}"/>`) + T(X((HL + XF - 1) / 2), Y(-2.3), '② 리드부', 'tiny b', 'middle');
    h += PART('zc', 'turnout', `<rect class="sw-zone" x="${X(XF - 1)}" y="${Y(-2.1)}" width="${7 * K}" height="${6.2 * K}"/>`) + T(X(XF + 2.5), Y(-2.3), '③ 크로싱부', 'tiny b', 'middle');
    // 침목
    let ties = ''; for (let x = -12; x <= 46; x += 0.6) { const y1 = Math.max(1.25, yc(x) + HY + 0.55); ties += `M${f1(X(x - 0.13))} ${f1(Y(-1.25))} H${f1(X(x + 0.13))} V${f1(Y(y1))} H${f1(X(x - 0.13))} Z `; }
    h += `<path class="sw-tie" d="${ties}"/>`;
    // 기본레일 · 리드 · 크로싱 · 가드
    h += PART('stock', 'turnout', RAIL([[-12, -HY], [46, -HY]]) + RAIL(seq(-12, 46, x => HY + yc(x), 40)));
    h += PART('lead', 'turnout', RAIL([[HL, HY], [XF - 0.9, HY]]) + RAIL(seq(HL, XF - 0.9, x => yc(x) - HY, 14)));
    h += PART('frog', 'turnout', RAIL([[XF, HY], [XF + 3.5, HY]]) + RAIL(seq(XF, XF + 3.5, x => yc(x) - HY, 5)) + RAIL([[XF - 0.9, HY], [XF - 0.2, HY - 0.12], [XF + 1.6, HY - 0.14]], 'base') + RAIL([[XF - 0.9, yc(XF - 0.9) - HY], [XF - 0.2, yc(XF) - HY + 0.12], [XF + 1.6, yc(XF + 1) - HY + 0.16]], 'base'));
    h += RAIL([[XF + 3.5, HY], [46, HY]]) + RAIL(seq(XF + 3.5, 46, x => yc(x) - HY, 16));
    h += PART('guard', 'turnout', RAIL([[XF - 3, -HY + 0.25], [XF - 2.3, -HY + 0.13], [XF + 2.3, -HY + 0.13], [XF + 3, -HY + 0.25]], 'base') + RAIL(seq(XF - 2.3, XF + 2.3, x => HY + yc(x) - 0.13, 5), 'base'));
    const [b1, b2] = bladeD(S.swK || 0);
    h += PART('blade', 'turnout', `<path id="swb1" class="sw-blade" d="${b1}"/><path id="swb2" class="sw-blade" d="${b2}"/>`);
    // 전철기 · 간
    h += PART('pm', 'turnout', `<rect class="sbox" x="${X(0.1)}" y="${Y(-3.4)}" width="${1.6 * K}" height="${0.9 * K}"/>`) + T(X(0.9), Y(-3.6), '선로전환기', 'tiny b', 'middle');
    h += `<g id="sw-rods">${[0.45, 0.85, 1.25].map((x, i) => `<line class="sw-rod" id="swr${i}" x1="${X(x)}" y1="${Y(-2.5)}" x2="${X(x)}" y2="${Y(HY)}"/>`).join('')}</g>`;
    // 신호기
    const sg = (id, x, y, lbl) => PART(id, 'turnout', `<line class="sw" x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(y) + 30}"/><rect class="sw-sig" x="${X(x) - 11}" y="${Y(y) - 32}" width="22" height="34" rx="9"/><circle id="${id}-l" cx="${X(x)}" cy="${Y(y) - 15}" r="7" fill="#333"/>`) + T(X(x), Y(y) - 40, lbl, 'tiny', 'middle');
    h += sg('sig1', -9, -2.6, '대향 진입 신호') + sg('sig2', 38, -2.6, '배향 진입 신호');
    // 라벨
    h += T(X(-10), Y(-HY) - 8, '기본레일', 'tiny') + T(X(3.2), Y(0.15), '첨단레일(텅레일)', 'tiny yel', 'middle') + T(X((HL + XF) / 2), Y(0.35), '리드레일', 'tiny', 'middle');
    h += T(X(XF + 1.5), Y(HY) + 22, '크로싱(노스)', 'tiny', 'middle') + T(X(XF), Y(-HY) - 8, '가드레일', 'tiny', 'middle') + T(X(42), Y(-0.4), '직진(정위)', 'tiny', 'end') + T(X(40), Y(yc(40)) + 34, '분기(반위)', 'tiny', 'end');
    // 열차
    const cw = 2.9 * K, cl = 19.5 * K;
    h += `<g id="swcar"><rect id="swcar-b" class="sw-car" x="${-cl / 2}" y="${-cw / 2}" width="${cl}" height="${cw}" rx="6"/>${[-6.9, 6.9].map(bc => [-1.05, 1.05].map(dx => [-0.72, 0.72].map(dy => `<rect class="sw-wheel" x="${(bc + dx) * K - 11}" y="${dy * K - 3}" width="22" height="6"/>`).join('')).join('')).join('')}<text class="tiny b" x="0" y="4" text-anchor="middle">열차 (19.5m)</text></g>`;
    h += T(0, 0, '', 'dv-big', 'middle', 'id="sw-ev" style="fill:#ff4d4d"');
    // 아래: 전철기 내부 또는 분기기 종류 + 연동 순서
    h += (S.ptype === 'kinds' ? kinds(S) : machine(S) + chain());
    return h;
  },
  tick(dt, S) {
    window.__S = window.__S || S;
    let tgt = S.sw === 'R' ? 1 : 0; if (S.swLock === 'bad') tgt = S.sw === 'R' ? 0.82 : 0.18;
    if (S.swForce != null) tgt = S.swForce;
    const k0 = S.swK ?? tgt; S.swK = Math.abs(tgt - k0) < 0.003 ? tgt : k0 + Math.sign(tgt - k0) * Math.min(Math.abs(tgt - k0), (S.swForce != null ? 3 : 0.45) * dt);
    run(dt, S);
    const k = S.swK, [b1, b2] = bladeD(k);
    set('swb1', 'd', b1); set('swb2', 'd', b2);
    const shift = -TH2 * K * k * 0.94;
    [0, 1, 2].forEach(i => set('swr' + i, 'transform', `translate(0 ${f1(shift)})`));
    // 상태 판단
    const moving = Math.abs(k - (S.sw === 'R' ? 1 : 0)) > 0.004 && S.swLock !== 'bad';
    const closed = (k < 0.004 || k > 0.996) && S.swLock !== 'bad' && !S.swBroken && S.swForce == null;
    const bad = S.swLock === 'bad' || S.swBroken;
    ['swb1', 'swb2'].forEach(id => cls(id, 'sw-blade' + (bad ? ' sw-bad' : '')));
    [0, 1, 2].forEach(i => cls('swr' + i, 'sw-rod' + ((S.swBroken && i === 0) || (S.swLock === 'bad' && i > 0) ? ' sw-bad' : '')));
    const pm = document.querySelector('#p-pm rect'); if (pm) pm.setAttribute('class', 'sbox' + (S.swBroken ? ' sw-badf' : ''));
    // 신호
    const face = S.swDir !== 'trail';
    set('sig1-l', 'fill', face ? (closed && !S.swRun ? '#5fd38d' : closed && S.swRun && !S.swDerail ? '#5fd38d' : '#ff4d4d') : '#333');
    set('sig2-l', 'fill', !face ? (closed ? '#5fd38d' : '#ff4d4d') : '#333');
    // 열차
    const c = S.swCar; if (c) set('swcar', 'transform', `translate(${f1(X(c.x))} ${f1(Y(c.y))}) rotate(${(c.yaw * 57.2958).toFixed(2)}) scale(1 ${(1 + Math.abs(c.roll) * 0.8).toFixed(3)})`);
    cls('swcar-b', 'sw-car' + (S.swDerail ? ' bad' : ''));
    const ev = document.getElementById('sw-ev');
    if (ev && c) { const s = S.swDerail ? '탈선!' : S.swBroken ? '할출 — 전철기 파손!' : ''; if (ev.textContent !== s) ev.textContent = s; ev.setAttribute('x', f1(Math.min(1450, Math.max(150, X(c.x))))); ev.setAttribute('y', f1(Y(c.y) - 70)); }
    // 아래 확대 그림
    const d = -24 * k;
    set('swd-rods', 'transform', `translate(${f1(d)} 0)`);
    set('swd-b1', 'transform', `translate(${f1(24 + d)} 0)`); set('swd-b2', 'transform', `translate(${f1(d)} 0)`);
    cls('swd-b1', 'sw-blade' + (bad ? ' sw-bad' : '')); cls('swd-b2', 'sw-blade' + (bad ? ' sw-bad' : ''));
    const lockedNow = closed && S.ptype !== 'spring';
    set('swd-dog', 'transform', `translate(${k > 0.5 ? 48 - 24 : 0} ${lockedNow ? 14 : 0})`);
    cls('swd-dog', 'sbox ' + (S.swLock === 'bad' || S.swBroken ? 'sw-badf' : lockedNow ? 'sw-ok' : ''));
    cls('swd-ct', 'sbox ' + (closed ? 'sw-ok' : bad ? 'sw-badf' : ''));
    set('swd-lever', 'transform', `rotate(${(-40 + 80 * k).toFixed(1)} 205 630)`);
    set('swd-sign', 'fill', k > 0.5 ? '#ffcf5a' : '#5fd38d');
    set('swd-spr', 'transform', `translate(${f1(d * 0.5)} 0)`);
    // 연동 순서 램프
    const L = [true, !moving, closed, closed && S.ptype !== 'spring', closed, closed];
    L.forEach((on, i) => cls('ch' + i, 'sbox ' + (i === 1 && moving ? 'sw-ok' : on ? 'sw-ok' : bad || i >= 2 ? 'sw-badf' : '')));
    txt('sw-state', `진입: ${face ? '대향' : '배향'} · 위치: ${S.sw === 'R' ? '반위(분기)' : '정위(직진)'} · 쇄정: ${S.swLock === 'bad' ? '불량' : '정상'} · 신호: ${closed ? '진행' : '정지'}`, 'lbl b');
    const m = S.swMsg || ['', '']; txt('sw-msg', m[1] || (S.swLock === 'bad' ? '쇄정 불량 → 표시 접점이 열려 신호가 정지를 현시합니다.' : '아래 버튼으로 전환하거나 열차를 진입시켜 보세요.'), 'lbl' + (m[0] === 'bad' ? ' sw-red' : m[0] === 'good' ? ' sw-grn' : ''));
  },
};
})();

/* =========================================================
   구동방식 비교: 처음엔 3개를 한 화면에 (가장 큰 특징), 버튼으로 하나씩
   ========================================================= */
(() => {
const build0 = SC.drive.build, tick0 = SC.drive.tick;
const CARDS = [
  ['res', '저항제어', '직류직권전동기', '구형 전동차', '저항을 단계적으로 빼며 가속', '→ 저항에서 열로 버려 손실 큼'],
  ['chop', '쵸퍼제어', '직류직권전동기', '1980~90년대 전동차', '빠른 ON/OFF로 평균전압 조절', '→ 손실 적고 회생제동 가능'],
  ['vvvf', 'VVVF 인버터제어', '3상 유도전동기', '현재 대부분 (311000호대)', '전압 · 주파수를 함께 조절', '→ 정류자 없어 보수 간단 · 회생'],
];
function allView() {
  let h = T(24, 34, '구동 방식 비교 · 저항 / 쵸퍼 / VVVF — 아래 버튼으로 하나씩 자세히', 'ttl');
  CARDS.forEach(([id, n, mot, era, f1, f2], i) => {
    const x = 40 + i * 515, w = 490;
    h += SP('card-' + id, id === 'vvvf' ? 'inv' : id, 0, `<rect class="drv-card" x="${x}" y="60" width="${w}" height="470"/>`);
    h += T(x + 20, 96, n, 'lbl b') + T(x + w - 20, 96, era, 'tiny', 'end');
    // 미니 회로: Pan → 제어기 → 전동기
    h += PANSYM(x + 50, 160, 'Pan') + `<path class="sw" d="M${x + 74} 160 H${x + 130}"/>`;
    if (id === 'res') { let z = ''; for (let k = 0; k < 4; k++) z += `<rect class="sbox rstep" data-i="${k}" x="${x + 130 + k * 52}" y="150" width="40" height="20"/><path class="sw" d="M${x + 170 + k * 52} 160 h12"/>`; h += z + T(x + 230, 140, '주저항기 (4단 예시)', 'tiny', 'middle'); }
    else h += `<rect class="sbox" x="${x + 130}" y="130" width="200" height="60"/>` + T(x + 230, 158, id === 'chop' ? '쵸퍼 (GTO)' : 'VVVF 인버터 (IGBT)', 'bt sm2', 'middle') + T(x + 230, 178, id === 'chop' ? 'DC → 펄스 DC' : 'DC → 3상 AC', 'bs', 'middle');
    h += `<path class="sw" d="M${x + 340} 160 H${x + 390}"/>` + `<circle class="smot" cx="${x + 420}" cy="160" r="30"/>` + T(x + 420, 165, id === 'vvvf' ? 'IM' : 'DC M', 'bt sm2', 'middle') + T(x + 420, 210, mot, 'tiny', 'middle');
    h += SFL(`M${x + 50} 142 V160 H${x + 390}`, 'elec', 1, '');
    // 파형 (움직임)
    h += `<rect class="zone2" x="${x + 20}" y="240" width="${w - 40}" height="140"/>` + T(x + 30, 258, id === 'res' ? '전동기 전압: 계단식으로 ↑' : id === 'chop' ? '쵸퍼 출력: 켜짐 시간(α)로 평균전압 조절' : '출력: 전압 · 주파수 함께 ↑ (사인파)', 'tiny');
    h += `<path id="dall-${id}" class="wave" d=""/>`;
    // 가장 큰 특징
    h += T(x + 20, 420, '가장 큰 특징', 'tiny b') + T(x + 20, 452, f1, 'lbl b') + T(x + 20, 480, f2, 'lbl', 'start', 'style="fill:#ffcf5a"');
    h += T(x + w / 2, 518, `▼ 아래 '${n.replace(' 인버터제어', '')}' 버튼: 회로 자세히`, 'tiny', 'middle');
  });
  const rows = [['', '저항제어', '쵸퍼제어', 'VVVF'], ['전동기', '직류직권', '직류직권', '3상 유도'], ['속도 조절', '저항 단계 단락', '통류율 α 연속', '전압 · 주파수'], ['손실', '저항 열손실 큼', '작음', '작음'], ['전기제동', '발전제동', '회생 가능', '회생'], ['보수', '정류자 · 브러시', '정류자 · 브러시', '간단']];
  rows.forEach((r, i) => r.forEach((c, j) => (h += T(170 + j * 420, 568 + i * 26, c, i === 0 || j === 0 ? 'tiny b' : 'tiny', 'middle'))));
  h += `<path class="zone2" d="M60 552 H1540 M60 578 H1540"/>`;
  return h;
}
SC.drive.sigx = S => S.drv || 'all';
SC.drive.build = S => ((S.drv || 'all') === 'all' ? allView() : build0(S));
SC.drive.tick = (dt, S) => {
  if ((S.drv || 'all') !== 'all') return tick0(dt, S);
  S.drvT = (S.drvT || 0) + dt; const t = S.drvT;
  const k = Math.floor((t % 10) / 2); // 0..4
  document.querySelectorAll('#scene .rstep').forEach(r => r.classList.toggle('short', +r.dataset.i < k));
  const a = 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.5));
  CARDS.forEach(([id], i) => {
    const p = document.getElementById('dall-' + id); if (!p) return; const x0 = 40 + i * 515 + 30, W = 430, yb = 370; let d = '';
    if (id === 'res') { d = `M${x0} ${yb}`; for (let s = 0; s <= 4; s++) { const y = yb - (s <= k ? s : k) * 24; d += ` H${x0 + s * (W / 5)} V${y}`; } d += ` H${x0 + W}`; }
    else if (id === 'chop') { const T0 = 36; for (let x = 0; x < W; x += T0) d += `M${x0 + x} ${yb} V${yb - 80} H${(x0 + x + T0 * a).toFixed(1)} V${yb} H${x0 + x + T0} `; d += `M${x0} ${(yb - 80 * a).toFixed(1)} H${x0 + W}`; }
    else { const f = 0.6 + a * 2.4, amp = 15 + 45 * a; for (let x = 0; x <= W; x += 3) d += (x ? 'L' : 'M') + (x0 + x) + ' ' + (yb - 60 - amp * Math.sin((x / W) * Math.PI * 2 * f - t * 4)).toFixed(1) + ' '; }
    p.setAttribute('d', d);
  });
};
})();

/* =========================================================
   차종별 구조 (측면): KTX-산천 · 7700호대 DL · 8200호대 EL
   ========================================================= */
(() => {
SC.trains.build = S => {
  const tt = S.ttype || 'ktx';
  let h = '';
  const rail = RAIL2D(20, 1580, 560, 40, { ballast: 0.25 });
  const wheels = (xs, r) => xs.map(x => WHEEL(x, 560 - r, r)).join('');
  if (tt === 'ktx') {
    h += T(24, 34, 'KTX-산천 · 동력집중식 (동력차 PC + 객차 8량 + 동력차 PC)', 'ttl');
    h += `<line class="wire contact" x1="20" y1="110" x2="1580" y2="110" data-v="전차선 AC 25,000V"/>`;
    h += SP('kpc', 'ktx', 0, `<path class="body" d="M62 478 Q64 452 110 436 C190 410 260 330 400 304 Q430 300 470 300 H700 V500 H86 Q60 500 62 478 Z"/><path class="cabwin" d="M268 372 C300 340 340 318 392 308 L402 330 C360 338 322 356 292 384 Z"/><path class="sw" d="M90 470 Q150 452 210 446" style="stroke:#ffcf5a"/><rect class="swin" x="520" y="330" width="44" height="44" rx="4"/><rect class="dframe" x="600" y="318" width="40" height="150"/>`) + T(380, 290, '동력차 PC — 산천어 모양 앞머리', 'lbl b', 'middle');
    h += `<rect class="body" x="712" y="310" width="420" height="190" rx="6"/><rect class="body" x="1144" y="310" width="430" height="190" rx="6"/>` + T(1140, 298, '객차 (연접대차로 연결)', 'lbl b', 'middle');
    for (let i = 0; i < 6; i++) { h += `<rect class="swin" x="${740 + i * 64}" y="340" width="46" height="50" rx="4"/>`; h += `<rect class="swin" x="${1172 + i * 64}" y="340" width="46" height="50" rx="4"/>`; }
    h += SP('kpan', 'pan', 1, `<path class="pan" d="M540 300 L612 236 L560 113 M528 113 H592"/>`) + SFL('M560 110 V113 L612 236 L540 300', 'elec', 1, 'AC 25,000V 싱글암 팬터');
    h += SP('kvcb', 'mcb', 2, SBOX(470, 318, 90, 46, 'VCB', '주차단기'));
    h += SP('kmt', 'mt', 3, SBOX(290, 440, 170, 52, '주변압기', 'MT (하부 중앙)'));
    h += SFL('M515 364 V420 H375 V440', 'elec', 3, 'AC 25kV → MT');
    h += SP('kcon', 'conv', 4, SBOX(150, 380, 120, 52, '컨버터', 'AC → DC 2,800V'));
    h += SFL('M290 466 H210 V432', 'elec', 4, '');
    h += SP('kinv', 'inv', 5, SBOX(480, 380, 100, 52, 'IGBT 인버터', 'VVVF'));
    h += SFL('M270 406 H480', 'elec', 5, 'DC 2,800V 링크 → 인버터');
    h += SP('ktm', 'tm', 6, `<circle class="smot" cx="200" cy="520" r="17"/><circle class="smot" cx="420" cy="520" r="17"/>`) + T(310, 600, '견인전동기: 3상 유도전동기 (PC당 4대 · 각 1,100kW)', 'tiny', 'middle');
    h += SFL('M530 432 V470 H200 V503 M420 470 V503', 'elec', 6, '3상 → 견인전동기');
    h += wheels([150, 250, 370, 470], 22) + wheels([740, 800, 1110, 1170, 1520, 1560], 20);
    h += T(1138, 470, '연접대차 (객차 2량이 대차 1개를 공유)', 'tiny', 'middle');
    h += T(800, 660, 'KTX-산천: 10량 (PC+8T+PC) · 최고 운행 305km/h · AC 25kV · IGBT VVVF + 유도전동기 8대 (8,800kW)', 'tiny', 'middle');
    h += T(800, 684, '앞머리는 토종 물고기 산천어 모양 — 공기저항과 터널 진입 소음을 줄임', 'tiny dim', 'middle');
  } else if (tt === 'dl') {
    h += T(24, 34, "디젤전기기관차 7700호대 · Co'Co' · 엔진 → 발전기 → 견인전동기", 'ttl');
    h += SP('dlb', 'dl', 0, `<path class="body" d="M80 500 V330 L118 250 H1482 L1520 330 V500 Z"/><path class="cabwin" d="M100 330 L130 268 H230 V330 Z"/><path class="cabwin" d="M1500 330 L1470 268 H1370 V330 Z"/>${Array.from({ length: 16 }, (_, i) => `<line class="louver" x1="${620 + i * 22}" y1="262" x2="${620 + i * 22}" y2="282"/>`).join('')}`) + T(170, 240, '운전실', 'tiny', 'middle') + T(1430, 240, '운전실', 'tiny', 'middle');
    h += SP('ftank', 'ftank', 1, `<rect class="tank-s" x="520" y="505" width="560" height="40" rx="18"/>`) + T(800, 530, '연료탱크', 'bs', 'middle');
    h += SP('eng', 'dleng', 2, `<rect class="sbox" x="640" y="300" width="360" height="170"/>${Array.from({ length: 8 }, (_, i) => `<rect class="sbox" x="${660 + i * 42}" y="310" width="32" height="40"/>`).join('')}${T(820, 405, '디젤엔진', 'bt sm2', 'middle')}${T(820, 425, '연료 연소 → 크랭크축 회전', 'bs', 'middle')}`);
    h += SFL('M820 505 V470', 'air', 1, '연료 공급');
    h += SP('gen', 'dlgen', 3, `<rect class="sbox" x="460" y="320" width="160" height="130"/>${T(540, 380, '주발전기', 'bt sm2', 'middle')}${T(540, 398, '교류 발전', 'bs', 'middle')}`);
    h += SW('M640 385 H620', '크랭크축 → 발전기 (기계 동력)') + SFL('M640 385 H620', 'mech', 3, '기계 동력');
    h += SP('rect', 'dlconv', 4, SBOX(300, 340, 140, 80, '주변환장치', '정류 · 견인 제어'));
    h += SW('M460 380 H440', '발전기 교류 출력') + SFL('M460 380 H440', 'elec', 4, '교류');
    h += SP('dltm', 'dltm', 5, [170, 250, 330, 1270, 1350, 1430].map(x => `<circle class="smot" cx="${x}" cy="518" r="15"/>`).join(''));
    h += SFL('M300 380 H250 V503 M440 420 V480 H1350 V503', 'elec', 5, '전기 → 견인전동기 6대');
    h += SP('rad', 'dlrad', 6, `<rect class="sbox" x="1060" y="262" width="220" height="70"/>${Array.from({ length: 10 }, (_, i) => `<line class="louver" x1="${1070 + i * 20}" y1="268" x2="${1070 + i * 20}" y2="326"/>`).join('')}`) + T(1170, 350, '라디에이터 · 냉각팬', 'tiny', 'middle');
    h += SP('dlcm', 'cm', 6, SBOX(1090, 380, 150, 60, '공기압축기', 'CM'));
    h += SP('dbr', 'dbr', 6, `<rect class="sbox" x="470" y="236" width="150" height="14"/>`) + T(545, 228, '발전제동 저항기', 'tiny', 'middle');
    h += wheels([170, 250, 330, 1270, 1350, 1430], 26);
    h += T(800, 650, "7700호대: 2026년 8월부터 도입되는 신형 Co'Co' 디젤전기기관차 (여객 · 화물 겸용, 공기제동 + 전기제동)", 'tiny', 'middle');
    h += T(800, 672, '엔진이 바퀴를 직접 돌리지 않고 발전기로 전기를 만들어 견인전동기를 돌림 = 전기식 동력전달', 'tiny', 'middle');
    h += T(800, 694, '※ 외형 공개 자료가 적어 일반형 복운전실 차체로 그렸습니다', 'tiny dim', 'middle');
  } else {
    h += T(24, 34, "전기기관차 8200호대 · Bo'Bo' · VVVF 인버터 + 3상 유도전동기", 'ttl');
    h += `<line class="wire contact" x1="20" y1="110" x2="1580" y2="110" data-v="전차선 AC 25,000V"/>`;
    h += SP('elb', 'el', 0, `<path class="body" d="M80 500 V330 L140 255 H1460 L1520 330 V500 Z"/><path class="cabwin" d="M98 330 L150 268 H250 V330 Z"/><path class="cabwin" d="M1502 330 L1450 268 H1350 V330 Z"/><path class="sw" d="M80 470 H1520" style="stroke:#ff6b6b;opacity:.6"/>${Array.from({ length: 12 }, (_, i) => `<rect class="swin" x="${420 + i * 62}" y="290" width="40" height="40" rx="3"/>`).join('')}`);
    h += SP('elpan', 'pan', 1, `<path class="pan" d="M1180 255 L1250 205 L1196 120 M1166 120 H1230"/><path class="pan" d="M360 255 L430 246 L460 252 M450 252 H470"/>`) + SFL('M1200 110 V120 L1250 205 L1180 255', 'elec', 1, 'AC 25,000V (팬터 2개 중 1개 사용)');
    h += SP('elvcb', 'mcb', 2, SBOX(720, 230, 120, 24, 'VCB', ''));
    h += SFL('M1180 250 V242 H840', 'elec', 2, '');
    h += SP('elmt', 'mt', 3, SBOX(640, 420, 280, 70, '주변압기', 'MT (차체 중앙 하부)'));
    h += SFL('M780 254 V420', 'elec', 3, 'AC 25kV → MT 1차');
    h += SP('elcon', 'conv', 4, SBOX(400, 340, 180, 70, '컨버터', 'PWM 정류 AC → DC'));
    h += SFL('M640 455 H490 V410', 'elec', 4, 'MT 2차 교류');
    h += SP('elinv', 'inv', 5, SBOX(980, 340, 180, 70, 'VVVF 인버터', 'DC → 3상 AC'));
    h += SFL('M580 375 H980', 'elec', 5, '직류 링크');
    h += SP('eltm', 'tm', 6, [230, 370, 1230, 1370].map(x => `<circle class="smot" cx="${x}" cy="520" r="18"/>`).join(''));
    h += SFL('M1160 375 H1300 V480 H230 V502 M370 480 V502 M1230 480 V502 M1370 480 V502', 'elec', 6, '3상 → 유도전동기 4대');
    h += SP('elhep', 'siv', 6, SBOX(1190, 340, 120, 70, 'HEP', '객차 전원'));
    h += wheels([230, 370, 1230, 1370], 28);
    h += T(800, 650, "8200호대: Bo'Bo' · AC 25kV · 유도전동기 4대 × 1,300kW = 5,200kW · 최고 150km/h (지멘스 유로스프린터 기반, 2002~ 도입)", 'tiny', 'middle');
    h += T(800, 672, '이전 8000호대는 사이리스터 위상제어 + 직류직권전동기였습니다', 'tiny dim', 'middle');
  }
  h += rail;
  return h;
};
})();

/* =========================================================
   주변압기 (MT) — 실제 구성: 유입식 외함 · 철심 · 1차/2차 권선(2조) · 부싱 · 냉각(송유펌프 MTOM · 송풍기 MTBM)
   직류구간: ADCg 직류측 → FL → 직류 링크(FC)로 바로 → 인버터 (MT · 컨버터 미사용)
   ========================================================= */
SC.mt = {
  cams: { coil: [710, 360, 900], dc: [800, 470, 1500] },
  sigx: S => JSON.stringify(S.vals.trans) + S.sys,
  build(S) {
    const f = FS(S), ac = f.ac, v = S.vals.trans, I1 = v.I2 * v.V2 / v.V1, on = f.pw;
    const A = ac ? '' : 'faded', D = ac ? 'faded' : '';
    let h = T(40, 36, "주변압기 MT · M'차 하부 · 유입식(절연유) 강제 냉각", 'ttl');
    h += `<line class="wire contact" x1="40" y1="70" x2="300" y2="70" data-v="${ac ? '전차선 AC 25,000V' : '전차선 DC 1,500V'}"/>` + T(40, 62, ac ? '전차선 AC 25kV' : '전차선 DC 1,500V', 'tiny');
    h += PANSYM(120, 110, 'Pan') + `<path class="sw" d="M120 70 V92 M120 128 V180"/>`;
    h += BOX('mcbm', 80, 180, 80, 40, 'MCB', '주차단기', 'mcb');
    h += `<path class="sw" d="M120 220 V250"/>` + PART('adcg', 'adcg', `<rect class="sbox" x="80" y="250" width="80" height="44"/>${T(120, 270, 'ADCg', 'bt sm2', 'middle')}${T(120, 286, ac ? '교류측' : '직류측', 'bs', 'middle')}`);
    // 교류 경로: MFs → CT → 1차 부싱
    h += `<g class="${A}"><path class="sw" d="M160 272 H200 M260 272 H300 M324 272 H380 V118 H520 V150"/>`;
    h += BOX('mfs', 200, 256, 60, 32, 'MFs', '주퓨즈', 'mfs') + `<circle class="smot" cx="312" cy="272" r="12"/>` + T(312, 304, 'CT1', 'tiny', 'middle') + T(312, 318, '과전류 검출', 'tiny', 'middle');
    h += `</g>`;
    // 외함
    h += PART('tank', 'mt', `<rect class="sbox" x="420" y="150" width="580" height="410" rx="6"/><line class="sw" x1="430" y1="178" x2="990" y2="178" style="stroke-dasharray:6 6;opacity:.6"/>`) + T(436, 172, '절연유 (냉각 · 절연)', 'tiny');
    h += `<rect class="sbox" x="505" y="118" width="30" height="32"/><path class="sw" d="M509 124 h22 M509 132 h22 M509 140 h22"/>` + T(545, 116, '1차 부싱 (고압 단자)', 'tiny');
    h += `<circle class="smot" cx="900" cy="140" r="9"/>` + T(914, 136, '유면계', 'tiny') + `<rect class="sbox" x="820" y="130" width="22" height="20"/>` + T(820, 124, '방압안전변', 'tiny', 'middle') + `<rect class="sbox" x="752" y="132" width="18" height="18"/>` + T(761, 124, '온도계', 'tiny', 'middle');
    // 철심 (3각 내철형) + 권선
    h += PART('core', 'mt', `<path class="blk" d="M470 210 H950 V520 H470 Z M540 260 V470 H680 V260 Z M740 260 V470 H880 V260 Z" fill-rule="evenodd"/>`, A);
    h += T(710, 250, '철심 (규소강판)', 'tiny', 'middle');
    const coil = (x, y, w, hh, n, cls) => { let s = `<rect class="coil-b ${cls}" x="${x}" y="${y}" width="${w}" height="${hh}"/>`; for (let i = 1; i < n; i++) s += `<line class="coil-l" x1="${x}" y1="${y + hh * i / n}" x2="${x + w}" y2="${y + hh * i / n}"/>`; return s; };
    h += PART('coil1', 'mt', coil(612, 266, 38, 198, 22, 'c1') + coil(770, 266, 38, 198, 22, 'c1'), A);
    h += PART('coil2', 'mt', coil(652, 270, 24, 92, 5, 'c2') + coil(744, 270, 24, 92, 5, 'c2') + coil(652, 370, 24, 92, 5, 'c3') + coil(744, 370, 24, 92, 5, 'c3'), A);
    h += T(600, 486, '1차 권선 N₁ (바깥 · 많이 감음)', 'tiny', 'end') + T(840, 486, '2차 권선 N₂ ×2조 (안쪽)', 'tiny');
    h += FL('f-flux', 'M710 230 V500 M505 235 V495 M915 235 V495', 'mech', 2, ac ? ST(on) : 'off');
    h += T(710, 540, '자속 Φ (철심 속)', 'tiny ora', 'middle');
    // 1차 접지 귀선
    h += `<g class="${A}"><path class="sw" d="M440 520 V600" data-v="1차 권선 → 접지 (차륜 → 레일)"/>${GND(440, 600)}${T(452, 600, '1차 → 접지 → 레일', 'tiny')}</g>`;
    // 2차 출력 → 컨버터 2대
    h += `<g class="${A}"><path class="sw" d="M1000 300 H1040 M1000 420 H1040"/>`;
    h += `<rect class="sbox" x="1040" y="286" width="44" height="28"/>${T(1062, 305, 'K', 'bs', 'middle')}<rect class="sbox" x="1040" y="406" width="44" height="28"/>${T(1062, 425, 'K', 'bs', 'middle')}${T(1062, 278, 'AK · CHRe', 'tiny', 'middle')}`;
    h += `<path class="sw" d="M1084 300 H1110 M1084 420 H1110"/></g>`;
    h += PART('convo', 'conv', `<rect class="sbox" x="1110" y="262" width="110" height="76"/>${T(1165, 296, '컨버터 1', 'bt sm2', 'middle')}${T(1165, 314, 'AC 840V→DC', 'bs', 'middle')}<rect class="sbox" x="1110" y="382" width="110" height="76"/>${T(1165, 416, '컨버터 2', 'bt sm2', 'middle')}${T(1165, 434, 'AC 840V→DC', 'bs', 'middle')}`, A);
    // 직류 링크 · FC · 인버터 · TM
    h += `<path class="sw" d="M1220 300 H1300 M1220 420 H1300 M1300 230 V700"/>`;
    h += PART('fc', 'ci', `<path class="sw" d="M1300 360 H1330 M1322 346 v28 M1338 346 v28 M1338 360 H1350"/>`) + T(1336, 338, 'FC', 'tiny', 'middle');
    h += T(1308, 222, ac ? '직류 링크 DC 1,800V' : '직류 링크 DC 1,500V', 'tiny b');
    h += `<path class="sw" d="M1300 250 H1380"/>` + BOX('invm', 1380, 222, 110, 56, '인버터', 'VVVF', 'ci') + `<path class="sw" d="M1490 250 H1520"/><circle class="smot" cx="1550" cy="250" r="28"/>` + T(1550, 255, 'TM', 'bt sm2', 'middle');
    // 직류 경로: ADCg 직류측 → BF → FL → 직류 링크
    h += `<g class="${D}"><path class="sw" d="M120 294 V700 H300 M420 700 H1300"/>${PART('fl', 'fl', COILH(300, 420, 700))}${T(360, 686, 'FL 필터리액터', 'tiny', 'middle')}${T(132, 680, 'ADCg 직류측', 'tiny')}</g>`;
    // 냉각 계통
    h += PART('cool', 'mt', `<rect class="sbox" x="560" y="590" width="300" height="56"/>${Array.from({ length: 14 }, (_, i) => `<line class="louver" x1="${574 + i * 20}" y1="596" x2="${574 + i * 20}" y2="640"/>`).join('')}<circle class="smot" cx="520" cy="618" r="16"/><circle class="smot" cx="900" cy="618" r="18"/><path class="sw" d="M900 604 v28 M886 618 h28"/><path class="sw" d="M480 560 V618 H504 M536 618 H560 M860 600 H960 V560"/>`);
    h += T(520, 654, 'MTOM 송유펌프', 'tiny', 'middle') + T(710, 664, '냉각기 (오일쿨러)', 'tiny', 'middle') + T(905, 652, 'MTBM 송풍기', 'tiny', 'middle');
    h += FL('f-oil', 'M960 560 V600 H860 M560 618 H536 M504 618 H480 V560', 'mech', 2, ac ? ST(on) : 'off');
    // 흐름
    h += FL('f-in', 'M120 70 V92 M120 128 V250 M160 272 H380 V118 H520 V150', 'elec', 1, ac ? ST(on) : 'off');
    h += FL('f-out', 'M1000 300 H1110 M1000 420 H1110 M1220 300 H1300 M1220 420 H1300 V250 H1380 M1490 250 H1520', 'elec', 3, ac ? ST(on) : 'off');
    h += FL('f-dcby', 'M120 70 V92 M120 128 V294 V700 H1300 V250 H1380 M1490 250 H1520', 'elec', 1, ac ? 'off' : ST(on));
    // 수치
    h += T(1060, 560, `V₁ = ${r2(v.V1, 0)} V · I₁ ≈ ${r2(I1, 1)} A`, 'tiny b') + T(1060, 580, `V₂ = ${v.V2} V · I₂ = ${v.I2} A (2차 1조)`, 'tiny b');
    h += T(1060, 610, ac ? '교류구간: Pan → MCB → ADCg 교류측 → MFs → CT1 → MT 1차' : '직류구간: Pan → MCB → ADCg 직류측 → FL → FC(직류 링크) → 인버터', ac ? 'tiny' : 'tiny yel');
    h += T(1060, 630, ac ? 'MT 2차 2조 → 컨버터 1·2 → DC 1,800V' : 'MT · 컨버터는 쉼 (흐림 표시)', ac ? 'tiny' : 'tiny yel');
    return h;
  },
};
