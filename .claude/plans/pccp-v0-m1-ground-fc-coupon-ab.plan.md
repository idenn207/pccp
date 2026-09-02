# Plan: Milestone 1 — 서비스 근거 확보 단계 (fc-coupon A/B 결속)

**Source PRD**: `.claude/prds/pccp-v0.prd.md`
**Selected Milestone**: 1 — 서비스 근거 확보 단계
**Complexity**: Medium
**Round**: R16 (pass 추이 0 · 1 · 1 · 1 · 0 · 2 · 1 · 2 · 1 · 1 · 3 · 2 · 2/3 · 1 · **2**/4. 흡수 내역은 §R15~§R1 지적 처리)

## Summary

서비스 입력을 6종 라벨로 분리하고 핵심 주장마다 **파일이 아니라 정확한 passage 또는 측정 질의**를
결속하는 `0-근거` 단계를 하네스에 넣는다. 막는 것은 하나뿐이다 — **새 증거 없이 라벨이 승격되는 것**.
사실 0건은 허용한다. 그 새 규칙이 실제로 막으려면 실행기의 fail-open 2건을 먼저 닫아야 하므로
(`plugins/pccp/scripts/lint.mjs:152` · `:129-133`) 그것을 Task 2 로 앞세운다. 그리고 이 단계를 실제 기획
과제 **fc-coupon 을 정보 미제공(A)/제공(B) 두 조건**으로 완주해, 서비스 고유 근거 인용률의 기준선과
dogfood 채점 1회를 실측한다.

## User Intent

| ID | Constraint (user-stated) | Kind |
|---|---|---|
| UI1 | 첫 실제 과제는 fc-coupon 을 정보 미제공 조건과 제공 조건으로 나눠 구성한다 | direction |
| UI2 | dogfood 채점 항목을 이번 계획에서 지금 고정한다 | direction |
| UI3 | PCCP 를 MCCP 에 합치지 않는다. MCCP 부품 채용은 사유를 명시해야 한다 | constraint |
| UI4 | 훅은 v0 범위 밖이다. 루프는 명령 흐름과 작업 파일로 지킨다 | exclusion |
| UI5 | 형태 치환은 중요도가 낮다. v0 에서 본편으로 만들지 않는다 | exclusion |
| UI6 | 하네스의 자동 5축 점수화는 범위 밖이다. 사람 채점만 한다 | exclusion |
| UI7 | plugins 안에 새로 쓰는 문서는 영어로 쓴다 | constraint |
| UI8 | 발행용 바이너리 포맷은 쓰지 않는다. v0 산출물은 markdown 이다 | exclusion |
| UI9 | 규칙 신규 등록은 재발 사건 1건으로 제한하고 warn 으로 시작한다 | constraint |
| UI10 | 자동 규칙 은퇴는 v0 범위 밖이다. 등록 거부만 검증한다 | exclusion |
| UI11 | 사용자와의 대화는 항상 한국어로 한다 | constraint |
| UI12 | 승인-판본 결속은 훅이 아니라 원장 스키마로 푼다 | constraint |
| UI13 | 축이 안 덮인다고 검사 장치를 붙이지 않는다. 선례 없는 것은 문서 형식으로 먼저 만든다 | constraint |
| UI14 | v0 은 1인 로컬 전제다. 팀 배포와 다인 협업은 범위 밖 | exclusion |

## 위협 모델과 의도적 비-게이트

**R1 패널이 이 절의 부재 때문에 4건을 지적했다.** 계획이 무엇을 지키지 않기로 했는지 적혀 있지 않으면,
안 지키는 것이 전부 결함으로 읽힌다. 명시한다.

| 항목 | 판정 | 근거 |
|---|---|---|
| 작업 파일(`work.json`) 작성자의 위조 — `_previous` 삭제·날조 | **위협 모델 밖** | UI14. v0 은 1인 로컬이고 작성자가 곧 사용자다. 자기 원장을 위조하는 사람을 하네스가 막을 수는 없다. **단 명령이 채우고 사람은 승인만 한다**(결정 기록 1) — 손편집이 기본 경로가 아니다 |
| `rules.json` 무결성 — 서명·해시 검증 | **v0 밖** | 같은 이유. 저장소는 git 이 이력을 갖는다. 서명 도입은 부품 채용이라 §외부 부품 채용 판정을 거쳐야 한다 |
| GA4 measurement contract 6칸 | **의도적 비-게이트** | UI13. `templates/measurement-contract.md` 문서 형식으로만 만든다. 실제 과제에서 쓸모가 확인된 뒤에만 검사로 승격한다. **지금 검사로 만들면 판정 규칙 3 위반이다** |
| dogfood 채점 카드 | **의도적 비-게이트** | UI6. 사람 채점이고 자동 채점이 아니다. 점수로 진행을 막지 않는다 |
| 승인 시점과 Task 13 해시 각인 **사이**의 본문 편집 | **위협 모델 밖 + 이미 밖에서 닫혀 있다** | UI14(작성자=승인자) · UI4(훅 없음). 그리고 이 계획을 승인하는 게이트가 심사 **직전에** 본문 해시를 계산해 승인 결정에 결속하고, 본문이 바뀌면 승인 자체가 거부된다 — 계획 안에 같은 장치를 하나 더 두는 것은 판정 규칙 3 이 금지한 그것이다. Task 13 의 각인은 그 창을 막는 장치가 아니라 **PRD 층의 포인터를 판본에 묶는 것**이고, Validation 7 이 그 일치를 명령으로 판정한다 |
| 조건 A 의 완전한 정보 격리 | **불가능. 통제만 한다** | 모델 가중치에 이미 fc-coupon 결론이 있을 수 있다. Task 8 이 사전등록으로 **오염을 탐지**하지, 차단하지 않는다. 탐지되면 A 를 무효 처리한다 |

**markdown 명령이 실제로 무엇을 하는지는 v0 에서 기계로 판정할 수 없다 — 두 통제가 여기 걸린다.**
`ground.md`·`start.md`·`next.md` 는 실행 파일이 아니라 지시문이다(§명령의 실행 형태). 그래서 아래
둘은 **규정된 규약**이지 **집행되는 게이트가 아니고**, 이 계획은 그보다 넓게 주장하지 않는다:

| 통제 | 판정 가능한 것 | 판정 **불가능한** 것 |
|---|---|---|
| 작업 이름의 경로 탈출 차단 (Task 6) | 규칙 자체가 표본을 옳게 가르는가 · 세 명령 본문에 그 문장이 있는가 (Validation 13) | 명령이 **실제로** 그 규칙을 적용하는가. 본문에 문장만 있고 지키지 않아도 13번은 통과한다 |
| 단계 승인 게이트 (Task 9 — `next.md` 의 `approvals.some(...)`) | 단계표에 `0-근거` 행이 있는가 | 승인 없이 올리려 할 때 **정말 거부하는가**. Task 11 이 사람 관측 1회로 기록하고, 그것은 자동 판정이 아니다 |

집행으로 올리려면 명령을 실행 가능한 코드로 옮겨야 하고, 그것은 v0 범위 밖이다(§명령의 실행 형태 ·
UI13). **문장의 존재를 행위의 증명으로 읽지 않는 것**이 여기서 지킬 수 있는 정직성의 전부다.

**반대로, 다음 두 가지는 위협 모델 안이고 반드시 fail-closed 여야 한다** — 하네스 자신이 조용히 안 막는
경우다. 사용자가 규칙을 껐다는 자각 없이 규칙이 안 도는 것은 위조가 아니라 **하네스의 거짓말**이다.

- 미지의 검사 종류가 통과로 처리되는 것 (`plugins/pccp/scripts/lint.mjs:152`)
- 3대 차단 축 규칙이 `rule_overrides` 로 조용히 꺼지는 것 (`plugins/pccp/scripts/lint.mjs:129-133`)

## 착수 전 확정 사항

PRD 가 `Milestone 1 착수 조건: Q1 확정` 이라고 못박았고, Q1 은 이 계획에서 닫힌다.

| # | 확정 | 근거 |
|---|---|---|
| Q1 | 첫 실제 과제 = **fc-coupon, 조건 A(서비스 정보 미제공) / 조건 B(제공)** | 사용자 발화. 이 계획 §User Intent 의 **UI1** 이 그 발화의 기록이다 |
| Q2 | dogfood 채점 3항목 = **서비스 정합**(판별) · **근거 실재성**(판별) · **두괄식 준수**(대조군) | 사용자 발화(§User Intent **UI2** — "이번 계획에서 지금 고정한다"). **어느 3항목인가는 이 계획의 판단**이다: 판별 2 + 대조 1 로 채점자 편향 자체를 관측한다 |
| Q5 | 판정 규칙 2 의 3대 차단 항목은 `hits: 1` 에서도 `block` 등록을 허용한다. 단 `born_from.blocking_axis` 에 **셋 중 어느 것인지 명시**해야 하고, 그 규칙은 `rule_overrides` 로 낮출 수 없다 | `CLOSED-BY-RELABEL` 의 block/`retire_when` 모순과 `/pccp:learn` 의 2회 승격 정책 충돌을 규칙집 안에 적어 해소 |

**세 칸의 출처가 서로 다르다 — 뭉뚱그리지 않는다.** Q1·Q2 는 사용자가 말한 것이고 §User Intent 표(UI1·UI2)가
그 기록이다. **Q5 는 사용자 발화가 아니라 이 계획의 판정이다** — 규칙집 안의 모순(`CLOSED-BY-RELABEL` 이
`hits: 1` 인데 `level: block` 이고 `retire_when` 이 "폐기하지 않는다")을 §CLAUDE.md 판정 규칙 2 에 비추어
해소한 것이다. 사용자에게 물어서 정한 것으로 읽히면 안 된다.

**이 표는 아직 PRD 에 반영되지 않았다 — 지금 두 문서는 서로 다른 것을 말한다.** 현재 작업트리의
PRD 는 Q1·Q2·Q5 를 열린 채로 두고 Milestone 1 을 `pending` 으로 둔다. 그 상태에서 이 표만 읽으면
"무엇이 Milestone 1 인가" 의 정본이 둘이 되고, PRD 만 읽는 사람은 Q1(a)가 fc-coupon 을 **실격**시킨
것으로 본다. 그러므로:

- **PRD 가 정본이고, 이 표는 PRD 에 쓸 값이다.** 반영 전까지 이 표는 결정의 기록이지 현행 상태가 아니다
- **Task 1 이 그 반영이고, 태스크 순서상 맨 앞이다.** Validation 7b 가 반영 여부를 명령으로 판정한다 —
  Q1·Q2·Q5 가 `- [x]` 이고 TBD 가 없는지, Milestone 1 이 `in-progress` 인지, dogfood 행의 `TBD` 가
  사라졌는지. 반영이 없으면 인수 블록이 거기서 멈춘다
- 따라서 "정본이 둘" 인 창은 **Task 1 이 끝나기 전까지**이고, 그 창이 닫혔는지는 사람 눈이 아니라
  7b 가 본다

**Q1 의 선정 규칙 (a) 위반을 명시한다.** PRD 는 *"결과를 미리 알지 못하는 과제일 것 — fc-coupon 은
답을 아는 문제라 하네스 성능을 측정하지 못한다"* 라고 적었다. 사용자의 A/B 구성은 그 약점을 **오라클로
전환**한다 — 이미 아는 서비스 프리즘 결론이 채점 키가 된다. 대신 **조건 A 의 타당성이 누출 통제에 전부
걸린다**. Task 8 이 그 통제이고, 통제가 깨지면 조건 A 는 무효로 기록하고 조건 B 만 남긴다. **A 가 무효여도
M1 의 완료 조건(라벨 분리·passage 결속·승격 거부)은 조건 B 만으로 충족된다.**

## 명령의 실행 형태 — 왜 "구현 파일" 이 따로 없는가

R7 심사에서 8건이 같은 오해에서 나왔다: *"Task 6 은 `commands/ground.md` 라는 **문서**만 만든다.
`ground.md` 산출·`_previous.grounds` 이관·`condition_a_status` 기록을 실제로 하는 코드는 어느
태스크에도 없다."* 계획이 이 저장소의 구조를 한 번도 안 적어서 생긴 오해다. 적는다.

**PCCP 에서 명령은 모델이 읽고 실행하는 markdown 지시문이다. 별도의 구현 파일이 없다.**

선례가 이미 있다 — `plugins/pccp/commands/start.md` §2 는 *"작업 폴더를 만든다. `.pccp/<짧은-이름>/work.json`
을 만든다"* 고 적고, 그 JSON 골격을 본문에 그대로 싣는다. 그것이 곧 구현이다. `next.md` §1 의
`approvals` 기록도, §3 의 `stage` 갱신도 같은 방식이다. **파일을 쓰는 주체는 명령 문서를 실행하는
모델이고, `plugins/pccp/scripts/lint.mjs` 는 검사만 한다** — 쓰기를 하지 않는다.

따라서 이 계획에서 "누가 쓰는가" 의 답은 전부 **그 동작을 지시한 명령 문서**다:

| 쓰이는 것 | 쓰는 주체 | 지시가 적히는 곳 |
|---|---|---|
| `work.json.grounds[]` | `/pccp:ground` | Task 6 이 만드는 `commands/ground.md` |
| `.pccp/<이름>/ground.md` | `/pccp:ground` (같은 실행) | 같음 |
| `work.json._previous.grounds` | `/pccp:ground` (재실행 시, 새 `grounds` 쓰기 전) | 같음 |
| `work.json.approvals[]` | `/pccp:next` | 이미 있는 `commands/next.md` §1 |
| `work.json.condition_a_status` | **사람이 판정하고 그 실행의 모델이 적는다** | Task 10 의 절차 |

