/* =========================================================
   EMU CODEX 장면 3 — 출입문 · 승강장안전문 · 구동방식 · 차종별 구조
   ========================================================= */
const lerp = (a, b, k) => a + (b - a) * k;

/* ---------- 출입문 장치 (차내에서 본 모습, 공기식 도어엔진) ---------- */
SC.door = {
  cams: { engine: [800, 170, 1100], leaf: [800, 430, 1000] },
  sigx: S => [S.door, S.mode].join(),
  build(S) {
    const op = S.door;
    let h = T(24, 34, '출입문 장치 · 공기식 도어엔진 (차내에서 본 모습)', 'ttl');
    // 공기 공급
    h += SP('mrd', 'mr', 0, `<rect class="tank-s" x="40" y="100" width="100" height="44" rx="22"/>`) + T(90, 126, 'MR', 'bs', 'middle') + T(90, 162, '8~9kg/cm²', 'tiny', 'middle');
    h += SW('M140 122 H170', 'MR 공기', 'pipe') + SP('regv', 'dmv', 0, `<rect class="sbox" x="170" y="104" width="60" height="36"/>${T(200, 126, '감압', 'bs', 'middle')}`) + T(200, 162, '감압밸브', 'tiny', 'middle');
    h += SW('M230 122 H260', '감압된 출입문용 공기', 'pipe');
    h += SP('dmv', 'dmv', 1, `<rect class="sbox" x="260" y="88" width="160" height="80"/>${T(340, 116, 'DMV', 'bt sm2', 'middle')}${T(340, 134, '출입문 전자밸브', 'bs', 'middle')}<rect class="sbox" x="272" y="146" width="40" height="14"/><rect class="sbox" x="368" y="146" width="40" height="14"/>`) + T(292, 182, '열림 코일', 'tiny', 'middle') + T(388, 182, '닫힘측', 'tiny', 'middle');
    // 열림관 / 닫힘관
    h += SW('M420 104 H440 V58 H1236 V118', '열림측 공기 → 피스톤을 왼쪽으로', 'pipe') + SW('M420 152 H460 V78 H964 V118', '닫힘측 공기 → 피스톤을 오른쪽으로', 'pipe');
    h += T(840, 52, '열림관', 'tiny', 'middle') + T(712, 72, '닫힘관', 'tiny', 'middle');
    h += SFL('M230 122 H260', 'air', 1, '') + (op ? SFL('M420 104 H440 V58 H1236 V118', 'air', 2, '열림측 공기') : SFL('M420 152 H460 V78 H964 V118', 'air', 4, '닫힘측 공기'));
    // 도어엔진 실린더
    h += SP('engine', 'door', 2, `<rect class="sbox" x="980" y="96" width="240" height="44" rx="4"/><line class="sw" x1="980" y1="100" x2="1220" y2="100"/>`) + T(1100, 92, '도어엔진 (공기 실린더)', 'tiny b', 'middle');
    h += `<rect id="dr-piston" class="piston" x="1172" y="100" width="16" height="36"/>`;
    h += SP('cushion', 'door', 3, `<rect class="cush" x="980" y="104" width="20" height="28"/><rect class="cush" x="1200" y="104" width="20" height="28"/><path class="sw" d="M990 104 V90 M1210 104 V90"/><path class="sw" d="M985 86 l5 4 l5 -4 M1205 86 l5 4 l5 -4"/>`) + T(990, 160, '쿠션', 'tiny', 'middle') + T(1210, 160, '쿠션', 'tiny', 'middle');
    // 랙 · 피니언
    h += `<g id="dr-rackU"><line class="rod" x1="660" y1="118" x2="1180" y2="118"/><path class="teeth" d="${Array.from({ length: 30 }, (_, i) => `M${700 + i * 9} 122 v5`).join(' ')}"/><line class="rod" x1="660" y1="118" x2="660" y2="214"/></g>`;
    h += `<g id="dr-rackL"><line class="rod" x1="600" y1="160" x2="940" y2="160"/><path class="teeth" d="${Array.from({ length: 34 }, (_, i) => `M${620 + i * 9} 151 v5`).join(' ')}"/><line class="rod" x1="940" y1="160" x2="940" y2="214"/></g>`;
    h += SP('pinion', 'door', 2, `<g transform="translate(780 139)"><circle class="smot" r="15"/><g id="dr-pin"><path class="sw" d="M-12 0 H12 M0 -12 V12"/></g></g>`) + T(780, 186, '피니언', 'tiny', 'middle');
    h += T(560, 114, '랙(위) → 왼쪽 문', 'tiny', 'end') + T(560, 164, '랙(아래) → 오른쪽 문', 'tiny', 'end');
    // 도어 레일 · 포켓
    h += `<line class="drail" x1="470" y1="214" x2="1130" y2="214"/>` + T(1136, 218, '도어 레일 · 행거', 'tiny');
    h += `<rect class="pocket" x="470" y="226" width="176" height="450"/><rect class="pocket" x="954" y="226" width="176" height="450"/>` + T(558, 700, '문 집(포켓)', 'tiny dim', 'middle') + T(1042, 700, '문 집(포켓)', 'tiny dim', 'middle');
    const leaf = (id, x) => `<g id="${id}"><rect class="leafb" x="${x}" y="226" width="154" height="440"/><rect class="swin" x="${x + 22}" y="262" width="110" height="170" rx="3"/><circle class="roller" cx="${x + 30}" cy="214" r="7"/><circle class="roller" cx="${x + 124}" cy="214" r="7"/><line class="sw" x1="${x + 30}" y1="221" x2="${x + 30}" y2="226"/><line class="sw" x1="${x + 124}" y1="221" x2="${x + 124}" y2="226"/></g>`;
    h += SP('door', 'door', 2, leaf('dr-L', 646) + leaf('dr-R', 800) + `<line id="dr-eL" class="edge" x1="800" y1="232" x2="800" y2="660"/><line id="dr-eR" class="edge" x1="800" y1="232" x2="800" y2="660"/>`);
    h += T(800, 456, '', 'tiny');
    h += `<line class="floor" x1="440" y1="670" x2="1160" y2="670"/><rect class="sill" x="646" y="666" width="308" height="8"/>` + T(800, 692, '하부 가이드 레일 (문턱)', 'tiny', 'middle');
    h += T(1170, 450, '끼임 방지 고무', 'tiny');
    // 닫힘 검지 DS
    h += SP('dsx', 'dsw', 5, `<rect class="sbox" x="1000" y="236" width="70" height="28"/>${T(1035, 255, 'DS', 'bs', 'middle')}`) + T(1035, 280, '닫힘 검지', 'tiny', 'middle');
    // 제어 (왼쪽)
    h += SP('zvr', 'zvr', 1, SBOX(40, 300, 240, 64, 'ZVR', '정지속도 계전기 (정차 확인)'));
    h += SP('dsw', 'dsw', 1, SBOX(40, 400, 240, 64, '출입문 스위치', '운전실 열림 · 닫힘 취급'));
    h += `<text id="door-v" class="tiny b" x="160" y="290" text-anchor="middle">현재 속도 0 km/h</text>`;
    h += SW('M280 332 H330 V168', '정차 확인 (ZVR 동작)', 'ctrl') + SW('M280 432 H350 V168', '열림/닫힘 지령 → DMV', 'ctrl');
    h += SFL('M280 332 H330 V168', 'ctrl2', 1, 'ZVR 정차 확인') + SFL('M280 432 H350 V168', 'ctrl2', 1, '열림 지령 → DMV 여자');
    // 연동 (오른쪽)
    h += SW('M1070 250 H1300 V300', '모든 문 닫힘 신호 (DS 직렬)', 'ctrl') + (!op ? SFL('M1070 250 H1300 V300', 'ctrl2', 5, '모든 문 닫힘 신호') : '');
    h += SP('dir', 'dir', 5, SBOX(1250, 300, 310, 64, 'DIR (출입문 연동)', '모든 문 닫힘 → 표시등 소등 · 역행 허용'));
    h += SP('pwrc', 'dir', 5, SBOX(1250, 400, 310, 56, '역행(동력) 회로', op ? '차단 — 출입문 열림' : '허용'), op ? 'off' : '');
    h += SP('lampd', 'dir', 0, `<circle class="lamp-c ${op ? 'on' : ''}" cx="1290" cy="520" r="11"/>`) + T(1310, 524, op ? '측등 점등 (문 열림 중)' : '측등 꺼짐 = 모든 문 닫힘 확인 → DIR 여자 · 역행 허용', 'tiny');
    h += T(1405, 600, op ? '출입문 열림' : '출입문 닫힘', 'dv-big', 'middle');
    return h;
  },
  tick(dt, S) {
    const e = document.getElementById('door-v'); if (e) e.textContent = `현재 속도 ${S.v.toFixed(0)} km/h`;
    const tgt = S.door ? 1 : 0, prev = S.doorK || 0;
    // 끝부분 쿠션: 감속
    const near = tgt ? prev > 0.82 : prev < 0.18;
    const sp = near ? 0.35 : 1.1;
    S.doorK = Math.abs(tgt - prev) < 0.002 ? tgt : prev + Math.sign(tgt - prev) * Math.min(Math.abs(tgt - prev), sp * dt);
    const k = S.doorK, d = 154 * k;
    const set = (id, tr) => { const g = document.getElementById(id); if (g) g.setAttribute('transform', tr); };
    set('dr-L', `translate(${-d} 0)`); set('dr-eL', `translate(${-d} 0)`); set('dr-R', `translate(${d} 0)`); set('dr-eR', `translate(${d} 0)`);
    set('dr-rackU', `translate(${-d} 0)`); set('dr-rackL', `translate(${d} 0)`); set('dr-piston', `translate(${-d} 0)`);
    set('dr-pin', `rotate(${-d / 15 * 57.3})`);
    const cu = document.getElementById('p-cushion'); if (cu) cu.classList.toggle('busy', near && Math.abs(tgt - k) > 0.01);
  },
};

