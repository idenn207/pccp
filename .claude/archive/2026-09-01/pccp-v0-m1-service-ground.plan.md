# Plan: 서비스 근거 확보 — Milestone 1 착수 전 prototype

**Source PRD**: `.claude/prds/pccp-v0.prd.md`
**Selected Milestone**: 1 — 서비스 근거 확보 단계 (**착수 아님. 착수 조건 Q1 이 아직 열려 있다**)
**Complexity**: Medium

## Summary

기획 분석이 서비스 고유의 정책·플로우·용어를 모른 채 일반 프리즘으로 돌아가 "모두가 일반적으로 하는 일"을 결론으로 내는 것이 PRD 가 지목한 최대 결함이다. 이 계획은 그것을 잡는 **문서 형식 하나와 그것을 채우는 명령 하나**를 만든다 — `/pccp:ground` 가 서비스 근거 카드를 채우고 작업 원장에 등록한다.

**단계(`STAGE_ORDER`)도 규칙도 건드리지 않는다.** 쓸모가 실제 과제에서 확인되기 전에 워크플로에 박아 넣으면, 아무것도 막지 않으면서 절차만 늘어난 채 "근거를 확보했다"는 거짓 안심을 만든다.

**검증되지 않은 구술은 `grounds[]` 에 들어가지 않는다.** 표시로 구별하는 것이 아니라 **저장 위치로** 가른다 — 미검증은 `open_issues[]` 에만 있고, 명령이 `grounded_by` 를 채울 때 그 목록에서 고르지 않으므로 구조상 근거가 될 수 없다.

**이 계획은 Milestone 1 을 착수하지 않는다.** PRD 의 위험 완화가 "Milestone 1 착수 전에 Q1(첫 실제 과제)을 확정"하라고 못 박았고 Q1 은 사용자 결정이다. 이 계획은 그 결정 **전에** 만들 수 있는 것만 만드는 prototype 이고, PRD 의 Milestone 1 행은 `pending` 으로 되돌린다.

## User Intent

| ID | Constraint (user-stated) | Kind |
|---|---|---|
| UI1 | PCCP 를 MCCP 에 합치지 않는다. MCCP 부품을 채용하려면 사유를 명시한다 | exclusion |
| UI2 | 순서는 생성 → 선택 → 보존이다. 검사 장치는 마지막 보존 자리에만 둔다 | constraint |
| UI3 | 축이 안 덮인다고 검사 장치를 붙이지 마라. 지난 개정이 그 실수로 장치를 6개에서 11개로 늘렸다 | exclusion |
| UI4 | 선례 없는 것은 문서 형식으로 먼저 만든다. 실제 과제에서 쓸모가 확인된 뒤에만 에이전트·훅·게이트로 승격한다 | constraint |
| UI5 | 규칙을 만들 때는 종료 조건을 같이 만든다 | constraint |
| UI6 | 작업 원장은 명령이 채우고, 사람은 결정 지점만 승인한다. 손편집은 형식이 깨진다 | direction |
| UI7 | 훅은 v0 범위 밖이다. 건너뛰는 일이 실제로 생기면 그때 단다 | exclusion |
| UI8 | 형태 치환은 중요도가 낮다. 기획서가 먼저다 | direction |
| UI9 | 기존 한국어 문서의 영어 전환은 v0 밖이다. 새로 쓰는 것부터 영어로 쓴다 | exclusion |
| UI10 | 하네스의 자동 5축 점수화는 범위 밖이다. 사람 채점이 anchors 를 만든 뒤에 본다 | exclusion |
| UI11 | 서비스 문서가 없는 상태를 기본값으로 가정한다. 신규 아이디어 기획도 이 하네스의 대상이다 | constraint |
| UI12 | MCCP 환경변수는 PCCP 구현에 아무 영향이 없다. PCCP 는 자체 설정을 쓴다 | constraint |

## Patterns to Mirror

| Category | Source | Pattern |
|---|---|---|
| 명령 문서 골격 | `plugins/pccp/commands/start.md:1-5` | frontmatter `description` + `argument-hint`, 본문은 `## 할 일` 아래 번호 단계, 마지막 단계는 항상 "멈춘다" |
| 작업 원장 형태 | `plugins/pccp/commands/start.md:29-46` · `plugins/pccp/fixtures/v2attempt1-rejected/work.json` | `work.json` 최상위에 배열 필드, 각 원소는 `id` 를 갖는다. 명령이 채우고 사람은 승인만 한다 |
| 명령이 원장 칸을 채운다 | `plugins/pccp/commands/next.md` 3번 항목 (`2-구성` 에서 각 절의 `why` 를 채운다) | 단계마다 **그 단계가 소유한 칸만** 명령이 채운다. 사람은 승인만 한다. `grounded_by` 도 같은 자리에서 같은 방식으로 채워진다 |
| 미확인 항목의 보관 | `plugins/pccp/rules/rules.json` (`CLOSED-BY-RELABEL`) · `plugins/pccp/scripts/lint.mjs:71-104` | `open_issues[]` 는 이미 있고 `해소 / 제거 / 승인` 셋으로만 닫힌다. **검증 안 된 구술의 자리가 이미 있다** |
| 참조 무결성 검사 | `plugins/pccp/scripts/lint.mjs:56-68` (`reference_exists`) | 이미 구현돼 있고 어떤 규칙도 쓰지 않는다. 나중에 `grounded_by` 를 잡을 자리다. **이번에 쓰지 않는다** |
| 문서 형식 템플릿 | `plugins/pccp/templates/metric-card.md:1-4` | 첫 줄에 "이 카드는 도구가 아니라 문서다. 채워 보고 쓸모가 확인되면 그때 자동화한다" + 칸 표 + 예시 |
| 자체 점검 | `plugins/pccp/scripts/lint.mjs:190-235` | 의존성 0. `--selftest` 안의 `A(cond, msg)` assert |

