# Plan: M3 — 근거 승계 원장

**Source PRD**: `.claude/prds/pccp-v0.prd.md`
**Selected Milestone**: 3 — 근거 승계 원장
**Complexity**: Medium

## Summary

라운드가 바뀌어도 앞 라운드의 **근거**와 **지적**이 살아 있게 한다. 오늘 원장은 근거만 한 라운드
승계하고(`_previous.grounds`), **지적은 어디에도 안 남는다**. 그래서 PRD 가 정한 지표 "동일 유형 지적
재발 0건 — 작업 원장의 지적 이력 대조" 는 대조할 원장이 없어 원리상 측정 불가다. 그리고 승계 대상에서
빠진 `open_issues` 때문에 3대 차단 축 규칙 하나(`CLOSED-BY-RELABEL`)의 **표기 변경 판별 가지가 실운영에서
한 번도 안 돈다** — 이 계획의 최대 발견이다.

새 검사 장치는 **0건 추가한다**. 넣는 것은 원장 칸 하나(`critiques[]`), 이관 대상 하나(`open_issues`),
보고서 하나(`--critiques`, 항상 exit 0)다. 죽어 있던 규칙 하나가 살아난다.

## User Intent

| ID | Constraint (user-stated) | Kind |
|---|---|---|
| UI1 | MCCP 에 합치지 않는다. MCCP 부품을 채용하려면 합리적 선택과 논리적 이유를 명시한다 | constraint |
| UI2 | 순서는 생성 → 선택 → 보존이다. 검사 장치는 마지막 보존 자리에만 둔다 | direction |
| UI3 | 막을 가치가 있는 것은 셋뿐이다 — 라운드 간 근거 소실, 인용의 실재 여부, 미해결 항목의 표기 변경 종결 | constraint |
| UI4 | 축이 안 덮인다고 검사 장치를 붙이지 않는다 | exclusion |
| UI5 | 선례 없는 것은 문서 형식으로 먼저 만들고, 실제 과제에서 쓸모가 확인된 뒤에만 자동화로 승격한다 | constraint |
| UI6 | 규칙을 만들 때는 종료 조건을 같이 만든다 | constraint |
| UI7 | 비평은 추가와 삭제를 같은 수로 요구한다 | direction |
| UI8 | 훅은 v0 범위 밖이다. 루프는 명령 흐름과 작업 파일로 지킨다 | exclusion |
| UI9 | 하네스의 자동 5축 점수화는 범위 밖이다 | exclusion |
| UI10 | 작업 원장은 명령이 채우고 사람은 결정 지점만 승인한다 | constraint |
| UI11 | 규칙 학습은 제안만 하고 사람이 승인한다. 자동 등록하지 않는다 | constraint |
| UI12 | 지적의 유형은 지적 등록 시점에 사람이 부여한다 | constraint |
| UI13 | `plugins/` 안의 문서는 영어로 쓰고 그 밖은 한국어로 쓴다. 사용자와의 대화는 항상 한국어다 | constraint |
| UI14 | 자동 규칙 은퇴는 범위 밖이다. v0 은 등록 거부만 검증한다 | exclusion |
| UI15 | 발행용 바이너리 포맷은 범위 밖이다. v0 산출물은 markdown 이다 | exclusion |

## Patterns to Mirror

| Category | Source | Pattern |
|---|---|---|
| 직전 라운드 대조 | `plugins/pccp/scripts/lint.mjs:146-176` | `closure_reason` 의 `prevById` — `_previous[target]`(`plugins/pccp/scripts/lint.mjs:150`)를 `id` 로 색인해 직전 상태와 짝짓는다. `label_promotion`(`plugins/pccp/scripts/lint.mjs:191-192`)이 이미 같은 뼈대를 재사용했다. `critiques` 는 **이 뼈대를 안 쓴다** — 배열 자체가 라운드를 들고 있어 대조 대상이 자기 자신이다 |
| 라운드 전환 지점 **(따를 패턴이자 편집 지점)** | `plugins/pccp/commands/ground.md:106-127` | 따를 패턴은 **한 번의 쓰기 안에서** 이관·`round` +1·`stage` 리셋을 같이 한다는 구조다. 그 자리에 `open_issues` 이관을 **얹는 것이 Task 2 의 작업**이다 — 이 줄은 *이미 그렇게 돼 있다* 는 주장이 아니라 *거기를 고친다* 는 지목이다 |
| 경로 형식 검증 | `plugins/pccp/scripts/lint.mjs:73-89` | `passageSourceFault` — 저장소 상대 POSIX 경로 **허용목록**(`A-Za-z0-9._-` 와 `/`). 절대 경로·`..`·역슬래시·URL 스킴·퍼센트 인코딩·후행 점을 전부 거른다. `critiques[].source` 가 **이 함수를 그대로 재사용한다** — 새 검증기를 쓰지 않는다 |
| 보고서 명령 형태 | `plugins/pccp/scripts/lint.mjs:882-891` | `--check-approval` 의 `--json` 분기와 렌더러 짝(`renderApprovals`, `plugins/pccp/scripts/lint.mjs:424-437`). `--critiques` 도 같은 짝으로 낸다. **다른 점은 종료 코드** — `--check-approval` 은 판정이라 3을 쓰고, `--critiques` 는 보고서라 항상 0이다 |
| 명령 인자 검증 | `plugins/pccp/commands/next.md:26-31` | 작업 이름은 `[A-Za-z0-9._-]+` 전체 일치이며 `.`·`..` 는 거부. **규칙집에 넣지 않고 명령이 자기 인자를 본다** — `critiques[].source` 검증도 이 자리를 따른다 |
| 자체 점검 | `plugins/pccp/scripts/lint.mjs:529-535` | `A(cond, msg)` + `[TAG]` 접두. 표본은 케이스마다 새로 만든다(`W()` 팩토리) — 앞 케이스가 뒤로 새면 무엇이 참인지 알 수 없다 |
| 표본을 실제로 돌리기 | `plugins/pccp/scripts/lint.mjs:835-840` | `AP17` 루프 — *"표본은 저장소에 있는데 아무도 안 돌리면 없는 것과 같다"*. 새 표본 2종도 `--selftest` 안에서 돌린다 |
| 원장 스키마 문서 | `plugins/pccp/commands/start.md:47-71` | `work.json` 뼈대를 명령 본문에 JSON 으로 박아 두고, 각 칸의 정본 소유자를 표로 명시 |
| 선례 없음 | — | **지적 원장은 이 저장소에 선례가 없다.** `open_issues` 는 미해결 *항목*이지 사용자 *지적*이 아니고, `rules.json.hits` 는 손으로 유지되는 숫자다. UI5 에 따라 문서 형식(원장 칸 + 보고서)으로만 만들고 훅·게이트로 승격하지 않는다 |

## 무엇이 비어 있나 (실측)

| # | 실측 | 근거 |
|---|---|---|
| G1 | **지적에 자리가 없다.** `work.json` 에 지적을 담는 키가 없다. `/pccp:learn` 은 지적을 규칙으로 바꾸지만 지적 자체는 저장하지 않는다. `rules.json` 의 `hits` 는 손으로 적힌 숫자다 | `.pccp/fc-coupon-b/work.json` 최상위 키 실측: `kind title audience stage round condition style rule_params rule_overrides grounds sections open_issues approvals _previous`. `plugins/pccp/commands/learn.md:36-46`, `plugins/pccp/rules/rules.json` 의 `"hits": 1` / `"hits": 2` |
| G2 | **`_previous` 가 `grounds` 만 나른다 → 3대 차단 축 규칙의 본체가 죽어 있다.** `closure_reason` 이 `_previous[target]` 을 읽는데(`plugins/pccp/scripts/lint.mjs:150`) 그 값을 쓰는 명령이 없어, `prevById` 가 실운영에서 항상 비고 **표기 변경 판별 가지**(`plugins/pccp/scripts/lint.mjs:164-173`)가 한 번도 안 돈다. `CLOSED-BY-RELABEL` 의 `born_from.blocking_axis` 는 `"미해결 항목의 표기 변경 종결"` 이다 — 종결 사유 유무 판정만 살아 있다 | `.pccp/fc-coupon-b/work.json` 의 `_previous` 키 = `['grounds']` 하나. `grep -rn open_issues plugins/pccp/commands/` 결과는 `plugins/pccp/commands/start.md:59` 의 빈 배열 초기화 1건뿐 |
| G2b | **selftest 는 이것을 못 잡는다** — 표본이 `_previous.open_issues` 를 손으로 넣어 통과한다. 실운영 경로를 한 번도 안 밟는다 | `plugins/pccp/scripts/lint.mjs:551-557` |
| G3 | 깊은 이력이 없다. `_previous` 는 한 라운드 뒤만 갖고 매 라운드 덮어쓴다 | `plugins/pccp/commands/ground.md:132`, `plugins/pccp/templates/ground-ledger.md:16` 둘 다 *"Deeper history belongs to the ledger milestone"* 로 이 마일스톤에 미뤘다 |

## Design Decisions

| # | 결정 | 대안 | 이유 |
|---|---|---|---|
| D1 | `critiques[]` 는 **append-only**. `_previous` 로 옮기지 않는다 | 라운드마다 `_previous.critiques` 로 이관 | 항목마다 `round` 가 있으므로 배열 하나를 세면 재발이 나온다. 이관하면 재발 판정이 한 라운드 뒤까지만 보여, 라운드 1과 3에서 같은 지적이 나온 경우를 못 본다 — 지표가 요구하는 바로 그 경우다. 새 기제 0 |
| D2 | 깊은 근거 이력은 **git 이 한다**. `_previous` 는 검사용 한 라운드 뒤로 남긴다 | `rounds[]` 스냅샷 배열 신설 | `.pccp/` 는 tracked 다(실측: `git ls-files .pccp` 12건, `git check-ignore` 미해당). `git log -p .pccp/<name>/work.json` 이 라운드별 전문이다. 승격 검사는 사다리를 한 칸씩 밟으므로 직전 라운드만 필요하고, 그 이상은 감사용이다. G3 의 약속은 **새 상태가 아니라 이미 있는 채널을 지목**해서 갚는다 (UI5) |
| D3 | 재발 탐지는 **보고서**다. `rules.json` 에 규칙을 추가하지 않는다. `--critiques` 는 항상 exit 0 | `critique_recurrence` 검사 신설 | UI3 — 막을 셋에 "지적 재발" 은 없다. UI4 — 축이 안 덮인다고 장치를 붙이지 않는다. 지표가 요구하는 것은 *대조*이고, 대조는 표 하나면 끝난다 |
| D4 | `open_issues` 이관은 **수리**이지 신설이 아니다 | 새 규칙으로 표기 변경을 다시 잡는다 | 규칙은 이미 있고 코드도 이미 있다. 없는 것은 입력뿐이다. 이관 한 줄로 규칙 하나가 살아난다 — 검사 항목 순증 0 (UI4) |
| D5 | `critiques[]` 를 `stageProjection` 에 **넣지 않는다** | 승인이 지적 이력에도 묶이게 한다 | 지적을 적는 것이 승인을 죽이면 사람은 지적을 안 적는다. 승인은 산출물 판본에 묶이는 것이지 지적 이력에 묶이는 것이 아니다 |
| D6 | `by` 로 `사용자` 와 `자기관측` 을 가른다 | 한 배열에 섞는다 | PRD 지표의 "지적" 은 사용자 지적이고(CLAUDE.md §7 Q3: *"사용자의 지적 패턴에서 규칙을 뽑는다"*), 자기관측을 같이 세면 분모가 부푼다. 판별 없이 섞은 원장은 지표를 거짓말시킨다 |
| D7 | `backfilled` 를 남긴다 | 소급 기록을 실시간 기록과 같이 적는다 | M2 에서 라운드 2의 앞 세 승인 `artifact_hash` 를 소급으로 채운 일이 원장 신뢰를 깎았고, PRD §Success Metrics 1행이 그 사실을 명시하고 있다. 같은 실수를 반복하지 않으려면 소급 여부가 칸이어야 한다 |
| D8 | `type` 은 **사람이 부여한다**. 모델이 자동 분류하지 않는다 | 모델이 지적 문장에서 유형을 뽑는다 | UI12 가 직접 규정한다. 그리고 자동 분류는 같은 지적을 다른 유형으로 갈라, 재발이 0으로 보이게 만든다 — 지표를 통과시키는 가장 쉬운 방법이 지표를 무의미하게 만드는 것이 된다 |
| D10 | **이관이 돌았는지를 `lint` 가 매 실행마다 확인한다** — `assertLedgerSane(work)`. `rules.json` 에 규칙을 넣지 않는다 | Task 2 의 markdown 지시를 믿고 Validation 5 로만 사후 확인한다 | 사후 확인은 게이트가 아니다. 지시를 안 따르면 `CLOSED-BY-RELABEL` 은 **죽은 채로 통과를 보고한다**. 이 저장소는 이 실패 유형을 이미 판정했다 — `assertRulesSane`(`plugins/pccp/scripts/lint.mjs:270-279`)이 *"selftest 안에만 두면 안 된다 … 규칙이 안 도는 채로 통과를 보고한다"* 로 매 실행 확인을 택했다. `assertLedgerSane` 은 그 형제이고 **`rules.json` 은 5건 그대로다** — UI4 가 금지한 것은 축이 안 덮인다고 규칙을 늘리는 것이지, 이미 있는 3대 차단 축 규칙이 **실제로 돌게** 만드는 것이 아니다 (L2 invariant/CRITICAL ×3 흡수) |
| D9 | **`quote` 와 `source` 를 가른다.** `quote` 는 자유 텍스트이고 경로를 담지 않는다. 출처 경로는 `source` 칸으로 나가며 `passageSourceFault` 를 그대로 통과해야 한다 | 한 칸에 `"<경로>:<줄> 문장"` 꼴로 같이 적는다 | `work.json` 은 커밋되고 다른 기계에서 읽힌다. 한 칸에 섞으면 자유 텍스트를 검증할 수 없고, 검증하면 사용자 발화를 검열하게 된다. 가르면 자유 텍스트는 자유롭고 경로는 이미 있는 규칙을 그대로 받는다 — 새 검증기 0 (L2 security/HIGH 흡수) |

## Files to Change

