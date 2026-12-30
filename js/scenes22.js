/* =========================================================
   EMU CODEX 장면 22 — 3장 3.3.1 · 3.3.2 견인 장치의 제어기기
   · cc332  : 개요 · 주간제어기(그림 3-32 · 3-33 · 3-34) · 제동제어기(그림 3-35 · 3-36)
   · tcu332 : 견인제어장치 TCU — 주요 기능 4가지 · 입출력 신호(그림 3-37 · 표 3-5)
   사용자 요청 2026-12-30. 글씨 클래스는 scenes21.js의 q1 · q2 · q3 · qm · qs.
   ========================================================= */
(() => {
const INK = '#c9d0d6', LINE = '#7d868e', YEL = '#ffcf5a', RED = '#ff5a5a', GRN = '#5fd38d', BLU = '#5ad1ff', ORG = '#ff8a5a', PUR = '#b08cff';
const V = (S, k) => S[k] || OVCTL[k].def;
const f0 = x => Math.round(+x), f1 = x => (+x).toFixed(1);
const T = (x, y, s, c = 'q2', a = 'start', fill) => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}"${fill ? ` style="fill:${fill}"` : ''}>${s}</text>`;
const P = (d, on, c = YEL, w = 2.4) => `<path d="${d}" fill="none" stroke="${on ? c : LINE}" stroke-width="${on ? w : 1.6}"${on ? ' class="qlv"' : ''}/>`;
const BOX = (x, y, w, h, t, on, c = YEL, sub) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on ? 'rgba(255,207,90,0.10)' : '#0d1114'}" stroke="${on ? c : INK}" stroke-width="1.7"/>` + T(x + w / 2, y + h / 2 + (sub ? -4 : 5), t, 'q3', 'middle', on ? c : '#d8dde2') + (sub ? T(x + w / 2, y + h / 2 + 14, sub, 'qs', 'middle', on ? c : null) : '');
const HT = (x, y, w, hh, html, fs = 14.5) => `<foreignObject x="${x}" y="${y}" width="${w}" height="${hh}"><div xmlns="http://www.w3.org/1999/xhtml" style="font:${fs}px var(--kr);line-height:1.55;color:#d8dde2">${html}</div></foreignObject>`;
const $ = id => document.getElementById(id);

/* =========================================================
   cc332 — 주간제어기 · 제동제어기
   ========================================================= */
