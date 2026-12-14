/* ===== 커리큘럼 1.5: 깊이 파기 (시험 너머, 직접 돌려 보며 원리 이해) ===== */
LEVELS.splice(2, 0, { id: 'deep', name: '깊이 파기', badge: 'DEEP DIVE', exam: '시험 너머 실전 감각', desc: '쿼리를 한 줄씩 쌓고, NULL·조인·인덱스·트랜잭션을 직접 실험하고, 설계부터 리포트까지.' });

Object.assign(GLOSS, {
  '3치 논리': ['3치 논리', 'Three-valued logic', 'SQL의 조건은 참(TRUE)·거짓(FALSE)·모름(UNKNOWN) 세 가지 결과를 가집니다. NULL이 끼면 UNKNOWN이 되고, WHERE는 TRUE인 행만 남깁니다.', 'SQL'],
  '세미 조인': ['세미 조인 · 안티 조인', 'Semi-join / Anti-join', '"짝이 있는지"만 확인하는 조인(EXISTS, IN)과 "짝이 없는지" 확인하는 조인(NOT EXISTS). 일반 조인과 달리 행이 불어나지 않습니다.', 'SQL'],
  '선두 컬럼': ['선두 컬럼', 'Leading column', '복합 인덱스의 첫 번째 열. 전화번호부가 성→이름 순이면 "이름만"으로는 찾기 어렵듯, 선두 열 조건이 없으면 인덱스를 제대로 쓰기 어렵습니다.', 'SQL'],
  '커버링 인덱스': ['커버링 인덱스', 'Covering index', '쿼리에 필요한 열이 전부 인덱스 안에 있어서 테이블을 읽지 않고 인덱스만으로 답하는 경우. 매우 빠릅니다.', 'SQL'],
  '격리 수준': ['격리 수준', 'Isolation level', '동시에 실행되는 트랜잭션이 서로의 변경을 얼마나 보게 할지 정한 단계. Oracle 기본은 READ COMMITTED(커밋된 것만 보임), SERIALIZABLE도 지원.', 'SQL'],
  '데드락': ['교착 상태 · 데드락', 'Deadlock', '두 세션이 서로 상대가 잡은 락을 기다리며 영원히 멈춘 상태. Oracle은 자동 감지해 한쪽 문장을 롤백하고 ORA-00060을 냅니다.', 'SQL'],
  '낙관적 잠금': ['낙관적 잠금', 'Optimistic locking', '미리 락을 걸지 않고, 저장할 때 version 열이 그대로인지 확인해 충돌을 잡는 방식. 웹 서비스에서 흔히 씁니다. 반대는 SELECT ... FOR UPDATE 같은 비관적 잠금.', 'SQL']
});

var BOOK_SCHEMA = "CREATE TABLE students (student_id NUMBER PRIMARY KEY, name VARCHAR2(30) NOT NULL, phone VARCHAR2(20)); CREATE TABLE instructors (instructor_id NUMBER PRIMARY KEY, name VARCHAR2(30) NOT NULL);";
var BOOK_FULL = BOOK_SCHEMA + " CREATE TABLE bookings (booking_id NUMBER PRIMARY KEY, student_id NUMBER NOT NULL REFERENCES students(student_id), instructor_id NUMBER NOT NULL REFERENCES instructors(instructor_id), start_at VARCHAR2(16) NOT NULL, status VARCHAR2(10) DEFAULT 'BOOKED' CHECK (status IN ('BOOKED','DONE','CANCELED')), UNIQUE (instructor_id, start_at));" +
  " INSERT INTO students VALUES (1,'사토','090-1111-0001'),(2,'다나카','090-1111-0002'),(3,'김민수','090-1111-0003'),(4,'스즈키','090-1111-0004');" +
  " INSERT INTO instructors VALUES (1,'야마다'),(2,'이영희');" +
  " INSERT INTO bookings VALUES (1,1,1,'2026-11-02 09:00','DONE'),(2,2,1,'2026-11-02 10:00','DONE'),(3,1,2,'2026-11-03 09:00','CANCELED'),(4,3,2,'2026-11-03 10:00','DONE'),(5,1,1,'2026-11-09 09:00','BOOKED'),(6,4,1,'2026-11-09 10:00','BOOKED'),(7,3,2,'2026-11-10 09:00','BOOKED'),(8,2,2,'2026-11-10 10:00','BOOKED');";
var ACCT = "CREATE TABLE accounts (id NUMBER PRIMARY KEY, owner VARCHAR2(20), balance NUMBER CHECK (balance >= 0), version NUMBER DEFAULT 1); INSERT INTO accounts VALUES (1,'코비',1000,1),(2,'디비',500,1);";