| File | Action | Why |
|---|---|---|
| `plugins/pccp/scripts/lint.mjs` | UPDATE | `--critiques` 보고서 + 렌더러 + `assertLedgerSane`(D10) + selftest 케이스. 검사 테이블(`CHECKS`)과 `rules.json` 은 건드리지 않는다 |
| `plugins/pccp/commands/ground.md` | UPDATE | step 5 이관 대상에 `open_issues` 추가 (G2 수리). 영어 (UI13) |
| `plugins/pccp/commands/next.md` | UPDATE | 5절 뒤에 `critiques[]` 기록 절차 (Task 1 이 소유) |
| `plugins/pccp/commands/start.md` | UPDATE | `work.json` 뼈대에 `"critiques": []` (Task 1 이 소유) |
| `plugins/pccp/commands/learn.md` | UPDATE | `hits` 를 `--critiques --json` 에서 읽는다. 등록 후 해당 항목에 `rule_id`·`disposition` 역기입 |
| `plugins/pccp/templates/critique-ledger.md` | CREATE | 지적 원장의 문서 형식 (UI5 — 선례 없는 것은 문서 형식으로 먼저). 영어 |
| `plugins/pccp/templates/ground-ledger.md` | UPDATE | "one round back" 문장을 근거에 한정된 서술로 좁힌다 (G3) |
| `plugins/pccp/fixtures/critique-recurrence/work.json` | CREATE | 같은 `type` 이 두 라운드에 걸린 표본. JSON 전문은 Task 5 |
| `plugins/pccp/fixtures/relabel-across-round/work.json` | CREATE | `_previous.open_issues` 가 실린 표기 변경 표본. JSON 전문은 Task 5 |
| `plugins/pccp/fixtures/ledger-unsane/work.json` | CREATE | `assertLedgerSane` 의 **배치**를 종료 코드로 가르는 표본. JSON 전문은 Task 5 |
| `plugins/pccp/fixtures/critique-flags/work.json` | CREATE | flag 4종을 한 종씩 무는 표본. JSON 전문은 Task 5 |
| `plugins/pccp/README.md` | UPDATE | 원장 칸 목록에 `critiques[]` 추가 + D2 의 git 의존 한 줄 |
| `.pccp/fc-coupon-b/work.json` | UPDATE | 라운드 3 실측 (Task 6). 명령이 쓴다 (UI10) |

## Tasks

**순서가 있다.** Task 3 → Task 4 (learn.md 가 `--critiques --json` 을 부르므로 그 플래그가 먼저 있어야
한다). Task 1·2·3 → Task 5 (표본과 자체 점검이 앞의 산출을 검사한다). Task 1~5 → Task 6 (실측은 코드가
있어야 돌아간다). Task 1 과 Task 2 는 서로 독립이다 (L2 invariant/LOW 흡수).

### Task 1: `critiques[]` 스키마와 **기록 경로**

- **Action (스키마)**: `work.json` 최상위 `critiques` 는 배열이고 항목은 아래 10칸이다.

  ```json
  { "id": "c1",
    "round": 2,
    "stage": "1-제목",
    "by": "사용자",
    "type": "제목이 대명사에 머문다",
    "quote": "사용자가 한 말 그대로. 자유 텍스트이며 경로를 담지 않는다",
    "source": null,
    "at": "2026-09-03",
    "disposition": "고침",
    "rule_id": null,
    "backfilled": false }
  ```

  - `by` 는 `사용자` 또는 `자기관측` 이다. 지표 분모는 `사용자` 뿐이다 (D6)
  - `type` 은 **사람이 부여한다** (UI12, D8). 모델은 후보를 제안만 하고, 사용자가 확정한 문자열을 그대로 적는다
  - `quote` 는 **자유 텍스트**다. 요약하지 않고 발화를 그대로 옮긴다. **경로를 여기 넣지 않는다** (D9)
  - `source` 는 `null` 이거나 **저장소 상대 POSIX 경로**다. 사용자 발화의 출처는 이 대화이므로 보통 `null`
    이고, `자기관측` 은 근거 파일을 가리키므로 경로가 있다. 값이 있으면
    `passageSourceFault`(`plugins/pccp/scripts/lint.mjs:73-89`)를 그대로 통과해야 한다 — 새 검증기를 쓰지 않는다
  - `disposition` 은 `열림` / `고침` / `규칙됨` / `반려` 중 하나다. `규칙됨` 이면 `rule_id` 가 필수다
  - `stage` 는 `/pccp:learn` 이 묻는 *"가장 이른 어느 단계에서 잡을 수 있었나"* 와 같은 값이다
    (`plugins/pccp/commands/learn.md:29-33`)
  - `backfilled: true` 는 실시간이 아니라 사후 복원임을 뜻한다 (D7)

- **Action (`start.md`)**: 뼈대 JSON(`plugins/pccp/commands/start.md:47-71`)의 `"open_issues": []` 바로 앞에
  `"critiques": [],` 한 줄을 넣고, 그 아래 산문에 한 줄을 더한다 — *"`critiques` 는 `/pccp:next` 가 채운다.
  이 명령은 키만 두고 손대지 않는다"* (`grounds` 에 대해 이미 있는 문장과 같은 형태).

- **Action (`next.md`)**: 5절 마지막 줄 *"지적이 있으면 말해 주세요"* 아래에 절차를 **명시한다**. 이 절차가
  `critiques[]` 를 채우는 유일한 경로다 (UI10 — 명령이 채운다).

  ```
  ### 6. 지적을 받으면 고치기 전에 먼저 적는다

  1. `--critiques` 를 먼저 돌려 **기존 유형 목록**을 사용자에게 보여 준다
  2. 사용자 발화를 `quote` 에 그대로 옮긴다. 요약하지 않는다
  3. 유형을 **묻는다** — "이 중 하나인가, 새 유형인가". 사용자가 답한 문자열을 그대로
     `type` 에 적는다. 모델이 정하지 않는다
  4. "가장 이른 어느 단계에서 잡을 수 있었나" 를 묻고 `stage` 에 적는다
  5. `round` 는 `work.json.round` 와 같은 정수다
  6. `by` 는 `사용자`. `source` 는 `null` 이다 — 출처가 이 대화다
  7. `disposition` 은 `열림` 으로 시작한다. 고치면 `고침`
  8. `backfilled` 는 `false`
  9. 적은 **직후** `--critiques` 를 한 번 더 돌려 `flags` 를 사용자에게 보여 준다.
     방금 적은 항목이 (a)~(d) 중 하나를 물면 **커밋 전에 그 자리에서** 고친다
  10. 마지막으로 `--critiques` 없이 `lint --work <이름>` 을 돌린다. 이것이 손으로 고친
      원장이 `assertLedgerSane` 을 밟는 경로다 — 편집한 원장이 게이트를 한 번도 안 밟고
      다음 단계로 넘어가는 것을 여기서 막는다
  ```

  **9·10 단계가 없으면 표시(flag)는 선택적이고 사후적이다.** 위반은 이미 커밋된 뒤에야
  누군가 보고서를 돌릴 때 보이고, 손으로 편집한 원장은 다음 명령까지 아무 검사도 안 밟는다.
  두 단계는 **새 검사를 하나도 만들지 않는다** — 이미 있는 `--critiques` 와 `lint` 를 절차의
  고정 지점으로 못박는 것뿐이다 (UI4 유지, L2 security/HIGH · invariant/HIGH·MEDIUM 흡수).

  자기관측을 적을 때만 `by: 자기관측` 이고 `source` 에 저장소 상대 경로가 들어간다. **절대 경로·`..`·
  역슬래시·드라이브 문자는 적지 않는다** — `work.json` 은 커밋되고 다른 기계에서 읽힌다.
- **Mirror**: `plugins/pccp/commands/start.md:47-71` 의 뼈대 JSON + 정본 소유자 표.
  경로 규칙은 `plugins/pccp/scripts/lint.mjs:73-89`
- **Validate**: `plugins/pccp/commands/start.md` 뼈대에 `"critiques": []` 가 있고,
  `plugins/pccp/commands/next.md` 에 위 8단계가 있으며, `README.md` 원장 칸 목록에 실린다

### Task 2: `open_issues` 를 `_previous` 로 이관한다 (G2 수리)

- **Action**: `plugins/pccp/commands/ground.md` step 5 의 첫 문단을 아래로 **교체한다**. 영어다 (UI13).

  ```
  If `work.json` already has a `grounds` array from an earlier run, **move it to
  `_previous.grounds` before writing the new one** — and copy `open_issues` to
  `_previous.open_issues` in the same write.

  Both halves matter and for different reasons. Without the `grounds` move the
  promotion check always sees a first round and never blocks anything. Without the
  `open_issues` copy, `closure_reason` reads an empty `prevById` on every real run
  (plugins/pccp/scripts/lint.mjs:150), so its relabel branch (plugins/pccp/scripts/lint.mjs:164-173) has never executed
  outside the selftest — and that branch IS `CLOSED-BY-RELABEL`, one of the three
  blocking axes.

  `open_issues` is **copied, not moved**: the live array stays where it is, because
  `stageProjection` reads it for the `발행` stage hash (plugins/pccp/scripts/lint.mjs:332-361) and moving
  it would silently change that hash. Copy DEEPLY —
  `JSON.parse(JSON.stringify(work.open_issues || []))`. A shallow copy aliases the
  nested `closure` objects, so a later edit to a closure would rewrite the record of
  what the previous round said. `_previous` itself is NOT read by `stageProjection`,
  so adding this key changes no approval hash.
  ```

  `plugins/pccp/commands/ground.md:27` 의 표에도 행 하나를 더한다 —
  `` | `work.json._previous.open_issues` | this command, on re-run | deep copy, before the new round | ``
- **Mirror**: `plugins/pccp/commands/ground.md:106-127` — 이관·round +1·stage 리셋을 한 번의 쓰기 안에서 같이 한다
- **Action (강제 — D10)**: `lint.mjs` 에 `assertLedgerSane(work)` 을 더한다.

  **부르는 자리는 `lint()` 가 아니라 `main()` 이다.** `lint()` 진입부에만 두면
  `--check-approval` 이 `lint()` 를 부르기 전에 `process.exit` 로 빠져나가므로
  (`plugins/pccp/scripts/lint.mjs:882-891`) 그 경로 전체가 강제를 안 밟는다 — 결함 원장이
  승인 판정을 통과하는 창이 열린다 (L2 invariant/MEDIUM 흡수). `main()` 안의 순서는 이렇다:

  ```
  1. work.json 을 읽는다
  2. --critiques 면 보고서를 내고 exit 0 로 끝낸다   ← 강제보다 앞이다
  3. assertLedgerSane(work)   ← throw 하면 진입부의 catch 가 exit 2
  4. --check-approval 분기
  5. lint()
  ```

  **2번이 3번보다 앞인 것은 의도다.** `--critiques` 는 보고서이고 항상 exit 0 이어야 하는데(D3),
  강제가 앞서면 결함 원장에서 보고서가 exit 2 로 죽는다 — 원장이 망가졌을 때야말로 지적 이력을
  읽어야 하는 순간이다. 나머지 경로(승인 판정·규칙 검사)는 전부 강제 뒤에 있다.

  규칙 파이프라인 밖이므로 `rule_overrides` 로 끌 수 없다.

  ```
  라운드 전환이 있었는데(_previous 가 있다) open_issues 가 비어 있지 않고
  _previous 에 open_issues 키가 없으면 → throw → 진입부가 exit 2 로 죽인다.

  메시지: "원장 무결성: _previous 에 open_issues 가 없다. 라운드 전환이 open_issues 를
  승계하지 않았고, 그러면 CLOSED-BY-RELABEL 의 표기 변경 판별이 안 돈다.
  /pccp:ground 를 다시 돌려 라운드를 넘긴다"
  ```

  **이것이 지금 어디에 걸리는지 실측했다.** 표본 8종과 `.pccp/fc-coupon-a` 는 전부 통과하고,
  **`.pccp/fc-coupon-b` 하나만 걸린다**(`round=2`, `_previous=["grounds"]`, `open_issues=1`) —
  그 원장이 실제로 결함 상태이기 때문이다. 이것은 오탐이 아니라 이 계획의 주장이 참이라는 증거이고,
  Task 6 의 2번 단계(`/pccp:ground` 라운드 3)가 그 자리에서 해소한다. Validation 10 이 이 두 상태를
  전후로 대조한다.
- **Validate**: 이 태스크는 **두 반쪽**이고 검사도 둘로 갈린다:
  - **강제 반쪽(D10)은 Task 5 시점에 표본으로 검사한다.** Task 6 이 필요 없다.
    `[CR9]` 와 Validation 3b 가 `plugins/pccp/fixtures/ledger-unsane` 을 향해
    `--check-approval` = **2**, `--critiques` = **0** 을 확인한다 (exit 3 이면 배치 오류).
    `[CR2]` 와 Validation 2 가 `relabel-across-round` 로 `--stage 발행` = exit 1 을 확인한다
  - **markdown 반쪽(이관 지시)은 Task 6 이 있어야 검사된다.** Validation 10 이
    `.pccp/fc-coupon-b` 에서 exit 2 → (라운드 3) → exit 2 아님 을 보이고, Validation 5 가 승계
    내용을 글자까지 대조한다. 이 반쪽에 표본 검사가 없는 이유는 `/pccp:ground` 가 모델이 실행하는
    문서이기 때문이다 — 표본으로 만들 수 있는 것은 그 결과이지 실행 자체가 아니다

### Task 3: `--critiques` 보고서