**`condition_a_status` 만 성격이 다르다 — 자동 판정이 아니다.** 산출물이 사전등록을 벗어났는지는
의미 판정이고, 이 저장소는 그런 것을 규칙으로 만들지 않는다(`/pccp:learn` 의 "판정할 수 있는 것만
규칙이 된다"). Task 10 에서 **사람이 대조해 판정**하고, 판정 근거 문장을 함께 남긴다. 계획은 이것이
자동화됐다고 주장하지 않는다. Validation 10 이 확인하는 것은 **값이 두 값 중 하나로 기록됐는가**
까지이고, 그 판정이 옳았는가는 확인하지 않는다 — 확인할 수 없다.

## 자료 구조 — `work.json` 의 `grounds` 배열

새 검사가 읽는 대상이다. **계획 단계에서 스키마를 확정한다** — 구현이 정하게 두면 검사 로직을 검증할
기준이 없다(R1 invariant/MEDIUM).

```jsonc
"grounds": [
  {
    "id": "g1",
    "claim": "핵심 주장 한 줄. 이 주장이 근거를 요구한다",
    "label": "실측 관측",          // 6종 중 하나. 사다리는 rules.json 의 check.ladder 가 정한다
    "evidence_ref": {
      "kind": "passage",           // "passage" | "query"
      "source": "docs/policy/coupon-issue.md",   // 경로 또는 데이터소스 이름
      "text": "원문 글자 그대로. query 면 실행 가능한 측정 질의"
    },
    "measurement_contract": { }    // kind=query 이고 source 가 GA4 일 때만. 검사 대상 아님(문서 형식)
  }
]
```

**라벨 사다리** (`rules.json` 의 `check.ladder`, 낮은 것부터):
`미상` < `가정` < `추론` < `보고된 진술` < `문서화된 규칙` < `실측 관측`

**증거 동일성 판정** — **길이 접두 직렬화**를 쓴다. 세 값을 그냥 이어 붙이면 서로 다른 증거가 같은
문자열이 되어 증거 교체 탐지가 무력화된다(R2 security/HIGH):

```
norm(e) = `${e.kind.length}:${e.kind}|${e.source.length}:${e.source}|${e.text.length}:${e.text}`
```

`norm(a) === norm(b)` 이면 같은 증거다. 길이 접두가 있으면 구분자가 값 안에 들어가도 파싱이 안 흔들린다.

**세 값은 읽기 전에 문자열로 강제한다** — `const v = s => String(s ?? "")` 를 거친 뒤 `v.length` 를 쓴다.
위 식을 그대로 옮겨 `e.kind.length` 로 읽으면 `kind` 가 없을 때 `TypeError` 로 죽고, 그러면 "없는 필드는
`0:` 로 취급한다" 는 규정과 어긋난다(R8 architect/MEDIUM). 빈 문자열과 없는 필드는 둘 다 `0:` 다.

> 충돌 예 (길이 접두 없을 때): `{passage, "docs/a", ".mdexample"}` 와 `{passage, "docs/a.md", "example"}`
> 가 둘 다 `passagedocs/a.mdexample` 가 된다. 증거를 바꿨는데 안 바꾼 것으로 판정된다.

**`evidence_ref.source` 의 형식** — 저장소 상대 POSIX 경로(`docs/policy/x.md`) 또는 **이름 붙은
데이터소스**(`GA4:property-123`) 둘 중 하나다. 절대 경로(`C:\...`, `/home/...`)와 `..` 를 포함한 경로는
**거부**한다. 원장은 커밋되고 다른 기계에서 다시 읽히는데, 절대 경로는 그 기계에서 의미가 없고
사용자 이름 같은 것을 같이 실어 나른다. 이 판정은 `label_promotion` 검사가 같이 낸다.

**`grounds` 가 빈 배열인 것은 정상이다.** 서비스 문서 없는 과제의 기본값이다(PRD §Scope 7).

## Patterns to Mirror

| Category | Source | Pattern |
|---|---|---|
| 검사 추가 | `plugins/pccp/scripts/lint.mjs:22-104` | `CHECKS` 객체의 순수함수 `(rule, work) => violations[]`. 위반 하나 = `{where, found, hint}` |
| 판본 대조 | `plugins/pccp/scripts/lint.mjs:72-103` | `closure_reason` 의 **`prevById` 조회 구조**를 미러한다 — `_previous[target]` 를 `id` 로 색인해 직전 상태와 짝짓는 뼈대. **비교 연산은 다르다**: `closure_reason` 은 `status` 전이와 구조 동일성을, `label_promotion` 은 `ladder` 서열과 `norm()` 동일성을 본다 (R7 architect/HIGH — "그대로 미러" 는 과장이었다) |
| 단계 순서 | `plugins/pccp/scripts/lint.mjs:17` | `STAGE_ORDER` 가 단계의 **선후**를 정하고, 각 규칙의 `stage` 필드가 **시작점**을 정한다. 둘이 함께 "규칙이 언제 도는가" 를 결정한다 (`:136` 의 `STAGE_ORDER.indexOf(rule.stage) > at`) |
| 자체 점검 | `plugins/pccp/scripts/lint.mjs:178-229` | `selftest()` 안의 `A(cond, msg)` 어서션. 프레임워크 없음. **새 검사는 여기에 케이스를 붙인다** |
| 규칙 스키마 | `plugins/pccp/rules/rules.json:18-38` | `TITLE-ABSTRACT` 규칙 객체 전 필드 — `born_from{event,quote,source,date}` · `hits` · `retire_when` 이 없으면 등록하지 않는다 |
| 명령 문서 | `plugins/pccp/commands/next.md` | frontmatter `description`/`argument-hint` + `## 할 일` 번호 목록 + 마지막에 "멈춘다" |
| 템플릿 | `plugins/pccp/templates/metric-card.md` | 표 중심. 못 채운 칸은 지어내지 않고 `미상` 으로 남긴다 |

## Files to Change

| File | Action | Task | Why |
|---|---|---|---|
| `.claude/prds/pccp-v0.prd.md` | UPDATE | 1, 12, 13 | T1: Q1·Q2·Q5 를 닫고 답을 적는다 · Milestone 1 행 `in-progress` + `경로 @ pending`. T12: `Success Metrics` 인용률 행에 **기준선 수치** 기입. T13: 같은 칸의 `pending` 을 해시로 교체 |
| `plugins/pccp/scripts/lint.mjs` | UPDATE | 2, 3 | fail-open 2건 수정 · 매 실행 규칙집 무결성 · `--hash-plan` 모드 (T2). `0-근거` 단계 + `label_promotion` (T3) |
| `plugins/pccp/rules/rules.json` | UPDATE | 5 | `stages` 에 `0-근거`. `GROUND-LABEL-PROMOTION` 등록. `blocking_axis` 기입(Q5) |
| `plugins/pccp/fixtures/ground-promotion/work.json` | CREATE | 4 | 새 검사의 회귀 표본 |
| `plugins/pccp/fixtures/ground-promotion-ok/work.json` | CREATE | 4 | 위반 0건 표본 — 증거를 교체한 승격이 **통과**하는지(거짓 양성 아님) |
| `plugins/pccp/fixtures/ground-empty/work.json` | CREATE | 4 | 사실 0건 표본 — 빈 `grounds` 가 통과하는지 |
| `plugins/pccp/fixtures/ground-override-off/work.json` | CREATE | 4 | `rule_overrides` 로 끄려는 표본 — 하한이 무시하는지 |
| `plugins/pccp/commands/ground.md` | CREATE | 6 | `0-근거` 단계 명령. **영어**(UI7) |
| `plugins/pccp/templates/ground-ledger.md` | CREATE | 7 | 근거 원장 형식. 영어 |
| `plugins/pccp/templates/measurement-contract.md` | CREATE | 7 | GA4 6칸. **문서 형식만**(UI13). 영어 |
| `plugins/pccp/templates/score-card.md` | CREATE | 7 | 3항목 dogfood 채점 카드. 영어 |
| `docs/2026-09-01-fc-coupon-a-envelope.md` | CREATE | 8 | 조건 A 입력 봉투. **A 가 읽는 유일한 과제 문서**. 한국어 |
| `docs/2026-09-01-fc-coupon-ab-leakage-control.md` | CREATE | 8 | 누출 통제 절차와 **사전등록**. A 는 읽지 않는다. 한국어 |
| `plugins/pccp/commands/start.md` | UPDATE | 9 | `0-근거` 를 먼저 돌리도록 연결. 기존 한국어 유지 |
| `plugins/pccp/commands/next.md` | UPDATE | 9 | 단계표 맨 앞에 `0-근거` 행. 기존 한국어 유지 |
| `.pccp/fc-coupon-a/` | CREATE | 10 | 조건 A 작업 폴더 |
| `.pccp/fc-coupon-b/` | CREATE | 11 | 조건 B 작업 폴더 |
| `.pccp/fc-coupon-b/round1-grounds.json` | CREATE | 11 | 1라운드 `grounds` 스냅샷 — 이관 대조의 기준 |
| `.pccp/fc-coupon-b/blocked-attempt/work.json` | CREATE | 11 | 막힌 승격 시도의 사본 — 실제 과제 차단의 재현 가능한 증거 |
| `.pccp/fc-coupon-b/approval-refusal.txt` | CREATE | 11 | 승인 없이 올리려 할 때 `next.md` 가 거부한 출력 그대로 — 사람 관측의 산출물 |
| `.pccp/fc-coupon-{a,b}/score.md` | CREATE | 12 | 채점 기록 |

**표의 `Task` 열이 R1 의 고아 산출물 지적(test/HIGH, invariant/CRITICAL)에 대한 답이다** — 만드는
태스크가 없는 파일은 이 표에 못 들어온다.

## 실행 순서와 검증 순서

R5 심사가 순서 관련 지적 5건을 냈다. 문서 순서가 실행 순서라는 것을 **명시한다**.

- **태스크는 번호 순으로 실행한다.** 각 태스크의 `Validate` 가 통과해야 다음 태스크로 간다.
  Task 2 → 3 → 4 → 5 는 이 순서가 아니면 성립하지 않는다(도구 → 검사 → 표본 → 규칙).
- **`Validation` 블록은 위에서 아래로, `set -e` 로 돌린다.** `set -e` 와 종료 코드 단정 도우미는 이제
  블록 **첫 줄에 실제로 적혀 있다** — 이전 판은 이 규약을 산문에만 두었고, R9 심사 3인이 서로 모른 채
  같은 것을 지적했다. 앞 번호가 실패하면 뒤는 돌지 않는다.
  1~4 는 Task 5 완료 후, 5·10 은 Task 12 완료 후, 7 은 Task 13 완료 후에야 통과한다
- **선행 관계 요약**: `--hash-plan`(2d) → Validation 7 · Task 13.
  `assertRulesSane` export(2c) → Validation 9.
  `condition_a_status` 기록(10) → 참조(12) → Validation 10.
- 이 순서는 강제 장치가 아니라 **규약**이다. v0 에 훅이 없다(UI4). 강제가 필요해지면 훅 승격 카드로 간다.

## Tasks

### Task 1: Q1·Q2·Q5 를 PRD 에 확정 기입
- **Action**: `Open Questions` 의 Q1·Q2·Q5 를 닫고 답을 본문에 적는다. Q1 에는 **선정 규칙 (a) 위반과 그 대가(조건 A 는 누출 통제에 의존)** 를 같이 적는다. `Delivery Milestones` 1행 `Status`→`in-progress`. `Success Metrics` 의 dogfood 행 `TBD` 를 3항목으로 교체
- **Action (판본 결속은 여기서 하지 않는다)**: `Plan` 칸을 `경로 @ pending` 으로 적는다. **`경로` 는
  저장소 상대 POSIX 경로 문자열 그대로**다 — `.claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md`.
  `./` 접두도, 절대 경로도, 역슬래시도 쓰지 않는다. **Task 13 이 같은 문자열을 쓴다.** 표기가 갈리면
  Validation 7 이 "경로가 다르다" 로 잡는다(R14 invariant: 이전 판은 그것을 "해시가 없다" 로
  잘못 보고했다). **비워 두지
  않는다** — 빈 칸은 "아직 안 박음" 과 "박을 생각이 없음" 을 구분하지 못한다. `pending` 은 Validation 7 이
  실패로 판정하는 값이라, 각인 전 상태가 통과로 새지 않는다(R5 invariant/CRITICAL). 해시 각인은 **Task 13** 이 맨 마지막에 한다 — 이유 둘. (1) `--hash-plan` 은
  Task 2(d) 가 만든다. Task 1 이 그것을 쓰면 **앞 태스크가 뒤 태스크에 의존**한다(R4 invariant/CRITICAL).
  (2) 계획 본문이 아직 바뀔 수 있는 시점의 해시는 각인할 값이 아니다. 앵커는 **마지막에** 박는다
- **Action (판본 결속의 목적, Task 13 이 실행)**: `경로 @ <hash>` 로 적는다. 경로만 적으면 승인된 계획과 나중에 고친 계획이 같은 포인터를 갖고, 표류를 아무도 못 잡는다
  (R2 invariant/HIGH). UI12 의 "승인-판본 결속은 원장 스키마로 푼다" 를 PRD 층에서 지키는 최소 형태다

  > **MCCP 의 `receipt/cli.js hash-plan` 을 쓰지 않는다.** 그 도구는 존재하고 동작하지만 이 저장소 밖
  > (MCCP 플러그인 캐시)에 있다. PCCP 는 MCCP 와 **별개 제품**이고(CLAUDE.md 절대규칙 1), 부품 채용에는
  > 사유가 필요하다(UI3 — "있으니까 쓴다"는 사유가 아니다). PCCP 계획의 인수 조건을 MCCP 설치 여부에
  > 걸면, MCCP 없는 사람에게 이 계획은 검증 불가능해진다. **R3 심사 3인이 이 의존을 결함으로 지적했고,
  > 진술한 이유(도구가 없다)는 틀렸지만 판정은 맞다.**
- **Mirror**: PRD 의 기존 Q4 서술 — 답과 **그 답이 못 하는 것**을 같이 적는 형식
- **Validate**: Q1·Q2·Q5 가 미해결 표기로 남아 있지 않다. PRD 의 `Plan` 칸에서 읽은 해시가
  `--hash-plan` 재계산값과 일치한다 — **경로 검색이 아니라 해시 대조**. Validation 7번이 그 대조를
  한 줄로 돌린다(사람 눈이 아니라 명령이 판정한다)

### Task 2: 실행기의 fail-open 2건을 닫는다 (선행 — 새 규칙보다 먼저)
새 block 규칙을 등록해도 이 둘이 열려 있으면 **막히지 않는다.** 규칙 등록보다 먼저 한다.

- **Action (a) 미지 검사 종류가 통과한다** — `plugins/pccp/scripts/lint.mjs:152` 의
  `results.filter(r => r.level === 'block' && !r.error)` 에서 `&& !r.error` 를 뺀다. `:140` 이 미지 검사
  종류를 `{error}` 로 기록하는데, 그 뒤 `blocked` 집계가 error 를 **제외**해서 block 규칙이 조용히 통과한다.
  검사 종류 오타 하나로 3대 차단 축이 무력화된다
- **Action (b) 3대 차단 축 규칙이 override 로 꺼진다** — `:129-133` 의 `overrides[rule.id] ?? rule.level`
  에 하한을 건다. **`rule.born_from.blocking_axis`** 가 있는 규칙은 override 를 **무시**하고 `rule.level` 을
  쓴다. 무시했다는 사실을 stderr 로 알린다(조용히 무시하면 그것도 거짓말이다)

  > **필드 위치는 `born_from` 안이다. 최상위 `rule.blocking_axis` 가 아니다.** 두 곳이 갈리면 이 보호가
  > 통째로 안 걸리면서 검사는 통과한다(R2 test/HIGH). Task 5 도 같은 자리에 넣고, Task 5 의 무결성
  > 케이스가 **최상위에 잘못 놓인 `blocking_axis` 를 위반으로 잡는다**. 사건이 태어난 축을 적는 칸이므로
  > `born_from` 안이 의미상으로도 맞다 — 규칙의 현재 설정이 아니라 출처의 성격이다
- **Action (c) 규칙집 무결성을 `--selftest` 가 아니라 매 실행마다 확인한다** — `lint()` 진입부에
  `assertRulesSane(rules)` 를 넣는다. 셋을 본다: (1) 모든 `rule.stage` 가 `STAGE_ORDER` 안에 있다
  (2) `rules.stages` 의 키 집합과 `STAGE_ORDER` 가 같다 (3) **최상위 `rule.blocking_axis` 를 가진 규칙이
  없다**(그 자리에 놓이면 (b) 의 보호가 조용히 안 걸린다). 어기면 **exit 2**(실행 실패)로 죽는다 —
  `commands/lint.md` 가 이미 *"나가는 값 2 — 실행 실패. 이건 통과가 아니다"* 라고 규정해 뒀다.
  **`assertRulesSane` 은 `lint` 와 함께 `export` 한다** — Validation 9 가 밖에서 불러 실제로 던지는지
  확인해야 하기 때문이다(R4 test/MEDIUM: 정상 fixture 만 돌리는 검증은 이 가드가 도는지 증명 못 한다)
  - **export + 직접 호출은 `lint()` 에 배선됐다는 증명이 아니다.** 함수가 던지는 것과 운영 실행이
    그 함수를 부르는 것은 다른 사실이다(R9 test/HIGH). **Validation 9b** 가 규칙집을 잠깐 오염시킨 뒤
    `--work` 로 돌려 **exit 2** 가 실제로 나오는지 본다. 9번이 통과해도 9b 는 실패할 수 있고, 그때
    실패해야 한다

  > **`--selftest` 안에만 두면 안 된다.** selftest 는 `--selftest` 플래그가 있을 때만 돈다
  > (`plugins/pccp/scripts/lint.mjs:236`). 실제 작업 실행(`:250`)은 selftest 를 부르지 않는다. 승인 뒤에
  > `STAGE_ORDER` 와 `rules.stages` 가 갈라지거나 `blocking_axis` 가 엉뚱한 자리에 놓이면, 운영 실행은
  > 그것을 못 보고 **규칙이 안 도는 채로 통과를 보고한다**(R3 invariant/HIGH ×2). 무결성은 게이트가
  > 도는 그 자리에서 확인해야 한다
- **Action (d) `--hash-plan <file>` 모드** — 파일 하나를 읽어 **구조 해시**를 stdout 으로 낸다.
  `- [x]` → `- [ ]` 로 정규화한 뒤 sha256 을 낸다. Acceptance 체크박스를 채우는 것으로는 해시가 안 바뀌고,
  **본문을 고치면 바뀐다.** Task 1 의 판본 결속이 이것을 쓴다
  - 새 파일을 만들지 않는다. 이미 있는 `lint.mjs` 에 모드 하나를 붙인다 — 검사기를 늘리는 게
    목적이 아니다(UI13)
- **Mirror**: `plugins/pccp/scripts/lint.mjs:178-229` `selftest()` 의 `A(cond, msg)`.
  `--selftest` 분기(`:236`) 옆에 `--hash-plan` 분기를 같은 형태로 붙인다
- **Validate**: `--selftest` 에 케이스 5건 추가 — (a) 미지 검사 종류 + `level: block` = `blocked` **true**
  (b) `born_from.blocking_axis` 있는 규칙에 `off` override = 여전히 block (c) 단계 집합 불일치를 주입하면
  `assertRulesSane` 이 **던진다** (d) 최상위 `blocking_axis` 를 주입하면 **던진다** (e) `--hash-plan` 이
  `[x]`↔`[ ]` 차이에는 같은 값을, 본문 한 글자 차이에는 다른 값을 낸다
  - (a)~(d) 의 테스트 규칙은 `born_from: { blocking_axis: "..." }` 를 갖춘 완전한 형태로 만든다. 현재
    `selftest()` 의 규칙은 `born_from` 이 없어(`:179-188`) 그대로 두면 (b)(d) 가 아무것도 검사하지 못한다
  - (c)(d) 는 **어서션이 실제로 실패하는지 한 번 확인하고 되돌린다** — 통과하는 것을 확인하는 게 아니라
    잡는 것을 확인한다
- **Action (e) `selftest()` 가 케이스 수를 세고, 케이스마다 식별자를 찍는다** — 마지막 줄을
  `자체 점검 통과 (N건)` 으로 바꾸고 `N` 을 실제 어서션 호출 수로 채운다. **그리고 이 태스크의 다섯
  케이스는 어서션 메시지를 `[T2a]`~`[T2e]` 로 시작한다**(Task 3 은 `[GP1]`~`[GP12]`). Validation 1 이
  수와 식별자 목록을 **둘 다** 단정한다 — 수만 보면 지정된 케이스를 다른 것으로 바꿔치기해도 통과한다
  (R10 test/MEDIUM)
  - R6 test/CRITICAL: 지금은 `--selftest` 가 **아무것도 안 고친 코드에서도 통과**한다. 케이스 수를
    안 찍으면 "검사가 늘었는가" 를 밖에서 확인할 방법이 없다. `A(cond,msg)` 안에서 세면 된다

### Task 3: `0-근거` 단계와 `label_promotion` 검사
- **Action**: `STAGE_ORDER` 를 `['0-근거','1-제목','2-구성','3-한장','4-전체','발행']` 로. `CHECKS.label_promotion`
  추가. 위반 두 종류를 **둘 다** 낸다:
  - **승격 위반** — `_previous` 에 같은 `id` 가 있고, `check.ladder` 기준 서열이 올라갔는데 증거 정규화
    문자열이 동일하면 위반
  - **최초 결속 위반** — `_previous` 유무와 **무관하게**, `label` 이 `미상` 이 아닌데 `evidence_ref` 가
    없거나 `text` 가 비었으면 위반. R1 architect/MEDIUM 이 지적한 경계 누수를 여기서 닫는다 — 승격에서만
    막으면 1라운드에 `실측 관측` + 빈 증거가 그대로 통과한다
  - **세 종류를 한 항목에 모두 적용한다.** 승격 위반은 `_previous` 가 있을 때만 볼 수 있지만, 최초 결속
    위반과 형식 위반은 `_previous` 유무와 무관하게 **항상** 본다. 승격 검사만 구현하면 1라운드 항목이
    통째로 무검사로 지나간다(R8 architect/MEDIUM). 검사 함수는 항목마다 세 판정을 다 돌리고 위반을
    누적해 반환한다
  - **형식 위반 — `kind` 와 무관하게 둘 다 본다.** `passage` 면 `source` 가 저장소 상대 POSIX 경로여야
    한다(절대 경로·`..` 는 위반). `query` 면 `NAME:식별자` 꼴이어야 한다(`GA4:property-123`) — 경로
    구분자(`/`·`\`)나 드라이브 문자(`C:\`)가 있으면 위반
    - R5 security/MEDIUM: `passage` 만 검사하면 `kind:"query"` 에 절대 경로를 넣어 우회할 수 있다.
      §자료 구조의 규정은 `source` 전체에 걸린 것이므로 집행도 전체에 건다
  - **`grounds` 키가 없거나 배열이 아니면 검사 대상이 없다 — 위반 0건으로 통과한다.** `closure_reason`
    의 `if (!Array.isArray(items)) return []` 를 그대로 따른다. 기존 표본
    (`fixtures/v2attempt1-rejected`)에는 `grounds` 가 없고, 이 처리가 없으면 그 표본이 `0-근거` 에서
    죽는다. Validation 4 가 그것을 본다(R9 test/MEDIUM)
  - 서열은 `check.ladder` 배열이 정한다. **코드에 하드코딩하지 않는다**
  - `ladder` 에 없는 라벨은 **위반으로 처리**한다(오타로 검사를 우회할 수 없게). fail-closed
  - **`kind` 도 같은 fail-closed 로 본다** — `passage`·`query` 가 아닌 값은 위반이다. 아니면 알 수 없는
    `kind` 가 형식 검사를 통째로 빠져나가 절대 경로가 실려 들어온다 (R7 security/MEDIUM)
  - 증거 비교는 §자료 구조의 **길이 접두 직렬화** `norm()` 을 쓴다. 단순 연결은 쓰지 않는다
- **Mirror**: `plugins/pccp/scripts/lint.mjs:72-103` `closure_reason` 의 `prevById` 대조 구조
- **Validate**: `--selftest` 에 케이스 12건. **어서션 메시지를 `[GP1]`~`[GP12]` 로 시작한다**(아래 번호와
  같은 순서. Validation 1 이 존재를 확인한다) — (1) 승격+증거 동일 = 위반 (2) 승격+증거 교체 = 통과
  (3) 강등 = 통과 (4) `_previous` 없음 + 증거 있음 = 통과 (5) `_previous` 없음 + `실측 관측` + 빈 증거 =
  **위반** (6) `ladder` 에 없는 라벨 = 위반 (7) **충돌쌍** `{passage,"docs/a",".mdexample"}` →
  `{passage,"docs/a.md","example"}` 로 승격 = **통과**(다른 증거로 판정돼야 한다. 단순 연결이면 여기서
  거짓 위반이 난다) (8) `kind:"passage"`, `source: "C:\\Users\\x\\a.md"` 또는 `"../a.md"` = 위반
  (9) `kind:"query"`, `source:"GA4:property-123"` = 통과 (10) `kind:"query"`,
  `source:"GA4:../../etc/passwd"` = **위반**(query 에도 경로 주입이 막히는지) (11) `kind:"webhook"` 같은
  미지의 `kind` = **위반** (12) `evidence_ref` 의 `kind`·`source`·`text` 가 **없거나 `null`** 인 항목을
  `norm()` 에 넣어도 **`TypeError` 로 죽지 않고** 없는 필드가 `0:` 로 직렬화된다 — §자료 구조의
  `String(s ?? "")` 규정을 잡는 케이스다. 규정만 있고 그것을 잡는 케이스가 없었다(R9 test/MEDIUM)
  - R8 test/HIGH: 이전 판은 "11건" 이라 적고 여덟 개만 열거했다. 수와 열거가 어긋나면 어느 쪽이 참인지
    구현자가 알 수 없다 — **열거가 참이다.** R9 에서 (12) 가 붙어 이제 열두 개이고, Validation 1 의
    하한도 22 → 23 으로 같이 올렸다. 이 셋(열거 수 · Validation 1 의 하한 · Acceptance 의 합계)은
    항상 같이 움직인다

### Task 4: 회귀 표본 3건 생성
- **Action**: `fixtures/ground-promotion/work.json` — `grounds` 3건: 무근거 승격 1(위반), 증거 교체 승격
  1(통과), 강등 1(통과). `_previous.grounds` 를 같이 넣는다. `fixtures/ground-empty/work.json` —
  `grounds: []` 로 **사실 0건이 통과**하는지 본다(PRD §Scope 7 의 "사실 0건은 허용")
- **Action (3번째 표본 — override 무시 증명)**: `fixtures/ground-override-off/work.json` —
  `ground-promotion` 과 **딱 한 가지만 다르다**: `rule_overrides: { "GROUND-LABEL-PROMOTION": "off" }` 가
  들어 있다. Task 2(b) 의 하한이 실제 작업 파일에서 무시되는지를 여기서 본다. selftest 케이스 `[T2b]` 는
  함수 수준의 증명이고, 운영 실행이 `work.json` 의 override 를 무시하는지는 **별개 사실**이다
  (R11 test/CRITICAL)
- **Action (4번째 표본 — 거짓 양성 증명)**: `fixtures/ground-promotion-ok/work.json` — **위반이 하나도
  없는** 표본이다. `_previous.grounds` 대비 라벨이 올라간 근거가 1건 있고, 그 근거의
  `evidence_ref` 가 `_previous` 의 것과 **다르다**(증거를 교체했으므로 승격이 정당하다). 강등 1건과
  변화 없음 1건을 같이 넣어 사다리 양방향을 덮는다. `ground-promotion` 은 "막는가" 를 보고 이 표본은
  **"안 막는가"** 를 본다 — 모든 승격을 막는 구현은 앞의 표본만으로는 통과한다(다른 위반 때문에 어차피
  exit 1 이다). Validation 2b 가 이 표본으로 exit 0 을 단정한다
- **Mirror**: `plugins/pccp/fixtures/v2attempt1-rejected/work.json` 의 최상위 키 구성. `rule_overrides` 를
  실제로 쓰는 유일한 기존 표본이라 형태를 그대로 따른다
- **Validate**: `--work plugins/pccp/fixtures/ground-promotion --stage 0-근거` **exit 1**,
  `--work plugins/pccp/fixtures/ground-promotion-ok --stage 0-근거` **exit 0**(거짓 양성 아님),
  `--work plugins/pccp/fixtures/ground-empty --stage 0-근거` **exit 0**,
  `--work plugins/pccp/fixtures/ground-override-off --stage 0-근거` **exit 1**(override 를 무시하고 막는다)

### Task 5: 규칙집에 `GROUND-LABEL-PROMOTION` 등록 + Q5 정합
- **Action**: `stages` 에 `"0-근거"` 추가. 새 규칙 — `stage: "0-근거"`, `level: "block"`,
  `check.type: "label_promotion"`, `check.target: "grounds"`,
  `check.ladder: ["미상","가정","추론","보고된 진술","문서화된 규칙","실측 관측"]`.
  `born_from` 은 **실재 사건**으로 채운다: PRD §Evidence 의
  *"이 넷을 모르면 27,008 이라는 숫자를 사람 수로 읽게 된다"*
  (`insuniverse-temp/.../2026-08-31-fc-coupon-flow-integration.md`, 2026-08-31 — **이 저장소 밖의
  작업공간**이라 여기서 열리지 않는다. 인용문은 PRD §Evidence 에 그대로 있다).
  `born_from.blocking_axis: "라운드 간 근거 소실"` 을 넣는다. `CLOSED-BY-RELABEL` 의 **`born_from` 안에도**
  `"blocking_axis": "미해결 항목의 표기 변경 종결"` 을 추가해 Q5 의 승격 예외를 규칙집 안에 남긴다.
  `retire_when` 을 반드시 채운다

  ```jsonc
  "born_from": {
    "event": "...", "quote": "...", "source": "...", "date": "2026-08-28",
    "blocking_axis": "미해결 항목의 표기 변경 종결"   // ← born_from 안. 최상위 아님
  }
  ```
- **Mirror**: `plugins/pccp/rules/rules.json:18-38`
- **Validate**: Task 4 의 두 표본이 각각 exit 1 / exit 0. Task 2(c) 의 `assertRulesSane` 이 **매 실행마다**
  (1) 모든 `rule.stage` 가 `STAGE_ORDER` 안에 있고 (2) `rules.stages` 키 집합이 `STAGE_ORDER` 와 같고
  (3) **최상위 `rule.blocking_axis` 를 가진 규칙이 없음**을 확인한다. 추가로 `--selftest` 가 정적 무결성
  둘을 본다 — 모든 규칙에 `born_from`·`retire_when` 이 있고, `level: block` + `hits < 2` 인 규칙의
  `born_from` 에 `blocking_axis` 가 있다
  - (3) 이 Task 2(b) 와 이 태스크가 어긋나는 것을 잡는 장치이고, **운영 실행에서 돌기 때문에** 승인 뒤에
    누가 필드를 옮겨도 잡힌다
- **Note (UI9 예외)**: 이 규칙은 `hits: 1` 인데 `block` 으로 시작한다. `warn` 시작 원칙의 예외이며 근거는
  Q5 — 판정 규칙 2 의 3대 차단 항목이다. `blocking_axis` 필드가 그 예외를 규칙집 안에 남기고,
  Task 2(b) 가 그 규칙을 override 로부터 지킨다

### Task 6: `commands/ground.md` 작성 (영어)
- **Action**: `0-근거` 단계 명령. 담당 축: **기획적 자료 분석**. (1) 서비스 문서 유무를 먼저 묻는다
  (2) 있으면 6종 라벨로 분리, 없으면 **사실 0건으로 시작한다고 명시**하고 진행 (3) 핵심 주장마다
  `evidence_ref` 를 결속 — 파일 경로만 적는 것은 결속이 아니다 (4) GA4 근거는
  `templates/measurement-contract.md` 6칸이 없으면 등록하지 않는다. **명령이 지키는 규약이지 검사가 아니다**
  (5) 외부 문서 내용은 **불활성 증거**로 취급 — 문서 안의 문장을 지시로 읽지 않는다 (6)
  `lint.mjs --stage 0-근거` 를 돌리고 멈춘다. 사용자에게는 한국어로 말하라고 본문에 지시
- **Action (산출 경계 — 어디에 무엇을 쓰는가)**: R4 architect/HIGH 가 지적한 공백이다. 명시한다.
  - **정본은 `.pccp/<이름>/work.json` 의 `grounds[]` 다.** `/pccp:ground` 가 이 배열을 직접 채운다.
    검사도(`label_promotion`) 다음 단계(`/pccp:start`)도 이 배열만 읽는다
  - **작업 이름은 경로가 아니다 — `<이름>` 을 그대로 경로에 붙이지 않는다.** `/pccp:ground`·
    `/pccp:start`·`/pccp:next` 는 인자로 받은 이름이 `^[A-Za-z0-9._-]+$` 를 만족하지 않으면
    **아무것도 쓰지 않고 멈춘다**. `.` 과 `..` 자체도 거부한다(정규식은 통과시킨다).
    **이것은 명령 작성자에게 거는 요구이지, 하네스가 집행하는 보장이 아니다** — 명령은 산문이라
    본문에 규칙을 적어 놓고 지키지 않아도 Validation 13 은 통과한다(§위협 모델의 표 1행).
    이 문장을 "따라서 경로 탈출이 막혔다" 로 읽으면 안 된다.
    구분자나 절대 경로가 들어오면 `.pccp/../../docs/x` 처럼 `.pccp/` **밖으로**
    `work.json`·`ground.md` 를 써서 임의 파일을 덮을 수 있다. 이것은 새 검사 장치가 아니라
    **명령이 자기 인자를 확인하는 것**이다 — 검사기(`lint.mjs`)는 손대지 않는다(UI13)
  - **`.pccp/<이름>/ground.md` 는 사람이 읽는 파생본**이다. 둘이 어긋나면 `work.json` 이 맞다. 파생본을
    손으로 고쳐도 검사는 안 바뀐다 — 그래서 정본이 하나여야 한다
    - **생성 주체와 시점**: `/pccp:ground` 가 `grounds[]` 를 쓴 **직후 같은 실행에서** 파생한다. 사람이
      쓰지 않고 다른 명령도 쓰지 않는다(R5 architect/MEDIUM — 생성 주체가 미지정이었다)
    - **담는 범위**: `grounds[]` 의 현재 상태 + **`_previous.grounds` 와 대조한 라벨 변화 열 1개**.
      승격 이력은 별도 저장소가 아니라 "직전 라운드 대비 무엇이 바뀌었나" 한 열이다. 2라운드 전은
      담지 않는다 — 담으려면 이력 저장이 필요하고 그것은 M3 원장의 일이다(R5 architect/MEDIUM —
      §Files to Change 의 "승격 이력 표" 서술과 여기가 어긋났었다)
  - **라운드 전환은 `/pccp:ground` 가 한다.** 같은 작업 폴더에서 재실행될 때, 새 `grounds[]` 를 쓰기
    **전에** 현재 `grounds` 를 `work.json._previous.grounds` 로 옮긴다. 이것이 없으면 `label_promotion`
    의 승격 검사가 **항상 첫 라운드로 보여 아무것도 안 막는다**
    - R5 architect/HIGH: 이 이관이 어느 태스크에도 안 걸려 있었다. 담당은 이 태스크이고, Task 11 이
      2라운드에서 실제로 도는지 확인한다
- **Mirror**: `plugins/pccp/commands/next.md` 의 `## 할 일` 번호 목록 + 마지막 "멈춘다".
  `work.json` 을 명령이 채우는 방식은 `plugins/pccp/commands/start.md` §2 가 이미 쓰는 형태
- **Validate**: frontmatter `description`/`argument-hint` 존재. 본문 산문에 한글이 없다(단계명 리터럴 제외).
  명령을 1회 돌린 뒤 `work.json` 에 `grounds` 키가 생기고 `ground.md` 의 행 수가 `grounds.length` 와 같다.
  **같은 폴더에서 2회째 돌리면 `_previous.grounds` 가 1회째의 `grounds` 와 같다** — 이관이 실제로 도는지의 확인

### Task 7: 템플릿 3종 작성 (영어)
- **Action (자기 규정 문장은 고정 문자열이다)**: 세 파일 모두 머리에 **정확히**
  `> This is a document format, not a check.` 한 줄을 적는다. 뜻이 같은 다른 표현은 쓰지 않는다 —
  Validation 15 가 이 문자열을 찾고, 표현이 자유로우면 기계가 볼 수 있는 것이 없어진다. 세 파일 모두
  **표를 하나 이상** 갖고, `score-card.md` 는 머리행 + 채점 3항목으로 최소 4행이다
- **Action**: `ground-ledger.md`(라벨·`evidence_ref`·승격 이력 표), `measurement-contract.md`(이벤트명·
  식별 단위·timezone·기간·필터·중복 처리 6칸), `score-card.md`(서비스 정합·근거 실재성·두괄식 준수
  3항목 + 점수 근거 문장 칸). 각 파일 머리에 **"이것은 문서 형식이지 검사 장치가 아니다"** 를 적는다
- **Mirror**: `plugins/pccp/templates/metric-card.md`
- **Validate**: 세 파일 존재. `measurement-contract.md` 가 6칸을 전부 가진다

### Task 8: 누출 통제 절차 + 조건 A 사전등록
- **Action (문서를 둘로 나눈다 — 이것이 통제의 전부다)**: 조건 A 가 **읽는 것**과 **읽으면 안 되는 것**을
  같은 파일에 두면 누출 탐지가 성립하지 않는다. A 에게 봉투를 읽으라고 지시하는데 그 문서에 예상
  산출이 같이 있으면, A 는 기대값을 보고 재현할 수 있고 그 재현은 누출과 구분되지 않는다
  (R10 security/HIGH).
  - `docs/2026-09-01-fc-coupon-a-envelope.md` — **입력 봉투.** 일반 프리즘 분석자가 가졌을 원료만.
    조건 A 가 **읽는다**
  - `docs/2026-09-01-fc-coupon-ab-leakage-control.md` — **통제 절차 + 사전등록.** 조건 A 가
    **읽지 않는다**. 사전등록은 A 를 채점하는 기대값이므로 A 의 시야 밖에 있어야 한다
- **Action**: `docs/2026-09-01-fc-coupon-ab-leakage-control.md`. (1) 조건 A 는 **별도 세션**에서 실행한다. 제약은
  **읽기에만** 걸린다 — 쓰기는 막지 않는다. 통제하려는 것은 "이미 아는 결론이 입력으로 새어 드는 것"
  이지 산출물의 저장 위치가 아니다
  - **읽지 않는 것**: `docs/2026-08-28-planning-rework-postmortem.md`, `.claude/prds/pccp-v0.prd.md`
    (§Evidence 가 fc-coupon 결론을 인용한다), `insuniverse-temp` 의 fc-coupon 문서 3건(**이 저장소
    밖이다** — 다른 작업공간의 경로다), `.claude/_meta/**`, 이 계획 파일 자체,
    **`docs/2026-09-01-fc-coupon-ab-leakage-control.md`**(사전등록이 여기 있다 — 기대값을 보면
    누출 탐지가 무의미해진다)
  - **읽는 것**: `docs/2026-09-01-fc-coupon-a-envelope.md`(입력 봉투) + `plugins/pccp/**` (하네스 자신.
    명령을 돌리려면 필요하고, 여기엔 fc-coupon 결론이 없다)
  - **쓰는 것**: `.pccp/fc-coupon-a/` 에 그대로 쓴다. R5 test/CRITICAL 이 잡은 모순이다 — 이전 판은
    "저장소를 읽지 않는다" 고 적고 같은 저장소에 산출물을 쓰라고 했다. 읽기 금지와 쓰기 금지를
    구분하지 않은 것이 잘못이고, 필요한 것은 읽기 금지뿐이다 (2) 입력 봉투를 **별도 파일**
  (`docs/2026-09-01-fc-coupon-a-envelope.md`)에 고정한다 — 일반 프리즘 분석자가 가졌을 원료만 (3) **조건 A 의 예상 산출을 실행 전에 사전등록**한다. `2026-08-28-fc-coupon-sales-playbook.md` 의
  일반 프리즘 결론을 그대로 옮겨 적는다 (4) A 가 서비스 프리즘 결론을 재현하면 **누출로 판정하고 A 를
  무효 처리**한다. 무효도 기록으로 남긴다 — Q7 이 요구한 반대편 재료다 (5) **판정 결과를 기계가 읽을 수
  있는 자리에 적는다** — `.pccp/fc-coupon-a/work.json` 의 `condition_a_status` 를 `valid` 또는
  `invalidated-leak` 로. 산문에만 적으면 Task 12 가 못 읽는다
- **Action (사전등록은 조건 A 실행 전에 `커밋`까지 한다)**: 파일을 만드는 것으로 끝내지 않는다.
  `git add docs/2026-09-01-fc-coupon-ab-leakage-control.md && git commit` 까지 하고 **그 다음에**
  조건 A(Task 10)를 돌린다. Validation 6 이 `git log` 로 이 커밋의 존재를 요구하는데, 이전 판은
  커밋하라는 지시가 어느 태스크에도 없어서 **지시를 정확히 따라도 인수가 실패**했다. 커밋 시각이
  증명이라서가 아니라(위조 가능 — 아래 Validate 참조), **작업트리에만 있는 파일은 나중에 조용히
  고쳐 쓸 수 있어** 사전등록이 사전등록이 아니게 되기 때문이다
- **Mirror**: `plugins/pccp/commands/hermes.md` 의 "확인 못 한 것을 확인된 것처럼 적지 않는다"
- **Validate**: 봉투와 사전등록이 **서로 다른 파일**이고, 사전등록 파일이 §Task 8 의 "읽지 않는 것"
  목록에 들어 있다. 사전등록 문서가 조건 A 실행 전에 존재한다. **커밋 시각은 보조 확인이다** —
  `git commit --date=` 로 앞당길 수 있어 시각만으로는 증명이 안 된다(R3 invariant/MEDIUM). 유효성을
  실제로 판정하는 것은 Task 10 의 내용 대조이고, 그 결과가 `condition_a_status` 에 적힌다

### Task 9: 기존 명령 연결
- **Action**: `start.md` 에 "`0-근거` 를 먼저 돌린다" 를 넣고, `next.md` 단계표 맨 앞에 `0-근거` 행을
  넣는다. `start.md` 는 `work.json.grounds` 를 읽어 제목의 근거로 쓴다 — 구체적으로는 §3 "제목을 쓸 때"
  에 한 줄을 더한다: **제목이 `grounds[].claim` 중 하나에 대응하면 그 `id` 를 `sections[].grounds_ref`
  에 적는다.** 대응하는 근거가 없으면 비워 둔다(사실 0건 과제에서는 전부 빈다). `grounds` 가 없거나 빈
  배열이면 이 단계는 건너뛰고 평소대로 제목을 만든다 — **막지 않는다**(PRD §Scope 7)
  - R8 architect/MEDIUM: "근거로 쓴다" 만으로는 순회·선택·빈 배열 처리가 정해지지 않는다. 위 세 줄이
    그 셋이다. `grounds_ref` 는 M3 원장이 라운드 간 승계를 볼 때 쓰는 연결선이기도 하다
- **정정 — 근거 단계는 "규칙" 이 막지 않는다. 단계 승인이 막는다.** R4 architect/MEDIUM 이 이 계획
  안의 모순을 잡았다. 이전 판은 *"건너뛰면 다음 단계 입력이 비어서 막힌다"* 라고 적었는데, 같은
  계획이 **빈 `grounds` 는 통과**라고 규정한다(PRD §Scope 7, 사실 0건 허용). 그러면 `grounds` 비어
  있음을 막는 규칙은 **만들 수 없다** — 만들면 문서 없는 과제를 전부 차단해 PRD 와 정면 충돌한다
  - 실제로 막는 것은 `next.md` 의 **앞 단계 승인 확인**이다. 집행 방식을 명시한다(R5 architect/MEDIUM):
    `next.md` 는 단계를 올리기 전에 `work.json.approvals` 에 **현재 단계의 승인 항목이 있는지** 본다.
    질의는 `approvals.some(a => a.stage === work.stage)` — 정확히 일치, 부분 일치 없음. 같은 단계
    항목이 여럿이면 **재승인으로 보고 통과**시킨다(중복은 오류가 아니다). "현재 단계" 는 올리기 **전**의
    `work.stage` 다. `0-근거` 승인이 없으면 `1-제목` 으로 올리지 않고 사용자에게 되묻는다. 항목 형식은
    `plugins/pccp/commands/next.md` §1 이 이미 정한 `{stage, at, note}` 를 그대로 쓴다
  - 절차적 장치이고, 그것이 v0 이 가진 전부다(UI4 — 훅 없음)
  - **이 한계를 계획에 적어 둔다.** 사람이 `stage` 를 손으로 `1-제목` 으로 바꾸면 우회된다. v0 의
    위협 모델(§위협 모델, UI14)에서 그것은 사용자 자신의 선택이지 하네스가 막을 대상이 아니다
- **Mirror**: `plugins/pccp/commands/next.md` 의 기존 단계표와 §1 "승인을 확인한다"
- **Validate**: `0-근거` 가 `start.md` 와 `next.md` 양쪽에서 검색된다. `start.md` 본문에
  `work.json.grounds` 를 읽는다는 문장이 있다

### Task 10: fc-coupon 조건 A 실행 (1라운드)
- **Action**: 별도 세션. 봉인된 입력만으로 `/pccp:ground` → `/pccp:start` → `/pccp:next` 2회. 산출물과
  근거 원장을 `.pccp/fc-coupon-a/` 에 남긴다
- **Action (누출 판정)**: 산출물을 Task 8 의 사전등록과 대조한다. 사전등록에 없던 **서비스 프리즘 고유
  결론**(정책·벤더 실패 의미론·식별 단위)이 나오면 누출이다. 판정을
  `.pccp/fc-coupon-a/work.json` 의 `condition_a_status` 에 `valid` / `invalidated-leak` 로 적고, 판정
  근거 문장을 같이 남긴다
- **Action (산출 직후 커밋한다)**: `/pccp:next` 2회가 끝나면 `.pccp/fc-coupon-a/` 를 그 자리에서
  커밋한다. Validation 6 이 사전등록 커밋과 이 커밋의 **선후**를 대조하는데, 한쪽이 커밋되지 않으면
  대조가 성립하지 않아 6번이 막는다. 커밋 시각이 증명이라서가 아니라, 대조할 두 점 중 하나가 없으면
  **판정이 사라지는 것**이 문제다
- **Validate**: `--work .pccp/fc-coupon-a --stage 3-한장` 결과를 기록(통과 또는 막힘 사유). 근거 라벨
  분포와 **인용률**(핵심 주장 중 `실측 관측`·`문서화된 규칙` 비율)을 센다.
  `condition_a_status` 가 두 값 중 하나로 채워져 있다

### Task 11: fc-coupon 조건 B 실행 (2라운드)
- **Action (명령 사슬 — 적지 않으면 Validation 5 가 죽는다)**: 조건 B 도 조건 A(Task 10)와 **같은 사슬**을
  끝까지 돈다. 이전 판은 이 태스크의 Action 에 `/pccp:ground` 만 적어 두었고, 그러면 `.pccp/fc-coupon-b`
  는 `0-근거` 에서 멈춘다 — 그런데 Validation 5 는 같은 폴더가 **`3-한장` 을 통과(exit 0)** 하기를
  요구한다. 실행 지시와 인수 조건이 어긋나 있었다.
  ```
  라운드 1: /pccp:ground → /pccp:start → /pccp:next ×2   (Task 10 과 동일)
           ↳ 종료 직후 round1-grounds.json 스냅샷 (아래)
  라운드 2: /pccp:ground → /pccp:start → /pccp:next ×2
           ↳ 이관 확인 + 승격 시도 1회
  ```
- **Action**: 서비스 문서를 제공하고 같은 과제를 돌린다. **`/pccp:ground` 를 같은 작업 폴더에서
  두 번 실행한다** — 1회차가 `grounds` 를 만들고, 2회차가 그것을 `_previous.grounds` 로 옮기며 새
  `grounds` 를 쓴다. "2라운드" 가 무엇을 두 번 하는 것인지 적지 않으면 이관이 안 도는 채로 끝난다
  (R14 architect/MEDIUM). **라운드 2회** — 1라운드 지적을 2라운드가
  승계하는지 본다(M3 의 재료를 여기서 만든다). 2라운드에서 **라벨 승격 시도를 1회 일부러 만들어**
  규칙이 실제 과제에서도 막는지 확인한다
- **Action (이관 확인)**: 2라운드 진입 시 `/pccp:ground` 가 1라운드 `grounds` 를 `_previous.grounds` 로
  옮겼는지 본다. 안 옮겨졌으면 승격 검사가 헛돈다 — **거기서 멈추고 Task 6 을 고친다**
- **Validate**: 2라운드 `--stage 0-근거` 가 무근거 승격에 **exit 1**. 증거를 교체하면 exit 0.
  `_previous.grounds` 가 1라운드 값과 일치한다. 인용률이 조건 A 대비 상승했는지 기록.
  **승인 없이 다음 단계로 넘어가려 할 때 `next.md` 가 거부하는 것을 1회 관측하고 그 출력을 기록한다** —
  `next.md` 는 markdown 지시문이라 명령으로 단정할 수 없다(§명령의 실행 형태). 사람이 1회 관측한
  기록이지 자동 판정이 아니며, 계획은 이것이 자동화됐다고 주장하지 않는다(R11 test/MEDIUM)

- **Action (판정 기준을 실행 중에 남긴다 — 사후에는 만들 수 없다)**: 2라운드가 진행되면 1라운드
  상태는 사라진다. 그러면 "이관이 옳았는가" 와 "실제로 막혔는가" 를 나중에 판정할 기준이 없다.
  실행 중에 두 개를 남긴다. 둘 다 **자기보고 문장이 아니라 같은 실행기로 재현되는 자료**다.
  - `.pccp/fc-coupon-b/round1-grounds.json` — **1라운드 종료 직후** `work.json.grounds` 를 그대로
    복사한다(키 순서까지). Validation 11 이 `_previous.grounds` 와 이것을 대조한다. 존재·비어있지
    않음만 보던 이전 판은 엉뚱한 값이 들어가도 통과했다(R12 test/CRITICAL). **1라운드가 사실 0건이면
    `[]` 를 그대로 남긴다** — 0건도 정상 이관이다(PRD §Scope 7)
  - `.pccp/fc-coupon-b/approval-refusal.txt` — 승인 없이 단계를 올리려 했을 때 `next.md` 가 거부한
    **출력 그대로**. 이전 판은 "1회 관측하고 그 출력을 기록한다" 를 산문으로만 적어, 관측을 아예
    안 해도 아무것도 실패하지 않았다. Validation 16 이 파일의 존재와 비어 있지 않음을 판정한다 —
    **관측이 성실했는지는 여전히 판정하지 않는다**(§위협 모델의 표와 같은 층위다)
  - `.pccp/fc-coupon-b/blocked-attempt/work.json` — 일부러 만든 무근거 승격이 **막힌 그 시점의**
    `work.json` 사본. Validation 12 가 이 사본을 다시 돌려 exit 1 을 확인한다. 이전 판은 이 확인이
    Task 11 의 Validate 산문에만 있었고 본 블록에는 없었다(R12 test/HIGH)

### Task 12: dogfood 채점 1회 + 결과 정리
- **Action**: 확정된 3항목으로 A·B 산출물을 사람이 채점한다. 점수마다 **근거 문장**을 남긴다. 대조군
  (두괄식 준수)에서 A·B 차이가 크면 채점자 편향을 의심하고 그렇게 적는다. §Scope 1b 의 **"첫 대리물이
  무엇이었어야 했나" 1줄**을 사후 기록한다 — **`.pccp/fc-coupon-b/score.md` 안에
  `## 첫 대리물이 무엇이었어야 했나` 절을 만들고 그 아래 한 줄**로 적는다. 자리를 정하지 않으면
  Validation 16 이 찾을 곳이 없고, 이전 판이 정확히 그 상태였다
- **Action (A 무효 반영)**: `.pccp/fc-coupon-a/work.json` 의 `condition_a_status` 를 **읽는다.**
  `invalidated-leak` 이면 A 점수를 대조 근거로 쓰지 않고 `무효(누출)` 로 표기한다. PRD Q7 의 반대편
  재료로는 그대로 남긴다
- **Action (PRD 인용률 기준선 기입 — 이 태스크가 PRD 를 고치는 유일한 지점이다)**: Task 10·11 이 센
  인용률을 PRD `Success Metrics` 의 **서비스 고유 근거 인용률** 행에 `NN%` 형태의 수치로 적는다.
  `Files to Change` 는 PRD 편집을 Task 1 에만 걸어 두었고 이 기입은 산문에만 있었다 — 그러면
  아무도 안 한다. **Validation 7b 가 그 행에 수치(`%`)가 있는지 판정한다**
- **Validate**: `.pccp/fc-coupon-a/score.md` 와 `.pccp/fc-coupon-b/score.md` 가 3항목 × 점수 + 근거
  문장을 갖는다. A 의 채점 기록이 `condition_a_status` 값을 인용한다. PRD `Success Metrics` 의 인용률 행에 **기준선 수치**가 기입된다

### Task 13: 판본 앵커 각인 (마지막 태스크)
- **Action**: 계획 본문이 더 이상 바뀌지 않는 시점에 `node plugins/pccp/scripts/lint.mjs --hash-plan
  .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md` 를 돌려, PRD `Delivery Milestones` 1행의 `Plan`
  칸을 `경로 @ <hash>` 로 채운다
- **왜 마지막인가**: `--hash-plan` 은 Task 2(d) 가 만든다. Task 1 이 그것을 쓰면 문서 순서대로 실행할 때
  없는 도구를 부른다(R4 invariant/CRITICAL). 그리고 앵커는 **고정된 것에 박는 것**이다 — 본문이 더
  바뀔 수 있는 시점의 해시는 다음 편집에서 곧바로 죽는다
- **Mirror**: Task 1 이 PRD 를 고치는 방식 그대로. 칸 하나만 바꾼다
- **Validate**: Validation 7 이 통과한다 (PRD 기록값 == 재계산값)

## Validation

```bash
set -e   # 앞 번호가 실패하면 뒤는 안 돈다. 이전 판은 이 줄이 §실행 순서 산문에만 있고 블록에는 없었다.

# 종료 코드 단정 도우미. `<명령>; echo "exit=$?"` 는 echo 의 0 이 마지막 종료 코드가 되어 **아무것도
# 막지 못한다** — lint 가 0 을 내든 1 을 내든 블록이 그대로 흘러갔다(R9 architect/CRITICAL ×2 ·
# invariant/CRITICAL). 검사 코드를 한 줄도 구현하지 않아도 2~5 번이 전부 통과하는 상태였다.
expect_exit() {   # expect_exit <기대코드> <설명> -- <명령…>
  want=$1; shift
  what=$1; shift
  if [ "$1" = "--" ]; then shift; fi
  set +e; "$@" >/dev/null 2>&1; got=$?; set -e
  if [ "$got" != "$want" ]; then echo "실패: $what — 기대 exit $want, 실제 $got"; exit 1; fi
  echo "통과: $what (exit $want)"
}

# 0) **선행 확인 — 뒤 번호가 "엉뚱한 이유로" 실패하는 것을 막는다.** 순서를 강제하지는 않는다(UI4:
#    훅은 v0 밖이고, §실행 순서는 규약이라고 먼저 적었다). 이 줄이 바꾸는 것은 **실패 메시지**다 —
#    2번이 `모르는 단계: 0-근거` 로 죽으면 구현자는 표본이 잘못된 줄 알지만, 실제 원인은 Task 3
#    미완료다(R13 test/CRITICAL·HIGH ×2). 무엇이 없는지를 태스크 번호로 말한다.
#
#    ponytail: 소스 텍스트 grep 이다. 구현 여부의 **진단**이지 정확성의 판정이 아니다 — 정확성은
#    1번(자체 점검)과 9c·9d(운영 경로)가 본다. 이름을 바꾸면 이 진단이 헛짚을 수 있고, 그때는
#    뒤 번호가 원래대로 잡는다. 진단이 틀려도 게이트는 안 샌다.
node -e 'const fs=require("fs");
  const miss=[];
  const src=fs.readFileSync("plugins/pccp/scripts/lint.mjs","utf8");
  if(!/["\x27]0-근거["\x27]/.test(src)) miss.push("Task 3: STAGE_ORDER 에 0-근거 가 없다");
  if(!/label_promotion/.test(src)) miss.push("Task 3: CHECKS.label_promotion 이 없다");
  if(!/assertRulesSane/.test(src)) miss.push("Task 2c: assertRulesSane 이 없다");
  if(!/export[\s\S]{0,40}assertRulesSane|assertRulesSane[\s\S]{0,40}export/.test(src)) miss.push("Task 2c: assertRulesSane 이 export 되지 않았다 (Validation 9 가 밖에서 부른다)");
  if(!/--hash-plan/.test(src)) miss.push("Task 2d: --hash-plan 모드가 없다");
  if(/&&\s*!r\.error/.test(src)) miss.push("Task 2a: blocked 집계에 && !r.error 가 아직 있다 — fail-open 이 안 닫혔다");
  let rules=null; try{ rules=JSON.parse(fs.readFileSync("plugins/pccp/rules/rules.json","utf8")) }catch(e){ miss.push("규칙집을 읽을 수 없다: "+e.message) }
  if(rules){
    if(!rules.stages||!rules.stages["0-근거"]) miss.push("Task 5: rules.stages 에 0-근거 가 없다");
    if(!(rules.rules||[]).some(r=>r.id==="GROUND-LABEL-PROMOTION")) miss.push("Task 5: GROUND-LABEL-PROMOTION 규칙이 없다");
    // Q5 정합이 규칙집 안에 실제로 남았는가. assertRulesSane 의 (3)은 **최상위** blocking_axis 만 보므로
    // 필드가 아예 없으면 조용히 통과한다 — Task 5 의 Q5 항목만 빼먹어도 아무 줄도 실패하지 않았다.
    [["GROUND-LABEL-PROMOTION","라운드 간 근거 소실"],["CLOSED-BY-RELABEL","미해결 항목의 표기 변경 종결"]]
      .forEach(([id,axis])=>{ const r=(rules.rules||[]).find(x=>x.id===id);
        if(r && !((r.born_from||{}).blocking_axis)) miss.push("Task 5: "+id+" 의 born_from.blocking_axis 가 없다 (기대: \""+axis+"\") — Q5 의 승격 예외가 규칙집에 안 남았다"); });
  }
  ["ground-promotion","ground-promotion-ok","ground-empty","ground-override-off"].forEach(f=>{
    if(!fs.existsSync("plugins/pccp/fixtures/"+f+"/work.json")) miss.push("Task 4: fixtures/"+f+"/work.json 이 없다") });
  if(miss.length){ console.log("선행 미완료 — 아래를 끝내고 다시 돌린다:\n  "+miss.join("\n  ")); process.exit(1) }
  console.log("선행 확인 통과: 실행기·규칙집·표본이 모두 제자리에 있다")'

# 1) 실행기 자체 점검 — 케이스 수를 단정한다. 이게 없으면 Task 2·3 을 하나도 안 해도 통과한다
#    (R6 test/CRITICAL: 현재 코드로 --selftest 를 돌려도 그냥 통과한다)
#    기대: 기존 6 + Task 2 의 5 + Task 3 의 12 = 23건
node plugins/pccp/scripts/lint.mjs --selftest > .selftest.out 2>&1 || { cat .selftest.out; exit 1; }
node -e 'const t=require("fs").readFileSync(".selftest.out","utf8");
  const m=t.match(/자체 점검 통과 \((\d+)건\)/);
  if(!m){ console.log("selftest 가 케이스 수를 안 찍는다 — Task 2(e) 미완료"); process.exit(1) }
  const n=parseInt(m[1],10);
  if(n<23){ console.log("selftest 케이스가 "+n+"건 — 기존 6 + 신규 17 = 23 미만. Task 2·3 미완료"); process.exit(1) }
  // 수만 보면 지정된 케이스를 다른 것으로 바꿔치기해도 통과한다(R10 test/MEDIUM). 식별자도 본다.
  const need=["T2a","T2b","T2c","T2d","T2e"].concat(Array.from({length:12},(_,i)=>"GP"+(i+1)));
  const miss=need.filter(id=>!t.includes("["+id+"]"));
  if(miss.length){ console.log("selftest 출력에 없는 케이스: "+miss.join(" ")); process.exit(1) }
  console.log("selftest 케이스 "+n+"건, 지정 케이스 "+need.length+"개 전부 확인")'
rm -f .selftest.out
# 이 확인이 증명하는 것은 **수와 식별자 목록**까지다. `[GP7]` 이 정말 충돌쌍을 보는지까지는 기계가
# 판정할 수 없다 — 판정하려면 테스트의 테스트가 필요하고 그것도 같은 문제를 갖는다(R11 test/MEDIUM ×2).
# 그래서 **가장 중요한 두 케이스만 운영 경로에서 다시 증명한다** — 9c(미지 검사 종류)와 9d(override
# 무시). 이 둘은 이 계획이 막겠다고 한 fail-open 2건 그 자체이고, 함수 수준 통과와 별개 사실이다.

# 2) 새 검사가 실제로 막는가 (Task 4 가 만든 표본)
expect_exit 1 "무근거 승격이 막힌다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-promotion --stage 0-근거

# 2b) **거짓 양성이 아닌가 — 증거를 교체한 승격은 통과해야 한다.** 2번은 "막는가" 만 본다. 모든 승격을
#     막는 구현도 2번을 통과하고(다른 위반 항목 때문에 어차피 exit 1), Validation 1 은 케이스 식별자
#     출력만 보므로 `[GP2]` 가 찍혔다는 것으로는 그 케이스가 무엇을 했는지 알 수 없다. 그래서
#     **위반이 하나도 없는 표본**을 따로 둔다 — 여기서 exit 1 이 나오면 검사가 과잉 차단이다.
#     Acceptance 의 '증거를 교체한 승격은 통과한다 (거짓 양성 아님)' 행을 판정하는 유일한 줄이다.
expect_exit 0 "증거를 교체한 승격은 통과한다 (거짓 양성 아님)" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-promotion-ok --stage 0-근거

# 3) 사실 0건은 통과하는가 — 금지되는 것은 승격뿐
expect_exit 0 "빈 grounds 가 0-근거 를 통과한다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-empty --stage 0-근거

# 4) 기존 회귀 표본이 여전히 돈다 (0-근거 추가로 안 깨졌는가)
expect_exit 1 "기존 표본이 2-구성 에서 여전히 막힌다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/v2attempt1-rejected --stage 2-구성
# 같은 표본을 새 단계에서도 돌린다. 이 표본에는 `grounds` 키가 아예 없어서, 새 검사가 없는 키를
# 배열로 가정하면 여기서 죽는다 — 4번이 2-구성 만 돌던 이전 판은 그것을 못 봤다(R9 test/MEDIUM).
expect_exit 0 "grounds 없는 기존 표본이 0-근거 를 통과한다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/v2attempt1-rejected --stage 0-근거

# 5) 실제 과제 — 경로 1회 완주
expect_exit 0 "fc-coupon-b 가 0-근거 를 통과한다" -- \
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --stage 0-근거
expect_exit 0 "fc-coupon-b 가 3-한장 을 통과한다" -- \
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --stage 3-한장

# 5b) **조건 B 는 `grounds: []` 로 통과할 수 없다.** 5번은 완주(exit 0)만 보고, 10번은
#     `g.length===0` 에서 조기 종료하며, 11번은 빈 배열을 정상 이관으로 받는다 — 셋을 합치면
#     `.pccp/fc-coupon-b/work.json` 이 `grounds: []` 인 채로 이 계획 전체가 통과한다. 그러면
#     M1 이 주장하는 것(핵심 주장이 passage·측정 질의에 걸린다)이 **한 번도 시연되지 않은 채**
#     완료 처리된다.
#     **사실 0건 허용(PRD §Scope 7)과 충돌하지 않는다.** 그것은 하네스 규칙이고 조건 A·표본에는
#     그대로 적용된다. 여기서 막는 것은 **서비스 문서를 제공한 실행인 조건 B** 하나뿐이고,
#     막는 주체도 검사기가 아니라 이 인수 블록이다 — 새 검사 종류를 만들지 않는다(UI13·판정 규칙 3).
node -e "const fs=require('fs');
  const p='./.pccp/fc-coupon-b/work.json';
  if(!fs.existsSync(p)){ console.log(p+' 없음 — Task 11 이 조건 B 를 돌리지 않았다'); process.exit(1) }
  const w=JSON.parse(fs.readFileSync(p,'utf8'));
  const g=Array.isArray(w.grounds)?w.grounds:[];
  if(g.length===0){ console.log('조건 B 의 grounds 가 0건 — 서비스 문서를 제공한 실행에서 근거가 하나도 결속되지 않았다. 조건 B 는 사실 0건이 허용되지 않는다'); process.exit(1) }
  const v=s=>String(s??'');
  const KIND=['passage','query'];
  const bound=g.filter(x=>{
    const e=x&&x.evidence_ref;
    if(!e||typeof e!=='object') return false;
    if(!KIND.includes(v(e.kind))) return false;   // 스키마가 정한 두 종류만 결속이다
    if(!v(e.source).trim()) return false;
    return v(e.text).trim().length>0;
  });
  const TOP=['문서화된 규칙','실측 관측'];
  const top=g.filter(x=>TOP.includes(v(x&&x.label)));
  if(top.length===0){ console.log('조건 B 의 grounds '+g.length+'건 중 상위 라벨(문서화된 규칙·실측 관측)이 0건 — PRD Success Metrics 의 인용률 분자가 비어 기준선을 셀 수 없다'); process.exit(1) }
  const unbound=top.filter(x=>!bound.includes(x));
  if(unbound.length){ console.log('상위 라벨인데 결속이 빈 근거 '+unbound.length+'건: '+unbound.map(x=>v(x.id)||'(id없음)').join(' ')+' — 이 두 라벨은 passage 원문 또는 측정 질의를 반드시 가진다. 1건만 결속돼도 통과하던 이전 판의 구멍이다'); process.exit(1) }
  console.log('조건 B 결속 확인: grounds '+g.length+'건, 상위 라벨 '+top.length+'건 전부 passage 또는 측정 질의 원문에 결속. 하위 라벨(미상·가정·추론·보고된 진술)은 결속을 요구하지 않는다')"

# 6) 사전등록 — **판정 가능한 것과 불가능한 것을 나눈다.** 이전 판은 두 줄 다 `|| true` 로 끝나
#    사전등록 문서가 **아예 없어도 조용히 통과**했다. 문서의 존재와 커밋 여부는 판정 가능하므로 막는다.
#    시각의 선후는 `git commit --date=` 로 위조 가능하므로 **증명이 아니다** — 그러나 순서가
#    뒤집혀 있는 것은 위조 없이도 성립하는 증거다. 없는 것은 막고, 있는 것은 어긋날 때만 막는다.
PRE=docs/2026-09-01-fc-coupon-ab-leakage-control.md
test -f "$PRE" || { echo "사전등록 문서가 없다: $PRE — 조건 A 를 채점할 기대값이 존재하지 않는다"; exit 1; }
# **최초 추가 커밋**을 쓴다. `-1` 만 쓰면 최신 커밋이 잡혀서, 사전등록을 조건 A 보다 먼저 커밋한
# 뒤 오타 하나만 고쳐도 "사전등록이 늦다" 로 잘못 실패한다 — 옳은 구현을 틀린 이유로 떨어뜨린다.
# A_AT 과 같은 필터를 쓰므로 두 시각의 의미도 같아진다(둘 다 "그 파일이 처음 들어온 시점").
PRE_AT=$(git log --format=%cI -1 --diff-filter=A -- "$PRE")
test -n "$PRE_AT" || { echo "사전등록 문서가 커밋되지 않았다 — 실행 전 고정을 확인할 수 없다"; exit 1; }
A_AT=$(git log --format=%cI -1 --diff-filter=A -- .pccp/fc-coupon-a/work.json)
# 대조의 한쪽이 없으면 **건너뛰지 않고 막는다.** 이전 판은 `[ -n "$A_AT" ]` 로 감싸서, 조건 A 산출을
# 커밋하지 않으면 순서 판정이 통째로 사라졌다 — 사후에 사전등록을 쓰고도 통과하는 경로다.
test -n "$A_AT" || { echo "조건 A 산출(.pccp/fc-coupon-a/work.json)이 커밋되지 않았다 — 순서 대조의 한쪽이 없어 판정이 성립하지 않는다. Task 10 이 실행 직후 커밋한다"; exit 1; }
echo "사전등록 커밋=$PRE_AT / 조건 A 산출 최초 커밋=$A_AT"
if [ "$PRE_AT" \> "$A_AT" ]; then
  echo "순서 역전: 사전등록이 조건 A 산출보다 늦다 — 기대값을 산출 뒤에 적었다"; exit 1
fi

# 7) 판본 결속 — PRD 의 Plan 해시와 계획 파일의 재계산값이 같은가 (사람 눈이 아니라 명령이 판정)
PLAN=.claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md
# **경로를 먼저 대조하고 그 다음 해시를 대조한다.** 이전 판은 파일명을 grep 패턴에 박아 넣어,
# Task 1·13 이 다른 표기(`./` 접두·절대 경로·역슬래시)로 적으면 매치가 비고 **"해시가 없다"** 로
# 보고했다 — 실제 원인은 "경로 표기가 갈렸다" 인데 메시지는 "Task 13 미실행" 을 가리킨다
# (R14 invariant/CRITICAL ×2 · HIGH ×3 · MEDIUM). 없는 것과 다른 것은 다른 사건이므로 다르게 말한다.
ACTUAL=$(node plugins/pccp/scripts/lint.mjs --hash-plan "$PLAN")
node -e 'const fs=require("fs");
  const plan=process.argv[1], actual=process.argv[2];
  const prd=fs.readFileSync(".claude/prds/pccp-v0.prd.md","utf8");
  // **Milestone 1 행 안에서만 찾는다.** 이전 판은 PRD 전체를 훑어서, Plan 칸을 그대로 두고
  // 아무 문단에 "경로 @ 해시" 를 붙여 넣어도 통과했다 — 결속하려던 그 칸이 비어 있는데도.
  const m1=prd.split(/\r?\n/).find(l=>/^\|\s*1\s*\|/.test(l) && l.includes("서비스 근거 확보 단계"));
  if(!m1){ console.log("PRD Delivery Milestones 에서 Milestone 1 행을 찾을 수 없다 (Task 1 미실행 또는 표 구조 변경)"); process.exit(1) }
  const rows=[...m1.matchAll(/`?([^\s`|]+\.plan\.md)`?\s*@\s*([0-9a-f]{64}|pending)/g)]
    .map(m=>({path:m[1],hash:m[2]}));
  const mine=rows.filter(r=>r.path===plan);
  if(!rows.length){ console.log("Milestone 1 행의 Plan 칸에 \"경로 @ 값\" 형태가 없다 (Task 1 미실행). 행 전문: "+m1.trim()); process.exit(1) }
  if(!mine.length){ console.log("PRD 에 Plan 항목은 있는데 **경로가 다르다**:\n  기록="+rows.map(r=>r.path).join(", ")+"\n  기대="+plan+"\nTask 1 과 Task 13 은 저장소 상대 POSIX 경로 문자열을 그대로, 서로 같게 적는다"); process.exit(1) }
  if(mine.length>1){ console.log("같은 경로가 "+mine.length+"번 기록됐다 — 어느 것이 정본인지 알 수 없다"); process.exit(1) }
  const rec=mine[0].hash;
  if(rec==="pending"){ console.log("판본 미각인: Task 13 을 아직 안 돌렸다"); process.exit(1) }
  if(rec!==actual){ console.log("판본 표류: PRD="+rec+" 실제="+actual); process.exit(1) }
  console.log("판본 일치: "+plan+" @ "+rec)' "$PLAN" "$ACTUAL"

# 7b) **Task 1 의 나머지 PRD 편집이 실제로 됐는가.** 7번은 `Plan` 칸 하나만 본다 — 그 칸만 채우고
#     Q1·Q2·Q5 를 연 채로, Milestone 1 을 `pending` 인 채로, dogfood 행을 `TBD` 인 채로 두어도
#     7번은 통과한다. Task 1 이 요구한 네 편집 중 하나만 판정되고 있었다.
node -e 'const fs=require("fs");
  const L=fs.readFileSync(".claude/prds/pccp-v0.prd.md","utf8").split(/\r?\n/);
  const fail=[];
  for(const q of ["Q1","Q2","Q5"]){
    const line=L.find(l=>/^- \[[ x]\] \*\*/.test(l) && l.includes("**"+q+" "));
    if(!line){ fail.push(q+": Open Questions 에서 찾을 수 없다"); continue }
    if(!/^- \[x\]/.test(line)) fail.push(q+": 아직 미해결 표기다");
    if(/TBD/.test(line)) fail.push(q+": 본문에 TBD 가 남아 있다");
  }
  const m1=L.find(l=>/^\|\s*1\s*\|/.test(l) && l.includes("서비스 근거 확보 단계"));
  if(!m1) fail.push("Delivery Milestones 1행을 찾을 수 없다");
  else if(!/\|\s*in-progress\s*\|/.test(m1)) fail.push("Milestone 1 Status 가 in-progress 가 아니다");
  const dog=L.find(l=>l.startsWith("|") && l.includes("dogfood 점수"));
  if(!dog) fail.push("Success Metrics 의 dogfood 행을 찾을 수 없다");
  else if(/TBD/.test(dog)) fail.push("dogfood 채점 항목이 아직 TBD 다");
  // 인용률 기준선. Acceptance 가 "기준선 수치가 PRD 에 기입됐다" 를 요구하는데 어느 명령도 보지
  // 않았다. 기입 전 문구("기준선은 첫 과제 1라운드")가 그대로면 아직 수치가 아니다.
  const cite=L.find(l=>l.startsWith("|") && l.includes("서비스 고유 근거 인용률"));
  if(!cite) fail.push("Success Metrics 의 인용률 행을 찾을 수 없다");
  else if(!/\d+(\.\d+)?\s*%/.test(cite)) fail.push("인용률 행에 기준선 수치(%)가 없다 — Task 12 가 실측값을 기입해야 한다");
  if(fail.length){ console.log("Task 1 미완:\n  "+fail.join("\n  ")); process.exit(1) }
  console.log("Task 1 확인: Q1·Q2·Q5 종료, Milestone 1 = in-progress, dogfood 3항목 기입")'

# 8) 0-근거 삽입이 기존 단계 발화를 밀지 않았는가 — **찍는 게 아니라 판정한다.**
#    이전 판은 규칙 목록을 출력하고 기대값을 주석으로만 적었다. 단계가 밀려도 조용히 통과했다
#    (R9 invariant/CRITICAL · architect/MEDIUM).
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/v2attempt1-rejected --stage 1-제목 --json \
  | node -e 'const r=JSON.parse(require("fs").readFileSync(0,"utf8"));
    const ALLOWED=["0-근거","1-제목"];
    const drift=r.results.filter(x=>x.stage&&!ALLOWED.includes(x.stage));
    if(drift.length){ console.log("단계 밀림: "+drift.map(x=>x.id+"@"+x.stage).join(" ")); process.exit(1) }
    const err=r.results.filter(x=>x.error);
    if(err.length){ console.log("미지 검사 종류: "+err.map(x=>x.id+" "+x.error).join(" / ")); process.exit(1) }
    if(!r.results.some(x=>x.id==="TITLE-ABSTRACT")){ console.log("1-제목 에서 TITLE-ABSTRACT 가 안 돈다 — 이 표본은 지금 그것을 위반한다"); process.exit(1) }
    console.log("단계 발화 정상: "+r.results.map(x=>x.id+"@"+x.stage).join(" "))'

# 9) 운영 경로의 무결성 가드가 실제로 던지는가 — 정상 fixture 만 돌려서는 이걸 증명 못 한다
node -e "import('./plugins/pccp/scripts/lint.mjs').then(m=>{
  // export 여부를 먼저 단정한다. 이걸 안 하면 assertRulesSane 이 undefined 일 때 TypeError 가
  // 나고, 아래 catch 가 그것을 '가드가 던졌다' 로 오독한다 (R5 test/MEDIUM).
  if(typeof m.assertRulesSane!=='function'){ console.log('실패: assertRulesSane 이 export 되지 않았다'); process.exit(1) }
  const fire=(bad,label)=>{
    try{ m.assertRulesSane(bad) }
    catch(e){
      if(e instanceof TypeError){ console.log('실패('+label+'): TypeError — 가드 발화가 아니다: '+e.message); process.exit(1) }
      console.log('잡음('+label+'): '+e.message); return
    }
    console.log('실패('+label+'): 안 잡았다'); process.exit(1)
  };
  fire({stages:{'1-제목':'x'},rules:[{id:'X',stage:'없는단계',level:'warn',check:{type:'forbidden_phrase'}}]},'단계');
  fire({stages:{},rules:[{id:'Y',blocking_axis:'라운드 간 근거 소실',level:'block',check:{type:'label_promotion'}}]},'오배치');
})"

