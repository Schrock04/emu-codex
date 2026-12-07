/* =========================================================
   EMU CODEX 장면 2 — 설계도(회로도·공기 계통도) + 도시철도시스템
   설계도 규칙
   · 회색 기본선(.sw)은 항상 보이고, 흐름(.flow)은 data-seq 단계가 되면 나타남
   · 소자(data-on)는 해당 단계에 노랗게 켜지고(.lit), 지금 단계면 깜박임(.live)
   · data-v 가 있는 선을 누르면 전압·압력 표시
   ========================================================= */

/* ---------- 설계도 기호 ---------- */
const SW = (d, v, cls = '') => `<path class="sw ${cls}" d="${d}"${v ? ` data-v="${v}"` : ''}/>`;
const SFL = (d, kind, seq, v, cls = '') => seq ? `<path class="flow ${kind} ${cls}" data-seq="${seq}" d="${d}"${v ? ` data-v="${v}"` : ''}/>` : '';
const ON = n => (n ? ` data-on="${n}"` : ' data-on="0" data-off="1"');
const SP = (id, part, n, inner, cls = '') => `<g class="part sch ${cls}" id="p-${id}" data-part="${part || id}"${ON(n)}>${inner}</g>`;
const GND = (x, y) => `<path class="sw" d="M${x} ${y} v8 M${x - 10} ${y + 8} h20 M${x - 6} ${y + 12} h12 M${x - 2} ${y + 16} h4"/>`;
const HOP = (x, y) => `<path class="hop" d="M${x - 7} ${y} a7 7 0 0 1 14 0"/>`;
const SBOX = (x, y, w, h, t1, t2, t3) => `<rect class="sbox" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>` +
  (t1 ? T(x + w / 2, y + h / 2 - (t3 ? 12 : t2 ? 4 : -5), t1, 'bt sm2', 'middle') : '') + (t2 ? T(x + w / 2, y + h / 2 + (t3 ? 4 : 12), t2, 'bs', 'middle') : '') + (t3 ? T(x + w / 2, y + h / 2 + 20, t3, 'bs', 'middle') : '');
const COILV = (x, y1, y2, side = 1) => { let d = `M${x} ${y1}`; const n = Math.round((y2 - y1) / 14); for (let i = 0; i < n; i++) d += ` a7 7 0 0 ${side > 0 ? 1 : 0} 0 ${(y2 - y1) / n}`; return `<path class="scoil" d="${d}"/>`; };
const COILH = (x1, x2, y) => { let d = `M${x1} ${y}`; const n = Math.round(Math.abs(x2 - x1) / 12); const s = (x2 - x1) / n; for (let i = 0; i < n; i++) d += ` a${Math.abs(s) / 2} 7 0 0 ${s > 0 ? 1 : 0} ${s} 0`; return `<path class="scoil" d="${d}"/>`; };
const CAPV = (x, y) => `<path class="sw" d="M${x - 12} ${y - 4} h24 M${x - 12} ${y + 4} h24"/>`;
const CAPH = (x, y) => `<path class="sw" d="M${x - 4} ${y - 10} v20 M${x + 4} ${y - 10} v20"/>`;
const FUSE = (x, y, vert = true) => vert ? `<rect class="sbox" x="${x - 5}" y="${y - 11}" width="10" height="22"/><line class="sw" x1="${x}" y1="${y - 11}" x2="${x}" y2="${y + 11}"/>` : `<rect class="sbox" x="${x - 11}" y="${y - 5}" width="22" height="10"/><line class="sw" x1="${x - 11}" y1="${y}" x2="${x + 11}" y2="${y}"/>`;
const RES = (x, y) => `<rect class="sbox" x="${x - 12}" y="${y - 5}" width="24" height="10"/>`;
const CONT = (x, y, open) => `<path class="sw" d="M${x - 10} ${y} h4 M${x + 6} ${y} h4 M${x - 6} ${y} L${x + 6} ${y - (open ? 9 : 2)}"/>`;
const ARR = (x, y) => `<rect class="sbox" x="${x - 7}" y="${y}" width="14" height="22"/><path class="sw" d="M${x} ${y + 4} l-3 6 h6 l-3 6"/>`;
const MOTOR = (x, y, r, txt, id) => `<g${id ? ` id="${id}"` : ''} transform="translate(${x} ${y})"><circle class="smot" r="${r}"/><g class="rotm-s"><path class="sw" d="M${-r * .6} 0 H${r * .6} M0 ${-r * .6} V${r * .6}"/></g></g>` + (txt ? T(x, y + 4, txt, 'bt sm2', 'middle') : '');
const PANSYM = (x, y, t) => `<path class="sbox" d="M${x} ${y - 18} L${x + 24} ${y} L${x} ${y + 18} L${x - 24} ${y} Z"/>` + T(x, y + 4, t, 'bs', 'middle');
const GAUGE = (id, x, y, r, t, max, unit) => {
  let tk = '';
  for (let i = 0; i <= max; i++) { const a = (-120 + 240 * i / max) * Math.PI / 180; tk += `M${x + Math.sin(a) * (r - 6)} ${y - Math.cos(a) * (r - 6)} L${x + Math.sin(a) * r} ${y - Math.cos(a) * r} `; }
  return `<g class="gauge" id="${id}"><circle class="gface" cx="${x}" cy="${y}" r="${r}"/><path class="gtick" d="${tk}"/><line class="needle" x1="${x}" y1="${y}" x2="${x}" y2="${y - r + 9}" data-cx="${x}" data-cy="${y}" data-max="${max}"/><circle class="gpin" cx="${x}" cy="${y}" r="3"/>` +
    T(x, y + r + 16, t, 'tiny', 'middle') + `<text class="tiny b gval" x="${x}" y="${y + r * 0.5}" text-anchor="middle">0 ${unit}</text></g>`;
};
function setGauge(id, val, unit) {
  const g = document.getElementById(id); if (!g) return;
  const n = g.querySelector('.needle'); const max = +n.dataset.max; const a = -120 + 240 * Math.min(1, val / max);
  n.setAttribute('transform', `rotate(${a} ${n.dataset.cx} ${n.dataset.cy})`);
  g.querySelector('.gval').textContent = `${val.toFixed(1)} ${unit}`;
}
const approach = (a, b, k) => a + (b - a) * Math.min(1, k);