/* ---------- 승강장안전문 (승강장에서 본 모습) ---------- */
SC.psd = {
  cams: { head: [800, 150, 1000] },
  sigx: S => [S.door, S.psdObs].join(),
  build(S) {
    let h = T(24, 34, '승강장안전문 (PSD) · 승강장에서 본 구조', 'ttl');
    // 뒤쪽 차량 (차량 출입문)
    h += `<g class="ghost"><rect class="body" x="120" y="250" width="1360" height="420"/>${[350, 1250].map(x => `<rect class="swin" x="${x - 110}" y="300" width="220" height="150" rx="4"/>`).join('')}<rect class="dframe" x="657" y="270" width="286" height="400"/><g id="ps-cd"><rect class="leafb" x="657" y="272" width="143" height="396"/><rect class="leafb" x="800" y="272" width="143" height="396"/></g></g>`;
    h += T(1470, 244, '열차 (차량 출입문 1.3m)', 'tiny dim', 'end');
    // 상부 하우징
    h += SP('psh', 'psd', 1, `<rect class="sbox" x="100" y="70" width="1400" height="130"/>`) + T(112, 88, '상부 하우징 (점검 덮개를 연 모습)', 'tiny');
    h += SP('dcu', 'psd', 2, SBOX(130, 100, 170, 80, 'DCU', '문 제어장치'));
    h += SP('motor', 'psd', 3, `<rect class="sbox" x="340" y="112" width="70" height="56"/>${T(375, 144, 'M', 'bt sm2', 'middle')}`) + T(375, 186, 'BLDC 모터', 'tiny', 'middle');
    h += SW('M300 140 H340', '모터 구동 전원 (DCU 제어)', 'ctrl') + SFL('M300 140 H340', 'ctrl2', 3, 'DCU → 모터 구동');
    h += SP('belt', 'psd', 3, `<g transform="translate(450 140)"><circle class="smot" r="22"/><g id="ps-p1"><path class="sw" d="M-16 0 H16 M0 -16 V16"/></g></g><g transform="translate(1150 140)"><circle class="smot" r="22"/><g id="ps-p2"><path class="sw" d="M-16 0 H16 M0 -16 V16"/></g></g><path id="ps-belt" class="belt" d="M450 118 H1150 M450 162 H1150"/><path class="sw" d="M410 140 H428"/>`) + T(800, 112, '치형 벨트 (위 → 왼쪽 문 · 아래 → 오른쪽 문)', 'tiny', 'middle');
    h += SP('lock', 'psd', 2, `<rect class="sbox" x="770" y="168" width="60" height="26"/>`) + T(800, 186, '잠금', 'tiny', 'middle');
    h += SP('mrel', 'psd', 6, `<rect class="sbox" x="1230" y="100" width="120" height="70"/>${T(1290, 130, '수동 개방', 'bs', 'middle')}${T(1290, 148, '레버 · 키', 'bs', 'middle')}`);
    h += SP('psc', 'psd', 2, SBOX(1370, 96, 120, 84, 'PSC', '역 제어반', '↔ 신호·차량'));
    h += `<line class="drail" x1="200" y1="204" x2="1400" y2="204"/>`;
    // 고정문 · 가동문 · 비상문
    h += SP('fixd', 'psd', 1, `<rect class="psd-fix2" x="230" y="210" width="339" height="460"/><rect class="psd-fix2" x="1031" y="210" width="339" height="460"/>`) + T(400, 690, '고정문', 'tiny', 'middle') + T(1200, 690, '고정문', 'tiny', 'middle');
    const leaf = (id, x) => `<g id="${id}"><rect class="psd-leaf" x="${x}" y="210" width="231" height="456"/><rect class="swin2" x="${x + 16}" y="230" width="199" height="390"/><circle class="roller" cx="${x + 40}" cy="204" r="7"/><circle class="roller" cx="${x + 190}" cy="204" r="7"/><line class="rod" x1="${x + (id === 'ps-L' ? 40 : 190)}" y1="${id === 'ps-L' ? 118 : 162}" x2="${x + (id === 'ps-L' ? 40 : 190)}" y2="197"/></g>`;
    h += SP('psleaf', 'psd', 3, leaf('ps-L', 569) + leaf('ps-R', 800));
    h += T(800, 690, '가동문 (열차 출입문 위치)', 'tiny b', 'middle');
    h += SP('eed', 'psd', 6, `<rect class="psd-leaf" x="1380" y="210" width="110" height="460"/><path class="sw" d="M1475 440 h-30"/><path class="zone2" d="M1380 670 A110 110 0 0 1 1490 560"/>`) + T(1435, 702, '비상문 (밀어서 개방)', 'tiny', 'middle');
    h += SP('sens', 'psd', 4, `<line class="beam" x1="580" y1="640" x2="1020" y2="640"/><line class="beam" x1="580" y1="560" x2="1020" y2="560"/><rect class="sbox" x="570" y="550" width="10" height="100"/><rect class="sbox" x="1020" y="550" width="10" height="100"/>`) + T(1036, 600, '장애물 검지 센서', 'tiny');
    if (S.psdObs) h += `<rect class="obst" x="780" y="560" width="40" height="100"/>` + T(800, 548, '장애물!', 'tiny b', 'middle');
    h += `<line class="floor" x1="40" y1="670" x2="1560" y2="670"/>` + T(60, 700, '승강장', 'lbl b');
    // 신호 흐름
    h += SW('M1430 180 V230 H1500', '') + SW('M1370 138 H1330 V60 H215 V100', '차량 출입문 열림/닫힘 신호 → DCU', 'ctrl') + SFL('M1370 138 H1330 V60 H215 V100', 'ctrl2', 2, '열림/닫힘 지령 (PSC → DCU)');
    return h;
  },
  tick(dt, S) {
    const tgt = (S.door || S.psdObs) ? 1 : 0;
    const prev = S.psdK || 0;
    S.psdK = Math.abs(tgt - prev) < .002 ? tgt : prev + Math.sign(tgt - prev) * Math.min(Math.abs(tgt - prev), 0.55 * dt);
    S.carK = approach(S.carK || 0, S.door ? 1 : 0, dt * 1.6);
    const d = 225 * S.psdK, set = (id, tr) => { const g = document.getElementById(id); if (g) g.setAttribute('transform', tr); };
    set('ps-L', `translate(${-d} 0)`); set('ps-R', `translate(${d} 0)`);
    set('ps-p1', `rotate(${d * 2.6})`); set('ps-p2', `rotate(${d * 2.6})`);
    const b = document.getElementById('ps-belt'); if (b) b.style.strokeDashoffset = -d;
    const cd = document.getElementById('ps-cd'); if (cd) { const c = cd.children; c[0].setAttribute('transform', `translate(${-140 * S.carK} 0)`); c[1].setAttribute('transform', `translate(${140 * S.carK} 0)`); }
  },
};