## Files to Change

| File | Action | Why |
|---|---|---|
| `plugins/pccp/templates/service-ground.md` | CREATE | 서비스 근거 카드의 형식. UI4 — 선례 없는 것은 문서 형식으로 먼저 |
| `plugins/pccp/commands/ground.md` | CREATE | `/pccp:ground`. **작업 폴더와 `work.json` 의 생성 소유자.** 카드를 채우고 검증 여부에 따라 갈라 등록한다 |
| `plugins/pccp/commands/start.md` | UPDATE | `work.json` 이 **이미 있으면 병합한다** (덮어쓰지 않는다). 예시에 `grounds[]` · `sections[].grounded_by` 추가 |
| `plugins/pccp/commands/next.md` | UPDATE | **`3-한장`·`4-전체`** 에서 `grounded_by` 를 채운다 (본문 주장이 생긴 뒤). `grounds[]` 의 `status: "유효"` 에서만 고른다. 단계도 규칙도 추가하지 않는다 |
| `plugins/pccp/README.md` | UPDATE | 명령 표에 `/pccp:ground` 1행 (**영어로** — UI9). **뼈대 4단계 표는 건드리지 않는다** |
| `.claude/prds/pccp-v0.prd.md` | UPDATE | Q3 답 기록. **Milestone 1 행을 `pending` 으로 되돌리고** 착수 조건(Q1)과 이 prototype 의 위치를 명시 |

**바뀌지 않는 파일 — 의도적이다.**

| File | 왜 안 건드리나 |
|---|---|
| `plugins/pccp/scripts/lint.mjs` | `STAGE_ORDER` 에 단계를 넣지 않는다. 쓸모 확인 전 워크플로 승격 금지(UI4) |
| `plugins/pccp/rules/rules.json` | 규칙 0개 추가. `stages` 사전도 그대로 (UI3) |

## Tasks

### Task 1: 서비스 근거 카드 형식을 만든다

- **Action**: `plugins/pccp/templates/service-ground.md` 를 만든다. 카드 한 장 = 서비스 고유 사실 하나. 칸:
  - `id` — `g1`, `g2` …
  - `무엇을 모르면 일반론이 되는가` — 이 사실을 모른 채 분석하면 어떤 잘못된 결론이 나오는가. **이 칸이 비면 그 카드는 근거가 아니라 상식이다. 명령이 등록하지 않는다**
  - `사실` — 한 줄. 수치면 단위와 기간을 붙인다
  - `확실도` — `실측` / `문서` / `구술` / `추론` 넷 중 하나
  - `출처` — 실측이면 도구·쿼리, 문서면 경로, 구술이면 **누가 언제 말했는지**
  - `시점` — 언제의 사실인가. 언제까지 유효한가
  - `틀리면 무엇이 무너지나` — 이 사실이 틀렸을 때 함께 죽는 주장. **비면 이 카드는 아무 데도 안 걸려 있다**
  - `검증` — `검증됨(무엇으로)` / `미검증` 둘 중 하나. **셋째 값은 없다.** `검증 불가` 는 `미검증` 의 다른 이름일 뿐 별도 값이 아니다
- **어디에 등록되는가 — `검증` 이 유일한 기준이다**:

  | `검증` | 등록처 | `grounded_by` 후보 |
  |---|---|---|
  | `검증됨(무엇으로)` | `grounds[]` | 된다 |
  | `미검증` | **`open_issues[]` 에만** | **안 된다** |

  **`확실도` 는 등록처를 정하지 않는다.** 문서나 실측이라는 이유만으로 통과시키면 `{확실도: 문서, 검증: 미검증}` 카드가 근거 자리에 앉는다 — 링크만 들었을 뿐 아무도 열어 보지 않은 문서가 그렇다. `실측`·`문서` 도 **명령이 실제로 그 출처를 열어 확인하고 무엇을 봤는지 `검증` 에 적었을 때만** `검증됨` 이다. `확실도` 는 그 사실이 어디서 왔는지를 남기는 칸일 뿐이다.

  카드 파일(`ground/g<N>.md`)은 어느 경우든 남는다. 갈리는 것은 **원장의 어느 배열에 들어가는가** 다. 미검증 카드는 `grounds[]` 에 아예 존재하지 않으므로, `grounded_by` 를 채우는 명령이 그것을 고를 방법이 없다. 표시로 막는 것이 아니라 **자료 구조로** 막는다.
- **Mirror**: `templates/metric-card.md` — 첫 줄 "이 카드는 도구가 아니라 문서다", 칸 표, 아래 예시 1건
- **예시 네 종류** (PRD Evidence 의 fc-coupon 대조쌍에서): 용어집 · 벤더/외부 실패 의미론 · 메시징·운영 플로우 · 정책·제약. **최소 1건은 미검증 구술**로 만들어 `open_issues` 행선지를 보여 준다
- **Validate**: `test -f plugins/pccp/templates/service-ground.md`

### Task 2: `/pccp:ground` 명령을 만든다 — 원장 생성의 소유자

