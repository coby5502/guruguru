# 배포·브랜치 전략

| 브랜치 | 용도 | 배포 |
|---|---|---|
| `main` | 운영. PR 로만 변경 (develop / hotfix/* / release/*) | **https://guruguru.app** (자동) |
| `develop` | 통합·검증. 직접 push 또는 feature PR | **https://dev.guruguru.app** (자동) |
| `feature/*`, `fix/*` | 작업 브랜치 → develop 으로 PR | CI 만 |
| `hotfix/*` | 운영 긴급 수정 → main 으로 PR | 머지 후 main→develop 자동 동기화 |

## 흐름

```
feature/xxx ──PR──▶ develop ──(자동)──▶ dev.guruguru.app
                       │
                       └──PR (Merge commit)──▶ main ──(자동)──▶ guruguru.app
```

- PR 마다 **CI**(`ci` 체크: 전체 빌드 + 검사 + API·디자인·앱 테스트 + Storybook 빌드)가 돌고, 통과해야 main 에 머지할 수 있어요.
- develop → main 은 **Create a merge commit** 으로 머지하세요. develop 히스토리를 유지해야 자동 동기화가 깔끔해요.
- 배포는 `dist/`(허브 + 모든 앱) 전체를 서버 사이트 폴더에 rsync 해요. 배포 후 스모크 테스트를 돌려요:
  - 허브와 모든 앱이 새 빌드(`<meta name="build">`)를 내보내는지
  - 선생님 전용 지도안(`/korean/pdf/*-guide.pdf`)이 로그인 없이 열리지 않는지
- 수동 배포/재배포: Actions → Deploy → *Run workflow* (production 은 main 에서만).
- 롤백: main 에서 문제 커밋을 `git revert` → PR → 머지.

## 로컬

```sh
npm run build && npm run check && npm test
npm run serve                                   # http://localhost:5173
cd apps/japanese && npm run dev                 # 앱 하나만 개발 서버로
```

## 앱별 작업

### 한국어 (`apps/korean`)

1. `src/lessons-ext/stepN-*.js` 에 `L.push({...})` 로 회차를 추가해요. 같은 파일에 `KO_EXT`(교사용 한국어), `KOQ_EXT`(퀴즈 한국어), `TBL_EXT`, `TCOLS_EXT` 도 넣어요.
2. 새 단어·문장 음성 (`apps/korean` 에서 실행): `python3 scripts/gen-audio.py "문장" ...`
3. PDF (playwright 필요): 루트에서 `npm run build --only=korean` 후 `cd apps/korean && npm run pdf -- 17 18 19`
   - 스텝 묶음 PDF: `npm run pdf -- bundles`
4. `npm run check` 가 KO/퀴즈 누락, 60분 합계, 음성·PDF 파일 유무를 검사해요.

### 일본어 (`apps/japanese`)

- 레슨 데이터: `src/data/*.ts` (스키마 `src/types.ts`)
- PDF 학습지: `npm run build:pdf` → `public/pdf/` 에 생성돼요. 커밋해 두면 배포 때 그대로 나가요.

### Oracle (`apps/oracle`)

- 코스: `src/c-*.js`. `npm test` 로 모든 쿼리 퀴즈의 모범 답안이 채점기를 통과하는지 검사해요.

### JLPT · 한자 · AWS (`apps/jlpt`, `apps/kanji`, `apps/aws`)

- React + Vite. 부품은 `design/src`(`@gg`)에서 가져와요. 큰 데이터는 `public/` 의 JSON 이라 필요한 만큼만 받아요.
- JLPT 청해 음원이 약 383MB 예요. 저장소, 빌드, 첫 배포 시간이 그만큼 늘어요.

### BJT (`apps/bjt`)

- 단어, 표현, 한자는 `public/data` 에 있어요. 교재 문제·음원·그림은 `private/` 에 생기고 git 에서 제외돼요. `node scripts/convert.mjs <bjt-web 폴더>` 로 둘 다 만들어요.
- 원본에서 바로잡는 내용(어긋난 해설, 사진 여백, 그림이 없는 문항, 단어 조각)은 `scripts/fixes.json` 에 적어요. 원본은 그대로 두고 변환할 때 적용돼요.
- 배포 끝의 확인(`scripts/smoke.mjs`)이 `/api/health` 로 API 가 새 코드로 다시 시작했는지, 교재 파일이 다 올라갔는지도 봐요.
- **교재 자료는 시판 교재를 옮긴 개인 학습용이에요. 이 저장소에 커밋하지 마세요.** 원본은 비공개 저장소 `bjt-web` 에 있어요.
- 배포 때 Repository secret `BJT_SOURCE_KEY`(bjt-web 의 읽기 전용 배포 키)가 있으면 자료를 받아 API 코드 옆 `library/bjt/` 로 올려요. 없으면 시험 화면에 자료가 없다고 나와요.
- 자료는 `ADMIN_EMAILS` 계정으로 로그인했을 때만 `/api/library/bjt/…` 로 열려요. `dist/` 에 들어가면 `npm run check` 가 막아요. Nginx 설정은 바꿀 것이 없어요.
- 로컬에서 볼 때: `node scripts/serve.mjs 5173 --mock=in`(허용된 계정), `--mock=guest`(다른 계정), `--mock=out`(로그인 전)

## 서버

- 사이트: cobyserver `~/sites/guruguru`(prod), `~/sites/guruguru-dev`(dev) → NPM → `cobyhub-web-gateway` :8083 / :8084
- API: `~/apps/guruguru-api` ([server/README.md](server/README.md))
