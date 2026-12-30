/* CBT 풀어보기 — 큐넷 필기 CBT 화면처럼 동작하는 연습 화면
   문제 · 시험 설정은 js/cbt_data.js (CBT_EXAM, CBT_QUESTIONS) */
(() => {
  const E = window.CBT_EXAM, SUB = E.subjects;
  // ---------- 출제: 문제은행(CBT_BANK)에서 장별 배치(E.plan)대로 무작위로 뽑음 ----------
  const rnd = n => Math.floor(Math.random() * n);
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function counts4(plan, total) { // 장마다 [최소, 최대] 안에서 합이 total이 되게 무작위로 나눔
    const n = plan.map(p => p[1]); let left = total - n.reduce((a, b) => a + b, 0), guard = 9999;
    while (left > 0 && guard--) { const i = rnd(plan.length); if (n[i] < plan[i][2]) { n[i]++; left--; } }
    return n;
  }
  // ---------- 난이도: 1 쉬움 · 2 보통 · 3 어려움 ----------
  // 문장 묶음 문제(cbt_set_*.js)는 lv가 적혀 있고, 나머지는 유형을 보고 정함
  const LVN = ['', '쉬움', '보통', '어려움'], KILL = /^\[킬러\]/;
  function level(q) {
    if (q.lv) return q.lv;
    if (/^\[(킬러|개념 비틀기|용어 바꾸기|용어 비틀기)\]/.test(q.q)) return q.lv = 3;
    const s = q.q.replace(/<[^>]+>/g, ''), len = q.o.reduce((n, o) => n + String(o).replace(/<[^>]+>/g, '').length, 0) / q.o.length;
    return q.lv = q.t || q.img || len > 14 || /(틀린|아닌|않는|없는|않은|먼\s*것|다른\s*것|잘못|모두|순서|설명으로|구하|얼마)/.test(s) ? 2 : 1;
  }
  // ---------- 비슷한 문제 거르기: 숫자만 바꾼 문제 · 같은 내용을 묻는 문제가 한 시험에 같이 나오지 않게 ----------
  const TAG0 = /^\[[^\]]+\]\s*/;
  const BOIL = /다음\s*(표|중)?|에\s*대한\s*설명으로|을\s*구하는\s*식은|를\s*구하는\s*식은|의\s*역할은|의\s*정의로|으로|로|(맞는|옳은|틀린|바른|아닌|해당하지\s*않는|해당하는)\s*것은|바르게\s*나타낸\s*것은|기준은|무엇인가|얼마인가|약/g;
  const normQ = s => s.replace(TAG0, '').replace(/<[^>]+>/g, '').replace(BOIL, '').replace(/[0-9.,·:~%()\[\]“”"'?？!\s\-㉠㉡㉢]/g, '');
  const normO = s => String(s).replace(/<[^>]+>/g, '').replace(/[\s·.,]/g, '');
  const bigr = s => { const r = new Set(); for (let i = 0; i < s.length - 1; i++) r.add(s.slice(i, i + 2)); return r; };
  const both = (a, b) => { let n = 0; if (a.size > b.size) [a, b] = [b, a]; for (const x of a) if (b.has(x)) n++; return n; };
  // 문제가 묻는 내용: 문장 묶음은 f(맞는 문장들), 나머지는 문제 + 정답. 보기가 문장이면 보기도 하나씩
  const FB = /이다|한다|하는|있다|없다|되는|된다|것은|것이|경우|해당|설명|<[^>]+>|&[a-z]+;|[\s.,·:?!“”"'「」()<>~\-]/g;
  const fact = s => bigr(String(s).replace(TAG0, '').replace(BOIL, '').replace(FB, ''));
  function facts(q) {
    const r = q.f ? q.f.map(fact) : [fact(q.q + ' ' + (q.t || '') + ' ' + q.o[q.a - 1])];
    if (!q.f) q.o.forEach(o => { if (normO(o).length > 16) r.push(fact(o)); });
    return r.filter(x => x.size >= 5);
  }
  // 흔한 글자 묶음은 가볍게, 드문 말(MFs · 48Hz …)은 무겁게 쳐서 겹침을 잼
  const DF = new Map(), SEEN = new Set();
  (window.CBT_BANK || []).forEach(q => { const k = q.f ? q.f.join() : q.q + q.o[q.a - 1]; if (SEEN.has(k)) return; SEEN.add(k); sig(q).f.forEach(x => x.forEach(w => DF.set(w, (DF.get(w) || 0) + 1))); });
  const W = w => Math.log(SEEN.size * 3 / (DF.get(w) || 1)), sum = x => { let n = 0; x.forEach(w => { n += W(w); }); return n; };
  const wt = q => sig(q).w || (sig(q).w = sig(q).f.map(sum));
  function overlap(a, b) { // 두 문제가 같은 내용을 묻는 정도 0~1
    const A = sig(a).f, C = sig(b).f, wa = wt(a), wb = wt(b); let m = 0;
    A.forEach((x, i) => C.forEach((y, j) => {
      let n = 0; const [p, r] = x.size < y.size ? [x, y] : [y, x];
      for (const w of p) if (r.has(w)) n += W(w);
      m = Math.max(m, n / Math.min(wa[i], wb[j]));
    }));
    return m;
  }
  function sig(q) { return q._g || (q._g = { b: bigr(normQ(q.q)), o: new Set(q.o.map(normO)), f: facts(q) }); }
  function similar(a, b) {
    if (a.g && a.g === b.g) return true;
    const A = sig(a), Bq = sig(b);
    if (!(a.g && b.g)) { // 문장 묶음끼리는 문제 줄기가 원래 비슷해서 내용(f)으로만 견줌
      const d = A.b.size && Bq.b.size ? 2 * both(A.b, Bq.b) / (A.b.size + Bq.b.size) : 0, o = both(A.o, Bq.o);
      if (d >= 0.6 || o >= 4 || (o >= 3 && d >= 0.3) || (o >= 2 && d >= 0.45)) return true;
    }
    return overlap(a, b) >= 0.4 || leak(a, b) || leak(b, a);
  }
  // 한 문제의 정답이 다른 문제의 줄기 · 정답에 그대로 나오면(예: 답이 'K'인 문제 + 'K(교류 접촉기)의 역할은?') 같이 내지 않음 (2026-12-29)
  const plain = s => String(s).replace(TAG0, '').replace(/<[^>]+>/g, ' ');
  const STEMS = (window.CBT_BANK || []).map(q => plain(q.q) + ' ' + plain(q.t || ''));
  const CODE = /[A-Za-z][A-Za-z0-9′'\/-]*/g, UNIT = /^(k?V|kVA|kW|A|Hz|km|h|mm|cm|m|s|t|kg|kgf|gal|RPM|rpm|mA|MW|kHz|MHz|km\/h|m\/s|kg\/㎠|kgf\/㎠)$/;
  const DFC = new Map(); STEMS.forEach(t => new Set(t.match(CODE) || []).forEach(w => DFC.set(w, (DFC.get(w) || 0) + 1)));
  const DFK = new Map(), dfk = w => { if (!DFK.has(w)) { let n = 0; for (const t of STEMS) if (t.includes(w)) n++; DFK.set(w, n); } return DFK.get(w); };
  function ans(q) {
    if (q._k) return q._k;
    const o = plain(q.o[q.a - 1]).trim(), codes = o.replace(/\s+/g, '').length > 25 ? [] : (o.match(CODE) || []).filter(w => !UNIT.test(w) && (DFC.get(w) || 0) <= 150); // 긴 문장 보기는 정답이 아니라 설명이라 뺌
    const ko = o.replace(/\s+/g, ''), word = /^[가-힣]{2,10}$/.test(ko) && dfk(ko) <= 25 ? ko : null;
    return q._k = { codes, word };
  }
  function leak(a, b) {
    const k = ans(a), t = plain(b.q) + ' ' + plain(b.t || '') + ' ' + plain(b.o[b.a - 1]);
    if (k.codes.length && k.codes.length <= 3) { const ws = new Set(t.match(CODE) || []); if (k.codes.some(w => ws.has(w))) return true; }
    return !!(k.word && t.includes(k.word));
  }
  // 과목 문항 수를 난이도 비율대로 나눔 (2026-12-30 사용자: 쉬움 10 · 보통 50 · 어려움 40 → 20문항 2 · 10 · 8, 40문항 4 · 20 · 16)
  function quota(total) {
    const r = E.ratio || [0.1, 0.5, 0.4], e = Math.round(total * r[0]), h = Math.round(total * r[2]);
    return [...Array(h).fill(3), ...Array(total - e - h).fill(2), ...Array(e).fill(1)];
  }
  function draw() {
    const B = window.CBT_BANK || [], out = [];
    if (!B.length || !E.plan) return (window.CBT_QUESTIONS || []).map((q, i) => ({ ...q, i }));
    // 장 · 난이도마다 '묶음' 목록: 같은 g는 한 묶음이라 문장이 많은 묶음만 자꾸 나오지 않음
    const POOL = {};
    B.forEach(q => {
      if (KILL.test(q.q)) return;
      const p = POOL[q.c + level(q)] = POOL[q.c + level(q)] || { set: {}, one: [] };
      q.g ? (p.set[q.g] = p.set[q.g] || []).push(q) : p.one.push([q]);
    });
    const take = (c, lv, used) => {
      const p = POOL[c + lv]; if (!p) return null;
      let a = shuf(Object.values(p.set)), b = shuf(p.one.slice());
      const k = lv === 2 ? 4 : 1, r = a.length * k / (a.length * k + b.length); // 보통은 새 유형(묶음)이 더 자주 나오게 4배로 침
      while (a.length || b.length) {
        const u = (a.length && (!b.length || Math.random() < r) ? a : b).pop(), q = u[rnd(u.length)];
        if (!used.some(x => similar(x, q))) return q;
      }
      return null;
    };
    // 킬러: 시험 전체에서 최대 1문제, 법 · 도시철도에서만, 40%는 아예 안 나옴 (2026-12-27). 어려움 한 자리를 씀
    const ks = Math.random() >= 0.4 ? shuf(B.filter(q => KILL.test(q.q) && /^[LU]/.test(q.c))) : [], ksub = rnd(2);
    E.plan.forEach((pl, s) => {
      let best = null;
      for (let t = 0; t < 12; t++) { // 다 채우지 못하면 장 배치를 다시 뽑음
        const n = counts4(pl.ch, pl.total), lv = quota(pl.total), got = [];
        const slot = shuf(pl.ch.flatMap(([c], j) => Array(n[j]).fill(c)));
        if (ks.length && s === ksub) { const k = ks.find(q => slot.includes(q.c) && !out.some(x => similar(x, q))); if (k) { got.push(k); slot.splice(slot.indexOf(k.c), 1); lv.shift(); } }
        for (const l of lv) { // 어려움 → 보통 → 쉬움 순서로, 그 난이도가 있는 장을 찾아 넣음
          for (let i = 0; i < slot.length; i++) { const q = take(slot[i], l, out.concat(got)); if (q) { got.push(q); slot.splice(i, 1); break; } }
        }
        if (!best || got.length > best.got.length) best = { got, slot };
        if (!slot.length) break;
      }
      best.slot.forEach(c => { // 여기까지 오면 난이도만 양보하고, 비슷한 문제는 끝까지 피함
        const q = take(c, 2, out.concat(best.got)) || take(c, 1, out.concat(best.got)) || take(c, 3, out.concat(best.got)) || shuf(B.filter(x => x.c === c && !KILL.test(x.q) && !best.got.includes(x)))[0];
        best.got.push(q);
      });
      const ord = pl.ch.map(x => x[0]);
      shuf(best.got).sort((a, b) => ord.indexOf(a.c) - ord.indexOf(b.c)).forEach(q => out.push({ ...q, s, i: out.length }));
    });
    return out.map(q => { // 보기 순서 섞기 (fix: 순서 고정 문제)
      if (q.fix) return q;
      const idx = shuf(q.o.map((_, j) => j));
      return { ...q, o: idx.map(j => q.o[j]), a: idx.indexOf(q.a - 1) + 1 };
    });
  }
  window.__CBT = { draw, leak, similar, level };
  const Q = draw().sort((a, b) => a.s - b.s || a.i - b.i);
  Q.forEach((q, k) => { q.no = k + 1; });
  const N = Q.length, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0'), CN = ['①', '②', '③', '④', '⑤'];
  const today = (() => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; })();
  const S = { ans: Array(N).fill(0), chk: Array(N).fill(false), ly: 2, fs: 0, page: 0, left: E.minutes * 60, mode: 'exam', cur: 0 };

  // ---------- 쪽 나누기 (과목이 섞이지 않게) ----------
  let PAGES = [];
  function paginate() {
    const per = S.ly === 2 ? 4 : S.ly === 1 ? 2 : 1;
    PAGES = [];
    SUB.forEach((_, s) => { const qs = Q.filter(q => q.s === s); for (let i = 0; i < qs.length; i += per) PAGES.push(qs.slice(i, i + per)); });
    if (!PAGES.length) PAGES = [[]];
  }
  const pageOf = k => PAGES.findIndex(p => p.some(q => q.no - 1 === k));

  // ---------- 머리 ----------
  document.title = `CBT 풀어보기 // ${E.title}`;
  $('#seat').textContent = E.seat; $('#ttl').textContent = E.title;
  $('#eno').textContent = E.examNo; $('#enm').textContent = E.name;
  $('#lim').textContent = E.minutes ? `${E.minutes}분` : '없음';
  document.body.classList.add('m-exam');

  // ---------- 문제 영역 ----------
  const TAGRE = /^\[(킬러|개념 비틀기|용어 바꾸기|용어 비틀기)\]\s*/; // 문제 유형 표시는 풀 때 숨기고 다시 보기에서만
  function qHtml(q) {
    const k = q.no - 1, a = S.ans[k], rv = S.mode === 'rv';
    const opts = q.o.map((t, j) => {
      const n = j + 1, sel = a === n, cls = ['cn', sel ? 'sel' : '', rv && n === q.a ? 'ans' : '', rv && sel && n !== q.a ? 'wrong' : ''].join(' ');
      return `<div class="opt" data-q="${k}" data-o="${n}"><span class="${cls}">${sel && !rv ? '' : CN[j].replace(/[①-⑤]/, String(n))}</span><span>${t}</span></div>`;
    }).join('');
    const tag = rv ? `<div class="rvtag ${a === q.a ? 'o' : 'x'}">${a === q.a ? '정답' : a ? `오답 · 정답 ${CN[q.a - 1]}` : `안 푼 문제 · 정답 ${CN[q.a - 1]}`}</div>`
      + `<div class="expl${q.e ? '' : ' empty'}"><div class="eh"><b>풀이</b>${q.c ? `<span class="qtag lv${level(q)}">${LVN[level(q)]}</span>` : ''}${(q.q.match(TAGRE) || [])[1] ? `<span class="qtag">${q.q.match(TAGRE)[1]}</span>` : ''}${q.src ? `<span class="esrc">출처 : ${q.src}</span>` : ''}</div><div class="eb">${q.e || '풀이 준비 중이에요.'}</div></div>` : '';
    return `<div class="q" id="q${k}"><button class="cb ${S.chk[k] ? 'on' : ''}" data-ck="${k}" title="체크 문제"></button><span class="qn">${pad(q.no)}.</span><span class="qt">${q.q.replace(TAGRE, '')}</span>${q.t ? `<div class="qtbl">${q.t}</div>` : ''}${q.img ? `<div class="qimgw"><img class="qimg" src="${q.img}" alt="">${(q.hole || []).map(([x, y, w, h, l]) => `<span class="hole" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">${l || '?'}</span>`).join('')}</div>` : ''}<div class="opts">${opts}</div>${tag}</div>`;
  }
  function renderQ() {
    const p = PAGES[S.page] || [], qa = $('#qarea');
    qa.className = 'qarea l' + S.ly + (S.mode === 'rv' ? ' rv-ok' : '');
    if (S.ly === 2) { const h = Math.ceil(p.length / 2); qa.innerHTML = `<div class="qcol">${p.slice(0, h).map(qHtml).join('')}</div><div class="qcol">${p.slice(h).map(qHtml).join('')}</div>`; }
    else qa.innerHTML = `<div class="qcol">${p.map(qHtml).join('')}</div>`;
    qa.scrollTop = 0;
    const s = p[0] ? p[0].s : 0, cnt = Q.filter(q => q.s === s).length;
    $('#subj').innerHTML = `제 ${s + 1}과목 : ${SUB[s]}<small>(과목 문제 수 : ${cnt})</small>`;
    $('#psel').value = s;
    $('#pg').textContent = `${S.page + 1} / ${PAGES.length}`;
    $('#pv').disabled = S.page === 0; $('#nx').disabled = S.page >= PAGES.length - 1;
  }

  // ---------- 답안 표기란 ----------
  $('#psel').innerHTML = SUB.map((t, i) => `<option value="${i}">${t}</option>`).join('');
  function omrRow(q, chk) {
    const k = q.no - 1, a = S.ans[k];
    return `<div class="or" data-r="${k}">${chk ? `<span class="oc"><button class="cb ${S.chk[k] ? 'on' : ''}" data-ck="${k}"></button></span>` : ''}<span class="onum" data-go="${k}">${pad(q.no)}</span>`
      + q.o.slice(0, 4).map((_, j) => `<button class="bub ${a === j + 1 ? 'sel' : ''}" data-q="${k}" data-o="${j + 1}" ${S.mode !== 'exam' ? 'disabled' : ''}>${j + 1}</button>`).join('') + '</div>';
  }
  function renderOmr() {
    $('#omr').innerHTML = Q.map(q => omrRow(q, true)).join('');
    const p = PAGES[S.page] || []; p.forEach(q => { const r = $(`#omr [data-r="${q.no - 1}"]`); if (r) r.classList.add('cur'); });
  }
  function counts() {
    const rem = S.ans.filter(a => !a).length, ck = S.chk.filter(Boolean).length;
    $('#b-all span').textContent = N; $('#b-rem span').textContent = rem; $('#b-chk span').textContent = ck;
  }
  function render() { renderQ(); renderOmr(); counts(); }

  function go(k, flash) {
    const p = pageOf(k); if (p < 0) return;
    if (p !== S.page) { S.page = p; render(); }
    const el = $('#q' + k); if (el) { el.scrollIntoView({ block: 'nearest' }); if (flash) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } }
    const r = $(`#omr [data-r="${k}"]`); if (r) r.scrollIntoView({ block: 'nearest' });
  }
  function pick(k, o) {
    if (S.mode !== 'exam') return;
    S.ans[k] = o; renderQ(); renderOmr(); counts();
    const r = $(`#omr [data-r="${k}"]`); if (r) r.scrollIntoView({ block: 'nearest' });
  }
  function toggleChk(k) { if (S.mode === 'result') return; S.chk[k] = !S.chk[k]; renderQ(); renderOmr(); counts(); }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-o],[data-ck],[data-go],[data-close],[data-n]'); if (!t) return;
    if (t.dataset.ck != null) toggleChk(+t.dataset.ck);
    else if (t.dataset.o != null) pick(+t.dataset.q, +t.dataset.o);
    else if (t.dataset.go != null) { if (S.mode === 'review') backToExam(); go(+t.dataset.go, true); }
    else if (t.dataset.n != null) { closePop(); go(+t.dataset.n, true); }
    else if (t.dataset.close != null) closePop();
  });
  $('#psel').onchange = e => { const s = +e.target.value, q = Q.find(x => x.s === s); if (q) { go(q.no - 1); const r = $(`#omr [data-r="${q.no - 1}"]`); if (r) $('#omr').scrollTop = r.offsetTop - $('#omr').offsetTop; } };
  $('#pv').onclick = () => { if (S.page > 0) { S.page--; render(); } };
  $('#nx').onclick = () => { if (S.page < PAGES.length - 1) { S.page++; render(); } };
  $$('[data-fs]').forEach(b => b.onclick = () => { S.fs = +b.dataset.fs; $$('[data-fs]').forEach(x => x.classList.toggle('on', x === b)); document.body.classList.toggle('fs1', S.fs === 1); });
  $$('[data-ly]').forEach(b => b.onclick = () => {
    const first = (PAGES[S.page] || [])[0]; S.ly = +b.dataset.ly; $$('[data-ly]').forEach(x => x.classList.toggle('on', x === b));
    paginate(); S.page = first ? Math.max(0, pageOf(first.no - 1)) : 0; render();
  });
  document.addEventListener('keydown', e => {
    if (S.mode === 'result' || !$('#lock').hidden || e.target.tagName === 'INPUT' || !$('#calc').hidden) return;
    if (e.key === 'ArrowRight') $('#nx').click(); else if (e.key === 'ArrowLeft') $('#pv').click();
  });

  // ---------- 목록 팝업 ----------
  function listPop(kind) {
    const ttl = { rem: '남은 문제', chk: '체크 문제', all: '전체 문제' }[kind];
    const ks = Q.map(q => q.no - 1).filter(k => kind === 'all' ? true : kind === 'rem' ? !S.ans[k] : S.chk[k]);
    $('#lp-t').textContent = ttl;
    $('#lp-n').className = 'nums ' + kind;
    $('#lp-n').innerHTML = ks.length ? ks.map(k => `<button data-n="${k}" class="${S.ans[k] ? 'done' : ''}">${pad(k + 1)}</button>`).join('') : `<span class="none">${ttl}가 없습니다.</span>`;
    $('#lp').hidden = false;
  }
  $('#b-all').onclick = () => listPop('all'); $('#b-rem').onclick = () => listPop('rem'); $('#b-chk').onclick = () => listPop('chk');
  function closePop() { $('#lp').hidden = true; $('#cf').hidden = true; }
  $$('.dim').forEach(d => d.addEventListener('click', e => { if (e.target === d) closePop(); }));

  // ---------- 남은 시간 ----------
  const fmt = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
  const SW = !E.minutes; // 제한 시간이 없으면 스톱워치 (걸린 시간)
  S.used = 0;
  const fmtH = s => s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : fmt(s);
  function tick() {
    if (S.mode === 'result' || S.mode === 'rv') return;
    if (!$('#lock').hidden) return; // 화면 잠금 중에는 멈춤
    S.used++;
    if (SW) { $('#left').textContent = fmtH(S.used); return; }
    S.left = Math.max(0, S.left - 1);
    $('#left').textContent = fmt(S.left); $('#left').classList.toggle('warn', S.left <= 600);
    if (S.left === 0) { finish(true); }
  }
  if (SW) { $('#left').textContent = '0:00'; const sm = document.querySelector('.lim small'); if (sm) sm.textContent = '제한 시간 없음'; $('#lim').textContent = '걸린 시간'; const lt = document.querySelector('.left'); if (lt) lt.title = '걸린 시간'; }
  else { $('#left').textContent = fmt(S.left); $('#left').classList.toggle('warn', S.left <= 600); }
  const TIMER = setInterval(tick, 1000);

  // ---------- 답안 제출 → 확인 화면 ----------
  function info() {
    const used = E.minutes * 60 - S.left, lm = Math.floor(S.left / 60);
    $('#itbl').innerHTML = [['시험명', E.title], ['시험일자', E.date || today], ['부', E.part], ['응시종목', E.kind], ['수험번호', E.examNo], ['수험자명', E.name], SW ? ['걸린시간', fmtH(S.used)] : ['남은시간', `${lm}:${pad(S.left % 60)}`]]
      .map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('');
    return used;
  }
  function showReview() {
    if (S.mode === 'rv') { showResult(); return; }
    S.mode = 'review'; info();
    $('#rcols').innerHTML = SUB.map((t, s) => {
      const qs = Q.filter(q => q.s === s); if (!qs.length) return '';
      return `<div class="rcol"><h4 title="${t}">${t}</h4>${qs.map(q => omrRow(q, false).replace('class="or"', `class="or${S.ans[q.no - 1] ? '' : ' miss'}"`)).join('')}</div>`;
    }).join('');
    $('#exam').hidden = true; $('#review').hidden = false; document.body.classList.remove('m-exam');
  }
  function backToExam() { S.mode = 'exam'; $('#review').hidden = true; $('#exam').hidden = false; document.body.classList.add('m-exam'); render(); }
  $('#b-sub').onclick = showReview;
  $('#b-back').onclick = backToExam;
  $('#b-final').onclick = () => {
    const rem = S.ans.filter(a => !a).length;
    $('#cf-m').textContent = rem ? `안 푼 문제가 ${rem}개 존재합니다. 그래도 답안을 제출하시겠습니까?` : '답안을 제출하시겠습니까? 제출 후에는 답안을 수정할 수 없습니다.';
    $('#cf').hidden = false;
  };
  $('#cf-y').onclick = () => { closePop(); finish(false); };

  // ---------- 채점 · 결과 ----------
  function finish(timeout) {
    clearInterval(TIMER); S.mode = 'result';
    if (timeout) { $('#cf').hidden = true; $('#lp').hidden = true; }
    showResult(timeout);
  }
  function showResult(timeout) {
    S.mode = 'result';
    const P = E.pass || { avg: 60, min: 40, minBy: {} };
    const rows = SUB.map((t, s) => {
      const qs = Q.filter(q => q.s === s); if (!qs.length) return null;
      const ok = qs.filter(q => S.ans[q.no - 1] === q.a).length, sc = Math.round(ok / qs.length * 100), min = (P.minBy || {})[s] ?? P.min;
      return { t, sc, ok, n: qs.length, cut: sc < min, min };
    }).filter(Boolean);
    const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.sc, 0) / rows.length * 10) / 10 : 0;
    const pass = avg >= P.avg && !rows.some(r => r.cut);
    $('#r-h').textContent = (timeout ? '시험 시간이 끝나 답안이 자동 제출되었습니다. ' : '') + (pass ? '합격을 축하드립니다.' : '아쉽지만 불합격입니다.');
    $('#r-t').innerHTML = `<tr><th>수험자 이름</th><td>${E.name}</td></tr><tr><th>응시종목</th><td>${E.kind}</td></tr><tr><th>득점</th><td class="big">${avg}</td></tr>${SW ? `<tr><th>걸린 시간</th><td>${fmtH(S.used)}</td></tr>` : ''}<tr><th>가채점결과</th><td class="big ${pass ? '' : 'fail'}">${pass ? '합격' : '불합격'}</td></tr>`;
    $('#r-t2').innerHTML = `<tr><th>세부과목명</th><th>득점</th><th>맞힌 문제</th><th>비고</th></tr>` + rows.map(r => `<tr><td>${r.t}</td><td>${r.sc}</td><td>${r.ok} / ${r.n}</td><td class="${r.cut ? 'fail' : ''}">${r.cut ? `과락 (${r.min}점 미만)` : '-'}</td></tr>`).join('');
    $('#exam').hidden = true; $('#review').hidden = true; $('#result').hidden = false; document.body.classList.remove('m-exam');
  }
  $('#b-rv').onclick = () => {
    S.mode = 'rv'; $('#result').hidden = true; $('#exam').hidden = false; document.body.classList.add('m-exam');
    $('#left').textContent = SW ? fmtH(S.used) : '종료'; $('#left').classList.remove('warn');
    $('#b-sub').innerHTML = '결과 보기 <i class="arr"></i>'; S.page = 0; render();
  };
  $('#b-done').onclick = () => { window.close(); setTimeout(() => { location.href = 'index.html'; }, 300); };

  // ---------- 화면 잠금 ----------
  $('#lk-t').innerHTML = `<tr><th>수험번호</th><td>${E.examNo}</td></tr><tr><th>성명</th><td>${E.name}</td></tr><tr><th>응시종목</th><td>${E.kind}</td></tr><tr><th>생년월일</th><td><input id="lk-in" maxlength="6" placeholder="ex. 990101" inputmode="numeric"> <small>(예제: ${E.birth})</small></td></tr>`;
  $('#b-lock').onclick = () => { $('#lock').hidden = false; $('#lk-m').textContent = ''; $('#lk-in').value = ''; setTimeout(() => $('#lk-in').focus(), 50); };
  const unlock = () => { if ($('#lk-in').value === String(E.birth)) $('#lock').hidden = true; else $('#lk-m').textContent = '생년월일이 일치하지 않습니다.'; };
  $('#lk-ok').onclick = unlock; $('#lk-in').addEventListener('keydown', e => { if (e.key === 'Enter') unlock(); });

  // ---------- 계산기 ----------
  const C = { v: '0', acc: null, op: null, fresh: true };
  const KEYS = [['CA', 'op'], ['←', 'op'], ['%', 'op'], ['÷', 'op'], ['7'], ['8'], ['9'], ['×', 'op'], ['4'], ['5'], ['6'], ['-', 'op'], ['1'], ['2'], ['3'], ['+', 'op'], ['0', 'w2'], ['.'], ['=', 'eq']];
  $('#calc-k').innerHTML = KEYS.map(([k, c]) => `<button class="${c || ''}" data-k="${k}">${k}</button>`).join('').replace('class="eq"', 'class="eq" style="grid-row:auto;height:38px"');
  const calc = (a, b, op) => op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : op === '÷' ? (b === 0 ? NaN : a / b) : b;
  const show = () => { const n = Number(C.v); $('#calc-v').value = isFinite(n) ? (C.v.endsWith('.') ? C.v : String(+n.toPrecision(12))) : '오류'; };
  function key(k) {
    if (/^[0-9]$/.test(k)) { C.v = C.fresh || C.v === '0' ? k : C.v + k; C.fresh = false; }
    else if (k === '.') { if (C.fresh) { C.v = '0.'; C.fresh = false; } else if (!C.v.includes('.')) C.v += '.'; }
    else if (k === 'CA') { C.v = '0'; C.acc = null; C.op = null; C.fresh = true; }
    else if (k === '←') { C.v = C.v.length > 1 ? C.v.slice(0, -1) : '0'; }
    else if (k === '%') { C.v = String(Number(C.v) / 100); C.fresh = true; }
    else if (k === '=') { if (C.op != null) { C.v = String(calc(C.acc, Number(C.v), C.op)); C.acc = null; C.op = null; } C.fresh = true; }
    else { if (C.op != null && !C.fresh) C.v = String(calc(C.acc, Number(C.v), C.op)); C.acc = Number(C.v); C.op = k; C.fresh = true; }
    show();
  }
  $('#calc-k').onclick = e => { const b = e.target.closest('[data-k]'); if (b) key(b.dataset.k); };
  const cEl = $('#calc');
  $('#calcb').onclick = () => { if (cEl.hidden) { cEl.hidden = false; if (!cEl.style.left) { const r = $('#qarea').getBoundingClientRect(); cEl.style.left = (r.right - 250) + 'px'; cEl.style.top = (r.top + 10) + 'px'; } } else cEl.hidden = true; };
  $('#calc-x').onclick = () => { cEl.hidden = true; };
  document.addEventListener('keydown', e => {
    if (cEl.hidden || e.target.tagName === 'INPUT' && e.target.id !== 'calc-v') return;
    const m = { '*': '×', '/': '÷', Enter: '=', Backspace: '←', Escape: 'CA', Delete: 'CA' }[e.key] || e.key;
    if (/^[0-9.+\-%=]$|^[×÷←]$|^CA$/.test(m)) { e.preventDefault(); key(m); }
  });
  (() => { // 계산기 끌어 옮기기
    let d = null; const h = cEl.querySelector('.ch');
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; d = [e.clientX - cEl.offsetLeft, e.clientY - cEl.offsetTop]; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', e => { if (d) { cEl.style.left = (e.clientX - d[0]) + 'px'; cEl.style.top = (e.clientY - d[1]) + 'px'; } });
    h.addEventListener('pointerup', () => { d = null; });
  })();

  // 시험 중 창을 닫으려 하면 확인
  window.addEventListener('beforeunload', e => { if (S.mode === 'exam' || S.mode === 'review') { e.preventDefault(); e.returnValue = ''; } });

  paginate(); render();
  window.__cbt = S;
})();
