# haruyak-mcp (yak-schedule)

「2026 비 마이 에이전트」 출품작 **하루약**의 계산 서버입니다.
약·영양제를 함께 먹는 사람의 제품 목록과 생활 시간표를 받아 ①겹치는 성분 ②1일 상한 ③상호작용(금기·상담·간격) ④하루 복용 시간표 ⑤약사에게 물어볼 질문을 계산해 돌려줍니다.

- 전송: MCP Streamable HTTP — `POST /mcp`
- 상태 확인: `GET /health`
- REST 대안: `POST /plan`
- 컨테이너 포트: `PORT` 환경변수(기본 8000)
- 도구 5개: `plan_day`, `normalize_products`, `check_overlap_and_limits`, `check_interactions`, `build_schedule`

## 실행

```bash
npm start            # PORT=8000
curl -s localhost:8000/health
```

## 구성

- `server.mjs` — Node HTTP ↔ Worker 형식 `fetch` 어댑터
- `worker.bundle.mjs` — 계산 로직 전체(제품·성분 사전 인라인 포함, esbuild 번들)
- `Dockerfile` — `node:22-alpine`

## 데이터 출처

- 1일 상한(UL): 2020 한국인 영양소 섭취기준
- 병용금기: 식약처 DUR(공공데이터포털 15059486) 기준을 옮긴 큐레이션 표. 제품·성분 사전은 시연용 표본입니다.
- 이 서버는 진단·처방을 하지 않으며, 복약 정보 정리만 합니다.
