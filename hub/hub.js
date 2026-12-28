/* ぐるぐる 허브 — 앱 고르기, 계정, 앱별 진도 요약. 화면 부품은 전부 /shared/gg.css · ui.js 것을 씁니다.
   APPS·CATS 는 빌드가 apps/<id>/app.json · hub/categories.json 에서 넣어 줍니다. */
const $=s=>document.querySelector(s),U=GGUI,esc=U.esc;
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let LANG=ls.get('kk-lang',null)||(/^ko/i.test(navigator.language||'')?'ko':'ja');   // 모든 앱이 같은 설정을 씀

const TX={
ja:{title:'ぐるぐる guruguru | まなびのアプリ',hi:'今日は何を学びますか',lead:'アプリを選ぶと、記録がここに集まります',cont:'つづきから',started:'始めたアプリ',streak:'連続学習',xp:'経験値',day:n=>n+'日',
  out:'ログインすると、記録がどの端末でもつづきます',outS:'ひとつのアカウントで全アプリの記録を管理',login:'ログイン',
  noAuth:'この端末に保存しています',noAuthS:'ログインなしで全アプリを使えます',offline:'オフラインです',offlineS:'記録はこの端末に保存されます',
  name:n=>n+'さん',sync:'学習記録を同期しています',acct:'アカウント',logout:'ログアウト',done:(d,t)=>`${t}のうち${d}完了`,
  inst:'アプリごとにホーム画面へ',instS:'必要なアプリだけ、それぞれの名前とアイコンで追加できます',all:'ぐるぐる（全部）',privacy:'プライバシー',terms:'利用規約',del:'アカウントを削除',delQ:'すべてのアプリの記録とアカウントを削除します。元に戻せません。',delY:'削除する',deleted:'アカウントを削除しました',
  loginErr:'ログインできませんでした。もう一度お試しください。',err:'うまくいきませんでした。もう一度お試しください。',welcome:'ログインしました',bye:'ログアウトしました'},
ko:{title:'ぐるぐる guruguru | 배움의 앱',hi:'오늘은 뭘 공부할까요?',lead:'앱을 고르면 기록이 여기에 모여요',cont:'이어서 하기',started:'시작한 앱',streak:'연속 학습',xp:'경험치',day:n=>n+'일',
  out:'로그인하면 기록이 모든 기기에 이어져요',outS:'계정 하나로 모든 앱의 기록을 관리해요',login:'로그인',
  noAuth:'이 기기에 저장하고 있어요',noAuthS:'로그인 없이 모든 앱을 쓸 수 있어요',offline:'오프라인이에요',offlineS:'기록은 이 기기에 저장돼요',
  name:n=>n+' 님',sync:'학습 기록을 동기화하고 있어요',acct:'계정',logout:'로그아웃',done:(d,t)=>`${t}개 중 ${d}개 완료`,
  inst:'홈 화면에 따로 추가하기',instS:'필요한 앱만 저마다의 이름과 아이콘으로 추가할 수 있어요',all:'구루구루 전체',privacy:'개인정보 처리방침',terms:'이용 약관',del:'계정 삭제',delQ:'모든 앱의 기록과 계정을 삭제해요. 되돌릴 수 없어요.',delY:'삭제하기',deleted:'계정을 삭제했어요',
  loginErr:'로그인하지 못했어요. 다시 시도해 주세요.',err:'잘 안 됐어요. 다시 시도해 주세요.',welcome:'로그인했어요',bye:'로그아웃했어요'}};
const t=()=>TX[LANG],L=o=>o&&(o[LANG]||o.ko||o.ja)||'';
let AUTH={auth:!!(window.GG&&GG.me),me:window.GG?GG.me:null},SERVER={},booted=false,sheet=null;

/* 앱별 요약: 기기에 있는 것과 계정에 있는 것 중 최근 것 */
function summaries(){
  const loc=window.GG?GG.summaries():{},o={};
  for(const a of APPS){const l=loc[a.id],s=SERVER[a.id],sa=s&&s.summary?{...s.summary,at:Math.max(s.summary.at||0,(s.updatedAt||0)*1000)}:null;
    o[a.id]=!l?sa:!sa?l:((l.at||0)>=(sa.at||0)?l:sa)}
  return o;
}
const used=s=>!!(s&&(s.done||s.xp||s.streak)),pctOf=s=>s&&s.total?Math.min(100,s.done/s.total*100):0;
const section=(title,body)=>`<section class="gg-section">${title?`<div class="gg-section-head"><h2>${esc(title)}</h2></div>`:''}${body}</section>`;