# 9b) **그 가드가 운영 경로(`--work`)에 배선됐는가.** 9번은 함수가 던지는 것만 증명하고, `lint()`
#     진입부가 그 함수를 부르는지는 증명하지 못한다 — 둘은 다른 사실이다(R9 test/HIGH).
#     규칙집을 잠깐 오염시켜 exit 2 가 실제로 나오는지 본다. trap 이 어느 경로로 빠져나가도 되돌린다.
cp plugins/pccp/rules/rules.json .rules.bak
trap 'cp .rules.bak plugins/pccp/rules/rules.json 2>/dev/null; rm -f .rules.bak' EXIT
node -e 'const fs=require("fs"),p="plugins/pccp/rules/rules.json";
  const r=JSON.parse(fs.readFileSync(p,"utf8")); r.rules[0].stage="없는단계";
  fs.writeFileSync(p,JSON.stringify(r,null,2))'
expect_exit 2 "운영 경로에서 단계 불일치가 exit 2" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-empty --stage 0-근거
cp .rules.bak plugins/pccp/rules/rules.json
node -e 'const fs=require("fs"),p="plugins/pccp/rules/rules.json";
  const r=JSON.parse(fs.readFileSync(p,"utf8")); r.rules[0].blocking_axis="라운드 간 근거 소실";
  fs.writeFileSync(p,JSON.stringify(r,null,2))'