const BH = ['완해', '1', '2', '3', '4', '5', '6', '7', '비상', '취거'];
Object.assign(window.OVCTL, {
  ccv: { label: '보기', def: 'mc', rebuild: true, opts: [['ov', '① 개요 (3.3.1 · 3.3.2)'], ['mc', '② 주간제어기 (3.3.2.1)'], ['bc', '③ 제동제어기 (3.3.2.2)']] },
  ccmc: { label: '전후진 핸들', def: 'n', opts: [['f', '전진'], ['n', '중립'], ['r', '후진'], ['off', '차단']], live: v => { const me = SC.cc; if (me.nt > 0 && v !== me.mc) { me.msg = ['동력핸들이 0일 때만 운전 방향을 바꿀 수 있어요', RED, me.t]; return true; } me.mc = v; return true; } },
  ccnt: { label: '동력핸들', def: '0', opts: [['0', '0'], ['1', '1단'], ['2', '2단'], ['3', '3단'], ['4', '4단']], live: v => { const me = SC.cc; if (+v > 0 && !(me.mc === 'f' || me.mc === 'r')) { me.msg = ['전후진 핸들이 전진 · 후진일 때만 1~4단을 쓸 수 있어요', RED, me.t]; return true; } me.nt = +v; return true; } },
  ccdsd: { label: 'DSD', def: 'on', opts: [['on', '누르고 있음'], ['off', '손을 뗌']], live: v => { SC.cc.dsd = v === 'on'; SC.cc.dsdT = 0; return true; } },
  ccbh: { label: '제동핸들', def: '0', opts: BH.map((b, i) => [String(i), b]), live: v => { SC.cc.bh = +v; return true; } },
  ccld: { label: '하중', def: 'e', opts: [['e', '빈 차'], ['f', '만차']], live: v => { SC.cc.ld = v; return true; } },
  ccsp: { label: '속도', def: 'hi', opts: [['hi', '고속 (전기제동 충분)'], ['lo', '저속 (전기제동 약함)']], live: v => { SC.cc.sp = v; return true; } },
});
function ccInit(S) { const me = SC.cc; Object.assign(me, { t: 0, mc: V(S, 'ccmc'), nt: +V(S, 'ccnt'), dsd: V(S, 'ccdsd') === 'on', dsdT: 0, bh: +V(S, 'ccbh'), ld: V(S, 'ccld'), sp: V(S, 'ccsp'), msg: null, eb: false }); }
function renderCC(S, me, dt) {
  const v = V(S, 'ccv'); let h = '';
  if (v === 'ov') {
    h += T(20, 30, '3.3.1 개요 · 3.3.2 견인 장치의 제어기기', 'q1', 'start', '#e8ecef');
    h += BOX(80, 120, 260, 70, '운전실 제어대', true, BLU) + BOX(80, 240, 260, 60, '주간제어기', true, YEL, '전 · 후진 핸들 · 동력핸들 · DSD') + BOX(80, 330, 260, 60, '제동제어기', true, YEL, '제동핸들') + BOX(80, 420, 260, 110, '', true, PUR);
    h += T(210, 446, '보호 장치 작동 시', 'q3', 'middle', PUR) + T(210, 472, 'RS 리셋스위치 — 시스템 복구', 'qs', 'middle') + T(210, 494, 'VCOS 차량차단스위치 — 고장 차 개방', 'qs', 'middle') + T(210, 516, 'VRS 차량차단복귀스위치 — 개방 복귀', 'qs', 'middle');
    const k = (me.t * 0.6) % 1;
    h += P('M340 270H620', true) + P('M340 360H620', true) + P('M340 475H620', true, PUR);
    h += BOX(620, 230, 300, 280, '', true, GRN) + T(770, 262, 'TCU (Traction Control Unit)', 'q2', 'middle', GRN) + T(770, 286, '주 변환장치에 내장 · 마이크로프로세서', 'qs', 'middle');
    ['운전 방향 선택', '동력 운전 / 전기제동 결정', '유도전동기 제어', '견인 장치 보호'].forEach((s, i) => { h += T(650, 330 + i * 40, `${i + 1}. ${s}`, 'q2', 'start', Math.floor(k * 4) === i ? YEL : null); });
    h += P('M920 370H1040', true, GRN) + BOX(1040, 330, 170, 80, '주 변환장치', true, GRN, '컨버터 · 인버터') + P('M1210 370H1290', true, GRN) + `<circle cx="1330" cy="370" r="38" fill="#0d1114" stroke="${GRN}" stroke-width="2"/>` + T(1330, 375, 'IM', 'qm', 'middle', GRN);
    h += HT(400, 560, 1150, 160, '<b style="color:#ffcf5a">운전 준비의 완료</b> = 전차선에 전원 급전 → <b>팬터그래프 상승 · MCB 투입</b>으로 전차선 전원을 받아들인 다음 <b>SIV 기동</b> → 압축공기 압력과 각 기기가 정상이라 운전 제어가 가능한 상태. 이때 TCU는 주간제어기 · 제동제어기의 신호를 받아 차량 상태 · 주변 여건을 고려해 마이크로프로세서로 연산한 신호로 주 변환장치를 제어해요.');
  } else if (v === 'mc') {
    // DSD
    const run = (me.mc === 'f' || me.mc === 'r');
    if (!me.dsd && run) { me.dsdT += dt; if (me.dsdT > 5 && !me.eb) { me.eb = true; me.msg = ['약 5초 → 전 차량 자동 비상제동!', RED, me.t]; } } else { me.dsdT = 0; if (me.dsd) me.eb = false; }
    h += T(20, 30, '3.3.2.1 주간제어기 — 그림 3-32 · 3-33', 'q1', 'start', '#e8ecef');
    // 주간제어기 (그림 3-32를 위치 슬롯으로 단순화)
    h += `<rect x="40" y="100" width="440" height="430" rx="14" fill="#11161b" stroke="${INK}" stroke-width="2"/>` + T(260, 552, '주간제어기 (그림 3-32, 위치만 단순화)', 'q3', 'middle');
    const MPOS = [['f', '전진'], ['n', '중립'], ['off', '차단'], ['r', '후진']];
    h += T(70, 140, '전 · 후진 핸들', 'q2', 'start', '#e8ecef') + `<rect x="70" y="156" width="380" height="40" rx="20" fill="#0a0d10" stroke="${LINE}"/>`;
    MPOS.forEach(([k2, l], i) => { const x = 118 + i * 95, sel = me.mc === k2; h += (sel ? `<circle cx="${x}" cy="176" r="17" fill="#aab3ba"/>` : `<circle cx="${x}" cy="176" r="4" fill="${LINE}"/>`) + T(x, 220, l, 'q3', 'middle', sel ? YEL : null); });
    h += T(70, 270, '동력핸들 (0 ~ 4단)', 'q2', 'start', '#e8ecef') + `<rect x="200" y="290" width="44" height="220" rx="22" fill="#0a0d10" stroke="${LINE}"/>`;
    for (let i = 0; i <= 4; i++) { const y = 310 + i * 45, sel = me.nt === i; h += T(270, y + 5, i ? i + '단' : '0 (OFF)', 'q3', 'start', sel ? YEL : null) + (sel ? `<circle cx="222" cy="${y}" r="19" fill="${me.dsd ? '#2d6a4f' : '#7a2e2e'}" stroke="${me.dsd ? GRN : RED}" stroke-width="3"/>` : `<circle cx="222" cy="${y}" r="4" fill="${LINE}"/>`); }
    h += T(90, 320, '기관사안전장치', 'qs', 'start') + T(90, 338, '누름부 (DSD)', 'qs', 'start') + T(90, 360, me.dsd ? '누르고 있음' : '손을 뗌!', 'q3', 'start', me.dsd ? GRN : RED);
    h += `<rect x="360" y="440" width="70" height="22" rx="4" fill="#3a2e10" stroke="${YEL}"/>` + T(395, 456, 'MC 키', 'qs', 'middle', YEL) + T(395, 482, '오른쪽 90°', 'qs', 'middle');
    // 그림 3-33 신호 흐름
    const on4 = run, onP = run && me.nt > 0, X = 560;
    h += BOX(X, 110, 170, 54, '동력제어기', onP, YEL, '(동력핸들)') + BOX(X, 420, 170, 54, '전후진제어기', on4, YEL, '(전후진 핸들)');
    h += P(`M${X + 85} 110V80H1180V230`, onP) + T(X + 300, 72, `동력신호 (11선)${onP ? ' — 가압' : ''}`, 'qs', 'middle', onP ? YEL : null);
    h += P(`M${X + 170} 137H790`, onP) + BOX(790, 115, 130, 44, '전위차계', onP, YEL, '(Potentio Meter)') + P('M920 137H960', onP) + BOX(960, 115, 120, 44, '인코더', onP, YEL, '(펄스폭 변조)') + P('M1080 137H1130V230', onP) + T(1140, 190, '증폭 (34, 35선)', 'qs', 'start', onP ? YEL : null);
    h += P(`M${X + 170} 447H1100`, on4) + T(900, 440, `전후진제어 (운전방향 결정)${on4 ? ' — ' + (me.mc === 'f' ? '4선' : '5선') : ''}`, 'qs', 'middle', on4 ? YEL : null);
    h += BOX(1100, 230, 200, 260, '', true, GRN) + T(1200, 262, '주변환장치', 'q2', 'middle', GRN) + T(1200, 284, '(견인제어장치)', 'qs', 'middle', GRN);
    h += BOX(790, 300, 140, 48, '공기스프링', true, BLU) + P('M930 324H1100', true, BLU) + T(1015, 316, '응하중신호', 'qs', 'middle', BLU);
    h += P('M1300 360H1380', onP && !me.eb, GRN) + T(1340, 350, '유도전동기 제어', 'qs', 'middle') + `<circle cx="1430" cy="360" r="40" fill="#0d1114" stroke="${onP && !me.eb ? GRN : INK}" stroke-width="2"/>` + T(1430, 365, '유도전동기', 'qs', 'middle') + P('M1430 400V520H1200V490', true, BLU) + T(1320, 538, '속도검출', 'qs', 'middle', BLU);
    // PWM 모양
    const duty = me.nt / 4 * 0.8 + 0.1; let d = 'M960 200'; for (let i = 0; i < 4; i++) { const x0 = 960 + i * 30; d += `H${x0}V${onP ? 180 : 200}H${x0 + 30 * (onP ? duty : 0)}V200`; } h += `<path d="${d}H1080" fill="none" stroke="${onP ? YEL : LINE}" stroke-width="1.6"/>` + T(1020, 220, onP ? `PWM 폭 ↑ (${me.nt}단)` : 'PWM 없음', 'qs', 'middle', onP ? YEL : null);
    // 설명
    h += HT(500, 560, 560, 190, `<b style="color:#ffcf5a">(1) 전 · 후진 제어부</b>: 전진 · 후진 · 중립 · 차단 4위치. 운전 방향 결정, 견인제어 전원(1선 → 2선) 개폐, ATC에도 전원. <b style="color:#ffcf5a">(2) 동력 제어부</b>: 0~4단. 전진/후진(4/5선 가압) 뒤 1~4단 → <b>11선</b> + 핸들 위치에 맞는 신호 → <b>전위차계</b>(가변저항기) → 직류 신호 → <b>인코더</b>가 PWM으로 바꿔 증폭 → <b>34 · 35선</b> → TCU가 응하중 신호와 연산해 동력 크기 결정. <b style="color:#ffcf5a">(3) DSD</b>(기관사안전장치): 주행 중 동력핸들을 늘 적당히 눌러야 함, 작동하면 경고 방송 + <b>약 5초 후 비상제동</b>. <b style="color:#ffcf5a">(4) 취급</b>: MC 키를 꽂고 오른쪽 90° → 방향 바꿈 가능, 1~4단은 전진 · 후진에서만, 방향은 동력핸들 0에서만.`, 13.5);
    if (!me.dsd && run && !me.eb) h += T(260, 590, `경고 방송 중… ${f1(Math.max(0, 5 - me.dsdT))}초 뒤 비상제동`, 'q2', 'middle', RED);
    if (me.eb) h += T(260, 590, '전 차량 비상제동 체결 (DSD 작동)', 'q2', 'middle', RED);
  } else {
    h += T(20, 30, '3.3.2.2 제동제어기 (Brake Controller) — 그림 3-35 · 3-36', 'q1', 'start', '#e8ecef');
    const b = me.bh, srv = b >= 1 && b <= 7, emg = b === 8;
    // 제동핸들 (10위치 원호)
    const cx = 230, cy = 420, R = 150;
    BH.forEach((l, i) => { const a = (-150 + i * 13.3) * Math.PI / 180; h += `<path d="M${cx + (R - 12) * Math.cos(a)} ${cy + (R - 12) * Math.sin(a)}L${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)}" stroke="${i === b ? YEL : LINE}" stroke-width="2"/>` + T(cx + (R + 18) * Math.cos(a), cy + 4 + (R + 18) * Math.sin(a), l, 'qs', 'middle', i === b ? (i === 8 ? RED : YEL) : null); });
    const a = (-150 + b * 13.3) * Math.PI / 180;
    h += `<circle cx="${cx}" cy="${cy}" r="34" fill="#11161b" stroke="${INK}" stroke-width="2"/><path d="M${cx} ${cy}L${cx + (R - 20) * Math.cos(a)} ${cy + (R - 20) * Math.sin(a)}" stroke="#aab3ba" stroke-width="12" stroke-linecap="round"/>` + T(cx, cy + 70, '제동핸들 (그림 3-35)', 'q3', 'middle') + T(cx, cy + 92, '완해 · 상용 1~7 · 비상 · 핸들취거 = 10위치', 'qs', 'middle');
    // 그림 3-36 흐름
    const ld = me.ld === 'f' ? 1 : 0.6, need = srv ? (b / 7) * ld : emg ? 1 : 0, elCap = me.sp === 'hi' ? 1.2 : 0.3;
    const el = srv ? Math.min(need * 1.0, elCap * ld) : 0, air = Math.max(0, need - el);
    const X = 520;
    h += BOX(X, 120, 160, 54, '제동제어기', srv || emg, YEL, '(제동핸들)');
    h += P(`M${X + 80} 120V90H1180V250`, srv) + T(900, 82, `전기제동 신호 (10선)${srv ? '' : emg ? ' — 비상 땐 안 감' : ''}`, 'qs', 'middle', srv ? YEL : null);
    h += P(`M${X + 160} 147H780V260`, srv || emg) + T(790, 190, '상용제동제어신호 (27, 28, 29선)', 'qs', 'start', srv ? YEL : null);
    h += BOX(700, 260, 170, 80, '제동제어장치', true, BLU, '(EOD)') + BOX(520, 380, 140, 48, '공기스프링', true, BLU) + P('M660 404H700V340', true, BLU) + T(668, 396, '응하중신호', 'qs', 'start', BLU);
    h += P('M870 280H1100', srv) + T(985, 272, '제동패턴 (BP)', 'qs', 'middle', srv ? YEL : null);
    h += P('M1100 320H870', srv && el > 0, GRN) + T(985, 336, 'FEED BACK (전류감지신호)', 'qs', 'middle', srv && el > 0 ? GRN : null);
    h += BOX(1100, 250, 190, 110, '주변환장치', true, GRN, '(견인제어장치)') + P('M1290 305H1370', el > 0, GRN) + T(1330, 296, '전기제동제어', 'qs', 'middle') + `<circle cx="1420" cy="305" r="40" fill="#0d1114" stroke="${el > 0 ? GRN : INK}" stroke-width="2"/>` + T(1420, 310, '유도전동기', 'qs', 'middle') + P('M1380 335H1290', el > 0, GRN) + T(1335, 352, 'FEED BACK', 'qs', 'middle');
    h += P('M785 340V470H1000', air > 0.01, ORG) + T(890, 462, '공기제동신호', 'qs', 'middle', air > 0.01 ? ORG : null) + BOX(1000, 445, 150, 50, '전공변환밸브', air > 0.01, ORG) + P('M1150 470H1260', air > 0.01, ORG) + BOX(1260, 445, 120, 50, '공기제동', air > 0.01, ORG);
    h += T(1420, 420, '전기/공기', 'q3', 'middle') + T(1420, 440, '혼합제동', 'q3', 'middle');
    // 막대: 필요 제동력 = 전기 + 공기
    const bx = 20, by = 590, bw = 460;
    h += T(bx, by - 10, `필요한 제동력 (${me.ld === 'f' ? '만차' : '빈 차'} · ${me.sp === 'hi' ? '고속' : '저속'}, 이해용 모양)`, 'q3', 'start') + `<rect x="${bx}" y="${by}" width="${bw}" height="34" fill="none" stroke="#3a4148"/><rect x="${bx}" y="${by}" width="${bw * el}" height="34" fill="${GRN}" opacity="0.8"/><rect x="${bx + bw * el}" y="${by}" width="${bw * air}" height="34" fill="${ORG}" opacity="0.8"/>`;
    h += T(bx + 8, by + 22, el > 0.05 ? `전기 ${f0(el / Math.max(need, 0.01) * 100)}%` : '', 'qs', 'start', '#0a0d10') + T(bx + bw * el + 8, by + 22, air > 0.05 ? `공기 ${f0(air / Math.max(need, 0.01) * 100)}%` : '', 'qs', 'start', '#0a0d10');
    h += HT(520, 520, 540, 230, `<b style="color:#ffcf5a">전기제동은 상용제동 시에만</b>. 제동 위치 → TCU에 <b>10선</b>, EOD에 핸들 위치에 맞는 <b>27 · 28 · 29선</b> → EOD가 응하중과 연산해 <b>제동패턴</b> → TCU가 그 크기로 전기제동 → 전기제동력이 <b>Feed Back</b>(TCU → EOD) → 패턴보다 작으면 각 차 <b>전공변환밸브</b>로 공기 제동 보충. 충분하면 <b>부수차 몫까지</b> 전기제동이 담당. 그 밖에 제동제어기는 <b>BatK 투입</b>(103선 ↔ 축전지) · <b>운전실 선택(HCR/TCR)</b> · ATC/ATS 절환 · 복귀 회로 개폐 · <b>비상제동 Loop</b> 구성(비상제동 완해)도 해요.`, 13.5);
  }
  if (me.msg && me.t - me.msg[2] < 3.5) h += `<rect x="20" y="640" width="470" height="34" rx="6" fill="rgba(255,90,90,0.15)" stroke="${me.msg[1]}"/>` + T(255, 663, me.msg[0], 'q3', 'middle', me.msg[1]);
  $('ccroot').innerHTML = h;
}
SC.cc = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: S => V(S, 'ccv'),
  build: S => { ccInit(S); return `<g id="ccroot"></g>`; },
  tick: (dt, S) => { const me = SC.cc; if (!$('ccroot')) return; const d = Math.min(dt, 0.1); me.t += d; renderCC(S, me, d); },
};
const C = (set, cap, dur) => ({ set, cap, dur, at: [1300, 772] });
TOPICS.push({
  id: 'cc332', tab: 'ch3', ic: 'MC', name: '견인 제어기기 — 주간제어기 · 제동제어기 (3.3.1 · 3.3.2.1 · 3.3.2.2, 그림 3-32 ~ 3-36)', scene: 'cc', pins: [], no3d: true,
  get ctl() { const v = V(window.__S || {}, 'ccv'); return ['ov_ccv', ...(v === 'mc' ? ['ov_ccmc', 'ov_ccnt', 'ov_ccdsd'] : v === 'bc' ? ['ov_ccbh', 'ov_ccld', 'ov_ccsp'] : [])]; },
  steps: [
    C({ ccv: 'ov' }, '<b>3.3.1 개요</b>: 견인 장치의 제어 = 운전 방향 선택 · 동력 운전/전기제동 결정 · 유도전동기 제어 · 보호. 주 변환장치에 내장된 <b>TCU</b>가 제어. <b>3.3.2</b> 제어기기 = TCU + 운전실의 <b>주간제어기 · 제동제어기</b> + RS · VCOS · VRS.', 12000),
    C({ ccv: 'mc', ccmc: 'n', ccnt: '0', ccdsd: 'on' }, '<b>주간제어기</b> = 전 · 후진 제어부 + 동력 제어부 + 기관사안전장치부(DSD). 위 버튼으로 <b>전후진 핸들 → 동력핸들</b>을 움직여 보세요. (방향은 동력 0에서만, 1~4단은 전진 · 후진에서만)', 10000),
    C({ ccv: 'mc', ccmc: 'f', ccnt: '3', ccdsd: 'on' }, '<b>전진 + 3단</b>: 4선(전진) · <b>11선</b>(동력 신호) · 전위차계 → 인코더 <b>PWM</b> → <b>34 · 35선</b> → TCU가 <b>응하중</b>과 연산해 동력의 크기를 정함 (그림 3-33).', 11000),
    C({ ccv: 'mc', ccmc: 'f', ccnt: '3', ccdsd: 'off' }, '<b>DSD</b>: 주행 중 동력핸들을 눌러야 함. 손을 떼면 경고 방송 → <b>약 5초 후 전 차량 비상제동</b>.', 9000),
    C({ ccv: 'bc', ccbh: '4', ccld: 'e', ccsp: 'hi' }, '<b>제동제어기</b>: 제동핸들 10위치(완해 · 1~7 · 비상 · 취거). 캠으로 접점을 여닫아 제동 신호를 인통선으로. 고속에선 <b>전기제동</b>이 대부분 담당 (그림 3-36).', 11000),
    C({ ccv: 'bc', ccbh: '6', ccld: 'f', ccsp: 'lo' }, '<b>저속 · 만차</b>: 전기제동 Feed Back이 제동패턴보다 작음 → EOD가 각 차 <b>전공변환밸브</b>에 공기 제동 신호 → 부족분을 <b>공기 제동</b>으로 보충 (전기/공기 혼합제동).', 11000),
    C({ ccv: 'bc', ccbh: '8', ccld: 'e', ccsp: 'hi' }, '<b>비상</b>: 전기제동은 <b>상용제동 시에만</b> → 비상 위치에선 10선이 안 가고 공기 제동. 제동제어기는 BatK 투입 · HCR/TCR 운전실 선택 · ATC/ATS 절환 · 비상제동 Loop도 다뤄요.', 11000),
  ],
});
TABLES.cc332 = [{ title: '주간제어기 · 제동제어기 위치', head: ['기기', '위치', '하는 일'], rows: [
  ['전 · 후진 핸들', '전진 · 후진 · 중립 · 차단 (4)', '운전 방향 결정(4선 전진 / 5선 후진), 견인제어 전원 1선 → 2선, ATC 전원'],
  ['동력핸들', '0 ~ 4단 (5)', '11선 동력 신호 + 전위차계 → 인코더(PWM) → 34 · 35선'],
  ['DSD', '동력핸들에 연동', '누르지 않으면 경고 방송 → 약 5초 후 비상제동'],
  ['MC 키', '꽂고 오른쪽 90°', '방향 전환 가능 (동력핸들 0일 때만), 1~4단은 전진 · 후진에서만'],
  ['제동핸들', '완해 · 상용 1~7 · 비상 · 핸들취거 (10)', '10선(전기제동) · 27 · 28 · 29선(상용제동) · BatK · HCR/TCR · ATC/ATS 절환 · 비상제동 Loop'],
] }];

