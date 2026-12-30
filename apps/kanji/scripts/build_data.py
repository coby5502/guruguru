#!/usr/bin/env python3
"""kanji-write 의 kanji.sqlite → public/data/*.json

  python3 scripts/build_data.py [kanji.sqlite 경로]

원본은 읽기 전용으로만 엽니다. 화면이 쓰지 않는 중국어·영어 뜻은 빼고, 한자·단어·예문·문제·四字熟語 는 모두 옮깁니다.
원본에서 센 수를 meta.json 에 남기고, test/data.test.mjs 가 결과 파일을 다시 세어 맞춰 봅니다.
"""
import json, os, re, shutil, sqlite3, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
DB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../../../../kanji-write/app/Sources/DictionaryClient/Resources/kanji.sqlite')
OUT = os.path.join(HERE, '../public/data')
CHUNK, WCHUNK, QCHUNK = 100, 500, 250
KK = {'10級': '10', '9級': '9', '8級': '8', '7級': '7', '6級': '6', '5級': '5', '4級': '4', '3級': '3', '準2級': 'p2', '2級': '2', '準1級': 'p1', '1級': '1'}
KKS = list(KK.values())
JLS = ['n5', 'n4', 'n3', 'n2', 'n1']

db = sqlite3.connect(f'file:{os.path.realpath(DB)}?mode=ro', uri=True)
q = lambda sql, *a: db.execute(sql, a).fetchall()
one = lambda sql, *a: q(sql, *a)[0][0]

shutil.rmtree(OUT, ignore_errors=True)
def put(path, data):
    f = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f, 'w', encoding='utf-8') as h:
        json.dump(data, h, ensure_ascii=False, separators=(',', ':'))

# ---------- 한자 ----------
on, kun = defaultdict(list), defaultdict(list)
for kid, axis, value in q("select kanji_id, lang_axis, value from reading where lang_axis in ('on','kun') order by kanji_id, id"):
    (on if axis == 'on' else kun)[kid].append(value)
gloss = defaultdict(list)
for kid, lang, text in q("select kanji_id, lang, text from gloss where lang in ('ko','ja') order by id"):
    gloss[kid, lang].append(text)
strokes = defaultdict(list)
for kid, d in q('select kanji_id, path_d from stroke_order order by kanji_id, ordinal'):
    strokes[kid].append(d)
member = dict(q('select kanji_id, level_label from kanken_membership'))
assert len(member) == one('select count(*) from kanken_membership'), '한 한자가 여러 급에 있음'

K = {}
for kid, lit, n, grade, jl, rad, form, parts in q('select id, literal, stroke_count, grade, jlpt_level, radical, radical_form, parts from kanji'):
    K[kid] = dict(id=kid, lit=lit, n=n, grade=grade or 0, jl=(jl or '').lower(), kk=KK[member[kid]], rad=rad or 0, form=form or '', parts=json.loads(parts or '[]'))
# 새 한자를 배우는 순서(원본 studyOrder): 획수 → id
order = {lv: sorted((k for k in K.values() if lv in (k['kk'], k['jl'])), key=lambda k: (k['n'], k['id'])) for lv in KKS + JLS}
master = [k for lv in KKS for k in order[lv]]
pos = {k['id']: i for i, k in enumerate(master)}
for lv in KKS:
    put(f'kanji/{lv}.json', [[k['lit'], k['n'], k['rad'], k['jl'], k['grade'], ' '.join(on[k['id']]), ' '.join(kun[k['id']]),
                              '; '.join(gloss[k['id'], 'ko']), '; '.join(gloss[k['id'], 'ja']), len(strokes[k['id']])] for k in order[lv]])

# ---------- 단어 · 예문 ----------
wg = defaultdict(dict)
for wid, lang, text in q("select word_id, lang, text from word_gloss where lang in ('ko','ja') order by id desc"):
    wg[wid][lang] = text
