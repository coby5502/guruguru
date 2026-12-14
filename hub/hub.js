/* ぐるぐる 허브 — 앱 고르기 · 계정 · 앱별 진도 요약
   APPS·CATS 는 빌드가 apps/<id>/app.json · hub/categories.json 에서 넣어 줍니다. */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let LANG=ls.get('kk-lang',null)||(/^ko/i.test(navigator.language||'')?'ko':'ja');   // 한국어 앱과 같은 설정을 씀

const TX={
ja:{hi:n=>n?`おかえり、${n}さん！`:'きょうは なにを まなぶ？',lead:'ひとつのアカウントで、ぜんぶの学びをぐるぐる。',
  login:'ログインすると、すべてのアプリの学習記録をひとつのアカウントで管理できます。どの端末でもつづきから。',
  noAuth:'ログインなしで使えます。記録はこの端末に保存されます。',offline:'オフラインです。記録はこの端末に保存されます。',
  sync:'学習記録を同期中',logout:'ログアウト',cont:'つづきから',contS:'最近学んだアプリ',
  done:(d,t)=>`${d} / ${t} 完了`,streak:n=>`🔥 ${n}日連続`,xp:n=>`⭐ ${n} XP`,fresh:'はじめよう！',
  privacy:'プライバシー',terms:'利用規約',del:'アカウント削除',delC:'もう一度押すと、すべてのアプリの記録とアカウントを削除します',deleted:'アカウントを削除しました',
  loginErr:'ログインできませんでした。もう一度お試しください。',err:'エラーが発生しました',welcome:'ログインしました',bye:'ログアウトしました',lang:'한국어'},
ko:{hi:n=>n?`어서 와요, ${n} 님!`:'오늘은 뭘 공부할까요?',lead:'계정 하나로 모든 공부를 구루구루.',
  login:'로그인하면 모든 앱의 학습 기록을 계정 하나로 관리할 수 있어요. 어느 기기에서든 이어서 공부해요.',
  noAuth:'로그인 없이 쓸 수 있어요. 기록은 이 기기에 저장돼요.',offline:'오프라인이에요. 기록은 이 기기에 저장돼요.',
  sync:'학습 기록을 동기화하고 있어요',logout:'로그아웃',cont:'이어서 하기',contS:'최근에 공부한 앱',
  done:(d,t)=>`${d} / ${t} 완료`,streak:n=>`🔥 ${n}일 연속`,xp:n=>`⭐ ${n} XP`,fresh:'시작해 봐요!',
  privacy:'개인정보 처리방침',terms:'이용 약관',del:'계정 삭제',delC:'한 번 더 누르면 모든 앱의 기록과 계정이 삭제돼요',deleted:'계정을 삭제했어요',
  loginErr:'로그인하지 못했어요. 다시 시도해 주세요.',err:'오류가 났어요',welcome:'로그인했어요',bye:'로그아웃했어요',lang:'日本語'}};
const t=()=>TX[LANG];
const L=o=>o&&(o[LANG]||o.ko||o.ja)||'';

let AUTH={auth:!!(window.GG&&GG.me),me:window.GG?GG.me:null},SERVER={},delArm=0,booted=false;
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}

/* 앱별 요약: 기기에 있는 것과 계정에 있는 것 중 최근 것 */
function summaries(){
  const loc=window.GG?GG.summaries():{},o={};
  for(const a of APPS){const l=loc[a.id],s=SERVER[a.id],sa=s&&s.summary?{...s.summary,at:Math.max(s.summary.at||0,(s.updatedAt||0)*1000)}:null;
    o[a.id]=!l?sa:!sa?l:((l.at||0)>=(sa.at||0)?l:sa)}
  return o;
}

function appCard(a,s){
  const pct=s&&s.total?Math.min(100,Math.round(s.done/s.total*100)):0;
  const meta=s&&(s.done||s.xp||s.streak)?[s.total?t().done(s.done,s.total):'',s.streak?t().streak(s.streak):'',s.xp?t().xp(s.xp):''].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join(''):`<span class="new">${t().fresh}</span>`;
  return `<a class="card app" href="${esc(a.path)}" style="--c:var(--${esc(a.color)});--c-s:var(--${esc(a.color)}-s)">
    <span class="aud">${esc(L(a.audience))}</span>
    <div class="hd"><span class="glyph${a.glyph.length>1?' sm':''}">${esc(a.glyph)}</span><div class="nm"><b>${esc(L(a.name))}</b><span>${esc(L(a.title))}</span></div></div>
    <p>${esc(L(a.desc))}</p>
    <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(L(a.name))}"><i style="width:${pct}%"></i></div>
    <div class="meta">${meta}</div></a>`;
}

