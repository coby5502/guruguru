/* ======================= i18n ======================= */
const KOQ={
1:[{q:'"우유"의 뜻은?',e:'우유＝牛乳. 한자어입니다.'},{q:'입술을 옆으로 당기고 "ウ"라고 하는 모음은?',e:'ㅡ는 "イ" 입 모양 그대로 "ウ". ㅜ는 입술을 둥글게.'},{q:'세로 모음(ㅏ·ㅓ 등)은 ㅇ의 어디에 붙나요?',o:['오른쪽','아래','왼쪽'],e:'세로 모음은 오른쪽(아), 가로 모음은 아래(오)에 붙습니다.'},{q:'"여우"의 뜻은?',e:'여우＝きつね. 여유(余裕)와 한 글자 차이니 주의.'}],
2:[{q:'"바다"의 뜻은?',e:'바다＝海. ㄷ이 어중에서 유성음이 됩니다.'},{q:'"고기"의 두 번째 ㄱ은 어떻게 들리나요?',o:['k(무성음)','g(유성음)','소리 없음'],e:'모음 사이의 ㄱ은 유성음 g로 납니다.'},{q:'"지도"를 한자로 쓰면?',e:'지도＝地図. 한자어는 소리 대응으로 외우면 쉽습니다.'},{q:'소리가 없고 모음의 "자리"가 되는 자음은?',e:'ㅇ은 글자 첫머리에서 소리가 없습니다.'}],
3:[{q:'숨을 세게 내는 소리(격음)는?',e:'카가 격음. 까는 경음, 가는 평음입니다.'},{q:'"아빠"의 뜻은?',e:'아빠＝パパ. 오빠는 여성이 부르는 오빠.'},{q:'"싸다"의 뜻은?',e:'싸다＝安い, 비싸다＝高い, 짜다＝しょっぱい.'},{q:'경음을 발음하는 요령은?',o:['숨을 세게 낸다','목을 조이고 숨을 내지 않는다','코로 숨을 낸다'],e:'"っか"의 "か"처럼 목을 조여서 냅니다.'}],
4:[{q:'"개"와 "게"의 발음은?',o:['완전히 다르다','거의 같다','게는 소리가 없다'],e:'ㅐ와 ㅔ는 현재 거의 같은 소리. 개＝犬, 게＝カニ.'},{q:'ㅗ ＋ ㅏ ＝ ?',e:'ㅗ＋ㅏ＝ㅘ.'},{q:'"회사"를 한자로 쓰면?',e:'회사＝会社.'},{q:'"의사"의 뜻은?',e:'의사＝医者(意思도 같은 철자). 의자＝椅子.'}],
5:[{q:'"옷"의 발음은?',e:'받침 ㅅ은 [ㄷ] 소리. 옷＝[옫].'},{q:'"さんま"의 "ん"에 가까운 받침은?',e:'입술을 닫는 "ん"이므로 ㅁ.'},{q:'"밥"의 뜻은?',e:'밥＝ご飯. 밤＝夜·栗, 방＝部屋.'},{q:'"앞"의 발음은?',e:'받침 ㅍ은 [ㅂ] 소리. 앞＝[압].'}],
6:[{q:'"음악"의 발음은?',e:'ㅁ이 다음 ㅇ 자리로 넘어가 [으막].'},{q:'"한국어"의 발음은?',e:'ㄱ이 넘어가 [한구거].'},{q:'"값"의 발음은?',e:'ㅄ은 왼쪽 ㅂ을 읽어 [갑].'},{q:'"고양이"의 발음은?',e:'ㅇ 받침은 넘어가지 않으므로 그대로 [고양이].'}],
7:[{q:'"ふくおか"를 한글로 쓰면?',e:'어두의 ふ→후, 어중의 く·か→쿠·카.'},{q:'내가 떠날 때 남아 있는 사람에게 하는 말은?',e:'계세요＝남는 사람에게, 가세요＝떠나는 사람에게.'},{q:'"감사합니다"의 발음은?',e:'ㅂ이 ㄴ 앞에서 [ㅁ]이 됩니다(비음화).'},{q:'"とうきょう"를 한글로 쓰면?',e:'어두는 평음, 장음은 쓰지 않으므로 도쿄.'}],
8:[{q:'"선생님"의 뜻은?',e:'선생님＝先生.'},{q:'"꽃"의 발음은?',e:'받침 ㅊ은 [ㄷ] 소리.'},{q:'"일본어"의 발음은?',e:'ㄴ이 넘어가 [일보너].'},{q:'목을 조여서 내는 소리(경음)는?',e:'따가 경음, 타가 격음, 다가 평음.'},{q:'"まつもと"를 한글로 쓰면?',e:'"つ"는 쓰, 어중의 "と"는 토.'}]
};
if(typeof KOQ_EXT!=='undefined')Object.assign(KOQ,KOQ_EXT);
/* 보강 퀴즈를 각 회차 퀴즈 뒤에 붙임. 이미 나온 문제면 그 회차에서 아직 안 물어본 단어의 뜻으로 바꾼다 (복습 기록이 번호로 저장돼 있어 빼지 않음) */
function wordQuiz(l,next){
  const later=next.map(x=>x[0]+x[2][x[3]]).join(),used=l.quiz.map(x=>x.q+x.o.join()).join()+later,ws=(l.words||[]).filter(w=>/[가-힣]/.test(w[0])),asked=l.quiz.map(x=>x.q+x.o[x.a]).join()+later,w=ws.find(w=>!used.includes(w[0])&&!used.includes(w[1]))||ws.find(w=>!asked.includes(w[0])&&!asked.includes(w[1]));if(!w)return null;
  const o=[...new Set(ws.map(x=>x[1]))].filter(m=>m!==w[1]).slice(-2);if(o.length<2)return null;
  const a=(l.no+l.quiz.length)%3;o.splice(a,0,w[1]);return [`「${w[0]}」の意味は？`,`"${w[0]}"의 뜻은?`,o,a,`${w[0]}＝${w[1]}。`,`${w[0]}＝${w[1]}.`]}
if(typeof PLUS!=='undefined')for(const n in PLUS){const l=L.find(x=>x.no===+n),p=PLUS[n];if(!l||l._plus)continue;l._plus=1;
  (p.q||[]).forEach((q,i)=>{if(l.quiz.some(x=>x.q===q[0]&&x.o.some(o=>q[2].includes(o))))q=wordQuiz(l,p.q.slice(i+1))||q;l.quiz.push({q:q[0],o:q[2],a:q[3],e:q[4]});(KOQ[n]=KOQ[n]||[]).push({q:q[1],e:q[5]})})}
