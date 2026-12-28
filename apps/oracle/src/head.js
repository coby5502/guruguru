/* ===== 앱 ===== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var LV = {}; LEVELS.forEach(function (l) { LV[l.id] = l; });
  var LESSON = {}; COURSE.forEach(function (c, i) { c.idx = i; LESSON[c.id] = c; });
  var U = window.GGUI, ic = U.icon;

  /* ---------- 저장 ---------- */
  var KEY = 'oracle-stairs-v1';
  var S = { done: {}, seen: {}, xp: 0, pos: {}, last: null, hist: {}, open: {} };
  try { var raw = localStorage.getItem(KEY); if (raw) { var p = JSON.parse(raw); for (var k in p) S[k] = p[k]; } } catch (e) {}
  function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function save() { S.t = Date.now(); store(); if (SYNC) SYNC.push(); }

  /* ---------- ぐるぐる 계정 동기화 (/shared/gg.js) ---------- */
  // 두 기기 기록 합치기: 푼 문제·본 단계·학습일은 합집합, XP·위치는 큰 쪽, 모의고사 기록은 모두, 나머지는 나중에 바꾼 쪽
  function mergeS(a, b) {
    b = b || {}; var o = {}, k, newer = (b.t || 0) > (a.t || 0) ? b : a;
    for (k in a) o[k] = a[k];
    for (k in b) if (!(k in o) || newer === b) o[k] = b[k];
    function union(x, y) { var r = {}, i; for (i in x || {}) r[i] = x[i]; for (i in y || {}) if (!r[i]) r[i] = y[i]; return r; }
    o.done = union(a.done, b.done); for (k in b.done || {}) if (b.done[k] === 'ok') o.done[k] = 'ok';
    o.seen = union(a.seen, b.seen); o.days = union(a.days, b.days);
    o.open = (newer.open || {});
    o.xp = Math.max(a.xp || 0, b.xp || 0);
    o.pos = union(a.pos, b.pos); for (k in b.pos || {}) o.pos[k] = Math.max(o.pos[k] || 0, b.pos[k]);
    o.hist = {}; [a.hist || {}, b.hist || {}].forEach(function (h) { for (var id in h) o.hist[id] = (o.hist[id] || []).concat(h[id]); });
    for (k in o.hist) { var m = {}; o.hist[k] = o.hist[k].filter(function (x) { var key = x.at + ':' + (x.mode || ''); return m[key] ? false : (m[key] = 1); }).sort(function (x, y) { return x.at - y.at; }); }
    o.t = Math.max(a.t || 0, b.t || 0);
    return o;
  }
  var SYNC = window.GG ? window.GG.sync('oracle', {
    get: function () { return S; },
    merge: mergeS,
    apply: function (d) { for (var k in S) delete S[k]; for (k in d) S[k] = d[k]; store(); paintStats(); route(); },
    summary: function () { return { done: COURSE.filter(function (l) { return lessonProgress(l).done; }).length, total: COURSE.length, xp: S.xp, streak: streak() }; }
  }) : null;

  /* ---------- SQL 엔진 ---------- */
  var SQL = null, enginePromise = null;
  function loadEngine() {
    if (enginePromise) return enginePromise;
    var srcs = ['https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js', 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js'];
    enginePromise = new Promise(function (res, rej) {
      function go() { initSqlJs().then(function (s) { SQL = s; ENG.set(s); res(s); }, rej); }
      function tryLoad(i) {
        if (typeof initSqlJs === 'function') return go();
        if (i >= srcs.length) return rej(new Error('engine load failed'));
        var sc = document.createElement('script'); sc.src = srcs[i]; sc.async = true;
        sc.onload = function () { typeof initSqlJs === 'function' ? go() : tryLoad(i + 1); };
        sc.onerror = function () { tryLoad(i + 1); };
        document.head.appendChild(sc);
      }
      tryLoad(0);
    });
    enginePromise.catch(function () { enginePromise = null; });
    return enginePromise;
  }
  var freshDB = ENG.freshDB, runAll = ENG.runAll, lastSet = ENG.lastSet;

  var ERRMAP = [
    [/no such table: ([\w$.]+)/i, function (m) { return ['ORA-00942', "<code>" + esc(m[1]) + "</code> 테이블(또는 뷰)이 없어요. 표 아이콘을 눌러 테이블 이름을 확인해 보세요."]; }],
    [/no such column: ([\w$."]+)/i, function (m) { return ['ORA-00904', "<code>" + esc(m[1]) + "</code> 열을 찾을 수 없어요(invalid identifier). 철자, 테이블 별칭, 문자열이면 작은따옴표를 확인하세요."]; }],
    [/no such function: (\w+)/i, function (m) { return ['ORA-00904', "<code>" + esc(m[1]) + "</code> 함수는 이 연습 엔진에 없어요. 실제 Oracle에는 있을 수 있습니다."]; }],
    [/near "([^"]*)": syntax error/i, function (m) { return ['ORA-00933 / 00936', '<code>' + esc(m[1]) + '</code> 근처에서 문법 오류. 쉼표 누락·초과, 괄호, 키워드 철자(FORM → FROM 등), 절 순서를 확인하세요.']; }],
    [/incomplete input/i, function () { return ['ORA-00921', '문장이 끝나지 않았어요. 괄호나 작은따옴표가 닫혔는지 확인하세요.']; }],
    [/UNIQUE constraint failed: ([\w.]+)/i, function (m) { return ['ORA-00001', '고유 제약 위반: <code>' + esc(m[1]) + '</code>에 이미 같은 값이 있어요(PK 또는 UNIQUE).']; }],
    [/NOT NULL constraint failed: ([\w.]+)/i, function (m) { return ['ORA-01400', '<code>' + esc(m[1]) + '</code>은 NOT NULL이라 값을 비울 수 없어요.']; }],
    [/FOREIGN KEY constraint failed/i, function () { return ['ORA-02291 / 02292', '외래키 위반: 존재하지 않는 부모를 가리키거나(02291), 자식 행이 남아 있는 부모를 지우려 했어요(02292).']; }],
    [/CHECK constraint failed/i, function () { return ['ORA-02290', 'CHECK 제약 조건을 만족하지 않는 값이에요.']; }],
    [/misuse of aggregate/i, function () { return ['ORA-00934', '그룹 함수는 WHERE 절에 쓸 수 없어요. 그룹 조건은 HAVING으로!']; }],
    [/ambiguous column name: ([\w.]+)/i, function (m) { return ['ORA-00918', '<code>' + esc(m[1]) + '</code>이 여러 테이블에 있어요(column ambiguously defined). <code>e.' + esc(m[1]) + '</code>처럼 별칭을 붙이세요.']; }],
    [/table (\w+) already exists/i, function (m) { return ['ORA-00955', '<code>' + esc(m[1]) + '</code>은 이미 있는 이름이에요. 이 연습 엔진은 실행마다 DB를 새로 만들어요(연습장 제외).']; }],
    [/SELECTs to the left and right of (\w+) do not have the same number of result columns/i, function () { return ['ORA-01789', '집합 연산자 양쪽 SELECT의 열 개수가 달라요.']; }],
    [/sub-select returns (\d+) columns/i, function () { return ['ORA-00913', '서브쿼리가 돌려주는 열 개수가 비교 대상과 달라요.']; }],
    [/ORA-\d+/, function (m, raw) { return ['', esc(raw)]; }]
  ];
  function callout(tone, title, html) { var i = { tip: 'bulb', ok: 'check', ng: 'warn', warn: 'warn', info: 'info' }[tone]; return '<div class="gg-callout' + (tone === 'info' ? '' : ' gg-' + tone) + '"' + (tone === 'ng' ? ' role="alert"' : '') + '>' + ic(i) + '<div>' + (title ? '<b>' + title + '</b>' + (html ? '<br>' : '') : '') + (html || '') + '</div></div>'; }
  function errBox(t, h) { return callout('ng', t, h); }
  function friendly(e) {
    var raw = String(e && e.message || e);
    for (var i = 0; i < ERRMAP.length; i++) { var m = raw.match(ERRMAP[i][0]); if (m) { var r = ERRMAP[i][1](m, raw); return errBox(r[0] ? r[0] + ' 상당' : '오류', r[1] + '<p class="gg-muted">엔진 원문 <code>' + esc(raw) + '</code></p>'); } }
    return errBox('오류', '<code>' + esc(raw) + '</code>');
  }

  function cellHTML(v) {
    if (v === null || v === undefined) return '<span class="gg-muted">NULL</span>';
    if (typeof v === 'number') return esc(Number.isInteger(v) ? v : +v.toFixed(6));
    if (v instanceof Uint8Array) return '<span class="gg-muted">BLOB</span>';
    return esc(v);
  }
  function setHTML(rs, cap) {
    var n = rs.values.length, MAX = 300;
    var num = rs.columns.map(function (_, i) { return n && rs.values.every(function (r) { return r[i] === null || typeof r[i] === 'number'; }) && rs.values.some(function (r) { return r[i] !== null; }); });   // 숫자 열은 NULL 도 오른쪽에
    var h = '<div class="gg-stack-s"><p class="gg-small gg-muted">' + (cap ? cap + ' ' : '') + n + '행' + (n > MAX ? ' (처음 ' + MAX + '행만 표시)' : '') + '</p>';
    if (!rs.columns.length) return h + '</div>';
    h += '<div class="gg-table" tabindex="0" role="group" aria-label="실행 결과 표"><table><thead><tr>' + rs.columns.map(function (c, i) { return '<th scope="col"' + (num[i] ? ' class="num"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rs.values.slice(0, MAX).forEach(function (r) { h += '<tr>' + r.map(function (v, i) { return '<td' + (num[i] || typeof v === 'number' ? ' class="num"' : '') + '>' + cellHTML(v) + '</td>'; }).join('') + '</tr>'; });
    if (!n) h += '<tr><td colspan="' + rs.columns.length + '">선택된 행이 없어요</td></tr>';
    return h + '</tbody></table></div></div>';
  }
  var VERB_KO = { INSERT: '삽입', UPDATE: '수정', DELETE: '삭제', CREATE: '생성', DROP: '삭제', ALTER: '변경', BEGIN: '트랜잭션 시작', COMMIT: '커밋', ROLLBACK: '롤백', SAVEPOINT: '세이브포인트', PRAGMA: '설정' };
  function resultsHTML(list) {
    if (!list.length) return callout('info', '', '실행할 문장이 없어요.');
    var multi = list.filter(function (x) { return x.columns; }).length > 1, k = 0;
    return list.map(function (x) {
      if (x.columns) { k++; return setHTML(x, multi ? '결과 ' + k : ''); }
      return callout('ok', esc(x.msg), /INSERT|UPDATE|DELETE/.test(x.msg) ? x.n + '행을 ' + VERB_KO[x.msg.match(/INSERT|UPDATE|DELETE/)[0]] + '했어요' : (VERB_KO[x.msg] || '실행') + ' 완료');
    }).join('');
  }

  /* ---------- 하이라이트 에디터 ---------- */
  var KW = 'SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN ORDER BY GROUP HAVING AS ON JOIN INNER LEFT RIGHT FULL OUTER CROSS NATURAL USING DISTINCT ALL ANY EXISTS UNION INTERSECT MINUS EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW INDEX DROP ALTER ADD MODIFY COLUMN PRIMARY KEY FOREIGN REFERENCES UNIQUE CHECK DEFAULT CONSTRAINT CASE WHEN THEN ELSE END ASC DESC FETCH FIRST NEXT ROWS ROW ONLY OFFSET WITH TIES RECURSIVE BEGIN COMMIT ROLLBACK SAVEPOINT TO GRANT REVOKE EXPLAIN QUERY PLAN OVER PARTITION NULLS LAST CASCADE REPLACE TRUNCATE DATE NUMBER VARCHAR2 CHAR INTEGER TEXT IF'.split(' ');
  var FNS = 'COUNT SUM AVG MIN MAX NVL NVL2 NULLIF COALESCE DECODE UPPER LOWER INITCAP CONCAT SUBSTR LENGTH INSTR LPAD RPAD TRIM ROUND TRUNC MOD CEIL FLOOR TO_CHAR TO_DATE TO_NUMBER SYSDATE ADD_MONTHS MONTHS_BETWEEN LAST_DAY NEXT_DAY RANK DENSE_RANK ROW_NUMBER LAG LEAD ABS POWER SQRT'.split(' ');
  var KWS = {}; KW.forEach(function (k) { KWS[k] = 1; }); var FNS_ = {}; FNS.forEach(function (k) { FNS_[k] = 1; });
  function hl(src) {
    var re = /(--[^\n]*)|('(?:[^']|'')*'?)|("(?:[^"])*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w$#]*)|([\s\S])/g, out = '', m;
    while ((m = re.exec(src))) {
      if (m[1]) out += '<span class="tk-cm">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tk-str">' + esc(m[2]) + '</span>';
      else if (m[3]) out += esc(m[3]);
      else if (m[4]) out += '<span class="tk-num">' + m[4] + '</span>';
      else if (m[5]) { var u = m[5].toUpperCase(); out += KWS[u] ? '<span class="tk-kw">' + esc(m[5]) + '</span>' : FNS_[u] ? '<span class="tk-fn">' + esc(m[5]) + '</span>' : esc(m[5]); }
      else out += esc(m[6]);
    }
    return out + '\n';
  }
  var curEd = null;   // 화면에 있는 편집기 (테이블 패널에서 이름을 눌러 넣을 때)
  /** 여러 줄로 정리한 SQL 상자 + 복사 */
  function sqlBox(title, sql) { return '<div class="ox-sql"><div class="ox-sql-top"><b>' + title + '</b><button type="button" class="gg-btn gg-sm" data-copy>' + ic('file') + '복사</button></div><pre class="gg-code" tabindex="0">' + hl(ENG.fmtSQL(sql)).replace(/\n$/, '') + '</pre></div>'; }
  /** opts: value, label, buttons(HTML), id, onRun, onAct(이름), onInput(값) */
  function makeEditor(host, opts) {
    host.innerHTML = '<div class="ox-ed"><div class="ox-ed-top" aria-hidden="true"><i></i><i></i><i></i><span>' + esc(opts.label || 'SQL') + '</span><kbd>' + (/Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' + Enter 로 실행</kbd></div><div class="ox-ed-in"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="soft" placeholder="' + esc(opts.placeholder || '여기에 SQL을 써 보세요') + '" aria-label="' + esc(opts.label || 'SQL 입력') + '"' + (opts.id ? ' id="' + opts.id + '"' : '') + '></textarea></div>' +
      '<div class="ox-ed-bar">' + (opts.buttons || '') + '<button class="gg-btn gg-sm" data-act="run" type="button">' + ic('play') + '실행</button></div></div><div class="ox-res" aria-live="polite"></div>';
    var ta = $('textarea', host), pre = $('pre', host), res = $('.ox-res', host);
    // 높이는 pre 가 정하고 textarea 는 같은 칸을 꽉 채움 → 글자와 커서가 항상 같은 자리
    function sync() { pre.innerHTML = hl(ta.value); }
    /** 커서 자리에 글자 넣기. 되돌리기(⌘Z)가 되게 브라우저의 입력으로 처리 */
    function insert(t) { ta.focus(); if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); } }
    /** 테이블·열 이름 넣기. 끝의 ; 뒤라면 그 앞에, 앞뒤 낱말과 붙지 않게 띄어서 */
    function insertName(t) {
      var v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      if (a === b && !v.slice(a).trim()) { var m = v.slice(0, a).match(/\s*;\s*$/); if (m) { a = b = a - m[0].length; ta.setSelectionRange(a, a); } }
      insert((/[\w$#)'"*,]$/.test(v.slice(0, a)) ? ' ' : '') + t + (/^[\w$#'"]/.test(v.slice(b)) ? ' ' : ''));
    }
    ta.value = opts.value || ''; sync();
    ta.addEventListener('input', function () { sync(); if (opts.onInput) opts.onInput(ta.value); });
    ta.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); opts.onRun && opts.onRun(); }
      else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); insert('  '); }
      else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { var ind = ta.value.slice(0, ta.selectionStart).split('\n').pop().match(/^ */)[0]; if (ind) { e.preventDefault(); insert('\n' + ind); } }   // 들여쓰기 이어 가기
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || !host.contains(b)) return;
      var a = b.getAttribute('data-act');
      if (a === 'run') opts.onRun && opts.onRun();
      else opts.onAct && opts.onAct(a, b);
    });
    return curEd = { get: function () { return ta.value; }, set: function (v) { ta.value = v; sync(); }, insert: insertName, res: res, ta: ta };
  }
  function withEngine(res, fn) {
    if (SQL) return fn();
    res.innerHTML = callout('info', '', 'SQL 엔진을 준비하고 있어요');
    loadEngine().then(fn, function () { res.innerHTML = errBox('SQL 엔진을 불러오지 못했어요', '인터넷 연결을 확인하고 새로고침해 주세요.'); });
  }
  function notesHTML(sql) { var n = ORA.notes(sql); return n.length ? n.map(function (x) { return callout('info', '', esc(x)); }).join('') : ''; }

  var gradeSQL = ENG.gradeSQL, gradeFill = ENG.gradeFill;

  /* ---------- 진도 ---------- */
  function stepKey(l, i) { return l.id + ':' + i; }
  function isQuiz(s) { return s.t === 'mc' || s.t === 'sql' || s.t === 'order' || s.t === 'fill'; }
  function lessonProgress(l) {
    var tot = l.steps.length, n = 0;
    l.steps.forEach(function (s, i) { var k = stepKey(l, i); if (isQuiz(s) ? S.done[k] : S.seen[k]) n++; });
    return { n: n, tot: tot, pct: tot ? n / tot : 0, done: n === tot };
  }
  function levelProgress(lv) {
    var ls = COURSE.filter(function (c) { return c.lv === lv; }), n = 0, t = 0;
    ls.forEach(function (l) { var p = lessonProgress(l); n += p.n; t += p.tot; });
    return t ? n / t : 0;
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function markToday() { S.days = S.days || {}; if (!S.days[today()]) { S.days[today()] = 1; save(); paintStats(); } }
  function streak() {
    var d = S.days || {}, n = 0, t = new Date();
    if (!d[today()]) t.setDate(t.getDate() - 1);
    for (;;) { var k = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); if (!d[k]) break; n++; t.setDate(t.getDate() - 1); }
    return n;
  }
  function paintStats() { var e = $('.gg-streak'); if (e) e.outerHTML = U.streak(streak()); }
  function award(k, pts) {
    if (S.done[k]) return;
    S.done[k] = pts > 0 ? 'ok' : 'shown';
    S.xp += pts; save(); markToday(); paintStats();
    if (pts > 0) U.toast('+' + pts + ' XP');
  }
  function rank(xp) {
    var r = [[0, '견습생'], [150, 'SQL 입문'], [400, 'SQL 실무자'], [800, 'OCA 후보'], [1300, 'OCP 후보'], [1900, 'OCM 후보']];
    var cur = r[0]; r.forEach(function (x) { if (xp >= x[0]) cur = x; }); return cur[1];
  }

  /* ---------- 공통 렌더 ---------- */
  function richText(html) {
    return String(html).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (m, a, b) {
      var key = b || a, g = GLOSS[key], label = b ? a : (g ? g[0] : a);
      return g ? '<span class="ox-term" tabindex="0" role="button" data-t="' + esc(key) + '">' + label + '</span>' : label;
    });
  }
  /** 본문 HTML 의 옛 표시(honey·warn·task·ref·code…)를 공통 부품으로 */
  function dress(root) {
    [['honey', 'tip', 'bulb'], ['warn', 'warn', 'warn'], ['task', 'ok', 'quiz']].forEach(function (t) {
      $$('div.' + t[0], root).forEach(function (d) { var b = d.querySelector(':scope > b:first-child'); if (b && b.nextSibling) b.insertAdjacentHTML('afterend', '<br>'); d.innerHTML = ic(t[2]) + '<div>' + d.innerHTML + '</div>'; d.className = 'gg-callout gg-' + t[1]; });
    });
    $$('table.ref, table.mini', root).forEach(function (t) { var w = document.createElement('div'); w.className = 'gg-table'; w.tabIndex = 0; w.setAttribute('role', 'group'); t.parentNode.insertBefore(w, t); w.appendChild(t); });
    $$('.anat, .erd', root).forEach(function (n) { n.className = 'ox-fig'; n.tabIndex = 0; n.setAttribute('role', 'group'); });
    $$('.anat-cap, .cap, .sub', root).forEach(function (n) { n.className = 'gg-small gg-muted'; });
    $$('.anat-notes', root).forEach(function (n) { n.className = 'gg-stack-s gg-small'; $$('.sw', n).forEach(function (i) { i.remove(); }); });
    $$('pre.code', root).forEach(function (p) { p.innerHTML = hl(ENG.fmtSQL(p.textContent)).replace(/\n$/, ''); p.className = 'gg-code'; p.tabIndex = 0; });
    // 문장 속의 긴 쿼리도 여러 줄로
    $$('code', root).forEach(function (c) { var t = c.textContent; if (c.closest('pre') || c.classList.contains('ox-line') || t.length < 45) return; var f = ENG.fmtSQL(t); if (f.indexOf('\n') > 0) { c.innerHTML = hl(f).replace(/\n$/, ''); c.className = 'ox-line'; } });
    $$('h4', root).forEach(function (h) { var n = document.createElement('h2'); n.innerHTML = h.innerHTML; h.replaceWith(n); });
  }

  /* ERD (SCOTT) */
  function erdSVG() {
    var boxes = [
      { t: 'dept', x: 20, y: 30, cols: [['deptno', 'PK'], ['dname'], ['loc']] },
      { t: 'emp', x: 270, y: 30, cols: [['empno', 'PK'], ['ename'], ['job'], ['mgr', 'FK'], ['hiredate'], ['sal'], ['comm'], ['deptno', 'FK']] },
      { t: 'salgrade', x: 580, y: 30, cols: [['grade', 'PK'], ['losal'], ['hisal']] }
    ];
    var W = 170, H = 26, R = 22, s = '<svg viewBox="0 0 770 250" role="img" aria-label="SCOTT 스키마 ERD: dept 1 대 N emp, emp.mgr 자기 참조, sal은 salgrade 범위와 비등가 조인">';
    s += '<defs><marker id="crow" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 6 L11 0 M0 6 L11 6 M0 6 L11 12" fill="none" stroke="var(--gg-ink3)" stroke-width="1.4"/></marker></defs>';
    boxes.forEach(function (b) {
      var h = H + b.cols.length * R;
      s += '<rect x="' + b.x + '" y="' + b.y + '" width="' + W + '" height="' + h + '" rx="8" fill="var(--gg-surface)" stroke="var(--gg-line2)" stroke-width="1"/>';
      s += '<rect x="' + b.x + '" y="' + b.y + '" width="' + W + '" height="' + H + '" rx="8" fill="var(--gg-accent-s)"/><rect x="' + b.x + '" y="' + (b.y + H - 8) + '" width="' + W + '" height="8" fill="var(--gg-accent-s)"/>';
      s += '<text x="' + (b.x + 12) + '" y="' + (b.y + 18) + '" font-family="var(--gg-f-mono)" font-size="13" font-weight="700" fill="var(--gg-ink)">' + b.t + '</text>';
      b.cols.forEach(function (c, i) {
        var y = b.y + H + i * R + 15;
        s += '<text x="' + (b.x + 12) + '" y="' + y + '" font-family="var(--gg-f-mono)" font-size="12" fill="var(--gg-ink)">' + c[0] + '</text>';
        if (c[1]) s += '<text x="' + (b.x + W - 12) + '" y="' + y + '" text-anchor="end" font-family="var(--gg-f-mono)" font-size="12" font-weight="700" fill="' + (c[1] === 'PK' ? 'var(--gg-accent)' : 'var(--gg-ink2)') + '">' + c[1] + '</text>';
      });
    });
    // dept.deptno(y=30+26+11=67) -> emp.deptno (y=30+26+7*22+11=221)
    s += '<path d="M190 67 H230 V221 H268" fill="none" stroke="var(--gg-ink3)" stroke-width="1.6" marker-end="url(#crow)"/>';
    s += '<text x="196" y="61" font-family="var(--gg-f-mono)" font-size="12" fill="var(--gg-ink2)">1</text><text x="250" y="215" font-family="var(--gg-f-mono)" font-size="12" fill="var(--gg-ink2)">N</text>';
    // emp.mgr (y=30+26+3*22+11=133) -> emp.empno (67) self loop on right side
    s += '<path d="M440 133 H470 V67 H442" fill="none" stroke="var(--gg-ink3)" stroke-width="1.6" stroke-dasharray="0"/>';
    s += '<text x="476" y="104" font-family="var(--gg-f-ko)" font-size="12" fill="var(--gg-ink2)">mgr → empno</text>';
    // emp.sal (y=30+26+5*22+11=177) ~ salgrade losal/hisal (89,111)
    s += '<path d="M440 177 H562 V100 H578" fill="none" stroke="var(--gg-ink2)" stroke-width="1.4" stroke-dasharray="4 4"/>';
    s += '<text x="580" y="190" font-family="var(--gg-f-ko)" font-size="12" fill="var(--gg-ink2)">sal BETWEEN losal AND hisal</text>';
    s += '<text x="580" y="206" font-family="var(--gg-f-ko)" font-size="12" fill="var(--gg-ink2)">(FK 없는 비등가 조인)</text>';
    return s + '</svg>';
  }

