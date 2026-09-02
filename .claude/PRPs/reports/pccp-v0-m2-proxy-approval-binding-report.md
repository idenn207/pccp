# 구현 보고서: M2 — 대리물 승인 절차 실전 통과 (승인의 판본 결속)

- **계획**: `.claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md`
- **브랜치**: `feat/pccp-v0-m1-ground-fc-coupon-ab`
- **실행**: 2026-09-02
- **판정**: 계획 §Validation 블록 14개(0·1·2·2b·3~12) **전량 통과, exit 0**

## 요약

승인에 `round` 와 `artifact_hash` 를 붙여 **그 시점 산출물 판본에 묶었다.** 판정은 산문이 아니라
`lint.mjs --check-approval` 의 종료 코드다(0 통과 / 3 승인 무효 / 2 실행 실패). 실제 과제
`fc-coupon-b` 를 라운드 2에서 `3-한장` → `4-전체` 까지 완주시켰고, 무효화가 실제로 발화한 출력을
1회 관측해 `.pccp/fc-coupon-b/approval-stale.txt` 에 원문 그대로 남겼다.

## 예상 대 실제

| 항목 | 계획 | 실제 |
|---|---|---|
| Complexity | Medium | Medium |
| Files to Change | 11 | 11 (계획이 적은 그대로) |
| Validation | 14 블록 | 14 블록 전량 통과 |
| selftest | `[AP1]`~`[AP13]` | 13개 전부 + 추가 5건 (총 47건) |
| Codex 라운드 | 캡 3 | 2 (R1 3건 · R2 3건, 전부 ACCEPT_NOW 흡수) |

## 태스크

| # | 태스크 | 상태 | 비고 |
|---|---|---|---|
| 0 | M1 Validation 완주 | 완료 | 23개 블록 원문 실행, exit 0. PRD M1 행 → `complete` |
| 1 | `STAGE_FIELDS`·`stageProjection` | 완료 | |
| 2 | `stageArtifactHash` | 완료 | |
| 3 | `checkApprovals` | 완료 | **편차** — 필수 접두 완결성 추가 (아래 §편차 1) |
| 4 | `--check-approval` 모드 | 완료 | exit 3 신설, `renderApprovals` 표 출력 |
| 5 | 표본 3종 | 완료 | **편차** — `approval-bound` 승인 2건 → 3건 (§편차 1의 귀결) |
| 6 | `next.md` 배선 | 완료 | **편차** — `3-한장` 재승인 규정 추가 (§편차 2) |
| 7 | `start.md`·`ground.md` 라운드 | 완료 | **편차** — 라운드 전환 시 `stage` 도 되돌린다 (§편차 3) |
| 8 | 라운드 2 승인 재결속 | 완료 | 해시 3건 전부 명령 출력에서 이관 |
| 9 | 무효화 1회 관측 | 완료 | **편차** — exit 0 도달 시점이 Task 10 이후 (§편차 1의 귀결) |
| 10 | `3-한장` | 완료 | s6 본문 + `draft.md`. **승인은 사용자가 위임** |
| 11 | `4-전체` | 완료 | 7절 본문 추가, 9절 전량 채움. **전량 폐기 0회.** 승인 위임 |
| 12 | PRD 원장 | 완료 | M1 complete · M2 in-progress + 계획 해시 · 전량 폐기 실측 · Q7 |

## 검증 결과

| 블록 | 상태 | 비고 |
|---|---|---|
| 0 선행 확인 | 통과 | |
| 1 M1 Validation 원문 실행 | 통과 | M1 23개 블록 전량, exit 0 |
| 2 selftest `[AP1]`~`[AP13]` | 통과 | 13개 식별자 전부 출력, 총 47건 |
| 2b(a~c) 단계별 투영 | 통과 | body/배열 순서/open_issues 가 각각 옳은 단계에서만 해시를 바꾼다 |
| 2b(e) grounds 6칸 × 6단계 | 통과 | 어느 칸을 흔들어도 여섯 단계 전부 해시가 바뀐다 |
| 2b(g) `[AP1]`·`[AP4]`·`[AP12]` 운영 경로 | 통과 | |
| 2b(d) 라운드 불일치 | 통과 | verdict `missing` |
| 2b(f) 타입·falsy | 통과 | `round` 문자열 양쪽 exit 2, `artifact_hash: null` → `unbound` |
| 3 표본 3종 | 통과 | bound exit 0 · stale exit 3 · unbound exit 3 |
| 4 사유 구분 | 통과 | `stale` 과 `unbound` 가 판정 문자열로 갈린다 |
| 5 앞 단계 사망 | 통과 | 현재 단계 재승인만으로 통과하지 않는다 |
| 6 명령 본문 배선 | 통과 | 적혀 있음까지 |
| 7 실제 과제 결속 | 통과 | exit 0, 5단계 전부 `묶임` |
| 8 무효화 기록 | 통과 | |
| 9 규칙 `3-한장`·`4-전체` | 통과 | 둘 다 exit 0 |
| 10 완주 판정 | 통과 | 승인 5단계 · 절 9개 본문 채움 · `draft.md` 존재 |
| 11 전량 폐기 실측 | 통과 | |
| 12 PRD 원장 | 통과 | M1 complete · M2 in-progress · 해시 일치 |

