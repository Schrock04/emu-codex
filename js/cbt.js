/* CBT 풀어보기 — 큐넷 필기 CBT 화면처럼 동작하는 연습 화면
   문제 · 시험 설정은 js/cbt_data.js (CBT_EXAM, CBT_QUESTIONS) */
(() => {
  const E = window.CBT_EXAM, SUB = E.subjects;
  const Q = (window.CBT_QUESTIONS || []).map((q, i) => ({ ...q, i })).sort((a, b) => a.s - b.s || a.i - b.i);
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
  $('#lim').textContent = `${E.minutes}분`;
  document.body.classList.add('m-exam');

  // ---------- 문제 영역 ----------
  function qHtml(q) {
    const k = q.no - 1, a = S.ans[k], rv = S.mode === 'rv';
    const opts = q.o.map((t, j) => {
      const n = j + 1, sel = a === n, cls = ['cn', sel ? 'sel' : '', rv && n === q.a ? 'ans' : '', rv && sel && n !== q.a ? 'wrong' : ''].join(' ');
      return `<div class="opt" data-q="${k}" data-o="${n}"><span class="${cls}">${sel && !rv ? '' : CN[j].replace(/[①-⑤]/, String(n))}</span><span>${t}</span></div>`;
    }).join('');
    const tag = rv ? `<div class="rvtag ${a === q.a ? 'o' : 'x'}">${a === q.a ? '정답' : a ? `오답 · 정답 ${CN[q.a - 1]}` : `안 푼 문제 · 정답 ${CN[q.a - 1]}`}</div>`
      + `<div class="expl${q.e ? '' : ' empty'}"><div class="eh"><b>풀이</b>${q.src ? `<span class="esrc">출처 : ${q.src}</span>` : ''}</div><div class="eb">${q.e || '풀이 준비 중이에요.'}</div></div>` : '';
    return `<div class="q" id="q${k}"><button class="cb ${S.chk[k] ? 'on' : ''}" data-ck="${k}" title="체크 문제"></button><span class="qn">${pad(q.no)}.</span><span class="qt">${q.q}</span>${q.img ? `<img class="qimg" src="${q.img}" alt="">` : ''}<div class="opts">${opts}</div>${tag}</div>`;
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
  function tick() {
    if (S.mode === 'result' || S.mode === 'rv') return;
    S.left = Math.max(0, S.left - 1);
    $('#left').textContent = fmt(S.left); $('#left').classList.toggle('warn', S.left <= 600);
    if (S.left === 0) { finish(true); }
  }
  $('#left').textContent = fmt(S.left); $('#left').classList.toggle('warn', S.left <= 600);
  const TIMER = setInterval(tick, 1000);

  // ---------- 답안 제출 → 확인 화면 ----------
  function info() {
    const used = E.minutes * 60 - S.left, lm = Math.floor(S.left / 60);
    $('#itbl').innerHTML = [['시험명', E.title], ['시험일자', E.date || today], ['부', E.part], ['응시종목', E.kind], ['수험번호', E.examNo], ['수험자명', E.name], ['남은시간', `${lm}:${pad(S.left % 60)}`]]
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
    $('#r-t').innerHTML = `<tr><th>수험자 이름</th><td>${E.name}</td></tr><tr><th>응시종목</th><td>${E.kind}</td></tr><tr><th>득점</th><td class="big">${avg}</td></tr><tr><th>가채점결과</th><td class="big ${pass ? '' : 'fail'}">${pass ? '합격' : '불합격'}</td></tr>`;
    $('#r-t2').innerHTML = `<tr><th>세부과목명</th><th>득점</th><th>맞힌 문제</th><th>비고</th></tr>` + rows.map(r => `<tr><td>${r.t}</td><td>${r.sc}</td><td>${r.ok} / ${r.n}</td><td class="${r.cut ? 'fail' : ''}">${r.cut ? `과락 (${r.min}점 미만)` : '-'}</td></tr>`).join('');
    $('#exam').hidden = true; $('#review').hidden = true; $('#result').hidden = false; document.body.classList.remove('m-exam');
  }
  $('#b-rv').onclick = () => {
    S.mode = 'rv'; $('#result').hidden = true; $('#exam').hidden = false; document.body.classList.add('m-exam');
    $('#left').textContent = '종료'; $('#left').classList.remove('warn');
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
