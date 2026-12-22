/* ======================= AUTH · ROLE =======================
   백엔드(/api)가 있으면 Google 로그인 → 프로필 → 학생/선생 화면.
   백엔드가 없거나 꺼져 있으면 AUTH='off' 로 예전처럼 동작.            */
let AUTH='boot',ME=null,ACFG=null;
const AT={
ja:{me:'マイ',loginT:'ようこそ！',loginP:'Googleアカウントでログインすると、<br>あなたに合った画面で学べます。',loginErr:'ログインできませんでした。もう一度お試しください。',loginNote:'ログインすると利用規約とプライバシーに同意したものとみなします。登録するのは名前・メール・プロフィールだけです。',
 obT:'はじめに教えてください',obP:'あとからマイページで変更できます。',name:'表示名',namePh:'例）はな',role:'あなたは？',student:'学生',studentS:'韓国語を勉強する',teacher:'先生',teacherS:'授業をする',
 level:'いまのレベル',levels:{zero:'はじめて',hangul:'ハングルは読める',beginner:'初級',intermediate:'中級',advanced:'上級'},goal:'学ぶ目的（任意）',goalPh:'例）旅行、ドラマ、TOPIK',bio:'ひとこと紹介（任意）',bioPh:'例）福岡で韓国語を教えています',
 lang:'表示言語',save:'はじめる',saveE:'保存',saving:'保存中…',teacherNote:'先生は管理者の承認後に授業資料（교사용 지도안）が開きます。承認までは学生画面です。',
 rejected:'先生の申請は承認されませんでした',
 
 profile:'プロフィール',edit:'編集',logout:'ログアウト',del:'アカウント削除',admin:'先生の承認',roleBadge:{student:'学生',teacher:'先生',pending:'承認待ち',approved:'承認済み',rejected:'不承認',admin:'管理者'},
 users:'ユーザー',approve:'承認',reject:'不承認',toStu:'学生にする',none:'まだいません',offline:'オフライン中です',saved:'保存しました',err:'エラーが発生しました'},
ko:{me:'마이',loginT:'환영해요!',loginP:'Google 계정으로 로그인하면<br>나에게 맞는 화면으로 공부할 수 있어요.',loginErr:'로그인하지 못했어요. 다시 시도해 주세요.',loginNote:'로그인하면 이용 약관과 개인정보 처리에 동의한 것으로 봅니다. 저장하는 정보는 이름·이메일·프로필뿐이에요.',
 obT:'먼저 알려 주세요',obP:'나중에 마이 페이지에서 바꿀 수 있어요.',name:'표시 이름',namePh:'예) 김선생',role:'어떤 분이세요?',student:'학생',studentS:'한국어를 공부해요',teacher:'선생님',teacherS:'수업을 해요',
 level:'지금 수준',levels:{zero:'처음',hangul:'한글은 읽을 수 있음',beginner:'초급',intermediate:'중급',advanced:'고급'},goal:'공부 목적 (선택)',goalPh:'예) 여행, 드라마, TOPIK',bio:'한 줄 소개 (선택)',bioPh:'예) 후쿠오카에서 한국어를 가르쳐요',
 lang:'표시 언어',save:'시작하기',saveE:'저장',saving:'저장 중…',teacherNote:'선생님은 관리자 승인 후에 수업 자료(교사용 지도안)가 열려요. 승인 전까지는 학생 화면으로 보여요.',
 rejected:'선생님 신청이 승인되지 않았어요',
 
 profile:'프로필',edit:'수정',logout:'로그아웃',del:'계정 삭제',admin:'선생님 승인',roleBadge:{student:'학생',teacher:'선생님',pending:'승인 대기',approved:'승인됨',rejected:'반려',admin:'관리자'},
 users:'사용자',approve:'승인',reject:'반려',toStu:'학생으로',none:'아직 없어요',offline:'오프라인이에요',saved:'저장했어요',err:'오류가 났어요'}
};
const A=()=>AT[LANG];
const authed=()=>AUTH!=='off'&&!!ME;
/* 선생 화면(지도안·수업 흐름·지도 메모) — 백엔드가 없으면 예전처럼 한국어 화면=선생 화면 */
const teachView=()=>AUTH==='off'?LANG==='ko':!!ME&&ME.view==='teacher';
/* 교사용 지도안 PDF 를 보여 줄지 */
const canTeach=()=>AUTH==='off'||(!!ME&&ME.view==='teacher');
const docsFor=()=>canTeach()?DOCS:DOCS.filter(d=>d[0]!=='guide');