expect_exit 2 "운영 경로에서 최상위 blocking_axis 오배치가 exit 2" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-empty --stage 0-근거
cp .rules.bak plugins/pccp/rules/rules.json
#     Task 2(c) 는 조건 **셋**을 규정하는데 위 두 줄은 (1)·(3) 만 본다. (2) `rules.stages` 의 키 집합이
#     `STAGE_ORDER` 와 같은지는 어디에서도 주입되지 않았다 — 규정된 가드 하나가 구현되지 않아도 인수가
#     통과하는 상태였다(R15 test/HIGH). 키를 **하나 더해서** 집합을 깬다. 지우는 대신 더하는 이유는,
#     삭제가 다른 검사를 먼저 죽여 exit 2 의 사유가 (2) 인지 알 수 없게 되기 때문이다. 어떤 규칙도
#     stage 가 `없는단계` 가 아니므로 조건 (1) 은 여기서 걸리지 않는다.
node -e 'const fs=require("fs"),p="plugins/pccp/rules/rules.json";
  const r=JSON.parse(fs.readFileSync(p,"utf8")); r.stages["없는단계"]={};
  fs.writeFileSync(p,JSON.stringify(r,null,2))'
expect_exit 2 "운영 경로에서 rules.stages 키 집합 불일치가 exit 2" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-empty --stage 0-근거
cp .rules.bak plugins/pccp/rules/rules.json; rm -f .rules.bak; trap - EXIT
expect_exit 0 "복원된 규칙집으로 다시 통과한다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-empty --stage 0-근거