- **Action**: `plugins/pccp/commands/ground.md` 를 만든다. **독립 명령이다** — 단계도 아니고 승인 게이트도 아니다. 흐름:
  1. **작업 폴더를 확보한다** — `.pccp/<이름>/work.json` 이 없으면 **이 명령이 만든다** (`kind`·`title` 만 묻고 나머지는 빈 골격). 이미 있으면 읽어서 이어 쓴다. **원장 생성 소유자가 하나여야 덮어쓰기가 안 생긴다**
  2. **있는 문서를 먼저 센다** — 경로를 묻고, 있으면 읽는다. **없는 것이 기본값이다**(UI11). 없다고 멈추지 않는다
  3. **모르면 일반론이 되는 것부터 묻는다** — 네 종류(용어집·실패 의미론·플로우·정책)를 순서대로 한 번씩. "없다/모른다" 면 카드를 만들지 않는다. **지어내지 않는다**
  4. 카드를 `.pccp/<이름>/ground/g<N>.md` 로 쓴다. `무엇을 모르면 일반론이 되는가` 가 빈 카드는 쓰지 않는다
  5. **갈라 등록한다** — Task 1 의 표대로. 검증된 것만 `grounds[]`, 미검증은 `open_issues[]` 에만. **양쪽에 넣지 않는다**
  6. 각 미검증 항목마다 검증 계획을 제시한다 — "무엇으로 확인할 수 있나(GA4·정책 문서·코드·다른 사람)". 확인 못 하면 열어 둔다
  7. **숫자를 앞세워 멈춘다** — "근거 N건, 미검증 M건". 미검증 목록을 먼저 보여 준다
- 등록 형태:
  - `open_issues[] = { id, status: "열림", target_hash, predicate, one_line, confidence, source, as_of, breaks_if_wrong }` — `target_hash`·`predicate` 는 기존 `closure_reason` 검사가 표기 변경을 잡는 데 쓰는 칸이다. 승격할 때 여기에 `closure` 가 붙는다
  - `grounds[]` 의 형태는 아래 생애주기 규범에 있다
- **`id` 할당 · 재실행 · 승격 — 이 명령은 반복 실행을 전제하므로 규범으로 적는다**:
  - **다음 `id`** 는 세 곳의 합집합에서 정한다 — `ground/g*.md` 파일명 · `grounds[].id` · `open_issues[].id`. 그 합집합의 최대 `N` 에 1 을 더한다. **기존 카드 파일은 어떤 경우에도 덮어쓰지 않는다**
  - **부분 실패 복구** — 카드 파일을 먼저 쓰고 원장 등록을 뒤에 한다. 재실행하면 **파일은 있는데 두 배열 어디에도 없는 `id`** 를 먼저 찾아 등록만 이어서 한다. 이미 등록된 것은 다시 만들지 않는다
  - **미검증 → 검증 승격** — `open_issues[]` 의 항목을 **지우지 않는다.** `status: "닫힘"` + `closure: { kind: "해소", evidence: "<무엇으로 확인했나>" }` 로 닫고, 같은 `id` 로 `grounds[]` 에 `status: "유효"` 항목을 만든다. **지우면 기존 `closure_reason` 검사가 그 종결을 못 본다** — 닫힌 항목만 검사하는 규칙이라 삭제는 감사를 우회한다
  - **철회(근거가 뒤집혔을 때)** — `grounds[]` 항목을 **지우지 않는다.** `status: "철회"` + `retracted_by: "<무엇이 뒤집었나>"` 로 묘비를 남긴다. 지우면 그 `id` 를 가리키던 `grounded_by` 가 허공을 가리키는데, `reference_exists` 는 규칙으로 꺼져 있어 아무도 안 잡는다
  - **선택 대상은 `status: "유효"` 이고 유효기한이 안 지난 것뿐이다** — `/pccp:next` 는 철회된 근거도, `valid_until` 이 오늘보다 이전인 근거도 후보로 올리지 않는다. 카드의 `시점` 칸이 "언제까지 유효한가" 를 묻는데 원장에 그 값이 없으면, 만료된 정책 문서가 철회 전까지 계속 근거로 뽑힌다. 만료된 항목은 **재검증 전까지 후보에서 빠지고**, 사용자에게 재검증 대상으로 보여 준다
  - 철회하거나 만료로 뺄 때 **그 `id` 를 인용 중인 절 목록을 사용자에게 보여 준다.** 고치는 것은 사람의 결정이지만, 어디가 깨졌는지 모르게 두지 않는다
  - `grounds[] = { id, status, one_line, confidence, source, as_of, valid_until, breaks_if_wrong, verification, retracted_by? }` — `valid_until` 은 기한이 없으면 `null`
- **Mirror**: `commands/start.md` 의 5단계 골격 + 마지막 "멈춘다" + 마지막 줄 안내 문구
- **언어**: 명령 본문은 **영어**로 쓴다(UI9). 본문 안에 "사용자에게는 한국어로 말한다" 를 명시한다. 카드 산출물은 한국어
- **Validate**: `head -5 plugins/pccp/commands/ground.md`. 실제 경로 완주는 Task 5

### Task 3: 근거가 `/pccp:start` 와 `/pccp:next` 를 지나 살아남게 한다

앞 라운드 계획의 가장 큰 구멍이었다 — `/pccp:ground` 가 `work.json` 을 쓰고 `/pccp:start` 가 그것을 **새로 만들어 덮어쓰면** 근거는 소리 없이 사라진다. 그리고 `grounded_by` 를 채우는 명령이 없으면 그 칸은 영원히 비어 있고, 사람이 손으로 채워야 하는데 그것은 UI6 가 금지한 것이다.

- **Action A — `start.md` 의 병합을 규범으로 적는다**. "그대로 둔다" 같은 서술은 구현자가 객체를 새로 조립하면서 조용히 칸을 떨어뜨리는 것을 막지 못한다. 다음 넷을 그대로 명령 본문에 넣는다:
  1. **기존 객체를 통째로 유지하고 소유 키만 덮어쓴다.** 새 객체를 만들어 필드를 옮겨 담지 않는다. 열거되지 않은 최상위 키(`body`·`_previous`·앞으로 생길 것 포함)는 **읽지도 쓰지도 않는다**
  2. **`/pccp:start` 가 소유한 키**: `kind` · `title` · `audience` · `style` · `rule_params` · `rule_overrides` · `sections` · **`stage`**. `stage` 는 `1-제목` 로 설정한다 — 소유 목록에서 빠지면 `/pccp:ground` 가 만든 골격에 `stage` 가 없어 `/pccp:next` 가 현재 단계를 판단하지 못한다
  3. **보존 키**: `grounds` · `open_issues` · `approvals` 는 손대지 않는다
  4. **기존 `stage` 가 `1-제목` 보다 뒤면 멈춘다.** 새 `sections` 로 갈아엎으면서 단계를 되돌리는 것은 암묵적 초기화이고, 앞 단계 승인 기록과 새 목차가 어긋난다. 사용자에게 "새 과제로 시작할지, 이어 갈지" 를 묻고 답을 받기 전에는 쓰지 않는다

  `work.json` 예시에 `"grounds": []` 와 `sections[]` 의 `"grounded_by": []` 를 넣는다
