/* ===== 커리큘럼 4: OCM (Oracle Database 19c Certified Master · 실기) ===== */
COURSE.push({ id: 'm0', lv: 'ocm', title: 'OCM이라는 시험', sub: '자격 요건 · 형식 · 준비 전략 · 연습 환경',
  steps: [
  { t: 'th', h: '객관식이 아니라 손으로 푸는 시험', b: `
<div class="factgrid">
  <div><b>형식</b><span>현장 실기 2일 · 4개 모듈 · 모듈당 3시간</span></div>
  <div><b>자격 요건</b><span>19c 이상 OCP + 서로 다른 고급 과정 2개 수강(강사 주도·라이브 가상·Learning Subscription. 자율 학습 불가)</span></div>
  <div><b>권장 경력</b><span>Oracle DBA 3~4년 이상 (합격자는 보통 5년+)</span></div>
  <div><b>장소</b><span>지역별 지정 Oracle 시설</span></div>
</div>
<h4>출제 영역 (Full exam)</h4>
<ol class="steps-list"><li>일반 DB·네트워크 관리</li><li>백업·복구</li><li>데이터 관리</li><li>성능 관리</li><li>Data Guard 구성</li><li>RAC 구성</li></ol>
<div class="warn"><b>솔직한 이야기</b> OCM은 실제 리눅스 서버에서 시간 안에 작업을 끝내야 합니다. 이 사이트는 <b>무엇을 어떤 순서로, 어떤 명령으로</b> 해야 하는지 몸에 익히는 용도예요. 합격하려면 반드시 직접 서버를 만들어 수십 번 손으로 반복해야 합니다.</div>
<div class="honey"><b>연습 환경 만들기</b> VirtualBox/VMware에 Oracle Linux 8 VM 2~3대 → 공유 디스크로 Grid Infrastructure + RAC 2노드 → 별도 VM에 Data Guard 대기 DB. 19c 시험이니 19c로 연습하세요. 처음엔 GUI(DBCA, NETCA)로, 익숙해지면 silent 모드와 SQL 명령만으로 같은 작업을 해 보는 것이 핵심입니다.</div>
<div class="honey"><b>시험장 전략</b> ① 작업 목록을 먼저 끝까지 읽고 쉬운 것부터 ② 한 작업에 매달리지 않기(부분 점수) ③ 작업 직후 확인 쿼리로 검증 ④ 다음 작업이 이전 결과에 의존하니 DB를 망가뜨리지 않기(위험한 작업 전 restore point) ⑤ 오프라인 문서 위치를 미리 익혀 두기.</div>` },
  { t: 'mc', q: '19c OCM 정규 시험(Full)을 보기 위한 조건으로 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['19c(2019) 이상의 OCP 보유', '서로 다른 고급 과정 2개 수강(자율 학습 형식 제외)', 'OCA만 있으면 된다', '온라인 객관식 시험 합격'], a: [0, 1], why: 'OCP와 서로 다른 고급 과정 2개가 필요합니다. 시험 자체는 현장 실기예요.' },
  { t: 'order', q: '실기 시험장에서 권장되는 작업 습관을 순서대로 배치하세요.', items: ['과제 전체를 끝까지 읽고 의존 관계 파악', '위험한 작업 전 보호 장치(백업, restore point) 마련', '작업 수행', '확인 쿼리로 결과 검증', '다음 과제로 이동(막히면 표시해 두고 넘어가기)'], why: '읽기 → 보호 → 실행 → 검증 → 이동. 검증 습관이 점수를 지켜 줍니다.' }
  ]});

COURSE.push({ id: 'm1', lv: 'ocm', title: '일반 DB · 네트워크 관리 실기', sub: 'DB 생성 · 리스너 · 공유 서버 · 사용자 · 저장 구조',
  steps: [
  { t: 'th', h: '시험장에서 받을 법한 과제', b: `
<div class="task"><b>과제 예시</b> ① 지정된 문자셋·블록 크기로 CDB 생성 ② PDB 2개 생성 후 자동 오픈 ③ 리스너 2개(포트 1521, 1522) 구성, PDB 서비스 정적 등록 ④ 공유 서버 구성(디스패처 3개) ⑤ 비밀번호 정책 프로파일 적용 ⑥ 테이블스페이스·리두 로그 다중화</div>
<pre class="code"># DBCA silent로 CDB 생성 (요지)
dbca -silent -createDatabase -gdbName ORCL -sid ORCL -templateName General_Purpose.dbc \\
  -createAsContainerDatabase true -numberOfPDBs 1 -pdbName PDB1 \\
  -characterSet AL32UTF8 -storageType FS -datafileDestination /u02/oradata

-- 공유 서버
ALTER SYSTEM SET shared_servers = 5;
ALTER SYSTEM SET dispatchers = '(PROTOCOL=TCP)(DISPATCHERS=3)';

-- 리두 로그 다중화: 그룹마다 다른 디스크에 멤버 추가
ALTER DATABASE ADD LOGFILE MEMBER '/u03/redo/redo01b.log' TO GROUP 1;

-- 컨트롤 파일 다중화 (SPFILE 수정 → 종료 → 파일 복사 → 시작)
ALTER SYSTEM SET control_files = '/u02/ctl/control01.ctl','/u03/ctl/control02.ctl' SCOPE=SPFILE;</pre>` },
  { t: 'order', q: '[과제] 컨트롤 파일을 두 번째 디스크(/u03)에 하나 더 다중화하세요. 순서를 맞추세요.', items: ['ALTER SYSTEM SET control_files = 기존경로, 새경로 SCOPE=SPFILE', 'SHUTDOWN IMMEDIATE', 'OS에서 기존 컨트롤 파일을 새 경로로 복사', 'STARTUP', 'SELECT name FROM v$controlfile 로 확인'], why: '컨트롤 파일은 열려 있는 동안 복사하면 안 됩니다. 반드시 종료 후 OS 복사.' },
  { t: 'fill', q: '[과제] 리두 로그 그룹 2에 <code>/u03/redo/redo02b.log</code> 멤버를 추가하세요.', ans: ["^alter\\s+database\\s+add\\s+logfile\\s+member\\s+'/u03/redo/redo02b\\.log'\\s+to\\s+group\\s+2;?$"], placeholder: 'ALTER DATABASE ...', hint: 'ADD LOGFILE MEMBER ... TO GROUP n', why: "ALTER DATABASE ADD LOGFILE MEMBER '/u03/redo/redo02b.log' TO GROUP 2;" },
  { t: 'fill', q: '[과제] 디스패처 3개로 TCP 공유 서버를 구성하는 파라미터 설정 명령을 쓰세요.', ans: ["^alter\\s+system\\s+set\\s+dispatchers\\s*=\\s*'\\(protocol=tcp\\)\\s*\\(dispatchers=3\\)'(\\s+scope\\s*=\\s*\\w+)?;?$"], placeholder: "ALTER SYSTEM SET dispatchers = ...", hint: "'(PROTOCOL=TCP)(DISPATCHERS=3)'", why: "ALTER SYSTEM SET dispatchers = '(PROTOCOL=TCP)(DISPATCHERS=3)'; 그리고 shared_servers > 0. 클라이언트는 (SERVER=SHARED)로 접속하거나 기본 공유 접속." },
  { t: 'mc', q: '[과제] DB가 내려가 있을 때도 원격에서 SYSDBA로 접속해 STARTUP할 수 있게 하려면 리스너에 무엇이 필요할까요?', o: ['동적 등록만으로 충분', 'listener.ora에 SID_LIST로 정적 등록', 'tnsnames.ora에 SERVER=SHARED', 'sqlnet.ora에 NAMES.DIRECTORY_PATH'], a: 1, why: '동적 등록은 인스턴스가 떠 있어야 됩니다. 내려가 있을 때 접속하려면 정적 등록(+ 패스워드 파일)이 필요해요. DUPLICATE의 보조 인스턴스도 마찬가지.' }
  ]});

COURSE.push({ id: 'm2', lv: 'ocm', title: '백업 · 복구 실기', sub: 'RMAN 시나리오 · TSPITR · 블록 복구 · 테이블 복구',
  steps: [
  { t: 'th', h: '시험장에서 일어나는 장애들', b: `
<div class="task"><b>과제 예시</b> 감독관이 SYSTEM 데이터 파일을 지우거나, 컨트롤 파일을 손상시키거나, 특정 테이블을 DROP한 뒤 "데이터 손실 없이(또는 지정 시점으로) 복구하라"고 합니다. 복구 전략 설정(보존 정책, 자동 백업, 블록 변경 추적, 카탈로그)도 과제로 나옵니다.</div>
<pre class="code">RMAN&gt; LIST FAILURE;              -- (19c) 장애 목록  ※ Data Recovery Advisor는 이후 버전에서 사용 중단 예정
RMAN&gt; RESTORE DATABASE PREVIEW;  -- 필요한 백업 미리 확인
RMAN&gt; VALIDATE DATABASE;         -- 손상 블록 검사 → V$DATABASE_BLOCK_CORRUPTION
RMAN&gt; RECOVER CORRUPTION LIST;

-- 테이블스페이스 시점 복구 (TSPITR)
RMAN&gt; RECOVER TABLESPACE app_data UNTIL TIME "..." AUXILIARY DESTINATION '/u05/aux';

-- 테이블 하나만 시점 복구
RMAN&gt; RECOVER TABLE app.orders UNTIL SCN 4523311 AUXILIARY DESTINATION '/u05/aux'
        REMAP TABLE app.orders:orders_recovered;</pre>` },
  { t: 'order', q: '[과제] <b>SYSTEM</b> 테이블스페이스의 데이터 파일이 손상되어 인스턴스가 비정상 종료됐습니다. 완전 복구 순서를 맞추세요.', items: ['RMAN> STARTUP MOUNT', 'RMAN> RESTORE DATAFILE 1', 'RMAN> RECOVER DATAFILE 1', 'RMAN> ALTER DATABASE OPEN'], why: 'SYSTEM 파일은 오프라인으로 둘 수 없어서 MOUNT 상태에서 복구합니다. 완전 복구이므로 RESETLOGS는 필요 없어요.' },
  { t: 'order', q: '[과제] 블록 몇 개가 손상되어 ORA-01578이 납니다. 파일 전체를 복원하지 않고 해결하세요.', items: ['RMAN> VALIDATE DATAFILE 7 (또는 VALIDATE DATABASE)', 'SELECT * FROM v$database_block_corruption 으로 손상 블록 확인', 'RMAN> RECOVER CORRUPTION LIST', 'VALIDATE로 다시 검사해 손상 0건 확인'], why: '블록 매체 복구는 파일을 오프라인으로 두지 않고 해당 블록만 복구합니다.' },
  { t: 'fill', q: '[과제] RMAN으로 <code>app.orders</code> 테이블만 SCN 4523311 시점으로 복구해 <code>orders_recovered</code>라는 이름으로 가져오세요. 보조 경로는 <code>/u05/aux</code>.', ans: ["^recover\\s+table\\s+app\\.orders\\s+until\\s+scn\\s+4523311\\s+auxiliary\\s+destination\\s+'/u05/aux'\\s+remap\\s+table\\s+(app\\.)?orders:orders_recovered;?$"], placeholder: 'RECOVER TABLE ...', hint: 'RECOVER TABLE 스키마.테이블 UNTIL SCN n AUXILIARY DESTINATION \'경로\' REMAP TABLE 원래:새이름', why: "RECOVER TABLE app.orders UNTIL SCN 4523311 AUXILIARY DESTINATION '/u05/aux' REMAP TABLE app.orders:orders_recovered;" },
  { t: 'mc', q: '[과제] "CURRENT 리두 로그 그룹의 모든 멤버가 손실됐고 DB는 비정상 종료됐다." 가능한 최선의 결과는?', o: ['데이터 손실 없이 완전 복구', '마지막 아카이브 로그 시점까지 불완전 복구 후 OPEN RESETLOGS (커밋된 데이터 일부 손실)', 'CLEAR LOGFILE로 손실 없이 해결', 'Flashback Drop으로 해결'], a: 1, why: 'CURRENT 그룹의 리두는 아직 아카이브되지 않아 복구에 쓸 수 없습니다. 불완전 복구가 불가피해요. 그래서 리두 다중화가 필수입니다.' }
  ]});

COURSE.push({ id: 'm3', lv: 'ocm', title: '데이터 관리 실기', sub: '파티셔닝 · 구체화 뷰 · 외부 테이블 · Data Pump 네트워크 모드',
  steps: [
  { t: 'th', h: '대용량 데이터 다루기', b: `
<pre class="code">-- 범위 + 인터벌 파티션: 월마다 자동 생성
CREATE TABLE sales (sale_id NUMBER, sale_date DATE, amount NUMBER)
PARTITION BY RANGE (sale_date) INTERVAL (NUMTOYMINTERVAL(1, 'MONTH'))
(PARTITION p_init VALUES LESS THAN (DATE '2026-01-01'));

ALTER TABLE sales DROP PARTITION FOR (DATE '2024-01-15') UPDATE GLOBAL INDEXES;
ALTER TABLE sales EXCHANGE PARTITION p_2026_10 WITH TABLE sales_stage;  -- 적재용 교체

-- 구체화 뷰 + 빠른 갱신
CREATE MATERIALIZED VIEW LOG ON sales WITH ROWID, SEQUENCE (sale_date, amount) INCLUDING NEW VALUES;
CREATE MATERIALIZED VIEW mv_sales_month REFRESH FAST ON COMMIT ENABLE QUERY REWRITE AS
  SELECT TRUNC(sale_date,'MM') m, SUM(amount) amt, COUNT(amount) c_amt, COUNT(*) cnt
  FROM sales GROUP BY TRUNC(sale_date,'MM');</pre>
<ul class="pts">
<li>파티션 종류: RANGE, LIST, HASH, INTERVAL, REFERENCE, 복합(RANGE-HASH 등). 로컬 인덱스(파티션별) vs 글로벌 인덱스.</li>
<li>구체화 뷰 갱신: COMPLETE / FAST(MV LOG 필요) / FORCE, ON DEMAND / ON COMMIT. QUERY REWRITE로 원본 쿼리를 MV로 자동 변경.</li>
<li>Data Pump <code>NETWORK_LINK</code>: 덤프 파일 없이 DB 링크로 직접 가져오기. <code>impdp ... NETWORK_LINK=src_link</code>.</li>
</ul>` },
  { t: 'mc', q: '[과제] 매달 새 파티션을 DBA가 직접 추가하지 않아도 되게 sales 테이블을 만들려면?', o: ['HASH 파티션', 'INTERVAL 파티션', 'LIST 파티션', '파티션 없이 인덱스만'], a: 1, why: 'INTERVAL 파티션은 범위를 벗어난 데이터가 들어오면 해당 구간 파티션을 자동으로 만듭니다.' },
  { t: 'mc', q: '[과제] 매일 밤 적재한 데이터를 업무 영향 없이 한순간에 운영 파티션으로 넣으려 합니다.', o: ['INSERT /*+ APPEND */ 바로 운영 테이블에', 'EXCHANGE PARTITION으로 스테이징 테이블과 교체', 'DELETE 후 INSERT', 'TRUNCATE 후 SQL*Loader'], a: 1, why: 'Exchange Partition은 데이터 이동 없이 딕셔너리만 바꿔서 순식간에 끝납니다.' },
  { t: 'mc', q: 'REFRESH FAST 구체화 뷰를 만들기 위해 원본 테이블에 먼저 필요한 것은?', o: ['Materialized View Log', 'Bitmap Index', 'Flashback Archive', 'Global Temporary Table'], a: 0, why: '빠른(증분) 갱신은 원본 변경분을 MV LOG에서 읽습니다.' },
  { t: 'fill', q: '[과제] 원격 DB의 HR 스키마를 덤프 파일 없이 DB 링크 <code>src_link</code>로 직접 가져오는 impdp 명령을 쓰세요. (접속 system, 디렉터리 dp_dir — 로그 파일용)', ans: ['^impdp\\s+system(@\\S+)?(?=.*\\bnetwork_link\\s*=\\s*src_link\\b)(?=.*\\bschemas\\s*=\\s*hr\\b)(?=.*\\bdirectory\\s*=\\s*dp_dir\\b).*$'], placeholder: 'impdp system ...', hint: 'NETWORK_LINK=, SCHEMAS=, DIRECTORY=', why: 'impdp system NETWORK_LINK=src_link SCHEMAS=hr DIRECTORY=dp_dir LOGFILE=hr_net.log' }
  ]});

COURSE.push({ id: 'm4', lv: 'ocm', title: '성능 관리 실기', sub: 'SQL Baseline · SQL Profile · Resource Manager · 통계 관리',
  steps: [
  { t: 'th', h: '느린 SQL을 고정하고 자원을 나누기', b: `
<pre class="code">-- 커서 캐시의 좋은 계획을 Baseline으로
DECLARE n PLS_INTEGER; BEGIN
  n := DBMS_SPM.LOAD_PLANS_FROM_CURSOR_CACHE(sql_id =&gt; 'a1b2c3d4e5f6g', plan_hash_value =&gt; 123456789);
END;
/
-- SQL Tuning Advisor 실행 후 프로파일 적용
EXEC DBMS_SQLTUNE.ACCEPT_SQL_PROFILE(task_name =&gt; 'tune_q1', replace =&gt; TRUE);

-- 통계: 잠금, 보류(pending) 통계로 검증 후 게시
EXEC DBMS_STATS.LOCK_TABLE_STATS('APP','ORDERS');
EXEC DBMS_STATS.SET_TABLE_PREFS('APP','SALES','PUBLISH','FALSE');

-- Resource Manager: 리포트 그룹은 CPU 20%로 제한
BEGIN
  DBMS_RESOURCE_MANAGER.CREATE_PENDING_AREA;
  DBMS_RESOURCE_MANAGER.CREATE_CONSUMER_GROUP('REPORTS','리포트');
  DBMS_RESOURCE_MANAGER.CREATE_PLAN('DAY_PLAN','주간');
  DBMS_RESOURCE_MANAGER.CREATE_PLAN_DIRECTIVE('DAY_PLAN','REPORTS', mgmt_p1 =&gt; 20);
  DBMS_RESOURCE_MANAGER.CREATE_PLAN_DIRECTIVE('DAY_PLAN','OTHER_GROUPS', mgmt_p1 =&gt; 80);
  DBMS_RESOURCE_MANAGER.SUBMIT_PENDING_AREA;
END;
/
ALTER SYSTEM SET resource_manager_plan = 'DAY_PLAN';</pre>` },
  { t: 'order', q: '[과제] Resource Manager 계획을 만드는 순서를 맞추세요.', items: ['CREATE_PENDING_AREA', 'CREATE_CONSUMER_GROUP', 'CREATE_PLAN', 'CREATE_PLAN_DIRECTIVE (OTHER_GROUPS 포함)', 'SUBMIT_PENDING_AREA', 'RESOURCE_MANAGER_PLAN 파라미터로 활성화'], why: '모든 변경은 pending area에서 하고 SUBMIT으로 검증·반영합니다. 계획에는 OTHER_GROUPS 지시어가 반드시 있어야 해요.' },
  { t: 'mc', q: '[과제] 특정 SQL이 가끔 나쁜 계획으로 바뀝니다. 지금 커서 캐시에 있는 좋은 계획을 고정하려면?', o: ['DBMS_SPM.LOAD_PLANS_FROM_CURSOR_CACHE', 'DBMS_STATS.DELETE_TABLE_STATS', 'ALTER SYSTEM FLUSH SHARED_POOL', 'DBMS_XPLAN.DISPLAY'], a: 0, why: '커서 캐시의 계획을 SQL Plan Baseline으로 로드하면 옵티마이저가 그 계획을 우선 사용합니다.' },
  { t: 'mc', q: '[과제] 새 통계를 바로 운영에 쓰지 않고 먼저 검증하고 싶습니다.', o: ['PUBLISH 선호도를 FALSE로 설정해 보류(pending) 통계로 수집 → 세션에서 OPTIMIZER_USE_PENDING_STATISTICS=TRUE로 테스트 → PUBLISH_PENDING_STATS', '통계를 삭제', 'OPTIMIZER_MODE=RULE', 'LOCK_TABLE_STATS 후 수집'], a: 0, why: '보류 통계는 기본적으로 옵티마이저가 쓰지 않으므로 안전하게 테스트할 수 있습니다.' }
  ]});

COURSE.push({ id: 'm5', lv: 'ocm', title: 'Data Guard 구성', sub: 'Physical Standby · 보호 모드 · Broker · Switchover/Failover · Active DG',
  steps: [
  { t: 'th', h: '운영 DB의 쌍둥이 만들기', b: `
<p>[[Data Guard]]는 Primary의 리두를 Standby로 보내(Redo Transport) 적용(Redo Apply)합니다.</p>
<table class="ref"><thead><tr><th>보호 모드</th><th>전송</th><th>특징</th></tr></thead><tbody>
<tr><td>Maximum Performance (기본)</td><td>ASYNC</td><td>운영 성능 영향 최소, 장애 시 약간의 손실 가능</td></tr>
<tr><td>Maximum Availability</td><td>SYNC (또는 FASTSYNC)</td><td>평소 무손실, 대기 DB 문제 시 운영은 계속</td></tr>
<tr><td>Maximum Protection</td><td>SYNC</td><td>무손실 보장. 대기 DB에 못 쓰면 운영 DB가 멈춤</td></tr>
</tbody></table>
<h4>Physical Standby 만들기 (요지)</h4>
<ol class="steps-list"><li>Primary: FORCE LOGGING, ARCHIVELOG, 대기 리두 로그(SRL) 추가, LOG_ARCHIVE_DEST_2 / FAL_SERVER 설정</li><li>tnsnames.ora 양쪽 등록, 대기 쪽 정적 리스너, 패스워드 파일 복사</li><li>Standby 인스턴스 NOMOUNT</li><li><code>DUPLICATE TARGET DATABASE FOR STANDBY FROM ACTIVE DATABASE</code></li><li>Redo Apply 시작: <code>ALTER DATABASE RECOVER MANAGED STANDBY DATABASE DISCONNECT;</code></li><li>Broker 구성: <code>DG_BROKER_START=TRUE</code> → DGMGRL로 CREATE CONFIGURATION / ADD DATABASE / ENABLE</li></ol>
<pre class="code">DGMGRL&gt; SHOW CONFIGURATION;
DGMGRL&gt; VALIDATE DATABASE stby;
DGMGRL&gt; SWITCHOVER TO stby;            -- 계획된 역할 교대(무손실, 양쪽 정상)
DGMGRL&gt; FAILOVER TO stby;              -- 운영 장애 시 대기를 운영으로
DGMGRL&gt; REINSTATE DATABASE prim;       -- 옛 운영을 대기로 복귀 (Flashback Database 필요)
DGMGRL&gt; EDIT CONFIGURATION SET PROTECTION MODE AS MaxAvailability;
DGMGRL&gt; ENABLE FAST_START FAILOVER;    -- Observer가 자동 Failover</pre>
<p><b>Active Data Guard</b>(옵션): 대기 DB를 READ ONLY로 연 채 Redo Apply → 리포트 분산, 자동 블록 복구, DML 리디렉션.</p>
<p>Standby 종류: Physical(블록 동일, Redo Apply), Logical(SQL Apply), Snapshot(임시로 읽기·쓰기 테스트 후 되돌림).</p>` },
  { t: 'terms', k: ['Data Guard'] },
  { t: 'order', q: '[과제] Primary에서 Physical Standby를 만들기 위한 준비 작업 순서를 맞추세요.', items: ['Primary: ALTER DATABASE FORCE LOGGING', 'Primary: Standby Redo Log 그룹 추가', 'Primary: LOG_ARCHIVE_DEST_2, FAL_SERVER 등 파라미터 설정', 'tnsnames·정적 리스너·패스워드 파일 준비', 'Standby 인스턴스 STARTUP NOMOUNT', 'RMAN DUPLICATE ... FOR STANDBY FROM ACTIVE DATABASE', 'Managed Recovery(Redo Apply) 시작'], why: 'FORCE LOGGING은 NOLOGGING 작업으로 리두가 빠지는 것을 막습니다. 준비 → 복제 → 적용 순서예요.' },
  { t: 'mc', q: '[과제] 주말 하드웨어 점검을 위해 운영 역할을 대기 DB로 넘겼다가 다시 돌려받을 계획입니다. 맞는 작업은?', o: ['FAILOVER', 'SWITCHOVER', 'REINSTATE', 'CONVERT TO SNAPSHOT STANDBY'], a: 1, why: '계획된 역할 교대는 Switchover(데이터 손실 없음, 양쪽 모두 정상 유지). Failover는 운영이 죽었을 때.' },
  { t: 'mc', q: '"대기 DB가 응답하지 않으면 운영 DB가 멈추더라도 데이터 손실은 절대 안 된다." 맞는 보호 모드는?', o: ['Maximum Performance', 'Maximum Availability', 'Maximum Protection', '어떤 모드든 같다'], a: 2, why: 'Maximum Protection은 최소 하나의 대기에 동기 기록이 안 되면 운영 DB를 종료시킵니다. 그래서 대기 DB를 2개 이상 두는 게 일반적이에요.' },
  { t: 'mc', q: 'Failover 후 옛 Primary를 새 Standby로 REINSTATE하려면 미리 켜 두어야 하는 것은?', o: ['Flashback Database', 'Block Change Tracking', 'Supplemental Logging', 'Unified Auditing'], a: 0, why: 'REINSTATE는 옛 운영 DB를 Failover 직전 SCN으로 Flashback한 뒤 대기로 전환합니다. Flashback이 없으면 다시 만들어야 해요.' }
  ]});

COURSE.push({ id: 'm6', lv: 'ocm', title: 'RAC 구성', sub: 'Clusterware · ASM · SCAN · 서비스 · srvctl · 노드 추가',
  steps: [
  { t: 'th', h: '여러 서버가 하나의 DB를', b: `
<p>[[RAC]]는 여러 노드의 인스턴스가 공유 스토리지([[ASM]])의 하나의 DB를 동시에 엽니다. 노드끼리는 <b>인터커넥트</b>로 버퍼를 주고받습니다(Cache Fusion).</p>
<table class="ref"><thead><tr><th>구성 요소</th><th>역할</th></tr></thead><tbody>
<tr><td>Clusterware (CRS)</td><td>노드 멤버십, 자원 시작·감시·재시작. OCR(구성 저장)과 Voting Disk(정족수)</td></tr>
<tr><td>ASM</td><td>디스크 그룹(+DATA, +FRA). 중복도 EXTERNAL / NORMAL(2중) / HIGH(3중)</td></tr>
<tr><td>VIP</td><td>노드 장애 시 다른 노드로 넘어가 클라이언트가 빨리 오류를 받게 함</td></tr>
<tr><td>SCAN</td><td>클러스터 대표 이름 하나(보통 IP 3개). 노드가 늘어도 클라이언트 설정 불변</td></tr>
<tr><td>서비스</td><td>업무별 접속 단위. preferred / available 인스턴스 지정으로 부하 분산·장애 조치</td></tr>
</tbody></table>
<pre class="code">srvctl status database -d orcl
srvctl add service -d orcl -s oltp -preferred orcl1,orcl2 -available orcl3
srvctl start service -d orcl -s oltp
srvctl relocate service -d orcl -s report -oldinst orcl1 -newinst orcl2
crsctl stat res -t                 # 클러스터 자원 전체 상태
asmcmd lsdg                        # 디스크 그룹 용량
ALTER DISKGROUP data ADD DISK '/dev/oracleasm/disk5' REBALANCE POWER 8;</pre>
<p>노드 추가 순서: OS·네트워크·공유 디스크 준비 → <b>Grid</b> 확장(gridSetup / addnode.sh) → <b>DB 홈</b> 확장(addnode.sh) → <b>인스턴스</b> 추가(dbca -addInstance) → 서비스 조정.</p>` },
  { t: 'terms', k: ['RAC', 'ASM'] },
  { t: 'order', q: '[과제] 2노드 RAC에 3번째 노드를 추가합니다. 순서를 맞추세요.', items: ['새 노드의 OS, 네트워크(공용/사설/VIP), 공유 디스크 준비', 'cluvfy로 사전 검증', 'Grid Infrastructure 홈을 새 노드로 확장', 'DB 소프트웨어 홈을 새 노드로 확장', 'dbca로 새 인스턴스 추가', '서비스의 preferred/available 인스턴스 조정'], why: '아래층(Grid)부터 위층(DB 홈 → 인스턴스 → 서비스)으로 쌓습니다. 제거는 반대 순서예요.' },
  { t: 'fill', q: '[과제] orcl DB에 <code>oltp</code> 서비스를 추가하세요. 선호 인스턴스는 orcl1, orcl2, 예비는 orcl3.', ans: ['^srvctl\\s+add\\s+service\\s+(?=.*-d(b)?\\s+orcl\\b)(?=.*-s(ervice)?\\s+oltp\\b)(?=.*-preferred\\s+orcl1,orcl2\\b)(?=.*-available\\s+orcl3\\b).*$'], placeholder: 'srvctl add service ...', hint: 'srvctl add service -d DB -s 서비스 -preferred ... -available ...', why: 'srvctl add service -d orcl -s oltp -preferred orcl1,orcl2 -available orcl3 → 그다음 srvctl start service.' },
  { t: 'mc', q: 'SCAN을 쓰는 가장 큰 이유는?', o: ['노드가 추가·삭제돼도 클라이언트 접속 문자열을 바꾸지 않아도 된다', 'ASM 디스크를 자동 추가한다', 'Data Guard를 대체한다', '라이선스를 줄인다'], a: 0, why: '클라이언트는 SCAN 이름 하나만 알면 되고, SCAN 리스너가 적절한 노드의 로컬 리스너로 연결해 줍니다.' },
  { t: 'mc', q: 'ASM NORMAL 중복도 디스크 그룹에 대해 옳은 것은?', o: ['미러링 없음', '2중 미러링(서로 다른 failure group)', '3중 미러링', 'RAID 5 패리티'], a: 1, why: 'EXTERNAL은 미러링 없음(스토리지에 맡김), NORMAL은 2중, HIGH는 3중입니다.' }
  ]});
