/* =========================================================
   EMU CODEX 용어 사전 — 2D 그림의 약어 글자(FC, CHR, BF …)를 누르면 설명창
   GLOSS: [화면에 쓰인 약어, PARTS 키]  · 출처: 전기동차 구조 및 기능 [표 3-2] 등
   ========================================================= */
(() => {
Object.assign(PARTS, {
  syn: { n: '동기신호용 회로차단기 (SYN)', en: 'Synchronizing Signal NFB', loc: "M'차 · PT 2차 회로", d: 'PT(계기용 변압기) 2차 쪽 신호 회로를 지키는 회로차단기(NFB)입니다. 교류구간에서 컨버터는 전차선 교류의 위상에 맞춰(동기) 스위칭하므로 이 동기신호가 필요합니다. SYN1 · SYN2 두 개가 있습니다. (운전실 AC등 · DC등은 PT가 전차선 전원을 검지해 켭니다)', f: [] },
  chr: { n: '충전 저항기 (CHR)', en: 'Charging Resistor', loc: 'C/I 차단기함 (직류구간)', d: '직류구간 기동 때 L3만 먼저 들어가면 전차선 전기가 CHR을 거쳐 FC를 천천히 초기 충전합니다. 큰 돌입전류를 막는 역할이고, 충전이 끝나면 L2가 투입되어 CHR을 건너뛰고 L2 → L3 → 인버터로 전기가 갑니다.', f: [] },
  cre: { n: 'AC 보조접촉기 · 충전 저항기 (AK · CRe)', en: 'Auxiliary Contactor · Charging Resistor', loc: 'C/I 함 (교류구간)', d: '교류구간 기동 때 교류접촉기 K보다 AK가 먼저 투입되어, MT 2차 전원이 충전 저항기(CRe)를 거쳐 FC를 초기 충전합니다(돌입전류 방지). 충전이 끝나 K가 투입되면 AK는 차단됩니다.', f: [] },
  k: { n: '교류접촉기 (K)', en: 'AC Contactor', loc: 'C/I 함 · MT 2차 ↔ 컨버터', d: 'AK로 FC 초기 충전이 끝난 뒤 K가 투입되면 MT 2차(AC 840V)와 컨버터가 연결되어 컨버터가 기동합니다. TCU 제어신호나 보호장치가 동작하면 차단됩니다.', f: [] },
  bf: { n: '모선보호 퓨즈 1 · 2 (BF1 · BF2)', en: 'Bus Fuse 1, 2', loc: "M'차 하부 보조 제어함", d: '주회로에서 SIV로 가는 전원 모선을 보호하는 퓨즈입니다. 교류구간: 컨버터 → L3 → ADd2 → BF2 → SIV / 직류구간: L1 → ADd1 → BF2 → SIV. 과전류가 흐르면 녹아서(용손) 회로를 끊으며, BF2 용손은 운전실 리셋으로 복귀할 수 없는 중고장입니다.', f: [] },
  l1: { n: 'L1 차단기 (고속 차단기)', en: 'Line Breaker "L1"', loc: 'C/I 차단기함', d: '직류구간에서 전차선 DC 1,500V를 주변환장치로 넣어 주고, 사고 전류가 흐르면 빠르게 끊는 고속 차단기입니다. 뒤에 L2 · L3(Unit Switch)가 이어집니다. L1이 trip되면 운전실에 표시등이 켜집니다.', f: [] },
  ct1: { n: '변류기 CT1 · 교류과전류 계전기 ACOCR', en: 'Current Transformer · AC Over Current Relay', loc: "M'차 하부 · MFs와 MT 사이", d: 'CT1이 MT 1차 쪽으로 흐르는 과전류를 검지하면 ACOCR이 여자되어 MCB를 사고 차단합니다. (CT1 과전류 검지 → ACOCR 여자 → MCB 차단)', f: [] },
  hb: { n: '고속도 차단기 (HB)', en: 'High-speed Circuit Breaker', loc: '주회로 입구', d: '단락 · 과전류 같은 사고 전류를 아주 빠르게 끊어 주회로 기기를 보호하는 차단기입니다.', f: [] },
  msl: { n: '평활 리액터 (MSL)', en: 'Smoothing Reactor', loc: '쵸퍼 출력 쪽', d: '쵸퍼가 켜고 끄며 만든 펄스 전압 때문에 출렁이는 전동기 전류를 매끄럽게(평활) 만들어 줍니다.', f: [] },
  fd: { n: '환류 다이오드 (FD)', en: 'Free-wheeling Diode', loc: '쵸퍼 출력 쪽', d: '쵸퍼가 OFF된 순간에도 리액터에 저장된 에너지로 전동기 전류가 계속 돌아 흐를 수 있게 길을 열어 주는 다이오드입니다.', f: [] },
  semi: { n: '전력변환 소자 (GTO · IGBT)', en: 'Power Semiconductor', loc: '쵸퍼 · 인버터 내부', d: '전기적인 스위칭으로 전력을 변환 · 제어하는 소자입니다. GTO 사이리스터는 예전 쵸퍼 · 인버터, IGBT는 요즘 VVVF 인버터에 주로 씁니다.', f: [] },
  im: { n: '3상 유도전동기 (IM)', en: 'Induction Motor', loc: '대차', d: 'VVVF 인버터가 만든 3상 교류로 회전자계를 만들고, 회전자가 이를 따라 돌며 힘을 냅니다. 정류자 · 브러시가 없어 보수가 쉽습니다.', f: [] },
  dcm: { n: '직류 전동기 (DC M)', en: 'DC Motor', loc: '대차', d: '저항제어 · 쵸퍼제어 시절의 견인전동기입니다. 정류자와 브러시가 있어 보수가 많이 필요합니다.', f: [] },
  batk: { n: '축전지 접촉기 (BatK)', en: 'Battery Contactor', loc: 'TC · T1차', d: '운전실에서 제동 핸들을 투입하면 여자되어, 축전지 전압을 제어선(103 · 104선)에 공급하는 저압용 접촉기입니다.', f: [] },
  tr: { n: '궤도계전기 (TR)', en: 'Track Relay', loc: '궤도회로 끝', d: '열차가 없으면 레일을 통해 전류가 와서 여자(진행 G), 열차가 들어오면 차축이 레일을 단락해 무여자(정지 R)가 됩니다.', f: [] },
  cbtc: { n: '무선통신 열차제어 (CBTC)', en: 'Communication Based Train Control', loc: '차상 · 지상 (ZC)', d: '열차와 지상 구역제어기(ZC)가 무선으로 위치 · 속도와 이동권한을 주고받아 앞 열차와의 간격을 움직이며 정하는 이동폐색 방식입니다.', f: [] },
  ltr: { n: '철도통합무선망 (LTE-R)', en: 'LTE-Railway', loc: '선로변 · 차상', d: 'LTE 기술로 만든 철도 전용 무선망입니다. 열차무선 · 영상 · 데이터를 함께 주고받습니다.', f: [] },
  pf: { n: '급전선 (PF) · 비절연 보호선 (FPW)', en: 'Positive Feeder · Fault Protection Wire', loc: '터널 R-bar 구간', d: 'PF는 변전소 전기를 보내는 급전선, FPW는 사고 전류를 귀선으로 안전하게 흘려보내는 보호선입니다.', f: [] },
  ads: { n: '교직 절환 (ADS)', en: 'AC-DC Selector', loc: '운전실', d: '교직 절연구간을 무동력으로 지나며 운전실에서 교류 ↔ 직류를 바꿔 주는 취급입니다. 절환하지 않으면 퓨즈 · 피뢰기가 동작할 수 있습니다.', f: [] },
});

window.GLOSS = [
  ['SYN', 'syn'], ['CHR', 'chr'], ['CRe', 'cre'], ['AK', 'cre'], ['K', 'k'], ['BF1', 'bf'], ['BF2', 'bf'], ['BF', 'bf'],
  ['L1', 'l1'], ['FL', 'fl'], ['FC', 'fc'], ['CT1', 'ct1'], ['ACOCR', 'ct1'], ['MFs', 'mfs'], ['MF', 'mfs'],
  ['Pan', 'pan'], ['PT', 'pt'], ['EGS', 'egs'], ['MCB', 'mcb'], ['ACArr', 'acarr'], ['DCArr', 'dcarr'], ['ADCg', 'adcg'],
  ['MT', 'mt'], ['C/I', 'ci'], ['CON', 'conv'], ['INV', 'inv'], ['VVVF', 'inv'], ['TM', 'tm'], ['SIV', 'siv'], ['Bat', 'bat'], ['BatK', 'batk'],
  ['CM', 'cm'], ['ACM', 'acm'], ['MR', 'mr'], ['BC', 'bc'], ['CIBM', 'cibm'], ['FLBM', 'flbm'], ['MTBM', 'mtbm'], ['MTOM', 'mtom'],
  ['ESK', 'esk'], ['DIR', 'dir'], ['DMV', 'dmv'], ['ZVR', 'zvr'], ['HB', 'hb'], ['MSL', 'msl'], ['FD', 'fd'], ['GTO', 'semi'], ['IGBT', 'semi'],
  ['IM', 'im'], ['DC M', 'dcm'], ['TR', 'tr'], ['CBTC', 'cbtc'], ['ZC', 'cbtc'], ['LTE-R', 'ltr'], ['AFC', 'afc'], ['PSD', 'psd'], ['OCC', 'occ'],
  ['ATS', 'ats'], ['ATC', 'atc'], ['ATP', 'atp'], ['ATO', 'atp'], ['ADU', 'adu'], ['SP', 'sp'], ['SSP', 'ssp'], ['AF', 'af'], ['PF', 'pf'], ['FPW', 'pf'],
  ['AF 궤도회로', 'aftc'], ['T-bar', 'rigid'], ['R-bar', 'rigid'], ['FRP', 'neutral'], ['ADS', 'ads'], ['TC', 'tc'], ['T1', 't1'], ['KTX', 'ktx'],
  ...(window.GLOSS_EXTRA || []),
].filter(([, k]) => PARTS[k]);
const terms = [...GLOSS].sort((a, b) => b[0].length - a[0].length);
const esc = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
const RX = new RegExp('(?<![A-Za-z0-9])(' + terms.map(t => esc(t[0])).join('|') + ')(?![A-Za-z0-9])', 'g');
const MAP = Object.fromEntries(GLOSS);
// 글자 안의 약어 목록 [{s, e, key}]
window.glossTerms = txt => { const r = []; let m; RX.lastIndex = 0; while ((m = RX.exec(txt))) r.push({ s: m.index, e: m.index + m[0].length, key: MAP[m[0]] }); return r; };
// 누른 글자 → 그 위치에 있는 약어의 PARTS 키
window.glossAt = (el, x, y) => {
  const t = el.closest && el.closest('text'); if (!t) return null;
  const list = glossTerms(t.textContent); if (!list.length) return null;
  if (list.length === 1) return list[0].key;
  let i = -1; try { const svg = t.ownerSVGElement, p = svg.createSVGPoint(); p.x = x; p.y = y; i = t.getCharNumAtPosition(p.matrixTransform(t.getScreenCTM().inverse())); } catch (e) {}
  const hit = list.find(o => i >= o.s && i < o.e); return hit ? hit.key : list[0].key;
};
// 장면이 그려진 뒤 약어가 있는 글자에 표시 (손가락 모양 + 점선 밑줄)
window.markGloss = root => root.querySelectorAll('text').forEach(t => { if (glossTerms(t.textContent).length) t.classList.add('gl'); });
})();
