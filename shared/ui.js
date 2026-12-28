/* ぐるぐる 공통 UI 마크업 — 허브·한국어·Oracle 처럼 프레임워크 없는 앱이 <script src="/shared/ui.js"></script> 로 씁니다.
 * React 앱은 design/src 의 컴포넌트를 쓰고, 아이콘과 화면 틀은 이 파일을 같이 써서 결과가 같습니다(design/test 가 비교).
 *
 *  GGUI.icon(name, cls?)                         24×24 선 아이콘
 *  GGUI.ring({ pct, size, label, icon, color })  진도 링. size: 'sm' | 'md' | 'lg'
 *  GGUI.bar(pct, label)                          가로 진도
 *  GGUI.mark(glyph, { size, soft })              앱·단계 표식
 *  GGUI.mascot({ app, mood, size })             앱 캐릭터. mood: happy | wow | sad | think
 *  GGUI.today({ pct, title, note, btns })        홈 첫 화면 (title·note·btns 는 HTML)
 *  GGUI.say(html) · GGUI.block(title, html, end) 캐릭터 말풍선 · 학습 블록
 *  GGUI.topbar({ app, name, glyph, home, nav, streak, lang, theme })   상단 바
 *  GGUI.tabbar(items)                            하단 탭 (items: [{ href, label, icon, on, dot }])
 *  GGUI.pagehead({ back, title, sub, end })      하위 화면 머리
 *  GGUI.install() 홈 화면에 추가 안내 (앱 주소 뒤에 ?install=1 을 붙여도 열림)
 *  GGUI.toast(msg) · GGUI.sheet({ title, html }) · GGUI.toggleTheme() · GGUI.initTheme()
 */
