// 원본 글에 되풀이되는 흠을 규칙으로 고침. 한 문항에만 있는 잘못은 fixes.json

const LOOK = { А: 'A', В: 'B', С: 'C', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', Т: 'T', Х: 'X', Ш: 'I', а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', ю: '.' };
/** 스캔에서 잘못 읽힌 글자 */
const OCR = [['ECSLinearl OPercentEveryl Minutes', 'ECSLinear10PercentEvery1Minutes'], ['CodeDepioy', 'CodeDeploy'], ['lambd:Vpclds', 'lambda:VpcIds'], ['lambda Vpclds', 'lambda:VpcIds'], ['Vpclds', 'VpcIds'], ['VpcSourcelp', 'VpcSourceIp'],
  ['InvokeFunclion', 'InvokeFunction'], ['DeleleItem', 'DeleteItem'], ['CPUUtilizalion', 'CPUUtilization'], ['PrincipalOrglD', 'PrincipalOrgID'], ['CryptoCurroncy', 'CryptoCurrency'], [' oc2:RunInstances', ' ec2:RunInstances'], ['the focal AWS Region', 'the local AWS Region'], ['CIoudFront', 'CloudFront'], ['Cioud', 'Cloud']];
export const ocr = (s) => OCR.reduce((t, [x, y]) => t.replaceAll(x, y), s).replace(/(dynamodb:[A-Z]\w+?)(?=dynamodb:)/g, '$1\n')
  // 붙은 단계 번호: "Amazon EC2.2. Package" → "Amazon EC2. 2. Package"
  .replace(/(?<=EC2|S3|[a-z)])\.([2-9])\. (?=[A-Z])/g, '. $1. ');