function appCard(a,s){
  const p=Math.round(pctOf(s));
  return `<a class="gg-course hub-app" href="${esc(a.path)}" data-color="${esc(a.color)}">${U.mascot({app:a.id,mood:p>=100?'wow':'happy'})}<span><b>${esc(L(a.name))}</b><small>${esc(L(a.desc))}</small>${used(s)&&s.total?`${U.bar(p,L(a.name))}<small>${t().done(s.done,s.total)}</small>`:`<span class="gg-badge gg-accent">${esc(L(a.audience))}</span>`}</span></a>`;
}
function acctRow(){
  const me=AUTH.me,txt=(b,s)=>`<div class="gg-txt"><b>${esc(b)}</b><small>${esc(s)}</small></div>`;
  if(me)return (me.picture?`<img class="gg-avatar" src="${esc(me.picture)}" alt="" referrerpolicy="no-referrer">`:`<span class="gg-avatar" aria-hidden="true">${esc((me.name||'?')[0])}</span>`)+txt(t().name(me.name||''),t().sync)+`<button type="button" class="gg-btn gg-sm" id="acctBtn">${t().acct}</button>`;
  if(!AUTH.auth)return navigator.onLine?txt(t().noAuth,t().noAuthS):txt(t().offline,t().offlineS);
  return txt(t().out,t().outS)+`<button type="button" class="gg-btn gg-sm" id="loginBtn">${t().login}</button>`;
}
function openLogin(){
  sheet=U.sheet({title:t().login,html:`<div class="gg-stack"><p class="gg-muted">${t().outS}</p><div id="gbtn" style="min-height:44px"></div></div>`,onClose:()=>{sheet=null}});
  const el=$('#gbtn');GG.login(el,{lang:LANG,onError:()=>U.toast(t().loginErr)}).catch(()=>{el.innerHTML=`<p class="gg-muted">${t().err}</p>`});
}
function openAcct(){
  const me=AUTH.me;if(!me)return;
  sheet=U.sheet({title:t().acct,html:`<div class="gg-stack"><dl class="gg-kv"><div><dt>Google</dt><dd>${esc(me.email||me.name||'')}</dd></div></dl><button type="button" class="gg-btn gg-block" id="outBtn">${t().logout}</button><button type="button" class="gg-btn gg-ghost gg-block" id="delBtn">${t().del}</button><div id="delBox" class="gg-stack" hidden><div class="gg-callout gg-ng" role="alert">${U.icon('warn')}<div>${t().delQ}</div></div><button type="button" class="gg-btn gg-danger gg-block" id="delYes">${t().delY}</button></div></div>`,onClose:()=>{sheet=null}});
  $('#outBtn').onclick=()=>GG.logout().then(()=>{sheet&&sheet.close();U.toast(t().bye)});
  $('#delBtn').onclick=e=>{e.currentTarget.hidden=true;$('#delBox').hidden=false;$('#delYes').focus()};
  $('#delYes').onclick=()=>GG.deleteAccount().then(()=>{sheet&&sheet.close();U.toast(t().deleted)},()=>U.toast(t().err));
}

function render(){
  document.documentElement.lang=LANG;document.title=t().title;
  const S=summaries(),mine=APPS.filter(a=>used(S[a.id])).sort((x,y)=>(S[y.id].at||0)-(S[x.id].at||0)),r=mine[0];
  const xp=mine.reduce((n,a)=>n+(S[a.id].xp||0),0),streak=mine.reduce((n,a)=>Math.max(n,S[a.id].streak||0),0);
  $('#top').innerHTML=U.topbar({name:'ぐるぐる',glyph:'ぐ',home:'/',hub:false,lang:LANG,streak:streak||null});
  $('#app').innerHTML=(r
    ?U.today({app:r.id,color:r.color,pct:pctOf(S[r.id]),title:esc(L(r.name)),note:S[r.id].total?t().done(S[r.id].done,S[r.id].total):esc(L(r.title)),btns:`<a class="gg-btn gg-primary" href="${esc(r.path)}">${t().cont}</a>`})
    :`<section class="hub-hello"><div class="hub-crew">${APPS.map(a=>U.mascot({app:a.id})).join('')}</div><h1>${t().hi}</h1><p>${t().lead}</p></section>`)+
    (r?section('',`<dl class="gg-stats">${[[t().started,`${mine.length}/${APPS.length}`],[t().xp,xp],[t().streak,t().day(streak)]].map(([k,v])=>`<div><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl>`):'')+
    section('',`<div class="gg-acct" id="acct">${acctRow()}</div>`)+
    CATS.map(c=>{const list=APPS.filter(a=>a.category===c.id);return list.length?section(L(c.name),`<div class="gg-grid">${list.map(a=>appCard(a,S[a.id])).join('')}</div>`):''}).join('')+
    section(t().inst,`<p class="gg-muted">${t().instS}</p><div class="hub-icons">${APPS.map(a=>`<a href="${esc(a.path)}?install=1"><img src="${esc(a.path)}icons/icon-192.png" alt="" width="72" height="72" loading="lazy">${esc(L(a.name))}</a>`).join('')}<button type="button" id="instBtn"><img src="/icons/icon-192.png" alt="" width="72" height="72" loading="lazy">${t().all}</button></div>`);
  $('#instBtn').onclick=()=>U.install();
  if($('#loginBtn'))$('#loginBtn').onclick=openLogin;
  if($('#acctBtn'))$('#acctBtn').onclick=openAcct;
  $('#foot').innerHTML=`<a href="/privacy.html">${t().privacy}</a><a href="/terms.html">${t().terms}</a><span>© ぐるぐる guruguru</span>`;
}
function loadServer(){
  if(!AUTH.me){SERVER={};return render()}
  GG.api('GET','/apps').then(r=>{SERVER=(r&&r.apps)||{};render()},()=>{});
}

document.addEventListener('click',e=>{if(e.target.closest('[data-gg=lang]')){LANG=LANG==='ja'?'ko':'ja';ls.set('kk-lang',LANG);render();$('[data-gg=lang]').focus()}});
if(location.hash==='#login-error'){history.replaceState(null,'',location.pathname);setTimeout(()=>U.toast(t().loginErr),300)}
render();
if(window.GG){
  GG.ready.then(r=>{AUTH=r;booted=true;render();loadServer()});
  GG.onChange(me=>{if(!booted)return;const was=AUTH.me;AUTH={...AUTH,me};loadServer();render();if(me&&!was){sheet&&sheet.close();U.toast(t().welcome)}});
}
addEventListener('pageshow',e=>{if(e.persisted)render()});   // 앱에서 뒤로 왔을 때 진도 갱신
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{}));