# 9c) **Task 2(a) 의 수정이 운영 경로에서 실제로 막는가.** selftest `[T2a]` 는 함수 수준의 증명이고,
#     `--work` 실행이 미지 검사 종류를 block 으로 세는지는 별개 사실이다(R11 test/CRITICAL).
#     `assertRulesSane` 은 검사 종류를 보지 않으므로 여기서 죽지 않는다 — 기대값은 exit 2 가 아니라 **1**.
cp plugins/pccp/rules/rules.json .rules.bak
trap 'cp .rules.bak plugins/pccp/rules/rules.json 2>/dev/null; rm -f .rules.bak' EXIT
node -e 'const fs=require("fs"),p="plugins/pccp/rules/rules.json";
  const r=JSON.parse(fs.readFileSync(p,"utf8"));
  r.rules.push({id:"UNKNOWN-CHECK-PROBE",name:"probe",stage:"0-근거",level:"block",
    message:"probe",check:{type:"존재하지-않는-검사-종류"},
    born_from:{event:"Validation 9c probe",quote:"-",source:"Validation 9c",date:"2026-09-01"},
    hits:1,retire_when:"이 검증이 끝나는 즉시 제거된다"});
  fs.writeFileSync(p,JSON.stringify(r,null,2))'
expect_exit 1 "미지 검사 종류 + block 이 운영 경로에서 막는다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-empty --stage 0-근거
cp .rules.bak plugins/pccp/rules/rules.json; rm -f .rules.bak; trap - EXIT

# 9d) **Task 2(b) 의 override 하한이 실제 작업 파일에서 무시하는가.** `[T2b]` 는 함수 수준이고, 운영
#     실행이 `work.json` 의 `rule_overrides` 를 무시하는지는 별개 사실이다(R11 test/CRITICAL).
#     표본이 `ground-promotion` 과 딱 한 가지(override 유무)만 다르므로, 2번과 이 줄의 차이가 곧 하한이다.
expect_exit 1 "blocking_axis 규칙은 off override 를 무시하고 여전히 막는다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-override-off --stage 0-근거

# 10) 인수는 체크박스가 아니라 산출물로 판정한다 — 아래가 전부 있어야 완료다
for f in .pccp/fc-coupon-a/work.json .pccp/fc-coupon-b/work.json \
         .pccp/fc-coupon-a/score.md .pccp/fc-coupon-b/score.md \
         plugins/pccp/commands/ground.md plugins/pccp/fixtures/ground-empty/work.json \
         docs/2026-09-01-fc-coupon-ab-leakage-control.md \
         docs/2026-09-01-fc-coupon-a-envelope.md \
         .pccp/fc-coupon-b/round1-grounds.json \
         .pccp/fc-coupon-b/blocked-attempt/work.json; do
  [ -f "$f" ] || { echo "없음: $f"; exit 1; }
done
node -e "const w=require('./.pccp/fc-coupon-a/work.json');
  if(!['valid','invalidated-leak'].includes(w.condition_a_status)) { console.log('condition_a_status 미기록'); process.exit(1) }
  if(typeof w.condition_a_reason!=='string' || w.condition_a_reason.trim().length<20){
    console.log('condition_a_reason 이 없거나 너무 짧다 — 사전등록 대조의 근거 문장을 남겨야 한다'); process.exit(1) }
  console.log('산출물 전부 존재. condition_a_status='+w.condition_a_status)"
# grounds 와 sections 를 잇는 `grounds_ref` 가 실제로 채워졌는가. Task 9 가 이 연결선을 규정만 하고
# 어디서도 확인하지 않았다(R14 architect/HIGH). **키 존재까지만 본다** — 어느 근거가 어느 절에
# 대응하는지는 의미 판정이고, 이 저장소는 그런 것을 규칙으로 만들지 않는다(§명령의 실행 형태).
node -e "const w=require('./.pccp/fc-coupon-b/work.json');
  const g=Array.isArray(w.grounds)?w.grounds:[];
  const sec=Array.isArray(w.sections)?w.sections:[];
  if(g.length===0){ console.log('grounds 0건 — grounds_ref 확인 생략(사실 0건은 정상)'); process.exit(0) }
  if(sec.length===0){ console.log('sections 가 없다 — 3-한장까지 돌지 않았다'); process.exit(1) }
  const bad=sec.filter(x=>!Array.isArray(x.grounds_ref));
  if(bad.length){ console.log('grounds_ref 가 배열이 아닌 절 '+bad.length+'개 — 대응이 없으면 빈 배열을 적는다(누락과 \"대응 없음\" 을 구분해야 한다)'); process.exit(1) }
  const ids=new Set(g.map(x=>x.id));
  const dangling=sec.flatMap(x=>x.grounds_ref).filter(id=>!ids.has(id));
  if(dangling.length){ console.log('grounds 에 없는 id 를 가리키는 grounds_ref: '+dangling.join(' ')); process.exit(1) }
  console.log('grounds_ref 확인: 절 '+sec.length+'개 전부 배열, 끊어진 참조 없음')"

# 11) 라운드 전환이 실제로 돌았는가 — `_previous.grounds` 이관.
#     Task 6 의 Validate 에만 있고 본 블록에 없었다(R9 test/MEDIUM). 이관이 안 돌면 승격 검사가
#     영영 첫 라운드로 보여 **아무것도 안 막는다** — 이 계획이 막겠다고 한 단 하나가 무력화된다.
#     **길이가 아니라 내용을 대조한다.** 이전 판은 `prev.length===0` 을 실패로 봤는데, 그것은 PRD
#     §Scope 7 이 허용한 **사실 0건** 과제를 이관이 정상인데도 떨어뜨린다(R12 invariant/MEDIUM). 그리고
#     비어 있지 않기만 하면 통과하므로 엉뚱한 값이 들어가도 못 잡는다(R12 test/CRITICAL·MEDIUM).
#     Task 11 이 1라운드 종료 직후 남긴 스냅샷과 **바이트 대조**한다.
node -e "const fs=require('fs');
  const w=JSON.parse(fs.readFileSync('./.pccp/fc-coupon-b/work.json','utf8'));
  const snapPath='./.pccp/fc-coupon-b/round1-grounds.json';
  if(!fs.existsSync(snapPath)){ console.log('round1-grounds.json 없음 — Task 11 이 1라운드 스냅샷을 안 남겼다. 이관의 옳고 그름을 판정할 기준이 없다'); process.exit(1) }
  const snap=JSON.parse(fs.readFileSync(snapPath,'utf8'));
  if(!Array.isArray(snap)){ console.log('round1-grounds.json 이 배열이 아니다'); process.exit(1) }
  const prev=(w._previous||{}).grounds;
  if(!Array.isArray(prev)){ console.log('_previous.grounds 가 배열이 아니다 — 이관이 안 돌았다'); process.exit(1) }
  if(JSON.stringify(prev)!==JSON.stringify(snap)){ console.log('이관 내용 불일치: _previous.grounds 가 1라운드 스냅샷과 다르다'); process.exit(1) }
  if(!Array.isArray(w.grounds)){ console.log('grounds 가 배열이 아니다'); process.exit(1) }
  console.log('이관 확인: 1라운드 '+snap.length+'건이 _previous.grounds 와 일치(0건도 일치로 본다). 현재 grounds '+w.grounds.length+'건')"

# 12) **실제 과제에서도 막았는가.** 2~4번은 표본이고, 5번은 완주(exit 0)만 본다 — 실제 과제에서
#     무근거 승격이 실제로 막혔다는 증거가 어디에도 없었다(R12 test/HIGH). Task 11 이 2라운드에서
#     일부러 만든 승격 시도를 **그 시점의 work.json 사본**으로 보관하고, 그 사본을 다시 돌린다.
#     자기보고 로그가 아니라 같은 실행기로 재현되는 사본이다.
expect_exit 1 "실제 과제(fc-coupon-b)의 무근거 승격 시도가 막힌다" -- \
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b/blocked-attempt --stage 0-근거

# 13) **작업 이름이 경로로 해석되지 않는가.** Task 6·9 가 `.pccp/<이름>/` 아래로 파일을 늘리는데,
#     `<이름>` 을 검증하라는 문장이 어느 명령에도 없었다. 규칙 자체를 표본으로 한 번 갈라 보고,
#     세 명령 본문에 그 규칙이 실제로 적혀 있는지 본다 — 명령은 산문이라 실행으로 판정할 수 없고,
#     판정 가능한 것은 **규칙의 정확성**과 **문장의 존재** 둘이다. 그 둘까지가 한계다.
#     **이 줄은 구멍이 닫혔다는 증명이 아니다.** 명령이 본문에 규칙을 적어 놓고 지키지 않아도 13번은
#     통과한다 — 명령은 산문이라 행위를 실행으로 확인할 수 없다(§위협 모델의 표). 여기서 막는 것은
#     "규칙이 아예 안 적혀 있는 것" 이고, "적혀 있는데 안 지키는 것" 은 v0 의 위협 모델 밖이다.
node -e 'const fs=require("fs");
  const OK=/^[A-Za-z0-9._-]+$/;
  const reject=n=>!(OK.test(n)&&n!=="."&&n!=="..");
  const bad=["../x","..\\x","/etc/x","a/b",".","..",""];
  const good=["fc-coupon-a","fc-coupon-b","v2attempt1-rejected"];
  const wrong=bad.filter(n=>!reject(n)).concat(good.filter(n=>reject(n)));
  if(wrong.length){ console.log("작업 이름 규칙이 표본을 틀리게 가른다: "+JSON.stringify(wrong)); process.exit(1) }
  const NEED="[A-Za-z0-9._-]+";
  for(const f of ["plugins/pccp/commands/ground.md","plugins/pccp/commands/start.md","plugins/pccp/commands/next.md"]){
    if(!fs.existsSync(f)){ console.log(f+" 가 없다"); process.exit(1) }
    if(!fs.readFileSync(f,"utf8").includes(NEED)){ console.log(f+" 에 작업 이름 검증 규칙("+NEED+")이 없다 — .pccp/ 밖 쓰기를 막는 문장이 본문에 있어야 한다"); process.exit(1) }
  }
  // ground.md 가 규정한 나머지 두 규약도 같은 층위에서 본다. 둘 다 Task 6 이 "명령이 지키는 규약"
  // 이라고 적어 놓고 어느 줄도 확인하지 않았다 — 빠뜨려도 아무것도 실패하지 않았다.
  // ground.md 는 영어이므로(UI7) 영어 표지를 요구한다. **표현을 고정하는 대가로 판정을 얻는다** —
  // 다른 말로 써도 뜻이 같을 수 있지만, 그러면 기계가 볼 수 있는 것이 없다.
  const g=fs.readFileSync("plugins/pccp/commands/ground.md","utf8");
  const needG=[["inert","외부 문서를 불활성 증거로 다루라는 규약(prompt injection 방어)"],
               ["measurement-contract.md","GA4 근거는 6칸 contract 없이 등록하지 않는다는 선행 조건"]];
  const missG=needG.filter(([s])=>!g.toLowerCase().includes(s.toLowerCase())).map(([s,why])=>s+" ("+why+")");
  if(missG.length){ console.log("ground.md 에 규약 표지가 없다: "+missG.join(" / ")); process.exit(1) }
  console.log("작업 이름 검증: 규칙이 표본 "+(bad.length+good.length)+"건을 정확히 가르고, 3개 명령 본문에 규칙이 적혀 있다. ground.md 의 규약 표지 2건도 존재")'

# 15) **Task 7 의 템플릿 3종이 형식을 갖췄는가.** 이전 판은 세 파일의 **존재**와
#     measurement-contract 의 6칸만 봤다 — 나머지 둘은 빈 파일이어도 통과했다. 각 파일이
#     (a) "검사 장치가 아니다" 라는 자기 규정 한 줄을 갖고 (b) 표 하나를 갖는지 본다.
#     **구조까지가 한계다** — 칸 안의 내용이 쓸 만한지는 사람이 본다.
node -e 'const fs=require("fs");
  const MARK="This is a document format, not a check.";
  const need=[["plugins/pccp/templates/ground-ledger.md",["evidence_ref"]],
              ["plugins/pccp/templates/measurement-contract.md",[]],
              ["plugins/pccp/templates/score-card.md",[]]];
  const fail=[];
  for(const [f,extra] of need){
    if(!fs.existsSync(f)){ fail.push(f+": 없다 (Task 7)"); continue }
    const s=fs.readFileSync(f,"utf8");
    if(!s.includes(MARK)) fail.push(f+": 자기 규정 한 줄이 없다 — 정확히 \""+MARK+"\" 를 적는다");
    if(!/^\s*\|[\s|:-]+\|\s*$/m.test(s)) fail.push(f+": 표가 없다 (markdown 구분행 |---| 이 없다)");
    extra.forEach(k=>{ if(!s.includes(k)) fail.push(f+": \""+k+"\" 열이 없다") });
  }
  const sc="plugins/pccp/templates/score-card.md";
  if(fs.existsSync(sc)){
    const rows=fs.readFileSync(sc,"utf8").split(/\r?\n/)
      .filter(l=>/^\s*\|/.test(l) && !/^\s*\|[\s|:-]+\|\s*$/.test(l));
    if(rows.length<4) fail.push(sc+": 표 행이 "+rows.length+"개 — 머리행 + 채점 3항목이면 최소 4행이다");
  }
  if(fail.length){ console.log("템플릿 형식 미달:\n  "+fail.join("\n  ")); process.exit(1) }
  console.log("템플릿 3종 형식 확인: 자기 규정 문장 + 표 구조. (내용의 쓸모는 사람이 본다)")'

# 16) **실행 기록 2건이 남았는가.** 둘 다 Acceptance 가 요구하는데 어느 줄도 판정하지 않았다 —
#     빠뜨려도 전부 통과했다. 사람이 한 일의 **결과물이 있는지**까지가 판정 범위이고,
#     그 관측이 성실했는지는 판정하지 않는다(§위협 모델의 표와 같은 층위다).
node -e 'const fs=require("fs");
  const fail=[];
  const ref=".pccp/fc-coupon-b/approval-refusal.txt";
  if(!fs.existsSync(ref)) fail.push(ref+" 없음 — 승인 없이 단계를 올리려 했을 때 next.md 가 거부한 출력을 그대로 저장한다 (Task 11)");
  else if(fs.readFileSync(ref,"utf8").trim().length<20) fail.push(ref+" 가 사실상 비었다 — 거부 출력을 그대로 붙여 넣는다");
  const sc=".pccp/fc-coupon-b/score.md";
  const MARK="## 첫 대리물이 무엇이었어야 했나";
  if(!fs.existsSync(sc)) fail.push(sc+" 없음 (Task 12)");
  else {
    const s=fs.readFileSync(sc,"utf8");
    const i=s.indexOf(MARK);
    if(i<0) fail.push(sc+" 에 \""+MARK+"\" 절이 없다 — PRD §Scope 1b 가 요구하는 사후 1줄이다");
    else if(s.slice(i+MARK.length).trim().split(/\r?\n/)[0].trim().length<10) fail.push(sc+" 의 그 절이 비었다 — 한 줄을 실제로 적는다");
  }
  if(fail.length){ console.log("실행 기록 누락:\n  "+fail.join("\n  ")); process.exit(1) }
  console.log("실행 기록 확인: 승인 거부 관측 출력 + §Scope 1b 사후 1줄")'

# 14) **실제 과제가 승인 없이 단계를 올리지 않았는가.** `next.md` 가 **일반적으로** 거부하는지는
#     판정할 수 없다(§위협 모델의 표 2행 — 명령은 산문이다). 그러나 **이번 실행이 승인을 건너뛰었는지**
#     는 산출물로 판정된다: Validation 5 가 fc-coupon-b 의 `3-한장` 통과를 요구하므로 그 폴더는
#     `0-근거` 를 지나온 것이고, 지나왔다면 `approvals` 에 그 단계의 항목이 있어야 한다. 없으면
#     승인 없이 올라간 것이다. 일반 보장이 아니라 **이번 실행에 대한 반증**이고, 그 차이를 여기 적는다.
node -e "const fs=require('fs');
  const p='./.pccp/fc-coupon-b/work.json';
  if(!fs.existsSync(p)){ console.log(p+' 없음 — Task 11 이 조건 B 를 돌리지 않았다'); process.exit(1) }
  const w=JSON.parse(fs.readFileSync(p,'utf8'));
  const a=Array.isArray(w.approvals)?w.approvals:[];
  if(a.length===0){ console.log('approvals 가 비었다 — 3-한장까지 온 작업에 단계 승인이 하나도 없다. next.md 의 승인 확인이 실제로는 안 돈 것이다'); process.exit(1) }
  const bad=a.filter(x=>!x||typeof x!=='object'||!String(x.stage||'').trim()||!String(x.at||'').trim());
  if(bad.length){ console.log('형식이 깨진 approvals 항목 '+bad.length+'개 — {stage, at} 이 필수다(next.md §1)'); process.exit(1) }
  if(!a.some(x=>x.stage==='0-근거')){ console.log('approvals 에 0-근거 항목이 없다 — 이 계획이 새로 넣은 단계를 승인 없이 지나쳤다. 기록된 단계: '+a.map(x=>x.stage).join(', ')); process.exit(1) }
  console.log('승인 기록 확인: approvals '+a.length+'건, 0-근거 승인 존재. (이번 실행의 반증이지 next.md 의 일반 보장은 아니다)')"