W = {wid: [wid, s, r, wg[wid].get('ko', ''), wg[wid].get('ja', '')] for wid, s, r in q('select id, surface, reading_kana from word')}
WX = {wid: (c, (j or '').lower()) for wid, c, j in q('select id, is_common, jlpt_level from word')}
# 새 사전에 없는 단어. 전에 단어장에 넣어 둔 사람만 다시 볼 수 있게 따로 둠
OLD = {i: [s, r, ko or '', ja or ''] for i, s, r, ko, ja in q('select id, surface, reading_kana, ko, ja from retired_word')}
assert not W.keys() & OLD.keys(), '빠진 단어와 남은 단어의 id 가 겹침'
TOP = max([*W, *OLD])
sko = dict(q("select sentence_id, text from sentence_translation where lang = 'ko'"))
S = {sid: [t, sko.get(sid, '')] for sid, t in q('select id, text_ja from sentence')}
ks, ws = defaultdict(list), defaultdict(list)
for sid, wid in q('select sw.sentence_id, sw.word_id from sentence_word sw join sentence s on s.id = sw.sentence_id order by length(s.text_ja), s.id'): ws[wid].append(sid)
# 한자마다 먼저 볼 단어(원본이 고른 순서, 8개까지)와 그 단어들의 예문
kw, kn = defaultdict(list), dict(q('select kanji_id, count(*) from word_kanji group by 1'))
for kid, wid in q('select kanji_id, word_id from kanji_word order by kanji_id, rank'): kw[kid].append(wid)
for kid, wids in kw.items(): ks[kid] = list(dict.fromkeys(s for w in wids for s in ws[w]))
rel = defaultdict(lambda: {'antonym': [], 'related': []})
for kid, typ, wid, s in q('select distinct wk.kanji_id, r.type, wb.id, wb.surface from word_kanji wk join relation r on r.word_id_a = wk.word_id join word wb on wb.id = r.word_id_b order by r.type, wb.surface'):
    rel[kid][typ].append([wid, s])
wrel = defaultdict(list)
for a, typ, b, s in q('select r.word_id_a, r.type, w.id, w.surface from relation r join word w on w.id = r.word_id_b order by r.type, w.surface'):
    wrel[a].append([int(typ == 'antonym'), b, s])
sim = defaultdict(list)
for kid, sid in q('select kanji_id, similar_id from kanji_similar order by kanji_id, rank'): sim[kid].append(K[sid]['lit'])

for c in range(0, len(master), CHUNK):
    part = master[c:c + CHUNK]
    put(f'detail/{c // CHUNK}.json', {k['lit']: dict(w=[W[i] for i in kw[k['id']]], wn=kn.get(k['id'], 0), s=[S[i] for i in ks[k['id']]],
        a=rel[k['id']]['antonym'][:8], r=rel[k['id']]['related'][:8], m=sim[k['id']][:8]) for k in part})
    put(f'stroke/{c // CHUNK}.json', {k['lit']: strokes[k['id']] for k in part if strokes[k['id']]})
for c in range(0, TOP, WCHUNK):   # id 가 띄엄띄엄이라 id 를 열쇠로
    ids = range(c + 1, c + WCHUNK + 1)
    put(f'word/{c // WCHUNK}.json', {i: W[i][1:] + [WX[i][1], [S[s] for s in ws[i]], wrel[i]] for i in ids if i in W})
    put(f'word-old/{c // WCHUNK}.json', {i: OLD[i] for i in ids if i in OLD})
ids = sorted(W)
put('words/base.json', dict(i=ids, s=[W[i][1] for i in ids], r=[W[i][2] for i in ids], j=''.join(str(WX[i][1][1:] or 0) for i in ids)))
put('words/ko.json', [W[i][3] for i in ids])
put('words/ja.json', [W[i][4] for i in ids])

# 급별 단어(쓰기 연습): 漢検 은 원본 quizWords(그 급 한자 + 나머지는 그 급 이하), JLPT 는 그 급의 어휘
# 뜻이 학습에 맞지 않는 말은 사전에만 두고 퀴즈와 쓰기에는 내지 않음(원본이 뺀 문제와 같은 기준)
fit = lambda w: not re.search('[淫猥娼]', w[1])
rank = {kid: KKS.index(k['kk']) for kid, k in K.items()}
wk = defaultdict(list)
for wid, kid in q('select word_id, kanji_id from word_kanji'): wk[wid].append(kid)
for i, lv in enumerate(KKS):
    ok = [w for w in W.values() if fit(w) and 2 <= len(w[1]) <= 7 and any(rank[k] == i for k in wk[w[0]]) and all(rank[k] <= i for k in wk[w[0]])]
    ok.sort(key=lambda w: (-int(WX[w[0]][1][1:] or 0), w[0]))   # 쉬운 말(N5)부터, JLPT 에 없는 말은 끝에
    put(f'vocab/{lv}.json', ok[:400])
