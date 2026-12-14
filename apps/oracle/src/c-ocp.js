/* ===== 커리큘럼 3: OCP (1Z0-183 · Oracle AI Database Administration Professional) ===== */
COURSE.push({ id: 'p1', lv: 'ocp', title: '멀티테넌트 심화', sub: 'PDB 클론 · Unplug/Plug · Refreshable · Application Container · Lockdown',
  steps: [
  { t: 'th', h: 'PDB를 만들고 옮기는 여러 방법', b: `
<table class="ref"><thead><tr><th>방법</th><th>설명</th></tr></thead><tbody>
<tr><td>Seed에서 생성</td><td>PDB$SEED를 복사해 빈 PDB</td></tr>
<tr><td>로컬 클론</td><td><code>CREATE PLUGGABLE DATABASE pdb2 FROM pdb1;</code> 로컬 Undo면 원본이 열려 있어도 핫 클론 가능</td></tr>
<tr><td>원격 클론</td><td><code>FROM pdb1@dblink</code> — DB 링크로 다른 CDB에서 복제</td></tr>
<tr><td>Refreshable Clone</td><td><code>REFRESH MODE EVERY 60 MINUTES</code> 원본 변경을 주기적으로 반영, 읽기 전용으로만 오픈</td></tr>
<tr><td>Snapshot Copy</td><td>스토리지 스냅샷 기반 초고속 복제(테스트용)</td></tr>
<tr><td>Unplug / Plug</td><td>XML 메타데이터 또는 .pdb 아카이브(파일 포함)로 뽑아서 다른 CDB에 꽂기</td></tr>
<tr><td>Proxy PDB</td><td>원격 PDB를 로컬 이름으로 접근하는 프록시</td></tr>
<tr><td>Relocate</td><td><code>RELOCATE AVAILABILITY MAX</code> 최소 다운타임으로 PDB를 다른 CDB로 이동</td></tr>
</tbody></table>
<pre class="code">ALTER PLUGGABLE DATABASE hrpdb CLOSE IMMEDIATE;
ALTER PLUGGABLE DATABASE hrpdb UNPLUG INTO '/tmp/hrpdb.xml';
-- 대상 CDB에서 호환성 확인
SET SERVEROUTPUT ON
BEGIN DBMS_OUTPUT.PUT_LINE(CASE WHEN DBMS_PDB.CHECK_PLUG_COMPATIBILITY('/tmp/hrpdb.xml','HRPDB') THEN 'YES' ELSE 'NO' END); END;
/
CREATE PLUGGABLE DATABASE hrpdb USING '/tmp/hrpdb.xml' NOCOPY TEMPFILE REUSE;</pre>
<h4>Application Container</h4>
<p><b>Application Root</b> 아래에 여러 <b>Application PDB</b>를 두고, 공통 애플리케이션(테이블 정의, 공통 데이터)을 한 번 설치해 <code>ALTER PLUGGABLE DATABASE APPLICATION app SYNC</code>로 동기화합니다. SaaS처럼 고객마다 PDB를 두는 구조에 적합. 데이터 공유 방식: METADATA-LINKED(정의만 공유), DATA-LINKED(데이터까지 루트 하나), EXTENDED DATA-LINKED(공통+각자).</p>
<h4>보안·자원</h4>
<ul class="pts">
<li><b>PDB Lockdown Profile</b>: PDB 안에서 특정 기능·명령(예: ALTER SYSTEM, UTL_FILE)을 막음. PDB_LOCKDOWN 파라미터.</li>
<li><b>CDB Resource Plan</b>: PDB별 CPU shares/utilization limit, <code>CPU_COUNT</code>, <code>SGA_TARGET</code>을 PDB 수준에서 설정해 시끄러운 이웃 차단.</li>
<li><b>업그레이드</b>: 하위 버전 PDB를 Unplug → 상위 버전 CDB에 Plug → PDB 업그레이드(AutoUpgrade 또는 dbupgrade).</li>
</ul>` },
  { t: 'order', q: '[케이스] 19c CDB의 HRPDB를 23ai CDB로 Unplug/Plug 방식으로 옮겨 업그레이드합니다. 순서를 맞추세요.', items: ['원본에서 사전 점검(AutoUpgrade analyze)', 'ALTER PLUGGABLE DATABASE hrpdb CLOSE', 'ALTER PLUGGABLE DATABASE hrpdb UNPLUG INTO xml', '대상 CDB에서 DBMS_PDB.CHECK_PLUG_COMPATIBILITY 확인', 'CREATE PLUGGABLE DATABASE ... USING xml', 'PDB를 UPGRADE 모드로 열고 업그레이드 실행', '정상 OPEN 후 PDB_PLUG_IN_VIOLATIONS 확인'], why: '닫기 → 뽑기 → 호환성 확인 → 꽂기 → 업그레이드 → 위반 사항 확인. 실제로는 AutoUpgrade가 대부분을 자동화합니다.' },
  { t: 'mc', q: '[케이스] 운영 PDB의 데이터를 매시간 따라가는 리포트용 복제본이 필요합니다. 리포트는 조회만 합니다.', o: ['Snapshot Copy', 'Refreshable PDB Clone', 'Proxy PDB', 'Data Pump 매시간 실행'], a: 1, why: 'Refreshable Clone은 주기적으로 원본 변경을 반영하고 읽기 전용으로 열 수 있습니다.' },
  { t: 'mc', q: '여러 고객사용 PDB에 같은 테이블 구조를 한 번에 배포·업그레이드하고 싶습니다. 가장 알맞은 기능은?', o: ['Proxy PDB', 'Application Container (Application Root + SYNC)', 'PDB Lockdown Profile', 'CDB Resource Plan'], a: 1, why: 'Application Root에 앱을 설치/업그레이드하고 각 Application PDB에서 SYNC하면 일괄 반영됩니다.' },
  { t: 'mc', q: 'PDB 관리자가 PDB 안에서 <code>ALTER SYSTEM SET ...</code>을 못 하게 막으려면?', o: ['PDB Lockdown Profile', 'Audit Policy', 'Resource Plan', 'Profile의 RESOURCE_LIMIT'], a: 0, why: 'Lockdown Profile은 PDB에서 쓸 수 있는 문장, 옵션, 기능을 제한합니다.' },
  { t: 'mc', q: '원본 PDB를 닫지 않고(핫) 로컬 클론을 만들 수 있는 조건은?', o: ['공유 Undo 모드', '로컬 Undo 모드 + 원본이 ARCHIVELOG 모드', 'NOARCHIVELOG 모드', 'Seed가 열려 있을 때'], a: 1, why: '핫 클론은 로컬 Undo 모드와 ARCHIVELOG 모드가 필요합니다. 복사 중 변경분을 리두·언두로 맞추기 때문이에요.' }
  ]});

