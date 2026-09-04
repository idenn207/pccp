# Plan: 대리물 승인 절차 실전 통과 — 승인의 판본 결속

**Source PRD**: `.claude/prds/pccp-v0.prd.md`
**Selected Milestone**: 2 — 대리물 승인 절차 실전 통과
**Complexity**: Medium

## Summary

M1 이 `0-근거` 를 만들고 실제 과제(`fc-coupon-b`)를 `3-한장` 직전까지 끌고 왔다. 남은 것은 PRD §Scope 1 의
완료 조건 중 **아직 하나도 구현되지 않은 절반** — "각 승인이 그 시점 산출물 판본에 결속된다(판본이 바뀌면
승인이 무효화된다)" 이다. 지금 `approvals[]` 는 `{stage, at, note}` 뿐이라 **판본도 라운드도 모른다.**
이 계획은 승인에 `round` 와 `artifact_hash` 를 붙이고, 그 판정을 산문이 아니라 **명령의 종료 코드**로
옮긴 뒤, `fc-coupon-b` 를 `3-한장` → `4-전체` 까지 실제로 완주시킨다.

## User Intent

| ID | Constraint (user-stated) | Kind |
|---|---|---|
| UI1 | PCCP 를 MCCP 에 합치지 않는다. 참고는 되지만 베끼는 것은 금지 | constraint |
| UI2 | 훅은 v0 범위 밖이다. 승인-판본 결속은 훅이 아니라 원장 스키마로 푼다 | exclusion |
| UI3 | 작업 원장은 명령이 채우고, 사람은 결정 지점만 승인한다 | direction |
| UI4 | 규칙 학습은 제안만 하고 사람이 승인한다. 자동 등록하지 않는다 | constraint |
| UI5 | 기존 한국어 문서의 영어 전환은 v0 범위 밖이다 | exclusion |
| UI6 | `plugins/` 안의 새 문서는 영어, 바깥은 한국어, 사용자와의 대화는 한국어 | constraint |
| UI7 | 첫 산출물 형태는 기획서다. 형태 치환은 중요도가 낮다 | direction |
| UI8 | 문체와 규칙에 고정값을 두지 않는다. 사용자의 지적에서 규칙이 자란다 | constraint |
| UI9 | 첫 실제 과제는 fc-coupon 이고 조건 A 와 조건 B 두 갈래로 구성한다 | direction |
| UI10 | 표본 원료는 참조가 아니라 저장소 안으로 복사해 계보를 고정한다 | constraint |
| UI11 | dogfood 채점 항목 3개는 서비스 정합·근거 실재성·두괄식 준수로 이미 고정됐다 | constraint |

## 이 계획이 막지 않는 것 — 위협 모델

**막지 않는다고 적는 것이 이 표의 목적이다.** 적어 두지 않으면 다음 라운드가 "결속됐다" 를
"위조가 불가능하다" 로 읽는다.

| 공격/사고 | 이 계획이 하는 것 | 하지 않는 것 |
|---|---|---|
| 사람이 `approvals[].artifact_hash` 를 손으로 고친다 | 아무것도 안 한다 | v0 은 1인 로컬 전제다. git 이 이력을 갖는다. `next.md` 가 이미 같은 한계를 적어 뒀다 |
| 사람이 `work.json.stage` 를 손으로 올린다 | 아무것도 안 한다 | 위와 같다. 훅은 UI2 로 범위 밖 |
| 모델이 `next.md` 의 지시를 안 지키고 그냥 올린다 | `--check-approval` 이 **기계 판정**을 준다. 그것을 부르지 않는 것까지는 못 막는다 | 명령 본문은 실행 파일이 아니다. `approval-refusal.txt` 가 이미 같은 층위를 적었다 |
| **`/pccp:ground` 가 라운드를 실제로 올리는가** | Validation 6 이 `ground.md` 에 그 지시가 **적혀 있는지**까지 본다 | 실행은 안 본다. 같은 명령-본문 층위다. 이번 과제는 라운드 3을 돌지 않아 증가를 관측할 기회 자체가 없다 — 라운드 필터의 **결과**는 Validation 2b(d) 가 재고, **원인**(증가)은 v0 에서 기계로 못 잰다. 새 검사를 붙이지 않는다(판정 규칙 3) |
| 승인 대상 판본이 바뀐 것을 **의미상** 판정 | 필드 집합의 해시 일치까지 | "제목을 고쳤지만 뜻은 같다" 는 판정하지 않는다. 기계는 글자만 본다 |
| `3-한장` 본문의 품질 | 아무것도 안 한다 | 사람이 본다. dogfood 채점 카드의 몫 |
| 완성 후 전량 폐기 0회를 **일반적으로** 보장 | 이번 과제 1건의 관측 | 표본 1이다. PRD §Risks 가 "3과제 전까지 가설을 검증된 것으로 취급하지 않는다" 고 적었다 |
| **표본이 구현의 버그를 그대로 굳힌다** | 인정한다. 없앨 수 없다 | Task 5 의 세 표본은 `--check-approval` 이 찍은 값을 되읽으므로, `stageArtifactHash` 가 필드 하나를 빠뜨리면 표본이 그 누락을 정답으로 기록한다. 손으로 적어도 같다 — 기댓값을 만드는 것은 결국 같은 정의다. 순환을 깨는 것은 **차등 검사**뿐이다: Validation 2b 가 입력을 바꿔 해시가 **바뀌는지/안 바뀌는지**를 보고, Validation 5 가 앞 단계를 죽여 판정이 뒤집히는지를 본다. 절대값이 아니라 **변화**를 보는 것이 순환 밖의 유일한 관측점이다 |

## 착수 전 확정 사항

### D1 — 승인 판정은 규칙집이 아니라 도구다

새 검사를 `rules.json` 에 넣지 않는다. 이유 셋:

1. **판정 규칙 3** — "축이 안 덮인다고 검사 장치를 붙이지 마라." 규칙집은 지금 5개다.
2. **Q5 의 승격 규정과 충돌한다.** 새 규칙은 `warn` 으로 시작해야 하고(제약 3), `hits: 1` 에서
   `block` 이 되려면 `born_from.blocking_axis` 가 3대 차단 축 중 하나여야 한다. 승인-판본 결속은
   그 셋이 아니다. `warn` 으로 등록하면 **막지 못하므로 M2 의 완료 조건을 못 채운다.**
3. **`rule_overrides` 로 꺼진다.** 규칙이면 `off` 를 적어 끌 수 있고, 그러면 승인 결속이 선택 사항이 된다.

그래서 `--hash-plan` 과 같은 층위의 **도구 모드**로 만든다 — `--check-approval`. 규칙 파이프라인
바깥이라 override 가 없고, 종료 코드가 곧 판정이다. `--hash-plan` 이 M1 에서 같은 이유로 도구가 됐다
(`plugins/pccp/scripts/lint.mjs:290-300`).

### D2 — 판본 해시는 **그 단계까지의 필드**만 덮는다

전체 `work.json` 을 해시하면 `4-전체` 에서 본문을 한 글자 고칠 때마다 `1-제목` 승인까지 죽는다.
그러면 PRD §Risks 의 *"승인 단계가 늘어 라운드 비용 증가 → 사람이 절차를 건너뜀"* 이 그대로 실현된다.

단계마다 **자기 단계의 산출 필드 + 앞 단계들의 산출 필드**만 덮는다. 뒤 단계 필드는 안 덮는다.

| 단계 | 덮는 것 (누적) |
|---|---|
| `0-근거` | `grounds[]` 전체 |
| `1-제목` | 위 + `sections[].{id,title}` |
| `2-구성` | 위 + `sections[].{why,depends_on,grounds_ref}` |
| `3-한장` | 위 + `sections[].body` |
| `4-전체` | `3-한장` 과 같은 집합 |
| `발행` | 위 + `open_issues[]` |

결과: `3-한장` 에서 본문을 채워도 `1-제목`·`2-구성` 승인은 산다. 제목을 고치면 `1-제목` 부터
아래 전부 죽는다. **`grounds` 를 고치면 그 라운드의 승인이 전부 죽는다** — §Scope 4(근거 승계)의
요구와 같은 방향이므로 의도한 동작이다.

### D3 — 라운드가 승인의 일부다

M1 의 실측이 이 구멍을 이미 적었다 — `.pccp/fc-coupon-b/score.md` §관측한 구멍 2:

> `approvals` 가 라운드를 구분하지 않는다. 라운드 1의 `0-근거` 승인이 남아 있으면 라운드 2의
> 같은 단계는 `approvals.some(a => a.stage === work.stage)` 를 자동으로 통과한다.

`round` 는 지금 `fc-coupon-b/work.json` 에만 임시로 들어가 있고 **어느 명령도 그것을 쓰지 않는다.**
`start.md` 가 `round: 1` 로 만들고, `ground.md` 가 `_previous` 로 옮길 때 올리고, 승인 질의가
`stage AND round` 로 바뀐다.

### D4 — 결속 없는 옛 승인은 통과가 아니라 거부다

지금 `fc-coupon-b` 의 승인 6건에는 `artifact_hash` 가 없다. "없으면 통과" 로 두면 **파일에서 필드를
지우는 것이 우회 방법**이 된다. `artifact_hash` 가 없는 승인은 `unbound` 로 거부하고, 사유를
그 단어로 말한다 — 고친 것(`stale`)과 애초에 안 묶인 것은 사람이 할 일이 다르다.

대가: 이번 과제의 라운드 2 승인 3건을 다시 기록해야 한다. Task 8 이 그것이고, 그 재기록 자체가
M2 가 요구하는 "승인이 판본에 결속된다" 의 첫 관측이다.

### D5 — 정본은 `work.json` 하나다

승인 기록의 정본은 `work.json.approvals` 뿐이고 파생본을 만들지 않는다. `ground.md` 가
`work.json` ↔ `ground.md` 로 정본/파생본을 가른 것과 같은 규약이다(`plugins/pccp/commands/ground.md:25-29`).
사람이 읽을 표는 `--check-approval` 의 출력이 준다.

## Patterns to Mirror

| Category | Source | Pattern |
|---|---|---|
| 도구 모드 | `plugins/pccp/scripts/lint.mjs:290-300`, `575-582` | `export function` + 얇은 파일 래퍼 + `main()` 의 `argv.includes` 분기. 규칙 파이프라인 밖 |
| 해시 | `plugins/pccp/scripts/lint.mjs:290-295` | `createHash('sha256')` + **정규화 후** digest. 정규화 이유를 주석으로 남긴다 |
| 충돌 저항 | `plugins/pccp/scripts/lint.mjs:31-37` (`norm`) | 값을 그냥 이어 붙이지 않는다. M2 는 `JSON.stringify(배열)` 로 구조적 구분을 얻는다 |
| 실행 실패 | `plugins/pccp/scripts/lint.mjs:256-282`, `602-604` | `throw` → 진입부가 `exit 2`. "실행 실패는 통과가 아니다" |
| 자체 점검 | `plugins/pccp/scripts/lint.mjs:375-396` | `A(cond, '[ID] 설명')` + 마지막에 `자체 점검 통과 (N건)`. 식별자로 케이스를 특정한다 |
| 표본(쌍) | `plugins/pccp/fixtures/ground-promotion/work.json` ↔ `plugins/pccp/fixtures/ground-promotion-ok/work.json` | 위반 1건 표본과 위반 0건 표본을 **쌍으로** 둔다 (거짓 양성 판정용) |
| 표본(경계) | `plugins/pccp/fixtures/ground-empty/work.json` | 사실 0건처럼 **정상인데 비어 있는** 상태를 따로 둔다 — 빈 것과 틀린 것은 다른 사건이다 |
| 명령 문서 | `plugins/pccp/commands/ground.md` (영어) | 새로 쓰는 `plugins/` 문서는 영어(UI6). 기존 한국어 문서는 그대로 둔다(UI5) |
| 검증 블록 | `.claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md` §Validation | `set -e` + `expect_exit` 도우미. `echo "exit=$?"` 는 아무것도 막지 못한다 |

## Files to Change

