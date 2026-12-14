/* ===== 커리큘럼 2: OCA DBA (1Z0-182 · Oracle AI Database Administration Associate) ===== */
COURSE.push({ id: 'd1', lv: 'dba', title: 'Oracle 아키텍처', sub: '인스턴스 · SGA · PGA · 백그라운드 프로세스 · 파일 구조',
  steps: [
  { t: 'th', h: '인스턴스와 데이터베이스는 다르다', b: `
<p>Oracle 서버는 두 덩어리로 나뉩니다. 메모리와 프로세스로 된 [[인스턴스]]는 "일하는 엔진", 디스크의 파일 묶음인 <b>데이터베이스</b>는 "창고"예요. 인스턴스가 창고를 열어야(OPEN) 사용자가 데이터를 쓸 수 있습니다.</p>
<div class="arch">
  <div class="arch-box inst"><div class="arch-t">인스턴스 (Instance)</div>
    <div class="arch-row"><div class="arch-sga"><div class="arch-st">[[SGA]] · 공유 메모리</div>
      <div class="chips"><span>[[Shared Pool]]</span><span>[[Buffer Cache]]</span><span>Redo Log Buffer</span><span>Large Pool</span><span>Java Pool</span><span>In-Memory Area</span></div></div></div>
    <div class="chips proc"><span>[[DBWn]]</span><span>[[LGWR]]</span><span>[[CKPT]]</span><span>[[SMON]]</span><span>[[PMON]]</span><span>LREG</span><span>MMON</span><span>[[ARCn]]</span></div>
  </div>
  <div class="arch-box db"><div class="arch-t">데이터베이스 (파일)</div>
    <div class="chips"><span>[[데이터 파일]]</span><span>[[컨트롤 파일]]</span><span>[[온라인 리두 로그]]</span></div>
    <div class="arch-st">관련 파일: [[SPFILE]] · 패스워드 파일 · 아카이브 로그 · 경고 로그/트레이스</div>
  </div>
</div>
<ul class="pts">
<li>사용자가 접속하면 <b>서버 프로세스</b>가 하나 생기고, 그 프로세스 전용 메모리가 [[PGA]]입니다(정렬, 해시 조인, 세션 정보).</li>
<li>Large Pool은 RMAN 백업 버퍼, 공유 서버의 UGA, 병렬 처리 메시지에 씁니다.</li>
<li>LREG는 인스턴스 정보를 리스너에 자동 등록하는 프로세스(예전에는 PMON의 일).</li>
</ul>
<h4>논리 구조 vs 물리 구조</h4>
<p>논리: [[테이블스페이스]] &gt; [[세그먼트]] &gt; [[익스텐트]] &gt; [[블록]] / 물리: 테이블스페이스 = 데이터 파일 1개 이상, 블록 = OS 블록 여러 개.</p>` },
  { t: 'terms', k: ['인스턴스', 'SGA', 'PGA', 'Shared Pool', 'Buffer Cache', 'Redo', 'Undo', 'DBWn', 'LGWR', 'CKPT', 'SMON', 'PMON', 'ARCn', '컨트롤 파일', '데이터 파일', '온라인 리두 로그'] },
  { t: 'th', h: 'COMMIT 하면 무슨 일이 일어날까', b: `
<ol class="steps-list">
<li>서버 프로세스가 버퍼 캐시의 블록을 바꾸고, 변경 기록(리두)을 Redo Log Buffer에, 변경 전 값을 Undo에 남깁니다.</li>
<li>사용자가 COMMIT → [[SCN]]이 할당되고 커밋 레코드가 리두 버퍼에 들어갑니다.</li>
<li><b>LGWR</b>가 리두 버퍼를 온라인 리두 로그 파일에 씁니다.</li>
<li>기록이 끝나면 사용자에게 "커밋 완료"를 알립니다.</li>
<li>바뀐 데이터 블록은 <b>나중에</b> DBWn이 데이터 파일에 씁니다. (Fast Commit)</li>
</ol>
<div class="honey"><b>꿀팁</b> "COMMIT 시 DBWn이 데이터 파일에 쓴다"는 시험 오답 단골입니다. COMMIT을 보장하는 건 리두 로그 기록이에요. 장애가 나도 리두로 다시 적용할 수 있으니까요. LGWR는 COMMIT 외에도 리두 버퍼가 1/3 찼을 때, 3초마다, DBWn이 쓰기 전에(Write-Ahead) 기록합니다.</div>` },
  { t: 'order', q: '사용자가 UPDATE 후 COMMIT했을 때 일어나는 일을 순서대로 배치하세요.', items: ['서버 프로세스가 변경 내용을 Redo Log Buffer에 기록', '사용자가 COMMIT 실행, SCN 할당', 'LGWR가 리두 버퍼를 온라인 리두 로그 파일에 기록', '사용자에게 커밋 완료 응답', 'DBWn이 나중에 변경된 블록을 데이터 파일에 기록'], why: '커밋 완료의 기준은 리두 로그 파일 기록입니다. 데이터 파일 기록은 그 뒤 언젠가 일어나요.' },
  { t: 'order', q: '논리 저장 구조를 <b>큰 것부터</b> 순서대로 배치하세요.', items: ['데이터베이스', '테이블스페이스', '세그먼트', '익스텐트', '데이터 블록'], why: '데이터베이스 > 테이블스페이스 > 세그먼트 > 익스텐트 > 블록.' },
  { t: 'sql', q: '[실습] 흉내낸 동적 성능 뷰 <code>v$sga</code>에서 <b>SGA 전체 크기(바이트 합계)</b>를 구하세요.', start: 'SELECT * FROM v$sga;', sol: 'SELECT SUM(value) FROM v$sga;', hints: ['value 열을 모두 더하면 됩니다.', 'SELECT SUM(value) FROM v$sga;'], why: '실제로는 SQL*Plus의 SHOW SGA 명령으로도 볼 수 있어요.' },
  { t: 'mc', q: '데이터 파일과 온라인 리두 로그 파일의 <b>위치 정보</b>를 기록하고 있는 파일은?', o: ['SPFILE', '컨트롤 파일', '패스워드 파일', '경고 로그'], a: 1, why: '컨트롤 파일은 DB 구조(파일 위치, DB 이름, 체크포인트 SCN, RMAN 메타데이터)를 담습니다. 그래서 MOUNT 단계에서 읽어요.' },
  { t: 'mc', q: '파싱된 SQL 문과 실행계획이 캐시되는 곳은?', o: ['Database Buffer Cache', 'PGA', 'Shared Pool의 Library Cache', 'Large Pool'], a: 2, why: 'Library Cache(Shared Pool)에 SQL 텍스트, 파싱 트리, 실행계획이 보관되어 같은 SQL은 소프트 파싱으로 재사용됩니다.' },
  { t: 'mc', q: 'LGWR가 리두 로그 버퍼를 디스크에 쓰는 시점은? <span class="sub">(세 개 고르기)</span>', o: ['사용자가 COMMIT할 때', '리두 버퍼가 1/3 찼을 때', 'SELECT 문이 실행될 때', 'DBWn이 변경된 블록을 쓰기 전에', '체크포인트가 끝난 뒤에만'], a: [0, 1, 3], why: 'COMMIT, 1/3 사용, 3초마다, DBWn 쓰기 전(Write-Ahead Logging) 시점에 씁니다.' },
  { t: 'mc', q: '비정상 종료 후 재시작할 때 인스턴스 복구를 수행하는 프로세스는?', o: ['PMON', 'SMON', 'CKPT', 'ARCn'], a: 1, why: 'SMON이 인스턴스 복구(롤 포워드 + 롤백)를 수행합니다. PMON은 비정상 종료된 사용자 프로세스를 정리해요.' }
  ]});