COURSE.push({ id: 'x1', lv: 'deep', title: '쿼리를 한 줄씩 쌓아 올리기', sub: '실행 순서를 따라가며 직접 조립하기 · 디버깅 습관',
  steps: [
  { t: 'th', h: '긴 쿼리는 한 번에 쓰지 않는다', b: `
<p>AI가 짜 준 20줄짜리 쿼리를 이해하는 가장 확실한 방법은 <b>실행 순서대로 한 절씩 붙여 가며</b> 결과를 보는 거예요. 이번 레슨은 아래 질문 하나를 6단계로 조립합니다.</p>
<div class="task"><b>오늘의 질문</b> "CLERK을 뺀 사원들로, 부서별 평균 급여를 구해서 평균이 2000 넘는 부서의 이름을 평균 높은 순으로 보여 줘."</div>
<div class="flow"><span>① FROM</span><span>② WHERE</span><span>+ JOIN</span><span>③ GROUP BY</span><span>④ HAVING</span><span>⑤ SELECT</span><span>⑥ ORDER BY</span></div>
<p>다음 카드부터 쿼리가 조금씩 자라요. 매 단계 <b>행 수가 어떻게 변하는지</b> 꼭 보세요. 행 수의 변화가 곧 쿼리의 의미입니다.</p>` },
  { t: 'ex', h: '1단계 · FROM: 재료 꺼내기', b: '<p>일단 전부 꺼냅니다. 14행이죠.</p>', sql: 'SELECT * FROM emp;' },
  { t: 'ex', h: '2단계 · WHERE: 행 걸러 내기', b: '<p>CLERK 4명이 빠져서 10행이 남아요. WHERE는 <b>묶기 전에</b> 행 하나하나를 거릅니다.</p>', sql: "SELECT * FROM emp\nWHERE job <> 'CLERK';" },
  { t: 'ex', h: '3단계 · JOIN: 부서 이름 붙이기', b: '<p>부서 이름은 dept에 있으니 붙입니다. 내부 조인이라 행 수는 여전히 10행(모든 사원에게 부서가 있으니까).</p>', sql: "SELECT e.ename, e.job, e.sal, d.dname\nFROM emp e JOIN dept d ON d.deptno = e.deptno\nWHERE e.job <> 'CLERK';" },
  { t: 'ex', h: '4단계 · GROUP BY: 부서별로 접기', b: '<p>10행이 부서 3개로 접혀요. 이제부터 SELECT에는 묶은 열(dname)과 그룹 함수만 올 수 있어요.</p>', sql: "SELECT d.dname, COUNT(*) AS cnt, AVG(e.sal) AS avg_sal\nFROM emp e JOIN dept d ON d.deptno = e.deptno\nWHERE e.job <> 'CLERK'\nGROUP BY d.dname;" },
  { t: 'ex', h: '5·6단계 · HAVING과 ORDER BY', b: '<p>그룹에 조건을 걸고(HAVING), 정렬합니다. ORDER BY는 SELECT 뒤에 실행되니 별칭 avg_sal을 쓸 수 있어요. 숫자를 바꿔 보며 실험해 보세요.</p>', sql: "SELECT d.dname, ROUND(AVG(e.sal)) AS avg_sal\nFROM emp e JOIN dept d ON d.deptno = e.deptno\nWHERE e.job <> 'CLERK'\nGROUP BY d.dname\nHAVING AVG(e.sal) > 2000\nORDER BY avg_sal DESC;" },
  { t: 'th', h: '디버깅 습관: 거꾸로 벗겨 보기', b: `
<p>결과가 이상하면 반대로 합니다. ORDER BY → HAVING → GROUP BY를 하나씩 지우고 <code>SELECT *</code>로 바꿔서, <b>어느 단계에서 행 수가 예상과 달라지는지</b> 찾으세요.</p>
<ul class="pts"><li>JOIN 뒤에 행이 늘었다 → 1:N 관계에서 "N"쪽이 붙어 불어난 것(뒤 레슨에서 자세히)</li><li>WHERE 뒤에 행이 너무 줄었다 → NULL 비교, 대소문자, 괄호</li><li>GROUP BY 뒤 그룹 수가 이상하다 → 묶는 열이 너무 많거나 적음</li></ul>
<div class="honey"><b>꿀팁</b> 긴 쿼리는 WITH로 단계마다 이름을 붙이면, 각 단계를 <code>SELECT * FROM 단계이름</code>으로 따로 확인할 수 있어요. AI에게 쿼리를 받을 때도 "CTE로 단계를 나눠서 써 줘"라고 부탁하면 읽기 훨씬 쉬워집니다.</div>` },
  { t: 'sql', q: '직접 조립해 보세요. <b>근무지(loc)별</b> 사원 수와 최고 급여를 구하되, 사원이 <b>4명 이상</b>인 곳만, <b>최고 급여가 높은 순</b>으로. 열: loc, 사원 수, 최고 급여', start: "-- 1) FROM emp + dept 조인부터 시작해서 한 줄씩 늘려 보세요\nSELECT *\nFROM emp e JOIN dept d ON d.deptno = e.deptno;", sol: 'SELECT d.loc, COUNT(*), MAX(e.sal) FROM emp e JOIN dept d ON d.deptno = e.deptno GROUP BY d.loc HAVING COUNT(*) >= 4 ORDER BY MAX(e.sal) DESC;', ord: true, hints: ['GROUP BY d.loc', 'HAVING COUNT(*) >= 4', 'ORDER BY MAX(e.sal) DESC'] },
  { t: 'sql', q: '같은 문제를 <b>WITH 절로 단계를 나눠서</b> 써 보세요. 1단계 <code>joined</code>(사원+근무지), 2단계에서 집계. 결과는 바로 위 문제와 같아야 해요.', start: 'WITH joined AS (\n  SELECT e.ename, e.sal, d.loc\n  FROM emp e JOIN dept d ON d.deptno = e.deptno\n)\nSELECT ', sol: 'WITH joined AS (SELECT e.ename, e.sal, d.loc FROM emp e JOIN dept d ON d.deptno = e.deptno) SELECT loc, COUNT(*), MAX(sal) FROM joined GROUP BY loc HAVING COUNT(*) >= 4 ORDER BY MAX(sal) DESC;', ord: true, hints: ['joined를 테이블처럼 FROM joined', 'SELECT loc, COUNT(*), MAX(sal) FROM joined GROUP BY loc ...'] },
  { t: 'mc', q: '다음 중 <b>오류가 나는</b> 쿼리는? (Oracle 기준)', o: ['SELECT deptno, AVG(sal) a FROM emp GROUP BY deptno ORDER BY a', 'SELECT deptno, AVG(sal) a FROM emp WHERE a > 2000 GROUP BY deptno', 'SELECT deptno, AVG(sal) a FROM emp GROUP BY deptno HAVING AVG(sal) > 2000', 'SELECT deptno FROM emp GROUP BY deptno ORDER BY COUNT(*)'], a: 1, why: 'WHERE는 SELECT보다 먼저 실행되어 별칭 a를 모르고, 그룹 함수 값도 아직 없습니다. 그룹 조건은 HAVING으로.' }
  ]});