/* ---------- 구동(속도) 제어 방식 비교: 저항 · 쵸퍼 · VVVF ---------- */
SC.drive = {
  cams: {},
  sigx: S => S.drv,
  build(S) {
    const m = S.drv || 'res';
    const title = { res: '저항제어 · 직류직권전동기', chop: '쵸퍼제어 · 직류직권전동기', vvvf: 'VVVF 인버터제어 · 3상 유도전동기' }[m];
    let h = T(24, 34, `구동 방식 · ${title}`, 'ttl');
    h += `<line class="wire contact" x1="60" y1="80" x2="1540" y2="80" data-v="전차선 DC 1,500V"/>` + T(1540, 70, '전차선 DC 1,500V', 'tiny', 'end');
    h += SP('dpan', 'pan', 1, PANSYM(160, 112, 'Pan')) + SW('M160 80 V94 M160 130 V170 H260', 'DC 1,500V') + SFL('M160 80 V94 M160 130 V170 H260', 'elec', 1, 'DC 1,500V');
    h += SP('dhb', 'mcb', 1, `<path class="sw thick" d="M262 160 a12 9 0 0 1 24 0 M262 180 a12 9 0 0 0 24 0"/>`) + T(274, 206, 'HB 고속차단기', 'tiny', 'middle');
    h += SW('M286 170 H360', 'DC 1,500V') + SFL('M286 170 H360', 'elec', 1, '');
    const ret = (x) => SW(`M${x} 560 V640 H160 V680`, '귀선 (레일)') + GND(160, 680) + SFL(`M${x} 560 V640 H160`, 'ret', 5, '귀선 전류 → 레일 → 변전소');
    if (m === 'res') {
      // 주저항기 단계 + 캠축 접촉기
      h += SW('M360 170 H420', 'DC 1,500V');
      const n = 6; let rs = '', cs = '';
      for (let i = 0; i < n; i++) { const x = 420 + i * 110; rs += `<rect class="sbox rstep" data-i="${i}" x="${x}" y="158" width="80" height="24"/><path class="sw" d="M${x + 80} 170 H${x + 110}"/>`; cs += `<path class="sw" d="M${x} 170 V220 M${x + 110} 170 V220"/><g class="cam-c" data-i="${i}">${CONT(x + 55, 220, true)}</g><path class="sw" d="M${x} 220 H${x + 45} M${x + 65} 220 H${x + 110}"/>`; }
      h += SP('mres', 'res', 2, rs) + T(750, 146, '주저항기 R (열로 버리는 전압)', 'tiny', 'middle');
      h += SP('cam', 'res', 3, cs) + T(750, 250, '캠축 접촉기: 하나씩 닫아 저항을 단락(줄임)', 'tiny', 'middle');
      h += SW('M1080 170 H1180 V300', '저항 뒤 전동기 전압 (가속할수록 ↑)') + SFL('M360 170 H1180 V300', 'elec', 2, '전류 → 주저항기 → 전동기');
      h += SP('dmot', 'tm', 4, `<circle class="smot" cx="1180" cy="370" r="60"/>${T(1180, 366, 'DC M', 'bt sm2', 'middle')}${T(1180, 384, '직권전동기', 'bs', 'middle')}<rect class="sbox" x="1260" y="320" width="40" height="100"/>`) + T(1280, 440, '계자(직권)', 'tiny', 'middle');
      h += SW('M1180 430 V560') + SFL('M1180 430 V560', 'elec', 4, '');
      h += ret(1180);
      h += T(800, 520, '<tspan class="yel">단점</tspan>: 저항에서 열 손실 → 효율 낮음 · 단계식이라 승차감 · 전기제동은 발전(저항)제동', 'tiny', 'middle');
      h += T(800, 545, '전압 V가 그대로 걸리니 R을 단계적으로 줄여 전동기 전류를 일정하게 유지하며 가속 (직병렬 조합 + 약계자)', 'tiny', 'middle');
      h += `<text id="drv-r" class="tiny b" x="750" y="290" text-anchor="middle">저항 단계 0 / 6</text>`;
    } else if (m === 'chop') {
      h += SP('fl', 'fl', 1, COILH(360, 440, 170) + `<path class="sw" d="M480 170 V240 M468 236 h24 M468 244 h24 M480 244 V300"/>`) + T(400, 150, 'FL', 'tiny', 'middle') + T(500, 250, 'FC', 'tiny');
      h += SW('M440 170 H620', 'DC 1,500V (필터 후)') + SFL('M360 170 H620', 'elec', 1, '');
      h += SP('chop', 'chop', 2, `<rect class="sbox" x="620" y="130" width="180" height="80"/>${T(710, 160, '쵸퍼', 'bt sm2', 'middle')}${T(710, 178, 'GTO 사이리스터', 'bs', 'middle')}<path class="sw" d="M690 192 l20 -10 v20 z M710 182 v20"/>`);
      h += SW('M800 170 H900', '쵸퍼 출력: 펄스 (평균전압 = α × 1,500V)') + SFL('M800 170 H900', 'elec', 2, '쵸퍼 출력 펄스');
      h += SP('msl', 'fl', 3, COILH(900, 1000, 170)) + T(950, 150, 'MSL 평활리액터', 'tiny', 'middle');
      h += SW('M1000 170 H1180 V300', '평활된 전동기 전류') + SFL('M1000 170 H1180 V300', 'elec', 3, '평활된 전류');
      h += SP('fwd', 'chop', 3, `<path class="sw" d="M1100 170 V230 M1090 250 h20 l-10 -18 z M1100 250 V600"/>`) + T(1112, 236, 'FD 환류 다이오드', 'tiny');
      h += SP('dmot', 'tm', 4, `<circle class="smot" cx="1180" cy="370" r="60"/>${T(1180, 366, 'DC M', 'bt sm2', 'middle')}${T(1180, 384, '직권전동기', 'bs', 'middle')}`);
      h += SW('M1180 430 V560') + SFL('M1180 430 V560', 'elec', 4, '') + ret(1180);
      h += `<path id="drv-pwm" class="wave" d=""/>` + `<rect class="zone2" x="600" y="300" width="460" height="130"/>` + T(610, 318, '쵸퍼 출력 전압 (ON/OFF 반복)', 'tiny') + `<text id="drv-a" class="tiny b" x="1050" y="318" text-anchor="end">통류율 α</text>`;
      h += T(800, 520, '쵸퍼가 빠르게 켜고 끄며 <tspan class="yel">통류율 α = Ton / T</tspan> 로 평균전압 Vm = α·E 를 연속 조절 → 저항 손실 없음', 'tiny', 'middle');
      h += T(800, 545, '제동 시 전동기를 발전기로 → 쵸퍼로 승압해 전차선에 되돌림 (회생제동 가능)', 'tiny', 'middle');
    } else {
      h += SP('fl', 'fl', 1, COILH(360, 440, 170) + `<path class="sw" d="M480 170 V240 M468 236 h24 M468 244 h24 M480 244 V300"/>`) + T(400, 150, 'FL', 'tiny', 'middle') + T(500, 250, 'FC', 'tiny');
      h += SW('M440 170 H620', 'DC 1,500V (직류 링크)') + SFL('M360 170 H620', 'elec', 1, '');
      h += SP('inv', 'inv', 2, `<rect class="sbox" x="620" y="110" width="220" height="120"/>${T(730, 146, 'VVVF 인버터', 'bt sm2', 'middle')}${T(730, 164, 'IGBT 6개', 'bs', 'middle')}${[0, 1, 2].map(i => `<rect class="sbox igb" x="${650 + i * 60}" y="182" width="36" height="30"/>`).join('')}`);
      h += SW('M840 150 H1180 V310 M840 170 H1160 V310 M840 190 H1140 V310', '3상 가변전압 · 가변주파수') + SFL('M840 150 H1180 V310 M840 170 H1160 V310 M840 190 H1140 V310', 'elec', 2, '3상 VVVF 출력');
      h += SP('dmot', 'tm', 3, `<circle class="smot" cx="1160" cy="370" r="60"/>${T(1160, 366, 'IM', 'bt sm2', 'middle')}${T(1160, 384, '3상 유도전동기', 'bs', 'middle')}`);
      h += `<path id="drv-sin" class="wave" d=""/>` + `<rect class="zone2" x="600" y="300" width="460" height="130"/>` + T(610, 318, '출력: 펄스 폭으로 만든 사인파 (전압·주파수 함께 ↑)', 'tiny') + `<text id="drv-f" class="tiny b" x="1050" y="318" text-anchor="end">f</text>`;
      h += T(800, 520, '정류자·브러시 없는 <tspan class="yel">유도전동기</tspan> → 보수 간단 · 소형 경량 · 점착 성능 우수 · 회생제동', 'tiny', 'middle');
      h += T(800, 545, 'V/f 일정 제어 → 정토크 영역, 이후 정출력 · 특성 영역 (유도전동기 · VVVF 화면 참고)', 'tiny', 'middle');
      h += SW('M1160 430 V560') + ret(1160);
    }
    // 비교표
    const rows = [['', '저항제어', '쵸퍼제어', 'VVVF'], ['전동기', '직류직권', '직류직권', '3상 유도'], ['속도 조절', '저항 단계 단락', '통류율 α 연속', '전압 · 주파수'], ['손실', '저항 열손실 큼', '작음', '작음'], ['전기제동', '발전제동', '회생 가능', '회생'], ['보수', '정류자 · 브러시', '정류자 · 브러시', '간단']];
    rows.forEach((r, i) => r.forEach((c, j) => (h += T(260 + j * 290, 600 + i * 26, c, i === 0 || j === 0 ? 'tiny b' : (j === { res: 1, chop: 2, vvvf: 3 }[m] ? 'tiny yel' : 'tiny'), 'middle'))));
    h += `<path class="zone2" d="M120 584 H1460 M120 610 H1460"/>`;
    return h;
  },
  tick(dt, S) {
    S.drvT = (S.drvT || 0) + dt; const t = S.drvT;
    const m = S.drv || 'res';
    if (m === 'res') {
      const k = Math.floor((t % 14) / 2); // 0..6
      document.querySelectorAll('#scene .cam-c').forEach(g => { const on = +g.dataset.i < k; g.innerHTML = CONT(+g.querySelector('path')?.getAttribute('d')?.match(/M([\d.]+)/)?.[1] + 10 || 0, 220, !on).replace(/^/, ''); g.classList.toggle('lit', on); });
      document.querySelectorAll('#scene .rstep').forEach(r => r.classList.toggle('short', +r.dataset.i < k));
      const e = document.getElementById('drv-r'); if (e) e.textContent = `저항 단계 ${k} / 6 단락 → 남은 저항 ${6 - k}단`;
    } else {
      const a = 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.35));
      const p = document.getElementById(m === 'chop' ? 'drv-pwm' : 'drv-sin'); if (!p) return;
      let d = '';
      if (m === 'chop') {
        const T0 = 40; for (let x = 0; x < 440; x += T0) { const on = T0 * a; d += `M${610 + x} 410 V340 H${610 + x + on} V410 H${610 + x + T0}`; }
        d += ` M610 ${410 - 70 * a} H1050`;
        const e = document.getElementById('drv-a'); if (e) e.textContent = `통류율 α = ${a.toFixed(2)} → 평균 ${Math.round(1500 * a)}V`;
      } else {
        const f = 0.5 + a * 2.5; const amp = 20 + 40 * a;
        for (let x = 0; x <= 440; x += 3) { const y = 370 - amp * Math.sin((x / 440) * Math.PI * 2 * f - t * 4); d += (x ? 'L' : 'M') + (610 + x) + ' ' + y.toFixed(1) + ' '; }
        const e = document.getElementById('drv-f'); if (e) e.textContent = `주파수 ↑ ${Math.round(f * 20)}Hz · 전압 ↑ ${Math.round(amp / 60 * 1100)}V`;
      }
      p.setAttribute('d', d);
    }
  },
};
/* 저항제어 캠 접촉기 단순화: tick에서 다시 그리지 않고 클래스만 */
SC.drive.tick = (function (orig) {
  return function (dt, S) {
    if ((S.drv || 'res') === 'res') {
      S.drvT = (S.drvT || 0) + dt; const k = Math.floor((S.drvT % 14) / 2);
      document.querySelectorAll('#scene .cam-c').forEach(g => g.classList.toggle('closed', +g.dataset.i < k));
      document.querySelectorAll('#scene .rstep').forEach(r => r.classList.toggle('short', +r.dataset.i < k));
      const e = document.getElementById('drv-r'); if (e) e.textContent = `캠 ${k}단 투입 → 남은 저항 ${6 - k}단`;
      return;
    }
    orig(dt, S);
  };
})(SC.drive.tick);