- **Action**: `lint.mjs` 에 `--work <dir> --critiques [--json]` 을 추가한다.

  **배치는 D10 의 순서를 따른다 — `--check-approval` 분기보다 `앞`이다.** 뒤에 붙이면
  `assertLedgerSane` 이 먼저 돌아 결함 원장에서 보고서가 exit 2 로 죽고, D3(항상 exit 0)이 깨진다.
  `main()` 안의 최종 순서는 이렇다:

  ```
  1. workDir 확인 → workPath 계산
  2. --critiques 분기            ← 자기 read + 자기 parse + 자기 try/catch, 항상 exit 0
  3. work.json 공용 parse
  4. assertLedgerSane(work)      ← throw → 바깥 catch → exit 2
  5. --check-approval 분기
  6. lint()
  ```

  **종료 코드 계약**: 항상 **0**. 판정이 아니라 보고서다 (D3). **공용 parse(3번)를 쓰지 않고
  자기 read·parse 를 자기 `try` 안에서 한다** — 공용 parse 는 바깥 `catch` 로 흘러 exit 2 가 되고,
  그러면 `work.json` 이 깨진 순간 계약이 깨진다 (L2 invariant/MEDIUM 흡수). 어떤 예외든 사유를
  stderr 로 찍은 뒤 `process.exit(0)` 하되, **그 사실을 stdout 에 명시**한다. 조용한 0 은
  "지적 0건" 과 구분되지 않고, 그 구분이 안 되면 보고서가 거짓말한다. **stdout 문구는
  `원장을 읽지 못했다: <사유>` 로 고정한다** — 자유 문구면 Validation 6 이 대조할 것이 없어
  계약이 산문으로만 남는다. 정상 0건은 `지적 0건` 이고 둘은 같이 나오지 않는다 (L2 test/MEDIUM 흡수).

  **담는 것**:
  - `by: 사용자` 항목만 지표 대상으로 세고, `자기관측` 은 별도 줄로 따로 센다
  - `type` 별로 등장한 **서로 다른 라운드** 목록. 2개 이상이면 재발로 표시한다
  - **전체 `type` 목록을 항상 같이 찍는다.** 새 지적을 적는 사람 눈앞에 기존 유형이 보여야
    같은 결함이 다른 이름으로 갈리지 않는다 (§Risks 3행의 완화책이자 `next.md` 절차 1단계의 입력)
  - `backfilled: true` 는 소급 표시를 달아 따로 센다
  - `disposition` 집계
  - **표시(flag)만 하고 막지 않는 것 4종**: (a) `disposition: 규칙됨` 인데 `rule_id` 가 빈 항목,
    (b) `source` 가 `passageSourceFault`(`plugins/pccp/scripts/lint.mjs:73-89`)를 통과 못 하는 항목 —
    **호출 자리는 `--critiques` 보고서 안이고 다른 곳에는 없다.** 새 검증기를 안 쓴다는 §Patterns
    항목의 실제 구현 지점이 여기다 (L2 security/MEDIUM 흡수), (c) `quote` 가 절대 경로 꼴을
    포함하는 항목(드라이브 문자 + 구분자, 선두 슬래시, 역슬래시), (d) `by` 또는 `disposition` 이
    정해진 값 밖인 항목. 넷 다 **지표를 거짓말시키는 후보**이지 3대 차단 축이 아니다 — 막으면
    UI4 위반이고, 표시하면 사람이 원장을 고칠 수 있다. (d) 는 L2 security/MEDIUM ×2 흡수
  - `critiques` 키가 없거나 빈 배열이면 "지적 0건" 을 찍고 exit 0 — 사실 0건은 정상이다

  **`--json` 모양** (Validation 3 이 이 키들을 검사한다):

  ```json
  { "total": 4, "by_user": 3, "by_self": 1, "backfilled": 1,
    "types": [ { "type": "제목이 추상적", "rounds": [1, 3], "count": 2,
                 "recurring": true, "by_user": 2 } ],
    "dispositions": { "열림": 2, "고침": 1, "규칙됨": 1, "반려": 0 },
    "flags": [ { "id": "c2", "kind": "rule-id-missing", "detail": "…" } ] }
  ```
- **Mirror**: `checkApprovals` / `renderApprovals` 짝(`plugins/pccp/scripts/lint.mjs:378-437`)과
  `main()` 의 `--json` 분기
- **하지 않는 것**: `rules.json` 에 항목을 추가하지 않는다. `CHECKS` 에 함수를 추가하지 않는다.
  종료 코드로 판정하지 않는다 (UI3·UI4)
- **Validate**: 이 태스크는 **내용**과 **배치 순서** 둘 다 주장하므로 검사도 둘이다:
  - 내용: Validation 3 — `critique-recurrence` 에서 `recurring: true` 1건과 고유 `type` 3,
    `critique-flags` 에서 flag 4종, 빈 원장·키 없음·깨진 항목 전부 exit 0
  - **순서**: Validation 3b(표본, Task 5 시점) 와 Validation 10c(실제 원장, Task 6 시점).
    둘 다 결함 원장에서 `--critiques` 가 **0** 인지를 본다 — 2 가 나오면 `--critiques` 분기가
    `assertLedgerSane` **뒤**에 붙어 있다는 뜻이고, 그것이 D10 순서 위반의 유일한 관측 신호다

### Task 4: `/pccp:learn` 을 원장에 붙인다

- **Action**: `plugins/pccp/commands/learn.md` 를 고친다.
  - 1절 표(무슨 일·원문·출처·언제 잡을 수 있었나)와 `critiques[]` 칸의 대응을 표로 명시한다 —
    두 곳에 같은 것을 두 번 적게 하지 않는다:
    무슨 일 → `type` · 원문 → `quote` · 출처 → `source` · 언제 → `stage`
  - 3절 `block` 승격 조건의 `hits` 를 **손으로 세지 않는다** — `--critiques --json` 의 해당 `type` 의
    `rounds.length` 를 쓴다. 그 수와 `rules.json` 의 `hits` 가 다르면 어느 쪽이 맞는지 사용자에게
    묻고 고친다
  - 4절 승인 후: 그 규칙을 낳은 `critiques[]` 항목의 `disposition` 을 `규칙됨` 으로, `rule_id` 를
    새 규칙 id 로 채운다. **둘을 같이 쓴다** — `규칙됨` 만 쓰고 `rule_id` 를 비우면 `--critiques` 의
    flag (a) 에 걸린다
- **Mirror**: `plugins/pccp/commands/learn.md:66-70` 의 "승인을 받은 것만 넣는다" (UI11)
- **Validate**: `plugins/pccp/commands/learn.md` 안에 `--critiques --json` 호출이 있고, `hits` 를 손으로
  세라는 문장이 남아 있지 않다. `[CR7]` 이 flag (a) 를 값으로 고정한다

### Task 5: 표본과 자체 점검

- **Action (표본 4종)** — 아래 네 파일을 그 경로에 **실제로 쓴다.** JSON 전문을 여기 못박는 것은
  구현이 추측으로 만들지 않게 하기 위해서이고, 이 태스크의 산출물은 계획의 코드 블록이 아니라
  **디스크의 파일 네 개**다 — `relabel-across-round` · `critique-recurrence` · `ledger-unsane` ·
  `critique-flags`, 전부 `plugins/pccp/fixtures/<이름>/work.json`. 넷 다 `## Files to Change` 의
  CREATE 행이며, 하나라도 안 쓰면 Validation 1b 가 그 경로를 이름으로 대고 exit 1 로 끊는다
  (L2 test/CRITICAL ×3 · test/HIGH 흡수 — 머리가 "2종"이라 적혀 있어 넷 중 둘만 만드는 것으로 읽혔다).

  `plugins/pccp/fixtures/relabel-across-round/work.json` — `_previous.open_issues` 가 실려 있고,
  대상(`target_hash`)과 판정(`predicate`)이 그대로인데 상태만 `열림` 에서 `닫힘` 으로 바뀐 표본:

  ```json
  { "kind": "기획서", "title": "표기 변경 표본", "stage": "발행", "round": 2,
    "grounds": [], "sections": [], "approvals": [], "critiques": [],
    "open_issues": [
      { "id": "q1", "status": "닫힘", "target_hash": "t-abc", "predicate": "상한이 A인가 B인가",
        "closure": { "kind": "해소", "evidence": "라벨을 바꿔 적었다" } }
    ],
    "_previous": {
      "open_issues": [
        { "id": "q1", "status": "열림", "target_hash": "t-abc", "predicate": "상한이 A인가 B인가" }
      ]
    } }
  ```

  `plugins/pccp/fixtures/critique-recurrence/work.json` — 같은 `type` 이 라운드 1과 3에 걸쳐 있고
  (연속이 아니라 **떨어져** 있다 — D1 이 append-only 인 이유를 표본이 증명한다), `자기관측` 1건과
  `규칙됨` 인데 `rule_id` 가 빈 1건을 같이 넣는다:

  ```json
  { "kind": "기획서", "title": "재발 표본", "stage": "2-구성", "round": 3,
    "grounds": [], "sections": [], "open_issues": [], "approvals": [],
    "critiques": [
      { "id": "c1", "round": 1, "stage": "1-제목", "by": "사용자", "type": "제목이 추상적",
        "quote": "제목만 보고 뭘 말하는지 모르겠다", "source": null, "at": "2026-09-01",
        "disposition": "고침", "rule_id": null, "backfilled": false },
      { "id": "c2", "round": 1, "stage": "2-구성", "by": "사용자", "type": "근거가 안 붙었다",
        "quote": "왜 이 순서인지가 없다", "source": null, "at": "2026-09-01",
        "disposition": "규칙됨", "rule_id": null, "backfilled": false },
      { "id": "c3", "round": 3, "stage": "1-제목", "by": "사용자", "type": "제목이 추상적",
        "quote": "또 같은 문제다", "source": null, "at": "2026-09-03",
        "disposition": "열림", "rule_id": null, "backfilled": false },
      { "id": "c4", "round": 2, "stage": "3-한장", "by": "자기관측", "type": "질의를 안 돌렸다",
        "quote": "질의문은 재현 명세이지 이번 실행의 측정이 아니다",
        "source": "plugins/pccp/templates/measurement-contract.md", "at": "2026-09-02",
        "disposition": "열림", "rule_id": null, "backfilled": true }
    ] }
  ```

  `plugins/pccp/fixtures/ledger-unsane/work.json` — **`assertLedgerSane` 의 배치를 직접 가르는 표본.**
  라운드 전환이 있었고(`_previous` 존재) `open_issues` 가 비어 있지 않은데 `_previous.open_issues` 가
  없다. 승인은 **비워 둔다** — 그것이 판별의 핵심이다:

  ```json
  { "kind": "기획서", "title": "원장 무결성 표본", "stage": "0-근거", "round": 2,
    "grounds": [], "sections": [], "critiques": [], "approvals": [],
    "open_issues": [
      { "id": "q1", "status": "열림", "target_hash": "t-abc", "predicate": "아직 안 닫혔다" }
    ],
    "_previous": { "grounds": [] } }
  ```

  기대값 — **이 세 줄이 배치를 값으로 가른다**:

  | 명령 | 강제가 `main()` 에 있을 때 | 강제가 `lint()` 에 있을 때 |
  |---|---|---|
  | `--check-approval` | **2** (강제가 먼저 문다) | 3 (`lint()` 에 닿기 전에 승인 판정이 끝난다) |
  | `--critiques` | **0** (강제보다 앞이다) | 0 |
  | `--stage 0-근거` | **2** | 2 |

  승인을 비워 둔 이유가 여기 있다. 승인이 없으면 원래 판정은 `missing`(exit 3)이므로, **3 과 2 의
  차이가 곧 배치의 차이**다. 승인을 묶어 두면 원래 판정이 0 이 되어 같은 구분이 되지만, 그러려면
  `artifact_hash` 를 표본에 손으로 박아야 하고 그것은 표본이 코드 변경에 부서지는 자리를 만든다.
  이 표본은 **Task 5 시점에 돈다** — `.pccp/fc-coupon-b` 도 Task 6 도 필요 없다 (L2 test/HIGH 흡수).

  `plugins/pccp/fixtures/critique-flags/work.json` — **flag 4종을 한 종씩 무는 표본.** 재발 표본에
  섞으면 그쪽 산술이 흔들리므로 따로 둔다. `_previous` 가 없어 `assertLedgerSane` 은 안 문다:

  ```json
  { "kind": "기획서", "title": "flag 표본", "stage": "2-구성", "round": 1,
    "grounds": [], "sections": [], "open_issues": [], "approvals": [],
    "critiques": [
      { "id": "f1", "round": 1, "stage": "1-제목", "by": "사용자", "type": "규칙됨인데 rule_id 없음",
        "quote": "정상 발화", "source": null, "at": "2026-09-03",
        "disposition": "규칙됨", "rule_id": null, "backfilled": false },
      { "id": "f2", "round": 1, "stage": "1-제목", "by": "자기관측", "type": "source 형식 위반",
        "quote": "정상 발화", "source": "../outside.md", "at": "2026-09-03",
        "disposition": "열림", "rule_id": null, "backfilled": false },
      { "id": "f3", "round": 1, "stage": "1-제목", "by": "사용자", "type": "quote 에 절대 경로",
        "quote": "C:\\Users\\me\\notes.md 를 봐라", "source": null, "at": "2026-09-03",
        "disposition": "열림", "rule_id": null, "backfilled": false },
      { "id": "f4", "round": 1, "stage": "1-제목", "by": "제3자", "type": "열거값 밖",
        "quote": "정상 발화", "source": null, "at": "2026-09-03",
        "disposition": "보류", "rule_id": null, "backfilled": false }
    ] }
  ```

  기대값: exit **0**. `flags` 에 `f1`=`rule-id-missing`, `f2`=`source-fault`,
  `f3`=`quote-abs-path`, `f4`=`enum-out-of-range` 가 **각 1건씩, 네 종류 전부** 뜬다
  (L2 test/MEDIUM 흡수 — 재발 표본은 flag (a) 하나만 물었다).

  `plugins/pccp/fixtures/critique-recurrence/work.json` 기대값: `total=4`(항목 수), **고유 `type` 은 3**(`c1` 과 `c3` 이 같은 type 이고 그것이 재발이다),
  `by_user=3`, `by_self=1`, `backfilled=1`.
  `제목이 추상적` 이 `rounds=[1,3]` 로 `recurring: true`. 나머지 **둘**은 `recurring: false`.
  `flags` 에 `c2` 가 `rule-id-missing` 으로 1건.

  > 항목 수(4)와 고유 type 수(3)를 헷갈리지 않는다. 라운드 2 리뷰에서 계획 자신이 이 둘을 뒤섞어
  > `types.length !== 4` 를 적었고, 그러면 표본이 옳은데 검사가 틀려서 늘 실패한다 (L2 test/MEDIUM 흡수).