### Design Grounding

N/A — 설계 트리거 없음. `impeccable-detect` 가 `skill_available=1 · design_signal=0`
(silent-skip, reason `no-signal`). 이번 변경에 렌더링 표면이 없다.

## 변경한 파일

| 파일 | 동작 | 규모 |
|---|---|---|
| `plugins/pccp/scripts/lint.mjs` | UPDATE | +238 |
| `plugins/pccp/commands/next.md` | UPDATE | +45 / -4 |
| `plugins/pccp/commands/start.md` | UPDATE | +14 |
| `plugins/pccp/commands/ground.md` | UPDATE | +15 |
| `plugins/pccp/fixtures/approval-bound/work.json` | CREATE | |
| `plugins/pccp/fixtures/approval-stale/work.json` | CREATE | |
| `plugins/pccp/fixtures/approval-unbound/work.json` | CREATE | |
| `.pccp/fc-coupon-b/work.json` | UPDATE | +58 / -12 |
| `.pccp/fc-coupon-b/approval-stale.txt` | CREATE | 8.6KB |
| `.pccp/fc-coupon-b/draft.md` | CREATE | 파생본 |
| `.claude/prds/pccp-v0.prd.md` | UPDATE | +8 / -4 |
| `.claude/plans/…-m2-…plan.md` | UPDATE | Codex 리뷰 절 + Validation 12 선택자 수정 |

## 계획과 어긋난 것

### 편차 1 — `checkApprovals` 에 필수 접두 완결성 (Codex R1-F2 · R2-F1a)

계획의 Task 3 코드는 **있는 승인 중 죽은 것**만 봤다. 승인이 아예 **없는** 앞 단계는 행 자체가
안 생겨서, `4-전체` 승인 한 줄만 남은 원장이 `ok` 를 냈다. 부분 쓰기·삭제·스키마 이관 손실이
순차 승인 불변식을 통째로 빠져나가는 자리다.

고친 것: `STAGE_ORDER` 에서 현재 단계까지의 필수 접두를 도출하고, 승인이 없는 단계마다
`state: 'missing'` 행을 만든다. 그 행에 `expected` 를 실어서 **첫 승인이 한 번 쓰기로 끝난다**
(R1-F3 이 지적한 두 번 쓰기 문제가 같이 해소됐다). 모르는 현재 단계는 슬라이스 전에 `throw` —
`indexOf` 가 `-1` 이면 접두가 빈 배열이 되어 검사가 공허하게 참이 된다(R2-F1a).

귀결 셋:
- `approval-bound` 표본 승인이 2건 → **3건**(`0-근거` 추가). 없으면 그 표본이 exit 3 이 되어
  Validation 3 의 "거짓 양성 아님" 줄이 깨진다.
- Task 9 의 `되돌려 exit 0` 이 그 시점에 도달 불가. `fc-coupon-b` 는 `stage=3-한장` 이고 그 단계
  승인이 아직 없었다. `approval-stale.txt` 에 사유를 적고, Task 10 이후 exit 0 을 뒷기록으로 붙였다.