- **Action B — `next.md` 가 `grounded_by` 를 채운다. 단, 주장이 존재한 뒤에.**
  - **`2-구성` 에서는 기록하지 않는다.** 이 단계의 절에는 제목과 `why` 밖에 없고 본문 주장은 아직 없다. 여기서 채운 인용은 3·4단계에서 본문이 쓰이는 순간 낡는다. `2-구성` 에서는 근거 목록을 **읽고 `why` 를 쓰는 데 쓰기만** 한다
  - **`3-한장` 에서** — 완성한 그 한 절의 `grounded_by` 를 채운다
  - **`4-전체` 에서** — 나머지 절의 `grounded_by` 를 채우고, `3-한장` 에서 쓴 절의 본문이 바뀌었으면 그 절 것도 **다시 채운다.** 본문이 바뀌면 인용도 바뀐다
  - **`grounds[]` 의 `status: "유효"` 항목에서만 고른다.** 열린 미해결 항목은 `grounds[]` 에 없고, 철회된 근거는 `유효` 가 아니다. 고를 것이 없으면 **비운다** — 비었다는 사실 자체가 측정값이다
  - 단계도 규칙도 추가하지 않는다
- **무엇을 세는가 — 절 단위 인용은 지표가 아니라 지표의 재료다**: PRD 의 `서비스 고유 근거 인용률` 은 "핵심 주장 N개 중". **`grounded_by` 는 절 단위이므로 그 비율과 같지 않다** — 한 절이 주장을 셋 지고 있는데 그중 하나만 근거가 있어도 절은 "인용됨" 으로 세어져 지표가 부푼다.
  `skills/planning-doc` 은 "절을 시작할 때 한 줄 결론을 먼저 적고 시작한다"고만 하고, **절당 핵심 주장 하나나 절 쪼개기를 요구하지 않는다.** 그러니 그 지침을 근거로 절 단위와 주장 단위를 같다고 말할 수 없다.
  따라서 **v0 에서 인용률 기준선은 사람이 직접 센다** — 첫 실제 과제에서 핵심 주장을 사람이 세고, 각각에 근거가 붙었는지 사람이 판정한다. `grounded_by` 는 그 판정을 빠르게 해 주는 재료이지 지표 그 자체가 아니다. 절당 주장 하나 규약을 문서화할지는 그 기준선을 본 뒤의 결정이다
- **검사는 붙이지 않는다**: `reference_exists` 가 이미 있지만 규칙으로 쓰지 않는다(UI3). 첫 실제 과제 1라운드에서 `grounded_by` 가 실제로 비어 돌아가는 것이 관측되면 그때 종료 조건과 함께 규칙을 만든다(UI5)
- **Mirror**: `commands/next.md` 3번 항목의 `2-구성` 문단 형식 그대로
- **Validate**: `grep -c "grounded_by" plugins/pccp/commands/start.md plugins/pccp/commands/next.md`

### Task 4: Q3 의 답과 Milestone 1 의 착수 조건을 PRD 에 기록한다

- **Action A — Q3 답**: **채택: 구술은 근거의 후보로만 받는다.** 카드가 `구술`·`추론` 이고 미검증이면 `grounds[]` 에 들어가지 못하고 `open_issues[]` 에만 열린 채 남으며, `grounded_by` 후보에서 구조적으로 제외된다. 문서가 실제로 있을 때는 flow→IA→policy 역행 추론을 보조로 쓰되, 그 산출도 `추론` 확실도라 같은 규율을 받는다.
  **사유**: PRD Evidence 가 "문서가 없는 상태를 기본값"(UI11)으로 못 박았으니 구술을 입구에서 막을 수는 없다. 그러나 PRD Risks 1행이 "구술이 틀리면 산출물 전체가 틀림"을 높음/높음으로 매겼으므로, 표시만으로는 부족하고 **저장 위치를 가르는 것**이 실질적 완화다.
- **Action B — Milestone 1 을 `pending` 으로 되돌린다**: PRD 의 위험 완화가 "Milestone 1 착수 전에 Q1 을 확정" 이라고 적었고 Q1 은 열려 있다. Delivery Milestones 표 아래에 한 줄을 단다 — "**Milestone 1 착수 조건: Q1 확정.** 착수 전 prototype 은 `.claude/plans/pccp-v0-m1-service-ground.plan.md`. 이 prototype 의 완료는 Milestone 1 의 인수가 아니다."
- **Mirror**: PRD `결정 기록` 표의 `결정 / 채택 / 이유` 3열
- **Validate**: `grep -c "구술은 근거의 후보로만" .claude/prds/pccp-v0.prd.md` · `grep -c "Milestone 1 착수 조건" .claude/prds/pccp-v0.prd.md`

### Task 5: 전체 경로 연기 시험 (smoke test — 인수 증거가 아니다)

**명령 하나가 아니라 순서 전체를 돌린다.** 앞 라운드의 구멍이 정확히 명령 사이의 이음매에 있었기 때문이다.