| File | Action | Why |
|---|---|---|
| `plugins/pccp/scripts/lint.mjs` | UPDATE | `STAGE_FIELDS`·`stageProjection`·`stageArtifactHash`·`checkApprovals` 추가, `main()` 에 `--check-approval` 분기, selftest 케이스 13건 |
| `plugins/pccp/commands/next.md` | UPDATE | 승인 기록 스키마(`round`·`artifact_hash`)와 기계 판정 배선. §1 의 질의를 교체 |
| `plugins/pccp/commands/start.md` | UPDATE | `work.json` 템플릿에 `round: 1` 과 승인 항목 예시 |
| `plugins/pccp/commands/ground.md` | UPDATE | 라운드 전환 시 `round` 를 올린다 (지금은 `_previous` 만 옮긴다) |
| `plugins/pccp/fixtures/approval-bound/work.json` | CREATE | 승인이 유효한 표본 (거짓 양성 판정) |
| `plugins/pccp/fixtures/approval-stale/work.json` | CREATE | 승인 뒤 제목이 바뀐 표본 |
| `plugins/pccp/fixtures/approval-unbound/work.json` | CREATE | `artifact_hash` 없는 옛 승인 표본 |
| `.pccp/fc-coupon-b/work.json` | UPDATE | 라운드 2 승인 재기록 + `3-한장`·`4-전체` 실제 산출 |
| `.pccp/fc-coupon-b/approval-stale.txt` | CREATE | 무효화가 실제로 발화한 출력 1회 기록 |
| `.pccp/fc-coupon-b/draft.md` | CREATE | `4-전체` 초안의 사람이 읽는 형태 (파생본) |
| `.claude/prds/pccp-v0.prd.md` | UPDATE | M1 `complete`, M2 `in-progress` + 이 계획 경로·해시, 전량 폐기 실측 |

## 자체 점검 케이스 `[AP1]`~`[AP13]` — 무엇을 단정하는가

Validation 2 는 **식별자가 찍혔는지**까지만 본다. 그 식별자가 무엇을 재는지는 계획이 정해야 하고,
안 정하면 이름 13개를 아무 어서션에나 붙여도 통과한다(test/MEDIUM). 아래가 그 정의다.

| id | 담당 | 단정 |
|---|---|---|
| `[AP1]` | Task 1 | `stageProjection` 이 모르는 단계에 `throw` 한다 |
| `[AP2]` | Task 1 | 여섯 단계 전부에서 반환값의 첫 원소가 `grounds` 투영이다 (조건 없이 들어간다) |
| `[AP3]` | Task 1 | `section` 투영이 `STAGE_FIELDS[stage].section` 의 필드만, 그 순서로 담는다 |
| `[AP4]` | Task 1 | `null`·`undefined`·누락 필드가 `v()` 를 거쳐 전부 `""` 로 같아진다 |
| `[AP5]` | Task 2 | 같은 입력이면 같은 해시다 (결정성) |
| `[AP6]` | Task 2 | `["ab","c"]` 와 `["a","bc"]` 가 서로 다른 해시다 (이어붙이기 충돌 없음) |
| `[AP7]` | Task 2 | `body` 를 채워도 `1-제목` 해시가 그대로다 (뒤 단계 필드 제외) |
| `[AP8]` | Task 3 | 현재 단계 승인이 없으면 `missing` |
| `[AP9]` | Task 3 | `artifact_hash` 가 없으면 `unbound` |
| `[AP10]` | Task 3 | 해시가 다르면 `stale` |
| `[AP11]` | Task 3 | 앞 단계가 `stale` 이면 현재 단계가 `bound` 여도 `ok` 가 거짓이다 |
| `[AP12]` | Task 3 | 같은 `{stage, round}` 가 여럿이면 마지막 것을 본다 (재승인) |
| `[AP13]` | Task 3 | `round` 가 정수가 아니면 `throw` 한다 (`"2"` 를 조용히 `2` 로 바꾸지 않는다) |

`[AP2]`·`[AP7]`·`[AP11]`·`[AP13]` 은 함수 수준 통과가 곧 운영 통과가 아니므로 **Validation 2b 와
5 가 운영 경로에서 다시 잰다.** 나머지 9건은 함수 수준까지다.

## 실행 순서와 검증 순서

Task 번호가 실행 순서다. **Validation 번호는 그것과 다르다** — 검증은 싼 것부터 돈다.

**Validation 블록은 Task 0~12 가 전부 끝난 뒤에 한 번 돈다.** 중간에 돌리면 아직 안 만든 것을
없다고 말하는 것이 당연하고, 그 실패는 정보가 아니다. 이것을 안 적어 둬서 "Validation 7 이 Task 8
전에 돌면 실패한다" 가 결함으로 읽혔다(invariant/LOW) — 결함이 아니라 **실행 규약의 누락**이었다.

순서를 기계가 강제하지는 않는다(훅은 UI2 로 범위 밖). Validation 0 이 **선행 미완료를 태스크 번호로
말해서**, 뒤 번호가 엉뚱한 이유로 죽는 것만 막는다. Task 0(M1 완주)과 Task 8(승인 재기록)은
예외적으로 Validation 0 이 **강제**한다 — 그 둘은 뒤 번호가 우회할 수 있는 선행이었다.

## Tasks

### Task 0: M1 의 Validation 을 끝까지 1회 돌린다

- **Action**: `.claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md` §Validation 블록 23개를 그대로
  실행한다. 전부 통과하면 PRD §Delivery Milestones 의 M1 행을 `complete` 로 바꾼다. 하나라도
  실패하면 **M2 를 시작하지 않고** 그 실패를 먼저 보고한다.
- **Mirror**: 그 계획의 Acceptance — *"완료 여부는 그 23개가 전부 통과하는 것으로 정한다"*
- **Validate**: Validation 1 · 12
- **왜 Task 0 인가**: M2 의 `--check-approval` 은 M1 의 `assertRulesSane`·`STAGE_ORDER` 위에 선다.
  M1 이 실제로는 안 도는 상태였다면 M2 의 통과는 무의미하다. 그리고 PRD 의 M1 행이 `in-progress`
  인 채로 M2 를 `in-progress` 로 올리면 원장이 두 곳을 동시에 진행 중으로 적는다.

### Task 1: `STAGE_FIELDS` 와 단계 투영

- **Action**: `lint.mjs` 의 `STAGE_ORDER` 바로 아래에 넣는다.

  ```js
  // 단계마다 그 승인이 덮는 필드. 자기 단계 산출 + 앞 단계 산출까지이고 뒤 단계는 안 덮는다.
  // 전체를 덮으면 4-전체 에서 본문 한 글자를 고칠 때 1-제목 승인까지 죽어, 사람이 절차를 건너뛴다.
  const SEC_TITLE = ['id', 'title']
  const SEC_ORDER = [...SEC_TITLE, 'why', 'depends_on', 'grounds_ref']
  const SEC_BODY  = [...SEC_ORDER, 'body']
  // grounds 에는 **키를 두지 않는다.** R2 는 `grounds: true` 를 여섯 행에 넣었는데, 여섯 개가
  // 전부 참인 플래그는 끌 수 없는 스위치이고 **틀리게 적힐 수만 있는 자리**다(security/MEDIUM,
  // test/HIGH). 조건을 지우면 한 행에서 빠뜨리는 실수 자체가 성립하지 않는다.
  // grounds 는 아래 stageProjection 이 무조건 넣는다.
  const STAGE_FIELDS = {
    '0-근거': { section: [] },
    '1-제목': { section: SEC_TITLE },
    '2-구성': { section: SEC_ORDER },
    '3-한장': { section: SEC_BODY },
    '4-전체': { section: SEC_BODY },
    '발행':   { section: SEC_BODY, open_issues: true },
  }
  ```

  투영의 뼈대. `v` 는 새로 만드는 것이 아니라 **`plugins/pccp/scripts/lint.mjs:29` 의 모듈 수준
  헬퍼**(`s => String(s ?? '')`)를 그대로 쓴다 — 같은 파일 안이므로 인자로 넘기지 않는다.

  ```js
  export function stageProjection(work, stage) {
    const f = STAGE_FIELDS[stage]
    if (!f) throw new Error(`모르는 단계: ${stage}`)
    const out = []
    // grounds 는 조건 없이 항상 들어간다 — 근거가 바뀌면 그 라운드의 승인은 전부 죽어야 한다(D2).
    out.push((work.grounds || []).map(g =>
      [g?.id, g?.label, g?.evidence_ref?.kind, g?.evidence_ref?.source, g?.evidence_ref?.text, g?.claim].map(v)))
    out.push((work.sections || []).map(s => f.section.map(k =>
      Array.isArray(s?.[k]) ? s[k].map(v) : v(s?.[k]))))
    if (f.open_issues) out.push((work.open_issues || []).map(o =>
      [o?.id, o?.status, o?.closure?.kind, o?.closure?.evidence, o?.target_hash, o?.predicate].map(v)))
    return out
  }
  ```

  `export function stageProjection(work, stage)` 는 **배열**을 낸다 — 문자열 이어붙이기가 아니다.
  `norm()` 이 길이 접두로 푼 문제(`plugins/pccp/scripts/lint.mjs:22-27`)를 여기서는 구조로 푼다: `JSON.stringify` 가
  따옴표와 이스케이프로 경계를 만들어서 `["ab","c"]` 와 `["a","bc"]` 가 서로 다른 문자열이 된다.
  - `grounds` 는 **모든 단계**에 들어간다. 각 항목을
    `[id, label, evidence_ref.kind, .source, .text, claim]` 로 편다.
  - `sections` 는 `STAGE_FIELDS[stage].section` **순서대로** 편다. 배열 필드(`depends_on`·
    `grounds_ref`)는 **원문 순서 그대로** — 정렬하면 순서 변경이 안 잡힌다.
  - **`open_issues` 는 `STAGE_FIELDS[stage].open_issues` 가 참일 때만** 넣는다(`발행` 단계). 각 항목을
    `[id, status, closure.kind, closure.evidence, target_hash, predicate]` 로 편다. **이 줄이 없으면
    `발행` 승인이 `open_issues` 변경을 못 잡는다** — D2 의 표는 덮는다고 적었는데 투영이 안 넣으면
    표만 참이고 코드는 거짓이 된다(security/HIGH).
  - 모든 값은 `v()`(`plugins/pccp/scripts/lint.mjs:29`)를 통과시킨다. `null`·`undefined`·누락이 전부 `""` 로 같아진다.
  - 모르는 단계는 `throw` — `lint()` 가 이미 그렇게 한다(`plugins/pccp/scripts/lint.mjs:308`).
- **Mirror**: `plugins/pccp/scripts/lint.mjs:19` (`STAGE_ORDER`), `plugins/pccp/scripts/lint.mjs:29-37` (`v`, `norm`)
- **Validate**: Validation 2 의 `[AP1]`~`[AP4]`, Validation 2b(a~c)

### Task 2: `stageArtifactHash`

- **Action**: `hashPlanText` 바로 아래에 둔다.

  ```js
  export function stageArtifactHash(work, stage) {
    return createHash('sha256')
      .update(JSON.stringify(stageProjection(work, stage)), 'utf8')
      .digest('hex')
  }
  ```
- **Mirror**: `plugins/pccp/scripts/lint.mjs:290-295`
- **Validate**: Validation 2 의 `[AP5]`~`[AP7]`, Validation 2b(a~c)

### Task 3: `checkApprovals` — 판정 함수

- **Action**: `export function checkApprovals(work)` 가 `{ ok, verdict, round, rows }` 를 낸다.
  - `round` = `work.round ?? 1`. 없으면 1 로 본다 — 옛 파일을 실행 실패로 만들지 않는다.
  - **라운드는 정수로 강제한다.** `work.round` 가 `"2"` 이고 `a.round` 가 `2` 면 `===` 가 거짓이라
    정상 승인이 통째로 `missing` 이 된다 — 결속 기제가 타입 하나로 무너진다(security/HIGH).
    비교 전에 양쪽을 한 함수로 통과시킨다:

    ```js
    const asRound = x => {
      if (x === undefined || x === null) return 1
      if (typeof x !== 'number' || !Number.isInteger(x) || x < 1)
        throw new Error(`round 는 1 이상의 정수여야 한다 — ${JSON.stringify(x)}`)
      return x
    }
    ```

    `"2"` 를 조용히 `2` 로 바꾸지 않고 **던진다.** 진입부가 exit 2 로 죽는다 — 원장이 잘못된 타입을
    갖고 있다는 사실 자체가 사람이 고쳐야 할 사건이고, 조용한 강제 변환은 그것을 감춘다.

  판정의 뼈대. **산문으로만 두지 않는다** — R4 의 두 심사자가 "양쪽에 `asRound` 를 거는가" 와
  "`ok` 가 전 단계를 보는가" 를 코드가 안 보여 준다고 같이 지목했다(test/HIGH · invariant/HIGH·MEDIUM).

  ```js
  export function checkApprovals(work) {
    const round = asRound(work.round)                    // 왼쪽
    const cur = v(work.stage)
    const mine = (work.approvals || []).filter(a => asRound(a?.round) === round)  // 오른쪽도 asRound
    const rows = mine.map(a => {
      const stage = v(a?.stage)
      // `없으면` 은 falsy 로 정한다. artifact_hash: null / "" 을 적어 넣는 것이
      // unbound 를 빠져나가는 길이 되면 안 된다(invariant/MEDIUM).
      const expected = stageArtifactHash(work, stage)    // 모르는 stage 면 여기서 throw → exit 2
      const state = !a?.artifact_hash ? 'unbound'
                  : a.artifact_hash !== expected ? 'stale'
                  : 'bound'
      return { stage, round, state, expected, actual: v(a?.artifact_hash) }
    })
    // 같은 {stage, round} 가 여럿이면 마지막 것이 재승인이다
    const last = new Map(rows.map(r => [r.stage, r]))
    const here = last.get(cur)
    const bad = [...last.values()].filter(r => r.state !== 'bound')
    const verdict = !here ? 'missing'
                  : bad.some(r => r.state === 'unbound') ? 'unbound'
                  : bad.length ? 'stale'
                  : 'ok'
    // **전 단계를 본다.** 현재 단계만 보면 제목을 고치고 마지막 단계만 재승인하는 우회가 열린다.
    return { ok: verdict === 'ok', verdict, round, rows: [...last.values()] }
  }
  ```
  - `rows` 는 **같은 라운드의 모든 승인 항목**마다 하나씩:
    `artifact_hash` 가 없으면 `unbound`, `stageArtifactHash(work, a.stage)` 와 다르면 `stale`,
    같으면 `bound`.
  - 현재 단계(`work.stage`)의 승인이 그 라운드에 하나도 없으면 `verdict: 'missing'`.
  - `ok` 는 **현재 단계 승인이 `bound` 이고, 같은 라운드의 다른 승인 중 `stale`·`unbound` 가
    하나도 없을 때**만 참이다. 앞 단계 승인이 죽었는데 현재 단계만 살아 있는 것은 통과가 아니다 —
    제목을 고치고 마지막 단계만 다시 승인하면 그 구멍으로 빠져나간다.
  - `verdict` 우선순위: `missing` > `unbound` > `stale` > `ok`. 사람이 먼저 할 일 순서다.
  - 같은 `{stage, round}` 항목이 여럿이면 **가장 뒤엣것**을 본다(재승인). `next.md` 가 이미
    "중복은 재승인" 으로 규정했다.
  - 모르는 `stage` 값을 가진 승인 항목은 `stageArtifactHash` 가 던지므로 진입부가 `exit 2` 로
    죽는다. 조용히 건너뛰지 않는다.