COURSE.push({ id: 'x2', lv: 'deep', title: 'NULL 완전 해부', sub: '3치 논리 · 사라지는 행 · 집계와 NULL · Oracle의 빈 문자열',
  steps: [
  { t: 'th', h: '참, 거짓, 그리고 "모름"', b: `
<p>SQL의 조건은 [[3치 논리]]로 움직여요. NULL은 "값이 없다"가 아니라 <b>"모른다"</b>예요. 모르는 값과 비교하면 결과도 모름(UNKNOWN)이고, WHERE는 <b>TRUE인 행만</b> 남깁니다.</p>
<table class="ref"><thead><tr><th>A</th><th>B</th><th>A AND B</th><th>A OR B</th><th>NOT A</th></tr></thead><tbody>
<tr><td>TRUE</td><td>UNKNOWN</td><td>UNKNOWN</td><td>TRUE</td><td>FALSE</td></tr>
<tr><td>FALSE</td><td>UNKNOWN</td><td>FALSE</td><td>UNKNOWN</td><td>TRUE</td></tr>
<tr><td>UNKNOWN</td><td>UNKNOWN</td><td>UNKNOWN</td><td>UNKNOWN</td><td>UNKNOWN</td></tr>
</tbody></table>
<p>그래서 <code>comm &lt;&gt; 300</code>은 comm이 NULL인 10명을 <b>조용히 빼 버립니다</b>. "300이 아닌 사람"을 원했는데 NULL인 사람이 사라지는 거죠. 실무에서 가장 흔한 숨은 버그예요.</p>
<div class="warn"><b>Oracle만의 특이점</b> Oracle은 빈 문자열 <code>''</code>을 NULL로 취급합니다. <code>WHERE name = ''</code>은 항상 0건이고, <code>LENGTH('')</code>는 NULL이에요. 반면 <code>NULL || 'A'</code>는 'A'가 됩니다. (이 연습 엔진은 SQLite라 이 부분은 다르게 동작해요.)</div>` },
  { t: 'terms', k: ['NULL', '3치 논리'] },
  { t: 'ex', h: 'NULL 비교 실험', b: '<p>각 식의 결과를 확인해 보세요. NULL과의 비교는 TRUE도 FALSE도 아니라서 CASE의 ELSE로 빠집니다.</p>', sql: "SELECT CASE WHEN NULL = NULL  THEN 'TRUE' ELSE '참 아님' END AS eq_null,\n       CASE WHEN NULL IS NULL THEN 'TRUE' ELSE '참 아님' END AS is_null,\n       CASE WHEN NULL <> 1   THEN 'TRUE' ELSE '참 아님' END AS ne_null,\n       CASE WHEN 1 IN (1, NULL) THEN 'TRUE' ELSE '참 아님' END AS in_null,\n       CASE WHEN 2 NOT IN (1, NULL) THEN 'TRUE' ELSE '참 아님' END AS notin_null;" },
  { t: 'ex', h: '사라지는 행 세어 보기', b: '<p>세 쿼리의 결과 숫자를 더해 보세요. 13 + 1 = 14가 되어야 할 것 같지만…</p>', sql: "SELECT COUNT(*) AS not_300 FROM emp WHERE comm <> 300;\nSELECT COUNT(*) AS is_300  FROM emp WHERE comm = 300;\nSELECT COUNT(*) AS null_cnt FROM emp WHERE comm IS NULL;" },
  { t: 'ex', h: '집계 함수와 NULL', b: '<p>AVG(comm)과 AVG(NVL(comm,0))은 전혀 다른 질문이에요. "커미션 받는 사람들의 평균"과 "전체 사원의 1인당 평균 커미션".</p>', sql: 'SELECT COUNT(*)            AS rows_all,\n       COUNT(comm)         AS rows_comm,\n       SUM(comm)           AS sum_comm,\n       AVG(comm)           AS avg_of_receivers,\n       AVG(NVL(comm, 0))   AS avg_per_person\nFROM emp;' },
  { t: 'sql', q: '커미션이 <b>300이 아닌</b> 사원의 이름을 조회하세요. 커미션이 없는(NULL) 사원도 "300이 아닌" 사람으로 포함해야 해요.', start: 'SELECT ename FROM emp\nWHERE comm <> 300;', sol: 'SELECT ename FROM emp WHERE comm <> 300 OR comm IS NULL;', hints: ['지금은 3명만 나와요. NULL인 10명이 빠졌어요.', 'OR comm IS NULL (또는 NVL(comm, -1) <> 300)'] },
  { t: 'sql', q: '<b>월 실수령(sal + comm)</b>이 높은 상위 3명의 이름과 실수령을 <code>total</code>로, 높은 순으로 조회하세요.', start: '', sol: 'SELECT ename, sal + NVL(comm, 0) AS total FROM emp ORDER BY total DESC FETCH FIRST 3 ROWS ONLY;', ord: true, ordKey: [1], hints: ['comm이 NULL이면 sal + comm이 NULL이 되고 정렬에서도 엉뚱한 곳에 가요.', 'sal + NVL(comm, 0) AS total ... ORDER BY total DESC FETCH FIRST 3 ROWS ONLY'] },
  { t: 'mc', q: '<code>SELECT COUNT(*), COUNT(comm), COUNT(DISTINCT comm) FROM emp;</code>의 결과는? (comm: 300, 500, 1400, 0, 나머지 NULL)', o: ['14, 14, 4', '14, 4, 4', '14, 4, 5', '4, 4, 4'], a: 1, why: 'COUNT(*)는 행 수 14, COUNT(comm)은 NULL 제외 4, DISTINCT도 NULL은 세지 않아 4.' },
  { t: 'mc', q: "Oracle에서 <code>SELECT COUNT(*) FROM emp WHERE ename = '';</code>의 결과는?", o: ['0 (빈 문자열은 NULL이라 = 비교가 UNKNOWN)', '14', '오류', '빈 이름을 가진 사원 수'], a: 0, why: "Oracle은 ''를 NULL로 다루므로 ename = NULL이 되어 언제나 UNKNOWN. 빈 값 검사는 IS NULL로 해야 해요." },
  { t: 'mc', q: '<code>WHERE NOT (comm &gt; 1000)</code>에 포함되는 사원은? <span class="sub">(두 개 고르기)</span>', o: ['ALLEN (comm 300)', 'MARTIN (comm 1400)', 'KING (comm NULL)', 'TURNER (comm 0)'], a: [0, 3], why: 'NULL > 1000은 UNKNOWN이고 NOT UNKNOWN도 UNKNOWN이라 KING은 빠집니다. 300과 0만 남아요.' }
  ]});