/* ---------- 1. 주회로 설계도 (교직겸용 M-M' 유닛) ---------- */
/* 단계(seq): 모드에 따라 다르게 매김 */
function mcSeq(S) {
  const ac = S.sys === 'AC';
  const rg = S.mode === 'brake' && S.regen;
  const P = ac
    ? { pan: 1, mcb: 2, acpri: 3, acsec: 4, con: 5, link: 5, inv: 6, tm: 7, sivin: 8, bus: 9, load: 10 }
    : { pan: 1, mcb: 2, dcbus: 3, dcin: 4, fc: 4, inv: 5, tm: 6, sivin: 7, bus: 8, load: 9 };
  if (ac) P.fc = 5;
  if (rg) { // 회생: 전동기 → 인버터 → (컨버터 → MT) → Pan
    const R = ac ? { tm: 1, inv: 2, link: 3, con: 3, fc: 3, acsec: 4, acpri: 5, mcb: 6, pan: 6, sivin: 7, bus: 7, load: 7 }
      : { tm: 1, inv: 2, fc: 3, dcin: 3, dcbus: 4, mcb: 5, pan: 5, sivin: 6, bus: 6, load: 6 };
    return { ...R, rg: true, ac };
  }
  return { ...P, rg: false, ac };
}
SC.mc = {
  cams: { top: [800, 200, 1000], mid: [800, 400, 1100], left: [440, 460, 1000], right: [1160, 460, 1000], bottom: [800, 380, 1600] },
  sigx: S => [S.sys, S.mode, S.regen].join(),
  build(S) {
    const q = mcSeq(S), ac = q.ac, rg = q.rg;
    const K = rg ? 'regen rev' : 'elec';
    const V = {
      pan: ac ? '전차선 AC 25,000V (단상 60Hz)' : '전차선 DC 1,500V',
      dcbus: 'DC 1,500V · 교직절환기 → 필터 회로', dcin: 'DC 1,500V · 필터리액터(L1·FL) 거쳐 직류 링크로',
      acpri: 'AC 25,000V · MT 1차 권선 → 접지(차륜 → 레일 귀선)', acsec: 'AC 840V · MT 2차 권선 → 컨버터',
      link: 'DC 1,800V · 직류 링크 (FC 평활)', inv: '3상 가변전압·가변주파수 (VVVF, 최대 1,100V)',
      sivin: ac ? 'DC 1,800V · 컨버터 출력 → SIV' : 'DC 1,500V · 전차선 직류 → SIV', bus: '3상 AC 440V 60Hz · SIV 출력 모선',
      dc100: 'DC 100V · 제어전원(103선) + 축전지 충전',
    };
    let h = T(24, 34, '주회로 설계도 · 교직겸용 M-M\' 유닛', 'ttl');
    h += T(1576, 34, `${ac ? '교류' : '직류'}구간 ${rg ? '회생제동시' : '역행시'}`, 'mode-tag', 'end');
    // 차량 경계
    h += `<path class="zone" d="M20 52 H780 V578 H20 Z M796 52 H1580 V578 H796 Z M20 588 H1580 V752 H20 Z"/>`;
    h += T(32, 570, 'M Car', 'tiny') + T(1570, 570, "M' Car", 'tiny', 'end') + T(1540, 600, 'TC · T1 Car', 'tiny', 'end');
    // 전차선
    h += `<line class="wire contact" x1="600" y1="44" x2="1000" y2="44" data-v="${V.pan}"/>` + T(1010, 48, ac ? '전차선 AC 25kV' : '전차선 DC 1.5kV', 'tiny');
    // 팬터그래프
    h += SW('M720 44 V60 M860 44 V60 M720 96 V120 H860 V96', V.pan);
    h += SP('pan1', 'pan', q.pan, PANSYM(720, 78, 'Pan1')) + SP('pan2', 'pan', q.pan, PANSYM(860, 78, 'Pan2'));
    h += SFL('M720 44 V60 M720 96 V120 H800 M860 44 V60 M860 96 V120 H800', K, q.pan, V.pan);
    // EGS
    h += SW('M860 120 H930') + SP('egs', 'egs', 0, `<path class="sw" d="M930 120 L950 110 M952 120 H970"/>${GND(970, 120)}`) + T(940, 104, 'EGS', 'tiny', 'middle');
    // PT
    h += SW('M800 140 H700') + SP('pt', 'pt', q.mcb, `<circle class="scoil2" cx="690" cy="140" r="10"/><circle class="scoil2" cx="676" cy="140" r="10"/>`) + T(683, 122, 'PT', 'tiny', 'middle');
    h += SW('M666 140 H600', '', 'ctrl') + T(596, 136, 'SYN 동기신호 회로차단기', 'tiny', 'end') + T(596, 152, 'PT 검지 → 운전실 AC등 / DC등', 'tiny dim', 'end');
    // 주선 x=800
    h += SW('M800 120 V245', V.pan);
    h += SP('mcb', 'mcb', q.mcb, `<path class="sw thick" d="M786 170 a14 10 0 0 0 28 0 M786 182 a14 10 0 0 1 28 0"/>`) + T(822, 180, 'MCB 주차단기', 'tiny');
    h += SFL('M800 120 V245', K, q.mcb, V.pan);
    h += SW('M800 212 H890') + SP('acarr', 'acarr', 0, ARR(898, 202) + GND(898, 224)) + T(912, 216, 'ACArr', 'tiny');
    // 교직절환기 ADCg
    const adcAC = ac;
    h += SP('adcg', 'adcg', ac ? q.acpri : q.dcbus, `<circle class="sdot" cx="800" cy="245" r="3"/><circle class="sdot o" cx="800" cy="282" r="3"/><circle class="sdot o" cx="850" cy="262" r="3"/><line class="sw thick" x1="800" y1="245" x2="${adcAC ? 800 : 848}" y2="${adcAC ? 280 : 261}"/>`) +
      T(760, 262, 'ADCg', 'tiny', 'end') + T(760, 276, ac ? '(교류측)' : '(직류측)', 'tiny dim', 'end');
    // 직류 모선
    h += SW('M850 262 V300 H807 M793 300 H480', V.dcbus) + HOP(800, 300) + SW('M850 300 H1120', V.dcbus);
    h += SW('M900 300 V318') + SP('dcarr', 'dcarr', 0, ARR(900, 318) + GND(900, 340)) + T(914, 334, 'DCArr', 'tiny');
    h += SP('bf1', 'fl', q.dcbus, FUSE(640, 300, false)) + T(640, 290, 'BF1', 'tiny', 'middle');
    h += SP('bf2', 'fl', q.dcbus, FUSE(980, 300, false)) + T(980, 290, 'BF2', 'tiny', 'middle');
    h += SP('fl1', 'fl', q.dcin, COILH(560, 600, 300) + RES(520, 300)) + T(580, 284, 'L1 · FL', 'tiny', 'middle') + T(520, 290, 'CHR', 'tiny', 'middle');
    h += SP('fl2', 'fl', q.dcin, COILH(1020, 1060, 300) + RES(1100, 300)) + T(1040, 284, 'L1 · FL', 'tiny', 'middle') + T(1100, 290, 'CHR', 'tiny', 'middle');
    if (!ac) h += SFL('M850 262 V300 H480 M850 300 H1120', K, q.dcbus, V.dcbus);
    h += SW('M480 300 H470 V440', V.dcin) + SW('M1120 300 H1130 V440', V.dcin);
    if (!ac) h += SFL('M480 300 H470 V440 H440 M1120 300 H1130 V440 H1160', K, q.dcin, V.dcin);
    // 교류: MF · CT1 · MT
    h += SW('M800 282 V293 M800 307 V405', V.acpri);
    h += SP('mfs', 'mfs', q.acpri, FUSE(800, 330)) + T(812, 334, 'MF', 'tiny');
    h += SP('ct1', 'mt', q.acpri, `<ellipse class="scoil2" cx="800" cy="366" rx="13" ry="6"/>`) + T(818, 370, 'CT1 · ACOCR', 'tiny');
    h += SP('mtx', 'mt', q.acpri, `<rect class="zone2" x="752" y="398" width="96" height="150"/>${COILV(800, 405, 535)}${COILV(772, 425, 515, -1)}${COILV(828, 425, 515)}<path class="sw" d="M786 405 V535 M814 405 V535"/>`) + T(800, 392, 'MT 주변압기', 'tiny', 'middle');
    h += SW('M800 535 V560', V.acpri) + GND(800, 560);
    if (ac) h += SFL('M800 245 V293 M800 307 V405 M800 535 V560', K, q.acpri, V.acpri);
    // 2차 → K/AK → 컨버터
    h += SW('M765 440 H660 M765 500 H660', V.acsec) + SW('M835 440 H940 M835 500 H940', V.acsec);
    h += CONT(720, 440) + CONT(720, 500) + T(720, 428, 'K', 'tiny', 'middle') + RES(700, 456) + T(712, 474, 'AK · CRe', 'tiny dim', 'middle') + `<path class="sw" d="M688 456 H682 V440 M712 456 H718 V440"/>`;
    h += CONT(880, 440) + CONT(880, 500) + T(880, 428, 'K', 'tiny', 'middle') + RES(900, 456) + T(888, 474, 'AK · CRe', 'tiny dim', 'middle') + `<path class="sw" d="M888 456 H882 V440 M912 456 H918 V440"/>`;
    h += T(718, 528, 'AC 840V', 'tiny', 'middle') + T(882, 528, 'AC 840V', 'tiny', 'middle');
    if (ac) h += SFL('M765 440 H660 M765 500 H660 M835 440 H940 M835 500 H940', K, q.acsec, V.acsec);
    // 컨버터 · FC · 인버터 · TM (왼쪽 M차)
    h += SP('con1', 'conv', ac ? q.con : 0, SBOX(560, 410, 100, 120, 'AC/DC', 'CON', '1,800V')) + SP('con2', 'conv', ac ? q.con : 0, SBOX(940, 410, 100, 120, 'AC/DC', 'CON', '1,800V'));
    h += SW('M560 440 H440 M560 520 H440', V.link) + SW('M1040 440 H1160 M1040 520 H1160', V.link);
    h += SP('fc1', 'fc', q.fc, `<path class="sw" d="M505 440 V474 M505 486 V520"/>${CAPV(505, 480)}`) + T(520, 484, 'FC', 'tiny');
    h += SP('fc2', 'fc', q.fc, `<path class="sw" d="M1095 440 V474 M1095 486 V520"/>${CAPV(1095, 480)}`) + T(1080, 484, 'FC', 'tiny', 'end');
    h += SW('M470 520 V560') + GND(470, 560) + SW('M1130 520 V560') + GND(1130, 560);
    if (ac) h += SFL('M560 440 H440 M1040 440 H1160', K, q.link, V.link);
    h += SP('inv1', 'inv', q.inv, SBOX(340, 410, 100, 120, 'DC/AC', 'VVVF INV', '1,100V')) + SP('inv2', 'inv', q.inv, SBOX(1160, 410, 100, 120, 'DC/AC', 'VVVF INV', '1,100V'));
    const ph = [445, 470, 495];
    h += SW(ph.map((y, i) => `M340 ${y} L${262} ${450 + i * 20}`).join(' '), V.inv) + SW(ph.map((y, i) => `M1260 ${y} L${1338} ${450 + i * 20}`).join(' '), V.inv);
    h += SFL(ph.map((y, i) => `M340 ${y} L262 ${450 + i * 20}`).join(' '), K, q.inv, V.inv) + SFL(ph.map((y, i) => `M1260 ${y} L1338 ${450 + i * 20}`).join(' '), K, q.inv, V.inv);
    h += SP('tm1', 'tm', q.tm, MOTOR(215, 470, 48, '', 'tmr1')) + T(215, 540, 'TM 견인전동기 ×4', 'tiny', 'middle') + T(215, 474, 'TM', 'bt sm2', 'middle');
    h += SP('tm2', 'tm', q.tm, MOTOR(1385, 470, 48, '', 'tmr2')) + T(1385, 540, 'TM 견인전동기 ×4', 'tiny', 'middle') + T(1385, 474, 'TM', 'bt sm2', 'middle');
    // SIV 입력
    h += SW('M470 440 V395 H100 V588', V.sivin) + HOP(215, 395);
    h += SFL('M470 440 V395 H100 V588', K === 'elec' ? 'elec' : K, q.sivin, V.sivin);
    // SIV · 모선
    h += SP('siv', 'siv', q.sivin, SBOX(40, 590, 120, 58, 'SIV', '보조전원장치'));
    h += SW('M160 610 H1556 M160 624 H1556 M160 638 H1556', V.bus) + `<path class="sw" d="M1560 600 V648 M1568 600 V648"/>` + T(170, 604, '3상 AC 440V', 'tiny');
    h += SFL('M160 610 H1556 M160 624 H1556 M160 638 H1556', 'aux', q.bus, V.bus);
    h += SW('M100 648 V690', V.dc100) + SP('batx', 'bat', q.bus, SBOX(50, 690, 100, 44, 'Bat', 'DC 100V 충전')) + SFL('M100 648 V690', 'aux', q.bus, V.dc100);
    // 부하
    const L = [['cm', 'cm', 230, 'CM', '공기압축기', 'm'], ['hv1', 'hvac', 330, '냉난방', '', 'b'], ['cibm1', 'cibm', 470, 'CIBM', 'C/I 송풍기', 'm'], ['flbm1', 'flbm', 560, 'FLBM', 'FL 송풍기 (DC용)', 'm', 'dc'], ['hv2', 'hvac', 660, '냉난방', '', 'b'],
      ['cibm2', 'cibm', 900, 'CIBM', 'C/I 송풍기', 'm'], ['flbm2', 'flbm', 990, 'FLBM', 'FL 송풍기 (DC용)', 'm', 'dc'], ['mtbm', 'mtbm', 1090, 'MTBM', 'MT 송풍기 (AC용)', 'm', 'ac'], ['mtom', 'mtom', 1190, 'MTOM', 'MT 오일펌프 (AC용)', 'm', 'ac'], ['hv3', 'hvac', 1300, '냉난방', '', 'b'], ['lt', 'hvac', 1410, '조명', '객실 · 표시등', 'b']];
    L.forEach(([id, part, x, t, s, kind, only]) => {
      const use = !only || (only === 'ac') === ac;
      const n = use ? q.load : 0;
      h += SW(`M${x - 8} 610 V680 M${x} 624 V680 M${x + 8} 638 V680`, use ? V.bus : '사용 안 함 (' + (only === 'ac' ? '교류' : '직류') + '구간 전용)');
      h += SP(id, part, n, (kind === 'm' ? `<circle class="smot" cx="${x}" cy="702" r="22"/><path class="sw" d="M${x - 12} 702 H${x + 12} M${x} 690 V714"/>` : `<rect class="sbox" x="${x - 28}" y="682" width="56" height="40"/>`) + T(x, kind === 'm' ? 744 : 706, t, kind === 'm' ? 'tiny b' : 'bs', 'middle'), use ? '' : 'off');
      if (use) h += SFL(`M${x - 8} 610 V680 M${x} 624 V680 M${x + 8} 638 V680`, 'aux', q.load, V.bus);
    });
    h += T(1556, 744, '선을 누르면 전압이 보입니다', 'tiny dim', 'end');
    return h;
  },
  tick(dt, S) {
    const q = mcSeq(S); const on = S.reveal == null || S.reveal >= q.tm;
    S.mcAng = ((S.mcAng || 0) + (on ? 220 : 0) * dt) % 360;
    document.querySelectorAll('#scene .rotm-s').forEach(g => g.setAttribute('transform', `rotate(${S.mcAng * (q.rg ? -1 : 1)})`));
  },
};

