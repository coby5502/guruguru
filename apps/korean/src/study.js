/* ======================= 진도 동기화 · 복습(간격 반복) · 연속 학습 · TOPIK 모의고사 · 학생 진도(선생님) · 장소(지도) ======================= */
const ST2={
ja:{rev:'復習',revT:'復習カード',revLead:'間違えた問題と覚えた単語を、忘れるころにもう一度。',
 know:'わかった',dont:'わからなかった',show:'答えを見る',revDone:n=>`${n}枚 復習しました！`,again:'つづけて復習',total:n=>`登録カード ${n}枚`,
 mock:'TOPIK模擬テスト',mockS:'本番のように時間をはかって解く',mockLead:'このコースの問題から本番形式で出題します（参考スコア）。途中で答えは表示されません。',mI:'TOPIK I（1・2級）',mII:'TOPIK II（3〜6級）',mIs:'ステップ1〜3、40問、40分',mIIs:'ステップ4〜6、50問、50分',
 left:'残り',next:'次へ',res:'模擬テスト結果',est:l=>l?`推定：${l}級相当`:'推定：級外（もう少し！）',byStep:'ステップ別の正答率',mHist:'これまでの記録',ref:'コースの問題から作った参考スコアです。',
 sp:'学習の進度',spLast:'最近終えたレッスン',spQuiz:'クイズ平均',spWeak:'苦手な項目',spMock:'模擬テスト',spNone:'まだ同期された記録がありません',spUpd:'最終更新',
 },
ko:{rev:'복습',revT:'복습 카드',revLead:'틀린 문제와 외운 단어를 잊을 때쯤 다시 보여 줘요.',
 know:'알았어요',dont:'몰랐어요',show:'답 보기',revDone:n=>`${n}장 복습했어요!`,again:'이어서 복습',total:n=>`등록 카드 ${n}장`,
 mock:'TOPIK 모의고사',mockS:'실전처럼 시간을 재고 풀기',mockLead:'이 코스의 문제로 실전 형식으로 출제해요 (참고 점수). 풀이 중에는 정답이 보이지 않아요.',mI:'TOPIK I (1·2급)',mII:'TOPIK II (3~6급)',mIs:'스텝 1~3, 40문제, 40분',mIIs:'스텝 4~6, 50문제, 50분',
 left:'남은 시간',next:'다음',res:'모의고사 결과',est:l=>l?`추정: ${l}급 수준`:'추정: 급수 외 (조금만 더!)',byStep:'스텝별 정답률',mHist:'지난 기록',ref:'코스 문제로 만든 참고 점수예요.',
 sp:'학습 진도',spLast:'최근 끝낸 레슨',spQuiz:'퀴즈 평균',spWeak:'약한 항목',spMock:'모의고사',spNone:'아직 동기화된 기록이 없어요',spUpd:'마지막 업데이트',
 }};
const S2=()=>ST2[LANG];
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const SRS_INT=[0,1,3,7,14,30,60];

/* ---------- 진도 동기화 ---------- */
const SYNC_KEYS=['done','visited','test','srs','qbest','mocks','days'];
function progLocal(){const got={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^kk-got-\d+$/.test(k))got[k.slice(7)]=store.get(k.slice(3),[])}}catch(e){}
  const o={got};SYNC_KEYS.forEach(k=>o[k]=store.get(k,k==='visited'||k==='srs'||k==='qbest'?{}:k==='test'?null:[]));return o}
function progMerge(a,b){
  const u=(x,y)=>[...new Set([...(x||[]),...(y||[])])];
  const o={done:u(a.done,b.done).sort((x,y)=>x-y),visited:{},got:{},srs:{...(a.srs||{})},qbest:{...(a.qbest||{})},days:u(a.days,b.days).sort((x,y)=>x-y).slice(-500)};
  for(const v of [a.visited||{},b.visited||{}])for(const n in v)o.visited[n]={...(o.visited[n]||{}),...v[n]};
  for(const g of [a.got||{},b.got||{}])for(const n in g)o.got[n]=u(o.got[n],g[n]);
  for(const k in b.srs||{})if(!o.srs[k]||(b.srs[k].t||0)>(o.srs[k].t||0))o.srs[k]=b.srs[k];
  for(const k in b.qbest||{})o.qbest[k]=Math.max(o.qbest[k]||0,b.qbest[k]);
  const ta=a.test,tb=b.test;o.test=!ta?tb||null:!tb?ta:(ta.at>=tb.at?ta:tb);
  const ms={};[...(a.mocks||[]),...(b.mocks||[])].forEach(m=>{if(m&&m.at)ms[m.at+m.type]=m});o.mocks=Object.values(ms).sort((x,y)=>x.at-y.at).slice(-40);
  return o}
/* 허브(/)에 보여 줄 요약: 서버에도 보내고, 로그인 전에도 보이도록 localStorage 에도 둠 */
function progSummary(o){const s={done:(o.done||[]).length,total:L.length,streak:streak(),days:(o.days||[]).length,last:Math.max(0,...(o.done||[]))||null,at:Date.now()};try{localStorage.setItem('gg:sum:korean',JSON.stringify(s))}catch(e){}return s}
let syncing=false,pushT=0,lastPushed='';
function progApply(o){
  done.splice(0,done.length,...o.done);rawSet('done',o.done);
  for(const n in o.visited)visited[n]=o.visited[n];rawSet('visited',visited);
  for(const n in o.got)rawSet('got-'+n,o.got[n]);
  ['test','srs','qbest','mocks','days'].forEach(k=>rawSet(k,o[k]));
}
const rawSet=(k,v)=>{try{localStorage.setItem('kk-'+k,JSON.stringify(v))}catch(e){}};
async function progSync(){
  if(!authed()||AUTH!=='in'||syncing||!navigator.onLine)return;syncing=true;
  try{const r=await api('GET','/progress/korean'),loc0=progLocal(),m=progMerge(loc0,r.data||{});
    const before=JSON.stringify(loc0);progApply(m);const js=JSON.stringify(m);
    if(js!==JSON.stringify(r.data||{})){await api('PUT','/progress/korean',{data:m,summary:progSummary(m)});}else progSummary(m);
    lastPushed=js;if(before!==JSON.stringify(progLocal())&&route().v!=='print')render(true)}
  catch(e){}
  syncing=false}