COURSE.push({ id: 'x3', lv: 'deep', title: '조인을 눈으로 보기', sub: '카티션 곱에서 시작 · 1:N 뻥튀기 · 세미/안티 조인',
  steps: [
  { t: 'th', h: '조인 = 모든 조합을 만든 뒤 조건으로 거르기', b: `
<p>개념적으로 조인은 이렇게 동작해요. ① 두 테이블의 <b>모든 조합</b>을 만든다(14 × 4 = 56행) ② ON 조건에 맞는 조합만 남긴다. 실제 DB는 이렇게 무식하게 하지 않지만(해시 조인, 인덱스 등) <b>결과는 항상 이 정의와 같아요</b>.</p>
<p>그래서 이런 공식이 나옵니다. <b>1:N 관계를 조인하면 결과 행 수 = N쪽 행 수</b>. 부서(1) × 사원(N)을 조인하면 사원 수만큼 나오고, 부서 정보는 사원마다 <b>반복</b>돼요. 이 반복 때문에 부서 쪽 숫자를 SUM하면 값이 뻥튀기됩니다.</p>
<div class="honey"><b>꿀팁</b> 짝이 "있는지"만 궁금하면 조인 대신 [[세미 조인|세미 조인]](EXISTS)을 쓰세요. 행이 불어나지 않아서 DISTINCT로 중복을 지울 필요가 없어요.</div>` },
  { t: 'terms', k: ['카티션 곱', '세미 조인'] },
  { t: 'ex', h: '56 → 14: 조건이 하는 일', b: '<p>첫 쿼리는 모든 조합(56행), 두 번째는 조건으로 거른 결과(14행)입니다.</p>', sql: "SELECT COUNT(*) AS all_combos FROM emp CROSS JOIN dept;\nSELECT COUNT(*) AS matched FROM emp e JOIN dept d ON d.deptno = e.deptno;\nSELECT e.ename, d.dname FROM emp e CROSS JOIN dept d WHERE e.ename = 'KING';  -- KING 한 명이 부서 4개와 짝지어짐" },
  { t: 'ex', h: '1:N 뻥튀기 재현', b: '<p>부서별 예산 테이블을 만들고, 사원과 함께 조인한 뒤 예산을 SUM하면? 예산이 사원 수만큼 곱해져요.</p>', sql: "CREATE TABLE dept_budget (deptno NUMBER PRIMARY KEY, budget NUMBER);\nINSERT INTO dept_budget VALUES (10, 100000), (20, 200000), (30, 150000);\n\nSELECT d.dname, SUM(b.budget) AS wrong_budget, COUNT(*) AS emp_cnt\nFROM dept d\nJOIN dept_budget b ON b.deptno = d.deptno\nJOIN emp e ON e.deptno = d.deptno\nGROUP BY d.dname;" },
  { t: 'sql', q: '<b>[실무 버그]</b> 부서명, 부서 예산, 사원 수를 뽑는 리포트에서 예산이 몇 배로 나와요. 고쳐 주세요. 열: dname, budget, emp_cnt', setup: 'CREATE TABLE dept_budget (deptno NUMBER PRIMARY KEY, budget NUMBER); INSERT INTO dept_budget VALUES (10, 100000), (20, 200000), (30, 150000);', start: "SELECT d.dname, SUM(b.budget) AS budget, COUNT(*) AS emp_cnt\nFROM dept d\nJOIN dept_budget b ON b.deptno = d.deptno\nJOIN emp e ON e.deptno = d.deptno\nGROUP BY d.dname;", sol: 'SELECT d.dname, b.budget, COUNT(e.empno) AS emp_cnt FROM dept d JOIN dept_budget b ON b.deptno = d.deptno JOIN emp e ON e.deptno = d.deptno GROUP BY d.dname, b.budget;', hints: ['예산은 부서마다 하나뿐인 값이에요. 더하면 안 돼요.', 'SUM을 빼고 b.budget을 GROUP BY에 추가하세요.'], why: '다른 방법: 사원 수를 먼저 서브쿼리(인라인 뷰)로 부서별 1행으로 만든 뒤 예산과 조인. "집계 먼저, 조인 나중"은 뻥튀기를 막는 정석 패턴이에요.' },
  { t: 'sql', q: '사원이 <b>한 명이라도 있는</b> 부서의 이름을 조회하세요. (EXISTS 사용, 중복 없이 3개)', start: '', sol: 'SELECT d.dname FROM dept d WHERE EXISTS (SELECT 1 FROM emp e WHERE e.deptno = d.deptno);', hints: ['조인하면 14행이 나와 DISTINCT가 필요해요. EXISTS는 그럴 필요가 없어요.', 'WHERE EXISTS (SELECT 1 FROM emp e WHERE e.deptno = d.deptno)'] },
  { t: 'sql', q: '<b>"집계 먼저, 조인 나중"</b> 패턴으로 부서명과 부서별 평균 급여를 구하세요. 인라인 뷰에서 emp를 deptno별로 먼저 집계한 뒤 dept와 조인. 열: dname, avg_sal', start: 'SELECT d.dname, s.avg_sal\nFROM dept d\nJOIN ( /* 여기서 부서별 집계 */ ) s ON s.deptno = d.deptno;', sol: 'SELECT d.dname, s.avg_sal FROM dept d JOIN (SELECT deptno, AVG(sal) AS avg_sal FROM emp GROUP BY deptno) s ON s.deptno = d.deptno;', hints: ['괄호 안: SELECT deptno, AVG(sal) AS avg_sal FROM emp GROUP BY deptno'] },
  { t: 'mc', q: 'orders(주문 1만 건)와 order_items(주문당 평균 3개)를 조인한 뒤 <code>SUM(orders.shipping_fee)</code>를 구했습니다. 결과는?', o: ['정확한 배송비 합계', '약 3배로 부풀려진 값', '약 1/3로 줄어든 값', '오류'], a: 1, why: '주문 1건이 상품 수만큼 반복되므로 주문 단위 값(배송비)이 반복 합산됩니다. 주문 단위 값은 조인 전에 따로 집계하세요.' }
  ]});