/* ---------- 2. 기동 계통도 (축전지 → ACM → Pan → MCB → SIV → CM → MR) ---------- */
SC.boot = {
  cams: { tc: [330, 450, 900], acm: [640, 470, 860], roof: [850, 230, 900], mcb: [880, 330, 1000], siv: [1300, 470, 900] },
  sigx: () => '',
  build(S) {
    let h = T(24, 34, '기동 계통도 · 전기(노랑·파랑)와 공기(흰색)를 단계별로', 'ttl');
    h += `<path class="zone" d="M20 52 H380 V752 H20 Z M396 52 H1150 V752 H396 Z M1166 52 H1580 V752 H1166 Z"/>`;
    h += T(32, 72, 'TC차 (운전실 · 하부)', 'tiny') + T(408, 72, "M'차 (옥상 · 객실 · 하부)", 'tiny') + T(1178, 72, 'TC · T1차 하부', 'tiny');
    // 전차선 · 차체 윤곽
    h += `<line class="wire contact" x1="420" y1="96" x2="1140" y2="96" data-v="전차선 AC 25,000V 또는 DC 1,500V"/>` + T(1136, 88, '전차선', 'tiny', 'end');
    h += `<path class="xbody" d="M410 190 H1140 M410 420 H1140"/>` + T(1136, 184, '지붕', 'tiny dim', 'end') + T(1136, 414, '바닥', 'tiny dim', 'end');
    // 운전실 스위치
    h += SP('desk', 'tc', 1, `<rect class="sbox" x="50" y="110" width="300" height="200" rx="4"/>`) + T(200, 132, '운전실 스위치', 'bt sm2', 'middle');
    const swc = [['제동핸들 투입', 1], ['ACMCS (보조공기압축기)', 2], ['PanUS (팬터 상승)', 4], ['ADS · MCBCS (MCB 투입)', 7]];
    swc.forEach(([t, n], i) => (h += SP('sw' + i, 'tc', n, `<rect class="lamp-b" x="70" y="${150 + i * 38}" width="20" height="20" rx="3"/>${T(102, 165 + i * 38, t, 'tiny b')}`)));
    // 축전지
    h += SP('bat', 'bat', 1, SBOX(60, 560, 120, 70, 'Bat', '축전지', 'DC 84V / 92.5V')) + SP('batk', 'bat', 1, CONT(230, 560)) + T(230, 548, 'BatK', 'tiny', 'middle');
    h += SW('M120 560 V545 H220 M240 560 H260 V470 H1540', 'DC 100V(기동 전 축전지 84V) · 103선 제어전원') + T(270, 462, '103선 제어전원 (전 차량 관통)', 'tiny');
    h += SFL('M120 560 V545 H220 M240 560 H260 V470 H1540', 'ctrl2', 1, '103선 제어전원 · 축전지 DC 84V');
    // ACM
    h += SW('M520 470 V520', '축전지 전원 → ACM 전동기') + SFL('M520 470 V520', 'ctrl2', 2, 'ACMCS 취급 → ACM 기동');
    h += SP('acm', 'acm', 2, SBOX(470, 520, 100, 64, 'ACM', '보조공기압축기') + MOTOR(450, 552, 14));
    h += T(520, 608, '객실 의자 밑', 'tiny dim', 'middle');
    // 보조공기탱크
    h += SW('M570 552 H640', '보조공기 (ACM 출력)', 'pipe') + SFL('M570 552 H640', 'air', 3, '보조공기 (ACM 출력)');
    h += SP('acmtank', 'acm', 3, `<rect class="tank-s" x="640" y="530" width="110" height="44" rx="22"/>`) + T(695, 557, '보조공기통', 'bs', 'middle');
    h += GAUGE('g-aux', 695, 660, 40, '보조공기 압력', 10, 'kg/cm²');
    // PanV · Pan 실린더
    h += SW('M750 552 H800 V360', '보조공기 → 팬터 전자밸브', 'pipe') + SFL('M750 552 H800 V360', 'air', 5, '보조공기 → PanV → Pan 상승장치');
    h += SW('M260 470 H260', '') + SW('M760 470 V340 H785', 'PanUS → PanV 여자 (DC 100V)', 'ctrl') + SFL('M760 470 V340 H785', 'ctrl2', 4, 'PanUS → PanV 여자');
    h += SP('panv', 'pan', 4, `<rect class="sbox" x="785" y="320" width="40" height="40"/>${T(805, 344, 'PanV', 'bs', 'middle')}`) + T(832, 340, '팬터 전자밸브', 'tiny');
    h += SW('M805 320 V200', '공기 → Pan 상승 실린더', 'pipe') + SFL('M805 320 V200', 'air', 5, '공기 → Pan 상승 실린더');
    h += SP('pancyl', 'pan', 5, `<rect class="sbox" x="780" y="190" width="50" height="14"/>`) + T(840, 202, '상승 실린더', 'tiny');
    h += SP('bpan', 'pan', 5, `<line class="pan" x1="730" y1="188" x2="880" y2="188"/><path id="bp-arm" class="pan" d="M860 188 L820 150 L780 176"/><line id="bp-head" class="pan-head" x1="740" y1="176" x2="840" y2="176"/>`);
    h += T(700, 160, 'Pan', 'lbl b', 'end');
    // PT · 표시등
    h += SW('M880 120 V160 H940', '') + SP('ptb', 'pt', 6, `<circle class="scoil2" cx="950" cy="160" r="9"/><circle class="scoil2" cx="963" cy="160" r="9"/>`) + T(956, 140, 'PT', 'tiny', 'middle');
    h += SFL('M810 120 H880 V160 H940', 'elec', 6, '전차선 전압 검지 (PT)');
    h += SW('M972 160 H1000 V300 H360', 'PT 검지 신호 → 운전실', 'ctrl') + SFL('M972 160 H1000 V300 H360', 'ctrl2', 6, 'AC등 / DC등 점등');
    h += SP('lamp', 'pt', 6, `<circle class="lamp-c" cx="330" cy="300" r="10"/>`) + T(330, 330, 'AC/DC등', 'tiny', 'middle');
    // MCB (공기 투입)
    h += SW('M640 552 V500 H1000 V218', 'MCB 투입용 공기', 'pipe') + SFL('M640 552 V500 H1000 V218', 'air', 7, '보조공기 → MCB 투입');
    h += SW('M810 120 H1030 V170', '전차선 전원 (Pan → MCB)') + SFL('M810 120 H1030 V170', 'elec', 7, 'Pan → MCB');
    h += SP('mcbb', 'mcb', 7, `<rect class="sbox" x="985" y="170" width="90" height="48"/>${T(1030, 192, 'MCB', 'bt sm2', 'middle')}${T(1030, 208, '주차단기', 'bs', 'middle')}`);
    // MT · C/I
    h += SW('M1075 194 H1110 V430 H1040', '주회로 (MCB → MT · C/I)') + SFL('M1075 194 H1110 V430 H1040', 'elec', 8, 'AC 25kV → MT → AC 840V / DC 1,500V');
    h += SP('mtci', 'ci', 8, SBOX(900, 430, 140, 70, 'MT · C/I', '주변압기·주변환장치', 'DC 1,800V 출력'));
    // SIV
    h += SW('M970 500 V540 H1240 V560', 'DC 1,800V (교류구간) / DC 1,500V (직류구간) → SIV') + SFL('M970 500 V540 H1240 V560', 'elec', 9, 'DC 1,800V → SIV');
    h += SP('siv', 'siv', 9, SBOX(1190, 560, 110, 70, 'SIV', '보조전원장치', 'AC 440V · DC 100V'));
    h += SFL('M1245 560 V480 H1300', 'aux', 9, 'SIV DC 100V → 103선 (축전지 충전)');
    // CM · MR
    h += SW('M1300 595 H1350', '3상 AC 440V → CM') + SFL('M1300 595 H1350', 'aux', 10, '3상 AC 440V → CM');
    h += SP('cm', 'cm', 10, SBOX(1350, 565, 90, 60, 'CM', '공기압축기') + MOTOR(1340, 640, 12));
    h += SW('M1440 595 H1480 V560', 'MR 8~9 kg/cm²', 'pipe') + SFL('M1440 595 H1480 V560', 'air', 10, '압축공기 8~9 kg/cm² → MR');
    h += SP('mr', 'mr', 10, `<rect class="tank-s" x="1430" y="500" width="110" height="60" rx="30"/>`) + T(1485, 535, 'MR 주공기통', 'bs', 'middle');
    h += GAUGE('g-mr', 1300, 300, 48, 'MR 압력', 10, 'kg/cm²');
    h += SW('M1485 500 V230 H1570', '주공기관 MR 8~9 kg/cm² → 전 차량', 'pipe') + SFL('M1485 500 V230 H1570', 'air', 11, '주공기관 → 전 차량 (제동·출입문·공기스프링)');
    h += T(1490, 220, '주공기관 → 전 차량', 'tiny', 'middle');
    return h;
  },
  tick(dt, S) {
    const r = S.reveal == null ? 99 : S.reveal;
    S.bAux = approach(S.bAux || 0, r >= 11 ? 0 + (S.bAux > 6 ? 6 : 6) : r >= 3 ? 7 : 0, dt * 0.6);
    S.bMr = approach(S.bMr || 0, r >= 10 ? 9 : 0, dt * 0.35);
    setGauge('g-aux', S.bAux, 'kg/cm²'); setGauge('g-mr', S.bMr, 'kg/cm²');
    S.bPan = approach(S.bPan ?? 0, r >= 5 ? 1 : 0, dt * 1.2);
    const arm = document.getElementById('bp-arm'), hd = document.getElementById('bp-head');
    if (arm) {
      const hy = 176 - S.bPan * 70, ky = (188 + hy) / 2, kx = 790 + 20 + S.bPan * 26;
      arm.setAttribute('d', `M860 188 L${kx} ${ky} L790 ${hy}`); hd.setAttribute('y1', hy); hd.setAttribute('y2', hy);
    }
    S.mcAng = ((S.mcAng || 0) + 260 * dt) % 360;
    document.querySelectorAll('#scene .rotm-s').forEach((g, i) => { const n = i === 0 ? 2 : 10; g.setAttribute('transform', (r >= n && !(i === 0 && r >= 11)) ? `rotate(${S.mcAng})` : ''); });
  },
};