COURSE.push({ id: 'd2', lv: 'dba', title: '도구와 인스턴스 관리', sub: 'STARTUP · SHUTDOWN · SPFILE · ALTER SYSTEM · 경고 로그',
  steps: [
  { t: 'th', h: 'DBA의 도구 상자', b: `
<table class="ref"><thead><tr><th>도구</th><th>용도</th></tr></thead><tbody>
<tr><td>SQL*Plus / SQLcl</td><td>명령줄 SQL 클라이언트. SQLcl은 자바 기반의 현대판(자동완성, Liquibase 내장)</td></tr>
<tr><td>SQL Developer</td><td>GUI 개발·관리 도구</td></tr>
<tr><td>DBCA</td><td>DB 생성·삭제·템플릿 관리 (GUI/silent)</td></tr>
<tr><td>NETCA / NetMgr</td><td>리스너, 네이밍 설정</td></tr>
<tr><td>OUI / runInstaller</td><td>소프트웨어 설치</td></tr>
<tr><td>EM Express / OEM Cloud Control</td><td>웹 기반 모니터링·관리</td></tr>
<tr><td>ADRCI</td><td>경고 로그·트레이스·인시던트 조회 (ADR 명령줄)</td></tr>
</tbody></table>
<h4>시작 단계: STARTUP</h4>
<div class="flow"><span>SHUTDOWN</span><span>NOMOUNT</span><span>MOUNT</span><span>OPEN</span></div>
<ul class="pts">
<li><b>NOMOUNT</b>: 파라미터 파일 읽기 → SGA 할당, 백그라운드 프로세스 시작. (DB 생성, 컨트롤 파일 재생성 시)</li>
<li><b>MOUNT</b>: 컨트롤 파일 읽기. (데이터 파일 이름 변경, ARCHIVELOG 모드 변경, 전체 DB 복구 시)</li>
<li><b>OPEN</b>: 데이터 파일과 온라인 리두 로그 열기. 사용자 접속 가능.</li>
<li>파라미터 파일 탐색 순서: <code>spfile&lt;SID&gt;.ora → spfile.ora → init&lt;SID&gt;.ora</code> ($ORACLE_HOME/dbs)</li>
</ul>
<h4>종료: SHUTDOWN</h4>
<table class="ref"><thead><tr><th>모드</th><th>새 접속</th><th>기존 세션</th><th>트랜잭션</th><th>다음 시작 시 복구</th></tr></thead><tbody>
<tr><td>NORMAL</td><td>차단</td><td>끊길 때까지 대기</td><td>대기</td><td>불필요</td></tr>
<tr><td>TRANSACTIONAL</td><td>차단</td><td>트랜잭션 끝나면 끊음</td><td>대기</td><td>불필요</td></tr>
<tr><td>IMMEDIATE</td><td>차단</td><td>즉시 끊음</td><td>롤백</td><td>불필요</td></tr>
<tr><td>ABORT</td><td>차단</td><td>즉시 끊음</td><td>롤백 안 함</td><td><b>인스턴스 복구 필요</b></td></tr>
</tbody></table>
<h4>파라미터 바꾸기</h4>
<pre class="code">ALTER SYSTEM SET undo_retention = 1800 SCOPE = BOTH;   -- 지금 + SPFILE
ALTER SYSTEM SET processes = 1000 SCOPE = SPFILE;      -- 정적 파라미터: 재시작 후 적용
ALTER SESSION SET nls_date_format = 'YYYY-MM-DD';      -- 내 세션만
CREATE PFILE = '/tmp/init.ora' FROM SPFILE;             -- 백업용 텍스트 파일</pre>
<div class="honey"><b>꿀팁</b> 경고 로그(alert_SID.log)는 DBA의 일기장입니다. 위치는 <code>$ORACLE_BASE/diag/rdbms/&lt;db&gt;/&lt;sid&gt;/trace</code> (DIAGNOSTIC_DEST 아래 ADR). 장애가 나면 무조건 여기부터 봅니다.</div>` },
  { t: 'terms', k: ['SPFILE'] },
  { t: 'order', q: 'DB를 완전히 내린 상태에서 STARTUP 명령이 거치는 단계를 순서대로 배치하세요.', items: ['파라미터 파일(SPFILE)을 읽는다', 'SGA를 할당하고 백그라운드 프로세스를 띄운다 (NOMOUNT)', '컨트롤 파일을 연다 (MOUNT)', '데이터 파일과 리두 로그 파일을 연다 (OPEN)'], why: '파라미터 → 메모리·프로세스 → 컨트롤 파일 → 데이터 파일·리두.' },
  { t: 'sql', q: '[실습] <code>v$parameter</code>에서 <b>정적 파라미터</b>(ALTER SYSTEM으로 즉시 바꿀 수 없는 것, <code>issys_modifiable = \'FALSE\'</code>)의 이름을 조회하세요.', start: 'SELECT * FROM v$parameter;', sol: "SELECT name FROM v$parameter WHERE issys_modifiable = 'FALSE';", hints: ["WHERE issys_modifiable = 'FALSE'"], why: '이런 파라미터는 SCOPE=SPFILE로 바꾸고 재시작해야 적용됩니다.' },
  { t: 'fill', q: '정적 파라미터 <code>processes</code>를 1000으로 바꾸려 합니다. 재시작 후 적용되도록 하는 명령을 쓰세요.', ans: ['^alter\\s+system\\s+set\\s+processes\\s*=\\s*1000\\s+scope\\s*=\\s*spfile;?$'], placeholder: 'ALTER SYSTEM SET ...', hint: 'SCOPE에는 MEMORY, SPFILE, BOTH가 있어요.', why: 'ALTER SYSTEM SET processes = 1000 SCOPE = SPFILE; — 정적 파라미터에 SCOPE=MEMORY나 BOTH를 쓰면 ORA-02095 오류.' },
  { t: 'mc', q: '[케이스] 데이터 파일을 다른 디스크로 옮긴 뒤 컨트롤 파일의 경로를 바꿔야 합니다(오프라인 방식). DB는 어느 상태여야 할까요?', o: ['NOMOUNT', 'MOUNT', 'OPEN', 'SHUTDOWN'], a: 1, why: 'ALTER DATABASE RENAME FILE은 컨트롤 파일이 열려 있고 데이터 파일은 닫힌 MOUNT 상태에서 합니다. (12c+는 OPEN 상태에서 ALTER DATABASE MOVE DATAFILE로 온라인 이동도 가능)' },
  { t: 'mc', q: '[케이스] 금요일 밤 점검. 진행 중인 트랜잭션은 끝까지 기다려 주되, 새 트랜잭션은 막고 빨리 내리고 싶습니다.', o: ['SHUTDOWN NORMAL', 'SHUTDOWN TRANSACTIONAL', 'SHUTDOWN IMMEDIATE', 'SHUTDOWN ABORT'], a: 1, why: 'TRANSACTIONAL은 진행 중인 트랜잭션이 끝나면 세션을 끊습니다. NORMAL은 모든 세션이 스스로 나갈 때까지 기다려서 오래 걸릴 수 있어요.' },
  { t: 'mc', q: '다음 시작 시 인스턴스 복구가 필요한 종료 방식은?', o: ['NORMAL', 'TRANSACTIONAL', 'IMMEDIATE', 'ABORT'], a: 3, why: 'ABORT만 체크포인트 없이 즉시 내려서 일관성 없는 상태로 남고, 다음 STARTUP 때 SMON이 인스턴스 복구를 합니다.' },
  { t: 'mc', q: 'SPFILE로 기동된 인스턴스에서 <code>ALTER SYSTEM SET open_cursors = 500;</code> (SCOPE 생략)의 효과는?', o: ['메모리에만 적용', 'SPFILE에만 적용', '메모리와 SPFILE 모두 적용', '오류'], a: 2, why: 'SPFILE로 시작했다면 SCOPE 기본값은 BOTH입니다. PFILE로 시작했다면 MEMORY.' }
  ]});

