/* ======================= 화면 조각 =======================
   모양은 전부 /shared/gg.css, 마크업은 design/src 의 React 컴포넌트와 같게 만든다. 여기 있는 건 문자열 버전. */
const U=window.GGUI,ic=U.icon,tr=(ko,ja)=>LANG==='ko'?ko:ja;
const at=o=>Object.entries(o).map(([k,v])=>v==null||v===false?'':v===true?` ${k}`:` ${k}="${esc(v)}"`).join('');
const btn=(label,{v,sm,block,fit,icon,href,...a}={})=>{const c=`class="gg-btn${v?' gg-'+v:''}${sm?' gg-sm':''}${block?' gg-block':''}${fit?' gg-fit':''}"`,b=(icon?ic(icon):'')+esc(label);
  return href?`<a ${c}${at({href,...a})}>${b}</a>`:`<button ${c}${at({type:'button',...a})}>${b}</button>`};
const ibtn=(name,label,{href,...a}={})=>{const x=at({'aria-label':label,title:label,...a});return href?`<a class="gg-icon-btn"${at({href})}${x}>${ic(name)}</a>`:`<button type="button" class="gg-icon-btn"${x}>${ic(name)}</button>`};
const btns=(...b)=>`<div class="gg-btns">${b.join('')}</div>`;
const badge=(label,tone,icon)=>`<span class="gg-badge${tone?' gg-'+tone:''}">${icon?ic(icon):''}${esc(label)}</span>`;
/* title·sub·end 는 HTML (넣는 쪽에서 esc) */
const sect=(title,body,{note,end,id}={})=>`<section class="gg-section"${id?` id="${id}"`:''}>${title?`<div class="gg-section-head"><h2>${title}</h2>${note!=null&&note!==''?`<span>${note}</span>`:''}${end?`<div class="gg-end">${end}</div>`:''}</div>`:''}${body}</section>`;
const blk=(title,body,end='')=>U.block(title,body,end);
const row=({href,button,lead='',title,sub,end,off,icon,...a})=>{const go=href||button,t=href?'a':button?'button':'div';
  return `<${t} class="gg-row${off?' gg-off':''}"${at({href,type:button&&!href?'button':null,...a})}>${lead}<span class="gg-row-main"><b>${title}</b>${sub!=null&&sub!==''?`<small>${sub}</small>`:''}</span>${end!=null&&end!==''?`<span class="gg-row-end">${end}</span>`:''}${go?ic(icon||'next'):''}</${t}>`};