for lv in JLS: put(f'vocab/{lv}.json', sorted((w for w in W.values() if fit(w) and WX[w[0]][1] == lv and len(w[1]) >= 2), key=lambda w: (w[2], w[0])))

# 스피드 퀴즈: 급별 단어에 있는 말의 읽기가 사전에 둘 이상이면 모두 적어 둠(다른 읽기를 오답으로 내지 않게)
asked = {w[1] for lv in KKS + JLS for w in json.load(open(os.path.join(OUT, f'vocab/{lv}.json'), encoding='utf-8'))}
says = defaultdict(set)
for s, r in [(w[1], w[2]) for w in W.values()] + [(w[0], w[1]) for w in OLD.values()]:   # 사전에서 빠진 읽기도 읽기로는 맞음
    if s in asked: says[s].add(r)
put('readings.json', {s: sorted(r) for s, r in sorted(says.items()) if len(r) > 1})

# ---------- 만들어 내는 문제의 재료 ----------
hira, stem = re.compile(r'^[\u3040-\u309f]+$'), re.compile(r'^[\u4e00-\u9fff]$')
for lv in KKS:
    okuri = []
    for (wid,) in q("""select distinct w.id from word w join word_kanji wk on wk.word_id = w.id join kanken_membership m on m.kanji_id = wk.kanji_id
                       where m.level_label = ? and w.is_common = 1 and w.surface glob '[一-龠][ぁ-ん]*' and length(w.surface) <= 5 order by w.id""", next(a for a, b in KK.items() if b == lv)):
        _, s, r, *_ = w = W[wid]
        if stem.match(s[0]) and hira.match(s[1:]) and s[-1] in 'うくぐすつぬぶむるいか' and len(r) - len(s) + 1 >= 1: okuri.append(w) if fit(w) else None
    put(f'gen/{lv}.json', dict(okuri=okuri, radical=[[k['lit'], k['form'], [p for p in k['parts'] if len(p) == 1]] for k in order[lv] if k['rad']]))
put('yoji.json', [[i, y, r, ko, ja, KK[lv], ej, ek] for i, y, r, ko, ja, lv, ej, ek in sorted(q('select id, yoji, reading, meaning_ko, meaning_ja, kanken_level, example_ja, example_ko from yojijukugo'), key=lambda y: (KKS.index(KK[y[5]]), y[0]))])
put('yoji-old.json', [x for x in open(os.path.join(HERE, 'yoji_retired.txt'), encoding='utf-8').read().split('\n') if x and x[0] != '#'])
put('taigirui.json', [[i, w, wr, a, ar, int(t == '対義'), KK[lv]] for i, w, wr, a, ar, t, lv in q('select id, word, word_reading, answer, answer_reading, relation, kanken_level from taigirui order by id')])
rc = dict(q('select radical, count(*) from kanji where radical is not null group by 1'))
put('radicals.json', [[n, g, s, nj, mk, mj, rc.get(n, 0)] for n, g, s, nj, mk, mj in q('select number, glyph, strokes, name_ja, meaning_ko, meaning_ja from radical_reference order by number')])

# ---------- 문제 은행: (종류, 한자의 漢検 급) 별로 나누고 id 순으로 250문제씩 ----------
bank = defaultdict(list)
for i, kid, kind, prompt, opts, ans, ex, focus in q('select id, kanji_id, kind, prompt, options, answer, explanations, focus from jlpt_question order by id'):
    ex, k = json.loads(ex or '{}'), K[kid]
    bank[kind, k['kk']].append([i, k['lit'], int(k['jl'][1:] or 0), prompt, json.loads(opts), ans, ex.get('ko', ''), ex.get('ja', ''), focus or ''])