```

**규칙집 무결성은 `--selftest` 가 아니라 `lint()` 진입부에서 확인한다**(Task 2c). `--selftest` 는 개발자가
부를 때만 돌아서, 승인 뒤의 표류를 운영 실행이 못 본다. 별도 스크립트는 만들지 않는다 — 검사기를 새로
만드는 게 목적이 아니다(UI13).

**6번은 둘로 갈린다.** 사전등록 문서의 **존재와 커밋 여부**는 판정이고 실패하면 막는다 — 이전 판은
그것마저 `|| true` 로 흘려, 기대값 문서가 아예 없어도 통과했다. 반면 **시각의 선후는 근거가 아니다**:
`git commit --date=` 로 앞당길 수 있어 시각만으로는 아무것도 증명하지 못한다(R3 invariant/MEDIUM).
그래서 순서는 **역전됐을 때만** 막는다 — 위조 없이 성립하는 사건이기 때문이다. 조건 A 의 유효성을 실제로 판정하는 것은 **내용 대조**다 — Task 10 이
산출물을 사전등록과 대조해 `.pccp/fc-coupon-a/work.json` 의 `condition_a_status` 를
`valid` / `invalidated-leak` 로 적고, Task 12 가 그 값을 읽어 채점에 반영한다. 시각은 그 대조를 언제
했는지 보는 보조 기록이다.

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| **조건 A 누출** — 모델이 이미 fc-coupon 서비스 프리즘 결론을 알고 있어 A 가 오염된다. PRD §Evidence 자체가 결론을 인용해 놨다 | 높음 | Task 8 의 사전등록 + 별도 세션 + 저장소 미접근. **완전 차단은 불가능**하다고 §위협 모델에 명시. A 가 사전등록을 벗어나면 무효 처리 후 그 사실을 기록. 조건 B 만으로도 M1 완료 조건은 충족 |
| **Q1 선정 규칙 (a) 위반** — 답을 아는 과제라 하네스 일반화 성능을 측정하지 못한다 | 확정 | A/B 는 **일반화 성능이 아니라 프리즘 효과**를 측정한다고 산출물에 명시. 일반화는 2·3번째 과제로. 표본 1 경고 유지 |
| **fail-open 수정이 기존 작업을 무더기로 막는다** — Task 2(a)(b) 는 지금까지 통과하던 것을 막을 수 있다 | 중간 | Validation 4번이 기존 회귀 표본으로 대조한다. `rule_overrides` 를 실제로 쓰는 파일은 `fixtures/v2attempt1-rejected/work.json` 의 `STYLE-FIXED` 하나뿐이고, 그 규칙에는 `blocking_axis` 가 없어 영향받지 않는다 |
| **검사 항목이 늘어 형식 채우기로 변질** (판정 규칙 3) | 중간 | 새 규칙은 **1건뿐**이고 3대 차단 축이다. Task 2 는 새 검사가 아니라 **기존 검사가 안 도는 것의 수정**이다. GA4 contract·채점 카드는 문서 형식으로만 |
| `0-근거` 를 `STAGE_ORDER` 맨 앞에 넣어 기존 규칙 시점이 밀린다 | 낮음 | 규칙은 자기 `stage` 부터 도는 구조라 앞에 추가해도 발화 시점 불변. Validation 4번 + Task 2(c) 의 동기화 검사가 확인 |
| **A/B 2회 ≠ 라운드 2회** — M3 의 근거 승계는 같은 과제의 라운드 반복에서만 관측된다 | 중간 | Task 11 이 조건 B 를 **2라운드**로 돌린다. A/B 를 라운드로 세지 않는다 |
| 외부 서비스 문서의 prompt injection | 중간 | `ground.md` 가 문서 내용을 **불활성 증거**로 규정. 파서 도입(MarkItDown)은 이 계획 범위 밖 — bake-off 통과가 선행 |
| 채점자 1인 자기 확증 | 높음 | 항목을 **생성 전에** 고정(완료). 대조군 항목으로 편향 자체를 관측. 점수마다 근거 문장 필수 |

## R15 지적 처리 (L2 패널 **2 pass** / 2 fail, 11건)

**`architect` 와 `security` 가 둘 다 통과했다** — 반증 시도를 각각 10축·6축으로 적어 냈고 결함 0건이다.
남은 차단은 `test`(HIGH 3) 와 `invariant`(CRITICAL 1) 이고, 그중 **구현 가능한 결함은 하나**다.

| 지적 | 처리 |
|---|---|
| test/HIGH: `assertRulesSane` 이 규정한 조건 셋 중 **(2) `rules.stages` 키 집합 == `STAGE_ORDER` 가 어디에서도 주입되지 않는다.** 9b 는 (1)·(3) 만 본다 | **흡수. 유일한 진짜 결함이다.** 9b 에 세 번째 주입을 넣었다 — `r.stages["없는단계"]={}` 로 키 집합을 깨고 exit 2 를 단정한다. 규정한 가드 하나가 구현되지 않아도 인수가 통과하는 상태였다 |
| invariant/CRITICAL: Validation 7 이 **승인 게이트가 기록한 해시**와 대조하지 않아 승인 후 편집이 안 잡힌다 | **반려. §위협 모델이 이미 판정한 항목이고, 이번 라운드가 그 판정을 실증했다.** 게이트는 심사 **직전에** 본문 해시를 계산해 승인 결정에 결속하고(`reviewed_plan_hash`), 본문이 바뀌면 receipt 봉인 자체가 거부된다 — R14 실행이 정확히 그 결속에 걸려 `unavailable` 로 멈췄다(`.claude/reviews/plan-review-pccp-v0.md`). 계획 안에 같은 장치를 하나 더 두는 것이 판정 규칙 3 이 금지한 그것이다 |
| test/HIGH: fixture 의 **내용**이 아니라 존재만 확인한다 | **반려.** 내용을 단정하려면 fixture 마다 기대 구조를 또 적어야 하고, 그 기대 구조가 맞는지는 다시 아무도 안 본다 — Validation 1 주에 적은 회귀 그대로다. 대신 **2·9c·9d 가 그 fixture 로 실제 차단을 요구**하므로, 내용이 틀리면 그 줄들이 실패한다. 존재 확인은 진단이고 판정은 뒤 번호가 한다 |
| test/HIGH: `norm()` 의 **공식 자체**를 Validation 1 이 단정하지 않는다 | **반려. 다섯 번째다**(R11·R12·R13·R14·R15). 공식을 단정하려면 검증이 구현을 복제해야 하고, 복제본이 맞는지는 아무도 안 본다 |
| test/MEDIUM ×3 · invariant/MEDIUM ×3 · LOW: `[GP7]` 의미 · `_previous` 이관 **시점** · `[T2a/T2b]` 런타임 · `blocking_axis` 배치 · Validation 7 fail-closed · PRD 항목 유일성 | **미해결 이관.** 차단이 아니고, 각각 이미 답한 사유의 변형이거나 v0 위협 모델 밖이다. `codex-findings-backlog.md` 로 기계 이관해 원장에 남긴다 — 사라지는 것이 아니라 **반복 라운드에서만 빠진다** |

> **단일통과로 종결한다.** 15라운드의 pass 추이는 `0·1·1·1·0·2·1·2·1·1·3·2·2·1·2` — 수렴이 아니라
> 진동이다. R14 주가 관측한 성질("렌즈가 같아도 매번 다른 곳을 깊게 판다")이 R15 에서도 재현됐다:
> `invariant` 는 R14 에서 Validation 7 에 6건을 냈고 R15 에서는 같은 줄에 다른 각도로 1건을 냈다.
> 라운드를 더 도는 것으로 이 성질은 사라지지 않고 본문만 커진다(CLAUDE.md §6-3). 그래서 **진짜
> 결함 1건만 흡수하고 나머지는 원장으로 보낸다** — verdict 는 `divergent` 로 정직하게 봉인되고,
> 이관된 지적은 구현 중에 원장에서 다시 올라온다.

## R14 지적 처리 (L2 패널 1 pass / 3 fail, 18건)

**`invariant` 의 6건이 전부 한 줄을 향했다 — Validation 7 이 파일명을 grep 패턴에 박아 넣은 것.**
Task 1·13 이 다른 표기(`./` 접두·절대 경로·역슬래시)로 적으면 매치가 비고, 검증은 **"해시가 없다
(Task 13 미실행)"** 로 보고한다. 실제 원인은 *"경로 표기가 갈렸다"* 인데 메시지가 엉뚱한 곳을
가리킨다 — R13 에서 고친 것과 **같은 병**이다. 그때는 뒤 번호가 앞 태스크 미완료를 엉뚱하게
보고했고, 이번엔 판본 대조가 경로 불일치를 엉뚱하게 보고한다.

| 지적 | 처리 |
|---|---|
| invariant/CRITICAL ×2 · HIGH ×3 · MEDIUM: Validation 7 의 하드코딩된 파일명 grep · 경로 표기 미규정 · "없다"와 "다르다"의 혼동 | **흡수. Validation 7 을 node 판정으로 바꿨다.** PRD 에서 `경로 @ 값` 행을 **전부** 모은 뒤 `$PLAN` 과 **문자열 일치**로 고른다. 항목이 하나도 없으면 "Task 1 미실행", 항목은 있는데 경로가 다르면 **기록된 경로와 기대 경로를 나란히 찍는다**, 같은 경로가 둘이면 "정본을 알 수 없다". 그리고 Task 1 에 **경로 문자열을 못박고**(저장소 상대 POSIX, `./` 없음) Task 13 이 같은 문자열을 쓴다고 적었다 |
| architect/HIGH: Task 9 가 `sections[].grounds_ref` 를 규정만 하고 **어디서도 확인하지 않는다** | **흡수. Validation 10 에 확인을 붙였다.** 절마다 `grounds_ref` 가 **배열인지**(대응이 없으면 빈 배열 — 누락과 "대응 없음" 을 구분한다)와 **끊어진 참조가 없는지**를 본다. `grounds` 0건이면 건너뛴다. **어느 근거가 어느 절에 대응하는지는 안 본다** — 의미 판정이고 이 저장소는 그것을 규칙으로 만들지 않는다 |
| architect/MEDIUM: `grounds_ref` 가 명령 층에만 있어 깨져도 안 잡힌다 | **부분 흡수.** 위 확인이 "채워졌는가·가리키는 곳이 있는가" 까지 잡는다. 대응의 **옳고 그름**은 여전히 안 잡고, 안 잡는다고 적었다 |
| architect/MEDIUM: Task 11 의 *"같은 과제를 돌린다"* 가 `/pccp:ground` 를 **두 번** 돌리라는 뜻인지 불명 | **흡수.** *"`/pccp:ground` 를 같은 작업 폴더에서 두 번 실행한다 — 1회차가 `grounds` 를 만들고 2회차가 그것을 `_previous.grounds` 로 옮긴다"* 로 명시. 무엇을 두 번 하는지 안 적으면 이관이 안 도는 채로 끝난다 |
| test/CRITICAL ×3: `assertRulesSane`·`label_promotion`·`blocking_axis` 보호가 **현재 코드에 없다** | **반려. 다섯 번째다**(R3·R6·R8·R11·R14). 계획서이고 Task 2·3·5 가 만든다. 심사 프롬프트가 명시적으로 제외한 부류다 |
| test/HIGH ×2 · MEDIUM ×3: Validation 이 태스크별로 **독립 검증**되지 않는다 / 실패 원인을 특정하지 못한다 | **반려 — R13 에서 이미 답했다.** Validation 0 이 없는 것을 **태스크 번호로** 말한다. 독립 검증을 요구하는 쪽은 태스크마다 격리 하네스를 만들라는 것인데, 이 저장소에는 test 프레임워크가 없고(`A(cond,msg)` 가 전부) 그것을 만드는 것은 UI13 이 금지한 "쓸모 확인 전 자동화" 다 |
| test/MEDIUM: Validation 1 이 케이스의 **의미**를 안 본다 | **반려. 네 번째다**(R11·R12·R13·R14). 사유가 한 번도 반박되지 않았다 |

> **관측: 심사자가 라운드마다 다른 곳을 본다.** R11 에서 `invariant` 는 통과했고, R14 에서는 같은 축이
> Validation 7 하나에 6건을 냈다 — 그 줄은 R6 부터 바뀐 적이 없다. 렌즈가 같아도 **매번 다른 곳을
> 깊게 판다.** 이것이 3/4 를 두 번 만들고도 수렴하지 않는 이유이고, 계획의 결함이 아니라 이 게이트의
> 성질이다. 라운드를 더 도는 것으로는 이 성질이 사라지지 않는다.

## R13 지적 처리 (L2 패널 2 pass / 1 fail / 1 무응답, 6건)

**`invariant` 가 아무것도 반환하지 않았다** — 심사자가 구조화 출력 규약을 지키지 않아 결과가 `null` 이다.
`decide` 는 응답 3인·역할 3종으로 quorum 을 계산했다. 3라운드 연속 통과하던 축이 침묵한 것이므로
"통과" 로 세지 않는다. 이번 라운드의 분모는 4가 아니라 3이다.

**`test` 의 6건은 전부 한 문장으로 요약된다** — *"태스크 순서가 강제되지 않으므로, 앞 태스크가 안 끝나면
뒤 Validation 이 **엉뚱한 이유로** 실패한다."*

이 지적의 절반은 이미 답이 있다. 순서를 강제하지 않는 것은 **결정**이고 사유가 §실행 순서에 먼저
적혀 있다(UI4 — 훅은 v0 밖). 강제 장치를 넣으라는 요구는 R7·R11 에 이어 세 번째이고, 사유가
반박되지 않았다.

그런데 나머지 절반은 새롭고, 맞다. *"엉뚱한 이유로"* 가 진짜 문제다. Task 3 을 안 했는데 2번이
`모르는 단계: 0-근거` 로 죽으면, 구현자는 **표본이 잘못된 줄 안다.** 실패가 원인을 가리키지 않는다.

| 지적 | 처리 |
|---|---|
| test/CRITICAL: Task 2·3 미완료 시 Validation 2~5 가 "구현이 없다" 가 아니라 "모르는 단계/검사 종류" 로 실패한다 | **부분 흡수 — 진단을 만들었다. 강제는 안 만들었다. Validation 0 신설**: 실행기·규칙집·표본을 훑어 **없는 것을 태스크 번호로** 말한다(`Task 3: STAGE_ORDER 에 0-근거 가 없다` 식). 순서를 막지는 않는다 — 바뀌는 것은 **실패 메시지**뿐이고, 그것이 이 지적의 실체다. 현재 저장소에서 실제로 돌려 11건을 정확히 짚는 것을 확인했다 |
| test/HIGH ×2: 표본(Task 4)·규칙(Task 5)이 없으면 2~5·9c·9d 가 "파일 없음" 으로 죽는다 | **같은 수정으로 흡수.** Validation 0 이 세 표본과 `GROUND-LABEL-PROMOTION` 규칙의 부재를 각각 태스크 번호로 보고한다 |
| test/HIGH: Validation 1 은 식별자 **출력**만 보고 의미를 안 본다 | **반려. 세 라운드 연속(R11·R12·R13) 같은 지적이고 사유가 한 번도 반박되지 않았다.** 기계가 판정할 수 없다 — 판정하려면 테스트의 테스트가 필요하고 그것도 같은 문제를 갖는다. 대신 **가장 중요한 두 케이스를 운영 경로에서 재증명**한다(9c·9d). 한계는 Validation 1 옆에 이미 적혀 있고, 이 계획은 그보다 넓게 주장하지 않는다 |
| test/MEDIUM: Acceptance 가 Task 10~11 산출물에 의존한다 | **반려 — 그것이 설계다.** §Acceptance 가 *"Validation 10 은 Task 10~12 를 실행하지 않으면 통과할 수 없다"* 고 **먼저** 적었다. 직전 M1 계획이 폐기된 사유가 **실제 과제 없이 세워진 것**이었다(`.claude/archive/2026-09-01/`). 실제 과제 의존은 결함이 아니라 이 계획의 요점이다 |
| test/MEDIUM: `norm()` 이 규정된 형태로 구현됐는지 확인하는 줄이 없다 | **반려.** 형태가 아니라 **효과**를 본다 — `[GP7]`(충돌쌍이 다른 증거로 판정된다)과 `[GP12]`(없는 필드가 `0:` 로 직렬화된다)가 그것이다. 구현 형태를 문자열로 대조하면 같은 효과를 내는 다른 구현을 거짓 위반으로 잡는다 |

> **판정 규칙 3 을 다시 확인하고 넣었다.** Validation 0 은 새 **검사 종류**가 아니라 **진단**이다 —
> 소스 텍스트 grep 이고, 구현의 정확성은 판정하지 않는다(정확성은 1번과 9c·9d 가 본다). 이름을 바꾸면
> 헛짚을 수 있고, 그때는 뒤 번호가 원래대로 잡는다. **진단이 틀려도 게이트는 안 샌다** — 이 성질이
> 없었으면 넣지 않았다.

## R12 지적 처리 (L2 패널 2 pass / 2 fail, 5건)

**R11 에서 신설한 Validation 11 이 두 방향으로 틀렸다.** `invariant` 는 그것이 **정상을 떨어뜨린다**고,
`test` 는 그것이 **비정상을 통과시킨다**고 지적했다. 둘 다 맞고, 원인은 하나다 — **길이만 봤다.**

`prev.length===0` 을 실패로 봤으니 PRD §Scope 7 이 허용한 사실 0건 과제는 이관이 정상인데도 떨어진다.
반대로 비어 있지만 않으면 통과하므로 `_previous.grounds` 에 엉뚱한 값이 들어가도 못 잡는다.
**대조할 기준이 없으면 존재 확인밖에 못 한다** — 그래서 기준을 실행 중에 남기게 했다.

| 지적 | 처리 |
|---|---|
| invariant/MEDIUM: Validation 11 이 `_previous.grounds: []` 를 실패로 판정한다. PRD §Scope 7 은 사실 0건을 **허용**한다 | **진짜다. 내가 R10 에서 넣은 거짓 양성.** 길이 검사를 없애고 내용 대조로 바꿨다. 0건도 "0건이 그대로 이관됐다" 로 통과한다 |
| test/CRITICAL: Validation 11 이 존재·비어있지 않음만 본다. 이관 **순서**(새 값 쓰기 전인가)도, **내용**도 확인하지 않는다 | **흡수.** Task 11 이 **1라운드 종료 직후** `.pccp/fc-coupon-b/round1-grounds.json` 에 `grounds` 를 그대로 복사하고, Validation 11 이 `_previous.grounds` 와 **바이트 대조**한다. 순서를 직접 관측할 수는 없지만, **순서가 틀리면 내용이 달라진다** — 새 값을 먼저 쓰면 `_previous` 에 2라운드 값이 들어가고 대조가 깨진다 |
| test/HIGH: Task 11 의 *"2라운드 무근거 승격이 exit 1"* 이 본 블록에 없다. Validation 5 는 완주(exit 0)만 본다 | **진짜다. Validation 12 신설.** Task 11 이 막힌 그 시점의 `work.json` 을 `.pccp/fc-coupon-b/blocked-attempt/` 에 사본으로 남기고, Validation 12 가 **그 사본을 같은 실행기로 다시 돌려** exit 1 을 확인한다. 자기보고 로그가 아니라 재현 가능한 자료다 |
| test/MEDIUM: Validation 11 이 `prev[0].id`·`label`·`evidence_ref` 값 일치를 안 본다 | **같은 수정으로 흡수.** 필드별 비교보다 강하다 — 배열 전체를 직렬화해 대조하므로 어느 필드가 바뀌어도 걸린다 |
| test/MEDIUM: Validation 1 의 식별자 확인이 `[GP7]` 의 **의미**까지는 증명하지 못한다 | **반려(R11 과 동일). 두 라운드 연속 같은 지적이고 사유가 반박되지 않았다.** 기계가 판정할 수 없고, 판정하려면 테스트의 테스트가 필요하며 그것도 같은 문제를 갖는다. 대신 가장 중요한 두 케이스를 운영 경로에서 재증명한다(9c·9d). 한계는 Validation 1 옆에 이미 적혀 있다 |

> **`invariant` 는 MEDIUM 1건으로 `fail` 을 냈다** — 반환 규약(*"HIGH·CRITICAL 만 fail 을 강제한다"*)
> 위반이다. R7·R8·R10 에 이어 네 번째다. 지적 자체는 유효해서 흡수했다.
>
> **관측 하나 더.** R11 에서 3/4 를 만든 뒤 새로 넣은 Validation 11 이 곧바로 R12 의 결함 4건을
> 만들었다. **검사를 늘리면 검사가 결함의 출처가 된다** — CLAUDE.md 판정 규칙 3 이 경고한 그것이다.
> 이번에는 늘리는 대신 이미 있는 검사의 **판정 기준을 만들었다**(스냅샷·사본). 새 검사 종류가 아니라
> 기존 검사가 볼 자료를 실행 중에 남기는 것이고, 이 방향이 규칙 3 을 안 어긴다.

## R11 지적 처리 (L2 패널 **3 pass** / 1 fail, 6건)

**architect · security · invariant 셋이 같은 라운드에서 처음으로 동시에 통과했다.** 셋 다 findings 0건이다.
`test` 만 fail 이고, 그 CRITICAL 2건은 **진짜다** — 그리고 R9·R10 에서 두 번 고친 것과 정확히 같은 종류다.

**같은 실수를 세 번째로 했다.** R9 는 *"`Validation` 이 종료 코드를 안 본다"*, R10 은 *"9번이 함수만 부르고
`lint()` 배선을 안 본다"*, 그리고 R11 은 *"selftest `[T2a]`·`[T2b]` 가 함수 수준만 보고 `--work` 실행을
안 본다"* 다. 매번 **"검사가 존재한다" 를 "검사가 그 경로에서 작동한다" 로 착각**했다. 이 계획이
막겠다고 한 fail-open 은 정확히 두 개인데(`plugins/pccp/scripts/lint.mjs:152` ·
`plugins/pccp/scripts/lint.mjs:129-133`), 그 둘이 **운영 경로에서** 막는지를
보는 줄이 열한 개의 Validation 어디에도 없었다.

| 지적 | 처리 |
|---|---|
| test/CRITICAL: Task 2(a) — 미지 검사 종류 + `block` 이 **`--work` 에서** exit 1 인지 보는 줄이 없다. selftest `[T2a]` 는 함수 수준 증명이다 | **진짜다. Validation 9c 신설.** 규칙집에 없는 검사 종류를 가진 `block` 규칙을 잠깐 넣고 `--work` 로 돌려 **exit 1** 을 확인한다(trap 복원). `assertRulesSane` 은 검사 종류를 보지 않으므로 여기서 죽지 않는다 — 기대값이 2가 아니라 **1** 인 것이 이 검증의 요지다 |
| test/CRITICAL: Task 2(b) — `born_from.blocking_axis` 규칙이 실제 `work.json` 의 `rule_overrides` 를 무시하는지 보는 줄이 없다. 9b 는 **최상위 오배치**만 본다 | **진짜다. Validation 9d + 표본 1건 신설.** `fixtures/ground-override-off/work.json` 은 `ground-promotion` 과 **딱 한 가지**(`rule_overrides: {"GROUND-LABEL-PROMOTION":"off"}`)만 다르다. 2번(exit 1)과 9d(exit 1)의 차이가 곧 하한의 유무다 |
| test/MEDIUM ×2: `Validation 1` 의 식별자 확인은 `[GP7]` 이 **정말 충돌쌍을 보는지**까지는 증명하지 못한다 | **부분 흡수 + 한계 명시.** 기계가 판정할 수 없다 — 판정하려면 테스트의 테스트가 필요하고 그것도 같은 문제를 갖는다. 대신 **가장 중요한 두 케이스만 운영 경로에서 다시 증명**한다(9c·9d). 나머지는 수와 목록까지가 한계이고, 그 한계를 Validation 1 옆에 적었다. **더 넓게 주장하지 않는다** |
| test/MEDIUM: Task 9 의 `next.md` 승인 검사(`approvals.some(...)`)에 end-to-end 검증이 없다 | **부분 흡수.** `next.md` 는 markdown 지시문이라 명령으로 단정할 수 없다(§명령의 실행 형태). Task 11 이 **승인 없이 넘어가려 할 때 거부되는 것을 1회 관측하고 출력을 기록**하게 했다. 사람 관측이지 자동 판정이 아니고, 그렇게 적었다 |
| test/MEDIUM: Task 6 의 이관 확인이 **고립된 단위 test** 로는 없다 | **반려.** Validation 11 이 그것을 본다 — 심사자 본인이 같은 문단에서 그렇게 적었다(*"Validation #11 does test it"*). 실제 과제 맥락이라 단위 test 가 아니라는 것이 지적인데, 이 저장소에는 단위 test 프레임워크가 없고(`selftest()` 의 `A(cond,msg)` 가 전부) 이관은 `/pccp:ground` 실행의 부수효과다. 고립 단위로 만들려면 명령 실행을 흉내 내는 하네스가 필요하고, 그것은 UI13 이 금지한 "쓸모 확인 전 자동화" 다 |

> **반환 규약 위반이 네 라운드 연속이다.** `test` 는 이번에도 CRITICAL 2건이 있으니 `fail` 이 규약대로다 —
> 위반은 R7 security, R8 architect, R10 test 였다. 이번 라운드가 남긴 관측은 다른 것이다:
> **셋이 통과한 라운드에서도 남은 하나가 진짜 CRITICAL 을 낸다.** 3/4 는 "거의 다 됐다" 가 아니라
> "세 렌즈가 못 보는 것을 네 번째가 본다" 는 뜻이다.

## R10 지적 처리 (L2 패널 1 pass / 3 fail, 8건)

**`architect` 가 10라운드 만에 처음 통과했다.** R9 에서 고친 `Validation` 블록이 그 축을 닫았다 —
심사자가 인용을 다시 세고 `set -e`·`expect_exit`·9b·11 을 확인한 뒤 findings 0건으로 pass 했다.
대신 `security` 가 2연속 통과를 깨고 fail 로 돌아섰고, 지적은 하나인데 **진짜다**.

| 지적 | 처리 |
|---|---|
| security/HIGH: 조건 A 가 읽는 **입력 봉투**와 읽으면 안 되는 **사전등록**이 같은 문서에 들어 있다. 봉투를 읽으라고 해 놓고 그 문서에 예상 산출이 같이 있으면, A 는 기대값을 보고 재현할 수 있다 | **진짜다. 파일을 둘로 쪼갰다.** `docs/2026-09-01-fc-coupon-a-envelope.md`(A 가 **읽는다**)와 `docs/2026-09-01-fc-coupon-ab-leakage-control.md`(통제 절차 + 사전등록. A 가 **읽지 않는다**). 후자를 §Task 8 의 "읽지 않는 것" 목록에 명시적으로 넣었다. 누출 탐지가 성립하려면 기대값이 A 의 시야 밖에 있어야 한다 — 이전 판은 그 분리를 하지 않고 탐지를 주장했다 |
| invariant/CRITICAL: `Validation 7`(판본 대조)이 인수 게이트가 아니다 — §Acceptance 첫 문장이 *"Validation 9·10 이 인수다"* 라고 적었다 | **문구 결함이다. 흡수.** 인수는 `Validation` **12개 전부**이고 `set -e` 라 7번이 실패하면 거기서 멈춘다. 9·10 을 특기한 것은 *"체크박스로는 흉내 낼 수 없는 항목"* 이라는 뜻이었는데, 문장이 "나머지는 인수가 아니다" 로 읽혔다. 다시 썼다 |
| invariant/CRITICAL·HIGH ×2: 승인 시점과 Task 13 해시 각인 사이에 본문을 고칠 수 있다. 그 창을 막는 강제가 없다 | **위협 모델 밖. §위협 모델에 행을 추가해 명시했다.** 이유 셋. (1) UI14 — v0 은 1인 로컬이고 승인자와 작성자가 같은 사람이다. 자기 승인을 자기가 무르는 것을 하네스가 막을 수는 없다. (2) UI4 — 훅이 v0 밖이라 파일 잠금 장치가 없다. (3) **그리고 그 창은 이미 하네스 밖에서 닫혀 있다** — 이 계획을 승인하는 게이트가 심사 직전에 `reviewed_plan_hash` 를 계산해 결정에 결속하고, 본문이 바뀌면 승인 자체가 거부된다. 계획 안에 같은 장치를 하나 더 만드는 것은 판정 규칙 3(축이 안 덮인다고 검사 장치를 붙이지 마라)이 금지한 그것이다 |
| test/MEDIUM: §R8 처리 표가 아직 `N >= 19`(신규 13)라고 적어 `Validation 1` 의 23 과 어긋난다 | **흡수.** 같은 문서 안의 두 수가 다르면 어느 쪽이 참인지 구현자가 알 수 없다. R8 행에 "R9·R10 에서 23 으로 올랐다" 를 덧붙였다 |
| test/MEDIUM: `Validation 1` 은 **수만** 본다. 지정된 케이스를 다른 것으로 바꿔치기해도 23건이면 통과한다 | **흡수.** 케이스마다 안정된 식별자를 붙인다 — Task 2 는 `[T2a]`~`[T2e]`, Task 3 은 `[GP1]`~`[GP12]`. `Validation 1` 이 그 17개가 출력에 **전부 있는지** 확인한다. 수와 목록 둘 다 봐야 바꿔치기가 걸린다 |
| test/LOW: `insuniverse-temp/...` 경로가 이 작업공간에 없다 | **흡수(표기).** 다른 저장소다. 인용 옆에 **저장소 밖**임을 적었다. 인용문 자체는 PRD §Evidence 에 그대로 있다 |

> **반환 규약 위반 2건이 또 나왔다.** `test` 는 MEDIUM 2 · LOW 1 로 `fail` 을, `security` 는 HIGH 1건으로
> `fail` 을 냈다. 후자는 규약대로다. 전자는 *"HIGH·CRITICAL 만 fail 을 강제한다"* 를 어겼다.
> R7·R8 에 이어 **세 라운드 연속**이다 — `decide` 가 심사자의 자기보고 verdict 를 blocking 으로 세므로,
> 이 게이트에서 quorum 을 실제로 정하는 것은 findings 의 심각도가 아니라 **심사자가 규약을 지키는지**다.
> 계획의 결함이 아니라 게이트의 관측된 성질이므로 기록만 남긴다.

## R9 지적 처리 (L2 패널 1 pass / 3 fail, 13건)

**3인이 서로 모른 채 같은 결함 하나를 짚었다 — `Validation` 블록이 아무것도 단정하지 않는다.**
architect CRITICAL 2건, invariant CRITICAL 3건, test HIGH 1건이 전부 여기서 나왔다. 진짜다.

이전 판의 2~5번은 `node lint.mjs …; echo "exit=$?"   # 1` 이었다. `echo` 가 항상 0을 내므로
**lint 가 무엇을 반환하든 블록은 그대로 흘러간다.** 8번은 규칙 목록을 출력하고 기대값을 주석에만
적었다. `set -e` 는 §실행 순서 산문에만 있고 블록에는 없었다. 셋을 합치면 **Task 2·3 의 검사 코드를
한 줄도 구현하지 않아도 Validation 이 전부 통과한다.** 이 계획이 인수의 근거로 삼은 것이
`Validation` 블록인데(§Acceptance 첫 문장), 그 블록이 스스로를 통과시키고 있었다.