/* ---------- 차종별 구조 (측면 투시) ---------- */
function bodyBox(x, y, L, H, nose) {
  if (nose === 'ktx') return `<path class="body" d="M${x + L * .3} ${y} H${x + L} V${y + H} H${x + 10} Q${x} ${y + H} ${x + 4} ${y + H * .8} Q${x + L * .1} ${y + H * .25} ${x + L * .3} ${y} Z"/><path class="cabwin" d="M${x + L * .16} ${y + H * .3} Q${x + L * .22} ${y + H * .08} ${x + L * .32} ${y + H * .06} V${y + H * .3} Z"/>`;
  return `<rect class="body" x="${x}" y="${y}" width="${L}" height="${H}" rx="6"/>`;
}
SC.trains = {
  cams: {},
  sigx: S => S.ttype,
  build(S) {
    const tt = S.ttype || 'ktx';
    let h = '';
    const rail = RAIL2D(20, 1580, 560, 40, { ballast: 0.25 });
    const wheels = (xs, y, r) => xs.map(x => WHEEL(x, 560 - r, r)).join('');
    if (tt === 'ktx') {
      h += T(24, 34, '고속철도 KTX · 동력집중식 (동력차 + 객차 + 동력차)', 'ttl');
      h += `<line class="wire contact" x1="20" y1="110" x2="1580" y2="110" data-v="전차선 AC 25,000V"/>`;
      h += SP('kpc', 'ktx', 0, bodyBox(60, 300, 640, 200, 'ktx')) + T(380, 290, '동력차 (PC)', 'lbl b', 'middle');
      h += `<rect class="body" x="712" y="310" width="860" height="190" rx="6"/>` + T(1140, 300, '동력객차 · 객차 (연접대차)', 'lbl b', 'middle');
      for (let i = 0; i < 7; i++) h += `<rect class="swin" x="${740 + i * 118}" y="340" width="90" height="56" rx="4"/>`;
      h += SP('kpan', 'pan', 1, `<path class="pan" d="M500 300 L470 230 L520 160 M490 160 H550"/>`) + SW('M520 110 V160', 'AC 25,000V 집전') + SFL('M520 110 V160 L470 230 L500 300', 'elec', 1, 'AC 25,000V');
      h += SP('kvcb', 'mcb', 2, SBOX(420, 320, 90, 50, 'VCB', '주차단기'));
      h += SP('kmt', 'mt', 3, SBOX(300, 400, 150, 70, '주변압기', 'MT'));
      h += SP('kcon', 'conv', 4, SBOX(140, 320, 130, 60, '컨버터', 'PWM 정류'));
      h += SP('kinv', 'inv', 5, SBOX(140, 400, 130, 60, '인버터', 'VVVF'));
      h += SFL('M465 370 V400 M375 400 V380 L270 350 M205 380 V400', 'elec', 3, 'AC → MT → 컨버터 → 인버터');
      h += SP('ktm', 'tm', 6, `<circle class="smot" cx="200" cy="520" r="18"/><circle class="smot" cx="420" cy="520" r="18"/>`) + T(310, 590, '견인전동기 (KTX: 동기전동기 · KTX-산천: 유도전동기)', 'tiny', 'middle');
      h += SFL('M205 460 V500 M260 460 L410 505', 'elec', 6, '3상 → 견인전동기');
      h += wheels([150, 250, 370, 470], 538, 22) + wheels([700, 760, 1120, 1180, 1520, 1560], 538, 20);
      h += T(1140, 470, '객차 사이 연접대차 (차체 2개가 대차 1개를 공유)', 'tiny', 'middle');
      h += T(800, 660, 'KTX(KTX-I): 동력차 2량이 양 끝에서 끌고 미는 동력집중식 · 최고 300km/h · AC 25kV', 'tiny', 'middle');
      h += T(800, 684, 'KTX-이음 · EMU-260/320은 동력분산식 (객차 하부에 동력장치 분산)', 'tiny dim', 'middle');
    } else if (tt === 'dl') {
      h += T(24, 34, '디젤전기기관차 (DL) · 엔진 → 발전기 → 견인전동기', 'ttl');
      h += SP('dlb', 'dl', 0, `<rect class="body" x="80" y="250" width="1440" height="250" rx="8"/><rect class="cabwin" x="100" y="280" width="140" height="90"/><rect class="cabwin" x="1360" y="280" width="140" height="90"/>`) + T(170, 240, '운전실', 'tiny', 'middle') + T(1430, 240, '운전실', 'tiny', 'middle');
      h += SP('ftank', 'dl', 1, `<rect class="tank-s" x="520" y="505" width="560" height="45" rx="20"/>`) + T(800, 532, '연료탱크', 'bs', 'middle');
      h += SP('eng', 'dl', 2, `<rect class="sbox" x="620" y="290" width="360" height="180"/>${Array.from({ length: 8 }, (_, i) => `<rect class="sbox" x="${640 + i * 42}" y="300" width="32" height="40"/>`).join('')}${T(800, 400, '디젤엔진', 'bt sm2', 'middle')}${T(800, 420, '연료 연소 → 크랭크축 회전', 'bs', 'middle')}`);
      h += SFL('M800 505 V470', 'air', 1, '연료 공급');
      h += SP('gen', 'dl', 3, `<rect class="sbox" x="440" y="320" width="160" height="130"/>${T(520, 380, '주발전기', 'bt sm2', 'middle')}${T(520, 398, '교류 발전', 'bs', 'middle')}`);
      h += SW('M620 385 H600', '크랭크축 → 발전기 (기계 동력)') + SFL('M620 385 H600', 'mech', 3, '기계 동력');
      h += SP('rect', 'conv', 4, SBOX(300, 340, 120, 80, '정류기', 'AC → DC'));
      h += SW('M440 380 H420', '발전기 교류 출력') + SFL('M440 380 H420', 'elec', 4, '교류');
      h += SP('dltm', 'tm', 5, `<circle class="smot" cx="200" cy="560" r="20"/><circle class="smot" cx="1400" cy="560" r="20"/>`);
      h += SW('M300 380 H200 V540 M420 420 V470 H1400 V540', '직류 → 견인전동기 (전기식 동력전달)') + SFL('M300 380 H200 V540 M420 420 V470 H1400 V540', 'elec', 5, '직류 → 견인전동기');
      h += SP('rad', 'dl', 6, `<rect class="sbox" x="1050" y="270" width="220" height="70"/>${Array.from({ length: 10 }, (_, i) => `<line class="louver" x1="${1060 + i * 20}" y1="276" x2="${1060 + i * 20}" y2="334"/>`).join('')}`) + T(1160, 360, '라디에이터 · 냉각팬', 'tiny', 'middle');
      h += SP('dlcm', 'cm', 6, SBOX(1080, 390, 150, 60, '공기압축기', 'CM'));
      h += wheels([150, 220, 290, 1310, 1380, 1450], 556, 26);
      h += T(800, 660, '전기식 디젤기관차: 엔진이 바퀴를 직접 돌리지 않고 발전기로 전기를 만들어 견인전동기를 돌립니다', 'tiny', 'middle');
      h += T(800, 684, '7600호대 등은 교류발전기 + 정류기 + 직류 견인전동기 (전차선이 없는 구간도 운행)', 'tiny dim', 'middle');
    } else {
      h += T(24, 34, '전기기관차 (EL) · 8000호대 · 사이리스터 위상제어', 'ttl');
      h += `<line class="wire contact" x1="20" y1="110" x2="1580" y2="110" data-v="전차선 AC 25,000V"/>`;
      h += SP('elb', 'el', 0, `<rect class="body" x="80" y="260" width="1440" height="240" rx="8"/><rect class="cabwin" x="100" y="290" width="140" height="90"/><rect class="cabwin" x="1360" y="290" width="140" height="90"/>`);
      h += SP('elpan', 'pan', 1, `<path class="pan" d="M420 260 L390 190 L440 120 M410 120 H470"/>`) + SFL('M440 110 V120 L390 190 L420 260', 'elec', 1, 'AC 25,000V 집전');
      h += SP('elvcb', 'mcb', 2, SBOX(400, 290, 100, 50, 'MCB', '주차단기'));
      h += SP('elmt', 'mt', 3, SBOX(640, 320, 200, 120, '주변압기', 'MT · 탭 권선'));
      h += SFL('M450 340 V380 H640', 'elec', 3, 'AC 25kV → MT 1차');
      h += SP('elthy', 'chop', 4, SBOX(900, 320, 200, 120, '사이리스터 정류기', '위상제어 (점호각 α)'));
      h += SFL('M840 380 H900', 'elec', 4, 'MT 2차 교류 → 정류기');
      h += SP('elsl', 'fl', 5, SBOX(1160, 340, 140, 80, '평활리액터', '맥동 감소'));
      h += SFL('M1100 380 H1160', 'elec', 5, '맥류 직류');
      h += SP('eltm', 'tm', 6, `<circle class="smot" cx="200" cy="560" r="20"/><circle class="smot" cx="290" cy="560" r="20"/><circle class="smot" cx="1310" cy="560" r="20"/><circle class="smot" cx="1400" cy="560" r="20"/>`);
      h += SFL('M1300 380 H1360 V470 H245 V540 M1360 470 V540', 'elec', 6, '직류 → 직류직권 견인전동기');
      h += wheels([200, 290, 380, 1220, 1310, 1400], 556, 26);
      h += T(800, 660, '교류를 사이리스터로 정류하면서 점호각을 바꿔 출력 직류전압을 연속 제어 → 직류 직권전동기 구동', 'tiny', 'middle');
      h += T(800, 684, '최근 전기기관차(8200호대)는 VVVF 인버터 + 유도전동기 방식', 'tiny dim', 'middle');
    }
    h += rail;
    return h;
  },
};