function progPushSoon(){clearTimeout(pushT);pushT=setTimeout(async()=>{const d=progLocal(),js=JSON.stringify(d),sum=progSummary(d);if(!authed()||AUTH!=='in'||js===lastPushed)return;try{await api('PUT','/progress/korean',{data:d,summary:sum});lastPushed=js}catch(e){}},2500)}
let hooked=false;function hookStore(){if(hooked)return;hooked=true;const set0=store.set;store.set=(k,v)=>{set0(k,v);if(SYNC_KEYS.includes(k)||/^got-\d+$/.test(k))progPushSoon()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')progSync()});

/* ---------- 연속 학습 · 복습 ---------- */
function markDay(){const d=store.get('days',[]),t=today();if(d[d.length-1]!==t){d.push(t);store.set('days',d.slice(-500))}}
function streak(){const d=new Set(store.get('days',[]));let t=today();if(!d.has(t))t--;let n=0;while(d.has(t)){n++;t--}return n}
function srsAdd(key,box=0){const s=store.get('srs',{});if(s[key]&&box===0){s[key].b=0;s[key].d=today();s[key].n=(s[key].n||0)+1;s[key].t=Date.now()}else if(!s[key])s[key]={b:box,d:today()+SRS_INT[box],n:box?0:1,t:Date.now()};else return;store.set('srs',s)}
function srsAddWords(no){const l=L.find(x=>x.no===no);if(!l)return;const s=store.get('srs',{});let ch=0;words(V(l)).forEach(w=>{const k='w:'+w.k;if(!s[k]){s[k]={b:1,d:today()+1,n:0,t:Date.now()};ch=1}});if(ch)store.set('srs',s)}
const srsDue=()=>{const s=store.get('srs',{}),t=today();return Object.keys(s).filter(k=>s[k].d<=t).sort((a,b)=>s[a].d-s[b].d||s[b].n-s[a].n)};
function srsItem(key){
  if(key.startsWith('w:')){const k=key.slice(2),w=ALLW.find(x=>x.k===k);return w?{type:'w',w}:null}
  const m=/^q:(\d+):(\d+)$/.exec(key);if(!m)return null;const l=L.find(x=>x.no===+m[1]);if(!l)return null;const q=V(l).quiz[+m[2]];return q?{type:'q',q,no:+m[1]}:null}
let RV=null;
/* 복습 중인 카드. 보기 순서는 한 카드에 답하는 동안 바뀌지 않게 붙잡아 둠 */
function rvItem(){const k=RV.keys[RV.i];if(RV.it&&RV.it.k===k+LANG)return RV.it.v;const v=srsItem(k);if(v&&v.type==='q')v.q=mixQ(v.q);RV.it={k:k+LANG,v};return v}

const mockCard=()=>row({href:'#/mock',lead:ic('clock'),title:S2().mock,sub:S2().mockS});
function vReview(){
  const o=S2(),n=srsDue().length,tot=Object.keys(store.get('srs',{})).length;
  if(!RV)return U.pagehead({back:'#/',title:o.revT,sub:o.revLead})+sect('',stats([[tr('오늘 복습','今日の復習'),n],[tr('등록 카드','登録カード'),tot],[tr('연속 학습','連続学習'),tr(`${streak()}일`,`${streak()}日`)]]))
    +sect('',n?btn(tr(`${Math.min(20,n)}장 복습하기`,`${Math.min(20,n)}枚を復習する`),{v:'primary',block:true,id:'rvGo'}):empty('check',tr('지금 복습할 카드가 없어요','いま復習するカードはありません'),tr('레슨과 퀴즈를 하면 자동으로 추가돼요.','レッスンやクイズを進めると自動で追加されます。'),btn(tr('레슨 하러 가기','レッスンへ'),{href:'#/l/'+L[nextIdx()].no})));
  if(RV.i>=RV.keys.length)return result(RV.ok/Math.max(1,RV.done)*100,tr(`${RV.done}장 중 ${RV.ok}장을 기억했어요`,`${RV.done}枚中 ${RV.ok}枚 覚えていました`),'',(n?btn(o.again,{v:'primary',id:'rvMore'}):'')+btn(tr('끝내기','終わる'),{v:n?'ghost':'primary','data-q':'exit'}));
  const it=rvItem();if(!it){RV.i++;return vReview()}
  if(it.type==='w')return qhead(RV.i,RV.keys.length,ibtn('speaker',tr('듣기','聞く'),{'data-say':it.w.k}))+flash(it.w,RV.open)+actionbar(RV.open?btn(o.dont,{'data-g':'0'})+btn(o.know,{v:'primary','data-g':'1'}):btn(o.show,{v:'primary','data-d':'flip'}));
  const q=it.q,ans=RV.ans;
  return qhead(RV.i,RV.keys.length)+`<div class="gg-question"><small>${lessonName(it.no)}</small>${esc(q.q)}</div>`+answers(q.o,j=>ans==null?'':j===q.a?'ok':j===ans?'ng':'dim',ans!=null)+(ans!=null?feedback(ans===q.a,q.e):'')+'<div class="ko-gap"></div>'
    +actionbar(btn(ans==null?tr('건너뛰기','スキップ'):tr('다음','次へ'),{v:ans==null?'':'primary',id:'rvNext'}));
}
function srsGrade(key,ok){const s=store.get('srs',{}),x=s[key];if(!x)return;if(ok){x.b=Math.min(SRS_INT.length-1,(x.b||0)+1);x.d=today()+SRS_INT[x.b]}else{x.b=0;x.n=(x.n||0)+1;x.d=today()+1}x.t=Date.now();store.set('srs',s);markDay()}
function bindReview(){
  bindSay($('#app'));const x=$('#app [data-q=exit]');if(x)x.onclick=()=>{const end=RV.i>=RV.keys.length;RV=null;if(end)homeBack();else render(true)};
  const g=$('#rvGo')||$('#rvMore');if(g)g.onclick=()=>{RV={keys:srsDue().slice(0,20),i:0,done:0,ok:0,open:false,ans:null};render(true);scrollTo(0,0)};
  if(!RV||RV.i>=RV.keys.length)return;const key=RV.keys[RV.i],it=rvItem();
  const flip=()=>{RV.open=!RV.open;render(true);if(RV.open)say(it.w.k)},gr=ok=>{srsGrade(key,ok);RV.i++;RV.done++;if(ok)RV.ok++;RV.open=false;render(true)};
  const pickA=j=>{if(RV.ans!=null||j>=it.q.o.length)return;RV.ans=j;const ok=j===it.q.a;srsGrade(key,ok);RV.done++;if(ok)RV.ok++;if(isKo(it.q.o[it.q.a]))say(it.q.o[it.q.a]);render(true)};
  const next=()=>{RV.i++;RV.ans=null;render(true);scrollTo(0,0)};
  $$('#app [data-d]').forEach(b=>b.onclick=flip);$$('#app [data-g]').forEach(b=>b.onclick=()=>gr(b.dataset.g==='1'));$$('#app [data-j]').forEach(b=>b.onclick=()=>pickA(+b.dataset.j));
  const n=$('#rvNext');if(n)n.onclick=next;
  ACT=it.type==='w'?{flip,yes:()=>RV.open&&gr(true),no:()=>RV.open&&gr(false)}:{pick:pickA,enter:()=>RV.ans!=null&&next()};
}

/* ---------- TOPIK 모의고사 ---------- */
let MK=null;
const MKT={I:{steps:[1,2,3],n:40,min:40,lv:[[.7,2],[.4,1]]},II:{steps:[4,5,6],n:50,min:50,lv:[[.77,6],[.63,5],[.5,4],[.4,3]]}};
function mockStart(type){const c=MKT[type],per=Math.ceil(c.n/c.steps.length);let qs=[];c.steps.forEach(s=>pick(stepPool(s),per).forEach(q=>qs.push({...q,step:s,src:stepName(s)})));qs=pick(qs,c.n);
  MK=newQuiz(qs,{exam:true,type,deadline:Date.now()+c.min*6e4,onExit:()=>{const e=MK.end;MK=null;if(e)homeBack();else render(true)},onRetry:(its,wrong)=>{if(!wrong)return mockStart(type);MK=newQuiz(its,{type,onExit:()=>{MK=null;render(true)},onRetry:x=>{MK=newQuiz(x,{type,onExit:MK.onExit,onRetry:MK.onRetry})}})},onFinish:mockFinish,
    note:q=>`TOPIK ${type}, ${S2().est(q.lvl)}`,after:q=>sect(S2().byStep,table([tr('스텝','ステップ'),tr('정답','正解'),tr('정답률','正答率')],Object.entries(q.by).map(([s,b])=>[stepName(s),`${b[0]} / ${b[1]}`,Math.round(b[0]/b[1]*100)+'%']),true)+`<p class="gg-caption ko-mt">${S2().ref.replace('※ ','').replace('※','')}</p>`)})}

function mockFinish(q){const c=MKT[q.type],by=q.by={};let sc=0;q.items.forEach((it,i)=>{const b=by[it.step]=by[it.step]||[0,0];b[1]++;if(q.end[i]){sc++;b[0]++}});
  const r=sc/q.items.length;q.lvl=(c.lv.find(x=>r>=x[0])||[0,0])[1];
  const ms=store.get('mocks',[]);ms.push({type:q.type,score:sc,total:q.items.length,lvl:q.lvl,at:Math.floor(Date.now()/1000)});store.set('mocks',ms.slice(-40));markDay()}
function vMock(){
  if(MK)return quizHTML(MK);const o=S2(),hist=store.get('mocks',[]).slice(-6).reverse();
  return U.pagehead({back:'#/',title:o.mock,sub:o.mockLead})+sect(tr('시험 고르기','試験を選ぶ'),list([['I',o.mI,o.mIs],['II',o.mII,o.mIIs]].map(([k,t,s])=>row({button:true,'data-mk':k,lead:ic('clock'),title:t,sub:s}))))
    +(hist.length?sect(o.mHist,mockRows(hist)):'')+`<p class="gg-caption ko-mt">${o.ref.replace(/^※ ?/,'')}</p>`}
function bindMock(){$$('#app [data-mk]').forEach(b=>b.onclick=()=>{mockStart(b.dataset.mk);render(true);scrollTo(0,0)});if(MK)bindQuiz(MK)}

/* ---------- 선생님: 학생 진도 ---------- */
let SP={id:0,d:null,err:false};
async function loadSP(id){SP={id,d:null,err:false};try{SP.d=await api('GET',`/students/${id}/progress`)}catch(e){SP.err=true}if(route().v==='student')render(true)}
function vStudent(id){
  const o=S2(),head=U.pagehead({back:'#/lessons',title:o.sp});if(SP.id!==id)loadSP(id);if(SP.err)return head+errBox();if(!SP.d)return head+spin();
  const d=SP.d.data||{},st=SP.d.student,dn=d.done||[],qb=d.qbest||{},qv=Object.values(qb),srs=d.srs||{};
  const weak=Object.entries(srs).filter(([k,v])=>v.n>0).sort((a,b)=>b[1].n-a[1].n).slice(0,8).map(([k,v])=>{const it=srsItem(k);return it?[it.type==='w'?`${it.w.k} (${it.w.m})`:it.q.q,it.type==='w'?'':T().no(it.no),v.n]:null}).filter(Boolean),ms=(d.mocks||[]).slice(-5).reverse();
  return head+`<div class="gg-card">${peerHead(st)}</div>`+(!SP.d.updatedAt?empty('chart',o.spNone):sect('',stats([[tr('완료한 레슨','修了レッスン'),dn.length],[o.spQuiz,qv.length?Math.round(qv.reduce((a,b)=>a+b,0)/qv.length*100)+'%':'–'],[tr('공부한 날','学習日数'),(d.days||[]).length]]))
    +(dn.length?sect(o.spLast,list(dn.slice(-8).reverse().map(n=>{const l=L.find(x=>x.no===n);return l?row({href:'#/l/'+n,title:esc(V(l).title),sub:lessonName(n),end:qb[n]!=null?Math.round(qb[n]*100)+'%':''}):''}))):'')
    +(weak.length?sect(o.spWeak,list(weak.map(w=>row({title:esc(w[0]),sub:w[1],end:tr(`${w[2]}번 틀림`,`${w[2]}回ミス`)})))):'')+(ms.length?sect(o.spMock,mockRows(ms)):'')
    +`<p class="gg-caption ko-mt">${o.spUpd}: ${new Date(SP.d.updatedAt*1000).toLocaleString(loc())}</p>`)}

/* ---------- 장소 · 지도 (Leaflet + OpenStreetMap, 검색은 Nominatim) ---------- */
const PL_={ja:{online:'オンライン',offline:'対面',both:'オンライン・対面',modeQ:'レッスンの形式',places:'レッスンできる場所',addPlace:'場所を追加',pickT:'場所をえらぶ',search:'駅名・店名・住所で検索',searchB:'検索',here:'現在地',tap:'地図をタップしてピンを立てることもできます',pname:'場所の名前（例：博多駅前のカフェ）',use:'この場所にする',none:'結果がありません',map:'地図',enter:'入室する',noPlace:'場所を選んでください',url:'ビデオ通話リンク（任意）',urlPh:'未入力ならプロフィールのリンク、なければ自動で作成',meetUrl:'いつものビデオ通話リンク（Zoom・Google Meetなど）',intro:'自己紹介（生徒に表示）',tags:'得意分野（カンマ区切り）',tagsPh:'例）会話, 発音, TOPIK',profile:'プロフィールを見る',all:'すべて',del:'削除',cancel:'閉じる',saved:'場所を保存しました',far:'地図を読み込めませんでした'},
 ko:{online:'온라인',offline:'대면',both:'온라인·대면',modeQ:'수업 방식',places:'수업 가능한 장소',addPlace:'장소 추가',pickT:'장소 고르기',search:'역 이름·가게 이름·주소로 검색',searchB:'검색',here:'현재 위치',tap:'지도를 눌러 핀을 꽂을 수도 있어요',pname:'장소 이름 (예: 하카타역 앞 카페)',use:'이 장소로 정하기',none:'결과가 없어요',map:'지도',enter:'입장하기',noPlace:'장소를 골라 주세요',url:'화상 통화 링크 (선택)',urlPh:'비워 두면 프로필 링크, 없으면 자동으로 만들어요',meetUrl:'자주 쓰는 화상 통화 링크 (Zoom·Google Meet 등)',intro:'자기소개 (학생에게 보여요)',tags:'잘하는 분야 (쉼표로 구분)',tagsPh:'예) 회화, 발음, TOPIK',profile:'프로필 보기',all:'전체',del:'삭제',cancel:'닫기',saved:'장소를 저장했어요',far:'지도를 불러오지 못했어요'}};
const PX=()=>PL_[LANG];
const gmap=p=>`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
const modeChip=s=>s.mode==='offline'&&s.place?badge(s.place.name,'','map'):badge(PX().online,'','video');
const modesBadges=m=>(m!=='offline'?badge(PX().online,'','video'):'')+(m!=='online'?badge(PX().offline,'','map'):'');
let leafP=null;
function loadLeaflet(){if(window.L_&&window.L_.map)return Promise.resolve(window.L_);if(leafP)return leafP;
  leafP=new Promise((res,rej)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(c);
    const keep=window.L;const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
    s.onload=()=>{window.L_=window.L;if(keep!==undefined)window.L=keep;res(window.L_)};s.onerror=()=>{leafP=null;rej(new Error('leaflet'))};document.head.appendChild(s)});
  return leafP}
function tiles(Lf,map){Lf.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map)}
const pinIcon=Lf=>Lf.divIcon({className:'ko-pin',html:ic('flag'),iconSize:[32,32],iconAnchor:[8,30]});
async function miniMap(el,places){
  if(!el||!places.length)return;try{const Lf=await loadLeaflet();if(!el.isConnected)return;const map=Lf.map(el,{scrollWheelZoom:false,attributionControl:true});tiles(Lf,map);
    const ms=places.map(p=>Lf.marker([p.lat,p.lng],{icon:pinIcon(Lf),title:p.name}).addTo(map).bindPopup(`<b>${esc(p.name)}</b><br>${esc(p.addr||'')}<br><a href="${gmap(p)}" target="_blank" rel="noopener">Google Maps</a>`));
    if(ms.length===1)map.setView([places[0].lat,places[0].lng],15);else map.fitBounds(Lf.latLngBounds(places.map(p=>[p.lat,p.lng])).pad(.25))}
  catch(e){el.innerHTML=`<p class="gg-caption">${PX().far}</p>`}
}
// 장소 고르기 (전체 화면 시트)
function pickPlace(start){return new Promise(async resolve=>{
  const o=PX();let res=null;
  const s=U.sheet({title:o.pickT,onClose:()=>resolve(res),html:`<div class="gg-stack"><form class="gg-hstack ko-inline" data-f>${input({name:'q',type:'search',placeholder:o.search,'aria-label':o.search,enterkeyhint:'search',autocomplete:'off'})}${btn(o.searchB,{type:'submit'})}</form>
    <div data-r></div><div class="ko-map" data-m></div><p class="gg-caption">${o.tap}</p>${btn(o.here,{sm:true,'data-here':true,icon:'target'})}
    ${field(tr('장소 이름','場所の名前'),input({name:'name',maxlength:60,placeholder:o.pname,'data-n':true}),'<span data-a></span>')}${btn(o.use,{v:'primary',block:true,'data-ok':true,disabled:true})}</div>`});
  const ov=s.el,close=v=>{res=v;s.close()};
  let sel=start?{...start}:null,map,mk,Lf;
  const nm=ov.querySelector('[data-n]'),ad=ov.querySelector('[data-a]'),ok=ov.querySelector('[data-ok]'),rs=ov.querySelector('[data-r]');
  const upd=()=>{ok.disabled=!(sel&&nm.value.trim());ad.textContent=sel&&sel.addr?sel.addr:''};nm.oninput=upd;
  const place=(lat,lng,name,addr,zoom)=>{sel={lat,lng,name:name||nm.value,addr:addr||''};if(name&&!nm.value)nm.value=name.slice(0,60);
    if(map){if(mk)mk.setLatLng([lat,lng]);else mk=Lf.marker([lat,lng],{icon:pinIcon(Lf),draggable:true,title:tr('고른 장소','選んだ場所')}).addTo(map).on('dragend',e=>{const p=e.target.getLatLng();reverse(p.lat,p.lng)});map.setView([lat,lng],zoom||Math.max(map.getZoom(),16))}upd()};
  const nomi=async(path,qs)=>{const r=await fetch(`https://nominatim.openstreetmap.org/${path}?format=jsonv2&accept-language=${LANG==='ko'?'ko,ja':'ja'}&${qs}`);return r.json()};
  const reverse=async(lat,lng)=>{sel={...(sel||{}),lat,lng};upd();try{const j=await nomi('reverse',`lat=${lat}&lon=${lng}&zoom=18`);sel.addr=j.display_name||'';if(!nm.value&&j.name)nm.value=j.name.slice(0,60);upd()}catch(e){}};
  ov.querySelector('[data-f]').onsubmit=async e=>{e.preventDefault();const v=e.target.q.value.trim();if(!v)return;rs.innerHTML=spin();
    try{const j=await nomi('search',`q=${encodeURIComponent(v)}&limit=6&countrycodes=jp,kr`);
      rs.innerHTML=j.length?list(j.map((x,i)=>row({button:true,'data-i':i,title:esc(x.name||x.display_name.split(',')[0]),sub:esc(x.display_name)}))):callout('info','',o.none);
      rs.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const x=j[+b.dataset.i];rs.innerHTML='';nm.value='';place(+x.lat,+x.lon,x.name||x.display_name.split(',')[0],x.display_name,17)})}
    catch(err){rs.innerHTML=callout('ng','',S_().err)}};
  ov.querySelector('[data-here]').onclick=()=>navigator.geolocation&&navigator.geolocation.getCurrentPosition(p=>{nm.value='';place(p.coords.latitude,p.coords.longitude,'','',17);reverse(p.coords.latitude,p.coords.longitude)},()=>toast(o.none),{timeout:8000});
  ok.onclick=()=>close({...sel,name:nm.value.trim()});
  try{Lf=await loadLeaflet();map=Lf.map(ov.querySelector('[data-m]'));tiles(Lf,map);
    const c=start||(ME&&ME.places&&ME.places[0])||{lat:33.5902,lng:130.4207};map.setView([c.lat,c.lng],start?16:13);
    if(start){nm.value=start.name||'';place(start.lat,start.lng,start.name,start.addr,16)}
    map.on('click',e=>{reverse(e.latlng.lat,e.latlng.lng);place(e.latlng.lat,e.latlng.lng,'',sel&&sel.addr)});
    setTimeout(()=>map.invalidateSize(),350)}
  catch(e){ov.querySelector('[data-m]').innerHTML=callout('ng','',o.far)}
})}