- **Action**: `.pccp/m1-smoke/` 에서 `/pccp:ground` → **스냅샷** → `/pccp:start` → `/pccp:next`(`2-구성`) → `/pccp:next`(`3-한장`) 를 순서대로 1회 돌린다. **`3-한장` 까지 가야 한다** — `grounded_by` 는 본문 주장이 생긴 뒤에 채워지므로 `2-구성` 에서 멈추면 그 칸을 시험하지 못한다. 입력은 이 저장소 자신 — "PCCP 하네스를 팀에 공유할 때의 기획"을 가짜 과제로 잡고, 서비스 문서가 없는 상태(UI11)에서 시작한다.
- **표본을 `id` 로 고정한다.** "열린 이슈가 하나라도 있으면 통과" 같은 존재 검사는 무관한 이슈 하나를 남기고 진짜 미검증 구술을 근거로 승격시켜도 통과한다. 그래서 네 장을 못박는다 — **뒤 둘이 음성 표본이다**:
  - **`g1`** — `confidence: "문서"`, `verification: "검증됨(...)"` → `grounds[]`, `status: "유효"`
  - **`g2`** — `confidence: "구술"`, `verification: "미검증"` → `open_issues[]` 에만
  - **`g3`** — `confidence: "문서"`, `verification: "미검증"` → **`open_issues[]` 에만.** 확실도가 문서라는 이유로 통과되면 안 된다는 것을 잡는 음성 표본
  - **`g4`** — 처음엔 `구술`/`미검증` 으로 만든 뒤 **승격시킨다**. 승격 후 `open_issues` 의 `g4` 는 `닫힘` + `closure.kind: "해소"` 로 **남아 있어야 하고**, `grounds` 에 `유효` 로 나타나야 한다. 이어서 **철회**시켜 `grounds` 의 `g4` 가 `status: "철회"` 로 **남는지** 본다
- **스냅샷 둘**: `/pccp:start` **직전**에 `work.json` 을 `.before-start.json` 으로, **직후**에 `.after-start.json` 으로 복사한다. 이때 최상위에 sentinel 키 `"_smoke_sentinel": "keep-me"` 를 하나 심는다 — 병합이 비소유 키를 떨어뜨리는지 잡기 위한 미끼다.
  **둘로 나누는 이유**: 병합과 `stage: 1-제목` 은 `/pccp:start` **직후 상태**에 대한 주장이다. 최종 `work.json` 에 대고 그것을 요구하면 정상 구현이 떨어진다 — `/pccp:next` 를 두 번 지나면 승인이 2건 쌓이고 `stage` 는 `3-한장` 이 되는 것이 **맞는 동작**이기 때문이다. 한 스냅샷으로 둘 다 보려던 앞 판이 그 오류였다
- 확인 항목:
  1. `.pccp/m1-smoke/ground/g1.md` ~ `g4.md` 존재
  2. **`.after-start.json`** 의 `grounds` · `open_issues` · `approvals` · `_smoke_sentinel` 이 `.before-start.json` 과 **`deepStrictEqual`**
  3. **`.after-start.json`** 의 `stage` 가 `1-제목` 이다
  3b. **최종** `work.json` 의 `stage` 가 `3-한장` 이고 `approvals` 에 `1-제목`·`2-구성` 두 건이 있다 — 승인 원장이 실제로 자란다
  4. `g1` 은 `grounds` 에만. `g2`·`g3` 은 `open_issues` 에 `열림` 으로만
  5. `g4` — `open_issues` 에 `닫힘`/`해소`/`evidence` 있음, `grounds` 에 `철회`/`retracted_by` 있음. **어느 배열에서도 삭제되지 않았다**
  6. `g2`·`g3`·`g4` 가 어떤 절의 `grounded_by` 에도 없다 (`g4` 는 철회됐으므로 후보 아님)
  7. `g1` 이 최소 한 절의 `grounded_by` 에 있다. 모든 `grounded_by` 는 배열이다
  8. `lint.mjs --work .pccp/m1-smoke --stage 3-한장` 통과
  9. 지어낸 사실이 카드에 들어가지 않았다
- **이것이 증명하는 것**: 세 명령이 이어 돌고 근거가 이음매를 넘어 살아남는다. **그뿐이다.**
- **이것이 증명하지 못하는 것**: PRD 가 Milestone 1 에 요구한 "실제 산출물의 핵심 주장이 서비스 고유 사실에 걸린다". 가짜 과제에는 핵심 주장이 없다
- **Mirror**: `fixtures/v2attempt1-rejected/` 가 실물 1회 확인을 남긴 방식
- **Validate**: 아래 Validation 블록의 assert 들. smoke 산출물은 `fixtures/` 로 승격하지 않는다

### Task 6: `/pccp:ground` 를 README 명령 표에 올린다

- **Action**: `plugins/pccp/README.md` 의 `## 명령` 표에 `/pccp:ground` 1행 추가. `## 지금 상태` 에 이번 결과와 **아직 실제 과제에서 안 돌려 봤다**는 사실을 함께 적는다
- **새로 쓰는 문장은 영어로 쓴다**(UI9 · CLAUDE.md §8). 기존 한국어 행은 손대지 않는다. 새 행은 예컨대 `` `/pccp:ground` `` | `Record what this task would be generic without — before /pccp:start.` 형태다
- **혼재를 감수한다**: 이 표는 그 결과로 한국어 행과 영어 행이 섞인다. 사용자 규칙이 "전환은 v0 밖, 새로 쓰는 것만 영어" 이므로 **혼재는 규칙의 부작용이 아니라 규칙 그 자체다.** 사용자가 승인 단계에서 "이 표만은 한국어로" 라고 하면 한국어로 쓴다 — 그것이 이 항목의 결정 지점이다
- **뼈대 표는 건드리지 않는다** — 단계가 아니다
- **Mirror**: README 의 현재 표 형식
- **Validate**: `grep -c "pccp:ground" plugins/pccp/README.md`

## Validation