COURSE.push({ id: 'd3', lv: 'dba', title: 'Oracle Net 서비스', sub: '리스너 · tnsnames.ora · Easy Connect · 전용/공유 서버',
  steps: [
  { t: 'th', h: '클라이언트가 DB에 닿기까지', b: `
<div class="flow"><span>클라이언트</span><span>리스너 :1521</span><span>서버 프로세스 생성</span><span>인스턴스</span></div>
<ul class="pts">
<li>[[리스너]]는 접속 요청을 받아 서버 프로세스에 넘기고 빠집니다. 연결된 뒤에는 리스너가 죽어도 기존 세션은 유지돼요.</li>
<li><b>동적 등록</b>: LREG가 서비스 정보를 리스너에 자동 등록. <b>정적 등록</b>: listener.ora의 SID_LIST에 직접 기재(DB가 내려가 있어도 원격 STARTUP 하려면 필요).</li>
<li><code>lsnrctl start | stop | status | services | reload</code></li>
</ul>
<h4>이름 해석(Naming) 방법</h4>
<table class="ref"><thead><tr><th>방법</th><th>예</th></tr></thead><tbody>
<tr><td>Easy Connect</td><td><code>sqlplus hr/pw@dbhost01:1521/salespdb</code> (host[:port][/service])</td></tr>
<tr><td>Local Naming</td><td>tnsnames.ora의 별칭: <code>sqlplus hr@SALES</code></td></tr>
<tr><td>Directory Naming</td><td>LDAP 중앙 관리</td></tr>
</tbody></table>
<p>어떤 방법을 쓸지는 sqlnet.ora의 <code>NAMES.DIRECTORY_PATH</code>로 정합니다.</p>
<h4>전용 서버 vs 공유 서버</h4>
<p><b>Dedicated</b>: 세션 1개 = 서버 프로세스 1개(기본). <b>Shared</b>: 디스패처가 요청을 큐에 넣고 소수의 공유 서버 프로세스가 처리. 세션 정보(UGA)는 SGA(Large Pool)로 이동. 접속자가 아주 많고 짧은 요청일 때 유리합니다.</p>
<div class="honey"><b>오류 코드로 원인 찾기</b><br>ORA-12541 TNS:no listener → 리스너가 안 떠 있거나 포트·호스트가 틀림<br>ORA-12514 listener does not currently know of service → 서비스 이름 오타, DB/PDB가 안 열림, 등록 전<br>ORA-12154 could not resolve the connect identifier → tnsnames.ora 별칭을 못 찾음</div>` },
  { t: 'terms', k: ['리스너'] },
  { t: 'fill', q: 'Easy Connect로 호스트 <code>dbhost01</code>, 포트 <code>1521</code>, 서비스 <code>salespdb</code>에 사용자 <code>hr</code>로 접속하는 SQL*Plus 명령을 쓰세요. (비밀번호는 생략)', ans: ['^sqlplus\\s+hr@(//)?dbhost01:1521/salespdb$'], placeholder: 'sqlplus ...', hint: 'sqlplus 사용자@호스트:포트/서비스', why: 'sqlplus hr@dbhost01:1521/salespdb — 포트가 1521이면 생략할 수도 있어요.' },
  { t: 'mc', q: '[케이스] 앱 서버에서 "ORA-12514: TNS:listener does not currently know of service requested" 오류. 가장 먼저 확인할 것은? <span class="sub">(두 개 고르기)</span>', o: ['lsnrctl services로 서비스가 등록됐는지', '대상 PDB가 OPEN 상태인지', '테이블스페이스 여유 공간', 'UNDO_RETENTION 값'], a: [0, 1], why: '리스너는 떠 있지만 요청한 서비스를 모르는 상태입니다. 서비스 이름 오타, PDB 미오픈, 동적 등록 전인지 확인해요.' },
  { t: 'mc', q: '리스너를 재시작했습니다. 이미 접속해 있던 세션은?', o: ['모두 끊긴다', '영향 없다', '트랜잭션이 롤백된다', '재접속을 요구받는다'], a: 1, why: '리스너는 연결을 중개만 합니다. 연결이 맺어진 뒤에는 클라이언트와 서버 프로세스가 직접 통신해요.' },
  { t: 'mc', q: '공유 서버 구성에서 UGA(사용자 세션 메모리)가 위치하는 곳은?', o: ['PGA', 'SGA의 Large Pool (설정 시)', '클라이언트 메모리', 'Undo 테이블스페이스'], a: 1, why: '공유 서버는 여러 세션이 서버 프로세스를 나눠 쓰므로 세션 정보를 SGA에 둡니다. Large Pool이 설정되어 있으면 Large Pool에 저장돼요.' }
  ]});

