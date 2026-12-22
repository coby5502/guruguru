/* ======================= 관리자 콘솔 (#/admin, 도메인/admin 은 여기로 이동) ======================= */
const AD={
ja:{t:'管理コンソール',tabs:{dash:'ダッシュボード',users:'会員',matches:'マッチング・レッスン',reports:'通報',logs:'記録'},search:'名前・メールで検索',all:'すべて',
 f:{student:'学生',teacher:'先生',pending:'承認待ち',suspended:'停止中',admin:'管理者'},grades:{normal:'一般',silver:'シルバー',gold:'ゴールド',vip:'VIP'},grade:'会員等級',memo:'管理メモ（本人には見えません）',memoSave:'メモを保存',
 created:'登録',last:'最終ログイン',signups:'新規登録（30日）',pendingT:'承認待ちの先生',recentLogin:'最近のログイン',approve:'承認',reject:'不承認',toStu:'学生にする',suspend:'利用停止',unsuspend:'停止解除',
 makeAdmin:'管理者にする',removeAdmin:'管理者を外す',profile:'プロフィール',tests:'実力テスト履歴',prog:'学習記録',matches:'マッチング',lessons:'レッスン',revGot:'受けたレビュー',revGave:'書いたレビュー',reports:'通報',logins:'ログイン履歴',
 done:'修了',days:'学習日',cards:'復習カード',none:'なし',actions:'管理者の操作',loginLog:'ログイン記録',msgs:'メッセージ',upcoming:'予定',past:'実施済み',resolve:'対応済みにする',resolved:'対応済み',open:'未対応',
 act:{approve:'先生承認',reject:'先生不承認',student:'学生に変更',suspend:'利用停止',unsuspend:'停止解除',grade:'等級変更',memo:'メモ',makeAdmin:'管理者任命',removeAdmin:'管理者解除',resolveReport:'通報対応'},n:n=>`${n}件`,users:n=>`${n}人`,view:'詳細'},
ko:{t:'관리 콘솔',tabs:{dash:'대시보드',users:'회원',matches:'매칭·레슨',reports:'신고',logs:'기록'},search:'이름·이메일로 검색',all:'전체',
 f:{student:'학생',teacher:'선생님',pending:'승인 대기',suspended:'정지됨',admin:'관리자'},grades:{normal:'일반',silver:'실버',gold:'골드',vip:'VIP'},grade:'회원 등급',memo:'관리 메모 (본인에게는 안 보여요)',memoSave:'메모 저장',
 created:'가입',last:'마지막 로그인',signups:'신규 가입 (30일)',pendingT:'승인 대기 선생님',recentLogin:'최근 로그인',approve:'승인',reject:'반려',toStu:'학생으로',suspend:'이용 정지',unsuspend:'정지 해제',
 makeAdmin:'관리자로 지정',removeAdmin:'관리자 해제',profile:'프로필',tests:'실력 테스트 기록',prog:'학습 기록',matches:'매칭',lessons:'레슨',revGot:'받은 후기',revGave:'쓴 후기',reports:'신고',logins:'로그인 기록',
 done:'완료',days:'공부한 날',cards:'복습 카드',none:'없음',actions:'관리자 작업',loginLog:'로그인 기록',msgs:'메시지',upcoming:'예정',past:'진행함',resolve:'처리 완료',resolved:'처리됨',open:'미처리',
 act:{approve:'선생님 승인',reject:'선생님 반려',student:'학생으로 변경',suspend:'이용 정지',unsuspend:'정지 해제',grade:'등급 변경',memo:'메모',makeAdmin:'관리자 지정',removeAdmin:'관리자 해제',resolveReport:'신고 처리'},n:n=>`${n}건`,users:n=>`${n}명`,view:'상세'}};
