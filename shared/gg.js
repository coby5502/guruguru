/* ぐるぐる 공통 계정 · 학습 기록 동기화 — 모든 앱이 <script src="/shared/gg.js"></script> 로 씁니다 (의존성 없음)
 *
 *  GG.ready                 Promise<{ auth, me }>  auth=false 면 백엔드가 없음(로그인 없이 동작)
 *  GG.me                    로그인한 사용자 또는 null
 *  GG.onChange(fn)          로그인 상태가 바뀌면 fn(me)
 *  GG.sync(app, h)          앱 학습 기록을 계정과 동기화 → { push(), pull() }
 *     h.get()               지금 로컬 데이터 (JSON 객체)
 *     h.merge(local, remote) 두 기기의 데이터를 합친 결과 (순수 함수)
 *     h.apply(data)         합친 결과를 로컬에 반영 (화면 갱신 포함)
 *     h.summary(data)       허브(/)에 보일 요약 { done, total, xp?, streak? }
 *     로컬 데이터가 바뀔 때마다 push() 를 부르면 됩니다. 로그인 전에는 요약만 기기에 저장합니다.
 *  GG.summaries()           { [app]: summary }  기기에 저장된 요약
 *  GG.login(el, {lang})     Google 로그인 버튼을 el 에 그림
 *  GG.logout() · GG.deleteAccount()
 */