/* ---------- 선생님 프로필 페이지 ---------- */
let TP={id:0,d:null,err:false};
async function loadTP(id){TP={id,d:null,err:false};try{TP.d=await api('GET','/teachers/'+id)}catch(e){TP.err=true}if(route().v==='teacher')render(true)}
function vTeacher(id){
  const o=S_(),p=PX(),head=U.pagehead({back:'#/lessons',title:tr('선생님 프로필','先生のプロフィール')});if(TP.id!==id)loadTP(id);if(TP.err)return head+errBox();if(!TP.d)return head+spin();
  const x=TP.d,by={};(x.upcoming||[]).forEach(s=>{const k=fDay(s.start);(by[k]=by[k]||[]).push(s)});
  return head+`<div class="gg-stack"><div class="gg-hstack ko-peer">${avatar(x,'gg-lg')}<span class="gg-row-main"><b class="gg-h2">${esc(x.name)}</b>${x.rating!=null?`<small>${stars(x.rating)} ${x.rating} (${BX().revN(x.reviews)})</small>`:''}</span></div>
    ${x.bio?`<p>${esc(x.bio)}</p>`:''}<div class="ko-badges">${modesBadges(x.modes)}${(x.tags||[]).map(t=>badge(t)).join('')}${commonN(x.ptags)&&ME.id!==x.id?badge(PFX().common(commonN(x.ptags)),'accent'):''}</div>${tagChips(x.ptags)}${snsLinks(x.sns)}${mediaBlock(x)}${x.intro?`<p>${nl(x.intro)}</p>`:''}
    ${x.match?btn(`${o.chat} (${o.st[x.match.status]})`,{v:'primary',block:true,icon:'chat',href:'#/chat/'+x.match.id}):isStudentMe()?applyForm(x.id):''}</div>`
  +(x.places&&x.places.length?sect(p.places,`<div class="gg-stack-s"><div class="ko-map" id="tpMap"></div>${list(x.places.map(placeRow))}</div>`):'')
  +(Object.keys(by).length?sect(o.free(x.freeSlots),list(Object.entries(by).slice(0,7).map(([k,ls])=>row({title:k,sub:ls.map(s=>`${fTime(s.start)} ${s.mode==='offline'&&s.place?esc(s.place.name):p.online}`).join('<br>')})))):'')
  +revBlock(x.id)}
