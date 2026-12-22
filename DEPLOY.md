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

## 서버

- 사이트: cobyserver `~/sites/guruguru`(prod), `~/sites/guruguru-dev`(dev) → NPM → `cobyhub-web-gateway` :8083 / :8084
- API: `~/apps/guruguru-api` ([server/README.md](server/README.md))
