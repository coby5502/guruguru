import { Accordion, AudioPlayer, Callout, Card, KanjiList, Prose, Stack, shuffle, type QuizItem } from '@gg';
import { audioSrc, imageSrc, loadBooks, type BookQ, type Entry } from './data';
import { QWords } from '../components/Words';
import { bookOf, sectionOf, type BookId } from './parts';
import { Doc, Ja, Lookup, Mix, split } from './text';

/** 교재 사진. crop [원본 폭, 높이, x, y, 폭, 높이] 이 있으면 스캔 여백을 빼고 그 자리만 */
function Photo({ src, crop }: { src: string; crop?: number[] }) {
  if (!crop) return <img className="bjt-photo" src={src} alt="문제 사진" />;
  const [W, , x, y, w, h] = crop;
  return <div className="bjt-photo bjt-crop" style={{ aspectRatio: `${w} / ${h}` }}><img src={src} alt="문제 사진" style={{ width: `${(W / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} /></div>;
}
/** 교재 문항 → 공통 Quiz 문제. test 면 풀이 중 낱말 뜻을 막음 */
function item(x: BookQ, test: boolean, mixed: boolean): QuizItem {
  const { ask, guide, doc } = split(x.q), s = sectionOf(x.id), [book, , n] = x.id.split('-'), name = `${s.name} ${n}번`;
  return {
    id: x.id, source: <>{mixed && `${bookOf(book)!.name}, `}{name}{guide && <><br /><Ja>{guide}</Ja></>}</>,
    context: (x.au || x.im || x.nf || doc) ? <div className="bjt-context"><Stack>
      {x.au && <AudioPlayer src={audioSrc(x.au)} label={`${name} 듣기`} />}
      {x.im && <Photo src={imageSrc(x.im)} crop={x.cr} />}
      {x.nf && <Callout tone="warn" title="그래프나 표가 없는 문제예요">원본 자료에 그림이 들어 있지 않아요. 교재가 있으면 함께 보고, 없으면 해설로 확인하세요.</Callout>}
      {doc && <Card><Lookup off={test}><Doc text={doc} /></Lookup></Card>}
    </Stack></div> : undefined,
    prompt: <Lookup off={test}><Ja>{ask.split('\n').map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</Ja></Lookup>,
    choices: x.o.map((o) => <Ja>{o}</Ja>), answer: [x.a],
    explain: <Stack><Lookup><Stack><Prose><p><Mix text={x.e} /></p></Prose>{x.t && <Accordion items={[{ id: 't', title: '스크립트', body: <Doc text={x.t} /> }]} />}</Stack></Lookup><QWords text={[x.q.replace(/^(ビジネスシーンの|次の文の).*(ください。|どれですか。)/, ''), ...x.o, x.t ?? ''].join('\n')} /></Stack>,
  };
}
export async function bookItems(ids: string[], { test = false } = {}): Promise<QuizItem[]> {
  const books = await loadBooks(), by = new Map(Object.values(books).flat().map((q) => [q.id, q])), mixed = new Set(ids.map((i) => i.split('-')[0])).size > 1;
  return ids.map((id) => by.get(id)).filter((q): q is BookQ => !!q).map((q) => item(q, test, mixed));
}
export type { BookId };

const kanji = /[一-龯々]/;
/** 단어 문제: 뜻 고르기, 말 고르기, 읽기 고르기. 보기는 같은 분류의 다른 단어에서 */
export function wordItems(words: Entry[], pool: Entry[]): QuizItem[] {
  return words.map((e) => {
    const kind = shuffle(['mean', 'word', ...(kanji.test(e[0]) ? ['yomi'] : [])])[0], k = kind === 'mean' ? 2 : kind === 'word' ? 0 : 1;
    const near = shuffle(pool.filter((x) => x[3] === e[3] && (k !== 1 || kanji.test(x[0])))), far = shuffle(pool.filter((x) => k !== 1 || kanji.test(x[0])));
    // 읽기 보기는 글자 수가 비슷한 것부터
    const from = k === 1 ? [...near, ...far].sort((a, b) => Math.abs(a[1].length - e[1].length) - Math.abs(b[1].length - e[1].length)) : [...near, ...far];
    const opts = shuffle([e[k] as string, ...new Set(from.filter((x) => x[2] !== e[2] && x[0] !== e[0]).map((x) => x[k] as string).filter((x) => x !== e[k]))].slice(0, 4));
    return {
      id: e[0], source: { mean: '뜻을 고르세요', word: '이 뜻을 가진 말을 고르세요', yomi: '어떻게 읽나요?' }[kind],
      prompt: kind === 'word' ? e[2] : <Ja>{e[0]}</Ja>, choices: opts.map((o) => (kind === 'mean' ? o : <Ja>{o}</Ja>)), answer: [opts.indexOf(e[k] as string)],
      explain: <Stack gap="s"><p><Ja>{e[0]}{e[1] !== e[0] && `（${e[1]}）`}</Ja> {e[2]}</p><KanjiList word={e[0]} /></Stack>,
    };
  });
}
