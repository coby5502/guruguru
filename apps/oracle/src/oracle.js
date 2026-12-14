/* ===== Oracle 흉내 레이어: SQLite 위에 Oracle 함수·문법 일부를 얹는다 ===== */
var ORA = (function () {
  var MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  var DY = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function isDateStr(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}(:\d{2})?)?$/.test(v); }
  function parseD(v) {
    if (v == null) return null;
    var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2})(?::(\d{2}))?)?$/);
    if (!m) return null;
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)));
  }
  function fmtD(d, withTime) {
    var s = d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1, 2) + '-' + pad(d.getUTCDate(), 2);
    if (withTime) s += ' ' + pad(d.getUTCHours(), 2) + ':' + pad(d.getUTCMinutes(), 2) + ':' + pad(d.getUTCSeconds(), 2);
    return s;
  }
  function hasTime(d) { return d.getUTCHours() || d.getUTCMinutes() || d.getUTCSeconds(); }
  function variadic(fn) { try { Object.defineProperty(fn, 'length', { value: -1 }); } catch (e) {} return fn; }
  function toCharDate(d, f) {
    var segs = String(f).split('"');
    return segs.map(function (s, i) { return i % 2 ? s : toCharDate1(d, s); }).join('');
  }
  function toCharDate1(d, f) {
    var out = f.replace(/YYYY|RRRR|YY|RR|MONTH|MON|MM|DDD|DD|DY|DAY|D|HH24|HH12|HH|MI|SS|AM|PM|Q/gi, function (t) {
      var T = t.toUpperCase();
      var h = d.getUTCHours();
      switch (T) {
        case 'YYYY': case 'RRRR': return String(d.getUTCFullYear());
        case 'YY': case 'RR': return pad(d.getUTCFullYear() % 100, 2);
        case 'MONTH': return ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][d.getUTCMonth()];
        case 'MON': return MON[d.getUTCMonth()];
        case 'MM': return pad(d.getUTCMonth() + 1, 2);
        case 'DD': return pad(d.getUTCDate(), 2);
        case 'DDD': var s = Date.UTC(d.getUTCFullYear(), 0, 1); return pad(Math.floor((d - s) / 864e5) + 1, 3);
        case 'DY': return DY[d.getUTCDay()];
        case 'DAY': return ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'][d.getUTCDay()];
        case 'D': return String(d.getUTCDay() + 1);
        case 'HH24': return pad(h, 2);
        case 'HH12': case 'HH': return pad(h % 12 === 0 ? 12 : h % 12, 2);
        case 'MI': return pad(d.getUTCMinutes(), 2);
        case 'SS': return pad(d.getUTCSeconds(), 2);
        case 'AM': case 'PM': return h < 12 ? 'AM' : 'PM';
        case 'Q': return String(Math.floor(d.getUTCMonth() / 3) + 1);
      }
      return t;
    });
    return out;
  }
  function toCharNum(n, f) {
    var F = f.toUpperCase();
    var cur = F.indexOf('$') >= 0 ? '$' : (F.indexOf('L') >= 0 ? '₩' : '');
    var body = F.replace(/[$L]/g, '').replace(/^FM/, '');
    var dec = body.indexOf('.') >= 0 ? body.split('.')[1].length : 0;
    var comma = body.indexOf(',') >= 0;
    var lead0 = body.replace(/,/g, '').match(/^0+/);
    var neg = n < 0; var a = Math.abs(n);
    var s = a.toFixed(dec);
    var ip = s.split('.')[0], fp = s.split('.')[1];
    var minInt = lead0 ? body.split('.')[0].replace(/,/g, '').length : 1;
    while (ip.length < minInt) ip = '0' + ip;
    if (comma) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var digits = body.split('.')[0].replace(/,/g, '').length;
    if (String(Math.floor(a)).length > digits) return '#'.repeat(F.length + 1);
    return (neg ? '-' : '') + cur + ip + (fp ? '.' + fp : '');
  }
  function oraRound(n, d, trunc) {
    if (n == null) return null;
    if (isDateStr(n)) {
      var dt = parseD(n), f = (d || 'DD').toUpperCase();
      var y = dt.getUTCFullYear(), m = dt.getUTCMonth(), day = dt.getUTCDate();
      if (f === 'MM' || f === 'MONTH' || f === 'MON') { if (!trunc && day >= 16) m++; return fmtD(new Date(Date.UTC(y, m, 1))); }
      if (f === 'YYYY' || f === 'YEAR' || f === 'YY') { if (!trunc && m >= 6) y++; return fmtD(new Date(Date.UTC(y, 0, 1))); }
      if (!trunc && dt.getUTCHours() >= 12) day++;
      return fmtD(new Date(Date.UTC(y, m, day)));
    }
    n = Number(n); d = d == null ? 0 : Number(d);
    var p = Math.pow(10, d);
    var v = trunc ? (n < 0 ? Math.ceil(n * p) : Math.floor(n * p)) / p : Math.sign(n) * Math.round(Math.abs(n) * p) / p;
    return +v.toFixed(Math.max(0, d));
  }
  function decode() {
    var a = arguments, x = a[0];
    for (var i = 1; i + 1 < a.length; i += 2) { if (a[i] === x || (a[i] == null && x == null)) return a[i + 1]; }
    return a.length % 2 === 0 ? a[a.length - 1] : null;
  }
  function addMonths(dv, n) {
    var d = parseD(dv); if (!d) return null;
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + Number(n), day = d.getUTCDate();
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    var origLast = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    var nd = new Date(Date.UTC(y, m, (day === origLast) ? last : Math.min(day, last), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()));
    return fmtD(nd, hasTime(nd));
  }
  function monthsBetween(a, b) {
    var x = parseD(a), y = parseD(b); if (!x || !y) return null;
    var lx = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate() === x.getUTCDate();
    var ly = new Date(Date.UTC(y.getUTCFullYear(), y.getUTCMonth() + 1, 0)).getUTCDate() === y.getUTCDate();
    var months = (x.getUTCFullYear() - y.getUTCFullYear()) * 12 + (x.getUTCMonth() - y.getUTCMonth());
    if (x.getUTCDate() === y.getUTCDate() || (lx && ly)) return months;
    return +(months + (x.getUTCDate() - y.getUTCDate()) / 31).toFixed(8);
  }
  var FN = {
    NVL: function (a, b) { return a == null || a === '' ? b : a; },
    NVL2: function (a, b, c) { return a == null || a === '' ? c : b; },
    DECODE: variadic(decode),
    INITCAP: function (s) { return s == null ? null : String(s).toLowerCase().replace(/(^|[^a-z0-9])([a-z])/g, function (m, p, c) { return p + c.toUpperCase(); }); },
    LPAD: variadic(function (s, n, p) { if (s == null) return null; s = String(s); p = p == null ? ' ' : String(p); n = Number(n); if (s.length >= n) return s.slice(0, n); var f = ''; while (f.length < n - s.length) f += p; return f.slice(0, n - s.length) + s; }),
    RPAD: variadic(function (s, n, p) { if (s == null) return null; s = String(s); p = p == null ? ' ' : String(p); n = Number(n); if (s.length >= n) return s.slice(0, n); var f = ''; while (f.length < n - s.length) f += p; return s + f.slice(0, n - s.length); }),
    CONCAT: function (a, b) { return (a == null ? '' : String(a)) + (b == null ? '' : String(b)); },
    MOD: function (a, b) { if (a == null || b == null) return null; b = Number(b); return b === 0 ? Number(a) : Number(a) % b; },
    REMAINDER: function (a, b) { return Number(a) - Number(b) * Math.round(Number(a) / Number(b)); },
    CEIL: function (a) { return a == null ? null : Math.ceil(a); },
    FLOOR: function (a) { return a == null ? null : Math.floor(a); },
    POWER: function (a, b) { return Math.pow(a, b); },
    SQRT: function (a) { return Math.sqrt(a); },
    SIGN: function (a) { return Math.sign(a); },
    ROUND: variadic(function (n, d) { return oraRound(n, d, false); }),
    TRUNC: variadic(function (n, d) { return oraRound(n, d, true); }),
    INSTR: variadic(function (s, sub, pos, occ) {
      if (s == null || sub == null) return null; s = String(s); sub = String(sub); pos = pos == null ? 1 : Number(pos); occ = occ == null ? 1 : Number(occ);
      var i = pos - 2, found = 0;
      while (found < occ) { i = s.indexOf(sub, i + 1); if (i < 0) return 0; found++; }
      return i + 1;
    }),
    TO_CHAR: variadic(function (v, f) {
      if (v == null) return null;
      if (isDateStr(v)) { var d = parseD(v); return toCharDate(d, f || 'DD-MON-RR'); }
      if (f && typeof v === 'number') return toCharNum(v, f);
      return String(v);
    }),
    TO_NUMBER: variadic(function (s) { if (s == null) return null; var n = Number(String(s).replace(/[,$₩\s]/g, '')); if (isNaN(n)) throw new Error('ORA-01722: invalid number'); return n; }),
    TO_DATE: variadic(function (s, f) {
      if (s == null) return null; s = String(s); f = (f || 'YYYY-MM-DD').toUpperCase();
      var parts = {}, re = '', keys = [];
      f.replace(/YYYY|RR|YY|MM|DD|HH24|MI|SS|MON|[^A-Z]+/g, function (t) {
        if (/^[^A-Z]+$/.test(t)) { re += t.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); return t; }
        keys.push(t); re += (t === 'YYYY' ? '(\\d{4})' : t === 'MON' ? '([A-Za-z]{3})' : '(\\d{1,2})'); return t;
      });
      var m = s.match(new RegExp('^' + re + '$'));
      if (!m) throw new Error('ORA-01861: literal does not match format string');
      keys.forEach(function (k, i) { parts[k] = m[i + 1]; });
      var y = parts.YYYY ? +parts.YYYY : parts.RR ? (+parts.RR < 50 ? 2000 + +parts.RR : 1900 + +parts.RR) : parts.YY ? 2000 + +parts.YY : 2000;
      var mo = parts.MM ? +parts.MM - 1 : parts.MON ? MON.indexOf(parts.MON.toUpperCase()) : 0;
      var d = new Date(Date.UTC(y, mo, parts.DD ? +parts.DD : 1, parts.HH24 ? +parts.HH24 : 0, parts.MI ? +parts.MI : 0, parts.SS ? +parts.SS : 0));
      return fmtD(d, hasTime(d));
    }),
    ADD_MONTHS: addMonths,
    MONTHS_BETWEEN: monthsBetween,
    LAST_DAY: function (v) { var d = parseD(v); if (!d) return null; return fmtD(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))); },
    NEXT_DAY: function (v, day) {
      var d = parseD(v); if (!d) return null; var idx = DY.indexOf(String(day).toUpperCase().slice(0, 3));
      do { d = new Date(d.getTime() + 864e5); } while (d.getUTCDay() !== idx);
      return fmtD(d);
    },
    ORA_SYSDATE: function () { return fmtD(new Date(), false); },
    DATE_DIFF_DAYS: function (a, b) { var x = parseD(a), y = parseD(b); return (x && y) ? (x - y) / 864e5 : null; },
    DATE_ADD_DAYS: function (a, n) { var x = parseD(a); if (!x) return null; var d = new Date(x.getTime() + Number(n) * 864e5); return fmtD(d, hasTime(d)); },
    NULLIF: function (a, b) { return a === b ? null : a; }
  };

  function install(db) {
    Object.keys(FN).forEach(function (k) { db.create_function(k, FN[k]); });
  }

  // 문자열/주석을 건드리지 않고 바깥 SQL만 변환
  function mapOutside(sql, fn) {
    var out = '', i = 0, buf = '';
    while (i < sql.length) {
      var c = sql[i];
      if (c === "'" ) { out += fn(buf); buf = ''; var j = i + 1; while (j < sql.length) { if (sql[j] === "'" && sql[j + 1] === "'") { j += 2; continue; } if (sql[j] === "'") break; j++; } out += sql.slice(i, j + 1); i = j + 1; continue; }
      if (c === '-' && sql[i + 1] === '-') { out += fn(buf); buf = ''; var k = sql.indexOf('\n', i); if (k < 0) k = sql.length; out += sql.slice(i, k); i = k; continue; }
      if (c === '"') { out += fn(buf); buf = ''; var q = sql.indexOf('"', i + 1); if (q < 0) q = sql.length - 1; out += sql.slice(i, q + 1); i = q + 1; continue; }
      buf += c; i++;
    }
    return out + fn(buf);
  }
  function translate(sql) {
    // DATE '2024-01-01' 리터럴
    sql = sql.replace(/\bDATE\s+'(\d{4}-\d{2}-\d{2})'/gi, "'$1'");
    sql = mapOutside(sql, function (s) {
      return s
        .replace(/\bOFFSET\s+(\d+)\s+ROWS?\s+FETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+(?:ONLY|WITH\s+TIES)/gi, 'LIMIT $2 OFFSET $1')
        .replace(/\bFETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY/gi, 'LIMIT $1')
        .replace(/\bOFFSET\s+(\d+)\s+ROWS?\b/gi, 'LIMIT -1 OFFSET $1')
        .replace(/\bMINUS\b/gi, 'EXCEPT')
        .replace(/\bSYSDATE\b(?!\s*\()/gi, 'ORA_SYSDATE()')
        .replace(/\bVARCHAR2\b/gi, 'VARCHAR2')
        .replace(/\bCOMMIT\s+WORK\b/gi, 'COMMIT');
    });
    return sql;
  }
  // 실제 Oracle 이었다면 달랐을 부분을 가볍게 알려준다
  function notes(sql) {
    var n = [];
    if (/\bROWNUM\b/i.test(sql)) n.push('ROWNUM은 이 연습 엔진에서 지원하지 않아요. 상위 N건은 FETCH FIRST n ROWS ONLY로 연습하세요.');
    if (/\(\+\)/.test(sql)) n.push('(+) 외부조인 표기는 이 엔진에서 지원하지 않아요. 시험에는 나오니 이론으로 익히고, 실습은 LEFT/RIGHT OUTER JOIN으로 해 보세요.');
    if (/\bWITH\s+TIES\b/i.test(sql)) n.push('WITH TIES는 이 엔진에서 ONLY처럼 동작해요. 실제 Oracle에서는 동점 행까지 함께 나옵니다.');
    if (/\bCREATE\s+SEQUENCE\b|\.NEXTVAL\b|\.CURRVAL\b/i.test(sql)) n.push('시퀀스(SEQUENCE)는 이 엔진에서 지원하지 않아요. 이론 카드와 퀴즈로 익혀 주세요.');
    if (/\bMERGE\s+INTO\b/i.test(sql)) n.push('MERGE는 이 엔진에서 실행되지 않아요. 문법은 이론 카드에 정리해 두었어요.');
    if (/\bRIGHT\s+(OUTER\s+)?JOIN\b|\bFULL\s+(OUTER\s+)?JOIN\b/i.test(sql)) n.push('');
    return n.filter(Boolean);
  }
  return { install: install, translate: translate, notes: notes, FN: FN };
})();
if (typeof module !== 'undefined') module.exports = ORA;