```bash
node plugins/pccp/scripts/lint.mjs --selftest
test -f plugins/pccp/templates/service-ground.md
test -f plugins/pccp/commands/ground.md
grep -c "grounded_by" plugins/pccp/commands/start.md
grep -c "grounded_by" plugins/pccp/commands/next.md
grep -c "pccp:ground" plugins/pccp/README.md
grep -c "Milestone 1 착수 조건" .claude/prds/pccp-v0.prd.md
node plugins/pccp/scripts/lint.mjs --work .pccp/m1-smoke --stage 3-한장
node -e "const a=require('assert'), fs=require('fs');
  const w=JSON.parse(fs.readFileSync('./.pccp/m1-smoke/work.json','utf8'));
  const b=JSON.parse(fs.readFileSync('./.pccp/m1-smoke/.before-start.json','utf8'));
  const s0=JSON.parse(fs.readFileSync('./.pccp/m1-smoke/.after-start.json','utf8'));
  // (1) 무손실 병합 — start 직후 상태에 대고 본다. 최종 상태에 대고 보면 정상 구현이 떨어진다
  for(const k of ['grounds','open_issues','approvals','_smoke_sentinel'])
    a.deepStrictEqual(s0[k], b[k], 'start 가 비소유 키를 바꿨다: '+k);
  a.strictEqual(s0.stage,'1-제목','start 가 stage 를 1-제목 으로 설정하지 않았다');
  // (1b) 승인 원장은 자라야 한다 — 안 자라면 next 가 승인을 안 남긴 것이다
  a.strictEqual(w.stage,'3-한장','전체 흐름 뒤 stage 가 3-한장 이 아니다');
  a.deepStrictEqual(w.approvals.map(x=>x.stage),['1-제목','2-구성'],'승인 기록이 예상과 다르다');
  a.strictEqual(w._smoke_sentinel,'keep-me','전체 흐름 중 비소유 키가 사라졌다');
  // (2) 등록처는 verification 이 정한다 — 확실도가 아니다
  const g=w.grounds||[], oi=w.open_issues||[], s=w.sections||[];
  const G=id=>g.find(x=>x.id===id), O=id=>oi.find(x=>x.id===id);
  a.ok(G('g1') && !O('g1'), 'g1(문서·검증됨)은 grounds 에만');
  a.ok(O('g2') && !G('g2'), 'g2(구술·미검증)는 open_issues 에만');
  a.ok(O('g3') && !G('g3'), 'g3(문서·미검증)가 grounds 에 들어갔다 — 확실도로 통과시켰다');
  a.strictEqual(O('g3').confidence,'문서','g3 음성 표본이 문서 확실도가 아니다');
  for(const id of ['g2','g3']) a.strictEqual(O(id).status,'열림',id+' 가 열림이 아니다');
  // (3) 생애주기 — 승격도 철회도 삭제가 아니다
  a.ok(O('g4'),'g4 가 open_issues 에서 삭제됐다 — 승격이 종결 감사를 우회했다');
  a.strictEqual(O('g4').status,'닫힘'); a.strictEqual(O('g4').closure.kind,'해소');
  a.ok(String(O('g4').closure.evidence||'').trim(),'g4 종결 증거가 비었다');
  a.ok(G('g4'),'g4 가 grounds 에 없다 — 철회가 삭제로 처리됐다');
  a.strictEqual(G('g4').status,'철회'); a.ok(String(G('g4').retracted_by||'').trim(),'철회 사유가 비었다');
  // (4) 인용 — 유효한 근거만, 그리고 실제로 채워졌다
  s.forEach((x,i)=>a.ok(Array.isArray(x.grounded_by),'sections['+i+'].grounded_by 가 배열이 아니다'));
  const cited=new Set(s.flatMap(x=>x.grounded_by));
  for(const bad of ['g2','g3','g4']) a.ok(!cited.has(bad),bad+' 가 grounded_by 에 인용됐다');
  a.ok(cited.has('g1'),'g1 이 어느 절에서도 인용되지 않았다 — next 가 producer 로 작동하지 않았다');
  for(const c of cited){ const e=G(c); a.ok(e,'grounded_by 가 grounds 에 없는 '+c+' 를 가리킨다');
    a.strictEqual(e.status,'유효','철회된 '+c+' 가 인용됐다'); }
  console.log('ok: grounds='+g.length+' open='+oi.length+' cited='+cited.size);"
node -e "const r=require('./plugins/pccp/rules/rules.json'); if(r.rules.length!==4) throw new Error('규칙이 늘었다');"
git diff --quiet -- plugins/pccp/scripts/lint.mjs plugins/pccp/rules/rules.json
```

마지막 두 줄이 이 계획의 자기 구속이다 — 규칙 수와 실행기가 **한 글자도 안 바뀐 것**을 기계가 확인한다. 그 위의 `node -e` 블록은 라운드 2·3 지적을 **실패하는 시험**으로 바꾼 것이다: 이음매 소실은 `deepStrictEqual` 이, 격리 미보장은 `g1`/`g2` 고정 표본이, 존재 검사의 거짓 양성은 배열 길이 대신 `id` 단위 검사가 잡는다.

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| 아무것도 막지 않으므로 `/pccp:ground` 를 아무도 안 돌린다 | 높음 | 의도적이다(UI4). 안 돌리는 것이 관측되는 것 자체가 데이터다. 첫 실제 과제에서 건너뛰어졌으면 그때 승격을 검토한다 — 지금 박아 넣으면 "돌긴 도는데 효과 없음"과 구별할 수 없다 |
| 미검증 구술이 `open_issues` 에 열린 채 아무도 검증하지 않는다 | 높음 | `grounded_by` 후보에서 구조적으로 빠지므로 **핵심 주장에 걸리지 않는다.** 그것이 v0 이 줄 수 있는 보호의 전부다. 발행 단계의 `CLOSED-BY-RELABEL` 은 v0 에서 발화를 확인할 수 없다 (PRD Out of scope) |
| `grounded_by` 를 `next` 가 채우지만 사람이 대충 고른다 | 중간 | 인용률이 낮게 나오거나 부정확하게 나온다 — 둘 다 측정값이다. 첫 과제 기준선이 그 판단의 재료다 |
| Q1 미정이라 Milestone 1 이 진척 없이 `pending` 에 머문다 | 확정 | 이 계획이 Q1 을 대신 정하지 않는다 — 사용자 결정이다(UI6). PRD 에 착수 조건을 명시해 무엇이 막고 있는지 보이게 한다. **prototype 완료 후 사용자에게 Q1 을 묻는 것이 다음 행동이다** |
| 영어 명령 본문 / 한국어 산출물 혼재 | 중간 | CLAUDE.md §8 의 명시 규칙. 명령 본문에 "사용자에게는 한국어로 말한다"를 박는다. 사용자가 승인 단계에서 뒤집으면 한국어로 쓴다 |