COURSE.push({ id: 'p2', lv: 'ocp', title: '백업 전략과 RMAN', sub: 'ARCHIVELOG · 증분 백업 · FRA · 보존 정책 · 카탈로그',
  steps: [
  { t: 'th', h: '복구할 수 있어야 백업이다', b: `
<table class="ref"><thead><tr><th>용어</th><th>뜻</th></tr></thead><tbody>
<tr><td>Whole / Partial</td><td>전체 데이터 파일 + 컨트롤 파일 / 일부 테이블스페이스·파일</td></tr>
<tr><td>Full / Incremental</td><td>사용된 모든 블록 / 바뀐 블록만</td></tr>
<tr><td>Consistent / Inconsistent</td><td>깨끗이 종료 후(콜드) / 열린 상태(핫) — 핫 백업은 [[ARCHIVELOG]] 필수</td></tr>
<tr><td>[[백업 셋]] / Image Copy</td><td>RMAN 형식(빈 블록 생략, 압축) / 파일 그대로 복사(바로 SWITCH 가능)</td></tr>
</tbody></table>
<pre class="code">-- ARCHIVELOG 전환 (MOUNT 상태에서)
SHUTDOWN IMMEDIATE; STARTUP MOUNT;
ALTER DATABASE ARCHIVELOG; ALTER DATABASE OPEN;

RMAN&gt; CONFIGURE CONTROLFILE AUTOBACKUP ON;
RMAN&gt; CONFIGURE RETENTION POLICY TO RECOVERY WINDOW OF 7 DAYS;
RMAN&gt; BACKUP INCREMENTAL LEVEL 0 DATABASE PLUS ARCHIVELOG;
RMAN&gt; BACKUP INCREMENTAL LEVEL 1 CUMULATIVE DATABASE;
RMAN&gt; ALTER DATABASE ENABLE BLOCK CHANGE TRACKING;   -- SQL: 증분 백업 시 변경 블록만 빠르게 찾기
RMAN&gt; LIST BACKUP SUMMARY;  REPORT NEED BACKUP;  DELETE OBSOLETE;</pre>
<ul class="pts">
<li>[[증분 백업]] Level 1 <b>차등</b>(기본): 직전 Level 0 <b>또는 1</b> 이후 변경. <b>누적</b>(CUMULATIVE): 직전 Level 0 이후 변경 → 복구 때 적용할 백업 수가 적음.</li>
<li>[[FRA]]: DB_RECOVERY_FILE_DEST + _SIZE. 꽉 차면 아카이브를 못 써서 DB가 멈춥니다(ORA-19809/19815 → 공간 확보 또는 DELETE OBSOLETE).</li>
<li>보존 정책: REDUNDANCY n(사본 개수) 또는 RECOVERY WINDOW OF n DAYS(시점 기준).</li>
<li>RMAN 메타데이터는 컨트롤 파일에 저장(기본). 여러 DB를 관리하거나 오래 보관하려면 <b>복구 카탈로그</b>(별도 DB) 사용.</li>
<li>Oracle 제공 <b>Merged Incremental</b> 전략: 이미지 카피에 매일 Level 1을 RECOVER COPY로 적용 → 복구 시 바로 SWITCH.</li>
</ul>` },
  { t: 'terms', k: ['ARCHIVELOG', 'RMAN', 'FRA', '증분 백업', '백업 셋'] },
  { t: 'sql', q: '[실습] <code>v$database</code>에서 현재 DB의 로그 모드(<code>log_mode</code>)와 Flashback 사용 여부를 조회하세요.', start: '', sol: 'SELECT log_mode, flashback_on FROM v$database;', hints: ['SELECT log_mode, flashback_on FROM v$database;'], why: 'ARCHIVELOG니 핫 백업과 시점 복구가 가능하지만, Flashback Database는 꺼져 있네요.' },
  { t: 'order', q: 'NOARCHIVELOG DB를 ARCHIVELOG 모드로 바꾸는 순서를 맞추세요.', items: ['SHUTDOWN IMMEDIATE', 'STARTUP MOUNT', 'ALTER DATABASE ARCHIVELOG', 'ALTER DATABASE OPEN', '전체 백업 수행 (새 기준점)'], why: '모드 변경은 MOUNT 상태에서 합니다. 바꾼 직후 백업을 해야 그 시점부터 아카이브를 이용한 복구가 의미가 있어요.' },
  { t: 'mc', q: '일요일 Level 0, 월·화·수 Level 1 <b>차등</b> 백업. 목요일 아침 장애 시 복원에 필요한 증분 백업은?', o: ['일요일 Level 0 + 수요일 Level 1', '일요일 Level 0 + 월·화·수 Level 1 모두', '수요일 Level 1만', '일요일 Level 0만'], a: 1, why: '차등은 직전 백업 이후 변경만 담으므로 월·화·수를 모두 적용해야 합니다. 누적(CUMULATIVE)이었다면 수요일 것 하나면 돼요.' },
  { t: 'mc', q: '[케이스] 아카이브 로그 대상인 FRA가 100% 차서 DB가 멈췄습니다(ORA-00257). 즉시 조치로 적절한 것은? <span class="sub">(두 개 고르기)</span>', o: ['DB_RECOVERY_FILE_DEST_SIZE를 늘린다', 'RMAN에서 아카이브 로그를 백업 후 삭제(또는 DELETE OBSOLETE)', 'OS에서 rm으로 아카이브 파일 삭제 후 아무것도 안 함', 'NOARCHIVELOG로 전환'], a: [0, 1], why: 'RMAN을 통해 지워야 컨트롤 파일 메타데이터와 맞습니다. OS에서 지웠다면 CROSSCHECK + DELETE EXPIRED가 필요해요.' },
  { t: 'mc', q: '증분 백업 속도를 크게 높이기 위해 켜는 기능은?', o: ['Block Change Tracking', 'Flashback Database', 'Supplemental Logging', 'Force Logging'], a: 0, why: 'Change Tracking 파일에 바뀐 블록을 기록해 두어 Level 1 백업 시 전체 데이터 파일을 읽지 않아도 됩니다.' },
  { t: 'mc', q: 'RMAN 복구 카탈로그를 쓰는 이유로 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['여러 DB의 백업 메타데이터를 중앙 관리', '컨트롤 파일 보관 기간보다 오래 백업 기록 보관, 저장 스크립트 사용', '백업 속도가 두 배 빨라짐', 'ARCHIVELOG 없이도 핫 백업 가능'], a: [0, 1], why: '카탈로그는 CONTROL_FILE_RECORD_KEEP_TIME 한계를 넘어 기록을 보관하고 스크립트를 저장할 수 있습니다.' }
  ]});

COURSE.push({ id: 'p3', lv: 'ocp', title: '장애 분석과 복구', sub: '장애 유형 · 완전/불완전 복구 · 컨트롤 파일 · 리두 손실',
  steps: [
  { t: 'th', h: '어떤 장애인지부터 구분한다', b: `
<table class="ref"><thead><tr><th>장애 유형</th><th>예</th><th>대응</th></tr></thead><tbody>
<tr><td>문장 장애</td><td>제약 위반, 공간 부족</td><td>자동 롤백. 원인 수정</td></tr>
<tr><td>사용자 프로세스</td><td>클라이언트 비정상 종료</td><td>PMON이 정리</td></tr>
<tr><td>네트워크</td><td>리스너 다운</td><td>리스너 이중화, 재기동</td></tr>
<tr><td>사용자 실수</td><td>잘못된 DELETE, DROP</td><td>Flashback, 시점 복구</td></tr>
<tr><td>인스턴스</td><td>정전, SHUTDOWN ABORT</td><td>재시작 시 SMON 자동 [[인스턴스 복구]]</td></tr>
<tr><td>미디어</td><td>디스크 손상, 파일 삭제</td><td>RMAN RESTORE + RECOVER</td></tr>
</tbody></table>
<h4>완전 복구 (데이터 손실 없음)</h4>
<pre class="code">RMAN&gt; ALTER DATABASE DATAFILE 7 OFFLINE;     -- 비시스템 파일이면 DB는 열어 둔 채로
RMAN&gt; RESTORE DATAFILE 7;
RMAN&gt; RECOVER DATAFILE 7;                    -- 아카이브 + 온라인 리두 적용
RMAN&gt; ALTER DATABASE DATAFILE 7 ONLINE;</pre>
<p>SYSTEM이나 UNDO 파일이 손상되면 DB를 MOUNT 상태로 내려 복구합니다.</p>
<h4>[[불완전 복구]] (특정 시점까지)</h4>
<pre class="code">RMAN&gt; STARTUP MOUNT;
RMAN&gt; RUN { SET UNTIL TIME "TO_DATE('2026-11-14 09:59','YYYY-MM-DD HH24:MI')";
           RESTORE DATABASE; RECOVER DATABASE; }
RMAN&gt; ALTER DATABASE OPEN RESETLOGS;         -- 새 인카네이션 시작, 즉시 백업 권장</pre>
<h4>파일별 손실 시나리오</h4>
<ul class="pts">
<li><b>컨트롤 파일 1개(다중화 중 일부)</b>: 인스턴스 중지 → 남은 사본을 복사하거나 CONTROL_FILES 수정 → 시작. 복구 불필요.</li>
<li><b>컨트롤 파일 전부</b>: STARTUP NOMOUNT → RESTORE CONTROLFILE FROM AUTOBACKUP → MOUNT → RECOVER DATABASE → OPEN RESETLOGS.</li>
<li><b>리두 그룹의 멤버 1개</b>: 그룹에 다른 멤버가 있으면 DB는 계속 동작. 멤버 DROP 후 ADD.</li>
<li><b>INACTIVE 리두 그룹 전체</b>: <code>ALTER DATABASE CLEAR [UNARCHIVED] LOGFILE GROUP n</code> 후 백업.</li>
<li><b>CURRENT 리두 그룹 전체</b>: 커밋된 데이터 일부 손실. 불완전 복구 필요.</li>
<li><b>TEMP 파일</b>: 백업 대상이 아님. 새 tempfile 추가 후 기존 것 삭제(재시작 시 자동 재생성되기도 함).</li>
<li><b>블록 손상</b>: <code>RECOVER DATAFILE 7 BLOCK 233;</code> 또는 <code>RECOVER CORRUPTION LIST;</code> (파일 전체 복원 불필요)</li>
</ul>` },
  { t: 'terms', k: ['인스턴스 복구', '불완전 복구', 'SCN'] },
  { t: 'sql', q: '[실습] <code>v$log</code>에서 지금 <b>CURRENT</b>인 리두 그룹 번호와 시퀀스, 멤버 수를 조회하세요. <span class="sub">(실제 뷰의 GROUP#, SEQUENCE#는 이 엔진에서 group_no, sequence_no로 바꿔 두었어요)</span>', start: 'SELECT * FROM v$log;', sol: "SELECT group_no, sequence_no, members FROM v$log WHERE status = 'CURRENT';", hints: ["WHERE status = 'CURRENT'"], why: 'CURRENT 그룹이 통째로 사라지면 가장 위험합니다. 그래서 그룹마다 멤버를 다른 디스크에 다중화(members=2)해 둡니다.' },
  { t: 'order', q: '[케이스] 아침 출근하니 <b>모든 컨트롤 파일</b>이 담긴 디스크가 망가졌습니다. 자동 백업은 켜져 있어요. 복구 순서를 맞추세요.', items: ['RMAN> STARTUP NOMOUNT', 'RMAN> RESTORE CONTROLFILE FROM AUTOBACKUP', 'RMAN> ALTER DATABASE MOUNT', 'RMAN> RECOVER DATABASE', 'RMAN> ALTER DATABASE OPEN RESETLOGS', '즉시 전체 백업'], why: '컨트롤 파일이 없으니 MOUNT를 못 합니다. NOMOUNT에서 복원 → MOUNT → 복구 → 백업 컨트롤 파일을 썼으므로 RESETLOGS로 엽니다.' },
  { t: 'order', q: '[케이스] 업무 시간 중 USERS 테이블스페이스의 데이터 파일 7번이 삭제됐습니다. DB는 열린 채로 복구하려 합니다.', items: ['ALTER DATABASE DATAFILE 7 OFFLINE', 'RESTORE DATAFILE 7', 'RECOVER DATAFILE 7', 'ALTER DATABASE DATAFILE 7 ONLINE'], why: '시스템·언두가 아닌 파일은 그 파일만 오프라인으로 두고 나머지 업무는 계속할 수 있습니다.' },
  { t: 'mc', q: '[케이스] 오전 10시에 개발자가 실수로 중요한 테이블을 TRUNCATE했습니다. Flashback은 꺼져 있고 ARCHIVELOG 모드입니다. 그 테이블만 되살리고 다른 데이터는 그대로 두고 싶다면?', o: ['DB 전체를 9:59로 불완전 복구', 'RMAN RECOVER TABLE ... UNTIL TIME (자동 보조 인스턴스 사용)', 'FLASHBACK TABLE ... TO BEFORE DROP', 'ROLLBACK'], a: 1, why: 'RMAN RECOVER TABLE(12c+)은 보조 인스턴스에서 시점 복구 후 그 테이블만 Data Pump로 가져옵니다. TRUNCATE는 DDL이라 ROLLBACK·Flashback Drop으로 못 살려요.' },
  { t: 'mc', q: 'INACTIVE 상태의 리두 로그 그룹이 <b>아카이브되기 전에</b> 모든 멤버가 손상됐습니다. 적절한 조치는?', o: ['RECOVER DATABASE UNTIL CANCEL', 'ALTER DATABASE CLEAR UNARCHIVED LOGFILE GROUP n 후 즉시 전체 백업', '아무것도 하지 않는다', 'SHUTDOWN ABORT'], a: 1, why: 'INACTIVE 그룹은 인스턴스 복구에 필요 없으므로 CLEAR로 다시 만듭니다. 다만 아카이브가 빠져 복구 연속성이 끊겼으니 바로 백업해야 해요.' },
  { t: 'mc', q: 'OPEN RESETLOGS가 필요한 경우는? <span class="sub">(두 개 고르기)</span>', o: ['불완전 복구 후', '백업 컨트롤 파일로 복구한 후', '비시스템 데이터 파일 하나를 완전 복구한 후', 'SHUTDOWN IMMEDIATE 후 재시작'], a: [0, 1], why: '리두 스트림이 과거와 달라지는 경우(시점 복구, 백업 컨트롤 파일 사용)에 RESETLOGS로 새 인카네이션을 시작합니다.' }
  ]});

COURSE.push({ id: 'p4', lv: 'ocp', title: 'Flashback 기술', sub: 'Query · Version · Table · Drop · Database · Data Archive',
  steps: [
  { t: 'th', h: '시간을 되돌리는 도구들', b: `
<table class="ref"><thead><tr><th>기능</th><th>기반</th><th>예</th></tr></thead><tbody>
<tr><td>Flashback Query</td><td>Undo</td><td><code>SELECT * FROM emp AS OF TIMESTAMP SYSTIMESTAMP - INTERVAL '15' MINUTE;</code></td></tr>
<tr><td>Flashback Version Query</td><td>Undo</td><td><code>SELECT versions_starttime, versions_operation, sal FROM emp VERSIONS BETWEEN TIMESTAMP ... AND ... WHERE empno=7369;</code></td></tr>
<tr><td>Flashback Transaction Query</td><td>Undo</td><td>FLASHBACK_TRANSACTION_QUERY 뷰에서 UNDO_SQL 확인</td></tr>
<tr><td>Flashback Table</td><td>Undo</td><td><code>ALTER TABLE emp ENABLE ROW MOVEMENT; FLASHBACK TABLE emp TO TIMESTAMP ...;</code></td></tr>
<tr><td>Flashback Drop</td><td>휴지통</td><td><code>FLASHBACK TABLE emp TO BEFORE DROP [RENAME TO emp_old];</code></td></tr>
<tr><td>Flashback Database</td><td>플래시백 로그(FRA)</td><td><code>FLASHBACK DATABASE TO RESTORE POINT before_upg;</code> (MOUNT 상태)</td></tr>
<tr><td>Flashback Data Archive</td><td>이력 테이블</td><td>수년간 변경 이력 보관 (Temporal History)</td></tr>
</tbody></table>
<ul class="pts">
<li>Flashback Database 켜기: <code>ALTER DATABASE FLASHBACK ON;</code> (FRA 필요, DB_FLASHBACK_RETENTION_TARGET).</li>
<li><b>Guaranteed Restore Point</b>: <code>CREATE RESTORE POINT before_upg GUARANTEE FLASHBACK DATABASE;</code> 업그레이드·대량 배치 전에 안전망. 다 쓰면 반드시 DROP(FRA를 계속 차지).</li>
<li>Flashback Table은 SYS 소유 테이블에는 불가, DDL로 구조가 바뀐 시점 이전으로는 불가.</li>
<li>Flashback Database 후에는 OPEN RESETLOGS (또는 READ ONLY로 열어 확인).</li>
</ul>` },
  { t: 'terms', k: ['Flashback'] },
  { t: 'fill', q: '[케이스] 방금 실수로 <code>DROP TABLE orders;</code>를 했습니다(PURGE 없이). 테이블을 되살리는 명령을 쓰세요.', ans: ['^flashback\\s+table\\s+orders\\s+to\\s+before\\s+drop(\\s+rename\\s+to\\s+\\w+)?;?$'], placeholder: 'FLASHBACK TABLE ...', hint: '휴지통(Recycle Bin)에서 꺼냅니다.', why: 'FLASHBACK TABLE orders TO BEFORE DROP; — 같은 이름의 테이블이 이미 있다면 RENAME TO로 다른 이름을 붙이세요. 인덱스는 BIN$ 이름으로 돌아오니 이름을 바꿔 줘야 합니다.' },
  { t: 'mc', q: '[케이스] 20분 전에 잘못된 UPDATE가 커밋되어 emp 테이블 전체 급여가 틀렸습니다. 다른 테이블은 그대로 두고 emp만 20분 전 상태로 되돌리려면?', o: ['FLASHBACK DATABASE', 'FLASHBACK TABLE emp TO TIMESTAMP ... (ROW MOVEMENT 활성화 필요)', 'FLASHBACK TABLE emp TO BEFORE DROP', 'RMAN RESTORE DATABASE'], a: 1, why: 'Flashback Table은 Undo를 이용해 한 테이블을 과거 시점으로 되돌립니다. Undo 보존 시간 안이어야 해요.' },
  { t: 'mc', q: '[케이스] 대규모 업그레이드 전, 문제가 생기면 DB 전체를 몇 분 안에 원래대로 되돌리고 싶습니다.', o: ['Export 덤프', 'Guaranteed Restore Point', 'Flashback Query', 'Data Pump NETWORK_LINK'], a: 1, why: 'Guaranteed Restore Point를 만들어 두면 Flashback Database로 그 시점으로 빠르게 돌아갈 수 있습니다. 작업이 끝나면 꼭 DROP RESTORE POINT.' },
  { t: 'mc', q: 'Undo 데이터에 의존하지 <b>않는</b> Flashback 기능은? <span class="sub">(두 개 고르기)</span>', o: ['Flashback Query', 'Flashback Drop', 'Flashback Database', 'Flashback Version Query'], a: [1, 2], why: 'Drop은 휴지통(테이블이 이름만 바뀐 채 남아 있음), Database는 플래시백 로그를 씁니다.' },
  { t: 'mc', q: '"누가 언제 이 행을 어떤 값으로 바꿨는지" 최근 변경 이력을 행 단위로 보고 싶습니다.', o: ['Flashback Version Query (VERSIONS BETWEEN)', 'Flashback Drop', 'LogMiner만 가능', 'AWR'], a: 0, why: 'VERSIONS BETWEEN으로 VERSIONS_STARTTIME, VERSIONS_XID, VERSIONS_OPERATION을 볼 수 있습니다. 실행한 SQL까지 보려면 Transaction Query를 이어서 봐요.' }
  ]});

COURSE.push({ id: 'p5', lv: 'ocp', title: '데이터 전송과 DB 복제', sub: 'Transportable Tablespace · Cross-platform · DUPLICATE · RMAN 튜닝',
  steps: [
  { t: 'th', h: '큰 데이터를 빨리 옮기기', b: `
<h4>Transportable Tablespace</h4>
<ol class="steps-list"><li>자기 포함(self-contained) 확인: <code>DBMS_TTS.TRANSPORT_SET_CHECK</code></li><li>테이블스페이스 READ ONLY</li><li>expdp TRANSPORT_TABLESPACES=... 로 메타데이터만 내보내기</li><li>데이터 파일 복사 (엔디안이 다르면 RMAN CONVERT 또는 BACKUP ... FOR TRANSPORT)</li><li>대상에서 impdp TRANSPORT_DATAFILES=...</li><li>양쪽 READ WRITE</li></ol>
<p>플랫폼 엔디안은 <code>V$TRANSPORTABLE_PLATFORM</code>에서 확인합니다. 리틀↔빅 엔디안이면 변환 필요.</p>
<h4>RMAN DUPLICATE</h4>
<pre class="code">-- Active duplication: 백업 없이 운영 DB에서 네트워크로 직접 복제
RMAN&gt; CONNECT TARGET sys@prod  AUXILIARY sys@test
RMAN&gt; DUPLICATE TARGET DATABASE TO testdb FROM ACTIVE DATABASE
        USING COMPRESSED BACKUPSET SECTION SIZE 2G;
-- Backup-based: 기존 백업으로 복제 (운영 부하 없음)</pre>
<p>보조(auxiliary) 인스턴스는 미리 NOMOUNT로 띄워 두고, 패스워드 파일과 정적 리스너 등록이 필요합니다. 새 DBID가 부여되어 같은 카탈로그에 등록 가능(standby 용도는 FOR STANDBY).</p>
<h4>RMAN 튜닝 포인트</h4>
<ul class="pts"><li>채널 병렬도 <code>CONFIGURE DEVICE TYPE DISK PARALLELISM 4</code></li><li>큰 파일은 <code>SECTION SIZE</code>로 쪼개 병렬 백업(multisection)</li><li>압축 알고리즘(BASIC, LOW/MEDIUM/HIGH는 Advanced Compression 옵션)</li><li>V$RMAN_BACKUP_JOB_DETAILS, V$SESSION_LONGOPS로 진행률·처리량 확인</li><li>병목이 읽기인지 쓰기인지 구분: V$BACKUP_ASYNC_IO / SYNC_IO</li></ul>` },
  { t: 'order', q: 'Transportable Tablespace로 SALES_TS를 다른 DB로 옮기는 순서를 맞추세요. (같은 엔디안)', items: ['DBMS_TTS.TRANSPORT_SET_CHECK로 자기 포함 확인', 'ALTER TABLESPACE sales_ts READ ONLY', 'expdp TRANSPORT_TABLESPACES=sales_ts', '데이터 파일과 덤프 파일을 대상 서버로 복사', 'impdp TRANSPORT_DATAFILES=...', 'ALTER TABLESPACE sales_ts READ WRITE'], why: '데이터는 파일 복사로, 메타데이터만 Data Pump로 옮기기 때문에 매우 빠릅니다.' },
  { t: 'mc', q: '[케이스] 운영 DB를 백업 없이, 운영 중에 네트워크로 테스트 서버에 복제하고 싶습니다.', o: ['DUPLICATE ... FROM ACTIVE DATABASE', 'DUPLICATE ... BACKUP LOCATION', 'expdp FULL=Y', 'CREATE PLUGGABLE DATABASE ... FROM'], a: 0, why: 'Active Database Duplication은 대상 DB의 파일을 네트워크로 직접 전송합니다(백업셋 방식으로 압축·섹션 사이즈 사용 가능).' },
  { t: 'mc', q: '1TB짜리 bigfile 데이터 파일 하나의 백업이 너무 오래 걸립니다. 채널은 4개인데 하나만 일합니다.', o: ['SECTION SIZE를 지정해 multisection 백업', 'Block Change Tracking 끄기', 'NOARCHIVELOG로 전환', 'FILESPERSET=1'], a: 0, why: '파일 하나는 기본적으로 채널 하나가 처리합니다. SECTION SIZE로 쪼개면 여러 채널이 나눠서 병렬 처리해요.' },
  { t: 'mc', q: '서로 엔디안이 다른 플랫폼 간에 데이터 파일을 옮길 때 필요한 것은?', o: ['아무것도 필요 없다', 'RMAN CONVERT (또는 BACKUP ... FOR TRANSPORT / RESTORE ... FROM PLATFORM)', 'SQL*Loader', 'ALTER DATABASE RESETLOGS'], a: 1, why: '바이트 순서가 다르면 데이터 파일을 변환해야 합니다. V$TRANSPORTABLE_PLATFORM의 ENDIAN_FORMAT으로 확인해요.' }
  ]});

COURSE.push({ id: 'p6', lv: 'ocp', title: '성능 진단', sub: 'DB Time · 대기 이벤트 · AWR · ASH · 베이스라인 · 메트릭',
  steps: [
  { t: 'th', h: '느리다는 말을 숫자로 바꾸기', b: `
<p>튜닝의 목표는 [[DB Time]]을 줄이는 것입니다. DB Time = DB CPU + 비유휴(Non-Idle) 대기 시간. 사용자가 기다린 시간이 어디에 쓰였는지 봅니다.</p>
<table class="ref"><thead><tr><th>대기 이벤트(예)</th><th>의미</th><th>흔한 원인</th></tr></thead><tbody>
<tr><td>db file sequential read</td><td>단일 블록 읽기(주로 인덱스)</td><td>비효율 인덱스 접근, 많은 랜덤 I/O</td></tr>
<tr><td>db file scattered read</td><td>멀티 블록 읽기(풀 스캔)</td><td>인덱스 누락, 큰 풀 스캔</td></tr>
<tr><td>log file sync</td><td>COMMIT 시 LGWR 대기</td><td>너무 잦은 커밋, 느린 리두 디스크</td></tr>
<tr><td>enq: TX - row lock contention</td><td>행 락 대기</td><td>같은 행을 동시에 수정, 커밋 안 한 세션</td></tr>
<tr><td>latch: shared pool / library cache</td><td>파싱 경합</td><td>바인드 변수 미사용(하드 파싱 폭증)</td></tr>
</tbody></table>
<h4>도구</h4>
<ul class="pts">
<li>[[AWR]] 리포트(awrrpt.sql), AWR Compare Period(좋을 때 vs 나쁠 때), Global AWR(RAC).</li>
<li>[[ADDM]] 결과(DBA_ADDM_FINDINGS), [[ASH]] 리포트(ashrpt.sql: 몇 분 단위 순간 분석).</li>
<li><b>Baseline</b>: 정상 구간 스냅샷을 보존해 비교 기준과 적응형 임계치로 사용(고정/이동 윈도우).</li>
<li><b>Metrics &amp; Alerts</b>: V$METRIC, DBA_THRESHOLDS, DBMS_SERVER_ALERT.SET_THRESHOLD.</li>
<li><b>Database Operations(DBOP)</b>: 배치 작업 단위로 묶어 Real-Time SQL Monitoring.</li>
<li><b>Real Application Testing</b>: Database Replay(실제 워크로드 캡처→재생), SQL Performance Analyzer(SQL별 변경 전후 비교).</li>
</ul>` },
  { t: 'terms', k: ['DB Time', 'AWR', 'ADDM', 'ASH'] },
  { t: 'mc', q: '[케이스] AWR Top 이벤트 1위가 <code>log file sync</code>입니다. 개발팀의 배치는 행 하나 INSERT할 때마다 COMMIT합니다. 가장 효과적인 개선은?', o: ['인덱스 추가', '여러 행을 묶어 커밋(배치 커밋)하도록 수정', 'SGA 증설', '통계 재수집'], a: 1, why: 'COMMIT마다 LGWR 쓰기를 기다립니다. 커밋 횟수를 줄이는 게 가장 큰 효과예요. 리두 로그 디스크가 느리다면 저장장치도 점검합니다.' },
  { t: 'mc', q: '[케이스] 하드 파싱이 초당 수천 건이고 library cache 래치 경합이 심합니다. 같은 모양의 SQL이 리터럴 값만 다르게 실행되고 있어요.', o: ['바인드 변수 사용으로 SQL 재사용', 'Buffer Cache 증설', 'Undo 증설', '리두 로그 크기 증가'], a: 0, why: "WHERE id = 1, WHERE id = 2 ... 가 모두 다른 SQL로 파싱됩니다. WHERE id = :id로 바꾸면 커서를 공유해요. 앱 수정이 어렵다면 CURSOR_SHARING=FORCE가 임시책." },
  { t: 'mc', q: '"지난주 화요일 오전은 빨랐는데 이번 주 화요일은 느리다." 두 구간을 비교하는 데 가장 알맞은 것은?', o: ['AWR Compare Periods 리포트', 'ASH 리포트 하나', 'alert log', 'V$SESSION'], a: 0, why: 'AWR Compare Periods(awrddrpt.sql)는 두 스냅샷 구간을 나란히 비교해 무엇이 달라졌는지 보여 줍니다. 좋은 구간을 Baseline으로 보존해 두면 더 좋아요.' },
  { t: 'mc', q: 'DB 업그레이드 전에 운영 워크로드를 그대로 캡처해 새 환경에서 재생하며 성능을 비교하는 기능은?', o: ['SQL Tuning Advisor', 'Database Replay', 'ADDM', 'Segment Advisor'], a: 1, why: 'Real Application Testing의 Database Replay입니다. SQL 단위 비교는 SQL Performance Analyzer.' }
  ]});

COURSE.push({ id: 'p7', lv: 'ocp', title: 'SQL 튜닝', sub: '파싱 · 옵티마이저 · 통계 · 실행계획 · 접근 경로 · 조인 방식 · SPM',
  steps: [
  { t: 'th', h: 'SQL이 처리되는 과정과 옵티마이저', b: `
<div class="flow"><span>Parse</span><span>Bind</span><span>Execute</span><span>Fetch</span></div>
<p><b>하드 파싱</b>: 문법·권한 확인 → [[옵티마이저]]가 실행계획 생성 (비쌈). <b>소프트 파싱</b>: Library Cache에 같은 SQL이 있으면 재사용. [[바인드 변수]]를 써야 재사용됩니다.</p>
<h4>통계와 실행계획</h4>
<pre class="code">EXEC DBMS_STATS.GATHER_TABLE_STATS('APP','ORDERS', cascade =&gt; TRUE);
EXPLAIN PLAN FOR SELECT * FROM orders WHERE cust_id = :c;
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(sql_id =&gt; 'abc123', format =&gt; 'ALLSTATS LAST'));</pre>
<table class="ref"><thead><tr><th>접근 경로</th><th>언제</th></tr></thead><tbody>
<tr><td>TABLE ACCESS FULL</td><td>많은 비율을 읽을 때, 인덱스 없을 때</td></tr>
<tr><td>INDEX UNIQUE SCAN</td><td>PK/UK 등호 조건, 최대 1행</td></tr>
<tr><td>INDEX RANGE SCAN</td><td>범위·비고유 등호 조건</td></tr>
<tr><td>INDEX FAST FULL SCAN</td><td>필요한 열이 모두 인덱스에 있을 때 인덱스를 통째로 멀티블록 읽기</td></tr>
<tr><td>INDEX SKIP SCAN</td><td>복합 인덱스 선두 열이 조건에 없고 선두 열 값 종류가 적을 때</td></tr>
</tbody></table>
<table class="ref"><thead><tr><th>조인 방식</th><th>특징</th></tr></thead><tbody>
<tr><td>Nested Loops</td><td>바깥 소량 × 안쪽 인덱스 접근. OLTP 소량 결과</td></tr>
<tr><td>Hash Join</td><td>작은 쪽으로 해시 테이블(PGA) → 큰 쪽 탐색. 등가 조인, 대량</td></tr>
<tr><td>Sort Merge</td><td>양쪽 정렬 후 병합. 비등가 조인, 이미 정렬된 입력</td></tr>
</tbody></table>
<h4>계획을 지키고 고치는 도구</h4>
<ul class="pts">
<li><b>SQL Tuning Advisor</b>: 통계, 인덱스, SQL 재작성, <b>SQL Profile</b> 권고.</li>
<li><b>SQL Access Advisor</b>: 워크로드 전체에 대해 인덱스·MV·파티션 권고.</li>
<li>[[SPM]] <b>SQL Plan Baseline</b>: 검증된 계획만 사용. 새 계획은 진화(evolve) 검증 후 채택. 업그레이드 시 계획 회귀 방지.</li>
<li><b>Adaptive Plans</b>: 실행 중 실제 행 수를 보고 조인 방식을 바꿈. <b>Adaptive Statistics</b>: 동적 샘플링, 통계 피드백.</li>
</ul>` },
  { t: 'terms', k: ['실행계획', '옵티마이저', '바인드 변수', 'SPM', '인덱스'] },
  { t: 'ex', h: '실행계획 맛보기 (SQLite 버전)', b: '<p>이 엔진은 SQLite라서 Oracle의 DBMS_XPLAN 대신 <code>EXPLAIN QUERY PLAN</code>을 씁니다. 원리는 같아요. 인덱스 생성 전 <b>SCAN</b>(풀 스캔)이 생성 후 <b>SEARCH ... USING INDEX</b>(인덱스 범위 스캔)로 바뀝니다.</p>', sql: "EXPLAIN QUERY PLAN SELECT * FROM emp WHERE ename = 'SCOTT';\nCREATE INDEX emp_ename_ix ON emp (ename);\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE ename = 'SCOTT';\nEXPLAIN QUERY PLAN SELECT * FROM emp WHERE UPPER(ename) = 'SCOTT';  -- 함수를 씌우면 다시 SCAN" },
  { t: 'sql', q: '[실습] emp의 <code>deptno</code>에 <code>emp_deptno_ix</code>라는 이름의 인덱스를 만드세요. (FK 열 인덱스는 실무 필수!)', start: '', sol: 'CREATE INDEX emp_deptno_ix ON emp (deptno);', check: "SELECT name FROM pragma_index_info('emp_deptno_ix');", hints: ['CREATE INDEX 이름 ON 테이블 (열);'], why: 'FK 열에 인덱스가 없으면 부모 행 삭제·수정 시 자식 테이블 전체에 락이 걸리거나 풀 스캔이 생깁니다.' },
  { t: 'mc', q: '[케이스] 100만 건 orders에서 <code>WHERE TRUNC(order_date) = DATE \'2026-11-01\'</code> 쿼리가 order_date 인덱스를 안 탑니다. 올바른 개선은? <span class="sub">(두 개 고르기)</span>', o: ["WHERE order_date >= DATE '2026-11-01' AND order_date < DATE '2026-11-02'로 재작성", 'TRUNC(order_date) 함수 기반 인덱스 생성', 'Buffer Cache 증설', '인덱스를 INVISIBLE로 변경'], a: [0, 1], why: '열에 함수를 씌우면 일반 인덱스를 못 씁니다. 범위 조건으로 바꾸거나 함수 기반 인덱스를 만들어요.' },
  { t: 'mc', q: '[케이스] 19c→23ai 업그레이드 후 핵심 쿼리 몇 개의 실행계획이 나빠졌습니다. 예전 좋은 계획을 계속 쓰게 하는 가장 정석적인 방법은?', o: ['SQL Plan Baseline(SPM)으로 기존 계획 고정', 'OPTIMIZER_MODE=RULE', '통계 삭제', '인덱스 재생성'], a: 0, why: '업그레이드 전에 STS로 계획을 수집해 두고 Baseline으로 로드하면 검증된 계획을 유지할 수 있습니다.' },
  { t: 'mc', q: '작은 테이블(1천 건)과 큰 테이블(1억 건)을 등가 조인해서 결과 대부분을 읽는 배치 쿼리. 보통 가장 효율적인 조인 방식은?', o: ['Nested Loops', 'Hash Join', 'Sort Merge', 'Cartesian'], a: 1, why: '작은 쪽으로 해시 테이블을 만들고 큰 쪽을 한 번 읽으며 탐색합니다. 결과가 소량이고 큰 쪽에 좋은 인덱스가 있다면 Nested Loops가 나을 수 있어요.' },
  { t: 'mc', q: '옵티마이저가 잘못된 계획을 고르는 가장 흔한 원인은?', o: ['통계가 오래되었거나 없음', 'SGA가 너무 큼', 'ARCHIVELOG 모드', '테이블스페이스가 bigfile'], a: 0, why: 'CBO는 통계로 행 수를 추정합니다. 대량 적재 후 통계를 안 모으면 추정이 크게 빗나가요.' }
  ]});

COURSE.push({ id: 'p8', lv: 'ocp', title: '인스턴스 튜닝과 In-Memory', sub: 'AMM · ASMM · PGA · 메모리 어드바이저 · In-Memory 컬럼 스토어',
  steps: [
  { t: 'th', h: '메모리를 어떻게 나눌까', b: `
<table class="ref"><thead><tr><th>방식</th><th>파라미터</th><th>설명</th></tr></thead><tbody>
<tr><td>AMM (자동 메모리)</td><td>MEMORY_TARGET</td><td>SGA+PGA 전체를 자동 분배. Linux HugePages와 함께 쓸 수 없어 대형 DB에는 비권장</td></tr>
<tr><td>ASMM (자동 공유 메모리)</td><td>SGA_TARGET + PGA_AGGREGATE_TARGET</td><td>SGA 내부(버퍼, Shared Pool 등)는 자동, PGA는 별도. 일반적인 권장 구성</td></tr>
<tr><td>수동</td><td>DB_CACHE_SIZE, SHARED_POOL_SIZE ...</td><td>세밀 조정. ASMM에서 지정하면 최소값 의미</td></tr>
</tbody></table>
<ul class="pts">
<li><b>PGA_AGGREGATE_LIMIT</b>: PGA 사용 상한(넘으면 큰 세션부터 강제 종료). PGA_AGGREGATE_TARGET은 목표치일 뿐 상한이 아님.</li>
<li>어드바이저 뷰: V$SGA_TARGET_ADVICE, V$PGA_TARGET_ADVICE, V$DB_CACHE_ADVICE, V$SHARED_POOL_ADVICE.</li>
<li>Result Cache: 쿼리/함수 결과를 Shared Pool에 캐시.</li>
</ul>
<h4>[[In-Memory]] 컬럼 스토어</h4>
<pre class="code">ALTER SYSTEM SET inmemory_size = 4G SCOPE = SPFILE;   -- 재시작 필요(이후 증가는 동적 가능)
ALTER TABLE sales INMEMORY PRIORITY HIGH MEMCOMPRESS FOR QUERY LOW;
SELECT segment_name, populate_status, bytes_not_populated FROM v$im_segments;</pre>
<p>디스크의 행 형식은 그대로 두고 SGA 안에 <b>컬럼 형식 복사본</b>을 추가로 둡니다. 집계·필터가 많은 분석 쿼리가 빨라지고, OLTP DML은 그대로 행 형식으로 처리돼요. PRIORITY NONE이면 첫 스캔 때 채워지고(on-demand), HIGH 등은 기동 후 백그라운드로 미리 채웁니다.</p>` },
  { t: 'terms', k: ['In-Memory', 'SGA', 'PGA'] },
  { t: 'sql', q: '[실습] <code>v$parameter</code>에서 메모리 관련 파라미터 <code>sga_target</code>, <code>pga_aggregate_target</code>, <code>memory_target</code>의 이름과 값을 조회하세요.', start: '', sol: "SELECT name, value FROM v$parameter WHERE name IN ('sga_target', 'pga_aggregate_target', 'memory_target');", hints: ["WHERE name IN ('sga_target', 'pga_aggregate_target', 'memory_target')"], why: 'memory_target=0, sga_target·pga_aggregate_target 설정 → AMM이 아니라 ASMM 구성이라는 걸 알 수 있어요.' },
  { t: 'mc', q: '[케이스] 큰 정렬을 하는 배치 몇 개가 PGA를 폭식해 서버가 스왑을 일으킵니다. 전체 PGA 사용에 확실한 상한을 두려면?', o: ['PGA_AGGREGATE_TARGET 낮추기', 'PGA_AGGREGATE_LIMIT 설정', 'SGA_TARGET 늘리기', 'SORT_AREA_SIZE 0'], a: 1, why: 'TARGET은 목표일 뿐 넘을 수 있습니다. LIMIT은 강제 상한이라 넘으면 PGA를 가장 많이 쓰는 호출부터 중단시켜요.' },
  { t: 'mc', q: 'In-Memory 컬럼 스토어에 대해 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['디스크의 행 형식 저장을 대체한다', 'SGA 안에 컬럼 형식 복사본을 추가로 유지한다', '분석(집계·필터) 쿼리에 특히 효과적이다', 'INMEMORY_SIZE 없이도 동작한다'], a: [1, 2], why: '디스크와 버퍼 캐시의 행 형식은 그대로이고, 컬럼 형식이 추가됩니다. INMEMORY_SIZE로 영역을 잡아야 해요.' },
  { t: 'mc', q: 'Linux 대형 DB 서버에서 HugePages를 쓰려고 합니다. 맞는 메모리 관리 방식은?', o: ['AMM (MEMORY_TARGET)', 'ASMM (SGA_TARGET + PGA_AGGREGATE_TARGET)', '둘 다 가능', '둘 다 불가'], a: 1, why: 'AMM은 /dev/shm을 써서 HugePages와 함께 쓸 수 없습니다. 대형 DB는 ASMM + HugePages가 일반적이에요.' }
  ]});

COURSE.push({ id: 'p9', lv: 'ocp', title: '설치 · 패치 · 업그레이드', sub: 'Grid Infrastructure · Oracle Restart · OPatch · RU · AutoUpgrade',
  steps: [
  { t: 'th', h: '소프트웨어 수명주기 관리', b: `
<h4>설치</h4>
<ul class="pts">
<li><b>Grid Infrastructure</b>(단일 서버용 = <b>Oracle Restart</b>): ASM + 리스너·DB·서비스 자동 재시작. 설치 순서는 <b>Grid → DB 소프트웨어 → DBCA</b>.</li>
<li>OS 준비: 그룹(oinstall, dba, asmadmin...), 커널 파라미터, preinstall RPM, ORACLE_BASE/ORACLE_HOME 구조(OFA).</li>
<li>Oracle Restart 관리: <code>srvctl add database / start / status</code>, <code>crsctl</code>.</li>
<li>DBCA silent 모드와 응답 파일로 자동화. 23ai는 Read-Only Oracle Home이 기본.</li>
</ul>
<h4>패치</h4>
<ul class="pts">
<li><b>RU</b>(Release Update): 분기별 누적 패치(보안+버그). 23ai부터는 RU 중심.</li>
<li>도구: <b>OPatch</b>(opatch apply / lsinventory), Grid는 opatchauto. 패치 후 <b>datapatch</b>로 DB 딕셔너리에 SQL 변경 반영.</li>
<li><b>Out-of-place 패치</b>: 새 Oracle Home에 패치된 소프트웨어를 설치하고 DB를 옮겨 다운타임과 롤백 위험을 줄임(Gold Image).</li>
</ul>
<h4>업그레이드</h4>
<ul class="pts">
<li>[[AutoUpgrade]](권장): <code>java -jar autoupgrade.jar -config up.cfg -mode analyze | fixups | deploy</code>. 사전 점검, 수정, 업그레이드, 사후 작업까지 자동. 실패 시 복원 지점(Guaranteed Restore Point) 사용.</li>
<li>방법 비교: AutoUpgrade(제자리), Unplug/Plug(PDB 단위), Data Pump(재구성 겸), Transportable, GoldenGate(무중단).</li>
<li>non-CDB → PDB 변환이 23ai 업그레이드의 필수 단계(23ai는 멀티테넌트만 지원).</li>
<li>업그레이드 전: 통계 수집, 백업, 계획 수집(STS → SPM). 후: 통계, 호환성(COMPATIBLE) 상향은 테스트 후(되돌릴 수 없음).</li>
</ul>` },
  { t: 'terms', k: ['AutoUpgrade', 'ASM'] },
  { t: 'order', q: 'AutoUpgrade로 19c → 23ai 업그레이드하는 큰 흐름을 맞추세요.', items: ['23ai 소프트웨어를 새 Oracle Home에 설치', '설정 파일(config) 작성: 원본/대상 홈, SID, 대상 CDB', 'autoupgrade -mode analyze (사전 점검 리포트 확인)', 'autoupgrade -mode fixups (자동 수정)', 'autoupgrade -mode deploy (업그레이드 + PDB 변환)', '사후 점검: 통계, 파라미터, 애플리케이션 테스트'], why: 'analyze로 문제를 먼저 보고 fixups로 해결한 뒤 deploy합니다. deploy 하나로 전부 실행할 수도 있어요.' },
  { t: 'mc', q: 'RU 패치를 적용한 뒤 DB 딕셔너리에 SQL 레벨 변경을 반영하는 도구는?', o: ['opatch lsinventory', 'datapatch', 'dbca', 'netca'], a: 1, why: 'OPatch는 바이너리를 바꾸고, datapatch가 각 DB(모든 PDB 포함)에 SQL 패치를 적용합니다.' },
  { t: 'mc', q: '[케이스] 패치 실패 시 롤백 시간을 최소화하고 다운타임도 줄이고 싶습니다. 가장 알맞은 방식은?', o: ['In-place 패치', 'Out-of-place 패치(새 홈에 미리 패치 → DB 이동)', '패치 생략', 'NOARCHIVELOG 전환 후 패치'], a: 1, why: '새 홈을 미리 준비해 두면 실제 다운타임은 DB를 새 홈으로 옮겨 재시작하고 datapatch하는 시간뿐이고, 문제가 있으면 옛 홈으로 돌아가면 됩니다.' },
  { t: 'mc', q: 'Oracle Restart(단일 서버 Grid Infrastructure)의 기능이 <b>아닌</b> 것은?', o: ['서버 재부팅 후 리스너·DB 자동 시작', 'ASM 제공', '여러 서버에서 하나의 DB를 동시에 여는 것', '장애난 구성 요소 자동 재시작'], a: 2, why: '여러 노드가 하나의 DB를 공유하는 것은 RAC입니다.' }
  ]});

COURSE.push({ id: 'p10', lv: 'ocp', title: '23ai 신기능', sub: 'AI Vector Search · JSON Duality · BOOLEAN · Domain · 스키마 권한 · 가용성',
  steps: [
  { t: 'th', h: '시험 20%를 차지하는 새 기능들', b: `
<h4>[[Vector Search]]</h4>
<pre class="code">CREATE TABLE docs (id NUMBER, body CLOB, emb VECTOR(768, FLOAT32));
SELECT id FROM docs
ORDER BY VECTOR_DISTANCE(emb, :query_vec, COSINE)
FETCH APPROX FIRST 5 ROWS ONLY;
CREATE VECTOR INDEX docs_hnsw ON docs (emb) ORGANIZATION INMEMORY NEIGHBOR GRAPH;  -- HNSW
-- IVF: ORGANIZATION NEIGHBOR PARTITIONS</pre>
<p>HNSW 인덱스는 SGA의 <b>Vector Pool</b>(VECTOR_MEMORY_SIZE)에 올라갑니다. 임베딩은 DB 안(ONNX 모델, VECTOR_EMBEDDING)이나 밖에서 만들 수 있어요.</p>
<h4>개발자 기능</h4>
<ul class="pts">
<li><b>JSON Relational Duality View</b>: 관계형 테이블을 JSON 문서처럼 읽고 쓰기(양방향 갱신, 낙관적 잠금 ETAG).</li>
<li><b>BOOLEAN</b> 데이터 타입, <b>SELECT 1+1;</b> (FROM DUAL 생략), <b>GROUP BY 별칭/위치</b>, <code>IF [NOT] EXISTS</code> (CREATE/DROP), 테이블 값 생성자 <code>VALUES (...), (...)</code>, 최대 4096열.</li>
<li><b>SQL Domain</b>: <code>CREATE DOMAIN email_d AS VARCHAR2(200) CONSTRAINT CHECK (...)</code> — 열의 의미·제약·표시 형식을 재사용.</li>
<li><b>Annotations</b>: 테이블·열에 메타데이터 주석.</li>
<li><b>Lock-Free Reservations</b>: 재고·잔액 같은 핫 행을 락 없이 동시 증감(RESERVABLE 열).</li>
</ul>
<h4>보안·운영</h4>
<ul class="pts">
<li><b>스키마 권한</b>(GRANT ... ON SCHEMA), <b>DB_DEVELOPER_ROLE</b>.</li>
<li><b>SQL Firewall</b>: 허용된 SQL·접속 경로만 통과(허용 목록 학습 후 적용).</li>
<li><b>Priority Transactions</b>: 우선순위 낮은 트랜잭션이 중요한 행을 오래 잡고 있으면 자동 롤백.</li>
<li><b>True Cache</b>: 읽기 전용 인메모리 캐시 인스턴스(디스크 없는 일관된 캐시).</li>
<li>기존 기능 정리: 전통 감사 폐지(Unified Auditing만), non-CDB 미지원.</li>
</ul>` },
  { t: 'terms', k: ['Vector Search'] },
  { t: 'ex', h: '23ai 문법 일부는 여기서도 됩니다', b: '<p>FROM 없는 SELECT, GROUP BY 별칭, 테이블 값 생성자는 이 엔진에서도 실행돼요. 19c 이전 Oracle에서는 모두 오류였습니다.</p>', sql: "SELECT 1 + 1 AS two, UPPER('23ai') AS ver;   -- FROM dual 생략\n\nSELECT CASE WHEN sal >= 2000 THEN 'HIGH' ELSE 'LOW' END AS band, COUNT(*)\nFROM emp\nGROUP BY band;                                  -- GROUP BY 별칭\n\nSELECT * FROM (VALUES (1, 'A'), (2, 'B')) ;     -- 테이블 값 생성자" },
  { t: 'mc', q: '[케이스] 고객 문의 문장과 의미가 비슷한 FAQ를 찾아 주는 기능을 DB 안에서 만들려 합니다. 23ai에서 쓸 기능은?', o: ['Oracle Text CONTAINS', 'AI Vector Search (VECTOR 타입 + VECTOR_DISTANCE)', 'LIKE 검색', 'Flashback Query'], a: 1, why: '문장을 임베딩 벡터로 저장하고 거리(코사인 등)가 가까운 순으로 찾는 것이 의미 기반 검색입니다.' },
  { t: 'mc', q: 'HNSW 벡터 인덱스가 저장되는 메모리 영역과 관련 파라미터는?', o: ['PGA / PGA_AGGREGATE_TARGET', 'SGA의 Vector Pool / VECTOR_MEMORY_SIZE', 'Large Pool / LARGE_POOL_SIZE', 'In-Memory Area / INMEMORY_SIZE'], a: 1, why: 'HNSW(In-Memory Neighbor Graph)는 SGA 안의 Vector Pool에 상주합니다.' },
  { t: 'mc', q: '관계형 테이블(주문, 주문상세)을 앱에는 하나의 JSON 문서로 보여 주고, JSON으로 갱신해도 테이블에 반영되게 하려면?', o: ['JSON Relational Duality View', 'Materialized View', 'External Table', 'Synonym'], a: 0, why: 'Duality View는 정규화된 테이블을 문서 형태로 읽고 쓰게 해 줍니다.' },
  { t: 'mc', q: '23ai에서 새로 가능한 SQL은? <span class="sub">(세 개 고르기)</span>', o: ['SELECT SYSDATE;', 'CREATE TABLE IF NOT EXISTS t (c NUMBER);', "CREATE TABLE t (flag BOOLEAN);", 'SELECT * FROM emp WHERE ROWNUM BETWEEN 5 AND 10;'], a: [0, 1, 2], why: 'FROM 생략, IF NOT EXISTS, BOOLEAN 타입은 23ai 신기능입니다. ROWNUM BETWEEN 5 AND 10은 예나 지금이나 0건(ROWNUM은 1부터 순서대로 붙으니까요).' },
  { t: 'mc', q: '인기 상품 재고 열을 수많은 세션이 동시에 차감하면서 행 락 대기가 심합니다. 23ai에서 도움이 되는 기능은?', o: ['Lock-Free Reservations (RESERVABLE 열)', 'SQL Domain', 'True Cache', 'Annotations'], a: 0, why: '예약 가능 열은 커밋 전에 증감을 예약 저널에 기록해 행 락 없이 동시 처리하고, 제약(재고 ≥ 0)을 지킵니다.' }
  ]});