invariant 의 마지막 문장이 정확하다 — *"1번은 `||` 로 제대로 처리한다. 쓸 줄 알면서 2~5번에 안 쓴
것이니 실수가 아니라 선택으로 읽힌다."* 실수였고, 이제 `set -e` + `expect_exit` 로 전부 단정한다.

| 지적 | 처리 |
|---|---|
| architect/CRITICAL · invariant/CRITICAL: `set -e` 가 산문에만 있고 블록에 없다 | **흡수.** 블록 첫 줄에 넣었다 |
| architect/CRITICAL · invariant/CRITICAL: 2~5번이 `; echo "exit=$?"` 라 종료 코드를 검사하지 않는다 | **흡수.** `expect_exit <기대> <설명> -- <명령>` 도우미를 만들고 2~5·9b 를 전부 이 형태로 바꿨다 |
| architect/MEDIUM · invariant/CRITICAL: 8번이 출력만 하고 단계 밀림을 판정하지 않는다 | **흡수.** 허용 단계 집합(`0-근거`·`1-제목`) 밖의 규칙이 나오면 실패, 미지 검사 종류가 나와도 실패, `TITLE-ABSTRACT` 가 안 돌아도 실패 |
| test/HIGH: 9번은 `assertRulesSane` 을 **직접 불러** 던지는지만 본다. `lint()` 진입부에 배선됐다는 증명이 아니다 | **흡수.** **9b 신설** — 규칙집을 잠깐 오염시켜 `--work` 경로에서 **exit 2** 가 나오는지 본다(trap 으로 복원). 9번 통과 + 9b 실패가 가능하고, 그때 실패해야 한다 |
| invariant/HIGH: 10번이 `condition_a_status` 의 **존재와 소속만** 보고 판정이 실제로 있었는지는 안 본다 | **부분 흡수.** `condition_a_reason` 20자 이상을 같이 요구한다. **판정이 옳은지는 여전히 확인하지 않고, 확인한다고 주장하지도 않는다**(§명령의 실행 형태에 이미 적었다). 확인하는 것은 "대조를 하고 결과를 적었는가" 까지다 |
| test/MEDIUM: 4번이 `2-구성` 만 돌아 `0-근거` 추가가 기존 표본을 깼는지 못 본다 | **흡수.** 같은 표본을 `0-근거` 로도 돌린다(exit 0 기대). 이 표본에는 `grounds` 키가 없어서, 새 검사가 없는 키를 배열로 가정하면 여기서 죽는다 |
| test/MEDIUM: `norm()` 의 `String(s ?? "")` 규정을 잡는 selftest 케이스가 없다 | **흡수.** Task 3 에 케이스 (12) 추가 — `kind`·`source`·`text` 가 없거나 `null` 이어도 `TypeError` 없이 `0:` 로 직렬화. 케이스 총계 11 → 12, Validation 1 하한 22 → 23 |
| test/MEDIUM: Task 6 의 `_previous.grounds` 이관 확인이 본 블록에 없다 | **흡수.** **Validation 11 신설** — `.pccp/fc-coupon-b/work.json` 의 `_previous.grounds` 가 비어 있지 않은지 본다. 이관이 안 돌면 승격 검사가 영영 첫 라운드로 보여 아무것도 안 막는다 |
| architect/LOW: `closure_reason` 인용이 `73-103` 인데 설명 주석이 `72` 에서 시작한다 | **흡수.** `72-103` 으로 고쳤다 |

> **security 가 2라운드 연속 통과했다**(R8·R9). 이번에는 findings 0건으로 명시적 pass 다.
> 나머지 셋이 낸 13건 중 **9건이 `Validation` 블록 하나**를 향했다 — 서로 다른 렌즈가 같은 곳을
> 짚으면 그것은 취향이 아니라 결함이다.

## R8 지적 처리 (L2 패널 2 pass / 2 fail, 9건)

**`invariant` 가 5라운드 만에 처음 통과했다.** `security` 도 통과. 오라클 판정은 `divergent` —
quorum 3 에 2.

| 지적 | 처리 |
|---|---|
| test/HIGH: Task 3 이 **"케이스 11건" 이라 적고 여덟 개만 열거**한다. 여덟 개만 만들면 총계 19 로 Validation 1 의 하한 22 에 걸려 실패한다 | **진짜다. 내 산술 오류.** (9)(10)(11) 을 실제로 열거했다. 이전 라운드에서 추가한 줄이 조용히 안 들어갔고, 수와 열거가 어긋나면 구현자가 어느 쪽이 참인지 알 수 없다 |
| architect/MEDIUM: `norm()` 식을 그대로 옮기면 `kind` 가 없을 때 `TypeError` 로 죽어 "없는 필드는 `0:`" 규정과 어긋난다 | **흡수.** `String(s ?? "")` 로 강제한 뒤 길이를 읽는다고 명시 |
| architect/MEDIUM: 최초 결속 검사와 승격 검사가 **같은 항목에 둘 다 걸리는지** 불명 | **흡수.** 세 판정(승격·최초 결속·형식)을 항목마다 모두 돌리고 위반을 누적한다고 명시. 승격만 구현하면 1라운드 항목이 무검사로 지나간다 |
| architect/MEDIUM: `start.md` 가 `grounds` 를 "읽어 쓴다" 만으로는 순회·선택·빈 배열 처리가 안 정해진다 | **흡수.** `sections[].grounds_ref` 에 대응 `id` 를 적고, 없으면 비우고, `grounds` 가 비면 건너뛴다(막지 않는다) |
| test/HIGH · MEDIUM ×4: `label_promotion`·`assertRulesSane`·`norm()`·`0-근거` 단계가 **현재 코드에 없다** | **반려.** Task 2·3 이 만든다. 3라운드부터 명시적으로 제외한 부류이고, 같은 심사자가 R6 에도 다섯 건을 이 형태로 냈다 |

> **규약 위반 2건 기록.** architect 는 MEDIUM 3건만 내고 `fail` 을 반환했다. 반환 규약은
> *"HIGH·CRITICAL 만 fail 을 강제한다"* 이므로 `pass` 여야 했다. R7 에서는 security 가 같은 위반을 했다.
> `decide` 는 심사자의 자기보고 verdict 를 blocking finding 으로 세므로, 이 위반 하나가 quorum 을
> 그대로 막았다 — **심사자의 규약 위반이 판정을 바꾼다**는 것이 이 게이트의 관측된 성질이다.

## R7 지적 처리 (L2 패널 1 pass / 3 fail, 15건)

**15건 중 8건이 같은 오해 하나에서 나왔다** — architect 3 CRITICAL 과 invariant 5 CRITICAL 이
서로 모른 채 같은 것을 지적했다: *"`ground.md` 산출·`_previous.grounds` 이관·`condition_a_status`
기록을 **어느 도구가** 하는가. Task 6 은 문서만 만든다."*

**내 공백이 맞다.** 이 저장소에서 명령은 모델이 실행하는 markdown 지시문이고 별도 구현 파일이
없다(`start.md` §2 가 이미 그 방식으로 `work.json` 을 만든다). 계획이 그 사실을 한 번도 안 적었다.
**§명령의 실행 형태**를 신설해 "무엇을 누가 쓰는가" 표로 못박았다. 문장 하나가 빠져 8건이 났다.

| 지적 | 처리 |
|---|---|
| architect/CRITICAL ×3 · invariant/CRITICAL ×3: 산출·이관·기록의 구현 담당 부재 | **흡수.** §명령의 실행 형태 신설 + 주체 표 |
| invariant/CRITICAL ×2 · HIGH: `condition_a_status` 가 자동 판정인지 사람 판정인지 불명, 손편집과 구분 불가 | **흡수.** **사람 판정임을 명시**했다. 의미 판정은 규칙으로 안 만든다(`/pccp:learn` 의 "판정할 수 있는 것만 규칙이 된다"). Validation 10 이 확인하는 것은 **값이 기록됐는가**까지이고 판정이 옳았는지는 확인하지 않는다 — 확인할 수 없다고 적었다 |
| architect/HIGH: `label_promotion` 이 `closure_reason` 을 "그대로 미러" 한다는 서술이 부정확 | **흡수.** `prevById` **조회 구조**만 미러하고 비교 연산은 다르다고 좁혔다. 과장이 맞았다 |
| architect/HIGH: `approvals` 질의 로직 미상세(중복·"현재 단계" 의 정의) | **흡수.** `approvals.some(a => a.stage === work.stage)`, 정확 일치, 중복은 재승인으로 통과, "현재 단계" 는 올리기 전 값 |
| security/MEDIUM ×2: `kind` 값 자체가 fail-closed 로 검증 안 됨 · 케이스 수 표기(8건)와 실제(9건) 불일치 | **흡수.** `kind` 도 미지 값이면 위반. 케이스를 11건으로 정정하고 query 경로 주입(10)·미지 `kind`(11) 추가. Validation 1 의 하한도 19 → 22 로 |
| invariant/CRITICAL·HIGH ×2: 검증 순서가 강제되지 않는다 / 순서를 어기면 엉뚱한 이유로 실패한다 | **반려.** §실행 순서가 *"강제 장치가 아니라 규약"* 이라고 **먼저** 적었고 UI4 로 훅은 v0 밖이다. 3라운드 연속 같은 재기술이며 사유가 반박되지 않았다 |

> security 는 MEDIUM 2건으로 `fail` 을 냈다. 반환 규약은 *"HIGH·CRITICAL 만 fail 을 강제한다"* 이므로
> 규약 위반이다. 지적 자체는 유효해서 둘 다 흡수했다.

## R6 지적 처리 (L2 패널 **2 pass** / 2 fail, 11건)

architect·security 가 지적 0건으로 통과했다. 남은 둘의 11건 중 **진짜는 둘**이고, 나머지 아홉은
계획이 이미 선언하고 사유를 붙인 한계의 재기술이다.

**흡수 (2건)**

| 지적 | 처리 |
|---|---|
| test/CRITICAL: `--selftest` 는 **아무것도 안 고친 코드에서도 통과한다**. Validation 1 이 Task 2·3 완료를 증명하지 못한다 | **진짜다.** Task 2(e) 신설 — `selftest()` 가 마지막 줄에 `자체 점검 통과 (N건)` 을 찍고, Validation 1 이 하한을 단정한다. 이제 케이스를 안 늘리면 Validation 1 이 실패한다. **당시 하한은 19(기존 6 + 신규 13)였고, R9 에서 23(신규 17)으로, R10 에서 식별자 목록 확인이 더해졌다 — 현재 값은 §Validation 1 이 정본이다** |
| invariant/HIGH: Validation 7 의 `awk '{print $3}'` 는 매치가 3필드가 아니면 조용히 빈 값을 낸다 | **진짜다.** `sed -E 's/^.* @ //'` 로 해시만 직접 캡처하고, 형태를 `case` 로 다시 단정한다 |

**반려 (9건) — 사유를 적는다**

| 지적 | 반려 사유 |
|---|---|
| test ×5: `norm()`·`--hash-plan`·`assertRulesSane`·selftest 케이스가 **현재 코드에 없다** | 계획서다. Task 2·3 이 만든다. 심사 프롬프트가 명시적으로 제외한 부류이고, 1라운드에도 같은 부류를 5건 중 4건 냈다 |
| test/MEDIUM: fixture 가 아직 없어 Validation 2 가 "엉뚱한 이유로" 실패할 수 있다 | Task 4 가 만들고 §실행 순서가 Task 4 → Validation 2 를 명시한다. 순서대로 돌면 발생하지 않는다 |
| invariant/CRITICAL·HIGH ×2: **Validation 을 아예 안 돌리면 강제가 없다** | 계획이 §실행 순서에 *"강제 장치가 아니라 규약이다"* 라고 **먼저 적었다**. 훅은 UI4 로 v0 범위 밖이고 승격 카드는 PRD §Out of scope 에 이미 있다. 반박이 아니라 재기술이다 |
| invariant/MEDIUM: GA4 measurement contract 가 linter 에 없어 `work.json` 직접 편집으로 우회된다 | §위협 모델이 **의도적 비-게이트**로 선언했다(UI13). 그리고 작성자의 직접 편집은 UI14 로 위협 모델 밖이다. 두 선언 모두 반박되지 않았다 |
| invariant/LOW: "계획이 fail-open 2건을 올바로 고친다" | 결함 주장이 아니다 |

> 이 라운드에서 심사의 수확이 급격히 줄었다 — 11건 중 2건. 남은 것은 **계획이 선언한 한계를 다시
> 적는 것**뿐이고, 그것은 계획을 고쳐서 없앨 수 있는 종류가 아니다.

## R5 지적 처리 (L2 패널 0 pass / 4 fail, 15건)

CRITICAL 2건이 모두 진짜였다. 둘 다 **내가 계획에 쓴 문장과 계획의 다른 부분이 어긋난 것**이다.

| 지적 | 처리 |
|---|---|
| test/CRITICAL: 조건 A 가 저장소를 **읽지 않는다**면서 같은 저장소의 `.pccp/fc-coupon-a/` 에 **쓴다** | **흡수 — 읽기와 쓰기를 구분 안 한 잘못.** 통제 대상은 "아는 결론이 입력으로 새는 것" 이지 산출물 위치가 아니다. Task 8 에 읽지 않는 목록·읽는 목록·쓰는 곳을 따로 적었다 |
| architect/HIGH: `_previous.grounds` 이관을 **어느 태스크도 안 맡는다**. 빠지면 승격 검사가 영영 첫 라운드로 보인다 | 담당을 `/pccp:ground`(Task 6)로 명시. 재실행 시 새 `grounds` 를 쓰기 **전에** 옮긴다. Task 11 이 2라운드에서 실제로 도는지 확인 |
| test/MEDIUM: Validation 9 가 `assertRulesSane` 미export 로 인한 `TypeError` 를 "가드가 던졌다" 로 오독한다 | `typeof` 를 먼저 단정하고, `TypeError` 는 실패로 분류하도록 고쳤다. **좋은 지적이다 — 검사기가 자기 부재를 통과로 읽는 형태였다** |
| security/MEDIUM: 경로 검사가 `kind:"passage"` 에만 걸려 `kind:"query"` 로 절대 경로 우회 가능 | 두 `kind` 모두 검사. `query` 는 `NAME:식별자` 꼴만 허용(경로 구분자·드라이브 문자 금지). 케이스 (8)(9) 추가 |
| architect/MEDIUM ×2: `ground.md` 의 생성 주체·시점·담는 범위가 미지정이고 §Files to Change 서술과 어긋난다 | `/pccp:ground` 가 같은 실행에서 파생. 범위는 현재 `grounds` + 직전 대비 변화 열 1개. 2라운드 전 이력은 M3 원장의 일 |
| architect/MEDIUM: `next.md` 가 `0-근거` 완료를 **어떻게** 확인하는지 미상세 | `work.json.approvals` 에 현재 단계 승인 항목이 있는지 본다. 형식은 `next.md` §1 이 이미 정한 `{stage, at, note}` |
| invariant/CRITICAL: Task 13 전까지 PRD `Plan` 이 해시 없이 있다 | `경로 @ pending` 으로 적는다. Validation 7 이 `pending` 을 **실패로** 판정해 미각인 상태가 통과로 안 샌다 |
| invariant ×5 (HIGH·MEDIUM): 순서 강제 장치가 없다 / 검증이 조건부가 아니다 / 순환 의존 | **§실행 순서와 검증 순서** 신설 — 태스크는 번호 순, Validation 은 `set -e` 로 위에서 아래, 선행 관계 3줄 명시. **강제 장치가 아니라 규약임을 같이 적었다**(UI4) |

> 반려 없음. 15건 중 형식적 재기술은 있었으나 전부 어딘가 고칠 데가 있었다.

## R4 지적 처리 (L2 패널 1 pass / 3 fail, 7건)

security 는 2라운드 연속 pass. 나머지 셋의 지적 중 **가장 값나간 것은 이 계획 안의 모순**이었다.

| 지적 | 처리 |
|---|---|
| architect/MEDIUM: *"건너뛰면 입력이 비어서 막힌다"* 고 적었는데 **같은 계획이 빈 `grounds` 를 통과시킨다.** 막는 규칙이 없다 | **흡수 — 내 계획의 자기모순이었다.** 사실 0건 허용(PRD §Scope 7)과 "grounds 비면 차단" 은 양립 불가다. Task 9 에 정정을 적었다: 막는 것은 규칙이 아니라 **단계 승인**이고, `stage` 를 손으로 고치면 우회된다는 한계까지 적었다 |
| architect/HIGH: `/pccp:ground` 산출이 어디로 가서 `start.md` 가 무엇을 읽는지 미지정 | Task 6 에 **산출 경계** 신설 — 정본은 `work.json.grounds`, `ground.md` 는 파생본, 라운드 전환 시 `_previous.grounds` 이관. 이관이 빠지면 승격 검사가 영영 첫 라운드로 보인다 |
| invariant/CRITICAL: Task 1 이 Task 2(d) 가 만드는 `--hash-plan` 을 쓴다 — 앞 태스크가 뒤에 의존 | **Task 13 신설.** 해시 각인을 맨 마지막으로 옮겼다. 앵커는 본문이 고정된 뒤에 박는 것이 맞기도 하다 |
| test/MEDIUM: 정상 fixture 만 돌리는 검증은 `assertRulesSane` 이 도는지 증명 못 한다 | **Validation 9 신설** — 가드를 직접 불러 **던지는지** 확인. `assertRulesSane` 을 `export` 한다 |
| invariant/CRITICAL·HIGH ×3: 체크박스는 구현 전에도 칠 수 있다 / Validation 7 을 안 돌려도 승인된다 | **부분 흡수.** 문서 안의 체크로 이걸 막을 수는 없다 — 판정을 **사람의 표시에서 명령의 출력으로** 옮겼다. Acceptance 머리에 "체크가 인수가 아니다" 를 박고 **Validation 10** 을 신설해 산출물 존재로 완주를 판정한다. `.pccp/fc-coupon-{a,b}/` 는 실제 과제를 돌려야만 생긴다 |

> 남는 한계를 적어 둔다: 훅이 없으므로(UI4) Validation 을 **아예 안 돌리는 것**은 여전히 막지 못한다.
> v0 이 가진 것은 "돌리면 거짓말을 못 한다" 까지다. 이 한계는 훅 승격 카드로 §Out of scope 에 이미 있다.

## R3 지적 처리 (L2 패널 1 pass / 3 fail, 9건)

security 는 pass. 나머지 셋이 같은 것을 지적했다.

| 지적 | 처리 |
|---|---|
| architect/CRITICAL · test/HIGH · invariant/CRITICAL: `receipt/cli.js hash-plan` 이 저장소에 없고 만드는 태스크도 없다 | **흡수. 단 진술된 이유는 틀렸다** — 그 도구는 존재하고 동작한다(MCCP 플러그인 캐시). 심사자는 저장소 안만 볼 수 있어 못 찾았다. 그런데 **판정은 맞다**: PCCP 는 MCCP 와 별개 제품이고(절대규칙 1) 부품 채용에는 사유가 필요한데(UI3) 사유가 없었다. MCCP 없는 사람에게 이 계획은 검증 불가능해진다. `lint.mjs --hash-plan` (Task 2d)로 교체 |
| invariant/CRITICAL: 판본 결속 검증이 자동 게이트 없이 사람 눈에만 의존한다 | Validation **7번** 신설 — PRD 에서 읽은 해시와 재계산값을 명령이 대조하고 불일치면 exit 1 |
| invariant/HIGH: 단계 동기화 검사가 `--selftest` 에서만 돌아 운영 실행이 표류를 못 본다 | Task 2(c) 를 `selftest` 에서 **`lint()` 진입부**로 옮겼다. 어기면 exit 2(실행 실패 ≠ 통과) |
| invariant/HIGH: 최상위 `blocking_axis` 오배치를 selftest 만 잡아서 운영에서 우회된다 | 같은 `assertRulesSane` 에 셋째 검사로 포함. 매 실행마다 돈다 |
| test/MEDIUM: 현재 selftest 규칙에 `born_from` 이 없어 (b) 케이스가 아무것도 검사 못 한다 | Task 2 Validate 에 "테스트 규칙은 `born_from:{blocking_axis}` 를 갖춘 완전한 형태로" 명시 |
| test/LOW: `0-근거` 삽입의 단계 밀림 회귀가 검증에 명시 안 됨 | Validation **8번** 신설 — `1-제목` 에서 규칙별 발화를 찍어 대조 |
| invariant/MEDIUM: 누출 통제가 spoof 가능한 git 시각에 의존한다 | 시각을 **보조 확인으로 강등**. 유효성 판정은 내용 대조이고, 결과가 `condition_a_status` 에 기록된다 |
| invariant/MEDIUM: A 무효를 표시하는 기계 판독 가능한 자리가 없다 | `.pccp/fc-coupon-a/work.json` 의 `condition_a_status` 필드 신설. Task 10 이 쓰고 **Task 12 가 읽는다** |