- `checkApprovals` 반환 `rows` 에 승인 없는 단계의 합성 행이 들어간다(계획은 "승인 항목마다
  하나씩" 이라고만 적었다).

### 편차 2 — `3-한장` 재승인 한 단계 추가 (Codex R1-F1 · R2-F2)

D2 의 표에서 `3-한장` 과 `4-전체` 는 같은 필드 집합(`SEC_BODY`)을 덮는다. Task 10 이 한 절만
채우고 승인받은 뒤 Task 11 이 나머지를 채우면 **`3-한장` 승인이 반드시 죽는다.** Codex 가 착수
전에 지목했고, 실행에서 그대로 발화했다(`3-한장 판본 바뀜 기대 19b7eeaaa084 / 실제 4f85490e74f4`).

투영을 바꾸지 않았다 — D2 의 표는 사용자 승인된 계획 결정이다. 대신 `next.md` §3 에
"나머지를 채우면 `3-한장` 승인이 죽으므로 최종 전문에 다시 승인받는다" 를 규정으로 적고,
Task 11 에서 실제로 재승인했다. 재승인은 순환하지 않는다 — 승인 항목 자체가 투영 밖이다.

### 편차 3 — 라운드 전환에서 `stage` 도 되돌린다 (Codex R2-F3)

`ground.md` 가 `round` 만 올리면, `3-한장` 에 머문 작업은 앞 단계 승인이 전부 은퇴한 채로
`/pccp:next` 가 현재 단계에서만 도는 상태가 된다 — 새 라운드를 처음부터 쌓을 길이 없다.
`round` 를 올리는 같은 쓰기에서 `stage` 를 `0-근거` 로 되돌리게 적었다. 첫 라운드(기존 `grounds`
없음)에는 둘 다 건드리지 않는다.

### 편차 4 — 계획 Validation 12 의 선택자 결함

`lines.filter(l => l.indexOf("서비스 근거 확보 단계")>=0)[0]` 이 §Hypothesis 의 서술 문장을 먼저
잡는다. 그 줄에는 `complete` 가 없으므로 **M1 을 무엇으로 적든 이 검사는 통과할 수 없었다.**
같은 파일 Validation 0·1 은 이미 행 앵커(`/^\|\s*1\s*\|/`)를 쓴다 — 12 만 빠뜨린 것이다.
M1·M2 두 줄에 행 앵커를 넣었고, 계획 해시가 바뀌므로 PRD `Plan` 칸을 재계산해 다시 적었다.

## 겪은 문제

### 게이트 자기잠식 — `mccp-plan-codex` 영수증이 stale 로 판정된다

Phase 2.5.7 의 `validate` 가 `stale`(exit 2)을 냈다. 원인은 **이 명령 자신**이다 — Phase 2.5.4 가
계획에 `## Codex Implementation Review` 절을 주입하도록 규정하는데, 그 주입이 계획 해시를 바꿔
상류 `mccp-plan-codex` 영수증을 stale 로 만든다.

증거로 확인했다. 주입 직전 상태의 계획을 `hash-markdown` 한 값이
`sha256:fdfd0ed7…9615` 로 영수증 값과 **바이트 단위로 일치**한다. 결정 내용은 안 바뀌었고
게이트 자신의 감사 기록만 늘었다. M1 도 같은 상태다(`mccp-plan-codex` 해시 ≠ 현재 M1 계획 해시,
그 계획에도 `## Codex Implementation Review` 절이 있다) — 이 저장소의 기존 패턴이다.
그래서 Phase 3 로 진행했고, 그 판단과 근거를 여기 적는다.

### `plan-conflict-detector` 오탐 1건

`file-expansion` 으로 발화했고 지목한 파일은 `.claude/reviews/plan-review-pccp-v0.md` 와
`.claude/state/STATE.md` 다. 앞은 이 세션 시작 시점에 이미 `M` 상태였고, 뒤는 mccp 훅이 쓴다.
이번 구현이 건드린 파일이 아니므로 escalate 하지 않았다. 탐지기가 계획의 `Files to Change` 를
**작업 트리 전체 diff** 와 대조하기 때문에 생기는 오탐이다.

### `security-reviewer` 건너뜀

이 세션의 운영 지시가 사용자 요청 없는 Agent 도구 호출을 금지한다. 영수증에
`security_skipped=true` 로 정직하게 기록했고, 그 결과 이 영수증은 하류 `/mccp:pr` 에 대해
비승인 상태다.

### Codex 판정: `divergent`

두 라운드 모두 `needs-attention` 이다. 게이트가 EXECUTE **전에** 돌기 때문에 Codex 는 두 번 다
"지적한 것이 아직 작업 트리에 없다" 를 봤고, 그것은 구조상 참이다. 실질 지적 5건은 전부 흡수해
구현에 반영했으나(위 §편차 1~3), Codex 가 반영된 코드를 본 적은 없다. 영수증의
`codex_verdict=divergent` 는 그 사실 그대로다. `.claude/state/fix-task.md` 에
`codex_divergent` 가 남아 있다.

## 쓴 테스트

| 위치 | 건수 | 덮는 것 |
|---|---|---|
| `lint.mjs --selftest` | 13 (`[AP1]`~`[AP13]`) + 5 | 투영·해시·판정 함수 수준 |
| 계획 Validation 2b | 운영 경로 12종 | 단계별 투영·라운드·타입·falsy·grounds 6칸 |
| 계획 Validation 3~5 | 표본 3종 + 즉석 2종 | 거짓 양성·거짓 음성·앞 단계 사망 |
| 계획 Validation 7~10 | 실제 과제 | 결속·무효화 관측·규칙·완주 |

추가 5건: 필수 접두 완결성 · 모르는 현재 단계 throw · 합성 행의 `expected` · `open_issues` 의
`발행` 한정 · (`[AP11]` 강화) 현재 단계 `bound` 확인.

## 표본이 증명하지 않는 것

표본 3종의 `artifact_hash` 는 구현이 찍은 값을 옮긴 것이다. 기댓값을 만드는 정의가 하나뿐이므로
**구현의 버그는 표본에도 그대로 굳는다.** 절대값으로는 정확성이 증명되지 않는다. 그 순환을
깨는 것은 Validation 2b·5 뿐이고, 그것들은 절대값이 아니라 **변화**(무엇을 바꾸면 어느 단계가
바뀌는가)를 잰다. 계획 §위협 모델 7행이 같은 것을 적었다.

## 다음

- [ ] 사람이 `.pccp/fc-coupon-b/draft.md` 를 실제로 읽고 dogfood 3항목(서비스 정합 · 근거 실재성 ·
      두괄식 준수)을 채점 — M2 의 Outcome 중 유일하게 안 채워진 칸이다
- [ ] `발행` 단계 (`/pccp:extract`) — 이번 범위 밖
- [ ] Q7 재료: 하네스를 쓰지 않은 대조 구간. 조건 A 는 누출로 무효화됐고 조건 B 두 라운드는
      전부 하네스 구간이라 아직 없다
