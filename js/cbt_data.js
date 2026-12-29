/* CBT 풀어보기 — 시험 설정 · 장별 출제 배치
   문제는 js/cbt_bank_*.js 문제은행(CBT_BANK)에 있고, 창을 열 때마다 plan대로 장별 문제 수를 무작위로 정해 뽑아요.
   문제 형식 (QB(장 코드, [...]) 한 줄): [문제, [보기 4개], 정답 번호(1~4), 풀이(HTML 가능), 출처, 추가 설정]
   추가 설정: { lv: 난이도(1 · 2 · 3, 없으면 js/cbt.js level()이 유형을 보고 정함), t: 표 HTML(빈칸은 <span class="bl">㉠</span>), img: 그림 경로, hole: [[x%, y%, w%, h%, '㉠'], ...], fix: 1 (보기 순서 고정) }
   장 코드 — 법: L1 총칙 · L2 안전관리체계 · L3 종사자 안전관리 · L5 운행안전 · 철도보호 · L6 사고조사 · 처리 · L8 보칙 · L9 벌칙 (각 장의 법 · 시행령 · 시행규칙)
              LR 철도차량운전규칙 · LU 도시철도운전규칙 · LA 사고조사 · 보고 · LE 교육
   도시철도시스템 일반 U1~U11 · 구조및기능 E1~E7 · 운전이론 T1~T9 · 비상시 조치 M1~M3 */
window.CBT_EXAM = {
  title: '제2종 전기차량 운전면허 필기 (모의)',
  kind: '제2종 전기차량 운전면허',
  date: '',              // 비워 두면 오늘 날짜
  part: 1,               // 부
  minutes: 0,            // 제한 시간(분). 0이면 제한 없이 스톱워치(걸린 시간)
  seat: '01',
  examNo: '0000001',
  name: '수험자',
  birth: '000000',       // 화면 잠금 해제용 생년월일 6자리 (예제)
  // 합격 기준 (철도안전법 시행규칙 제24조): 과목마다 40점 이상, 철도 관련 법은 60점 이상, 전 과목 평균 60점 이상
  pass: { avg: 60, min: 40, minBy: { 0: 60 } },
  subjects: ['철도 관련 법', '도시철도시스템 일반', '전기동차의 구조 및 기능', '운전이론 일반', '비상시 조치'],
  // 난이도 비율 [쉬움, 보통, 어려움] — 과목마다 이 비율로 출제 (사용자 요청 2026-12-29)
  ratio: [0.25, 0.5, 0.25],
  // 과목별 장 배치: ch = [장 코드, 최소, 최대], total = 과목 문항 수
  plan: [
    { total: 20, ch: [['L1', 1, 3], ['L2', 1, 3], ['L3', 1, 3], ['L5', 1, 3], ['L6', 1, 3], ['L8', 1, 3], ['L9', 1, 3], ['LR', 1, 3], ['LU', 1, 3], ['LA', 1, 1], ['LE', 1, 1]] },
    { total: 20, ch: [['U1', 1, 1], ['U2', 2, 3], ['U3', 2, 3], ['U4', 2, 3], ['U5', 2, 3], ['U6', 2, 3], ['U7', 2, 3], ['U8', 2, 3], ['U9', 2, 3], ['U10', 2, 3], ['U11', 1, 1]] },
    { total: 40, ch: [['E1', 3, 5], ['E2', 5, 8], ['E3', 5, 7], ['E4', 5, 7], ['E5', 5, 7], ['E6', 6, 8], ['E7', 5, 7]] },
    { total: 20, ch: [['T1', 2, 4], ['T2', 2, 4], ['T3', 2, 4], ['T4', 2, 4], ['T5', 2, 4], ['T6', 2, 4], ['T7', 1, 1], ['T8', 1, 1], ['T9', 2, 2]] },
    { total: 20, ch: [['M1', 4, 4], ['M2', 6, 8], ['M3', 6, 10]] },
  ],
};

window.CBT_BANK = window.CBT_BANK || [];
window.QB = (c, list) => list.forEach(r => window.CBT_BANK.push({ c, q: r[0], o: r[1], a: r[2], e: r[3], src: r[4], ...(r[5] || {}) }));