/* ---------- 3. 공기 계통도 ---------- */
SC.airsys = {
  cams: { src: [420, 300, 900], brake: [1050, 520, 1000] },
  sigx: S => [S.mode].join(),
  build(S) {
    const brk = S.mode === 'brake' || S.mode === 'emg';
    let h = T(24, 34, '공기 계통도 · CM → MR → 제동 · 출입문 · 공기스프링', 'ttl');
    // CM
    h += SP('cm', 'cm', 1, SBOX(40, 150, 120, 80, 'CM', '공기압축기', 'AC 440V 구동') + MOTOR(100, 270, 16));
    h += SW('M160 190 H240', '압축공기 (수분 포함)', 'pipe') + SFL('M160 190 H240', 'air', 1, '압축공기 (수분 포함)');
    h += SP('dryer', 'cm', 2, SBOX(240, 150, 110, 80, '제습장치', 'Dryer', '수분 · 유분 제거'));
    h += SW('M350 190 H420', '건조 공기', 'pipe') + SFL('M350 190 H420', 'air', 2, '건조 공기');
    h += SP('mr', 'mr', 3, `<rect class="tank-s" x="420" y="160" width="170" height="60" rx="30"/>${T(505, 196, 'MR 주공기통', 'bs', 'middle')}`);
    h += SP('sv', 'mr', 3, `<path class="sw" d="M505 160 V140 M497 140 h16 l-8 -14 z"/>`) + T(520, 132, '안전변 (과압 배출)', 'tiny');
    h += SP('gov', 'cm', 3, `<rect class="sbox" x="420" y="70" width="110" height="40"/>${T(475, 94, '조압기 Gov', 'bs', 'middle')}`) + SW('M475 110 V160', 'MR 압력 감지', 'pipe');
    h += SW('M420 90 H100 V150', '조압기 → CM 기동/정지 지령', 'ctrl') + SFL('M420 90 H100 V150', 'ctrl2', 3, '8kg/cm² 이하 CM 기동 · 9kg/cm² 도달 정지');
    h += T(260, 82, '8 이하 기동 · 9 도달 정지', 'tiny', 'middle');
    h += GAUGE('g-mr2', 680, 120, 44, 'MR 압력', 10, 'kg/cm²');
    // MR관
    h += SW('M590 190 H640 V300 H1570', '주공기관 (MR관) 8~9 kg/cm² · 전 차량 관통', 'pipe thick') + SFL('M590 190 H640 V300 H1570', 'air', 4, '주공기관 MR 8~9 kg/cm²');
    [880, 1260].forEach(x => (h += `<path class="sw" d="M${x} 288 V312 M${x + 8} 288 V312"/>` + T(x + 4, 330, '밀착연결기', 'tiny dim', 'middle')));
    h += T(1560, 290, 'MR관 → 다음 차량', 'tiny', 'end');
    // 제동: 체크밸브 → SR → BCU(중계밸브) → BC
    h += SW('M700 300 V420', 'MR → 체크밸브', 'pipe') + SFL('M700 300 V420', 'air', 5, 'MR → 체크밸브 → SR');
    h += SP('ckv', 'bcu', 5, `<path class="sbox" d="M688 380 h24 l-12 16 z"/>`) + T(720, 392, '체크밸브 (역류 방지)', 'tiny');
    h += SP('sr', 'bcu', 5, `<rect class="tank-s" x="640" y="420" width="120" height="50" rx="25"/>${T(700, 450, 'SR 공급공기통', 'bs', 'middle')}`);
    h += SW('M760 445 H860', 'SR → 중계밸브 (제동용 공기)', 'pipe') + SFL('M760 445 H860', 'air', 7, 'SR 공기 → 중계밸브');
    h += SP('bcu', 'bcu', 6, SBOX(860, 400, 170, 100, 'BCU 제동제어', 'EP밸브 · 중계밸브', 'AC압(하중) 보정'));
    h += SW('M80 640 H940 V500', '제동 지령 (전기 신호)', 'ctrl') + SFL('M80 640 H940 V500', 'ctrl2', 6, '제동 지령 (상용 1~7단 · 비상)');
    h += SP('handle', 'tc', 6, SBOX(40, 600, 120, 70, '제동핸들', '운전실', '상용 · 비상')) ;
    h += SW('M1030 450 H1120 V560', 'BC 압력 (제동 단수 · 하중에 비례)', 'pipe') + SFL('M1030 450 H1120 V560', 'air', 7, 'BC 압력 (제동 단수 · 하중에 비례)', brk ? '' : '');
    h += SP('bct', 'bc', 8, `<rect class="sbox" x="1080" y="560" width="80" height="40"/>${T(1120, 585, 'BC', 'bt sm2', 'middle')}<line class="sw thick" x1="1160" y1="580" x2="1200" y2="580"/><rect class="shoe-s" x="1200" y="562" width="12" height="36"/><circle class="smot" cx="1262" cy="580" r="48"/>`) + T(1262, 648, '답면제동 (제륜자 → 차륜)', 'tiny', 'middle');
    h += SW('M1120 520 H1400 V560', 'BC 압력 → 디스크 캘리퍼', 'pipe') + SFL('M1120 520 H1400 V560', 'air', 8, 'BC 압력 → 디스크 캘리퍼');
    h += SP('bcd', 'disc', 8, `<rect class="sbox" x="1360" y="560" width="80" height="34"/>${T(1400, 582, 'BC', 'bt sm2', 'middle')}<rect class="shoe-s" x="1450" y="610" width="10" height="50"/><rect class="sbox" x="1466" y="590" width="8" height="90"/><rect class="shoe-s" x="1480" y="610" width="10" height="50"/><path class="sw" d="M1400 594 V600 H1455 M1400 600 V700 H1485 V660"/>`) + T(1470, 700, '디스크제동 (라이닝 → 디스크)', 'tiny', 'middle');
    h += SW('M1120 520 H1120', '') + SP('exh', 'bcu', 9, `<path class="sw" d="M1030 480 H1060 V520"/><path class="sw" d="M1050 520 h20 M1054 526 h12"/>`) + T(1064, 540, '완해 시 배기', 'tiny', 'middle');
    // 출입문 · 공기스프링 · 기적
    h += SW('M1200 300 V220', 'MR → 감압밸브 → 출입문', 'pipe') + SFL('M1200 300 V220', 'air', 10, '감압된 공기 → 출입문 엔진');
    h += SP('dmv', 'dmv', 10, SBOX(1150, 150, 100, 70, 'DMV', '출입문 전자밸브', '→ 도어엔진'));
    h += SW('M1380 300 V220', 'MR → LV(높이조정밸브) → 공기스프링', 'pipe') + SFL('M1380 300 V220', 'air', 10, 'LV → 공기스프링');
    h += SP('asp', 'blend', 10, SBOX(1320, 150, 120, 70, '공기스프링', 'LV 높이조정밸브', '하중 → AS압')) ;
    h += SW('M1440 185 H1480 V400 H1030', '공기스프링 압력 = 하중 신호 → BCU 응하중', 'ctrl') + SFL('M1440 185 H1480 V400 H1030', 'ctrl2', 10, '응하중 신호 (AS압) → BCU');
    h += SW('M1530 300 V220', 'MR → 기적', 'pipe') + SP('horn', 'cm', 10, `<path class="sbox" d="M1510 220 h40 l12 -40 h-64 z"/>`) + T(1530, 170, '기적', 'tiny', 'middle');
    h += T(1556, 744, '배관을 누르면 압력이 보입니다', 'tiny dim', 'end');
    return h;
  },
  tick(dt, S) {
    const r = S.reveal == null ? 99 : S.reveal;
    S.aMr = approach(S.aMr || 0, r >= 3 ? 9 : 0, dt * 0.4); setGauge('g-mr2', S.aMr, 'kg/cm²');
    S.mcAng = ((S.mcAng || 0) + 260 * dt) % 360;
    document.querySelectorAll('#scene .rotm-s').forEach(g => g.setAttribute('transform', `rotate(${S.mcAng})`));
    const sh = document.querySelectorAll('#scene .shoe-s'); const k = r >= 7 && r < 9 ? 1 : 0;
    sh.forEach((e, i) => e.setAttribute('transform', `translate(${i === 0 ? k * 6 : i === 1 ? k * 4 : -k * 4} 0)`));
  },
};