const KOG={'縦棒（ㅇの右につく）':'세로 모음 (ㅇ 오른쪽에)','横棒（ㅇの下につく）':'가로 모음 (ㅇ 아래에)','基本子音（平音）':'기본 자음 (평음)','激音（息を強く）':'격음 (숨을 세게)','濃音（のどを詰める）':'경음 (목을 조여서)','ㅐ・ㅔ の仲間':'ㅐ·ㅔ 계열','ㅗ・ㅜ ＋ 母音':'ㅗ·ㅜ ＋ 모음'};
const TBL={ja:{2:'가나다表',3:'3段比較表',5:'7つの代表音',6:'発音の変化',7:'あいさつ表現'},ko:{2:'가나다표',3:'3단 비교표',5:'7가지 대표음',6:'발음 변화',7:'인사 표현'}};
const TCOLS={3:['','평음','격음','경음'],5:['대표음','받침 글자','예','일본어로 치면'],6:['철자','발음','뜻(일본어)'],7:['한국어','발음','뜻·장면(일본어)']};
if(typeof TBL_EXT!=='undefined'){Object.assign(TBL.ja,TBL_EXT.ja);Object.assign(TBL.ko,TBL_EXT.ko)}
if(typeof TCOLS_EXT!=='undefined')Object.assign(TCOLS,TCOLS_EXT);
const SHEETKO=[['읽기','소리 내어 읽고 뜻 말하기'],['받아쓰기','교사가 읽는 단어를 한글로 쓰기'],['듣고 구별하기','교사가 하나를 읽고 학생이 ○ 표시']];
const STEPS_KO=[['입문','한글과 발음','1~8회','약 2개월','한글 읽기','모음·자음·받침·연음화'],['초급 전반','자기소개와 일상 기초','9~32회','약 8개월','TOPIK 1급','-입니다·은/는·해요체·과거형·수사'],['초급 후반','생활 속 대화','33~72회','약 1년 반','TOPIK 2급','합니다체·관형형·-(으)면·불규칙 활용'],['중급 전반','이유와 경험 말하기','73~120회','약 2년 반','TOPIK 3급','인용문·-는데·반말·작문 200~300자'],['중급 후반','사회 주제와 논리','121~170회','약 3년 반','TOPIK 4급','한다체·사회 주제·논술 600~700자'],['고급 전반','전문적인 글','171~230회','약 4년 반','TOPIK 5급','논설·강연·속담·사자성어'],['고급 후반','원어민에 가까운 운용','231~290회','약 6년','TOPIK 6급','전문적인 글·230점 이상 안정']];

const I={
ja:{gotCount:(n,m)=>`覚えた ${n} / ${m}`,stepsT:'ステップ',stepOf:n=>`ステップ${n}`,ready:'教案あり',prep:'準備中',prepNote:'このステップの教案は準備中です。文法と内容の予定を確認できます。',goal:'目標',home:'ホーム',words:'単語帳',guide:'ガイド',lang:'한국어',
 prog:'ステップ0 ハングルと発音',
 again:'もう一度ふりかえる',start:'さっそくはじめる',
 instT:'アプリみたいに使える！',instA:'ホーム画面に追加すると、オフラインでも開けます',instI:'共有ボタン →「ホーム画面に追加」で、アプリのように使えます',instB:'追加',close:'閉じる',
 wod:'今日のひとこと',done:'完了',next:'NEXT!',
 no:n=>`第${n}回`,tabs:['学ぶ','単語','クイズ'],
 test:'小テスト',showA:'答えを表示',hideA:'答えを隠す',points:'ここがポイント',
 hwT:'今週の宿題',noCards:'この回は単語カードはありません',flip:'タップでうら返す',got:'覚えた',list:'単語リスト',cnt:n=>`${n.toLocaleString()}語`,
 good:'よくできました！',retry:'もう一度',
 ok:'せいかい！',search:'韓国語・日本語で検索',all:'すべて',none:'見つかりませんでした',
 noVoice:'このブラウザは音声に対応していません',addVoice:'音が出ないときは端末の設定で韓国語の音声を追加してください',pBack:'戻る',pPrint:'印刷',view:'見る・印刷',
 docs:{text:['学習テキスト','学生用、日本語'],guide:['教師用指導案','先生用、韓国語'],work:['ワークシート','授業中の練習'],hw:['宿題プリント','復習＋音読チェック']},
 flowT:'授業の流れ（60分）',practice:'練習アクティビティ',hw:'宿題',tip:'指導のコツ'},
ko:{gotCount:(n,m)=>`외운 단어 ${n} / ${m}`,stepsT:'스텝',stepOf:n=>`스텝${n}`,ready:'교안 있음',prep:'준비 중',prepNote:'이 스텝의 교안은 준비 중입니다. 문법과 내용 계획을 확인할 수 있어요.',goal:'목표',home:'홈',words:'단어장',guide:'가이드',lang:'日本語',
 prog:'스텝0 한글과 발음',
 again:'다시 복습하기',start:'바로 시작하기',
 instT:'앱처럼 쓸 수 있어요!',instA:'홈 화면에 추가하면 오프라인에서도 열 수 있어요',instI:'공유 버튼 → "홈 화면에 추가"로 앱처럼 쓸 수 있어요',instB:'추가',close:'닫기',
 wod:'오늘의 한마디',done:'완료',next:'NEXT!',
 no:n=>`제${n}회`,tabs:['배우기','단어','퀴즈'],
 test:'소테스트',showA:'정답 보기',hideA:'정답 숨기기',points:'지도 포인트',
 hwT:'숙제',noCards:'이번 회차는 단어 카드가 없어요',flip:'눌러서 뒤집기',got:'외웠어요',list:'단어 목록',cnt:n=>`${n.toLocaleString()}개`,
 good:'잘했어요!',retry:'다시 풀기',
 ok:'정답!',search:'한국어·일본어로 검색',all:'전체',none:'찾을 수 없어요',
 noVoice:'이 브라우저는 음성을 지원하지 않아요',addVoice:'소리가 안 나면 기기 설정에서 한국어 음성을 추가해 주세요',pBack:'돌아가기',pPrint:'인쇄',view:'보기·인쇄',
 docs:{text:['학습 텍스트','학생용, 일본어'],guide:['교사용 지도안','선생님용, 한국어'],work:['워크시트','수업 중 연습, 일본어'],hw:['숙제 프린트','복습＋음독 체크, 일본어']},
 flowT:'수업 진행 (60분)',practice:'연습 활동',hw:'숙제',tip:'지도 팁'}
};
let LANG=(()=>{try{const v=localStorage.getItem('kk-lang');if(v)return JSON.parse(v)}catch(e){}return /^ko/i.test(navigator.language||'')?'ko':'ja'})();
const T=()=>I[LANG];
/* lesson view-model in current language */
function V(l){
  if(LANG==='ja')return l;
  const k=KO[l.no],q=KOQ[l.no];
  return {...l,title:k.title,sub:k.sub,goals:k.goals,points:k.points,
    letters:l.letters&&l.letters.map(g=>({...g,g:KOG[g.g]||g.g})),
    table:l.table&&{...l.table,cols:TCOLS[l.no]||l.table.cols},
    sheet:l.sheet&&l.sheet.map((s,i)=>({...s,t:s.kt||SHEETKO[i][0],d:s.kd||SHEETKO[i][1]})),
    quiz:l.quiz.map((x,i)=>({...x,q:q[i].q,e:q[i].e,o:q[i].o||x.o}))};
}

const STEPS=[
 {n:0,name:'入門',sub:'ハングルと発音',range:'第1〜8回',total:'約2ヶ月',goal:'ハングルが読める',key:'母音・子音・パッチム・連音化'},
 {n:1,name:'初級前半',sub:'自己紹介と日常の基本',range:'第9〜32回',total:'約8ヶ月',goal:'TOPIK 1級',key:'-입니다・은/는・해요体・過去形・数詞'},
 {n:2,name:'初級後半',sub:'生活の中のやりとり',range:'第33〜72回',total:'約1年半',goal:'TOPIK 2級',key:'합니다体・連体形・-(으)면・不規則活用'},
 {n:3,name:'中級前半',sub:'理由と経験を語る',range:'第73〜120回',total:'約2年半',goal:'TOPIK 3級',key:'引用文・-는데・パンマル・作文200〜300字'},
 {n:4,name:'中級後半',sub:'社会の話題と論理',range:'第121〜170回',total:'約3年半',goal:'TOPIK 4級',key:'한다体・社会テーマ・論説文600〜700字'},
 {n:5,name:'上級前半',sub:'専門的な文章へ',range:'第171〜230回',total:'約4年半',goal:'TOPIK 5級',key:'論説・講演・ことわざ・四字熟語'},
 {n:6,name:'上級後半',sub:'ネイティブに近い運用',range:'第231〜290回',total:'約6年',goal:'TOPIK 6級',key:'専門的な文章・230点以上を安定'}
];
const ST=i=>{const s=STEPS[i];if(LANG==='ja')return s;const k=STEPS_KO[i];return {...s,name:k[0],sub:k[1],range:k[2],total:k[3],goal:k[4],key:k[5]}};

