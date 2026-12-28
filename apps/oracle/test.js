const fs=require('fs'),vm=require('vm');
const ctx={console,module:undefined};vm.createContext(ctx);
for(const f of ['oracle.js','seed.js','glossary.js','c-basic.js','c-deep.js','c-dba.js','c-ocp.js','c-ocm.js','exam.js','engine.js'])
  vm.runInContext(fs.readFileSync('src/'+f,'utf8'),ctx,{filename:f});
require('sql.js')().then(SQL=>{
  ctx.ENG.set(SQL);
  const {COURSE,ENG,GLOSS,EXTRA_Q}=ctx; let bad=0,n=0,ex=0;
  // glossary refs
  const all=JSON.stringify(COURSE);
  (all.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)||[]).forEach(m=>{const mm=m.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);const k=mm[2]||mm[1];if(!GLOSS[k]){console.log('missing gloss',k);}});
  COURSE.forEach(l=>l.steps.forEach((s,i)=>{
    if(s.t==='terms') s.k.forEach(k=>{if(!GLOSS[k])console.log('missing term',l.id,k)});
    if(s.t==='mc'){const A=Array.isArray(s.a)?s.a:[s.a];if(A.some(a=>a>=s.o.length))console.log('mc idx bad',l.id,i);}
    if(s.t==='sql'){n++;const r=ENG.gradeSQL(s,s.sol);if(!r.ok){bad++;console.log('FAIL',l.id,i,r.err&&r.err.message,r.msg);}
      const f=ENG.fmtSQL(s.sol),flat=x=>x.replace(/\s+/g,'');                    // 줄을 나눈 정답: 빈칸만 다르고 채점도 통과해야 함
      if(flat(f)!==flat(s.sol)||!ENG.gradeSQL(s,f).ok){bad++;console.log('FMT',l.id,i,f);}
      if(s.sol.length>60&&!/\n/.test(f)){bad++;console.log('FMT 한 줄',l.id,i,f);}
      if(s.start&&/SELECT|INSERT|UPDATE|DELETE|CREATE/i.test(s.start)&&!/^\s*SELECT \* FROM/i.test(s.start)){const r2=ENG.gradeSQL(s,s.start);if(r2.ok)console.log('starter passes?!',l.id,i);}
    }
    if(s.t==='ex'){ex++;const db=ENG.freshDB();try{ENG.runAll(db,s.sql)}catch(e){console.log('EX',l.id,i,e.message)}db.close();}
    if(s.t==='fill'){const w=s.why.match(/[A-Za-z].*?;|(expdp|impdp|sqlplus|srvctl)[^—]*/);/* sample check */}
  }));
  // 줄 나누기가 주석과 문자열 안을 건드리지 않는지
  [["SELECT /* it's */ a FROM t WHERE c='x  y'","'x  y'"],["SELECT q'[it's  FROM  x]' FROM dual","q'[it's  FROM  x]'"],["SELECT a /* FROM  b */ FROM t","/* FROM  b */"]].forEach(([q,keep])=>{if(!ENG.fmtSQL(q).includes(keep)){bad++;console.log('FMT 글자 바뀜',ENG.fmtSQL(q));}});
  if(bad)process.exitCode=1;
  console.log('sql quizzes',n,'fail',bad,'examples',ex);
  const ops=COURSE.reduce((a,l)=>a+l.steps.length,0);console.log('lessons',COURSE.length,'steps',ops,'gloss',Object.keys(GLOSS).length);
  // fill answers sanity
  const fills=[['d2',"ALTER SYSTEM SET processes = 1000 SCOPE = SPFILE;"],['d3','sqlplus hr@dbhost01:1521/salespdb'],['d4','alter user app_user account unlock'],['d5',"ALTER TABLESPACE users ADD DATAFILE '/u02/oradata/ORCLCDB/users03.dbf' SIZE 500M;"],['d8','expdp system SCHEMAS=hr DIRECTORY=dp_dir DUMPFILE=hr.dmp LOGFILE=hr.log'],['d9','ALTER PLUGGABLE DATABASE hrpdb OPEN;'],['d10','AUDIT POLICY del_emp_pol;'],['p4','FLASHBACK TABLE orders TO BEFORE DROP;'],['m1',"ALTER DATABASE ADD LOGFILE MEMBER '/u03/redo/redo02b.log' TO GROUP 2;"],['m1',"ALTER SYSTEM SET dispatchers = '(PROTOCOL=TCP)(DISPATCHERS=3)';"],['m2',"RECOVER TABLE app.orders UNTIL SCN 4523311 AUXILIARY DESTINATION '/u05/aux' REMAP TABLE app.orders:orders_recovered;"],['m3','impdp system NETWORK_LINK=src_link SCHEMAS=hr DIRECTORY=dp_dir LOGFILE=hr_net.log'],['m6','srvctl add service -d orcl -s oltp -preferred orcl1,orcl2 -available orcl3'],['s11','GRANT SELECT ON scott.emp TO dev1;']];
  fills.forEach(([id,v])=>{const l=COURSE.find(c=>c.id===id);const ok=l.steps.filter(s=>s.t==='fill').some(s=>ENG.gradeFill(s,v));if(!ok)console.log('FILL FAIL',id,v);});
  // oracle function spot checks
  const db=ENG.freshDB();
  console.log(JSON.stringify(ENG.runAll(db,"SELECT TO_CHAR(1250,'$9,999'), TO_CHAR(12345.678,'99,999.99'), ROUND(45.926,-1), TRUNC(1789.567,-2), ROUND(1789.567,1), ADD_MONTHS(DATE '2024-01-31',1), INSTR('BANANA','A',1,2), SUBSTR('DATABASE',-4,3), INITCAP('hello world'), DECODE(20,10,'A',20,'B','C'), NVL2(NULL,10,20), TO_CHAR(DATE '2026-11-15','YYYY\"년\" MM\"월\" DY'), MONTHS_BETWEEN(DATE '2026-11-15', DATE '1981-11-17') FROM dual")[0].values));
  console.log(JSON.stringify(ENG.runAll(db,"SELECT ename FROM emp ORDER BY sal DESC FETCH FIRST 3 ROWS ONLY; SELECT deptno FROM dept MINUS SELECT deptno FROM emp;").map(x=>x.values)));
  console.log(JSON.stringify(ENG.runAll(db,"BEGIN; UPDATE emp SET sal=0 WHERE deptno=10; ROLLBACK; SELECT COUNT(*) FROM emp WHERE sal=0;").map(x=>x.values||x.msg+x.n)));
});