async function api(m,p,body){
  const r=await fetch('/api'+p,{method:m,credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  let j=null;if(/json/.test(r.headers.get('content-type')||''))try{j=await r.json()}catch(e){}
  if(!r.ok)throw Object.assign(new Error((j&&j.error)||r.status),{status:r.status});
  return j;
}
const withTO=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
function setMe(u){ME=u;store.set('me',u);AUTH=!u?'out':u.profileDone?'in':'profile';if(!u&&typeof sseStop==='function'){sseStop();SOC.matches=null;SOC.sum={unread:0,requests:0,next:null}}}

async function authBoot(){
  const cached=store.get('me',null);
  if(cached){ME=cached;AUTH=cached.profileDone?'in':'profile';render(false)}
  try{ACFG=await withTO(api('GET','/config'),6000)}catch(e){ACFG=null}
  if(!ACFG||!ACFG.auth){
    // 백엔드 미설정(404·HTML) → 예전 동작. 네트워크 오류인데 로그인 기록이 있으면 그대로 유지(오프라인)
    if(cached&&!navigator.onLine)return;
    ME=null;AUTH='off';store.set('me',null);return render(false);
  }
  try{setMe(await api('GET','/me'));if(ME.lang&&!store.get('lang',null)){LANG=ME.lang;applyLang()}}
  catch(e){if(e.status===401)setMe(null);else if(!cached){AUTH='off'}}
  render(false);
}

/* ---------- Google Identity Services ---------- */
let gisP=null;
function loadGis(){
  if(gisP)return gisP;
  gisP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>res(window.google);s.onerror=()=>{gisP=null;rej(new Error('gis'))};document.head.appendChild(s)});
  return gisP;
}
async function mountGoogle(el){
  try{
    const g=await loadGis();if(!el.isConnected)return;
    // 홈 화면 앱(standalone)은 팝업이 막히기 쉬워 리디렉트 방식으로
    const redirect=standalone();
    // 리디렉트 로그인 후 이 앱(/korean/)으로 돌아오도록
    if(redirect)document.cookie='gg_ret=/korean/;path=/;max-age=600;samesite=lax'+(location.protocol==='https:'?';secure':'');
    g.accounts.id.initialize({client_id:ACFG.googleClientId,ux_mode:redirect?'redirect':'popup',login_uri:redirect?location.origin+'/api/auth/google/redirect':undefined,
      callback:redirect?undefined:onCredential,auto_select:false,itp_support:true});
    el.innerHTML='';g.accounts.id.renderButton(el,{theme:U.isDark()?'filled_black':'outline',size:'large',shape:'pill',text:'continue_with',width:Math.min(300,el.clientWidth||300),locale:LANG==='ko'?'ko':'ja'});
  }catch(e){el.innerHTML=`<p class="gg-caption">${A().err}</p>`}
}
async function onCredential(r){
  try{setMe(await api('POST','/auth/google',{credential:r.credential}));
    if(ME.lang&&!store.get('lang',null)){LANG=ME.lang;applyLang()}
    if(location.hash!=='#/')location.hash='#/';render(false)}
  catch(e){toast(A().loginErr)}
}