/* ======================= utils ======================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isKo=s=>/[가-힣ㄱ-ㆎ]/.test(s);
const store={get(k,d){try{const v=localStorage.getItem('kk-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('kk-'+k,JSON.stringify(v))}catch(e){}}};
let done=store.get('done',[]);
try{const old=JSON.parse(localStorage.getItem('step0-done')||'null');if(Array.isArray(old)&&!done.length){done=old;store.set('done',done)}}catch(e){}
let visited=store.get('visited',{});

const toast=m=>U.toast(m);
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* speech: pre-recorded natural voice (Supertonic) → fallback to device TTS */
const AUDIO=/*__AUDIO__*/{};
const cleanSay=t=>String(t).replace(/○○/g,'다나카').replace(/[［］\[\]○]/g,'').replace(/（.*?）/g,'').trim();
let koVoice=null,warned=false,curA=null;const acache={};
function loadVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang));
  const rank=v=>(/natural|neural|premium|enhanced|online/i.test(v.name)?4:0)+(/google|yuna|sunhi|heami|injoon|sora/i.test(v.name)?2:0)+(v.localService?0:1);
  koVoice=vs.sort((a,b)=>rank(b)-rank(a))[0]||null}catch(e){}}
if('speechSynthesis' in window){loadVoice();speechSynthesis.onvoiceschanged=loadVoice}
function ttsFallback(t){
  if(!('speechSynthesis' in window)){if(!warned){warned=true;toast(T().noVoice)}return}
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/ \/ /g,', '));u.lang='ko-KR';u.rate=.85;if(koVoice)u.voice=koVoice;speechSynthesis.speak(u);
    if(!koVoice&&!warned)setTimeout(()=>{loadVoice();if(!koVoice&&!warned){warned=true;toast(T().addVoice)}},400)}catch(e){}
}
function say(t,el){
  if(el){el.classList.add('playing');setTimeout(()=>el.classList.remove('playing'),350)}
  const c=cleanSay(t),h=AUDIO[c];
  try{if(curA){curA.pause();curA.currentTime=0}}catch(e){}
  try{speechSynthesis&&speechSynthesis.cancel()}catch(e){}
  if(!h)return ttsFallback(c);
  const a=acache[h]||(acache[h]=new Audio('audio/'+h+'.mp3'));curA=a;
  try{a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>ttsFallback(c))}catch(e){ttsFallback(c)}
}
function preload(list){list.forEach(t=>{const h=AUDIO[cleanSay(t)];if(h&&!acache[h]){const a=new Audio();a.preload='auto';a.src='audio/'+h+'.mp3';acache[h]=a}})}

function words(l){
  if(l.words)return l.words.map(w=>({k:w[0],m:w[1],p:w[2]||'',no:l.no}));
  return (l.sheet?l.sheet[0].items:[]).map(x=>{const m=x[1].match(/^［(.+?)］(.*)$/);return {k:x[0],m:m?m[2]:x[1],p:m?m[1]:'',no:l.no}});
}
const ALLW=L.flatMap(words);
const nextIdx=()=>{const i=L.findIndex(l=>!done.includes(l.no));return i<0?0:i};

/* ---------- 선생님 모드 문구 ---------- */
const TM={ja:{mode:'授業モード',prints:'授業資料',tprints:'資料',cur:'カリキュラム',tcur:'ガイド',plan:'授業プラン',learn:'学習内容',key:'解答',preview:'生徒が見る画面のプレビューです',next:'最初の授業',recent:'前回開いた授業',prep:'授業プランを開く',guidePdf:'指導案',docs:'教材4種＋指導案',board:'板書ポイント',script:'会話スクリプト',drillKey:'文型練習の解答',tipT:'文化・表現の指導ポイント',forSt:'生徒向けの説明',play:'出題モード',printsLead:'すべての回の教科書・ワークシート・宿題・指導案をまとめてダウンロードできます。',goal:'授業目標'},
 ko:{mode:'수업 모드',prints:'수업 자료',tprints:'자료',cur:'커리큘럼',tcur:'커리큘럼',plan:'수업안',learn:'학습 내용',key:'퀴즈·정답',preview:'학생에게 보이는 화면 미리보기예요',next:'첫 수업',recent:'지난번에 연 수업',prep:'수업안 열기',guidePdf:'지도안',docs:'교재 4종＋지도안',board:'판서 포인트',script:'회화 대본',drillKey:'문형 연습 정답',tipT:'문화·표현 지도 포인트',forSt:'학생용 설명',play:'출제 모드',printsLead:'모든 회차의 교재·워크시트·숙제·지도안을 한곳에서 내려받을 수 있어요.',goal:'수업 목표'}};
const TMx=()=>TM[LANG];

/* ======================= chrome ======================= */

function applyLang(){document.documentElement.lang=LANG;document.title=tr('한국어 교실 | ぐるぐる','かんこくご教室 | ぐるぐる')}

/* ======================= STEPS (uniform) ======================= */
function stepLessons(n){
  if(n===0)return L.filter(l=>l.no<=8).map(l=>({no:l.no,ja:l.title,ko:KO[l.no].title,g:LANG==='ko'?KO[l.no].sub:l.sub,ready:true}));
  const s=SYL[n];return s.items.map((x,i)=>{const no=s.from+i;return {no,ja:x[0],ko:x[1],g:x[2],ready:L.some(l=>l.no===no)}});
}
const stepOfLesson=no=>{for(let n=6;n>=0;n--){if(n===0||no>=SYL[n].from)return n}return 0};
function stepStat(n){const ls=stepLessons(n),d=ls.filter(x=>done.includes(x.no)).length,r=ls.filter(x=>x.ready).length;return {total:ls.length,done:d,ready:r}}
function stepCard(n){const s=ST(n),st=stepStat(n);
  return course({href:`#/s/${n}`,pct:teachView()?0:st.done/st.total*100,label:String(n),title:esc(s.name),note:esc(s.goal)+'<br>'+(st.done&&!teachView()?tr(`${st.total}회 중 ${st.done}회 완료`,`${st.total}回中 ${st.done}回 完了`):tr(`${st.total}회`,`全${st.total}回`))})}