COURSE.push({ id: 'd4', lv: 'dba', title: '사용자 · 롤 · 권한 · 프로파일', sub: 'CREATE USER · QUOTA · SYSDBA · 프로파일 · 23ai 스키마 권한',
  steps: [
  { t: 'th', h: '계정을 안전하게 만들고 관리하기', b: `
<pre class="code">CREATE USER app_owner IDENTIFIED BY "S3cure#Pw"
  DEFAULT TABLESPACE app_data
  TEMPORARY TABLESPACE temp
  QUOTA 2G ON app_data
  PROFILE app_profile
  PASSWORD EXPIRE;                -- 첫 로그인 시 비밀번호 변경 강제

CREATE USER app_schema NO AUTHENTICATION;   -- 스키마 전용 계정(로그인 불가)
ALTER USER app_user ACCOUNT UNLOCK;
GRANT DB_DEVELOPER_ROLE TO app_owner;        -- 23ai 개발자용 롤
GRANT SELECT ANY TABLE ON SCHEMA hr TO report_ro;  -- 23ai 스키마 권한</pre>
<ul class="pts">
<li><b>QUOTA</b>: 테이블스페이스에 쓸 수 있는 공간. 없으면 테이블은 만들어도 데이터를 못 넣습니다(ORA-01950).</li>
<li><b>관리 권한</b>: SYSDBA(전부), SYSOPER(시작·종료·백업, 데이터 조회 불가), SYSBACKUP, SYSDG, SYSKM, SYSRAC. 패스워드 파일이나 OS 인증으로 확인합니다.</li>
<li><b>프로파일</b>: <code>FAILED_LOGIN_ATTEMPTS</code>, <code>PASSWORD_LOCK_TIME</code>, <code>PASSWORD_LIFE_TIME</code>, <code>PASSWORD_REUSE_MAX</code>, <code>PASSWORD_VERIFY_FUNCTION</code>. 자원 제한(CPU_PER_SESSION 등)은 <code>RESOURCE_LIMIT=TRUE</code>여야 동작.</li>
<li><b>최소 권한 원칙</b>: 앱 접속 계정과 객체 소유 계정을 분리하고, 필요한 객체 권한만 줍니다. ANY 권한과 DBA 롤은 최소화.</li>
</ul>
<div class="warn"><b>시험 함정</b> 미리 정의된 RESOURCE 롤에는 예전에 UNLIMITED TABLESPACE가 딸려 왔지만 12c부터는 아닙니다. 그리고 CONNECT 롤에는 이제 CREATE SESSION(과 SET CONTAINER)만 있어요.</div>` },
  { t: 'sql', q: '[실습] <code>dba_users</code>에서 계정 상태가 <b>OPEN이 아닌</b> 사용자의 이름과 상태를 조회하세요.', start: 'SELECT * FROM dba_users;', sol: "SELECT username, account_status FROM dba_users WHERE account_status <> 'OPEN';", hints: ["WHERE account_status <> 'OPEN'"] },
  { t: 'sql', q: '[실습] <b>DBA 롤</b>을 받은 사용자(grantee)를 <code>dba_role_privs</code>에서 조회하세요.', start: '', sol: "SELECT grantee FROM dba_role_privs WHERE granted_role = 'DBA';", hints: ["WHERE granted_role = 'DBA'"], why: '감사 때 가장 먼저 보는 쿼리입니다. DBA 롤을 가진 계정은 적을수록 좋아요.' },
  { t: 'fill', q: '[케이스] APP_USER가 비밀번호를 여러 번 틀려서 잠겼습니다(LOCKED(TIMED)). 즉시 잠금을 푸는 명령을 쓰세요.', ans: ['^alter\\s+user\\s+app_user\\s+account\\s+unlock;?$'], placeholder: 'ALTER USER ...', hint: 'ALTER USER 사용자 ACCOUNT ...', why: 'ALTER USER app_user ACCOUNT UNLOCK; — 반복된다면 앱 설정의 비밀번호부터 확인하세요. 프로파일의 FAILED_LOGIN_ATTEMPTS 때문에 다시 잠깁니다.' },
  { t: 'mc', q: '[케이스] 새 사용자가 CREATE TABLE은 성공했는데 INSERT에서 "ORA-01950: no privileges on tablespace USERS"가 납니다. 해결책은?', o: ['GRANT INSERT ANY TABLE', 'ALTER USER ... QUOTA 100M ON users', 'GRANT RESOURCE', 'ALTER TABLESPACE users ONLINE'], a: 1, why: '지연 세그먼트 생성 때문에 테이블 생성은 공간 없이 성공하지만 첫 INSERT에서 세그먼트를 만들 때 쿼터가 필요합니다.' },
  { t: 'mc', q: 'SYSOPER 권한으로 할 수 <b>없는</b> 작업은?', o: ['STARTUP / SHUTDOWN', 'ALTER DATABASE ARCHIVELOG', '사용자 테이블 데이터 조회', 'ALTER DATABASE OPEN'], a: 2, why: 'SYSOPER는 운영(시작·종료·백업·복구·아카이브 모드) 권한만 있고 사용자 데이터는 볼 수 없습니다. 접속하면 PUBLIC 스키마로 연결돼요.' },
  { t: 'mc', q: '프로파일의 자원 제한(SESSIONS_PER_USER, CPU_PER_CALL 등)이 실제로 동작하려면?', o: ['아무것도 필요 없다', 'RESOURCE_LIMIT 파라미터가 TRUE', 'AUDIT_TRAIL=DB', '사용자를 재생성'], a: 1, why: '비밀번호 관련 항목은 항상 적용되지만, 커널 자원 제한은 RESOURCE_LIMIT=TRUE(기본 TRUE, 버전에 따라 확인 필요)일 때 적용됩니다.' },
  { t: 'mc', q: '23ai의 스키마 권한(GRANT ... ON SCHEMA)의 장점은?', o: ['테이블마다 권한을 줄 필요 없이, 나중에 생기는 테이블까지 포함해 한 스키마 전체에 권한을 준다', '모든 스키마의 모든 테이블에 권한을 준다', '권한을 자동으로 회수한다', 'SYSDBA를 대체한다'], a: 0, why: 'SELECT ANY TABLE ON SCHEMA hr는 hr 스키마에만 적용되고 새로 만든 테이블도 포함됩니다. 전역 ANY 권한보다 훨씬 안전해요.' }
  ]});