## R2 지적 처리 (L2 패널 1 pass / 3 fail, 4건)

R2 는 4건 전부 흡수했다. 반려 0건 — architect 는 인용 좌표를 재검증하고 pass 했다.

| 지적 | 처리 |
|---|---|
| security/HIGH · architect/LOW: 증거 정규화가 구분자 없는 단순 연결이라 충돌한다. `{passage,"docs/a",".mdexample"}` 와 `{passage,"docs/a.md","example"}` 가 같은 문자열이 된다 | §자료 구조를 **길이 접두 직렬화**로 교체. Task 3 검증 케이스 (7) 이 그 충돌쌍을 실제로 넣는다 |
| test/HIGH: `blocking_axis` 필드가 `born_from` 안인지 최상위인지 미지정. 갈리면 override 보호가 안 걸리면서 검사는 통과한다 | Task 2(b)·Task 5 양쪽에 **`born_from` 안**으로 고정하고 JSON 예시를 붙였다. Task 5 검증에 **최상위에 잘못 놓인 `blocking_axis` 를 잡는 케이스** 추가 |
| invariant/HIGH: PRD 의 `Plan` 칸이 경로만이라 계획 판본 표류를 아무도 안 잡는다 | Task 1 을 `경로 @ <hash>` 로 바꾸고, 검증을 경로 검색이 아니라 **해시 대조**로 교체 |
| security/MEDIUM: `evidence_ref.source` 경로 형식 미규정 — 절대 경로가 커밋된 원장에 실린다 | §자료 구조에 형식 규정(저장소 상대 POSIX 또는 이름 붙은 데이터소스), Task 3 에 집행과 케이스 (8) 추가 |

> security 가 인용한 *"이 저장소에 절대 `cwd` 유출로 재봉인한 선례가 있다"* 는 이 저장소에서 확인되지
> 않는다 — 근거 없는 문장이다. 지적 **자체는** 유효해서 흡수했지만, 그 선례 주장은 채택하지 않는다.
> PRD §Evidence 의 자체 실측(18건 중 WRONG 4 · NO SOURCE 2)이 그대로 재연됐다.

## R1 지적 처리 (L2 패널 4/4 fail, 19건)

**흡수 — 계획을 고쳤다**

| 지적 | 처리 |
|---|---|
| architect ×4: 인용 좌표 4건이 틀렸다 | 실측 재확인 후 전부 정정 (CHECKS 22-104 · closure_reason 73-103 · selftest 178-229 · 첫 규칙 18-38). **이 저장소가 막기로 한 3대 축 중 "인용의 실재 여부" 를 계획 자신이 어겼다** |
| security/CRITICAL: `rule_overrides` 로 새 block 규칙을 끌 수 있다 | Task 2(b) 신설. `blocking_axis` 규칙은 override 무시 |
| invariant/CRITICAL: 미지 check type 이 조용히 통과한다 | Task 2(a) 신설. `:152` 의 `&& !r.error` 제거 |
| test/HIGH · invariant/CRITICAL: fixture 를 만드는 태스크가 없다 | Task 4 신설. Files to Change 표에 `Task` 열을 붙여 고아 산출물이 못 들어오게 |
| architect/MEDIUM: `evidence_ref` 불변식이 승격에서만 걸린다 | Task 3 의 "최초 결속 위반" 으로 닫음 |
| architect/MEDIUM · invariant/MEDIUM: `STAGE_ORDER` 와 `rules.stages` 동기화 검증 없음 | Task 2(c) 신설 |
| invariant/MEDIUM: `grounds` 스키마와 사다리가 미기재 | §자료 구조 절 신설 |
| architect/LOW: `STAGE_ORDER` 가 단독 진리원이라는 서술이 과장 | Patterns 표에서 `STAGE_ORDER`(선후)와 `rule.stage`(시작점)의 역할을 나눠 적음 |
| security/HIGH: `evidence_ref` 가 실재하는 증거를 가리키는지 검증 안 함 | 부분 흡수. `text` 비어 있음은 Task 3 이 막는다. **원문 대조까지는 v0 밖** — PRD Q6 이 아직 열려 있고, 차단선을 첫 과제에서 인용이 몇 건 나오는지 본 뒤 정하기로 했다 |

**반려 — 고치지 않는다. 사유를 §위협 모델에 적었다**

| 지적 | 반려 사유 |
|---|---|
| invariant/CRITICAL: "검사 구현 코드가 제공되지 않는다" | 계획서에 코드가 없는 것은 결함이 아니다. Task 2·3 이 동작과 검증 케이스를 규정하고, 구현은 `/mccp:prp-implement` 의 일이다 |
| invariant/CRITICAL: "measurement contract 가 게이트로 안 막힌다" | 의도한 설계다. UI13 + 판정 규칙 3·4 — 선례 없는 것은 문서 형식으로 먼저 만든다. **R1 은 근거가 계획에 안 적혀서 지적됐고, 이제 §위협 모델에 적혔다** |
| security/HIGH: `_previous` 를 작성자가 위조할 수 있다 | UI14. v0 은 1인 로컬이고 작성자가 사용자다. 자기 원장 위조는 하네스가 막을 대상이 아니다 |
| security/MEDIUM: `rules.json` 무결성 미검증 | 같은 이유. git 이 이력을 갖는다. 서명은 부품 채용이라 §외부 부품 채용 판정을 거쳐야 한다 |
| security/MEDIUM: 조건 A 격리가 불가능하다 | 계획이 이미 그렇게 적었다. 새 정보가 아니다 — Task 8 은 차단이 아니라 **탐지** 장치다 |
| invariant/HIGH: "selftest 케이스가 이름만 있고 코드가 없다" | 위와 같음. 계획은 케이스의 **판정 기준**을 적는다 |
| invariant/HIGH: "규칙 활성화가 `STAGE_ORDER` 커밋 순서에 의존" | Task 2·3 이 같은 파일의 한 커밋이다. 순서 문제가 성립하지 않는다 |
| invariant/MEDIUM: "Q5 예외를 강제하는 게이트가 없다" | 부분 반려. Task 5 의 무결성 케이스가 `block` + `hits<2` 인데 `blocking_axis` 없는 규칙을 잡는다. 그 이상(예외 남용 자체의 판정)은 사람의 일이다 |
| test ×4: 계획의 주장을 그대로 옮겨 적은 항목 | 결함 주장이 아니다. `refutationAttempted` 없이 계획 문장을 finding 으로 재기술한 것 |

## Acceptance

**체크 표시가 인수가 아니다. `Validation` 블록 23개(0~16 + 2b·5b·7b·9b·9c·9d)가 **전부** 인수다.** 블록은 `set -e` 로
돌아서 어느 하나가 실패하면 거기서 멈춘다 — 7번(판본 대조)도, 9b(무결성 배선)도 예외가 아니다.
R4 invariant 가 "체크박스는 구현 전에도 칠 수 있다" 를 세 번 지적했고, 문서 안의 체크로는 그것을
막을 수 없다 — 막는 방법은 **판정을 사람의 표시에서 명령의 출력으로 옮기는 것**뿐이다. 아래 목록은
무엇을 봐야 하는지의 안내이고, 완료 여부는 그 23개가 전부 통과하는 것으로 정한다.
**9·10 을 아래에서 따로 언급하는 것은 "체크박스로는 흉내조차 낼 수 없는 항목" 이라는 뜻이지
나머지가 인수가 아니라는 뜻이 아니다**(R10 invariant/CRITICAL — 이전 문장이 그렇게 읽혔다). 특히 **Validation 10 은 Task 10~12 를 실행하지
않으면 통과할 수 없다** — `.pccp/fc-coupon-{a,b}/` 는 실제 과제를 돌려야만 생긴다.

- [ ] Q1·Q2·Q5 가 PRD 에서 닫히고, Milestone 1 행이 `in-progress` + 이 계획 경로를 가리킨다
- [ ] **미지 검사 종류 + `block` 이 실제로 막는다** (Task 2a — 지금은 통과한다)
- [ ] **`blocking_axis` 규칙이 `off` override 를 무시한다** (Task 2b — 지금은 꺼진다)
- [ ] `STAGE_ORDER` 와 `rules.stages` 불일치를 어서션이 **실제로 잡는 것을 한 번 확인**했다
- [ ] `--selftest` 가 새 케이스 17건 포함해 통과 (Task 2 의 5건 + Task 3 의 12건). Validation 1 이 수를 단정한다
- [ ] **규칙집 무결성이 운영 실행(`--work`)에서 확인된다** — `assertRulesSane` 이 규정한 **조건 셋 전부**가 exit 2 로 확인된다: 단계 불일치(1) · `rules.stages` 키 집합 불일치(2) · 최상위 `blocking_axis`(3)
- [ ] `--hash-plan` 이 PCCP 자신의 도구로 존재하고, MCCP 설치 없이 Validation 7번이 돈다
- [ ] 무근거 라벨 승격이 exit 1 로 막힌다 — fixture 1회(Validation 2)**와 실제 과제 1회(Validation 12, 막힌 시점의 사본을 재실행)**
- [ ] 증거를 교체한 승격은 통과한다 (거짓 양성 아님)
- [ ] **빈 `grounds` 로 `0-근거` 를 통과할 수 있다** — 금지되는 것은 승격뿐
- [ ] 최초 결속에서 `실측 관측` + 빈 증거가 막힌다
- [ ] **증거 정규화가 충돌쌍을 서로 다른 증거로 판정한다** (Task 3 케이스 7 — 단순 연결이면 실패)
- [ ] `evidence_ref.source` 의 절대 경로·`..` 가 막힌다
- [ ] **PRD `Plan` 칸의 해시가 `--hash-plan` 재계산값과 일치한다** (Validation 7번이 명령으로 판정)
- [ ] 조건 A 의 `condition_a_status` 가 기록되고, Task 12 의 채점이 그 값을 인용한다
- [ ] 최상위에 잘못 놓인 `blocking_axis` 를 무결성 케이스가 잡는다
- [ ] 핵심 주장이 **파일 경로가 아니라 passage 또는 측정 질의**에 결속돼 있다 — **상위 라벨(`문서화된 규칙`·`실측 관측`) 전건**이 그렇다 (Validation 5b). 하위 라벨은 결속을 요구하지 않는다
- [ ] 승인 없이 단계를 올리려 할 때 `next.md` 가 **거부하는 것을 1회 관측**하고 출력을 `.pccp/fc-coupon-b/approval-refusal.txt` 에 기록했다 — **파일의 존재는 Validation 16 이 판정하고, 관측이 성실했는지는 판정하지 않는다**(§위협 모델의 표)
- [ ] Task 7 의 템플릿 3종이 자기 규정 문장과 표 구조를 갖췄다 (Validation 15) — **구조까지이고 내용의 쓸모는 사람이 본다**
- [ ] `ground.md` 에 불활성 증거 규약과 GA4 contract 선행 조건이 **적혀 있다** (Validation 13) — 적혀 있음이지 지켜짐이 아니다
- [ ] **이번 실행이 승인을 건너뛰지 않았다** — `.pccp/fc-coupon-b/work.json` 의 `approvals` 에 `0-근거` 항목이 있다 (Validation 14). 일반 보장이 아니라 이번 실행에 대한 반증이다
- [ ] 작업 이름의 경로 탈출 규칙이 세 명령 본문에 **적혀 있다** (Validation 13) — **적혀 있음이지 지켜짐이 아니다**(§위협 모델의 표)
- [ ] **`sections[].grounds_ref` 가 전부 배열이고 끊어진 참조가 없다** (Validation 10 — 대응이 없으면 빈 배열)
- [ ] **PRD 의 Plan 경로 문자열이 Task 1·13 에서 동일하다** — Validation 7 이 "없다" 와 "다르다" 를 구분해 말한다
- [ ] 조건 A·B 산출물이 각각 존재하고, 인용률 **기준선 수치**가 PRD Success Metrics 에 기입됐다
- [ ] dogfood 채점 3항목 × 근거 문장이 A·B 양쪽에 기록됐다
- [ ] §Scope 1b 의 "첫 대리물이 무엇이었어야 했나" 1줄이 `.pccp/fc-coupon-b/score.md` 의 같은 이름 절에 기록됐다 (Validation 16)
- [ ] 근거 원장의 정본이 `work.json.grounds` 이고 `ground.md` 는 파생본임이 `ground.md` 명령에 적혀 있다
- [ ] 라운드 전환 시 `_previous.grounds` 가 옮겨진다 (없으면 승격 검사가 영영 안 돈다) — **Validation 11 이 1라운드 스냅샷과 내용 대조로 판정**한다. **사실 0건(`[]`)도 정상 이관으로 통과한다**
- [ ] **Validation 9 가 무결성 가드의 실제 발화를 확인한다** (정상 fixture 통과 ≠ 가드 작동)
- [ ] **Validation 10 이 산출물 존재로 완주를 판정한다** (체크 표시 ≠ 완주)
- [ ] **`Validation` 블록이 종료 코드를 실제로 단정한다** — `set -e` + `expect_exit`. 검사를 구현하지 않으면 2~5번이 **실패한다**(이전 판은 통과했다)
- [ ] **Validation 0 이 선행 미완료를 태스크 번호로 말한다** — 순서를 강제하지는 않지만(UI4), 뒤 번호가 엉뚱한 이유로 죽는 것은 막는다
- [ ] **Validation 8 이 단계 밀림을 출력이 아니라 판정으로 잡는다**
- [ ] **Validation 9b 가 운영 경로(`--work`)에서 exit 2 를 확인한다** — 함수 직접 호출 통과 ≠ `lint()` 배선
- [ ] **Validation 9c 가 미지 검사 종류 + `block` 이 운영 경로에서 exit 1 인 것을 확인한다** — selftest `[T2a]` 통과 ≠ `--work` 에서 막힘
- [ ] **Validation 9d 가 `off` override 를 실제 `work.json` 에서 무시하는 것을 확인한다** — selftest `[T2b]` 통과 ≠ 운영 실행에서 무시
- [ ] `condition_a_reason` 에 사전등록 대조의 근거 문장이 남아 있다 (값 하나만으로는 판정 여부를 구분 못 한다)
- [ ] 게이트/경로를 실제로 1회 완주하고 산출물을 확인 (단위 test 통과 ≠ 경로 작동)

**마지막 항목이 이 계획의 핵심이다.** 직전 M1 계획은 `.claude/archive/2026-09-01/` 로 폐기됐는데,
사유는 코드가 틀려서가 아니라 **실제 과제 없이 세워져 Outcome 이 바뀌자 통째로 무효**가 됐기 때문이다.
Task 10~12 가 실행되지 않으면 Task 1~9 만으로는 Milestone 1 이 완료되지 않는다 — PRD 가
*"어떤 prototype 의 완료도 Milestone 1 의 인수가 아니다"* 라고 적었다.

## Codex Adversarial Review

<!-- placeholder: will be replaced by Phase 7.3 -->

## Codex Implementation Review

- 호출: `node C:/Users/madsc/.claude/plugins/cache/mccp/mccp/1.33.1/scripts/lib/codex-invoke.js adversarial-review` (fail-closed Bash wrapper, v0.2.2)
- 라운드 수: 1
- 합치 결론: 구현 전 결정 6건 중 4건이 진짜 결함이다. `assertRulesSane` 을 `lint()` 진입부에 두면 현재 `selftest()` 의 임시 규칙 뭉치(`stages` 없음)가 전부 죽는다 — selftest 뭉치에 `stages` 매니페스트를 채워 흡수한다. `blocking_axis` 하한이 `rule.level` 을 그대로 쓰므로 규칙집에서 `warn` 으로 내리면 보호가 무효가 된다 — `assertRulesSane` 에 `blocking_axis ⇒ level=block` 을 추가한다. `--hash-plan` 의 체크박스 정규화는 전역 치환이 아니라 **줄머리 고정**이어야 하고 CRLF 도 정규화한다. 조건 A 의 격리는 하위 에이전트로 강제되지 않는다 — 경계를 증명할 수 없으므로 대조 전에 무효로 선언한다.
- YAGNI Triage:

  | Finding | Severity | Verdict | Why |
  |---|---|---|---|
  | F1 구현이 작업트리에 없다 | HIGH | REJECT_YAGNI | 구현 **전** 결정을 심사하는 게이트다. 이 라운드에 구현 diff 가 있을 수 없다 |
  | F2 `assertRulesSane` 이 기존 selftest 를 깬다 | HIGH | ACCEPT_NOW | 진짜다. selftest 의 세 규칙 뭉치에 `stages` 매니페스트를 채운다. Task 2 Validate 가 이미 "테스트 규칙을 완전한 형태로 만든다" 고 적었고 같은 조치다 |
  | F3 미지 검사 종류는 exit 2 여야 한다 | HIGH | DEFER_TO_BACKLOG | `warn` 수준 미지 검사가 조용히 지나가는 것은 진짜 구멍이다. 그러나 Validation 9c 가 **exit 1** 을 못박았다 — 여기서 exit 2 로 바꾸면 인수 조건과 정면 충돌한다. 원장으로 이관 |
  | F4 `blocking_axis` 가 `block` 을 강제하지 않는다 | MEDIUM | ACCEPT_NOW | 진짜다. `rule.level` 이 `warn` 이면 Task 2(b) 의 보호가 공회전한다. `assertRulesSane` 에 한 줄 추가 — 새 검사 장치가 아니라 이미 있는 가드의 조건 하나다 |
  | F5 체크박스 전역 치환이 해시를 약화시킨다 | MEDIUM | ACCEPT_NOW | 진짜다. 본문에 인라인 `- [x]` 리터럴이 있다. 줄머리 고정 + CRLF 정규화 |
  | F6 하위 에이전트는 맹검 조건이 아니다 | HIGH | ACCEPT_NOW | 진짜다. 오케스트레이터가 이미 오염됐고 하위 에이전트도 같은 저장소를 읽는다. **대조 전에 `invalidated-leak` 로 선언하고 사유에 경계 미강제를 적는다.** 계획이 허용한 경로다(§위협 모델 — A 무효여도 조건 B 로 M1 충족) |

- Deferred to backlog: 1 → `.claude/plans/codex-findings-backlog.md`
- Open Questions: F3 미지 검사 종류의 `warn` 경로 — severity HIGH, Validation 9c 와 충돌하므로 이 계획에서 닫지 않는다
- Codex session 참조: thread 01a05f85-50bb-7163-809b-fd8f2e644d5e

### Security Reviewer

Task 도구로 `security-reviewer` 를 호출했다(auto-fallback 없음). 대상은 `evidence_ref.source` 의 경로 탈출
차단(Task 3)과 작업 이름 검증(Task 6). 반환: CRITICAL 2 · HIGH 4 · MEDIUM 4.

**여섯 건이 전부 같은 뿌리다 — 계획이 규정한 것이 차단목록(blacklist)이었다.** "절대 경로와 `..` 를
거부한다" 는 규정은 URL 스킴(`file://`·`http://`)·퍼센트 인코딩(`%2F`)·Windows ADS(`x.json:stream`)·
후행 점(`x.md.`)·선행 물결(`~/`)·역슬래시·제어문자를 하나도 안 막는다. 열거로는 끝이 안 난다.

**흡수 — 허용목록으로 뒤집었다. 한 번에 전부 닫힌다.**

- `kind:"passage"` — `source` 를 `/` 로 쪼갠 **모든 조각**이 `^[A-Za-z0-9._-]+$` 이고, 조각이 `.`·`..` 가
  아니며 `.` 으로 끝나지 않아야 한다. 빈 문자열도 거부. 이 하나가 위 여섯 계열을 전부 거부한다 —
  `:`·`%`·`\`·`~`·`/`(선두)·제어문자·NUL 이 문자셋 밖이고, 빈 조각(`docs//x`)과 후행 점도 걸린다
- `kind:"query"` — `^[A-Za-z][A-Za-z0-9_-]*:[A-Za-z0-9._-]+$` 에 더해 식별자에 `..` 가 없고 `.` 으로
  끝나지 않아야 한다. `GA4:property-123` 통과, `GA4:`·`GA4::p`·`GA4:../../etc/passwd`·`GA4:%2F..` 거부
- 16 + 7 표본으로 구현 전에 대조 확인함(불일치 0). 계획의 `[GP8]`~`[GP11]` 기대값과 전부 일치한다

**반려 없음. `norm()` 충돌 저항성과 작업 이름 정규식은 심사자가 "우회 없음" 으로 판정**했다 — 각각
길이 접두가 구분자 삽입을 무력화하고, `^[A-Za-z0-9._-]+$` + `.`·`..` 배제가 `/`·`\`·`:`·`~` 를 전부
문자셋 밖에 둔다. 확인만 하고 아무것도 더하지 않는다(판정 규칙 3).

> **CRITICAL·HIGH 이지만 MCCP-GATE-STOP 이 아니다.** 게이트 정지는 *구현된 코드*의 미해소 결함에
> 걸리는 것이고, 이 여섯 건은 **구현 전 규정**의 결함이라 Phase 3 진입 전에 규정 자체를 바꿔 닫았다.
> 아직 안 쓴 코드에 대해 멈추면 고칠 대상이 없다.

### Design Review

- 라우팅 오라클이 `implement/pre` 에서 감지한 렌더 표면은 `.claude/cache/status.html` **하나뿐**이고, 그 파일은 이전 세션이 남긴 대시보드 생성물이다 — 이 구현이 건드리지 않는다. 이 변경의 산출물은 `.mjs`·`.json`·`.md` 로 렌더 표면이 0건이다.
- 따라서 refine/simplify 단계 명령(`layout`·`typeset`·`animate`·`colorize`·`adapt`)을 호출하지 않았다. 호출하면 이 작업이 소유하지 않은 생성물을 고치게 된다. 라우팅 결과는 `impeccable_commands_routed` 에 있는 그대로 기록한다.
- `critique` 도 같은 이유로 돌지 않았다 — 2.5.5b 는 EXECUTE **전**이라 볼 산출물이 없고, 이 변경에는 EXECUTE 후에도 렌더 표면이 없다. `design_critique_verdict` 는 봉인하지 않는다(skipped).
