/* ===== 실행·채점 엔진 (브라우저/노드 공용) ===== */
var ENG = (function () {
  var SQL = null;
  function freshDB(setup) {
    var db = new SQL.Database();
    ORA.install(db);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec(SEED_SQL);
    if (setup) db.exec(ORA.translate(setup));
    return db;
  }
  function runAll(db, sql) {
    var out = [], t = ORA.translate(sql);
    var it = db.iterateStatements(t), r;
    try {
    while (!(r = it.next()).done) {
      var st = r.value;
      var src = (st.getSQL ? st.getSQL() : '').trim();
      var cols = st.getColumnNames();
      if (cols.length) {
        var rows = [];
        while (st.step()) rows.push(st.get());
        out.push({ columns: cols, values: rows, sql: src });
      } else {
        st.step();
        var verb = (src.match(/^\s*(\w+)/) || [, ''])[1].toUpperCase();
        out.push({ msg: verb, n: db.getRowsModified(), sql: src });
      }
    }
    } catch (err) { try { err.partial = out; } catch (x) {} throw err; }
    return out;
  }
  function lastSet(list) { for (var i = list.length - 1; i >= 0; i--) if (list[i].columns) return list[i]; return null; }
  function norm(v) {
    if (v === null || v === undefined) return '∅';
    if (typeof v === 'number') return String(Math.round(v * 1e4) / 1e4);
    var s = String(v); if (/^-?\d+(\.\d+)?$/.test(s.trim())) return String(Math.round(Number(s) * 1e4) / 1e4);
    return s;
  }
  function project(rs, cols) { return rs.values.map(function (r) { return (cols ? cols.map(function (c) { return r[c]; }) : r).map(norm).join('␟'); }); }
  function gradeSQL(step, userSql) {
    var r = { ok: false };
    var udb = freshDB(step.setup), edb = freshDB(step.setup);
    try {
      var ulist;
      try { ulist = runAll(udb, userSql); } catch (e) { r.err = e; return r; }
      r.list = ulist;
      var uOut, eOut;
      if (step.check) {
        try { uOut = lastSet(runAll(udb, step.check)); } catch (e) { r.msg = '결과를 확인하는 중에 문제가 생겼어요. 테이블·열 이름이 문제와 같은지 확인하세요.'; return r; }
      } else {
        uOut = lastSet(ulist);
        if (!uOut) { r.msg = '조회 결과가 없어요. SELECT 문으로 끝나야 채점할 수 있어요.'; return r; }
      }
      var elist = runAll(edb, step.sol);
      eOut = step.check ? lastSet(runAll(edb, step.check)) : lastSet(elist);
      r.uOut = uOut; r.eOut = eOut;
      if (uOut.columns.length !== eOut.columns.length) { r.msg = '열 개수가 달라요. 기대: ' + eOut.columns.length + '개, 내 결과: ' + uOut.columns.length + '개. 문제에서 요구한 열만 골랐는지 확인하세요.'; return r; }
      if (uOut.values.length !== eOut.values.length) { r.msg = '행 수가 달라요. 기대: ' + eOut.values.length + '행, 내 결과: ' + uOut.values.length + '행. 조건(WHERE/HAVING/JOIN)을 다시 보세요.'; return r; }
      var a = project(uOut), b = project(eOut);
      if (a.slice().sort().join('\n') !== b.slice().sort().join('\n')) {
        var ac = a.map(function (x) { return x.split('␟').sort().join('␟'); }).sort().join('\n');
        var bc = b.map(function (x) { return x.split('␟').sort().join('␟'); }).sort().join('\n');
        r.msg = ac === bc ? '값은 맞는데 열의 순서가 달라요. 문제에 적힌 순서대로 SELECT해 보세요.' : '행 수는 맞지만 값이 달라요. 계산식이나 조건을 다시 확인하세요.';
        return r;
      }
      if (step.ord) {
        var key = step.ordKey || null;
        if (project(uOut, key).join('\n') !== project(eOut, key).join('\n')) { r.msg = '내용은 맞는데 정렬 순서가 달라요. ORDER BY를 확인하세요.'; return r; }
      }
      r.ok = true; return r;
    } finally { try { udb.close(); edb.close(); } catch (e) {} }
  }
  function normFill(s) { return String(s).trim().replace(/\s+/g, ' ').replace(/\s*;\s*$/, ';').replace(/\s*=\s*/g, '=').replace(/\s*,\s*/g, ',').toLowerCase(); }
  function gradeFill(step, val) {
    var a = normFill(val), b = String(val).trim().replace(/\s+/g, ' ').toLowerCase();
    return step.ans.some(function (p) { var re = new RegExp(p, 'i'); return re.test(a) || re.test(b); });
  }
  /** 한 줄 SQL 을 절마다 줄을 나눠 보기 좋게. 빈칸만 바꾸고 글자는 그대로 (이미 여러 줄이면 손대지 않음) */
  function fmtSQL(src) {
    src = String(src).trim();
    if (/\n/.test(src) || !/^(SELECT|WITH|INSERT|UPDATE|DELETE|CREATE|MERGE|ALTER)\b/i.test(src)) return src;
    var tk = src.match(/--[^\n]*|\/\*[\s\S]*?\*\/|q'\[[\s\S]*?\]'|q'\{[\s\S]*?\}'|q'\([\s\S]*?\)'|q'<[\s\S]*?>'|'(?:[^']|'')*'|"[^"]*"|\s+|[A-Za-z_][\w$#]*|[\s\S]/gi).map(function (t) { return /^\s+$/.test(t) ? ' ' : t; });
    var up = tk.map(function (t) { return t.toUpperCase(); }), out = '', st = [{ ind: 0, sub: true }], i;
    function next(k, n) { for (n = n || 1; n > 0; n--) do k++; while (tk[k] === ' '); return up[k] || ''; }
    function prevIs(re) { for (var k = i - 1; k >= 0 && tk[k] === ' '; k--); return re.test(up[k] || ''); }
    function pad(n) { return new Array(n + 1).join(' '); }
    function nl(n) { out = out.replace(/ +$/, ''); if (out && !/\n$/.test(out)) out += '\n'; out += pad(n); }
    // i 번째에서 같은 깊이의 끝(다음 절)까지 글자 수와 쉼표 수
    function span(k, stop) { var d = 0, n = 0, c = 0; for (; k < tk.length; k++) { if (tk[k] === '(') d++; else if (tk[k] === ')') { if (!d) break; d--; } else if (!d && (tk[k] === ';' || stop.test(up[k]))) break; if (!d && tk[k] === ',') c++; n += tk[k].length; } return { n: n, c: c }; }
    for (i = 0; i < tk.length; i++) {
      var f = st[st.length - 1], t = tk[i], u = up[i];
      if (t === '(') {
        var nx = next(i), kind = /^(SELECT|WITH)$/.test(nx) ? 'q' : f.table && st.length === 1 && span(i + 1, /^$/).n > 40 ? 'cols' : '';
        out += t; st.push({ ind: kind ? f.ind + 2 : f.ind, sub: kind === 'q', cols: kind === 'cols', open: f.ind, brk: !!kind });
        if (kind) { nl(f.ind + 2); while (tk[i + 1] === ' ') i++; }
        continue;
      }
      if (t === ')' && st.length > 1) { st.pop(); if (f.brk) nl(f.open); out += t; continue; }
      if (t === ',' && (f.cols || f.list)) { out += t; nl(f.ind + (f.list || 0)); while (tk[i + 1] === ' ') i++; continue; }
      if (t === ',' && f.with) { out += t; nl(f.ind); while (tk[i + 1] === ' ') i++; continue; }
      if (t === ';') { out += t; st = [{ ind: 0, sub: true }]; if (next(i)) { nl(0); while (tk[i + 1] === ' ') i++; } continue; }
      if (t === ' ') { if (!/(^|\s)$/.test(out)) out += ' '; continue; }
      if (f.sub) {
        var join = /^(JOIN|LEFT|RIGHT|FULL|INNER|CROSS|NATURAL)$/.test(u) && (u === 'JOIN' ? !prevIs(/^(LEFT|RIGHT|FULL|INNER|CROSS|NATURAL|OUTER)$/) : /^(JOIN|OUTER|LEFT|RIGHT|FULL|INNER)$/.test(next(i)) && !prevIs(/^NATURAL$/));
        var clause = /^(FROM|WHERE|HAVING|FETCH|OFFSET|UNION|INTERSECT|MINUS|EXCEPT|VALUES|SET|START|CONNECT)$/.test(u) || (/^(GROUP|ORDER)$/.test(u) && next(i) === 'BY') || join;
        if (u === 'FROM' && f.del) clause = false;
        if (u === 'SET' && !f.upd) clause = false;
        if (u === 'START' && next(i) !== 'WITH') clause = false;
        if (u === 'SELECT') {
          if (f.with || f.sel || f.table || f.ins) nl(f.ind);
          f.sel = true; f.with = f.table = f.ins = false; var sp = span(i + 1, /^(FROM|INTO)$/); f.list = sp.c && sp.n > 46 ? 7 : 0; f.cond = false;
        } else if (u === 'WITH' && !f.sel) f.with = true;
        else if (u === 'CREATE') f.table = true; else if (u === 'UPDATE') f.upd = true; else if (u === 'DELETE') f.del = true; else if (u === 'INSERT') f.ins = true;
        else if (clause) {
          nl(f.ind); f.list = 0; f.cond = /^(WHERE|HAVING)$/.test(u) || join; f.del = false;
          if (u === 'SET') { var q = span(i + 1, /^WHERE$/); if (q.c && q.n > 46) f.list = 4; }
        } else if (/^(AND|OR)$/.test(u) && f.cond) { if (f.btw && u === 'AND') f.btw = false; else nl(f.ind + 2); }
        if (u === 'BETWEEN') f.btw = true;
      }
      out += t;
    }
    return out.replace(/[ \t]+\n/g, '\n').trim();
  }
  return { fmtSQL: fmtSQL, set: function (s) { SQL = s; }, ready: function () { return !!SQL; }, freshDB: freshDB, runAll: runAll, lastSet: lastSet, gradeSQL: gradeSQL, gradeFill: gradeFill };
})();
if (typeof module !== 'undefined') module.exports = ENG;
