# Oracle 계단

왕초보 SQL부터 **OCA → OCP → OCM**까지, 브라우저에서 쿼리를 직접 돌려 보며 배우는 Oracle 학습 사이트.

**사이트:** **https://guruguru.app/oracle/** (ぐるぐる 통합 사이트의 앱 · 원래 저장소 `coby5502/oracle-stairs` 에서 옮겨 옴)

## 구성

| 단계 | 내용 |
| --- | --- |
| 입문 | DB·테이블·행·열, 첫 SELECT, WHERE, 정렬 |
| OCA · SQL (1Z0-071) | 함수, NULL, GROUP BY, 조인, 서브쿼리, DML·트랜잭션, 제약조건, 설계·정규화, 분석 함수 |
| 깊이 파기 | 쿼리 한 줄씩 조립, NULL 해부, 조인 뻥튀기, 인덱스 실험실, 동시성, 리포트 쿼리, 설계 워크숍 |
| OCA · DBA (1Z0-182) | 아키텍처, 인스턴스, Oracle Net, 사용자·권한, 테이블스페이스, Undo, Data Pump, PDB, 감사 |
| OCP (1Z0-183) | 멀티테넌트, RMAN 백업·복구, Flashback, 성능 진단, SQL 튜닝, 패치·업그레이드, 23ai 신기능 |
| OCM (19c 실기) | 실기 시나리오: DB/네트워크, 백업·복구, 데이터 관리, 성능, Data Guard, RAC |

- 퀴즈: 객관식(복수 정답), 쿼리 작성 자동 채점, 순서 맞추기, 명령어 쓰기
- **실전 모의고사** (1Z0-082 / 1Z0-083 유형, 각 32문항): 영어 지문 + 한국어 번역, Choose two/three, 실전 모드(타이머)·연습 모드(즉시 해설), 보기별 상세 해설과 핵심 정리, 영역별 정답률
  - 덤프(유출 문제)가 아니라 공개된 출제 범위·형식을 바탕으로 새로 작성한 문항입니다.
- 시험별 타이머 모의고사, 용어 사전, 자유 연습장
- 진도·XP·연속 학습일은 브라우저(localStorage)에 저장하고, ぐるぐる 계정으로 로그인하면 동기화

## 연습 엔진

[sql.js](https://github.com/sql-js/sql.js)(SQLite)를 브라우저에서 돌리고, 그 위에 Oracle 함수(NVL, DECODE, TO_CHAR, ADD_MONTHS …)와 문법(FETCH FIRST, MINUS)을 흉내 낸 레이어를 얹었습니다. 실제 Oracle과 다른 부분은 레슨에 표시해 두었어요.

## 개발

```bash
npm install      # sql.js (테스트용)
npm run build    # src/ → ../../dist/oracle/index.html (보통은 루트에서 npm run build)
npm test         # 모든 쿼리 퀴즈의 모범 답안이 채점기를 통과하는지 검사
```

시험 정보는 바뀔 수 있으니 응시 전 Oracle University 공식 페이지를 확인하세요.