function bindTeacher(){if(TP.d)miniMap($('#tpMap'),TP.d.places||[]);bindLessons();bindRev()}

/* ---------- 푸시 알림 설정 ---------- */
const NT={ja:{t:'通知',on:'プッシュ通知をオンにする',off:'通知をオフにする',onS:'メッセージ・予約・レッスン前のリマインダーをお知らせします',enabled:'通知はオンです ',denied:'通知がブロックされています。ブラウザの設定から許可してください',ios:'iPhoneでは「ホーム画面に追加」したアプリから通知をオンにできます',unsup:'このブラウザは通知に対応していません'},
 ko:{t:'알림',on:'푸시 알림 켜기',off:'알림 끄기',onS:'메시지·예약·레슨 전 리마인더를 알려 드려요',enabled:'알림이 켜져 있어요 ',denied:'알림이 차단돼 있어요. 브라우저 설정에서 허용해 주세요',ios:'iPhone에서는 "홈 화면에 추가"한 앱에서 알림을 켤 수 있어요',unsup:'이 브라우저는 알림을 지원하지 않아요'}};
const NX=()=>NT[LANG];
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let PUSHST=null;
async function pushState(){if(!pushOK())return 'unsup';if(Notification.permission==='denied')return 'denied';try{const r=await navigator.serviceWorker.getRegistration();const s=r&&await r.pushManager.getSubscription();return s?'on':'off'}catch(e){return 'off'}}
function pushCard(){if(!lessonsOn())return '';const o=NX(),st=PUSHST;
  if(st===null){pushState().then(v=>{PUSHST=v;const el=$('#pushBox');if(el)el.outerHTML=pushCard();bindPush()});return '<div id="pushBox"></div>'}
  return `<div class="gg-card" id="pushBox"><div class="gg-hstack ko-peer">${ic('bell')}<span class="gg-row-main"><b>${st==='on'?o.enabled:o.t}</b><small>${st==='denied'?o.denied:st==='unsup'?(isIOS&&!standalone()?o.ios:o.unsup):o.onS}</small></span>${st==='off'?btn(tr('켜기','オン'),{sm:true,id:'pushOn'}):st==='on'?btn(tr('끄기','オフ'),{sm:true,id:'pushOff'}):''}</div></div>`}
const b64ab=s=>{const b=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
function bindPush(){
  const on=$('#pushOn');if(on)on.onclick=async()=>{on.disabled=true;try{
    if(await Notification.requestPermission()!=='granted'){PUSHST='denied';render(true);return}
    const reg=await navigator.serviceWorker.ready,{key}=await api('GET','/push');
    const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ab(key)});
    await api('POST','/push',{...sub.toJSON(),test:LANG});PUSHST='on';render(true)}catch(e){on.disabled=false;toast(A().err)}};
  const off=$('#pushOff');if(off)off.onclick=async()=>{try{const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();if(s){await api('DELETE','/push',{endpoint:s.endpoint});await s.unsubscribe()}PUSHST='off';render(true)}catch(e){toast(A().err)}};
}