/* ---------- 화면: 로그인 · 프로필 입력 ---------- */
function vLogin(err){
  const a=A();
  return `<div class="gg-result">${U.mark('가',{size:'lg'})}<h1>${a.loginT}</h1><p>${a.loginP}</p>${err?callout('ng','',a.loginErr):''}<div id="gbtn" class="ko-gbtn">${spin()}</div>
    <p class="gg-caption">${a.loginNote}</p><div class="gg-btns">${btn(tr('개인정보 처리방침','プライバシー'),{sm:true,v:'ghost',href:'/privacy.html',target:'_blank'})}${btn(tr('이용 약관','利用規約'),{sm:true,v:'ghost',href:'/terms.html',target:'_blank'})}</div></div>`;
}
function profileForm(u,first){
  const a=A(),role=u.role||'',wait=!(u.teacherStatus==='approved'||u.admin);
  return `<form id="pf" class="gg-stack-l" autocomplete="off">
    ${field(a.name,input({name:'name',maxlength:40,required:true,value:u.name||'',placeholder:a.namePh}))}
    <div class="gg-field"><span class="gg-label">${a.role}</span>${options('role',[['student',a.student,a.studentS],['teacher',a.teacher,a.teacherS]],role,{required:true})}<small class="only-s">${APX().studentNow}</small><small class="only-t">${wait?a.teacherNote:''}</small></div>
    <div class="only-s"><div class="gg-stack-l">${field(a.level,select({name:'level'},[['',tr('고르세요','選んでください')],...Object.entries(a.levels)],u.level||''))}${field(a.goal,input({name:'goal',maxlength:200,value:u.goal||'',placeholder:a.goalPh}))}</div></div>
    <div class="only-t"><div class="gg-stack-l">
      ${wait?field(APX().career,area('career',u.career,{rows:4,maxlength:2000,minlength:10,placeholder:APX().careerPh})):''}
      ${field(a.bio,input({name:'bio',maxlength:200,value:u.bio||'',placeholder:a.bioPh}))}
      <div class="gg-field"><span class="gg-label">${PX().modeQ}</span>${options('modes',['online','offline','both'].map(k=>[k,PX()[k]]),u.modes||'online')}</div>
      ${field(PX().meetUrl,input({name:'meetUrl',type:'url',inputmode:'url',maxlength:300,value:u.meetUrl||'',placeholder:'https://'}))}
      ${field(PX().intro,area('intro',u.intro,{maxlength:1000,rows:4}))}
      ${field(PX().tags,input({name:'tags',maxlength:160,value:(u.tags||[]).join(', '),placeholder:PX().tagsPh}))}
      ${snsFields(u.sns)}</div></div>
    ${tagPicker(u.ptags)}
    <div class="gg-field"><span class="gg-label">${a.lang}</span>${options('lang',[['ja','日本語'],['ko','한국어']],u.lang||LANG)}</div>
    ${btn(first?a.save:a.saveE,{v:'primary',block:true,type:'submit'})}</form>`;
}
function vOnboard(){return U.pagehead({title:A().obT,sub:A().obP})+profileForm(ME,true)}
function bindProfileForm(after){
  const f=$('#pf');if(!f)return;
  const sync=()=>{const r=(f.querySelector('[name=role]:checked')||{}).value;f.dataset.role=r||'';if(f.career)f.career.required=r==='teacher'};
  f.addEventListener('change',sync);sync();
  f.onsubmit=async e=>{e.preventDefault();const fd=new FormData(f),b=Object.fromEntries(fd.entries());b.ptags=fd.getAll('ptags');if(f.sns_instagram)b.sns={instagram:b.sns_instagram,x:b.sns_x,tiktok:b.sns_tiktok,youtube:b.sns_youtube,web:b.sns_web};const btn=f.querySelector('[type=submit]'),lbl=btn.textContent;
    btn.disabled=true;btn.textContent=A().saving;
    try{const was=ME&&ME.profileDone;setMe(await api('PUT','/me',b));if(b.lang&&b.lang!==LANG){LANG=b.lang;store.set('lang',LANG);applyLang()}
      toast(A().saved);if(after)after(was);else render(false)}
    catch(e){btn.disabled=false;btn.textContent=lbl;toast(navigator.onLine?A().err:A().offline)}};
}

/* ---------- 마이 페이지 · 관리자 ---------- */
const roleBadges=u=>{const b=A().roleBadge;return (u.admin?badge(b.admin,'accent'):'')+(u.role==='teacher'?badge(b.teacher)+(u.admin||!b[u.teacherStatus]?'':badge(b[u.teacherStatus],u.teacherStatus==='approved'?'ok':u.teacherStatus==='pending'?'warn':'ng')):u.role?badge(b.student):'')};
function avatar(u,cls=''){const n=(u.name||u.email||'?').trim(),c=`gg-avatar${cls?' '+cls:''}`;return u.picture?`<img class="${c}" src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">`:`<span class="${c}" aria-hidden="true">${esc(n[0])}</span>`}
let editMe=false;
function vMe(){
  const a=A(),u=ME;if(!u)return '';
  if(editMe)return U.pagehead({title:tr('프로필 수정','プロフィール編集'),end:ibtn('x',tr('그만하기','やめる'),{id:'meCancel'})})+profileForm(u,false);
  const qb=Object.values(store.get('qbest',{}));
  return U.pagehead({title:a.me})+`<div class="gg-stack">${u.view==='teacher'?'':stats([[tr(`레슨 ${L.length}개 중`,`全${L.length}レッスン`),done.length],[S2().spQuiz,qb.length?Math.round(qb.reduce((x,y)=>x+y,0)/qb.length*100)+'%':'–'],[tr('연속 학습','連続学習'),tr(`${streak()}일`,`${streak()}日`)]])}
      <div class="gg-card gg-stack"><div class="gg-hstack ko-peer">${avatarEdit(u)}<span class="gg-row-main"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></span>${btn(a.edit,{sm:true,id:'meEdit'})}</div><div class="ko-badges">${roleBadges(u)}${gradeB(u.grade)}</div>${u.customPicture?btn(S_().photoDel,{sm:true,v:'ghost',id:'avDel'}):''}</div>
      ${applyCard()}</div>`
    +sect(a.profile,`<div class="gg-stack"><div class="gg-card">${kv(u.role==='student'?[[a.level,esc(a.levels[u.level]||'–')],[tr('공부 목적','学ぶ目的'),esc(u.goal||'–')],[TT().title,u.test?`${stepName(u.test.step)} (${u.test.score}/${u.test.total})`:'–']]:[[tr('한 줄 소개','ひとこと紹介'),esc(u.bio||'–')],[PX().modeQ,PX()[u.modes||'online']]])}</div>${tagChips(u.ptags)}${snsLinks(u.sns)}
      ${list([u.role==='student'?testCard():'',u.role==='student'?row({href:'#/review',lead:ic('retry'),title:S2().revT,end:tr(`${srsDue().length}장`,`${srsDue().length}枚`)}):'',u.view==='teacher'?row({href:'#/teacher/'+u.id,lead:ic('user'),title:PX().profile}):'',u.admin?row({href:'#/admin',lead:ic('lock'),title:ADX().t,end:SOC.sum.applies?`<span class="gg-dot">${SOC.sum.applies}</span>`:''}):''].filter(Boolean))}</div>`)
    +mediaEditor(u)+(lessonsOn()?sect(NX().t,pushCard()):'')
    +sect(tr('계정','アカウント'),btns(btn(a.logout,{icon:'logout',id:'meOut'}),btn(a.del,{v:'danger',id:'meDel'})))}