COURSE.push({ id: 'x4', lv: 'deep', title: '인덱스 실험실', sub: 'B-tree · 선두 컬럼 · 함수와 형변환 · 커버링 인덱스',
  steps: [
  { t: 'th', h: '인덱스는 정렬된 전화번호부', b: `
<p>인덱스는 값을 <b>정렬해 둔 별도의 구조(B-tree)</b>와 "그 값이 테이블 어디에 있는지" 주소(ROWID)의 묶음이에요. 정렬돼 있으니 반씩 잘라 가며 금방 찾고, 찾은 주소로 테이블 행을 읽어 옵니다.</p>
<table class="ref"><thead><tr><th>상황</th><th>인덱스 (job, sal)를 쓸 수 있나?</th><th>이유</th></tr></thead><tbody>
<tr><td><code>WHERE job = 'CLERK'</code></td><td>쓴다</td><td>[[선두 컬럼]] 조건</td></tr>
<tr><td><code>WHERE job = 'CLERK' AND sal &gt; 1000</code></td><td>아주 잘 쓴다</td><td>두 열 모두 활용</td></tr>
<tr><td><code>WHERE sal &gt; 1000</code></td><td>어렵다</td><td>선두 열이 없음 (Oracle은 상황에 따라 Skip Scan)</td></tr>
<tr><td><code>WHERE UPPER(job) = 'CLERK'</code></td><td>못 쓴다</td><td>열에 함수 → 함수 기반 인덱스 필요</td></tr>
<tr><td><code>WHERE job LIKE '%RK'</code></td><td>못 쓴다</td><td>앞이 정해지지 않으면 정렬을 못 씀 (<code>'CL%'</code>는 가능)</td></tr>
</tbody></table>
<div class="warn"><b>Oracle 실무 함정: 암묵적 형변환</b> phone이 VARCHAR2인데 <code>WHERE phone = 01012345678</code>(숫자)로 쓰면 Oracle은 <code>TO_NUMBER(phone) = ...</code>으로 바꿔 비교해서 인덱스를 못 탑니다. 문자 열은 문자 리터럴로 비교하세요.</div>
<p>이 엔진(SQLite)의 <code>EXPLAIN QUERY PLAN</code> 결과에서 <b>SCAN</b>은 전체 훑기, <b>SEARCH ... USING INDEX</b>는 인덱스 탐색, <b>USING COVERING INDEX</b>는 테이블을 아예 안 읽은 경우예요. Oracle에서는 <code>EXPLAIN PLAN FOR ...</code> + <code>DBMS_XPLAN.DISPLAY</code>로 같은 걸 봅니다.</p>` },
  { t: 'terms', k: ['인덱스', '선두 컬럼', '커버링 인덱스', '실행계획'] },
  { t: 'ex', h: '실험 1 · 선두 컬럼의 힘', b: '<p>(job, sal) 복합 인덱스를 만들고 세 가지 조건의 실행계획을 비교해요. detail 열을 보세요.</p>', sql: "CREATE INDEX emp_job_sal_ix ON emp (job, sal);\n\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE job = 'CLERK';\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE job = 'CLERK' AND sal > 1000;\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE sal > 1000;" },
  { t: 'ex', h: '실험 2 · 함수를 씌우면?', b: '<p>같은 조건인데 열에 함수를 씌우는 순간 인덱스를 못 써요.</p>', sql: "CREATE INDEX emp_job_ix ON emp (job);\n\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE job = 'CLERK';\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE UPPER(job) = 'CLERK';\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE job || '' = 'CLERK';" },
  { t: 'ex', h: '실험 3 · 커버링 인덱스', b: '<p>필요한 열(job, sal)이 모두 인덱스에 있으면 테이블을 읽지 않아요. SELECT *로 바꾸면 어떻게 될까요?</p>', sql: "CREATE INDEX emp_job_sal_ix ON emp (job, sal);\n\nEXPLAIN QUERY PLAN SELECT job, sal FROM emp WHERE job = 'CLERK';\nEXPLAIN QUERY PLAN SELECT *        FROM emp WHERE job = 'CLERK';" },
  { t: 'sql', q: '"부서별로, 그 부서 안의 특정 직무"를 자주 찾는 화면이 있어요. <code>WHERE deptno = ? AND job = ?</code>에 맞는 복합 인덱스를 <code>emp_dept_job_ix</code>라는 이름으로, <b>(deptno, job)</b> 순서로 만드세요.', start: '', sol: 'CREATE INDEX emp_dept_job_ix ON emp (deptno, job);', check: "SELECT seqno, name FROM pragma_index_info('emp_dept_job_ix') ORDER BY seqno;", ord: true, hints: ['CREATE INDEX 이름 ON 테이블 (열1, 열2);'], why: '만든 뒤 EXPLAIN QUERY PLAN으로 WHERE deptno = 20만 있을 때와 job만 있을 때를 비교해 보세요. 선두 열(deptno)만으로도 쓰이지만 job만으로는 못 씁니다.' },
  { t: 'mc', q: '인덱스 (deptno, job)가 있을 때, 인덱스를 <b>제대로 활용하기 어려운</b> 조건은? <span class="sub">(두 개 고르기)</span>', o: ["WHERE deptno = 20 AND job = 'CLERK'", "WHERE job = 'CLERK'", 'WHERE deptno = 20', "WHERE deptno + 0 = 20"], a: [1, 3], why: 'job만 있으면 선두 열이 없고, deptno + 0은 열에 연산을 했으니 인덱스 열 그대로가 아니에요.' },
  { t: 'mc', q: '인덱스를 많이 만들수록 생기는 일은? <span class="sub">(두 개 고르기)</span>', o: ['INSERT/UPDATE/DELETE가 느려진다', '저장 공간을 더 쓴다', '모든 SELECT가 무조건 빨라진다', 'COMMIT이 필요 없어진다'], a: [0, 1], why: '데이터가 바뀔 때마다 모든 인덱스도 고쳐야 해요. 결과 비율이 큰 조회에서는 인덱스보다 풀 스캔이 빠를 때도 많습니다.' },
  { t: 'mc', q: '[케이스] phone 열(VARCHAR2)에 인덱스가 있는데 <code>WHERE phone = 09011110001</code>이 느립니다. 원인은?', o: ['인덱스가 깨졌다', '숫자와 비교하느라 Oracle이 TO_NUMBER(phone)으로 변환해 인덱스를 못 쓴다', 'phone이 너무 길다', 'COMMIT을 안 했다'], a: 1, why: "문자 열을 숫자와 비교하면 열 쪽이 변환됩니다. WHERE phone = '09011110001'처럼 문자로 비교하세요. 게다가 숫자로 바꾸면 앞자리 0도 사라져요." }
  ]});