/* ---------- 수업 기록 · 숙제 ---------- */
const NO={ja:{t:'レッスン記録',empty:'まだ終わったレッスンはありません',summary:'今日やったこと',good:'よかった点',hw:'宿題',save:'保存',hwSubmit:'宿題を提出',hwPh:'宿題の答えを書いてください',photo:'写真を添付',fb:'先生からのフィードバック',fbPh:'フィードバックを書く',fbSave:'フィードバックを送る',noNote:'先生の記録を待っています',submitted:'提出済み',todoT:'記録を書くレッスン',todoS:'提出する宿題',open:'記録を見る',sent:'送信しました',upcoming:'予定'},
 ko:{t:'수업 기록',empty:'아직 끝난 레슨이 없어요',summary:'오늘 한 내용',good:'잘한 점',hw:'숙제',save:'저장',hwSubmit:'숙제 제출',hwPh:'숙제 답을 써 주세요',photo:'사진 첨부',fb:'선생님 피드백',fbPh:'피드백 쓰기',fbSave:'피드백 보내기',noNote:'선생님 기록을 기다리고 있어요',submitted:'제출함',todoT:'기록을 쓸 레슨',todoS:'제출할 숙제',open:'기록 보기',sent:'보냈어요',upcoming:'예정'}};
const NOX=()=>NO[LANG];
let NTS={id:0,d:null,err:false};
async function loadNotes(id){try{NTS={id,d:await api('GET',`/matches/${id}/notes`),err:false}}catch(e){NTS={id,d:null,err:true}}if(route().v==='notes')render(true)}
function vNotes(id){
  const o=NOX(),head=U.pagehead({back:'#/chat/'+id,title:o.t});if(NTS.id!==id){NTS={id,d:null,err:false};loadNotes(id)}
  if(NTS.err)return head+errBox();if(!NTS.d)return head+spin();
  const t=NTS.d.match.side==='teacher',ns=NTS.d.notes.filter(n=>n.booked),part=(k,v)=>v?`<div><h3 class="gg-h3">${k}</h3><p>${nl(v)}</p></div>`:'';
  return head+`<div class="gg-stack"><div class="gg-card">${peerHead(NTS.d.match.peer,ibtn('chat',S_().chat,{href:'#/chat/'+id}))}</div>`+(ns.length?ns.map(n=>`<div class="gg-card gg-stack" data-id="${n.id}">
    <div class="gg-stack-s"><h2 class="gg-h3">${fDay(n.start)} ${fTime(n.start)}</h2><div class="ko-badges">${badge(n.dur+S_().min)}${modeChip(n)}</div></div>${n.lessonNo?btn(lessonName(n.lessonNo),{sm:true,icon:'book',href:'#/l/'+n.lessonNo}):''}
    ${t?`<form class="gg-stack ntf" data-id="${n.id}">${field(o.summary,area('summary',n.summary,{maxlength:2000}))}${field(o.good,area('good',n.good,{maxlength:1000}))}${field(o.hw,area('homework',n.homework,{maxlength:1000}))}${btn(o.save,{type:'submit'})}</form>`
      :n.noteAt?part(o.summary,n.summary)+part(o.good,n.good)+part(o.hw,n.homework):callout('info','',n.start>Date.now()/1000?o.upcoming:o.noNote)}
    ${n.homework||n.hwAt?(t?`<div class="gg-stack-s"><h3 class="gg-h3">${o.hw} ${n.hwAt?badge(o.submitted,'ok'):badge(tr('미제출','未提出'))}</h3>${n.hwText?`<p>${nl(n.hwText)}</p>`:''}${n.hwImage?`<img class="ko-img" src="${esc(n.hwImage)}" alt="${o.hw}">`:''}</div>`
        :`<form class="gg-stack-s hwf" data-id="${n.id}">${field(o.hwSubmit,area('text',n.hwText,{maxlength:3000,placeholder:o.hwPh}))}${n.hwAt?`<div>${badge(o.submitted,'ok')}</div>`:''}${n.hwImage?`<img class="ko-img" src="${esc(n.hwImage)}" alt="${o.hw}">`:''}<div class="gg-btns"><label class="gg-btn">${ic('image')}${o.photo}<input class="gg-sr" type="file" accept="image/*" data-hwimg="${n.id}"></label>${btn(o.hwSubmit,{v:'primary',type:'submit'})}</div></form>`):''}
    ${n.noteAt&&(n.hwAt||n.fbText)?(t?`<form class="gg-stack-s fbf" data-id="${n.id}">${field(o.fb,area('text',n.fbText,{maxlength:2000,placeholder:o.fbPh}))}${btn(o.fbSave,{type:'submit'})}</form>`:n.fbText?callout('ok',o.fb,nl(n.fbText)):''):''}
  </div>`).join(''):empty('calendar',o.empty))+'</div>'}
async function shrinkImage(file,max=1600){const url=URL.createObjectURL(file),img=new Image();img.src=url;await img.decode();let w=img.naturalWidth,h=img.naturalHeight;const r=Math.min(1,max/Math.max(w,h));w=Math.round(w*r);h=Math.round(h*r);
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);URL.revokeObjectURL(url);return new Promise(r2=>c.toBlob(r2,'image/jpeg',.85))}
function bindNotes(id){
  const o=NOX(),done=()=>{toast(o.sent);loadNotes(id);sumSoon()};
  $$('.ntf').forEach(f=>f.onsubmit=async e=>{e.preventDefault();try{await api('PUT',`/slots/${f.dataset.id}/note`,{summary:f.summary.value,good:f.good.value,homework:f.homework.value});done()}catch(err){toast(A().err)}});
  $$('.hwf').forEach(f=>f.onsubmit=async e=>{e.preventDefault();try{await api('POST',`/slots/${f.dataset.id}/homework`,{text:f.text.value});done()}catch(err){toast(A().err)}});
  $$('.fbf').forEach(f=>f.onsubmit=async e=>{e.preventDefault();try{await api('PUT',`/slots/${f.dataset.id}/feedback`,{text:f.text.value});done()}catch(err){toast(A().err)}});
  $$('[data-hwimg]').forEach(i=>i.onchange=async()=>{const f=i.files[0];if(!f)return;toast(S_().uploading);try{const ta=i.closest('form').text;if(ta&&ta.value.trim())await api('POST',`/slots/${i.dataset.hwimg}/homework`,{text:ta.value});const b=await shrinkImage(f);const r=await fetch(`/api/slots/${i.dataset.hwimg}/hwimage`,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'image/jpeg'},body:b});if(!r.ok)throw 0;done()}catch(e){toast(S_().photoErr)}});
}
let TODO=null;
async function loadTodo(){if(!lessonsOn())return;try{TODO=await api('GET','/todo');if(route().v==='lessons')render(true)}catch(e){}}
function todoBlock(){if(!TODO)return '';const o=NOX(),t=isTeacherMe(),l=t?TODO.teacher:TODO.student;if(!l.length)return '';
  return sect(t?o.todoT:o.todoS,list(l.map(s=>row({href:'#/notes/'+s.matchId,lead:avatar(s.with),title:esc(s.with.name),sub:esc(fWhen(s.start,s.dur))}))),{note:l.length})}