const ADX=()=>AD[LANG];
let ADC={users:null,detail:null,did:0,matches:null,lessons:null,logs:null,q:'',f:'all'};
const fdt=t=>t?new Date(t*1000).toLocaleString(loc(),{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'—';
const fd=t=>t?new Date(t*1000).toLocaleDateString(loc()):'—';
const gradeB=g=>g&&g!=='normal'?badge(ADX().grades[g],'accent'):'';
async function adLoad(k){try{
  if(k==='users')ADC.users=(await api('GET','/admin/users')).users;
  if(k==='detail')ADC.detail=await api('GET','/admin/users/'+ADC.did);
  if(k==='matches'){const [a,b]=await Promise.all([api('GET','/admin/matches'),api('GET','/admin/lessons')]);ADC.matches=a.matches;ADC.lessons=b.lessons}
  if(k==='logs')ADC.logs=await api('GET','/admin/logs');
  if(k==='dash'){await loadAdm();if(!ADC.users)ADC.users=(await api('GET','/admin/users')).users;if(!ADC.logs)ADC.logs=await api('GET','/admin/logs')}
}catch(e){toast(A().err)}if(route().v==='admin')render(true)}

function vAdmin(){
  const r=route(),o=ADX(),u=r.sub==='u',tab=u?'users':(r.sub||'dash');let body='';
  if(u){if(ADC.did!==r.id){ADC.did=r.id;ADC.detail=null;adLoad('detail')}body=ADC.detail?adUser(ADC.detail):spin()}
  else if(tab==='users'){if(!ADC.users)adLoad('users');body=ADC.users?adUsers():spin()}
  else if(tab==='matches'){if(!ADC.matches)adLoad('matches');body=ADC.matches?adMatches():spin()}
  else if(tab==='reports'){if(!ADM.reports)loadAdm().then(()=>route().v==='admin'&&render(true));body=adReports()}
  else if(tab==='logs'){if(!ADC.logs)adLoad('logs');body=ADC.logs?adLogs():spin()}
  else{if(!ADM.stats||!ADC.users||!ADC.logs)adLoad('dash');body=ADM.stats&&ADC.users?adDash():spin()}
  if(u)return U.pagehead({back:'#/admin/users',title:ADC.detail?ADC.detail.user.name||'–':o.tabs.users})+body;
  return U.pagehead({back:'#/me',title:o.t})+`<nav class="gg-chips gg-scroll" aria-label="${o.t}">${Object.entries(o.tabs).map(([k,v])=>`<a class="gg-chip${k===tab?' on':''}" href="#/admin${k==='dash'?'':'/'+k}"${k===tab?' aria-current="page"':''}>${v}</a>`).join('')}</nav>`+body}
function adDash(){const o=ADX(),su=ADM.stats.signups||[],mx=Math.max(1,...su.map(x=>x.n)),pend=ADC.users.filter(u=>u.teacherStatus==='pending');
  return sect(BX().stats,admInner())+(pend.length?sect(o.pendingT,list(pend.map(adRow)),{note:pend.length}):'')
    +sect(o.signups,su.length?`<div class="gg-card ko-bars">${su.map(x=>`<div title="${x.d}: ${x.n}"><small>${x.n}</small><i style="height:${x.n/mx*100}%"></i><small>${x.d.slice(5)}</small></div>`).join('')}</div>`:callout('info','',o.none))
    +(ADC.logs?sect(o.recentLogin,list(ADC.logs.logins.slice(0,10).map(l=>row({href:'#/admin/u/'+l.uid,title:esc(l.name||l.email),end:fdt(l.at)})))):'')}
const adRow=u=>row({href:'#/admin/u/'+u.id,lead:avatar(u),title:esc(u.name||'–'),sub:`${esc(u.email)}<br>${ADX().last} ${fd(u.lastLogin)}${u.teacherStatus==='pending'&&u.career?'<br>'+esc(u.career.slice(0,90)):''}<span class="ko-badges ko-mt">${roleBadges(u)}${gradeB(u.grade)}${u.suspended?badge(ADX().f.suspended,'ng'):''}</span>`});
function adFilter(u){const f=ADC.f,q=ADC.q.trim().toLowerCase();
  if(q&&!(`${u.name} ${u.email}`.toLowerCase().includes(q)))return false;
  return f==='all'||(f==='student'&&u.role==='student')||(f==='teacher'&&u.role==='teacher'&&u.teacherStatus==='approved')||(f==='pending'&&u.teacherStatus==='pending')||(f==='suspended'&&u.suspended)||(f==='admin'&&u.admin)||(f.startsWith('g-')&&(u.grade||'normal')===f.slice(2))}
function adUsers(){const o=ADX(),l=ADC.users.filter(adFilter);
  return sect('',`<div class="gg-stack"><div class="gg-search">${ic('search')}${input({id:'adQ',type:'search',placeholder:o.search,'aria-label':o.search,value:ADC.q,autocomplete:'off'})}</div>${chips([['all',o.all],...Object.entries(o.f),...Object.entries(o.grades).filter(([k])=>k!=='normal').map(([k,v])=>['g-'+k,v])],'data-af',ADC.f)}<p class="gg-muted gg-small">${o.users(l.length)}</p><div id="adList">${adList()}</div></div>`)}
const adSec=(t,rows)=>sect(t,rows&&rows.length?Array.isArray(rows)?list(rows):rows:callout('info','',ADX().none));
function adUser(d){const o=ADX(),u=d.user,a=A(),k=(n,v)=>v?[n,v]:null;
  return `<div class="gg-stack"><div class="gg-card gg-stack"><div class="gg-hstack ko-peer">${avatar(u,'gg-lg')}<span class="gg-row-main"><b>${esc(u.name||'–')}</b><small>${esc(u.email)}${u.googleName?', '+esc(u.googleName):''}</small><small>${o.created} ${fd(u.createdAt)}, ${o.last} ${fdt(u.lastLogin)}</small></span></div><div class="ko-badges">${roleBadges(u)}${gradeB(u.grade)}${u.suspended?badge(o.f.suspended,'ng'):''}</div></div>
  <div class="gg-card gg-stack">${u.role==='teacher'&&(u.career||u.applyAt)?callout('info',`${APX().careerL} (${APX().appliedAt} ${fd(u.applyAt)})`,nl(u.career||'–')):''}
    ${u.role==='teacher'&&u.teacherStatus==='pending'?field(APX().rejReason,input({id:'adRej',maxlength:300})):''}${u.rejectReason?callout('warn',APX().reason,esc(u.rejectReason)):''}
    <div class="gg-btns">${u.role==='teacher'&&u.teacherStatus!=='approved'?btn(o.approve,{v:'primary','data-ua':'approve'}):''}${u.role==='teacher'&&u.teacherStatus==='pending'?btn(o.reject,{'data-ua':'reject'}):''}${u.role==='teacher'&&!u.admin?btn(o.toStu,{'data-ua':'student'}):''}
      ${u.admin||u.superAdmin?'':u.suspended?btn(o.unsuspend,{'data-ua':'unsuspend'}):btn(o.suspend,{v:'danger','data-ua':'suspend'})}${ME&&ME.superAdmin&&!u.superAdmin?btn(u.admin?o.removeAdmin:o.makeAdmin,{'data-ua':u.admin?'removeAdmin':'makeAdmin'}):''}</div>
    ${field(o.grade,select({id:'adGrade'},Object.entries(o.grades),u.grade))}${field(o.memo,area('memo',u.memo,{id:'adMemo',maxlength:2000}))}${btn(o.memoSave,{id:'adMemoSave'})}</div></div>`
  +sect(o.profile,`<div class="gg-stack"><div class="gg-card">${kv([k(a.level,esc(a.levels[u.level]||'')),k(tr('공부 목적','学ぶ目的'),esc(u.goal)),k(tr('한 줄 소개','ひとこと紹介'),esc(u.bio)),k(tr('자기소개','自己紹介'),nl(u.intro)),u.role==='teacher'?[PX().modeQ,PX()[u.modes||'online']]:null,k(PX().places,(u.places||[]).map(p=>esc(p.name)).join(', ')),k(tr('화상 링크','ビデオ通話リンク'),esc(u.meetUrl||'')),k(tr('자신 있는 분야','得意分野'),esc((u.tags||[]).join(', ')))])||''}</div>${tagChips(u.ptags)}${snsLinks(u.sns)}${mediaBlock(u)}</div>`)
  +adSec(o.tests,d.tests.map(t=>row({title:stepName(t.step),sub:fdt(t.at),end:`${t.score} / ${t.total}`})))
  +sect(o.prog,`<div class="gg-stack">${stats([[o.done,d.progress.done],[o.days,d.progress.days],[o.cards,d.progress.srs]])}${d.progress.mocks.length?mockRows(d.progress.mocks):''}</div>`)
  +adSec(o.matches,d.matches.map(m=>row({href:'#/admin/u/'+m.peer.id,title:esc(m.peer.name),sub:`${o.msgs} ${m.msgs}`,end:stPill(m.status)})))
  +adSec(o.lessons,d.lessons.map(l=>row({title:`${esc(l.teacher)}, ${esc(l.student)}`,sub:`${fdt(l.start)}, ${l.dur}${S_().min}`,end:PX()[l.mode==='offline'?'offline':'online']})))
  +(d.reviewsGot.length||d.reviewsGave.length?adSec(u.role==='teacher'?o.revGot:o.revGave,[...d.reviewsGot,...d.reviewsGave].map(r=>row({title:esc(r.name),sub:`${stars(r.rating)} ${fd(r.at)}<br>${esc(r.text||'')}`}))):'')
  +(d.reports.length?adSec(o.reports,d.reports.map(r=>row({title:tr(`${esc(r.from||'–')} 님이 ${esc(r.to||'–')} 님을 신고`,`${esc(r.from||'–')} が ${esc(r.to||'–')} を通報`),sub:`${fd(r.at)}<br>${esc(r.reason||'')}`,end:badge(r.resolved?o.resolved:o.open,r.resolved?'ok':'warn')}))):'')
  +adSec(o.logins,d.logins.map(l=>row({title:fdt(l.at),sub:esc(l.ua||''),end:esc(l.ip||'')})))}
function adMatches(){const o=ADX(),t=Date.now()/1000,up=ADC.lessons.filter(l=>l.start>t),past=ADC.lessons.filter(l=>l.start<=t);
  const lrow=l=>row({title:`${who(l.teacher.id,l.teacher.name)}, ${who(l.student.id,l.student.name)}`,sub:`${fdt(l.start)}, ${l.dur}${S_().min}, ${l.mode==='offline'?esc(l.place?l.place.name:PX().offline):PX().online}`,end:l.lessonNo?lessonName(l.lessonNo):''});
  return adSec(`${o.matches} ${o.n(ADC.matches.length)}`,ADC.matches.map(m=>row({title:`${who(m.teacher.id,m.teacher.name)}, ${who(m.student.id,m.student.name)}`,sub:`${fd(m.at)}, ${o.msgs} ${m.msgs}`,end:stPill(m.status)})))+adSec(`${o.upcoming} ${o.n(up.length)}`,up.reverse().map(lrow))+adSec(`${o.past} ${o.n(past.length)}`,past.map(lrow))}
function adReports(){const o=ADX();if(!ADM.reports)return spin();
  return adSec(o.reports,ADM.reports.map(r=>row({title:tr(`${who(r.reporter.id,r.reporter.name)} 님이 ${who(r.target.id,r.target.name)} 님을 신고`,`${who(r.reporter.id,r.reporter.name)} が ${who(r.target.id,r.target.name)} を通報`),sub:`${fdt(r.at)}, ${esc(r.target.email||'')}<br>${esc(r.reason||'–')}`,end:r.resolved?badge(o.resolved,'ok'):btn(o.resolve,{sm:true,'data-rres':r.id})})))}
function adLogs(){const o=ADX(),L2=ADC.logs;
  return adSec(o.actions,L2.logs.map(l=>row({title:`${o.act[l.action]||esc(l.action)}${l.target_id?` ${who(l.target_id,l.target_name)}`:''}`,sub:`${esc(l.admin_name||'')}, ${fdt(l.at)}`,end:esc(l.detail&&o.grades[l.detail]?o.grades[l.detail]:l.detail||'')})))
    +adSec(o.loginLog,L2.logins.map(l=>row({href:'#/admin/u/'+l.uid,title:esc(l.name||l.email),sub:`${fdt(l.at)}<br>${esc((l.ua||'').replace(/^Mozilla\/5\.0 \(/,'(').slice(0,60))}`})))}
function bindAdmin(){
  bindAdm();
  const q0=$('#adQ');if(q0)q0.oninput=()=>{ADC.q=q0.value;$('#adList').innerHTML=adList()};
  $$('[data-af]').forEach(b=>b.onclick=()=>{ADC.f=b.dataset.af;render(true)});
  const act=async body=>{try{const u=await api('POST','/admin/users/'+ADC.did,body);if(ADC.detail)ADC.detail.user={...ADC.detail.user,...u};if(ADC.users)ADC.users=ADC.users.map(x=>x.id===u.id?u:x);ADC.logs=null;toast(A().saved);render(true)}catch(e){toast(e.status===403?'403':A().err)}};
  $$('[data-ua]').forEach(b=>b.onclick=()=>{b.disabled=true;act({action:b.dataset.ua,reason:b.dataset.ua==='reject'&&$('#adRej')?$('#adRej').value:undefined})});
  const g=$('#adGrade');if(g)g.onchange=()=>act({action:'grade',grade:g.value});
  const ms=$('#adMemoSave');if(ms)ms.onclick=()=>act({action:'memo',memo:$('#adMemo').value});
}

/* ======================= 선생님 신청 · 대기 ======================= */
const APT={ja:{studentNow:'登録後すぐに学習を始められます',career:'先生の申請：韓国語を教えた経験・資格など（必須）',careerPh:'例）日本の語学教室で3年間講師。TOPIK 6級。初級〜中級の会話レッスンが得意です。',
  appT:'先生の申請',s2:'審査中',waitT:'ただいま審査中です',waitS:d=>`${d} に申請、ふつう1〜3日でお知らせします`,rejT:'今回は承認されませんでした',rejS:'内容を見直して、もう一度申請できます',reason:'理由',
  edit:'申請内容を修正',reapply:'もう一度申請する',withdraw:'申請を取り消して学生として使う',withdrawC:'もう一度押すと学生に切り替わります',prepT:'承認までに準備しておきましょう',prep:{photo:'プロフィール写真',intro:'自己紹介',tags:'タグ',gallery:'紹介写真',video:'自己紹介動画',online:'ビデオ通話リンク・対面の場所'},
  meanwhile:'承認までは学生向けの画面で教材を見られます',approvedT:'先生として承認されました！',applies:n=>`先生の申請 ${n}件`,rejReason:'不承認の理由（申請者に表示）',careerL:'申請内容（経験・資格）',appliedAt:'申請日'},
 ko:{studentNow:'가입하면 바로 공부를 시작할 수 있어요',career:'선생님 신청: 한국어를 가르친 경험·자격 등 (필수)',careerPh:'예) 일본 어학원에서 3년간 강사. TOPIK 6급. 초·중급 회화 수업에 자신 있어요.',
  appT:'선생님 신청',s2:'검토 중',waitT:'지금 검토 중이에요',waitS:d=>`${d} 신청, 보통 1~3일 안에 알려 드려요`,rejT:'이번에는 승인되지 않았어요',rejS:'내용을 보완해서 다시 신청할 수 있어요',reason:'사유',
  edit:'신청 내용 수정',reapply:'다시 신청하기',withdraw:'신청을 취소하고 학생으로 이용',withdrawC:'한 번 더 누르면 학생으로 바뀌어요',prepT:'승인 전에 미리 준비해 두세요',prep:{photo:'프로필 사진',intro:'자기소개',tags:'태그',gallery:'소개 사진',video:'자기소개 영상',online:'화상 링크·대면 장소'},
  meanwhile:'승인 전까지는 학생 화면에서 교재를 볼 수 있어요',approvedT:'선생님으로 승인됐어요!',applies:n=>`선생님 신청 ${n}건`,rejReason:'반려 사유 (신청자에게 보여요)',careerL:'신청 내용 (경험·자격)',appliedAt:'신청일'}};
const APX=()=>APT[LANG];
function applyCard(){
  if(!authed()||!ME||ME.role!=='teacher'||ME.admin||ME.teacherStatus==='approved')return '';
  const o=APX(),u=ME,rej=u.teacherStatus==='rejected',d=u.applyAt?new Date(u.applyAt*1000).toLocaleDateString(loc()):'';
  const chk=[['photo',u.customPicture],['intro',!!(u.intro||u.bio)],['tags',(u.ptags||[]).length>=3],['gallery',(u.gallery||[]).length>0],['video',!!u.video],['online',!!(u.meetUrl||(u.places||[]).length)]];
  return `<div class="gg-card gg-stack"><div class="ko-badges">${badge(o.appT,'accent')}${badge(rej?A().roleBadge.rejected:o.s2,rej?'ng':'warn')}</div><div><h2 class="gg-h3">${rej?o.rejT:o.waitT}</h2><p class="gg-muted">${rej?o.rejS:o.waitS(d)}</p></div>
    ${rej&&u.rejectReason?callout('warn',o.reason,esc(u.rejectReason)):''}
    <div class="gg-stack-s"><b>${o.prepT}</b>${list(chk.map(([k,v],i)=>row({href:'#/me','data-edit':k==='gallery'||k==='video'||k==='photo'?null:1,lead:stepNo(i+1,v?'done':''),title:o.prep[k]})))}</div>
    <p class="gg-muted gg-small">${o.meanwhile}</p>${btns(btn(rej?o.reapply:o.edit,{v:rej?'primary':'',href:'#/me','data-edit':1}),btn(o.withdraw,{v:'ghost',id:'apW'}))}</div>`}
function bindApply(){
  const w=$('#apW');if(w)w.onclick=async()=>{if(!armed('apw',w,APX().withdrawC))return;try{setMe(await api('POST','/me/withdraw'));render(true)}catch(e){toast(A().err)}};
  $$('#app [data-edit]').forEach(a=>a.onclick=()=>{editMe=true;if(route().v==='me'){render(true);scrollTo(0,0)}});
}
// 승인/반려 알림을 받으면 즉시 반영
async function roleChanged(){meAt=0;const was=ME&&ME.view;await refreshMe();if(ME&&was!=='teacher'&&ME.view==='teacher'){toast(APX().approvedT)}}

const adList=()=>{const l=ADC.users.filter(adFilter);return l.length?list(l.map(adRow)):callout('info','',ADX().none)};
const who=(id,n)=>`<a class="gg-link" href="#/admin/u/${id}">${esc(n||'–')}</a>`;