## Acceptance

### 이 prototype 의 완료 조건 (이번 실행으로 판정 가능)

- [ ] Task 1~6 완료
- [ ] Validation 블록 전부 통과 — 특히 `node -e` 격리 시험
- [ ] `templates/metric-card.md` 형식을 그대로 따랐고 새 형식을 발명하지 않았다
- [ ] **lint 규칙 0개 추가** · **`STAGE_ORDER` 불변** — `git diff --quiet` 로 기계 확인
- [ ] **경로를 실제로 1회 완주하고 산출물을 확인** — `/pccp:ground` → `/pccp:start` → `/pccp:next` 를 이어 돌렸고, 근거가 이음매를 넘어 살아남았으며, 미검증 구술이 `grounds[]` 에도 `grounded_by` 에도 없다
- [ ] PRD 에 Q3 답과 **Milestone 1 착수 조건(Q1)** 이 기록되고, Milestone 1 행이 `pending` 이다

### Milestone 1 착수 조건 (사용자 결정 — 이 계획이 정하지 않는다)

- [ ] **Q1 확정** — 첫 실제 기획 과제가 PRD 의 선정 규칙 3개(결과를 모르는 과제 / 서비스 문서가 부족한 과제 / 라운드 2회 이상)를 만족하는 것으로 정해졌다

### Milestone 1 인수 조건 (Q1 확정 후 별도 계획)

PRD 는 Milestone 1 을 "**서비스 문서 없이 시작해도, 산출물의 핵심 주장이 서비스 고유 사실에 걸린다**"로 정의했다. 아래가 전부 충족되기 전에는 `complete` 로 바꾸지 않는다.

- [ ] Q1 과제에서 `/pccp:ground` 를 1회 돌려 실제 서비스 근거 카드가 나왔다
- [ ] 그 과제의 산출물에서 핵심 주장이 `grounded_by` 로 `grounds[]` 에 실제로 연결됐다
- [ ] **인용률 기준선이 숫자로 기록됐다** — 핵심 주장 N개 중 M개. PRD Success Metrics 의 `TBD` 가 이 숫자로 채워진다
- [ ] 미검증 구술이 근거 자리에 앉지 않았다는 것이 그 과제에서 확인됐다

## Codex Adversarial Review

- 호출: `node .../scripts/lib/plan-codex-runner.js` (`mode=codex`, arbiter=`author`, 에이전트·workflow 미사용)
- 라운드 수: 4 흡수 + 1 봉인. 각 라운드는 앞 라운드가 고친 본문을 공격했다
- 합치 결론: **HIGH 11건 + MEDIUM 2건, 전부 ACCEPT_NOW.** 지적의 폭이 라운드마다 좁아졌다 — 구조(R1) → 이음매(R2) → 명세 정밀도(R3) → 자료 규율(R4). **흡수가 계획을 늘리지 않았다**: 변경 파일 8개로 시작해 6개로 끝났고, 검사 장치는 3개에서 0개가 됐다
- 봉인 라운드의 결과와 미해결 항목은 `.claude/plans/codex-findings-backlog.md` 에 기록된다. 이 절을 다시 고치면 봉인 대상 본문이 리뷰 대상 본문과 달라져 receipt 를 쓸 수 없기 때문이다

### R1 — 구조

| Finding | Sev | Verdict | 무엇을 바꿨나 |
|---|---|---|---|
| `0-근거` 를 `STAGE_ORDER` 에 넣으면서 규칙은 안 붙여, 절차만 늘고 아무것도 안 막는다 | HIGH | ACCEPT_NOW | `lint.mjs`·`rules.json` 변경 **전부 철회**. `/pccp:ground` 는 단계가 아니라 독립 명령 |
| 확실도 **표시**는 틀린 구술을 막지 못한다. `검증 불가` 가 허용값이라 안전장치를 다 만족시키며 전제가 거짓일 수 있다 | HIGH | ACCEPT_NOW | `검증 불가` 삭제. 미검증은 `open_issues` 로 |
| Q1 미정인데 가짜 과제 smoke test 로 Acceptance 를 전부 채울 수 있다 | HIGH | ACCEPT_NOW | Acceptance 분리. Task 5 를 `smoke test — 인수 증거가 아니다` 로 개명 |

### R2 — 이음매