- **Action (자체 점검)**: selftest 에 `[CR1]`~`[CR8]` 을 더한다.

  `[CR1]`·`[CR1b]`·`[CR2]` 는 **표본 파일을 쓰지 않는다.** 케이스 안에서 표본을 직접 만든다
  (`W()` 팩토리 규약). 표본 `relabel-across-round` 는 항상 `_previous.open_issues` 를 갖고 있어서
  **결함 상태를 재현할 수 없다** — 결함 상태는 그 키가 *없는* 상태이므로 인라인으로 만들어야 한다.

  - `[CR1]` **강제** — `_previous` 가 있고 `open_issues` 가 비어 있지 않은데 `_previous.open_issues`
    가 **없으면** `lint()` 가 `assertLedgerSane` 에서 **throw 한다**. 이것이 Task 2 를 안 했을 때
    조용하지 않게 만드는 케이스다. 이관 지시를 되돌리면 실제 원장이 이 경로로 죽는다
  - `[CR1b]` **결함 상태의 증상** — 같은 입력을 `assertLedgerSane` 없이 `closure_reason` 에만
    넣으면 위반이 0건이다. G2 가 실재했다는 증거를 값으로 남긴다. `[CR1]` 이 강제라면 이것은 진단이다
  - `[CR2]` `_previous.open_issues` 가 있으면 `표기 변경` 을 잡고 `assertLedgerSane` 은 안 죽는다
  - `[CR3]` `--critiques` 가 같은 `type` × 서로 다른 두 라운드를 `recurring: true` 로 센다
  - `[CR4]` 같은 `type` 이 **같은 라운드에 두 번**이면 `recurring: false` 다 (라운드가 축이다)
  - `[CR5]` `by: 자기관측` 은 `by_user` 에서 빠지고 `by_self` 로 센다
  - `[CR6]` `critiques` 키 없음 / 빈 배열 / 항목이 객체가 아님 — 셋 다 throw 없이 결과를 낸다
  - `[CR7]` **`critique-flags` 표본**으로 flag 4종이 각 1건씩 전부 뜬다. 표본이 종류당 한 항목을
    들고 있으므로 어느 종류가 빠졌는지 `id` 로 바로 갈린다
  - `[CR9]` **배치** — `ledger-unsane` 표본을 향해 CLI 를 **자식 프로세스로 띄워** 종료 코드를 본다.
    `--check-approval` 은 **2**, `--critiques` 는 **0**. 이것만 함수 호출이 아니라 프로세스 실행인데,
    검사 대상이 `main()` 의 **분기 순서**이지 함수의 반환값이 아니기 때문이다 — `lint()` 를 직접 부르는
    다른 케이스들로는 배치를 볼 수 없다. exit 3 이 나오면 강제가 `lint()` 안에 있다는 뜻이다
  - `[CR8]` `assertLedgerSane` 의 **비발화** 경계 — `_previous` 가 아예 없는 1라운드 원장,
    `open_issues` 가 빈 원장, `_previous.open_issues` 가 빈 배열인 원장. 셋 다 throw 하지 않는다.
    실측으로 표본 8종과 `.pccp/fc-coupon-a` 가 여기 해당한다 — 오탐이 나면 사람이 이 강제를 끈다
  - 표본 **4종**을 `--selftest` 안에서 실제로 돌린다 (`plugins/pccp/scripts/lint.mjs:835-840` 의 `AP17` 방식)

  **test 코드 본문을 계획에 옮겨 적지 않는다.** 이 저장소의 규약은 계획이 *의도와 기대값*을 고정하고
  구현이 코드를 쓰는 것이다(M1·M2 계획도 같다). 대신 **기대값을 표본으로 못박아** 구현이 틀리면
  값에서 갈리게 했다 — `[CR3]`~`[CR5]` 는 `critique-recurrence`, `[CR7]` 은 `critique-flags`,
  `[CR9]` 는 `ledger-unsane`, `[CR2]` 는 `relabel-across-round` 를 각각 쓰고, 넷 다 JSON 전문과
  기대 종료 코드가 위에 적혀 있다. 표본 없이 인라인으로 남는 것은 `[CR1]`·`[CR1b]`·`[CR6]`·`[CR8]`
  넷이고, 그것들은 **표본 파일로 만들 수 없는 상태**를 본다(키 자체의 부재, 객체가 아닌 항목).
- **Mirror**: `plugins/pccp/scripts/lint.mjs:529-535` 의 `A()` + `[TAG]` 규약. 케이스마다 새 표본
- **Validate**: `--selftest` exit 0, 건수가 56 보다 크고 `[CR1]`·`[CR1b]`·`[CR2]`~`[CR9]` 열 개가 전부 뜬다.
  **그리고 Validation 1b 가 표본 4종이 위에 못박은 값과 실제로 같은지 대조한다** — selftest 가
  돌았다는 것과 표본이 계획대로 만들어졌다는 것은 다른 사실이다

### Task 6: 실제 과제에서 실측한다 — `fc-coupon-b` 라운드 3

- **Action**: 이 마일스톤의 인수는 코드가 아니라 실측이다. Task 2 의 이관에는 단위 test 가 존재할 수
  없으므로(위 참조) 이 태스크가 그 유일한 증거다.
  1. Validation 4 로 라운드 2 스냅샷을 뜬다
  2. **`/pccp:ground fc-coupon-b` 를 실행한다.** 이것이 라운드를 넘기는 명령이고, Validation 4 와 5
     사이에 반드시 들어간다. `_previous.grounds` **와** `_previous.open_issues` 둘 다 라운드 2 값으로
     채워지고, `round` 가 3, `stage` 가 `0-근거` 로 돌아간다
  3. Validation 5 로 승계가 글자까지 같은지 대조한다. 이것이 PRD §Scope 4 의 *"라운드 2회 연속 근거
     승계 확인"* 이다 (라운드 1에서 2 는 M1 이 확인했고 이번이 2에서 3 이다)
  4. **지적 backfill** — `.pccp/fc-coupon-b/score.md` 의 §관측한 구멍 3건을 `by: 자기관측`,
     `backfilled: true`, `source` 를 그 파일의 저장소 상대 경로로 적는다. 사용자 지적이 아니므로
     지표 분모에 안 든다 (D6·D7)
  5. **실시간 기록** — 라운드 3 진행 중 사용자가 하는 지적을 Task 1 의 8단계 절차로 그 자리에서
     적는다. `type` 은 사용자에게 물어 확정한다 (UI12)
  6. `--critiques` 를 돌려 표를 사용자에게 보여 준다
- **Mirror**: M1 계획(`.claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md`)의 Validation 11 —
  라운드 전환 **전에** 스냅샷을 떠 두고 전환 후 `_previous` 와 글자 대조
- **사람이 필요한 지점**: 5번은 사용자 참여가 있어야 성립한다. 사용자가 라운드 3에서 아무 지적도
  하지 않으면 `by: 사용자` 항목은 0건이고, 그때는 **0건으로 적는다** — 지어내지 않는다. 원장이
  지적을 나를 수 있다는 것(1~4, 6)까지가 M3 의 인수이고, 재발이 실제로 0인가는 표본이 더 필요하다
- **Validate**: 아래 Validation 4~7

## Validation

**언제 돌리나.** Validation 0 은 **어떤 편집보다 먼저** 돈다 — 그것이 G2 의 증거다. 1~3 과 8~9 는
Task 1~5 가 끝난 뒤. 4~7 은 Task 6 중이며 4 와 5 사이에 `/pccp:ground` 실행이 들어간다. 표본을 쓰는
검사(2·3)는 Task 5 가 그 표본을 만든 뒤에만 의미가 있다 — 순환이 아니라 순서다.