COURSE.push({ id: 'd5', lv: 'dba', title: '테이블스페이스와 데이터 파일', sub: 'Bigfile · OMF · AUTOEXTEND · 공간 부족 대응',
  steps: [
  { t: 'th', h: '공간을 나누고 늘리는 법', b: `
<table class="ref"><thead><tr><th>기본 테이블스페이스</th><th>용도</th></tr></thead><tbody>
<tr><td>SYSTEM</td><td>데이터 딕셔너리. 항상 온라인이어야 함</td></tr>
<tr><td>SYSAUX</td><td>AWR, 옵티마이저 통계 등 보조 정보</td></tr>
<tr><td>UNDO</td><td>Undo 데이터</td></tr>
<tr><td>TEMP</td><td>정렬·해시 임시 공간 (임시 파일 tempfile)</td></tr>
<tr><td>USERS</td><td>사용자 기본 테이블스페이스</td></tr>
</tbody></table>
<pre class="code">CREATE TABLESPACE app_data
  DATAFILE '/u02/oradata/ORCLCDB/app_data01.dbf' SIZE 1G
  AUTOEXTEND ON NEXT 256M MAXSIZE 32G;       -- 로컬 관리 + ASSM이 기본

CREATE BIGFILE TABLESPACE big_ts DATAFILE SIZE 10G;  -- OMF: DB_CREATE_FILE_DEST 설정 시 경로 생략

ALTER TABLESPACE users ADD DATAFILE '/u02/oradata/ORCLCDB/users03.dbf' SIZE 500M;
ALTER DATABASE DATAFILE '/u02/oradata/ORCLCDB/users02.dbf' RESIZE 200M;
ALTER DATABASE DATAFILE '/u02/oradata/ORCLCDB/users02.dbf' AUTOEXTEND ON;
ALTER TABLESPACE archive_2024 READ ONLY;
DROP TABLESPACE old_ts INCLUDING CONTENTS AND DATAFILES;</pre>
<ul class="pts">
<li><b>Smallfile</b>(기본): 파일 여러 개(최대 1022). <b>Bigfile</b>: 파일 1개, 아주 큼(8K 블록이면 최대 32TB).</li>
<li><b>OMF</b>: 파일 이름·위치를 Oracle이 자동으로 정하고, DROP 시 파일도 자동 삭제.</li>
<li>READ ONLY 테이블스페이스는 한 번만 백업하면 되고, 테이블 DROP은 가능합니다(딕셔너리만 바뀌니까).</li>
<li>서버 생성 경고: 테이블스페이스 사용률 경고 85%, 위험 97%(기본 임계치).</li>
</ul>` },
  { t: 'terms', k: ['테이블스페이스', '데이터 파일'] },
  { t: 'sql', q: '[실습] <code>dba_data_files</code>로 <b>테이블스페이스별 총 크기(MB)</b>를 구하세요. 열: tablespace_name, mb', start: '', sol: 'SELECT tablespace_name, SUM(bytes) / 1024 / 1024 AS mb FROM dba_data_files GROUP BY tablespace_name;', hints: ['GROUP BY tablespace_name', 'SUM(bytes) / 1024 / 1024'] },
  { t: 'sql', q: '[실습] 자동 확장이 <b>꺼져 있는</b> 데이터 파일의 경로와 소속 테이블스페이스를 조회하세요.', start: '', sol: "SELECT file_name, tablespace_name FROM dba_data_files WHERE autoextensible = 'NO';", hints: ["WHERE autoextensible = 'NO'"], why: 'USERS의 users02.dbf는 자동 확장이 꺼져 있고 50MB뿐입니다. 이런 파일이 공간 부족 장애의 주범이에요.' },
  { t: 'fill', q: '[케이스] 새벽 배치가 "ORA-01653: unable to extend table APP.ORDERS by 128 in tablespace USERS"로 실패. USERS에 500MB짜리 데이터 파일 <code>/u02/oradata/ORCLCDB/users03.dbf</code>를 추가하는 명령을 쓰세요.', ans: ["^alter\\s+tablespace\\s+users\\s+add\\s+datafile\\s+'/u02/oradata/orclcdb/users03\\.dbf'\\s+size\\s+500m(\\s+autoextend\\s+on.*)?;?$"], placeholder: 'ALTER TABLESPACE ...', hint: "ALTER TABLESPACE 이름 ADD DATAFILE '경로' SIZE 크기", why: "다른 해결책: 기존 파일 RESIZE, AUTOEXTEND ON. 근본적으로는 사용률 경고 임계치를 설정해서 미리 알림을 받아야 합니다." },
  { t: 'mc', q: '항상 온라인이어야 하며 OFFLINE으로 바꿀 수 없는 테이블스페이스는? <span class="sub">(두 개 고르기)</span>', o: ['SYSTEM', 'USERS', '현재 사용 중인 기본 UNDO 테이블스페이스', 'SYSAUX'], a: [0, 2], why: 'SYSTEM과 활성 UNDO, 기본 TEMP는 오프라인으로 만들 수 없습니다. SYSAUX는 오프라인 가능(일부 기능만 영향).' },
  { t: 'mc', q: 'READ ONLY 테이블스페이스의 테이블에 대해 가능한 작업은?', o: ['INSERT', 'UPDATE', 'DROP TABLE', 'TRUNCATE'], a: 2, why: 'DROP은 데이터 딕셔너리(SYSTEM)만 바꾸므로 가능합니다. 데이터 블록을 바꾸는 DML·TRUNCATE는 불가.' },
  { t: 'mc', q: 'Bigfile 테이블스페이스에 대해 옳은 것은?', o: ['데이터 파일을 여러 개 가질 수 있다', '데이터 파일이 정확히 하나다', 'TEMP로는 만들 수 없다', '로컬 관리를 쓸 수 없다'], a: 1, why: 'Bigfile은 파일 하나짜리입니다. 공간을 늘리려면 파일을 RESIZE/AUTOEXTEND 하고, ALTER TABLESPACE 단위로 크기를 바꿀 수도 있어요.' }
  ]});

COURSE.push({ id: 'd6', lv: 'dba', title: '스토리지 관리', sub: '블록 구조 · PCTFREE · 로우 마이그레이션 · SHRINK · 압축',
  steps: [
  { t: 'th', h: '블록 안에서 일어나는 일', b: `
<p>데이터 [[블록]]은 헤더, 여유 공간, 행 데이터로 나뉩니다. <b>PCTFREE</b>(기본 10%)는 나중에 UPDATE로 행이 커질 때를 대비해 비워 두는 비율이에요.</p>
<table class="ref"><thead><tr><th>현상</th><th>원인</th><th>대응</th></tr></thead><tbody>
<tr><td>로우 마이그레이션</td><td>UPDATE로 커진 행이 블록에 안 맞아 통째로 다른 블록으로 이사(원래 자리엔 주소만)</td><td>PCTFREE 늘리기, 테이블 재구성(MOVE)</td></tr>
<tr><td>로우 체이닝</td><td>행 하나가 블록보다 커서 여러 블록에 걸침</td><td>더 큰 블록 크기, 설계 재검토</td></tr>
</tbody></table>
<ul class="pts">
<li><b>지연 세그먼트 생성</b>(DEFERRED_SEGMENT_CREATION=TRUE): 테이블을 만들어도 첫 행이 들어올 때 세그먼트가 생깁니다.</li>
<li><b>HWM</b>(High Water Mark): 한 번이라도 쓰인 최고 지점. DELETE해도 내려가지 않아서 풀 스캔은 여전히 그만큼 읽습니다.</li>
<li><b>SHRINK</b>: <code>ALTER TABLE t ENABLE ROW MOVEMENT; ALTER TABLE t SHRINK SPACE [COMPACT] [CASCADE];</code> — ASSM 테이블스페이스에서만, 온라인 가능. COMPACT는 HWM은 그대로 두고 정리만.</li>
<li><b>Segment Advisor</b>가 회수 가능한 공간을 알려 줍니다(자동 유지보수 작업).</li>
<li><b>압축</b>: Basic(직접 경로 적재 시), Advanced Row(<code>ROW STORE COMPRESS ADVANCED</code>, 일반 DML에도), HCC(Exadata 등).</li>
<li><b>Resumable Space Allocation</b>: 공간 부족 시 문장을 실패시키지 않고 일정 시간 일시 정지 → 그 사이에 DBA가 공간 추가.</li>
</ul>` },
  { t: 'terms', k: ['세그먼트', '익스텐트', '블록'] },
  { t: 'sql', q: '[실습] <code>dba_segments</code>에서 <b>가장 큰 세그먼트 3개</b>의 owner, segment_name, bytes를 큰 순으로 조회하세요.', start: '', sol: 'SELECT owner, segment_name, bytes FROM dba_segments ORDER BY bytes DESC FETCH FIRST 3 ROWS ONLY;', ord: true, hints: ['ORDER BY bytes DESC', 'FETCH FIRST 3 ROWS ONLY'] },
  { t: 'order', q: '[케이스] 대량 DELETE 후 AUDIT_LOG 테이블의 HWM을 낮춰 공간을 반환하려 합니다. 온라인 축소 순서를 맞추세요.', items: ['테이블스페이스가 ASSM인지 확인', 'ALTER TABLE audit_log ENABLE ROW MOVEMENT', 'ALTER TABLE audit_log SHRINK SPACE COMPACT (업무 시간: 행 정리만)', 'ALTER TABLE audit_log SHRINK SPACE (한가한 시간: HWM 조정, 짧은 락)'], why: 'SHRINK는 행 이동이 필요하니 ROW MOVEMENT를 먼저 켭니다. COMPACT로 나눠 실행하면 업무 영향을 줄일 수 있어요.' },
  { t: 'mc', q: '행이 UPDATE로 커져서 원래 블록에 들어가지 못하고 다른 블록으로 옮겨진 현상은?', o: ['로우 체이닝', '로우 마이그레이션', '블록 경합', '세그먼트 축소'], a: 1, why: '마이그레이션은 행 전체가 이사하고 원래 위치에 포인터만 남습니다. 인덱스로 찾아올 때 I/O가 한 번 더 생겨요.' },
  { t: 'mc', q: '대량 DELETE 후에도 풀 테이블 스캔이 여전히 느린 이유는?', o: ['통계가 없어서', 'HWM이 그대로라 빈 블록까지 읽어서', 'Undo가 부족해서', '인덱스가 깨져서'], a: 1, why: 'DELETE는 HWM을 낮추지 않습니다. SHRINK SPACE, MOVE, TRUNCATE로 낮출 수 있어요.' },
  { t: 'mc', q: 'SHRINK SPACE를 쓸 수 <b>없는</b> 경우는?', o: ['ASSM 테이블스페이스의 힙 테이블', 'ROW MOVEMENT를 켠 테이블', '수동 세그먼트 공간 관리(MSSM) 테이블스페이스의 테이블', '인덱스가 있는 테이블'], a: 2, why: 'SHRINK는 ASSM(자동 세그먼트 공간 관리)에서만 지원합니다.' }
  ]});

