/* ===== 커리큘럼 1: 입문 + OCA SQL (1Z0-071 범위) ===== */
var LEVELS = [
  { id: 'base', name: '입문', badge: 'START', exam: '왕초보 기초', desc: 'DB가 뭔지, 표를 어떻게 읽는지, 첫 SELECT까지.' },
  { id: 'sql', name: 'OCA · SQL', badge: '1Z0-071', exam: 'Oracle Database SQL Associate', desc: '시험의 기반이 되는 Oracle SQL 전 범위. 실제 쿼리를 쳐 보며 익힙니다.' },
  { id: 'dba', name: 'OCA · DBA', badge: '1Z0-182', exam: 'Oracle AI Database Administration Associate', desc: '아키텍처, 인스턴스, 사용자, 저장 구조, PDB. DBA의 기본기.' },
  { id: 'ocp', name: 'OCP', badge: '1Z0-183', exam: 'Oracle AI Database Administration Professional', desc: '멀티테넌트, 백업·복구, 성능 튜닝, 패치·업그레이드, 23ai 신기능.' },
  { id: 'ocm', name: 'OCM', badge: '19c 실기', exam: 'Oracle Database 19c Certified Master', desc: '2일 실기 시험. 장애 상황 시나리오와 작업 순서를 몸에 익힙니다.' }
];
var COURSE = [];

/* ---------------- 입문 ---------------- */
COURSE.push({ id: 'b1', lv: 'base', title: '데이터베이스가 뭐야?', sub: 'DB · 테이블 · 행 · 열',
  steps: [
  { t: 'th', h: '엑셀 파일을 엄청 튼튼하게 만든 것', b: `
<p>회사에서 사원 명단을 엑셀로 관리한다고 해 봅시다. 사람이 늘고, 여러 명이 동시에 고치고, 실수로 지우는 일이 생기면 엑셀로는 버티기 어렵습니다. 그래서 쓰는 것이 [[DB]]입니다.</p>
<p>Oracle, MySQL처럼 데이터를 <b>표</b>로 저장하는 DB를 [[RDBMS]]라고 부릅니다. 이 표 하나를 [[테이블]]이라고 해요.</p>
<div class="anat">
  <div class="anat-cap">emp 테이블 (사원)</div>
  <table class="mini"><thead><tr><th>empno</th><th>ename</th><th>job</th><th>sal</th></tr></thead>
  <tbody><tr><td>7839</td><td>KING</td><td>PRESIDENT</td><td>5000</td></tr>
  <tr class="hl-row"><td>7566</td><td>JONES</td><td>MANAGER</td><td>2975</td></tr>
  <tr><td>7369</td><td>SMITH</td><td>CLERK</td><td>800</td></tr></tbody></table>
  <div class="anat-notes"><span><i class="sw row"></i>가로 한 줄 = [[행]] (사원 한 명)</span><span><i class="sw col"></i>세로 한 칸 = [[열]] (이름, 급여 같은 항목)</span></div>
</div>
<p>DB에게 "이 표에서 이런 걸 보여 줘"라고 말하는 언어가 [[SQL]]이고, 그렇게 보낸 문장 하나를 [[쿼리]]라고 합니다.</p>` },
  { t: 'terms', k: ['DB', 'RDBMS', 'DBMS', '테이블', '행', '열', 'SQL', '쿼리'] },
  { t: 'ex', h: '첫 쿼리 실행해 보기', b: `<p>아래 쿼리를 그대로 <b>실행</b>해 보세요. <code>*</code>는 "모든 열"이라는 뜻입니다. 단축키는 <kbd>Ctrl</kbd>+<kbd>Enter</kbd> (Mac은 <kbd>⌘</kbd>+<kbd>Enter</kbd>).</p>
<div class="honey"><b>꿀팁</b> SQL 키워드는 대소문자를 가리지 않아요. 관례상 키워드는 대문자(SELECT), 테이블·열 이름은 소문자로 씁니다. 문장 끝의 세미콜론(;)은 "여기서 끝"이라는 표시입니다.</div>`, sql: 'SELECT * FROM emp;' },
  { t: 'mc', q: '엑셀의 "시트 하나"에 가장 가까운 DB 용어는?', o: ['행(Row)', '테이블(Table)', '쿼리(Query)', '스키마(Schema)'], a: 1, why: '행과 열로 이루어진 표 하나가 테이블입니다. 스키마는 테이블 여러 개를 소유한 묶음(엑셀 파일 하나에 가까움)이에요.', hint: '행과 열을 모두 담고 있는 것은?' },
  { t: 'mc', q: '사원 SMITH 한 명의 정보가 담긴 가로 한 줄을 뭐라고 부를까요?', o: ['열(Column)', '행(Row)', '키(Key)', '인덱스(Index)'], a: 1, why: '대상 하나(사원 한 명)의 정보는 가로 한 줄, 즉 행(레코드)입니다.' },
  { t: 'sql', q: '부서 테이블 <code>dept</code>의 모든 열, 모든 행을 조회하세요.', start: '-- 여기에 쿼리를 쓰세요\n', sol: 'SELECT * FROM dept;', hints: ['emp 대신 어떤 테이블 이름을 쓰면 될까요?', 'SELECT * FROM 테이블이름;'] }
  ]});

COURSE.push({ id: 'b2', lv: 'base', title: '원하는 열만 꺼내기', sub: 'SELECT · 별칭 · 산술 · 연결',
  steps: [
  { t: 'th', h: 'SELECT 문의 기본 모양', b: `
<pre class="code">SELECT 열1, 열2, 계산식 AS 별칭
FROM   테이블;</pre>
<ul class="pts">
<li><b>SELECT</b> 뒤에는 보고 싶은 열을 쉼표로 나열합니다.</li>
<li><b>산술</b> <code>sal * 12</code>처럼 열로 계산할 수 있습니다. 우선순위는 수학과 같아요(곱셈·나눗셈 먼저).</li>
<li>[[별칭]] <code>AS 연봉</code>처럼 결과 열에 이름을 붙입니다. 띄어쓰기나 대소문자를 살리려면 <code>"Annual Sal"</code>처럼 큰따옴표.</li>
<li><b>연결 연산자</b> <code>||</code> 는 문자열을 이어 붙입니다. 문자 값은 <b>작은따옴표</b> <code>'...'</code>로 감쌉니다.</li>
<li>[[DISTINCT]] 는 중복 행을 없앱니다.</li>
<li>[[DUAL]] 은 계산만 하고 싶을 때 쓰는 Oracle의 1행짜리 테이블입니다.</li>
</ul>
<div class="warn"><b>시험 함정</b> [[NULL]]이 섞인 산술 결과는 무조건 NULL입니다. <code>sal + comm</code>에서 comm이 NULL이면 결과도 NULL이에요. (해결법은 NVL 함수 단원에서!)</div>` },
  { t: 'terms', k: ['별칭', 'DISTINCT', 'DUAL', 'NULL'] },
  { t: 'ex', h: '계산과 별칭', b: '<p>연봉(sal*12)과 이름표 문장을 만들어 봅니다. comm이 NULL인 사원의 <code>sal + comm</code> 결과도 확인해 보세요.</p>', sql: "SELECT ename,\n       sal * 12        AS annual_sal,\n       sal + comm      AS total_pay,\n       ename || ' works as ' || job AS intro\nFROM   emp;" },
  { t: 'sql', q: '사원의 이름(<code>ename</code>)과 직무(<code>job</code>)만 조회하세요.', start: '', sol: 'SELECT ename, job FROM emp;', hints: ['열 이름을 쉼표로 구분해서 SELECT 뒤에 씁니다.'] },
  { t: 'sql', q: '사원 이름과, 급여를 10% 올린 값을 <code>new_sal</code>이라는 별칭으로 조회하세요.', start: 'SELECT ename, \nFROM emp;', sol: 'SELECT ename, sal * 1.1 AS new_sal FROM emp;', hints: ['10% 인상은 sal * 1.1', '계산식 뒤에 AS new_sal'] },
  { t: 'sql', q: 'emp 테이블에 어떤 직무(<code>job</code>)들이 있는지 <b>중복 없이</b> 조회하세요.', start: '', sol: 'SELECT DISTINCT job FROM emp;', hints: ['SELECT 바로 뒤에 붙이는 키워드가 있어요.', 'SELECT DISTINCT job ...'] },
  { t: 'mc', q: "comm이 NULL인 사원에 대해 <code>SELECT sal + comm FROM emp</code>의 결과는?", o: ['sal 값', '0', 'NULL', '에러 발생'], a: 2, why: 'NULL은 "모르는 값"이라 어떤 산술을 해도 결과는 NULL입니다. 시험 단골 문제예요.' },
  { t: 'mc', q: '결과 열 이름을 <b>Annual Salary</b>(띄어쓰기, 대소문자 그대로)로 보이게 하는 올바른 별칭은?', o: ["AS 'Annual Salary'", 'AS Annual Salary', 'AS "Annual Salary"', 'AS [Annual Salary]'], a: 2, why: 'Oracle에서 식별자(별칭)는 큰따옴표, 문자 값은 작은따옴표입니다. 대괄호는 SQL Server 문법이에요.' }
  ]});

COURSE.push({ id: 'b3', lv: 'base', title: '조건으로 거르기', sub: 'WHERE · 비교 · BETWEEN · IN · LIKE · IS NULL',
  steps: [
  { t: 'th', h: 'WHERE: 원하는 행만 남기기', b: `
<pre class="code">SELECT ename, sal FROM emp
WHERE  sal >= 3000;</pre>
<table class="ref"><thead><tr><th>연산자</th><th>뜻</th><th>예</th></tr></thead><tbody>
<tr><td><code>= &lt;&gt; != &gt; &gt;= &lt; &lt;=</code></td><td>비교</td><td><code>deptno = 10</code></td></tr>
<tr><td><code>BETWEEN a AND b</code></td><td>a 이상 b 이하 (양끝 포함)</td><td><code>sal BETWEEN 1000 AND 2000</code></td></tr>
<tr><td><code>IN (...)</code></td><td>목록 중 하나</td><td><code>job IN ('CLERK','ANALYST')</code></td></tr>
<tr><td><code>LIKE</code></td><td>패턴. <code>%</code> 아무 글자 여러 개, <code>_</code> 정확히 한 글자</td><td><code>ename LIKE '_A%'</code></td></tr>
<tr><td><code>IS NULL</code></td><td>값이 없음</td><td><code>comm IS NULL</code></td></tr>
<tr><td><code>AND OR NOT</code></td><td>논리. 우선순위 NOT &gt; AND &gt; OR</td><td><code>a AND (b OR c)</code></td></tr>
</tbody></table>
<div class="warn"><b>시험 함정</b> <code>comm = NULL</code>은 항상 결과가 0건입니다. NULL은 비교 대상이 아니라서 <b>IS NULL</b>로만 찾을 수 있어요.</div>
<div class="honey"><b>꿀팁</b> Oracle에서 문자 비교는 대소문자를 구분합니다. <code>ename = 'king'</code>은 0건, <code>'KING'</code>이어야 나옵니다. 날짜는 <code>DATE '1981-01-01'</code> 같은 ANSI 리터럴이 가장 안전해요.</div>` },
  { t: 'ex', h: 'AND와 OR, 괄호의 차이', b: '<p>두 쿼리의 결과 행 수를 비교해 보세요. 괄호 하나로 결과가 달라집니다.</p>', sql: "-- 괄호 없음: (job='SALESMAN' AND sal>1500) OR job='MANAGER'\nSELECT ename, job, sal FROM emp\nWHERE job = 'SALESMAN' AND sal > 1500 OR job = 'MANAGER';\n\n-- 괄호 있음\nSELECT ename, job, sal FROM emp\nWHERE job = 'SALESMAN' AND (sal > 1500 OR job = 'MANAGER');" },
  { t: 'sql', q: '급여(<code>sal</code>)가 <b>2000 이상</b>인 사원의 이름과 급여를 조회하세요.', start: '', sol: 'SELECT ename, sal FROM emp WHERE sal >= 2000;', hints: ['WHERE sal ... 2000', '"이상"은 >='] },
  { t: 'sql', q: '부서번호가 <b>10 또는 30</b>인 사원의 이름과 부서번호를 <code>IN</code>을 사용해 조회하세요.', start: '', sol: 'SELECT ename, deptno FROM emp WHERE deptno IN (10, 30);', hints: ['IN (값1, 값2)', 'WHERE deptno IN (10, 30)'] },
  { t: 'sql', q: '커미션(<code>comm</code>)을 <b>받지 않는</b>(NULL인) 사원의 이름을 조회하세요.', start: "SELECT ename FROM emp\nWHERE comm = NULL;", sol: 'SELECT ename FROM emp WHERE comm IS NULL;', hints: ['지금 쿼리는 0건이 나와요. 왜일까요?', 'NULL은 = 로 비교할 수 없어요. IS NULL'], why: '참고: TURNER는 comm이 0입니다. 0은 값이 있는 것이므로 NULL 목록에 나오지 않아요.' },
  { t: 'sql', q: '이름의 <b>두 번째 글자가 A</b>인 사원의 이름을 조회하세요.', start: '', sol: "SELECT ename FROM emp WHERE ename LIKE '_A%';", hints: ['_ 는 정확히 한 글자, % 는 0글자 이상', "LIKE '_A%'"] },
  { t: 'mc', q: '<code>WHERE sal BETWEEN 1250 AND 1600</code>에 포함되는 사원은? <span class="sub">(두 개 고르기)</span>', o: ['WARD (1250)', 'ADAMS (1100)', 'ALLEN (1600)', 'CLARK (2450)'], a: [0, 2], why: 'BETWEEN은 양끝 값을 포함합니다. 그리고 반드시 작은 값을 먼저 써야 해요. BETWEEN 1600 AND 1250은 0건입니다.' },
  { t: 'mc', q: "이름에 밑줄(_)이 들어간 값을 찾으려면? (예: 'A_B')", o: ["LIKE '%_%'", "LIKE '%\\_%' ESCAPE '\\'", "LIKE '%[_]%'", "= '_'"], a: 1, why: "ESCAPE로 지정한 문자 뒤의 _와 %는 와일드카드가 아닌 일반 글자로 취급됩니다. 1Z0-071 단골 문제예요." }
  ]});

