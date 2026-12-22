# AWS 자격증 (`/aws/`)

AWS 자격증 12개 시험, 5,458문제. 화면은 `design/`(@gg), 문제와 자료는 한국어·일본어·영어.

- `scripts/data.mjs` 원본(`~/Git/AWS/web`)을 `public/data/`(문제 40개씩, 언어별)와 `src/data/exams.json` 으로 바꿈: `npm run data`
- `scripts/icons.mjs` `public/icon.svg` 로 PNG 아이콘을 만듦: `npm run icons`
- `src/lib/record.ts` 학습 기록의 모양과 합치기. 문제마다 4글자라 전부 풀어도 40KB 아래
- `npm test` 데이터 수·세 언어의 짝, 기록 합치기 검사