const list=rows=>`<div class="gg-list">${rows.join('')}</div>`;
const course=({href,pct,label,title,note})=>`<a class="gg-course" href="${esc(href)}">${U.ring({pct,label})}<span><b>${title}</b>${note?`<small>${note}</small>`:''}</span></a>`;
const stepNo=(n,state)=>`<span class="gg-no${state?' '+state:''}">${state==='done'?ic('check'):n}</span>`;
const stats=items=>`<dl class="gg-stats">${items.map(([l,v])=>`<div><dd>${v}</dd><dt>${esc(l)}</dt></div>`).join('')}</dl>`;
const CALL={info:'info',tip:'bulb',ok:'check',ng:'warn',warn:'warn'};
const callout=(tone,title,body)=>`<div class="gg-callout${tone&&tone!=='info'?' gg-'+tone:''}">${ic(CALL[tone||'info'])}<div>${title?`<b>${title}</b>${body?'<br>':''}`:''}${body||''}</div></div>`;
const acc=items=>`<div class="gg-acc">${items.map(i=>`<details${i.open?' open':''}${i.id?` id="${i.id}"`:''}><summary><span>${i.title}${i.sub!=null&&i.sub!==''?`<small>${i.sub}</small>`:''}</span></summary><div class="gg-acc-body">${i.body}</div></details>`).join('')}</div>`;
const kv=items=>`<dl class="gg-kv">${items.filter(Boolean).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const table=(head,rows,rowHead)=>`<div class="gg-table" tabindex="0" role="group"><table>${head?`<thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>`:''}<tbody>${rows.map(r=>`<tr>${r.map((c,j)=>rowHead&&!j?`<th scope="row">${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const bullets=a=>`<div class="gg-prose"><ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
const empty=(icon,title,body='',action='')=>`<div class="gg-empty"><div class="gg-empty-pic">${U.mascot({mood:'think'})}${ic(icon)}</div><b>${title}</b>${body?`<p>${body}</p>`:''}${action}</div>`;
const field=(label,control,hint)=>`<label class="gg-field"><span class="gg-label">${label}</span>${control}${hint?`<small>${hint}</small>`:''}</label>`;
const input=a=>`<input class="gg-input"${at(a)}>`;
const area=(name,v,a={})=>`<textarea class="gg-input"${at({name,rows:3,...a})}>${esc(v||'')}</textarea>`;
const select=(a,opts,val)=>`<select class="gg-input"${at(a)}>${opts.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(val)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const options=(name,items,val,a={})=>`<div class="gg-options${items.length%3===0?' gg-options-3':''}" role="radiogroup">${items.map(([v,l,s])=>`<label class="gg-option"><input type="radio"${at({name,value:v,checked:String(v)===String(val),...a})}><b>${esc(l)}</b>${s?`<small>${esc(s)}</small>`:''}</label>`).join('')}</div>`;
const chips=(items,attr,val,scroll)=>`<div class="gg-chips${scroll?' gg-scroll':''}" role="group">${items.map(([k,l])=>`<button type="button" class="gg-chip" ${attr}="${esc(k)}" aria-pressed="${String(k)===String(val)}">${esc(l)}</button>`).join('')}</div>`;
const spin=()=>`<div class="gg-spinner" role="status" aria-label="${tr('불러오는 중','読み込み中')}"></div>`;
const nl=s=>esc(s||'').replace(/\n/g,'<br>');
const kol=x=>isKo(x)?' lang="ko"':'';
const syncFocus=()=>document.body.classList.toggle('gg-focus',!!$('.gg-actionbar'));

/* ---------- 문제 풀이: design/src/study.tsx 의 Quiz 와 같은 화면 ----------
   items: {q 문제, o 보기, a 정답 번호, e 해설, src 문제 위 작은 글씨}
   상태를 화면 밖에 두어, 동기화로 다시 그려져도 풀던 자리가 남는다. */
let ACT=null; // 지금 숫자 키·Enter 를 받을 화면
/* 보기 순서를 섞는다. 데이터에는 정답이 거의 1번에 몰려 있어서 그대로 보이면 자리로 맞힐 수 있음 */
const mixQ=q=>{const ix=pick(q.o.map((_,i)=>i),q.o.length);return {...q,o:ix.map(i=>q.o[i]),a:ix.indexOf(q.a)}};
const newQuiz=(items,o={})=>({items:items.map(mixQ),i:0,pick:{},chk:{},end:null,...o});
const clock=s=>{const p=n=>String(n).padStart(2,'0'),h=Math.floor(s/3600);return (h?h+':':'')+p(Math.floor(s%3600/60))+':'+p(Math.floor(s%60))};
const left=q=>Math.max(0,Math.round((q.deadline-Date.now())/1000));
const qhead=(i,n,end='')=>`<div class="gg-qhead">${ibtn('x',tr('그만하기','やめる'),{'data-q':'exit'})}${U.bar(i/Math.max(1,n)*100,tr('진행','進み具合'))}<span class="gg-count">${Math.min(i+1,n)} / ${n}</span>${end}</div>`;
const answers=(o,st,dis)=>`<div class="gg-answers" role="radiogroup" aria-label="${tr('보기','選択肢')}">${o.map((x,j)=>{const s=st(j);return `<button type="button" class="gg-answer${s?' '+s:''}" role="radio" aria-checked="${!!s&&s!=='dim'}" data-j="${j}"${dis?' disabled':''}><span class="gg-key">${s==='ok'?ic('check'):s==='ng'?ic('x'):j+1}</span><span${kol(x)}>${esc(x)}</span></button>`}).join('')}</div>`;
const feedback=(ok,e)=>`<div class="gg-feedback ${ok?'ok':'ng'}" role="status"><b>${ic(ok?'check':'x')}${ok?tr('맞았어요','正解'):tr('틀렸어요','不正解')}</b>${U.mascot({mood:ok?'wow':'sad'})}${esc(e||'')}</div>`;
const actionbar=x=>`<div class="gg-actionbar"><div class="gg-actionbar-in">${x}</div></div>`;
const result=(pct,title,note,bs,label)=>`<div class="gg-result">${U.mascot({mood:U.moodOf(pct)})}${U.ring({pct,size:'lg',label})}<h1>${title}</h1>${note?`<p>${note}</p>`:''}${bs?`<div class="gg-btns">${bs}</div>`:''}</div>`;
function quizHTML(q){
  const n=q.items.length;if(!n)return empty('quiz',tr('풀 문제가 없어요','問題がありません'));
  if(q.end){
    const ok=q.end.filter(Boolean).length,wr=q.items.map((it,i)=>({it,i})).filter(x=>!q.end[x.i]);
    return result(ok/n*100,tr(`${n}문제 중 ${ok}문제 맞았어요`,`${n}問中 ${ok}問 正解`),q.note?q.note(q):'',
        (wr.length?btn(tr('틀린 문제 다시 풀기','間違いをもう一度'),{v:'primary','data-q':'wrong'}):'')+btn(tr('처음부터 다시','もう一度'),{v:wr.length?'':'primary','data-q':'retry'})+btn(tr('끝내기','終わる'),{v:'ghost','data-q':'exit'}))
      +(q.after?q.after(q):'')
      +(wr.length?sect(tr('틀린 문제','間違えた問題'),acc(wr.map(({it,i})=>({title:esc(it.q),body:`<div class="gg-stack-s"><p><span class="gg-muted">${tr('내 답','自分の答え')}</span> <span${kol(it.o[q.pick[i]]||'')}>${q.pick[i]==null?tr('답하지 않음','未回答'):esc(it.o[q.pick[i]])}</span></p><p><strong>${tr('정답','正解')}</strong> <span${kol(it.o[it.a])}>${esc(it.o[it.a])}</span></p>${it.e?`<div class="gg-muted">${esc(it.e)}</div>`:''}</div>`}))),{note:wr.length}):'');
  }
  const it=q.items[q.i],mine=q.pick[q.i],done=!q.exam&&q.chk[q.i],last=q.i+1>=n;
  return qhead(done&&last?n:q.i,n,q.exam?`<span class="gg-timer${left(q)<300?' low':''}" role="timer">${ic('clock')}<span id="qLeft">${clock(left(q))}</span></span>${ibtn('grid',tr('문항 목록','問題一覧'),{'data-q':'nav'})}`:'')
    +`<div class="gg-question">${it.src?`<small>${esc(it.src)}</small>`:''}${esc(it.q)}</div>`
    +answers(it.o,j=>done?(j===it.a?'ok':j===mine?'ng':'dim'):j===mine?'sel':'',done)
    +(done?feedback(mine===it.a,it.e):'')+'<div class="ko-gap"></div>'
    +actionbar(ibtn('back',tr('이전 문제','前の問題'),{'data-q':'prev',disabled:!q.i})+btn(last?(q.exam?tr('제출하기','提出する'):tr('결과 보기','結果を見る')):done||q.exam?tr('다음 문제','次の問題'):tr('건너뛰기','スキップ'),{v:done||q.exam?'primary':'','data-q':'next'}));
}
function quizFinish(q){if(q.end)return;q.end=q.items.map((it,i)=>q.pick[i]===it.a);clearInterval(q.timer);if(q.onFinish)q.onFinish(q);if(q.sheet)q.sheet.close();render(true);scrollTo(0,0)}
function quizNav(q){
  const n=q.items.length,a=Object.keys(q.pick).length;
  const s=q.sheet=U.sheet({title:tr('문항 목록','問題一覧'),onClose:()=>{q.sheet=null},html:`<div class="gg-stack"><p class="gg-muted">${tr(`${n}문제 중 ${a}문제에 답했어요`,`${n}問中 ${a}問 回答済み`)}</p><div class="gg-qnav">${q.items.map((_,i)=>`<button type="button" class="${q.pick[i]!=null?'ans':''}${i===q.i?' cur':''}" data-go="${i}"${i===q.i?' aria-current="true"':''}>${i+1}</button>`).join('')}</div>${btn(tr('채점하기','採点する'),{v:'primary',block:true,'data-done':true})}</div>`});
  s.el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{q.i=+b.dataset.go;s.close();render(true);scrollTo(0,0)});
  s.el.querySelector('[data-done]').onclick=()=>quizFinish(q);
}
function bindQuiz(q){
  const app=$('#app'),paint=()=>{render(true);scrollTo(0,0)};
  const choose=j=>{const it=q.items[q.i];if(q.end||q.chk[q.i]||j>=it.o.length)return;q.pick[q.i]=j;
    if(!q.exam){q.chk[q.i]=true;buzz(j===it.a?20:[40,60,40]);if(q.onAnswer)q.onAnswer(q.i,j===it.a,it);if(isKo(it.o[it.a]))say(it.o[it.a])}
    render(true);const f=$('.gg-feedback');if(f){const r=f.getBoundingClientRect(),over=r.bottom-(innerHeight-96);if(over>0)scrollBy({top:Math.min(over,r.top-80)})}};
  const next=()=>{if(q.i+1<q.items.length){q.i++;paint()}else if(q.exam)quizNav(q);else quizFinish(q)};
  const on={exit:()=>{clearInterval(q.timer);q.onExit()},prev:()=>{q.i--;paint()},next,nav:()=>quizNav(q),retry:()=>{q.onRetry(q.items);paint()},wrong:()=>{q.onRetry(q.items.filter((_,i)=>!q.end[i]),true);paint()}};
  app.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>on[b.dataset.q]());
  app.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>choose(+b.dataset.j));
  if(!q.end)ACT={pick:choose,enter:()=>{if(q.exam||q.chk[q.i])next()}};
  if(q.exam&&!q.end&&!q.timer)q.timer=setInterval(()=>{const s=left(q),e=$('#qLeft');if(e){e.textContent=clock(s);e.parentNode.classList.toggle('low',s<300)}if(!s)quizFinish(q)},500);
}
addEventListener('keydown',e=>{if(!ACT||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('.gg-sheet.open')||e.target.closest('input,textarea,select'))return;
  const n=+e.key,onBtn=e.target.closest('button,a');
  if(n>=1&&n<=9&&ACT.pick)ACT.pick(n-1);else if(e.key==='Enter'&&!onBtn&&ACT.enter)ACT.enter();
  else if(e.key===' '&&!onBtn&&ACT.flip){e.preventDefault();ACT.flip()}else if(e.key==='ArrowRight'&&ACT.yes)ACT.yes();else if(e.key==='ArrowLeft'&&ACT.no)ACT.no()});

/* ---------- 단어 카드: FlashDeck 과 같은 화면 ---------- */
const flash=(w,flip)=>`<div class="gg-flash${flip?' flip':''}"><button type="button" class="gg-flash-in" data-d="flip" aria-label="${flip?tr('앞면 보기','表を見る'):tr('뜻 보기','意味を見る')}"><span class="gg-face" aria-hidden="${!!flip}"><span class="gg-big" lang="ko">${esc(w.k)}</span><span class="gg-hint">${tr('눌러서 뒤집기','タップで裏返す')}</span></span><span class="gg-face gg-back" aria-hidden="${!flip}"><span class="gg-mean" lang="ja">${esc(w.m)}</span>${w.p?`<span lang="ko">［${esc(w.p)}］</span>`:''}<span class="gg-muted" lang="ja">${esc(kn(w))}</span></span></button><span class="gg-sr" aria-live="polite">${flip?esc(w.m):''}</span></div>`;
function deckHTML(d){
  const n=d.ws.length,i=d.log.length;
  if(i>=n){const k=d.log.filter(Boolean).length;return result(k/n*100,tr(`${n}장 중 ${k}장을 외웠어요`,`${n}枚中 ${k}枚 覚えました`),'',(k<n?btn(tr('못 외운 카드만 다시','覚えていないカードだけ'),{v:'primary','data-d':'rest'}):d.next?btn(d.next[0],{v:'primary',href:d.next[1]}):'')+btn(tr('처음부터 다시','もう一度'),{'data-d':'retry'})+btn(tr('끝내기','終わる'),{v:'ghost','data-d':'exit'}))}
  return qhead(i,n,ibtn('speaker',tr('듣기','聞く'),{'data-d':'say'})).replace('data-q="exit"','data-d="exit"')+flash(d.ws[i],d.flip)
    +actionbar(ibtn('undo',tr('이전 카드','前のカード'),{'data-d':'undo',disabled:!i})+btn(tr('아직','まだ'),{'data-d':'no'})+btn(tr('외웠어요','覚えた'),{v:'primary','data-d':'yes'}));
}
function bindDeck(d){
  const i=d.log.length,w=d.ws[i],paint=()=>render(true);
  const grade=ok=>{if(d.log.length>=d.ws.length)return;d.onGrade(w,ok);d.flip=false;d.log.push(ok);paint();const x=d.ws[d.log.length];if(x)say(x.k)};
  const flip=()=>{d.flip=!d.flip;const f=$('.gg-flash');f.classList.toggle('flip',d.flip);const [a,b]=f.querySelectorAll('.gg-face');a.setAttribute('aria-hidden',d.flip);b.setAttribute('aria-hidden',!d.flip);f.querySelector('.gg-sr').textContent=d.flip?w.m:'';say(w.k)};
  const on={flip,yes:()=>grade(true),no:()=>grade(false),say:()=>say(w.k),undo:()=>{d.log.pop();d.flip=false;paint()},exit:d.onExit,retry:()=>{d.log=[];d.flip=false;paint()},rest:()=>{d.ws=d.ws.filter((_,k)=>!d.log[k]);d.log=[];d.flip=false;paint()}};
  $$('#app [data-d]').forEach(b=>b.onclick=on[b.dataset.d]);
  if(w)ACT={flip,yes:on.yes,no:on.no};
}