COURSE.push({ id: 'b4', lv: 'base', title: '정렬과 상위 N건', sub: 'ORDER BY · NULLS · FETCH FIRST',
  steps: [
  { t: 'th', h: 'ORDER BY와 행 제한 절', b: `
<pre class="code">SELECT ename, sal FROM emp
ORDER BY sal DESC, ename ASC
FETCH FIRST 3 ROWS ONLY;</pre>
<ul class="pts">
<li>[[ORDER BY]]는 항상 SELECT 문의 <b>마지막</b>에 옵니다. 별칭, 열 위치 번호(<code>ORDER BY 2</code>)도 쓸 수 있어요.</li>
<li>여러 기준은 쉼표로. 앞 기준이 같을 때 다음 기준으로 정렬합니다.</li>
<li>Oracle은 NULL을 가장 큰 값으로 봐서 ASC면 맨 뒤, DESC면 맨 앞에 둡니다. <code>NULLS FIRST / NULLS LAST</code>로 바꿀 수 있어요.</li>
<li>[[FETCH FIRST]] n ROWS ONLY (12c+)로 상위 n건, <code>OFFSET m ROWS FETCH NEXT n ROWS ONLY</code>로 페이징. <code>WITH TIES</code>는 동점자까지 포함.</li>
<li>예전 방식은 <code>WHERE ROWNUM &lt;= 3</code>. ROWNUM은 정렬 <b>전에</b> 번호가 붙기 때문에 정렬 후 자르려면 인라인 뷰가 필요했습니다.</li>
</ul>
<div class="warn"><b>연습 엔진 주의</b> 이 사이트의 엔진은 NULL을 가장 작은 값으로 취급해서 실제 Oracle과 순서가 반대예요. 그래서 NULL이 있는 열을 정렬할 때는 <code>NULLS LAST</code>를 명시하는 습관을 들이면 어디서든 결과가 같습니다.</div>` },
  { t: 'ex', h: '정렬 + 상위 N', b: '<p>급여 높은 순 5명. 동일 급여(SCOTT, FORD 3000)는 이름순으로 정렬됩니다.</p>', sql: 'SELECT ename, sal FROM emp\nORDER BY sal DESC, ename\nFETCH FIRST 5 ROWS ONLY;' },
  { t: 'sql', q: '모든 사원의 이름과 입사일(<code>hiredate</code>)을 <b>입사일이 빠른 순</b>으로 조회하세요.', start: '', sol: 'SELECT ename, hiredate FROM emp ORDER BY hiredate;', ord: true, ordKey: [1], hints: ['ORDER BY hiredate', '빠른 순 = 오름차순(ASC, 기본값)'] },
  { t: 'sql', q: '급여가 가장 <b>낮은</b> 사원 3명의 이름과 급여를 조회하세요. (낮은 순 정렬)', start: '', sol: 'SELECT ename, sal FROM emp ORDER BY sal FETCH FIRST 3 ROWS ONLY;', ord: true, hints: ['ORDER BY sal (오름차순)', '마지막에 FETCH FIRST 3 ROWS ONLY'] },
  { t: 'sql', q: '부서번호 오름차순, 같은 부서 안에서는 급여 내림차순으로 이름·부서번호·급여를 조회하세요.', start: '', sol: 'SELECT ename, deptno, sal FROM emp ORDER BY deptno, sal DESC;', ord: true, ordKey: [1, 2], hints: ['정렬 기준 두 개를 쉼표로', 'ORDER BY deptno, sal DESC'], why: '부서 30의 WARD와 MARTIN은 급여가 1250으로 같아서 둘의 순서는 정해지지 않아요. 채점은 정렬 기준 열(부서번호, 급여)의 순서만 비교해서 이런 동점 순서는 따지지 않아요.' },
  { t: 'mc', q: '실제 Oracle에서 <code>SELECT ename, comm FROM emp ORDER BY comm;</code> 결과에서 comm이 NULL인 행은 어디에 나올까요?', o: ['맨 앞', '맨 뒤', '무작위', '결과에서 빠진다'], a: 1, why: 'Oracle은 NULL을 가장 큰 값처럼 다루므로 오름차순(기본)에서 맨 뒤입니다. DESC면 맨 앞이에요.' },
  { t: 'mc', q: 'ORDER BY 절에 대해 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['SELECT 목록의 열 별칭을 사용할 수 있다', 'WHERE 절보다 앞에 써야 한다', 'SELECT 목록에 없는 열로도 정렬할 수 있다(DISTINCT가 없을 때)', 'ORDER BY가 없어도 결과 순서는 PK 순서로 보장된다'], a: [0, 2], why: 'ORDER BY는 SELECT 다음에 처리되어 별칭을 알 수 있고, DISTINCT가 없으면 목록에 없는 열로도 정렬됩니다. ORDER BY가 없으면 순서는 보장되지 않아요.' }
  ]});

/* ---------------- OCA SQL ---------------- */
COURSE.push({ id: 's1', lv: 'sql', title: '단일행 함수: 문자 · 숫자', sub: 'UPPER · SUBSTR · INSTR · LPAD · ROUND · TRUNC · MOD',
  steps: [
  { t: 'th', h: '행마다 하나씩 결과를 내는 함수', b: `
<p>[[단일행 함수]]는 행 하나를 넣으면 결과 하나가 나옵니다. SELECT, WHERE, ORDER BY 어디서나 쓸 수 있어요.</p>
<table class="ref"><thead><tr><th>함수</th><th>예</th><th>결과</th></tr></thead><tbody>
<tr><td>UPPER / LOWER / INITCAP</td><td><code>INITCAP('hello world')</code></td><td>Hello World</td></tr>
<tr><td>CONCAT(a, b)</td><td><code>CONCAT('AB','CD')</code></td><td>ABCD (인자 2개만!)</td></tr>
<tr><td>SUBSTR(s, 시작, 길이)</td><td><code>SUBSTR('ORACLE', 2, 3)</code></td><td>RAC (1부터 셈, 음수면 뒤에서)</td></tr>
<tr><td>LENGTH(s)</td><td><code>LENGTH('SQL')</code></td><td>3</td></tr>
<tr><td>INSTR(s, 찾을것[, 시작, n번째])</td><td><code>INSTR('BANANA','A',1,2)</code></td><td>4</td></tr>
<tr><td>LPAD / RPAD</td><td><code>LPAD('7', 3, '0')</code></td><td>007</td></tr>
<tr><td>TRIM / REPLACE</td><td><code>REPLACE('JACK','J','BL')</code></td><td>BLACK</td></tr>
<tr><td>ROUND(n, d)</td><td><code>ROUND(45.926, 2)</code> / <code>ROUND(45.926, -1)</code></td><td>45.93 / 50</td></tr>
<tr><td>TRUNC(n, d)</td><td><code>TRUNC(45.926, 2)</code></td><td>45.92 (버림)</td></tr>
<tr><td>MOD(a, b)</td><td><code>MOD(1600, 300)</code></td><td>100</td></tr>
</tbody></table>
<div class="honey"><b>꿀팁</b> ROUND의 두 번째 인자가 <b>음수</b>면 소수점 왼쪽에서 반올림합니다. <code>ROUND(1250, -2)</code> = 1300, <code>TRUNC(1250, -2)</code> = 1200. 시험에 자주 나와요.</div>` },
  { t: 'terms', k: ['단일행 함수'] },
  { t: 'ex', h: '함수 맛보기', b: '<p>값을 바꿔 가며 실행해 보세요. DUAL은 계산 결과를 한 줄로 보여 줍니다.</p>', sql: "SELECT INITCAP('oracle database') AS a,\n       SUBSTR('ORACLE', 2, 3)        AS b,\n       INSTR('BANANA', 'A', 1, 2)    AS c,\n       LPAD('7', 3, '0')             AS d,\n       ROUND(45.926, -1)             AS e,\n       TRUNC(45.926, 2)              AS f,\n       MOD(1600, 300)                AS g\nFROM dual;" },
  { t: 'sql', q: '사원 이름을 <b>첫 글자만 대문자</b>로 바꿔 <code>name</code>이라는 별칭으로, 그리고 이름의 글자 수를 <code>len</code>으로 조회하세요.', start: '', sol: 'SELECT INITCAP(ename) AS name, LENGTH(ename) AS len FROM emp;', hints: ['INITCAP(ename)', 'LENGTH(ename)'] },
  { t: 'sql', q: '이름이 <b>5글자</b>인 사원의 이름을, 앞 3글자만 잘라서(<code>SUBSTR</code>) 조회하세요.', start: '', sol: 'SELECT SUBSTR(ename, 1, 3) FROM emp WHERE LENGTH(ename) = 5;', hints: ['WHERE LENGTH(ename) = 5', 'SUBSTR(ename, 1, 3)'] },
  { t: 'sql', q: '사원번호(<code>empno</code>)가 <b>짝수</b>인 사원의 사원번호와 이름을 조회하세요.', start: '', sol: 'SELECT empno, ename FROM emp WHERE MOD(empno, 2) = 0;', hints: ['짝수 = 2로 나눈 나머지가 0', 'MOD(empno, 2) = 0'] },
  { t: 'sql', q: '이름과, 급여를 <b>백의 자리에서 반올림</b>한 값(천 단위로)을 <code>sal_k</code>로 조회하세요. 예: 1250 → 1000, 2975 → 3000', start: '', sol: 'SELECT ename, ROUND(sal, -3) AS sal_k FROM emp;', hints: ['소수점 왼쪽으로 반올림하려면 음수 자리수', 'ROUND(sal, -3)'] },
  { t: 'mc', q: "<code>SELECT SUBSTR('DATABASE', -4, 3) FROM dual;</code>의 결과는?", o: ['DAT', 'BAS', 'ASE', 'ABA'], a: 1, why: '시작 위치가 -4면 뒤에서 4번째 글자(B)부터 3글자: BAS.' },
  { t: 'mc', q: '<code>SELECT TRUNC(1789.567, -2), ROUND(1789.567, 1) FROM dual;</code>의 결과는?', o: ['1700, 1789.6', '1800, 1789.6', '1700, 1789.5', '1789, 1790'], a: 0, why: 'TRUNC(-2)은 십의 자리 이하를 버려 1700, ROUND(1)은 소수 첫째 자리까지 반올림해 1789.6.' },
  { t: 'mc', q: "<code>CONCAT('A', 'B', 'C')</code>를 Oracle에서 실행하면?", o: ['ABC', 'AB', 'ORA-00909 인자 개수 오류', 'NULL'], a: 2, why: 'Oracle의 CONCAT은 인자를 정확히 2개만 받습니다. 셋 이상 잇고 싶다면 || 를 쓰거나 CONCAT을 중첩하세요.' }
  ]});

COURSE.push({ id: 's2', lv: 'sql', title: '날짜와 형 변환', sub: 'SYSDATE · MONTHS_BETWEEN · ADD_MONTHS · TO_CHAR · TO_DATE',
  steps: [
  { t: 'th', h: 'Oracle DATE 다루기', b: `
<p>Oracle의 <b>DATE</b>는 날짜와 시각(초까지)을 함께 저장합니다. 화면에 보이는 모양은 NLS_DATE_FORMAT 설정(기본 DD-MON-RR)에 따라 달라질 뿐, 내부 값은 같아요.</p>
<table class="ref"><thead><tr><th>함수</th><th>설명</th></tr></thead><tbody>
<tr><td>SYSDATE</td><td>DB 서버의 현재 날짜·시각</td></tr>
<tr><td>날짜 ± 숫자 / 날짜 − 날짜</td><td>일 단위 더하기·빼기, 두 날짜 사이 일수 (Oracle 고유)</td></tr>
<tr><td>MONTHS_BETWEEN(d1, d2)</td><td>두 날짜 사이 개월 수 (d1이 나중이면 양수)</td></tr>
<tr><td>ADD_MONTHS(d, n)</td><td>n개월 후. 말일이면 말일로 맞춤</td></tr>
<tr><td>NEXT_DAY(d, '요일') / LAST_DAY(d)</td><td>다음 해당 요일 / 그 달 마지막 날</td></tr>
<tr><td>ROUND(d, 'MM') / TRUNC(d, 'YYYY')</td><td>월·연 단위 반올림·버림</td></tr>
</tbody></table>
<h4>형 변환</h4>
<p><b>TO_CHAR</b>(날짜/숫자 → 문자), <b>TO_DATE</b>(문자 → 날짜), <b>TO_NUMBER</b>(문자 → 숫자). 형식 모델 예: <code>'YYYY-MM-DD HH24:MI:SS'</code>, <code>'$99,999.00'</code>, <code>'L999,999'</code>.</p>
<div class="warn"><b>시험 함정</b> 형식 모델 <code>RR</code>은 2자리 연도를 현재 세기 기준으로 해석합니다(00–49 / 50–99 규칙). <code>YY</code>는 무조건 현재 세기. 그리고 숫자 형식의 자리수가 모자라면 결과가 <code>######</code>로 표시돼요.</div>
<div class="warn"><b>연습 엔진 주의</b> 이 엔진은 날짜를 'YYYY-MM-DD' 문자열로 저장해서 <code>날짜 + 30</code> 같은 Oracle 날짜 산술은 동작하지 않아요. 날짜 산술은 개념으로 익히고, 실습은 ADD_MONTHS · MONTHS_BETWEEN · TO_CHAR로 해 보세요.</div>` },
  { t: 'ex', h: '날짜 함수 실행', b: '<p>입사일 기준으로 여러 함수를 적용해 봅니다.</p>', sql: "SELECT ename, hiredate,\n       TO_CHAR(hiredate, 'YYYY\"년\" MM\"월\"')  AS ym,\n       TO_CHAR(hiredate, 'DY')                 AS dow,\n       ADD_MONTHS(hiredate, 6)                 AS after6m,\n       LAST_DAY(hiredate)                      AS month_end,\n       TRUNC(MONTHS_BETWEEN(DATE '2026-11-15', hiredate)) AS months\nFROM emp\nFETCH FIRST 5 ROWS ONLY;" },
  { t: 'sql', q: '<b>1981년에 입사</b>한 사원의 이름과 입사일을 조회하세요. (<code>TO_CHAR</code>로 연도만 뽑아서 비교)', start: '', sol: "SELECT ename, hiredate FROM emp WHERE TO_CHAR(hiredate, 'YYYY') = '1981';", hints: ["TO_CHAR(hiredate, 'YYYY')는 '1981' 같은 문자", "WHERE TO_CHAR(hiredate, 'YYYY') = '1981'"], why: "실무에서는 열에 함수를 씌우면 인덱스를 못 탈 수 있어서 hiredate >= DATE '1981-01-01' AND hiredate < DATE '1982-01-01' 형태가 더 좋습니다." },
  { t: 'sql', q: "사원 이름과 급여를 <code>'$9,999'</code> 형식의 문자로 바꾼 값을 <code>pay</code>로 조회하세요. 예: 1250 → $1,250", start: '', sol: "SELECT ename, TO_CHAR(sal, '$9,999') AS pay FROM emp;", hints: ["TO_CHAR(숫자, '형식')", "TO_CHAR(sal, '$9,999')"] },
  { t: 'sql', q: '각 사원의 이름과, 입사 후 <b>정확히 3개월 뒤</b> 날짜(수습 종료일)를 <code>probation_end</code>로 조회하세요.', start: '', sol: 'SELECT ename, ADD_MONTHS(hiredate, 3) AS probation_end FROM emp;', hints: ['n개월 후를 구하는 함수', 'ADD_MONTHS(hiredate, 3)'] },
  { t: 'mc', q: "<code>SELECT ADD_MONTHS(DATE '2024-01-31', 1) FROM dual;</code>의 결과는?", o: ['2024-02-31', '2024-03-02', '2024-02-29', '에러'], a: 2, why: '원래 날짜가 그 달의 말일이면 결과도 그 달의 말일로 맞춥니다. 2024년은 윤년이라 2월 29일.' },
  { t: 'mc', q: '날짜 값끼리 할 수 <b>없는</b> 연산은?', o: ['날짜 + 숫자', '날짜 − 날짜', '날짜 − 숫자', '날짜 + 날짜'], a: 3, why: '날짜 − 날짜는 일수(숫자), 날짜 ± 숫자는 날짜가 되지만, 날짜 + 날짜는 의미가 없어서 ORA-00975 오류가 납니다.' },
  { t: 'mc', q: "<code>TO_CHAR(12345.678, '99,999.99')</code>의 결과는?", o: ['12,345.68', '12,345.67', '######', '12345.678'], a: 0, why: '형식 모델에 맞춰 소수 둘째 자리로 반올림되고 천 단위 쉼표가 붙습니다. 정수부 자리가 모자랐다면 ######이 나와요.' }
  ]});

COURSE.push({ id: 's3', lv: 'sql', title: 'NULL 처리와 조건식', sub: 'NVL · NVL2 · NULLIF · COALESCE · CASE · DECODE',
  steps: [
  { t: 'th', h: 'NULL을 다루는 일반 함수', b: `
<table class="ref"><thead><tr><th>함수</th><th>의미</th><th>예</th></tr></thead><tbody>
<tr><td>[[NVL]](a, b)</td><td>a가 NULL이면 b</td><td><code>NVL(comm, 0)</code></td></tr>
<tr><td>NVL2(a, b, c)</td><td>a가 NULL이 아니면 b, NULL이면 c</td><td><code>NVL2(comm, 'Y', 'N')</code></td></tr>
<tr><td>NULLIF(a, b)</td><td>a = b면 NULL, 아니면 a</td><td><code>NULLIF(LENGTH(a), LENGTH(b))</code></td></tr>
<tr><td>COALESCE(a, b, c, ...)</td><td>처음으로 NULL이 아닌 값</td><td><code>COALESCE(comm, mgr, 0)</code></td></tr>
</tbody></table>
<h4>조건식</h4>
<pre class="code">-- 표준 CASE
CASE WHEN sal >= 3000 THEN 'HIGH'
     WHEN sal >= 1500 THEN 'MID'
     ELSE 'LOW' END

-- Oracle 전용 DECODE (값이 같은지만 비교)
DECODE(deptno, 10, 'ACC', 20, 'RES', 'ETC')</pre>
<div class="warn"><b>시험 함정</b> NVL의 두 인자는 데이터 타입이 호환되어야 합니다. <code>NVL(comm, 'none')</code>은 숫자와 문자라 오류(ORA-01722). <code>NVL(TO_CHAR(comm), 'none')</code>처럼 맞춰 줘야 해요. DECODE는 NULL끼리를 "같다"고 보지만, CASE의 <code>WHEN NULL</code>은 같다고 보지 않습니다.</div>` },
  { t: 'terms', k: ['NVL', 'DECODE', 'CASE'] },
  { t: 'ex', h: 'NULL 처리 비교', b: '<p>comm이 NULL일 때 각 함수가 어떻게 동작하는지 한눈에 비교합니다.</p>', sql: "SELECT ename, sal, comm,\n       sal + comm              AS raw_total,\n       sal + NVL(comm, 0)      AS total,\n       NVL2(comm, 'Y', 'N')    AS has_comm,\n       COALESCE(comm, mgr, -1) AS first_nn\nFROM emp;" },
  { t: 'sql', q: '이름과, 커미션을 포함한 <b>월 총급여</b>(sal + comm, comm이 NULL이면 0으로)를 <code>total</code>로 조회하세요.', start: 'SELECT ename, sal + comm AS total\nFROM emp;', sol: 'SELECT ename, sal + NVL(comm, 0) AS total FROM emp;', hints: ['지금은 comm이 NULL인 사원의 total이 NULL로 나와요.', 'NVL(comm, 0)'] },
  { t: 'sql', q: "이름과 급여 등급 라벨을 <code>lvl</code>로 조회하세요. 3000 이상 'HIGH', 1500 이상 'MID', 나머지 'LOW'.", start: '', sol: "SELECT ename, CASE WHEN sal >= 3000 THEN 'HIGH' WHEN sal >= 1500 THEN 'MID' ELSE 'LOW' END AS lvl FROM emp;", hints: ['CASE WHEN ... THEN ... END', '큰 조건부터 차례로 WHEN을 씁니다. 먼저 맞는 WHEN에서 멈춰요.'] },
  { t: 'sql', q: "<code>DECODE</code>를 써서 이름과 부서명을 조회하세요. 10 → 'ACCOUNTING', 20 → 'RESEARCH', 나머지 → 'OTHER'. 별칭은 <code>dname</code>.", start: '', sol: "SELECT ename, DECODE(deptno, 10, 'ACCOUNTING', 20, 'RESEARCH', 'OTHER') AS dname FROM emp;", hints: ['DECODE(비교대상, 값1, 결과1, 값2, 결과2, 기본값)'] },
  { t: 'mc', q: '<code>SELECT NVL2(NULL, 10, 20), NULLIF(5, 5), COALESCE(NULL, NULL, 7) FROM dual;</code>의 결과는?', o: ['10, 5, 7', '20, NULL, 7', '20, 5, NULL', '10, NULL, 7'], a: 1, why: 'NVL2는 첫 인자가 NULL이면 세 번째(20). NULLIF는 같으면 NULL. COALESCE는 첫 번째 NULL 아닌 값(7).' },
  { t: 'mc', q: "comm 열(NUMBER)에 대해 오류가 나는 식은?", o: ['NVL(comm, 0)', "NVL(TO_CHAR(comm), 'N/A')", "NVL(comm, 'N/A')", 'COALESCE(comm, 0)'], a: 2, why: "NVL은 두 번째 인자를 첫 번째 인자 타입으로 변환합니다. 'N/A'는 숫자로 바꿀 수 없어 ORA-01722 invalid number." }
  ]});

COURSE.push({ id: 's4', lv: 'sql', title: '그룹 함수와 GROUP BY', sub: 'COUNT · SUM · AVG · GROUP BY · HAVING · 실행 순서',
  steps: [
  { t: 'th', h: '여러 행을 하나로 요약하기', b: `
<p>[[그룹 함수]]는 여러 행을 모아 값 하나를 만듭니다. <code>COUNT(*)</code>는 모든 행을 세고, <code>COUNT(comm)</code>은 NULL이 아닌 값만 셉니다. SUM·AVG·MIN·MAX도 NULL은 무시해요.</p>
<pre class="code">SELECT   deptno, COUNT(*) AS cnt, AVG(sal) AS avg_sal
FROM     emp
WHERE    job &lt;&gt; 'PRESIDENT'
GROUP BY deptno
HAVING   AVG(sal) &gt; 2000
ORDER BY avg_sal DESC;</pre>
<div class="flow">
  <span>① FROM</span><span>② WHERE</span><span>③ GROUP BY</span><span>④ HAVING</span><span>⑤ SELECT</span><span>⑥ ORDER BY</span>
</div>
<p class="cap">쓰는 순서와 <b>실행 순서</b>가 다릅니다. 그래서 WHERE에서는 SELECT의 별칭을 쓸 수 없고, ORDER BY에서는 쓸 수 있어요.</p>
<ul class="pts">
<li>[[GROUP BY]]: SELECT에 그룹 함수가 아닌 열이 있다면 <b>반드시</b> GROUP BY에도 있어야 합니다(ORA-00979).</li>
<li>[[HAVING]]: 그룹에 거는 조건. 그룹 함수 조건은 WHERE가 아니라 HAVING에(ORA-00934).</li>
<li>Oracle은 그룹 함수를 <b>두 단계까지 중첩</b>할 수 있어요: <code>SELECT MAX(AVG(sal)) FROM emp GROUP BY deptno;</code> (이 연습 엔진에서는 미지원)</li>
</ul>` },
  { t: 'terms', k: ['그룹 함수', 'GROUP BY', 'HAVING'] },
  { t: 'ex', h: 'COUNT(*)와 COUNT(열)의 차이', b: '<p>comm이 NULL인 행은 COUNT(comm)에서 빠집니다. AVG(comm)과 AVG(NVL(comm,0))도 비교해 보세요.</p>', sql: 'SELECT COUNT(*)           AS all_rows,\n       COUNT(comm)        AS comm_rows,\n       AVG(comm)          AS avg_comm,\n       AVG(NVL(comm, 0))  AS avg_comm_all\nFROM emp;' },
  { t: 'sql', q: '전체 사원의 <b>급여 합계</b>와 <b>최고 급여</b>를 조회하세요.', start: '', sol: 'SELECT SUM(sal), MAX(sal) FROM emp;', hints: ['SUM(sal), MAX(sal)'] },
  { t: 'sql', q: '<b>부서별</b> 사원 수를 부서번호와 함께 조회하세요.', start: '', sol: 'SELECT deptno, COUNT(*) FROM emp GROUP BY deptno;', hints: ['GROUP BY deptno', 'SELECT deptno, COUNT(*)'] },
  { t: 'sql', q: '<b>직무별</b> 평균 급여를 구하되, 평균 급여가 <b>2000을 넘는</b> 직무만 조회하세요. (job, 평균)', start: '', sol: 'SELECT job, AVG(sal) FROM emp GROUP BY job HAVING AVG(sal) > 2000;', hints: ['그룹 결과에 대한 조건은 WHERE가 아니라…', 'HAVING AVG(sal) > 2000'] },
  { t: 'sql', q: '각 부서에서 <b>CLERK을 제외</b>하고, 부서번호와 최고 급여를 구한 뒤 부서번호 순으로 정렬하세요.', start: '', sol: "SELECT deptno, MAX(sal) FROM emp WHERE job <> 'CLERK' GROUP BY deptno ORDER BY deptno;", ord: true, hints: ['행 단위 조건(CLERK 제외)은 묶기 전에 WHERE로', "WHERE job <> 'CLERK' GROUP BY deptno ORDER BY deptno"] },
  { t: 'mc', q: '다음 쿼리가 실패하는 이유는? <pre class="code">SELECT deptno, job, AVG(sal) FROM emp GROUP BY deptno;</pre>', o: ['AVG는 GROUP BY와 쓸 수 없다', 'job이 GROUP BY에 없다', 'ORDER BY가 없다', 'deptno에 별칭이 없다'], a: 1, why: 'SELECT에 있는 그룹 함수가 아닌 열(job)은 GROUP BY에도 있어야 합니다. ORA-00979: not a GROUP BY expression.' },
  { t: 'mc', q: '<code>SELECT AVG(comm) FROM emp;</code>의 결과는? (comm: 300, 500, 1400, 0, 나머지 10명 NULL)', o: ['157.14 (2200/14)', '550 (2200/4)', '733.33 (2200/3)', 'NULL'], a: 1, why: 'AVG는 NULL을 제외한 4개 값으로 평균을 냅니다. 0은 값이므로 포함돼요. 2200 / 4 = 550.' },
  { t: 'mc', q: '그룹 함수 조건을 WHERE에 쓸 수 없는 진짜 이유는?', o: ['문법을 단순하게 하려고', 'WHERE는 그룹이 만들어지기 전에 실행되기 때문', 'WHERE는 숫자 비교를 못 해서', 'HAVING이 더 빠르기 때문'], a: 1, why: '실행 순서상 WHERE(②)는 GROUP BY(③)보다 먼저라 아직 그룹 값이 없습니다.' }
  ]});

COURSE.push({ id: 's5', lv: 'sql', title: '조인 완전 정복', sub: 'Equi · USING · Self · Non-equi · OUTER · CROSS',
  steps: [
  { t: 'th', h: '왜 표를 나누고 다시 합칠까?', b: `
<p>사원 테이블에 부서 이름과 위치까지 다 넣으면, 부서 이름이 바뀔 때 수십 행을 고쳐야 합니다. 그래서 부서 정보는 dept에 한 번만 두고, emp에는 [[FK]]인 deptno만 둡니다. 보여 줄 때는 [[JOIN]]으로 합치죠.</p>
<div id="erd-scott" class="erd"></div>
<table class="ref"><thead><tr><th>종류</th><th>문법</th><th>결과</th></tr></thead><tbody>
<tr><td>내부(등가) 조인</td><td><code>emp e JOIN dept d ON e.deptno = d.deptno</code></td><td>짝이 있는 행만</td></tr>
<tr><td>USING / NATURAL</td><td><code>JOIN dept USING (deptno)</code></td><td>같은 이름 열로 조인. USING 열에는 테이블 접두사를 붙이면 안 됨</td></tr>
<tr><td>[[셀프 조인]]</td><td><code>emp w JOIN emp m ON w.mgr = m.empno</code></td><td>사원-관리자</td></tr>
<tr><td>[[비등가 조인]]</td><td><code>JOIN salgrade s ON e.sal BETWEEN s.losal AND s.hisal</code></td><td>범위 매칭</td></tr>
<tr><td>[[OUTER JOIN]]</td><td><code>LEFT / RIGHT / FULL OUTER JOIN</code></td><td>짝 없는 행도 남김</td></tr>
<tr><td>CROSS JOIN</td><td><code>emp CROSS JOIN dept</code></td><td>[[카티션 곱]] 14×4=56행</td></tr>
</tbody></table>
<div class="warn"><b>시험 필수: Oracle 전통 문법</b><br><code>WHERE e.deptno = d.deptno(+)</code> 처럼 <b>(+)는 NULL이 채워질(부족한) 쪽</b>에 붙입니다. 위 식은 emp 기준 LEFT JOIN과 같아요. (+)는 양쪽에 동시에 붙일 수 없어서 FULL OUTER JOIN을 표현하지 못합니다.</div>
<div class="honey"><b>꿀팁</b> 테이블이 N개면 조인 조건은 최소 N−1개입니다. 조건을 빠뜨리면 카티션 곱이 생겨 행 수가 폭발해요. AI가 짠 쿼리의 결과 행 수가 이상하게 많다면 제일 먼저 조인 조건을 확인하세요.</div>` },
  { t: 'terms', k: ['JOIN', 'INNER JOIN', 'OUTER JOIN', '셀프 조인', '비등가 조인', '카티션 곱'] },
  { t: 'ex', h: 'INNER vs LEFT vs RIGHT', b: '<p>부서 40(OPERATIONS)에는 사원이 없습니다. 세 결과의 행 수를 비교해 보세요.</p>', sql: "-- 내부 조인: 40번 부서 없음\nSELECT d.dname, e.ename FROM dept d JOIN emp e ON e.deptno = d.deptno;\n\n-- dept 기준 외부 조인: 40번 부서가 NULL과 함께 나옴\nSELECT d.dname, e.ename FROM dept d LEFT OUTER JOIN emp e ON e.deptno = d.deptno\nWHERE e.ename IS NULL;" },
  { t: 'sql', q: '사원 이름과 그 사원의 <b>부서명</b>(<code>dname</code>)을 조회하세요.', start: '', sol: 'SELECT e.ename, d.dname FROM emp e JOIN dept d ON e.deptno = d.deptno;', hints: ['emp와 dept를 deptno로 연결', 'FROM emp e JOIN dept d ON e.deptno = d.deptno'] },
  { t: 'sql', q: '<b>DALLAS</b>에서 근무하는 사원의 이름과 급여를 조회하세요.', start: '', sol: "SELECT e.ename, e.sal FROM emp e JOIN dept d ON e.deptno = d.deptno WHERE d.loc = 'DALLAS';", hints: ['위치(loc)는 dept에 있어요', "조인 후 WHERE d.loc = 'DALLAS'"] },
  { t: 'sql', q: '사원 이름과 그 사원의 <b>관리자 이름</b>을 조회하세요. 별칭은 <code>worker</code>, <code>manager</code>. (관리자가 없는 KING은 빠져도 됩니다)', start: '', sol: 'SELECT w.ename AS worker, m.ename AS manager FROM emp w JOIN emp m ON w.mgr = m.empno;', hints: ['같은 emp 테이블을 두 번, 다른 별칭으로', 'FROM emp w JOIN emp m ON w.mgr = m.empno'] },
  { t: 'sql', q: '사원 이름, 급여, <b>급여 등급</b>(<code>salgrade.grade</code>)을 조회하세요.', start: '', sol: 'SELECT e.ename, e.sal, s.grade FROM emp e JOIN salgrade s ON e.sal BETWEEN s.losal AND s.hisal;', hints: ['= 로는 연결할 열이 없어요. 범위로 연결합니다.', 'ON e.sal BETWEEN s.losal AND s.hisal'] },
  { t: 'sql', q: '<b>모든 부서</b>의 부서명과 소속 사원 수를 조회하세요. 사원이 없는 부서는 0으로 나와야 합니다.', start: 'SELECT d.dname, COUNT(*)\nFROM dept d LEFT JOIN emp e ON e.deptno = d.deptno\nGROUP BY d.dname;', sol: 'SELECT d.dname, COUNT(e.empno) FROM dept d LEFT JOIN emp e ON e.deptno = d.deptno GROUP BY d.dname;', hints: ['실행해 보면 OPERATIONS가 0이 아니라 1로 나와요.', 'COUNT(*)는 NULL로 채워진 행도 셉니다. COUNT(e.empno)로 바꿔 보세요.'], why: '외부 조인 + COUNT(*) 조합은 실무에서도 정말 자주 나오는 버그입니다.' },
  { t: 'mc', q: '<code>SELECT e.ename, d.dname FROM emp e, dept d WHERE e.deptno(+) = d.deptno;</code>와 같은 결과는?', o: ['emp e LEFT JOIN dept d', 'emp e RIGHT JOIN dept d ON e.deptno = d.deptno', 'emp e FULL JOIN dept d', 'emp e CROSS JOIN dept d'], a: 1, why: '(+)가 emp 쪽에 붙어 있으니 emp가 부족한(NULL이 채워지는) 쪽입니다. 즉 dept의 모든 행을 남기는 조인 = emp RIGHT JOIN dept.' },
  { t: 'mc', q: '<code>SELECT e.deptno FROM emp e JOIN dept d USING (deptno);</code>를 실행하면?', o: ['정상 실행된다', 'ORA-25154: USING 절의 열에 한정자를 붙일 수 없다', '카티션 곱이 나온다', 'deptno가 두 번 나온다'], a: 1, why: 'USING이나 NATURAL JOIN에 쓰인 열은 테이블 별칭(e.)을 붙이면 안 됩니다. 그냥 deptno라고 써야 해요.' },
  { t: 'mc', q: '테이블 4개를 조인할 때 카티션 곱을 피하려면 조인 조건이 최소 몇 개 필요할까요?', o: ['2개', '3개', '4개', '6개'], a: 1, why: 'N개 테이블은 최소 N−1개의 조인 조건이 필요합니다.' }
  ]});

COURSE.push({ id: 's6', lv: 'sql', title: '서브쿼리', sub: '단일행 · 다중행(IN ANY ALL) · 상관 · EXISTS · 인라인 뷰 · WITH',
  steps: [
  { t: 'th', h: '쿼리 안의 쿼리', b: `
<pre class="code">-- JONES보다 급여가 많은 사원
SELECT ename, sal FROM emp
WHERE  sal &gt; (SELECT sal FROM emp WHERE ename = 'JONES');</pre>
<table class="ref"><thead><tr><th>종류</th><th>특징</th><th>연산자</th></tr></thead><tbody>
<tr><td>단일행</td><td>결과가 1행</td><td>= &lt;&gt; &gt; &gt;= &lt; &lt;=</td></tr>
<tr><td>다중행</td><td>결과가 여러 행</td><td>IN, NOT IN, ANY, ALL</td></tr>
<tr><td>[[상관 서브쿼리]]</td><td>바깥 행을 참조, 행마다 실행</td><td>EXISTS 등</td></tr>
<tr><td>인라인 뷰</td><td>FROM 절 안의 서브쿼리</td><td>테이블처럼 사용</td></tr>
<tr><td>스칼라</td><td>SELECT 절, 정확히 1행 1열</td><td>-</td></tr>
</tbody></table>
<ul class="pts">
<li><code>&gt; ANY (...)</code> = 최솟값보다 크다, <code>&gt; ALL (...)</code> = 최댓값보다 크다, <code>&lt; ANY</code> = 최댓값보다 작다, <code>&lt; ALL</code> = 최솟값보다 작다. <code>= ANY</code>는 IN과 같습니다.</li>
<li>[[CTE]] <code>WITH 이름 AS (...)</code> 로 서브쿼리에 이름을 붙이면 긴 쿼리가 읽기 쉬워집니다.</li>
</ul>
<div class="warn"><b>시험·실무 최대 함정</b> <code>NOT IN</code> 목록에 NULL이 하나라도 있으면 결과는 <b>0건</b>입니다. <code>x NOT IN (1, NULL)</code>은 <code>x&lt;&gt;1 AND x&lt;&gt;NULL</code>인데 뒤쪽이 항상 UNKNOWN이기 때문이에요. NOT EXISTS를 쓰면 안전합니다.</div>
<div class="warn"><b>연습 엔진 주의</b> 이 엔진은 ANY/ALL을 지원하지 않아요. <code>&gt; ALL (...)</code>은 <code>&gt; (SELECT MAX(...))</code>로 바꿔서 실습하세요. 시험에는 꼭 나오니 위 대응표는 외워 두세요.</div>` },
  { t: 'terms', k: ['서브쿼리', '상관 서브쿼리', 'CTE'] },
  { t: 'ex', h: 'NOT IN과 NULL', b: '<p>관리자가 아닌 사원(부하가 없는 사원)을 찾는 두 방법입니다. mgr 열에는 KING의 NULL이 있어서 첫 쿼리는 0건이 나옵니다.</p>', sql: "-- 0건! (mgr 목록에 NULL 포함)\nSELECT ename FROM emp WHERE empno NOT IN (SELECT mgr FROM emp);\n\n-- 올바른 방법\nSELECT ename FROM emp e\nWHERE NOT EXISTS (SELECT 1 FROM emp x WHERE x.mgr = e.empno);" },
  { t: 'sql', q: '<b>평균 급여보다 많이</b> 받는 사원의 이름과 급여를 조회하세요.', start: '', sol: 'SELECT ename, sal FROM emp WHERE sal > (SELECT AVG(sal) FROM emp);', hints: ['WHERE sal > AVG(sal)은 에러예요. 그룹 함수는 WHERE에 못 쓰니까요.', 'WHERE sal > (SELECT AVG(sal) FROM emp)'] },
  { t: 'sql', q: "<b>SCOTT과 같은 직무</b>를 가진 사원의 이름을 조회하세요. (SCOTT 본인 포함)", start: '', sol: "SELECT ename FROM emp WHERE job = (SELECT job FROM emp WHERE ename = 'SCOTT');", hints: ["SCOTT의 job을 서브쿼리로 구해요", "WHERE job = (SELECT job FROM emp WHERE ename = 'SCOTT')"] },
  { t: 'sql', q: '<b>자기 부서의 평균 급여보다</b> 많이 받는 사원의 이름, 부서번호, 급여를 조회하세요. (상관 서브쿼리)', start: '', sol: 'SELECT ename, deptno, sal FROM emp e WHERE sal > (SELECT AVG(sal) FROM emp x WHERE x.deptno = e.deptno);', hints: ['서브쿼리 안에서 바깥 행의 deptno를 참조합니다.', 'WHERE sal > (SELECT AVG(sal) FROM emp x WHERE x.deptno = e.deptno)'] },
  { t: 'sql', q: '<b>부하 직원이 있는</b>(누군가의 mgr인) 사원의 이름을 <code>EXISTS</code>로 조회하세요.', start: '', sol: 'SELECT ename FROM emp e WHERE EXISTS (SELECT 1 FROM emp x WHERE x.mgr = e.empno);', hints: ['EXISTS (서브쿼리)는 서브쿼리 결과가 한 행이라도 있으면 참', 'WHERE EXISTS (SELECT 1 FROM emp x WHERE x.mgr = e.empno)'] },
  { t: 'sql', q: 'WITH 절로 <b>부서별 급여 합계</b>(dept_sum)를 먼저 구한 뒤, 합계가 <b>9000 이상</b>인 부서의 부서명과 합계를 조회하세요.', start: 'WITH dept_sum AS (\n  SELECT deptno, SUM(sal) AS total\n  FROM emp\n  GROUP BY deptno\n)\nSELECT ', sol: 'WITH dept_sum AS (SELECT deptno, SUM(sal) AS total FROM emp GROUP BY deptno) SELECT d.dname, s.total FROM dept_sum s JOIN dept d ON d.deptno = s.deptno WHERE s.total >= 9000;', hints: ['dept_sum을 테이블처럼 dept와 조인하세요', '... FROM dept_sum s JOIN dept d ON d.deptno = s.deptno WHERE s.total >= 9000'] },
  { t: 'mc', q: '<code>WHERE sal &gt; ALL (SELECT sal FROM emp WHERE deptno = 30)</code>과 같은 의미는?', o: ['30번 부서의 최저 급여보다 크다', '30번 부서의 최고 급여보다 크다', '30번 부서의 평균 급여보다 크다', '30번 부서 누군가보다 크다'], a: 1, why: '> ALL은 모든 값보다 커야 하므로 최댓값보다 크다는 뜻입니다. > ANY는 최솟값보다 크다.' },
  { t: 'mc', q: '단일행 연산자(=) 뒤의 서브쿼리가 <b>여러 행</b>을 돌려주면?', o: ['첫 행만 사용한다', 'IN처럼 동작한다', 'ORA-01427 오류', '0건이 나온다'], a: 2, why: 'ORA-01427: single-row subquery returns more than one row. IN을 쓰거나 서브쿼리를 1행으로 줄여야 합니다.' }
  ]});

COURSE.push({ id: 's7', lv: 'sql', title: '집합 연산자', sub: 'UNION · UNION ALL · INTERSECT · MINUS',
  steps: [
  { t: 'th', h: '결과 집합끼리 더하고 빼기', b: `
<table class="ref"><thead><tr><th>연산자</th><th>의미</th><th>중복</th><th>정렬</th></tr></thead><tbody>
<tr><td>UNION</td><td>합집합</td><td>제거</td><td>제거 과정에서 정렬될 수 있음(보장 X)</td></tr>
<tr><td>UNION ALL</td><td>합집합</td><td>유지</td><td>안 함 (가장 빠름)</td></tr>
<tr><td>INTERSECT</td><td>교집합</td><td>제거</td><td>-</td></tr>
<tr><td>MINUS</td><td>차집합 (Oracle. 표준은 EXCEPT)</td><td>제거</td><td>-</td></tr>
</tbody></table>
<ul class="pts">
<li>양쪽 SELECT의 <b>열 개수</b>가 같고 <b>타입 그룹</b>이 맞아야 합니다(이름은 달라도 됨).</li>
<li>결과의 열 이름은 <b>첫 번째</b> SELECT를 따릅니다.</li>
<li>ORDER BY는 맨 마지막에 <b>한 번만</b>. 첫 번째 SELECT의 열 이름·별칭이나 위치 번호를 씁니다.</li>
<li>우선순위는 모두 같고 위에서부터 차례로 처리됩니다. 순서를 바꾸려면 괄호.</li>
</ul>
<div class="honey"><b>꿀팁</b> 중복이 생길 수 없거나 상관없다면 UNION ALL을 쓰세요. UNION은 중복 제거 때문에 정렬·해시 비용이 듭니다.</div>` },
  { t: 'terms', k: ['집합 연산자'] },
  { t: 'ex', h: 'MINUS 맛보기', b: '<p>전체 부서번호에서 사원이 있는 부서번호를 빼면 "빈 부서"가 남습니다.</p>', sql: 'SELECT deptno FROM dept\nMINUS\nSELECT deptno FROM emp;' },
  { t: 'sql', q: '<b>10번 부서</b> 사원과 <b>직무가 ANALYST</b>인 사원의 이름을 합쳐서(중복 제거) 조회하세요.', start: '', sol: "SELECT ename FROM emp WHERE deptno = 10 UNION SELECT ename FROM emp WHERE job = 'ANALYST';", hints: ['두 SELECT를 UNION으로 연결', "... WHERE deptno = 10 UNION SELECT ename FROM emp WHERE job = 'ANALYST'"] },
  { t: 'sql', q: '<b>20번 부서</b>에 있는 직무 중, <b>30번 부서에도 있는</b> 직무를 조회하세요.', start: '', sol: 'SELECT job FROM emp WHERE deptno = 20 INTERSECT SELECT job FROM emp WHERE deptno = 30;', hints: ['교집합 연산자', 'INTERSECT'] },
  { t: 'sql', q: '<b>관리자가 아닌</b>(누구의 mgr도 아닌) 사원의 사원번호를 MINUS로 조회하세요. 힌트: 전체 empno에서 mgr 목록을 뺍니다.', start: '', sol: 'SELECT empno FROM emp MINUS SELECT mgr FROM emp;', hints: ['SELECT empno FROM emp MINUS SELECT mgr FROM emp', 'MINUS는 NOT IN과 달리 NULL 문제 없이 동작해요.'] },
  { t: 'mc', q: '다음 중 오류가 나는 것은?', o: ['SELECT ename, sal FROM emp UNION SELECT dname, deptno FROM dept', 'SELECT ename FROM emp UNION SELECT dname, loc FROM dept', 'SELECT empno FROM emp UNION ALL SELECT deptno FROM dept ORDER BY 1', 'SELECT job FROM emp INTERSECT SELECT job FROM emp'], a: 1, why: '열 개수가 다릅니다(1개 vs 2개). ORA-01789: query block has incorrect number of result columns.' },
  { t: 'mc', q: '<code>SELECT ename AS name FROM emp UNION SELECT dname FROM dept ORDER BY ?</code> 에서 ? 에 올 수 있는 것은? <span class="sub">(두 개 고르기)</span>', o: ['name', 'dname', '1', 'ename'], a: [0, 2], why: '집합 연산의 ORDER BY는 첫 SELECT의 열 이름/별칭 또는 위치 번호만 씁니다. 별칭을 붙였으니 ename이 아니라 name이에요.' }
  ]});

COURSE.push({ id: 's8', lv: 'sql', title: 'DML과 트랜잭션', sub: 'INSERT · UPDATE · DELETE · MERGE · COMMIT · ROLLBACK · SAVEPOINT',
  steps: [
  { t: 'th', h: '데이터 바꾸기', b: `
<pre class="code">INSERT INTO dept (deptno, dname, loc) VALUES (50, 'IT', 'SEOUL');
UPDATE emp SET sal = sal * 1.1 WHERE deptno = 20;
DELETE FROM emp WHERE empno = 7934;
INSERT INTO emp_hist SELECT * FROM emp WHERE deptno = 10;  -- 서브쿼리로 여러 행
MERGE INTO emp t USING emp_stage s ON (t.empno = s.empno)
  WHEN MATCHED THEN UPDATE SET t.sal = s.sal
  WHEN NOT MATCHED THEN INSERT (empno, ename) VALUES (s.empno, s.ename);</pre>
<h4>[[트랜잭션]]</h4>
<ul class="pts">
<li>Oracle은 첫 DML에서 트랜잭션이 <b>자동으로 시작</b>되고, COMMIT 또는 ROLLBACK으로 끝납니다.</li>
<li>[[DDL]](CREATE, ALTER, DROP, TRUNCATE…)과 DCL(GRANT…)은 <b>자동 COMMIT</b>. 그 전까지 했던 DML도 같이 확정됩니다.</li>
<li>정상 종료(exit)는 COMMIT, 비정상 종료는 ROLLBACK.</li>
<li>[[SAVEPOINT]] sp1 → <code>ROLLBACK TO sp1</code>으로 부분 취소.</li>
<li>COMMIT 전까지 변경 내용은 <b>나만</b> 보입니다. 다른 세션은 변경 전 값을 봅니다(읽기 일관성, Undo 덕분).</li>
<li><code>SELECT ... FOR UPDATE</code>는 조회한 행에 미리 락을 겁니다.</li>
</ul>
<table class="ref"><thead><tr><th></th><th>DELETE</th><th>TRUNCATE</th></tr></thead><tbody>
<tr><td>종류</td><td>DML</td><td>DDL (자동 커밋)</td></tr>
<tr><td>롤백</td><td>가능</td><td>불가</td></tr>
<tr><td>WHERE</td><td>가능</td><td>불가 (전부 삭제)</td></tr>
<tr><td>속도·공간</td><td>느림, Undo 생성</td><td>빠름, 공간 반환</td></tr>
</tbody></table>
<div class="warn"><b>실무 대참사 예방</b> WHERE 없는 UPDATE/DELETE는 전체 행을 바꿉니다. 먼저 같은 WHERE로 SELECT해서 대상 행을 확인한 뒤 실행하는 습관을 들이세요.</div>
<div class="warn"><b>연습 엔진 주의</b> 이 엔진은 자동 커밋 방식이라 트랜잭션을 연습하려면 맨 앞에 <code>BEGIN;</code>을 써야 해요(실제 Oracle에는 BEGIN이 필요 없음). MERGE는 실행되지 않으니 문법만 익히세요.</div>` },
  { t: 'terms', k: ['DML', 'DDL', 'TCL', '트랜잭션', 'ACID', 'SAVEPOINT'] },
  { t: 'ex', h: 'ROLLBACK과 SAVEPOINT 체험', b: '<p>결과 표가 여러 개 나옵니다. 각 단계에서 급여가 어떻게 변하는지 보세요.</p>', sql: "BEGIN;  -- 이 엔진 전용. Oracle에서는 생략\nUPDATE emp SET sal = 9999 WHERE ename = 'SMITH';\nSAVEPOINT sp1;\nUPDATE emp SET sal = 0 WHERE ename = 'SMITH';\nSELECT ename, sal FROM emp WHERE ename = 'SMITH';  -- 0\nROLLBACK TO sp1;\nSELECT ename, sal FROM emp WHERE ename = 'SMITH';  -- 9999\nROLLBACK;\nSELECT ename, sal FROM emp WHERE ename = 'SMITH';  -- 800" },
  { t: 'sql', q: "새 부서 <b>(50, 'IT', 'SEOUL')</b>을 dept에 추가하세요.", start: '', sol: "INSERT INTO dept (deptno, dname, loc) VALUES (50, 'IT', 'SEOUL');", check: 'SELECT * FROM dept;', hints: ['INSERT INTO 테이블 (열들) VALUES (값들);', "VALUES (50, 'IT', 'SEOUL')"] },
  { t: 'sql', q: "<b>SALESMAN</b>의 급여를 <b>100씩</b> 올리세요.", start: '', sol: "UPDATE emp SET sal = sal + 100 WHERE job = 'SALESMAN';", check: 'SELECT empno, sal FROM emp;', hints: ["UPDATE emp SET sal = sal + 100 WHERE ...", "WHERE job = 'SALESMAN'"] },
  { t: 'sql', q: '커미션이 <b>0이거나 NULL</b>인 SALESMAN에게 커미션 <b>200</b>을 주세요. (TURNER만 해당)', start: '', sol: "UPDATE emp SET comm = 200 WHERE job = 'SALESMAN' AND (comm = 0 OR comm IS NULL);", check: 'SELECT empno, comm FROM emp;', hints: ['NVL(comm, 0) = 0 을 써도 돼요', "WHERE job = 'SALESMAN' AND NVL(comm, 0) = 0"] },
  { t: 'sql', q: '<b>부서 40</b>을 dept에서 삭제하세요.', start: '', sol: 'DELETE FROM dept WHERE deptno = 40;', check: 'SELECT deptno FROM dept;', hints: ['DELETE FROM dept WHERE ...'], why: '부서 10을 지우려고 하면 FK 때문에 실패합니다(자식 행 존재, ORA-02292). 직접 시도해 보세요!' },
  { t: 'mc', q: '다음을 순서대로 실행한 뒤 emp의 SMITH 급여는?<pre class="code">UPDATE emp SET sal = 1000 WHERE ename = \'SMITH\';\nCREATE TABLE t1 (c1 NUMBER);\nUPDATE emp SET sal = 2000 WHERE ename = \'SMITH\';\nROLLBACK;</pre>', o: ['800 (원래 값)', '1000', '2000', 'CREATE에서 오류'], a: 1, why: 'CREATE TABLE(DDL)이 실행되며 자동 COMMIT되어 1000이 확정됐고, 그 뒤의 2000만 ROLLBACK으로 취소됩니다.' },
  { t: 'mc', q: 'TRUNCATE TABLE에 대해 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['ROLLBACK으로 되돌릴 수 있다', 'WHERE 절을 쓸 수 있다', 'DDL이므로 자동 커밋된다', '사용하던 저장 공간을 반환한다(기본)'], a: [2, 3], why: 'TRUNCATE는 DDL이라 자동 커밋되고 되돌릴 수 없으며, 기본적으로 공간도 반환(DROP STORAGE)합니다.' },
  { t: 'mc', q: '세션 A가 UPDATE 후 COMMIT하지 않았습니다. 세션 B가 같은 행을 SELECT하면?', o: ['A가 바꾼 새 값을 본다', 'A가 COMMIT할 때까지 대기한다', '변경 전 값을 본다', '오류가 난다'], a: 2, why: 'Oracle은 읽기가 쓰기를 기다리지 않습니다. Undo에 저장된 변경 전 값으로 읽기 일관성을 보장해요. 단, B가 같은 행을 UPDATE하려 하면 락 때문에 대기합니다.' }
  ]});

COURSE.push({ id: 's9', lv: 'sql', title: 'DDL · 데이터 타입 · 제약조건', sub: 'CREATE · ALTER · DROP · PK · FK · CHECK · CASCADE',
  steps: [
  { t: 'th', h: '테이블 만들기', b: `
<pre class="code">CREATE TABLE members (
  member_id  NUMBER(10)    CONSTRAINT members_pk PRIMARY KEY,
  email      VARCHAR2(100) NOT NULL CONSTRAINT members_email_uk UNIQUE,
  grade      CHAR(1)       DEFAULT 'B' CHECK (grade IN ('A','B','C')),
  deptno     NUMBER(2)     REFERENCES dept(deptno) ON DELETE SET NULL,
  joined_at  DATE          DEFAULT SYSDATE
);</pre>
<table class="ref"><thead><tr><th>타입</th><th>설명</th></tr></thead><tbody>
<tr><td>NUMBER(p, s)</td><td>전체 p자리, 소수 s자리. NUMBER(7,2) → 최대 99999.99</td></tr>
<tr><td>VARCHAR2(n)</td><td>가변 길이 문자 (최대 4000바이트, 확장 시 32767)</td></tr>
<tr><td>CHAR(n)</td><td>고정 길이. 남는 자리는 공백으로 채움</td></tr>
<tr><td>DATE / TIMESTAMP</td><td>날짜+초 / 소수 초와 시간대까지</td></tr>
<tr><td>CLOB / BLOB</td><td>대용량 문자 / 이진 데이터</td></tr>
<tr><td>BOOLEAN</td><td>23ai부터 SQL에서 사용 가능</td></tr>
</tbody></table>
<h4>[[제약조건]] 다섯 가지</h4>
<p><b>NOT NULL</b>(열 레벨만 가능) · <b>UNIQUE</b> · <b>PRIMARY KEY</b> · <b>FOREIGN KEY</b> · <b>CHECK</b>. 이름을 안 주면 SYS_C00xxxx 같은 이름이 자동으로 붙어요. 직접 이름을 붙이면 오류 메시지만 보고도 원인을 알 수 있습니다.</p>
<ul class="pts">
<li><code>ON DELETE CASCADE</code>: 부모 삭제 시 자식도 삭제. <code>ON DELETE SET NULL</code>: 자식의 FK를 NULL로.</li>
<li>ALTER TABLE: <code>ADD (열 타입)</code>, <code>MODIFY (열 새타입)</code>, <code>DROP COLUMN 열</code>, <code>SET UNUSED (열)</code>, <code>RENAME COLUMN a TO b</code>, <code>READ ONLY</code>.</li>
<li><code>DROP TABLE t;</code>는 휴지통(Recycle Bin)으로 → <code>FLASHBACK TABLE t TO BEFORE DROP;</code>으로 복구. <code>PURGE</code>를 붙이면 영구 삭제.</li>
<li>CTAS: <code>CREATE TABLE t AS SELECT ...</code> 는 NOT NULL 외의 제약조건은 복사하지 않습니다.</li>
</ul>
<div class="honey"><b>꿀팁</b> 돈은 FLOAT 대신 NUMBER(정확한 십진수)로. 시험에는 "NOT NULL만 테이블 레벨로 정의할 수 없다", "PK를 만들면 고유 인덱스가 자동 생성된다"가 자주 나와요.</div>` },
  { t: 'terms', k: ['PK', 'FK', 'UK', '복합키', '제약조건', '무결성'] },
  { t: 'ex', h: '제약조건이 막아 주는 것 보기', b: '<p>마지막 두 INSERT는 일부러 실패하게 만들었어요. 어떤 오류가 나는지 확인하고 한 줄씩 지워 가며 실행해 보세요.</p>', sql: "CREATE TABLE members (\n  member_id NUMBER(10) PRIMARY KEY,\n  email     VARCHAR2(100) NOT NULL UNIQUE,\n  grade     CHAR(1) DEFAULT 'B' CHECK (grade IN ('A','B','C'))\n);\nINSERT INTO members (member_id, email) VALUES (1, 'a@x.com');\nSELECT * FROM members;\nINSERT INTO members VALUES (2, 'a@x.com', 'A');   -- UNIQUE 위반\nINSERT INTO members VALUES (3, 'b@x.com', 'Z');   -- CHECK 위반" },
  { t: 'sql', q: '다음 조건으로 <code>projects</code> 테이블을 만드세요.<br>· <code>project_id</code> NUMBER, 기본키<br>· <code>name</code> VARCHAR2(50), NOT NULL<br>· <code>budget</code> NUMBER(10,2), 0 이상(CHECK)<br>· <code>deptno</code> NUMBER(2), dept(deptno) 참조 FK', start: 'CREATE TABLE projects (\n  \n);', sol: 'CREATE TABLE projects (project_id NUMBER PRIMARY KEY, name VARCHAR2(50) NOT NULL, budget NUMBER(10,2) CHECK (budget >= 0), deptno NUMBER(2) REFERENCES dept(deptno));', check: "SELECT name, pk > 0, \"notnull\" OR pk > 0 FROM pragma_table_info('projects') UNION ALL SELECT \"table\", \"from\", \"to\" FROM pragma_foreign_key_list('projects');", hints: ['열마다 "이름 타입 제약조건" 형식, 열 사이는 쉼표', 'budget NUMBER(10,2) CHECK (budget >= 0)', 'deptno NUMBER(2) REFERENCES dept(deptno)'], why: '채점은 열 이름·PK·NOT NULL·FK 구성을 비교합니다. CHECK는 직접 음수 INSERT로 확인해 보세요.' },
  { t: 'mc', q: '이메일 중복 가입을 막는 데 가장 알맞은 제약조건은?', o: ['NOT NULL', 'CHECK', 'UNIQUE', 'FOREIGN KEY'], a: 2, why: 'UNIQUE는 같은 값이 두 번 들어오지 못하게 합니다. PK와 달리 NULL은 여러 개 허용돼요.' },
  { t: 'mc', q: '테이블 레벨(out-of-line)로 정의할 <b>수 없는</b> 제약조건은?', o: ['PRIMARY KEY', 'NOT NULL', 'FOREIGN KEY', 'CHECK'], a: 1, why: 'NOT NULL은 열 레벨에서만 정의합니다. 나중에 추가하려면 ALTER TABLE ... MODIFY (col NOT NULL).' },
  { t: 'mc', q: 'dept의 부서를 지우면 그 부서 사원들의 deptno가 자동으로 NULL이 되게 하려면 emp의 FK에 무엇을 붙일까요?', o: ['ON DELETE CASCADE', 'ON DELETE SET NULL', 'ON UPDATE CASCADE', 'DEFERRABLE'], a: 1, why: 'SET NULL은 자식의 FK 값을 NULL로 바꿉니다. CASCADE는 자식 행을 같이 지우고요. Oracle에는 ON UPDATE CASCADE가 없습니다.' },
  { t: 'mc', q: '<code>CREATE TABLE emp2 AS SELECT * FROM emp;</code>로 만든 emp2에 복사되는 것은?', o: ['데이터와 열 구조, NOT NULL 제약', '모든 제약조건과 인덱스', '데이터만, 열 타입은 모두 VARCHAR2', 'PK와 FK까지 전부'], a: 0, why: 'CTAS는 데이터와 열 정의, 명시적 NOT NULL만 가져옵니다. PK·UK·FK·CHECK·인덱스는 따로 만들어야 해요.' }
  ]});

COURSE.push({ id: 's10', lv: 'sql', title: '뷰 · 시퀀스 · 인덱스 · 동의어', sub: '스키마 객체와 데이터 딕셔너리',
  steps: [
  { t: 'th', h: '테이블 말고도 있는 객체들', b: `
<h4>[[뷰]]</h4>
<pre class="code">CREATE OR REPLACE VIEW v_dept20 AS
  SELECT empno, ename, sal FROM emp WHERE deptno = 20
  WITH CHECK OPTION;   -- 뷰 조건을 벗어나는 INSERT/UPDATE 금지
-- WITH READ ONLY : DML 자체 금지</pre>
<p>단순 뷰(테이블 1개, 함수·그룹 없음)는 DML이 가능하지만, GROUP BY·DISTINCT·그룹 함수·ROWNUM이 들어간 복합 뷰는 DML이 제한됩니다.</p>
<h4>[[시퀀스]]</h4>
<pre class="code">CREATE SEQUENCE emp_seq START WITH 1000 INCREMENT BY 1 CACHE 20;
INSERT INTO emp (empno, ename) VALUES (emp_seq.NEXTVAL, 'NEW');
SELECT emp_seq.CURRVAL FROM dual;  -- 이 세션에서 NEXTVAL을 한 번은 해야 사용 가능
-- 12c+: empno NUMBER GENERATED ALWAYS AS IDENTITY</pre>
<h4>[[인덱스]]</h4>
<pre class="code">CREATE INDEX emp_ename_ix ON emp (ename);
CREATE INDEX emp_upper_ix ON emp (UPPER(ename));  -- 함수 기반 인덱스
ALTER INDEX emp_ename_ix INVISIBLE;              -- 옵티마이저가 무시</pre>
<h4>[[동의어]]</h4>
<pre class="code">CREATE PUBLIC SYNONYM e FOR scott.emp;</pre>
<h4>[[데이터 딕셔너리]]</h4>
<p><code>USER_TABLES</code>(내 것) · <code>ALL_TABLES</code>(볼 수 있는 것) · <code>DBA_TABLES</code>(전부). 제약조건은 <code>USER_CONSTRAINTS</code>(CONSTRAINT_TYPE: P, U, R, C), 열은 <code>USER_TAB_COLUMNS</code>.</p>
<div class="warn"><b>연습 엔진 주의</b> 이 엔진에서는 뷰와 인덱스는 실행되지만 시퀀스·동의어·딕셔너리 USER_ 뷰는 없어요.</div>` },
  { t: 'terms', k: ['뷰', '시퀀스', '인덱스', '동의어', '데이터 딕셔너리'] },
  { t: 'ex', h: '뷰 만들어 조회하기', b: '<p>뷰는 저장된 SELECT입니다. 만든 다음 테이블처럼 조회합니다.</p>', sql: "CREATE VIEW v_emp_dept AS\n  SELECT e.ename, e.sal, d.dname, d.loc\n  FROM emp e JOIN dept d ON e.deptno = d.deptno;\n\nSELECT * FROM v_emp_dept WHERE loc = 'CHICAGO';" },
  { t: 'sql', q: '<b>부서별 급여 통계</b> 뷰 <code>v_dept_stat</code>를 만드세요. 열: deptno, cnt(사원수), avg_sal(평균 급여).', start: 'CREATE VIEW v_dept_stat AS\n', sol: 'CREATE VIEW v_dept_stat AS SELECT deptno, COUNT(*) AS cnt, AVG(sal) AS avg_sal FROM emp GROUP BY deptno;', check: 'SELECT * FROM v_dept_stat;', hints: ['CREATE VIEW 이름 AS SELECT ...', 'SELECT deptno, COUNT(*) AS cnt, AVG(sal) AS avg_sal FROM emp GROUP BY deptno'] },
  { t: 'mc', q: '시퀀스에 대해 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['ROLLBACK하면 NEXTVAL로 뽑은 번호도 되돌아간다', 'CURRVAL은 해당 세션에서 NEXTVAL을 먼저 호출해야 쓸 수 있다', 'CACHE를 쓰면 인스턴스 장애 시 번호 공백이 생길 수 있다', '하나의 시퀀스는 하나의 테이블에서만 쓸 수 있다'], a: [1, 2], why: '뽑힌 번호는 롤백해도 돌아오지 않고, 캐시된 번호는 장애 시 사라져 공백이 생깁니다. 시퀀스는 테이블과 독립된 객체라 여러 테이블에서 쓸 수 있어요.' },
  { t: 'mc', q: '<code>WITH CHECK OPTION</code>이 있는 뷰 v_dept20(WHERE deptno=20)에 대해 실패하는 문장은?', o: ["SELECT * FROM v_dept20", "UPDATE v_dept20 SET sal = sal + 1", "UPDATE v_dept20 SET deptno = 30 WHERE empno = 7369", "DELETE FROM v_dept20 WHERE empno = 7369"], a: 2, why: 'deptno를 30으로 바꾸면 그 행은 뷰 조건(deptno=20)을 벗어나므로 ORA-01402 오류가 납니다.' },
  { t: 'mc', q: 'USER_CONSTRAINTS에서 외래키의 CONSTRAINT_TYPE 값은?', o: ['F', 'FK', 'R', 'P'], a: 2, why: 'R(Referential)입니다. P=Primary, U=Unique, C=Check(NOT NULL 포함).' },
  { t: 'mc', q: '인덱스가 자동으로 만들어지는 경우는? <span class="sub">(두 개 고르기)</span>', o: ['PRIMARY KEY 제약 생성', 'FOREIGN KEY 제약 생성', 'UNIQUE 제약 생성', 'CHECK 제약 생성'], a: [0, 2], why: 'PK와 UK는 고유 인덱스를 자동 생성합니다. FK에는 자동으로 만들지 않아서 직접 만들어 주는 것이 좋아요(락·조인 성능).' }
  ]});

COURSE.push({ id: 's11', lv: 'sql', title: '권한과 롤', sub: 'GRANT · REVOKE · WITH ADMIN / GRANT OPTION',
  steps: [
  { t: 'th', h: '누가 무엇을 할 수 있나', b: `
<pre class="code">GRANT CREATE SESSION, CREATE TABLE TO dev1;           -- 시스템 권한
GRANT SELECT, UPDATE (sal) ON scott.emp TO dev1;       -- 객체 권한 (열 단위도 가능)
CREATE ROLE app_read;  GRANT SELECT ON scott.emp TO app_read;  GRANT app_read TO dev1;
REVOKE UPDATE ON scott.emp FROM dev1;</pre>
<table class="ref"><thead><tr><th></th><th>[[시스템 권한]]</th><th>[[객체 권한]]</th></tr></thead><tbody>
<tr><td>예</td><td>CREATE SESSION, CREATE TABLE, SELECT ANY TABLE</td><td>SELECT ON emp, EXECUTE ON pkg</td></tr>
<tr><td>재부여 옵션</td><td>WITH ADMIN OPTION</td><td>WITH GRANT OPTION</td></tr>
<tr><td>회수 시 연쇄</td><td><b>안 됨</b> (받은 사람이 준 권한은 남음)</td><td><b>됨</b> (같이 회수)</td></tr>
</tbody></table>
<ul class="pts">
<li>로그인하려면 최소 <b>CREATE SESSION</b>이 필요합니다.</li>
<li>내 스키마 객체는 권한 없이 쓸 수 있고, 남의 객체는 <code>스키마.객체</code>로 접근합니다.</li>
<li><code>PUBLIC</code>에게 주면 모든 사용자에게 주는 것.</li>
<li>23ai: 스키마 단위 권한 <code>GRANT SELECT ANY TABLE ON SCHEMA hr TO rpt;</code>, 개발자용 롤 <code>DB_DEVELOPER_ROLE</code>.</li>
</ul>` },
  { t: 'terms', k: ['DCL', '시스템 권한', '객체 권한', '롤'] },
  { t: 'mc', q: 'A가 B에게 SELECT ON emp를 WITH GRANT OPTION으로 주고, B가 C에게 같은 권한을 줬습니다. A가 B의 권한을 회수하면?', o: ['B만 잃는다', 'B와 C 모두 잃는다', 'C만 잃는다', '오류가 난다'], a: 1, why: '객체 권한은 연쇄 회수(cascade)됩니다. 시스템 권한(WITH ADMIN OPTION)이었다면 C의 권한은 남아요.' },
  { t: 'mc', q: '새 사용자가 SQL*Plus로 접속조차 못 합니다. 가장 먼저 필요한 권한은?', o: ['CREATE TABLE', 'CREATE SESSION', 'CONNECT ANY', 'SELECT ANY DICTIONARY'], a: 1, why: '세션을 만들 권한이 있어야 로그인이 됩니다. (CONNECT 롤에는 CREATE SESSION이 들어 있어요.)' },
  { t: 'mc', q: '롤에 대해 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['롤에는 시스템 권한과 객체 권한을 모두 담을 수 있다', '롤은 다른 롤을 포함할 수 없다', '롤은 특정 스키마가 소유한다', '롤 하나를 여러 사용자에게 부여할 수 있다'], a: [0, 3], why: '롤은 어떤 스키마에도 속하지 않고, 권한과 다른 롤을 담을 수 있으며, 여러 사용자에게 줄 수 있습니다.' },
  { t: 'fill', q: 'dev1에게 scott.emp 테이블의 <b>SELECT 권한</b>을 주는 문장을 완성하세요.', pre: '', ans: ['^grant\\s+select\\s+on\\s+scott\\.emp\\s+to\\s+dev1;?$'], placeholder: 'GRANT ...', hint: 'GRANT 권한 ON 객체 TO 사용자', why: 'GRANT SELECT ON scott.emp TO dev1;' }
  ]});

COURSE.push({ id: 's12', lv: 'sql', title: 'DB 설계와 정규화', sub: '관계 · 1NF · 2NF · 3NF · 실무 설계 케이스',
  steps: [
  { t: 'th', h: '관계의 종류와 FK의 위치', b: `
<table class="ref"><thead><tr><th>관계</th><th>예</th><th>구현</th></tr></thead><tbody>
<tr><td>1 : 1</td><td>사원 — 사원 상세</td><td>한쪽 PK를 다른 쪽 PK 겸 FK로</td></tr>
<tr><td>1 : N</td><td>부서 — 사원</td><td><b>N쪽(사원)</b>에 FK(deptno)</td></tr>
<tr><td>N : M</td><td>학생 — 수업</td><td><b>중간 테이블</b>(수강: 학생ID, 수업ID 복합 PK, 각각 FK)</td></tr>
</tbody></table>
<h4>[[정규화]] 단계별 예</h4>
<p>나쁜 주문 테이블: <code>orders(order_id, cust_name, cust_phone, product1, product2, product3, ...)</code></p>
<ul class="pts">
<li><b>1NF</b> 한 칸에 하나의 값(원자값), 반복 열 금지 → 상품을 별도 행으로 (order_items).</li>
<li><b>2NF</b> 복합키의 <b>일부</b>에만 종속된 열 제거 → order_items(order_id, product_id)에 product_name을 두면 product_id에만 종속 → products로 분리.</li>
<li><b>3NF</b> 키가 아닌 열이 다른 키 아닌 열에 종속(이행 종속) 금지 → orders의 cust_phone은 cust_id를 통해 정해지니 customers로 분리.</li>
</ul>
<p>정규화를 안 하면 생기는 문제: <b>갱신 이상</b>(전화번호 하나 바꾸는데 여러 행 수정), <b>삽입 이상</b>(주문 없는 고객은 등록 불가), <b>삭제 이상</b>(주문을 지웠더니 고객 정보도 사라짐).</p>
<div class="honey"><b>실무 케이스: 일부러 중복을 두는 경우</b> order_items에 <code>unit_price</code>(주문 당시 가격)를 저장하는 것은 정규화 위반이 아닙니다. 상품 가격이 나중에 바뀌어도 과거 주문 금액이 변하면 안 되니까요. "현재 값"과 "그 시점의 값"은 다른 데이터예요.</div>
<div class="honey"><b>설계 순서 체크리스트</b> ① 업무 문장에서 명사 뽑기(엔티티) ② 관계가 1:N인지 N:M인지 판단 ③ 각 테이블 PK 정하기(대리키 vs 자연키) ④ N쪽에 FK ⑤ 중복·반복 열 제거 ⑥ 자주 조회하는 조건에 인덱스.</div>` },
  { t: 'terms', k: ['ERD', '카디널리티', '정규화', '반정규화', '대리키'] },
  { t: 'sql', q: '학생-수업 N:M 관계를 위한 중간 테이블 <code>enrollments</code>를 만드세요.<br>· <code>student_id</code> → students(student_id) FK<br>· <code>course_id</code> → courses(course_id) FK<br>· 두 열을 합친 <b>복합 기본키</b><br><span class="sub">students, courses 테이블은 이미 만들어져 있어요.</span>', setup: 'CREATE TABLE students (student_id NUMBER PRIMARY KEY, name VARCHAR2(30)); CREATE TABLE courses (course_id NUMBER PRIMARY KEY, title VARCHAR2(50));', start: 'CREATE TABLE enrollments (\n  student_id NUMBER,\n  course_id  NUMBER,\n  \n);', sol: 'CREATE TABLE enrollments (student_id NUMBER REFERENCES students(student_id), course_id NUMBER REFERENCES courses(course_id), PRIMARY KEY (student_id, course_id));', check: "SELECT name, pk > 0 FROM pragma_table_info('enrollments') WHERE name IN ('student_id','course_id') UNION ALL SELECT \"table\", \"from\" FROM pragma_foreign_key_list('enrollments');", hints: ['복합 PK는 열 정의 뒤에 테이블 레벨로: PRIMARY KEY (a, b)', 'FK는 열 옆에 REFERENCES 테이블(열)'] },
  { t: 'mc', q: '"한 학생은 여러 수업을 듣고, 한 수업에는 여러 학생이 있다." 올바른 설계는?', o: ['students에 course_id 열 추가', 'courses에 student_id 열 추가', '두 PK를 FK로 갖는 중간 테이블 생성', "students에 'courses' 열을 두고 '1,2,3'처럼 저장"], a: 2, why: 'N:M은 중간(교차) 테이블로 풉니다. 쉼표로 여러 값을 저장하면 1NF 위반이에요.' },
  { t: 'mc', q: "customers 테이블의 hobby 열에 '축구,독서,게임'처럼 저장했습니다. 위반한 것은?", o: ['1NF', '2NF', '3NF', '위반 아님'], a: 0, why: '한 칸에 여러 값이 들어가면 원자값 규칙(1NF) 위반입니다. 취미 테이블을 따로 두세요.' },
  { t: 'mc', q: 'order_items(order_id, product_id, quantity, product_name) — PK는 (order_id, product_id). product_name이 위반하는 것은?', o: ['1NF', '2NF', '3NF', 'BCNF만'], a: 1, why: 'product_name은 PK의 일부(product_id)에만 종속되는 부분 종속이라 2NF 위반입니다.' },
  { t: 'mc', q: 'emp(empno PK, deptno, dname)에서 dname이 위반하는 것은?', o: ['1NF', '2NF', '3NF', '위반 아님'], a: 2, why: 'empno → deptno → dname. 키가 아닌 deptno를 통해 정해지는 이행 종속이라 3NF 위반입니다. 그래서 dept 테이블을 따로 둡니다.' },
  { t: 'mc', q: '[설계 케이스] 회원이 탈퇴해도 회계 감사 때문에 주문 기록은 5년간 보관해야 합니다. 가장 알맞은 설계는?', o: ['회원 행을 DELETE하고 주문은 ON DELETE CASCADE로 같이 삭제', '회원 행은 남기고 status/deleted_at 열로 탈퇴 표시, 개인정보 열은 마스킹', '주문 테이블의 FK를 제거', '탈퇴 회원을 별도 DB로 옮기고 FK 없이 문자열로 보관'], a: 1, why: '소프트 삭제(논리 삭제) + 개인정보 마스킹이 보관 의무와 개인정보 보호를 함께 만족하는 일반적인 방법입니다.' },
  { t: 'mc', q: '[설계 케이스] 게시판 댓글에 대댓글(답글의 답글)을 무한히 달 수 있게 하려면?', o: ['comments에 reply1, reply2, reply3 열 추가', 'comments에 parent_id 열을 두고 comments(comment_id)를 참조하는 자기 참조 FK', '깊이마다 테이블을 새로 생성', '댓글 본문에 부모 번호를 텍스트로 기록'], a: 1, why: '같은 테이블을 가리키는 자기 참조 FK(emp.mgr → emp.empno와 같은 구조)입니다. 조회는 CONNECT BY 계층 쿼리나 재귀 WITH로 합니다.' }
  ]});

COURSE.push({ id: 's13', lv: 'sql', title: '분석 함수와 계층 쿼리', sub: 'RANK · ROW_NUMBER · LAG · 누적합 · CONNECT BY · ROLLUP',
  steps: [
  { t: 'th', h: '행을 유지한 채 계산하기', b: `
<p>GROUP BY는 행을 하나로 <b>접지만</b>, 분석(윈도우) 함수는 행을 그대로 두고 옆에 계산 결과를 붙입니다.</p>
<pre class="code">SELECT ename, deptno, sal,
       RANK()       OVER (ORDER BY sal DESC)                    AS rnk,
       DENSE_RANK() OVER (ORDER BY sal DESC)                    AS drnk,
       ROW_NUMBER() OVER (PARTITION BY deptno ORDER BY sal DESC) AS rn_in_dept,
       SUM(sal)     OVER (ORDER BY hiredate)                    AS running_total,
       LAG(sal)     OVER (ORDER BY hiredate)                    AS prev_sal
FROM emp;</pre>
<ul class="pts">
<li>동점 3000이 둘이면 RANK: 1,2,<b>2,4</b> / DENSE_RANK: 1,2,<b>2,3</b> / ROW_NUMBER: 1,2,3,4</li>
<li><code>PARTITION BY</code> = 그룹 안에서 따로 계산(그룹을 접지 않는 GROUP BY).</li>
<li>LAG/LEAD = 이전/다음 행 값.</li>
</ul>
<h4>계층 쿼리 (Oracle 고유, 시험 단골)</h4>
<pre class="code">SELECT LEVEL, LPAD(' ', 2*(LEVEL-1)) || ename AS org
FROM emp
START WITH mgr IS NULL
CONNECT BY PRIOR empno = mgr;   -- PRIOR 쪽이 부모</pre>
<h4>소계: ROLLUP / CUBE / GROUPING SETS</h4>
<p><code>GROUP BY ROLLUP(deptno, job)</code> → (deptno, job)별 + deptno별 소계 + 전체 합계.</p>
<div class="warn"><b>연습 엔진 주의</b> 분석 함수는 실행되지만, CONNECT BY와 ROLLUP은 이 엔진에서 지원하지 않아요. 계층은 아래 재귀 WITH 예제로 원리를 확인하세요.</div>` },
  { t: 'ex', h: '조직도: 재귀 WITH로 CONNECT BY 흉내', b: '<p>Oracle의 CONNECT BY와 같은 결과를 표준 재귀 WITH로 만든 것입니다. Oracle도 11gR2부터 이 문법을 지원해요.</p>', sql: "WITH RECURSIVE org (empno, ename, mgr, lvl, path) AS (\n  SELECT empno, ename, mgr, 1, ename FROM emp WHERE mgr IS NULL\n  UNION ALL\n  SELECT e.empno, e.ename, e.mgr, o.lvl + 1, o.path || ' > ' || e.ename\n  FROM emp e JOIN org o ON e.mgr = o.empno\n)\nSELECT lvl, LPAD(' ', 2 * (lvl - 1), ' ') || ename AS org_chart, path\nFROM org ORDER BY path;" },
  { t: 'sql', q: '이름, 급여, 급여 높은 순 <b>RANK</b>를 <code>rnk</code>로 조회하세요.', start: '', sol: 'SELECT ename, sal, RANK() OVER (ORDER BY sal DESC) AS rnk FROM emp;', hints: ['RANK() OVER (ORDER BY ...)', 'RANK() OVER (ORDER BY sal DESC)'] },
  { t: 'sql', q: '<b>부서별 급여 1위</b> 사원의 부서번호, 이름, 급여를 조회하세요. (ROW_NUMBER + PARTITION BY + 인라인 뷰. 동점은 이름순으로 하나만)', start: '', sol: 'SELECT deptno, ename, sal FROM (SELECT deptno, ename, sal, ROW_NUMBER() OVER (PARTITION BY deptno ORDER BY sal DESC, ename) AS rn FROM emp) WHERE rn = 1;', hints: ['안쪽에서 순번을 매기고, 바깥에서 rn = 1만 남깁니다.', 'ROW_NUMBER() OVER (PARTITION BY deptno ORDER BY sal DESC, ename)'], why: '분석 함수는 WHERE에 바로 쓸 수 없어서(실행 순서상 SELECT 단계에서 계산) 인라인 뷰나 WITH로 한 번 감싸야 합니다. 20번 부서는 SCOTT·FORD가 3000 동점이라 이름순으로 FORD가 1위.' },
  { t: 'sql', q: '입사일 순으로 이름, 입사일, 급여, <b>누적 급여 합계</b>(<code>running</code>)를 조회하세요.', start: '', sol: 'SELECT ename, hiredate, sal, SUM(sal) OVER (ORDER BY hiredate, empno) AS running FROM emp;', hints: ['SUM(sal) OVER (ORDER BY hiredate)', '같은 입사일(FORD, JAMES 1981-12-03)이 있으니 ORDER BY hiredate, empno로 순서를 확정하세요.'], why: '같은 정렬값이 있으면 기본 윈도우(RANGE)는 동점 행을 한꺼번에 더합니다. empno를 추가해 순서를 확정하면 행마다 하나씩 누적돼요.' },
  { t: 'mc', q: '<code>CONNECT BY PRIOR empno = mgr</code>의 의미는?', o: ['자식에서 부모 방향으로 탐색', '부모의 empno가 자식의 mgr과 같다(위→아래 탐색)', '같은 mgr끼리 묶는다', 'empno와 mgr이 같은 행만 고른다'], a: 1, why: 'PRIOR가 붙은 쪽이 앞 단계(부모) 행입니다. 부모 empno = 자식 mgr이므로 위에서 아래로 내려갑니다.' },
  { t: 'mc', q: '급여 5000, 3000, 3000, 2975 순서일 때 DENSE_RANK 값은?', o: ['1, 2, 3, 4', '1, 2, 2, 4', '1, 2, 2, 3', '1, 1, 2, 3'], a: 2, why: 'DENSE_RANK는 동점 뒤에 번호를 건너뛰지 않습니다. RANK였다면 1, 2, 2, 4.' }
  ]});

COURSE.push({ id: 's14', lv: 'sql', title: '[케이스] 버그 쿼리 수리소', sub: 'AI가 짠 쿼리에서 자주 나오는 실수 고치기',
  steps: [
  { t: 'th', h: '증상으로 원인 찾기', b: `
<p>실무에서 받는 쿼리는 "돌아가긴 하는데 결과가 이상한" 경우가 더 무섭습니다. 증상별 의심 포인트를 정리했어요.</p>
<table class="ref"><thead><tr><th>증상</th><th>먼저 의심할 것</th></tr></thead><tbody>
<tr><td>행 수가 갑자기 몇 배로</td><td>조인 조건 누락(카티션 곱), 1:N 조인 후 중복 집계</td></tr>
<tr><td>결과 0건</td><td><code>= NULL</code>, <code>NOT IN</code> + NULL, 대소문자, 날짜에 시각 포함</td></tr>
<tr><td>없어야 할 행이 섞임</td><td>AND/OR 우선순위(괄호 누락)</td></tr>
<tr><td>0이어야 할 값이 1</td><td>외부 조인 + COUNT(*)</td></tr>
<tr><td>합계가 NULL</td><td>NULL 산술, NVL 누락</td></tr>
<tr><td>ORA-00979 / 00934</td><td>GROUP BY 누락 / WHERE에 그룹 함수</td></tr>
</tbody></table>
<div class="honey"><b>꿀팁</b> 긴 쿼리는 WITH로 단계를 쪼개서 각 단계 결과를 하나씩 SELECT해 보세요. 어디서 행 수가 틀어지는지 바로 보입니다.</div>` },
  { t: 'sql', q: '<b>[증상] 이름과 부서명을 뽑았더니 56행이 나와요.</b> (사원은 14명) 고쳐 주세요.', start: 'SELECT e.ename, d.dname\nFROM emp e, dept d;', sol: 'SELECT e.ename, d.dname FROM emp e, dept d WHERE e.deptno = d.deptno;', hints: ['14 × 4 = 56. 무엇이 빠졌을까요?', 'WHERE e.deptno = d.deptno'] },
  { t: 'sql', q: "<b>[증상] '30번 부서 사원 중 급여 2500 이상이거나 직무가 CLERK인 사람'을 원했는데 다른 부서 사람이 섞여요.</b>", start: "SELECT ename, deptno, job, sal FROM emp\nWHERE deptno = 30 AND sal >= 2500 OR job = 'CLERK';", sol: "SELECT ename, deptno, job, sal FROM emp WHERE deptno = 30 AND (sal >= 2500 OR job = 'CLERK');", hints: ['AND가 OR보다 먼저 계산됩니다. 지금은 (30번 AND 2500 이상) OR (CLERK 전체)예요.', 'OR로 묶인 두 조건을 괄호로'] },
  { t: 'sql', q: '<b>[증상] 커미션 포함 부서별 총 지급액을 구했는데 10번, 20번 부서가 NULL이에요.</b>', start: 'SELECT deptno, SUM(sal + comm) AS total_pay\nFROM emp GROUP BY deptno;', sol: 'SELECT deptno, SUM(sal + NVL(comm, 0)) AS total_pay FROM emp GROUP BY deptno;', hints: ['sal + comm은 comm이 NULL이면 NULL. SUM은 NULL을 건너뛰지만, 그 부서 전원이 NULL이면?', 'SUM(sal + NVL(comm, 0))'] },
  { t: 'sql', q: '<b>[증상] 부하가 없는 사원(말단)을 찾는데 0건이에요.</b>', start: 'SELECT ename FROM emp\nWHERE empno NOT IN (SELECT mgr FROM emp);', sol: 'SELECT ename FROM emp WHERE empno NOT IN (SELECT mgr FROM emp WHERE mgr IS NOT NULL);', hints: ['서브쿼리 결과에 KING의 mgr(NULL)이 섞여 있어요.', 'WHERE mgr IS NOT NULL을 서브쿼리에 추가하거나 NOT EXISTS로'] },
  { t: 'sql', q: '<b>[증상] 직무별 인원이 3명 이상인 직무만 보려는데 ORA-00934 오류가 나요.</b>', start: 'SELECT job, COUNT(*) FROM emp\nWHERE COUNT(*) >= 3\nGROUP BY job;', sol: 'SELECT job, COUNT(*) FROM emp GROUP BY job HAVING COUNT(*) >= 3;', hints: ['그룹 함수 조건은 어디에?', 'HAVING COUNT(*) >= 3'] },
  { t: 'sql', q: '<b>[증상] 부서별 "사원 수"와 "급여 등급 3 이상 인원"을 같이 뽑는데, 사원 수가 이상하게 나와요.</b> 의도: deptno, 전체 인원(cnt), 등급 3 이상 인원(high_cnt).', start: "SELECT e.deptno, COUNT(*) AS cnt, COUNT(*) AS high_cnt\nFROM emp e JOIN salgrade s ON e.sal BETWEEN s.losal AND s.hisal\nWHERE s.grade >= 3\nGROUP BY e.deptno;", sol: 'SELECT e.deptno, COUNT(*) AS cnt, SUM(CASE WHEN s.grade >= 3 THEN 1 ELSE 0 END) AS high_cnt FROM emp e JOIN salgrade s ON e.sal BETWEEN s.losal AND s.hisal GROUP BY e.deptno;', hints: ['WHERE로 걸러 버리면 전체 인원도 줄어들어요.', '조건부 집계: SUM(CASE WHEN 조건 THEN 1 ELSE 0 END)'], why: '"전체 중 일부"를 같이 세야 할 때는 WHERE가 아니라 CASE로 조건부 집계를 합니다. 리포트 쿼리의 핵심 패턴이에요.' }
  ]});