function bindMe(){
  const e=$('#meEdit');if(e)e.onclick=()=>{editMe=true;render(true);scrollTo(0,0)};const c=$('#meCancel');if(c)c.onclick=()=>{editMe=false;render(true);scrollTo(0,0)};
  if(editMe)return bindProfileForm(()=>{editMe=false;render(false)});
  bindAvatar();bindPush();bindMedia();bindApply();
  $('#meOut').onclick=logout;
  $('#meDel').onclick=()=>{const s=U.sheet({title:tr('계정을 삭제할까요?','アカウントを削除しますか？'),html:`<div class="gg-stack"><p>${tr('프로필, 레슨 예약, 채팅과 모든 앱의 학습 기록이 지워져요. 되돌릴 수 없어요.','プロフィール、レッスンの予約、チャット、すべてのアプリの学習記録が消えます。元に戻せません。')}</p>${btns(btn(A().del,{v:'danger','data-yes':true}),btn(tr('그대로 두기','やめる'),{'data-no':true}))}</div>`});
    s.el.querySelector('[data-no]').onclick=s.close;
    s.el.querySelector('[data-yes]').onclick=async()=>{try{await api('DELETE','/me');s.close();setMe(null);store.set('me',null);location.hash='#/';render(false)}catch(e){toast(A().err)}}};
}
async function logout(){try{await api('POST','/auth/logout')}catch(e){}
  try{window.google&&google.accounts.id.disableAutoSelect()}catch(e){}
  setMe(null);location.hash='#/';render(false)}

/* ---------- 선생님 홈 ---------- */
function teacherHero(){
  const m=TMx(),st=store.get('tlast',0),l0=L.find(x=>x.no===st)||L[0],l=V(l0),n=stepOfLesson(l.no);
  return `<section class="gg-today">${U.ring({pct:l.no/L.length*100,size:'lg',label:String(l.no),aria:lessonName(l.no)})}<div class="gg-today-text"><h1>${esc(l.title)}</h1><p>${st?m.recent:m.next}, ${stepName(n)} ${esc(ST(n).name)}</p></div>${btns(btn(m.prep,{v:'primary',href:`#/l/${l.no}/plan`}),btn(m.guidePdf,{icon:'download',href:pdfUrl(l.no,'guide'),'data-dl':lessonDl(l.no,'guide')}))}</section>`}

/* ---------- 라우트 가드 ---------- */
function authGate(r){
  const app=$('#app'),put=h=>{paintBar('');app.className='gg-main gg-read';document.body.classList.remove('pmode');app.innerHTML=h;last=null};
  if(AUTH==='boot'){put(spin());return true}
  if(AUTH==='out'){put(vLogin(r.v==='login-error'));mountGoogle($('#gbtn'));return true}
  if(AUTH==='profile'){put(vOnboard());bindProfileForm(()=>{location.hash='#/';render(false)});return true}
  if((r.v==='print'&&r.t==='guide'&&!canTeach())||(r.v==='admin'&&!(ME&&ME.admin))||((r.v==='me'||r.v==='admin')&&AUTH==='off')||((r.v==='lessons'||r.v==='chat'||r.v==='book'||r.v==='student'||r.v==='teacher'||r.v==='notes')&&!lessonsOn())){location.replace('#/');return true}
  return false;
}
/* 앱으로 돌아올 때 역할 변경(승인 등)을 반영 */
let meAt=0;
async function refreshMe(){
  if(!authed()||!navigator.onLine||Date.now()-meAt<30000)return;meAt=Date.now();
  try{const u=await api('GET','/me'),before=JSON.stringify([ME.view,ME.teacherStatus,ME.role,ME.name]);setMe(u);
    if(JSON.stringify([u.view,u.teacherStatus,u.role,u.name])!==before&&route().v!=='print')render(true)}
  catch(e){if(e.status===401){setMe(null);render(false)}}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshMe()});