COURSE.push({ id: 'x5', lv: 'deep', title: '트랜잭션과 동시성', sub: '계좌이체 · 갱신 손실 · FOR UPDATE · 낙관적 잠금 · 데드락',
  steps: [
  { t: 'th', h: '두 사람이 동시에 같은 행을 고치면?', b: `
<p>재고가 10개인 상품을 두 사람이 동시에 1개씩 산다고 해 봅시다.</p>
<table class="ref"><thead><tr><th>시각</th><th>세션 A</th><th>세션 B</th></tr></thead><tbody>
<tr><td>1</td><td>재고 조회 → 10</td><td></td></tr>
<tr><td>2</td><td></td><td>재고 조회 → 10</td></tr>
<tr><td>3</td><td>UPDATE 재고 = 9, COMMIT</td><td></td></tr>
<tr><td>4</td><td></td><td>UPDATE 재고 = 9, COMMIT</td></tr>
</tbody></table>
<p>두 개가 팔렸는데 재고는 9. 이게 <b>갱신 손실(Lost Update)</b>이에요. 해결책은 세 가지입니다.</p>
<ul class="pts">
<li><b>계산을 DB에게</b>: <code>UPDATE ... SET stock = stock - 1</code> — 읽고 쓰기를 한 문장으로. 행 락 덕분에 순서대로 처리돼요.</li>
<li><b>비관적 잠금</b>: <code>SELECT ... FOR UPDATE</code>로 읽을 때부터 락. 다른 세션은 기다립니다.</li>
<li>[[낙관적 잠금]]: version 열을 두고 <code>UPDATE ... WHERE id = ? AND version = ?</code>. 0행이 바뀌면 "누가 먼저 고쳤다"는 뜻 → 다시 시도.</li>
</ul>
<p>Oracle 기본 [[격리 수준]]은 READ COMMITTED: 커밋된 데이터만 보이고(더티 리드 없음), 읽기는 쓰기를 기다리지 않아요(Undo로 과거 값을 읽음).</p>
<div class="warn"><b>[[데드락]]</b> A가 1번 행, B가 2번 행을 잡은 상태에서 A는 2번, B는 1번을 원하면 영원히 기다립니다. Oracle은 이를 감지해 한쪽 <b>문장</b>을 롤백하고 ORA-00060을 냅니다(트랜잭션 전체가 아니라 문장!). 예방책: 여러 행을 고칠 때 항상 같은 순서(예: id 오름차순)로.</div>` },
  { t: 'terms', k: ['트랜잭션', 'ACID', '격리 수준', '낙관적 잠금', '데드락'] },
  { t: 'ex', h: '계좌이체는 왜 트랜잭션이어야 하나', b: '<p>잔액 CHECK(balance ≥ 0) 제약이 있는 계좌 테이블입니다. 두 번째 UPDATE가 실패하면 첫 번째도 취소되어야 하죠. (이 엔진은 BEGIN이 필요해요)</p>', sql: ACCT + "\n\nBEGIN;\nUPDATE accounts SET balance = balance + 2000 WHERE id = 2;  -- 입금 먼저 (성공)\nSELECT * FROM accounts;\nROLLBACK;  -- 출금이 실패할 상황이니 전부 취소\nSELECT * FROM accounts;\n\nUPDATE accounts SET balance = balance - 2000 WHERE id = 1;  -- CHECK 위반: 잔액 부족" },
  { t: 'ex', h: '낙관적 잠금 체험', b: '<p>두 사람이 version=1을 보고 동시에 저장하는 상황. 첫 UPDATE는 1행, 두 번째는 0행이 바뀝니다. 앱은 0행이면 "다른 사람이 먼저 수정했어요"라고 알려 주면 돼요.</p>', sql: ACCT + "\n\n-- A가 저장 (version 1을 보고 있었음)\nUPDATE accounts SET balance = 900, version = version + 1 WHERE id = 1 AND version = 1;\n-- B도 저장 (B도 version 1을 보고 있었음)\nUPDATE accounts SET balance = 1200, version = version + 1 WHERE id = 1 AND version = 1;\nSELECT * FROM accounts;" },
  { t: 'sql', q: '코비(id 1) 계좌에서 디비(id 2) 계좌로 <b>300을 이체</b>하세요. (출금 UPDATE + 입금 UPDATE)', setup: ACCT, start: '', sol: 'UPDATE accounts SET balance = balance - 300 WHERE id = 1; UPDATE accounts SET balance = balance + 300 WHERE id = 2;', check: 'SELECT id, balance FROM accounts;', hints: ['UPDATE accounts SET balance = balance - 300 WHERE id = 1;', '이어서 id = 2에 + 300'], why: '실제 Oracle에서는 두 UPDATE 뒤에 COMMIT. 중간에 오류가 나면 ROLLBACK해서 "돈이 사라지는" 상태를 막아요.' },
  { t: 'sql', q: '<b>낙관적 잠금</b>으로 코비(id 1)의 잔액을 800으로 바꾸세요. 단, <b>version이 1일 때만</b> 바뀌어야 하고, 바꿀 때 version도 1 올려야 해요.', setup: ACCT, start: 'UPDATE accounts\nSET ', sol: 'UPDATE accounts SET balance = 800, version = version + 1 WHERE id = 1 AND version = 1;', check: 'SELECT id, balance, version FROM accounts;', hints: ['SET balance = 800, version = version + 1', 'WHERE id = 1 AND version = 1'] },
  { t: 'order', q: '<b>비관적 잠금</b>으로 재고를 안전하게 차감하는 흐름을 순서대로 맞추세요.', items: ['SELECT stock FROM products WHERE id = 7 FOR UPDATE (행 락 획득)', '앱에서 재고가 충분한지 확인', 'UPDATE products SET stock = stock - 1 WHERE id = 7', 'COMMIT (락 해제, 기다리던 세션 진행)'], why: 'FOR UPDATE로 읽는 순간부터 다른 세션은 그 행을 고치려면 기다려야 합니다. 그래서 확인과 차감 사이에 끼어들 수 없어요.' },
  { t: 'mc', q: 'Oracle이 데드락을 감지하면?', o: ['두 트랜잭션을 모두 롤백한다', '한쪽 세션의 문장 하나를 롤백하고 ORA-00060을 낸다', 'DB를 재시작한다', '아무것도 하지 않는다'], a: 1, why: '문장 단위 롤백입니다. 그 세션의 이전 작업은 남아 있으니 앱이 ROLLBACK하거나 재시도해야 해요.' },
  { t: 'mc', q: 'Oracle에서 일어나지 <b>않는</b> 현상은? (기본 READ COMMITTED)', o: ['더티 리드(커밋 안 된 남의 변경을 읽음)', '같은 쿼리를 두 번 실행했을 때 그 사이 커밋된 변경 때문에 결과가 달라짐', '갱신 손실 (앱이 잘못 짰을 때)', '락 대기'], a: 0, why: 'Oracle은 어떤 격리 수준에서도 더티 리드를 허용하지 않습니다. 반복 불가능 읽기는 READ COMMITTED에서 일어날 수 있어요.' }
  ]});