COURSE.push({ id: 'd7', lv: 'dba', title: 'Undo 관리', sub: 'UNDO_RETENTION · GUARANTEE · ORA-01555 · 임시 Undo',
  steps: [
  { t: 'th', h: 'Undo가 하는 네 가지 일', b: `
<ol class="steps-list"><li><b>롤백</b>: ROLLBACK 시 변경 전 값으로 되돌림</li><li><b>읽기 일관성</b>: 다른 세션이 커밋 전 값을 볼 수 있게</li><li><b>트랜잭션 복구</b>: 인스턴스 복구 때 미커밋 트랜잭션 롤백</li><li><b>Flashback</b>: Flashback Query/Table/Version Query</li></ol>
<table class="ref"><thead><tr><th></th><th>[[Undo]]</th><th>[[Redo]]</th></tr></thead><tbody>
<tr><td>기록 내용</td><td>변경 <b>전</b> 값</td><td>변경 내역(어떻게 바꿨는지)</td></tr>
<tr><td>용도</td><td>되돌리기, 읽기 일관성</td><td>다시 적용(복구)</td></tr>
<tr><td>저장</td><td>UNDO 테이블스페이스</td><td>리두 로그 파일</td></tr>
</tbody></table>
<ul class="pts">
<li><b>UNDO_RETENTION</b>(초, 기본 900): 커밋 후에도 최소 이 시간만큼 Undo를 남기려 노력. 공간이 부족하면 덮어쓸 수 있음.</li>
<li><b>RETENTION GUARANTEE</b>: 보존 시간을 반드시 지킴. 대신 공간이 모자라면 새 DML이 실패할 수 있음.</li>
<li><b>ORA-01555 snapshot too old</b>: 긴 쿼리가 읽어야 할 과거 Undo가 이미 덮어써짐 → 보존 시간·공간 늘리기, 쿼리 단축.</li>
<li><b>ORA-30036 unable to extend segment in undo tablespace</b>: 진행 중 트랜잭션용 Undo 공간 자체가 부족.</li>
<li><b>임시 Undo</b>(TEMP_UNDO_ENABLED): 글로벌 임시 테이블의 Undo를 TEMP에 저장해 리두와 UNDO 사용을 줄임.</li>
<li>고정 크기 UNDO 테이블스페이스는 보존 시간을 자동 튜닝, Undo Advisor로 필요한 크기를 계산.</li>
</ul>` },
  { t: 'sql', q: '[실습] <code>v$parameter</code>에서 Undo 관련 파라미터(이름에 <code>undo</code>가 들어간 것)의 이름과 값을 조회하세요.', start: '', sol: "SELECT name, value FROM v$parameter WHERE name LIKE '%undo%';", hints: ["WHERE name LIKE '%undo%'"] },
  { t: 'mc', q: '[케이스] 2시간짜리 월말 리포트가 1시간 50분쯤 "ORA-01555: snapshot too old"로 실패합니다. 가장 알맞은 대응은? <span class="sub">(두 개 고르기)</span>', o: ['UNDO_RETENTION을 쿼리 시간 이상(예: 7200 이상)으로 늘린다', 'UNDO 테이블스페이스 크기를 늘리거나 자동 확장한다', '리두 로그 파일 크기를 늘린다', 'TEMP 테이블스페이스를 늘린다'], a: [0, 1], why: '긴 쿼리가 필요로 하는 과거 Undo가 덮어써진 것입니다. 보존 시간과 공간을 함께 늘려야 해요. 꼭 지켜야 한다면 RETENTION GUARANTEE도 고려합니다.' },
  { t: 'mc', q: 'UNDO 테이블스페이스에 RETENTION GUARANTEE를 설정했을 때의 위험은?', o: ['읽기 일관성이 깨진다', '공간이 부족하면 DML이 실패할 수 있다', 'Flashback Query를 못 쓴다', '리두가 생성되지 않는다'], a: 1, why: '만료 안 된 Undo를 절대 덮어쓰지 않으므로, 공간이 모자라면 새 트랜잭션이 Undo를 확보하지 못해 실패합니다.' },
  { t: 'mc', q: 'Undo 데이터가 <b>쓰이지 않는</b> 것은?', o: ['ROLLBACK', '읽기 일관성', 'Flashback Query', '미디어 장애 후 데이터 파일 롤 포워드'], a: 3, why: '롤 포워드는 리두(아카이브 로그 포함)로 합니다. Undo는 그 뒤 미커밋 트랜잭션을 롤백할 때 쓰여요.' }
  ]});