(function () {
  'use strict';
  if (window.GG) return;
  var listeners = [], ACFG = null, ready;
  var GG = { me: null };

  function api(m, p, body) {
    return fetch('/api' + p, { method: m, credentials: 'same-origin', cache: 'no-store', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        var isJson = /json/.test(r.headers.get('content-type') || '');
        return (isJson ? r.json().catch(function () { return null; }) : Promise.resolve(null)).then(function (j) {
          if (!r.ok) { var e = new Error((j && j.error) || String(r.status)); e.status = r.status; throw e; }
          return j;
        });
      });
  }
  var ls = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function setMe(u) {
    var changed = JSON.stringify(u) !== JSON.stringify(GG.me);
    GG.me = u; ls.set('gg:me', u);
    if (changed) listeners.forEach(function (fn) { try { fn(u); } catch (e) {} });
  }

  GG.me = ls.get('gg:me', null);
  ready = api('GET', '/config').then(function (c) {
    ACFG = c;
    if (!c || !c.auth) { setMe(null); return { auth: false, me: null }; }
    return api('GET', '/me').then(function (u) { setMe(u); return { auth: true, me: u }; }, function (e) {
      if (e.status === 401) setMe(null);           // 오프라인이면 마지막 상태 유지
      return { auth: true, me: GG.me };
    });
  }, function () { return { auth: !!GG.me, me: GG.me }; });
  GG.ready = ready;
  GG.api = api;
  GG.onChange = function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; };

  /* ---------- 학습 기록 ---------- */
  GG.summaries = function () {
    var o = {};
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('gg:sum:') === 0) o[k.slice(7)] = ls.get(k, null); } } catch (e) {}
    return o;
  };
  GG.sync = function (app, h) {
    var lastPushed = '', timer = 0, busy = false, lastPull = 0;
    function summary(d) {
      if (!h.summary) return null;
      var s = null; try { s = h.summary(d); } catch (e) {}
      if (s) { s.at = Date.now(); ls.set('gg:sum:' + app, s); }
      return s;
    }
    function pull() {
      if (!GG.me || busy || !navigator.onLine) return Promise.resolve();
      busy = true; lastPull = Date.now();
      return api('GET', '/progress/' + app).then(function (r) {
        var local = h.get(), remote = (r && r.data) || {}, merged = h.merge(local, remote), js = JSON.stringify(merged);
        if (js !== JSON.stringify(local)) h.apply(merged);
        var sum = summary(merged);
        if (js !== JSON.stringify(remote)) return api('PUT', '/progress/' + app, { data: merged, summary: sum }).then(function () { lastPushed = js; });
        lastPushed = js;
      }).catch(function () {}).then(function () { busy = false; });
    }
    function push() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var d = h.get(), js = JSON.stringify(d), sum = summary(d);
        if (!GG.me || busy || js === lastPushed) return;
        api('PUT', '/progress/' + app, { data: d, summary: sum }).then(function () { lastPushed = js; }, function () {});
      }, 2500);
    }
    ready.then(function () { summary(h.get()); return pull(); });
    GG.onChange(function (u) { if (u) pull(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Date.now() - lastPull > 20000) pull(); });
    return { push: push, pull: pull };
  };

  /* ---------- 로그인 ---------- */
  var gisP = null;
  function loadGis() {
    if (gisP) return gisP;
    gisP = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { res(window.google); }; s.onerror = function () { gisP = null; rej(new Error('gis')); };
      document.head.appendChild(s);
    });
    return gisP;
  }
  var standalone = function () { return matchMedia('(display-mode: standalone)').matches || navigator.standalone; };
  GG.login = function (el, opt) {
    opt = opt || {};
    return ready.then(function () {
      if (!ACFG || !ACFG.auth) throw new Error('auth off');
      return loadGis();
    }).then(function (g) {
      if (!el.isConnected) return;
      // 홈 화면 앱은 팝업이 막히기 쉬워 리디렉트 방식. 로그인 후 지금 앱 경로로 돌아옴
      var redirect = standalone();
      if (redirect) document.cookie = 'gg_ret=' + (location.pathname.replace(/[^/]*$/, '') || '/') + ';path=/;max-age=600;samesite=lax' + (location.protocol === 'https:' ? ';secure' : '');
      g.accounts.id.initialize({
        client_id: ACFG.googleClientId, ux_mode: redirect ? 'redirect' : 'popup', auto_select: false, itp_support: true,
        login_uri: redirect ? location.origin + '/api/auth/google/redirect' : undefined,
        callback: redirect ? undefined : function (r) {
          api('POST', '/auth/google', { credential: r.credential }).then(setMe, function () { if (opt.onError) opt.onError(); });
        }
      });
      el.innerHTML = '';
      g.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(300, el.clientWidth || 300), locale: opt.lang || 'ko' });
    });
  };
  /* ---------- 공통 UI ---------- */
  var GRID = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>';
  var UI = {
    ja: { hub: 'アプリ一覧', hubA: 'ぐるぐる アプリ一覧へ', in: function (n) { return n + 'さん'; }, inS: '学習記録をアカウントに同期しています', out: 'ログインすると、記録がどの端末でもつづきます', outS: 'ひとつのアカウントで全アプリの記録を管理', login: 'ログイン', acct: 'アカウント' },
    ko: { hub: '앱 목록', hubA: 'ぐるぐる 앱 목록으로', in: function (n) { return n + ' 님'; }, inS: '학습 기록을 계정에 동기화하고 있어요', out: '로그인하면 기록이 모든 기기에 이어져요', outS: '계정 하나로 모든 앱의 기록을 관리해요', login: '로그인', acct: '계정' }
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  /** 허브로 가는 버튼 HTML (모양은 /shared/gg.css 의 .gg-hub) */
  GG.hubButton = function (lang) { var t = UI[lang] || UI.ko; return '<a class="gg-hub" href="/" aria-label="' + t.hubA + '" title="' + t.hubA + '">' + GRID + '<span>' + t.hub + '</span></a>'; };
  /** 계정 상태 한 줄을 el 에 그리고 로그인 상태가 바뀌면 다시 그림. 백엔드가 없으면 숨김 */
  GG.mountAccount = function (el, opt) {
    var t = UI[(opt && opt.lang) || 'ko'] || UI.ko, auth = !!GG.me;
    el.classList.add('gg-acct');
    function paint() {
      var u = GG.me;
      el.hidden = !auth;
      el.innerHTML = u
        ? (u.picture ? '<img class="gg-pic" src="' + esc(u.picture) + '" alt="" referrerpolicy="no-referrer">' : '<span class="gg-pic">' + esc((u.name || '?')[0]) + '</span>') +
          '<div class="gg-txt"><b>' + esc(t.in(u.name || '')) + '</b><small>' + t.inS + '</small></div><a href="/">' + t.acct + '</a>'
        : '<div class="gg-txt"><b>' + t.out + '</b><small>' + t.outS + '</small></div><a href="/">' + t.login + '</a>';
    }
    paint();
    ready.then(function (r) { auth = r.auth; paint(); });
    return GG.onChange(paint);
  };

  GG.logout = function () { return api('POST', '/auth/logout').catch(function () {}).then(function () { setMe(null); }); };
  GG.deleteAccount = function () { return api('DELETE', '/me').then(function () { setMe(null); }); };
  window.GG = GG;
})();
