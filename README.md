# ぐるぐる guruguru

계정 하나로 여러 학습 앱을 쓰는 사이트예요. 허브(`/`)에서 앱을 고르면 그 앱으로 들어가요. 로그인은 Google 계정으로 하고, 앱마다 학습 기록이 계정에 동기화돼요.

- 운영: **https://guruguru.app** · 개발: https://dev.guruguru.app
- 배포·브랜치 전략: [DEPLOY.md](DEPLOY.md) · 로그인 백엔드: [server/README.md](server/README.md)

| 경로 | 앱 | 폴더 | 카테고리 |
|---|---|---|---|
| `/` | 허브: 앱 고르기 · 계정 · 앱별 진도 | `hub/` | |
| `/korean/` | かんこくご教室: 일본어 화자를 위한 한국어 | `apps/korean/` | 어학 |
| `/japanese/` | ぶんぽうMASTER: 한국어 화자를 위한 일본어 문법 | `apps/japanese/` | 어학 |
| `/oracle/` | Oracle 계단: SQL부터 OCA·OCP·OCM까지 | `apps/oracle/` | 개발 |

## 구조

```
hub/            허브 (/): template.html · hub.js · categories.json · sw.js(사이트 전체 서비스 워커) · public/(아이콘·약관)
shared/gg.js    공통 계정·학습 기록 동기화 클라이언트 → /shared/gg.js
apps/<id>/      앱 하나 = 폴더 하나. app.json 으로 등록, /<id>/ 에서 동작
server/         API (Google 로그인 · 계정 · 앱별 학습 기록 · 한국어 수업 매칭)
scripts/        build · check · test · smoke · serve (전체)
```

`npm run build` 는 `apps/*/app.json` 을 읽어서 앱마다 build 명령을 실행해요(`OUT_DIR=dist/<id>`). 그다음 허브 목록, 서비스 워커, 짧은 주소를 만들어요.

```sh
npm run build        # dist/ (prod)   · --only=oracle 로 일부만
npm run build:dev    # dev 빌드 (noindex, [DEV] 타이틀)
npm run check        # 허브·공통 파일 + 각 앱 check
npm test             # API 테스트 + 각 앱 test
npm run serve        # http://localhost:5173 (dist 미리보기, /api 없음 → 로그인 없이 동작)
```

## 계정 · 학습 기록

- 로그인 세션 쿠키(`gg_sid`)는 사이트 전체가 같이 써요. 허브에서 로그인하면 모든 앱에서 로그인된 상태예요.
- 기록은 앱마다 `app_progress(user, app)` 에 저장돼요(`GET/PUT /api/progress/<id>`). 허브는 `GET /api/apps` 로 앱별 요약을 받아요.
- 앱은 `shared/gg.js` 의 `GG.sync(id, { get, merge, apply, summary })` 만 연결하면 돼요. 두 기기 데이터를 합치는 `merge` 는 앱이 정해요.
- 로그인하지 않아도 앱은 그대로 동작해요. 기록은 기기(localStorage)에 남고, 로그인하면 합쳐져요.
- 한국어 앱은 역할(학생/선생님)·수업 매칭이 있어서 자체 로그인 화면을 써요(`ownAuth`). 계정과 세션은 같아요.

## 앱 추가하기

1. `apps/<id>/` 폴더를 만들어요. `<id>` 가 곧 주소예요: `guruguru.app/<id>/`
2. 앱은 **상대 경로**로 동작해야 해요(예: Vite 는 `base: './'`, 라우터는 해시 라우터).
3. `apps/<id>/app.json` 을 만들어요:

   ```json
   {
     "id": "sql",                      // 폴더 이름과 같게 (영소문자·숫자·-)
     "category": "dev",                // hub/categories.json 의 id (새 카테고리는 거기에 추가)
     "order": 20,                      // 카테고리 안 순서
     "name":  { "ja": "…", "ko": "…" },
     "title": { "ja": "…", "ko": "…" },
     "desc":  { "ja": "…", "ko": "…" },
     "audience": { "ja": "韓国語で学ぶ", "ko": "한국어로 배워요" },
     "glyph": "S",                     // 카드 아이콘 글자 (1~2자)
     "color": "sky",                   // pink | yellow | mint | sky | purple | orange
     "install": "npm ci --no-audit --no-fund",   // 선택: node_modules 가 없을 때 실행
     "build": "npm run build",         // 필수: $OUT_DIR/index.html 을 만들어야 함
     "check": "npm run typecheck",     // 선택: npm run check 때 실행
     "test": "node test.js",           // 선택: npm test 때 실행
     "redirects": { "x": "#/y" }       // 선택: guruguru.app/x/ → /<id>/#/y
   }
   ```

4. `index.html` 에 `<script src="/shared/gg.js"></script>` 를 넣고 `GG.sync('<id>', …)` 로 기록을 연결해요. 상단에 허브(`/`)로 가는 버튼도 달아 주세요(다른 앱처럼 앱 목록 아이콘).
5. `npm run build && npm run check && npm run serve` 로 확인해요. 허브 목록, CI, 배포에는 자동으로 들어가요.