function vStep(n){
  const s=ST(n),st=stepStat(n),ls=stepLessons(n),tv=teachView(),nx=ls.find(x=>x.ready&&!done.includes(x.no));
  return U.pagehead({back:'#/',title:`${stepName(n)} ${s.name}`,sub:tv?s.range:tr(`${st.total}회 중 ${st.done}회 완료`,`${st.total}回中 ${st.done}回 完了`),end:tv?'':U.ring({pct:st.done/st.total*100,label:String(n),aria:Math.round(st.done/st.total*100)+'%'})})
    +`<div class="gg-stack-l"><p class="gg-muted">${esc(s.sub)}. ${esc(s.key)}</p>${!tv&&nx?btn(st.done?tr('이어서 하기','つづきから'):tr('첫 레슨 시작','最初のレッスンへ'),{v:'primary',block:true,href:'#/l/'+nx.no}):''}<div class="gg-card">${kv([[T().goal,esc(s.goal)],[tr('회차','授業'),esc(s.range)],[tr('여기까지','ここまで'),esc(s.total)]])}</div></div>`
    +sect(tr('레슨','レッスン'),(st.ready<st.total?`<p class="gg-muted">${T().prepNote}</p>`:'')+list(ls.map(x=>{const d=!tv&&done.includes(x.no);
      return row({href:x.ready?'#/l/'+x.no:null,off:!x.ready,lead:stepNo(x.no,d?'done':!tv&&nx&&nx.no===x.no?'on':''),title:esc(tr(x.ko,x.ja)),sub:`<span lang="${/[가-힣]/.test(x.g)?'ko':'ja'}">${esc(x.g)}</span>`,end:x.ready?'':T().prep})})),{note:st.total})
    +sect(tr('PDF 학습지','PDFプリント'),bundleGrid(n));
}

/* ======================= HOME ======================= */
let deferredPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;if(route().v==='home')render(true)});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function vHome(){
  const t=T(),tv=teachView(),nl=V(L[nextIdx()]),sn=stepOfLesson(nl.no),all=done.length>=L.length,due=srsDue().length;
  const w=ALLW[Math.floor(Date.now()/864e5)%ALLW.length],inst=!standalone()&&!store.get('hideInstall',false)&&(deferredPrompt||isIOS);
  return (tv?teacherHero():U.today({pct:done.length/L.length*100,art:mascotSVG(evoStage(done.length)),title:all?tr('모든 레슨을 끝냈어요','すべてのレッスンが終わりました'):esc(nl.title),note:all?tr('복습 카드로 기억을 다져 보세요','復習カードで記憶を固めましょう'):`${stepName(sn)} ${esc(ST(sn).name)}, ${lessonName(nl.no)}`,
        btns:(all?'':btn(done.length?tr('이어서 하기','つづきから'):tr('시작하기','はじめる'),{v:'primary',href:'#/l/'+nl.no}))+btn(tr('복습하기','復習する'),{v:all?'primary':'',href:'#/review'})})
      +sect('',evoCard())
      +sect('',stats([[tr('끝낸 레슨','終えたレッスン'),done.length],[tr('복습할 카드','復習カード'),due],[tr('연속 학습','連続学習'),tr(`${streak()}일`,`${streak()}日`)]])))
    +sect('',accountRow())
    +(applyCard()?sect('',applyCard()):'')+nextLessonCard()
    +sect(t.stepsT,`<div class="gg-grid gg-grid-3">${[0,1,2,3,4,5,6].map(stepCard).join('')}</div>`,{note:tr('전 290회','全290回')})
    +(tv?sect(tr('자료','資料'),list([row({href:'#/prints',lead:ic('file'),title:TMx().prints,sub:tr('교재, 워크시트, 숙제, 지도안 PDF','教材、ワークシート、宿題、指導案のPDF')}),row({href:'#/guide',lead:ic('map'),title:TMx().cur})])):sect(tr('실력 확인','実力チェック'),list([testCard(),mockCard()])))
    +sect(t.wod,`<div class="gg-list"><div class="gg-example"><div class="gg-src" lang="ko">${esc(w.k)}</div>${ibtn('speaker',tr('듣기','聞く'),{'data-say':w.k})}<div class="gg-tr" lang="ja">${esc(w.m)}<br>${esc(kn(w))}</div></div></div>`)
    +(inst?sect('',callout('tip',t.instT,`${deferredPrompt?t.instA:t.instI}<div class="gg-btns ko-mt">${deferredPrompt?btn(t.instB,{sm:true,id:'instBtn'}):''}${btn(t.close,{sm:true,v:'ghost',id:'instX'})}</div>`)):'');
}
function bindHome(){
  bindApply();bindSay($('#app'));
  const ev=$('#evoBtn');if(ev)ev.onclick=openDex;
  const ib=$('#instBtn');if(ib)ib.onclick=async()=>{deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null;render(true)};
  const ix=$('#instX');if(ix)ix.onclick=()=>{store.set('hideInstall',true);render(true)};
}

/* ======================= LESSON ======================= */
const TABK=['learn','cards','quiz'];