```bash
# 0) 지금 무엇이 죽어 있는지 먼저 못박는다. 어떤 편집보다 먼저 돌리고, 출력을 그대로 남긴다.
#    실패하면 그것은 test 결함이 아니라 정보다 — 파일이 이미 바뀌었다는 뜻이므로 그렇게 기록한다.
#
#    ★ 이것은 **한 번만 도는 기준선**이지 회귀 test 가 아니다. Task 6 이 라운드를 넘기면
#      `_previous.open_issues` 가 생기므로 이 검사는 그 뒤로 영원히 실패한다 — 정상이다.
#      출력을 구현 보고서에 옮겨 적고, 그 뒤로는 다시 돌리지 않는다. 결함 상태의 회귀는
#      `[CR1]`·`[CR1b]` 가 인라인 표본으로 계속 지킨다 (L2 invariant/HIGH 흡수).
#    ★ 실패는 **정보이자 정지 신호**다. exit 1 로 끊는 것이 맞다 — "기록하고 계속" 이 아니다.
#      키가 이미 있다는 것은 (a) 누군가 Task 2 를 먼저 했거나 (b) 파일이 손으로 편집됐다는
#      뜻이고, 둘은 서로 다른 사건이라 계속 진행하면 뒤의 모든 검사가 무엇을 재는지 알 수 없다.
#      가르는 방법은 아래가 같이 찍는 git 이력이다 (L2 invariant/MEDIUM·LOW 흡수).
node -e "
const fs = require('fs');
const w = JSON.parse(fs.readFileSync('.pccp/fc-coupon-b/work.json', 'utf8'));
const keys = Object.keys(w._previous || {});
console.log('_previous keys:', JSON.stringify(keys), 'round:', w.round, 'open_issues:', (w.open_issues||[]).length);
console.log('--- 이 파일의 최근 이력 (선편집인지 원래 상태인지 가른다) ---');
console.log(require('child_process').execSync('git log --oneline -3 -- .pccp/fc-coupon-b/work.json', { encoding: 'utf8' }).trim());
if (keys.includes('open_issues')) {
  console.log('STOP: _previous.open_issues 가 이미 있다. 위 이력으로 (a) 누가 Task 2 를 먼저 했는지');
  console.log('      (b) 파일이 손으로 편집됐는지를 가른 뒤 다시 시작한다. 계속 진행하면 이후 검사가');
  console.log('      무엇을 재는지 알 수 없다.');
  process.exit(1)
}
console.log('OK: open_issues 가 승계되지 않는다 = 표기 변경 판별이 안 돈다');
"

# 1) 자체 점검 — 기존 56건이 살아 있고 [CR1]·[CR1b]·[CR2]~[CR9] 열 개가 전부 붙는다.
#    grep 침묵을 통과로 읽지 않는다 — 개수를 세서 9 미만이면 실패로 끊는다 (L2 test/LOW 흡수).
node plugins/pccp/scripts/lint.mjs --selftest
CRN=$(node plugins/pccp/scripts/lint.mjs --selftest | grep -cE "\[CR(1b|[1-9])\]")
echo "CR 케이스 $CRN 개"; [ "$CRN" -ge 10 ] || { echo "FAIL: [CR*] 이 10개 미만이다 — Task 5 가 덜 됐다"; exit 1; }

# 1b) 표본 4종이 계획에 못박은 값 그대로인지 대조한다. selftest 가 돌았다는 것과
#     표본이 계획대로 만들어졌다는 것은 다른 사실이다 (L2 test/MEDIUM 흡수).
node -e "
const fs = require('fs');
const F = 'plugins/pccp/fixtures/';
const rd = n => { const p = F + n + '/work.json';
  if (!fs.existsSync(p)) { console.log('FAIL: 표본이 없다 — ' + p + ' (Task 5 가 이 파일을 안 썼다)'); process.exit(1) }
  return JSON.parse(fs.readFileSync(p, 'utf8')) };
const bad = [];
const eq = (got, want, what) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(what + ': ' + JSON.stringify(got)) };
const r = rd('relabel-across-round');
eq(r.round, 2, 'relabel.round'); eq(r.open_issues.length, 1, 'relabel.open_issues');
eq(r.open_issues[0].status, '닫힘', 'relabel.status'); eq(r._previous.open_issues[0].status, '열림', 'relabel.prev.status');
eq(r.open_issues[0].target_hash, r._previous.open_issues[0].target_hash, 'relabel.target_hash 가 같아야 표기 변경이다');
const u = rd('ledger-unsane');
eq(!!u._previous, true, 'unsane._previous 존재'); eq(u.open_issues.length, 1, 'unsane.open_issues');
eq(Object.prototype.hasOwnProperty.call(u._previous, 'open_issues'), false, 'unsane._previous.open_issues 는 없어야 한다');
eq((u.approvals||[]).length, 0, 'unsane.approvals 는 비어야 3 과 2 가 갈린다');
const c = rd('critique-recurrence');
eq(c.critiques.length, 4, 'recurrence 항목수');
eq(new Set(c.critiques.map(x => x.type)).size, 3, 'recurrence 고유 type');
eq(c.critiques.filter(x => x.type === '제목이 추상적').map(x => x.round), [1, 3], 'recurrence 재발 라운드');
const g = rd('critique-flags');
eq(g.critiques.map(x => x.id), ['f1','f2','f3','f4'], 'flags id');
eq(!!g._previous, false, 'flags 는 _previous 가 없어야 assertLedgerSane 이 안 문다');
if (bad.length) { console.log('FAIL 표본 불일치:'); bad.forEach(x => console.log(' -', x)); process.exit(1) }
console.log('OK: 표본 4종이 계획의 값과 일치한다');
"

# 2) 표기 변경이 실운영 경로에서 잡힌다 (Task 5 가 표본을 만든 뒤).
#    종료 코드만 보면 다른 규칙이 낸 1 과 구분되지 않는다 — 규칙 id 로 확인한다 (L2 test/MEDIUM 흡수).
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/relabel-across-round --stage 발행 > v2.out 2>&1
echo "exit=$?   # 1 이어야 한다"
grep -q "CLOSED-BY-RELABEL" v2.out || { echo "FAIL: exit 1 이 CLOSED-BY-RELABEL 이 아니라 다른 규칙에서 나왔다"; cat v2.out; exit 1; }
echo "OK: exit 1 을 낸 것이 CLOSED-BY-RELABEL 이다"; rm -f v2.out

# 3) 재발 보고서. 종료 코드가 아니라 내용을 검사한다.
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/critique-recurrence --critiques
echo "exit=$?   # 0"
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/critique-recurrence --critiques --json > cr.json
node -e "
const j = JSON.parse(require('fs').readFileSync('cr.json', 'utf8'));
const bad = [];
if (j.total !== 4) bad.push('total ' + j.total + ' != 4');
if (j.by_user !== 3) bad.push('by_user ' + j.by_user + ' != 3');
if (j.by_self !== 1) bad.push('by_self ' + j.by_self + ' != 1');
if (j.backfilled !== 1) bad.push('backfilled ' + j.backfilled + ' != 1');
const rec = (j.types || []).filter(t => t.recurring);
if (rec.length !== 1) bad.push('recurring types ' + rec.length + ' != 1');
else if (rec[0].type !== '제목이 추상적' || JSON.stringify(rec[0].rounds) !== '[1,3]')
  bad.push('recurring type/rounds 불일치: ' + JSON.stringify(rec[0]));
// 항목은 4건이지만 고유 type 은 3개다 — c1 과 c3 이 같은 type 이고, 그게 재발이다.
if ((j.types || []).length !== 3) bad.push('고유 type 이 3이 아니다: ' + (j.types||[]).length);
if ((j.flags || []).filter(x => x.id === 'c2').length !== 1) bad.push('c2 의 rule-id-missing flag 가 없다');
if (bad.length) { console.log('FAIL:'); bad.forEach(x => console.log(' -', x)); process.exit(1) }
console.log('OK: 재발 1건, 유형 전체 4건, flag 1건');
"
rm -f cr.json
# flag 4종이 각 1건씩 전부 뜬다 (재발 표본은 (a) 하나만 문다)
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/critique-flags --critiques --json > cf.json
echo "exit=$?   # 0"
node -e "
const j = JSON.parse(require('fs').readFileSync('cf.json', 'utf8'));
const want = { f1:'rule-id-missing', f2:'source-fault', f3:'quote-abs-path', f4:'enum-out-of-range' };
const got = {}; (j.flags||[]).forEach(f => { got[f.id] = f.kind });
const bad = Object.keys(want).filter(k => got[k] !== want[k]);
if (bad.length) { console.log('FAIL flag 누락/불일치:', bad.map(k=>k+' 기대='+want[k]+' 실제='+(got[k]||'(없음)')).join(' / ')); process.exit(1) }
console.log('OK: flag 4종 전부');
"
rm -f cf.json

# 3b) 배치 검사 — 표본으로 Task 5 시점에 돈다. .pccp 도 Task 6 도 필요 없다.
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ledger-unsane --check-approval >/dev/null 2>&1
echo "ledger-unsane check-approval exit=$?   # 2. 3 이면 assertLedgerSane 이 lint() 안에 있다"
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ledger-unsane --critiques >/dev/null 2>&1
echo "ledger-unsane critiques      exit=$?   # 0. 2 면 --critiques 가 강제 뒤에 붙어 있다"

# 깨진 입력에서도 0 이고, 그 사실을 stdout 이 말한다. 종료 코드만 보면 "지적 0건" 과 구분되지
# 않으므로 stdout 문구를 대조한다 (L2 test/MEDIUM 흡수).
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-empty --critiques > v6a.out 2>/dev/null
echo "exit=$?   # 0"
grep -q "지적 0건" v6a.out || { echo "FAIL: 정상 0건인데 그렇게 안 찍는다"; cat v6a.out; exit 1; }
BROKEN=$(mktemp -d); printf "{ this is not json" > "$BROKEN/work.json"
node plugins/pccp/scripts/lint.mjs --work "$BROKEN" --critiques > v6b.out 2>/dev/null
echo "exit=$?   # 0"
grep -q "원장을 읽지 못했다" v6b.out || { echo "FAIL: 깨진 입력인데 stdout 이 그 사실을 말하지 않는다 — 보고서가 거짓말한다"; cat v6b.out; exit 1; }
grep -q "지적 0건" v6b.out && { echo "FAIL: 깨진 입력을 \"지적 0건\" 으로 찍었다"; exit 1; }
echo "OK: 0건과 못 읽음이 stdout 에서 갈린다"; rm -f v6a.out v6b.out; rm -rf "$BROKEN"

# 4) 라운드 전환 전 스냅샷
node -e "
const fs = require('fs'), crypto = require('crypto');
const w = JSON.parse(fs.readFileSync('.pccp/fc-coupon-b/work.json', 'utf8'));
// ground.md 도 같이 뜬다. 라운드 전환의 산출물은 work.json 의 키 이동만이 아니라 step 5 꼬리가
// 다시 쓰는 이 파일이기도 하다 — Validation 5 의 '명령이 실제로 돌았나' 판별이 이것을 쓴다.
const gp = '.pccp/fc-coupon-b/ground.md';
const gh = fs.existsSync(gp) ? crypto.createHash('sha256').update(fs.readFileSync(gp)).digest('hex') : null;
fs.writeFileSync('.pccp/fc-coupon-b/round2-snapshot.json',
  JSON.stringify({ round: w.round, grounds: w.grounds, open_issues: w.open_issues, ground_md: gh }, null, 2));
console.log('round', w.round, 'grounds', w.grounds.length, 'open_issues', w.open_issues.length, 'ground.md', gh && gh.slice(0, 12));
"

# ── 여기서 `/pccp:ground fc-coupon-b` 를 실행한다. Validation 5 는 그 실행의 결과를 본다. ──

# 5) 라운드 3 진입 후 — 승계가 글자까지 같은가. Task 2 이관의 유일한 기계적 증거다.
node -e "
const fs = require('fs'), crypto = require('crypto');
const snap = JSON.parse(fs.readFileSync('.pccp/fc-coupon-b/round2-snapshot.json', 'utf8'));
const w = JSON.parse(fs.readFileSync('.pccp/fc-coupon-b/work.json', 'utf8'));
const p = w._previous || {};
const bad = [];
// 스냅샷 자체를 독립 출처로 교차 확인한다. .pccp/ 는 tracked 이므로 git 이 두 번째 사본을 갖고 있다(D2).
// 스냅샷이 손상·분실·덮어써지면 이 대조가 먼저 죽는다 (L2 invariant/MEDIUM 흡수).
const head = JSON.parse(require('child_process')
  .execSync('git show HEAD:.pccp/fc-coupon-b/work.json', { encoding: 'utf8' }));
if (JSON.stringify(head.open_issues) !== JSON.stringify(snap.open_issues) ||
    JSON.stringify(head.grounds) !== JSON.stringify(snap.grounds) || head.round !== snap.round)
  bad.push('스냅샷이 git HEAD 판본과 다르다 — 스냅샷을 다시 뜬다(Validation 4)');
if (w.round !== snap.round + 1) bad.push('round 가 ' + snap.round + '+1 이 아니다: ' + w.round);
if (w.stage !== '0-근거') bad.push('stage 가 0-근거 로 안 돌아왔다: ' + w.stage);
if (JSON.stringify(p.grounds) !== JSON.stringify(snap.grounds)) bad.push('_previous.grounds 불일치');
if (JSON.stringify(p.open_issues) !== JSON.stringify(snap.open_issues)) bad.push('_previous.open_issues 불일치');
if (JSON.stringify(w.open_issues) !== JSON.stringify(snap.open_issues)) bad.push('open_issues 원본이 바뀌었다 — 이동했거나 얕은 복사가 샜다');
// 명령이 실제로 돌았나 — 키 손편집과 가른다 (L2 architect/HIGH 흡수). round+1·stage 리셋·
// _previous 두 칸은 전부 손으로 만들 수 있는 상태다. /pccp:ground step 5 의 꼬리만이
// ground.md 를 다시 쓰므로, 그 파일이 라운드 2 판본 그대로면 명령이 안 돈 것이다.
// grounds 자체의 부등호는 쓰지 않는다 — byte-identical 재근거는 ground.md 가 인정한 정상 경우다.
const gp = '.pccp/fc-coupon-b/ground.md';
if (!fs.existsSync(gp)) bad.push('ground.md 가 없다 — /pccp:ground 가 안 돌았다');
else if (crypto.createHash('sha256').update(fs.readFileSync(gp)).digest('hex') === snap.ground_md)
  bad.push('ground.md 가 라운드 2 판본 그대로다 — work.json 키만 손으로 옮겼을 가능성이 크다');
if (bad.length) { console.log('FAIL:'); bad.forEach(x => console.log(' -', x)); process.exit(1) }
console.log('OK: 근거와 미해결 항목이 라운드 2에서 3으로 승계됐고, 원본은 그대로다');
"

# 6) 새 라운드는 승인이 0건이므로 missing 이다. stale 이면 open_issues 원본이 바뀐 것이다.
node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --check-approval
echo "exit=$?   # 3, verdict=missing"

# 7) 실제 과제의 지적 원장. 표를 보는 것으로 끝내지 않고 값으로 확인한다.
node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --critiques
node -e "
const w = JSON.parse(require('fs').readFileSync('.pccp/fc-coupon-b/work.json', 'utf8'));
const c = w.critiques;
if (!Array.isArray(c)) { console.log('FAIL: critiques 가 배열이 아니다'); process.exit(1) }
const self = c.filter(x => x && x.by === '자기관측' && x.backfilled === true);
if (self.length < 3) { console.log('FAIL: score.md backfill 3건이 안 들어갔다 — 지금 ' + self.length + '건'); process.exit(1) }
const user = c.filter(x => x && x.by === '사용자');
console.log('OK: critiques ' + c.length + '건 (자기관측 backfill ' + self.length + ' · 사용자 ' + user.length + ')');
if (user.length === 0) console.log('참고: 사용자 지적 0건 — 라운드 3에서 지적이 없었다는 뜻이다. 지어내지 않는다');
"

# 8) 회귀 — M1·M2 가 세운 것이 안 깨졌다
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-bound   --check-approval; echo "bound exit=$?   # 0"
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-stale   --check-approval; echo "stale exit=$?   # 3"
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/approval-unbound --check-approval; echo "unbound exit=$? # 3"
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-promotion    --stage 0-근거; echo "exit=$?   # 1"
node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/ground-promotion-ok --stage 0-근거; echo "exit=$?   # 0"

# 9) 규칙 수가 안 늘었다 (UI4)
node -e "
const r = JSON.parse(require('fs').readFileSync('plugins/pccp/rules/rules.json', 'utf8'));
console.log('rules:', r.rules.length, r.rules.map(x => x.id).join(', '));
if (r.rules.length !== 5) { console.log('FAIL: 규칙 수가 5가 아니다 — UI4 위반이므로 계획을 다시 본다'); process.exit(1) }
console.log('OK: 검사 항목 순증 0');
"

# 10) 강제가 실제 원장에서 문다 (D10). 두 국면을 각각 돌린다 — before(Task 6 전, exit 2) 와
#     after(라운드 3 후, exit 2 아님). after 만 돌린 통과는 강제가 없어도 나오는 값이다.
#     기대값은 run10 이 PHASE 별로 스스로 들고 있으므로 여기 다시 적지 않는다.
run10() {
  PHASE="$1"
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --stage 4-전체 >/dev/null 2>&1; L=$?
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --check-approval  >/dev/null 2>&1; C=$?
  node plugins/pccp/scripts/lint.mjs --work .pccp/fc-coupon-b --critiques       >/dev/null 2>&1; R=$?
  echo "[$PHASE] lint=$L check-approval=$C critiques=$R"
  if [ "$PHASE" = "before" ]; then
    [ "$L" = "2" ] || { echo "FAIL: before 인데 lint 가 2 가 아니다 — 강제가 안 붙었거나 원장이 이미 고쳐졌다"; return 1; }
    # 10b) 배치 검사. 3 이면 assertLedgerSane 이 lint() 안에 있어 --check-approval 이 강제를 안 밟는다.
    [ "$C" = "2" ] || { echo "FAIL: before 인데 check-approval 이 $C — 3 이면 강제가 lint() 안에 있다"; return 1; }
  else
    [ "$L" != "2" ] || { echo "FAIL: after 인데 아직 2 — 라운드 전환이 open_issues 를 승계하지 않았다"; return 1; }
    [ "$C" != "2" ] || { echo "FAIL: after 인데 check-approval 이 아직 2"; return 1; }
  fi
  # 10c) 보고서는 두 국면 모두 0 이다. 2 면 --critiques 가 강제 뒤에 붙어 있다 (D3 위반).
  [ "$R" = "0" ] || { echo "FAIL: critiques 가 $R — 강제 뒤에 붙어 있다"; return 1; }
  echo "[$PHASE] OK"
}
run10 before      # Task 6 실행 전에 돌린다
# after 는 주석이 아니다 — 전제를 검사하고, 아직이면 큰 소리로 실패한다. 주석으로 두면
# before 만 돌리고 Acceptance 칸을 채우는 경로가 열린다 (L2 invariant/MEDIUM 흡수).
node -e "
const w = JSON.parse(require('fs').readFileSync('.pccp/fc-coupon-b/work.json','utf8'));
const has = !!(w._previous && Object.prototype.hasOwnProperty.call(w._previous,'open_issues'));
if (!(w.round >= 3 && has)) {
  console.log('NOT-YET: round=' + w.round + ' _previous.open_issues=' + has +
    ' — Task 6 을 끝내고 이 블록을 다시 돌린다. 이 상태에서 Acceptance 의 Validation 10 칸을
' +
    '         채우면 그것은 소급 기입이고, M2 가 이미 한 번 낸 대가다.');
  process.exit(1);
}
" && run10 after
# 10d) 오탐 전수 확인 — ledger-unsane 을 뺀 표본 전부가 exit 2 가 아니어야 한다.
#      (ledger-unsane 은 일부러 2 를 내는 표본이므로 이 목록에 없다.)
for d in approval-bound approval-stale approval-unbound ground-empty ground-override-off ground-promotion ground-promotion-ok v2attempt1-rejected critique-recurrence critique-flags; do
  node plugins/pccp/scripts/lint.mjs --work plugins/pccp/fixtures/$d --stage 발행 >/dev/null 2>&1
  [ "$?" = "2" ] && echo "FAIL 오탐: $d 가 exit 2" || echo "ok $d"
done
```

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| **표본 1.** `fc-coupon-b` 한 건이다. "재발 0건" 은 이 마일스톤이 증명할 수 없다 | 확정 | 인수를 *"원장이 재발을 나르고 대조할 수 있다"* 로 적고 *"재발이 0이다"* 로 적지 않는다. PRD §Risks 의 "3과제 전까지 가설을 검증된 것으로 취급하지 않는다" 를 그대로 따른다 |
| **backfill 이 원장 신뢰를 깎는다.** M2 의 소급 `artifact_hash` 가 정확히 그 일을 했다 | 높음 | `backfilled` 칸(D7)과 `by` 칸(D6)으로 소급·자기관측을 분리해 적고, 보고서가 그 둘을 따로 센다. 지표 분자에 넣지 않는다 |
| **`type` 이 사람마다 갈려 재발이 안 잡힌다.** 같은 결함을 다른 이름으로 적으면 카운트가 1과 1이 된다 | 높음 | v0 은 1인이라 표기 흔들림이 작다. 그리고 `next.md` 절차 1단계가 **지적을 적기 전에 `--critiques` 를 먼저 돌려 기존 유형을 보여 주게** 강제한다. 유형 사전을 미리 만들지 않는다 — 미리 만들면 있지도 않은 유형에 지적을 끼워 맞춘다 |
| **커밋되는 원장에 절대 경로·사용자명이 샌다** | 중간 | D9 — `quote` 와 `source` 를 가른다. `source` 는 `passageSourceFault` 를 그대로 받고(새 검증기 0), `next.md` 절차 6단계가 그것을 명시한다. `--critiques` 의 flag (b)(c) 가 이미 들어간 위반을 표시한다. **막지는 않는다** — v0 은 1인 로컬이고 원장 위조는 위협 모델 밖이다 |
| **`open_issues` 이관이 `발행` 단계 승인을 죽인다** | 중간 | `_previous` 는 `stageProjection`(`plugins/pccp/scripts/lint.mjs:332-361`)이 안 읽는다. 이관은 **깊은 복사**이고 원본은 안 건드린다. Validation 5 가 원본 동일성을 직접 대조하고, Validation 6 이 `missing`(정상)인지 `stale`(원본이 바뀜)인지로 다시 가른다 |
| **Task 2 의 markdown 지시를 안 따르면 규칙이 죽은 채로 통과를 보고한다** | 확정 → **완화됨** | `assertLedgerSane`(D10)이 매 실행 확인하고 exit 2 로 죽인다 — `assertRulesSane` 과 같은 자리·형태·종료 코드. `[CR1]` 이 발화를, `[CR8]` 이 비발화 경계를, Validation 10 이 실제 원장과 표본 8종을 대조한다. **남는 한계**: 지시 자체는 여전히 모델이 실행하는 문서다. 달라진 것은 안 지켰을 때 **조용하지 않다**는 것이고, 그것이 이 저장소가 같은 실패 유형에 이미 택한 답이다 |
| **`assertLedgerSane` 이 오탐으로 정상 원장을 죽인다** | 낮음 | 실측치는 Task 2 에 적혀 있다(중복 기재 제거). `[CR8]` 이 비발화 경계 3종을 값으로 고정하고 Validation 10d 가 표본 전수를 돈다. 그래도 오탐이 나면 **강제를 끄고 그 사건을 기록한다** — 실효 없는 검사는 실제로 꺼진다(PRD §7 Q5) |
| **`--critiques` 가 나중에 게이트로 승격된다** | 중간 | 명령 본문과 코드 주석 양쪽에 "보고서다. 종료 코드로 판정하지 않는다" 를 적고, `[CR6]` 이 깨진 입력에서도 결과를 낸다는 것을 못박는다. 승격하려면 UI3 의 셋 중 하나가 되어야 하고, 그것은 PRD 개정 사안이다 |
| **사용자가 라운드 3에서 지적을 안 한다** | 중간 | 그러면 `by: 사용자` 0건으로 적는다. 지어내지 않는다. M3 인수는 근거·미해결 항목 승계(Validation 5)와 보고서 작동(3·7)으로 성립하고, 사용자 지적 표본은 2·3번째 과제로 누적한다 |
| **깊은 이력을 git 에 맡긴 것이 나중에 부족해진다** | 낮음 | `.pccp/` 가 tracked 라는 것이 전제다(실측 확인). 이 전제가 깨지면 D2 가 무너진다 — `README.md` 에 그 의존을 한 줄로 적는다 |