/* =========================================================
   tcu332 — 견인제어장치 TCU (그림 3-37 · 표 3-5)
   ========================================================= */
const SIG = { ACPT: '동기 전원용 교류 변압기', 'VS1, 2': '교류 전차선 전압', VL: '응하중 신호', RB: '전기(회생)제동 유효 신호', BP: '제동패턴', 'F, R': '전, 후진', 'B, P': '전기(회생)제동, 동력 운전', DC: '직류 구간', MTRF: '주변압기 유류, 유온 이상', 'SU1, 2, 3': '차량 종류 판별', NT: '동력 인코더 신호', DC100V: 'CIN에서 오는 전원', MCBA: 'MCB 개방', AC: '교류 구간', ThR: '주 변환장치 온도 계전기', TEST: '테스트 신호', BMF: '송풍기 이상', COR: '고장 차 차단', CTR: '출력 제어', CDR: '제동 전류 검지', SIVST: 'SIV 기동 신호', MCBO: 'MCB 고장 차단', CIF: '주 변환장치 이상', AKR: 'AK 투입', KR: 'KR 투입', RST: '복귀', KA: 'K 투입', L1T: 'L1 트립', GND: '접지', L1A: 'L1 투입', L2A: 'L2 투입', L1TA: 'L1T 트립', L2R: 'L2R 여자', L3R: 'L3R 여자', IM: '유도전동기 전류', TXD: '모니터 입력', RXD: '모니터 출력', 'TG1, 2, 3, 4': '전동기(1, 2, 3, 4) 회전속도' };
const GRP = [
  ['전원 · 구간', ['ACPT', 'VS1, 2', 'DC', 'AC', 'DC100V', 'GND'], 60, 96],
  ['운전 지령', ['F, R', 'B, P', 'NT', 'VL', 'BP', 'RB', 'CTR'], 60, 290],
  ['접촉기 · 차단기', ['AKR', 'KR', 'KA', 'L1A', 'L2A', 'L2R', 'L3R', 'L1T', 'L1TA', 'MCBA', 'SIVST'], 1100, 96],
  ['보호 · 상태', ['MCBO', 'CIF', 'COR', 'ThR', 'MTRF', 'BMF', 'CDR', 'SU1, 2, 3'], 1100, 380],
  ['전동기 · 모니터 · 기타', ['IM', 'TG1, 2, 3, 4', 'TXD', 'RXD', 'TEST', 'RST'], 60, 500],
];
const TF = {
  all: ['그림 3-37 · 표 3-5 TCU 제어 입출력 신호', [], '16비트 마이크로프로세서 + 32Bit DSP(디지털 신호 프로세서). 주 변환장치와 견인 회로의 접촉기 · 차단기(AK, K, L2, L3 등) 투입 · 차단, 컨버터 · 인버터 소자 start/stop으로 순차 기동 · 정지, 유도전동기 속도 제어.'],
  ckt: ['1) 견인 회로의 구성과 운전 방향의 결정', ['F, R', 'B, P', 'DC', 'AC', 'AKR', 'KR', 'KA', 'L1A', 'L2A', 'L2R', 'L3R', 'COR', 'MCBA'], '견인 회로를 <b>구성 · 개방 · 차단</b>하고 유도전동기의 <b>회전 방향</b>을 바꾸어 운전 방향을 결정. (직류: L3R → L3A → L2R → L2A, 교류: AK → K)'],
  pow: ['2) 동력 운전 시 동력의 크기 결정', ['B, P', 'NT', 'VL', 'TG1, 2, 3, 4', 'IM', 'CTR'], '동력핸들의 <b>인코더 출력(NT)</b>과 <b>열차 속도(TG)</b> · <b>차량 하중(VL)</b>에 맞는 인장력이 되도록 인버터의 <b>출력 전압 · 전류 · 주파수</b>를 정해 동력 크기 결정.'],
  brk: ['3) 제동 시 전기제동력의 크기 결정', ['B, P', 'BP', 'RB', 'CDR', 'VL', 'TG1, 2, 3, 4', 'IM'], '<b>제동패턴(BP)</b>에 맞게 인버터 출력 전압 · 전류 · 주파수를 제어해 전기제동력 결정 → 전기제동력 <b>피드백</b>을 제동제어장치로 → 각 차 전공변환밸브에서 필요한 만큼 공기 제동 → 전기 + 공기 혼합.'],
  prot: ['4) 견인 장치의 보호', ['MCBO', 'CIF', 'L1T', 'L1TA', 'ThR', 'MTRF', 'BMF', 'COR', 'IM'], '과전압 · 과전류 등 보호 작용으로 기기 손상 방지. <b>전력변환 소자 소손 · 2차 과부하</b> 등 <b>중(重)고장</b> → <b>MCB 개방계전기(MCBOR) 무여자</b> → MCB 차단 → 고장 확대 방지.'],
};
Object.assign(window.OVCTL, {
  tcf: { label: '기능', def: 'all', opts: [['all', '입출력 전체'], ['ckt', '1) 회로 구성 · 방향'], ['pow', '2) 동력 크기'], ['brk', '3) 전기제동 크기'], ['prot', '4) 보호']], live: () => true },
});
function renderTCU(S, me) {
  const f = V(S, 'tcf'), [title, act, txt] = TF[f], t = me.t; let h = '';
  h += T(20, 30, `3.3.2.3 견인제어장치 (TCU) — ${title}`, 'q1', 'start', '#e8ecef');
  const cx = 800, cy = 380;
  h += `<rect x="${cx - 220}" y="${cy - 150}" width="440" height="300" rx="12" fill="#0d1114" stroke="${GRN}" stroke-width="2.4"/>` + T(cx, cy - 116, 'TCU (Traction Control Unit)', 'q1', 'middle', GRN) + T(cx, cy - 92, '주 변환장치에 내장', 'q3', 'middle');
  h += `<rect x="${cx - 190}" y="${cy - 70}" width="180" height="56" rx="6" fill="none" stroke="${INK}"/>` + T(cx - 100, cy - 46, '16비트', 'qm', 'middle') + T(cx - 100, cy - 28, '마이크로프로세서', 'qs', 'middle') + `<rect x="${cx + 10}" y="${cy - 70}" width="180" height="56" rx="6" fill="none" stroke="${INK}"/>` + T(cx + 100, cy - 46, '32Bit DSP', 'qm', 'middle') + T(cx + 100, cy - 28, '디지털 신호 프로세서', 'qs', 'middle');
  h += HT(cx - 200, cy, 400, 140, txt, 13.5);
  GRP.forEach(([g, list, gx, gy]) => {
    const right = gx > cx; h += T(gx, gy - 24, g, 'q3', 'start', '#e8ecef');
    list.forEach((k, i) => {
      const y = gy + i * 23, on = act.includes(k), x = gx, w = 440;
      h += `<rect x="${x}" y="${y - 15}" width="${w}" height="20" rx="4" fill="${on ? 'rgba(255,207,90,0.14)' : 'none'}" stroke="${on ? YEL : '#2a3036'}"/>` + T(x + 8, y + 1, k, 'qm', 'start', on ? YEL : null) + T(x + 110, y + 1, SIG[k], 'qs', 'start', on ? '#e8ecef' : '#8a939b');
      if (on) { const x1 = right ? x : x + w, x2 = right ? cx + 220 : cx - 220, yy = Math.max(cy - 140, Math.min(cy + 140, y - 4)); h += P(`M${x1} ${y - 4}C${(x1 + x2) / 2} ${y - 4} ${(x1 + x2) / 2} ${yy} ${x2} ${yy}`, true, YEL, 1.6); }
    });
  });
  if (f === 'pow' || f === 'brk') {
    const nt = 1 + Math.floor((t / 3) % 4);
    h += T(cx, cy + 190, f === 'pow' ? `예: 동력 ${nt}단 → 출력 전압 · 주파수 ↑ (인장력)` : '예: 제동패턴 ↑ → 전기제동력 ↑ → 피드백', 'q3', 'middle', YEL);
  }
  h += T(20, 750, '※ 그림 3-37은 입력과 출력을 기호로 구분하지만, 여기선 뜻별로 묶어 보여 줌. 신호 이름과 뜻은 표 3-5 그대로.', 'qs', 'start', '#8a939b');
  $('tcroot').innerHTML = h;
}
SC.tcu = {
  t: 0, cams: { full: [800, 380, 1600] },
  sigx: () => '',
  build: () => { SC.tcu.t = 0; return `<g id="tcroot"></g>`; },
  tick: (dt, S) => { const me = SC.tcu; if (!$('tcroot')) return; me.t += Math.min(dt, 0.1); renderTCU(S, me); },
};
TOPICS.push({
  id: 'tcu332', tab: 'ch3', ic: 'TCU', name: '견인제어장치 TCU — 주요 기능 · 입출력 신호 (3.3.2.3, 그림 3-37 · 표 3-5)', scene: 'tcu', pins: [], no3d: true,
  get ctl() { return ['ov_tcf']; },
  steps: [
    C({ tcf: 'all' }, '<b>TCU</b>는 주 변환장치에 내장. <b>16비트 마이크로프로세서 + 32Bit DSP</b>로 접촉기 · 차단기(AK, K, L2, L3 등) 투입 · 차단, 컨버터 · 인버터 소자 start/stop(순차 기동 · 정지), 유도전동기 속도 제어.', 11000),
    C({ tcf: 'ckt' }, '<b>1) 견인 회로 구성 · 운전 방향</b>: 견인 회로를 구성 · 개방 · 차단, 유도전동기 회전 방향을 바꿔 운전 방향 결정.', 9000),
    C({ tcf: 'pow' }, '<b>2) 동력 크기</b>: 인코더 출력(NT) · 속도(TG) · 하중(VL)에 맞는 인장력이 되게 인버터 출력 <b>전압 · 전류 · 주파수</b> 결정.', 9000),
    C({ tcf: 'brk' }, '<b>3) 전기제동 크기</b>: 제동패턴(BP)대로 전기제동 → 피드백 → 제동제어장치가 공기 제동으로 부족분 → <b>혼합</b>.', 9000),
    C({ tcf: 'prot' }, '<b>4) 보호</b>: 과전압 · 과전류 보호. 소자 소손 · 2차 과부하 등 <b>중고장</b> → <b>MCBOR 무여자 → MCB 차단</b>. 아래 표에 표 3-5 신호 전부.', 10000),
  ],
});
const SK = Object.keys(SIG);
TABLES.tcu332 = [{ title: '표 3-5 TCU 제어 입출력 신호 내용', head: ['신호', '내용', '신호', '내용'], rows: Array.from({ length: 19 }, (_, i) => [SK[i], SIG[SK[i]], SK[i + 19] || '', SIG[SK[i + 19]] || '']) }];
})();
