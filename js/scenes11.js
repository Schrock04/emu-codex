/* =========================================================
   EMU CODEX 장면 11 — 신호: ATC 주요 제원 · 기기 및 계전기 명칭
   (전기동차 구조 및 기능 7.3.1.1 · 7.3.1.2)
   ========================================================= */
(() => {
const CODES = [
  ['0', 15, '15 (정지신호)', '0Hz'], ['3.2', 25, '25 (구내 운전)', '3.2Hz'], ['5.0', 25, '25 (본선 운전)', '5.0Hz'],
  ['6.6', 40, '40', '6.6Hz'], ['8.6', 60, '60', '8.6Hz'], ['10.8', 70, '70', '10.8Hz'], ['13.6', 80, '80', '13.6Hz'],
  ['20.4', 100, '100', '20.4Hz'], ['16.8', null, 'YCR', '16.8Hz'],
];
Object.assign(window.OVCTL, {
  atcv: { scene: 'atcspec', label: '보기', def: 'spec', opts: [['spec', '주요 제원 · 코드'], ['trk', '궤도회로 주파수'], ['name', '기기 · 계전기 명칭']] },
  atcc: { scene: 'atcspec', label: '지시속도 코드', def: '6.6', opts: CODES.map(c => [c[0], c[0] === '0' ? '0Hz (15)' : c[3] + (c[1] ? ' (' + c[1] + (c[0] === '3.2' ? ' 구내' : '') + ')' : ' (YCR)')]) },
});
const V = (S, k) => S[k] || OVCTL[k].def;
const C = { y: '#ffcf5a', g: '#5fd38d', r: '#ff4d4d', b: '#7cc8ff', o: '#ffa64d', w: '#e9eef3', d: '#5b636b', s: '#8a939b', k: '#2a2e33' };
const R = (x, y, w, h, c, f = 'none', ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${f};stroke:${c};stroke-width:1.4${ex}"/>`;
const L = (x1, y1, x2, y2, c, w = 1.4, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${c};stroke-width:${w}${ex}"/>`;
const TX = (x, y, s, cls = 'tiny', a = 'start', col) => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${a}"${col ? ` style="fill:${col}"` : ''}>${s}</text>`;

// 차내 신호기 (ADU): 지시속도 등 하나만 켬
const ADUV = [15, 25, 40, 60, 70, 80, 100];
function adu(cx, cy, r, vp, yard) {
  const ang = v => (215 - (v / 110) * 250) * Math.PI / 180;
  const pt = (v, rr) => [+(cx + rr * Math.cos(ang(v))).toFixed(1), +(cy - rr * Math.sin(ang(v))).toFixed(1)];
  let h = R(cx - r - 22, cy - r - 22, 2 * r + 44, 2 * r + 44, C.d, '#121518', ';rx:12');
  const [ax, ay] = pt(0, r * 0.74), [bx, by] = pt(110, r * 0.74);
  h += `<path d="M${ax} ${ay} A${r * 0.74} ${r * 0.74} 0 1 1 ${bx} ${by}" style="fill:none;stroke:#2a2f35;stroke-width:${r * 0.09}"/>`;
  ADUV.forEach(v => {
    const [x, y] = pt(v, r), lit = v === vp;
    h += `<circle cx="${x}" cy="${y}" r="${(r * 0.15).toFixed(1)}" style="fill:${lit ? (v === 15 ? C.r : C.y) : '#1b1f23'};stroke:${lit ? '#fff' : C.s};stroke-width:1.4"/>`;
    h += `<text x="${x}" y="${y + 4}" text-anchor="middle" style="font:600 ${Math.round(r * 0.13)}px sans-serif;fill:${lit ? '#0b0d0f' : '#c9d1d9'}">${v}</text>`;
  });
  h += `<text x="${cx}" y="${cy + r * 0.05}" text-anchor="middle" style="font:700 ${Math.round(r * 0.3)}px monospace;fill:${vp ? (vp === 15 ? C.r : C.y) : C.s}">${vp || '—'}</text>`;
  h += `<text x="${cx}" y="${cy + r * 0.25}" text-anchor="middle" style="font:${Math.round(r * 0.12)}px sans-serif;fill:${C.s}">지시속도 km/h</text>`;
  h += R(cx - r * 0.3, cy + r * 0.55, r * 0.6, r * 0.17, '#5b5530', yard ? C.y : '#2a2614') + `<text x="${cx}" y="${cy + r * 0.68}" text-anchor="middle" style="font:700 ${Math.round(r * 0.12)}px sans-serif;fill:#0b0d0f">YARD</text>`;
  return h;
}

// 990Hz 반송파를 코드 주파수로 켰다 껐다 (1초 구간)
function pulses(x0, y0, w, f) {
  let h = R(x0 - 10, y0 - 70, w + 20, 130, C.k, 'rgba(0,0,0,.5)');
  h += TX(x0, y0 - 48, f > 0 ? `990Hz를 1초에 <tspan style="fill:${C.y}">${f}번</tspan> 켰다 껐다 (코드化) → 레일 → Pick Up Coil` : '코드 없음 (0Hz) → 990Hz가 오지 않음 = 정지 신호', 'lbl');
  const yb = y0 + 22, hi = 26;
  if (!(f > 0)) { h += L(x0, yb, x0 + w, yb, C.s, 2); }
  else {
    const per = w / f; let d = `M${x0} ${yb}`;
    for (let i = 0; i < f; i++) {
      const a = x0 + i * per, b = Math.min(x0 + w, a + per / 2);
      d += ` L${a.toFixed(1)} ${yb}`;
      // 켜진 반주기: 촘촘한 990Hz 파형 (그림용으로 성기게)
      const n = Math.max(3, Math.round((b - a) / 3.2));
      for (let j = 0; j <= n; j++) { const x = a + (b - a) * j / n; d += ` L${x.toFixed(1)} ${(yb - (j % 2 ? hi : 0)).toFixed(1)}`; }
      d += ` L${b.toFixed(1)} ${yb}`;
    }
    d += ` L${x0 + w} ${yb}`;
    h += `<path d="${d}" style="fill:none;stroke:${C.y};stroke-width:1.2"/>`;
  }
  h += L(x0, yb + 14, x0 + w, yb + 14, C.d, 1) + L(x0, yb + 9, x0, yb + 19, C.d, 1) + L(x0 + w, yb + 9, x0 + w, yb + 19, C.d, 1);
  h += TX(x0 + w / 2, yb + 30, '1초', 'tiny', 'middle', C.s);
  h += `<line x1="${x0}" y1="${y0 - 34}" x2="${x0}" y2="${yb + 4}" style="stroke:${C.g};stroke-width:2;animation:atcph 1s linear infinite"/>`;
  return h;
}

SC.atcspec = {
  cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'atcv') + V(S, 'atcc'),
  build(S) {
    const v = V(S, 'atcv'), code = V(S, 'atcc');
    let h = `<style>@keyframes atcph{from{transform:translateX(0)}to{transform:translateX(900px)}}</style>`;
    if (v === 'spec') {
      h += TX(40, 40, 'ATC 주요 제원 (7.3.1.1) — 지시속도(Vp)는 레일 코드로, 실제속도(Vt)는 속도발전기로', 'ttl');
      // 왼쪽: 제원 카드
      const spec = [
        ['(1) 입력 전원', 'DC 100V', '자체 사용 전원: DC 32V · DC 15V'],
        ['(2) 지시속도 수신 주파수', '990Hz (Code化)', 'Pick Up Coil이 레일에서 받음'],
        ['(3) 실제속도 검지 주파수', '1km/h당 48Hz', '차축 속도발전기 출력'],
        ['(4) 감속도 확인', '2.4km/h/sec', ''],
      ];
      spec.forEach(([a, b, c], i) => {
        const y = 70 + i * 92;
        h += R(40, y, 500, 80, C.k, 'rgba(0,0,0,.55)') + TX(56, y + 26, a, 'tiny', 'start', C.s) + TX(56, y + 56, b, 'lbl b', 'start', C.y) + (c ? TX(524, y + 56, c, 'tiny', 'end', C.s) : '');
      });
      // 실제속도 → 주파수 예
      h += R(40, 446, 500, 128, C.k, 'rgba(0,0,0,.55)') + TX(56, 472, '실제속도 검지 예 (48Hz × 속도)', 'tiny', 'start', C.s);
      [[25, 1200], [40, 1920], [60, 2880], [80, 3840], [100, 4800]].forEach(([k, hz], i) => {
        const x = 70 + i * 94; h += TX(x + 20, 506, k + 'km/h', 'tiny', 'middle', C.w) + TX(x + 20, 530, '↓', 'tiny', 'middle', C.s) + TX(x + 20, 556, hz.toLocaleString() + 'Hz', 'tiny', 'middle', C.g);
      });
      // 가운데: 코드 표
      const x0 = 580, y0 = 70, rh = 40;
      h += R(x0, y0, 560, rh, C.d, 'rgba(124,200,255,.12)') + TX(x0 + 55, y0 + 26, '구분', 'tiny', 'middle', C.w) + TX(x0 + 240, y0 + 26, '지시속도 (km/h)', 'tiny', 'middle', C.w) + TX(x0 + 440, y0 + 26, '지시속도 코드 주파수', 'tiny', 'middle', C.w);
      h += R(x0, y0 + rh, 110, rh * CODES.length, C.k, 'rgba(0,0,0,.45)') + TX(x0 + 55, y0 + rh * 5 - 2, '차내', 'lbl', 'middle', C.s) + TX(x0 + 55, y0 + rh * 5 + 24, '신호', 'lbl', 'middle', C.s);
      CODES.forEach(([k, sp, lab, hz], i) => {
        const y = y0 + rh * (i + 1), sel = k === code;
        h += R(x0 + 110, y, 450, rh, sel ? C.y : C.k, sel ? 'rgba(255,207,90,.14)' : 'rgba(0,0,0,.45)');
        h += TX(x0 + 240, y + 26, lab, sel ? 'lbl b' : 'lbl', 'middle', sel ? C.y : C.w) + TX(x0 + 440, y + 26, hz, sel ? 'lbl b' : 'lbl', 'middle', sel ? C.y : C.w);
      });
      h += TX(x0, y0 + rh * 10 + 24, '아래 \u2018지시속도 코드\u2019 버튼으로 골라 보세요', 'tiny', 'start', C.s);
      // 오른쪽: ADU
      const c = CODES.find(x => x[0] === code) || CODES[3];
      h += TX(1210, 84, '차내 신호기 (ADU)', 'tiny', 'start', C.s) + adu(1380, 250, 115, c[1], code === '3.2');
      h += TX(1380, 440, c[1] ? `코드 ${c[3]} → ${c[1]}km/h 현시` : 'YCR 코드 (16.8Hz)', 'lbl', 'middle', C.y);
      if (code === '3.2') h += TX(1380, 466, '구내 운전 → YARD등', 'tiny', 'middle', C.s);
      if (code === '16.8') h += TX(1380, 466, '교재 표에 \u2018YCR\u2019로만 나옴', 'tiny', 'middle', C.s);
      h += pulses(600, 640, 900, +code);
    } else if (v === 'trk') {
      h += TX(40, 40, '궤도회로 주파수 (7.3.1.1 (6)) — AF 궤도회로 F1 · F2 · F3 · F4', 'ttl');
      const F = [['F1', 1590, C.b], ['F2', 2670, C.g], ['F3', 3870, C.o], ['F4', 5190, '#b08cff']];
      F.forEach(([n, hz, col], i) => {
        const x = 120 + i * 350;
        h += R(x, 90, 300, 130, col, 'rgba(0,0,0,.55)') + `<text x="${x + 150}" y="150" text-anchor="middle" style="font:700 34px monospace;fill:${col}">${n}</text>` + TX(x + 150, 190, hz.toLocaleString() + 'Hz', 'lbl b', 'middle', C.w);
      });
      // 선로 그림 (그림 7-40처럼 F4 · F1 · F2 이어짐)
      const yR = 380, secs = [['F4', '#b08cff'], ['F1', C.b], ['F2', C.g], ['F3', C.o]], sw = 330, x0 = 140;
      h += L(x0 - 40, yR, x0 + sw * 4 + 40, yR, C.s, 3) + L(x0 - 40, yR + 60, x0 + sw * 4 + 40, yR + 60, C.s, 3);
      secs.forEach(([n, col], i) => {
        const x = x0 + i * sw;
        h += `<rect x="${x + 6}" y="${yR + 8}" width="${sw - 12}" height="44" style="fill:${col};opacity:.12"/>` + TX(x + sw / 2, yR + 36, n + ' 구간', 'lbl', 'middle', col);
        if (i) h += L(x, yR - 14, x, yR + 74, C.w, 1.4, ';stroke-dasharray:4 3') + TX(x, yR + 96, '경계', 'tiny', 'middle', C.s);
      });
      h += R(100, 540, 1400, 120, C.k, 'rgba(0,0,0,.6)');
      h += TX(120, 574, '레일은 궤도회로(구간)로 나뉘고, 구간마다 위 주파수 중 하나를 써요. 그림 7-40처럼 이어진 구간은 F4 · F1 · F2 … 로 서로 다른 주파수예요.', 'tiny');
      h += TX(120, 604, '이 주파수 신호에 지시속도 코드(990Hz를 1초에 몇 번 켰다 껐다 하는지)가 실려 열차의 Pick Up Coil로 들어가요.', 'tiny');
      h += TX(120, 634, '※ 구간 경계 · 주파수 배치 그림은 설명용 (교재 표는 주파수 값만)', 'tiny', 'start', C.s);
    } else {
      h += TX(40, 40, 'ATC 기기 및 계전기 명칭 (7.3.1.2)', 'ttl');
      const rows = [
        ['ADU', 'Aspect Display Unit', '차내 신호기', '그림 7-36 · 7-40 · 7-41 · 7-42'],
        ['ACK', 'Brake Acknowledge Relay', '제동 확인 계전기', '그림 7-40 · 7-42'],
        ['ATC', 'Automatic Train Control', '열차 자동제어장치', ''],
        ['ATCN', 'N.F.B For ATC', 'ATC 회로 차단기', '그림 7-41'],
        ['ATCPSN', 'N.F.B for ATC Power Supply', 'ATC 전원 공급 회로 차단기', '그림 7-41'],
        ['ATCEBR', 'ATC Emergency Brake Relay', 'ATC 비상제동 계전기', 'ATS 회로도 그림 7-28'],
        ['BA', 'Brake Assurance Relay', '제동 보증 계전기', ''],
        ['SC', 'Speed Command Relay', '지시속도 계전기', ''],
        ['SS', 'Stop and Proceed Relay', '정지 후 진행 계전기', ''],
        ['US', 'Under Speed Relay', '저속도 계전기', '그림 7-40 · 7-42'],
        ['VZ', 'Zero Velocity Relay', '정지 검지 계전기', ''],
      ];
      const x = [60, 260, 760, 1160], y0 = 64, rh = 52;
      h += R(40, y0, 1520, rh, C.d, 'rgba(124,200,255,.12)');
      ['표기', 'DESCRIPTION', '용어', '이 사이트에서 나오는 그림'].forEach((t, i) => { h += TX(x[i], y0 + 33, t, 'lbl b', 'start', C.w); });
      rows.forEach((r, i) => {
        const y = y0 + rh * (i + 1);
        h += R(40, y, 1520, rh, C.k, i % 2 ? 'rgba(255,255,255,.02)' : 'rgba(0,0,0,.5)');
        h += TX(x[0], y + 33, r[0], 'lbl b', 'start', C.y) + TX(x[1], y + 33, r[1], 'lbl', 'start', C.w) + TX(x[2], y + 33, r[2], 'lbl', 'start', C.w) + TX(x[3], y + 33, r[3] || '—', 'tiny', 'start', r[3] ? C.g : C.d);
      });
      h += TX(40, y0 + rh * 12 + 28, '※ ADU의 DESCRIPTION은 교재에 \u2018Aspect Disply Unit\u2019로 오타가 있어 Display로 적었어요.', 'tiny', 'start', C.s);
    }
    return h;
  },
};

const t = { id: 'atcspec', tab: 'sig', ic: 'ATC', name: 'ATC 주요 제원 · 명칭 (7.3.1)', scene: 'atcspec', ctl: ['ov_atcv', 'ov_atcc'], pins: [], no3d: true,
  steps: [
    { set: { atcv: 'spec', atcc: '6.6' }, cap: 'ATC <b>입력 전원 DC 100V</b> (안에서 DC 32V · DC 15V로 만들어 씀). 지시속도는 <b>990Hz</b>를 코드화해서 레일로 보내요.', focus: [] },
    { set: { atcv: 'spec', atcc: '0' }, cap: '코드 <b>0Hz</b> = 990Hz가 오지 않음 → <b>15 (정지신호)</b>.', focus: [] },
    { set: { atcv: 'spec', atcc: '3.2' }, cap: '<b>3.2Hz → 25 (구내 운전)</b>, <b>5.0Hz → 25 (본선 운전)</b>.', focus: [] },
    { set: { atcv: 'spec', atcc: '8.6' }, cap: '<b>6.6Hz → 40</b>, <b>8.6Hz → 60</b>, <b>10.8Hz → 70</b>, <b>13.6Hz → 80</b>, <b>20.4Hz → 100</b>, <b>YCR 16.8Hz</b>. 실제속도는 <b>1km/h당 48Hz</b>, 감속도 확인 <b>2.4km/h/sec</b>.', focus: [] },
    { set: { atcv: 'trk' }, cap: '궤도회로 주파수: <b>F1 1590 · F2 2670 · F3 3870 · F4 5190Hz</b>.', focus: [] },
    { set: { atcv: 'name' }, cap: 'ATC 기기 및 계전기 명칭: <b>ADU · ACK · ATC · ATCN · ATCPSN · ATCEBR · BA · SC · SS · US · VZ</b>.', focus: [] },
  ] };

/* ---------- ATC를 ATS 회로도처럼 한 토픽으로 묶기 ---------- */
const FIGS = [['spec', '제원 · 명칭 (7.3.1)', 'atcspec'], ['a36', 'Pick Up Coil (그림 7-36)', 'cka36'], ['a40', '운전 조건 (그림 7-40)', 'cka40'], ['a41', '전원 공급 (그림 7-41)', 'cka41'], ['a42', 'US 여자회로 (그림 7-42)', 'cka42'], ['a45', 'ATCEBR (그림 7-45)', 'cka45'], ['a47', 'YARD2 (그림 7-47)', 'cka47'], ['a48', 'SC (그림 7-48)', 'cka48'], ['a49', 'SS (그림 7-49)', 'cka49'], ['a54', '경보음 (그림 7-54)', 'cka54'], ['a57', 'YCR (그림 7-57)', 'cka57'], ['a60', 'ATCCOS (그림 7-60)', 'cka60']];
const subOf = S => (FIGS.find(f => f[0] === (S.atcfig || 'spec')) || FIGS[0])[2];
OVCTL.atcfig = { scene: 'atc', label: '그림', def: 'spec', rebuild: true, opts: FIGS.map(f => [f[0], f[1]]) };
['atcv', 'atcc', 'cka36', 'cka40', 'cka41', 'cka42', 'cka45', 'cka47', 'cka48', 'cka49', 'cka54', 'cka57', 'cka60'].forEach(k => { if (OVCTL[k]) OVCTL[k].scene = 'atc'; });
SC.atc = { cams: { full: [800, 380, 1600] }, sigx: S => subOf(S) + '|' + SC[subOf(S)].sigx(S), build: S => SC[subOf(S)].build(S) };
const old = [t, ...['cka36', 'cka40', 'cka41', 'cka42', 'cka45', 'cka47', 'cka48', 'cka49', 'cka54', 'cka57', 'cka60'].map(id => TOPICS.find(x => x.id === id))].filter(Boolean);
const steps = [];
old.forEach((o, n) => o.steps.forEach(st => {
  const set = { atcfig: FIGS[n][0] };
  if (st.set) Object.defineProperties(set, Object.getOwnPropertyDescriptors(st.set));
  steps.push(Object.assign({}, st, { set, cap: (st === o.steps[0] ? '<b>[' + FIGS[n][1] + ']</b> ' : '') + st.cap }));
}));
for (let i = TOPICS.length - 1; i >= 0; i--) if (['cka36', 'cka40', 'cka41', 'cka42', 'cka45', 'cka47', 'cka48', 'cka49', 'cka54', 'cka57', 'cka60', 'atcspec'].includes(TOPICS[i].id)) TOPICS.splice(i, 1);
const atc = { id: 'atc', tab: 'sig', ic: 'ATC', name: 'ATC 장치 (제원 · 그림 7-36 ~ 7-60)', scene: 'atc', pins: [], no3d: true,
  get ctl() { const S = window.__S || {}; return (S.atcfig || 'spec') === 'spec' ? ['ov_atcfig', 'ov_atcv', 'ov_atcc'] : ['ov_atcfig', 'ov_' + subOf(S), 'ov_ckspd', 'ov_ckrst']; },
  steps };
const j = TOPICS.findIndex(x => x.id === 'atsfig');
TOPICS.splice(j >= 0 ? j + 1 : TOPICS.length, 0, atc);
// 그림 7-46 ATC 회로도는 따로 (ATC 장치 다음)
{ const k = TOPICS.findIndex(x => x.id === 'cka46'); if (k >= 0) { const a = TOPICS.splice(k, 1)[0]; TOPICS.splice(TOPICS.findIndex(x => x.id === 'atc') + 1, 0, a); } }
{ const k = TOPICS.findIndex(x => x.id === 'cka46w'); if (k >= 0) { const a = TOPICS.splice(k, 1)[0]; TOPICS.splice(TOPICS.findIndex(x => x.id === 'cka46') + 1, 0, a); } }
})();
