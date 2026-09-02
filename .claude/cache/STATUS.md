# mccp 상태 · ⏱ toggle_usage 소스 손상

_마지막 갱신: 2026-09-02T00:44:07.800Z · 방금_

[verdict](#verdict) · [대시보드](#대시보드) · [파이프라인](#파이프라인) · [멀티세션](#멀티세션-진행) · [타임라인](#타임라인) · [위험](#위험)

---

## Verdict

> ⏱ toggle_usage 소스 손상

---

## 대시보드

◐ 진행 중 0 · 🚫 차단 0 · ↪ 이월 finding 4 · ⚠ 위험 8 · → 다음 대기

진행 중 (0): 없음
차단 (0): 없음
이월 finding (4): L2 test: Validation 1 confirms 23 test cases exist (6 existing + 5 new from Task 2 + 12 from Task 3) by checking count and identifiers [T2a]-[T2e], [GP1]-[GP12]. · 원문 .claude/reviews/plan-review-pccp-v0-m1-ground-fc-coupon-ab.md · id=ea58a675 · L2 test: Task 2(b) implements override protection by checking `rule.born_from.blocking_axis` and ignoring rule_overrides for such rules. Plan says field position 'born_from 안 이다. 최상위 rule.blocking_ax… · 원문 .claude/reviews/plan-review-pccp-v0-m1-ground-fc-coupon-ab.md · id=942c5c2f · santa R0 B(gpt-5.4): Task 12 의 채점 카드·PRD 기준선 지표는 Validation 10 이 **존재만** 본다 , 빈 score.md 와 미변경 PRD 지표행으로도 통과. 비차단 판정(failure_scenario 가 gate 기준 미달) · id=santa-r0-b3

<details>
<summary>+1 더보기</summary>

- Codex implement R1 F3: 미지 검사 종류가 warn 수준이면 여전히 exit 0 으로 조용히 지나간다 , Validation 9c 가 exit 1 을 못박아 이 계획에서는 닫을 수 없다. 별도 라운드에서 fatal-errors 필드 + exit 2 로 분리 검토 · id=codex-impl-r1-f3

</details>
위험 (8): **조건 A 누출** , 모델이 이미 fc-coupon 서비스 프리즘 결론을 알고 있어 A 가 오염된다. PRD §Evidence 자체가 결론을 인용해 놨다 · **Q1 선정 규칙 (a) 위반** , 답을 아는 과제라 하네스 일반화 성능을 측정하지 못한다 · **fail-open 수정이 기존 작업을 무더기로 막는다** , Task 2(a)(b) 는 지금까지 통과하던 것을 막을 수 있다

<details>
<summary>+5 더보기</summary>

- **검사 항목이 늘어 형식 채우기로 변질** (판정 규칙 3)
- `0-근거` 를 `STAGE_ORDER` 맨 앞에 넣어 기존 규칙 시점이 밀린다
- **A/B 2회 ≠ 라운드 2회** , M3 의 근거 승계는 같은 과제의 라운드 반복에서만 관측된다
- 외부 서비스 문서의 prompt injection
- 채점자 1인 자기 확증

</details>

다음: 대기

진행 중 마일스톤 (worktree별):

- 🚫 차단됨 · 이 worktree · implement-codex ⚠ · 방금

---

## 파이프라인

- `pccp-v0-m1-ground-fc-coupon-ab` · plan ◐ → impl ◐ → pr ○

---

## 멀티세션 진행

| worktree | 브랜치 | 진행 | 상태 | 활동 |
|---|---|---|---|---|
| **이 worktree** | feat/pccp-v0-m1-ground-fc-coupon-ab | implement-codex ⚠ · 🚫 gate mccp-implement-codex codex_verdict=divergent | 🚫 차단됨 | 방금 |

- **이 worktree**
  - 경로: `.`
  - HEAD: `3b0a5849`
  - 게이트: mccp-implement-codex (보류)
  - receipts: 4
  - 차단 사유: gate mccp-implement-codex codex_verdict=divergent

---

## 타임라인

- 1분 전 · `mccp-implement-codex`/`pccp-v0-m1-ground-fc-coupon-ab` · ◐ 진행 중 R1
  - receipt: `f8b1f691`
- 14시간 전 · `mccp-santa-review`/`pccp-v0-m1-ground-fc-coupon-ab` · ◐ 진행 중 R1
  - receipt: `0f25be81`
- 15시간 전 · `mccp-plan-codex`/`pccp-v0-m1-ground-fc-coupon-ab` · ◐ 진행 중 R1
  > { · `333 tok`
  - receipt: `fcf29a3a`
- _보관 누락 28일_

---

## 계측

| 지표 | 값 | 상태 | 커버리지 |
|---|---|---|---|
| **B3** · 토글 사용 커버리지 | N/A | 무효 | toggle-usage |
| **A4** · 인계 항목 복원율 | 85% | 산출됨 | state-journal |
| **B1** · 진행 상태 drift | 0건 (대조 0/4) | 산출됨 | milestone-evidence |

<details><summary>추가 지표 7개 보기</summary>

| 지표 | 값 | 상태 | 커버리지 |
|---|---|---|---|
| **C1** · 피드백 폐쇄율 | 0% (이연 0%) | 산출됨 | findings-registry |
| **A1** · 세션 착수 안정성 | - | 전향만 | session-activity |
| **A2** · 세션 종료 컨텍스트 잔여% | - | 전향만 | session-activity |
| **A3** · 상시 지시문 점유율 | - | 전향만 | instruction-cost |
| **B2** · 증거 덮어쓰기율 | - | 전향만 | session-activity |
| **C2** · 게이트 헛발화율 | - | 전향만 | n/a |
| **C3** · 누출 결함율 | - | 전향만 | n/a |

A1 커버리지: 봉인 후 완주 미기록 0건 · 관측된 산문 누락 없음

A2 상세: 세션 바인딩 표본 0건 · 관측 세션 18개

B1 커버리지: 대조 0/4 행 · 증거 미확정 4건 · 비정규 status 0건 (분모 제외) · plan 미연결 4건 · 원시 행 4개 · 아카이브 PRD 제외 0개

C1 유형 분해: 해소 0/135건 · 이연 0건 · 강등 0건 · 기각 0건 · 미해소 135건

C2/C3 귀속: 차단 판정 연결 100건 · 해소 PR 연결 0건 · finding 전수 135건 · 값 미산출 유지 (label-protocol 계약)

</details>

---

## 위험

- 🟡 **MEDIUM** · **조건 A 누출** , 모델이 이미 fc-coupon 서비스 프리즘 결론을 알고 있어 A 가 오염된다. PRD §Evidence 자체가 결론을 인용해 놨다
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 높음
  - 완화책: Task 8 의 사전등록 + 별도 세션 + 저장소 미접근. **완전 차단은 불가능**하다고 §위협 모델에 명시. A 가 사전등록을 벗어나면 무효 처리 후 그 사실을 기록. 조건 B 만으로도 M1 완료 조건은 충족
  - 다음 액션: `/codex:rescue "리스크 완화: 조건 A 누출 , 모델이 이미 fc-coupon 서비스 프리즘 결론을 알고 있어 A 가 오염된다. PRD §Evidence 자체가 결론을 인용해 놨다, 제안 mitigation: Task 8 의 사전등록 + 별도 세션 + 저장소 미접근. 완전 차단은 불가능하다고 §위협 모델에 명시. A 가 사전등록을 벗어나면 무효 처리 후 그 사실을 기록. 조건 B 만으로도 M1 완료 조건은 충족"`
- 🟡 **MEDIUM** · **Q1 선정 규칙 (a) 위반** , 답을 아는 과제라 하네스 일반화 성능을 측정하지 못한다
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 확정
  - 완화책: A/B 는 **일반화 성능이 아니라 프리즘 효과**를 측정한다고 산출물에 명시. 일반화는 2·3번째 과제로. 표본 1 경고 유지
  - 다음 액션: `/codex:rescue "리스크 완화: Q1 선정 규칙 (a) 위반 , 답을 아는 과제라 하네스 일반화 성능을 측정하지 못한다, 제안 mitigation: A/B 는 일반화 성능이 아니라 프리즘 효과를 측정한다고 산출물에 명시. 일반화는 2·3번째 과제로. 표본 1 경고 유지"`
- 🟡 **MEDIUM** · **fail-open 수정이 기존 작업을 무더기로 막는다** , Task 2(a)(b) 는 지금까지 통과하던 것을 막을 수 있다
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 중간
  - 완화책: Validation 4번이 기존 회귀 표본으로 대조한다. `rule_overrides` 를 실제로 쓰는 파일은 `fixtures/v2attempt1-rejected/work.json` 의 `STYLE-FIXED` 하나뿐이고, 그 규칙에는 `blocking_axis` 가 없어 영향받지 않는다
  - 다음 액션: `/codex:rescue "리스크 완화: fail-open 수정이 기존 작업을 무더기로 막는다 , Task 2(a)(b) 는 지금까지 통과하던 것을 막을 수 있다, 제안 mitigation: Validation 4번이 기존 회귀 표본으로 대조한다. rule_overrides 를 실제로 쓰는 파일은 fixtures/v2attempt1-rejected/work.json 의 STYLE-FIXED 하나뿐이고, 그 규칙에는 blocking_axis 가 없어 영향받지 않는다"`

<details>
<summary>+5 더보기</summary>

- 🟡 **MEDIUM** · **검사 항목이 늘어 형식 채우기로 변질** (판정 규칙 3)
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 중간
  - 완화책: 새 규칙은 **1건뿐**이고 3대 차단 축이다. Task 2 는 새 검사가 아니라 **기존 검사가 안 도는 것의 수정**이다. GA4 contract·채점 카드는 문서 형식으로만
  - 다음 액션: `/codex:rescue "리스크 완화: 검사 항목이 늘어 형식 채우기로 변질 (판정 규칙 3), 제안 mitigation: 새 규칙은 1건뿐이고 3대 차단 축이다. Task 2 는 새 검사가 아니라 기존 검사가 안 도는 것의 수정이다. GA4 contract·채점 카드는 문서 형식으로만"`
- 🟡 **MEDIUM** · `0-근거` 를 `STAGE_ORDER` 맨 앞에 넣어 기존 규칙 시점이 밀린다
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 낮음
  - 완화책: 규칙은 자기 `stage` 부터 도는 구조라 앞에 추가해도 발화 시점 불변. Validation 4번 + Task 2(c) 의 동기화 검사가 확인
  - 다음 액션: `/codex:rescue "리스크 완화: 0-근거 를 STAGE_ORDER 맨 앞에 넣어 기존 규칙 시점이 밀린다, 제안 mitigation: 규칙은 자기 stage 부터 도는 구조라 앞에 추가해도 발화 시점 불변. Validation 4번 + Task 2(c) 의 동기화 검사가 확인"`
- 🟡 **MEDIUM** · **A/B 2회 ≠ 라운드 2회** , M3 의 근거 승계는 같은 과제의 라운드 반복에서만 관측된다
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 중간
  - 완화책: Task 11 이 조건 B 를 **2라운드**로 돌린다. A/B 를 라운드로 세지 않는다
  - 다음 액션: `/codex:rescue "리스크 완화: A/B 2회 ≠ 라운드 2회 , M3 의 근거 승계는 같은 과제의 라운드 반복에서만 관측된다, 제안 mitigation: Task 11 이 조건 B 를 2라운드로 돌린다. A/B 를 라운드로 세지 않는다"`
- 🟡 **MEDIUM** · 외부 서비스 문서의 prompt injection
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 중간
  - 완화책: `ground.md` 가 문서 내용을 **불활성 증거**로 규정. 파서 도입(MarkItDown)은 이 계획 범위 밖 , bake-off 통과가 선행
  - 다음 액션: `/codex:rescue "리스크 완화: 외부 서비스 문서의 prompt injection, 제안 mitigation: ground.md 가 문서 내용을 불활성 증거로 규정. 파서 도입(MarkItDown)은 이 계획 범위 밖 , bake-off 통과가 선행"`
- 🟡 **MEDIUM** · 채점자 1인 자기 확증
  - 관련 결정: `pccp-v0-m1-ground-fc-coupon-ab`
  - 가능성: 높음
  - 완화책: 항목을 **생성 전에** 고정(완료). 대조군 항목으로 편향 자체를 관측. 점수마다 근거 문장 필수
  - 다음 액션: `/codex:rescue "리스크 완화: 채점자 1인 자기 확증, 제안 mitigation: 항목을 생성 전에 고정(완료). 대조군 항목으로 편향 자체를 관측. 점수마다 근거 문장 필수"`

</details>

---

_derived from .claude/ · v1.33.1_