qi = defaultdict(dict)
for (kind, kk), rows in bank.items():
    qi[kind][kk] = []
    for c in range(0, len(rows), QCHUNK):
        part, by = rows[c:c + QCHUNK], defaultdict(int)
        for r in part: by[r[2]] += 1
        put(f'q/{kind}-{kk}-{c // QCHUNK}.json', part)
        qi[kind][kk].append([part[0][0], len(part), [by[j] for j in range(6)]])   # [첫 id, 수, [JLPT 없음, N1, … N5]]

# ---------- 그림으로 외우기: 손으로 그린 그림(KanjiVG 와 같은 109×109 칸)과 그림끼리 합친 글자 ----------
SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.realpath(DB)), '../..'))
# 그림은 pictures.dat 에 JSON 이 이어져 있고, pictures-index.json 이 한자마다 [시작, 길이]를 적음
ART = os.path.join(SRC, 'PictureArt/Resources')
book, raw = json.load(open(os.path.join(ART, 'pictures-index.json'), encoding='utf-8')), open(os.path.join(ART, 'pictures.dat'), 'rb').read()
lits, art = {k['lit']: k for k in master}, {}
for c, (at, size) in book['pictures'].items():
    p = json.loads(raw[at:at + size])
    assert strokes[lits[c]['id']] == p['strokes'], f'{c}: 그림과 획순 자료의 획이 다름'
    art[c] = dict(bg=p['bg'], shapes=p['shapes'], strokes=p['strokes'], ko=p['story']['ko'], ja=p['story']['ja'])
assert all(c in art for b in book['builds'].values() for c in b)
PCHUNK, drawn = 20, [k['lit'] for k in master if k['lit'] in art]   # 다 합치면 커서, 배우는 순서대로 조금씩 나눠 받음
for c in range(0, len(drawn), PCHUNK): put(f'pic/{c // PCHUNK}.json', {x: art[x] for x in drawn[c:c + PCHUNK]})
alike = defaultdict(list)   # 이야기가 똑같은 한자(泣와 涙)는 그림 퀴즈에서 서로 오답으로 내지 않음
for c in drawn: alike[art[c]['ko']].append(c); alike[art[c]['ja']].append(c)
put('pictures.json', dict(n=PCHUNK, p=''.join(drawn), b=book['builds'], same=sorted({''.join(v) for v in alike.values() if len(v) > 1})))
put('pictures-home.json', {c: art[c] for c in '山犬木出魚火王花'})   # 홈에 띄우는 몇 장만

put('index.json', dict(chunk=CHUNK, wchunk=WCHUNK, wtop=TOP, order={lv: ''.join(k['lit'] for k in v) for lv, v in order.items()}, q=qi))
put('meta.json', dict(source=dict(
    kanji=one('select count(*) from kanji'), levels={KK[a]: b for a, b in q('select level_label, count(*) from kanken_membership group by 1')},
    jlpt={a.lower(): b for a, b in q('select jlpt_level, count(*) from kanji where jlpt_level is not null group by 1')},
    readings=one("select count(*) from reading where lang_axis in ('on','kun')"), strokes=one('select count(*) from stroke_order'), strokeKanji=one('select count(distinct kanji_id) from stroke_order'),
    words=one('select count(*) from word'), oldWords=one('select count(*) from retired_word'), jlptWords=one('select count(*) from word where jlpt_level is not null'), sentences=one('select count(*) from sentence'),
    questions=one('select count(*) from jlpt_question'), kinds=dict(q('select kind, count(*) from jlpt_question group by 1')),
    yoji=one('select count(*) from yojijukugo'), taigirui=one('select count(*) from taigirui'), radicals=one('select count(*) from radical_reference'), pictures=len(art), builds=len(book['builds']))))
linked = {i for v in ks.values() for i in v} | {i for v in ws.values() for i in v}
size = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(OUT) for f in fs)
files = sum(len(fs) for _, _, fs in os.walk(OUT))
print(f'한자 {len(K)} · 단어 {len(W)} · 예문 {len(S)}(한자·단어에 이어진 것 {len(linked)}) · 문제 {sum(map(len, bank.values()))} · {files}개 파일 {size / 1e6:.1f} MB · index {os.path.getsize(os.path.join(OUT, "index.json")) / 1e3:.0f} KB')