function vLesson(no,tab){
  const l0=L.find(x=>x.no===no),l=V(l0),t=T(),tv=teachView(),TK=tv?['plan','learn','quiz']:TABK,ws=words(l);if(!TK.includes(tab))tab=TK[tab==='cards'?1:0];
  if(tv)store.set('tlast',no);else{if(!(visited[no]&&visited[no][tab])){visited[no]=visited[no]||{};visited[no][tab]=1;store.set('visited',visited)}markDay()}
  if(tab==='cards'&&DK)return deckHTML(DK);
  if(tab==='quiz'&&(!tv||tqPlay)){if(!QL)QL=lessonQuiz(no);return quizHTML(QL)}
  const TL=tv?[TMx().plan,TMx().learn,TMx().key]:t.tabs,cnt={cards:ws.length,quiz:l.quiz.length};
  const i=L.indexOf(l0),prev=L[i-1],next=L[i+1];
  const nxt=tv?'':tab==='learn'?btn(ws.length?tr('단어 보기','単語を見る'):tr('퀴즈 풀기','クイズを解く'),{v:'primary',block:true,href:`#/l/${no}/${ws.length?'cards':'quiz'}`}):'';
  return U.pagehead({back:`#/s/${stepOfLesson(no)}`,title:l.title,sub:`${lessonName(no)}, ${l.sub}`})
    +`<div class="gg-stack-l" id="panel"><nav class="gg-tabs gg-sticky" aria-label="${tr('레슨','レッスン')}">${TK.map((k,j)=>`<a href="#/l/${no}/${k}"${k===tab?' aria-current="page"':''}>${esc(TL[j])}${cnt[k]?`<small>${cnt[k]}</small>`:''}</a>`).join('')}</nav>
    ${tab==='plan'?pPlan(l):tab==='learn'?pLearn(l):tab==='cards'?pCards(l):pKey(l)}${nxt}</div>`
    +(tab==='quiz'||tab==='cards'?'':sect(tr('마무리','まとめ'),`<div class="gg-stack">${list([...(next?[row({href:`#/l/${next.no}`,title:esc(V(next).title),sub:tr('다음 레슨','次のレッスン')})]:[row({href:`#/s/${stepOfLesson(no)}`,title:tr('레슨 목록으로','レッスン一覧へ')})]),...(prev?[row({href:`#/l/${prev.no}`,title:esc(V(prev).title),sub:tr('이전 레슨','前のレッスン')})]:[])])}${blk(tr('PDF 학습지','PDFプリント'),printCards(no))}</div>`));
}
function pLearn(l){
  const t=T();let h=(teachView()?callout('info','',TMx().preview):'')+goals(l);
  if(l.letters)l.letters.forEach(g=>{h+=blk(esc(g.g),`<div class="ko-tiles">${g.items.map(x=>`<button type="button" class="ko-tile" data-say="${esc(x[0])}"><b lang="ko">${x[1]}</b><span lang="ko">${x[0]}</span><small lang="ja">${esc(x[2])}</small></button>`).join('')}</div>`)});
  if(l.table){const lf=l.table.left||[];
    h+=blk(TBL[LANG][l.no],table(l.table.cols.map(esc),l.table.rows.map(r=>r.map((c,k)=>{
      if((l.no===2||l.no===3)&&k===0)return `<b${kol(c)}>${esc(c)}</b>`;
      if(lf.includes(k))return `<span lang="ja">${esc(c)}</span>`;
      if(c!=='—'&&isKo(c)&&!/^［/.test(c)&&!/ㄱ ㅋ|ㄷ ㅌ|ㅂ ㅍ/.test(c)){const sv=(l.no===6||l.no===7)&&k===1?r[0]:c.replace(/［.*$/,'').replace(/（.*$/,'');return /[가-힣]/.test(sv)?`<button type="button" class="ko-say" lang="ko" data-say="${esc(sv)}">${esc(c)}</button>`:`<span lang="ko">${esc(c)}</span>`}
      return esc(c)})))+`<p class="gg-caption">${tr('한국어를 누르면 소리가 나요','韓国語を押すと音声が流れます')}</p>`)}
  if(l.sheet)h+=blk(t.test,`<div class="gg-stack ko-sheet" id="sheet">${l.sheet.map(s=>`<div class="gg-stack-s"><h3 class="gg-h3">${s.t}</h3><p class="gg-muted">${s.d}</p>${table(null,s.items.map((x,i)=>[i+1,`<span lang="ko">${esc(x[0])}</span>`,`<span class="ko-ans" lang="ja">${esc(x[1])}</span>`]))}</div>`).join('')}</div>`,btn(t.showA,{sm:true,id:'ansBtn'}));
  return h+pDialog(l)+points(l)+pDrill(l)+pTip(l)+pSpeak(l)+blk(t.hwT,bullets(l.homework.map(esc)));
}
function pPlan(l){
  const t=T(),m=TMx(),p=PL(l.no),k0=KO[l.no],L0=L.find(x=>x.no===l.no),k=LANG==='ko'?k0:{flow:L0.flow.map(f=>[f[1],f[2]]),practice:L0.practice,homework:L0.homework,memo:L0.memo};let acc0=0;
  return goals(l)
    +blk(t.flowT,table([tr('시간','時間'),tr('활동','活動'),tr('내용','内容')],l.flow.map((f,j)=>{const s=acc0;acc0+=f[0];return [`<span class="ko-nw">${s}~${acc0}${tr('분','分')}</span>`,`<b>${esc(k.flow[j][0])}</b>`,esc(k.flow[j][1])]})))
    +blk(t.practice,bullets(k.practice.map(esc)))+blk(t.hw,bullets(k.homework.map(esc)))+callout('tip',t.tip,esc(k.memo))
    +points(l,m.board)+pDialog(l,m.script)+pDrill(l,m.drillKey)
    +(p&&p.t?blk(m.tipT,`<p lang="ko">${esc(p.t[1])}</p>${callout('info',m.forSt,`<span lang="ja">${esc(p.t[0])}</span>`)}`):'');
}
let tqPlay=false;
function pKey(l){const m=TMx();
  return btns(btn(m.play,{v:'primary',id:'tqPlay'}))+blk(m.key,list(l.quiz.map((q,i)=>row({lead:stepNo(i+1),title:esc(q.q),sub:`<strong${kol(q.o[q.a])}>${esc(q.o[q.a])}</strong><br>${q.o.map((o,j)=>`${j+1}. <span${kol(o)}>${esc(o)}</span>`).join('  ')}${q.e?'<br>'+esc(q.e):''}`}))))}
/* ---------- 보강: 회화 · 문형 연습 · 문화 메모 ---------- */
const PT={ja:{dlg:'会話',tr:'訳',play:'通して聞く',stop:'止める',drill:'練習ドリル',all:'答えを全部見る',hide:'答えをかくす',tap:'タップで答え',tip:'文化・表現メモ'},
 ko:{dlg:'회화',tr:'번역',play:'전체 듣기',stop:'멈추기',drill:'문형 연습',all:'정답 모두 보기',hide:'정답 숨기기',tap:'눌러서 정답',tip:'문화·표현 메모'}};
const PL=no=>typeof PLUS!=='undefined'?PLUS[no]:null;
function pDialog(l,ttl){const p=PL(l.no);if(!p||!p.d)return '';const a=PT[LANG],sp=p.d[0][0];
  return blk(ttl||a.dlg,`<div class="gg-dialogue" id="dlg">${p.d.map(x=>`<button type="button" class="gg-bubble${x[0]===sp?'':' gg-me'}" data-say="${esc(x[1])}"><small lang="ko">${esc(x[0])}</small><span lang="ko">${esc(x[1])}</span><small class="ko-tr" lang="ja">${esc(x[2])}</small></button>`).join('')}</div>`,
    `<div class="gg-hstack">${btn(a.tr,{sm:true,v:'ghost',id:'dlgTr','aria-pressed':'true'})}${btn(a.play,{sm:true,id:'dlgPlay'})}</div>`)}
function pDrill(l,key){const p=PL(l.no);if(!p||!p.x)return '';const a=PT[LANG];
  return blk(key||a.drill,`${p.r?`<p class="gg-muted">${esc(p.r[tr(1,0)])}</p>`:''}<div class="gg-list${key?' all':''}" id="drill">${p.x.map((x,i)=>`<button type="button" class="gg-row ko-dr" aria-expanded="${!!key}" data-a="${esc(x[1])}">${stepNo(i+1)}<span class="gg-row-main"><b>${esc(x[0])}</b><small class="ko-hint">${a.tap}</small><small class="ko-ans"><strong${kol(x[1])}>${esc(x[1])}</strong>${x[2]?`<br>${esc(x[2])}`:''}</small></span></button>`).join('')}</div>`,btn(key?a.hide:a.all,{sm:true,id:'drAll'}))}
function pTip(l){const p=PL(l.no);return p&&p.t?callout('tip',PT[LANG].tip,esc(p.t[tr(1,0)])):''}
function sayP(t){return new Promise(res=>{const c=cleanSay(t),h=AUDIO[c];
  if(h){const a=acache[h]||(acache[h]=new Audio('audio/'+h+'.mp3'));curA=a;a.currentTime=0;a.onended=()=>res();a.onerror=()=>res();const p=a.play();if(p&&p.catch)p.catch(()=>res());return}
  if(!('speechSynthesis' in window))return setTimeout(res,600);
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(c);u.lang='ko-KR';u.rate=.85;if(koVoice)u.voice=koVoice;u.onend=()=>res();u.onerror=()=>res();speechSynthesis.speak(u)}catch(e){res()}})}
let dlgRun=0;
function bindPlus(){
  const a=PT[LANG],trb=$('#dlgTr'),dl=$('#dlg'),pb=$('#dlgPlay'),dr=$('#drill');
  if(dl){trb.onclick=()=>trb.setAttribute('aria-pressed',String(!dl.classList.toggle('no-tr')));
    pb.onclick=async()=>{if(dlgRun){dlgRun=0;pb.textContent=a.play;try{curA&&curA.pause();speechSynthesis.cancel()}catch(e){}return}
      const id=dlgRun=Date.now();pb.textContent=a.stop;
      for(const b of dl.querySelectorAll('.gg-bubble')){if(dlgRun!==id||!b.isConnected)break;b.classList.add('playing');await sayP(b.dataset.say);b.classList.remove('playing');await new Promise(r=>setTimeout(r,250))}
      if(dlgRun===id){dlgRun=0;if(pb.isConnected)pb.textContent=a.play}}}
  if(dr){const set=(b,o)=>b.setAttribute('aria-expanded',o),all=$('#drAll');
    dr.querySelectorAll('.ko-dr').forEach(b=>b.onclick=()=>{const o=b.getAttribute('aria-expanded')!=='true';set(b,o);if(o&&isKo(b.dataset.a))say(b.dataset.a)});
    all.onclick=()=>{const o=dr.classList.toggle('all');dr.querySelectorAll('.ko-dr').forEach(b=>set(b,o));all.textContent=o?a.hide:a.all}}
}
function pCards(l){
  const ws=words(l),got=new Set(store.get('got-'+l.no,[]));if(!ws.length)return empty('cards',T().noCards,'',btn(tr('퀴즈 풀기','クイズを解く'),{v:'primary',href:`#/l/${l.no}/quiz`}));
  return btns(btn(tr('단어 카드로 외우기','単語カードで覚える'),{v:'primary',id:'deckGo'}),btn(tr('퀴즈 풀기','クイズを解く'),{href:`#/l/${l.no}/quiz`}))
    +blk(T().list,list(ws.map(x=>wrow(x,got.has(x.k)?badge(tr('외웠어요','覚えた'),'ok'):''))),`<span class="gg-muted gg-small">${T().gotCount(got.size,ws.length)}</span>`)}
const kn=w=>KANA(w.p||w.k);
const wrow=(x,end)=>row({button:true,icon:'speaker','data-say':x.k,title:`<span lang="ko">${esc(x.k)}</span>`,sub:`<span lang="ja">${esc(x.m)}</span><br><span lang="ja">${esc(kn(x))}</span>${x.p?` <span lang="ko">［${esc(x.p)}］</span>`:''}`,end});

function bindSay(root=document){root.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say,b))}
function bindLesson(no,tab){
  const l=V(L.find(x=>x.no===no)),t=T();
  if(tab==='cards'&&DK)return bindDeck(DK);
  if(tab==='quiz'&&QL)return bindQuiz(QL);
  const panel=$('#panel');bindSay(panel);preload([...panel.querySelectorAll('[data-say]')].slice(0,40).map(e=>e.dataset.say));bindPlus();bindSpeak(l);
  const ab=$('#ansBtn');if(ab)ab.onclick=()=>{ab.textContent=$('#sheet').classList.toggle('show')?t.hideA:t.showA};
  const tp=$('#tqPlay');if(tp)tp.onclick=()=>{tqPlay=true;QL=null;render(true);scrollTo(0,0)};
  const dg=$('#deckGo');if(dg)dg.onclick=()=>{const ws=words(l),g=new Set(store.get('got-'+no,[])),rest=ws.filter(w=>!g.has(w.k));
    DK={ws:rest.length?rest:ws,log:[],flip:false,next:[tr('퀴즈 풀기','クイズを解く'),`#/l/${no}/quiz`],onExit:()=>{DK=null;render(true);scrollTo(0,0)},
      onGrade:(w,ok)=>{const s=new Set(store.get('got-'+no,[]));if(ok){s.add(w.k);srsAdd('w:'+w.k,1);buzz(15)}else s.delete(w.k);store.set('got-'+no,[...s]);markDay()}};
    render(true);scrollTo(0,0);say(DK.ws[0].k)};
}