/* =========================================================
   도시철도시스템 일반
   ========================================================= */
/* 도시철도 시스템 구성 (역 단면) */
SC.urban = {
  cams: { station: [800, 380, 1000], tunnel: [1250, 500, 800] },
  build(S) {
    let h = T(24, 34, '도시철도 시스템 구성 · 지하 정거장 단면', 'ttl');
    h += `<path class="ground" d="M0 150 H1600"/>` + T(1580, 142, '지표면', 'tiny dim', 'end');
    // 출입구 · 대합실 · 승강장
    h += SP('ent', 'station', 1, `<path class="sbox" d="M120 150 V110 H230 V150 M140 150 L260 260"/><path class="sw" d="M150 160 l12 12 h12 l12 12 h12 l12 12 h12 l12 12"/>`) + T(175, 100, '출입구', 'tiny', 'middle');
    h += SP('conc', 'station', 2, `<rect class="zone2" x="260" y="200" width="760" height="110"/>`) + T(280, 222, '대합실 (Concourse)', 'lbl b');
    h += SP('afc', 'afc', 2, [430, 470, 510, 550].map(x => `<rect class="sbox" x="${x}" y="260" width="16" height="50"/>`).join('') + `<rect class="sbox" x="330" y="250" width="60" height="60"/>`) + T(490, 250, 'AFC 게이트', 'tiny', 'middle') + T(360, 244, '발매기', 'tiny', 'middle');
    h += SP('esc', 'station', 3, `<path class="sbox" d="M700 310 L840 430 H870 L730 310 Z"/>`) + T(800, 330, '계단 · 에스컬레이터', 'tiny');
    // 승강장 + PSD
    h += `<rect class="zone2" x="180" y="430" width="1240" height="230"/>`;
    h += `<path class="sw" d="M180 560 H900"/>` + T(200, 552, '승강장', 'lbl b');
    h += SP('psd', 'psd', 4, Array.from({ length: 8 }, (_, i) => `<rect class="psd-s" x="${240 + i * 80}" y="470" width="60" height="90"/><line class="sw" x1="${270 + i * 80}" y1="470" x2="${270 + i * 80}" y2="560"/>`).join('')) + T(560, 462, '승강장안전문 (PSD)', 'tiny', 'middle');
    // 열차 · 강체가선 · 선로
    h += RAIL2D(180, 1420, 640, 34, { ballast: 0 });
    h += SP('rigid', 'rigid', 5, `<rect class="sbox" x="180" y="436" width="1240" height="8"/>`) + T(1410, 430, '강체가선 DC 1,500V', 'tiny', 'end');
    h += car311(220, 495, 300, 100, 'TC', { id: 'u-car0', uf: false }) + car311(526, 495, 300, 100, 'M', { id: 'u-car1', uf: false }) + car311(832, 495, 300, 100, 'Mp', { id: 'u-car2', uf: false });
    // 신호 · 통신 · 전력
    h += SP('sigeq', 'signal', 6, `<rect class="sbox" x="1180" y="560" width="30" height="80"/><circle class="lamp-c" cx="1195" cy="580" r="8"/><circle class="lamp-c" cx="1195" cy="604" r="8"/><path class="sw" d="M1140 636 H1260"/>`) + T(1195, 548, '신호 (ATC · 궤도회로)', 'tiny', 'middle');
    h += SP('radio', 'comm', 7, `<path class="sw" d="M1300 450 V540 M1300 450 l-16 -20 M1300 450 l16 -20 M1288 470 a16 16 0 0 1 24 0"/>`) + T(1300, 420, '열차무선 LTE-R', 'tiny', 'middle');
    h += SP('ss', 'ssdc', 8, SBOX(1120, 200, 180, 90, '변전소', '22.9kV → DC 1,500V', '급전 · 배전'));
    h += SW('M1210 290 V436', 'DC 1,500V 급전 → 강체가선') + SFL('M1210 290 V436', 'elec', 8, 'DC 1,500V 급전');
    h += SP('occ', 'occ', 9, SBOX(1340, 60, 220, 70, '종합관제센터', 'OCC · 열차·전력·신호 감시'));
    h += SW('M1450 130 V240 H1300 M1450 240 V440 H1300 M1450 300 H1210', '관제 통신망 (광 전송망)', 'ctrl') + SFL('M1450 130 V240 H1300 M1450 240 V440 H1300 M1450 300 H1210', 'ctrl2', 9, '관제 ↔ 역 · 열차 · 변전소');
    h += T(800, 720, '차량 · 선로 · 전기 · 신호 · 통신 · 정거장 설비가 하나의 시스템으로 운영됩니다', 'tiny', 'middle');
    return h;
  },
};