COURSE.push({ id: 'd8', lv: 'dba', title: '데이터 이동', sub: 'Data Pump · SQL*Loader · 외부 테이블',
  steps: [
  { t: 'th', h: '데이터를 옮기는 세 가지 방법', b: `
<h4>[[Data Pump]] (expdp / impdp)</h4>
<pre class="code">-- 1) DB 서버의 디렉터리 객체 (SQL)
CREATE DIRECTORY dp_dir AS '/u01/app/dpdump';
GRANT READ, WRITE ON DIRECTORY dp_dir TO hr;

-- 2) OS 명령
expdp hr@salespdb SCHEMAS=hr DIRECTORY=dp_dir DUMPFILE=hr_%U.dmp LOGFILE=hr_exp.log PARALLEL=4
impdp system@devpdb DIRECTORY=dp_dir DUMPFILE=hr_%U.dmp REMAP_SCHEMA=hr:hr_test REMAP_TABLESPACE=users:dev_data</pre>
<ul class="pts">
<li>서버 쪽에서 실행되는 작업(job). 덤프 파일은 <b>서버</b>의 디렉터리에 생깁니다. 클라이언트 PC가 아니에요.</li>
<li>모드: FULL, SCHEMAS, TABLES, TABLESPACES, TRANSPORT_TABLESPACES.</li>
<li>CONTENT=DATA_ONLY | METADATA_ONLY, INCLUDE/EXCLUDE 필터, NETWORK_LINK(덤프 파일 없이 DB 링크로 직접).</li>
<li>작업 상태는 마스터 테이블에 기록되어 중단 후 ATTACH해서 재개할 수 있습니다.</li>
</ul>
<h4>[[SQL*Loader]]</h4>
<p>입력: 컨트롤 파일(규칙) + 데이터 파일. 출력: 로그, <b>bad 파일</b>(형식·제약 오류로 거부된 행), <b>discard 파일</b>(WHEN 조건에 안 맞아 버린 행).</p>
<p><b>Conventional path</b>는 일반 INSERT(제약·트리거 동작, 리두 생성), <b>Direct path</b>는 HWM 위에 블록을 직접 써서 빠름(일부 제약·트리거 비활성, 적재 중 테이블 락).</p>
<h4>외부 테이블</h4>
<p>OS 파일을 테이블처럼 SELECT. 드라이버 <b>ORACLE_LOADER</b>(텍스트 읽기 전용), <b>ORACLE_DATAPUMP</b>(CTAS로 덤프 형식 언로드 가능).</p>` },
  { t: 'terms', k: ['Data Pump', 'SQL*Loader'] },
  { t: 'fill', q: 'HR 스키마 전체를 디렉터리 객체 <code>dp_dir</code>에 <code>hr.dmp</code>로 내보내는 expdp 명령을 쓰세요. (접속 정보는 <code>system</code>)', ans: ['^expdp\\s+system(@\\S+)?(?=.*\\bschemas\\s*=\\s*hr\\b)(?=.*\\bdirectory\\s*=\\s*dp_dir\\b)(?=.*\\bdumpfile\\s*=\\s*hr\\.dmp\\b).*$'], placeholder: 'expdp system ...', hint: 'SCHEMAS=, DIRECTORY=, DUMPFILE= 세 파라미터가 필요해요.', why: '예: expdp system SCHEMAS=hr DIRECTORY=dp_dir DUMPFILE=hr.dmp LOGFILE=hr.log' },
  { t: 'mc', q: '[케이스] 운영의 HR 스키마를 개발 PDB에 <b>HR_TEST</b>라는 이름으로 복사하려 합니다. impdp에 필요한 파라미터는?', o: ['REMAP_TABLESPACE=hr:hr_test', 'REMAP_SCHEMA=hr:hr_test', 'FROMUSER=hr TOUSER=hr_test', 'TABLE_EXISTS_ACTION=REPLACE'], a: 1, why: 'REMAP_SCHEMA=원본:대상. FROMUSER/TOUSER는 예전 imp 유틸리티 문법입니다.' },
  { t: 'mc', q: 'SQL*Loader에서 컨트롤 파일의 WHEN 조건을 만족하지 않아 적재되지 않은 행이 기록되는 파일은?', o: ['bad 파일', 'discard 파일', 'log 파일', 'dump 파일'], a: 1, why: 'discard는 "조건에 안 맞아 버린" 행, bad는 "형식 오류나 제약 위반으로 거부된" 행입니다.' },
  { t: 'mc', q: 'Data Pump에 대해 옳은 것은? <span class="sub">(두 개 고르기)</span>', o: ['덤프 파일은 DB 서버의 디렉터리 객체 경로에 생성된다', '클라이언트 PC의 현재 폴더에 덤프 파일이 생긴다', 'NETWORK_LINK를 쓰면 덤프 파일 없이 DB 간 직접 가져올 수 있다', '예전 exp로 만든 파일을 impdp로 읽을 수 있다'], a: [0, 2], why: 'Data Pump는 서버 측 작업이라 파일도 서버에 생깁니다. exp 덤프와 Data Pump 덤프는 형식이 달라서 서로 호환되지 않아요.' }
  ]});

COURSE.push({ id: 'd9', lv: 'dba', title: 'CDB와 PDB 기초', sub: 'CDB$ROOT · PDB$SEED · 공통/로컬 사용자 · 열기와 SAVE STATE',
  steps: [
  { t: 'th', h: '멀티테넌트: 아파트와 세대', b: `
<p>[[CDB]]는 아파트 건물, [[PDB]]는 각 세대입니다. 메모리(SGA), 백그라운드 프로세스, 컨트롤 파일, 리두 로그는 건물 전체가 함께 쓰고, 각 세대는 자기 SYSTEM·SYSAUX·(로컬 UNDO)·데이터 파일을 갖습니다. 21c부터 non-CDB 구조는 지원이 끝나서 23ai는 멀티테넌트가 기본이자 유일한 구조예요.</p>
<table class="ref"><thead><tr><th>CON_ID</th><th>컨테이너</th><th>설명</th></tr></thead><tbody>
<tr><td>0</td><td>CDB 전체</td><td>CDB 전체에 해당하는 데이터</td></tr>
<tr><td>1</td><td>CDB$ROOT</td><td>Oracle 메타데이터, 공통 사용자</td></tr>
<tr><td>2</td><td>PDB$SEED</td><td>새 PDB의 템플릿 (읽기 전용)</td></tr>
<tr><td>3~</td><td>사용자 PDB</td><td>애플리케이션 데이터</td></tr>
</tbody></table>
<pre class="code">CREATE PLUGGABLE DATABASE salespdb ADMIN USER pdbadmin IDENTIFIED BY pw
  FILE_NAME_CONVERT = ('/pdbseed/', '/salespdb/');
ALTER PLUGGABLE DATABASE salespdb OPEN;        -- 새 PDB는 MOUNTED 상태로 생성
ALTER PLUGGABLE DATABASE salespdb SAVE STATE;  -- CDB 재시작 시 자동으로 같은 상태로
ALTER SESSION SET CONTAINER = salespdb;        -- 컨테이너 이동
SHOW CON_NAME</pre>
<ul class="pts">
<li>[[공통 사용자]]는 루트에서 <code>C##</code> 접두사로 만들고 모든 컨테이너에 존재합니다(CONTAINER=ALL). 로컬 사용자는 해당 PDB 안에만.</li>
<li>CDB를 시작해도 PDB는 기본적으로 MOUNTED. SAVE STATE를 해 두거나 직접 OPEN해야 합니다.</li>
<li>PDB가 RESTRICTED로 열렸다면 <code>PDB_PLUG_IN_VIOLATIONS</code> 뷰에서 원인(패치 불일치, 옵션 차이 등)을 확인하세요.</li>
<li>12.2부터 기본은 <b>로컬 Undo 모드</b>(PDB마다 UNDO 테이블스페이스). 핫 클론, PDB 단위 시점 복구가 쉬워집니다.</li>
</ul>` },
  { t: 'terms', k: ['CDB', 'PDB', '공통 사용자'] },
  { t: 'sql', q: '[실습] <code>v$pdbs</code>에서 <b>READ WRITE가 아닌</b> PDB의 이름과 상태를 조회하세요.', start: 'SELECT * FROM v$pdbs;', sol: "SELECT name, open_mode FROM v$pdbs WHERE open_mode <> 'READ WRITE';", hints: ["WHERE open_mode <> 'READ WRITE'"], why: 'HRPDB가 MOUNTED로 남아 있네요. CDB 재시작 후 자동으로 열리지 않았다면 SAVE STATE를 안 해 둔 것일 수 있습니다. 그리고 DEVPDB는 READ WRITE지만 RESTRICTED=YES라 일반 사용자는 접속 못 해요.' },
  { t: 'fill', q: '[케이스] HRPDB가 MOUNTED 상태입니다. 루트에서 HRPDB를 여는 명령을 쓰세요.', ans: ['^alter\\s+pluggable\\s+database\\s+hrpdb\\s+open(\\s+read\\s+write)?;?$'], placeholder: 'ALTER PLUGGABLE DATABASE ...', hint: 'ALTER PLUGGABLE DATABASE 이름 OPEN', why: 'ALTER PLUGGABLE DATABASE hrpdb OPEN; 다음에 SAVE STATE까지 해 두면 재시작 후에도 자동으로 열립니다.' },
  { t: 'mc', q: 'CDB 안의 모든 PDB가 <b>공유</b>하는 것은? <span class="sub">(두 개 고르기)</span>', o: ['컨트롤 파일', '각 PDB의 SYSTEM 테이블스페이스', '온라인 리두 로그 파일', 'PDB 로컬 사용자'], a: [0, 2], why: '컨트롤 파일, 리두 로그, SGA, 백그라운드 프로세스는 CDB 수준에서 공유합니다. SYSTEM·SYSAUX와 로컬 사용자는 PDB마다 따로예요.' },
  { t: 'mc', q: '루트에서 <code>CREATE USER admin2 IDENTIFIED BY pw;</code>를 실행하면?', o: ['공통 사용자가 생성된다', '로컬 사용자가 생성된다', 'ORA-65096 오류: 공통 사용자 이름은 C##으로 시작해야 함', '모든 PDB에 로컬 사용자가 생성된다'], a: 2, why: '루트에서 만드는 사용자는 공통 사용자여야 하고 기본 접두사는 C##(COMMON_USER_PREFIX)입니다.' },
  { t: 'mc', q: '새로 만든 PDB의 초기 상태와 CDB 재시작 후 자동으로 열리게 하는 방법은?', o: ['OPEN / 아무것도 안 해도 됨', 'MOUNTED / ALTER PLUGGABLE DATABASE ... SAVE STATE', 'READ ONLY / ALTER SYSTEM SET', 'MOUNTED / 트리거만 가능'], a: 1, why: 'CREATE PLUGGABLE DATABASE 직후는 MOUNTED. OPEN한 뒤 SAVE STATE를 실행하면 그 상태가 기억됩니다.' }
  ]});