/* ======================= 배치3: 음성 · 말하기 연습 · 수강권 · 신고/차단 · 후기 · 관리자 · 캘린더 ======================= */
const B3={ja:{rec:'録音',stop:'停止',send:'送信',recNo:'マイクを使えません',voice:'音声',speak:'話す練習',speakS:'お手本を聞いて、まねして録音してみましょう',mine:'自分の声',model:'お手本',toT:'先生に送る',sentT:'先生に送りました',pick:'文をえらぶ',
  sysC:n=>`回数券：残り${n}回`,
  more:'その他',report:'通報する',reportPh:'理由を書いてください',reportSend:'通報して送信',block:'ブロック',unblock:'ブロック解除',blockedT:'ブロック中のため送れません',reported:'通報しました。運営が確認します',
  rev:'レビュー',revN:n=>`${n}件`,revW:'レビューを書く',revPh:'レッスンの感想（任意）',revSave:'投稿する',revDone:'レビューを投稿しました',noRev:'まだレビューはありません',
  ics:'カレンダーに追加',icsAll:'すべての予定をカレンダーへ',
  stats:'サービス状況',st:{users:'ユーザー',students:'学生',teachers:'先生',pending:'承認待ち',active7:'7日アクティブ',matches:'マッチング中',upcoming:'予定レッスン',done:'実施レッスン',msgs7:'7日メッセージ',reports:'未対応の通報',tests:'実力テスト'},
  resolve:'対応済みにする',suspend:'利用停止',unsuspend:'停止解除',suspended:'停止中'},
 ko:{rec:'녹음',stop:'정지',send:'보내기',recNo:'마이크를 사용할 수 없어요',voice:'음성',speak:'말하기 연습',speakS:'원어민 음성을 듣고 따라 말해 녹음해 보세요',mine:'내 목소리',model:'원어민',toT:'선생님께 보내기',sentT:'선생님께 보냈어요',pick:'문장 고르기',
  sysC:n=>`수강권: 남은 ${n}회`,
  more:'더보기',report:'신고하기',reportPh:'이유를 적어 주세요',reportSend:'신고 보내기',block:'차단',unblock:'차단 해제',blockedT:'차단 중이라 보낼 수 없어요',reported:'신고했어요. 운영자가 확인할게요',
  rev:'후기',revN:n=>`${n}개`,revW:'후기 쓰기',revPh:'레슨 소감 (선택)',revSave:'올리기',revDone:'후기를 올렸어요',noRev:'아직 후기가 없어요',
  ics:'캘린더에 추가',icsAll:'모든 일정을 캘린더로',
  stats:'서비스 현황',st:{users:'사용자',students:'학생',teachers:'선생님',pending:'승인 대기',active7:'7일 활성',matches:'매칭 중',upcoming:'예정 레슨',done:'진행한 레슨',msgs7:'7일 메시지',reports:'미처리 신고',tests:'실력 테스트'},
  resolve:'처리 완료',suspend:'이용 정지',unsuspend:'정지 해제',suspended:'정지됨'}};
const BX=()=>B3[LANG];
const stars=r=>r==null?'':`<span class="ko-stars" role="img" aria-label="${r}">${[1,2,3,4,5].map(n=>ic('star',n<=Math.round(r)?'on':'')).join('')}</span>`;

/* ---------- 녹음기 ---------- */
let REC=null;
async function recStart(onTick){
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
  const mt=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  const mr=new MediaRecorder(st,mt?{mimeType:mt}:{}),chunks=[];mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  const t0=Date.now(),iv=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);onTick&&onTick(s);if(s>=120)recStop()},250);
  REC={mr,st,iv,t0,done:new Promise(res=>mr.onstop=()=>{clearInterval(iv);st.getTracks().forEach(t=>t.stop());const type=(mr.mimeType||'audio/webm').split(';')[0];res({blob:new Blob(chunks,{type}),sec:Math.round((Date.now()-t0)/1000),type})})};
  mr.start(250);return REC}
function recStop(){if(REC&&REC.mr.state!=='inactive')REC.mr.stop();const d=REC&&REC.done;REC=null;return d}
async function sendVoice(matchId,rec,text){const r=await fetch(`/api/matches/${matchId}/voice?sec=${rec.sec}${text?'&text='+encodeURIComponent(text):''}`,{method:'POST',credentials:'same-origin',headers:{'Content-Type':rec.type},body:rec.blob});if(!r.ok)throw Object.assign(new Error('voice'),{status:r.status})}

/* ---------- 채팅 확장: 음성 메시지 · 녹음 버튼 · 더보기(신고/차단) · 수강권 ---------- */
function voiceHTML(x){const b=x.body||{};return bubble(x,`${b.text?`<small lang="ko">${esc(b.text)}</small>`:`<small>${BX().voice} ${b.sec||0}s</small>`}<audio controls preload="none" src="/api/voice/${esc(b.f)}"></audio>`)}

function recButtonBind(){
  const f=$('#cin');if(!f||f.querySelector('.ko-rec')||!navigator.mediaDevices||!window.MediaRecorder||!CH.m||CH.m.status!=='accepted')return;
  f.insertAdjacentHTML('afterbegin',ibtn('mic',BX().rec,{class:'x'}).replace(' class="x"','').replace('gg-icon-btn"','gg-icon-btn ko-rec"'));const b=f.firstChild;
  const idle=()=>{b.innerHTML=ic('mic');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',BX().rec)};
  b.onclick=async()=>{if(REC){b.disabled=true;const r=await recStop();b.disabled=false;idle();if(r.sec<1)return;try{await sendVoice(CH.id,r);chatPull()}catch(e){toast(A().err)}return}
    try{await recStart(s=>{b.innerHTML=`<span class="gg-num gg-small">${s}s</span>`});b.setAttribute('aria-pressed','true');b.setAttribute('aria-label',BX().stop)}catch(e){toast(BX().recNo)}};
}

/* ---------- 레슨 안 말하기 연습 ---------- */
function pSpeak(l){const p=PL(l.no);if(!p||!p.d||teachView())return '';const o=BX();
  return blk(o.speak,`<div class="gg-card gg-stack" id="spk"><p class="gg-muted">${o.speakS}</p>${select({id:'spkSel','aria-label':o.pick,lang:'ko'},p.d.map((x,i)=>[i,x[1]]))}<div class="gg-btns">${btn(o.model,{icon:'speaker',id:'spkModel'})}${btn(o.rec,{icon:'mic',id:'spkRec'})}</div><div id="spkOut"></div></div>`)}
let SPK=null;
function bindSpeak(l){const sel=$('#spkSel');if(!sel)return;const o=BX(),p=PL(l.no),line=()=>p.d[+sel.value][1];
  $('#spkModel').onclick=()=>say(line());const rb=$('#spkRec');
  const paint=async()=>{const out=$('#spkOut');if(!out||!SPK)return;let ms=SOC.matches;if(lessonsOn()&&!ms){try{ms=SOC.matches=(await api('GET','/matches')).matches}catch(e){ms=[]}}
    const ok=(ms||[]).filter(m=>m.status==='accepted');
    out.innerHTML=`<div class="gg-stack-s"><b>${o.mine}</b><audio controls src="${SPK.url}"></audio>${ok.length?(ok.length>1?select({id:'spkTo','aria-label':o.toT},ok.map(m=>[m.id,m.peer.name])):'')+btn(o.toT,{icon:'send',id:'spkSend'}):''}</div>`;
    const sb=$('#spkSend');if(sb)sb.onclick=async()=>{sb.disabled=true;try{await sendVoice(+(($('#spkTo')||{}).value||ok[0].id),SPK,SPK.text);toast(o.sentT)}catch(e){toast(A().err);sb.disabled=false}}};
  rb.onclick=async()=>{if(REC){const r=await recStop();rb.innerHTML=ic('mic')+o.rec;SPK={...r,url:URL.createObjectURL(r.blob),text:line()};paint();return}
    try{await recStart(s=>{rb.textContent=`${o.stop} ${s}s`})}catch(e){toast(o.recNo)}};
}

/* ---------- 후기 ---------- */
let RVW={id:0,d:null};
async function loadRev(id){try{RVW={id,d:await api('GET',`/teachers/${id}/reviews`)}}catch(e){RVW={id,d:{reviews:[],canWrite:false}}}const el=$('#revBox');if(el){el.innerHTML=revInner();bindRev()}}
function revBlock(id){if(RVW.id!==id){RVW={id,d:null};loadRev(id)}return sect(BX().rev,`<div id="revBox">${revInner()}</div>`)}
function revInner(){const o=BX(),d=RVW.d;if(!d)return spin();const mine=d.reviews.find(r=>r.mine);
  return `<div class="gg-stack">${d.canWrite?`<form class="gg-card gg-stack" id="revf">${options('rating',[1,2,3,4,5].map(n=>[n,tr(`${n}점`,`${n}点`)]),mine&&mine.rating,{required:true}).replace('gg-options"','gg-options ko-rate"')}${field(o.revW,area('text',mine?mine.text:'',{maxlength:1000,placeholder:o.revPh}))}${btn(o.revSave,{type:'submit'})}</form>`:''}
  ${d.reviews.length?list(d.reviews.map(r=>row({title:esc(r.name),sub:`${stars(r.rating)} ${new Date(r.at*1000).toLocaleDateString(loc())}${r.text?'<br>'+esc(r.text):''}`}))):callout('info','',o.noRev)}</div>`}
function bindRev(){const f=$('#revf');if(f)f.onsubmit=async e=>{e.preventDefault();const r=(f.querySelector('[name=rating]:checked')||{}).value;if(!r)return;try{await api('POST',`/teachers/${RVW.id}/reviews`,{rating:+r,text:f.text.value});toast(BX().revDone);loadRev(RVW.id)}catch(err){toast(A().err)}}}

/* ---------- 캘린더(.ics) ---------- */
function icsFor(list){const z=d=>new Date(d*1000).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),e=t=>String(t||'').replace(/[\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//guruguru//lessons//JA',...list.flatMap(s=>['BEGIN:VEVENT',`UID:gg-slot-${s.id}@guruguru.app`,`DTSTAMP:${z(Date.now()/1000)}`,`DTSTART:${z(s.start)}`,`DTEND:${z(s.start+s.dur*60)}`,
    `SUMMARY:${e((LANG==='ko'?'한국어 레슨':'韓国語レッスン')+(s.with?' · '+s.with.name:''))}`,s.place?`LOCATION:${e(s.place.name+(s.place.addr?' '+s.place.addr:''))}`:s.url?`LOCATION:${e(s.url)}`:'',s.url?`URL:${s.url}`:'','BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Lesson','END:VALARM','END:VEVENT'].filter(Boolean)),'END:VCALENDAR'].join('\r\n')}
