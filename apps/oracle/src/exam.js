/* ===== 모의고사 설정 + 추가 문항 ===== */
var EXAMS = [
  { id: 'sql', code: '1Z0-071', name: 'Oracle Database SQL', levels: ['base', 'sql', 'deep'], n: 25, min: 40, pass: 63, real: '실제 문항 수·시간·합격선은 응시 전 Oracle 공식 페이지에서 확인하세요.' },
  { id: 'dba', code: '1Z0-182', name: 'AI Database Administration Associate', levels: ['dba'], n: 25, min: 50, pass: 65, real: '실제: 60문항 · 120분 · 합격 65% (2026년 기준 공개 정보)' },
  { id: 'ocp', code: '1Z0-183', name: 'AI Database Administration Professional', levels: ['ocp'], n: 25, min: 46, pass: 60, real: '실제: 65문항 · 120분 · 합격 60% (2026년 기준 공개 정보)' },
  { id: 'ocm', code: 'OCM 19c', name: 'Certified Master 지식 점검', levels: ['ocm'], n: 15, min: 25, pass: 70, real: '실제 OCM은 2일간의 현장 실기입니다. 이건 절차 지식 점검용이에요.' }
];

var EXTRA_Q = {
  sql: [
    { q: "<code>SELECT ename FROM emp WHERE ename LIKE '%A%' AND ename NOT LIKE '%N%';</code> 와 같은 결과를 내지 <b>않는</b> 것은?", o: ["WHERE INSTR(ename,'A') > 0 AND INSTR(ename,'N') = 0", "WHERE ename LIKE '%A%' MINUS SELECT ename FROM emp WHERE ename LIKE '%N%' (집합 연산으로 변환)", "WHERE ename LIKE '%A%N%'", "WHERE INSTR(ename,'A') <> 0 AND ename NOT LIKE '%N%'"], a: 2, why: "'%A%N%'는 A 뒤에 N이 있는 이름을 찾는 것이라 의미가 완전히 다릅니다." },
    { q: '다음 중 <b>DDL</b>이 아닌 것은?', o: ['TRUNCATE', 'RENAME', 'MERGE', 'COMMENT'], a: 2, why: 'MERGE는 DML입니다. COMMENT ON TABLE도 DDL이에요.' },
    { q: "<code>SELECT COUNT(DISTINCT deptno), COUNT(deptno) FROM emp;</code>의 결과는?", o: ['3, 14', '4, 14', '3, 3', '14, 14'], a: 0, why: 'emp에는 10, 20, 30 세 부서만 있고(40은 사원 없음), deptno가 NULL인 사원은 없어서 14.' },
    { q: '<code>SELECT ename FROM emp ORDER BY sal DESC FETCH FIRST 2 ROWS WITH TIES;</code> 실제 Oracle에서 몇 행이 나올까요? (급여: 5000, 3000, 3000, 2975 ...)', o: ['1', '2', '3', '14'], a: 2, why: '2번째 행(3000)과 같은 값을 가진 행까지 포함하므로 KING, SCOTT, FORD 3행입니다.' },
    { q: "<code>SELECT NULLIF('A','A') || 'B' FROM dual;</code>의 Oracle 결과는?", o: ['NULL', 'B', 'AB', '오류'], a: 1, why: "Oracle에서 NULL || 'B'는 'B'입니다(문자열 연결에서 NULL은 빈 문자열처럼 취급). 다른 DB와 다른 Oracle만의 특징이에요." },
    { q: '세션에서 다음을 실행했습니다. 최종적으로 테이블에 남는 행은?<pre class="code">INSERT INTO t VALUES (1);\nSAVEPOINT a;\nINSERT INTO t VALUES (2);\nSAVEPOINT b;\nINSERT INTO t VALUES (3);\nROLLBACK TO a;\nINSERT INTO t VALUES (4);\nCOMMIT;</pre>', o: ['1, 2, 3, 4', '1, 4', '1, 2, 4', '4'], a: 1, why: 'ROLLBACK TO a는 a 이후의 2, 3을 취소합니다(SAVEPOINT b도 사라짐). 그 뒤 4를 넣고 커밋.' },
    { q: '테이블 별칭에 대해 옳은 것은?', o: ['FROM emp AS e 처럼 AS를 쓸 수 있다', 'FROM 절에서 별칭을 정하면 그 쿼리 안에서는 원래 테이블 이름으로 열을 한정할 수 없다', '별칭은 30자를 넘을 수 있다', 'WHERE 절에서 정의한다'], a: 1, why: 'Oracle은 테이블 별칭에 AS를 허용하지 않습니다(열 별칭만 AS 가능). 별칭을 정하면 emp.ename 대신 e.ename으로 써야 해요.' },
    { q: "<code>TO_CHAR(DATE '2026-11-15', 'fmDay, Month DD')</code>에서 fm의 역할은?", o: ['오류', '앞뒤 공백과 앞자리 0을 제거', '대문자로 바꿈', '시간대 표시'], a: 1, why: 'fm(fill mode)은 형식 요소가 채우는 공백과 선행 0을 없앱니다. Sunday, November 15.' },
    { q: '인라인 뷰에 대해 옳은 것은?', o: ['FROM 절의 서브쿼리이며 별칭을 붙여 테이블처럼 쓴다', 'DB에 영구 저장되는 객체다', 'WHERE 절에서만 쓸 수 있다', 'ORDER BY를 쓸 수 없다'], a: 0, why: '인라인 뷰는 이름 없는 일회성 뷰입니다. Top-N 쿼리에서 ORDER BY와 함께 자주 썼어요.' },
    { q: '<code>CREATE TABLE t (c1 NUMBER(5,2));</code> 에 넣을 수 <b>없는</b> 값은?', o: ['999.99', '-999.99', '1000', '0.005'], a: 2, why: '전체 5자리 중 소수 2자리라 정수부는 최대 3자리입니다. 1000은 ORA-01438. 0.005는 0.01로 반올림되어 들어가요.' }
  ],
  dba: [
    { q: '사용자 서버 프로세스가 데이터 블록을 읽을 때 먼저 확인하는 곳은?', o: ['데이터 파일', 'Database Buffer Cache', 'Redo Log Buffer', 'PGA'], a: 1, why: '버퍼 캐시에 있으면 논리적 읽기, 없으면 데이터 파일에서 읽어 캐시에 올립니다(물리적 읽기).' },
    { q: 'DB를 MOUNT 상태로만 열어야 할 수 있는 작업은? <span class="sub">(두 개 고르기)</span>', o: ['ARCHIVELOG 모드 전환', 'Flashback Database 실행', '사용자 생성', '테이블스페이스 생성'], a: [0, 1], why: '아카이브 모드 전환과 FLASHBACK DATABASE, 전체 DB 복구는 MOUNT 상태에서 합니다.' },
    { q: '경고 로그(alert log)에 기록되지 <b>않는</b> 것은?', o: ['STARTUP/SHUTDOWN', 'ORA-00600 내부 오류', '로그 스위치', '모든 사용자의 SELECT 문'], a: 3, why: '일반 SQL은 기록되지 않습니다. 주요 이벤트, 오류, 구조 변경(DDL 일부), 파라미터 변경이 기록돼요.' },
    { q: '로컬 관리(Locally Managed) 테이블스페이스의 장점은?', o: ['익스텐트 정보를 데이터 파일 헤더의 비트맵으로 관리해 딕셔너리 경합이 없다', '파일이 하나뿐이다', 'Undo를 쓰지 않는다', '자동으로 압축된다'], a: 0, why: '딕셔너리 관리 방식의 재귀 SQL 부담이 없고 자동 익스텐트 할당이 쉬워집니다. 현재 기본값이에요.' },
    { q: '<code>ALTER USER hr QUOTA 0 ON users;</code> 실행 후 hr의 기존 테이블은?', o: ['삭제된다', '그대로 있지만 새 익스텐트를 할당받지 못한다', '읽기 전용이 된다', '다른 테이블스페이스로 이동한다'], a: 1, why: '쿼터를 줄여도 기존 데이터는 남습니다. 더 이상 공간을 늘리지 못할 뿐이에요.' },
    { q: 'PDB에서 <code>SHUTDOWN IMMEDIATE</code>를 실행하면?', o: ['CDB 전체가 종료된다', '그 PDB만 닫힌다(CLOSE IMMEDIATE와 같음)', '오류가 난다', '모든 PDB가 닫힌다'], a: 1, why: 'PDB에 접속한 상태의 SHUTDOWN은 해당 PDB만 닫습니다. CDB 인스턴스를 내리려면 루트에서 실행해요.' },
    { q: 'SQL*Loader Direct Path 적재에 대해 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['HWM 위에 포맷된 블록을 직접 쓴다', '모든 트리거가 실행된다', 'Conventional Path보다 일반적으로 빠르다', 'COMMIT 단위로 버퍼 캐시를 거친다'], a: [0, 2], why: 'Direct Path는 버퍼 캐시와 SQL 처리를 건너뛰어 빠르지만 트리거·일부 제약 확인이 생략됩니다.' },
    { q: 'Oracle Net에서 tnsnames.ora 별칭 대신 호스트:포트/서비스를 직접 쓰는 방식은?', o: ['Local Naming', 'Easy Connect', 'Directory Naming', 'External Naming'], a: 1, why: 'Easy Connect(EZCONNECT)는 설정 파일 없이 접속 문자열에 직접 기재합니다.' },
    { q: '언두 테이블스페이스를 다른 것으로 교체하는 명령은?', o: ["ALTER SYSTEM SET undo_tablespace = 'UNDOTBS2';", 'ALTER DATABASE UNDO TO undotbs2;', 'CREATE UNDO SEGMENT', 'ALTER TABLESPACE undotbs2 DEFAULT'], a: 0, why: 'UNDO_TABLESPACE는 동적 파라미터라 즉시 전환됩니다. 기존 Undo는 진행 중 트랜잭션이 끝나면 비워져요.' }
  ],
  ocp: [
    { q: 'RMAN <code>BACKUP AS COPY DATABASE;</code>의 결과물은?', o: ['백업 셋', '이미지 카피', '논리 백업', '아카이브 로그'], a: 1, why: 'AS COPY는 데이터 파일과 똑같은 이미지 카피를 만듭니다. SWITCH DATAFILE TO COPY로 즉시 대체 가능.' },
    { q: 'NOARCHIVELOG 모드 DB에서 가능한 백업은?', o: ['DB가 열린 상태의 온라인 백업', 'MOUNT 상태에서의 일관된(consistent) 전체 백업', '테이블스페이스 단위 핫 백업', '아카이브 로그 백업'], a: 1, why: 'NOARCHIVELOG에서는 깨끗이 종료 후 MOUNT 상태에서만 일관된 백업이 가능하고, 복구는 백업 시점으로만 돌아갑니다.' },
    { q: '인스턴스 복구 시간을 목표치 안으로 유지하도록 체크포인트를 조절하는 파라미터는?', o: ['FAST_START_MTTR_TARGET', 'LOG_CHECKPOINT_TIMEOUT만', 'UNDO_RETENTION', 'DB_WRITER_PROCESSES'], a: 0, why: 'MTTR Advisor와 함께 쓰는 FAST_START_MTTR_TARGET(초)이 인스턴스 복구 목표 시간입니다.' },
    { q: '실행계획에서 <code>INDEX SKIP SCAN</code>이 선택될 수 있는 상황은?', o: ['복합 인덱스의 선두 열이 WHERE에 없고, 선두 열의 값 종류가 적을 때', 'PK 등호 조건', '테이블에 인덱스가 없을 때', '모든 열을 조회할 때'], a: 0, why: '선두 열의 각 값마다 하위 인덱스를 나눠 탐색합니다. 선두 열 카디널리티가 낮을 때 유리해요.' },
    { q: 'Application PDB에서 Application Root에 설치된 새 버전을 받으려면?', o: ['ALTER PLUGGABLE DATABASE APPLICATION app SYNC', 'ALTER SYSTEM REFRESH', 'DBMS_PDB.SYNC_PDB만', 'PDB를 다시 생성'], a: 0, why: 'Application PDB 안에서 SYNC를 실행하면 루트의 애플리케이션 변경이 반영됩니다.' },
    { q: 'AWR 데이터가 저장되는 테이블스페이스는?', o: ['SYSTEM', 'SYSAUX', 'USERS', 'TEMP'], a: 1, why: 'AWR, 옵티마이저 통계 이력 등 보조 정보는 SYSAUX에 저장됩니다.' },
    { q: 'RMAN <code>DELETE OBSOLETE</code>가 지우는 대상은?', o: ['보존 정책상 더 이상 필요 없는 백업', 'CROSSCHECK에서 파일이 없다고 확인된 백업', '모든 아카이브 로그', '손상된 백업'], a: 0, why: 'OBSOLETE는 보존 정책 기준, EXPIRED는 CROSSCHECK 결과 실제 파일이 없는 기록입니다.' },
    { q: 'Flashback Database가 사용하는 로그는?', o: ['온라인 리두 로그만', 'FRA의 플래시백 로그 (+ 필요한 리두)', 'Undo만', 'Alert log'], a: 1, why: 'RVWR 프로세스가 변경 전 블록 이미지를 플래시백 로그에 기록하고, 정확한 시점 맞춤에 리두도 씁니다.' },
    { q: 'SQL Plan Baseline에 새로 발견된 더 좋은 계획을 채택하는 과정은?', o: ['Evolve(진화) — 성능 검증 후 ACCEPTED', 'Purge', 'Flush', 'Pin'], a: 0, why: '새 계획은 먼저 미채택 상태로 저장되고, 검증(evolve)을 통과하면 ACCEPTED가 됩니다.' }
  ],
  ocm: []
};