- **Mirror**: `plugins/pccp/scripts/lint.mjs:122-152` (`closure_reason` 의 `prevById` 대조 구조)
- **Validate**: Validation 2 의 `[AP8]`~`[AP13]`, Validation 2b(d), Validation 5

### Task 4: `--check-approval` 모드

- **Action**: `main()` 의 `--hash-plan` 분기 옆에 넣는다. `--work` 를 요구하고 `work.json` 을 읽어
  `checkApprovals(work)` 를 부른다.
  - 종료 코드: **0** = ok · **3** = 승인 없음/무효 · **2** = 실행 실패.
    `1` 을 안 쓰는 이유는 `lint` 의 `block` 과 구분하기 위해서다 — 호출자가 "규칙에 막혔다" 와
    "승인이 무효다" 를 종료 코드만으로 갈라야 한다.
  - 출력은 표 한 장: 각 승인의 `stage · round · 판정 · (다르면) 기대 해시 앞 12자 / 실제 앞 12자`.
    무엇이 왜 죽었는지를 사람이 그 자리에서 읽을 수 있어야 한다.
  - `--json` 이면 `checkApprovals` 의 반환을 그대로 찍는다. `expected` 를 필드로 포함한다 —
    Task 5·8 이 그 값을 옮겨 적는다.
- **Mirror**: `plugins/pccp/scripts/lint.mjs:575-582` (`--hash-plan` 분기), `plugins/pccp/scripts/lint.mjs:594-604` (`--work` 읽기·try/catch)
- **Validate**: Validation 3 · 4

### Task 5: 표본 3종

- **Action**:
  - `fixtures/approval-bound/work.json` — `stage: "2-구성"`, `round: 1`, 승인 2건(`1-제목`·`2-구성`)이
    실제 해시로 묶여 있다. **거짓 양성 판정용** — 여기서 exit 3 이 나오면 검사가 과잉 차단이다.
  - `fixtures/approval-stale/work.json` — 같은 내용에서 `sections[0].title` 만 한 글자 다르다.
  - `fixtures/approval-unbound/work.json` — 승인에 `artifact_hash` 가 없다(옛 형식 그대로).
  - `approval-bound` 의 `sections[0].depends_on` 에 **항목 2개 이상**을 둔다. Validation 2b(b) 가
    순서를 뒤집어 해시가 바뀌는지 보는데, 1개짜리는 뒤집어도 같아서 검사가 공회전한다.
  - `approval-bound` 에 **`grounds` 1건 이상**과 **`open_issues` 키**를 둔다. 2b(e) 가 근거를 고쳐
    여섯 단계 해시가 전부 바뀌는지 보고, 2b(c) 가 `open_issues` 를 더해 `발행` 만 바뀌는지 본다.
    둘 다 표본이 비어 있으면 검사가 성립하지 않는다 — 2b 는 그 경우 **명시적으로 죽는다**(security/HIGH).
  - 세 표본의 해시는 **손으로 적지 않는다.** Task 4 의 `--check-approval --json` 이 찍은 `expected`
    를 옮겨 넣고, 그 출처를 표본 파일의 `$comment` 에 적는다. 손으로 적으면 구현이 바뀔 때 표본이
    조용히 거짓이 된다.
  - **이 표본들은 구현의 버그를 정답으로 굳힌다**(§위협 모델 7행). 손으로 적어도 마찬가지다 —
    기댓값을 만드는 정의가 하나뿐이기 때문이다. 그래서 표본은 절대값을 재고, **변화**는
    Validation 2b·5 가 따로 잰다. 표본만으로 정확성이 증명된다고 읽으면 안 된다.
- **Mirror**: `fixtures/ground-promotion` ↔ `ground-promotion-ok` 의 쌍 구조
- **Validate**: Validation 2b · 3 · 4

### Task 6: `next.md` — 승인 기록과 판정 배선

- **Action**: `plugins/pccp/commands/next.md` 를 고친다. **한국어 문서이므로 한국어로 고친다**
  (UI5 — 기존 문서의 영어 전환은 범위 밖).
  - §1 의 질의 `approvals.some(a => a.stage === work.stage)` 를 **명령 호출로 교체**한다:

    ```
    node ${CLAUDE_PLUGIN_ROOT}/scripts/lint.mjs --work .pccp/<이름> --check-approval
    ```

    exit 0 이 아니면 **올리지 않는다.** 출력을 사용자에게 그대로 보여 준다.
  - 승인 기록 형태를 바꾼다:

    ```json
    { "stage": "1-제목", "round": 2, "at": "<오늘 날짜>",
      "artifact_hash": "<--check-approval --json 이 찍은 expected 값>",
      "note": "사용자가 확인한 내용 요지" }
    ```

    `artifact_hash` 는 **명령이 찍은 값을 옮겨 적는다.** 모델이 계산하지 않는다.
  - §3 의 각 단계 지시 뒤에 한 줄: 앞 단계 산출을 고쳤으면 그 승인이 죽으므로 **다시 승인을 받는다.**
  - "한계" 인용문 아래에 `unbound` 를 추가한다 — `artifact_hash` 를 지우는 것은 통과가 아니라 거부다.
- **Mirror**: `plugins/pccp/commands/next.md:39-52` 의 기존 §1 서술 구조
- **Validate**: Validation 6

### Task 7: `start.md`·`ground.md` — 라운드

- **Action**:
  - `start.md` 의 `work.json` 템플릿에 `"round": 1` 을 넣고, `approvals` 항목 예시를 Task 6 의
    형태로 맞춘다.
  - `ground.md` §5(`Carry the previous round over`)에 한 줄: `grounds` 를 `_previous.grounds` 로
    옮길 때 `work.round` 를 1 올린다. **`ground.md` 는 영어 문서이므로 영어로 쓴다**(UI6).
  - 새 라운드는 승인이 0건이므로 `--check-approval` 이 `missing` 으로 거부한다 — 이것이 D3 의
    실측된 구멍을 닫는 유일한 장치다.
- **Mirror**: `plugins/pccp/commands/ground.md:106-113`
- **Validate**: Validation 6

### Task 8: 실제 과제 — 라운드 2 승인을 판본에 다시 묶는다

- **Action**: `.pccp/fc-coupon-b/work.json` 의 라운드 2 승인 3건(`0-근거`·`1-제목`·`2-구성`)에
  `round: 2` 와 `artifact_hash` 를 넣는다. 라운드 1 승인 3건에는 `round: 1` 만 넣는다 — 그 판본은
  이미 지나갔고 재계산이 의미 없다. `unbound` 로 남지만 라운드가 다르므로 현재 판정에 안 걸린다.

  **해시 값은 어디서 오는가**: `round` 만 먼저 넣고 아래를 돌린다. 출력의 `rows[].expected` 가
  각 단계의 값이다 — 그것을 그대로 옮겨 적는다. 계산하지 않는다(Task 6 의 규정과 같다).

  ```
  node ${CLAUDE_PLUGIN_ROOT}/scripts/lint.mjs --work .pccp/fc-coupon-b --check-approval --json
  ```

  `--check-approval` 이 exit 0 을 낼 때까지 반복한다.
- **Validate**: Validation 7

### Task 9: 실제 과제 — 무효화를 1회 관측한다

- **Action**: Task 8 직후, `sections[0].title` 을 한 글자 고쳐 `--check-approval` 을 돌리고
  **종료 코드 3 과 그 출력**을 `.pccp/fc-coupon-b/approval-stale.txt` 에 그대로 남긴다.
  그다음 제목을 되돌려 다시 exit 0 이 되는 것까지 같은 파일에 적는다.
  파일 끝에 **이 기록이 증명하는 것과 안 하는 것**을 적는다 — `approval-refusal.txt` 와 같은 형식.
  증명하는 것: 판본이 바뀌면 승인이 죽는 것을 명령이 판정한다. 안 하는 것: 모델이 그 명령을
  반드시 부른다는 것.
- **Mirror**: `.pccp/fc-coupon-b/approval-refusal.txt` 의 마지막 절
- **Validate**: Validation 8

### Task 10: 실제 과제 — `3-한장`

- **Action**: `/pccp:next` 규정대로 **가장 어려운 한 절만** 완성한다. `s6`(쿠폰을 막힌 화면의 사과
  창구에 놓는다)이 그 절이다 — 앞 다섯 절이 전부 여기로 모인다. `sections[5].body` 에 쓰고
  `.pccp/fc-coupon-b/draft.md` 에 사람이 읽는 형태로 파생한다.
  문체는 라운드 1·2 에서 이미 평서체로 굳었다. `rule_params.STYLE-FIXED.phrases` 에 존댓말 종결을
  넣고 `rule_overrides.STYLE-FIXED` 를 `warn` 으로 둔다(UI8 — 고정값이 아니라 이번 과제의 값).
  승인을 받고 Task 6 의 형태로 기록한다.
- **Validate**: Validation 9 · 10

### Task 11: 실제 과제 — `4-전체`

- **Action**: 나머지 8절의 `body` 를 채운다. `3-한장` 에서 승인된 문체와 밀도를 그대로 따른다.
  `draft.md` 를 전체로 갱신하고 승인을 받아 기록한다.
  **전량 폐기가 일어나면 그것을 기록한다** — 0회가 목표이지만 발생하면 그것이 M2 의 실측 결과다.
  숨기면 §Success Metrics 의 첫 행이 거짓이 된다.
- **Validate**: Validation 9 · 10 · 11

### Task 12: 원장 갱신

- **Action**: PRD 를 고친다.
  - §Delivery Milestones: M1 → `complete`, M2 → `in-progress` + `Plan` 칸에 이 계획 경로와
    `--hash-plan` 재계산값.
  - §Success Metrics 의 "완성 단계 전량 폐기" 행에 이번 과제의 실측(0회 또는 N회)을 적는다.
  - §Open Questions Q7 에 한 줄: 하네스를 쓴 구간과 안 쓴 구간의 재료가 이번에 생겼는지 여부.
- **Mirror**: M1 계획 Task 13 이 같은 자리를 갱신했다
- **Validate**: Validation 11 · 12

## Validation