COURSE.push({ id: 'x6', lv: 'deep', title: '리포트 쿼리 실전', sub: '피벗 · 비율 · 그룹별 Top-N · 누적 · 전 행 비교',
  steps: [
  { t: 'th', h: '사장님이 원하는 표를 SQL로', b: `
<p>실무 리포트의 90%는 아래 다섯 가지 패턴의 조합이에요. 하나씩 실행해 보고, 숫자를 바꿔 가며 손에 익히세요.</p>
<table class="ref"><thead><tr><th>요청</th><th>패턴</th></tr></thead><tbody>
<tr><td>"부서별로 직무별 인원을 옆으로 펼쳐 줘"</td><td>조건부 집계: <code>SUM(CASE WHEN ... THEN 1 ELSE 0 END)</code></td></tr>
<tr><td>"전체에서 몇 %야?"</td><td>비율: <code>sal / SUM(sal) OVER ()</code></td></tr>
<tr><td>"부서마다 1등만"</td><td>그룹별 Top-N: <code>ROW_NUMBER() OVER (PARTITION BY ...)</code> + 바깥에서 거르기</td></tr>
<tr><td>"누적으로 보여 줘"</td><td>누적합: <code>SUM(x) OVER (ORDER BY ...)</code></td></tr>
<tr><td>"지난번보다 얼마나 늘었어?"</td><td>전 행 비교: <code>x - LAG(x) OVER (ORDER BY ...)</code></td></tr>
</tbody></table>
<div class="honey"><b>꿀팁</b> Oracle에는 피벗 전용 문법 <code>PIVOT (COUNT(*) FOR job IN ('CLERK' AS clerk, ...))</code>도 있어요. 하지만 CASE 방식은 어느 DB에서나 통하고 조건을 자유롭게 줄 수 있어서 먼저 익혀 둘 가치가 있어요.</div>` },
  { t: 'ex', h: '다섯 패턴 한 번에 보기', b: '<p>결과 표가 다섯 개 나와요. 하나씩 지우고 바꿔 보며 실험하세요.</p>', sql: "-- ① 피벗\nSELECT deptno,\n       SUM(CASE WHEN job = 'CLERK'    THEN 1 ELSE 0 END) AS clerk,\n       SUM(CASE WHEN job = 'SALESMAN' THEN 1 ELSE 0 END) AS salesman,\n       SUM(CASE WHEN job = 'MANAGER'  THEN 1 ELSE 0 END) AS manager\nFROM emp GROUP BY deptno ORDER BY deptno;\n\n-- ② 비율\nSELECT ename, sal, ROUND(sal * 100 / SUM(sal) OVER (), 1) AS pct FROM emp ORDER BY sal DESC;\n\n-- ③ 부서별 1등\nSELECT * FROM (SELECT deptno, ename, sal, ROW_NUMBER() OVER (PARTITION BY deptno ORDER BY sal DESC, ename) rn FROM emp) WHERE rn = 1;\n\n-- ④ 누적\nSELECT ename, hiredate, sal, SUM(sal) OVER (ORDER BY hiredate, empno) AS running FROM emp;\n\n-- ⑤ 전 행 비교\nSELECT ename, hiredate, sal, sal - LAG(sal) OVER (ORDER BY hiredate, empno) AS diff FROM emp;" },
  { t: 'sql', q: '<b>피벗</b>: 부서번호별로 CLERK, SALESMAN, MANAGER 인원을 각각 열로 펼치세요. 열: deptno, clerk, salesman, manager', start: '', sol: "SELECT deptno, SUM(CASE WHEN job = 'CLERK' THEN 1 ELSE 0 END) AS clerk, SUM(CASE WHEN job = 'SALESMAN' THEN 1 ELSE 0 END) AS salesman, SUM(CASE WHEN job = 'MANAGER' THEN 1 ELSE 0 END) AS manager FROM emp GROUP BY deptno;", hints: ["SUM(CASE WHEN job = 'CLERK' THEN 1 ELSE 0 END) AS clerk", 'GROUP BY deptno'] },
  { t: 'sql', q: '<b>부서 안 비중</b>: 부서번호, 이름, 그리고 <b>그 사원의 급여가 자기 부서 급여 합계에서 차지하는 %</b>(소수 첫째 자리 반올림)를 <code>pct</code>로 조회하세요.', start: '', sol: 'SELECT deptno, ename, ROUND(sal * 100 / SUM(sal) OVER (PARTITION BY deptno), 1) AS pct FROM emp;', hints: ['전체 대비라면 OVER (), 부서 대비라면?', 'SUM(sal) OVER (PARTITION BY deptno)'] },
  { t: 'sql', q: '<b>연도별 입사 추이</b>: 입사 연도(<code>yr</code>), 그 해 입사자 수(<code>cnt</code>), 누적 입사자 수(<code>total</code>)를 연도순으로 조회하세요.', start: "SELECT TO_CHAR(hiredate, 'YYYY') AS yr,\n       COUNT(*) AS cnt\nFROM emp\nGROUP BY TO_CHAR(hiredate, 'YYYY')\nORDER BY yr;", sol: "SELECT TO_CHAR(hiredate, 'YYYY') AS yr, COUNT(*) AS cnt, SUM(COUNT(*)) OVER (ORDER BY TO_CHAR(hiredate, 'YYYY')) AS total FROM emp GROUP BY TO_CHAR(hiredate, 'YYYY') ORDER BY yr;", ord: true, hints: ['그룹 결과(COUNT(*)) 위에 다시 윈도우 함수를 씌울 수 있어요.', 'SUM(COUNT(*)) OVER (ORDER BY TO_CHAR(hiredate, \'YYYY\')) AS total'], why: '집계 → 윈도우 순서로 계산돼요. GROUP BY로 접은 뒤의 행들에 SUM() OVER가 누적을 매깁니다.' },
  { t: 'sql', q: '<b>그룹별 Top-2</b>: 부서마다 급여 상위 2명의 부서번호, 이름, 급여를 조회하세요. (동점은 이름순)', start: '', sol: 'SELECT deptno, ename, sal FROM (SELECT deptno, ename, sal, ROW_NUMBER() OVER (PARTITION BY deptno ORDER BY sal DESC, ename) AS rn FROM emp) WHERE rn <= 2;', hints: ['안쪽에서 ROW_NUMBER로 순번', '바깥에서 WHERE rn <= 2'] },
  { t: 'mc', q: '"동점자가 있으면 동점자도 모두 1등으로 보여 줘, 그다음은 3등" 요구에 맞는 함수는?', o: ['ROW_NUMBER', 'RANK', 'DENSE_RANK', 'NTILE'], a: 1, why: 'RANK는 동점에 같은 순위를 주고 다음 순위를 건너뜁니다(1, 1, 3). 건너뛰지 않으려면 DENSE_RANK(1, 1, 2).' }
  ]});

