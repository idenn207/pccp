# fc-coupon 조건 B — 서비스 근거 원문 사본

PRD §결정 기록 4 가 정한 대로 **복사**한다. 원본이 바뀌면 이 과제의 근거가 죽기 때문이다.
아래 인용문은 전부 다른 작업공간(`insuniverse-temp`)의 문서에서 글자 그대로 옮긴 것이고, 출처와
시점을 같이 적는다. `evidence_ref.source` 는 이 파일의 저장소 상대 경로를 가리킨다.

| 표지 | 원본 문서 | 시점 |
|---|---|---|
| FLOW | `insuniverse-temp/.claude/_meta/2026-08-31-fc-coupon-flow-integration.md` | 2026-08-31 |
| EXEC | `insuniverse-temp/.claude/_meta/2026-08-31-fc-coupon-execution-plan.md` | 2026-08-31 |
| GLOSS | `insuniverse-temp/docs/01-foundation/01-glossary.md` (FLOW §Premises P1 이 인용) | HEAD |
| FAIL | `insuniverse-temp/docs/06-vendors/02-failure-semantics.md` (FLOW §Premises P3 · E3 이 인용) | HEAD |
| MSG | `insuniverse-temp/docs/06-vendors/04-messaging.md` (FLOW §Premises P4 가 인용) | HEAD |

---

## S1 · GLOSS — 고객은 계정을 갖지 않는다

> 비회원은 A축의 여집합인 비로그인 표면

## S2 · MSG — 웹/웹뷰 판정이 폴백이다

> 웹/웹뷰 판정이 브리지 이름 환경변수에 걸려 있고 웹 판정이 폴백

## S3 · FLOW E2 — 링크 하나에 식별자가 1.9개 생긴다

> 링크 1개당 GA4 사용자 식별자가 약 1.9개 생성된다.

바로 앞 문장: 알림톡 구간 전체 사용자는 12,179명인데 고유 링크는 약 6,400개다.

## S4 · FLOW 도입부 — 앞선 두 라운드의 오류

> 이 넷을 모르면 27,008 이라는 숫자를 사람 수로 읽게 된다. 그것이 앞선 두 라운드의 오류였다.

## S5 · FLOW E4 — 실측 모수 표 (주간)

> 알림톡 발송(고객 접점 개설) 약 6,400건 — step-one 고유 URL 6,404 · redirect 6,096 — 신뢰도 높음
> 분석 완주 약 4,500건 — 두 경로 교차검증 — 신뢰도 높음
> 막힌 화면 도달 약 2,430건 — used 2,304 + expired 127 — 신뢰도 높음

## S6 · FLOW E3 지문 1 — 실패 화면만 재접속률이 2배다

> 정상 단계(step-one~four, redirect) 0.9~1.2 / `used-analysis-permission` 2.1 / `expired-access-link` 2.5

바로 뒤 문장: 사람은 되는 화면을 다시 누르지 않는다. 안 되니까 다시 누른다.

## S7 · FAIL — 자료없음이 화면에서 실패와 갈리지 않는다

> 자료없음 넷은 분류를 갖지만 그 분류가 화면에서 실패와 갈리지 않고, codef 는 분류 자체가 0건이라 미수록 코드가 미상 폴백으로 떨어진다.

벤더 5종 합계: success 코드 10 · no_data 코드 9 · failure 코드 223.

## S8 · FLOW E3 지문 3 — 본인확인이 한 세션에서 6.38번 열린다

> `/mok-auth/window` 사용자 475 · 조회 3,031 · 조회/사용자 6.38 — 결과 화면 도달 173명(36.4%)

## S9 · FLOW E5 — 활동 FC 수는 아직 안 잡힌다

> `/main` 이 비로그인 접근 가능한지가 이 갈림길을 정한다. 지금은 GA4 만으로 못 가른다.

하한 1,309명(`/analysis/customer` 고유 사용자) · 상한 미확정(최대 13,172명, `/main`).

## S10 · EXEC 한 장 요약 — 자리의 판정

> 쿠폰을 새로 만들 자리에 넣는 것이 아니라, 이미 매주 6,400명이 지나가고 그중 2,430명이 막혀 버려지는 기존 동선에 넣는다.