/* ======================= WORDS ======================= */
let wf={q:'',no:0,max:60};
function vWords(){
  const t=T();
  return U.pagehead({title:t.words,sub:tr(`${ALLW.length.toLocaleString()}개. 누르면 소리가 나요`,`${ALLW.length.toLocaleString()}語。押すと音声が流れます`)})
    +`<div class="gg-stack"><div class="gg-search">${ic('search')}${input({id:'wq',type:'search',enterkeyhint:'search',autocomplete:'off',spellcheck:'false','aria-label':t.search,placeholder:t.search,value:wf.q})}${ibtn('x',tr('지우기','消す'),{id:'wclr',hidden:!wf.q})}</div>
    <select class="gg-input" id="wno" aria-label="${tr('레슨','レッスン')}"><option value="0">${tr('모든 레슨','すべてのレッスン')}</option>${[0,1,2,3,4,5,6].map(n=>`<optgroup label="${stepName(n)} ${esc(ST(n).name)}">${stepLessons(n).filter(x=>x.ready).map(x=>`<option value="${x.no}"${wf.no===x.no?' selected':''}>${lessonName(x.no)} ${esc(tr(x.ko,x.ja))}</option>`).join('')}</optgroup>`).join('')}</select>
    <p class="gg-muted gg-small" id="wc" role="status"></p><div id="wl"></div></div>`;
}
function bindWords(){
  const t=T(),inp=$('#wq'),clr=$('#wclr');
  const draw=()=>{const q=wf.q.trim().toLowerCase(),r=ALLW.filter(w=>(!wf.no||w.no===wf.no)&&(!q||(w.k+w.m+w.p).toLowerCase().includes(q)));
    $('#wc').textContent=t.cnt(r.length);
    $('#wl').innerHTML=r.length?list(r.slice(0,wf.max).map(x=>wrow(x,wf.no?'':lessonName(x.no))))+(r.length>wf.max?`<div class="ko-mt">${btn(tr('더 보기','もっと見る'),{block:true,id:'wmore'})}</div>`:''):empty('search',tr('맞는 단어가 없어요','見つかりませんでした'),tr('뜻이나 단어의 일부로 다시 찾아보세요.','意味や単語の一部でもう一度探してみてください。'));
    bindSay($('#wl'));const m=$('#wmore');if(m)m.onclick=()=>{wf.max+=120;draw()}};
  inp.oninput=()=>{wf.q=inp.value;wf.max=60;clr.hidden=!wf.q;draw()};inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)inp.blur()};
  clr.onclick=()=>{inp.value='';inp.oninput();inp.focus()};
  $('#wno').onchange=e=>{wf.no=+e.target.value;wf.max=60;draw()};
  draw();
}