(function (root) {
  'use strict';
  if (root.GGUI) return;
  var P = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    map: '<path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5z"/><path d="M9 4v13M15 6.5v13"/>',
    quiz: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 13.5l2.5 2.5 4.5-5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
    cards: '<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"/>',
    pen: '<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8.5 19zM14 6.5l3.5 3.5"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12.5 15H17"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
    db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 10.6a4 4 0 0 1-.5 7.9z"/>',
    chat: '<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    print: '<path d="M7 9V4h10v5M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3"/><rect x="7" y="14" width="10" height="6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2.1.7 3.5 2.4 3.5 5.2"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    flame: '<path d="M12 21c3.9 0 6.5-2.7 6.5-6.4 0-3.3-2-5.5-3.7-7.2-.3 2-1.2 3.3-2.5 3.8.5-3.4-.8-6.1-2.9-8.2.2 3.4-3.9 6.4-3.9 11.4C5.5 18.3 8.1 21 12 21z"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
    bookmark: '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>',
    flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    up: '<path d="M5 15l7-7 7 7"/>',
    down: '<path d="M5 9l7 7 7-7"/>',
    retry: '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5M4 4v4.5h4.5"/>',
    undo: '<path d="M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3"/>',
    shuffle: '<path d="M3 7h3.5c5.5 0 5.5 10 11 10H21M3 17h3.5c1.7 0 2.9-1 3.8-2.3M13.7 9.3C14.6 8 15.8 7 17.5 7H21M18.5 4.5L21 7l-2.5 2.5M18.5 14.5L21 17l-2.5 2.5"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    video: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 11l6-3.5v9L15 13z"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    chart: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
    bulb: '<path d="M9 17.5h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2h-5c0-.8-.4-1.5-1-2z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    warn: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M4 4l16 16M9.9 5.7A9 9 0 0 1 12 5.5C18 5.5 21.5 12 21.5 12a16 16 0 0 1-2.8 3.5M6.2 7.6A15 15 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-1"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7L12 17"/>',
    send: '<path d="M4 12l16-8-5 17-3.5-7z"/>',
    bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 20h4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M4 18l5.5-5.5 4 4 2.5-2.5 4.5 4.5"/>',
    logout: '<path d="M14 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8M10 12h11M17.5 8.5L21 12l-3.5 3.5"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1.2 4.5 3.3 4.8M17 6h3c0 3-1.2 4.5-3.3 4.8M12 14v4M8.5 20.5h7"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>'
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var FILL = { star: 1, bookmark: 1, flag: 1 };
  var clampPct = function (p) { return Math.max(0, Math.min(100, Math.round(p || 0))); };
  function icon(n, cls) {
    var c = [FILL[n] ? 'gg-fillable' : '', cls || ''].filter(Boolean).join(' ');
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (c ? ' class="' + c + '"' : '') + '>' + (P[n] || '') + '</svg>';
  }
  function ring(o) {
    var p = clampPct(o.pct), cls = 'gg-ring' + (o.size && o.size !== 'md' ? ' gg-ring-' + o.size : '') + (p >= 100 ? ' gg-full' : '');
    return '<span class="' + cls + '" style="--p:' + p + '"' + (o.color ? ' data-color="' + esc(o.color) + '"' : '') + ' role="img" aria-label="' + esc(o.aria || p + '%') + '"><span>' + (o.icon ? icon(o.icon) : esc(o.label == null ? p + '%' : o.label)) + '</span></span>';
  }
  function bar(pct, label) { var p = clampPct(pct); return '<div class="gg-bar" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(label || '') + '"><i style="width:' + p + '%"></i></div>'; }
  function mark(g, o) { o = o || {}; return '<span class="gg-mark' + (String(g).length > 1 ? ' gg-2ch' : '') + (o.size === 'lg' ? ' gg-lg' : '') + (o.soft ? ' gg-soft' : '') + '" aria-hidden="true">' + esc(g) + '</span>'; }
  /* ---------- 캐릭터: 앱마다 하나. 표정 happy(기본) · wow(맞음·완료) · sad(틀림) · think(빈 화면·고민) ---------- */
  var K = '#2a2040';
  function spiral(cx, cy, r, turns, start) { var d = '', i, t, a, q; for (i = 0; i <= 40; i++) { t = i / 40; a = start + t * turns * Math.PI * 2; q = r * (1 - t * 0.92); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } return d; }
  function P_(d, fill, w) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + K + '" stroke-width="' + (w || 3.2) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function O_(x, y, rx, ry, fill, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (w === 0 ? '' : ' stroke="' + K + '" stroke-width="' + (w || 3.2) + '"') + '/>'; }
  /** 얼굴: 가운데 x, 눈 높이 y, 눈 사이 반폭 g */
  function face(x, y, g, mood) {
    var L = x - g, R = x + g, s = O_(L - 8, y + 9, 5, 3.2, '#ff7fa8', 0) + O_(R + 8, y + 9, 5, 3.2, '#ff7fa8', 0);
    if (mood === 'wow') return s + P_('M' + (L - 5) + ' ' + (y + 2) + 'q5 -8 10 0M' + (R - 5) + ' ' + (y + 2) + 'q5 -8 10 0') + P_('M' + (x - 7) + ' ' + (y + 6) + 'h14q0 12 -7 12t-7 -12z', '#e4486f', 2.6);
    function eye(cx, up) { return O_(cx, y, 4, 5, K, 0) + '<circle cx="' + (cx + 1.3) + '" cy="' + (y - (up ? 2.6 : 1.8)) + '" r="1.6" fill="#fff"/>'; }
    if (mood === 'sad') return s + eye(L) + eye(R) + P_('M' + (L - 6) + ' ' + (y - 7) + 'l8 -3M' + (R + 6) + ' ' + (y - 7) + 'l-8 -3', '', 2.6) + P_('M' + (x - 5) + ' ' + (y + 13) + 'q5 -6 10 0', '', 2.8) + P_('M' + (R + 9) + ' ' + (y + 4) + 'q5 7 0 9t0 -9z', '#82c7ff', 2);
    if (mood === 'think') return s + eye(L, 1) + eye(R, 1) + P_('M' + (R - 5) + ' ' + (y - 9) + 'q4 -4 9 -1', '', 2.6) + P_('M' + (x - 3) + ' ' + (y + 10) + 'h7', '', 2.8);
    return s + eye(L) + eye(R) + P_('M' + (x - 5.5) + ' ' + (y + 6) + 'q5.5 7 11 0', '', 2.8);
  }
  function arms(l, r, y, mood, c) {   // 만세 / 내린 팔
    return mood === 'wow' ? P_('M' + l + ' ' + y + 'q-12 -4 -13 -17M' + r + ' ' + y + 'q12 -4 13 -17', '', 8.5) + '<path d="M' + l + ' ' + y + 'q-12 -4 -13 -17M' + r + ' ' + y + 'q12 -4 13 -17" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>'
      : P_('M' + l + ' ' + y + 'q-10 3 -9 12M' + r + ' ' + y + 'q10 3 9 12', '', 8.5) + '<path d="M' + l + ' ' + y + 'q-10 3 -9 12M' + r + ' ' + y + 'q10 3 9 12" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
  }
  var feet = function (x, y, g, c) { return O_(x - g, y, 9, 5.5, c) + O_(x + g, y, 9, 5.5, c); };
  var ART = {
    guru: function (m) {
      return P_('M92 84c18 2 22 -20 10 -26', '', 10) + '<path d="M92 84c18 2 22 -20 10 -26" fill="none" stroke="#ff94c2" stroke-width="4" stroke-linecap="round"/>' + P_(spiral(100, 48, 9, 1.7, 1.6), '', 3.4) +
        '<g transform="rotate(-24 36 32)">' + O_(36, 32, 9, 13, '#ff94c2') + '</g><g transform="rotate(24 84 32)">' + O_(84, 32, 9, 13, '#ff94c2') + '</g>' + feet(60, 103, 20, '#ff94c2') + arms(25, 95, 74, m, '#ff94c2') +
        '<circle cx="60" cy="66" r="38" fill="#ff94c2" stroke="' + K + '" stroke-width="3.2"/>' + O_(60, 84, 21, 14, '#ffd3e5', 0) + '<path d="' + spiral(60, 84, 10, 2, 0) + '" fill="none" stroke="#d63f82" stroke-width="3" stroke-linecap="round"/>' + '<path d="' + spiral(60, 40, 7, 1.6, 3) + '" fill="none" stroke="#d63f82" stroke-width="3" stroke-linecap="round"/>' + face(60, 60, 15, m);
    },
    japanese: function (m) {
      return feet(60, 105, 18, '#b7a2ff') + arms(24, 96, 80, m, '#ffffff') + P_('M60 14c9 0 15 7 21 18l20 41c8 17 0 30 -17 30H36c-17 0 -25 -13 -17 -30l20 -41c6 -11 12 -18 21 -18z', '#ffffff') +
        P_('M42 103V84q0 -5 5 -5h26q5 0 5 5v19z', '#4b3f78') + '<path d="M49 86v11M56 86v11" stroke="#7a6cae" stroke-width="2.4" stroke-linecap="round"/>' + O_(44, 40, 2, 3, '#e6e0f2', 0) + O_(74, 34, 2, 3, '#e6e0f2', 0) + face(60, 58, 14, m) +
        '<g transform="rotate(14 72 17)">' + P_('M72 20c-9 -10 -20 -5 -17 3s12 5 17 -1c5 6 14 9 17 1s-8 -13 -17 -3z', '#b7a2ff', 2.8) + O_(72, 21, 4, 4, '#ffd84a', 2.4) + '</g>';
    },
    oracle: function (m) {
      return feet(60, 107, 18, '#2fb98d') + arms(24, 96, 72, m, '#58dfb4') + P_('M24 28v66c0 8 16 14 36 14s36 -6 36 -14V28z', '#58dfb4') + P_('M24 44c0 8 16 14 36 14s36 -6 36 -14', '', 3) + P_('M24 90c0 8 16 14 36 14s36 -6 36 -14', '', 3) +
        O_(60, 28, 36, 13, '#b9f5e0') + O_(60, 28, 20, 6, '#58dfb4', 2.6) + '<path d="M32 62v18" stroke="#c9f9e9" stroke-width="5" stroke-linecap="round"/><circle cx="86" cy="96" r="2.8" fill="#ffd84a" stroke="' + K + '" stroke-width="1.8"/><circle cx="77" cy="99.5" r="2.8" fill="#ff94c2" stroke="' + K + '" stroke-width="1.8"/>' + face(60, 73, 14, m);
    },
    jlpt: function (m) {
      return P_('M60 12c30 0 44 22 44 48 0 30 -16 48 -44 48S16 90 16 60c0 -26 14 -48 44 -48z', '#ff8a4a') + P_('M60 34c-10 -10 -34 -4 -32 20 1 18 16 24 32 24s31 -6 32 -24c2 -24 -22 -30 -32 -20z', '#fff6e6') +
        P_('M36 41q8 -7 17 -1M67 40q9 -6 17 1', '', 4) + face(60, 55, 15, m) + '<path d="M28 88q8 4 9 14M92 88q-8 4 -9 14M22 78q13 2 18 12M98 78q-13 2 -18 12" fill="none" stroke="#ffd84a" stroke-width="3.4" stroke-linecap="round"/>' + O_(60, 93, 13, 11, '#ffd84a', 2.8) + '<text x="60" y="98" text-anchor="middle" font-size="14" font-weight="800" font-family="M PLUS Rounded 1c,Hiragino Sans,sans-serif" fill="' + K + '">合</text>';
    },
    kanji: function (m) {
      return feet(60, 108, 14, '#e4574b') + arms(36, 84, 78, m, '#ff8f84') + P_('M38 46C36 30 48 22 54 6c2 -5 8 -5 9 0 2 10 6 12 12 20 5 7 8 13 7 20z', '#fff6e6') + P_('M54 6c2 -5 8 -5 9 0 2 10 6 12 12 20 -10 -4 -20 -4 -29 1C50 19 52 12 54 6z', K) + '<path d="M56 12q-1 5 -4 9" stroke="#7a6d9c" stroke-width="2.6" stroke-linecap="round"/>' +
        P_('M36 56h48v40q0 11 -11 11H47q-11 0 -11 -11z', '#ff8f84') + P_('M35 45h50q4 0 4 4v5q0 4 -4 4H35q-4 0 -4 -4v-5q0 -4 4 -4z', '#ffd84a') + '<path d="M43 66v20" stroke="#ffc4bd" stroke-width="4" stroke-linecap="round"/>' + face(60, 76, 11, m) + O_(98, 104, 12, 5, K, 0);
    },
    bjt: function (m) {   // 넥타이를 맨 서류 가방
      return feet(60, 106, 20, '#e0a820') + arms(20, 100, 74, m, '#fbd040') + P_('M44 36V26q0 -8 8 -8h16q8 0 8 8v10', '', 7) + '<path d="M44 36V26q0 -8 8 -8h16q8 0 8 8v10" fill="none" stroke="#e0a820" stroke-width="2.6"/>' +
        P_('M30 34h60q12 0 12 12v46q0 12 -12 12H30q-12 0 -12 -12V46q0 -12 12 -12z', '#fbd040') + '<path d="M28 46v16" stroke="#fff0b8" stroke-width="5" stroke-linecap="round"/>' + face(60, 58, 15, m) +
        P_('M46 80l14 6 14 -6 -5 -4H51z', '#ffffff', 2.6) + P_('M56 84h8l4 14 -8 6 -8 -6z', '#e4486f', 2.6);
    },
    aws: function (m) {
      return feet(60, 100, 18, '#4ea6f5') + arms(20, 100, 72, m, '#cfe9ff') + P_('M34 96c-16 0 -24 -10 -24 -21 0 -12 9 -20 20 -21C31 36 44 24 60 24c14 0 25 8 29 21 13 0 22 10 22 25 0 16 -10 26 -26 26z', '#cfe9ff') + '<path d="M38 50q3 -13 16 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M34 90h50q14 0 19 -10" fill="none" stroke="#82c7ff" stroke-width="5" stroke-linecap="round"/>' + face(60, 66, 15, m) +
        P_('M91 8L79 26h9l-4 14 15 -20h-9z', '#ffd84a', 2.8);
    }
  };
  ART.hub = ART.korean = ART.guru;
  function mascotArt(app, mood) { return O_(60, 113, 30, 4, 'rgba(42,32,64,.16)', 0) + '<g class="gg-bob">' + (ART[app] || ART.guru)(mood || 'happy') + '</g>'; }
  function appId() { return (typeof document !== 'undefined' && document.documentElement.dataset.app) || 'hub'; }
  function mascot(o) { o = o || {}; return '<svg viewBox="0 0 120 120" aria-hidden="true" class="gg-mascot' + (o.size && o.size !== 'md' ? ' gg-' + o.size : '') + '">' + mascotArt(o.app || appId(), o.mood) + '</svg>'; }
  /** 홈 첫 화면. title·note·btns 는 HTML. art 로 캐릭터 그림을 바꿀 수 있음(한국어 앱의 진화) */
  function today(o) { return '<section class="gg-today"' + (o.color ? ' data-color="' + esc(o.color) + '"' : '') + '>' + (o.art || mascot({ app: o.app, mood: o.pct >= 100 ? 'wow' : 'happy' })) + '<div class="gg-today-text"><h1>' + o.title + '</h1>' + (o.note ? '<p>' + o.note + '</p>' : '') + '</div>' + ring({ pct: o.pct, size: 'lg', label: o.label }) + (o.btns ? '<div class="gg-btns">' + o.btns + '</div>' : '') + '</section>'; }
  /** 캐릭터 말풍선. html 은 HTML */
  function say(html, o) { o = o || {}; return '<div class="gg-say">' + (o.art || mascot(o)) + '<div class="gg-say-text">' + html + '</div></div>'; }
  /** 학습 블록. title·html·end 는 HTML */
  function block(title, html, end) { return '<section class="gg-panel"><div class="gg-panel-head"><h2>' + title + '</h2>' + (end ? '<div>' + end + '</div>' : '') + '</div>' + html + '</section>'; }
  /** 점수에 맞는 표정 */
  function moodOf(pct) { return pct >= 60 ? 'wow' : pct >= 30 ? 'happy' : 'sad'; }

  var TX = {
    ko: { hub: '모든 앱 보기', theme: '밝기 바꾸기', lang: '日本語に切り替え', back: '뒤로', close: '닫기', menu: '주 메뉴', streak: function (n) { return n + '일 연속 학습'; } },
    ja: { hub: 'アプリ一覧', theme: '明るさを切り替え', lang: '한국어로 바꾸기', back: '戻る', close: '閉じる', menu: 'メインメニュー', streak: function (n) { return n + '日連続'; } }
  };
  var L = function () { return TX[document.documentElement.lang === 'ja' ? 'ja' : 'ko']; };
  function hubButton() { return '<a class="gg-hub" href="/" aria-label="' + L().hub + '" title="' + L().hub + '">' + icon('grid') + '</a>'; }
  function streak(n) { return '<span class="gg-streak" title="' + L().streak(n) + '" aria-label="' + L().streak(n) + '">' + icon('flame') + '<span>' + n + '</span></span>'; }
  function langButton(lang) { return '<button type="button" class="gg-lang" data-gg="lang" aria-label="' + L().lang + '"><span lang="ja"' + (lang === 'ja' ? ' class="on"' : '') + '>あ</span><span lang="ko"' + (lang === 'ko' ? ' class="on"' : '') + '>가</span></button>'; }
  function themeButton() { return '<button type="button" class="gg-icon-btn" data-gg="theme" aria-label="' + L().theme + '" title="' + L().theme + '">' + icon('moon') + '</button>'; }
  function item(i, withIcon) { return '<a href="' + esc(i.href) + '"' + (i.on ? ' aria-current="page"' : '') + '>' + (withIcon ? icon(i.icon) : '') + '<span>' + esc(i.label) + '</span>' + (withIcon && i.dot ? '<span class="gg-dot">' + esc(i.dot) + '</span>' : '') + '</a>'; }
  function topbar(o) {
    return '<header class="gg-top"><div class="gg-top-in"><a class="gg-brand" href="' + esc(o.home || '#/') + '">' + (o.markHTML || mark(o.glyph)) + '<span>' + esc(o.name) + '</span></a>' +
      (o.nav ? '<nav class="gg-nav" aria-label="' + L().menu + '">' + o.nav.map(function (i) { return item(i, false); }).join('') + '</nav>' : '') +
      '<div class="gg-top-end">' + (o.end || '') + (o.streak != null ? streak(o.streak) : '') + (o.hub === false ? '' : hubButton()) + (o.lang ? langButton(o.lang) : '') + themeButton() + '</div></div></header>';
  }
  function tabbar(items) { return '<nav class="gg-tabbar" aria-label="' + L().menu + '">' + items.map(function (i) { return item(i, true); }).join('') + '</nav>'; }
  function pagehead(o) {
    return '<div class="gg-pagehead">' + (o.back ? '<a class="gg-icon-btn" href="' + esc(o.back) + '" aria-label="' + L().back + '">' + icon('back') + '</a>' : '') +
      '<div class="gg-titles"><h1>' + (o.titleHTML || esc(o.title)) + '</h1>' + (o.sub ? '<p>' + esc(o.sub) + '</p>' : '') + '</div>' + (o.end || '') + '</div>';
  }

  /* ---------- 동작 ---------- */
  function isDark() { var t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; }
  function paintTheme() {
    var c = getComputedStyle(document.documentElement).getPropertyValue('--gg-bg').trim();
    if (c) document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.removeAttribute('media'); m.content = c; });
  }
  /** 화면 언어에 맞는 이름으로 홈 화면에 추가되도록 manifest 를 바꿔 끼움 */
  function paintApp() {
    var l = document.documentElement.lang === 'ja' ? 'ja' : 'ko', m = document.querySelector('link[rel=manifest]'), a = document.querySelector('meta[name=apple-mobile-web-app-title]');
    if (m) { var h = m.getAttribute('href').replace(/manifest\.(ko|ja)\./, 'manifest.' + l + '.'); if (h !== m.getAttribute('href')) m.setAttribute('href', h); }
    if (a && a.dataset[l]) { a.content = a.dataset[l]; var n = document.querySelector('meta[name=application-name]'); if (n) n.content = a.content; }
  }
  /** 홈 화면에 추가 안내. 브라우저가 바로 설치할 수 있으면 버튼, 아니면 누르는 순서 */
  var installEvt = null;
  function install() {
    var ja = document.documentElement.lang === 'ja', a = document.querySelector('meta[name=apple-mobile-web-app-title]'), img = document.querySelector('link[rel=apple-touch-icon]');
    var ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), phone = ios || /Android/.test(ua), name = esc(a ? a.content : document.title);
    var steps = ios ? (ja ? ['Safariの共有ボタンを押します（見えないときは「…」の中）', '「ホーム画面に追加」を選びます', '「追加」を押します'] : ['Safari의 공유 버튼을 눌러요(안 보이면 ‘…’ 안에 있어요)', '‘홈 화면에 추가’를 골라요', '‘추가’를 눌러요'])
      : /Android/.test(ua) ? (ja ? ['ブラウザのメニュー（︙）を開きます', '「ホーム画面に追加」か「アプリをインストール」を選びます'] : ['브라우저 메뉴(︙)를 열어요', '‘홈 화면에 추가’ 또는 ‘앱 설치’를 골라요'])
        : (ja ? ['ChromeやEdgeはアドレスバー右のインストールアイコンを押します', 'MacのSafariは「ファイル」から「Dockに追加」を選びます'] : ['Chrome이나 Edge는 주소창 오른쪽의 설치 아이콘을 눌러요', 'Mac의 Safari는 ‘파일’에서 ‘Dock에 추가’를 골라요']);
    var s = sheet({ title: ja ? 'ホーム画面に追加' : '홈 화면에 추가', html: '<div class="gg-stack"><div class="gg-install">' + (img ? '<img src="' + esc(img.getAttribute('href')) + '" alt="">' : '') + '<div><b>' + name + '</b><small>' + (ja ? 'この名前とアイコンで追加されます' : '이 이름과 아이콘으로 추가돼요') + '</small></div></div><div data-act></div></div>' });
    var box = s.el.querySelector('[data-act]');
    function draw() {
      if (!installEvt) { box.innerHTML = '<div class="gg-prose">' + (phone ? '<ol>' : '<ul>') + steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + (phone ? '</ol></div>' : '</ul></div>'); return; }
      box.innerHTML = '<button type="button" class="gg-btn gg-primary gg-block">' + (ja ? '追加する' : '추가하기') + '</button>';
      box.firstChild.onclick = function () { var e = installEvt; installEvt = null; e.prompt(); e.userChoice.then(function (r) { if (r.outcome === 'accepted') s.close(); else draw(); }); };
    }
    draw(); install.redraw = draw;
  }
  function initTheme() { try { var t = JSON.parse(localStorage.getItem('kk-theme')); if (t) document.documentElement.dataset.theme = t; } catch (e) {} }
  function toggleTheme() { var t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('kk-theme', JSON.stringify(t)); } catch (e) {} paintTheme(); }
  var toastT;
  function toast(msg) {
    var e = document.querySelector('.gg-toast[data-gg]');
    if (!e) { e = document.createElement('div'); e.className = 'gg-toast'; e.dataset.gg = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.textContent = msg; void e.offsetWidth; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, 2600);
  }
  /** 시트(폰) · 가운데 창(넓은 화면). 닫기: 바깥 누르기, Esc, 닫기 버튼 */
  function sheet(o) {
    var prev = document.activeElement, w = document.createElement('div');
    w.innerHTML = '<div class="gg-scrim"></div><section class="gg-sheet" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '" tabindex="-1"><div class="gg-sheet-head"><h2>' + esc(o.title) + '</h2><button type="button" class="gg-icon-btn" data-gg="close" aria-label="' + L().close + '">' + icon('x') + '</button></div><div>' + (o.html || '') + '</div></section>';
    document.body.appendChild(w);
    var sc = w.firstChild, sh = w.lastChild, open = true;
    function close() { if (!open) return; open = false; sc.classList.remove('open'); sh.classList.remove('open'); removeEventListener('keydown', key); setTimeout(function () { w.remove(); }, 320); if (prev && prev.focus) prev.focus(); if (o.onClose) o.onClose(); }
    function key(e) {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      var f = sh.querySelectorAll('a[href],button:not(:disabled),input,select,textarea,[tabindex="0"]'), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === sh)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    sc.onclick = close; w.querySelector('[data-gg=close]').onclick = close; addEventListener('keydown', key);
    void sh.offsetWidth; sc.classList.add('open'); sh.classList.add('open'); sh.focus({ preventScroll: true });
    return { el: sh, close: close };
  }
  if (typeof document !== 'undefined') {
    initTheme();
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-gg=theme]'); if (b) toggleTheme(); });
    addEventListener('load', paintTheme);
    addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; if (install.redraw) install.redraw(); });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(paintApp).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    addEventListener('load', function () {
      paintApp();
      if (!/[?&]install=1/.test(location.search)) return;      // 허브의 '홈 화면에 추가' 에서 넘어옴. 주소는 앱 첫 화면으로 되돌림
      history.replaceState(history.state, '', location.pathname + location.hash); install();
    });
  }
  root.GGUI = { icons: P, fillable: FILL, esc: esc, icon: icon, ring: ring, bar: bar, mark: mark, mascot: mascot, mascotArt: mascotArt, appId: appId, moodOf: moodOf, install: install, today: today, say: say, block: block, streak: streak, hubButton: hubButton, langButton: langButton, themeButton: themeButton, topbar: topbar, tabbar: tabbar, pagehead: pagehead, toast: toast, sheet: sheet, toggleTheme: toggleTheme, initTheme: initTheme, isDark: isDark, text: L };
})(typeof window !== 'undefined' ? window : globalThis);
