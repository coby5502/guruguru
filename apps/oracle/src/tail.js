  /* ---------- 아이콘 · 마스코트 ---------- */
  function ic(name) {
    var P = {
      home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
      map: '<path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z"/><path d="M9 4v13M15 6.5v13"/>',
      exam: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 12l2 2 4-4M8.5 17h7"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
      term: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M12.5 15H17"/>',
      flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1.2-3.6 2.3-4.6.3 1.6 1.2 2.6 2.2 2.6C11 8.5 11.3 5.5 12 3z"/>',
      star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
      check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      table: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M9 10v10"/>',
      sprout: '<path d="M12 20v-8M12 12C12 8 9 6 5 6c0 4 3 6 7 6zM12 14c0-3.5 2.5-6 7-6 0 4-3 6-7 6z"/>',
      db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
      gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/>',
      shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.4-4.4"/>',
      crown: '<path d="M3.5 8l4.3 3.8L12 5l4.2 6.8L20.5 8l-1.8 10H5.3z"/><path d="M5.5 21h13"/>',
      clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
      search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
      back: '<path d="M15 5l-7 7 7 7"/>',
      next: '<path d="M9 5l7 7-7 7"/>',
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
      play: '<path d="M7 4.5v15l12-7.5z"/>',
      flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>';
  }
  var LV_IC = { base: 'sprout', sql: 'db', deep: 'bulb', dba: 'gear', ocp: 'shield', ocm: 'crown' };
  function mascot(mood) {
    var K = '#2A1E48', eyes, mouth, arms, extra = '';
    if (mood === 'happy') {
      eyes = '<path d="M38 70q6-8 12 0M70 70q6-8 12 0" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/>';
      mouth = '<path d="M50 80q10 12 20 0z" fill="#FF5C9D" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
      arms = '<path d="M19 74L5 56M101 74l14-18" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/><circle cx="5" cy="54" r="5" fill="#3ED6A8" stroke="' + K + '" stroke-width="3"/><circle cx="115" cy="54" r="5" fill="#3ED6A8" stroke="' + K + '" stroke-width="3"/>';
      extra = '<path d="M104 22l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#FFD23F" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>';
    } else if (mood === 'sad') {
      eyes = '<circle cx="44" cy="72" r="5" fill="' + K + '"/><circle cx="76" cy="72" r="5" fill="' + K + '"/><path d="M36 62l12 4M84 62l-12 4" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>';
      mouth = '<path d="M52 88q8-8 16 0" fill="none" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>';
      arms = '<path d="M19 80L9 92M101 80l10 12" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/>';
      extra = '<path d="M95 46q5 8 0 11q-5-3 0-11z" fill="#69B6FF" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>';
    } else {
      eyes = '<circle cx="44" cy="71" r="5.5" fill="' + K + '"/><circle cx="76" cy="71" r="5.5" fill="' + K + '"/><circle cx="46" cy="69" r="1.8" fill="#fff"/><circle cx="78" cy="69" r="1.8" fill="#fff"/>';
      mouth = '<path d="M53 82q7 7 14 0" fill="none" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>';
      arms = '<path d="M19 78L7 70M101 78l12-8" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/>';
    }
    return '<svg class="mascot" viewBox="0 0 120 124" aria-hidden="true">' + arms +
      '<path d="M18 30v66a42 14 0 0 0 84 0V30" fill="#3ED6A8" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M18 52a42 14 0 0 0 84 0" fill="none" stroke="' + K + '" stroke-width="3" opacity=".28"/>' +
      '<ellipse cx="60" cy="30" rx="42" ry="14" fill="#9BF2D6" stroke="' + K + '" stroke-width="4"/>' +
      '<ellipse cx="46" cy="27" rx="12" ry="3.5" fill="#fff" opacity=".7"/>' +
      eyes + mouth + '<ellipse cx="33" cy="82" rx="6.5" ry="4" fill="#FF78B8" opacity=".85"/><ellipse cx="87" cy="82" rx="6.5" ry="4" fill="#FF78B8" opacity=".85"/>' + extra + '</svg>';
  }
  function fbHTML(kind, title, body) {
    var mood = kind === 'ok' ? 'happy' : kind === 'no' ? 'sad' : 'normal';
    return '<div class="fb ' + kind + '"><span class="fb-m">' + mascot(mood) + '</span><b class="h">' + title + '</b>' + (body || '') + '</div>';
  }
  function toast(text) {
    var old = $('.toast'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = mascot('happy') + '<span>' + esc(text) + '</span>';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2000);
  }
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('div'); c.className = 'confetti';
    var cols = ['var(--pink)', 'var(--mint)', 'var(--sun)', 'var(--sky)', 'var(--grape)', 'var(--tang)'];
    for (var i = 0; i < 46; i++) { var e = document.createElement('i'); e.style.left = (Math.random() * 100) + '%'; e.style.background = cols[i % cols.length]; e.style.animationDelay = (Math.random() * .5) + 's'; e.style.animationDuration = (1.4 + Math.random()) + 's'; c.appendChild(e); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 2800);
  }

  /* ---------- 라우팅 ---------- */
  var app = $('#app');
  var timerHandle = null, curExam = null;
  function setNav(name) { $$('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === name); }); }
  function route() {
    closeSheet(); hidePop();
    var h = location.hash.replace('#', '');
    if (h === 'exam-run' || h === 'mock-run') { if (curExam) return; location.replace('#exam'); return; }
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
    curExam = null;
    if (/^learn-/.test(h) && LESSON[h.slice(6)]) { setNav('map'); renderLesson(LESSON[h.slice(6)]); }
    else if (h === 'learn') { var l = S.last && LESSON[S.last] ? LESSON[S.last] : nextLesson(); location.replace('#learn-' + l.id); return; }
    else if (h === 'map' || /^map-/.test(h)) { setNav('map'); renderMap(h.slice(4)); }
    else if (h === 'exam') { setNav('exam'); renderExamHome(); }
    else if (/^mock-/.test(h) && mockById(h.slice(5))) { setNav('exam'); renderMockIntro(mockById(h.slice(5))); }
    else if (h === 'glossary') { setNav('glossary'); renderGlossary(); }
    else if (h === 'play') { setNav('play'); renderPlay(); }
    else { setNav('home'); renderHome(); }
    if (!/^map-/.test(h)) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  function nextLesson(lv) {
    var list = COURSE.filter(function (c) { return !lv || c.lv === lv; });
    for (var i = 0; i < list.length; i++) if (!lessonProgress(list[i]).done) return list[i];
    return list[list.length - 1];
  }
  function lessonsOf(lv) { return COURSE.filter(function (c) { return c.lv === lv; }); }

  /* ---------- 홈 ---------- */
  function greet() {
    var h = new Date().getHours();
    var g = h < 6 ? '밤샘 공부?! 무리하지 마요' : h < 11 ? '좋은 아침! 한 레슨만 해 볼까요?' : h < 17 ? '오늘도 한 계단 올라가 봐요!' : h < 22 ? '저녁 공부 시간이에요' : '자기 전에 퀴즈 하나?';
    if (S.xp === 0) g = '안녕! 나는 디비야. SQL부터 같이 해 보자!';
    return g;
  }
  function renderHome() {
    var cont = S.last && LESSON[S.last] && !lessonProgress(LESSON[S.last]).done ? LESSON[S.last] : nextLesson();
    var cp = lessonProgress(cont), doneCnt = COURSE.filter(function (c) { return lessonProgress(c).done; }).length;
    var stages = LEVELS.map(function (l, i) {
      var p = Math.round(levelProgress(l.id) * 100);
      return '<a class="stage box" href="#map-' + l.id + '" style="--c:var(--lv-' + l.id + ')"><span class="step-n">STEP ' + (i + 1) + '</span><span class="st-ic">' + ic(LV_IC[l.id]) + '</span><h3>' + esc(l.name) + '</h3><span class="chip soft">' + esc(l.badge) + '</span><p>' + esc(l.desc) + '</p><div class="bar"><i style="width:' + p + '%"></i></div></a>';
    }).join('');
    app.innerHTML = '<section class="view"><div class="wrap">' +
      '<div class="hero"><div><h1>SELECT 한 줄부터<br><span class="hl">OCA · OCP</span> <span class="hl hl2">OCM</span>까지</h1>' +
      '<p>표가 뭔지도 모르는 상태에서 시작해서, Oracle 자격증 세 계단을 하나씩 올라가요. 짧게 읽고, 직접 쿼리를 돌려 보고, 퀴즈로 확인하기.</p>' +
      '<div class="hero-cta"><a class="btn lg pri" href="#learn-' + cont.id + '">' + ic('play') + (S.xp ? '이어서 하기' : '첫 레슨 시작') + '</a><a class="btn lg" href="#map">' + ic('map') + '전체 지도</a></div></div>' +
      '<div class="mascot-stage"><div class="blob"></div><div class="bubble">' + esc(greet()) + '</div><div class="m">' + mascot(S.xp ? 'happy' : 'normal') + '</div></div></div>' +
      '<div class="cont box" style="--c:var(--lv-' + cont.lv + ')"><div class="num">' + (lessonsOf(cont.lv).indexOf(cont) + 1) + '</div><div style="min-width:0"><div class="meta">' + esc(LV[cont.lv].name) + ' · ' + esc(LV[cont.lv].badge) + (cp.n ? ' · 진행 중' : ' · 다음 레슨') + '</div><h3>' + esc(cont.title) + '</h3><div class="bar"><i style="width:' + Math.round(cp.pct * 100) + '%"></i></div></div><a class="btn mint" href="#learn-' + cont.id + '">' + (cp.n ? '계속하기' : '시작하기') + ic('next') + '</a></div>' +
      '<div class="stats"><div class="box" style="--c:var(--sun)"><span class="ic">' + ic('star') + '</span><div><b>' + S.xp + '</b><span>XP · ' + esc(rank(S.xp)) + '</span></div></div><div class="box" style="--c:var(--tang)"><span class="ic">' + ic('flame') + '</span><div><b>' + streak() + '일</b><span>연속 학습</span></div></div><div class="box" style="--c:var(--sky)"><span class="ic">' + ic('check') + '</span><div><b>' + doneCnt + '/' + COURSE.length + '</b><span>완료한 레슨</span></div></div></div>' +
      '<div id="ggAcct" class="gg-acct-home" hidden></div>' +
      '<div class="sec-t">자격증 계단</div><div class="stages">' + stages + '</div>' +
      '<details class="info"><summary>' + ic('bulb').replace('<svg', '<svg width="20" height="20"') + '시험 정보 한눈에 보기</summary><ul>' +
      '<li><b>OCA</b>: SQL 기초(1Z0-071)와 DBA 기초(1Z0-182 · 60문항 · 120분 · 합격 65%)</li>' +
      '<li><b>OCP</b>: 1Z0-183 (65문항 · 120분 · 합격 60%). 19c 경로(1Z0-082 → 1Z0-083)도 있어요.</li>' +
      '<li><b>OCM</b>: OCP + 고급 과정 2개 수강 후 2일간의 현장 실기(4모듈 × 3시간)</li>' +
      '<li>일본에서는 같은 시험을 일본어(-JPN)로 볼 수 있어요. 응시 전 Oracle University 공식 페이지에서 최신 정보를 꼭 확인하세요.</li></ul></details>' +
      '<div class="sec-t">이렇게 공부해요</div><div class="tips">' +
      [['bulb', 'var(--sun)', '짧은 이론', '엑셀 비유부터. 밑줄 친 용어는 누르면 설명이 떠요.'], ['term', 'var(--sky)', '직접 실행', '브라우저 안의 SQL 엔진에서 바로 실행. Ctrl+Enter!'], ['star', 'var(--pink)', '퀴즈 & 케이스', '객관식, 쿼리 작성, 순서 맞추기, 명령어 쓰기.'], ['exam', 'var(--mint)', '모의고사', '타이머 모의고사로 약한 레슨을 찾아 복습해요.']].map(function (t) { return '<div class="tip box" style="--c:' + t[1] + '"><span class="t-ic">' + ic(t[0]) + '</span><b>' + t[2] + '</b><p>' + t[3] + '</p></div>'; }).join('') + '</div>' +
      '<p class="foot">연습 엔진은 브라우저용 SQLite 위에 Oracle 함수와 문법을 흉내 낸 것이라 실제 Oracle과 다른 부분이 있어요(레슨에 표시). 실제 Oracle 연습은 무료 Oracle Database 23ai Free나 Oracle Live SQL을 함께 쓰세요. 진도는 이 브라우저에만 저장돼요.</p>' +
      '</div></section>';
    // ぐるぐる 계정 상태 한 줄 (/shared/gg.js · gg.css)
    if (unAcct) unAcct();
    unAcct = window.GG ? window.GG.mountAccount($('#ggAcct'), { lang: 'ko' }) : null;
  }
  var unAcct = null;

  /* ---------- 지도 ---------- */
  function mapLeft() {
    return '<div class="box rail-box"><h4>' + ic('map').replace('<svg', '<svg width="18" height="18"') + '단계 바로가기</h4><div class="mlv">' + LEVELS.map(function (l) {
      var p = Math.round(levelProgress(l.id) * 100);
      return '<a href="#map-' + l.id + '" style="--c:var(--lv-' + l.id + ')"><span class="mi">' + ic(LV_IC[l.id]) + '</span><span class="mt"><b>' + esc(l.name) + '</b><span>' + esc(l.badge) + ' · ' + p + '%</span><span class="bar"><i style="width:' + p + '%"></i></span></span></a>';
    }).join('') + '</div></div>';
  }
  function mapRight(cur) {
    var p = lessonProgress(cur), done = COURSE.filter(function (c) { return lessonProgress(c).done; }).length;
    return '<div class="box rail-box nextbox" style="--c:var(--lv-' + cur.lv + ')"><span class="tm">' + mascot('happy') + '</span><span class="sub">다음 차례</span><b>' + esc(cur.title) + '</b><span class="sub">' + esc(LV[cur.lv].name) + ' · ' + esc(cur.sub) + '</span><div class="bar"><i style="width:' + Math.round(p.pct * 100) + '%"></i></div><a class="btn pri" href="#learn-' + cur.id + '">' + (p.n ? '계속하기' : '시작하기') + '</a></div>' +
      '<div class="box rail-box"><h4>' + ic('star').replace('<svg', '<svg width="18" height="18"') + '내 기록</h4><div class="mini-stats"><div><b>' + S.xp + '</b><span>XP</span></div><div><b>' + streak() + '</b><span>연속 일</span></div><div><b>' + done + '</b><span>완료 레슨</span></div></div><p class="sub" style="margin:10px 0 0">등급: ' + esc(rank(S.xp)) + '</p></div>' +
      '<div class="box rail-box"><h4>' + ic('exam').replace('<svg', '<svg width="18" height="18"') + '실력 점검</h4><p class="sub" style="margin:0 0 10px">단계 하나를 끝냈다면 모의고사로 확인해 봐요.</p><a class="btn sm" href="#exam">모의고사 보기</a></div>';
  }
  function renderMap(focus) {
    var cur = nextLesson();
    app.innerHTML = '<section class="view"><div class="tri map-tri"><aside class="rail">' + mapLeft() + '</aside><div class="narrow"><div class="page-h"><div><h1>학습 지도</h1><p>아무 레슨이나 눌러서 시작할 수 있어요. 노란 동그라미가 다음 차례!</p></div></div>' +
      '<div class="lv-jump">' + LEVELS.map(function (l) { return '<a class="chip" style="--c:var(--lv-' + l.id + ')" href="#map-' + l.id + '">' + esc(l.name) + '</a>'; }).join('') + '</div>' +
      LEVELS.map(function (l) {
        var ls = lessonsOf(l.id), p = Math.round(levelProgress(l.id) * 100);
        return '<section class="lv-sec" id="lv-' + l.id + '" style="--c:var(--lv-' + l.id + ')"><div class="lv-banner box"><span class="lb-ic">' + ic(LV_IC[l.id]) + '</span><div><h2>' + esc(l.name) + '</h2><p>' + esc(l.badge) + ' · ' + esc(l.exam) + '</p></div><div class="pct">' + p + '%<small>' + ls.filter(function (c) { return lessonProgress(c).done; }).length + '/' + ls.length + ' 레슨</small></div></div>' +
          '<div class="path">' + ls.map(function (c, i) {
            var pr = lessonProgress(c), isCur = c === cur && !pr.done, C = 2 * Math.PI * 40;
            var ring = !pr.done && pr.pct > 0 ? '<svg class="ring" viewBox="0 0 88 88"><circle cx="44" cy="44" r="40" stroke="var(--soft)"/><circle cx="44" cy="44" r="40" stroke="var(--c)" stroke-dasharray="' + (pr.pct * C).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg>' : '';
            return '<a class="node' + (pr.done ? ' done' : '') + (isCur ? ' cur' : '') + '" href="#learn-' + c.id + '"><span class="nd">' + ring + (pr.done ? ic('check').replace('<svg', '<svg class="chk"') : (i + 1)) + '</span><span class="nt"><b>' + esc(c.title) + (isCur ? '<span class="here">여기!</span>' : '') + '</b><span>' + esc(c.sub) + '</span></span></a>';
          }).join('') + '</div></section>';
      }).join('') + '</div><aside class="rail">' + mapRight(cur) + '</aside></div></section>';
    if (focus && $('#lv-' + focus)) setTimeout(function () { $('#lv-' + focus).scrollIntoView({ block: 'start' }); }, 30);
  }

  /* ---------- 레슨 ---------- */
  var schemaTab = 'main';
  function schemaHTML(inline) {
    var list = SCHEMA_INFO[schemaTab];
    return (inline ? '<h4>' + ic('table').replace('<svg', '<svg width="18" height="18"') + '테이블 구조</h4>' : '<div class="sheet-h"><h3>테이블 구조</h3><button class="btn sm ghost x" data-close aria-label="닫기">' + ic('x').replace('<svg', '<svg width="18" height="18"') + '</button></div>') +
      '<div class="sch-tabs"><button data-sch="main" class="' + (schemaTab === 'main' ? 'on' : '') + '">SCOTT 예제</button><button data-sch="dict" class="' + (schemaTab === 'dict' ? 'on' : '') + '">딕셔너리 뷰</button></div>' +
      (schemaTab === 'main' ? '<p class="sch-note">Oracle 교재의 전통 예제예요. 사원 14명, 부서 4개(40번은 사원 없음), 급여 등급 5단계.</p>' : '<p class="sch-note">DBA 실습용으로 흉내 낸 V$ / DBA_ 뷰예요. 실제 뷰의 일부 열만 있고, GROUP# 같은 열은 group_no로 바꿨어요.</p>') +
      list.map(function (t, i) {
        return '<details class="sch-t"' + (schemaTab === 'main' || i < 2 ? ' open' : '') + '><summary>' + esc(t.t) + '<span>' + esc(t.d) + '</span></summary><ul>' +
          t.cols.map(function (c) { var k = c[2] || ''; return '<li>' + (k === 'PK' ? '<span class="kb pk">PK</span>' : k ? '<span class="kb fk">' + esc(k.replace('FK', 'FK ')) + '</span>' : '') + esc(c[0]) + (c[1] ? '<span class="ty">' + esc(c[1]) + '</span>' : '') + '</li>'; }).join('') + '</ul></details>';
      }).join('');
  }
  function openSheet() { var d = $('#sheet'); if (!d) return; d.innerHTML = schemaHTML(); d.classList.add('open'); if (!$('.scrim')) { var s = document.createElement('div'); s.className = 'scrim'; document.body.appendChild(s); } }
  function closeSheet() { var d = $('#sheet'); if (d) d.classList.remove('open'); var s = $('.scrim'); if (s) s.remove(); }
  var STEP_NAME = { th: '읽어 보기', terms: '용어 카드', ex: '직접 실행', mc: '객관식 퀴즈', sql: '쿼리 작성', order: '순서 맞추기', fill: '명령어 쓰기' };
  var STEP_C = { th: 'var(--sky)', terms: 'var(--grape)', ex: 'var(--mint)', mc: 'var(--pink)', sql: 'var(--sun)', order: 'var(--tang)', fill: 'var(--tang)' };
  function leftRail(l, pos) {
    var ls = lessonsOf(l.lv);
    return '<div class="box rail-box"><h4>' + ic('flag').replace('<svg', '<svg width="18" height="18"') + '이 레슨의 단계</h4><ol class="stepnav">' + l.steps.map(function (s, i) {
      var k = stepKey(l, i), done = isQuiz(s) ? S.done[k] : S.seen[k];
      return '<li><button type="button" data-step="' + i + '" class="' + (i === pos ? 'cur ' : '') + (done ? 'done' : '') + '"><span class="sn">' + (done ? ic('check').replace('<svg', '<svg width="14" height="14"') : (i + 1)) + '</span><span class="lbl">' + STEP_NAME[s.t] + '<small>' + esc(String(s.h || s.q || (s.t === 'terms' ? s.k.slice(0, 3).map(function (k) { return GLOSS[k] ? GLOSS[k][0] : k; }).join(' · ') : '')).replace(/<[^>]+>/g, '').replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, '$1').slice(0, 40)) + '</small></span>' + (isQuiz(s) ? '<span class="ty">퀴즈</span>' : '') + '</button></li>';
    }).join('') + '</ol></div>' +
      '<div class="box rail-box"><h4>' + ic(LV_IC[l.lv]).replace('<svg', '<svg width="18" height="18"') + esc(LV[l.lv].name) + ' 레슨</h4><div class="lnav">' + ls.map(function (c) {
        var p = lessonProgress(c); return '<a href="#learn-' + c.id + '" class="' + (c === l ? 'on ' : '') + (p.done ? 'done' : '') + '"><span class="dotx"></span><span>' + esc(c.title) + '</span></a>';
      }).join('') + '</div></div>';
  }
  function rightRail(l, usesSQL) {
    var keys = {};
    l.steps.forEach(function (s) { if (s.t === 'terms') s.k.forEach(function (k) { keys[k] = 1; }); (JSON.stringify(s).match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g) || []).forEach(function (m) { var mm = m.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/); keys[mm[2] || mm[1]] = 1; }); });
    var tk = Object.keys(keys).filter(function (k) { return GLOSS[k]; });
    var h = '';
    if (usesSQL) h += '<div class="box rail-box sch-host">' + schemaHTML(true) + '</div>';
    if (tk.length) h += '<div class="box rail-box"><h4>' + ic('book').replace('<svg', '<svg width="18" height="18"') + '이 레슨 용어</h4><div class="term-chips">' + tk.map(function (k) { return '<span class="t tchip" tabindex="0" role="button" data-t="' + esc(k) + '">' + esc(GLOSS[k][0]) + '</span>'; }).join('') + '</div><p class="sub" style="margin:10px 0 0">눌러서 뜻을 확인해요.</p></div>';
    if (!usesSQL) h += '<div class="box rail-box tipbox"><span class="tm">' + mascot('normal') + '</span><div><b>디비의 공부 팁</b><p>읽고 끝내지 말고, 퀴즈에서 틀린 건 해설을 소리 내어 읽어 보세요. 설명할 수 있으면 아는 거예요!</p></div></div>';
    return h;
  }
  function renderLesson(l) {
    S.last = l.id; save();
    var pos = Math.min(S.pos[l.id] || 0, l.steps.length - 1);
    var usesSQL = l.steps.some(function (s) { return s.t === 'sql' || s.t === 'ex'; });
    schemaTab = l.steps.some(function (s) { return /v\$|dba_/.test(s.sol || s.start || ''); }) ? 'dict' : 'main';
    app.innerHTML = '<section class="view"><div class="tri" style="--c:var(--lv-' + l.lv + ')"><aside class="rail" id="lrail" aria-label="레슨 단계"></aside><div class="lesson">' +
      '<div class="l-top"><a class="btn sm" href="#map" aria-label="지도로">' + ic('back').replace('<svg', '<svg width="18" height="18"') + '<span>지도</span></a><div class="bar" aria-hidden="true"><i id="lbar"></i></div><span class="cnt" id="lcnt"></span></div>' +
      '<div class="l-title"><div class="crumbs"><span class="chip">' + esc(LV[l.lv].badge) + '</span><span class="sub">' + esc(LV[l.lv].name) + ' · 레슨 ' + (lessonsOf(l.lv).indexOf(l) + 1) + '/' + lessonsOf(l.lv).length + '</span></div><h1>' + esc(l.title) + '</h1><p>' + esc(l.sub) + '</p></div>' +
      '<div id="stepHost"></div></div><aside class="rail" id="rrail" aria-label="참고 자료">' + rightRail(l, usesSQL) + '</aside></div></section>' +
      '<div class="actbar"><div class="in"><button class="btn" id="prevBtn">' + ic('back').replace('<svg', '<svg width="18" height="18"') + '이전</button><span class="mid" id="midTxt"></span><button class="btn pri" id="nextBtn"></button></div></div>' +
      (usesSQL ? '<button class="fab desk-hide" data-sheet>' + ic('table') + '<span>테이블</span></button>' : '') +
      '<aside class="sheet" id="sheet" aria-label="테이블 구조"></aside>';
    function paint() {
      var n = 0; l.steps.forEach(function (s, i) { var k = stepKey(l, i); if (isQuiz(s) ? S.done[k] : S.seen[k]) n++; });
      $('#lbar').style.width = Math.round(n / l.steps.length * 100) + '%';
      $('#lcnt').textContent = (pos + 1) + ' / ' + l.steps.length;
      $('#midTxt').textContent = STEP_NAME[l.steps[pos].t];
      $('#prevBtn').disabled = pos === 0 && l.idx === 0;
      $('#nextBtn').innerHTML = (pos === l.steps.length - 1 ? '레슨 완료' : '다음') + ic('next').replace('<svg', '<svg width="18" height="18"');
      $('#lrail').innerHTML = leftRail(l, pos);
    }
    function show(i) {
      pos = i; S.pos[l.id] = i; save();
      var s = l.steps[i];
      if (!isQuiz(s)) { S.seen[stepKey(l, i)] = 1; save(); markToday(); }
      renderStep(l, i, $('#stepHost'), paint);
      paint();
    }
    $('#lrail').addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) { show(+b.getAttribute('data-step')); scrollTop(); } });
    $('#prevBtn').onclick = function () { if (pos > 0) { show(pos - 1); scrollTop(); } else if (l.idx > 0) { var p = COURSE[l.idx - 1]; S.pos[p.id] = p.steps.length - 1; location.hash = 'learn-' + p.id; } };
    $('#nextBtn').onclick = function () { if (pos < l.steps.length - 1) { show(pos + 1); scrollTop(); } else renderDone(l); };
    show(pos);
  }
  function scrollTop() { var t = $('.l-title'); if (t) window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - 140), behavior: 'smooth' }); }
  function renderDone(l) {
    var p = lessonProgress(l), nx = COURSE[l.idx + 1], earned = 0;
    l.steps.forEach(function (s, i) { if (S.done[stepKey(l, i)] === 'ok') earned++; });
    var quizzes = l.steps.filter(isQuiz).length;
    app.innerHTML = '<section class="view"><div class="lesson" style="--c:var(--lv-' + l.lv + ')"><div class="card done-card"><div class="m">' + mascot(p.done ? 'happy' : 'normal') + '</div><h2>' + (p.done ? '레슨 완료!' : '거의 다 왔어요!') + '</h2><p>' + esc(l.title) + (p.done ? '을(를) 끝냈어요. 한 계단 올라갔어요!' : ' — 아직 안 푼 퀴즈가 있어요. 돌아가서 마저 풀면 완료돼요.') + '</p>' +
      '<div class="xpbig">퀴즈 ' + earned + '/' + quizzes + ' 직접 해결 · 총 ' + S.xp + ' XP</div>' +
      '<div class="row">' + (nx ? '<a class="btn lg pri" href="#learn-' + nx.id + '">다음: ' + esc(nx.title) + '</a>' : '<a class="btn lg pri" href="#exam">모의고사 보러 가기</a>') + '<a class="btn lg" href="#map">지도</a>' + (p.done ? '' : '<button class="btn lg sun" id="backL">퀴즈 마저 풀기</button>') + '</div></div></div></section>';
    if (p.done) confetti();
    var b = $('#backL'); if (b) b.onclick = function () { var i = l.steps.findIndex(function (s, j) { return isQuiz(s) ? !S.done[stepKey(l, j)] : !S.seen[stepKey(l, j)]; }); S.pos[l.id] = Math.max(0, i); renderLesson(l); };
    window.scrollTo(0, 0);
  }

  function renderStep(l, i, host, onChange) {
    var s = l.steps[i], k = stepKey(l, i);
    var tag = STEP_NAME[s.t] + (s.t === 'mc' && Array.isArray(s.a) ? ' · 복수 정답' : '');
    var head = '<div class="card-tag"><span class="chip" style="--c:' + STEP_C[s.t] + '">' + tag + '</span>' + (isQuiz(s) && S.done[k] ? '<span class="chip soft">' + ic('check') + (S.done[k] === 'ok' ? '해결함' : '정답 봄') + '</span>' : '') + '</div>';
    var card = document.createElement('div'); card.className = 'card prose';
    host.innerHTML = ''; host.appendChild(card);
    if (s.t === 'th') {
      card.innerHTML = head + '<h2>' + esc(s.h) + '</h2>' + richText(s.b);
      var erd = $('#erd-scott', card); if (erd) erd.innerHTML = erdSVG();
    } else if (s.t === 'terms') {
      card.innerHTML = head + '<h2>이 레슨의 용어</h2><p class="sub">시험은 영어 용어로 나오니 영문도 같이 눈에 익혀 두세요.</p><div class="terms">' + s.k.map(function (key) { var g = GLOSS[key]; if (!g) return ''; return '<div class="term"><span class="en">' + esc(g[1]) + '</span><b>' + esc(g[0]) + '</b><p>' + esc(g[2]) + '</p></div>'; }).join('') + '</div>';
    } else if (s.t === 'ex') {
      card.innerHTML = head + '<h2>' + esc(s.h) + '</h2>' + richText(s.b) + '<div class="edh"></div>';
      var ed = makeEditor($('.edh', card), { value: s.sql, label: '예제 · 고쳐서 실행해 봐요', buttons: '<button class="btn sm" data-act="reset" type="button">원래대로</button>', onRun: run, onAct: function (a) { if (a === 'reset') { ed.set(s.sql); ed.res.innerHTML = ''; } } });
      function run() { withEngine(ed.res, function () { var db = freshDB(); try { ed.res.innerHTML = notesHTML(ed.get()) + resultsHTML(runAll(db, ed.get())); } catch (e) { ed.res.innerHTML = notesHTML(ed.get()) + (e && e.partial && e.partial.length ? resultsHTML(e.partial) : '') + '<div class="err">' + friendly(e) + '</div>'; } finally { db.close(); } }); }
    } else if (s.t === 'mc') renderMC(card, head, s, k, onChange);
    else if (s.t === 'sql') renderSQLQ(card, head, s, k, onChange);
    else if (s.t === 'order') renderOrder(card, head, s, k, onChange);
    else if (s.t === 'fill') renderFill(card, head, s, k, onChange);
    wrapTables(card);
  }

  function hintsUI(card, hints) {
    var shown = 0, btn = $('[data-hint]', card);
    if (!btn) return { count: function () { return 0; } };
    if (!hints || !hints.length) { btn.remove(); return { count: function () { return 0; } }; }
    btn.innerHTML = ic('bulb').replace('<svg', '<svg width="18" height="18"') + '힌트';
    btn.onclick = function () {
      if (shown >= hints.length) return;
      var d = document.createElement('div'); d.className = 'hintbox'; d.innerHTML = '<b>힌트 ' + (shown + 1) + '</b> · ' + richText(esc(hints[shown]).replace(/&lt;(\/?)code&gt;/g, '<$1code>'));
      $('.hints', card).appendChild(d); shown++;
      if (shown >= hints.length) { btn.disabled = true; btn.lastChild.textContent = '힌트 끝'; } else btn.lastChild.textContent = '힌트 하나 더';
    };
    return { count: function () { return shown; } };
  }
  var ABC = 'ABCDE';
  function renderMC(card, head, s, k, onChange) {
    var multi = Array.isArray(s.a), answers = multi ? s.a : [s.a], sel = [], tries = 0, finished = false;
    card.innerHTML = head + '<div class="q">' + richText(s.q) + '</div><div class="opts">' + s.o.map(function (o, i) { return '<button class="opt' + (multi ? ' multi' : '') + '" data-i="' + i + '" type="button"><span class="ok-mark">' + ABC[i] + '</span><span>' + o + '</span></button>'; }).join('') + '</div>' +
      '<div class="q-actions">' + (multi ? '<button class="btn mint" data-confirm type="button" disabled>정답 확인</button>' : '') + '<button class="btn sm" data-hint type="button"></button><span class="sp"></span><button class="btn sm ghost" data-reveal type="button">정답 보기</button></div><div class="hints"></div><div class="fbh"></div>';
    var H = hintsUI(card, s.hint ? [s.hint] : []);
    function lock(correct, silentTitle) {
      finished = true;
      $$('.opt', card).forEach(function (b) { var i = +b.getAttribute('data-i'); b.disabled = true; b.classList.remove('sel'); if (answers.indexOf(i) >= 0) b.classList.add('right'); });
      ['[data-confirm]', '[data-reveal]', '[data-hint]'].forEach(function (q) { var b = $(q, card); if (b) b.remove(); });
      var ans = answers.map(function (i) { return ABC[i]; }).join(', ');
      $('.fbh', card).innerHTML = silentTitle ? fbHTML('info', silentTitle, richText(s.why || '')) : fbHTML(correct ? 'ok' : 'info', correct ? (tries === 1 ? '정답! 한 번에 맞혔어요' : '정답!') : '정답은 ' + ans, richText(s.why || ''));
    }
    function check() {
      tries++;
      var ok = sel.length === answers.length && sel.every(function (i) { return answers.indexOf(i) >= 0; });
      if (ok) { award(k, tries === 1 && !H.count() ? 10 : 5); lock(true); onChange(); }
      else {
        $$('.opt', card).forEach(function (b) { var i = +b.getAttribute('data-i'); if (sel.indexOf(i) >= 0) { b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 900); } });
        $('.fbh', card).innerHTML = fbHTML('no', '앗, 아니에요! 다시 골라 봐요', (multi ? '정답은 ' + answers.length + '개예요. ' : '') + (s.hint && !H.count() ? '막히면 힌트를 눌러 보세요.' : ''));
        sel = []; $$('.opt', card).forEach(function (b) { b.classList.remove('sel'); }); var c = $('[data-confirm]', card); if (c) c.disabled = true;
      }
    }
    if (S.done[k]) { lock(true, '정답: ' + answers.map(function (i) { return ABC[i]; }).join(', ')); return; }
    $('.opts', card).addEventListener('click', function (e) {
      var b = e.target.closest('.opt'); if (!b || finished) return; var i = +b.getAttribute('data-i');
      if (multi) { var p = sel.indexOf(i); if (p >= 0) sel.splice(p, 1); else sel.push(i); b.classList.toggle('sel'); $('[data-confirm]', card).disabled = sel.length !== answers.length; }
      else { sel = [i]; check(); }
    });
    var cf = $('[data-confirm]', card); if (cf) cf.onclick = check;
    $('[data-reveal]', card).onclick = function () { award(k, 0); lock(false); onChange(); };
  }

  function renderSQLQ(card, head, s, k, onChange) {
    var draftKey = 'draft:' + k, tries = 0;
    var start = (S[draftKey] != null ? S[draftKey] : s.start) || '-- 여기에 SQL을 작성하세요 (Ctrl+Enter로 실행)\n';
    card.innerHTML = head + '<div class="q">' + richText(s.q) + '</div><div class="edh"></div><div class="q-actions"><button class="btn sm" data-hint type="button"></button><span class="sp"></span><button class="btn sm ghost" data-reveal type="button">정답 보기</button></div><div class="hints"></div><div class="fbh"></div>';
    var ed = makeEditor($('.edh', card), { value: start, label: s.check ? '작성 → 채점 (DB 변경 문제)' : '작성 → 채점', buttons: '<button class="btn sm mint" data-act="grade" type="button">' + ic('check').replace('<svg', '<svg width="16" height="16"') + '채점</button>', onRun: run,
      onInput: function (v) { S[draftKey] = v; save(); }, onAct: function (a) { if (a === 'grade') grade(); } });
    var hints = hintsUI(card, s.hints);
    function run() {
      withEngine(ed.res, function () {
        var db = freshDB(s.setup);
        try { ed.res.innerHTML = notesHTML(ed.get()) + resultsHTML(runAll(db, ed.get())); } catch (e) { ed.res.innerHTML = notesHTML(ed.get()) + (e && e.partial && e.partial.length ? resultsHTML(e.partial) : '') + '<div class="err">' + friendly(e) + '</div>'; } finally { db.close(); }
        ed.res.insertAdjacentHTML('afterbegin', '<div class="note">실행만 했어요. 맞았는지 보려면 <b>채점</b>을 눌러요.</div>');
      });
    }
    function grade() {
      withEngine(ed.res, function () {
        tries++;
        var r = gradeSQL(s, ed.get()), fb = $('.fbh', card);
        if (r.err) { ed.res.innerHTML = notesHTML(ed.get()) + (r.err.partial && r.err.partial.length ? resultsHTML(r.err.partial) : '') + '<div class="err">' + friendly(r.err) + '</div>'; fb.innerHTML = fbHTML('no', '실행 중 오류가 났어요', '오류 메시지를 읽고 고쳐 보세요. 오류 읽는 연습도 시험 준비예요!'); return; }
        var html = notesHTML(ed.get()) + (r.list ? resultsHTML(r.list) : '');
        if (s.check && r.uOut) html += setHTML(r.uOut, '채점용 확인 결과');
        ed.res.innerHTML = html;
        if (r.ok) {
          award(k, tries === 1 && !hints.count() ? 15 : 8);
          fb.innerHTML = fbHTML('ok', '정답이에요!', (s.why ? richText(s.why) : '결과가 기대값과 정확히 같아요.') + '<div class="sub" style="margin-top:6px">모범 답안: <code>' + esc(s.sol) + '</code></div>');
          onChange();
        } else {
          fb.innerHTML = fbHTML('no', '아깝다! 조금만 더', esc(r.msg || '결과가 달라요.') + (r.eOut && r.eOut.values.length <= 20 ? '<details style="margin-top:8px"><summary style="cursor:pointer;font-family:var(--f-disp)">기대 결과 살짝 보기</summary>' + setHTML(r.eOut, '기대 결과') + '</details>' : ''));
        }
      });
    }
    $('[data-reveal]', card).onclick = function () {
      award(k, 0); ed.set(s.sol.replace(/ (FROM|WHERE|GROUP BY|HAVING|ORDER BY|LEFT JOIN|JOIN|UNION|INTERSECT|MINUS|FETCH) /g, '\n$1 '));
      S[draftKey] = ed.get(); save();
      $('.fbh', card).innerHTML = fbHTML('info', '모범 답안을 넣어 두었어요', '실행해서 결과를 보고, 한 줄씩 바꿔 보며 왜 이렇게 쓰는지 살펴봐요.' + (s.why ? '<div style="margin-top:6px">' + richText(s.why) + '</div>' : ''));
      onChange();
    };
    if (S.done[k]) $('.fbh', card).innerHTML = fbHTML('info', S.done[k] === 'ok' ? '이미 해결한 문제예요' : '정답을 봤던 문제예요', '다시 풀어 봐도 좋아요. 모범 답안: <code>' + esc(s.sol) + '</code>');
  }

  function renderOrder(card, head, s, k, onChange) {
    var pool = shuffle(s.items.map(function (t, i) { return { t: t, i: i }; }));
    if (pool.every(function (p, j) { return p.i === j; }) && pool.length > 1) pool.reverse();
    var ans = [], tries = 0;
    card.innerHTML = head + '<div class="q">' + richText(s.q) + '</div><div class="ord-ans"></div><div class="ord-pool"></div><div class="q-actions"><button class="btn mint" data-confirm type="button" disabled>순서 확인</button><button class="btn sm" data-clear type="button">다시 쌓기</button><span class="sp"></span><button class="btn sm ghost" data-reveal type="button">정답 보기</button></div><div class="fbh"></div>';
    function paint(result) {
      $('.ord-ans', card).innerHTML = ans.map(function (p, j) { var cls = result ? (p.i === j ? ' right' : ' wrong') : ''; return '<button class="ord-item' + cls + '" data-a="' + j + '" type="button"' + (result === 'lock' ? ' disabled' : '') + '><span class="n">' + (j + 1) + '</span><span>' + esc(p.t) + '</span></button>'; }).join('');
      var pl = $('.ord-pool', card); if (pl) pl.innerHTML = pool.filter(function (p) { return ans.indexOf(p) < 0; }).map(function (p) { return '<button class="ord-item" data-p="' + p.i + '" type="button"><span class="n">+</span><span>' + esc(p.t) + '</span></button>'; }).join('');
      var c = $('[data-confirm]', card); if (c) c.disabled = ans.length !== s.items.length;
    }
    paint();
    card.addEventListener('click', function (e) {
      var p = e.target.closest('[data-p]'), a = e.target.closest('[data-a]');
      if (p) { ans.push(pool.filter(function (x) { return x.i === +p.getAttribute('data-p'); })[0]); paint(); }
      else if (a && !a.disabled) { ans.splice(+a.getAttribute('data-a'), 1); paint(); }
    });
    $('[data-clear]', card).onclick = function () { ans = []; paint(); $('.fbh', card).innerHTML = ''; };
    function finish(ok) {
      ans = s.items.map(function (t, i) { return { t: t, i: i }; });
      var pl = $('.ord-pool', card); if (pl) pl.remove();
      paint('lock');
      ['[data-confirm]', '[data-clear]', '[data-reveal]'].forEach(function (q) { var b = $(q, card); if (b) b.remove(); });
      $('.fbh', card).innerHTML = fbHTML(ok ? 'ok' : 'info', ok ? '완벽한 순서!' : '정답 순서는 이래요', richText(s.why || ''));
    }
    $('[data-confirm]', card).onclick = function () {
      tries++;
      if (ans.every(function (p, j) { return p.i === j; })) { award(k, tries === 1 ? 12 : 6); finish(true); onChange(); }
      else { paint(true); var right = ans.filter(function (p, j) { return p.i === j; }).length; $('.fbh', card).innerHTML = fbHTML('no', right + ' / ' + s.items.length + '개 자리가 맞아요', '빨간 카드를 눌러서 빼고 다시 쌓아 보세요.'); }
    };
    $('[data-reveal]', card).onclick = function () { award(k, 0); finish(false); onChange(); };
    if (S.done[k]) finish(S.done[k] === 'ok');
  }

  function renderFill(card, head, s, k, onChange) {
    var tries = 0;
    card.innerHTML = head + '<div class="q">' + richText(s.q) + '</div><input class="fill-in" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="' + esc(s.placeholder || '') + '" aria-label="명령어 입력" id="fill-' + k.replace(/\W/g, '') + '"><div class="q-actions"><button class="btn mint" data-confirm type="button">확인</button><button class="btn sm" data-hint type="button"></button><span class="sp"></span><button class="btn sm ghost" data-reveal type="button">정답 보기</button></div><div class="hints"></div><div class="fbh"></div>';
    var H = hintsUI(card, s.hint ? [s.hint] : []), inp = $('.fill-in', card);
    function check() {
      if (!inp.value.trim()) return; tries++;
      if (gradeFill(s, inp.value)) { award(k, tries === 1 && !H.count() ? 12 : 6); $('.fbh', card).innerHTML = fbHTML('ok', '정답!', richText(esc(s.why || ''))); onChange(); }
      else $('.fbh', card).innerHTML = fbHTML('no', '조금 달라요', '키워드 순서, 철자, 따옴표를 확인해 보세요. 대소문자와 띄어쓰기 개수는 상관없어요.');
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    $('[data-confirm]', card).onclick = check;
    $('[data-reveal]', card).onclick = function () { award(k, 0); $('.fbh', card).innerHTML = fbHTML('info', '모범 답안', richText(esc(s.why || ''))); onChange(); };
    if (S.done[k]) $('.fbh', card).innerHTML = fbHTML('info', S.done[k] === 'ok' ? '이미 해결한 문제예요' : '정답을 봤던 문제예요', esc(s.why || ''));
  }

  /* ---------- 전역 이벤트 · 팝오버 ---------- */
  var pop = null;
  function hidePop() { if (pop) { pop.remove(); pop = null; } }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.t');
    if (t) { e.preventDefault(); showPop(t); return; }
    if (pop && !e.target.closest('.pop')) hidePop();
    var sb = e.target.closest('[data-sch]'); if (sb) { schemaTab = sb.getAttribute('data-sch'); var sh = $('#sheet'); if (sh && sh.classList.contains('open')) sh.innerHTML = schemaHTML(); $$('.sch-host').forEach(function (n) { n.innerHTML = schemaHTML(true); }); return; }
    if (e.target.closest('[data-sheet]')) { openSheet(); return; }
    if (e.target.closest('[data-close]') || e.target.classList.contains('scrim')) closeSheet();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { hidePop(); closeSheet(); } if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('t')) showPop(e.target); });
  function showPop(t) {
    hidePop(); var g = GLOSS[t.getAttribute('data-t')]; if (!g) return;
    pop = document.createElement('div'); pop.className = 'pop'; pop.setAttribute('role', 'dialog');
    pop.innerHTML = '<span class="en">' + esc(g[1]) + '</span><b>' + esc(g[0]) + '</b><div>' + esc(g[2]) + '</div>';
    document.body.appendChild(pop);
    var r = t.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var x = Math.min(Math.max(16, r.left), window.innerWidth - pw - 16), y = r.bottom + 10;
    if (y + ph > window.innerHeight - 90) y = Math.max(16, r.top - ph - 10);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  window.addEventListener('scroll', hidePop, { passive: true });

  /* ---------- 용어 사전 ---------- */
  var gFilter = '전체', gQuery = '';
  function renderGlossary() {
    var cats = ['전체', '기초', 'SQL', '설계', 'DBA', 'OCP', 'OCM'], CC = { '기초': 'var(--mint)', 'SQL': 'var(--sky)', '설계': 'var(--tang)', 'DBA': 'var(--pink)', 'OCP': 'var(--grape)', 'OCM': 'var(--sun)' };
    app.innerHTML = '<section class="view"><div class="wrap"><div class="page-h"><div><h1>용어 사전</h1><p>' + Object.keys(GLOSS).length + '개 용어. 영어로 시험에 나오니 영문도 같이!</p></div></div>' +
      '<div class="g-tools"><label class="search">' + ic('search') + '<input id="gq" type="search" placeholder="외래키, redo, PDB …" value="' + esc(gQuery) + '" aria-label="용어 검색"></label><div class="filters">' + cats.map(function (c) { return '<button class="chipbtn' + (c === gFilter ? ' on' : '') + '" data-gc="' + c + '">' + c + '</button>'; }).join('') + '</div></div><div class="g-grid" id="gg"></div></div></section>';
    function paint() {
      var q = gQuery.trim().toLowerCase();
      var items = Object.keys(GLOSS).filter(function (key) { var g = GLOSS[key]; return (gFilter === '전체' || g[3] === gFilter) && (!q || (key + g.join(' ')).toLowerCase().indexOf(q) >= 0); });
      $('#gg').innerHTML = items.length ? items.map(function (key) { var g = GLOSS[key]; return '<div class="g-card"><div class="g-top"><b>' + esc(g[0]) + '</b><span class="chip" style="--c:' + CC[g[3]] + '">' + esc(g[3]) + '</span></div><span class="en">' + esc(g[1]) + '</span><p>' + esc(g[2]) + '</p></div>'; }).join('') : '<div class="g-empty">찾는 용어가 없어요 (｡•́︿•̀｡)</div>';
    }
    paint();
    $('#gq').addEventListener('input', function (e) { gQuery = e.target.value; paint(); });
    $$('[data-gc]').forEach(function (b) { b.onclick = function () { gFilter = b.getAttribute('data-gc'); $$('[data-gc]').forEach(function (x) { x.classList.toggle('on', x === b); }); paint(); }; });
  }

  /* ---------- 연습장 ---------- */
  var playDB = null, playSQL = "-- 자유 연습장: 바꾼 데이터는 'DB 초기화' 전까지 유지돼요\nSELECT d.dname, COUNT(e.empno) AS cnt, ROUND(AVG(e.sal)) AS avg_sal\nFROM dept d LEFT JOIN emp e ON e.deptno = d.deptno\nGROUP BY d.dname\nORDER BY cnt DESC;";
  try { var ps = localStorage.getItem(KEY + ':play'); if (ps) playSQL = ps; } catch (e) {}
  var SNIPS = [
    ['조직도', "WITH org (empno, ename, mgr, lvl) AS (\n  SELECT empno, ename, mgr, 1 FROM emp WHERE mgr IS NULL\n  UNION ALL\n  SELECT e.empno, e.ename, e.mgr, o.lvl + 1 FROM emp e JOIN org o ON e.mgr = o.empno\n)\nSELECT LPAD(' ', 2 * (lvl - 1), ' ') || ename AS org_chart FROM org;"],
    ['급여 순위', 'SELECT ename, deptno, sal,\n       RANK() OVER (ORDER BY sal DESC) AS rnk,\n       ROW_NUMBER() OVER (PARTITION BY deptno ORDER BY sal DESC) AS rn_dept\nFROM emp;'],
    ['날짜 함수', "SELECT ename, TO_CHAR(hiredate, 'YYYY-MM-DD DY') AS hired,\n       TRUNC(MONTHS_BETWEEN(SYSDATE, hiredate) / 12) AS years\nFROM emp ORDER BY hiredate;"],
    ['DBA 공간', 'SELECT tablespace_name, ROUND(SUM(bytes) / 1024 / 1024) AS mb,\n       COUNT(*) AS files\nFROM dba_data_files GROUP BY tablespace_name ORDER BY mb DESC;'],
    ['DBA 계정', "SELECT u.username, u.account_status, r.granted_role\nFROM dba_users u LEFT JOIN dba_role_privs r ON r.grantee = u.username\nORDER BY u.username;"],
    ['트랜잭션', "BEGIN;\nUPDATE emp SET sal = sal * 2 WHERE deptno = 10;\nSELECT ename, sal FROM emp WHERE deptno = 10;\nROLLBACK;\nSELECT ename, sal FROM emp WHERE deptno = 10;"]
  ];
  function renderPlay() {
    app.innerHTML = '<section class="view"><div class="tri play-tri"><aside class="rail"><div class="box rail-box"><h4>' + ic('play').replace('<svg', '<svg width="18" height="18"') + '예제 쿼리</h4><div class="snip-list">' + SNIPS.map(function (s, i) { return '<button type="button" data-snip="' + i + '"><b>' + esc(s[0]) + '</b><span>' + esc(s[1].split('\n').filter(function (x) { return !/^--/.test(x); })[0].slice(0, 42)) + '…</span></button>'; }).join('') + '</div></div><div class="box rail-box tipbox"><span class="tm">' + mascot('happy') + '</span><div><b>실험 아이디어</b><p>예제를 실행한 뒤 WHERE를 하나 지워 보거나, JOIN을 LEFT JOIN으로 바꿔서 행 수가 어떻게 변하는지 보세요.</p></div></div></aside><div class="narrow"><div class="page-h"><div><h1>자유 연습장</h1><p>나만의 DB에서 마음껏 실험해요. 망가져도 초기화하면 끝!</p></div></div>' +
      '<div class="snips">' + SNIPS.map(function (s, i) { return '<button class="chipbtn" data-snip="' + i + '">' + esc(s[0]) + '</button>'; }).join('') + '</div><div id="playEd"></div></div><aside class="rail"><div class="box rail-box sch-host">' + schemaHTML(true) + '</div></aside></div></section>' +
      '<button class="fab desk-hide" data-sheet style="bottom:calc(24px + env(safe-area-inset-bottom,0px))">' + ic('table') + '<span>테이블</span></button><aside class="sheet" id="sheet" aria-label="테이블 구조"></aside>';
    var ed = makeEditor($('#playEd'), { value: playSQL, label: '연습장', id: 'play-sql', buttons: '<button class="btn sm" data-act="resetdb" type="button">DB 초기화</button>', onRun: run,
      onInput: function (v) { try { localStorage.setItem(KEY + ':play', v); } catch (e) {} },
      onAct: function (a) { if (a === 'resetdb') withEngine(ed.res, function () { if (playDB) playDB.close(); playDB = freshDB(); ed.res.innerHTML = '<div class="rs"><div class="msg">✓ DB를 처음 상태로 되돌렸어요.</div></div>'; }); } });
    $$('[data-snip]').forEach(function (b) { b.onclick = function () { ed.set(SNIPS[+b.getAttribute('data-snip')][1]); run(); }; });
    function run() { withEngine(ed.res, function () { if (!playDB) playDB = freshDB(); try { ed.res.innerHTML = notesHTML(ed.get()) + resultsHTML(runAll(playDB, ed.get())); } catch (e) { ed.res.innerHTML = notesHTML(ed.get()) + (e && e.partial && e.partial.length ? resultsHTML(e.partial) : '') + '<div class="err">' + friendly(e) + '</div>'; } }); }
    withEngine(ed.res, function () { ed.res.innerHTML = ''; run(); });
    if (window.innerWidth <= 820) { var f = $('.fab'); f.style.bottom = ''; }
  }

  /* ---------- 모의고사 ---------- */
  function poolFor(ex) {
    var p = [];
    COURSE.forEach(function (l) { if (ex.levels.indexOf(l.lv) < 0) return; l.steps.forEach(function (s) { if (s.t === 'mc') p.push({ q: s.q, o: s.o, a: s.a, why: s.why, from: l.id }); }); });
    (EXTRA_Q[ex.id] || []).forEach(function (s) { p.push({ q: s.q, o: s.o, a: s.a, why: s.why, from: null }); });
    return p;
  }
  function renderExamHome() {
    app.innerHTML = '<section class="view"><div class="wrap"><div class="page-h"><div><h1>모의고사</h1><p>실전형 세트로 시험 감각을 익히고, 레슨 문제 은행으로 약점을 채워요.</p></div></div>' + mockSection() + '<div class="sec-t" style="margin-top:40px">레슨 문제 은행 모의고사</div><div class="ex-grid">' +
      EXAMS.map(function (ex) {
        var lv = ex.levels[ex.levels.length - 1], pool = poolFor(ex), n = Math.min(ex.n, pool.length), h = S.hist[ex.id] || [];
        var best = h.length ? Math.max.apply(null, h.map(function (x) { return x.pct; })) : null;
        return '<div class="ex-card box" style="--c:var(--lv-' + lv + ')"><div class="ex-top"><span class="ex-ic">' + ic(LV_IC[lv]) + '</span><div><span class="chip soft">' + esc(ex.code) + '</span><h3>' + esc(ex.name) + '</h3></div></div>' +
          '<div class="facts"><span class="chip" style="--c:var(--sky-soft)">' + n + '문항</span><span class="chip" style="--c:var(--pink-soft)">' + ex.min + '분</span><span class="chip" style="--c:var(--mint-soft)">합격선 ' + ex.pass + '%</span></div>' +
          '<div class="meta">' + esc(ex.real) + '</div>' +
          '<div class="meta">' + (h.length ? '응시 ' + h.length + '회 · 최고 <b>' + best + '%</b> · 최근 ' + h[h.length - 1].pct + '%' : '아직 응시 기록이 없어요') + '</div>' +
          '<div><button class="btn pri" data-start="' + ex.id + '">' + ic('play').replace('<svg', '<svg width="18" height="18"') + '시작하기</button></div></div>';
      }).join('') + '</div><p class="foot">실제 시험은 영어(또는 일본어)로 나오고 "Choose two" 같은 복수 정답 문제가 많아요. 보기 개수 안내를 놓치지 마세요!</p></div></section>';
    $$('[data-start]').forEach(function (b) { b.onclick = function () { startExam(EXAMS.filter(function (e) { return e.id === b.getAttribute('data-start'); })[0]); }; });
  }
  function startExam(ex) {
    var pool = shuffle(poolFor(ex)).slice(0, ex.n).map(function (q) {
      var idx = shuffle(q.o.map(function (_, i) { return i; }));
      return { q: q.q, o: idx.map(function (i) { return q.o[i]; }), a: (Array.isArray(q.a) ? q.a : [q.a]).map(function (a) { return idx.indexOf(a); }), multi: Array.isArray(q.a), why: q.why, from: q.from };
    });
    var st = { ex: ex, qs: pool, ans: pool.map(function () { return []; }), flag: pool.map(function () { return false; }), cur: 0, end: Date.now() + ex.min * 60000, done: false };
    curExam = st; location.hash = 'exam-run'; setNav('exam'); renderExamRun(st);
  }
  function renderExamRun(st) {
    app.innerHTML = '<section class="view"><div class="tri ex-tri"><aside class="rail"><div class="box rail-box"><h4>' + ic('exam').replace('<svg', '<svg width="18" height="18"') + '문항</h4><div class="qgrid" id="qgrid"></div><div class="legend"><span><i style="background:var(--sky)"></i>답함</span><span><i style="background:var(--sun)"></i>나중에</span><span><i></i>안 품</span></div></div></aside><div class="ex-run"><div class="ex-head"><button class="btn sm" id="quitEx">' + ic('x').replace('<svg', '<svg width="16" height="16"') + '그만두기</button><h2 style="font-size:22px;flex:1">' + esc(st.ex.code) + '</h2><span class="timer" id="timer">' + ic('clock') + '<span></span></span></div>' +
      '<div class="qnav" id="qnav"></div><div id="exTop"></div><div id="exQ"></div></div><aside class="rail"><div class="box rail-box"><h4>' + ic('clock').replace('<svg', '<svg width="18" height="18"') + '진행 상황</h4><div class="mini-stats" id="exStat"></div><p class="sub" style="margin:10px 0 0">' + esc(st.ex.real) + '</p></div><div class="box rail-box tipbox"><span class="tm">' + mascot('normal') + '</span><div><b>시험 요령</b><p>모르는 문제는 \'나중에\'로 표시하고 넘어가요. 복수 정답 문제는 고를 개수를 꼭 확인!</p></div></div></aside></div></section>' +
      '<div class="actbar"><div class="in"><button class="btn" id="exPrev">' + ic('back').replace('<svg', '<svg width="18" height="18"') + '이전</button><span class="mid"><button class="btn sm ghost" id="exFlag"></button></span><button class="btn" id="exNext">다음' + ic('next').replace('<svg', '<svg width="18" height="18"') + '</button><button class="btn pri" id="submitEx">제출</button></div></div>';
    function isRight(i) { var a = st.ans[i], q = st.qs[i]; return a.length === q.a.length && a.every(function (x) { return q.a.indexOf(x) >= 0; }); }
    function paintNav() {
      $('#qnav').innerHTML = st.qs.map(function (q, i) {
        var cls = st.done ? (isRight(i) ? 'r-ok' : 'r-no') : (st.flag[i] ? 'flag' : st.ans[i].length ? 'ans' : '');
        return '<button class="' + cls + (i === st.cur ? ' cur' : '') + '" data-q="' + i + '">' + (i + 1) + '</button>';
      }).join('');
      $('#qgrid').innerHTML = $('#qnav').innerHTML;
      var answered = st.ans.filter(function (a) { return a.length; }).length;
      $('#exStat').innerHTML = st.done ? '<div><b>' + st.qs.filter(function (_, i) { return isRight(i); }).length + '</b><span>정답</span></div><div><b>' + st.qs.length + '</b><span>문항</span></div>' : '<div><b>' + answered + '</b><span>답함</span></div><div><b>' + (st.qs.length - answered) + '</b><span>남음</span></div><div><b>' + st.flag.filter(Boolean).length + '</b><span>나중에</span></div>';
      var c = $('#qnav .cur'); if (c && $('#qnav').offsetParent) c.scrollIntoView({ block: 'nearest', inline: 'center' });
      $('#exPrev').disabled = st.cur === 0; $('#exNext').disabled = st.cur === st.qs.length - 1;
      var f = $('#exFlag'); if (st.done) f.classList.add('hide'); else f.innerHTML = ic('flag').replace('<svg', '<svg width="16" height="16"') + (st.flag[st.cur] ? '표시 해제' : '나중에');
    }
    function paintQ() {
      var q = st.qs[st.cur], i = st.cur;
      $('#exQ').innerHTML = '<div class="card"><div class="card-tag"><span class="chip" style="--c:var(--pink)">문항 ' + (i + 1) + ' / ' + st.qs.length + '</span>' + (q.multi ? '<span class="chip" style="--c:var(--sun)">' + q.a.length + '개 고르기</span>' : '') + '</div><div class="q">' + richText(q.q) + '</div><div class="opts">' + q.o.map(function (o, j) {
        var cls = st.ans[i].indexOf(j) >= 0 ? ' sel' : '';
        if (st.done) cls = q.a.indexOf(j) >= 0 ? ' right' : (st.ans[i].indexOf(j) >= 0 ? ' wrong' : '');
        return '<button class="opt' + (q.multi ? ' multi' : '') + cls + '" data-j="' + j + '" type="button"' + (st.done ? ' disabled' : '') + '><span class="ok-mark">' + ABC[j] + '</span><span>' + o + '</span></button>';
      }).join('') + '</div>' + (st.done ? fbHTML(isRight(i) ? 'ok' : 'no', isRight(i) ? '정답' : '오답', richText(q.why || '') + (q.from ? ' <a href="#learn-' + q.from + '">관련 레슨 보기 →</a>' : '')) : '') + '</div>';
      wrapTables($('#exQ'));
      $$('#exQ .opt').forEach(function (b) { b.onclick = function () { if (st.done) return; var j = +b.getAttribute('data-j'), a = st.ans[i]; if (q.multi) { var p = a.indexOf(j); if (p >= 0) a.splice(p, 1); else if (a.length < q.a.length) a.push(j); else { a.shift(); a.push(j); } } else st.ans[i] = [j]; paintQ(); paintNav(); }; });
    }
    function go(i) { st.cur = i; paintQ(); paintNav(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    $('#qnav').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) go(+b.getAttribute('data-q')); });
    $('#qgrid').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) go(+b.getAttribute('data-q')); });
    $('#exPrev').onclick = function () { go(st.cur - 1); };
    $('#exNext').onclick = function () { go(st.cur + 1); };
    $('#exFlag').onclick = function () { st.flag[st.cur] = !st.flag[st.cur]; paintNav(); };
    var armed = false;
    $('#submitEx').onclick = function () {
      if (st.done) { location.hash = 'exam'; return; }
      var left = st.ans.filter(function (a) { return !a.length; }).length;
      if (left && !armed) { armed = true; this.textContent = left + '문항 남음 · 제출'; return; }
      finish();
    };
    $('#quitEx').onclick = function () { if (timerHandle) clearInterval(timerHandle); timerHandle = null; curExam = null; location.hash = 'exam'; };
    function tick() {
      var ms = st.end - Date.now(); if (ms <= 0) { finish(); return; }
      var m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, t = $('#timer');
      if (t) { t.lastChild.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; t.classList.toggle('low', ms < 120000); }
    }
    function finish() {
      if (st.done) return; st.done = true; if (timerHandle) clearInterval(timerHandle); timerHandle = null;
      var right = st.qs.filter(function (_, i) { return isRight(i); }).length, pct = Math.round(right / st.qs.length * 100), pass = pct >= st.ex.pass;
      (S.hist[st.ex.id] = S.hist[st.ex.id] || []).push({ pct: pct, at: Date.now() }); S.xp += right * 2; save(); markToday(); paintStats();
      var weak = {}; st.qs.forEach(function (q, i) { if (!isRight(i) && q.from) weak[q.from] = (weak[q.from] || 0) + 1; });
      var wk = Object.keys(weak).sort(function (a, b) { return weak[b] - weak[a]; });
      $('#timer').lastChild.textContent = '종료'; $('#submitEx').textContent = '목록으로';
      $('#exTop').innerHTML = '<div class="card" style="margin-bottom:16px"><div class="score"><span class="m">' + mascot(pass ? 'happy' : 'sad') + '</span><div><div class="big">' + pct + '%</div><span class="badge-pass ' + (pass ? 'ok' : 'no') + '">' + (pass ? '합격선 통과!' : '조금만 더!') + '</span><div class="sub" style="margin-top:8px">' + right + ' / ' + st.qs.length + ' 정답 · 합격선 ' + st.ex.pass + '% · +' + (right * 2) + ' XP</div></div></div>' + (wk.length ? '<div style="margin-top:14px"><b style="font-family:var(--f-disp);font-weight:400;font-size:17px">복습하면 좋은 레슨</b><div class="weak">' + wk.map(function (id) { return '<a href="#learn-' + id + '">' + esc(LESSON[id].title) + ' · ' + weak[id] + '문항</a>'; }).join('') + '</div></div>' : '') + '<p class="sub" style="margin-bottom:0">위의 번호를 눌러 문항별 해설을 볼 수 있어요. 초록은 정답, 분홍은 오답!</p></div>';
      if (pass) confetti();
      st.cur = 0; paintQ(); paintNav(); window.scrollTo(0, 0);
    }
    paintQ(); paintNav(); tick();
    if (timerHandle) clearInterval(timerHandle);
    timerHandle = setInterval(tick, 1000);
  }

  /* ---------- 실전 모의고사 ---------- */
  function mockById(id) { return MOCKS.filter(function (m) { return m.id === id; })[0]; }
  function mockSection() {
    return '<div class="mock-hero box"><div class="mh-txt"><span class="chip" style="--c:var(--pink)">NEW · 실전형</span><h2>19c 경로 실전 모의고사</h2><p>실제 시험처럼 <b>영어 지문</b>, <b>Choose two/three</b> 복수 정답, 명령어·쿼리 보기로 구성했어요. 문제마다 <b>보기 하나하나가 왜 맞고 왜 틀린지</b> 자세한 해설과 핵심 정리가 붙어 있어요.</p></div><span class="mh-m">' + mascot('happy') + '</span></div>' +
      '<div class="ex-grid" style="margin-top:18px">' + MOCKS.map(function (m) {
        var h = S.hist[m.id] || [], best = h.length ? Math.max.apply(null, h.map(function (x) { return x.pct; })) : null;
        var multi = m.qs.filter(function (q) { return Array.isArray(q.a); }).length;
        return '<div class="ex-card box mock-card" style="--c:var(--lv-' + m.lv + ')"><div class="ex-top"><span class="ex-ic">' + ic('exam') + '</span><div><span class="chip soft">' + esc(m.code) + ' 유형</span><h3>' + esc(m.title) + '</h3></div></div><div class="meta">' + esc(m.sub) + '</div>' +
          '<div class="facts"><span class="chip" style="--c:var(--sky-soft)">' + m.qs.length + '문항</span><span class="chip" style="--c:var(--sun-soft)">복수 정답 ' + multi + '</span><span class="chip" style="--c:var(--pink-soft)">' + m.min + '분</span><span class="chip" style="--c:var(--mint-soft)">합격선 ' + m.pass + '%</span></div>' +
          '<div class="meta">' + (h.length ? '응시 ' + h.length + '회 · 최고 <b>' + best + '%</b> · 최근 ' + h[h.length - 1].pct + '%' : '아직 응시 기록이 없어요') + '</div><div><a class="btn pri" href="#mock-' + m.id + '">' + ic('play').replace('<svg', '<svg width="18" height="18"') + '도전하기</a></div></div>';
      }).join('') + '</div><p class="sub" style="margin-top:12px">유출 문제(덤프)가 아니라 공개된 출제 범위와 문제 형식을 바탕으로 새로 만든 문항이에요. 실제 시험 문제와 똑같지는 않지만, 같은 개념을 같은 방식으로 묻도록 만들었어요.</p>';
  }
  function renderMockIntro(m) {
    var topics = {}; m.qs.forEach(function (q) { topics[q.t] = (topics[q.t] || 0) + 1; });
    var opt = S.mockOpt || { mode: 'exam', ko: true, shuffle: true };
    app.innerHTML = '<section class="view"><div class="narrow"><a class="btn sm" href="#exam">' + ic('back').replace('<svg', '<svg width="16" height="16"') + '모의고사</a>' +
      '<div class="card" style="margin-top:16px"><div class="card-tag"><span class="chip" style="--c:var(--lv-' + m.lv + ')">' + esc(m.code) + ' 유형</span><span class="chip soft">' + m.qs.length + '문항</span></div><h2>' + esc(m.title) + '</h2><p class="sub">' + esc(m.real) + '</p>' +
      '<h4>출제 영역</h4><div class="topic-chips">' + Object.keys(topics).map(function (k) { return '<span class="chip soft">' + esc(k) + ' · ' + topics[k] + '</span>'; }).join('') + '</div>' +
      '<h4>모드 선택</h4><div class="mode-grid"><button type="button" class="mode' + (opt.mode === 'exam' ? ' on' : '') + '" data-mode="exam"><b>' + ic('clock').replace('<svg', '<svg width="22" height="22"') + '실전 모드</b><span>' + m.min + '분 타이머. 다 풀고 제출하면 채점과 해설이 한꺼번에 나와요.</span></button><button type="button" class="mode' + (opt.mode === 'practice' ? ' on' : '') + '" data-mode="practice"><b>' + ic('bulb').replace('<svg', '<svg width="22" height="22"') + '연습 모드</b><span>타이머 없이, 한 문제 풀 때마다 바로 정답과 자세한 해설을 봐요.</span></button></div>' +
      '<div class="toggles"><label><input type="checkbox" id="optKo"' + (opt.ko ? ' checked' : '') + '> 한국어 번역 함께 보기</label><label><input type="checkbox" id="optSh"' + (opt.shuffle ? ' checked' : '') + '> 문제 순서 섞기</label></div>' +
      '<div class="honey"><b>실전 팁</b> 실제 시험 화면은 영어(또는 일본어)예요. 처음엔 번역을 켜고, 익숙해지면 꺼서 영어 지문만으로 풀어 보세요. "Choose two"라면 정확히 두 개를 골라야 정답으로 인정돼요(부분 점수 없음).</div>' +
      '<div class="q-actions"><button class="btn lg pri" id="goMock">' + ic('play').replace('<svg', '<svg width="20" height="20"') + '시작하기</button></div></div></div></section>';
    $$('[data-mode]').forEach(function (b) { b.onclick = function () { opt.mode = b.getAttribute('data-mode'); $$('[data-mode]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#goMock').onclick = function () {
      opt.ko = $('#optKo').checked; opt.shuffle = $('#optSh').checked; S.mockOpt = opt; save();
      var order = m.qs.map(function (_, i) { return i; }); if (opt.shuffle) order = shuffle(order);
      var st = { m: m, mode: opt.mode, ko: opt.ko, qs: order.map(function (i) { return m.qs[i]; }), ans: m.qs.map(function () { return []; }), checked: m.qs.map(function () { return false; }), flag: m.qs.map(function () { return false; }), cur: 0, end: Date.now() + m.min * 60000, done: false };
      curExam = st; location.hash = 'mock-run'; renderMockRun(st);
    };
  }
  function ansArr(q) { return Array.isArray(q.a) ? q.a : [q.a]; }
  function mockExpHTML(q, chosen) {
    var A = ansArr(q), right = chosen.length === A.length && chosen.every(function (x) { return A.indexOf(x) >= 0; });
    return '<div class="exp ' + (right ? 'ok' : 'no') + '"><div class="exp-h"><span class="exp-m">' + mascot(right ? 'happy' : 'sad') + '</span><div><b>' + (right ? '정답!' : (chosen.length ? '오답이에요' : '풀지 않은 문제')) + '</b><span>정답 ' + A.map(function (i) { return ABC[i]; }).join(', ') + (chosen.length ? ' · 내 답 ' + chosen.slice().sort().map(function (i) { return ABC[i]; }).join(', ') : '') + '</span></div></div>' +
      '<ul class="optexp">' + q.o.map(function (o, i) {
        var isA = A.indexOf(i) >= 0, mine = chosen.indexOf(i) >= 0;
        return '<li class="' + (isA ? 'is-a' : '') + (mine && !isA ? ' is-mine' : '') + '"><span class="ol">' + ABC[i] + '</span><div><span class="otag">' + (isA ? '정답' : '오답') + (mine ? ' · 내가 고름' : '') + '</span>' + richText(q.ex[i]) + '</div></li>';
      }).join('') + '</ul><div class="keypt"><b>' + ic('bulb').replace('<svg', '<svg width="18" height="18"') + '핵심 정리</b><p>' + richText(q.key) + '</p>' + (q.from && LESSON[q.from] ? '<a class="btn sm" href="#learn-' + q.from + '">관련 레슨: ' + esc(LESSON[q.from].title) + '</a>' : '') + '</div></div>';
  }
  function renderMockRun(st) {
    var m = st.m, practice = st.mode === 'practice';
    app.innerHTML = '<section class="view"><div class="tri ex-tri"><aside class="rail"><div class="box rail-box"><h4>' + ic('exam').replace('<svg', '<svg width="18" height="18"') + '문항</h4><div class="qgrid" id="qgrid"></div><div class="legend"><span><i style="background:var(--sky)"></i>답함</span><span><i style="background:var(--sun)"></i>나중에</span>' + (practice ? '<span><i style="background:var(--mint)"></i>맞음</span><span><i style="background:var(--pink)"></i>틀림</span>' : '') + '</div></div></aside>' +
      '<div class="ex-run"><div class="ex-head"><button class="btn sm" id="quitEx">' + ic('x').replace('<svg', '<svg width="16" height="16"') + '그만두기</button><h2 style="font-size:22px;flex:1">' + esc(m.code) + ' <span class="sub" style="font-family:var(--f-body)">' + (practice ? '연습 모드' : '실전 모드') + '</span></h2><label class="ko-tg"><input type="checkbox" id="koT"' + (st.ko ? ' checked' : '') + '> 번역</label>' + (practice ? '' : '<span class="timer" id="timer">' + ic('clock') + '<span></span></span>') + '</div>' +
      '<div class="qnav" id="qnav"></div><div id="exTop"></div><div id="exQ"></div></div>' +
      '<aside class="rail"><div class="box rail-box"><h4>' + ic('clock').replace('<svg', '<svg width="18" height="18"') + '진행 상황</h4><div class="mini-stats" id="exStat"></div><p class="sub" style="margin:10px 0 0">' + esc(m.real) + '</p></div><div class="box rail-box tipbox"><span class="tm">' + mascot('normal') + '</span><div><b>푸는 요령</b><p>지문의 <b>Choose two/three</b>를 먼저 확인하고, 확실히 틀린 보기부터 지워 나가요. 모르는 문제는 \'나중에\'로 표시!</p></div></div></aside></div></section>' +
      '<div class="actbar"><div class="in"><button class="btn" id="exPrev">' + ic('back').replace('<svg', '<svg width="18" height="18"') + '이전</button><span class="mid"><button class="btn sm ghost" id="exFlag"></button></span><button class="btn" id="exNext">다음' + ic('next').replace('<svg', '<svg width="18" height="18"') + '</button><button class="btn pri" id="submitEx">' + (practice ? '끝내기' : '제출') + '</button></div></div>';
    function isRight(i) { var a = st.ans[i], A = ansArr(st.qs[i]); return a.length === A.length && a.every(function (x) { return A.indexOf(x) >= 0; }); }
    function revealed(i) { return st.done || (practice && st.checked[i]); }
    function paintNav() {
      var html = st.qs.map(function (q, i) {
        var cls = revealed(i) ? (isRight(i) ? 'r-ok' : 'r-no') : (st.flag[i] ? 'flag' : st.ans[i].length ? 'ans' : '');
        return '<button class="' + cls + (i === st.cur ? ' cur' : '') + '" data-q="' + i + '">' + (i + 1) + '</button>';
      }).join('');
      $('#qnav').innerHTML = html; $('#qgrid').innerHTML = html;
      var answered = st.ans.filter(function (a) { return a.length; }).length, ok = st.qs.filter(function (_, i) { return revealed(i) && isRight(i); }).length, seen = st.qs.filter(function (_, i) { return revealed(i); }).length;
      $('#exStat').innerHTML = (practice || st.done) ? '<div><b>' + ok + '</b><span>맞음</span></div><div><b>' + (seen - ok) + '</b><span>틀림</span></div><div><b>' + (st.qs.length - seen) + '</b><span>남음</span></div>' : '<div><b>' + answered + '</b><span>답함</span></div><div><b>' + (st.qs.length - answered) + '</b><span>남음</span></div><div><b>' + st.flag.filter(Boolean).length + '</b><span>나중에</span></div>';
      var c = $('#qnav .cur'); if (c && $('#qnav').offsetParent) c.scrollIntoView({ block: 'nearest', inline: 'center' });
      $('#exPrev').disabled = st.cur === 0; $('#exNext').disabled = st.cur === st.qs.length - 1;
      var f = $('#exFlag'); if (st.done) f.classList.add('hide'); else f.innerHTML = ic('flag').replace('<svg', '<svg width="16" height="16"') + (st.flag[st.cur] ? '표시 해제' : '나중에');
    }
    function paintQ() {
      var q = st.qs[st.cur], i = st.cur, A = ansArr(q), multi = A.length > 1, rv = revealed(i);
      $('#exQ').innerHTML = '<div class="card"><div class="card-tag"><span class="chip" style="--c:var(--pink)">Question ' + (i + 1) + ' / ' + st.qs.length + '</span><span class="chip soft">' + esc(q.t) + '</span>' + (multi ? '<span class="chip" style="--c:var(--sun)">' + A.length + '개 고르기</span>' : '') + '</div>' +
        '<div class="q en-q">' + q.q + '</div>' + (st.ko ? '<div class="ko-q">' + ic('book').replace('<svg', '<svg width="16" height="16"') + '<span>' + esc(q.k) + '</span></div>' : '') +
        '<div class="opts">' + q.o.map(function (o, j) {
          var cls = st.ans[i].indexOf(j) >= 0 ? ' sel' : '';
          if (rv) cls = A.indexOf(j) >= 0 ? ' right' : (st.ans[i].indexOf(j) >= 0 ? ' wrong' : '');
          return '<button class="opt' + (multi ? ' multi' : '') + cls + '" data-j="' + j + '" type="button"' + (rv ? ' disabled' : '') + '><span class="ok-mark">' + ABC[j] + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>' +
        (practice && !rv ? '<div class="q-actions"><button class="btn mint" id="chk"' + (st.ans[i].length !== A.length ? ' disabled' : '') + '>정답 확인</button><span class="sub">' + (multi ? A.length + '개를 고르면 확인할 수 있어요' : '') + '</span></div>' : '') +
        (rv ? mockExpHTML(q, st.ans[i]) : '') + '</div>';
      wrapTables($('#exQ'));
      $$('#exQ .opt').forEach(function (b) { b.onclick = function () {
        if (rv) return; var j = +b.getAttribute('data-j'), a = st.ans[i];
        if (multi) { var p = a.indexOf(j); if (p >= 0) a.splice(p, 1); else if (a.length < A.length) a.push(j); else { a.shift(); a.push(j); } } else st.ans[i] = [j];
        paintQ(); paintNav();
      }; });
      var ck = $('#chk'); if (ck) ck.onclick = function () { st.checked[i] = true; if (isRight(i)) { S.xp += 3; save(); paintStats(); toast('+3 XP 정답!'); } paintQ(); paintNav(); };
    }
    function go(i) { st.cur = i; paintQ(); paintNav(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    ['#qnav', '#qgrid'].forEach(function (s) { $(s).addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) go(+b.getAttribute('data-q')); }); });
    $('#exPrev').onclick = function () { go(st.cur - 1); };
    $('#exNext').onclick = function () { go(st.cur + 1); };
    $('#exFlag').onclick = function () { st.flag[st.cur] = !st.flag[st.cur]; paintNav(); };
    $('#koT').onchange = function () { st.ko = this.checked; S.mockOpt = S.mockOpt || {}; S.mockOpt.ko = st.ko; save(); paintQ(); };
    var armed = false;
    $('#submitEx').onclick = function () {
      if (st.done) { curExam = null; location.hash = 'exam'; return; }
      var left = practice ? st.qs.filter(function (_, i) { return !st.checked[i]; }).length : st.ans.filter(function (a) { return !a.length; }).length;
      if (left && !armed) { armed = true; this.textContent = left + '문항 남음 · 그래도 끝내기'; return; }
      finish();
    };
    $('#quitEx').onclick = function () { if (timerHandle) clearInterval(timerHandle); timerHandle = null; curExam = null; location.hash = 'exam'; };
    function tick() {
      var ms = st.end - Date.now(); if (ms <= 0) { finish(); return; }
      var mm = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, t = $('#timer');
      if (t) { t.lastChild.textContent = (mm < 10 ? '0' : '') + mm + ':' + (s < 10 ? '0' : '') + s; t.classList.toggle('low', ms < 180000); }
    }
    function finish() {
      if (st.done) return; st.done = true; if (timerHandle) clearInterval(timerHandle); timerHandle = null;
      var right = st.qs.filter(function (_, i) { return isRight(i); }).length, pct = Math.round(right / st.qs.length * 100), pass = pct >= m.pass;
      (S.hist[m.id] = S.hist[m.id] || []).push({ pct: pct, at: Date.now(), mode: st.mode }); if (!practice) S.xp += right * 3; save(); markToday(); paintStats();
      var tp = {}; st.qs.forEach(function (q, i) { tp[q.t] = tp[q.t] || [0, 0]; tp[q.t][1]++; if (isRight(i)) tp[q.t][0]++; });
      var tk = Object.keys(tp).sort(function (a, b) { return tp[a][0] / tp[a][1] - tp[b][0] / tp[b][1]; });
      var t = $('#timer'); if (t) t.lastChild.textContent = '종료';
      $('#submitEx').textContent = '목록으로';
      $('#exTop').innerHTML = '<div class="card" style="margin-bottom:16px"><div class="score"><span class="m">' + mascot(pass ? 'happy' : 'sad') + '</span><div><div class="big">' + pct + '%</div><span class="badge-pass ' + (pass ? 'ok' : 'no') + '">' + (pass ? '합격선 통과!' : '조금만 더!') + '</span><div class="sub" style="margin-top:8px">' + right + ' / ' + st.qs.length + ' 정답 · 합격선 ' + m.pass + '%' + (practice ? '' : ' · +' + (right * 3) + ' XP') + '</div></div></div>' +
        '<h4 style="font-family:var(--f-disp);font-weight:400;font-size:18px;margin:18px 0 8px">영역별 정답률 <span class="sub">(약한 영역부터)</span></h4><div class="topic-bars">' + tk.map(function (k) { var p = Math.round(tp[k][0] / tp[k][1] * 100); return '<div class="tb"><span class="tb-n">' + esc(k) + '</span><span class="bar" style="--c:' + (p >= 70 ? 'var(--mint)' : p >= 40 ? 'var(--sun)' : 'var(--pink)') + '"><i style="width:' + p + '%"></i></span><span class="tb-v">' + tp[k][0] + '/' + tp[k][1] + '</span></div>'; }).join('') + '</div>' +
        '<p class="sub" style="margin-bottom:0">번호를 눌러 문항별 해설을 확인하세요. 보기마다 왜 맞고 틀린지, 핵심 정리와 관련 레슨이 있어요.</p></div>';
      if (pass) confetti();
      var firstWrong = st.qs.findIndex(function (_, i) { return !isRight(i); });
      st.cur = firstWrong >= 0 ? firstWrong : 0; paintQ(); paintNav(); window.scrollTo(0, 0);
    }
    paintQ(); paintNav();
    if (!practice) { tick(); if (timerHandle) clearInterval(timerHandle); timerHandle = setInterval(tick, 1000); }
  }

  /* ---------- 시작 ---------- */
  $$('[data-ic]').forEach(function (n) { n.innerHTML = ic(n.getAttribute('data-ic')); });
  var bm = $('#brandMascot'); if (bm) bm.innerHTML = mascot('normal');
  paintStats();
  route();
  loadEngine();
})();