/* ======================= GUIDE ======================= */
const GT={
ja:{t:'カリキュラムガイド',lead:'週1回60分 × 1対1で、約6年でTOPIK 6級へ。',leadP:'語順・助詞・漢字語が似ているのが日本語話者の強み。つまずきやすい発音と敬語には最初から時間をかけます。',
 road:['ロードマップ','7つのステップと目標'],
 prints:['プリント集（PDF）','4種類 × 全290回・ステップまとめ'],printsN:'A4サイズ。ワークシートと宿題の最後のページは解答。教師用指導案は韓国語です。',
 topik:['TOPIKの形式と合格ライン','TOPIK I・II'],kv:[['TOPIK I（1〜2級）','聞き30・読み40／200点'],['TOPIK II（3〜6級）','聞き50・書き4・読み50／300点'],['書き（TOPIK II）','51・52 空欄／53 グラフ説明／54 論説文']],lv:'級',pt:'点〜',topikN:'日程・形式は公式サイト（topik.go.kr）で確認。',
 lesson:['60分授業の流れ','毎回この流れで進めます'],flow:['あいさつ・フリートーク','宿題チェック・復習','新しい文法・語彙','練習（会話・ロールプレイ）','発音・聞き取り','まとめ・宿題'],min:'分',lessonN:'宿題は週2〜3時間。初級はドリルと音読、中級は作文とシャドーイング、上級は論説文と要約。',
 mats:['使用教材','メイン教材＋オリジナル教案'],matsSub:['ステップ0、ハングル導入','ステップ1・2、メイン教科書','ステップ1・2、宿題用','ステップ1〜4、語彙','ステップ1・2、試験対策','ステップ3〜6、試験対策'],matsN:'TOPIK公式サイトの過去問（無料）を模擬試験に使います。教材は購入時に最新版を確認してください。',},
ko:{t:'커리큘럼 가이드',lead:'주 1회 60분 1:1 수업으로, 약 6년에 TOPIK 6급까지.',leadP:'어순·조사·한자어가 비슷한 것이 일본어 화자의 강점. 막히기 쉬운 발음과 존댓말에는 처음부터 시간을 들입니다.',
 road:['로드맵','7개 스텝과 목표'],
 prints:['프린트 모음 (PDF)','4종 × 전 290회·스텝 묶음'],printsN:'A4 크기. 워크시트와 숙제의 마지막 페이지는 정답. 학생용 자료는 일본어, 교사용 지도안은 한국어입니다.',
 topik:['TOPIK 형식과 합격 기준','TOPIK I·II'],kv:[['TOPIK I (1~2급)','듣기 30·읽기 40 / 200점'],['TOPIK II (3~6급)','듣기 50·쓰기 4·읽기 50 / 300점'],['쓰기 (TOPIK II)','51·52 빈칸 / 53 그래프 설명 / 54 논술']],lv:'급',pt:'점~',topikN:'일정·형식은 공식 사이트(topik.go.kr)에서 확인하세요.',
 lesson:['60분 수업 흐름','매번 이 흐름으로 진행합니다'],flow:['인사·프리토킹','숙제 확인·복습','새 문법·어휘','연습(회화·롤플레이)','발음·듣기','정리·숙제'],min:'분',lessonN:'숙제는 주 2~3시간. 초급은 드릴과 음독, 중급은 작문과 섀도잉, 고급은 논술과 요약.',
 mats:['사용 교재','메인 교재 ＋ 자체 교안'],matsSub:['스텝0, 한글 도입','스텝1·2, 메인 교과서','스텝1·2, 숙제용','스텝1~4, 어휘','스텝1·2, 시험 대비','스텝3~6, 시험 대비'],matsN:'TOPIK 공식 사이트의 기출문제(무료)를 모의고사로 씁니다. 교재는 구입 시 최신판을 확인하세요.',}
};

function vPrints(){
  return U.pagehead({title:TMx().prints,sub:TMx().printsLead})+callout('info','',GT[LANG].printsN)
    +STEP_RANGE.map((r,n)=>{const ls=L.filter(l=>l.no>=r[0]&&l.no<=r[1]).sort((a,b)=>a.no-b.no);
      return sect(`${stepName(n)} ${esc(ST(n).name)}`,`<div class="gg-stack">${bundleGrid(n)}${acc([{title:DT().lessons,sub:tr(`${ls.length}회`,`${ls.length}回`),body:list(ls.map(l=>row({button:true,'data-docs':l.no,title:`${l.no}. ${esc(V(l).title)}`})))}])}</div>`,{note:esc(ST(n).range)})}).join('')}
function vGuide(){
  const g=GT[LANG],tv=teachView(),flow=[5,10,20,15,7,3];let a0=0;
  const books=['『1時間でハングルが読めるようになる本』','『できる韓国語 初級Ⅰ・Ⅱ』','『韓国語文法ドリル』','『hanaの韓国語単語』','『TOPIK I 総合対策』','『TOPIK II 総合対策』'];
  return U.pagehead({title:g.t,sub:g.lead})+`<p>${g.leadP}</p>`
    +sect(g.road[0],list(STEPS.map((_,i)=>{const s=ST(i);return row({href:'#/s/'+i,lead:stepNo(i),title:`${esc(s.name)}, ${esc(s.sub)}`,sub:`${esc(s.range)}, ${esc(s.total)}<br>${esc(s.key)}`,end:esc(s.goal.replace('ハングルが読める','ハングル').replace('한글 읽기','한글'))})})))
    +(tv?'':sect(g.prints[0],list([row({href:'#/prints',lead:ic('file'),title:TMx().prints,sub:g.prints[1]})])))
    +sect(g.topik[0],`<div class="gg-stack"><div class="gg-card">${kv(g.kv)}</div>${table([tr('급','級'),tr('합격 점수','合格点'),tr('만점','満点')],[[1,80,200],[2,140,200],[3,120,300],[4,150,300],[5,190,300],[6,230,300]].map(([n,v,m])=>[n+g.lv,v+g.pt,m]),true)}<p class="gg-caption">${g.topikN.replace('※ ','')}</p></div>`)
    +(tv?sect(g.lesson[0],`${table([tr('시간','時間'),tr('활동','活動')],flow.map((f,k)=>{const s=a0;a0+=f;return [`${s}~${a0}${g.min}`,g.flow[k]]}))}<p class="gg-caption ko-mt">${g.lessonN}</p>`,{note:g.lesson[1]}):'')
    +sect(g.mats[0],`${list(books.map((b,i)=>row({lead:ic('book'),title:`<span lang="ja">${b}</span>`,sub:g.matsSub[i]})))}<p class="gg-caption ko-mt">${g.matsN}</p>`,{note:g.mats[1]});
}

/* 표: 화면에 안 들어가면 카드형으로 */