COURSE.push({ id: 'd10', lv: 'dba', title: '감사 · 자동 유지보수 · 성능 입문', sub: 'Unified Auditing · AutoTask · AWR · ADDM · 경고',
  steps: [
  { t: 'th', h: '누가 뭘 했는지, DB가 알아서 하는 일, 느릴 때 보는 곳', b: `
<h4>[[통합 감사]]</h4>
<pre class="code">CREATE AUDIT POLICY del_emp_pol ACTIONS DELETE ON hr.employees;
AUDIT POLICY del_emp_pol;                       -- 활성화 (BY 사용자 / EXCEPT 사용자 가능)
AUDIT POLICY ora_logon_failures WHENEVER NOT SUCCESSFUL;
SELECT event_timestamp, dbusername, action_name, object_name
FROM unified_audit_trail ORDER BY event_timestamp DESC;</pre>
<ul class="pts">
<li>감사 관리 롤: AUDIT_ADMIN(정책 관리), AUDIT_VIEWER(조회).</li>
<li>항상 감사되는(필수) 작업: 감사 정책 생성·변경·삭제, AUDIT/NOAUDIT, 감사 기록 관리 작업 등.</li>
<li>특정 열·조건만 정밀 감사: <b>FGA</b>(DBMS_FGA). 예: 급여 열을 조회할 때만.</li>
</ul>
<h4>자동 유지보수 작업 (AutoTask)</h4>
<p>유지보수 창(평일 밤 22시~, 주말)에 Scheduler가 실행: <b>옵티마이저 통계 수집</b>, <b>Segment Advisor</b>, <b>자동 SQL Tuning Advisor</b>. DBMS_AUTO_TASK_ADMIN으로 켜고 끕니다.</p>
<h4>성능 입문</h4>
<ul class="pts">
<li>[[AWR]]: 기본 <b>1시간마다</b> 스냅샷, <b>8일</b> 보관(SYSAUX에 저장). Diagnostics Pack 라이선스 필요.</li>
<li>[[ADDM]]: 스냅샷마다 자동 분석, [[DB Time]]을 가장 많이 쓴 원인과 권고안.</li>
<li>서버 생성 경고: MMON이 임계치(테이블스페이스 사용률 등)를 넘으면 DBA_OUTSTANDING_ALERTS에 기록.</li>
<li>Advisors: Memory Advisor(SGA/PGA), SQL Tuning/Access Advisor, Undo Advisor, Segment Advisor.</li>
<li>STATISTICS_LEVEL: BASIC이면 AWR·ADDM 등 대부분이 꺼짐. 기본 TYPICAL.</li>
</ul>` },
  { t: 'terms', k: ['통합 감사', 'AWR', 'ADDM', 'ASH', 'DB Time'] },
  { t: 'fill', q: '이미 만든 감사 정책 <code>del_emp_pol</code>을 <b>활성화</b>하는 명령을 쓰세요.', ans: ['^audit\\s+policy\\s+del_emp_pol;?$', '^audit\\s+policy\\s+del_emp_pol\\s+.*;?$'], placeholder: 'AUDIT ...', hint: 'CREATE AUDIT POLICY는 만들기만 합니다. 켜는 명령은 따로 있어요.', why: 'AUDIT POLICY del_emp_pol; — 끄려면 NOAUDIT POLICY del_emp_pol;' },
  { t: 'mc', q: 'AWR 스냅샷의 기본 수집 주기와 보관 기간은?', o: ['30분 / 7일', '1시간 / 8일', '1시간 / 30일', '15분 / 8일'], a: 1, why: '기본 60분 주기, 8일 보관. DBMS_WORKLOAD_REPOSITORY.MODIFY_SNAPSHOT_SETTINGS로 바꿉니다.' },
  { t: 'mc', q: '자동 유지보수 작업(AutoTask)에 포함되는 것은? <span class="sub">(세 개 고르기)</span>', o: ['옵티마이저 통계 수집', 'Segment Advisor', '자동 SQL Tuning Advisor', 'RMAN 전체 백업', '아카이브 로그 삭제'], a: [0, 1, 2], why: '세 가지가 기본 AutoTask입니다. 백업은 DBA가 직접 스케줄링해야 해요.' },
  { t: 'mc', q: '[케이스] "어제 오후 2시~3시에 갑자기 느렸다"는 신고. 가장 먼저 볼 자료는?', o: ['그 시간대를 포함하는 AWR 스냅샷 구간의 리포트/ADDM 결과', '현재 v$session', 'alert log의 STARTUP 기록만', 'Data Pump 로그'], a: 0, why: '과거 구간은 AWR(스냅샷 비교)과 ADDM으로 봅니다. 더 짧은 순간을 보려면 ASH 리포트도 같이 봐요.' },
  { t: 'mc', q: '특정 테이블의 SALARY 열을 조회할 때만 감사 기록을 남기려 합니다. 가장 알맞은 기능은?', o: ['AUDIT_TRAIL=DB', 'Fine-Grained Auditing (DBMS_FGA)', 'LogMiner', 'Flashback Data Archive'], a: 1, why: 'FGA는 열과 조건 단위로 정밀하게 감사합니다.' }
  ]});