```bash
set -e   # 앞 번호가 실패하면 뒤는 안 돈다.

# 종료 코드 단정 도우미. `<명령>; echo "exit=$?"` 는 echo 의 0 이 마지막 종료 코드가 되어
# 아무것도 막지 못한다.
expect_exit() {   # expect_exit <기대코드> <설명> -- <명령…>
  want=$1; shift
  what=$1; shift
  if [ "$1" = "--" ]; then shift; fi
  set +e; "$@" >/dev/null 2>&1; got=$?; set -e
  if [ "$got" != "$want" ]; then echo "실패: $what — 기대 exit $want, 실제 $got"; exit 1; fi
  echo "통과: $what (exit $want)"
}

# 0) 선행 확인 — 뒤 번호가 엉뚱한 이유로 죽는 것을 막는다. 순서를 강제하지는 않는다.
#    ponytail: 소스 grep 이다. 구현 여부의 진단이지 정확성의 판정이 아니다 — 정확성은 2~5 가 본다.
node -e 'const fs=require("fs"); const miss=[];
  const src=fs.readFileSync("plugins/pccp/scripts/lint.mjs","utf8");
  if(!/STAGE_FIELDS/.test(src)) miss.push("Task 1: STAGE_FIELDS 가 없다");
  if(!/export function stageProjection/.test(src)) miss.push("Task 1: stageProjection 이 export 되지 않았다");
  if(!/export function stageArtifactHash/.test(src)) miss.push("Task 2: stageArtifactHash 가 export 되지 않았다");
  if(!/export function checkApprovals/.test(src)) miss.push("Task 3: checkApprovals 가 export 되지 않았다");
  if(!/--check-approval/.test(src)) miss.push("Task 4: --check-approval 모드가 없다");
  ["approval-bound","approval-stale","approval-unbound"].forEach(function(f){
    if(!fs.existsSync("plugins/pccp/fixtures/"+f+"/work.json")) miss.push("Task 5: fixtures/"+f+"/work.json 이 없다")});
  var nx=fs.readFileSync("plugins/pccp/commands/next.md","utf8");
  if(nx.indexOf("--check-approval")<0) miss.push("Task 6: next.md 가 --check-approval 을 부르지 않는다");
  if(nx.indexOf("artifact_hash")<0) miss.push("Task 6: next.md 승인 스키마에 artifact_hash 가 없다");
  var st=fs.readFileSync("plugins/pccp/commands/start.md","utf8");
  if(st.indexOf("\"round\"")<0) miss.push("Task 7: start.md 템플릿에 round 가 없다");
  var gd=fs.readFileSync("plugins/pccp/commands/ground.md","utf8");
  if(gd.indexOf("round")<0) miss.push("Task 7: ground.md 가 round 를 안 올린다");
  // **M1 선행은 여기서 보지 않는다.** 이전 판은 PRD 의 M1 행에 `complete` 가 적혀 있는지를 봤는데,
  // 그것은 파일 상태이지 실행 증거가 아니다 — 손으로 한 글자만 고치면 통과한다(invariant/HIGH).
  // 그 검사를 **지우고**, 1번이 M1 의 Validation 블록을 실제로 실행한다.
  // Task 8 의 운영 선행. 7번이 exit 3 으로 죽을 때 "코드 결함" 과 "Task 8 미실행" 을 갈라 준다
  // (invariant/MEDIUM). 판정이 아니라 진단이다 — 옳은 해시인지는 7번이 본다.
  try {
    var w=JSON.parse(fs.readFileSync(".pccp/fc-coupon-b/work.json","utf8"));
    var r=w.round==null?1:w.round;
    var cur=(w.approvals||[]).filter(function(a){ return (a.round==null?1:a.round)===r });
    if(cur.length===0) miss.push("Task 8: fc-coupon-b 의 현재 라운드("+r+") 승인이 0건이다");
    else {
      // **하나라도 비면 미완료다.** 이전 판은 "하나도 없을 때" 만 잡아서, 3건 중 1건만 채운
      // 부분 완료가 진단을 빠져나갔다(invariant/MEDIUM). 그 상태가 가장 헷갈린다.
      var bare=cur.filter(function(a){ return !a.artifact_hash }).map(function(a){ return a.stage });
      if(bare.length) miss.push("Task 8: fc-coupon-b 현재 라운드 승인 중 artifact_hash 가 없는 단계 — "+bare.join(", "));
    }
  } catch(e){ miss.push("Task 8: .pccp/fc-coupon-b/work.json 을 읽을 수 없다 — "+e.message) }
  if(miss.length){ console.log("선행 미완료 — 아래를 끝내고 다시 돌린다:\n  "+miss.join("\n  ")); process.exit(1) }
  console.log("선행 확인 통과")'

# 1) **M1 을 실행해서 증명한다.** 요약한 3줄을 여기 베끼면 그것은 M1 의 재현이 아니라 M2 의 주장이고,
#    PRD 에 `complete` 라고 적혀 있는지 보는 것은 파일 상태이지 실행 증거가 아니다(invariant/HIGH).
#    M1 계획의 `## Validation` 아래 첫 ```bash 펜스를 **그대로 꺼내 실행**한다. 그 블록이 M1 의
#    인수 정의 그 자체이고("완료 여부는 그 23개가 전부 통과하는 것으로 정한다"), 여기서 돌려야
#    M2 가 M1 을 깼는지도 같이 잡힌다.
#
#    **만료된 단정 하나만 갈아 끼운다.** M1 의 7b 는 `Milestone 1 Status 가 in-progress` 를 단정한다
#    — M1 이 진행 중일 때 참이었고, M1 이 끝나면 **구조적으로 거짓**이 된다. M1 계획이 그 줄에
#    종료 조건을 안 붙였다(CLAUDE.md §9: "규칙을 만들 때 종료 조건을 같이 만든다" 를 어긴 자리).
#    M1 계획 파일을 고치지는 않는다 — PRD `Plan` 칸에 해시로 결속돼 있어 한 글자만 바꿔도
#    M1 의 7번이 판본 표류로 죽는다. 추출한 **사본에서만** 그 한 단정을 현재 기대값으로 바꾸고,
#    나머지 400여 줄은 손대지 않고 그대로 돌린다. 무엇을 왜 갈았는지는 아래가 찍는다.
node -e 'var fs=require("fs");
  var t=fs.readFileSync(".claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md","utf8").replace(/\r\n/g,"\n");
  var i=t.indexOf("\n## Validation");
  if(i<0){ console.log("M1 계획에 ## Validation 절이 없다"); process.exit(1) }
  var m=/\n```bash\n([\s\S]*?)\n```/.exec(t.slice(i));
  if(!m){ console.log("M1 ## Validation 아래에 bash 펜스가 없다"); process.exit(1) }
  // 펜스 추출이 **엉뚱한 블록을 잡았거나 잘렸는지**를 본다. 정규식은 첫 닫는 백틱에서 멈추므로,
  // M1 계획이 개편되면 조용히 짧은 블록을 돌리고 "M1 통과" 라고 말할 수 있다(invariant/LOW).
  // M1 블록의 지문 두 개로 확인한다 — 없으면 통과가 아니라 실패다.
  if(m[1].indexOf("expect_exit()")<0 || m[1].indexOf("Milestone 1 Status")<0 || m[1].split("\n").length<300){
    console.log("추출한 블록이 M1 Validation 이 아니다(지문 불일치 또는 300줄 미만) — M1 계획 구조가 바뀌었다. 손으로 확인한다"); process.exit(1) }
  // `## Validation` 아래 bash 펜스가 **정확히 1개**여야 한다. 2개 이상이면 정규식이 첫 번째를
  // 잡는데 그것이 옳은 블록이라는 보장이 없고, 지문 검사만으로는 "둘 다 지문을 가진" 경우를
  // 못 가른다(invariant/MEDIUM). 세는 것이 판정이고 추측하지 않는다.
  var nFence=(t.slice(i).match(/\n```bash\n/g)||[]).length;
  if(nFence!==1){ console.log("M1 ## Validation 아래 bash 펜스가 "+nFence+"개다 — 1개여야 한다. 손으로 확인한다"); process.exit(1) }
  var prd=fs.readFileSync(".claude/prds/pccp-v0.prd.md","utf8").split(/\r?\n/);
  var m1row=prd.filter(function(l){ return /^\|\s*1\s*\|/.test(l) && l.indexOf("서비스 근거 확보 단계")>=0 })[0]||"";
  var want=/\|\s*complete\s*\|/.test(m1row) ? "complete" : "in-progress";
  // 정규식 이스케이프를 흉내내지 않는다 — M1 의 그 줄은 `\|\s*in-progress\s*\|` 라는 역슬래시
  // 덩어리라, 그것을 다시 정규식으로 맞추려다 두 번 죽었다. **줄을 특정하고 토큰만 바꾼다.**
  var hits=0;
  var src=m[1].split("\n").map(function(l){
    if(l.indexOf("Milestone 1 Status")<0) return l;
    hits+=1; return l.split("in-progress").join(want);
  }).join("\n");
  if(hits!==1){ console.log("M1 7b 의 Status 단정 줄이 "+hits+"개다 — 1개여야 한다. 손으로 확인한다"); process.exit(1) }
  console.log(want==="in-progress"
    ? "PRD 의 M1 행이 아직 in-progress — 기대값 그대로 돌린다"
    : "만료 단정 1건 교체: M1 7b 의 Status 기대값 in-progress -> complete (M1 이 끝났으므로)");
  fs.writeFileSync(".m1-validation.sh", src);
  console.log("M1 Validation 블록 추출: "+src.split("\n").length+"줄")'
bash .m1-validation.sh || { echo "실패: M1 Validation 이 통과하지 않는다 — M2 를 시작하지 않는다(Task 0)"; rm -f .m1-validation.sh; exit 1; }
rm -f .m1-validation.sh
echo "통과: M1 Validation 블록 완주 (Task 0 의 실행 증거 — 요약이 아니라 원문 실행)"

# 2) 자체 점검 — **식별자만** 단정한다. 절대 케이스 수를 쓰지 않는다.
#    이전 판은 `n < 43` 을 두고 "기존 30 + 신규 13" 이라 적었는데, 30 의 출처가 계획 어디에도 없었다.
#    M1 계획은 23 을 **하한**으로 적었고(그 뒤 구현이 30 을 냈다), 문서만 읽는 심사자는 23+13=36 으로
#    계산해 이 줄을 "산술적으로 불가능" 이라 판정했다 — 그리고 그 판정은 문서 근거로는 옳았다
#    (architect/CRITICAL x2). 숫자는 근거를 못 대면 근거가 아니다.
#    식별자 검사가 수 검사보다 **엄격하게 강하다** — 13개 이름이 전부 찍히지 않으면 실패하고,
#    수는 그것을 하나도 더 잡지 못한다. 그래서 수 단정을 **삭제한다**(판정 규칙 7: 추가와 삭제를 같이).
node plugins/pccp/scripts/lint.mjs --selftest > .selftest.out 2>&1 || { cat .selftest.out; exit 1; }
node -e 'var t=require("fs").readFileSync(".selftest.out","utf8");
  if(!/자체 점검 통과/.test(t)){ console.log("selftest 가 통과 줄을 안 찍는다"); process.exit(1) }
  var need=[]; for(var i=1;i<=13;i++) need.push("AP"+i);
  var miss=need.filter(function(id){ return t.indexOf("["+id+"]")<0 });
  if(miss.length){ console.log("selftest 출력에 없는 케이스: "+miss.join(" ")); process.exit(1) }
  console.log("selftest AP 케이스 13개 전부 확인")'
rm -f .selftest.out
# 이 확인이 증명하는 것은 **식별자가 찍혔다**까지다. [AP7] 이 정말 뒤 단계 필드를 제외하는지는
# 2b 가 운영 경로에서 다시 본다 — 함수 통과와 --check-approval 배선은 별개 사실이다.

# 2b) **D2·D3 의 주장을 운영 경로에서 반증한다.** 이전 판은 이 셋을 Acceptance 에만 적고
#     검사를 두지 않았다 — 즉 계획의 핵심 설계 주장 셋이 test 로 존재하지 않았다(test/HIGH·MEDIUM,
#     invariant/HIGH). 표본을 즉석에서 만들어 세 명제를 각각 갈라 본다.
#     이 블록이 **표본 순환을 깨는 유일한 장치**이기도 하다(§위협 모델 7행) — 3·4 의 표본은
#     구현이 만든 값을 되읽지만, 여기서는 입력을 바꿔 출력이 **달라지는지/그대로인지**를 본다.
rm -rf .tmp-d2 .tmp-d2e && mkdir -p .tmp-d2 .tmp-d2e
node --input-type=module -e '
  import { readFileSync, writeFileSync } from "node:fs";
  const { stageArtifactHash } = await import("./plugins/pccp/scripts/lint.mjs");
  const base = JSON.parse(readFileSync("plugins/pccp/fixtures/approval-bound/work.json", "utf8"));
  const clone = () => JSON.parse(JSON.stringify(base));
  const fail = (m) => { console.log("실패: " + m); process.exit(1); };

  // (a) 뒤 단계 필드(body)를 채워도 1-제목 해시는 그대로여야 한다.
  const withBody = clone();
  withBody.sections[0].body = "이 절의 본문을 3-한장 에서 채웠다.";
  if (stageArtifactHash(withBody, "1-제목") !== stageArtifactHash(base, "1-제목"))
    fail("body 를 채웠더니 1-제목 해시가 바뀌었다 — D2 의 단계별 투영이 안 됐다");
  if (stageArtifactHash(withBody, "3-한장") === stageArtifactHash(base, "3-한장"))
    fail("body 를 채웠는데 3-한장 해시가 그대로다 — 투영이 body 를 안 덮는다");

  // (b) 배열 순서 변경은 잡아야 한다. 정렬하면 안 잡힌다.
  const reordered = clone();
  const d = reordered.sections[0].depends_on || [];
  if (d.length < 2) fail("표본의 sections[0].depends_on 이 2개 미만이라 순서 검사를 못 한다");
  reordered.sections[0].depends_on = d.slice().reverse();
  if (stageArtifactHash(reordered, "2-구성") === stageArtifactHash(base, "2-구성"))
    fail("depends_on 순서를 뒤집었는데 2-구성 해시가 그대로다 — 투영이 정렬하고 있다");

  // (c) open_issues 변경은 발행 단계에서만 잡힌다.
  const oi = clone();
  oi.open_issues = (oi.open_issues || []).concat([{ id: "tmp", status: "열림" }]);
  if (stageArtifactHash(oi, "발행") === stageArtifactHash(base, "발행"))
    fail("open_issues 를 바꿨는데 발행 해시가 그대로다 — 투영이 open_issues 를 안 덮는다");
  if (stageArtifactHash(oi, "4-전체") !== stageArtifactHash(base, "4-전체"))
    fail("open_issues 가 4-전체 해시를 바꿨다 — 뒤 단계 필드가 앞 단계로 새고 있다");

  // (e) **grounds 를 바꾸면 여섯 단계가 전부 바뀐다.** 이 계획에서 가장 중요한 불변식이고,
  //     R2 까지 어느 검사도 이것을 재지 않았다 — 세 심사자가 같은 구멍을 지목했다
  //     (invariant/CRITICAL · security/HIGH · test/HIGH). 한 단계라도 안 바뀌면 그 단계의 승인이
  //     근거 변경을 못 보고 살아남는다. 여섯 개를 전부 세는 것이 요점이다: 한 행만 검사하면
  //     STAGE_FIELDS 의 다른 행에서 grounds 가 빠진 구현을 통과시킨다.
  const STAGES = ["0-근거", "1-제목", "2-구성", "3-한장", "4-전체", "발행"];
  if (!(base.grounds || []).length) fail("표본에 grounds 가 0건이라 grounds 차등 검사를 못 한다");
  // 투영이 담는 여섯 칸을 **각각** 흔든다. 한 칸(label)만 흔들면 다른 칸을 빠뜨린 구현이
  // 그대로 통과한다 — 예컨대 `claim` 을 안 넣어도 이 검사는 초록이 된다(architect/LOW).
  const GFIELDS = [
    ["label", (g) => { g.label = g.label + "*" }],
    ["id", (g) => { g.id = g.id + "x" }],
    ["claim", (g) => { g.claim = (g.claim || "") + "!" }],
    ["evidence_ref.kind", (g) => { g.evidence_ref = Object.assign({}, g.evidence_ref, { kind: "query" }) }],
    ["evidence_ref.source", (g) => { g.evidence_ref = Object.assign({}, g.evidence_ref, { source: "docs/other.md" }) }],
    ["evidence_ref.text", (g) => { g.evidence_ref = Object.assign({}, g.evidence_ref, { text: "다른 원문" }) }],
  ];
  GFIELDS.forEach(([name, mutate]) => {
    const gm = clone();
    mutate(gm.grounds[0]);
    const unchanged = STAGES.filter((s) => stageArtifactHash(gm, s) === stageArtifactHash(base, s));
    if (unchanged.length)
      fail("grounds." + name + " 를 바꿨는데 해시가 그대로인 단계: " + unchanged.join(", ")
        + " — 그 칸이 투영에 안 들어간다. 근거를 고쳐도 승인이 안 죽는다");
  });
  // 대칭 버그 하나를 더 막는다: 모든 단계에서 grounds 를 **정렬**하면 위 검사는 통과한다.
  // 순서를 뒤집어 해시가 바뀌는지 본다 (invariant/MEDIUM 이 든 반례 그 자체).
  if ((base.grounds || []).length >= 2) {
    const gr = clone();
    gr.grounds = gr.grounds.slice().reverse();
    if (stageArtifactHash(gr, "0-근거") === stageArtifactHash(base, "0-근거"))
      fail("grounds 순서를 뒤집었는데 해시가 그대로다 — 투영이 grounds 를 정렬하고 있다");
  }

  // (g) **selftest 에만 맡겼던 셋을 운영 경로에서도 잰다.** Validation 2 는 `[AP1]`·`[AP4]`·`[AP12]`
  //     의 이름이 찍혔는지까지만 보므로, 그 이름을 아무 어서션에나 붙인 selftest 도 통과한다
  //     (test/MEDIUM·LOW x2). 셋 다 여기서 한 줄씩이면 실제로 갈린다.
  let threw = false;
  try { stageArtifactHash(base, "없는단계"); } catch (_) { threw = true; }
  if (!threw) fail("[AP1] 모르는 단계에 stageArtifactHash 가 안 던진다 — 오타 단계가 조용히 해시를 만든다");

  const nulls = clone();                      // [AP4] null·undefined·누락이 전부 "" 로 같아진다
  nulls.sections[0].why = null;
  delete nulls.sections[1].why;
  const blanks = clone();
  blanks.sections[0].why = "";
  blanks.sections[1].why = "";
  if (stageArtifactHash(nulls, "2-구성") !== stageArtifactHash(blanks, "2-구성"))
    fail("[AP4] null/누락 과 빈 문자열의 해시가 다르다 — v() 를 안 거치는 칸이 있다");

  const dup = clone();                        // [AP12] 같은 {stage, round} 가 여럿이면 마지막 것
  const cur0 = dup.approvals.filter((a) => a.stage === dup.stage).slice(-1)[0];
  if (!cur0) fail("표본의 현재 단계 승인이 없어 [AP12] 를 못 잰다");
  dup.approvals.push(Object.assign({}, cur0, { artifact_hash: "0".repeat(64), note: "재승인(깨진 해시)" }));
  writeFileSync(".tmp-d2e/work.json", JSON.stringify(dup, null, 2));

  // (d) 라운드가 다르면 앞 라운드 승인은 현재 판정을 통과시키지 못한다 (D3 의 실측된 구멍).
  const nextRound = clone();
  nextRound.round = (base.round ?? 1) + 1;
  writeFileSync(".tmp-d2/work.json", JSON.stringify(nextRound, null, 2));
  console.log("통과: 2b(a~c) 단계별 투영 — body/순서/open_issues 가 각각 옳은 단계에서만 해시를 바꾼다");
  console.log("통과: 2b(e) grounds 변경이 " + STAGES.length + "개 단계 전부의 해시를 바꾼다");
  console.log("통과: 2b(g) [AP1] 모르는 단계 throw · [AP4] null/누락 = 빈 문자열");
'
# 2b(g) 의 나머지 절반 — [AP12] 는 함수가 아니라 판정이라 운영 경로에서 본다. 같은 {stage, round}
# 를 두 번 적고 **뒤엣것을 깨뜨렸다.** 앞엣것을 보는 구현이면 통과해 버리므로, 여기서 exit 3 이
# 나와야 "마지막 것을 본다" 가 참이다.
expect_exit 3 "2b(g) [AP12] 재승인이 여럿이면 마지막 것으로 판정한다" -- \
  node plugins/pccp/scripts/lint.mjs --work .tmp-d2e --check-approval
expect_exit 3 "2b(d) 라운드가 올라가면 앞 라운드 승인으로는 통과하지 못한다" -- \
  node plugins/pccp/scripts/lint.mjs --work .tmp-d2 --check-approval
set +e; node plugins/pccp/scripts/lint.mjs --work .tmp-d2 --check-approval --json > .tmp-d2/verdict.json 2>/dev/null; set -e
node -e 'var j=JSON.parse(require("fs").readFileSync(".tmp-d2/verdict.json","utf8"));
  if(j.verdict!=="missing"){ console.log("라운드 불일치의 verdict 가 "+j.verdict+" — missing 이어야 한다"); process.exit(1) }
  console.log("통과: 2b(d) 라운드 불일치가 missing 으로 판정된다 — D3 의 실측된 구멍이 닫혔다")'

# 2b(f) **타입과 falsy 를 운영 경로에서 가른다.** `[AP13]`·`[AP9]` 는 selftest 식별자일 뿐이고,
#       Validation 2 는 그 이름이 찍혔는지까지만 본다 — 문자열 라운드도, `artifact_hash: null` 도
#       어느 블록에서도 실제로 통과시켜 본 적이 없었다(test/HIGH · invariant/HIGH·MEDIUM).
node -e 'var fs=require("fs");
  var w=JSON.parse(fs.readFileSync("plugins/pccp/fixtures/approval-bound/work.json","utf8"));
  var s=JSON.parse(JSON.stringify(w)); s.round=String(s.round==null?1:s.round);   // 숫자 -> 문자열
  fs.mkdirSync(".tmp-d2b",{recursive:true}); fs.writeFileSync(".tmp-d2b/work.json",JSON.stringify(s,null,2));
  var n=JSON.parse(JSON.stringify(w));
  (n.approvals||[]).forEach(function(a){ if(a.stage===n.stage) a.artifact_hash=null });   // 있음 -> null
  fs.mkdirSync(".tmp-d2c",{recursive:true}); fs.writeFileSync(".tmp-d2c/work.json",JSON.stringify(n,null,2));
  // **승인 쪽 round 도 흔든다.** work.round 만 문자열로 만들면 asRound 를 왼쪽에만 건 구현이
  // 통과한다 — 그 비대칭이 정확히 R4 #1 의 결함이었다(invariant/MEDIUM).
  var d=JSON.parse(JSON.stringify(w));
  (d.approvals||[]).forEach(function(a){ a.round=String(a.round==null?1:a.round) });
  fs.mkdirSync(".tmp-d2d",{recursive:true}); fs.writeFileSync(".tmp-d2d/work.json",JSON.stringify(d,null,2));
  console.log("2b(f) 표본 3종 생성: work.round 문자열, approvals[].round 문자열, artifact_hash=null")'
expect_exit 2 "2b(f) work.round 가 문자열이면 조용히 통과하지 않고 실행 실패로 죽는다" -- \
  node plugins/pccp/scripts/lint.mjs --work .tmp-d2b --check-approval
expect_exit 2 "2b(f) approvals[].round 가 문자열이어도 죽는다 (asRound 가 양쪽에 걸린다)" -- \
  node plugins/pccp/scripts/lint.mjs --work .tmp-d2d --check-approval
expect_exit 3 "2b(f) artifact_hash 가 null 이면 unbound 로 거부된다 (필드를 비우는 것이 우회가 아니다)" -- \
  node plugins/pccp/scripts/lint.mjs --work .tmp-d2c --check-approval
set +e; node plugins/pccp/scripts/lint.mjs --work .tmp-d2c --check-approval --json > .tmp-d2c/v.json 2>/dev/null; set -e
node -e 'var j=JSON.parse(require("fs").readFileSync(".tmp-d2c/v.json","utf8"));
  if(j.verdict!=="unbound"){ console.log("artifact_hash=null 의 verdict 가 "+j.verdict); process.exit(1) }
  console.log("통과: 2b(f) null 이 unbound 로 판정된다")'
rm -rf .tmp-d2 .tmp-d2b .tmp-d2c .tmp-d2d .tmp-d2e

# 3) 표본 3종 — 운영 경로에서 갈린다
expect_exit 0 "판본에 묶인 승인은 통과한다 (거짓 양성 아님)" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-bound --check-approval
expect_exit 3 "제목이 바뀐 뒤의 승인은 거부된다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-stale --check-approval
expect_exit 3 "artifact_hash 없는 옛 승인은 거부된다" -- \
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-unbound --check-approval

# 4) 거부 사유가 stale 과 unbound 를 **구분해 말하는가.** 종료 코드가 같으므로 코드만으로는
#    "고쳤다" 와 "애초에 안 묶였다" 가 안 갈린다. 사람이 할 일이 서로 다르다.
set +e; node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-stale --check-approval --json > .ap.json 2>/dev/null; set -e
node -e 'var j=JSON.parse(require("fs").readFileSync(".ap.json","utf8"));
  if(j.verdict!=="stale"){ console.log("stale 표본의 verdict 가 "+j.verdict); process.exit(1) }
  console.log("stale 판정 확인")'
set +e; node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-unbound --check-approval --json > .ap.json 2>/dev/null; set -e
node -e 'var j=JSON.parse(require("fs").readFileSync(".ap.json","utf8"));
  if(j.verdict!=="unbound"){ console.log("unbound 표본의 verdict 가 "+j.verdict); process.exit(1) }
  console.log("unbound 판정 확인")'
rm -f .ap.json

# 5) **앞 단계 승인이 죽으면 현재 단계 재승인만으로 통과하지 못한다.** Task 3 의 핵심 조건이고,
#    없으면 제목을 고치고 마지막 단계만 재승인하는 우회가 열린다. 표본을 즉석에서 만든다.
rm -rf .tmp-ap && mkdir -p .tmp-ap
node --input-type=module -e '
  import { readFileSync, writeFileSync } from "node:fs";
  const { stageArtifactHash } = await import("./plugins/pccp/scripts/lint.mjs");
  const w = JSON.parse(readFileSync("plugins/pccp/fixtures/approval-bound/work.json", "utf8"));
  w.sections[0].title = w.sections[0].title + "x";        // 1-제목 승인을 죽인다
  const cur = w.stage, r = w.round ?? 1;
  for (const a of w.approvals) {                          // 현재 단계만 다시 묶어 준다
    if (a.stage === cur && (a.round ?? 1) === r) a.artifact_hash = stageArtifactHash(w, cur);
  }
  writeFileSync(".tmp-ap/work.json", JSON.stringify(w, null, 2));
'
expect_exit 3 "앞 단계 승인이 죽었으면 현재 단계 재승인만으로는 통과하지 않는다" -- \
  node plugins/pccp/scripts/lint.mjs --work .tmp-ap --check-approval
rm -rf .tmp-ap

# 6) 명령 본문이 배선을 **적었는가**. 적혀 있음이지 지켜짐이 아니다 — §위협 모델 3행.
node -e 'var fs=require("fs");
  var nx=fs.readFileSync("plugins/pccp/commands/next.md","utf8");
  var need=[["--check-approval","기계 판정 호출"],["artifact_hash","승인 스키마"],["unbound","옛 승인 거부"],["round","라운드 구분"]];
  var miss=need.filter(function(p){ return nx.indexOf(p[0])<0 }).map(function(p){ return p[1] });
  if(miss.length){ console.log("next.md 에 없는 것: "+miss.join(", ")); process.exit(1) }
  var st=fs.readFileSync("plugins/pccp/commands/start.md","utf8");
  if(st.indexOf("\"round\": 1")<0){ console.log("start.md 템플릿에 round: 1 이 없다"); process.exit(1) }
  console.log("명령 본문 배선 확인 (적혀 있음까지)")'

# 7) 실제 과제 — 현재 라운드 승인이 전부 판본에 묶였다
expect_exit 0 "fc-coupon-b 의 현재 라운드 승인이 전부 판본에 묶여 있다" -- \
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --check-approval

# 8) 무효화가 실제로 발화한 기록이 있다. 파일의 존재와 내용 형식까지가 판정이다 —
#    관측이 성실했는지는 판정하지 않는다(§위협 모델).
node -e 'var fs=require("fs"); var p=".pccp/fc-coupon-b/approval-stale.txt";
  if(!fs.existsSync(p)){ console.log("Task 9 미완료: "+p+" 가 없다"); process.exit(1) }
  var t=fs.readFileSync(p,"utf8");
  if(t.trim().length<200){ console.log("기록이 200자 미만 — 출력을 그대로 안 옮겼다"); process.exit(1) }
  if(!/exit 3|종료 코드 3/.test(t)){ console.log("거부 종료 코드가 기록에 없다"); process.exit(1) }
  if(!/stale/.test(t)){ console.log("판정 문자열(stale)이 기록에 없다"); process.exit(1) }
  if(!/증명하지 않는|안 하는 것/.test(t)){ console.log("증명하지 않는 것을 안 적었다"); process.exit(1) }
  console.log("무효화 관측 기록 확인")'

# 9) 실제 과제 — 규칙이 새 단계에서 돈다
expect_exit 0 "fc-coupon-b 가 3-한장 을 통과한다" -- \
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --stage 3-한장
expect_exit 0 "fc-coupon-b 가 4-전체 를 통과한다" -- \
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --stage 4-전체

# 10) **산출물 존재로 완주를 판정한다.** 체크 표시 != 완주.
node -e 'var fs=require("fs");
  var w=JSON.parse(fs.readFileSync(".pccp/fc-coupon-b/work.json","utf8"));
  var r=w.round==null?1:w.round;
  var need=["0-근거","1-제목","2-구성","3-한장","4-전체"];
  var got={}; (w.approvals||[]).forEach(function(a){ if((a.round==null?1:a.round)===r) got[a.stage]=1 });
  var miss=need.filter(function(s){ return !got[s] });
  if(miss.length){ console.log("라운드 "+r+" 에 승인 없는 단계: "+miss.join(" ")); process.exit(1) }
  if(w.stage!=="4-전체"&&w.stage!=="발행"){ console.log("stage 가 "+w.stage+" — 4-전체 까지 안 갔다"); process.exit(1) }
  var empty=(w.sections||[]).filter(function(s){ return !String(s.body||"").trim() }).map(function(s){ return s.id });
  if(empty.length){ console.log("body 가 빈 절: "+empty.join(" ")); process.exit(1) }
  if(!fs.existsSync(".pccp/fc-coupon-b/draft.md")){ console.log("draft.md 가 없다"); process.exit(1) }
  console.log("4단계 완주 확인: 승인 "+need.length+"단계, 절 "+w.sections.length+"개 본문 채움")'

# 11) 전량 폐기 실측이 **기록됐는가.** 0회여도 그렇게 적혀야 한다 — 안 적으면 지표가 공백이다.
node -e 'var fs=require("fs");
  var p=fs.readFileSync(".claude/prds/pccp-v0.prd.md","utf8");
  var row=p.split(/\r?\n/).filter(function(l){ return l.indexOf("완성 단계 전량 폐기")>=0 })[0];
  if(!row){ console.log("PRD 에 전량 폐기 행이 없다"); process.exit(1) }
  if(!/실측|관측|[0-9]+회/.test(row)){ console.log("전량 폐기 행에 이번 과제의 실측이 없다"); process.exit(1) }
  console.log("전량 폐기 실측 기록 확인")'

# 12) PRD 원장 — M1 complete, M2 in-progress, Plan 칸 해시가 재계산값과 같다
node -e 'var fs=require("fs"); var cp=require("child_process");
  var lines=fs.readFileSync(".claude/prds/pccp-v0.prd.md","utf8").split(/\r?\n/);
  // **행 앵커가 있어야 한다.** 이름만으로 거르면 §Hypothesis 의 서술 문장이 먼저 잡히고,
  // 그 줄에는 complete 가 없으므로 M1 을 무엇으로 적든 이 검사는 통과할 수 없다.
  // Validation 0·1 은 같은 파일에서 이미 행 앵커를 쓴다 — 12 만 빠뜨렸다.
  var m1=lines.filter(function(l){ return /^\|\s*1\s*\|/.test(l) && l.indexOf("서비스 근거 확보 단계")>=0 })[0];
  var m2=lines.filter(function(l){ return /^\|\s*2\s*\|/.test(l) && l.indexOf("대리물 승인 절차 실전 통과")>=0 })[0];
  if(!m1||!/\bcomplete\b/.test(m1)){ console.log("M1 행이 complete 가 아니다"); process.exit(1) }
  if(!m2||!/\bin-progress\b/.test(m2)){ console.log("M2 행이 in-progress 가 아니다"); process.exit(1) }
  var path=".claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md";
  if(m2.indexOf(path)<0){ console.log("M2 행이 이 계획 경로를 안 가리킨다"); process.exit(1) }
  var want=cp.execFileSync("node",["plugins/pccp/scripts/lint.mjs","--hash-plan",path],{encoding:"utf8"}).trim();
  if(m2.indexOf(want)<0){ console.log("M2 행의 해시가 재계산값과 다르다 — 기대 "+want.slice(0,16)+"..."); process.exit(1) }
  console.log("PRD 원장 확인: M1 complete · M2 in-progress · 해시 일치")'
```

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| 판본 해시가 너무 넓어 정상 편집마다 승인이 죽고, 사람이 절차를 건너뛴다 | 중간 | D2 의 단계별 투영으로 뒤 단계 필드를 제외한다. `[AP7]` 이 그것을 단정하고, Validation 9 가 실제 과제에서 `3-한장` 본문 추가가 `1-제목` 승인을 죽이지 않는 것을 확인한다 |
| `grounds` 를 고치면 그 라운드 승인이 전부 죽어 라운드 비용이 커진다 | 중간 | 의도한 동작이다(§Scope 4 와 같은 방향). `/pccp:ground` 재실행은 라운드를 올리므로 승인이 애초에 0건이 되고, 죽는 것이 아니라 새로 받는 것이 된다 |
| `fc-coupon-b` 는 답을 아는 과제라 "전량 폐기 0회" 가 하네스의 효과인지 과제의 성질인지 안 갈린다 | 높음 | 갈리지 않는다고 산출물에 적는다. PRD §Risks 의 "표본 1" 행과 같은 처리다. 2·3번째 과제로 미룬다 |
| 사람이 `artifact_hash` 를 손으로 적어 넣어 통과시킨다 | 중간 | 막지 않는다(§위협 모델 1행). v0 은 1인 로컬 전제이고, `next.md` 는 "명령이 찍은 값을 옮겨 적는다" 로 규정만 한다 |
| 라운드 1 승인 3건이 `unbound` 로 남아 나중에 되살아난다 | 낮음 | 판정이 `{stage, round}` 로 좁혀지므로 라운드 2 판정에 안 걸린다. Validation 10 이 현재 라운드만 센다 |
| `--check-approval` 을 `next.md` 가 안 부르는 실행이 나온다 | 중간 | 막지 못한다(§위협 모델 3행). Validation 6 이 판정하는 것은 **적혀 있음**까지다 |
| Task 10·11 의 본문 품질이 낮아 사용자가 전량 반려 → 지표 첫 행이 깨진다 | 중간 | 그것이 실측이다. Task 11 이 발생 시 기록을 요구하고 Validation 11 이 기록 여부를 판정한다. 숨기는 쪽이 실패다 |
| M1 의 Validation 23개 중 일부가 지금 실패한다 | 낮음 | Task 0 이 M2 착수 **전에** 그것을 드러낸다. 실패하면 M2 를 시작하지 않는다 |

## Acceptance

**체크 표시가 인수가 아니다. 위 `Validation` 블록 14개(0·1·2·2b·3~12)가 전부 인수다.** `set -e` 로
돌아 하나라도 실패하면 거기서 멈춘다. 아래 목록은 무엇을 봐야 하는지의 안내다.

- [ ] M1 의 Validation 23개가 전부 통과하고 PRD M1 행이 `complete` 다 — **Validation 0 이 그 한 글자를 선행으로 강제**한다
- [ ] `stageProjection` 이 **뒤 단계 필드를 제외한다** — `3-한장` 본문 추가가 `1-제목` 해시를 안 바꾼다 (Validation 2b(a))
- [ ] `stageProjection` 이 배열 순서 변경을 잡는다 — `depends_on` 을 뒤집으면 `2-구성` 해시가 바뀐다 (Validation 2b(b))
- [ ] **`grounds` 를 고치면 여섯 단계 해시가 전부 바뀐다** (Validation 2b(e)) — 한 단계라도 안 바뀌면 그 단계 승인이 근거 변경을 못 보고 살아남는다
- [ ] `open_issues` 가 `발행` 해시만 바꾸고 `4-전체` 해시는 안 바꾼다 (Validation 2b(c))
- [ ] **`round` 가 문자열이면 운영 경로에서 exit 2 로 죽는다** (Validation 2b(f)) — `"2"` 를 조용히 `2` 로 바꾸지 않는다
- [ ] **`artifact_hash: null` 이 `unbound` 로 거부된다** (Validation 2b(f)) — 필드를 비우는 것이 우회가 아니다
- [ ] `approvals[].round` 가 문자열이어도 죽는다 — `asRound` 가 **양쪽**에 걸린 것을 운영 경로가 증명한다 (Validation 2b(f))
- [ ] `grounds` 의 **여섯 칸을 각각** 흔들어 여섯 단계 해시가 전부 바뀐다 (Validation 2b(e)) — 한 칸만 흔들면 다른 칸 누락을 못 잡는다
- [ ] `checkApprovals` 가 비교 **양쪽**에 `asRound` 를 걸고, `ok` 가 같은 라운드의 **모든** 승인을 본다 — 산문이 아니라 Task 3 의 코드로 고정
- [ ] `[AP1]`~`[AP13]` 이 §자체 점검 케이스 표가 정한 것을 각각 단정한다 — 이름만 맞춘 어서션이 아니다
- [ ] `[AP1]`·`[AP4]`·`[AP12]` 는 **운영 경로에서도** 갈린다 (Validation 2b(g)) — selftest 이름만으로는 못 믿는다
- [ ] **라운드가 올라가면 앞 라운드 승인으로 통과하지 못한다** — verdict 가 `missing` 이다 (Validation 2b(d))
- [ ] 판본에 묶인 승인이 통과한다 (거짓 양성 아님 — Validation 3 의 첫 줄)
- [ ] 제목이 바뀐 뒤의 승인이 exit 3 으로 거부된다
- [ ] `artifact_hash` 없는 옛 승인이 통과가 아니라 **거부**다 (필드 삭제가 우회가 되지 않는다)
- [ ] `stale` 과 `unbound` 를 **판정 문자열로 구분해 말한다** (Validation 4 — 종료 코드는 같다)
- [ ] **앞 단계 승인이 죽었으면 현재 단계 재승인만으로 통과하지 못한다** (Validation 5)
- [ ] 표본이 굳힌 절대값과 별개로 **변화**가 관측된다 — 표본 순환은 Validation 2b·5 로만 깨진다(§위협 모델 7행)
- [ ] `next.md` 가 `--check-approval` 을 부르고 승인 스키마에 `artifact_hash`·`round` 가 있다 — **적혀 있음까지**
- [ ] `start.md` 템플릿에 `round: 1`, `ground.md` 가 라운드 전환에서 `round` 를 올린다
- [ ] `fc-coupon-b` 의 현재 라운드 승인이 전부 판본에 묶여 exit 0 이다
- [ ] **무효화가 실제로 발화한 출력이 `approval-stale.txt` 에 남았고**, 증명하지 않는 것도 같이 적혔다
- [ ] `fc-coupon-b` 가 `3-한장`·`4-전체` 규칙을 통과한다
- [ ] **5단계 전부에 이번 라운드 승인이 있고 모든 절의 `body` 가 비어 있지 않다** (Validation 10 — 체크 표시로는 흉내낼 수 없다)
- [ ] 전량 폐기 실측이 PRD §Success Metrics 에 **0회든 N회든 기록**됐다
- [ ] PRD M2 행이 `in-progress` + 이 계획 경로 + `--hash-plan` 재계산값과 일치하는 해시
- [ ] 게이트/경로를 실제로 1회 완주하고 산출물을 확인 (단위 test 통과 != 경로 작동)

**마지막 두 항목이 이 계획의 핵심이다.** M1 의 직전 계획이 `.claude/archive/2026-09-01/` 로 폐기된
사유는 코드가 틀려서가 아니라 **실제 과제 없이 세워졌기 때문**이다. Task 1~7 만으로는 M2 가 완료되지
않는다 — PRD 가 *"어떤 prototype 의 완료도 Milestone 1 의 인수가 아니다"* 라고 적었고, M2 의 Outcome 은
"실제 기획서 1건이 4단계를 순서대로 통과" 다.

## Multi-Perspective Fan-out

건너뛰었다. 이 세션의 운영 지시가 요청 없는 workflow·subagent 사용을 금지하고, fan-out 은
`MCCP_PLAN_FANOUT=off` 로 opt-out 이 규정된 **GROUND 보강**이지 게이트가 아니다.
대신 위 `Patterns to Mirror` 를 인라인으로 채웠다 — 8행 전부가 실제 파일의 실제 줄이다.
Phase 5 의 승인 패널은 게이트이므로 건너뛰지 않는다.

## R1 지적 처리 (L2 패널 0 pass / 4 fail, 14건)

| # | 관점/등급 | 지적 | 처리 |
|---|---|---|---|
| 1 | architect/CRITICAL x2 | Validation 2 의 `n<43` 이 산술적으로 불가능하다 — M1 계획이 23을 적었으니 23+13=36 이다 | **흡수(삭제).** 문서 근거로는 심사자가 옳다. 30 은 실측값(2026-09-02 `--selftest` 출력)인데 계획이 그 출처를 안 적었다. 수 단정을 **지웠다** — 식별자 13개 검사가 수보다 엄격하게 강하고, 수는 그것이 못 잡는 것을 하나도 안 잡는다 |
| 2 | security/HIGH | Task 1 의 투영 서술이 `open_issues` 를 빠뜨렸다. D2 표는 `발행` 이 덮는다고 적었다 | **흡수.** Task 1 에 `open_issues` 투영 줄을 추가하고, Validation 2b(c) 가 `발행` 해시만 바뀌고 `4-전체` 는 안 바뀌는 것을 본다 |
| 3 | test/HIGH | D2 의 단계별 투영 주장이 어느 Validation 에도 없다 | **흡수.** Validation 2b(a)(b) 신설 — body 추가가 `1-제목` 해시를 안 바꾸고, `depends_on` 뒤집기가 `2-구성` 해시를 바꾼다 |
| 4 | test/CRITICAL · invariant/MEDIUM | 표본 해시가 구현에서 나와 순환이다. 버그가 있으면 표본이 그것을 정답으로 굳힌다 | **인정하고 적었다.** 없앨 수 없다 — 손으로 적어도 기댓값의 정의는 하나다. §위협 모델 7행을 신설하고, 순환 밖 관측점은 **차등 검사**(2b·5)뿐임을 Task 5 와 위협 모델 양쪽에 적었다 |
| 5 | test/MEDIUM · invariant/HIGH | 라운드 필터가 test 로 없다. `round ?? 1` 기본값 때문에 우연히 통과할 수 있다 | **흡수.** Validation 2b(d) 신설 — 라운드를 올린 표본에서 exit 3 이고 verdict 가 `missing` 인 것을 단정한다 |
| 6 | test/MEDIUM | Task 0(M1 선행)이 강제되지 않는다 | **흡수.** Validation 0 이 PRD M1 행의 `complete` 를 본다. Task 0 만이 그 글자를 쓰므로 선행의 증거가 된다 |
| 7 | invariant/MEDIUM | Validation 0 이 Task 8 의 운영 선행을 안 본다 — 7번이 죽을 때 코드 결함인지 미실행인지 안 갈린다 | **흡수.** Validation 0 에 `fc-coupon-b` 현재 라운드 승인의 `artifact_hash` 존재 진단을 넣었다. 판정이 아니라 진단이다 |
| 8 | invariant/LOW | Validation 이 Task 대비 언제 도는지 안 적혀 있다 | **흡수.** §실행 순서에 "Validation 은 Task 0~12 가 전부 끝난 뒤 한 번 돈다" 를 명시했다 |
| 9 | invariant/MEDIUM | Validation 6 은 `next.md` 가 실제로 부르는지는 안 본다 | **반려 — 이미 그렇게 적혀 있다.** §위협 모델 3행과 Validation 6 주석이 "적혀 있음까지" 라고 규정했고 심사자도 그 줄을 인용했다. 더 얹지 않는다(판정 규칙 3) |
| 10 | invariant/LOW | `STAGE_FIELDS` 가 하드코딩이라 스키마가 늘면 손으로 고쳐야 한다 | **반려 — YAGNI.** 필드가 실제로 늘 때 고친다. 지금 설정층을 만들면 사용처 1개짜리 추상이 된다 |
| 11 | test/MEDIUM | Validation 5 가 합성 표본이라 실제 과제에서 같은 상황을 안 본다 | **반려.** 실제 과제에서 앞 단계 승인을 일부러 죽이는 것은 Task 9 가 이미 한다(`approval-stale.txt`). 같은 사실을 두 번 재지 않는다 |

## R2 지적 처리 (L2 패널 **2 pass** / 2 fail, 10건)

architect·security 가 pass 로 뒤집혔다. 남은 둘의 지적을 처리한다.

| # | 관점/등급 | 지적 | 처리 |
|---|---|---|---|
| 1 | invariant/CRITICAL · HIGH | `STAGE_FIELDS` 스니펫에 `grounds` 키가 없다. 산문은 "모든 단계" 라 적었지만 표만 보고 구현하면 근거를 고쳐도 승인이 안 죽는다 | **흡수.** 여섯 행 전부에 `grounds: true` 를 명시하고, `stageProjection` 의 뼈대 코드를 실었다 — 세 갈래(`grounds`·`sections`·`open_issues`)를 눈으로 셀 수 있게 |
| 2 | invariant/HIGH | Validation 0 의 M1 `complete` 검사는 파일 상태이지 실행 증거가 아니다. 한 글자만 고치면 통과한다 | **흡수(교체).** 그 검사를 **지웠다.** Validation 1 이 M1 계획의 `## Validation` 아래 첫 bash 펜스를 **꺼내서 실행**한다. 요약을 베끼면 M1 의 재현이 아니라 M2 의 주장이 되므로, 원문을 그대로 돌린다 |
| 3 | invariant/MEDIUM | `ground.md` 의 라운드 증가가 실행으로 검증되지 않는다 — 결과만 재고 원인은 안 잰다 | **인정하고 적었다.** §위협 모델에 행을 신설했다. 이번 과제는 라운드 3을 안 돌아 증가를 관측할 기회가 없다. 새 검사를 붙이지 않는다(판정 규칙 3) |
| 4 | test/MEDIUM | Task 8 이 `artifact_hash` 를 어디서 얻는지 안 적었다 | **흡수.** `--check-approval --json` 의 `rows[].expected` 를 옮겨 적는다고 명령까지 적었다 |
| 5 | invariant/MEDIUM · test/LOW | 표본 순환이 남아 있다 | **이미 처리됨(R1 #4).** §위협 모델 7행과 Task 5 가 순환을 인정하고, 순환 밖 관측점이 차등 검사뿐임을 적었다. 심사자도 그 완화를 인용했다 |
| 6 | invariant/MEDIUM · test/LOW | Validation 6 은 `next.md` 의 실제 호출을 안 본다 | **반려 — 이미 그렇게 적혀 있다.** 두 심사자 모두 그 문장을 근거로 인용했다. 규정과 검사가 일치하는데 더 얹으면 형식 채우기가 된다(판정 규칙 3) |
| 7 | test/LOW | Validation 0 이 Task 0 에 의존하는 순서가 취약하다 | **소멸.** #2 로 그 검사 자체가 사라졌다 |
| 8 | test/LOW | 표본의 `sections[0]` 구조가 안 보여 2b(b) 가 공회전할 수 있다 | **반려 — 공회전하지 않는다.** 2b(b) 는 `depends_on` 이 2개 미만이면 `실패: 표본의 sections[0].depends_on 이 2개 미만이라 순서 검사를 못 한다` 로 죽는다. 조용히 통과하는 경로가 없다 |

## R3 지적 처리 (L2 패널 1 pass / 3 fail, 12건)

**세 심사자가 서로 모른 채 같은 구멍을 지목했다** — `grounds` 변경이 해시를 바꾸는지 재는 검사가
없었다(invariant/CRITICAL · security/HIGH · test/HIGH). R2 가 `grounds` 를 표에 명시하게 만들었지만,
**명시한 것을 재지는 않았다.** 이 라운드의 값은 그 하나다.

| # | 관점/등급 | 지적 | 처리 |
|---|---|---|---|
| 1 | invariant/CRITICAL · security/HIGH · test/HIGH | `grounds` 를 고쳤을 때 해시가 바뀌는지 재는 검사가 없다 | **흡수.** Validation 2b(e) 신설 — `grounds[0].label` 을 고쳐 **여섯 단계 전부**의 해시가 바뀌는지 센다. 한 단계만 보면 다른 행에서 grounds 가 빠진 구현을 통과시킨다 |
| 2 | security/MEDIUM · test/HIGH | `if (f.grounds)` 조건이 중복이고, 조건을 빠뜨린 구현도 test 가 안 잡는다 | **흡수(삭제).** `grounds: true` 키 6개와 조건문을 **지웠다.** 여섯 개가 전부 참인 플래그는 끌 수 없는 스위치이고 틀리게 적힐 수만 있는 자리다. 무조건 포함으로 바꾸면 그 실수가 성립하지 않는다 |
| 3 | security/HIGH | `round` 타입 강제가 없다 — `"2"` 와 `2` 가 `===` 로 갈려 정상 승인이 전부 `missing` 이 된다 | **흡수.** `asRound()` 로 양쪽을 통과시키고, 정수가 아니면 **던진다**(exit 2). 조용한 강제 변환을 안 하는 이유는 잘못된 타입 자체가 사람이 고쳐야 할 사건이기 때문이다. `[AP13]` 이 단정한다 |
| 4 | invariant/HIGH | Acceptance 에 "grounds 가 모든 단계에 들어간다" 가 없다 | **흡수.** Acceptance 에 2b(e)·`[AP13]`·AP 정의 3행을 추가했다 |
| 5 | test/MEDIUM | `[AP1]`~`[AP13]` 이 무엇을 재는지 계획이 안 정했다 — 이름만 맞추면 통과한다 | **흡수.** §자체 점검 케이스 절 신설. 13건의 단정을 표로 고정하고, 그중 4건은 운영 경로에서 다시 잰다고 명시했다 |
| 6 | security/HIGH · test/MEDIUM | 표본에 `grounds` 가 없으면 2b(e) 가 성립하지 않는다 | **흡수.** Task 5 가 `approval-bound` 에 `grounds` 1건 이상과 `open_issues` 키를 요구하고, 2b 는 비어 있으면 **명시적으로 죽는다** |
| 7 | invariant/MEDIUM | `stageProjection` 의 `.map(v)` 가 어디서 오는지 모호하다 | **흡수.** `plugins/pccp/scripts/lint.mjs:29` 의 모듈 수준 헬퍼라고 적었다 |
| 8 | invariant/MEDIUM | Validation 1 이 M1 계획 구조에 취약하다 | **반려 — 이미 닫혀 있다.** 치환 대상 줄이 정확히 1개가 아니면 `hits!==1` 로 죽고, 메시지가 "손으로 확인한다" 를 지시한다. 조용히 지나가는 경로가 없다 |
| 9 | test/MEDIUM | M1 의 23개가 M2 변경 후에도 유효한지 검증되지 않는다 | **반려 — 그것이 Validation 1 이다.** M1 블록을 M2 변경이 **끝난 뒤에** 실제로 돌린다. 요약을 베끼는 것이 아니라 원문 실행이므로, M2 가 깬 것이 있으면 거기서 죽는다 |
| 10 | test/MEDIUM · invariant/MEDIUM | 표본 순환이 남아 있다 | **#1 로 좁혔다.** 차등 검사가 못 덮던 축이 정확히 `grounds` 였고 2b(e) 가 그것을 덮는다. 순환 자체는 §위협 모델 7행대로 남는다 |

## R4 지적 처리 (L2 패널 **2 pass** / 2 fail, 6건)

architect·security 가 통과했다. 남은 둘의 지적은 **"산문으로 규정했지만 코드와 검사로는 안 굳혔다"**
한 갈래로 모인다.

| # | 관점/등급 | 지적 | 처리 |
|---|---|---|---|
| 1 | test/HIGH · invariant/HIGH | `asRound` 가 비교의 **양쪽**에 걸리는지 코드가 안 보여 준다. 한쪽만 걸면 정상 승인이 전부 `missing` 이 된다 | **흡수.** Task 3 에 `checkApprovals` 뼈대 코드를 실었다 — `asRound(work.round)` 와 `asRound(a?.round)` 가 같은 줄에 보인다 |
| 2 | test/HIGH | 어느 Validation 도 `round` 에 문자열을 넣어 보지 않는다. `[AP13]` 은 selftest 식별자일 뿐이다 | **흡수.** Validation 2b(f) 신설 — 문자열 라운드 표본으로 **운영 경로에서 exit 2** 를 단정한다 |
| 3 | invariant/MEDIUM | `artifact_hash: null` 이 `unbound` 인지 `없으면` 이 모호하다. `null` 을 적어 넣는 것이 우회가 될 수 있다 | **흡수.** falsy(`!a.artifact_hash`)로 못박고 코드에 주석을 달았다. 2b(f) 가 `null` 표본으로 `unbound` 를 단정한다 |
| 4 | invariant/MEDIUM | 2b(e) 는 **대칭** 버그를 못 잡는다 — 모든 단계에서 grounds 를 정렬해도 통과한다 | **부분 흡수.** 든 반례(정렬)를 2b(e) 에 추가했다 — grounds 순서를 뒤집어 해시가 바뀌는지 본다. 다만 "모든 단계에서 grounds 를 빼는" 쪽은 **이미 잡힌다**(전부 안 바뀌므로 6개가 다 unchanged 로 걸린다) |
| 5 | invariant/MEDIUM | cascade(`ok` 가 전 단계를 본다)가 산문뿐이고 Validation 5 는 1경로만 본다 | **흡수.** #1 의 코드에 `bad = [...last.values()].filter(...)` 로 **모든** 승인을 보는 것이 드러난다. 즉시 앞 단계만 보는 구현은 그 줄과 다르다 |
| 6 | invariant/LOW | Validation 1 의 펜스 추출 정규식이 M1 구조 변경에 취약하다 | **흡수.** 지문 2개(`expect_exit()`·`Milestone 1 Status`)와 300줄 하한을 확인한다. 엉뚱한 블록을 잡으면 통과가 아니라 실패다 |

## R5 지적 처리 (L2 패널 **2 pass** / 1 fail / 1 무응답, 6건)

`test` 리뷰어가 `StructuredOutput` 을 호출하지 않고 끝나 **coverage 3/4** 가 됐다. 이것은 지적이
아니라 실행 실패이고, **무응답을 통과로 세지 않는다** — 정족수 3 을 못 채우므로 라운드는 계속된다.

| # | 관점/등급 | 지적 | 처리 |
|---|---|---|---|
| 1 | invariant/HIGH | `next.md` 의 명령 호출이 텍스트 지시일 뿐 강제되지 않는다 | **반려 — 3라운드째 같은 지적이고 이미 규정돼 있다.** §위협 모델 3행과 Validation 6 주석이 "적혀 있음까지" 라고 못박았고 심사자도 그 줄을 인용했다. 훅은 UI2 로 v0 범위 밖이다. 여기에 장치를 더하면 규정과 검사가 어긋난다(판정 규칙 3) |
| 2 | invariant/MEDIUM | 2b(f) 가 `work.round` 만 흔들고 `approvals[].round` 는 안 흔든다 — `asRound` 를 왼쪽에만 건 구현이 통과한다 | **흡수.** 표본을 3종으로 늘려 승인 쪽 라운드도 문자열로 만들고 exit 2 를 단정한다. R4 #1 의 비대칭이 바로 이 자리였다 |
| 3 | invariant/MEDIUM | Validation 0 의 Task 8 진단이 "하나도 없을 때" 만 잡아 부분 완료를 놓친다 | **흡수.** `artifact_hash` 가 **없는 단계 이름을 전부** 열거하도록 바꿨다. 부분 완료가 가장 헷갈리는 상태다 |
| 4 | invariant/MEDIUM | 펜스 추출이 첫 블록을 잡는다 — 지문 둘 다 가진 블록이 둘이면 못 가른다 | **흡수.** `## Validation` 아래 bash 펜스 **개수를 세서 1개**인지 확인한다. 세는 것이 판정이고 추측하지 않는다 |
| 5 | architect/LOW | 2b(e) 가 `label` 한 칸만 흔든다 — `claim` 을 빠뜨린 투영도 통과한다 | **흡수.** 투영이 담는 **여섯 칸을 각각** 흔들어 여섯 단계 전부의 해시 변화를 센다(6 x 6 = 36 대조) |
| 6 | — | `test` 무응답 | 재실행으로 처리한다. 무응답은 pass 가 아니다 |

## R6 지적 처리 (L2 패널 **2 pass** / 2 fail, 4건)

security·invariant 가 통과했다. 남은 넷은 전부 MEDIUM 이하이고, 셋이 같은 종류다 —
**selftest 식별자에만 맡긴 단정을 운영 경로에서 안 쟀다.**

| # | 관점/등급 | 지적 | 처리 |
|---|---|---|---|
| 1 | architect/MEDIUM | Patterns to Mirror 가 `ground-empty` 를 "쌍 구조" 의 출처로 든다. 그것은 사실 0건 **단일** 표본이고, 실제 쌍은 `ground-promotion` ↔ `ground-promotion-ok` 다. Task 5 의 Mirror 와 어긋난다 | **흡수.** 행을 둘로 갈랐다 — 쌍은 `ground-promotion`↔`-ok`, `ground-empty` 는 "정상인데 비어 있는" 경계 표본으로 따로 적었다. Task 5 와 이제 같은 것을 가리킨다 |
| 2 | test/MEDIUM | `[AP1]`(모르는 단계 throw)이 운영 경로에서 한 번도 안 불린다 — 2b 의 호출은 전부 아는 단계다 | **흡수.** 2b(g) 에서 `stageArtifactHash(base, "없는단계")` 가 던지는지 본다. 안 던지면 오타 단계가 조용히 해시를 만든다 |
| 3 | test/LOW | `[AP4]`(null·누락 = 빈 문자열)를 재는 곳이 없다 | **흡수.** 2b(g) 가 `why` 를 `null`·삭제·`""` 세 형태로 만들어 `2-구성` 해시가 같은지 본다 |
| 4 | test/LOW | `[AP12]`(같은 `{stage, round}` 가 여럿이면 마지막 것)를 재는 표본이 없다 | **흡수.** 같은 승인을 두 번 적되 **뒤엣것의 해시를 깨뜨려** exit 3 을 단정한다. 앞엣것을 보는 구현이면 통과해 버리므로 이 방향이어야 갈린다 |

## Codex Adversarial Review

<!-- placeholder: will be replaced by Phase 7.3 -->

## Codex Implementation Review

- 호출: `node C:/Users/madsc/.claude/plugins/cache/mccp/mccp/1.33.1/scripts/lib/codex-invoke.js adversarial-review` (fail-closed Bash wrapper, v0.2.2)
- 라운드 수: 2
- 합치 결론: **미합치(needs-attention).** Codex 는 게이트가 EXECUTE **전에** 돌기 때문에 두 라운드 모두
  "아직 구현이 작업 트리에 없다" 를 반복해 지적했고, 그 지적은 구조상 참이다. 실질 지적 5건은 전부
  R1/R2 안에서 구현 지시로 흡수했다 — 그중 셋(F2·R2-F1a·R2-F3)은 계획 본문이 안 적은 **새 요구**다.
- YAGNI Triage:

  | Finding | Severity | Verdict | Why |
  |---|---|---|---|
  | R1-F1 `4-전체` 본문 채우기가 `3-한장` 승인을 죽인다 | HIGH | ACCEPT_NOW | 참이다. 다만 D2 의 단계 필드 표는 사용자 승인된 계획 결정이라 투영을 바꾸지 않는다. Task 11 이 최종 전문에 대해 `3-한장` 을 **재승인**한다(같은 라운드, 뒤엣것 = [AP12] 마지막 우선). 재승인은 승인 자체가 투영 밖이라 순환하지 않는다 — R2 가 그 점은 인정했다 |
  | R1-F2 앞 단계 승인이 **없으면** 통과한다 (fail-open) | HIGH | ACCEPT_NOW | 계획의 Task 3 코드는 "있는 승인 중 죽은 것" 만 본다. `STAGE_ORDER` 로 필수 접두를 도출해 없는 단계마다 합성 `missing` 행을 낸다. 계획의 D 절 의도("앞 단계 승인이 죽었는데 현재만 살아 있는 것은 통과가 아니다")를 "없는데" 까지 넓힌 것 |
  | R1-F3 첫 승인 때 `expected` 를 얻을 길이 없다 | MEDIUM | ACCEPT_NOW | F2 의 합성 행이 `expected` 를 실어 그대로 해소된다. 별도 작업 0 |
  | R2-F1a `indexOf(stage) < 0` 이면 필수 접두가 빈 배열이라 `every()` 가 공허 참 | HIGH | ACCEPT_NOW | 모르는 단계는 `stageProjection` 과 같은 자리에서 **던진다**. 슬라이스 전에 막는다 |
  | R2-F3 라운드를 올려도 `work.stage` 가 안 내려와 새 라운드를 처음부터 못 쌓는다 | MEDIUM | ACCEPT_NOW | `ground.md` §5 의 라운드 전환에서 `round` 를 올릴 때 `stage` 를 `0-근거` 로 같이 되돌린다. Task 7 이 고치는 바로 그 자리다 |

- Deferred to backlog: 0
- Open Questions: 없음 — 5건 전부 ACCEPT_NOW 로 흡수했다
- **계획 본문과 어긋나는 것(구현 시 편차로 기록)**:
  - `approval-bound` 표본의 승인이 2건(`1-제목`·`2-구성`)이 아니라 **3건**이다 — 필수 접두 완결성 때문에
    `0-근거` 승인이 없으면 그 표본이 exit 3 이 되어 Validation 3 의 "거짓 양성 아님" 줄이 깨진다
  - `checkApprovals` 의 반환 `rows` 에 **승인이 없는 단계의 합성 행**이 들어간다 (계획은 "같은 라운드의
    모든 승인 항목마다 하나씩" 이라고만 적었다)
  - Task 11 에 `3-한장` 재승인 한 단계가 늘어난다
- Codex session 참조: R1 `01a06087-0bba-79a2-a32c-4edf72c3ed43` · R2 `01a06092-b1f0-7fb0-a02d-b5a49893f960`

### Security Reviewer

> security-reviewer unavailable, skipped (auto-fallback): 이 세션의 운영 지시가 사용자 요청 없는 Agent 도구 호출을 금지한다 (`Do not call the AgentTool unless the user requested it`).

## Milestone Closure Provenance
- Milestone : 2-proxy-approval-binding
- Verdict   : done
- Closure   : `.claude/milestone-closures/2-proxy-approval-binding.md`
- sha256    : sha256:2c5e0cc6418d0f1eeb9d41584f736cfc19c0b956637dd5da3874799ebe544178
- Stamped at: 2026-09-03T01:32:14Z