function dlICS(list,name){const b=new Blob([icsFor(list)],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ---------- 관리자 확장 ---------- */
let ADM={stats:null,reports:null};
async function loadAdm(){try{const [s,r]=await Promise.all([api('GET','/admin/stats'),api('GET','/admin/reports')]);ADM={stats:s,reports:r.reports}}catch(e){toast(A().err)}}

function admInner(){const o=BX(),s=ADM.stats;return s?`<div class="ko-kpi">${Object.keys(o.st).map(k=>`<div class="gg-card"><b class="gg-h2 gg-num">${s[k]}</b><small>${o.st[k]}</small></div>`).join('')}</div>`:''}
function bindAdm(){$$('[data-rres]').forEach(b=>b.onclick=async()=>{try{await api('POST','/admin/reports/'+b.dataset.rres,{});await loadAdm();render(true)}catch(e){toast(A().err)}})}

/* ======================= 배치4: 태그(매칭앱식) · 소개 사진/영상 · SNS ======================= */
const TAGC=[['personality',{ja:'性格',ko:'성격'},[['cheerful','明るい','밝은'],['calm','落ち着いた','차분한'],['talkative','おしゃべり','수다쟁이'],['listener','聞き上手','잘 들어주는'],['kind','やさしい','다정한'],['funny','ユーモア','유머러스'],['passion','熱血','열정적'],['careful','しっかり者','꼼꼼한'],['mypace','マイペース','마이페이스'],['shy','人見知り','낯가림']]],
 ['interest',{ja:'好きなこと',ko:'관심사'},[['kpop','K-POP','K-POP'],['drama','ドラマ','드라마'],['movie','映画','영화'],['anime','アニメ','애니'],['webtoon','ウェブトゥーン','웹툰'],['music','音楽','음악'],['food','グルメ','맛집'],['cooking','料理','요리'],['travel','旅行','여행'],['cafe','カフェ巡り','카페 투어'],['game','ゲーム','게임'],['sports','スポーツ','스포츠'],['books','読書','독서'],['photo','写真','사진'],['fashion','ファッション','패션'],['beauty','美容','뷰티']]],
 ['style',{ja:'学び方',ko:'배우는 방식'},[['slow','ゆっくり丁寧','천천히 차근차근'],['talk','たくさん話したい','말을 많이'],['grammar','文法しっかり','문법 탄탄'],['pron','発音重視','발음 중시'],['chat','楽しく雑談','즐거운 수다'],['hw','宿題ほしい','숙제 좋아요'],['topik','TOPIK対策','TOPIK 대비'],['biz','ビジネス','비즈니스'],['kids','子ども向け','어린이']]],
 ['time',{ja:'都合のいい時間',ko:'편한 시간'},[['morning','朝','아침'],['daytime','昼間','낮'],['evening','平日の夜','평일 저녁'],['weekend','週末','주말']]]];
const TAGL={};TAGC.forEach(c=>c[2].forEach(t=>TAGL[t[0]]={ja:t[1],ko:t[2],cat:c[0]}));
const tagName=id=>TAGL[id]?TAGL[id][LANG]:id;
const PF={ja:{tags:'わたしのタグ',tagsS:'性格・好きなこと・学び方をえらぶと、相性のいい相手が見つかりやすくなります',common:n=>`共通 ${n}`,photos:'紹介写真',photosS:'授業の様子や自分らしい写真（最大6枚）',addPhoto:'写真',video:'自己紹介動画',videoS:'60秒以内のショート動画（任意）',addVideo:'動画をアップロード',delVideo:'動画を削除',tooLong:'60秒以内の動画にしてください',tooBig:'ファイルが大きすぎます（40MBまで）',sns:'SNS',snsS:'Instagram などのリンク（任意）',web:'ブログ・サイト（https://）',yt:'YouTube（https://）',media:'写真・動画'},
 ko:{tags:'나의 태그',tagsS:'성격·관심사·배우는 방식을 고르면 잘 맞는 상대를 찾기 쉬워져요',common:n=>`공통 ${n}`,photos:'소개 사진',photosS:'수업 모습이나 나다운 사진 (최대 6장)',addPhoto:'사진',video:'자기소개 영상',videoS:'60초 이내 짧은 영상 (선택)',addVideo:'영상 올리기',delVideo:'영상 삭제',tooLong:'60초 이내 영상으로 해 주세요',tooBig:'파일이 너무 커요 (40MB까지)',sns:'SNS',snsS:'Instagram 등 링크 (선택)',web:'블로그·사이트 (https://)',yt:'YouTube (https://)',media:'사진·영상'}};
const PFX=()=>PF[LANG];
const myTags=()=>new Set((ME&&ME.ptags)||[]);
const commonN=tags=>{const m=myTags();return (tags||[]).filter(t=>m.has(t)).length};
function tagChips(tags,max=99){const m=myTags();const ts=[...(tags||[])].sort((a,b)=>m.has(b)-m.has(a)).slice(0,max);return ts.length?`<div class="ko-badges">${ts.map(t=>badge(tagName(t),m.has(t)&&ME&&ME.ptags!==tags?'accent':'')).join('')}${(tags||[]).length>max?badge('+'+(tags.length-max)):''}</div>`:''}
function tagPicker(sel){const s=new Set(sel||[]);return `<fieldset class="gg-stack ko-fs"><legend class="gg-h3">${PFX().tags}</legend><p class="gg-muted gg-small">${PFX().tagsS}</p>${TAGC.map(c=>`<div class="gg-stack-s"><b class="gg-small">${c[1][LANG]}</b><div class="gg-chips">${c[2].map(t=>`<label class="gg-chip ko-pick"><input class="gg-sr" type="checkbox" name="ptags" value="${t[0]}"${s.has(t[0])?' checked':''}>${tr(t[2],t[1])}</label>`).join('')}</div></div>`).join('')}</fieldset>`}
function snsFields(sn){sn=sn||{};const p=PFX(),f=(k,l,a)=>field(l,input({name:'sns_'+k,value:sn[k]||'',autocapitalize:'off',...a}));return `<fieldset class="gg-stack ko-fs"><legend class="gg-h3">${p.sns}</legend><p class="gg-muted gg-small">${p.snsS}</p>${f('instagram','Instagram @',{maxlength:30})}${f('x','X @',{maxlength:15})}${f('tiktok','TikTok @',{maxlength:24})}${f('youtube',p.yt,{type:'url',maxlength:200})}${f('web',p.web,{type:'url',maxlength:200})}</fieldset>`}
const SNSI={instagram:['Instagram',h=>`https://www.instagram.com/${h}/`],x:['X',h=>`https://x.com/${h}`],tiktok:['TikTok',h=>`https://www.tiktok.com/@${h}`],youtube:['YouTube',u=>u],web:['Web',u=>u]};
function snsLinks(sn){sn=sn||{};const ks=Object.keys(SNSI).filter(k=>sn[k]);return ks.length?btns(...ks.map(k=>btn(SNSI[k][0],{sm:true,icon:'link',href:SNSI[k][1](sn[k]),target:'_blank',rel:'noopener nofollow'}))):''}
function mediaBlock(x){const g=x.gallery||[];return (x.video?`<video class="ko-img" src="${esc(x.video)}" controls playsinline preload="metadata"></video>`:'')+(g.length?`<div class="ko-gal">${g.map((u,i)=>`<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="${PFX().photos} ${i+1}" loading="lazy"></a>`).join('')}</div>`:'')}
function mediaEditor(u){if(u.role!=='teacher')return '';const p=PFX(),g=u.gallery||[];
  return sect(p.media,`<div class="gg-card gg-stack"><div><h3 class="gg-h3">${p.photos}</h3><p class="gg-muted gg-small">${p.photosS}</p></div>
    ${g.length?`<div class="ko-gal">${g.map((x,i)=>`<span><img src="${esc(x)}" alt="${p.photos} ${i+1}">${ibtn('trash',tr('사진 삭제','写真を削除'),{'data-gdel':x.split('/').pop()})}</span>`).join('')}</div>`:''}${g.length<6?`<label class="gg-btn">${ic('image')}${p.addPhoto}<input class="gg-sr" type="file" accept="image/*" multiple id="galIn"></label>`:''}
    <div><h3 class="gg-h3">${p.video}</h3><p class="gg-muted gg-small">${p.videoS}</p></div>${u.video?`<video class="ko-img" src="${esc(u.video)}" controls playsinline preload="metadata"></video>${btn(p.delVideo,{sm:true,v:'danger',id:'vidDel'})}`:''}<label class="gg-btn">${ic('video')}${p.addVideo}<input class="gg-sr" type="file" accept="video/mp4,video/quicktime,video/webm" id="vidIn"></label></div>`)}
function bindMedia(){
  const gi=$('#galIn');if(gi)gi.onchange=async()=>{for(const f of [...gi.files].slice(0,6-((ME.gallery||[]).length))){toast(S_().uploading);try{const b=await shrinkImage(f,1280);const r=await fetch('/api/me/gallery',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'image/jpeg'},body:b});if(!r.ok)throw 0;setMe(await r.json())}catch(e){toast(S_().photoErr)}}render(true)};
  $$('[data-gdel]').forEach(b=>b.onclick=async()=>{try{setMe(await api('DELETE','/me/gallery/'+b.dataset.gdel));render(true)}catch(e){toast(A().err)}});
  const vd=$('#vidDel');if(vd)vd.onclick=async()=>{try{setMe(await api('DELETE','/me/video'));render(true)}catch(e){toast(A().err)}};
  const vi=$('#vidIn');if(vi)vi.onchange=async()=>{const f=vi.files[0];if(!f)return;const p=PFX();if(f.size>40*1024*1024)return toast(p.tooBig);
    const dur=await new Promise(res=>{const v=document.createElement('video');v.preload='metadata';v.onloadedmetadata=()=>{res(v.duration);URL.revokeObjectURL(v.src)};v.onerror=()=>res(0);v.src=URL.createObjectURL(f)});
    if(dur>61)return toast(p.tooLong);toast(S_().uploading);
    const type=/quicktime|\.mov$/i.test(f.type||f.name)?'video/quicktime':/webm/.test(f.type)?'video/webm':'video/mp4';
    try{const r=await fetch('/api/me/video',{method:'POST',credentials:'same-origin',headers:{'Content-Type':type},body:f});if(!r.ok)throw 0;setMe(await r.json());toast(A().saved);render(true)}catch(e){toast(A().err)}};
}
addEventListener('load',()=>{try{progSummary(progLocal())}catch(e){}});