## Acceptance

**Task 1~5 만 끝난 상태는 이 마일스톤의 완료가 아니다.** 그 다섯은 전부 코드·문서라 test 로 닫히고,
Task 6 만 사람과 실제 원장이 있어야 성립한다 — 그래서 앞의 다섯만으로 "완료" 를 선언하는 것이 가장
쉬운 실패 경로다(L2 invariant/LOW 흡수). Validation 4·5·6·7·10 이 전부 `.pccp/fc-coupon-b` 의 **라운드 3
실물**을 읽으므로, Task 6 을 건너뛰면 아래 체크박스 다섯 개가 원리상 채워지지 않는다. 채워졌다고 적으면
그것은 M2 가 이미 한 번 낸 소급 기입이고, PRD §Success Metrics 1행이 그 대가를 기록해 두고 있다.

- [x] Task 1~5 완료
- [x] Validation 0 이 **어떤 편집보다 먼저** 돌아 G2 가 실재했음을 기록으로 남긴다
- [x] Validation 1~3, 8, 9 통과 (자체 점검 · 표본 · 회귀 · 규칙 수 불변)
- [x] Validation 10 통과 — Task 6 **전**에 `.pccp/fc-coupon-b` 가 exit 2 이고 표본 8종은 아니며,
      Task 6 **후**에 `.pccp/fc-coupon-b` 도 exit 2 가 아니다. 이것이 D10 강제가 실제로 문다는 증거다
- [x] Validation 4~7 통과 — `/pccp:ground` 를 실제로 실행해 `fc-coupon-b` 를 라운드 3으로 넘기고,
      근거와 미해결 항목이 승계되며 `open_issues` 원본이 안 바뀐다
- [x] `--critiques` 가 실제 과제 원장에서 표를 낸다 (Validation 7). 지적 0건이면 0건으로 찍힌다
- [x] `rules.json` 의 규칙 수가 **늘지 않는다**. 늘었으면 UI4 위반이고 계획을 다시 본다
- [x] `plugins/` 안에 새로 쓴 문서는 영어다 (UI13)
- [x] 게이트/경로를 실제로 1회 완주하고 산출물을 확인 (단위 test 통과 ≠ 경로 작동).
      이 마일스톤에서 그 산출물은 **라운드 3 의 `.pccp/fc-coupon-b/work.json`** 이다 —
      `_previous.open_issues` 가 실려 있고, `critiques[]` 가 비어 있지 않으며,
      `--critiques` 출력이 그 내용을 표로 낸다

**이 마일스톤이 증명하지 않는 것** — 여기에 적어 두는 것이 인수의 일부다.

- "동일 유형 지적 재발 0건" 은 증명되지 않는다. 표본 1이고, 원장이 재발을 **탐지할 수 있다**까지가
  M3 의 범위다
- backfill 한 3건은 사용자 지적이 아니라 자기관측이다. 지표 분모가 아니다
- `--critiques` 는 아무것도 막지 않는다. 막는 것은 여전히 셋뿐이다 (UI3)
- Task 2 의 markdown 지시가 **지켜졌는지**는 `assertLedgerSane` 이 매 실행 확인하지만, 지시를 **읽고
  올바르게 실행하는 것** 자체는 여전히 모델의 일이다. 강제가 하는 일은 안 지켰을 때 조용하지 않게
  만드는 것이지, 지키게 만드는 것이 아니다
- `/pccp:ground` 가 **실제로 실행됐다**는 것은 완전히는 증명되지 않는다. Validation 5 가 키만 옮긴
  손편집을 `ground.md` 재생성 여부로 가르지만, `ground.md` 까지 같이 위조하면 구분되지 않는다 —
  그 지점에서 위조자는 이미 라운드 전환과 같은 작업을 한 것이다. 이 한계를 여기 적는 것이 인수의 일부다

## L2 Review Absorption — round 1

`.claude/reviews/plan-review-pccp-v0.md` 재생성분. 4명 중 **2 pass**(architect·test) · 2 fail
(security·invariant), 소견 9건. 라운드 0 대비 architect 와 test 가 pass 로 넘어왔다.

| 소견 | 처리 |
|---|---|
| invariant/CRITICAL ×3 — Task 2 를 안 해도 아무것도 안 깨진다. `[CR1]` 은 고쳐진 상태만 본다. 규칙이 죽은 채로 통과를 보고한다 | **수용 — 계획의 실제 구멍이었다.** 셋은 같은 뿌리다. **D10 신설**: `assertLedgerSane` 이 매 실행 확인하고 exit 2 로 죽인다. `assertRulesSane` 의 형제이고 `rules.json` 은 5건 그대로다. `[CR1]` 을 인라인 표본 기반의 **발화** 케이스로 다시 쓰고, `[CR1b]`(증상)·`[CR8]`(비발화 경계)·Validation 10(실제 원장 전후 대조)을 더했다. 사후 확인 하나였던 것이 실행마다 도는 확인 + 사후 대조가 됐다 |
| invariant/HIGH — Validation 0 이 Task 2 뒤로 영원히 실패한다 | **맞다.** Validation 0 은 회귀 test 가 아니라 **한 번만 도는 기준선**이라고 명시하고, 출력을 구현 보고서로 옮긴 뒤 다시 안 돌린다고 적었다. 결함 상태의 회귀는 `[CR1]`·`[CR1b]` 가 인라인으로 계속 지킨다 |
| invariant/MEDIUM — 스냅샷 무결성 확인이 없다 | Validation 5 가 `git show HEAD:.pccp/fc-coupon-b/work.json` 으로 교차 확인한다. `.pccp/` 가 tracked 라는 D2 의 전제를 두 번째로 쓴다 — 새 파일 0 |
| security/MEDIUM ×2 — `by`·`disposition` 열거값이 강제되지 않는다 | flag **(d)** 추가. 이 둘이 틀리면 3대 차단 축이 아니라 **지표**가 거짓말한다. 막으면 UI4 위반이고, 표시하면 사람이 원장을 고친다. `[CR7]` 이 값으로 고정 |
| invariant/MEDIUM — `critiques[]` 가 `stageProjection` 에 없어 승인 anchoring 이 불완전하다 | **반려.** 승인은 *승인된 산출물*에 묶인다. 지적은 산출물이 아니라 그 산출물에 **대한** 기록이다. 넣으면 나중에 지적을 적는 행위가 과거 승인을 소급 무효화하는데, 그 승인은 그 시점에 옳았다. 그리고 지적을 적는 비용이 재승인이 되면 사람은 지적을 안 적는다 — 이 마일스톤이 만들려는 원장 자체가 비게 된다 (D5) |
| security/HIGH — `quote` 의 절대 경로를 표시만 하고 막지 않는다 | **부분 반려 — 근거 있음.** `evidence_ref.text` 는 **오늘도 검증 없는 자유 텍스트**다(`plugins/pccp/scripts/lint.mjs:210,230` — `.trim()` 비어있음만 본다). 커밋되는 원장의 자유 텍스트 노출은 이미 v0 이 받아들인 신뢰 등급이고, `quote` 만 막으면 일관성이 깨지며 사용자 발화를 검열하게 된다. 남긴 완화: `next.md` 절차 6단계가 경로를 `quote` 에 넣지 말라고 명시하고, flag (c) 가 이미 들어간 위반을 표시한다. **막는 것으로 승격하려면 `evidence_ref.text` 와 같이 올려야 하고, 그것은 UI3 의 셋 밖이라 PRD 개정 사안이다** |

**추가 5 · 삭제 0** (UI7). 라운드 0 에서 이미 2건을 뺐고, 이번 추가는 전부 CRITICAL·HIGH 를 닫는
것이라 억지로 맞추지 않았다. 이 불균형을 여기 적는다.

## L2 Review Absorption — round 2

4명 중 **2 pass**(architect·security, 둘 다 소견 0건) · **2 fail**(test 1건 · invariant 5건).
security 가 라운드 1의 fail 에서 소견 0건 pass 로 넘어왔다. **CRITICAL·HIGH 는 0건** — 라운드 1의
CRITICAL 셋이 D10 으로 닫혔다.

| 소견 | 처리 |
|---|---|
| test/MEDIUM — 표본의 고유 `type` 은 3인데 Validation 3 이 4를 기대한다 | **수용 — 계획 자신의 산술 오류다.** 항목 수(4)와 고유 type 수(3)를 뒤섞었다. 그대로 뒀으면 표본이 옳은데 검사가 늘 실패한다. `types.length !== 3` 으로 고치고, Task 5 기대값에 둘의 차이를 명시했다 |
| invariant/MEDIUM — `assertLedgerSane` 이 `--check-approval` 경로를 안 밟는다 | **수용 — 실재하는 구멍이었다.** `main()` 은 `lint()` 를 부르기 전에 `--check-approval` 로 `process.exit` 한다(`plugins/pccp/scripts/lint.mjs:882-891`). 부르는 자리를 `lint()` 에서 `main()` 으로 옮기고, `--critiques`(보고서, 항상 0) 만 강제보다 앞에 두는 순서를 명시했다 |
| invariant/MEDIUM — 깊은 복사에 런타임 검증이 없다 | **반려 — 근거 있음.** 얕은 복사의 위험은 **직렬화를 넘지 못한다.** `work.json` 은 매 실행 디스크에서 새로 파싱되므로 `_previous.open_issues` 와 `open_issues` 가 같은 객체를 가리키는 상태는 라운드를 넘어 존재할 수 없다. 위험 구간은 `/pccp:ground` 한 프로세스 안이고, 그 안에서 복사와 쓰기 사이에 `open_issues` 를 건드리는 단계가 없다. 그리고 파일에서 읽은 두 배열은 `===` 가 항상 거짓이라 사후 탐지 자체가 불가능하다 — 검증할 수 없는 것을 검증한다고 적지 않는다. 지시는 그대로 둔다 |
| invariant/LOW — Validation 0 이 Task 6 뒤로 영원히 실패한다 | 라운드 1에서 이미 "한 번만 도는 기준선" 으로 명시했다. 회귀는 `[CR1b]` 가 **인라인 표본**으로 계속 지킨다 — 실제 원장의 상태와 무관하므로 영구적이다 |
| invariant/LOW — Task 순서 의존이 암묵적이다 | `## Tasks` 머리에 의존 순서를 적었다 (3→4, 1·2·3→5, 1~5→6) |
| invariant/LOW — Task 6 이 사람 일이라 1~5 만으로 "완료" 가 선언될 수 있다 | **수용.** Acceptance 머리에 못박았다 — Validation 4·5·6·7·10 이 전부 라운드 3 실물을 읽으므로 Task 6 을 건너뛰면 체크박스 다섯이 원리상 안 채워진다. 채웠다고 적으면 그것이 M2 가 낸 소급 기입이다 |