function renderList(){
  const S=summaries();
  const recent=APPS.filter(a=>S[a.id]&&(S[a.id].done||S[a.id].xp)).sort((x,y)=>(S[y.id].at||0)-(S[x.id].at||0))[0];
  let h='';
  if(recent)h+=`<section class="sec"><h2>${t().cont}</h2><a class="card cont press" href="${esc(recent.path)}" style="--c:var(--${esc(recent.color)});--c-s:var(--${esc(recent.color)}-s)"><span class="glyph${recent.glyph.length>1?' sm':''}">${esc(recent.glyph)}</span><div><small>${t().contS}</small><b>${esc(L(recent.name))} · ${esc(L(recent.title))}</b></div><span class="go" aria-hidden="true">→</span></a></section>`;
  for(const c of CATS){const list=APPS.filter(a=>a.category===c.id);if(!list.length)continue;
    h+=`<section class="sec"><h2 class="jua">${esc(c.emoji||'')} ${esc(L(c.name))}<small>${esc(c.en||'')}</small></h2><div class="grid">${list.map(a=>appCard(a,S[a.id])).join('')}</div></section>`}
  $('#list').innerHTML=h;
}

function renderAcct(){
  const me=AUTH.me,el=$('#acct');
  $('#hi').textContent=t().hi(me&&me.name);$('#lead').textContent=t().lead;
  if(me){el.innerHTML=`<div class="who">${me.picture?`<img class="pic" src="${esc(me.picture)}" alt="" referrerpolicy="no-referrer">`:`<span class="pic">${esc((me.name||'?')[0])}</span>`}<div style="min-width:0"><b>${esc(me.name)}</b><small>${esc(me.email||'')} · ${t().sync}</small></div></div><button class="btn press" id="outBtn">${t().logout}</button>`;
    $('#outBtn').onclick=()=>GG.logout().then(()=>{toast(t().bye)})}
  else if(!AUTH.auth){el.innerHTML=`<p class="msg">${navigator.onLine?t().noAuth:t().offline}</p>`}
  else{el.innerHTML=`<p class="msg">${t().login}</p><div class="gbtn" id="gbtn"></div>`;
    GG.login($('#gbtn'),{lang:LANG,onError:()=>toast(t().loginErr)}).catch(()=>{$('#gbtn').innerHTML=`<span class="sk">${t().err}</span>`})}
}

function renderFoot(){
  $('#foot').innerHTML=`<div class="row"><a href="/privacy.html" target="_blank">${t().privacy}</a><a href="/terms.html" target="_blank">${t().terms}</a>${AUTH.me?`<button id="delBtn">${t().del}</button>`:''}</div><div>© ぐるぐる guruguru</div>`;
  const d=$('#delBtn');if(d)d.onclick=()=>{
    if(Date.now()-delArm>5000){delArm=Date.now();toast(t().delC);return}
    GG.deleteAccount().then(()=>toast(t().deleted),()=>toast(t().err))};
}

function render(){
  document.documentElement.lang=LANG;$('#langBtn').textContent=t().lang;
  document.title=LANG==='ko'?'ぐるぐる guruguru｜배움의 앱':'ぐるぐる guruguru｜まなびのアプリ';
  renderAcct();renderList();renderFoot();
}
function loadServer(){
  if(!AUTH.me){SERVER={};return renderList()}
  GG.api('GET','/apps').then(r=>{SERVER=(r&&r.apps)||{};renderList()},()=>{});
}

$('#langBtn').onclick=()=>{LANG=LANG==='ja'?'ko':'ja';ls.set('kk-lang',LANG);render()};
$('#themeBtn').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark';ls.set('kk-theme',r.dataset.theme)};
if(location.hash==='#login-error'){history.replaceState(null,'',location.pathname);setTimeout(()=>toast(t().loginErr),300)}
render();
if(window.GG){
  GG.ready.then(r=>{AUTH=r;booted=true;render();loadServer()});
  GG.onChange(me=>{if(!booted)return;const was=AUTH.me;AUTH={...AUTH,me};render();loadServer();if(me&&!was)toast(t().welcome)});
}else{AUTH={auth:false,me:null};render()}
addEventListener('pageshow',e=>{if(e.persisted)renderList()});   // 앱에서 뒤로 왔을 때 진도 갱신
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{}));
