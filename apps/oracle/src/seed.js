/* ===== 연습용 데이터: Oracle 전통의 SCOTT 스키마 + 흉내낸 데이터 딕셔너리 뷰 ===== */
var SEED_SQL = [
"CREATE TABLE dept (deptno NUMBER(2) PRIMARY KEY, dname VARCHAR2(14), loc VARCHAR2(13));",
"INSERT INTO dept VALUES (10,'ACCOUNTING','NEW YORK'),(20,'RESEARCH','DALLAS'),(30,'SALES','CHICAGO'),(40,'OPERATIONS','BOSTON');",
"CREATE TABLE emp (empno NUMBER(4) PRIMARY KEY, ename VARCHAR2(10), job VARCHAR2(9), mgr NUMBER(4) REFERENCES emp(empno), hiredate DATE, sal NUMBER(7,2), comm NUMBER(7,2), deptno NUMBER(2) REFERENCES dept(deptno));",
"INSERT INTO emp VALUES",
"(7839,'KING','PRESIDENT',NULL,'1981-11-17',5000,NULL,10),",
"(7566,'JONES','MANAGER',7839,'1981-04-02',2975,NULL,20),",
"(7698,'BLAKE','MANAGER',7839,'1981-05-01',2850,NULL,30),",
"(7782,'CLARK','MANAGER',7839,'1981-06-09',2450,NULL,10),",
"(7788,'SCOTT','ANALYST',7566,'1987-04-19',3000,NULL,20),",
"(7902,'FORD','ANALYST',7566,'1981-12-03',3000,NULL,20),",
"(7369,'SMITH','CLERK',7902,'1980-12-17',800,NULL,20),",
"(7499,'ALLEN','SALESMAN',7698,'1981-02-20',1600,300,30),",
"(7521,'WARD','SALESMAN',7698,'1981-02-22',1250,500,30),",
"(7654,'MARTIN','SALESMAN',7698,'1981-09-28',1250,1400,30),",
"(7844,'TURNER','SALESMAN',7698,'1981-09-08',1500,0,30),",
"(7876,'ADAMS','CLERK',7788,'1987-05-23',1100,NULL,20),",
"(7900,'JAMES','CLERK',7698,'1981-12-03',950,NULL,30),",
"(7934,'MILLER','CLERK',7782,'1982-01-23',1300,NULL,10);",
"CREATE TABLE salgrade (grade NUMBER PRIMARY KEY, losal NUMBER, hisal NUMBER);",
"INSERT INTO salgrade VALUES (1,700,1200),(2,1201,1400),(3,1401,2000),(4,2001,3000),(5,3001,9999);",
"CREATE TABLE dual (dummy VARCHAR2(1));",
"INSERT INTO dual VALUES ('X');",
/* ---- 데이터 딕셔너리 흉내 (DBA 단계 실습용) ---- */
"CREATE TABLE v$instance (instance_name TEXT, host_name TEXT, version TEXT, status TEXT, database_status TEXT, startup_time TEXT);",
"INSERT INTO v$instance VALUES ('ORCLCDB','dbhost01','23.0.0.0.0','OPEN','ACTIVE','2026-11-14 06:02:11');",
"CREATE TABLE v$database (name TEXT, log_mode TEXT, open_mode TEXT, cdb TEXT, flashback_on TEXT, database_role TEXT);",
"INSERT INTO v$database VALUES ('ORCLCDB','ARCHIVELOG','READ WRITE','YES','NO','PRIMARY');",
"CREATE TABLE v$pdbs (con_id NUMBER, name TEXT, open_mode TEXT, restricted TEXT, total_size NUMBER);",
"INSERT INTO v$pdbs VALUES (2,'PDB$SEED','READ ONLY','NO',880803840),(3,'SALESPDB','READ WRITE','NO',1468006400),(4,'HRPDB','MOUNTED',NULL,0),(5,'DEVPDB','READ WRITE','YES',734003200);",
"CREATE TABLE v$sga (name TEXT, value NUMBER);",
"INSERT INTO v$sga VALUES ('Fixed Size',9686496),('Variable Size',1124073472),('Database Buffers',2969567232),('Redo Buffers',7696384);",
"CREATE TABLE v$parameter (name TEXT, value TEXT, isses_modifiable TEXT, issys_modifiable TEXT);",
"INSERT INTO v$parameter VALUES ('db_name','ORCLCDB','FALSE','FALSE'),('db_block_size','8192','FALSE','FALSE'),('sga_target','4294967296','FALSE','IMMEDIATE'),('pga_aggregate_target','1073741824','FALSE','IMMEDIATE'),('processes','640','FALSE','FALSE'),('undo_retention','900','FALSE','IMMEDIATE'),('undo_tablespace','UNDOTBS1','FALSE','IMMEDIATE'),('optimizer_mode','ALL_ROWS','TRUE','IMMEDIATE'),('audit_trail','NONE','FALSE','FALSE'),('memory_target','0','FALSE','IMMEDIATE'),('db_recovery_file_dest_size','21474836480','FALSE','IMMEDIATE'),('open_cursors','300','FALSE','IMMEDIATE');",
"CREATE TABLE dba_users (username TEXT, account_status TEXT, default_tablespace TEXT, temporary_tablespace TEXT, profile TEXT, created TEXT, common TEXT);",
"INSERT INTO dba_users VALUES ('SYS','OPEN','SYSTEM','TEMP','DEFAULT','2026-04-17','YES'),('SYSTEM','OPEN','SYSTEM','TEMP','DEFAULT','2026-04-17','YES'),('C##ADMIN','OPEN','USERS','TEMP','DEFAULT','2026-05-02','YES'),('HR','OPEN','USERS','TEMP','DEFAULT','2026-05-10','NO'),('SCOTT','EXPIRED & LOCKED','USERS','TEMP','DEFAULT','2026-05-10','NO'),('APP_OWNER','OPEN','APP_DATA','TEMP','APP_PROFILE','2026-06-01','NO'),('APP_USER','LOCKED(TIMED)','APP_DATA','TEMP','APP_PROFILE','2026-06-01','NO'),('REPORT_RO','OPEN','USERS','TEMP','DEFAULT','2026-07-15','NO'),('OLD_BATCH','LOCKED','USERS','TEMP','DEFAULT','2025-12-01','NO');",
"CREATE TABLE dba_tablespaces (tablespace_name TEXT, status TEXT, contents TEXT, block_size NUMBER, bigfile TEXT, logging TEXT);",
"INSERT INTO dba_tablespaces VALUES ('SYSTEM','ONLINE','PERMANENT',8192,'NO','LOGGING'),('SYSAUX','ONLINE','PERMANENT',8192,'NO','LOGGING'),('UNDOTBS1','ONLINE','UNDO',8192,'NO','LOGGING'),('TEMP','ONLINE','TEMPORARY',8192,'NO','NOLOGGING'),('USERS','ONLINE','PERMANENT',8192,'NO','LOGGING'),('APP_DATA','ONLINE','PERMANENT',8192,'YES','LOGGING'),('ARCHIVE_2024','READ ONLY','PERMANENT',8192,'NO','LOGGING');",
"CREATE TABLE dba_data_files (file_id NUMBER, file_name TEXT, tablespace_name TEXT, bytes NUMBER, autoextensible TEXT, maxbytes NUMBER);",
"INSERT INTO dba_data_files VALUES (1,'/u02/oradata/ORCLCDB/system01.dbf','SYSTEM',1073741824,'YES',34359721984),(3,'/u02/oradata/ORCLCDB/sysaux01.dbf','SYSAUX',734003200,'YES',34359721984),(4,'/u02/oradata/ORCLCDB/undotbs01.dbf','UNDOTBS1',524288000,'YES',34359721984),(7,'/u02/oradata/ORCLCDB/users01.dbf','USERS',104857600,'YES',34359721984),(8,'/u02/oradata/ORCLCDB/users02.dbf','USERS',52428800,'NO',0),(9,'/u02/oradata/ORCLCDB/app_data01.dbf','APP_DATA',10737418240,'YES',35184372080640),(10,'/u02/oradata/ORCLCDB/arch2024_01.dbf','ARCHIVE_2024',2147483648,'NO',0);",
"CREATE TABLE dba_role_privs (grantee TEXT, granted_role TEXT, admin_option TEXT);",
"INSERT INTO dba_role_privs VALUES ('SYSTEM','DBA','YES'),('C##ADMIN','DBA','NO'),('HR','RESOURCE','NO'),('HR','CONNECT','NO'),('APP_OWNER','DB_DEVELOPER_ROLE','NO'),('APP_USER','CONNECT','NO'),('REPORT_RO','CONNECT','NO'),('REPORT_RO','SELECT_CATALOG_ROLE','NO');",
"CREATE TABLE dba_segments (owner TEXT, segment_name TEXT, segment_type TEXT, tablespace_name TEXT, bytes NUMBER, extents NUMBER);",
"INSERT INTO dba_segments VALUES ('APP_OWNER','ORDERS','TABLE','APP_DATA',3221225472,180),('APP_OWNER','ORDER_ITEMS','TABLE','APP_DATA',4294967296,240),('APP_OWNER','PK_ORDERS','INDEX','APP_DATA',536870912,64),('APP_OWNER','IX_ORDERS_CUST','INDEX','APP_DATA',402653184,56),('HR','EMPLOYEES','TABLE','USERS',65536,1),('HR','EMP_EMAIL_UK','INDEX','USERS',65536,1),('APP_OWNER','AUDIT_LOG','TABLE','APP_DATA',1610612736,120);",
"CREATE TABLE v$log (group_no NUMBER, thread_no NUMBER, sequence_no NUMBER, bytes NUMBER, members NUMBER, archived TEXT, status TEXT);",
"INSERT INTO v$log VALUES (1,1,118,209715200,2,'YES','INACTIVE'),(2,1,119,209715200,2,'NO','CURRENT'),(3,1,117,209715200,2,'YES','INACTIVE');"
].join('\n');