**추가 4 · 삭제 0** (UI7). 셋은 한 줄짜리 수정이고 하나는 반려다.

## L2 Review Absorption — round 3

4명 중 **2 pass**(architect·security, 둘 다 소견 0건) · 2 fail(test 5건 · invariant 3건).
이 라운드의 소견은 **전부 D10 을 뒤늦게 끼워 넣으면서 생긴 자기모순**이다.

| 소견 | 처리 |
|---|---|
| invariant/HIGH — Task 3 의 배치 지시가 D10 의 순서와 모순된다 | **수용 — 실제 모순이었다.** Task 3 은 라운드 1에 쓰였고 *"`--check-approval` 분기 바로 뒤"* 라고 적혀 있었는데, 라운드 2에서 넣은 D10 은 `--critiques` 가 강제보다 **앞**이라고 규정했다. 뒤에 두면 결함 원장에서 보고서가 exit 2 로 죽어 D3 이 깨진다. Task 3 에 `main()` 6단계 순서를 그대로 박았다 |
| invariant/MEDIUM — `--critiques` 가 공용 parse 를 타면 깨진 JSON 에서 exit 2 가 된다 | **수용.** `--critiques` 는 **자기 read·자기 parse·자기 try/catch** 를 쓴다고 명시했다. 공용 parse 는 바깥 catch 로 흘러 exit 2 가 되므로 계약이 깨진다 |
| test/HIGH — Validation 10 이 `lint()` 경로만 보고 `--check-approval` 경로를 안 본다 | **수용.** `10b` 를 더했다 — **결함 원장 + `--check-approval` = exit 2**. 이 한 줄이 배치 검사다: 강제가 `lint()` 안에 있으면 이 경로가 `lint()` 에 닿기 전에 exit 하므로 3 이 나온다. `10c` 로 `--critiques` 가 강제보다 앞인지도 같이 본다 |
| test/MEDIUM ×2 — `[CR*]` 이 산문뿐이고, 배치 오류를 조기에 못 잡는다 | **부분 수용.** 계획이 test 코드를 그대로 적는 것은 이 저장소의 규약이 아니다(M1·M2 계획도 의도와 기대값만 적었다). 다만 "배치 오류를 늦게 잡는다" 는 정확했고, `10b`·`10c` 가 그 신호를 **명시적으로 구분**한다 — exit 3 이면 배치, exit 2 면 정상 |
| test/LOW — `grep` 침묵이 통과로 읽힌다 | **수용.** Validation 1 을 `grep -c` 로 바꾸고 9 미만이면 끊는다 |
| test/LOW — Validation 2·3 이 Task 5 의 표본에 의존한다 | 라운드 1에서 이미 "순환이 아니라 순서" 로 명시했다. 표본이 틀리면 Validation 3 의 값 대조가 그것을 잡는다 |

**추가 4 · 삭제 0** (UI7). 넷 다 한 줄~여섯 줄짜리이고, 새 개념은 0건이다 — 전부 이미 있던 D10 과
Task 3 을 서로 맞추는 작업이다.

## L2 Review Absorption — round 4

4명 중 **3 pass**(architect·security·invariant, 셋 다 소견 0건) · 1 fail(test 4건).
`decide` 판정은 `divergent` — `test/HIGH` 하나가 정족수를 막았다.

| 소견 | 처리 |
|---|---|
| test/HIGH — 배치 오류가 Task 6 뒤에야 잡힌다. 실데이터 전에는 단위 검사가 없다 | **수용 — 정확했다.** 표본 `ledger-unsane` 을 만들었다: `_previous` 있음 + `open_issues` 비어 있지 않음 + `_previous.open_issues` 없음, **승인은 비움**. 승인이 없으면 원래 판정이 `missing`(exit 3)이라 **3 과 2 의 차이가 곧 배치의 차이**가 된다. `[CR9]` 가 CLI 를 자식 프로세스로 띄워 종료 코드를 보고, Validation 3b 가 같은 것을 명령줄에서 본다. **둘 다 Task 5 시점에 돈다** — `.pccp` 도 Task 6 도 필요 없다 |
| test/MEDIUM — 표본이 flag (a) 하나만 문다. (b)(c)(d) 는 검사되지 않는다 | **수용.** 표본 `critique-flags` 를 따로 만들었다 — 네 항목이 flag 한 종씩을 문다(`f1`~`f4`). 재발 표본에 섞으면 그쪽 산술이 흔들리므로 분리했다. Validation 3 이 `id → kind` 대응을 값으로 대조한다 |
| test/MEDIUM — `[CR*]` 이 산문뿐, 실행 코드가 없다 | **부분 수용.** 계획에 test 본문을 옮겨 적는 것은 이 저장소 규약이 아니다(M1·M2 도 의도와 기대값만 적었다). 대신 **표본으로 기대값을 못박아** 구현이 틀리면 값에서 갈리게 했다 — 이번 라운드로 표본 뒷받침 케이스가 4개에서 6개로 늘었고, 남은 넷은 **표본 파일로 만들 수 없는 상태**(키 자체의 부재, 객체가 아닌 항목)를 본다 |
| test/MEDIUM — Task 6 뒤 `critiques[]` 가 실제로 찼는지 검사가 없다 | **수용.** Validation 7 이 `.pccp/fc-coupon-b/work.json` 을 열어 `by: 자기관측` + `backfilled: true` 가 **3건 이상**인지 값으로 확인한다. `by: 사용자` 는 0건일 수 있으므로 개수를 세어 보고만 하고 막지 않는다 — 지적이 없었으면 없었다고 적는 것이 이 계획의 규정이다 |

**추가 4 · 삭제 0** (UI7). 표본 2종과 검사 2건이고, 새 설계 결정은 0건이다.

## L2 Review Absorption — round 5

4명 중 1 pass(security, 소견 0건) · 3 fail. **새 설계 결함은 0건이다** — 소견 13건 중 실질은
*어느 Task 의 Validate 가 어느 Validation 을 가리키는가* 의 교차참조 문제였고, 나머지는 "계획이
제안한 편집이 파일에 아직 없다" 는 범주 오류다.

| 소견 | 처리 |
|---|---|
| test/HIGH — Task 2 의 Validate 가 Task 6 의존 검사만 가리킨다 | **수용.** 라운드 4에서 `ledger-unsane` 과 Validation 3b 를 만들어 놓고 Task 2 의 Validate 줄을 안 고쳤다. **두 반쪽으로 갈라 적었다** — 강제 반쪽은 `[CR9]`·Validation 3b 로 **Task 5 시점에** 검사되고, markdown 반쪽만 Task 6 이 필요하다 |
| test/MEDIUM ×2 — Task 3 의 Validate 가 배치 순서 검사를 안 가리킨다 | **수용.** Task 3 은 *내용*과 *배치 순서* 둘 다 주장하므로 Validate 도 둘로 갈랐다. 순서는 Validation 3b(표본)·10c(실제 원장)가 본다 |
| test/MEDIUM — 표본이 계획의 JSON 과 같은지 검사가 없다 | **수용.** **Validation 1b** 신설 — 표본 4종을 열어 못박은 값(`round`·`target_hash` 동일성·고유 type 3·재발 라운드 `[1,3]`·`ledger-unsane` 의 빈 `approvals`·`critique-flags` 의 `_previous` 부재)을 값으로 대조한다 |
| invariant/MEDIUM ×2 — Validation 10 이 한 번만 돌아 "전/후" 가 강제되지 않는다 | **수용 — 정확했다.** after 만 돌리면 통과는 **강제가 없어도 나오는 값**이다. `run10 <phase>` 함수로 바꿔 국면마다 기대값을 다르게 검사하고, `before` 를 안 돌리면 근거가 없다는 것을 주석에 적었다 |
| invariant/MEDIUM — Validation 0 의 서술("기록하고 계속")과 코드(`exit 1`)가 모순 | **수용.** `exit 1` 이 맞다. 키가 이미 있다는 것은 서로 다른 두 사건(선행 구현 / 손편집) 중 하나이고, 가르지 않고 계속하면 이후 검사가 무엇을 재는지 알 수 없다. 서술을 코드에 맞추고 정지 메시지를 구체화했다 |
| invariant/LOW — 선편집인지 원래 상태인지 못 가른다 | **수용.** Validation 0 이 `git log --oneline -3 -- .pccp/fc-coupon-b/work.json` 을 같이 찍는다. `.pccp/` 가 tracked 라는 D2 의 전제를 세 번째로 쓴다 — 새 파일 0 |
| architect/HIGH ×2 — `ground.md` 에 `open_issues` 이관이 없고 `next.md` 에 6절이 없다 | **반려 — 범주 오류.** 그 둘은 **이 계획이 만들려는 변경**이다(Task 2, Task 1). 계획을 "제안이 이미 적용돼 있지 않다" 로 반려하면 어떤 계획도 통과할 수 없다. 다만 그 오해를 부른 문구는 고쳤다 — `## Patterns to Mirror` 의 `ground.md` 행을 **"따를 패턴이자 편집 지점"** 으로 바꾸고, *"이미 그렇게 돼 있다는 주장이 아니라 거기를 고친다는 지목"* 이라고 명시했다. 같은 관점이 라운드 3·4 에서는 소견 0건 pass 였다 |
| architect/MEDIUM ×2 · invariant/MEDIUM — `quote` 를 막지 않는다 / `assertLedgerSane` 이 아직 없다 | **반려 — 이미 답한 것.** 앞은 라운드 2에서 `evidence_ref.text` 선례로 답했다(`plugins/pccp/scripts/lint.mjs:210,230` — 오늘도 검증 없는 자유 텍스트). 뒤는 구현 전 계획에 대한 당연한 관찰이다 |

**추가 3 · 삭제 0** (UI7). Validation 1b 신설, Validation 10 의 국면 분리, Validation 0 의 git 대조.
세 라운드 연속으로 추가만 있었고, 그 사실을 여기 적는다 — 다음 라운드에 새 설계 소견이 또 0건이면
이 계획은 소견을 흡수하는 것이 아니라 **부풀고 있는 것**이므로 거기서 멈춘다.

## Design Critique

- 탐지: `skill_available=true`, `design_signal=true`, `reason=ok`, `signal_files=["<keyword:design>"]`
- **신호는 오탐이다.** 이 계획에 렌더링되는 UI 표면이 0건이고, 신호를 낸 것은 `## Design Decisions`
  라는 절 제목의 `design` 키워드다. 바꾸는 것은 원장 스키마(JSON 칸 하나), 명령 산문, CLI 보고서 하나다
- 비평 라운드: 1 (round=0), cap=2, 판정 **CONVERGED** — HIGH/CRITICAL 소견 0건
- **SKILL first-step 의 한계 1건**: 명령 본문은 `SKILL.md` 의 `Output Constraints` 절을 인용하라고
  하는데, 설치된 `impeccable` v4.0.4 에는 그 절이 없다. 실제 절 제목은 `Setup` · `How to design` ·
  `Modes` · `Commands` 넷이다. 없는 절을 인용하지 않는다

## Design Routing Guide

routing mode: `auto` (implement 단계에서 유효). plan 단계는 렌더링된 화면이 없어 어떤 impeccable 명령도
호출하지 않는다. **이 계획은 UI 표면을 0건 만들므로 implement 에서도 이 라우팅이 발화하지 않을 것으로
본다** — 그래서 20행짜리 stage×command 표를 그대로 옮겨 적지 않는다. 발화한다면 그것은 계획이 예상하지
못한 UI 가 생겼다는 뜻이고, 그때 `routeCommands({gate:'implement'})` 가 그 시점의 목록을 낸다.

## L2 Review Absorption — round 0

`.claude/reviews/plan-review-pccp-v0.md` (verdict `divergent`, halt 5.2e, wall clock 821s).
4명 중 1 pass · 3 fail, 소견 14건. 전부 흡수했고 반려한 것은 없다.

| 소견 | 처리 |
|---|---|
| architect/LOW — 인용 줄번호가 실제와 다르다 | **맞다.** `closure_reason` 은 146-176, `stageProjection` 은 332-361 이었다. 전부 실측으로 다시 확인해 고쳤다 |
| architect/MEDIUM — `규칙됨` + `rule_id` 불변식이 test 로 없다 | `--critiques` 의 flag (a) 로 표시하고 `[CR7]` 이 값으로 고정한다. **규칙으로는 안 만든다** (UI4) |
| security/HIGH — `quote` 의 경로가 검증 없이 커밋된다 | **D9 신설.** `quote`(자유 텍스트)와 `source`(경로)를 가르고, `source` 는 기존 `passageSourceFault` 를 그대로 받는다. 새 검증기 0 |
| security/MEDIUM — `next.md` 기록 절차가 미명세이고 어느 Task 도 안 갖는다 | **맞다 — 구멍이었다.** Task 1 이 `next.md` 와 `start.md` 를 소유하고 8단계 절차를 본문에 박았다 |
| test/HIGH — Validation 4·5 사이의 `/pccp:ground` 호출이 안 보인다 | Validation 블록 안에 호출 줄을 명시하고, Task 6 의 2번 단계로 올렸다 |
| test/MEDIUM ×2 — 표본 2종의 JSON 이 없어 결정적으로 못 만든다 | 두 표본의 JSON 전문과 기대값을 Task 5 에 박았다 |
| test/MEDIUM — `--critiques` 검증이 종료 코드만 본다 | Validation 3 이 `--json` 의 `total`·`by_user`·`by_self`·`backfilled`·`types`·`flags` 를 값으로 대조한다 |
| test/LOW — Validation 0 이 초기 상태를 가정한다 | "실패는 test 결함이 아니라 정보다" 를 주석으로 적고, 실행 시점을 "어떤 편집보다 먼저" 로 못박았다 |
| invariant/CRITICAL — Task 2 가 코드에 anchor 안 됨 | **부분 수용.** `/pccp:ground` 는 markdown 이라 단위 test 가 원리상 불가능하다. 넣을 영어 원문을 전부 박고, **유일한 기계적 증거는 Validation 5** 라는 것을 Task 2·Risks·Acceptance 세 곳에 적었다 |
| invariant/HIGH — Validation 2 가 아직 없는 표본을 쓴다 | Validation 머리에 "언제 돌리나" 를 붙였다. 순환이 아니라 순서다 |
| invariant/HIGH — `--critiques` 에러 처리 미명세 | Task 3 에 종료 코드 계약을 박았다 — 전체 `try`, 어떤 예외든 stderr 로 찍고 exit 0, 단 그 사실을 stdout 에 명시 |
| invariant/HIGH — `start.md` 에 넣을 텍스트가 없다 | 넣을 줄과 위치를 Task 1 에 적었다 |
| invariant/MEDIUM — 얕은 복사가 샌다 | `JSON.parse(JSON.stringify(...))` 를 ground.md 원문에 박고, Validation 5 가 원본 동일성을 직접 대조한다 |