| Finding | Sev | Verdict | 무엇을 바꿨나 |
|---|---|---|---|
| 정상 경로에 근거를 **보존·소비하는 생산자가 없다** — `start` 가 `work.json` 을 덮어쓰고 `grounded_by` 를 채우는 명령이 없다 | HIGH | ACCEPT_NOW | 원장 생성 소유자를 `/pccp:ground` 로 단일화. `start` 는 병합. `next` 가 `2-구성` 에서 `grounded_by` 를 채운다 |
| `open_issues` **복제**는 격리가 아니다. `CLOSED-BY-RELABEL` 은 닫힌 항목만 검사하므로 열린 항목의 인용을 못 막는다 | HIGH | ACCEPT_NOW | 이중 등록 제거. 미검증은 `open_issues` 에만 → `grounds[]` 에 없으니 `grounded_by` 후보가 **구조적으로** 불가 |
| Q1 이 열린 채 Milestone 을 `in-progress` 로 바꿔, 실증 불가한 작업이 고아가 된다 | HIGH | ACCEPT_NOW | 계획을 prototype 으로 재규정. PRD Milestone 1 을 `pending` 으로 되돌리고 착수 조건(Q1)을 명시 |

### R3 — 명세 정밀도

| Finding | Sev | Verdict | 무엇을 바꿨나 |
|---|---|---|---|
| 병합 소유권에서 `stage` 누락 + 비소유 최상위 필드 보존이 미정의 | HIGH | ACCEPT_NOW | 병합을 규범 4개로. `stage` 를 소유 키에 포함, 후기 단계면 암묵 초기화 대신 정지 |
| smoke assert 가 존재 검사·길이 비교라 핵심 보장 둘 다 거짓 양성이 된다 | HIGH | ACCEPT_NOW | 표본을 `g1`/`g2` 로 고정. `start` 전후 `deepStrictEqual` + sentinel 키 |
| 반복 실행을 전제하면서 `id` 할당·재시도·검증 승격 규칙이 없다 | MEDIUM | ACCEPT_NOW | 합집합 기반 `id` 할당, 덮어쓰기 금지, 부분 실패 재개, 승격은 한 번의 이동 |

### R4 — 자료 규율

| Finding | Sev | Verdict | 무엇을 바꿨나 |
|---|---|---|---|
| 등록 표가 `실측`/`문서` 를 `검증` 값과 무관하게 통과시켜, 아무도 안 열어 본 문서가 근거가 된다 | HIGH | ACCEPT_NOW | 등록처를 **`검증` 단독**으로. 확실도는 출처 기록일 뿐. 음성 표본 `g3`(문서·미검증) 추가 |
| 승격은 `open_issues` 에서 **삭제**해 종결 감사를 우회하고, 철회는 정의가 없어 `grounded_by` 가 허공을 가리킨다 | HIGH | ACCEPT_NOW | 승격은 `닫힘`+`해소`+증거로 **남긴다**. 철회는 `grounds` 에 `status: "철회"` 묘비로 **남긴다**. 선택은 `유효` 만. 인용 중인 절을 사용자에게 보여 준다 |
| `grounded_by` 를 `2-구성` 에서 채우는데 본문 주장은 3·4단계에서 생긴다 — 인용률이 낡거나 부풀려진다 | HIGH | ACCEPT_NOW | 기록 시점을 `3-한장`·`4-전체` 로 옮기고 본문이 바뀌면 다시 채운다. 측정 단위를 "절의 두괄식 리드 한 줄 = 핵심 주장 하나"로 못박았다 — 기존 `planning-doc` 지침이라 새 규약이 아니다 |
| 새 README 문장을 한국어로 쓰라고 적어 UI9 를 어긴다 | MEDIUM | ACCEPT_NOW | 새 행은 영어. 표가 섞이는 것은 규칙의 부작용이 아니라 규칙 자체임을 명시하고, 뒤집을지를 승인 단계의 결정 지점으로 남겼다 |

### R5 — 검증 스크립트와 사실 확인

| Finding | Sev | Verdict | 무엇을 바꿨나 |
|---|---|---|---|
| smoke 검증이 **최종** `work.json` 에 대고 `stage: 1-제목` 과 `approvals` 불변을 요구해, **정상 구현이 떨어진다** | HIGH | ACCEPT_NOW | 스냅샷을 둘로. 병합·`1-제목` 은 `.after-start.json` 에, `stage: 3-한장` 과 승인 2건은 최종에 대고 본다 |
| 카드는 "언제까지 유효한가" 를 묻는데 원장에 그 값이 없어, 만료된 사실이 계속 인용된다 | HIGH | ACCEPT_NOW | `grounds[]` 에 `valid_until` 추가. 만료 항목은 재검증 전까지 `/pccp:next` 후보에서 제외 |
| 승격이 `id`·`target_hash`·`predicate` 를 유지한 채 상태만 바꾸므로 기존 `closure_reason` 이 **표기 변경으로 차단**한다. smoke 는 `3-한장` 까지만 봐서 이 결함을 숨긴다 | MEDIUM | **DEFER_TO_BACKLOG** | 아래 사유 참조 |
| `planning-doc` 이 "절당 핵심 주장 하나·절 쪼개기" 를 이미 요구한다는 서술이 **사실이 아니다** | MEDIUM | ACCEPT_NOW | 그 주장을 삭제. v0 인용률 기준선은 **사람이 직접 센다**. `grounded_by` 는 지표가 아니라 재료 |

**세 번째를 미룬 이유**: 고치려면 `CLOSED-BY-RELABEL` 의 의미론을 손대거나 `target_hash` 를 비워 그 규칙을 우회해야 한다. 전자는 UI3·UI5 가 걸린 규칙 변경이고 후자는 보존 장치를 조용히 무력화하는 것이다. 그리고 PRD 가 `발행 직전 정직성 확인의 실증` 을 **명시적으로 범위 밖**에 뒀다 — 실제 발행 전엔 검증할 수 없기 때문이다. 판단 재료가 없는 상태에서 보존 규칙을 건드리는 것이 이 계획이 피하려는 바로 그 실수다. `.claude/plans/codex-findings-backlog.md` 에 남긴다.

- Deferred to backlog: 1건 (위 승격 × `CLOSED-BY-RELABEL` 충돌)
- Open Questions: 없음 — R1~R5 의 미해결 `ACCEPT_NOW` 0건
