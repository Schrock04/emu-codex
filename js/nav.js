/* =========================================================
   헤더 2줄 — 위 줄 = 교재(갈래), 아래 줄 = 그 교재의 장
   (사용자 요청 2026-12-28: 회로도가 계속 늘어나니 「전기동차 구조 및 기능」을 장별 탭으로)
   장 이름은 교재 차례 그대로: 1장 전기동차 일반 · 2장 특고압 회로 · 3장 견인 장치 ·
   4장 고압보조 장치 · 5장 저압보조 장치 · 6장 제동 장치 · 7장 운전 보안장치
   새 장 탭을 만들 때: TABS에 탭을 넣고 아래 TGROUPS의 tabs에 id를 더하면 됨.
   ========================================================= */
(() => {
  const add = (id, code, name, after) => { if (!TABS.some(t => t.id === id)) TABS.splice(TABS.findIndex(t => t.id === after) + 1, 0, { id, code, name }); };
  const ren = (id, code, name) => { const t = TABS.find(x => x.id === id); if (t) { t.code = code; t.name = name; } };
  const mv = (ids, tab) => ids.forEach(id => { const t = TOPICS.find(x => x.id === id); if (t) t.tab = tab; });

  ren('car', 'CH1', '1장 · 전동차 일반');
  ren('ckt', 'CH2', '2장 특고압 회로');
  add('ch3', 'CH3', '3장 견인 장치', 'ckt');
  add('ck4', 'CH4', '4장 고압보조 장치', 'ch3');
  ren('brk', 'CH6', '6장 제동 장치');
  add('ck7', 'CH7', '7장 운전 보안장치', 'brk');
  mv(['cks44', 'cks411'], 'ck4');                       // SIV · 연장급전
  mv(['atsfig', 'atc', 'cka46', 'cka46w'], 'ck7');       // ATS · ATC 회로도 (7장)

  window.TGROUPS = [
    { id: 'sys', code: 'SYS', name: '철도 시스템', tabs: ['elec', 'track', 'sig', 'radio'] },
    { id: 'emu', code: 'EMU', name: '전기동차 구조 및 기능', tabs: ['car', 'ckt', 'ch3', 'ck4', 'brk', 'ck7'] },
    { id: 'thy', code: 'THY', name: '운전이론', tabs: ['theory'] },
  ];
  // 어느 갈래에도 없는 탭(다른 파일이 나중에 더한 탭)은 TABS에서 바로 앞 탭의 갈래에 붙임
  TABS.forEach((t, i) => {
    if (TGROUPS.some(g => g.tabs.includes(t.id))) return;
    const prev = TABS.slice(0, i).reverse().find(p => TGROUPS.some(g => g.tabs.includes(p.id)));
    const g = prev ? TGROUPS.find(g => g.tabs.includes(prev.id)) : TGROUPS[0];
    g.tabs.splice(prev ? g.tabs.indexOf(prev.id) + 1 : g.tabs.length, 0, t.id);
  });
  // 빈 탭(토픽 없음)은 숨김
  TGROUPS.forEach(g => { g.tabs = g.tabs.filter(id => TABS.some(t => t.id === id) && TOPICS.some(x => x.tab === id)); });
})();