/* ---------- 문장 묶음 문제 (js/cbt_set_*.js) — 2026-12-29 사용자 요청: 보통 · 어려움 문제를 말 · 주체 · 수치를 바꿔 여러 유형으로
   QS(장, 난이도, 주제, 출처, ['… {맞는 말|바꾼 말|다른 바꾼 말} …', …])  → 틀린 것 · 맞는 것 (어려움은 ㄱㄴㄷ 모두 고르기도)
   QI(장, 난이도, 주제, 출처, [해당하는 것], [해당하지 않는 것])            → 해당하지 않는 것 · 해당하는 것 · 잘못 들어간 것 · 몇 개
   난이도 lv: 1 쉬움 · 2 보통 · 3 어려움.  g: 묶음 이름 — 같은 g는 한 시험에 한 문제만 나옴 (js/cbt.js draw) */
(() => {
  const B = window.CBT_BANK, JONG = { 0: 1, 1: 8, 3: 1, 6: 1, 7: 8, 8: 8, L: 8, R: 8, M: 1, N: 1, k: 1, n: 1, '‰': 8 };
  function jong(w) { // 끝소리 받침: 0 없음 · 8 ㄹ · 그 밖 있음
    w = w.replace(/<[^>]+>/g, '').replace(/\([^)]*\)$/, '').trim();
    if (/(km\/h|Hz|km\/h\/s|㎠|mm|kg|km|kW|kVA|rpm|gal)$/.test(w)) return /(gal|rpm)$/.test(w) ? 1 : 0;
    if (/[A-Za-z]\d$/.test(w)) return /1$/.test(w) ? 1 : 0; // L1(원) · L2 · L3(쓰리)
    const c = w.slice(-1), k = c.charCodeAt(0) - 0xac00;
    return k >= 0 && k < 11172 ? k % 28 : JONG[c] || 0;
  }
  const PAIR = [['을', '를'], ['이', '가'], ['은', '는'], ['과', '와'], ['이라', '라'], ['으로', '로']];
  function josa(w, rest) { // 고른 말에 맞게 바로 뒤의 조사를 고침
    const m = rest.match(/^(으로|이라|로|라|을|를|이|가|은|는|과|와)(\((으로|이라|로|라|을|를|이|가|은|는|과|와)\))?(?=부터|\s|[.,]|$)/);
    if (!m) return rest;
    const p = PAIR.find(x => x.includes(m[1])), j = jong(w);
    return (p[0] === '으로' ? (j && j !== 8 ? p[0] : p[1]) : j ? p[0] : p[1]) + rest.slice(m[0].length);
  }
  const SPLIT = /\{([^{}]+)\}/;
  // k = 0 맞는 문장, k ≥ 1 바꾼 문장. bold면 고른 말을 굵게
  function say(s, k, bold) {
    let out = '', m;
    while ((m = s.match(SPLIT))) {
      const v = m[1].split('|'), w = k ? v[1 + (k - 1) % (v.length - 1)] : v[0];
      out += s.slice(0, m.index) + (bold ? `<b>${w}</b>` : w); s = josa(w, s.slice(m.index + m[0].length));
    }
    return out + s;
  }
  const li = (k, a) => `<div class="bogi">${a.map((x, i) => `<div><b>${k[i]}</b> ${x}</div>`).join('')}</div>`;
  const KO = ['ㄱ', 'ㄴ', 'ㄷ'], CI = ['㉠', '㉡', '㉢', '㉣'];
  const put = (o, i, a) => { const r = o.slice(); r.splice(i, 0, a); return r; };
  window.QS = (c, lv, topic, src, st) => {
    const n = st.length, g = `${c}:${topic}`, add = x => B.push({ c, lv, g, src, ...x });
    const T = st.map(s => say(s, 0)), F = (i, k) => say(st[i], 1 + k), R = st.map(s => say(s, 0, 1)), oth = (i, d) => [1, 2, 3].map(j => (i + (d ? n - j : j)) % n);
    const fact = T.map(x => x);
    st.forEach((s, i) => {
      const o = oth(i, i % 2), o2 = oth(i, (i + 1) % 2);
      add({ q: `${topic}에 대한 설명으로 틀린 것은?`, o: put(o.map(j => T[j]), i % 4, F(i, i)), a: i % 4 + 1, e: `바르게 고치면: ${R[i]}`, f: [fact[i], ...o.map(j => fact[j])] });
      add({ q: `${topic}에 대한 설명으로 맞는 것은?`, o: put(o2.map((j, k) => F(j, k + i)), (i + 2) % 4, T[i]), a: (i + 2) % 4 + 1, e: `나머지를 바르게 고치면<br>${o2.map(j => '· ' + R[j]).join('<br>')}`, f: [fact[i], ...o2.map(j => fact[j])] });
    });
    if (lv === 3) { // ㄱ · ㄴ · ㄷ 가운데 옳은 것 모두 고르기
      const PAT = [[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]], nm = p => p.map((x, i) => x ? KO[i] : '').filter(Boolean).join(', ');
      for (let r = 0; r < Math.min(4, n - 2); r++) {
        const id = [r, r + 1, (r + 2) % n], p = PAT[(r * 2 + n + topic.length) % 6], wrong = PAT.filter(x => x !== p).concat([[1, 1, 1]]);
        const pick = [0, 1, 2].map(j => wrong[(r + j * 2) % 6]), all = [p, ...pick].sort((a, b) => a.reduce((x, y) => x + y) - b.reduce((x, y) => x + y) || (nm(a) < nm(b) ? -1 : 1));
        add({ q: `${topic}에 대한 설명으로 옳은 것만을 &lt;보기&gt;에서 모두 고른 것은?`, t: li(KO, id.map((j, k) => p[k] ? T[j] : F(j, r))), o: all.map(nm), a: all.indexOf(p) + 1, fix: 1,
          e: id.map((j, k) => `${KO[k]}. ${p[k] ? '맞음' : '틀림'} : ${R[j]}`).join('<br>'), f: id.map(j => fact[j]) });
      }
    }
  };
  window.QI = (c, lv, topic, src, yes, no) => {
    const n = yes.length, g = `${c}:${topic}`, add = x => B.push({ c, lv, g, src, f: [topic + ' ' + yes.join(' ')], ...x }), all = `해당하는 것: ${yes.join(' · ')}`;
    no.forEach((x, i) => {
      add({ q: `다음 중 ${topic}에 해당하지 않는 것은?`, o: put([0, 1, 2].map(j => yes[(i + j) % n]), i % 4, x), a: i % 4 + 1, e: `<b>${x}</b> : 해당하지 않음<br>${all}` });
      if (n > 3) { const y = [0, 1, 2].map(j => yes[(i + 1 + j) % n]), k = (i + 1) % 4, l = put(y, k, x);
        add({ q: `다음은 ${topic}${josa(topic, '을')} 나열한 것이다. 잘못 들어간 것은?`, t: li(CI, l), o: CI, a: k + 1, fix: 1, e: `<b>${CI[k]} ${x}</b> : 해당하지 않음<br>${all}` }); }
    });
    if (no.length >= 3) yes.forEach((y, i) => add({ q: `다음 중 ${topic}에 해당하는 것은?`, o: put([0, 1, 2].map(j => no[(i + j) % no.length]), i % 4, y), a: i % 4 + 1, e: all }));
    if (n > 2 && no.length > 1) [2, 3].forEach(h => { // 모두 몇 개인가
      const l = [...yes.slice(0, h), ...no.slice(0, 5 - h)].map((x, i, a) => a[(i * 2 + h) % 5]).filter(Boolean); if (l.length < 5) return;
      add({ q: `&lt;보기&gt;에서 ${topic}에 해당하는 것은 모두 몇 개인가?`, t: li(['㉠', '㉡', '㉢', '㉣', '㉤'], l), o: ['1개', '2개', '3개', '4개'], a: h, fix: 1, e: `<b>${yes.slice(0, h).join(', ')}</b>만 해당함<br>${all}` });
    });
  };
})();
