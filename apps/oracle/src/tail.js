  /* ---------- 틀 ---------- */
  var app = $('#app');
  var NAV = [
    { id: 'home', href: '#home', label: '홈', icon: 'home' },
    { id: 'map', href: '#map', label: '레슨', icon: 'book' },
    { id: 'exam', href: '#exam', label: '모의고사', icon: 'quiz' },
    { id: 'glossary', href: '#glossary', label: '용어', icon: 'search' },
    { id: 'play', href: '#play', label: '연습장', icon: 'terminal' }
  ];
  var keyHandler = null;
  /** 화면 하나 그리기. read: 720 단, act: 하단 동작 바가 있는 집중 화면, left·right: 넓은 화면의 양쪽 패널(HTML) */
  function screen(nav, html, o) {
    o = o || {};
    var items = NAV.map(function (n) { return { href: n.href, label: n.label, icon: n.icon, on: n.id === nav }; });
    $('#top').innerHTML = U.topbar({ name: 'Oracle 계단', glyph: 'DB', home: '#home', nav: items, streak: streak() });
    $('#tabs').innerHTML = U.tabbar(items);
    document.body.classList.toggle('gg-focus', !!o.act);
    var rails = o.left || o.right;
    if (rails) html = '<div class="ox-tri">' + (o.left ? '<aside class="ox-rail ox-left" aria-label="' + (o.leftName || '바로 가기') + '">' + o.left + '</aside>' : '') + '<div class="ox-mid">' + html + '</div>' + (o.right ? '<aside class="ox-rail ox-right" aria-label="' + (o.rightName || '참고 자료') + '">' + o.right + '</aside>' : '') + '</div>';
    app.className = 'gg-main' + (o.read === false || rails ? '' : ' gg-read');
    curEd = null;
    app.innerHTML = html + (o.act ? '<div style="height:32px"></div><div class="gg-actionbar"><div class="gg-actionbar-in" id="act"></div></div>' : '');
    keyHandler = null;
  }
  function route() {
    hidePop();
    var h = location.hash.replace('#', '');
    if (h === 'exam-run' || h === 'mock-run') { if (curExam) return; location.replace('#exam'); return; }
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
    curExam = null;
    if (/^learn-/.test(h) && LESSON[h.slice(6)]) renderLesson(LESSON[h.slice(6)]);
    else if (h === 'learn') { var l = S.last && LESSON[S.last] ? LESSON[S.last] : nextLesson(); location.replace('#learn-' + l.id); return; }
    else if (/^map-/.test(h) && LV[h.slice(4)]) renderLevel(LV[h.slice(4)]);
    else if (/^map/.test(h)) renderMap();
    else if (/^(mock|exam)-/.test(h) && setById(h.slice(5))) renderExamIntro(setById(h.slice(5)));
    else if (/^exam/.test(h)) renderExamHome();
    else if (h === 'glossary') renderGlossary();
    else if (h === 'play') renderPlay();
    else renderHome();
    window.scrollTo(0, 0);
  }
  var timerHandle = null, curExam = null, unAcct = null;
  window.addEventListener('hashchange', route);

  /* ---------- 조각 ---------- */
  var SHORT = { base: '입문', sql: 'SQL', deep: '심화', dba: 'DBA', ocp: 'OCP', ocm: 'OCM' };
  var plain = function (s) { return String(s).replace(/ · /g, ', '); };
  var section = function (title, body, note) { return '<section class="gg-section">' + (title ? '<div class="gg-section-head"><h2>' + title + '</h2>' + (note ? '<span>' + note + '</span>' : '') + '</div>' : '') + body + '</section>'; };
  var stats = function (a) { return '<dl class="gg-stats">' + a.map(function (x) { return '<div><dd>' + x[1] + '</dd><dt>' + x[0] + '</dt></div>'; }).join('') + '</dl>'; };
  var btn = function (label, o) { o = o || {}; var c = 'gg-btn' + (o.kind ? ' gg-' + o.kind : '') + (o.sm ? ' gg-sm' : '') + (o.block ? ' gg-block' : ''); return o.href ? '<a class="' + c + '" href="' + o.href + '">' + label + '</a>' : '<button type="button" class="' + c + '"' + (o.attr ? ' ' + o.attr : '') + (o.off ? ' disabled' : '') + '>' + label + '</button>'; };
  var iconBtn = function (name, label, attr) { return '<button type="button" class="gg-icon-btn" aria-label="' + label + '" title="' + label + '" ' + (attr || '') + '>' + ic(name) + '</button>'; };
  var row = function (href, lead, title, sub, end) { return '<a class="gg-row" href="' + href + '">' + lead + '<span class="gg-row-main"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end ? '<span class="gg-row-end">' + end + '</span>' : '') + ic('next') + '</a>'; };
  var course = function (href, ring, title, note) { return '<a class="gg-course" href="' + href + '">' + ring + '<span><b>' + title + '</b><small>' + note + '</small></span></a>'; };
  var stepNo = function (n, st) { return '<span class="gg-no' + (st ? ' ' + st : '') + '">' + (st === 'done' ? ic('check') : n) + '</span>'; };
  var quizHead = function (i, n, end, fin) { return '<div class="gg-qhead">' + iconBtn('x', '그만하기', 'data-exit') + U.bar((fin ? i + 1 : i) / Math.max(1, n) * 100, '진행') + '<span class="gg-count">' + Math.min(i + 1, n) + ' / ' + n + '</span>' + (end || '') + '</div>'; };
  var answer = function (html, n, st, multi, off) { return '<button type="button" class="gg-answer' + (multi ? ' gg-multi' : '') + (st ? ' ' + st : '') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + (st === 'sel' || st === 'ok' || st === 'ng') + '" data-i="' + n + '"' + (off ? ' disabled' : '') + '><span class="gg-key">' + (st === 'ok' ? ic('check') : st === 'ng' ? ic('x') : n + 1) + '</span><span>' + html + '</span></button>'; };
  var answers = function (o, multi, state, off) { return '<div class="gg-answers" role="' + (multi ? 'group' : 'radiogroup') + '" aria-label="보기">' + o.map(function (x, i) { return answer(x, i, state(i), multi, off); }).join('') + '</div>'; };
  var question = function (html, multi, src) { return '<div class="gg-question">' + (src ? '<small>' + src + '</small>' : '') + html + (multi ? '<small style="margin-top:8px">' + multi + '개를 고르세요</small>' : '') + '</div>'; };
  function feedback(ok, html, title) { return '<div class="gg-feedback ' + (ok ? 'ok' : 'ng') + '" role="status"><b>' + ic(ok ? 'check' : 'x') + (title || (ok ? '맞았어요' : '틀렸어요')) + '</b>' + U.mascot({ mood: ok ? 'wow' : 'sad' }) + (html || '') + '</div>'; }
  var info = function (title, html) { return '<div class="gg-feedback" role="status"><b>' + title + '</b>' + html + '</div>'; };
  var list = function (a) { return '<div class="gg-list">' + a.join('') + '</div>'; };
  function toggleMulti(sel, i, multi) { if (!multi) return [i]; var p = sel.indexOf(i); return p >= 0 ? sel.filter(function (x) { return x !== i; }) : sel.concat(i); }
  var arr = function (a) { return Array.isArray(a) ? a : [a]; };
  var sameSet = function (a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); };

  function lessonsOf(lv) { return COURSE.filter(function (c) { return c.lv === lv; }); }
  function doneIn(ls) { return ls.filter(function (c) { return lessonProgress(c).done; }).length; }
  function nextLesson(lv) {
    var ls = COURSE.filter(function (c) { return !lv || c.lv === lv; });
    for (var i = 0; i < ls.length; i++) if (!lessonProgress(ls[i]).done) return ls[i];
    return ls[ls.length - 1];
  }
  function levelCard(l) { var ls = lessonsOf(l.id), n = doneIn(ls); return course('#map-' + l.id, U.ring({ pct: levelProgress(l.id) * 100, label: SHORT[l.id] }), esc(l.name), n ? ls.length + '개 중 ' + n + '개 완료' : '레슨 ' + ls.length + '개'); }
  function lessonRows(ls) {
    var next = nextLesson();
    return list(ls.map(function (c, i) { var p = lessonProgress(c); return row('#learn-' + c.id, stepNo(i + 1, p.done ? 'done' : c === next ? 'on' : ''), esc(plain(c.title)), esc(plain(c.sub)), !p.done && p.n ? Math.round(p.pct * 100) + '%' : ''); }));
  }

  /* ---------- 홈 ---------- */
  function renderHome() {
    var cont = S.last && LESSON[S.last] && !lessonProgress(LESSON[S.last]).done ? LESSON[S.last] : nextLesson();
    var n = doneIn(COURSE), all = n === COURSE.length, cp = lessonProgress(cont);
    screen('home',
      U.today({ pct: n / COURSE.length * 100, title: all ? '모든 레슨을 끝냈어요' : esc(plain(cont.title)), note: all ? '모의고사로 실력을 확인해 보세요' : esc(LV[cont.lv].name + ', ' + plain(cont.sub)),
        btns: (all ? '' : btn(cp.n ? '이어서 하기' : S.xp ? '다음 레슨' : '시작하기', { href: '#learn-' + cont.id, kind: 'primary' })) + btn('모의고사 풀기', { href: '#exam', kind: all ? 'primary' : '' }) }) +
      section('', stats([['끝낸 레슨', n], ['경험치', S.xp], ['연속 학습', streak() + '일']])) +
      section('', '<div id="ggAcct" hidden></div>') +
      section('자격증 계단', '<div class="gg-grid gg-grid-3">' + LEVELS.map(levelCard).join('') + '</div>', '입문부터 OCM까지') +
      section('시험 정보', '<div class="gg-acc">' + [
        ['OCA', 'SQL 기초와 DBA 기초', 'SQL은 1Z0-071, DBA는 1Z0-182예요. 1Z0-182는 60문항, 120분, 합격선 65%예요.'],
        ['OCP', 'DBA 심화', '1Z0-183은 65문항, 120분, 합격선 60%예요. 19c 경로(1Z0-082 다음 1Z0-083)도 있어요.'],
        ['OCM', '2일 실기', 'OCP를 따고 고급 과정 2개를 들은 뒤, 2일간 현장 실기(3시간씩 4모듈)를 봐요.']
      ].map(function (x) { return '<details><summary><span>' + x[0] + '<small>' + x[1] + '</small></span></summary><div class="gg-acc-body"><p>' + x[2] + '</p></div></details>'; }).join('') + '</div>') +
      section('', callout('info', '', '일본에서는 같은 시험을 일본어로 볼 수 있어요. 응시 전에 Oracle University에서 최신 정보를 확인하세요. 연습 엔진은 Oracle 문법을 흉내 낸 것이라 실제와 다른 부분은 레슨에 표시했어요.')),
      { read: false });
    // ぐるぐる 계정 한 줄 (/shared/gg.js)
    if (unAcct) unAcct();
    unAcct = window.GG ? window.GG.mountAccount($('#ggAcct'), { lang: 'ko' }) : null;
  }

  /* ---------- 레슨 목록 ---------- */
  function renderMap() {
    screen('map', U.pagehead({ title: '레슨', sub: COURSE.length + '개 중 ' + doneIn(COURSE) + '개 완료' }) +
      LEVELS.map(function (l) { return '<div class="ox-lv" id="lv-' + l.id + '">' + section(esc(l.name), lessonRows(lessonsOf(l.id)), esc(l.badge)) + '</div>'; }).join(''), { left: levelRail(null, true), leftName: '단계 바로 가기', right: recordRail(), rightName: '내 기록' });
    $$('[data-jump]').forEach(function (b) { b.onclick = function () { $('#lv-' + b.getAttribute('data-jump')).scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
  }
  /* ---------- 양쪽 패널 (넓은 화면) ---------- */
  function box(icon, title, body) { return '<section class="ox-box"><h2>' + ic(icon) + title + '</h2>' + body + '</section>'; }
  function levelRail(cur, jump) {
    return box('flag', '단계', '<div class="ox-nav">' + LEVELS.map(function (l) {
      var ls = lessonsOf(l.id), n = doneIn(ls), a = jump ? '<button type="button" data-jump="' + l.id + '"' : '<a href="#map-' + l.id + '"';
      return a + (l === cur ? ' aria-current="page"' : '') + '><span class="gg-no' + (n === ls.length ? ' done' : n ? ' on' : '') + '">' + (n === ls.length ? ic('check') : n) + '</span><span><b>' + esc(l.name) + '</b><small>' + ls.length + '개 중 ' + n + '개 완료</small></span>' + (jump ? '</button>' : '</a>');
    }).join('') + '</div>');
  }
  function recordRail() {
    var nx = nextLesson(), best = SETS.filter(function (m) { return bestOf(m.id) != null; }).sort(function (a, b) { return bestOf(b.id) - bestOf(a.id); })[0];
    return box('play', '다음 차례', lessonProgress(nx).done ? '<p class="gg-small gg-muted">모든 레슨을 끝냈어요. 모의고사로 실력을 확인해 보세요.</p>' : '<p><b>' + esc(plain(nx.title)) + '</b></p><p class="gg-small gg-muted">' + esc(plain(nx.sub)) + '</p>' + btn('열기', { href: '#learn-' + nx.id, kind: 'primary', sm: true, block: true })) +
      box('chart', '내 기록', '<dl class="gg-kv"><div><dt>끝낸 레슨</dt><dd>' + doneIn(COURSE) + ' / ' + COURSE.length + '</dd></div><div><dt>경험치</dt><dd>' + S.xp + '</dd></div><div><dt>칭호</dt><dd>' + rank(S.xp) + '</dd></div><div><dt>연속 학습</dt><dd>' + streak() + '일</dd></div></dl>') +
      box('quiz', '실력 점검', '<p class="gg-small gg-muted">' + (best ? '최고 점수는 ' + esc(best.title) + ' ' + bestOf(best.id) + '%예요.' : '아직 모의고사를 안 풀었어요.') + '</p>' + btn('모의고사', { href: '#exam', sm: true, block: true }));
  }
  /** 테이블 구조. 편집기가 있는 화면에서는 이름을 누르면 커서 자리에 들어감 */
  function schemaRail(ins) { return '<div data-schrail="' + (ins ? 1 : '') + '">' + schemaBox(ins) + '</div>'; }
  function schemaBox(ins) {
    var name = function (n, k) { return ins ? '<button type="button" class="' + k + '" data-dense data-ins="' + esc(n) + '" title="편집기에 넣기">' + esc(n) + '</button>' : '<span class="' + k + '">' + esc(n) + '</span>'; };
    return box('table', '테이블 구조', schemaTabs() + '<p class="gg-small gg-muted">' + (ins ? '이름을 누르면 편집기에 들어가요.' : schemaTab === 'main' ? '사원 14명, 부서 4개예요.' : '실습용으로 흉내 낸 뷰예요.') + '</p>' +
      SCHEMA_INFO[schemaTab].map(function (t, i) {
        return '<details class="ox-t"' + (schemaTab === 'main' || i < 2 ? ' open' : '') + '><summary><b>' + esc(t.t) + '</b><small>' + esc(t.d) + '</small></summary><ul>' + t.cols.map(function (c) {
          var k = c[2] || ''; return '<li>' + name(c[0], 'ox-col') + (k ? '<span class="gg-badge' + (k === 'PK' ? ' gg-warn' : ' gg-accent') + '" title="' + (k === 'PK' ? '기본 키' : '외래 키') + '">' + esc(k) + '</span>' : '') + '<small>' + esc(c[1] || '') + '</small></li>'; }).join('') + '</ul></details>';
      }).join(''));
  }
  function termRail(l) {
    var keys = {};
    l.steps.forEach(function (s) { if (s.t === 'terms') s.k.forEach(function (k) { keys[k] = 1; }); (JSON.stringify(s).match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g) || []).forEach(function (m) { var x = m.slice(2, -2).split('|'); keys[x[1] || x[0]] = 1; }); });
    var ks = Object.keys(keys).filter(function (k) { return GLOSS[k]; });
    return ks.length ? box('book', '이 레슨의 용어', '<div class="ox-terms">' + ks.map(function (k) { return '<span class="ox-term" tabindex="0" role="button" data-t="' + esc(k) + '">' + esc(GLOSS[k][0]) + '</span>'; }).join('') + '</div>') : '';
  }
  function renderLevel(l) {
    var ls = lessonsOf(l.id), n = doneIn(ls), next = nextLesson(l.id), pct = levelProgress(l.id) * 100;
    screen('map', U.pagehead({ back: '#home', title: l.name, sub: ls.length + '개 중 ' + n + '개 완료', end: U.ring({ pct: pct, label: SHORT[l.id], aria: Math.round(pct) + '%' }) }) +
      '<p class="gg-muted">' + esc(l.desc) + '</p>' +
      section('', '<div class="gg-btns">' + (n < ls.length ? btn(pct ? '이어서 하기' : '첫 레슨 시작', { href: '#learn-' + next.id, kind: 'primary' }) : '') + btn('모의고사', { href: '#exam', kind: n < ls.length ? '' : 'primary' }) + '</div>') +
      section('레슨', lessonRows(ls), ls.length), { left: levelRail(l), leftName: '단계', right: recordRail(), rightName: '내 기록' });
  }

  /* ---------- 레슨 ---------- */
  var schemaTab = 'main';
  function schemaTabs() { return '<div class="gg-tabs" role="tablist" aria-label="테이블 종류">' + [['main', '예제 테이블'], ['dict', '딕셔너리 뷰']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (schemaTab === t[0]) + '" data-sch="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  function schemaHTML() {
    return '<div class="gg-stack">' + schemaTabs() +
      '<p class="gg-small gg-muted">' + (schemaTab === 'main' ? 'Oracle 교재의 전통 예제(SCOTT)예요. 사원 14명, 부서 4개, 급여 등급 5단계.' : 'DBA 실습용으로 흉내 낸 V$, DBA_ 뷰예요. 일부 열만 있고, GROUP#은 group_no로 바꿨어요.') + '</p>' +
      '<div class="gg-acc">' + SCHEMA_INFO[schemaTab].map(function (t, i) {
        return '<details' + (i < 2 ? ' open' : '') + '><summary><span>' + esc(t.t) + '<small>' + esc(t.d) + '</small></span></summary><div class="gg-acc-body"><dl class="gg-kv">' +
          t.cols.map(function (c) { return '<div><dt class="gg-mono">' + esc(c[0]) + (c[2] ? ' <span class="gg-badge gg-accent">' + esc(c[2]) + '</span>' : '') + '</dt><dd class="gg-small gg-mono">' + esc(c[1] || '') + '</dd></div>'; }).join('') + '</dl></div></details>';
      }).join('') + '</div></div>';
  }
  function openSchema() {
    var sh = U.sheet({ title: '테이블 구조', html: schemaHTML() });
    sh.el.addEventListener('click', function (e) { var b = e.target.closest('[data-sch]'); if (!b) return; schemaTab = b.getAttribute('data-sch'); sh.el.lastElementChild.innerHTML = schemaHTML(); $('[data-sch=' + schemaTab + ']', sh.el).focus(); });
  }
  var STEP_NAME = { th: '읽어 보기', terms: '용어', ex: '직접 실행', mc: '퀴즈', sql: '쿼리 작성', order: '순서 맞추기', fill: '명령어 쓰기' };
  function stepTitle(s) { return s.t === 'terms' ? '이 레슨의 용어' : String(s.h || s.q || '').replace(/<[^>]+>/g, ' ').replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1').slice(0, 60); }

  function renderLesson(l) {
    S.last = l.id; save();
    var pos = Math.min(S.pos[l.id] || 0, l.steps.length - 1);
    var usesSQL = l.steps.some(function (s) { return s.t === 'sql' || s.t === 'ex'; });
    schemaTab = l.steps.some(function (s) { return /v\$|dba_/.test(s.sol || s.start || ''); }) ? 'dict' : 'main';
    var right = (usesSQL ? schemaRail(true) : '') + termRail(l) + (usesSQL ? '' : box('bulb', '디비의 공부 팁', '<div class="ox-tip">' + U.mascot({ mood: 'think' }) + '<p class="gg-small">퀴즈에서 틀린 문제는 해설을 소리 내어 읽어 보세요. 남에게 설명할 수 있으면 아는 거예요.</p></div>')), keep = null;
    /** 왼쪽 패널: 이 레슨의 단계 + 같은 급의 레슨 */
    function left() {
      var ls = lessonsOf(l.lv);
      return box('list', '이 레슨의 단계', '<div class="ox-nav">' + l.steps.map(function (s, i) { return '<button type="button" data-step="' + i + '"' + (i === pos ? ' aria-current="step"' : '') + '>' + stepNo(i + 1, isDone(i) ? 'done' : i === pos ? 'on' : '') + '<span><b>' + STEP_NAME[s.t] + '</b><small>' + esc(stepTitle(s)) + '</small></span></button>'; }).join('') + '</div>') +
        box('flag', esc(LV[l.lv].name) + ' 레슨', '<div class="ox-nav ox-slim">' + ls.map(function (c, i) { var p = lessonProgress(c); return '<a href="#learn-' + c.id + '"' + (c === l ? ' aria-current="page"' : '') + '>' + stepNo(i + 1, p.done ? 'done' : c === l ? 'on' : '') + '<span><b>' + esc(plain(c.title)) + '</b></span></a>'; }).join('') + '</div>');
    }
    function isDone(i) { return isQuiz(l.steps[i]) ? S.done[stepKey(l, i)] : S.seen[stepKey(l, i)]; }
    function show(i) {
      pos = i; S.pos[l.id] = i; save();
      var s = l.steps[i];
      if (!isQuiz(s)) { S.seen[stepKey(l, i)] = 1; save(); markToday(); }
      screen('map', quizHead(i, l.steps.length, (usesSQL ? iconBtn('table', '테이블 구조', 'data-schema') : '') + iconBtn('list', '레슨 순서', 'data-steps')) + '<div id="step"></div>', { act: true, left: left(), leftName: '레슨 단계', right: right });
      // 오른쪽 패널은 그대로 옮겨 와서 펼친 표와 스크롤이 유지되게
      if (keep) $('.ox-right').replaceWith(keep.el); keep = { el: $('.ox-right') };
      $$('.ox-left [data-step]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-step'); show(+k); var c = $('.ox-left [data-step="' + k + '"]'); if (c) c.focus({ preventScroll: true }); }; });
      var cur = $('.ox-left [aria-current=step]'), rail = $('.ox-left'); if (cur) rail.scrollTop = Math.max(0, cur.offsetTop - 120);
      $('[data-exit]').onclick = function () { location.hash = 'map-' + l.lv; };
      $('[data-steps]').onclick = openSteps;
      renderStep(l, i, $('#step'), act);
      window.scrollTo(0, 0);
    }
    /** 하단 바. main 이 있으면 그 동작이 먼저(정답 확인 등), 없으면 다음 */
    function act(main) {
      var last = pos === l.steps.length - 1, pend = isQuiz(l.steps[pos]) && !S.done[stepKey(l, pos)];
      var label = main ? main.label : last ? '레슨 마치기' : pend ? '건너뛰기' : '다음';
      $('#act').innerHTML = '<button type="button" class="gg-icon-btn" id="prev" aria-label="이전"' + (pos ? '' : ' disabled') + '>' + ic('back') + '</button>' +
        (main && main.skip !== false ? btn(last ? '마치기' : '건너뛰기', { attr: 'id="skip"' }) : '') + btn(label, { kind: main || !pend ? 'primary' : '', attr: 'id="go"', off: main && main.off });
      var next = function () { if (last) renderDone(l); else show(pos + 1); };
      $('#prev').onclick = function () { show(pos - 1); };
      $('#go').onclick = main ? main.on : next; if ($('#skip')) $('#skip').onclick = next;
    }
    function openSteps() {
      var sh = U.sheet({ title: l.title, html: list(l.steps.map(function (s, i) { return '<button type="button" class="gg-row" data-step="' + i + '"' + (i === pos ? ' aria-current="step"' : '') + '>' + stepNo(i + 1, isDone(i) ? 'done' : i === pos ? 'on' : '') + '<span class="gg-row-main"><b>' + STEP_NAME[s.t] + '</b><small>' + esc(stepTitle(s)) + '</small></span></button>'; })) });
      sh.el.addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) { sh.close(); show(+b.getAttribute('data-step')); } });
    }
    show(pos);
  }
  function renderDone(l) {
    var p = lessonProgress(l), nx = COURSE[l.idx + 1], quizzes = l.steps.filter(isQuiz).length, ok = l.steps.filter(function (s, i) { return S.done[stepKey(l, i)] === 'ok'; }).length;
    screen('map', '<div class="gg-result">' + U.mascot({ mood: p.done ? 'wow' : 'happy' }) + U.ring({ pct: p.pct * 100, size: 'lg' }) + '<h1>' + (p.done ? '레슨을 끝냈어요' : '아직 안 푼 문제가 있어요') + '</h1><p>' + esc(plain(l.title)) + '. 퀴즈 ' + quizzes + '개 중 ' + ok + '개를 직접 풀었어요.</p><div class="gg-btns">' +
      (p.done ? '' : btn('마저 풀기', { kind: 'primary', attr: 'id="rest"' })) + (nx ? btn('다음 레슨', { href: '#learn-' + nx.id, kind: p.done ? 'primary' : '' }) : btn('모의고사 풀기', { href: '#exam', kind: p.done ? 'primary' : '' })) + btn('레슨 목록', { href: '#map-' + l.lv, kind: 'ghost' }) + '</div></div>' +
      (nx ? section('다음 레슨', list([row('#learn-' + nx.id, stepNo(lessonsOf(nx.lv).indexOf(nx) + 1, 'on'), esc(plain(nx.title)), esc(plain(nx.sub)))])) : ''));
    var b = $('#rest'); if (b) b.onclick = function () { S.pos[l.id] = Math.max(0, l.steps.findIndex(function (s, j) { return isQuiz(s) ? !S.done[stepKey(l, j)] : !S.seen[stepKey(l, j)]; })); renderLesson(l); };
    window.scrollTo(0, 0);
  }

  function execInto(ed, db, note, close) {
    try { ed.res.innerHTML = note + notesHTML(ed.get()) + resultsHTML(runAll(db, ed.get())); }
    catch (e) { ed.res.innerHTML = notesHTML(ed.get()) + (e && e.partial && e.partial.length ? resultsHTML(e.partial) : '') + friendly(e); }
    finally { if (close) db.close(); }
  }
  function renderStep(l, i, host, act) {
    var s = l.steps[i], k = stepKey(l, i), small = '<p class="gg-small gg-muted">' + esc(plain(l.title)) + '</p>';
    if (s.t === 'th' || s.t === 'ex') {
      host.innerHTML = '<div class="gg-card">' + small + '<h1 class="gg-h1">' + esc(s.h) + '</h1><div class="gg-prose" style="margin-top:16px">' + richText(s.b) + '</div></div>' + (s.t === 'ex' ? '<div id="ed" style="margin-top:24px"></div>' : '');
      var erd = $('#erd-scott', host); if (erd) erd.innerHTML = erdSVG();
      if (s.t === 'ex') {
        var ed = makeEditor($('#ed'), { value: s.sql, label: '예제 쿼리', buttons: btn('원래대로', { sm: true, kind: 'ghost', attr: 'data-act="reset"' }), onRun: run, onAct: function () { ed.set(s.sql); ed.res.innerHTML = ''; } });
      }
      act();
    } else if (s.t === 'terms') {
      host.innerHTML = small + '<h1 class="gg-h1">이 레슨의 용어</h1><p class="gg-muted" style="margin:4px 0 16px">시험은 영어로 나오니 영문도 같이 익혀 두세요.</p>' + list(s.k.filter(function (key) { return GLOSS[key]; }).map(termRow));
      act();
    } else ({ mc: stepMC, sql: stepSQL, order: stepOrder, fill: stepFill })[s.t](host, s, k, act);
    dress(host);
    function run() { withEngine(ed.res, function () { execInto(ed, freshDB(), '', true); }); }
  }
  function termRow(key) { var g = GLOSS[key]; return '<div class="gg-row"><span class="gg-row-main"><b>' + esc(g[0]) + '</b><small lang="en">' + esc(g[1]) + '</small><small>' + esc(g[2]) + '</small></span><span class="gg-badge">' + esc(g[3]) + '</span></div>'; }

  /** 힌트: 누를 때마다 하나씩 */
  function hints(host, hs) {
    var n = 0, b = $('[data-hint]', host);
    if (b && (!hs || !hs.length)) { b.remove(); b = null; }
    if (b) b.onclick = function () {
      $('#hints', host).insertAdjacentHTML('beforeend', callout('tip', '', richText(esc(hs[n]).replace(/&lt;(\/?)code&gt;/g, '<$1code>'))));
      if (++n >= hs.length) b.disabled = true;
    };
    return function () { return n; };
  }
  var TOOLS = function (h, r) { return '<div class="gg-stack" style="margin-top:16px"><div class="gg-btns">' + (h ? btn(ic('bulb') + '힌트', { sm: true, attr: 'data-hint' }) : '') + (r ? btn('정답 보기', { sm: true, kind: 'ghost', attr: 'data-reveal' }) : '') + '</div><div id="hints" class="gg-stack-s"></div></div><div id="fb"></div>'; };
  function reveal(el) { var r = el.getBoundingClientRect(), over = r.bottom - (innerHeight - 96); if (over > 0) window.scrollBy({ top: Math.min(over, r.top - 80), behavior: 'smooth' }); }
  function setFb(html) { var f = $('#fb'); f.innerHTML = html; dress(f); reveal(f); }
  var again = function () { return '<p style="margin-top:12px">' + btn('다시 풀기', { sm: true, attr: 'data-again' }) + '</p>'; };

  function stepMC(host, s, k, act) {
    s = mixChoices(s);
    var A = arr(s.a), multi = A.length > 1, sel = [], fin = !!S.done[k], old = fin, H = null;
    function paint() {
      host.innerHTML = question(richText(s.q), multi && A.length, STEP_NAME.mc) + answers(s.o, multi, function (i) { return fin ? (A.indexOf(i) >= 0 ? 'ok' : sel.indexOf(i) >= 0 ? 'ng' : 'dim') : sel.indexOf(i) >= 0 ? 'sel' : ''; }, fin) +
        (fin ? '<div id="fb"></div>' : TOOLS(s.hint, false));
      dress(host);
      if (fin) {
        $('#fb').innerHTML = old ? info(S.done[k] === 'ok' ? '맞힌 문제예요' : '정답을 확인한 문제예요', '<p>' + richText(s.why || '') + '</p>' + again()) : feedback(sameSet(sel, A), '<p>' + richText(s.why || '') + '</p>');
        var ag = $('[data-again]'); if (ag) ag.onclick = function () { fin = old = false; sel = []; paint(); };
        if (!old) reveal($('#fb')); act();
      } else {
        var c = H ? H() : 0; H = hints(host, s.hint ? [s.hint] : []); if (c) { $('[data-hint]').click(); }
        act(multi ? { label: '정답 확인', off: !sel.length, on: check } : null);
      }
      $$('.gg-answer', host).forEach(function (b) { b.onclick = function () { pick(+b.getAttribute('data-i')); }; });
    }
    function pick(i) { if (fin || i >= s.o.length) return; sel = toggleMulti(sel, i, multi); if (multi) paint(); else check(); }
    function check() { if (fin || !sel.length) return; var ok = sameSet(sel, A); award(k, ok ? (H() ? 5 : 10) : 0); if (ok) S.done[k] = 'ok'; save(); fin = true; paint(); }
    paint(); keyHandler = { pick: pick, enter: function () { if (multi && !fin) check(); else if (fin) $('#go').click(); } };
  }

  function stepSQL(host, s, k, act) {
    var draft = 'draft:' + k, tries = 0;
    host.innerHTML = question(richText(s.q), 0, STEP_NAME.sql + (s.check ? ', 데이터 변경' : '')) + '<div id="ed"></div>' + TOOLS(true, true);
    var ed = makeEditor($('#ed'), { value: (S[draft] != null ? S[draft] : s.start || '').replace(/^-- 여기에 SQL을 작성하세요\n?/, ''), label: 'SQL 답안', placeholder: '여기에 SQL을 써 보세요', onRun: run, onInput: function (v) { S[draft] = v; save(); } });
    var H = hints(host, s.hints), sol = function () { return sqlBox('모범 답안', s.sol); };
    function run() { withEngine(ed.res, function () { execInto(ed, freshDB(s.setup), callout('info', '', '실행만 했어요. 맞았는지 보려면 채점하기를 누르세요.'), true); }); }
    function grade() {
      if (!ed.get().trim()) { U.toast('쿼리를 먼저 써 보세요'); ed.ta.focus(); return; }
      withEngine(ed.res, function () {
        tries++;
        var r = gradeSQL(s, ed.get());
        if (r.err) { ed.res.innerHTML = notesHTML(ed.get()) + (r.err.partial && r.err.partial.length ? resultsHTML(r.err.partial) : '') + friendly(r.err); setFb(feedback(false, '<p>오류 메시지를 읽고 고쳐 보세요.</p>', '실행 중에 오류가 났어요')); return; }
        ed.res.innerHTML = notesHTML(ed.get()) + (r.list ? resultsHTML(r.list) : '') + (s.check && r.uOut ? setHTML(r.uOut, '채점용 확인 결과') : '');
        if (r.ok) { award(k, tries === 1 && !H() ? 15 : 8); S.done[k] = 'ok'; save(); setFb(feedback(true, '<div class="gg-stack-s"><p>' + (s.why ? richText(s.why) : '결과가 기대한 값과 똑같아요.') + '</p>' + sol() + '</div>')); act(); }
        else setFb(feedback(false, '<p>' + esc(r.msg || '결과가 달라요.') + '</p>' + (r.eOut && r.eOut.values.length <= 20 ? '<div class="ox-res">' + setHTML(r.eOut, '기대한 결과') + '</div>' : ''), '조금 달라요'));
      });
    }
    $('[data-reveal]').onclick = function () {
      award(k, 0); ed.set(ENG.fmtSQL(s.sol)); S[draft] = ed.get(); save();
      setFb(info('편집기에도 모범 답안을 넣었어요', '<div class="gg-stack-s">' + sol() + '<p>' + (s.why ? richText(s.why) : '실행해서 결과를 보고 한 줄씩 바꿔 보세요.') + '</p></div>')); act();
    };
    if (S.done[k]) $('#fb').innerHTML = info(S.done[k] === 'ok' ? '이미 푼 문제예요' : '정답을 확인한 문제예요', '<div class="gg-stack-s">' + sol() + '</div>');
    act(S.done[k] ? null : { label: '채점하기', on: grade });
    if (S.done[k]) $('.ox-ed-bar').insertAdjacentHTML('afterbegin', btn('채점하기', { sm: true, kind: 'soft', attr: 'data-grade' }));
    var g = $('[data-grade]'); if (g) g.onclick = grade;
  }

  function stepOrder(host, s, k, act) {
    var n = s.items.length, pool = shuffle(s.items.map(function (t, i) { return i; })), sel = [], fin = !!S.done[k], old = fin;
    if (n > 1 && pool.every(function (x, j) { return x === j; })) pool.reverse();
    function paint() {
      var ok = sel.every(function (x, j) { return x === j; });
      host.innerHTML = question(richText(s.q), 0, STEP_NAME.order) + '<div class="gg-stack"><div class="gg-slot' + (fin && !old ? (ok ? ' ok' : ' ng') : '') + '">' + ((old ? s.items.map(function (t, i) { return i; }) : sel).map(function (x, j) { return '<button type="button" class="gg-token on" data-out="' + x + '"' + (fin ? ' disabled' : '') + '>' + (j + 1) + '. ' + esc(s.items[x]) + '</button>'; }).join('') || '아래 조각을 순서대로 누르세요') + '</div>' +
        (old ? '' : '<div class="gg-tokens">' + pool.map(function (x) { var u = sel.indexOf(x) >= 0; return '<button type="button" class="gg-token' + (u ? ' used' : '') + '" data-in="' + x + '"' + (u || fin ? ' disabled' : '') + '>' + esc(s.items[x]) + '</button>'; }).join('') + '</div>') + '</div><div id="fb"></div>';
      dress(host);
      $$('[data-in]', host).forEach(function (b) { b.onclick = function () { sel.push(+b.getAttribute('data-in')); paint(); }; });
      $$('[data-out]', host).forEach(function (b) { b.onclick = function () { sel.splice(sel.indexOf(+b.getAttribute('data-out')), 1); paint(); }; });
      if (fin) {
        var seq = '<ol style="list-style:decimal;padding-left:24px">' + s.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>', why = '<p>' + richText(s.why || '') + '</p>';
        $('#fb').innerHTML = old ? info(S.done[k] === 'ok' ? '맞힌 문제예요' : '정답을 확인한 문제예요', why + again()) : feedback(ok, (ok ? '' : '<p><strong>정답 순서</strong></p>' + seq) + why);
        var ag = $('[data-again]'); if (ag) ag.onclick = function () { fin = old = false; sel = []; paint(); };
        if (!old) reveal($('#fb')); act();
      } else act({ label: '정답 확인', off: sel.length !== n, on: check });
    }
    function check() { if (fin || sel.length !== n) return; var ok = sel.every(function (x, j) { return x === j; }); award(k, ok ? 12 : 0); if (ok) S.done[k] = 'ok'; save(); fin = true; paint(); }
    paint(); keyHandler = { enter: function () { $('#go').click(); } };
  }

  function stepFill(host, s, k, act) {
    var tries = 0;
    host.innerHTML = question(richText(s.q), 0, STEP_NAME.fill) + '<input class="gg-input gg-mono" id="fill" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="' + esc(s.placeholder || '') + '" aria-label="명령어 입력">' + TOOLS(true, true);
    var H = hints(host, s.hint ? [s.hint] : []), inp = $('#fill'), why = '<p>' + richText(esc(s.why || '')) + '</p>';
    function check() {
      if (!inp.value.trim()) { inp.focus(); return; } tries++;
      if (gradeFill(s, inp.value)) { award(k, tries === 1 && !H() ? 12 : 6); S.done[k] = 'ok'; save(); setFb(feedback(true, why)); act(); }
      else setFb(feedback(false, '<p>키워드 순서, 철자, 따옴표를 확인해 보세요. 대소문자와 띄어쓰기 개수는 상관없어요.</p>', '조금 달라요'));
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    $('[data-reveal]').onclick = function () { award(k, 0); setFb(info('모범 답안', why)); act(); };
    if (S.done[k]) $('#fb').innerHTML = info(S.done[k] === 'ok' ? '이미 푼 문제예요' : '정답을 확인한 문제예요', why);
    act(S.done[k] ? null : { label: '정답 확인', on: check });
  }

  /* ---------- 전역 이벤트, 용어 말풍선 ---------- */
  var pop = null;
  function hidePop() { if (pop) { pop.remove(); pop = null; } }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.ox-term');
    if (t) { e.preventDefault(); showPop(t); return; }
    if (pop && !e.target.closest('.gg-pop')) hidePop();
    if (e.target.closest('[data-schema]')) openSchema();
    var sc = e.target.closest('.ox-rail [data-sch]'), ins = e.target.closest('[data-ins]'), cp = e.target.closest('[data-copy]');
    if (sc) { var w = sc.closest('[data-schrail]'); schemaTab = sc.getAttribute('data-sch'); w.innerHTML = schemaBox(!!w.getAttribute('data-schrail')); $('[data-sch=' + schemaTab + ']', w).focus(); }
    if (ins) { if (curEd && curEd.ta.isConnected) curEd.insert(ins.getAttribute('data-ins')); else U.toast('편집기가 있는 단계에서 넣을 수 있어요'); }
    if (cp) (navigator.clipboard ? navigator.clipboard.writeText(cp.closest('.ox-sql').querySelector('pre').textContent) : Promise.reject()).then(function () { U.toast('복사했어요'); }, function () { U.toast('복사하지 못했어요'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hidePop();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ox-term')) { e.preventDefault(); showPop(e.target); return; }
    if (!keyHandler || e.metaKey || e.ctrlKey || e.altKey || $('.gg-sheet.open') || e.target.closest('input,textarea,select')) return;
    var n = +e.key;
    if (n >= 1 && n <= 9 && keyHandler.pick) keyHandler.pick(n - 1);
    else if (e.key === 'Enter' && !e.target.closest('button,a,summary')) keyHandler.enter();
  });
  function showPop(t) {
    hidePop(); var g = GLOSS[t.getAttribute('data-t')]; if (!g) return;
    pop = document.createElement('div'); pop.className = 'gg-pop'; pop.setAttribute('role', 'status');
    pop.innerHTML = '<b>' + esc(g[0]) + '</b><p class="gg-muted" lang="en">' + esc(g[1]) + '</p><p style="margin-top:4px">' + esc(g[2]) + '</p>';
    document.body.appendChild(pop);
    var r = t.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, y = r.bottom + 8;
    if (y + ph > innerHeight - 96) y = Math.max(16, r.top - ph - 8);
    pop.style.left = Math.min(Math.max(16, r.left), innerWidth - pw - 16) + 'px'; pop.style.top = y + 'px';
  }
  window.addEventListener('scroll', hidePop, { passive: true, capture: true });   // 옆 패널 안의 스크롤도

  /* ---------- 용어 ---------- */
  var gFilter = '전체', gQuery = '';
  function renderGlossary() {
    screen('glossary', U.pagehead({ title: '용어', sub: Object.keys(GLOSS).length + '개. 시험에 나오는 영문도 함께 익혀요' }) +
      '<div class="gg-stack"><label class="gg-search">' + ic('search') + '<input id="gq" class="gg-input" type="search" placeholder="외래키, redo, PDB" value="' + esc(gQuery) + '" aria-label="용어 찾기"></label>' +
      '<div class="gg-chips gg-scroll" role="group" aria-label="분류">' + ['전체', '기초', 'SQL', '설계', 'DBA', 'OCP', 'OCM'].map(function (c) { return '<button type="button" class="gg-chip" aria-pressed="' + (c === gFilter) + '" data-gc="' + c + '">' + c + '</button>'; }).join('') + '</div><div id="terms"></div></div>');
    function paint() {
      var q = gQuery.trim().toLowerCase();
      var ks = Object.keys(GLOSS).filter(function (key) { var g = GLOSS[key]; return (gFilter === '전체' || g[3] === gFilter) && (!q || (key + g.join(' ')).toLowerCase().indexOf(q) >= 0); });
      $('#terms').innerHTML = ks.length ? list(ks.map(termRow)) : '<div class="gg-empty"><div class="gg-empty-pic">' + U.mascot({ mood: 'think' }) + ic('search') + '</div><b>찾는 용어가 없어요</b><p>영문이나 단어의 일부로 다시 찾아보세요.</p></div>';
    }
    paint();
    $('#gq').addEventListener('input', function (e) { gQuery = e.target.value; paint(); });
    $$('[data-gc]').forEach(function (b) { b.onclick = function () { gFilter = b.getAttribute('data-gc'); $$('[data-gc]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); paint(); }; });
  }

  /* ---------- 연습장 ---------- */
  var playDB = null, playSQL = "-- 바꾼 데이터는 DB 초기화 전까지 유지돼요\nSELECT d.dname, COUNT(e.empno) AS cnt, ROUND(AVG(e.sal)) AS avg_sal\nFROM dept d LEFT JOIN emp e ON e.deptno = d.deptno\nGROUP BY d.dname\nORDER BY cnt DESC;";
  try { var ps = localStorage.getItem(KEY + ':play'); if (ps) playSQL = ps; } catch (e) {}
  var SNIPS = [
    ['조직도', "WITH org (empno, ename, mgr, lvl) AS (\n  SELECT empno, ename, mgr, 1 FROM emp WHERE mgr IS NULL\n  UNION ALL\n  SELECT e.empno, e.ename, e.mgr, o.lvl + 1 FROM emp e JOIN org o ON e.mgr = o.empno\n)\nSELECT LPAD(' ', 2 * (lvl - 1), ' ') || ename AS org_chart FROM org;"],
    ['급여 순위', 'SELECT ename, deptno, sal,\n       RANK() OVER (ORDER BY sal DESC) AS rnk,\n       ROW_NUMBER() OVER (PARTITION BY deptno ORDER BY sal DESC) AS rn_dept\nFROM emp;'],
    ['날짜 함수', "SELECT ename, TO_CHAR(hiredate, 'YYYY-MM-DD DY') AS hired,\n       TRUNC(MONTHS_BETWEEN(SYSDATE, hiredate) / 12) AS years\nFROM emp ORDER BY hiredate;"],
    ['DBA 공간', 'SELECT tablespace_name, ROUND(SUM(bytes) / 1024 / 1024) AS mb,\n       COUNT(*) AS files\nFROM dba_data_files GROUP BY tablespace_name ORDER BY mb DESC;'],
    ['DBA 계정', "SELECT u.username, u.account_status, r.granted_role\nFROM dba_users u LEFT JOIN dba_role_privs r ON r.grantee = u.username\nORDER BY u.username;"],
    ['트랜잭션', "BEGIN;\nUPDATE emp SET sal = sal * 2 WHERE deptno = 10;\nSELECT ename, sal FROM emp WHERE deptno = 10;\nROLLBACK;\nSELECT ename, sal FROM emp WHERE deptno = 10;"]
  ];
  var SNIP_NOTE = ['재귀 WITH', 'RANK, ROW_NUMBER', 'TO_CHAR, MONTHS_BETWEEN', '테이블스페이스 용량', '사용자와 롤', 'ROLLBACK 해 보기'];
  function renderPlay() {
    screen('play', U.pagehead({ title: '연습장', sub: '마음껏 실험하고, 망가지면 초기화하세요', end: iconBtn('table', '테이블 구조', 'data-schema') }) +
      '<div class="gg-stack"><div class="gg-chips gg-scroll ox-narrow" role="group" aria-label="예제 쿼리">' + SNIPS.map(function (s, i) { return '<button type="button" class="gg-chip" data-snip="' + i + '">' + esc(s[0]) + '</button>'; }).join('') + '</div><div id="playEd"></div></div>',
      { left: box('code', '예제 쿼리', '<div class="ox-nav">' + SNIPS.map(function (s, i) { return '<button type="button" data-snip="' + i + '"><span class="gg-no">' + (i + 1) + '</span><span><b>' + esc(s[0]) + '</b><small>' + SNIP_NOTE[i] + '</small></span></button>'; }).join('') + '</div>'), leftName: '예제 쿼리', right: schemaRail(true), rightName: '테이블 구조' });
    var ed = makeEditor($('#playEd'), { value: playSQL, label: '연습장 SQL', id: 'play-sql', buttons: btn('DB 초기화', { sm: true, kind: 'ghost', attr: 'data-act="reset"' }), onRun: run,
      onInput: keep, onAct: function () { withEngine(ed.res, function () { if (playDB) playDB.close(); playDB = freshDB(); ed.res.innerHTML = callout('ok', '', 'DB를 처음 상태로 되돌렸어요.'); }); } });
    function keep(v) { playSQL = v; try { localStorage.setItem(KEY + ':play', v); } catch (e) {} }
    $$('[data-snip]').forEach(function (b) { b.onclick = function () { ed.set(SNIPS[+b.getAttribute('data-snip')][1]); keep(ed.get()); run(); }; });
    function run() { withEngine(ed.res, function () { if (!playDB) playDB = freshDB(); execInto(ed, playDB, ''); }); }
    run();
  }

  /* ---------- 모의고사: 실전형(MOCKS)과 레슨 문제 은행(EXAMS)이 같은 화면을 씀 ---------- */
  function bank(ex) {
    var p = [];
    COURSE.forEach(function (l) { if (ex.levels.indexOf(l.lv) >= 0) l.steps.forEach(function (s) { if (s.t === 'mc') p.push({ q: s.q, o: s.o, a: s.a, why: s.why, from: l.id, t: l.title }); }); });
    return p.concat((EXTRA_Q[ex.id] || []).map(function (s) { return { q: s.q, o: s.o, a: s.a, why: s.why, from: null, t: '추가 문항' }; }));
  }
  var SETS = MOCKS.map(function (m) { return { id: m.id, mock: true, code: m.code, title: m.title, sub: plain(m.sub), real: m.real, min: m.min, pass: m.pass, lv: m.lv, n: m.qs.length, xp: 3, qs: function () { return m.qs; } }; })
    .concat(EXAMS.map(function (x) { return { id: x.id, code: x.code, title: x.name, sub: '레슨 퀴즈에서 무작위로 나와요', real: x.real, min: x.min, pass: x.pass, lv: x.levels[x.levels.length - 1], n: Math.min(x.n, bank(x).length), xp: 2, qs: function () { return bank(x); } }; }));
  function setById(id) { return SETS.filter(function (m) { return m.id === id; })[0]; }
  function bestOf(id) { var h = S.hist[id] || []; return h.length ? Math.max.apply(null, h.map(function (x) { return x.pct; })) : null; }
  function examCard(m) { var b = bestOf(m.id); return course((m.mock ? '#mock-' : '#exam-') + m.id, U.ring({ pct: b || 0, label: b == null ? '0%' : b + '%' }), esc(m.code + ' ' + m.title), m.n + '문제, ' + m.min + '분' + (b == null ? '' : ', ' + S.hist[m.id].length + '번 풀었어요')); }
  function renderExamHome() {
    screen('exam', U.pagehead({ title: '모의고사', sub: '링은 최고 점수예요' }) +
      section('실전형', '<div class="gg-grid">' + SETS.filter(function (m) { return m.mock; }).map(examCard).join('') + '</div>', '영어 지문, 보기마다 해설') +
      section('레슨 복습', '<div class="gg-grid">' + SETS.filter(function (m) { return !m.mock; }).map(examCard).join('') + '</div>', '레슨 퀴즈에서 출제') +
      section('', callout('info', '', '공개된 출제 범위와 형식을 바탕으로 새로 만든 문제예요. 유출 문제가 아니에요.')));
  }
  function renderExamIntro(m) {
    var opt = S.mockOpt || { mode: 'exam', ko: true, shuffle: true }, topics = {}, b = bestOf(m.id);
    if (m.mock) m.qs().forEach(function (q) { topics[q.t] = (topics[q.t] || 0) + 1; });
    screen('exam', U.pagehead({ back: '#exam', title: m.title, sub: m.code + (b == null ? '' : ', 최고 ' + b + '%') }) +
      stats([['문제', m.n], ['시간', m.min + '분'], ['합격선', m.pass + '%']]) +
      section('방식', '<div class="gg-options" role="radiogroup" aria-label="방식">' + [['exam', '실전', '시간 안에 다 풀고 한 번에 채점'], ['practice', '연습', '한 문제씩 바로 해설 확인']].map(function (x) { return '<button type="button" class="gg-option" role="radio" aria-checked="' + (opt.mode === x[0]) + '" data-mode="' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small></button>'; }).join('') + '</div>') +
      (m.mock ? section('', '<div class="gg-card gg-sunken"><label class="gg-switch"><span>한국어 번역 함께 보기</span><input type="checkbox" id="optKo"' + (opt.ko ? ' checked' : '') + '><i></i></label><label class="gg-switch"><span>문제 순서 섞기</span><input type="checkbox" id="optSh"' + (opt.shuffle ? ' checked' : '') + '><i></i></label></div>') : '') +
      section('', btn('시작하기', { kind: 'primary', block: true, attr: 'id="start"' })) +
      (m.mock ? section('출제 영역', '<dl class="gg-kv">' + Object.keys(topics).map(function (k) { return '<div><dt>' + esc(k) + '</dt><dd>' + topics[k] + '문제</dd></div>'; }).join('') + '</dl>') : '') +
      section('', callout('tip', '', esc(plain(m.real)) + ' Choose two처럼 여러 개를 고르는 문제는 모두 맞아야 정답이에요.')));
    $$('[data-mode]').forEach(function (e) { e.onclick = function () { opt.mode = e.getAttribute('data-mode'); $$('[data-mode]').forEach(function (x) { x.setAttribute('aria-checked', x === e); }); }; });
    $('#start').onclick = function () { if (m.mock) { opt.ko = $('#optKo').checked; opt.shuffle = $('#optSh').checked; } S.mockOpt = opt; save(); startExam(m, opt); };
  }
  function mixChoices(q) {
    var ix = shuffle(q.o.map(function (_, i) { return i; })), by = function (a) { return a && ix.map(function (i) { return a[i]; }); };
    return Object.assign({}, q, { o: by(q.o), ex: by(q.ex), a: arr(q.a).map(function (a) { return ix.indexOf(a); }) });
  }
  function startExam(m, opt, only) {
    var qs = only || m.qs();
    // 보기는 언제나 섞음. 데이터에는 정답이 앞쪽에 몰려 있어서 그대로 보이면 자리로 맞힐 수 있음
    if (!only && !m.mock) qs = shuffle(qs).slice(0, m.n);
    else if (opt.shuffle || only) qs = shuffle(qs);
    qs = qs.map(mixChoices);
    curExam = { m: m, opt: opt, practice: opt.mode === 'practice' || !!only, partial: !!only, qs: qs, ans: qs.map(function () { return []; }), checked: [], flag: [], cur: 0, end: Date.now() + m.min * 60000 };
    if (location.hash !== '#exam-run') location.hash = 'exam-run';
    runExam(curExam);
  }
  function explain(q, mine) {
    var A = arr(q.a);
    if (!q.ex) return '<p>' + richText(q.why || '') + '</p>';
    return '<div class="gg-stack-s">' + q.ex.map(function (x, i) { var a = A.indexOf(i) >= 0; return '<p><span class="gg-badge ' + (a ? 'gg-ok' : mine.indexOf(i) >= 0 ? 'gg-ng' : '') + '">' + (i + 1) + (a ? ' 정답' : mine.indexOf(i) >= 0 ? ' 내 답' : '') + '</span> ' + richText(esc(x)) + '</p>'; }).join('') + '<p><strong>핵심 정리</strong> ' + richText(esc(q.key)) + '</p></div>';
  }
  function runExam(st) {
    if (timerHandle) clearInterval(timerHandle);
    var m = st.m, n = st.qs.length, sheet = null;
    var right = function (i) { return sameSet(st.ans[i], arr(st.qs[i].a)); };
    function left() { return Math.max(0, Math.round((st.end - Date.now()) / 1000)); }
    function clock(s) { var p = function (x) { return ('0' + x).slice(-2); }; return p(Math.floor(s / 60)) + ':' + p(s % 60); }
    function paint() {
      var i = st.cur, q = st.qs[i], A = arr(q.a), multi = A.length > 1, fin = st.practice && st.checked[i], mine = st.ans[i], last = i === n - 1, railTop = ($('.ox-left') || {}).scrollTop;
      screen('exam', quizHead(i, n, (st.practice ? '' : '<span class="gg-timer" role="timer">' + ic('clock') + '<span></span></span><button type="button" class="gg-icon-btn" aria-pressed="' + !!st.flag[i] + '" aria-label="나중에 다시 보기" title="나중에 다시 보기" id="flag">' + ic('flag') + '</button>' + iconBtn('grid', '문항 목록', 'id="grid"')), fin) +
        question((q.k ? q.q : richText(q.q)) + (q.k && st.opt.ko ? '<small style="margin-top:8px">' + esc(q.k) + '</small>' : ''), multi && A.length, esc(q.t)) +
        answers(q.k ? q.o.map(esc) : q.o, multi, function (j) { return fin ? (A.indexOf(j) >= 0 ? 'ok' : mine.indexOf(j) >= 0 ? 'ng' : 'dim') : mine.indexOf(j) >= 0 ? 'sel' : ''; }, fin) +
        (fin ? feedback(right(i), explain(q, mine) + (q.from && LESSON[q.from] ? '<p style="margin-top:12px"><a class="gg-link" href="#learn-' + q.from + '">' + esc(LESSON[q.from].title) + ' 레슨 보기</a></p>' : '')) : ''), { act: true, left: box('grid', '문항 목록', '<p class="gg-small gg-muted">' + n + '문제 중 ' + st.ans.filter(function (x) { return x.length; }).length + '문제에 답했어요</p>' + qnav()), leftName: '문항 목록',
          right: box('info', '시험 정보', '<dl class="gg-kv"><div><dt>시험</dt><dd>' + esc(m.code) + '</dd></div><div><dt>방식</dt><dd>' + (st.practice ? '연습' : '실전') + '</dd></div><div><dt>합격선</dt><dd>' + m.pass + '%</dd></div>' + (st.practice ? '' : '<div><dt>제한 시간</dt><dd>' + m.min + '분</dd></div>') + '</dl>') +
            box('bulb', '키보드로 풀기', '<p class="gg-small"><kbd>1</kbd>~<kbd>' + q.o.length + '</kbd> 보기 고르기</p><p class="gg-small"><kbd>Enter</kbd> 다음으로</p>') });
      $$('.ox-left [data-q]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-q'); go(+k); var c = $('.ox-left [data-q="' + k + '"]'); if (c) c.focus({ preventScroll: true }); }; });
      if (railTop) $('.ox-left').scrollTop = railTop;
      dress(app);
      $('#act').innerHTML = '<button type="button" class="gg-icon-btn" id="prev" aria-label="이전 문제"' + (i ? '' : ' disabled') + '>' + ic('back') + '</button>' +
        (st.practice && !fin && multi ? btn('정답 확인', { kind: 'primary', attr: 'id="go"', off: !mine.length }) : btn(last ? (st.practice ? '결과 보기' : '제출하기') : fin || !st.practice ? '다음 문제' : '건너뛰기', { kind: fin || !st.practice ? 'primary' : '', attr: 'id="go"' }));
      $('#prev').onclick = function () { go(i - 1); };
      $('#go').onclick = function () { if (st.practice && !fin && multi) check(); else if (!last) go(i + 1); else if (st.practice) finish(); else openNav(); };
      $('[data-exit]').onclick = function () { location.hash = (m.mock ? 'mock-' : 'exam-') + m.id; };
      if (!st.practice) { $('#flag').onclick = function () { st.flag[i] = !st.flag[i]; this.setAttribute('aria-pressed', st.flag[i]); var c = $('.ox-left [data-q="' + i + '"]'); if (c) { c.classList.toggle('flag', st.flag[i]); c.setAttribute('aria-label', (i + 1) + (st.flag[i] ? ' 표시함' : '')); } }; $('#grid').onclick = openNav; tick(); }
      $$('.gg-answer').forEach(function (b) { b.onclick = function () { pick(+b.getAttribute('data-i')); }; });
      keyHandler = { pick: pick, enter: function () { if (!$('#go').disabled) $('#go').click(); } };
      function pick(j) { if (fin || j >= q.o.length) return; st.ans[i] = toggleMulti(mine, j, multi); if (st.practice && !multi) check(); else { var y = scrollY; paint(); scrollTo(0, y); $$('.gg-answer')[j].focus({ preventScroll: true }); } }
      function check() { st.checked[i] = true; if (right(i)) { S.xp += m.xp; save(); } var y = scrollY; paint(); scrollTo(0, y); reveal($('.gg-feedback')); }
    }
    function go(i) { st.cur = i; if (sheet) { sheet.close(); sheet = null; } paint(); window.scrollTo(0, 0); }
    function qnav() { return '<div class="gg-qnav">' + st.qs.map(function (_, i) { var c = st.practice && st.checked[i]; return '<button type="button" class="' + [c ? (right(i) ? 'ok' : 'ng') : st.ans[i].length ? 'ans' : '', st.flag[i] ? 'flag' : '', i === st.cur ? 'cur' : ''].join(' ').trim() + '" data-q="' + i + '" aria-label="' + (i + 1) + (st.flag[i] ? ' 표시함' : '') + '">' + (i + 1) + '</button>'; }).join('') + '</div>'; }
    function openNav() {
      var a = st.ans.filter(function (x) { return x.length; }).length;
      sheet = U.sheet({ title: '문항 목록', html: '<div class="gg-stack"><p class="gg-muted">' + n + '문제 중 ' + a + '문제에 답했어요</p>' + qnav() + btn('채점하기', { kind: 'primary', block: true, attr: 'data-submit' }) + '</div>' });
      sheet.el.addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) go(+b.getAttribute('data-q')); else if (e.target.closest('[data-submit]')) finish(); });
    }
    function tick() { var s = left(), t = $('.gg-timer'); if (t) { t.lastChild.textContent = clock(s); t.classList.toggle('low', s < 300); } if (!s) finish(); }
    function finish() {
      if (st.done) return; st.done = true; clearInterval(timerHandle); timerHandle = null; if (sheet) { sheet.close(); sheet = null; }
      var ids = st.qs.map(function (_, i) { return i; }).filter(function (i) { return !st.practice || st.checked[i]; });
      if (!ids.length) { location.hash = (m.mock ? 'mock-' : 'exam-') + m.id; return; }
      var ok = ids.filter(right).length, pct = Math.round(ok / ids.length * 100), wrong = ids.filter(function (i) { return !right(i); }), tp = {};
      // 끝까지 풀었을 때만 기록
      if (!st.partial && ids.length === n) (S.hist[m.id] = S.hist[m.id] || []).push({ pct: pct, at: Date.now(), mode: st.opt.mode });
      if (!st.practice) S.xp += ok * m.xp; save(); markToday();
      ids.forEach(function (i) { var t = st.qs[i].t; tp[t] = tp[t] || [0, 0, st.qs[i].from]; tp[t][1]++; if (right(i)) tp[t][0]++; });
      var tk = Object.keys(tp).sort(function (a, b) { return tp[a][0] / tp[a][1] - tp[b][0] / tp[b][1]; }), txt = function (q, p) { return p.length ? p.map(function (j) { return q.k ? esc(q.o[j]) : q.o[j]; }).join(', ') : '답하지 않음'; };
      screen('exam', '<div class="gg-result">' + U.mascot({ mood: U.moodOf(pct) }) + U.ring({ pct: pct, size: 'lg' }) + '<h1>' + ids.length + '문제 중 ' + ok + '문제 맞았어요</h1><p>' + (pct >= m.pass ? '합격선 ' + m.pass + '%를 넘었어요' : '합격선 ' + m.pass + '%까지 ' + (m.pass - pct) + '% 남았어요') + '</p><div class="gg-btns">' +
        (wrong.length ? btn('틀린 문제 다시 풀기', { kind: 'primary', attr: 'id="retryW"' }) : '') + btn('처음부터 다시', { kind: wrong.length ? '' : 'primary', attr: 'id="retry"' }) + btn('끝내기', { kind: 'ghost', href: '#exam' }) + '</div></div>' +
        (tk.length > 1 && tk.length < ids.length ? section(m.mock ? '영역별 정답' : '레슨별 정답', list(tk.map(function (t) { var x = tp[t], lead = U.ring({ pct: x[0] / x[1] * 100, size: 'sm', label: x[0] + '/' + x[1] }), l = LESSON[x[2]]; return l && !m.mock ? row('#learn-' + x[2], lead, esc(t)) : '<div class="gg-row">' + lead + '<span class="gg-row-main"><b>' + esc(t) + '</b></span></div>'; })), '약한 순서') : '') +
        (wrong.length ? section('틀린 문제', '<div class="gg-acc">' + wrong.map(function (i) { var q = st.qs[i]; return '<details><summary><span>' + (q.k ? q.q : richText(q.q)).replace(/<pre[\s\S]*?<\/pre>/g, ' ') + (q.k ? '<small>' + esc(q.k) + '</small>' : '') + '</span></summary><div class="gg-acc-body"><div class="gg-stack-s">' + (q.q.match(/<pre[\s\S]*?<\/pre>/g) || []).join('') + '<p><span class="gg-muted">내 답</span> ' + txt(q, st.ans[i]) + '</p><p><strong>정답</strong> ' + txt(q, arr(q.a)) + '</p>' + explain(q, st.ans[i]) + (q.from && LESSON[q.from] ? '<p>' + btn('관련 레슨 보기', { sm: true, href: '#learn-' + q.from }) + '</p>' : '') + '</div></div></details>'; }).join('') + '</div>', wrong.length) : ''));
      dress(app); window.scrollTo(0, 0);
      if (wrong.length) $('#retryW').onclick = function () { startExam(m, st.opt, wrong.map(function (i) { return st.qs[i]; })); };
      $('#retry').onclick = function () { startExam(m, st.opt); };
    }
    paint(); window.scrollTo(0, 0);
    if (!st.practice) timerHandle = setInterval(tick, 1000);
  }

  /* ---------- 시작 ---------- */
  route();
  loadEngine().catch(function () {});
})();