/* ======================= router ======================= */
function route(){const h=location.hash.replace(/^#\/?/,'').split('/');
  if(h[0]==='l'&&h[1]&&L.some(l=>l.no===+h[1])){const tv=teachView(),tk=tv?['plan','learn','quiz','cards']:TABK;return {v:'lesson',no:+h[1],tab:tk.includes(h[2])?h[2]:tv?'plan':'learn'}}
  if(h[0]==='print'&&h[1]&&/^s\d$/.test(h[1]))return {v:'print',no:0,sn:+h[1].slice(1),t:h[2]||'text'};
  if(h[0]==='print'&&h[1])return {v:'print',no:+h[1],t:h[2]||'text'};
  if(h[0]==='s'&&h[1]!=null&&/^[0-6]$/.test(h[1]))return {v:'step',n:+h[1]};
  if(h[0]==='words')return {v:'words'};if(h[0]==='prints'||(h[0]==='guide'&&h[1]==='prints'&&teachView()))return {v:'prints'};if(h[0]==='guide')return {v:'guide',open:h[1]||''};
  if(h[0]==='lessons')return {v:'lessons'};if((h[0]==='chat'||h[0]==='book')&&/^\d+$/.test(h[1]||''))return {v:h[0],id:+h[1]};if(h[0]==='test')return {v:'test'};if(h[0]==='review')return {v:'review'};if(h[0]==='mock')return {v:'mock'};if(h[0]==='notes'&&/^\d+$/.test(h[1]||''))return {v:'notes',id:+h[1]};if((h[0]==='student'||h[0]==='teacher')&&/^\d+$/.test(h[1]||''))return {v:h[0],id:+h[1]};
  if(h[0]==='me')return {v:'me'};if(h[0]==='admin')return {v:'admin',sub:h[1]||'',id:+(h[2]||0)};if(h[0]==='login-error')return {v:'login-error'};return {v:'home'}}
let last=null;const scrollMem={};
function render(keep){
  const r=route();if(!VIEW[r.v])r.v='home';ACT=null;if(authGate(r)){syncFocus();return}socialTick();
  const key=r.v==='lesson'?`l${r.no}-${r.tab}`:r.v==='print'?`p${r.sn!=null?'s'+r.sn:r.no}${r.t}`:r.v==='step'?`s${r.n}`:r.v+(r.id||'')+(r.sub||'');
  if(last&&!keep)scrollMem[last]=scrollY;
  if(key!==last){DK=null;if(!(r.v==='lesson'&&r.tab==='quiz'&&QL&&QL.no===r.no&&!QL.end))QL=null;tqPlay=false}
  document.body.classList.toggle('pmode',r.v==='print');document.body.dataset.view=r.v;
  const [view,bind,tab]=VIEW[r.v],app=$('#app');paintBar(r.v==='prints'&&!teachView()?'guide':tab);
  app.className=r.v==='print'?'':'gg-main'+(WIDE[r.v]?'':' gg-read');app.innerHTML=view(r);syncFocus();
  if(bind)bind(r);
  if(!keep)scrollTo(0,r.v==='lesson'?0:scrollMem[key]||0);
  last=key;
}
let SHOWN='';
const lessonName=no=>tr(`제${no}회`,`第${no}回`);
const stepName=n=>tr(`스텝 ${n}`,`ステップ ${n}`);
/* 상단 바·하단 탭. 바뀐 게 있을 때만 다시 그림 */
function paintBar(active){
  if(active!==undefined)paintBar.on=active;const t=T(),tv=teachView(),on=paintBar.on;
  const n=(SOC.sum.unread||0)+(SOC.sum.requests||0)+(SOC.sum.todo||0);
  const items=AUTH==='boot'||AUTH==='out'||AUTH==='profile'?[]:[['home','#/',t.home,'home'],tv?['prints','#/prints',TMx().tprints,'file']:['words','#/words',tr('단어','単語'),'cards'],...(lessonsOn()?[['lessons','#/lessons',S_().tab,'chat',n>99?'99+':n]]:[]),['guide','#/guide',tv?TMx().tcur:t.guide,'map'],...(authed()?[['me','#/me',A().me,'user',SOC.sum.applies||0]]:[])]
    .map(([k,href,label,icon,dot])=>({href,label,icon,dot,on:k===on}));
  const top=U.topbar({name:tr('한국어 교실','かんこくご\u200b教室'),glyph:'가',nav:items.length?items:null,streak:items.length?streak():null,lang:LANG}),tabs=items.length?U.tabbar(items):'';
  if(top+tabs===SHOWN)return;SHOWN=top+tabs;$('#top').innerHTML=top;$('#tabs').innerHTML=tabs;
}
document.addEventListener('click',e=>{if(!e.target.closest('[data-gg=lang]'))return;LANG=LANG==='ja'?'ko':'ja';store.set('lang',LANG);QL=null;applyLang();render(true)});
/* 계정 한 줄: 다른 앱의 GG.mountAccount 와 같은 자리·모양 */
function accountRow(){
  if(!authed())return '';
  return `<div class="gg-acct">${avatar(ME)}<div class="gg-txt"><b>${esc(tr(`${ME.name} 님`,`${ME.name}さん`))}</b><small>${tr('학습 기록을 계정에 동기화하고 있어요','学習記録をアカウントに同期しています')}</small></div>${btn(tr('계정','アカウント'),{sm:true,href:'#/me'})}</div>`}
let DK=null,QL=null;
/* 레슨 퀴즈 한 판. items 를 주면 그 문제만 다시 */
function lessonQuiz(no,items){
  const l=V(L.find(x=>x.no===no)),tv=teachView(),back=()=>{QL=null;tqPlay=false;const h=tv?`#/l/${no}/quiz`:`#/l/${no}/learn`;if(location.hash===h)render(true);else location.hash=h};
  return newQuiz(items||l.quiz.map((q,i)=>({...q,i})),{no,part:!!items,onExit:back,onRetry:(its,wrong)=>{QL=lessonQuiz(no,wrong?its:null)},
    onAnswer:(i,ok,it)=>{if(tv)return;if(!ok)srsAdd(`q:${no}:${it.i}`);markDay()},
    onFinish:q=>{if(tv||q.part)return;const qb=store.get('qbest',{});qb[no]=Math.max(qb[no]||0,Math.round(q.end.filter(Boolean).length/q.items.length*100)/100);store.set('qbest',qb);srsAddWords(no);if(!done.includes(no)){const was=evoStage(done.length);done.push(no);store.set('done',done);const now=evoStage(done.length);if(now>was)setTimeout(()=>showEvolution(now),900)}},
    after:()=>{const n=L.find(x=>x.no===no+1);return tv?'':sect('',list([n?row({href:'#/l/'+n.no,title:esc(V(n).title),sub:tr('다음 레슨','次のレッスン')}):row({href:'#/s/'+stepOfLesson(no),title:tr('레슨 목록으로','レッスン一覧へ')})]))}});
}
const goals=l=>U.say(`<h2 class="gg-h3">${T().goal}</h2>${bullets(l.goals.map(esc))}`,{art:mascotSVG(teachView()?8:evoStage(done.length))});
const points=(l,ttl)=>blk(ttl||T().points,`<div class="gg-prose"><ul>${l.points.map(p=>`<li><strong>${esc(p[0])}</strong><br>${esc(p[1])}</li>`).join('')}</ul></div>`);
function bindPrints(){$$('[data-docs]').forEach(b=>b.onclick=()=>{const no=+b.dataset.docs,s=U.sheet({title:lessonName(no)+' '+V(L.find(l=>l.no===no)).title,html:printCards(no)});s.el.querySelectorAll('a[href^="#/"]').forEach(a=>a.addEventListener('click',s.close))})}
const WIDE={home:1,admin:1};
const VIEW={print:[r=>r.sn!=null?vPrintStep(r.sn,r.t):vPrint(r.no,r.t),()=>{$('#pBtn').onclick=()=>print();printFonts().then(()=>fitPages())}],
  lesson:[r=>vLesson(r.no,r.tab),r=>bindLesson(r.no,r.tab),'home'],step:[r=>vStep(r.n),null,'home'],words:[()=>vWords(),()=>bindWords(),'words'],guide:[()=>vGuide(),null,'guide'],prints:[()=>vPrints(),()=>bindPrints(),'prints'],
  lessons:[()=>vLessons(),()=>bindLessons(),'lessons'],chat:[r=>vChat(r.id),r=>bindChat(r.id),'lessons'],book:[r=>vBook(r.id),r=>bindBook(r.id),'lessons'],notes:[r=>vNotes(r.id),r=>bindNotes(r.id),'lessons'],student:[r=>vStudent(r.id),null,'lessons'],teacher:[r=>vTeacher(r.id),()=>bindTeacher(),'lessons'],
  test:[()=>vTest(),()=>bindTest(),'home'],review:[()=>vReview(),()=>bindReview(),'home'],mock:[()=>vMock(),()=>bindMock(),'home'],me:[()=>vMe(),()=>bindMe(),'me'],admin:[()=>vAdmin(),()=>bindAdmin(),'me'],home:[()=>vHome(),()=>bindHome(),'home']};
addEventListener('hashchange',()=>render(false));
if('scrollRestoration' in history)history.scrollRestoration='manual';
applyLang();authBoot();

/* PWA */
/* 서비스 워커는 사이트 전체(/sw.js) 공용. 한국어 음성은 오프라인용으로 미리 받아 두도록 부탁 */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(()=>navigator.serviceWorker.ready).then(r=>{if(r.active)r.active.postMessage({type:'precache',urls:[...new Set(Object.values(AUDIO))].map(h=>new URL('audio/'+h+'.mp3',location.href).pathname)})}).catch(()=>{}));