/** 점 뒤에 대문자가 와도 한 낱말인 것 */
const DOTTED = /aws_bedrock\.|CodeDeployDefault\.|StackVariables\.|Content\.Bucket|GetRecords\.|DeliveryToS3\.|FailedHealthChecks|Elb\.Internal|States\.(ALL|Runtime)|driver\.Block|Connection\.Thing|RequestTag\.|\.OutsideAWS|LoginSuccess\.B|tag\.Env/;
const COLON = /(?<![:\w/.-])(following|follows|below|data|values|tiers|that|policy|text|requires|is|endpoint|attached|bucket|repository|section|root|function|error|parameter|mappings|code|permissions|template|deployment|users|components|requirements|security|account|authentication|statement|in|level|entry|user|records|message|table|format|role|EventBridge|Zone|IaC\)|IdPs\)):(?=["A-Z])/g;

/** 영어 문제와 보기(sep: 문장 사이에 넣을 것). 원본을 모을 때 문단이 붙고, 보기 글자로 잘못 걸러진 "C. " 같은 글자가 사라짐 */
export const english = (s, sep) => s
  .replace(/[А-я]/g, (c) => LOOK[c] ?? c)
  .replace(/\b(VP|AL|NL|MF|VI|FAILE|DynamoD)(?=[A-Z][a-z]{2,})/g, (x) => `${x}${{ VP: 'C', AL: 'B', NL: 'B', MF: 'A', VI: 'F', FAILE: 'D', DynamoD: 'B' }[x]}. `)
  .replace(/\b(AWS)(?=(Support|Config|Organizations|Systems)\b(?!-))|\b(API)(?=Gateway\b)|\b(DNS)(?=Queries\b)/g, '$& ')
  .replace(/\b(API|PM)(?=(How|Which)\b)/g, `$1${sep}`)
  .replace(/\S+/g, (w) => (DOTTED.test(w) ? w : w.replace(/([A-Za-z0-9)\]’'”"%])([.?])(["”]?)(?=[A-Z])/g, (m, a, b, c, i) => (/^[A-Z]\.[A-Z]\./.test(w.slice(i)) ? m : `${a}${b}${c}${sep}`))))
  .replace(/\s*•\s*/g, '\n• ')
  .replace(COLON, `$1:${sep}`)
  .replace(/account,Which/g, 'account, which').replace(/visualizations,The/g, `visualizations.${sep}The`).trim();

/** 보기 글자만 있는 줄 */
const LONE = /^(▸\s*)?\([A-F]\)[\s,、·/&]*$/;
const HEAD = { 核心用語: '重要用語', キーワード: '重要用語', 正解ポイント: '正解のポイント', 正答ポイント: '正解のポイント', 正答のポイント: '正解のポイント', 試験ポイント: '試験のポイント' };
/** 바로 위에 있는 "(A)" 뿐인 줄에 같은 설명을 채움 */
const share = (out, body) => { for (let i = out.length - 1; i >= 0 && LONE.test(out[i]); i--) out[i] = `(${out[i].match(/[A-F]/)[0]}) ${body}`; };
/** 해설: 만들 때의 글자 수 지시, 줄 끝의 \n 글자, 문장 가운데의 줄바꿈을 지움 */
export function explain(s) {
  s = s.replace(/(\\n)+/g, '\n').replace(/[ \t]*[(（][^()（）\n]{0,4}\d+\s*(?:[~〜～–-]\s*\d+)?\s*(?:자|字|文字|chars?|characters)(?:\s*(?:이내|내외|以内|程度))?[)）]/g, '')
    .replace(/【([^】\n]+)】/g, (m, h) => (HEAD[h] ? `【${HEAD[h]}】` : m));
  const out = []; let wrong = false;
  for (const raw of s.split('\n')) {
    let t = raw.trimEnd();
    if (/^\s*트?】$/.test(t)) continue;
    if (/^【/.test(t)) { wrong = /^【(오답|誤答|Wrong)/.test(t); if (out.length && out.at(-1)) out.push(''); out.push(t); continue; }
    // 여러 보기를 묶어 쓴 설명 "(A), (D) …" 은 보기마다 한 줄로
    const many = wrong && t.match(/^(?:▸\s*)?((?:\([A-F]\)\s*[,、·/&]?\s*(?:and\s+)?){2,})(?![와과と(])(\S.*)$/);
    if (many) { const same = many[2].replace(/^[:：—-]\s*/, ''); share(out, same); for (const k of many[1].match(/[A-F](?=\))/g)) out.push(`(${k}) ${same}`); continue; }
    let p = out.at(-1) ?? '';
    if (wrong && /^\([A-F]\)/.test(t)) {
      // 앞에 나온 보기를 다시 가리키는 말 "(D) … \n(B)와 같은 이유"
      const seen = out.slice(out.findLastIndex((x) => /^【/.test(x))).some((x) => x.startsWith(t.slice(0, 3)));
      if ((/^\([A-F]\)[와과と]/.test(t) || seen || /(=|:|\b(than|as|of|to|and|or|with|from))\s*$/.test(p)) && p && !/^【/.test(p) && !LONE.test(p)) { out[out.length - 1] = `${p} ${t}`; continue; }
      if (p !== (p = p.replace(/\s+\/$/, ''))) out[out.length - 1] = p;
      const body = LONE.test(t) ? '' : t.replace(/^\([A-F]\)\s*/, '').replace(/^are /, 'is ');   // 앞줄이 "(A)" 뿐이면 다음 보기와 같은 설명
      if (body) share(out, body.replace(/\s+\/$/, ''));
      p = out.at(-1);
    }
    if (/^\([A-F]\)/.test(t) && p && !/^【/.test(p)) {
      if (/^▸\s*$/.test(p)) { out[out.length - 1] = wrong ? t : `▸ ${t}`; continue; }
      if ((/[→+＋,、]\s*$/.test(p) && !(wrong && LONE.test(p))) || (!wrong && !/^\(/.test(p) && !/[.。]$/.test(p))) { out[out.length - 1] = `${p.trimEnd()} ${t}`; continue; }
    }
    if (!t && (!p || /^【/.test(p))) continue;
    out.push(t);
  }
  return out.join('\n').replace(/【[^】\n]+】\s*(?=【|$)/g, '').trim();
}
