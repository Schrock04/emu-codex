/* =========================================================
   EMU CODEX 장면 5 — 운전 보안장치 구조 (ATS · ATC · ATP · ATO)
   S.atsM: 'ats' | 'atc' | 'atp' | 'ato' · S.atsAsp: 'G' | 'YG' | 'Y' | 'YY' | 'R'
   ========================================================= */
(() => {
const ASP = { G: ['진행', 98, '#5fd38d'], YG: ['감속', 98, '#c8e06a'], Y: ['주의', 106, '#ffcf5a'], YY: ['경계', 114, '#ffa64d'], R: ['정지 R1', 122, '#ff4d4d'] };  // 교재 [표 7-2]
window.ATS_ASP = ASP;
const f1 = v => v.toFixed(1);
const set = (id, a, v) => { const e = document.getElementById(id); if (e) e.setAttribute(a, v); };
const txt = (id, s) => { const e = document.getElementById(id); if (e && e.textContent !== s) e.textContent = s; };
const PB = (id, x, y, w, h, t, s, part) => PART(id, part, `<rect class="blk" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`) + T(x + 20, y + 32, t, 'lbl b');
const RY = 640, GX = 1000, TRW = 308;
const train = () => `<g id="ats-tr">${car311(0, 567.5, 150, 50, 'Mp', { id: 'atm', uf: false })}${car311(154, 567.5, 150, 50, 'TC', { id: 'att', uf: false })}</g>`;
const wave = (x, y, w, h, f) => { let d = ''; for (let i = 0; i <= 160; i++) { const t = i / 160; d += (i ? ' L' : 'M') + f1(x + t * w) + ' ' + f1(y + Math.sin(t * Math.PI * 2 * f / 10) * h); } return d; };
const sigHead = (x, y, asp) => { const on = { G: ['G'], YG: ['Y', 'G'], Y: ['Y'], YY: ['Y', 'Y2'], R: ['R'] }[asp] || [];
  const L = [['Y', '#ffcf5a'], ['G', '#5fd38d'], ['R', '#ff4d4d'], ['Y2', '#ffcf5a']];
  return `<line class="pole-l" x1="${x}" y1="${RY}" x2="${x}" y2="${y + 130}"/><rect class="blk" x="${x - 18}" y="${y}" width="36" height="132" rx="8"/>` + L.map(([k, c], i) => `<circle cx="${x}" cy="${y + 20 + i * 31}" r="11" fill="${on.includes(k) ? c : '#1c1f23'}" stroke="#3a3f45"/>`).join(''); };

SC.ats = {
  cams: { train: [700, 540, 1100], obu: [1280, 330, 760] },
  sigx: S => [S.atsM || 'ats', S.atsAsp || 'G'].join(),
  build(S) {
    const m = S.atsM || 'ats', asp = S.atsAsp || 'G';
    let h = RAIL2D(40, 1560, RY, 17.5, { ballast: 0.2 });
    if (m === 'ats') {
      h += T(24, 34, 'ATS (점제어식) · 지상자 ↔ 차상자 주파수 정보 전송', 'ttl');
      h += PART('sig', 'signal', sigHead(1280, 400, asp)) + T(1280, 388, `신호기 현시: ${ASP[asp][0]}`, 'lbl b', 'middle');
      h += PART('gnd', 'ats', `<rect class="sbox" x="${GX - 45}" y="${RY - 12}" width="90" height="14" style="fill:#3a2f10;stroke:#ffcf5a"/>`) + T(GX, RY + 40, '지상자 (선로 중앙 · LC 공진 회로)', 'tiny yel', 'middle');
      h += FL('f-sg', `M1280 ${RY} V${RY + 60} H${GX} V${RY + 2}`, 'ctrl', 0, '') + T(1140, RY + 76, '신호기 현시 → 계전기 접점이 지상자 공진 주파수를 바꿈', 'tiny', 'middle');
      h += `<g id="ats-fld" style="display:none">${[18, 32, 46].map(r => `<ellipse cx="0" cy="0" rx="${r * 1.4}" ry="${r}" style="fill:none;stroke:#ffcf5a;stroke-dasharray:4 4"/>`).join('')}</g>`;
      h += train() + `<rect id="ats-obu" class="sbox" x="0" y="602" width="40" height="12" style="fill:#10283a;stroke:#7cc8ff"/>`;
      // 수신 주파수 패널
      h += PART('rx', 'ats', `<rect class="blk" x="40" y="70" width="700" height="250" rx="4"/>`) + T(60, 98, '차상자 코일의 발진 주파수', 'lbl b');
      h += `<path id="ats-wave" d="${wave(60, 190, 660, 50, 78)}" style="fill:none;stroke:#7cc8ff;stroke-width:1.6"/>`;
      h += `<text id="ats-f" class="dv-big" x="60" y="292">78 kHz</text>` + T(260, 280, '', 'lbl', 'start', 'id="ats-st"') + T(260, 304, '', 'tiny', 'start', 'id="ats-st2"');
      // 주파수 표
      h += T(800, 98, '지상자 공진 주파수 (신호 현시별)', 'lbl b');
      Object.entries(ASP).forEach(([k, [n, f, c]], i) => { h += `<rect x="800" y="${112 + i * 34}" width="300" height="28" rx="3" style="fill:${k === asp ? c + '30' : 'none'};stroke:${k === asp ? c : '#2a2e33'}"/>` + `<circle cx="820" cy="${126 + i * 34}" r="7" fill="${c}"/>` + T(840, 131 + i * 34, n, 'tiny b') + T(1090, 131 + i * 34, f + ' kHz', 'tiny', 'end'); });
      h += T(800, 300, '평상시 78kHz · 절대정지 R0 130kHz · 절연구간 68kHz (표 7-2)', 'tiny');
      // 차상장치 흐름
      h += PB('obu', 1160, 90, 400, 220, 'ATS 차상장치', '', 'ats') + T(1180, 160, '① 지상자 위를 지나면 차상자 주파수가', 'tiny') + T(1180, 182, '    지상자 공진 주파수로 바뀜 → 현시 판별', 'tiny') + T(1180, 210, '② 현시 제한속도 초과 → 경보 (3초)', 'tiny') + T(1180, 232, '③ 3초 안에 감속 · 확인 없으면 자동 제동', 'tiny') + T(1180, 254, '④ 정지 현시 → 즉시 비상제동', 'tiny') + T(1180, 292, '', 'lbl b', 'start', 'id="ats-act"');
    } else if (m === 'atc') {
      h += T(24, 34, 'ATC · 궤도회로 속도코드 → 차상 수신 → ADU 지시속도 → 자동 제동', 'ttl');
      const B = [[60, 470, '65'], [470, 880, '45'], [880, 1290, '25'], [1290, 1560, '0']];
      B.forEach(([a, b, c], i) => { if (i) h += `<rect class="ins" x="${a - 3}" y="${RY - 8}" width="6" height="16"/>`; h += PART('tc' + i, 'tcirc', `<rect x="${a + 4}" y="${RY + 26}" width="${b - a - 8}" height="40" rx="3" style="fill:none;stroke:#2a2e33"/>`) + T((a + b) / 2, RY + 50, i === 3 ? '선행열차 점유 · 코드 0 (정지)' : `궤도회로 ${i + 1} · 속도코드 ${c}`, 'tiny b', 'middle') + FL('f-tc' + i, `M${a + 12} ${RY - 2} H${b - 12}`, 'ctrl', 0, ''); });
      h += car311(1340, 567.5, 150, 50, 'TC', { id: 'pre', uf: false }) + T(1415, 530, '선행 열차', 'tiny', 'middle');
      h += train() + `<g id="ats-coil"><rect class="sbox" x="0" y="604" width="20" height="10" style="fill:#10283a;stroke:#7cc8ff"/></g>` + T(0, 0, '수신 코일 (첫 차축 앞)', 'tiny', 'middle', 'id="ats-cl"');
      h += PB('obu', 60, 80, 420, 200, 'ATC 차상장치', '', 'atc') + T(80, 150, '① 레일에 흐르는 신호 전류(속도코드)를', 'tiny') + T(80, 172, '    첫 차축 앞 수신 코일이 받음', 'tiny') + T(80, 200, '② 지시속도를 ADU에 표시', 'tiny') + T(80, 228, '③ 실제속도 > 지시속도 → 상용 7단 제동', 'tiny') + T(80, 256, '④ 지시속도 이하로 떨어지면 자동 완해', 'tiny');
      h += PB('adu', 560, 80, 360, 200, 'ADU (차내 신호기)', '', 'adu') + `<text id="atc-lim" class="dv-big" x="600" y="200">65</text>` + T(700, 200, 'km/h 지시', 'tiny') + `<text id="atc-v" class="dv-big" x="600" y="260" style="fill:#7cc8ff">0</text>` + T(700, 260, 'km/h 실제', 'tiny') + T(760, 230, '', 'lbl b', 'start', 'id="atc-br"');
      h += FL('f-adu', 'M480 180 H560', 'ctrl', 0, '');
      h += T(1000, 120, '폐색 구간마다 궤도회로가 "이 구간에서 낼 수 있는 속도"를 보냄', 'tiny') + T(1000, 144, '선행열차에 가까울수록 지시속도가 낮아짐 (65 → 45 → 25 → 0)', 'tiny');
    } else if (m === 'atp') {
      h += T(24, 34, 'ATP · 신호기 → LEU → 발리스(지상) → 차상 안테나 → 차상 컴퓨터 → 제동 곡선 감시', 'ttl');
      h += PART('sig', 'signal', sigHead(1380, 400, 'R')) + T(1380, 388, '정지 신호 (목표 지점)', 'lbl b', 'middle');
      h += PB('leu', 1060, 440, 180, 60, 'LEU', '선로변 제어 유닛', 'atp') + FL('f-leu', `M1362 470 H1240`, 'ctrl', 0, '') + FL('f-bal', `M1060 470 H900 V${RY - 4}`, 'ctrl', 0, '');
      h += PART('bal', 'atp', `<rect class="sbox" x="860" y="${RY - 12}" width="80" height="14" style="fill:#3a2f10;stroke:#ffcf5a"/>`) + T(900, RY + 40, '발리스 (지상 정보: 목표거리 · 제한속도 · 기울기)', 'tiny yel', 'middle');
      h += train() + `<rect id="ats-obu" class="sbox" x="0" y="602" width="40" height="12" style="fill:#10283a;stroke:#7cc8ff"/>`;
      h += PB('obu', 40, 70, 330, 230, '차상 장치', '', 'atp') + T(60, 136, '안테나(BTM): 발리스 위에서 전문 수신', 'tiny') + T(60, 160, '차상 컴퓨터(EVC): 목표거리까지', 'tiny') + T(60, 182, '   감속 곡선(제동 곡선) 계산', 'tiny') + T(60, 206, '속도발전기 · 레이더: 현재 위치 · 속도', 'tiny') + T(60, 230, 'DMI: 허용속도 · 목표거리 표시', 'tiny') + T(60, 256, '곡선 초과 → 상용 → 비상제동', 'tiny') + T(60, 284, '', 'lbl b', 'start', 'id="atp-st"');
      // 제동 곡선 그래프
      const gx = 420, gy = 80, gw = 760, gh = 220;
      h += `<rect class="blk" x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="4"/>` + T(gx + 14, gy + 22, '속도 – 거리 (목표거리 연속 감속)', 'tiny b');
      let d = ''; for (let i = 0; i <= 60; i++) { const t = i / 60, x = gx + 40 + t * (gw - 70), v = t < 0.45 ? 1 : Math.sqrt(Math.max(0, (1 - t) / 0.55)); d += (i ? ' L' : 'M') + f1(x) + ' ' + f1(gy + gh - 20 - v * (gh - 60)); }
      h += `<path d="${d}" style="fill:none;stroke:#ff7a7a;stroke-width:2"/>` + T(gx + gw - 40, gy + gh - 28, '목표 (정지)', 'tiny', 'end') + T(gx + 60, gy + 52, '허용속도 (제동 곡선)', 'tiny') + `<circle id="atp-dot" cx="${gx + 40}" cy="${gy + 80}" r="7" fill="#7cc8ff"/>`;
      h += T(1220, 120, 'ATS는 신호기 앞 "점"에서만 검사', 'tiny') + T(1220, 144, 'ATP는 목표까지 "연속"으로 감시', 'tiny');
    } else {
      h += T(24, 34, 'ATO · 출발 → 가속 → 정속 → 타행 → 감속 → 정위치 정차 (자동)', 'ttl');
      h += `<rect class="blk" x="1180" y="${RY - 26}" width="380" height="20" rx="2" style="opacity:.6"/>` + T(1370, RY - 130, '승강장 (PSD · 정차 위치)', 'tiny b', 'middle') + `<line x1="1530" y1="${RY - 120}" x2="1530" y2="${RY}" style="stroke:#5fd38d;stroke-dasharray:4 4"/>` + T(1530, RY - 104, '정지 목표', 'tiny', 'end');
      [900, 1060, 1180, 1300].forEach((x, i) => (h += PART('mk' + i, 'atp', `<rect class="sbox" x="${x - 14}" y="${RY - 10}" width="28" height="12" style="fill:#3a2f10;stroke:#ffcf5a"/>`)));
      h += T(1100, RY + 40, '정위치 정차용 지상자(마커): 남은 거리 보정', 'tiny yel', 'middle');
      h += train() + `<rect id="ats-obu" class="sbox" x="0" y="602" width="40" height="12" style="fill:#10283a;stroke:#7cc8ff"/>`;
      h += PB('obu', 40, 70, 360, 230, 'ATO 차상장치', '', 'ato') + T(60, 136, 'ATC/ATP 허용속도 안에서', 'tiny') + T(60, 158, '역행 · 타행 · 제동 지령을 자동 출력', 'tiny') + T(60, 186, '→ C/I (견인) · 제동장치', 'tiny') + T(60, 214, '마커로 위치 보정 → 정위치 정차', 'tiny') + T(60, 242, '정차 후 출입문 · PSD 열림 연동', 'tiny') + T(60, 280, '', 'lbl b', 'start', 'id="ato-st"');
      const gx = 440, gy = 80, gw = 1100, gh = 220;
      h += `<rect class="blk" x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="4"/>` + T(gx + 14, gy + 22, '속도 프로파일 (ATO)', 'tiny b');
      const pv = t => t < 0.2 ? t / 0.2 : t < 0.5 ? 1 : t < 0.7 ? 1 - (t - 0.5) * 0.4 : t < 1 ? 0.92 * Math.sqrt(Math.max(0, (1 - t) / 0.3)) : 0;
      let d = ''; for (let i = 0; i <= 100; i++) { const t = i / 100; d += (i ? ' L' : 'M') + f1(gx + 30 + t * (gw - 60)) + ' ' + f1(gy + gh - 24 - pv(t) * (gh - 70)); }
      h += `<path d="${d}" style="fill:none;stroke:#5fd38d;stroke-width:2"/>` + [['출발 · 가속', 0.08], ['정속', 0.35], ['타행', 0.6], ['감속', 0.82], ['정위치 정차', 0.98]].map(([n, t]) => T(gx + 30 + t * (gw - 60), gy + 48, n, 'tiny', 'middle')).join('') + `<circle id="ato-dot" cx="${gx + 30}" cy="${gy + gh - 24}" r="7" fill="#7cc8ff"/>`;
      SC.ats._pv = pv;
    }
    return h;
  },
  tick(dt, S) {
    const C = window.SIMCTL || {}; const m = S.atsM || 'ats';
    if (!C.pause) S.atsT = ((S.atsT || 0) + dt * (C.spd || 1)) % 14;
    const t = S.atsT || 0, k = t / 14;
    const x0 = 60, x1 = m === 'ats' ? 1150 - TRW : m === 'atc' ? 1290 - TRW - 30 : m === 'atp' ? 1280 - TRW : 1560 - TRW;
    const ease = m === 'ato' ? (k < 0.2 ? 0.5 * (k / 0.2) ** 2 * 0.2 : k < 1 ? 0.1 + (1 - Math.pow(1 - (k - 0.2) / 0.8, 2)) * 0.9 : 1) : k;
    const tx = x0 + (x1 - x0) * ease, front = tx + TRW - 30;
    set('ats-tr', 'transform', `translate(${f1(tx)} 0)`); set('ats-obu', 'x', f1(front - 20));
    if (m === 'ats') {
      const asp = S.atsAsp || 'G', [n, f, c] = ASP[asp], over = Math.abs(front - GX) < 50;
      if (over) S.atsRx = asp; if (t < 0.1) S.atsRx = null;
      const fd = over ? f : 78; set('ats-wave', 'd', wave(60, 190, 660, 50, fd / 6)); set('ats-wave', 'style', `fill:none;stroke:${over ? c : '#7cc8ff'};stroke-width:1.6`);
      txt('ats-f', fd + ' kHz'); txt('ats-st', over ? `지상자 위 → ${f}kHz = ${n} 현시 수신` : S.atsRx ? `수신 기억: ${ASP[S.atsRx][0]}` : '평상 발진 (지상자 없음)');
      txt('ats-st2', over ? '차상자 코일과 지상자 LC 회로가 자기 결합 → 공진 주파수로 끌려감' : '');
      const f2 = document.getElementById('ats-fld'); if (f2) { f2.style.display = over ? '' : 'none'; f2.setAttribute('transform', `translate(${GX} ${RY - 18})`); }
      txt('ats-act', !S.atsRx ? '' : S.atsRx === 'R' ? '정지 현시 → 비상제동!' : S.atsRx === 'G' ? '진행 → 제한 없음' : `${ASP[S.atsRx][0]} → 제한속도 감시 (초과 시 경보 3초)`);
    } else if (m === 'atc') {
      const codes = [65, 45, 25, 0], bnd = [470, 880, 1290], bi = bnd.filter(b => front > b).length, lim = codes[bi], v = Math.round(70 * (1 - k * 0.65));
      set('ats-coil', 'transform', `translate(${f1(front - 10)} 0)`); set('ats-cl', 'x', f1(front)); set('ats-cl', 'y', '596');
      txt('atc-lim', String(lim)); txt('atc-v', String(v)); txt('atc-br', v > lim ? '초과 → 상용 7단 제동' : '지시속도 이하 · 완해');
    } else if (m === 'atp') {
      const gx = 420, gw = 760, gy = 80, gh = 220, tt = Math.min(0.99, k), v = tt < 0.45 ? 1 : Math.sqrt(Math.max(0, (1 - tt) / 0.55));
      set('atp-dot', 'cx', f1(gx + 40 + tt * (gw - 70))); set('atp-dot', 'cy', f1(gy + gh - 20 - v * 0.97 * (gh - 60)));
      txt('atp-st', front > 860 ? '발리스 수신 → 감속 곡선 감시 중' : '이전 발리스 정보로 주행');
    } else {
      const pv = SC.ats._pv || (() => 0), gx = 440, gy = 80, gw = 1100, gh = 220;
      set('ato-dot', 'cx', f1(gx + 30 + k * (gw - 60))); set('ato-dot', 'cy', f1(gy + gh - 24 - pv(k) * (gh - 70)));
      txt('ato-st', k < 0.2 ? '출발 · 가속 (역행 지령)' : k < 0.5 ? '정속 운전' : k < 0.7 ? '타행' : k < 0.97 ? '감속 (제동 지령)' : '정위치 정차 → 문 열림');
    }
  },
};
})();