**뺀 것 2건** (UI7 — 비평은 추가와 삭제를 같은 수로 요구한다). 추가 14 · 삭제 2 로 균형이 안 맞는다.
추가가 전부 리뷰어가 지목한 구멍이라 억지로 맞추지 않았고, 그 사실을 여기 적는다.

- `## Design Routing Guide` 의 20행 stage×command 표 — 이 계획은 UI 를 0건 만든다. 기계가 만든 목록을
  그대로 옮겨 적는 것은 형식 채우기다
- `## 무엇이 비어 있나` 의 G2·G2b·G2c 세 행을 두 행으로 합쳤다 — 같은 사실을 세 번 나눠 적고 있었다

## L2 Review Absorption — round 6

`.claude/reviews/plan-review-pccp-v0.md` (verdict `divergent`, halt 5.2e, wall clock 1035s,
검토 판본 `sha256:1c5c25d5`). 4명 중 architect 1 pass · security/test/invariant 3 fail, 소견 11건.
**흡수 6 · 반려 3 · 삭제 3.** (앞 절들의 번호는 append 순서이지 라운드 순서가 아니다 — 직전 append 가
`round 0` 으로 적혀 있어 여기서는 6 으로 잇는다.)

| 소견 | 처리 |
|---|---|
| security/HIGH — `quote` 절대 경로가 절차적 지시로만 막히고, flag (c) 는 커밋 뒤·선택적으로만 보인다 | **맞다 — 이것이 실제 구멍이었다.** 표시 자체가 아니라 **표시가 언제 보이나**가 문제다. `next.md` 절차에 9·10단계를 넣어 적은 직후 `--critiques` 를 다시 돌리고(=커밋 전에 flag 를 본다), 이어 `lint` 를 돌린다. **새 검사 0** — 있는 명령을 절차의 고정 지점으로 박은 것뿐이다 (UI4 유지) |
| invariant/HIGH — `--critiques` 가 `assertLedgerSane` 을 우회하는데 뒤따라야 할 게이트가 미명세다 | 같은 편집이 닫는다. 10단계의 `lint --work <이름>` 이 그 게이트다. `--critiques` 가 강제 앞인 것은 D3 대로 유지한다 — 원장이 망가졌을 때야말로 지적 이력을 읽어야 한다 |
| invariant/MEDIUM — `/pccp:next` 의 손편집 뒤 강제 시퀀스가 미문서화 | 위와 같은 9·10단계. 세 소견이 한 편집으로 닫힌다 |
| security/MEDIUM — `passageSourceFault` 의 호출 자리가 안 적혀 있다 | **맞다.** flag (b) 에 파일·줄과 "호출 자리는 `--critiques` 안이고 다른 곳에는 없다" 를 박았다 |
| test/MEDIUM — Validation 2 가 exit 1 만 보고 규칙 id 를 안 본다 | **맞다.** 출력을 받아 `CLOSED-BY-RELABEL` 을 grep 한다. 다른 규칙이 낸 1 과 갈린다 |
| test/MEDIUM — Validation 6 이 종료 코드만 보고 stdout 을 안 본다 | **맞다.** Task 3 이 stdout 문구를 `원장을 읽지 못했다: <사유>` 로 **고정**하고, Validation 6 이 정상 0건(`지적 0건`)과 깨진 입력을 두 표본으로 갈라 대조한다 |
| invariant/MEDIUM — `run10 after` 가 주석이라 before 만 돌리고 칸을 채울 수 있다 | **맞다.** 주석을 풀고 전제 검사(`round>=3` + `_previous.open_issues` 존재)를 앞에 세웠다. 아직이면 `NOT-YET` 로 exit 1 이고, 그 메시지가 "여기서 칸을 채우면 소급 기입이다" 를 말한다 |

**반려 3건** — 근거를 적는다.

| 소견 | 반려 사유 |
|---|---|
| security/MEDIUM ×2 — `source` 경로와 `by`·`disposition` 열거가 쓰기 시점에 강제되지 않는다 | D3·UI4 의 의도된 결과다. 막는 것은 UI3 의 셋뿐이고 이 둘은 셋이 아니다. 소견이 실제로 지목한 약점은 "표시가 선택적" 이었고 그것은 9·10단계가 닫았다. 강제로 올리려면 PRD 개정이 필요하다 |
| test/MEDIUM — Validation 1b 가 표본 전 필드를 대조하지 않는다 | 나머지 필드는 Validation 3 이 **값으로** 잡는다 — `by_user`·`by_self`·`backfilled`·flag 4종의 `kind` 가 전부 표본 필드의 함수다. 표본이 흔들리면 3 이 먼저 죽는다. 1b 에 40개 단언을 더하면 같은 사실을 두 번 검사하는 것이고, 그것이 판정 규칙 3 이 금지한 형식 채우기다 |
| invariant/HIGH — Task 2 가 모델이 읽는 산문에 의존한다 | 이미 3라운드에 걸쳐 흡수했고 그 답이 D10 이다. 소견의 근거가 그 답의 증거다 — `fc-coupon-b` 가 지금 걸린다는 것은 강제가 실제로 문다는 뜻이다. **남는 한계는 계획이 이미 Acceptance 에 적어 뒀다**: 강제가 하는 일은 안 지켰을 때 조용하지 않게 만드는 것이지 지키게 만드는 것이 아니다 |

**뺀 것 3건** (UI7). 추가 6 · 삭제 3 으로 여전히 안 맞는다. 억지로 맞추지 않고 적는다.

- Validation 10 머리의 8줄 주석 → 2줄. `run10` 이 PHASE 별 기대값을 이미 들고 있고, 새 전제 검사가 나머지를 말한다
- Risks `assertLedgerSane 오탐` 행의 실측 수치 재기재 — Task 2 에 원본이 있다
- Task 2 의 `exit 2` 재규정 2줄 — D10 행이 같은 말을 한다

## L2 Review Absorption — round 7

`.claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md` (verdict `divergent`, halt 5.2e,
wall clock 317s, 검토 판본 `sha256:7bed2852`). 4명 중 **2 pass**(security·invariant, 둘 다 소견 0건)
· 2 fail(architect 4건 · test 5건), 소견 9건. **흡수 3 · 반려 3 · 삭제 3** — UI7 의 균형이 처음으로 맞다.

| 소견 | 처리 |
|---|---|
| test/CRITICAL ×3 · test/HIGH — 표본 4종을 만드는 코드가 어디에도 없고, Validation 1b 가 ENOENT 로 죽는다 | **부분 수용 — 문구가 오해를 불렀다.** 표본 생성은 이 계획이 만들려는 변경이고 `## Files to Change` 의 CREATE 행 4개다. 그러나 Task 5 의 머리가 **"표본 2종"** 이라 적혀 있었다 — 넷을 규정하면서 둘이라고 부르고 있었고, 동사도 "못박는다" 라 디스크 쓰기로 안 읽혔다. 머리를 "표본 4종" 으로 고치고 *"아래 네 파일을 그 경로에 실제로 쓴다"* 와 경로 넷을 박았다. 그리고 Validation 1b 의 `rd()` 에 존재 가드를 넣어, 없으면 **그 경로를 이름으로 대고** exit 1 한다 — ENOENT 스택이 아니라 "Task 5 가 이 파일을 안 썼다" 가 나온다 |
| architect/HIGH — Task 6 은 사람이 실행하는 명령이라 Validation 10 이 "명령이 돌았다" 와 "상태가 우연히 맞다" 를 못 가른다 | **수용 — 실재하는 구멍이었다.** `round+1`·`stage` 리셋·`_previous` 두 칸은 전부 손으로 만들 수 있다. 가르는 것은 `ground.md` 다 — `/pccp:ground` step 5 의 꼬리만이 이 파일을 다시 쓰고(`plugins/pccp/commands/ground.md:131-133`), 키만 옮긴 손편집은 이것을 만들지 않는다. Validation 4 가 라운드 2 `ground.md` 의 sha256 을 스냅샷에 같이 뜨고, Validation 5 가 전후 동일하면 실패한다. **`grounds` 자체의 부등호는 쓰지 않는다** — byte-identical 재근거는 `plugins/pccp/commands/ground.md:120-121` 이 인정한 정상 경우라서 오탐이 난다. 완전 판별이 아니라는 것은 Acceptance 의 "증명하지 않는 것" 에 적었다 |
| architect/MEDIUM — D10 의 순서가 split-read 경쟁을 만든다 (`--critiques` 의 자기 read 와 공용 parse 가 서로 다른 상태를 볼 수 있다) | **반려 — 두 read 는 한 실행에서 같이 일어나지 않는다.** `--critiques` 는 순서 2번에서 `process.exit(0)` 로 끝나므로 3·4번(공용 parse·`assertLedgerSane`)에 **도달하지 않는다**. 두 경로는 배타적이고, 경쟁하려면 한 프로세스가 둘 다 읽어야 한다. 서로 다른 두 실행 사이의 파일 변경은 경쟁이 아니라 그냥 다른 실행이다 |
| architect/MEDIUM — Validation 1b 가 스키마 전 필드를 대조하지 않아 불완전한 표본이 통과할 수 있다 | **반려 — 라운드 6에 같은 소견을 같은 근거로 반려했다.** 나머지 필드는 Validation 3 이 **값으로** 잡는다 — `by_user`·`by_self`·`backfilled`·flag 4종의 `kind` 가 전부 표본 필드의 함수라, 표본이 흔들리면 3 이 먼저 죽는다. 1b 에 필드 단언을 늘리면 같은 사실을 두 번 검사하는 형식 채우기다 (판정 규칙 3) |
| architect/MEDIUM — D10 이 라운드 2에서 exit 2 로 죽이므로 Task 6 이 라운드 3에 도달할 수 없다 | **반려 — 실측으로 거짓이다.** `/pccp:ground` 는 `lint` 를 **step 6 에서만** 부르고(`plugins/pccp/commands/ground.md:135-138`) 그 자리는 step 5 의 쓰기 **뒤**다. 전환이 끝난 뒤 도는 lint 는 `_previous.open_issues` 를 이미 보므로 통과한다. 결함 상태는 자기 수리 경로를 막지 않는다 — 막는 것은 승인 판정과 규칙 검사이고, 그것이 D10 의 의도다 |
| test/CRITICAL — 핵심 주장(G2)의 반증이 표본 부재로 막힌다 | 위 첫 행과 같은 뿌리다. 표본이 생기면 Validation 2·3b 가 돈다 |

**뺀 것 3건** (UI7). 셋 다 다른 절이 이미 소유한 중복이고, 지운 자리에 새 개념은 0건이다.

- Task 2 의 "markdown 부분은 코드에 anchor 되지 않는다" 7줄 — Risks 의 해당 행과 Acceptance 의 마지막 항목이 같은 말을 두 번 더 한다
- Task 3 의 "이 문장의 이전 판본은…" 3줄 — round 3 흡수표가 그 사료를 소유한다
- Validation 2 꼬리의 "반대 표본은 원리상 만들 수 없다" 3줄 — Task 5 의 `ledger-unsane` 기대값표와 Validation 3b 가 소유한다

라운드 5에서 *"다음 라운드에 새 설계 소견이 또 0건이면 부풀고 있는 것이므로 멈춘다"* 고 적었다.
이번 라운드의 실질 소견은 **둘**이다 — Task 5 머리의 개수 불일치(문구)와 Task 6 실행 판별(설계).
둘 다 닫았고, 계획은 라운드 6 대비 **줄었다**.

## Codex Adversarial Review

<!-- placeholder: will be replaced by Phase 7.3 -->

## Codex Implementation Review

- 호출: `node C:/Users/madsc/.claude/plugins/cache/mccp/mccp/1.33.1/scripts/lib/codex-invoke.js adversarial-review` (fail-closed Bash wrapper, v0.2.2)
- 라운드 수: 0
- 합치 결론: > Codex skipped per MCCP_CODEX_DISABLED=1 (env-level 운영자 정책, first-class skip). 라운드 캡은 `codex-disabled` 로 1에 pin 됐고 R2 는 존재하지 않는다.
- YAGNI Triage:
  | Finding | Severity | Verdict | Why |
  |---|---|---|---|
  | (없음) | — | — | Codex 가 비활성이라 소견이 생성되지 않았다 |
- Deferred to backlog: 0
- Open Questions: (없음)
- Codex session 참조: (없음 — classification=disabled, exit 0, blocking=false)

### Security Reviewer

> security-reviewer unavailable, skipped (auto-fallback): 이 세션은 Agent 도구 호출이 사용자 지시로 금지돼 있어 subagent 를 띄울 수 없다. 영수증에 `security_skipped=true` 로 봉인해 downstream `/mccp:pr` 가 fail-closed 로 막히게 둔다.

변경의 보안 표면은 **재사용뿐이다** — `critiques[].source` 검증은 기존 `passageSourceFault`
(`plugins/pccp/scripts/lint.mjs:73-89`)를 그대로 부르고 새 검증기를 쓰지 않는다. 인증·암호·비밀값·
SQL/명령 주입 표면은 0건이다.

### Design Review

> impeccable silent-skip (skill_available=true, design_signal=false, reason=no-signal).
> 이 구현은 렌더링되는 UI 표면을 0건 만든다 — 바꾸는 것은 JSON 원장 칸, CLI 보고서, 명령 산문이다.