COURSE.push({ id: 'x7', lv: 'deep', title: '설계 워크숍: 수강 예약 시스템', sub: '요구사항 → 테이블 → 제약조건 → 쿼리까지 직접 만들기',
  steps: [
  { t: 'th', h: '요구사항 읽기', b: `
<div class="task"><b>요구사항</b> 운전 교습소의 예약 시스템을 만든다. ① 학생은 여러 번 교습을 예약할 수 있다. ② 강사는 여러 교습을 맡는다. ③ 한 강사는 같은 시각에 두 개의 교습을 할 수 없다. ④ 예약 상태는 예약됨·완료·취소 중 하나다. ⑤ 학생 연락처는 한 곳에서만 관리한다.</div>
<h4>1. 명사를 뽑으면 엔티티</h4>
<p>학생, 강사, 교습(예약). → 테이블 <code>students</code>, <code>instructors</code>, <code>bookings</code></p>
<h4>2. 관계 판단</h4>
<p>학생 1 : N 예약, 강사 1 : N 예약. 학생과 강사는 예약을 통해 N : M. 그래서 <b>예약 테이블이 중간 테이블 역할</b>을 하고 두 FK를 가집니다.</p>
<h4>3. 요구사항을 제약조건으로 바꾸기</h4>
<table class="ref"><thead><tr><th>요구사항</th><th>제약조건</th></tr></thead><tbody>
<tr><td>③ 강사 시간 중복 금지</td><td><code>UNIQUE (instructor_id, start_at)</code></td></tr>
<tr><td>④ 상태는 셋 중 하나</td><td><code>CHECK (status IN ('BOOKED','DONE','CANCELED'))</code></td></tr>
<tr><td>⑤ 연락처는 한 곳에서</td><td>phone은 students에만 (bookings에 복사 금지, 3NF)</td></tr>
<tr><td>없는 학생·강사 예약 금지</td><td>FOREIGN KEY</td></tr>
</tbody></table>
<div class="honey"><b>꿀팁</b> 규칙은 앱 코드보다 <b>DB 제약조건</b>에 두는 게 안전해요. 앱이 여러 개가 되거나, 누가 SQL로 직접 데이터를 넣어도 규칙이 지켜지니까요. AI가 만든 테이블 정의에 UNIQUE·CHECK·FK가 빠져 있지 않은지 꼭 확인하세요.</div>` },
  { t: 'sql', q: '<b>1단계</b>: 학생과 강사 테이블을 만드세요.<br>· <code>students</code>: student_id NUMBER PK, name VARCHAR2(30) NOT NULL, phone VARCHAR2(20)<br>· <code>instructors</code>: instructor_id NUMBER PK, name VARCHAR2(30) NOT NULL', start: 'CREATE TABLE students (\n  \n);\nCREATE TABLE instructors (\n  \n);', sol: BOOK_SCHEMA, check: "SELECT 's', name, pk > 0, \"notnull\" OR pk > 0 FROM pragma_table_info('students') UNION ALL SELECT 'i', name, pk > 0, \"notnull\" OR pk > 0 FROM pragma_table_info('instructors');", hints: ['CREATE TABLE students (student_id NUMBER PRIMARY KEY, name VARCHAR2(30) NOT NULL, phone VARCHAR2(20));', '문장 두 개를 세미콜론으로 구분해서 이어 쓰면 돼요.'] },
  { t: 'sql', q: '<b>2단계</b>: 예약 테이블 <code>bookings</code>를 만드세요. <span class="sub">(1단계 테이블은 준비돼 있어요)</span><br>· booking_id NUMBER PK<br>· student_id NUMBER NOT NULL, students FK<br>· instructor_id NUMBER NOT NULL, instructors FK<br>· start_at VARCHAR2(16) NOT NULL (예: \'2026-11-02 09:00\')<br>· status VARCHAR2(10) 기본값 \'BOOKED\', BOOKED/DONE/CANCELED만 허용<br>· <b>같은 강사, 같은 시각 중복 금지</b>', setup: BOOK_SCHEMA, start: 'CREATE TABLE bookings (\n  booking_id    NUMBER PRIMARY KEY,\n  \n);', sol: "CREATE TABLE bookings (booking_id NUMBER PRIMARY KEY, student_id NUMBER NOT NULL REFERENCES students(student_id), instructor_id NUMBER NOT NULL REFERENCES instructors(instructor_id), start_at VARCHAR2(16) NOT NULL, status VARCHAR2(10) DEFAULT 'BOOKED' CHECK (status IN ('BOOKED','DONE','CANCELED')), UNIQUE (instructor_id, start_at));", check: "SELECT name, pk > 0, \"notnull\" OR pk > 0 FROM pragma_table_info('bookings') UNION ALL SELECT \"table\", \"from\", 'fk' FROM pragma_foreign_key_list('bookings') UNION ALL SELECT 'unique', COUNT(*), 'cols' FROM pragma_index_list('bookings') il, pragma_index_info(il.name) ii WHERE il.origin = 'u';", hints: ['FK: student_id NUMBER NOT NULL REFERENCES students(student_id)', "status VARCHAR2(10) DEFAULT 'BOOKED' CHECK (status IN ('BOOKED','DONE','CANCELED'))", '마지막 줄에 테이블 레벨로 UNIQUE (instructor_id, start_at)'], why: '채점은 열·PK·NOT NULL·FK와 2열짜리 UNIQUE 제약을 확인해요. 다음 카드에서 이 제약들이 실제로 막아 주는지 실험합니다.' },
  { t: 'ex', h: '3단계 · 제약조건이 일하는 모습', b: '<p>데이터가 들어 있는 완성 스키마입니다. 마지막 세 INSERT는 일부러 규칙을 어겼어요. 하나씩 실행해서(앞 줄을 지워 가며) 어떤 제약이 막는지 보세요.</p>', sql: BOOK_FULL.replace(/; /g, ';\n') + "\n\nSELECT * FROM bookings;\nINSERT INTO bookings (booking_id, student_id, instructor_id, start_at) VALUES (9, 4, 1, '2026-11-09 09:00');  -- 야마다 강사 시간 중복\nINSERT INTO bookings VALUES (10, 99, 1, '2026-11-11 09:00', 'BOOKED');                       -- 없는 학생\nINSERT INTO bookings VALUES (11, 1, 2, '2026-11-11 09:00', 'DONEE');                         -- 상태 오타" },
  { t: 'sql', q: '<b>4단계 · 운영 쿼리</b>: 강사 이름별로 <b>취소를 뺀</b> 예약 건수를 조회하세요. 열: 강사 이름, 건수', setup: BOOK_FULL, start: '', sol: "SELECT i.name, COUNT(*) FROM bookings b JOIN instructors i ON i.instructor_id = b.instructor_id WHERE b.status <> 'CANCELED' GROUP BY i.name;", hints: ['bookings와 instructors 조인', "WHERE b.status <> 'CANCELED' GROUP BY i.name"] },
  { t: 'sql', q: '<b>5단계 · 운영 쿼리</b>: 아직 한 번도 교습을 <b>완료(DONE)</b>하지 못한 학생의 이름을 조회하세요.', setup: BOOK_FULL, start: '', sol: "SELECT s.name FROM students s WHERE NOT EXISTS (SELECT 1 FROM bookings b WHERE b.student_id = s.student_id AND b.status = 'DONE');", hints: ['안티 조인: NOT EXISTS', "NOT EXISTS (SELECT 1 FROM bookings b WHERE b.student_id = s.student_id AND b.status = 'DONE')"] },
  { t: 'sql', q: '<b>6단계 · 운영 쿼리</b>: 날짜별(<code>day</code>, 앞 10글자) 예약 현황을 펼쳐 보세요. 열: day, booked, done, canceled (각 상태 건수). 날짜순.', setup: BOOK_FULL, start: '', sol: "SELECT SUBSTR(start_at, 1, 10) AS day, SUM(CASE WHEN status = 'BOOKED' THEN 1 ELSE 0 END) AS booked, SUM(CASE WHEN status = 'DONE' THEN 1 ELSE 0 END) AS done, SUM(CASE WHEN status = 'CANCELED' THEN 1 ELSE 0 END) AS canceled FROM bookings GROUP BY SUBSTR(start_at, 1, 10) ORDER BY day;", ord: true, hints: ['SUBSTR(start_at, 1, 10)으로 날짜만', '조건부 집계(피벗) 패턴 SUM(CASE WHEN ...)'] },
  { t: 'mc', q: '"예약 목록 화면에 학생 전화번호도 보여야 하니 bookings에 phone 열을 추가하자"는 제안. 가장 좋은 대응은?', o: ['추가한다. 조인이 필요 없어 편하다', 'students와 조인해서 보여 준다. 전화번호가 바뀌면 한 곳만 고치면 된다', 'phone을 두 테이블 모두에서 지운다', '예약마다 다른 번호를 쓰게 한다'], a: 1, why: '복사해 두면 번호가 바뀔 때 과거 예약 행까지 모두 고쳐야 하고, 놓치면 데이터가 서로 달라집니다(갱신 이상). 단, "예약 당시의 연락처"가 법적으로 필요하다면 의도적으로 스냅샷을 남기는 건 OK.' },
  { t: 'mc', q: '강사 시간 중복을 막는 방법으로 <b>가장 확실한</b> 것은?', o: ['앱에서 예약 전에 SELECT로 확인', 'DB에 UNIQUE (instructor_id, start_at) 제약', '매일 밤 배치로 중복 검사 후 삭제', '강사에게 주의 메일 발송'], a: 1, why: '앱에서 확인만 하면 두 요청이 동시에 들어올 때 둘 다 통과할 수 있어요(경쟁 상태). DB의 UNIQUE 제약은 동시에 들어와도 하나만 성공시킵니다.' }
  ]});