var SCHEMA_INFO = {
  main: [
    { t: 'emp', d: '사원', cols: [['empno','NUMBER(4)','PK'],['ename','VARCHAR2(10)'],['job','VARCHAR2(9)'],['mgr','NUMBER(4)','FK→emp'],['hiredate','DATE'],['sal','NUMBER(7,2)'],['comm','NUMBER(7,2)'],['deptno','NUMBER(2)','FK→dept']] },
    { t: 'dept', d: '부서', cols: [['deptno','NUMBER(2)','PK'],['dname','VARCHAR2(14)'],['loc','VARCHAR2(13)']] },
    { t: 'salgrade', d: '급여 등급', cols: [['grade','NUMBER','PK'],['losal','NUMBER'],['hisal','NUMBER']] },
    { t: 'dual', d: '1행짜리 더미', cols: [['dummy','VARCHAR2(1)']] }
  ],
  dict: [
    { t: 'v$instance', d: '인스턴스 상태', cols: [['instance_name'],['host_name'],['version'],['status'],['database_status'],['startup_time']] },
    { t: 'v$database', d: 'DB 정보', cols: [['name'],['log_mode'],['open_mode'],['cdb'],['flashback_on'],['database_role']] },
    { t: 'v$pdbs', d: 'PDB 목록', cols: [['con_id'],['name'],['open_mode'],['restricted'],['total_size']] },
    { t: 'v$sga', d: 'SGA 구성', cols: [['name'],['value']] },
    { t: 'v$parameter', d: '초기화 파라미터', cols: [['name'],['value'],['isses_modifiable'],['issys_modifiable']] },
    { t: 'v$log', d: '온라인 리두 그룹', cols: [['group_no'],['thread_no'],['sequence_no'],['bytes'],['members'],['archived'],['status']] },
    { t: 'dba_users', d: '사용자', cols: [['username'],['account_status'],['default_tablespace'],['temporary_tablespace'],['profile'],['created'],['common']] },
    { t: 'dba_role_privs', d: '롤 부여 현황', cols: [['grantee'],['granted_role'],['admin_option']] },
    { t: 'dba_tablespaces', d: '테이블스페이스', cols: [['tablespace_name'],['status'],['contents'],['block_size'],['bigfile'],['logging']] },
    { t: 'dba_data_files', d: '데이터 파일', cols: [['file_id'],['file_name'],['tablespace_name'],['bytes'],['autoextensible'],['maxbytes']] },
    { t: 'dba_segments', d: '세그먼트', cols: [['owner'],['segment_name'],['segment_type'],['tablespace_name'],['bytes'],['extents']] }
  ]
};
if (typeof module !== 'undefined') module.exports = { SEED_SQL: SEED_SQL, SCHEMA_INFO: SCHEMA_INFO };