const homeBack=()=>{location.hash='#/'};
const mockRows=ms=>list(ms.map(m=>row({title:`TOPIK ${m.type}`,sub:new Date(m.at*1000).toLocaleDateString(loc()),end:`${m.score} / ${m.total}${m.lvl?badge(m.lvl+tr('급','級'),'accent'):''}`})));
const errBox=(id='')=>empty('warn',S_().err,'',btn(S_().retry,{onclick:id?null:'location.reload()',id:id||null}));
const placeRow=(p,tag='a')=>row({href:gmap(p),target:'_blank',rel:'noopener',lead:ic('map'),icon:'link',title:esc(p.name),sub:esc(p.addr||'')});
const applyForm=id=>`<form class="gg-stack-s apf" data-id="${id}">${field(tr('선생님께 보낼 메시지','先生へのメッセージ'),area('message','',{maxlength:1000,placeholder:S_().applyPh.split('\n')[1]}),tr('비워 두어도 돼요','空欄でもかまいません'))}${btn(S_().apply,{v:'primary',block:true,type:'submit'})}</form>`;
/*" data-hwimg="${n.id}"></label>${btn(o.hwSubmit,{v:'primary',type:'submit'})}</div></form>`):''}
    ${n.noteAt&&(n.hwAt||n.fbText)?(t?`<form class="gg-stack-s fbf" data-id="${n.id}">${field(o.fb,area('text',n.fbText,{maxlength:2000,placeholder:o.fbPh}))}${btn(o.fbSave,{type:'submit'})}</form>`:n.fbText?callout('ok',o.fb,nl(n.fbText)):''):''}
  </div>`).join(''):empty('calendar',o.empty))+'</div>'}
function todoBlock(){if(!TODO)return '';const o=NOX(),t=isTeacherMe(),l=t?TODO.teacher:TODO.student;if(!l.length)return '';
  return sect(t?o.todoT:o.todoS,list(l.map(s=>row({href:'#/notes/'+s.matchId,lead:avatar(s.with),title:esc(s.with.name),sub:esc(fWhen(s.start,s.dur))}))),{note:l.length})}
const stars=r=>r==null?'':`<span class="ko-stars" role="img" aria-label="${r}">${[1,2,3,4,5].map(n=>ic('star',n<=Math.round(r)?'on':'')).join('')}</span>`;
function voiceHTML(x){const b=x.body||{};return bubble(x,`${b.text?`<small lang="ko">${esc(b.text)}</small>`:`<small>${BX().voice} ${b.sec||0}s</small>`}<audio controls preload="none" src="/api/voice/${esc(b.f)}"></audio>`)}
/* 더보기: 매칭 종료 · 차단 · 신고 */
function chatMore(){
  const m=CH.m,o=BX(),s=U.sheet({title:o.more,html:`<div class="gg-stack">${m.status==='accepted'?btn(S_().end,{v:'danger',block:true,'data-end':true}):''}${btn(m.blocked?o.unblock:o.block,{block:true,'data-blk':m.blocked?'0':'1'})}
    <form class="gg-stack-s">${field(o.report,area('r','',{maxlength:1000,placeholder:o.reportPh}))}${btn(o.reportSend,{type:'submit',block:true})}</form></div>`});
  const e=s.el.querySelector('[data-end]');if(e)e.onclick=async()=>{if(!armed('end'+m.id,e,S_().endC))return;try{await api('POST','/matches/'+m.id,{action:'end'});SOC.matches=null;s.close();chatPull(true)}catch(err){toast(A().err)}};
  s.el.querySelector('[data-blk]').onclick=async ev=>{try{await api(ev.target.closest('button').dataset.blk==='1'?'POST':'DELETE','/block',{userId:m.peer.id});s.close();chatPull(true)}catch(e){toast(A().err)}};
  s.el.querySelector('form').onsubmit=async ev=>{ev.preventDefault();try{await api('POST','/report',{userId:m.peer.id,matchId:m.id,reason:ev.target.r.value});s.close();toast(o.reported)}catch(err){toast(A().err)}};
}
