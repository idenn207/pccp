# 기준선 산출물 — fc-coupon (2026-09-03 고정)

`.claude/prds/pccp-v0.prd.md` §Success Metrics 의 **기준선 초과 판정**이 비교하는 대상이다.
PCCP 가 만드는 산출물이 이것보다 나은지를 사람과 Codex 가 각각 판정한다.

## 왜 복사했는가

아티팩트는 **같은 URL 로 덮어쓰인다.** 원본이 재발행되면 비교 대상이 조용히 사라진다.
PRD 결정 기록 #4(표본 원료는 참조가 아니라 복사)와 같은 이유다 — 계보를 고정한다.

## 목록

| 파일 | 제목 | 원본 URL | 스냅샷 시각 | sha256 |
|---|---|---|---|---|
| `1-completion-thanks-coupon-design.html` | 완주 감사 쿠폰 설계 | https://claude.ai/code/artifact/3b711771-72a9-4092-9a3e-7a364e841739 | 2026-09-03 15:44 | `eb11afb39bd40c4493dd52ad58e826daa4a9cf2ed57002910d51b1a1848da6c1` |
| `2-coupon-campaign-design.html` | 쿠폰 캠페인 설계 | https://claude.ai/code/artifact/fd4fe8f2-e800-4da0-b0b6-5cde59856bc8 | 2026-09-03 15:45 | `18251eff14b1f4c6dfcb8c30a7a4f19d052bad71efbe45db4edf4d008aa504d9` |
| `3-coupon-operating-modes.html` | 쿠폰 운영 모드 5종 | https://claude.ai/code/artifact/64f80ff0-f326-4e8a-b4b7-80b1fe4a98c1 | 2026-09-03 15:44 | `558d13aa36bb99f5f630a9190fdfbb9dfe28462cb12e77d7c3eff5bbc08ac0df` |

파일은 게시된 HTML 전문이다. 앞머리의 `frame-runtime` 스크립트는 claude.ai 아티팩트 뷰어가 주입한
것이며 저작물이 아니다. 판정할 때는 `<title>` 이후의 본문만 본다.

## 형태가 셋 다 다르다

| 파일 | 형태 |
|---|---|
| 1 | 절 번호가 붙은 **단면 설계서** — 세로 스크롤, 절마다 다이어그램·표·계산 근거 블록 |
| 2 | **슬라이드 덱** — `scroll-snap` 풀스크린 슬라이드, 우측 레일 네비게이션 |
| 3 | 운영 모드 비교 — 자체 폰트를 base64 로 임베드(3.1MB) |

**형태가 다르면 비교가 성립하지 않는다.** 신규 산출물은 셋 중 형태가 가장 가까운 **1건**과만
짝지어 채점하고, 어느 것과 짝지었는지를 판정 기록에 남긴다.

## 조사 과정의 위치

산출 과정은 `C:\Users\madsc\_projects\insuniverse-temp\.worktrees\fc-coupon-research\.claude\_meta`
에 24문서로 남아 있다. 그중 이 3건과 직접 이어지는 것:

- `2026-08-28-fc-coupon-sales-playbook.md` — 2축(Claude fable5 / Codex gpt-5.6-sol) 교차 대조 1라운드
- `2026-08-31-fc-coupon-prelaunch-gates.md` — 2라운드. **Codex 축이 Claude 축의 결함 2건을 잡은 라운드**
- `2026-08-31-fc-coupon-flow-integration.md` — 일반 프리즘 → 서비스 프리즘 전환
- `2026-09-03-fc-coupon-scope-lock.md` — 사용자 확정 28건

## 기준선으로 쓰는 것은 표현 품질이지 결론이 아니다

`3-coupon-operating-modes.html` 의 운영 모드 5종은 **2026-09-03 사용자 확정(C8)으로 4개가 폐기**됐고
`ASSISTED` 하나만 조정 채택됐다. 1·2번 문서의 기업 예산·캠페인 축도 C1·C3 으로 상당 부분 대체됐다.

즉 **이 3건의 내용 판정은 이미 뒤집힌 자리가 있다.** 기준선으로 삼는 것은 그 결론이 아니라
**근거를 어떻게 붙이고, 기각안과 실패 경로를 어떻게 남기고, 제목을 어떻게 쓰는가**다.
3축(수치 결속 · 기각·실패 피복 · 결론 우선 제목)이 그 셋만 재는 이유다.