/* 폐색 방식: 고정폐색 vs 이동폐색(CBTC) */
SC.block = {
  cams: {},
  sigx: S => S.blk,
  build(S) {
    const mv = S.blk === 'moving';
    let h = T(24, 34, mv ? '이동폐색 (CBTC) · 무선으로 열차 위치를 주고받음' : '고정폐색 · 궤도회로로 나눈 구간마다 열차 1대', 'ttl');
    const y = 420;
    h += RAIL2D(20, 1580, y, 19.5);
    if (!mv) {
      for (let i = 0; i <= 6; i++) { const x = 40 + i * 250; h += `<path class="sw" d="M${x} ${y - 8} V${y + 20}"/>` + (i < 6 ? T(x + 125, y + 44, `${i + 1}폐색`, 'tiny', 'middle') : ''); h += `<g class="sig-g" data-i="${i}"><line class="sw" x1="${x}" y1="${y - 8}" x2="${x}" y2="${y - 70}"/><circle class="sig-l" id="sg${i}" cx="${x}" cy="${y - 80}" r="9"/></g>`; }
      h += T(800, 520, '선행 열차가 있는 폐색구간에는 진입할 수 없음 → 열차 간격 = 폐색구간 길이 단위', 'tiny', 'middle');
    } else {
      h += SP('zc', 'occ', 1, SBOX(640, 100, 320, 70, 'ZC 지역제어장치', '선행열차 위치 → 이동권한(MA) 계산'));
      h += T(800, 520, '후속 열차는 선행 열차 꼬리 + 안전거리까지 접근 가능 → 운전시격 단축', 'tiny', 'middle');
      h += `<path id="ma-line" class="flow regen" d="M0 0"/>`;
      h += `<path id="radio1" class="flow ctrl" d="M0 0"/><path id="radio2" class="flow ctrl" d="M0 0"/>`;
    }
    h += `<g id="blk-a">${car311(0, y - 81, 180, 56, 'TC', { id: 'blk-ta', uf: false, flip: true })}</g>`;
    h += `<g id="blk-b">${car311(0, y - 81, 180, 56, 'TC', { id: 'blk-tb', uf: false, flip: true })}</g>`;
    h += T(800, 620, mv ? '열차 → ZC: 위치·속도 / ZC → 열차: 이동권한 (초록 = 진행 가능 거리)' : '빨강 = 정지(점유) · 노랑 = 주의 · 초록 = 진행', 'tiny dim', 'middle');
    return h;
  },
  tick(dt, S) {
    S.blkT = ((S.blkT || 0) + dt) % 24;
    const y = 420, L = 1560;
    const xa = 40 + ((S.blkT / 24) * L * 1.4 + 500) % (L + 200) - 100, mv = S.blk === 'moving';
    let xb;
    const occA = Math.floor((xa - 40) / 250);
    if (mv) xb = xa - 420; else xb = 40 + (occA - 1) * 250 - 20;
    const ga = document.getElementById('blk-a'), gb = document.getElementById('blk-b');
    if (ga) ga.setAttribute('transform', `translate(${xa - 180} 0)`);
    if (S.blkB == null || Math.abs(S.blkB - xb) > 600) S.blkB = xb; else S.blkB = approach(S.blkB, Math.min(xb, xa - 230), dt * 1.2);
    if (gb) gb.setAttribute('transform', `translate(${S.blkB - 180} 0)`);
    if (!mv) {
      const occ = new Set([occA, Math.floor((xa - 220) / 250), Math.floor((S.blkB - 40) / 250), Math.floor((S.blkB - 220) / 250)]);
      for (let i = 0; i <= 6; i++) { const c = document.getElementById('sg' + i); if (!c) continue; c.setAttribute('class', 'sig-l ' + (occ.has(i) ? 'r' : occ.has(i + 1) ? 'y' : 'g')); }
    } else {
      const ma = document.getElementById('ma-line'); if (ma) ma.setAttribute('d', `M${S.blkB} ${y - 90} H${xa - 200}`);
      const r1 = document.getElementById('radio1'), r2 = document.getElementById('radio2');
      if (r1) r1.setAttribute('d', `M${xa - 90} ${y - 76} L800 170`); if (r2) r2.setAttribute('d', `M800 170 L${S.blkB - 90} ${y - 76}`);
    }
  },
};

/* 승강장안전문 PSD */
SC.psd = {
  cams: { door: [800, 400, 900] },
  sigx: S => S.door,
  build(S) {
    const op = S.door;
    let h = T(24, 34, '승강장안전문 (PSD) · 차량 출입문과 연동', 'ttl');
    h += `<path class="sw" d="M40 620 H1560"/>` + T(60, 650, '승강장', 'lbl b');
    h += `<g opacity=".45">${car311(160, 220, 1280, 300, 'M', { id: 'psd-car', uf: false })}</g>`;
    h += SP('psdw', 'psd', 1, `<rect class="sbox" x="120" y="300" width="1360" height="14"/>` + [0.13, 0.37, 0.63, 0.87].map(k => {
      const c = 160 + 1280 * k, w = 110, dx = op ? w / 2 - 6 : 0;
      return `<rect class="psd-s ${op ? 'open' : ''}" x="${c - w / 2 - dx}" y="314" width="${w / 2}" height="306"/><rect class="psd-s ${op ? 'open' : ''}" x="${c + dx}" y="314" width="${w / 2}" height="306"/>`;
    }).join('') + [0.25, 0.5, 0.75].map(k => `<rect class="psd-fix" x="${160 + 1280 * k - 90}" y="314" width="180" height="306"/>`).join(''));
    h += SP('psdc', 'psd', 2, SBOX(1300, 80, 240, 80, 'PSC 제어반', '차량 출입문 신호 수신', '→ PSD 개폐'));
    h += SW('M1420 160 V300', '차량 출입문 신호 ↔ PSD 제어', 'ctrl') + SFL('M1420 160 V300', 'ctrl2', 2, '출입문 열림/닫힘 신호');
    h += SP('psens', 'psd', 3, `<path class="sw" d="M200 600 H1400" stroke-dasharray="4 6"/>`) + T(800, 596, '장애물 감지 센서 (끼임 시 재개방)', 'tiny', 'middle');
    h += T(800, 700, op ? '정위치 정차 → 차량 문과 PSD가 함께 열림' : '출발 전: PSD와 차량 문이 모두 닫혀야 출발 가능', 'tiny', 'middle');
    return h;
  },
};

/* 종합관제 */
SC.occ = {
  build(S) {
    let h = T(24, 34, '종합관제센터 (OCC) · 열차 · 전력 · 신호 · 통신을 한곳에서', 'ttl');
    h += SP('occc', 'occ', 1, `<rect class="sbox" x="560" y="80" width="480" height="200"/>` + [0, 1, 2, 3].map(i => `<rect class="sbox" x="${590 + i * 110}" y="110" width="90" height="56"/>`).join('') + T(800, 200, '대형 표시반 · 관제사 콘솔', 'bs', 'middle') + T(800, 230, '열차 운행 · 전력 SCADA · 설비', 'bs', 'middle'));
    h += T(800, 70, 'OCC 종합관제센터', 'lbl b', 'middle');
    const N = [['ats', 'ats', 180, 420, 'ATS 열차자동감시', '열차 위치 · 진로 제어', 2], ['scada', 'ssdc', 520, 470, '전력 SCADA', '변전소 원격 감시·제어', 3], ['tr', 'comm', 1080, 470, '열차무선 · 방송', '기관사 ↔ 관제사', 4], ['fac', 'station', 1420, 420, '역무 · 설비', 'AFC · 승강기 · 방재', 5]];
    N.forEach(([id, p, x, y, t, s, n]) => {
      h += SP(id, p, n, SBOX(x - 110, y, 220, 70, t, s));
      h += SW(`M800 280 V340 H${x} V${y}`, '광 전송망 (관제 통신)', 'ctrl') + SFL(`M800 280 V340 H${x} V${y}`, 'ctrl2', n, `관제 ↔ ${t}`);
    });
    h += car311(560, 640, 220, 60, 'TC', { id: 'occ-t1', uf: false }) + car311(784, 640, 220, 60, 'M', { id: 'occ-t2', uf: false });
    h += SW('M1080 540 V600 H1000', '무선', 'ctrl') + SW('M180 490 V610 H560', '궤도회로 · 신호', 'ctrl');
    h += `<path class="sw" d="M40 740 H1560"/>`;
    return h;
  },
};

/* ---------- 기존 장면의 전선에 전압 표시 붙이기 ---------- */
const VOLT = {
  energy: { 'f-th': '증기 (열에너지 → 기계에너지)', 'f-nu': '증기 (핵분열 열)', 'f-hy': '물의 위치에너지' },
  grid: {
    'f-tx': '송전선 345kV (초고압 3상 교류)', 'f-bus': '수전 154kV (한전 → 전철변전소)', 'f-dac': '154kV 수전 → 교류 전철변전소', 'f-ddc': '22.9kV 수전 → 직류 전철변전소',
    'f-fm': 'AC 25kV · M상 급전', 'f-ft': 'AC 25kV · T상 급전', 'f-fd': 'DC 1,500V 급전', 'f-afm': '급전선 AF · AC 25kV (AT 급전: 전차선과 반대 위상)', 'f-aft': '급전선 AF · AC 25kV (AT 급전)',
    'f-cm': '전차선 AC 25,000V (M상)', 'f-ct': '전차선 AC 25,000V (T상)', 'f-cd1': '전차선 DC 1,500V', 'f-cd2': '전차선 DC 1,500V', 'f-pa': 'Pan 집전 AC 25,000V', 'f-pb': 'Pan 집전 DC 1,500V',
    'f-ra': '귀선 전류 (레일 → 변전소, 0V 부근)', 'f-rb': '귀선 전류 (레일 → 변전소)',
  },
};
