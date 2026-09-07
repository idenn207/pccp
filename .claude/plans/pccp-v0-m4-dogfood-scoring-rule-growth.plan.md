# Plan: M4 — dogfood 채점 + 규칙 성장 관측

**Source PRD**: `.claude/prds/pccp-v0.prd.md`
**Selected Milestone**: 4 — dogfood 채점 + 규칙 성장 관측
**Complexity**: Medium

## Summary

이 마일스톤이 채우는 구멍은 셋이고, 셋 다 실측으로 확인했다. (1) 지적 원장에 **사용자 지적이 0건**이다
(`--critiques` 실행: `사용자 0 · 자기관측 3`). (2) `rules.json` 의 규칙 5개는 전부 문서·사후분석에서
왔고, **원장에서 자란 규칙은 0건**이다 (`규칙됨 0`). (3) dogfood 채점 카드를 **사람이 매긴 기록이 0건**
이다 — 있는 것은 모델의 자기채점 1건이고, 그 문서가 스스로 채점자 이탈을 적었다.

셋을 이 순서로 메운다: 사용자 지적을 원장에 넣고(transcript 재계수 먼저) → 그 원장에서
`STYLE-FIXED` 를 갱신하고 → **갱신된 규칙을 그 지적이 향했던 산출물에 대 본다** → 같은 산출물을
사용자가 다시 채점해 모델 자기채점과의 대조쌍을 만든다. 마지막으로 PRD 가 M4 착수 시점으로 미뤄 둔
삭제 2건을 실행한다.

**세 번째가 이 계획의 실물 증거다.** 사용자는 *"존댓말은 필요 없어"* 를 4회 말했고, 기준선으로
고정된 최종 산출물 3건 중 2건이 그것을 안 지켰다 — 규칙을 대 보니 **위반 9건**이 잡힌다(실측).
그중 일부는 **오탐**이다(덱 안에 목업된 고객 알림톡 문구는 존댓말이 맞다). 그 오탐이 규칙을
`warn` 에 두는 실물 근거가 된다. 잡은 것과 헛짚은 것을 같이 적는 것이 이 마일스톤의 산출이다.

**기준선 초과 판정은 이 계획에 없다.** 그것은 fc-coupon 밖의 과제 1건이 있어야 눈금이 생기고
(PRD: *"fc-coupon 자신은 기준선이라 셀 수 없다"*), 과제 2가 아직 정해지지 않았다. M4.5 로 분리한다.

## User Intent

`출처` 는 그 제약을 사용자가 **어디서** 말했는지다. `대화` 는 이 계획을 쓰기 전 물어서 받은 답이라
저장소 파일에서는 확인되지 않는다 — 그래서 출처를 적는다.

| ID | Constraint (user-stated) | Kind | 출처 |
|---|---|---|---|
| UI1 | 과제 2 없이 M4 를 자르고, 기준선 초과 판정은 M4.5 로 따로 뺀다 | direction | 대화 (2026-09-04, 착수 전 질의 1) |
| UI2 | 규칙 성장은 새 규칙 등록이 아니라 기존 `STYLE-FIXED` 를 채우는 쪽으로 한다 | direction | 대화 (2026-09-04, 착수 전 질의 2) |
| UI3 | PCCP 를 MCCP 에 합치지 않는다. MCCP 부품을 채용하려면 사유를 명시한다 | constraint | `CLAUDE.md` §1 |
| UI4 | 축이 안 덮인다고 검사 장치를 붙이지 않는다. 검사 항목을 늘리면 형식만 채워진다 | constraint | `CLAUDE.md` §6 판정 규칙 3 |
| UI5 | 규칙을 만들 때 종료 조건을 같이 만든다. 죽지 않는 규칙은 6개월 뒤 꺼진다 | constraint | `CLAUDE.md` §9 |
| UI6 | `plugins/` 안의 새 파일은 영어로 쓰고, 기존 한국어 파일에 절을 더할 때는 그 파일 언어를 따른다 | constraint | `CLAUDE.md` §8 |
| UI7 | 에이전트의 자기보고를 증거로 쓰지 않는다. 실행 전후를 대조한다 | constraint | `CLAUDE.md` §9 |
| UI8 | 하네스 자동 5축 점수화는 범위 밖이다. 사람 채점만 한다 | exclusion | PRD §Out of scope |
| UI9 | 훅을 만들지 않는다. 루프는 명령 흐름과 작업 파일로 지킨다 | exclusion | PRD §Out of scope |
| UI10 | 에이전트 산출의 수치는 저자가 원본에서 다시 센 것만 올린다 | constraint | PRD §Risks |
| UI11 | `commands/score.md` 와 `commands/extract.md` 삭제는 M4 착수 시점에 함께 한다 | direction | PRD §Delivery Milestones 주석 |
| UI12 | 규칙 신규 등록은 재발 사건 1건으로 제한한다 | constraint | PRD §Risks |

**UI1·UI2 는 PRD 에 없다.** 이 계획을 쓰기 전 사용자에게 두 갈래를 물어 받은 답이고, 그래서 Task 7 이
PRD 를 고치는 근거가 된다 — PRD 는 이 결정 **이전** 문서다. PRD 만 읽는 사람에게는 확인되지 않으므로,
Task 7 이 M4.5 행을 세우면서 그 결정을 PRD 안에 남긴다. 그 시점부터 UI1 은 저장소에서 확인된다.

## Patterns to Mirror

| Category | Source | Pattern |
|---|---|---|
| 표본 | `plugins/pccp/fixtures/ground-promotion/work.json` | 표본 1개 = 폴더 1개 = `work.json` 1파일. 코드 없음 |
| 자체 점검 | `plugins/pccp/scripts/lint.mjs:695` `selftest()` · `A(cond, msg)` · `FIX(name)` | assertion 마다 `[CRn]` 태그를 앞에 달고, 통과를 개수로 센다 (현재 94건, 태그 `CR1`~`CR9b`) |
| 원장 편집 절차 | `plugins/pccp/commands/next.md` 6절 9·10 단계 | 적은 직후 `--critiques` 재실행해 `표시 0건` 확인 → `lint` 재실행해 `assertLedgerSane` 을 밟는다 |
| 규칙 갱신 절차 | `plugins/pccp/commands/learn.md` 3·4절 | `hits` 는 손으로 세지 않고 `--critiques --json` 의 `rounds.length` 를 옮긴다. 사용자 승인 뒤에만 `rules.json` 에 쓴다 |
| 작업 원장 형태 | `plugins/pccp/commands/start.md` §2 · `.pccp/fc-coupon-b/work.json` | `kind`·`title`·`stage`·`round`·`critiques`·`open_issues`·`approvals` 키 구성 |
| 문서 형식 템플릿 | `plugins/pccp/templates/score-card.md` · `critique-ledger.md` | 영어. `> This is a document format, not a check.` 로 시작. 칸마다 "누가 채우나" |

## 무엇이 비어 있나 (2026-09-04 실측)

전부 이 계획을 쓰면서 직접 돌린 값이다. 인용이 아니다.

| 확인 | 명령 | 값 |
|---|---|---|
| 사용자 지적 원장 | `lint.mjs --work .pccp/fc-coupon-b --critiques` | `지적 3건 — 사용자 0 · 자기관측 3 · 소급 3` · `규칙됨 0` · `표시 0건` |
| STYLE-FIXED 기본값 | `rules/rules.json` | `level: "off"` · `check.phrases: []` |
| STYLE-FIXED 과제값 | `.pccp/fc-coupon-b/work.json` | `rule_params` 에 `["습니다","합니다","입니다"]` · `rule_overrides` 에 `"warn"` — **기계는 이미 돈다** |
| 라운드 3 산출물 | `work.json.sections` | 9절 전부 `body` 있음 (484~970자). 존댓말 종결 0건 — 규칙이 물 것이 없다 |
| 라운드 3 규칙 실행 | `lint.mjs --work .pccp/fc-coupon-b --stage 3-한장` | `막힘 0건 · 알림 0건 · 위반 없음` (`--stage 4-전체` 도 같은 값) |
| `--critiques --json` 의 `types[]` 칸 | `lint.mjs --work .pccp/fc-coupon-b --critiques --json` | `{type, rounds, count, recurring, by_user}` — **`rule_ids` 는 없다** |
| 자체 점검 | `lint.mjs --selftest` | `자체 점검 통과 (94건)` |
| **기준선 3건의 존댓말** | 태그 제거 후 가시 텍스트 계수 | `1-…design` **0건** · `2-…campaign` **7건** · `3-…modes` **25건** — 사용자가 4회 말한 규칙을 최종 산출물이 안 지켰다 |
| **기준선을 `sections[]` 로 넣고 규칙 실행** | `lint.mjs --work <dry> --stage 3-한장` | `막힘 0 · 알림 1` — `STYLE-FIXED` **9건**(`sections[1]` 4 · `sections[2]` 5 · `sections[0]` 0) |
| 4세션 사용자 발화 수 | transcript 계수 (도구결과·시스템 제외) | **32건** — §E2 는 25건으로 적었다. 이미 갈렸다 |
| 세션 시각 순위 | 첫 발화 시각 | `d6705e5c` 00:02 · `68c92edf` 01:08 · `6684c410` 06:21 · `e7709834` 07:07. **2·3 이 겹친다** |
| 삭제 지연 사유 | `grep -rn "score\.md\|extract\.md" plugins/pccp/scripts/lint.mjs` | **0건.** PRD 가 적은 지연 사유가 성립하지 않는다 |
| 실제 참조 3곳 | `grep -rn "/pccp:extract\|/pccp:score" plugins/` | `plugins/pccp/commands/next.md:127` · `plugins/pccp/README.md:47` · `plugins/pccp/README.md:48` |

**없는 것은 규칙이 아니라 계보다.** `STYLE-FIXED` 의 값(존댓말 3종)은 이미 fc-coupon-b 에 들어가 있다.
없는 것은 **그 값이 사용자 지적에서 나왔다는 원장 기록**이고, PRD §Scope 5 가 요구하는 것이 그것이다.

## Design Decisions

**D1 — `.pccp/fc-coupon-artifacts/` 는 지적 원장이자 그 과제의 산출물 원장이다.**
그 4세션(2026-09-02)은 `.pccp/fc-coupon-b/work.json` 이 만들어진 시각(10:00)보다 앞이고, 만든 것도
다른 산출물(HTML 아티팩트 3건)이다. fc-coupon-b 의 라운드 번호를 붙이면 원장이 거짓말한다.
그래서 별도 원장을 세우되 **`critiques[]` 하나만 담는 원장이 아니다** — `critiques[]` 와 함께
`sections[]` 에 기준선 3건의 본문(태그·
스크립트 제거 후 가시 텍스트)을 넣고 `round: 5`, `stage: 3-한장` 으로 둔다. 이유는 D7 이다: 이 과제의
지적에서 자란 규칙은 **이 과제의 산출물**에 적용돼야 무는지 안 무는지가 보인다.
코드는 하나도 안 늘어난다 — `--critiques` 는 임의의 `work.json` 을 읽고, `assertLedgerSane` 은
`_previous` 가 없으면 첫 줄에서 통과하며, `sections[]`·`rule_params`·`rule_overrides` 는 이미 있는 칸이다.
부수 이득: PRD Q7 이 두 라운드 연속 확보하지 못한 *"하네스를 쓰지 않은 구간의 기록"* 이 처음 생긴다.

**D2 — 라운드는 세션을 첫 발화 시각 오름차순으로 정렬한 순위다. 판정이 아니라 알고리즘이다.**
초안은 "세션 = 라운드" 를 사람이 판정하는 가정으로 뒀는데, 그러면 재계수 문서와 원장이 **같이 틀린
채로** 검증을 통과한다. 순위를 시각으로 정하면 결정적이고 transcript 에서 다시 계산된다.
실측 순위(2026-09-04):

| 순위(=round) | 세션 | 첫 발화 | 마지막 | 사용자 발화 |
|---|---|---|---|---|
| 1 | `d6705e5c` | 00:02:39Z | 01:06:05Z | 8 |
| 2 | `68c92edf` | 01:08:47Z | 07:05:32Z | 9 |
| 3 | `6684c410` | 06:21:26Z | 08:49:05Z | 8 |
| 4 | `e7709834` | 07:07:28Z | 08:15:42Z | 7 |

**세션 2와 3은 시간이 겹친다**(01:08~07:05 와 06:21~08:49). 그래서 "세션은 순차적 라운드다" 는
틀렸다 — 두 갈래가 나란히 돌았다. 순서는 시작 시각으로 고정하되, **재발 판정은 서로 다른 라운드의
개수만 쓰므로 겹침이 답을 바꾸지 않는다.** 이 한계를 원장 `note` 와 재계수 문서에 적는다.

**순위는 이름표이지 시간 순서의 주장이 아니다.** 세션 4개 중 2·3·4 가 벽시계로 겹치므로,
`round: 3` 의 어떤 발화는 `round: 2` 의 어떤 발화보다 **먼저** 나왔을 수 있다(세션 3의 06:50 vs
세션 2의 07:00). D11 의 건별 검증이 대조하는 것은 *"그 인용을 담은 파일의 첫 발화 시각 순위"*
하나이고, 그 순위는 파일 단위로 결정적이다 — 발화 단위 시간 순서는 이 계획이 쓰지 않는다.
쓰는 곳이 없으니 맞출 필요도 없고, **그래서 "라운드가 시간 순서다" 를 아무 데서도 주장하지 않는다.**
`hits` 가 세는 것도 서로 다른 `round` 의 **개수**다 (L2-R7 architect/MEDIUM 흡수).

**D2b — `.pccp/fc-coupon-artifacts` 는 별개 과제다. fc-coupon-b 와 합산하지 않는다.**
PRD 의 "동일 유형 지적 재발 0건" 은 **과제 라운드 로그** 단위 지표이고, 두 원장은 서로 다른 과제다
(하나는 하네스로 돈 조사, 하나는 하네스 없이 만든 아티팩트). 합산할 자리가 애초에 없다.

**D3 — gap-analysis 의 "4회" 를 그대로 쓰지 않는다. transcript 에서 다시 센다.**
같은 문서 §E6 이 자기 워크플로 보고의 수치 오류 3건을 기록했고(재발행 9→15 · 발화 545→25 ·
재방문 16~19%→16.4%), PRD §Risks 가 *"에이전트 산출의 수치는 저자가 원본에서 다시 센 것만 올린다"*
로 못박았다(UI10). **이미 갈렸다** — §E2 는 사용자 발화를 25건으로 적었는데 2026-09-04 기계 계수는
**32건**이다(도구 결과·시스템 메시지 제외, `<task-notification>` 1건 포함이라 재계수에서 걸러야 한다).
그러므로 유형별 횟수도 4·4 로 가정하지 않는다. 결과를
`.claude/_meta/2026-09-04-artifact-session-critique-recount.md` 에 남기고
`critiques[].source` 가 그 파일을 가리킨다 — 저장소 상대 POSIX 경로라 `passageSourceFault` 를 통과한다.

**D4 — `by` 는 발화 주체, `backfilled` 는 소급 여부. 둘은 독립이다.**
`plugins/pccp/commands/learn.md:45`(§1 사건을 확정한다)이 소급 기록에 `by: 자기관측` 을 지시한다.
그런데 이 발화들은 사용자의 것이고,
`by` 는 **지표의 분모를 가르는 칸**이다(`critique-ledger.md`). 소급이라는 사실은 `backfilled` 가 이미
말한다. 하나로 뭉개면 사용자 지적이 또 0건이 된다. `learn.md` 의 그 문장을 고친다.
**`backfilled: true` 가 `by: 사용자` 를 함의하지 않는다.** 소급으로 적은 모델 자기관측은
`자기관측 + true` 가 맞고, `.pccp/fc-coupon-b/work.json` 의 `cb1`·`cb2`·`cb3` (그 배열의 세 항목 전부) 이
그 예다 — `quote` 가 `.pccp/fc-coupon-b/score.md` §관측한 구멍의 모델 자기관측 문장이지 사용자
발화가 아니다. **그 셋은 고치지 않는다 — 이미 맞다.**
두 칸 사이에 검사 장치를 두지 않는다(UI4): `checkCritiques` 는 `by_user`·`by_self`·`backfilled` 를
각각 독립으로 세고(`plugins/pccp/scripts/lint.mjs:543-546`), 둘을 결합해 읽는 소비자가 없다.

**D5 — `STYLE-FIXED` 를 `warn` 에 둔다. 재발이 몇 번이든 `block` 으로 올리지 않는다.**
사유 둘. 첫째, CLAUDE.md 판정 규칙 2 가 막을 값이 있는 것을 셋으로 못박았고 문체는 그 셋이 아니다.
둘째, **오탐이 실측된다**(D7) — 규칙은 덱 자신의 산문과 덱 안에 목업된 고객 화면 문구를 못 가른다.
`block` 이면 목업 문구 때문에 진행이 막힌다.
`learn.md` 의 승격 조건에 단서를 단다: "재발 2회는 `block` 의 **필요조건**이지 충분조건이 아니다.
3대 차단 축 밖의 규칙은 재발이 몇 번이든 `warn` 에 둔다."
**그리고 승격·은퇴 조건을 산문이 아니라 규칙집 안에 문자로 박는다**(Q5 가 `blocking_axis` 로 한 것과
같은 방식): `STYLE-FIXED.note` 에 승격 조건을, `retire_when` 에 은퇴 조건을 적고 Validation 이 그
문자열을 grep 한다. 산문에만 적으면 6개월 뒤 아무도 못 찾는다(UI5).

**D6 — `rules.json` 에서 바뀌는 것은 `hits`·`note`·`retire_when` 뿐이다. `born_from`·`level`·`check` 는 그대로.**
`born_from` 은 **최초 사건**이고 v4-2026-08-27 이 그것이다. 2026-09-02 의 반복은 **재발**이고 그 자리는
`hits` 다. 갈아 끼우면 규칙의 계보가 끊긴다.
`level` 도 `off` 로 둔다. `phrases` 가 빈 규칙을 `warn` 으로 올려 봐야 `forbidden_phrase` 가
`phrases.length === 0` 에서 `[]` 를 내므로 **항상 통과하는 규칙이 하나 늘 뿐**이다. 문체는 과제마다
정하는 값이고 켜는 자리는 `rule_overrides` 다 — `start.md` 가 이미 그렇게 규정했다.

**D7 — 규칙은 실운영에서 실제로 문다. 실측했다.**
초안은 "규칙이 현재 데이터에서 불활성" 이라고 적었는데, 그것은 **엉뚱한 산출물에 대 봤기 때문**이다.
`STYLE-FIXED` 가 자란 지적(*"존댓말은 필요 없어"*)은 fc-coupon-b 의 조사 초안이 아니라 **아티팩트 3건**
에 대한 것이었고, 그 산출물에 대면 문다. 2026-09-04 실측(기준선 스냅샷을 `sections[]` 로 넣고
`--stage 3-한장`):

```
단계: 3-한장   막힘: 0건   알림: 1건
  [알림] STYLE-FIXED · 정한 문체를 벗어났다 (3-한장 부터)
        - sections[1].body: "습니다" / "입니다" / "됩니다" / "세요"
        - sections[2].body: "합니다" / "입니다" / "세요" / "해요" / "에요"
        ... 외 1건            (총 9건, sections[0] 은 0건)
```

**사용자가 4회 말한 규칙을 최종 산출물이 안 지켰다.** `2-coupon-campaign-design` 의 위반은 덱 자신의
설명문이다 — *"…상품·누적 한도·운영 모드는 수정할 수 없습니다"*, *"…정하는 화면입니다"*.
**그리고 오탐이 섞여 있다.** `3-coupon-operating-modes` 의 상당수는 덱 안에 **목업된 고객 알림톡
문구**다 — *"결과는 확인 후, 담당 설계사님을 통해 안내드릴 예정이에요. 감사합니다."* 고객 문구는
존댓말이 맞다. 규칙은 덱 산문과 목업 문구를 못 가른다. 이것을 숨기지 않고 적는 것이 이 항목의 절반이고,
**D5 가 `warn` 을 고집하는 실물 근거**가 여기서 나온다.

증거는 그래서 셋이 아니라 넷이다:
(a) **표본** `fixtures/style-grown/work.json` — 회귀용. 본문은 지어내지 않고 **기준선에서 실제로 걸린
    문장**을 옮긴다(`v2attempt1-rejected` 가 폐기된 덱의 제목을 옮겨 담은 것과 같은 방식).
(b) **차분** — 표본에서 `rule_overrides` 를 지우면 안 문다(켜는 자리가 `rule_overrides` 라는 D6 확인).
(c) **실운영 포착** — 위 9건. 이것이 M4 의 *"다음 라운드에서 작동한다"* 다.
(d) **오탐 기록** — 어느 위반이 목업 문구인지 재계수 문서에 적는다. 사람이 판정한다.
**lint.mjs 에 "돈 규칙 목록" 출력을 새로 만들지 않는다**(UI4).

**D8 — 사람 채점은 라운드 2 산출물에 다시 매긴다. 새 라운드를 돌리지 않는다.**
라운드 3 은 `0-근거` 까지만 갔고 새 산출물이 없다. 라운드 2 산출물은 모델이 이미 자기채점했고
(`.pccp/fc-coupon-b/score.md`) 그 문서가 스스로 *"이 카드를 채운 것은 사용자가 아니라 조건 B 산출물을
직접 만든 실행 모델이다"* 를 적었다. 같은 3항목·같은 산출물을 사용자가 다시 매기면 **모델 자기채점 ↔
사람 채점 대조쌍**이 나온다 — PRD §Risks 의 "1인 채점 자기 확증" 에 처음 붙는 재료다.
기존 `score.md` 는 덮지 않는다. 새 파일 `.pccp/fc-coupon-b/score-human.md`.

**기계는 누가 칸을 채웠는지 판별할 수 없다. 완화가 아니라 한계로 적는다.** "빈 칸이 없다" 도
"커밋이 둘이다" 도 저작자를 가리지 못한다(모델이 채웠다가 비우고 다시 커밋해도 같은 모양이 된다).
할 수 있는 것은 흔적뿐이다 — 점수 칸이 빈 카드를 **먼저 커밋**하고 채운 판을 다음 커밋으로 올린다.
증명되는 것은 *빈 판이 먼저 나갔다* 까지이고, Acceptance 도 그만큼만 주장한다.

**D9 — 삭제 2건을 지금 실행한다. PRD 가 적은 지연 사유는 성립하지 않는다.**
PRD 는 *"지금 지우면 `lint.mjs` 의 fixture 참조를 같이 손봐야 해서"* 로 미뤘다. 실측하면
`lint.mjs` 에 `score.md`·`extract.md` 참조가 **0건**이다. 실참조는 셋뿐이다 —
`plugins/pccp/commands/next.md:127`, `plugins/pccp/README.md:47`, `plugins/pccp/README.md:48`.
PRD 의 그 문장도 같이 정정한다(틀린 사유를 남겨 두면 다음에도 미룬다).

**D10 — 이 계획은 `lint.mjs` 에 검사를 하나도 더하지 않는다.**
바뀌는 코드는 `selftest()` 안의 assertion 3개뿐이고, 그것은 검사가 아니라 표본 점검이다.
`CHECKS` · `assertRulesSane` · `assertLedgerSane` · `checkCritiques` 는 그대로다.
규칙 수 5 그대로, 검사 종류 4 그대로 (UI4·UI12).

**D11 — 라운드 검증은 집합 일치가 아니라 건별이다. 앵커는 transcript 다.**
초안은 재계수 문서의 매핑표와 원장의 **라운드 집합**이 같은지만 봤다. 그러면 두 문서가 같이 틀려도
통과하고, `{1,2,3,4}` 가 `{1,2,3,1}` 과 집합으로 같아 보이는 경우도 못 잡는다. 건별로 바꾼다:

> `critiques[i].quote` → 그 문자열을 담은 `.jsonl` 이 **정확히 1개** → 그 세션의 첫 발화 시각 순위
> → `critiques[i].round` 와 같아야 한다.

파일별로 찾으므로 **세션 오귀속도 걸린다**(초안은 4파일을 이어 붙여 검사해서 어느 세션 것이든 통과했다).
두 파일에 같은 문장이 있으면 모호하므로 실패다. 순위는 원장이 아니라 **파일의 타임스탬프**에서 나오므로
순환이 끊긴다. `hits` 도 이 검증을 통과한 라운드의 개수에서 나온다.

**D12 — 재계수 문서는 사용자 발화를 전수로 싣는다. 완결성을 기계가 센다.**
"유형 1·2 만 뽑는다" 로 두면 빠뜨린 발화가 검증에 안 걸린다. 문서가 **세션별 사용자 발화 전부**를
한 행씩 싣고 유형 칸을 붙이면, 행 수를 기계가 센 발화 수와 대조할 수 있다.
**유형 판정 자체는 기계가 못 한다** — `learn.md`·`critique-ledger.md` 가 *"`type` 은 사용자가 부여,
모델이 정하지 않는다"* 로 못박았다. 그래서 완결성만 검증하고 분류의 옳음은 한계로 적는다.
문서가 원문을 축자로 실으므로 사람이 나중에 다시 판정할 수 있다.

**D13 — `--critiques` 의 `types[]` 에 `rule_ids` 는 없다. 원장을 직접 읽는다.**
실측 반환은 `{type, rounds, count, recurring, by_user}` 다. 어느 유형이 `STYLE-FIXED` 가 됐는지는
`work.json.critiques[]` 의 `rule_id` 로 직접 찾는다 — 보고서에 칸을 늘리지 않는다. 초안은 없는 칸을
읽고 없으면 "재발이 가장 많은 유형" 으로 조용히 떨어지게 써 뒀는데, 유형이 둘이면 엉뚱한 유형의
재발 수를 `hits` 와 맞춰 보고 통과한다. 그 조용한 대체를 없앤다 — 못 찾으면 실패다.

## Files to Change

| File | Action | Why |
|---|---|---|
| `.claude/_meta/2026-09-04-artifact-session-critique-recount.md` | CREATE | D3·D12 — 사용자 발화 전수·라운드 매핑·오탐 판정. `critiques[].source` 가 가리킬 저장소 안 앵커 |
| `.pccp/fc-coupon-artifacts/work.json` | CREATE | D1·D2 — 하네스 미사용 구간의 지적 **및 산출물** 원장 (`sections[]` = 기준선 3건 본문) |
| `.claude/PRPs/reports/transcript-anchor.mjs` | CREATE | **Task 0** — D11·D12 의 검증 도구. `seal`·`extract`·`all` 세 모드. **`plugins/` 안에 넣지 않는다**(UI4·D10) |
| `plugins/pccp/rules/rules.json` | UPDATE | D5·D6 — `STYLE-FIXED` 의 `hits`·`note`·`retire_when` |
| `plugins/pccp/fixtures/style-grown/work.json` | CREATE | D7(a) — 회귀 표본. 본문은 **기준선에서 실제로 걸린 문장** |
| `plugins/pccp/scripts/lint.mjs` | UPDATE | D7(a)·D10 — `selftest()` 에 `[CR10]`·`[CR10b]`·`[CR11]` 3건 |
| `plugins/pccp/commands/learn.md` | UPDATE | D4·D5 — `by`/`backfilled` 분리, `block` 승격 문턱 단서 |
| `.pccp/fc-coupon-b/score-human.md` | CREATE | D8 — 사람 채점 카드. 점수 칸은 사용자가 채운다 |
| `plugins/pccp/commands/score.md` | DELETE | UI11 — PRD 삭제 2 |
| `plugins/pccp/commands/extract.md` | DELETE | UI11 — PRD 삭제 3 |
| `plugins/pccp/commands/next.md` | UPDATE | D9 — `발행` 절의 `/pccp:extract` 참조 제거 |
| `plugins/pccp/README.md` | UPDATE | D9 — 명령 표 2행 제거, `anchors.md` 서술 정정 |
| `.claude/prds/pccp-v0.prd.md` | UPDATE | M4 → complete, M4.5 신설, 삭제 지연 사유 정정, Q7 부분 답 |

## Tasks

### Task 0: 검증 도구 `transcript-anchor.mjs` 를 먼저 만든다

Validation 이 이 도구에 걸려 있는데 초안은 **어느 태스크도 이것을 만들지 않았다.** 계약만 표로
적어 두면 구현이 표를 안 지켜도 아무도 모른다. 먼저 만들고, 계약을 코드가 갖게 한다.

- **위치**: `.claude/PRPs/reports/transcript-anchor.mjs`. **`plugins/pccp/` 안에 넣지 않는다**(UI4·D10) —
  이것은 이 마일스톤의 실측을 검증하는 도구이지 하네스의 규칙이 아니고, 배포 산출물도 아니다.
- **입력**: `--dir <transcript 폴더> --doc <재계수 문서> --work <원장 폴더> --mode <all|seal|extract>`,
  그리고 `--mode extract` 전용 `--file <기준선 HTML>`, `--mode all` 전용 `--selftest-break <이름>`.
  **`--selftest-break` 의 이름은 넷으로 고정한다** — `seal-hash` · `quote-ambiguous` ·
  `round-off` · `quote-missing`. Validation 이 이 문자열들을 그대로 넘기므로 다른 이름을 쓰면
  검사가 통과하는 척하며 아무것도 안 어긋낸다.
  **그리고 `--selftest-break` 가 무엇을 하는지를 못박는다** — 이름만 정하면
  `if (breakMode) process.exit(1)` 짜도 Validation 이 통과한다. 그러면 검사 4갈래는
  *"도구가 죽는 척할 수 있는가"* 만 재고 *"실제 어긋남을 잡는가"* 는 아무 데서도 안 재진다.
  계약은 셋이다: (i) **실제로 읽은 입력을 메모리에서 변형**한다 — `seal-hash` 는 봉인 해시 1개의
  한 글자를, `quote-ambiguous` 는 인용 1건을 두 파일에 다 있는 문자열로, `round-off` 는
  `critiques[0].round` 를 1 늘려, `quote-missing` 은 인용 1줄을 지워서. **디스크는 안 건드린다.**
  (ii) 변형 뒤 **`--mode all` 과 같은 검사 경로**를 탄다 — 우회로를 따로 만들지 않는다.
  (iii) 죽을 때 **몇 번 검사가 잡았는지**를 `caught: <1|2|3|4>` 로 찍는다(위 검사 표의 번호).
  Validation 0b 가 그 번호를 대조하므로, 엉뚱한 검사가 잡거나 검사 없이 죽으면 걸린다.
  `--dir` 은 **고정 리터럴**이다. 도구는 그 폴더에서 `^(d6705e5c|68c92edf|6684c410|e7709834)[0-9a-f-]*\.jsonl$`
  에 맞는 파일 **정확히 4개**만 읽는다. 4개가 아니면 실패 — 폴더에 무엇이 더 있어도 읽지 않는다.
- **정규화는 NFC 로 못박는다.** 양쪽(문서 인용·transcript 본문)에 **같은 함수**를 적용한다:
  `s.normalize('NFC')` → 마크다운 강조(`*`·`_`) 제거 → 둥근따옴표(`“”‘’`)를 ASCII 로 →
  연속 공백 1칸. 한쪽에만 걸면 축자 비교가 문장부호 차이로 헛돈다. 형(form)을 안 정하면
  자모 분리(NFD)로 저장된 한글이 조합형(NFC)과 안 맞아 **거짓 실패**가 난다.
- **`--mode seal`** — 읽은 파일 4개와 기준선 HTML 3개의 `sha256` 을 **한 줄에 하나씩, 총 7줄**
  (`<sha256>  <저장소 상대 경로 또는 세션 id>`) 찍는다. 줄 형식을 고정하는 이유는 Validation 1a 가
  이 출력을 그대로 문서에서 `grep -F` 하기 때문이다 — 형식이 흔들리면 검사가 헛돈다.
  Task 1 이 이 값을
  재계수 문서 §입력 봉인에 옮겨 적고, `--mode all` 이 그 값을 다시 계산해 대조한다.
  **이것은 암호학적 보증이 아니라 시점 고정이다** — v0 은 1인 로컬 전제라(PRD) 서명 체계를 만들지
  않는다. 막는 것은 "재계수한 뒤 원본이 바뀌었는데 아무도 모르는 것" 하나다.
- **`--mode extract --file <경로>`** — 기준선 HTML 1개를 받아 가시 텍스트를 stdout 으로 낸다.
  **`--file` 은 화이트리스트다** — `.claude/baselines/2026-09-03-fc-coupon/` 아래의
  `1-completion-thanks-coupon-design.html` · `2-coupon-campaign-design.html` ·
  `3-coupon-operating-modes.html` 셋만 받는다. 경로를 정규화한 뒤 그 셋과 대조하고, 아니면 실패다.
  `sections[].title` 이 그대로 경로에 붙기 때문에 `../` 가 섞이면 저장소 밖 파일을 읽게 된다.
  순서는 고정이다:
  `<script>` 제거 → `<style>` 제거 → `<!-- -->` 제거 → 태그 제거 → `&entity;` 를 공백으로 →
  연속 공백 1칸 → trim. Task 2 가 `sections[].body` 를 이것으로 만들고, Validation 이 같은 모드를
  다시 돌려 **글자까지 같은지** 대조한다. 추출이 재현되지 않으면 실패다.
- **`--mode all`** — 아래 넷을 순서대로 보고 하나라도 어기면 `exit 1`. 통과하면 확인한 수를 찍고,
  마지막 줄에 **`사용자 발화 합계: <n>`** 을 찍는다. Validation 이 그 `<n>` 을 32와 대조하기 때문에
  형식이 흔들리면 검사가 헛돈다 — 검사 4의 *일치*만으로는 정의가 틀려 양쪽이 같이 적게 센 경우가
  안 걸린다.

| # | 검사 | 무엇을 막나 |
|---|---|---|
| 1 | §입력 봉인의 sha256 7개가 지금 파일과 같다 | 재계수 뒤 원본이 바뀐 것 |
| 2 | 문서의 `> ` 인용 하나하나가 `.jsonl` **정확히 한 파일**에만 있다 | 세션 오귀속 |
| 3 | 그 파일의 **첫 발화 시각 순위**가 원장의 `critiques[].round` 와 같다 (건별) | 매핑 순환 |
| 4 | 문서의 인용 수 == 기계가 센 **세션별 사용자 발화 수의 합** | 누락 |

- **사용자 발화의 정의를 코드가 갖는다**: `type === "user"` 이고, `message.content` 가 문자열이거나
  `type: "text"` 조각을 가진 배열이며, 본문이 `<command-`·`<local-command`·`<system-reminder`·
  `<task-notification` 으로 시작하지 않는 것. 산문에 두면 문서와 검증이 갈린다.
- **Validate**: `--mode all` 이 정상 입력에서 `exit 0` 이고, 다음 넷을 각각 일부러 어긋내면
  `exit 1` 이다 — (a) 봉인 해시 1개 변조 (b) 인용 1건을 두 파일에 존재하는 문자열로 교체
  (c) `critiques[0].round` 를 1 늘림 (d) 인용 1줄 삭제. 네 실패를 구현 보고서에 옮겨 적는다.
  **정상 통과만 확인한 것은 검증이 아니다** — 어긋냈을 때 죽는지를 봐야 도구가 도구다.
  **그리고 "사용자 발화" 의 정의 자체를 표본으로 잰다** — 위 넷은 정의가 틀려도 다 통과한다.
  `--mode selftest` 가 인라인 표본 6줄(진짜 발화 2 · `tool_result` 1 · `<command-` 1 ·
  `<system-reminder` 1 · `<task-notification` 1)에 정의를 적용해 **정확히 2** 를 내야 한다.
  같은 모드가 **정규화도 직접 잰다** — 자모 분리(NFD)로 쓴 한글 한 줄과 조합형(NFC)으로 쓴 같은
  문장이 매칭돼야 한다. 지금은 매칭 검사가 통과하는 것으로 정규화를 **간접** 확인할 뿐이라,
  정규화를 통째로 빼도 원본 두 쪽이 이미 같은 형이면 안 걸린다.
  `--mode extract` 도 화이트리스트 밖 경로(`../../etc/passwd` 같은 것)에서 `exit 1` 이어야 한다.

### Task 1: transcript 4건에서 사용자 발화를 전수로 다시 센다

- **Action**: `~/.claude/projects/C--Users-madsc--projects-insuniverse-temp--worktrees-fc-coupon-research/`
  아래 `d6705e5c-…`·`68c92edf-…`·`6684c410-…`·`e7709834-…` 네 `.jsonl` 을 읽는다.
  `type: "user"` 이면서 도구 결과·시스템 메시지·`<task-notification>` 이 아닌 발화만 추린다.
  **먼저 봉인을 찍는다** — 읽기 전에 다음을 돌리고 출력을 통째로 문서 §입력 봉인에 옮긴다:

  ```bash
  node .claude/PRPs/reports/transcript-anchor.mjs --mode seal \
    --dir "$HOME/.claude/projects/C--Users-madsc--projects-insuniverse-temp--worktrees-fc-coupon-research"
  ```

  이 한 줄이 없으면 §입력 봉인이 채워지지 않고, 그러면 `--mode all` 이 대조할 상대가 없다.
  **값을 손으로 만들지 않는다** — 명령이 찍은 것을 옮기는 것이지 계산하는 것이 아니다
  (`/pccp:next` 의 `artifact_hash` 와 같은 규율이다).

  그 다음 `.claude/_meta/2026-09-04-artifact-session-critique-recount.md` 에 다음 네 절을 쓴다:
  0. `## 입력 봉인` — `transcript-anchor.mjs --mode seal` 이 찍은 sha256 7개(transcript 4 · 기준선 3)와
     찍은 시각. 이후 Validation 이 같은 값을 다시 계산해 대조한다. 재계수 뒤 원본이 바뀌면 걸린다.
  1. `## 세션별 라운드 매핑` — 세션 · 첫 발화 시각 · 마지막 · 사용자 발화 수 · **라운드(=첫 발화 시각
     오름차순 순위)**. 세션 2·3 이 시간상 겹친다는 사실과 그 뜻(순차가 아니다)을 같이 적는다(D2).
  2. `## 사용자 발화 전수` — 세션마다 **모든** 사용자 발화를 한 행씩. 원문은 `> ` 블록인용으로
     **축자로** 싣는다. 유형 칸을 붙이되 유형명은 §E2 의 7유형 중 하나 또는 `해당없음` 이다(D12).
  3. `## 재계수 결과` — 유형별 합계와, §E2 기재값과의 대조. **§E2 는 사용자 발화를 25건으로 적었고
     기계 계수는 32건이다 — 이미 갈렸다.** 유형 1·2 도 4·4 를 가정하지 말고 센 값을 적는다.
     같으면 `재계수해서 같았다`, 다르면 `E2 와 다르다` 와 사유를 한 줄로.
     **그리고 두 값을 여기서 못박는다** — `문체 유형명: <문자열>` 한 줄과 `금칙 종결: <목록>` 한 줄.
     앞은 Task 3 이 `hits` 를 어느 유형에서 셀지 정하는 값이고(초안은 "문체 유형" 이라고만 적어
     구현이 고를 수 있었다), 뒤는 Task 2 의 `rule_params.phrases` 가 될 목록이다. 목록의 각 종결은
     §사용자 발화 전수의 어느 인용에서 나왔는지 근거를 옆에 적는다 — 근거 없는 종결은 넣지 않는다.
  4. `## 오탐 판정` — D7(d). `STYLE-FIXED` 가 기준선에서 잡은 위반 중 **덱 자신의 산문**과
     **목업된 고객 화면 문구**를 갈라 적는다. 사람이 판정한다.
- **Mirror**: `.claude/_meta/2026-09-03-baseline-gap-analysis.md` §E2 의 표 형태(유형·횟수·원문 그대로),
  §E6 이 교정 기록을 따로 절로 둔 관례.
- **Validate**: 네 절이 다 있고, `## 사용자 발화 전수` 의 블록인용 수가 **기계가 센 세션별 발화 수의
  합과 같으며**, 인용 전부가 실제 `.jsonl` 에서 **정확히 한 파일**에 있고, 그 파일의 순위가 문서가
  적은 라운드와 같다(D11·D12). `## 재계수 결과` 에 `재계수해서 같았다` 또는 `E2 와 다르다` 가 있다.

> transcript 는 저장소 밖이다. `critiques[].source` 에 그 경로를 적지 않는다 —
> `work.json` 은 커밋되고 다른 기계에서 읽힌다. 저장소 안 앵커가 재계수 문서인 이유가 이것이다.

### Task 2: `.pccp/fc-coupon-artifacts/` 원장을 만든다 — 지적과 산출물을 같이

- **Action**: `start.md` §2 의 키 구성으로 `work.json` 을 만든다.
  `kind: "기획서"`, `title: "fc-coupon 아티팩트 3건 (하네스 미사용 구간)"`,
  `stage: "3-한장"`, `round: 5`, `grounds: []`, `open_issues: []`, `approvals: []`.
  - **`sections[]`** — 기준선 3건(`.claude/baselines/2026-09-03-fc-coupon/*.html`)의 가시 텍스트.
    **손으로 지우지 않는다** — `transcript-anchor.mjs --mode extract` 의 출력을 그대로 넣는다.
    Validation 이 같은 모드를 다시 돌려 글자까지 대조하므로, 추출이 재현되지 않으면 실패한다.
    절 셋의 `id`·`title` 은 **이 값으로 고정한다**(Validation 2b 가 `title` 로 원본 파일을 찾는다):
    `s1`/`1-completion-thanks-coupon-design` · `s2`/`2-coupon-campaign-design` ·
    `s3`/`3-coupon-operating-modes`. 확장자는 붙이지 않는다.
    나머지 칸은 `why`(그 산출물이 왜 있는지 10자 이상)·`depends_on: []`·`grounds_ref: []`·`body`.
    `why` 를 비우면 `ORDER-WITHOUT-REASON`(block)에 막힌다 — 정상 동작이다.
  - **`rule_params.STYLE-FIXED.phrases`** — 재계수 문서 §재계수 결과의 `금칙 종결` 목록을 **그대로**
    옮긴다. 여기서 새로 만들지 않는다 — 근거는 그 문서가 갖고, 각 종결이 어느 사용자 발화에서
    나왔는지가 거기 적혀 있다. `rule_overrides: { "STYLE-FIXED": "warn" }`.
  - **`critiques[]`** — Task 1 이 유형을 붙인 발화. 항목마다 `round` = 그 세션의 순위(D2),
    `stage` = 가장 이르게 잡을 수 있었던 단계, `by: "사용자"`, `backfilled: true`(D4),
    `source: ".claude/_meta/2026-09-04-artifact-session-critique-recount.md"`, `at: "2026-09-02"`,
    `disposition: "열림"`, `rule_id: null`. `type` 은 재계수 문서의 유형명을 그대로 옮긴다 —
    **모델이 새로 짓지 않는다**(`critique-ledger.md`). `quote` 는 축자, 경로를 담지 않는다.
    **`source` 는 경로이고 해시가 아니다 — 그것으로 충분하다.** 재계수 문서는 *한 번 믿고 넘어가는*
    입력이 아니라 **Validation 이 돌 때마다 transcript 원본에 대고 다시 검증되는** 문서다:
    `--mode all` 의 검사 2·3·4 가 문서의 인용 전수를 `.jsonl` 에서 다시 찾고 라운드를 건별로
    대조하고 인용 수를 기계 계수와 맞춘다(D11·D12). 그래서 문서를 나중에 고쳐 인용·라운드·건수가
    어긋나면 다음 Validation 에서 걸린다. 걸리지 않는 편집은 그 세 검사가 재는 값을 바꾸지 않는
    편집이고, `source_sha256` 칸을 늘려 막을 것은 그것뿐이다 — **칸을 늘리지 않는다**(UI4).
    transcript 와 기준선 쪽은 §입력 봉인이 이미 sha256 으로 고정한다
    (L2-R8 invariant/MEDIUM 흡수).
  - 최상위 `note` 에 D1·D2 를 적는다: 하네스를 쓰지 않고 만들어진 과제이고, 라운드는 세션의 첫 발화
    시각 순위이며, **세션 2·3 은 시간이 겹쳐 순차가 아니다**.
- **Mirror**: `.pccp/fc-coupon-b/work.json` 의 키 구성과 `critiques[]` 항목 형태,
  `plugins/pccp/commands/next.md` 6절의 항목 예시.
- **Validate**: `--critiques` 가 `표시 0건` · `사용자 N(N≥1)` 이고, 유형 하나 이상이 **2개 이상의 서로
  다른 라운드**에 걸려 재발로 잡힌다. `lint --work` 가 exit 2 가 아니다(`assertLedgerSane` 통과).
  `note` 에 `하네스`·`순위`·`겹` 세 낱말이 있다. 그리고 **건별 라운드 검증**(D11)이 전부 통과한다.

### Task 3: `/pccp:learn` 을 `.pccp/fc-coupon-artifacts` 원장에 대고 돌려 `STYLE-FIXED` 를 갱신한다

**대상 원장은 `.pccp/fc-coupon-artifacts` 다** — Task 2 가 만든 것이고, `.pccp/fc-coupon-b` 가
아니다. 초안은 *"원장에 대고"* 라고만 적어 어느 원장인지를 Validation 이 넘기는 `$W` 로만 알 수
있었다. 명령을 실행하는 사람이 계획을 읽고 알아야 하는 값이므로 여기 적는다
(L2-R7 architect/MEDIUM 흡수).

- **Action**:
  1. 재계수 문서 §재계수 결과의 `문체 유형명` 을 읽는다. **그 이름 하나만 쓴다** — 구현이 유형을
     고르지 않는다. 그 다음 `--critiques --json --work .pccp/fc-coupon-artifacts` 에서
     **그 이름의** `rounds.length` 를 읽는다.
     **손으로 세지 않는다.** 그 유형이 출력에 없으면 멈춘다(Task 2 가 `type` 을 다르게 적은 것이다).
  2. 그 값과 `rules.json` 의 `hits: 1` 이 다르므로 **사용자에게 어느 쪽이 맞는지 묻고** 승인을 받는다.
     **승인을 못 받으면 여기서 멈춘다** — `hits` 가 `1` 로 남고, Validation 3 의
     `hits == 그 유형의 서로 다른 round 개수` 가 실패해 게이트가 정지한다. 즉 거부는 fail-closed 로
     이미 걸려 있다. Validation 이 *"사람이 예라고 했는가"* 를 직접 잴 방법은 없고(v0 은 1인 로컬),
     잴 필요도 없다 — 거부의 결과가 통과 불가이기 때문이다. 거부는 "원장이 틀렸다" 는 뜻이므로
     복구 경로는 Task 2 로 돌아가는 것이고, `rules.json` 을 억지로 맞추는 것이 아니다
     (L2-R8 invariant/MEDIUM 흡수).
  3. 승인되면 `hits` 를 원장 값으로 고치고, `note` 에 (i) 재발 원장의 위치 (ii) D5 의 승격 조건을
     **문자로** 적는다 — *"3대 차단 축 밖이므로 재발이 몇 번이든 warn. 문체 위반이 통과해 산출물이
     반려된 사건 1건이 원장에 들어오면 그때 block 승격을 다시 본다"*. `retire_when` 에는 은퇴 조건을
     문자로 적는다 — *"3과제 연속 한 번도 안 물면 폐기를 검토한다"*.
     `born_from`·`level`·`check` 는 **손대지 않는다**(D6).
  4. 문체 유형 항목들의 `disposition` 을 `규칙됨`, `rule_id` 를 `"STYLE-FIXED"` 로 되돌려 적는다.
     **둘을 같이 쓴다** — `규칙됨` 만 쓰면 `rule-id-missing` 표시에 걸린다.
     유형 1(실물 결속)은 `열림` 으로 둔다 — M5 담당이고 기계 판정 가능한 형태가 v0 에 없다.
  5. `plugins/pccp/commands/learn.md` 두 줄을 고친다 — **`:45`(§1 사건을 확정한다)**의
     `by: 자기관측` 지시(D4)와 **`:78`(§3 규칙 후보를 보여 준다)**의 `block` 승격 조건(D5).
     절 번호를 여기 적는 이유는 초안이 앞의 것을 §4 라고 잘못 적어 구현이 엉뚱한 절을 열게 했기 때문이다.
- **Mirror**: `learn.md` 3·4절 절차 그대로. 규칙 후보를 보여 주고 승인 뒤에만 쓴다.
- **Validate**: `--critiques` 가 `표시 0건`·`규칙됨 N(N≥1)`. `rules.json` 규칙 수 5 그대로이고
  `STYLE-FIXED` 의 `level`(`"off"`)·`born_from`·`check` 가 안 움직였다.
  `hits` 는 **`critiques[]` 에서 `rule_id === "STYLE-FIXED"` 인 항목의 서로 다른 `round` 개수**와 같다
  (`types[].rule_ids` 를 읽지 않는다 — D13). `note` 에 `warn`·`반려` 가, `retire_when` 에 `3과제` 가 있다.
  `learn.md` 에 `backfilled` 와 `필요조건` 이 둘 다 문자로 있다.

### Task 4: 회귀 표본과 자체 점검

- **Action**: `plugins/pccp/fixtures/style-grown/work.json` — `kind: "기획서"`, `stage: "3-한장"`,
  `round: 1`, `rule_params`·`rule_overrides` 는 Task 2 와 같은 값. `sections` 2개:
  `s1.body` 는 **기준선에서 실제로 걸린 문장**을 옮긴 것(지어내지 않는다 —
  `fixtures/v2attempt1-rejected` 가 폐기된 덱의 제목을 옮겨 담은 것과 같은 방식이고, 출처를
  `title` 에 적는다), `s2.body` 는 같은 기준선의 평서체 문장.
  `lint.mjs` `selftest()` 에 assertion 3건:
  - `[CR10]` — `3-한장` 에서 `STYLE-FIXED` 결과 1건, `violations` 는 `sections[0].body` 만
    가리킨다(오탐 없음을 같은 assertion 에서 본다).
  - `[CR10b]` — `rule_overrides` 를 지우면 결과 **0건**(기본값 `off` 유지 — D6 의 근거).
  - `[CR11]` — `2-구성` 에서는 `STYLE-FIXED` 가 안 돈다(규칙이 자기 단계부터 돈다는 계약).
- **Mirror**: `fixtures/ground-promotion*/work.json`(코드 없이 `work.json` 한 파일),
  `selftest()` 의 `A(cond, '[CRn] …')` 태그 관례.
- **Validate**: `--selftest` 가 `자체 점검 통과 (97건)` 을 찍고 세 태그가 출력에 있다. 기존 94건 무손실.

### Task 5: 사람 dogfood 채점 카드 1건

- **Action**: `templates/score-card.md` 를 그대로 채워 `.pccp/fc-coupon-b/score-human.md` 를 만든다.
  대상은 **라운드 2 산출물**(`draft.md` + `work.json.sections` 9절) — 모델이 자기채점한 그 산출물이다(D8).
  모델이 채우는 것: 대상·라운드 표기, 인용률 구간표, `condition_a_status`, 그리고
  **모델 자기채점(`score.md`) 의 3항목 점수를 대조 칸에 옮긴 것**.
  **점수 3칸과 근거 문장 3줄은 비워 두고 사용자에게 낸다.** 모델이 미리 채우면 그것이 앵커가 되어
  이 카드가 대조쌍 구실을 못 한다(PRD §Risks 의 "2중 판단이 독립이 아니다" 와 같은 실패다).
  **빈 판을 먼저 커밋한다**(D8) — 채운 판은 그 다음 커밋이다.
- **Mirror**: `templates/score-card.md` 의 세 절(점수 · 채점자 편향 확인 · 조건 유효성),
  `.pccp/fc-coupon-b/score.md` 의 인용률 표 형태.
- **Validate**: 점수 3개와 근거 문장 3줄이 채워져 있고, 카드에 **모델 점수와 사람 점수가 나란히**
  있으며, 두 값이 갈린 항목마다 한 줄 사유가 있다. §채점자 편향 확인의 "채점자가 산출물을 만든
  사람과 같은가" 가 `아니다` 다. 그리고 `git log --follow -- .pccp/fc-coupon-b/score-human.md` 가
  **커밋 2개 이상**을 내고, 첫 커밋 판본의 점수 칸이 비어 있다(D8 의 흔적).

> 이 태스크는 **사용자 없이 완료할 수 없다.** 모델이 점수를 채우면 M4 가 메우려는 구멍이 그대로 남는다.
> **검사는 이것을 증명하지 못한다** — "빈 칸이 없다" 도 "커밋이 둘이다" 도 저작자를 가리지 못한다.
> 증명되는 것은 *빈 판이 먼저 나갔다* 까지이고, Acceptance 는 그 이상을 주장하지 않는다(D8).

### Task 6: 삭제 2건과 참조 수리

- **Action**: `git rm plugins/pccp/commands/score.md plugins/pccp/commands/extract.md`.
  참조 3곳을 고친다 —
  `plugins/pccp/commands/next.md:127` (`**\`발행\` 에서** — \`/pccp:extract\` 로 넘긴다.`) 를 v0 산출 형태가 markdown
  하나뿐이라는 사실에 맞게 고쳐 쓴다(형태 뽑기 명령은 없어졌고 M7 이 규격 문서로 덮는다).
  `README.md:47·48` 명령 표 2행 삭제. `README.md` 의 `anchors.md` 서술 2곳은 Q2 가 채점 항목을
  3개로 확정했으므로 `templates/score-card.md` 를 가리키게 고친다.
- **Mirror**: PRD §"같은 개정에서 지운 것 3건" 표의 "지우면 무엇을 잃는가" 칸 — 삭제마다 잃는 것을
  적는 관례를 커밋 메시지에 그대로 따른다.
- **Validate**: `grep -rn "/pccp:score\|/pccp:extract" plugins/` 가 0건.
  `plugins/pccp/commands/` 에 `.md` 가 6개다(`ground` `hermes` `learn` `lint` `next` `start`).
  `lint.mjs --selftest` 가 계속 통과한다(삭제가 표본을 안 건드렸다는 증거).

### Task 7: PRD 를 실제 상태에 맞춘다

- **Action**:
  - §Delivery Milestones 의 M4 `Status` 를 `complete` 로, `Plan` 을 이 계획의 경로 + 해시로.
  - **M4 `Outcome` 에서 기준선 2중 판정 문장을 잘라 M4.5 로 옮긴다.** 지금 그 행은
    *"그리고 기준선 3건과의 2중 판정이 1건 이상 기록된다"* 를 담고 있는데 이 계획은 그것을
    하지 않는다(UI1). 문장을 남긴 채 `complete` 로 바꾸면 **자기 Outcome 을 안 지킨 마일스톤이
    완료로 적힌다.** 옮기지 않을 거면 M4 를 `complete` 로 바꾸지 않는다 — 둘 중 하나다.
  - **M4.5 행 신설** — `기준선 초과 판정`, Outcome 은 *"과제 2 산출물 1건에 대해 사람·Codex 2중 판정
    기록 1건이 남는다"*, Status `pending`. §M5·M6·M7 근거표와 같은 형식으로 담당 축·종료 조건을 적고,
    **분리 사유와 그 출처를 같이 적는다** — *"과제 2 미정으로 M4 에서 분리 (2026-09-04 사용자 확정)"*.
    UI1 은 이 계획 밖에서는 확인되지 않는 대화 발화다. PRD 에 남겨야 다음 사람이 "왜 잘랐나" 를
    저장소 안에서 찾을 수 있고, 그 시점부터 Task 7 의 PRD 수정이 근거를 갖는다.
  - §Delivery Milestones 아래 인용문의 *"지금 지우면 `lint.mjs` 의 fixture 참조를 같이 손봐야 해서"* 를
    정정한다 — 실측 0건이었고 실참조는 3곳이었다(D9).
  - §Scope 표에서 M4 가 덮은 세 행(`dogfood 채점 카드`·항목 5 `재발 결함에서만 규칙`)의 완료 조건에
    실측 위치를 적고, `기준선 초과 판정` 행은 M4.5 로 넘긴다고 표기한다.
  - Q7 에 부분 답을 더한다 — 하네스를 쓰지 않은 구간의 지적 원장(`.pccp/fc-coupon-artifacts`)이
    처음 생겼다. **대조군이 완성된 것은 아니다**: 같은 과제를 하네스로 다시 돌린 판본이 없다.
  - 말미 `Status:` 줄을 갱신한다.
- **Mirror**: PRD 말미의 개정 로그 형식(`*개정 YYYY-MM-DD — 근거: …*`).
- **Validate**: M4 행이 `complete` 이고 계획 해시가 `lint.mjs --hash-plan` 값과 같다.
  M4.5 행이 있다. `pending` 마일스톤이 M4.5·M5·M6·M7 넷이다.

## Validation

`transcript-anchor.mjs` 는 **이 계획의 검증 도구**이지 `lint.mjs` 의 일부가 아니다. 저장소에
`scripts/` 를 늘리지 않으려면 Validation 블록 안에서 한 번 만들어 쓰고 지워도 되고, 구현 보고서
옆에 `.claude/PRPs/reports/` 아래 두어도 된다. **`plugins/pccp/` 안에는 넣지 않는다**(UI4·D10).

```bash
set -e
cd "C:/Users/madsc/_private/pccp"
L=plugins/pccp/scripts/lint.mjs
W=.pccp/fc-coupon-artifacts
MCCP_ANCHOR_OUT=$(mktemp)          # --mode all 의 출력을 두 번 보기 위한 자리
trap 'rm -f "$MCCP_ANCHOR_OUT"' EXIT
RECOUNT=.claude/_meta/2026-09-04-artifact-session-critique-recount.md
TR="$HOME/.claude/projects/C--Users-madsc--projects-insuniverse-temp--worktrees-fc-coupon-research"
ANCHOR=.claude/PRPs/reports/transcript-anchor.mjs

# 0) 착수 전 기준선. 어떤 편집보다 먼저 돌리고 출력을 구현 보고서에 그대로 옮긴다.
node $L --selftest | tail -1 | grep -q "자체 점검 통과 (94건)"
node $L --work .pccp/fc-coupon-b --critiques | grep -q "사용자 0"
node -e "const r=require('./plugins/pccp/rules/rules.json');
  const s=r.rules.find(x=>x.id==='STYLE-FIXED');
  if(s.level!=='off'||s.check.phrases.length!==0||s.hits!==1){console.error('기준선 불일치');process.exit(1)}
  if(r.rules.length!==5){console.error('규칙 수 5가 아니다');process.exit(1)}"
# D13 의 전제 — types[] 의 칸이 실제로 다섯이고 rule_ids 가 없다. 늘어나면 D13 을 다시 본다.
node $L --work .pccp/fc-coupon-b --critiques --json | node -e "
  const j=JSON.parse(require('fs').readFileSync(0,'utf8'));
  const k=Object.keys(j.types[0]||{}).sort().join(',');
  if(k!=='by_user,count,recurring,rounds,type'){console.error('types[] 칸이 바뀌었다: '+k+' — D13 재검토');process.exit(1)}"
test "$(grep -c 'score\.md\|extract\.md' plugins/pccp/scripts/lint.mjs || true)" = "0"

# 0a) 전제 — transcript 4건이 그 자리에 있다. 없으면 **무엇이 없는지 말하고** 멈춘다.
#     `$TR` 은 이 기계의 고정 경로다(v0 은 1인 로컬 전제 — PRD). 다른 기계에서 돌리려면
#     그 기계의 transcript 를 같은 이름으로 두거나, 이 마일스톤을 재현하지 않는다.
for s in d6705e5c 68c92edf 6684c410 e7709834; do
  ls "$TR"/$s*.jsonl >/dev/null 2>&1 || { echo "transcript 없음: $TR/$s*.jsonl — 이 계획은 이 기계의 세션 기록을 전제한다"; exit 1; }
done

# 0b) Task 0 — 도구가 존재하고, 어긋난 입력에서 실제로 죽는가.
#     정상 통과만 확인한 것은 검증이 아니다. 네 갈래를 각각 어긋내고 exit 1 을 본다.
test -f "$ANCHOR"
node "$ANCHOR" --dir "$TR" --doc "$RECOUNT" --work "$W" --mode all      # 정상 = exit 0
#     그리고 **죽는 것만으로는 부족하다** — `exit 1` 만 보면 `if(breakMode) exit(1)` 구현이
#     통과한다. 어긋냄마다 **몇 번 검사가 잡았는지**(`caught: <n>`)를 대조해, 실제 검사 경로가
#     탔다는 것까지 본다 (L2-R7 test/HIGH×3 흡수).
BREAK_N=0
for BREAK in seal-hash quote-ambiguous round-off quote-missing; do
  BREAK_N=$((BREAK_N + 1))
  BREAK_OUT=$(node "$ANCHOR" --dir "$TR" --doc "$RECOUNT" --work "$W" --mode all --selftest-break "$BREAK" 2>&1) \
    && { echo "도구가 $BREAK 를 안 잡는다 (exit 0)"; exit 1; }
  echo "$BREAK_OUT" | grep -q "caught: $BREAK_N" \
    || { echo "$BREAK 는 죽었지만 검사 $BREAK_N 이 잡은 것이 아니다 — 출력: $BREAK_OUT"; exit 1; }
done
# 위 넷은 "사용자 발화" 의 정의가 틀려도 전부 통과한다. 정의 자체를 표본으로 잰다.
node "$ANCHOR" --mode selftest | grep -q "발화 정의 표본: 2/6"
node "$ANCHOR" --mode selftest | grep -q "정규화 NFD↔NFC: 일치"
# 화이트리스트 밖 경로는 읽지 않는다
! node "$ANCHOR" --mode extract --file "../../etc/passwd" >/dev/null 2>&1 \
  || { echo "extract 가 화이트리스트 밖 경로를 읽는다"; exit 1; }

# 1) Task 1 — 재계수 문서. 존재가 아니라 내용을 본다 (L2-R1 test/HIGH 흡수).
test -f "$RECOUNT"
for s in d6705e5c 68c92edf 6684c410 e7709834; do grep -q "$s" "$RECOUNT"; done
for h in "^## 입력 봉인" "^## 세션별 라운드 매핑" "^## 사용자 발화 전수" "^## 재계수 결과" "^## 오탐 판정"; do
  grep -q "$h" "$RECOUNT"
done
grep -qE "재계수해서 같았다|E2 와 다르다" "$RECOUNT"
grep -q "^문체 유형명: \|문체 유형명: " "$RECOUNT"
grep -q "금칙 종결: " "$RECOUNT"

# 1a) 봉인이 **실제로 찍혀서 옮겨졌는가.** `--mode all` 도 같은 대조를 하지만, 그것은
#     "문서의 값과 지금 값이 같은가" 만 본다 — 문서에 값이 **아예 없으면** 무엇을 대조하는지가
#     구현에 달린다. 여기서 seal 을 다시 돌려 그 7줄이 문서에 **글자 그대로** 있는지 본다.
#     Task 1 이 seal 을 안 돌렸다는 사실이 여기서 걸린다 (L2-R6 invariant/CRITICAL 흡수).
node "$ANCHOR" --mode seal --dir "$TR" | while read -r LINE; do
  [ -z "$LINE" ] && continue
  grep -qF "$LINE" "$RECOUNT" || { echo "§입력 봉인에 없는 seal 줄: $LINE"; exit 1; }
done
test "$(node "$ANCHOR" --mode seal --dir "$TR" | grep -c 'sha256')" = "7"

# 1b) 외부 앵커. transcript 가 유일한 독립 원본이므로 여기서 다 건다 (D11·D12).
#     - §입력 봉인의 sha256 7개가 지금 파일과 같은가 → 재계수 뒤 원본 변경 차단
#     - 인용이 정확히 한 파일에만 있는가             → 세션 오귀속 차단
#     - 그 파일의 순위가 원장의 round 와 같은가       → 순환 차단 (건별, 집합 아님)
#     - 문서의 인용 수 == 기계가 센 사용자 발화 수    → 누락 차단
#     그리고 **기계 계수의 값 자체를 못박는다.** 검사 4는 `문서 인용 수 == 기계 계수` 라는
#     *일치*만 보므로, 도구의 "사용자 발화" 정의가 틀려 둘이 **같이** 적게 세면 통과한다.
#     2026-09-04 실측은 32건이다(§무엇이 비어 있나). 값이 달라지면 정의가 바뀐 것이고, 그때는
#     통과시킬 것이 아니라 재계수 문서와 계획의 32를 같이 고쳐야 한다 (L2-R9 test/HIGH 흡수).
#     `--mode selftest` 의 6줄 표본은 정의를 재고, 이 줄은 그 정의가 **실제 4파일에 적용됐을 때의
#     값**을 잰다 — 둘은 다른 것을 막는다. 그래서 `--mode all` 은 그 합계를
#     `사용자 발화 합계: <n>` 으로 찍는다(Task 0 계약).
node "$ANCHOR" --dir "$TR" --doc "$RECOUNT" --work "$W" --mode all | tee "$MCCP_ANCHOR_OUT"
grep -q "사용자 발화 합계: 32" "$MCCP_ANCHOR_OUT" \
  || { echo "기계 계수가 32가 아니다 — 정의가 바뀌었거나 transcript 가 달라졌다. 계획의 32와 재계수 문서를 같이 다시 본다"; exit 1; }

# 2) Task 2 — 새 원장. 표시 0건 · 사용자 지적 · 재발 · note · 산출물 절
node $L --work $W --critiques | grep -q "표시 0건"
node $L --work $W > /dev/null            # assertLedgerSane 경로를 실제로 밟는다
node -e "
  const fs=require('fs'), {execFileSync}=require('child_process');
  const j=JSON.parse(execFileSync('node',[process.argv[1],'--work',process.argv[2],'--critiques','--json'],{encoding:'utf8'}));
  if(j.by_user<1){console.error('사용자 지적이 0건이다');process.exit(1)}
  const recur=j.types.filter(t=>t.rounds.length>=2);
  if(recur.length<1){console.error('재발로 잡힌 유형이 없다');process.exit(1)}
  console.log('재발 유형: '+recur.map(t=>t.type+' x'+t.rounds.length).join(' / '));
  const w=JSON.parse(fs.readFileSync(process.argv[2]+'/work.json','utf8'));
  const note=String(w.note||'');
  for(const k of ['하네스','순위','겹']){
    if(!note.includes(k)){console.error('note 에 \"'+k+'\" 가 없다 — D1·D2 미기록');process.exit(1)}}
  if(!Array.isArray(w.sections)||w.sections.length!==3){console.error('기준선 3건이 sections 에 없다');process.exit(1)}
" "$L" "$W"
# 2b) 추출 재현 — sections[].body 가 --mode extract 의 출력과 **글자까지** 같은가.
#     길이 하한만 보면 잘린 추출도, 손으로 고친 본문도 통과한다 (L2-R3 security/test MEDIUM 흡수).
node -e "
  const fs=require('fs'), {execFileSync}=require('child_process');
  const w=JSON.parse(fs.readFileSync(process.argv[2]+'/work.json','utf8'));
  // title 을 그대로 경로에 붙이지 않는다 — 화이트리스트와 대조한 뒤에만 쓴다.
  const OK=new Set(['1-completion-thanks-coupon-design','2-coupon-campaign-design','3-coupon-operating-modes']);
  const ids=w.sections.map(s=>s.id).join(',');
  if(ids!=='s1,s2,s3'){console.error('절 id 가 s1,s2,s3 이 아니다: '+ids);process.exit(1)}
  for(const s of w.sections){
    if(/[\\\/]|\.\./.test(s.title)){console.error('절 title 에 경로 구분자나 .. 가 있다: '+s.title);process.exit(1)}
    if(!OK.has(s.title)){console.error('절 title 이 화이트리스트 밖이다: '+s.title);process.exit(1)}
    const src='.claude/baselines/2026-09-03-fc-coupon/'+s.title+'.html';
    if(!fs.existsSync(src)){console.error('기준선 파일이 없다: '+src);process.exit(1)}
    const got=execFileSync('node',[process.argv[1],'--mode','extract','--file',src],{encoding:'utf8'}).replace(/\n$/,'');
    if(got!==s.body){console.error('추출이 재현되지 않는다: '+s.title+' (문서 '+s.body.length+'자 vs 재추출 '+got.length+'자)');process.exit(1)}
  }
  console.log('추출 재현 확인 '+w.sections.length+'건');
" "$ANCHOR" "$W"
# 2c) 금칙 목록이 재계수 문서에서 왔는가. 구현이 여기서 새로 만들지 않는다.
#     **양방향 집합 일치**를 본다. 초안은 `extra`(문서에 없는 금칙)만 봐서 **누락**이 안 걸렸다 —
#     문서가 3종을 적고 work.json 이 2종만 담아도 통과했다. 그러면 "그대로 옮긴다" 는 계약이
#     검증되지 않고, Validation 4b 의 분포 판별(s2·s3 각 1건 이상)도 남은 금칙이 우연히 두 절을
#     다 물면 통과한다 — 목록이 불완전한 채로 규칙이 "작동한다" 고 기록된다
#     (L2-R8 test/HIGH×2 흡수. 둘은 같은 구멍의 원인과 결과다).
node -e "
  const fs=require('fs');
  const doc=fs.readFileSync(process.argv[1],'utf8');
  const line=doc.split(/\r?\n/).find(l=>l.includes('금칙 종결: '));
  if(!line){console.error('재계수 문서에 금칙 종결 목록이 없다');process.exit(1)}
  const listed=new Set((line.split('금칙 종결: ')[1].match(/[가-힣]+/g)||[]));
  if(!listed.size){console.error('문서의 금칙 종결 목록이 비었다');process.exit(1)}
  const w=JSON.parse(fs.readFileSync(process.argv[2]+'/work.json','utf8'));
  const used=(w.rule_params&&w.rule_params['STYLE-FIXED']&&w.rule_params['STYLE-FIXED'].phrases)||[];
  if(!used.length){console.error('phrases 가 비었다');process.exit(1)}
  const extra=used.filter(p=>!listed.has(p));
  if(extra.length){console.error('문서에 근거 없는 금칙: '+extra.join(', '));process.exit(1)}
  const usedSet=new Set(used);
  const missing=[...listed].filter(p=>!usedSet.has(p));
  if(missing.length){console.error('문서가 적었는데 work.json 에 안 옮겨진 금칙: '+missing.join(', '));process.exit(1)}
  if(usedSet.size!==listed.size){console.error('금칙에 중복이 있다: '+used.length+'개 중 고유 '+usedSet.size);process.exit(1)}
  // 집합 일치는 **복사 충실도**만 잰다. 계획은 그 위에 '근거 없는 종결은 넣지 않는다' 를 요구하는데
  // (Task 1), 그 요구가 아무 데서도 검증되지 않았다 — 문서가 지어낸 종결을 적고 work.json 이
  // 성실히 베끼면 통과한다. 각 종결이 **§사용자 발화 전수의 인용 안에 실제로 있는지** 본다
  // (L2-R9 security/MEDIUM 흡수). 인용은 '> ' 로 시작하는 줄이다.
  const quotes=doc.split(/\r?\n/).filter(l=>l.startsWith('> ')).join('\n');
  const groundless=[...listed].filter(p=>!quotes.includes(p));
  if(groundless.length){console.error('사용자 발화 인용에 근거가 없는 금칙: '+groundless.join(', '));process.exit(1)}
  console.log('금칙 '+listed.size+'종 — 문서와 work.json 이 집합으로 정확히 같고, 전부 인용에 근거가 있다');
" "$RECOUNT" "$W"

# 3) Task 3 — hits 는 원장의 그 규칙이 된 유형에서 오고, 나머지 칸은 안 움직였다 (D13).
node -e "
  const fs=require('fs');
  const r=JSON.parse(fs.readFileSync('plugins/pccp/rules/rules.json','utf8'));
  const s=r.rules.find(x=>x.id==='STYLE-FIXED');
  if(r.rules.length!==5){console.error('규칙 수가 늘었다');process.exit(1)}
  if(s.level!=='off'){console.error('D6 위반 — level 이 바뀌었다');process.exit(1)}
  if(s.born_from.date!=='2026-08-27'){console.error('D6 위반 — born_from 이 갈렸다');process.exit(1)}
  if(s.check.phrases.length!==0){console.error('D6 위반 — check 가 바뀌었다');process.exit(1)}
  // 낱말 존재가 아니라 **발동 조건**을 본다. 'warn'·'반려' 두 낱말만 보면 그 둘을 아무렇게나
  // 적어도 통과한다 — 조건이 없으면 6개월 뒤 아무도 승격·은퇴를 판정할 수 없다 (UI5).
  // 승격은 '사건 1건', 은퇴는 '3과제 연속' 이 조건의 본체다 (L2-R8 invariant/MEDIUM 흡수).
  if(!/warn/.test(s.note)||!/반려/.test(s.note)||!/사건 1건/.test(s.note)){console.error('note 에 승격 조건(warn 유지 · 반려 사건 1건)이 문자로 없다 (D5)');process.exit(1)}
  if(!/3과제 연속/.test(s.retire_when)){console.error('retire_when 에 은퇴 조건(3과제 연속)이 없다 (D5·UI5)');process.exit(1)}
  const w=JSON.parse(fs.readFileSync(process.argv[1]+'/work.json','utf8'));
  // 유형명은 재계수 문서가 정한다. 원장에서 '재발이 가장 많은 것' 을 고르는 폴백은 없다 (D13).
  const doc=fs.readFileSync(process.argv[2],'utf8');
  const nameLine=doc.split(/\r?\n/).find(l=>l.includes('문체 유형명: '));
  if(!nameLine){console.error('재계수 문서에 문체 유형명이 없다');process.exit(1)}
  const NAME=nameLine.split('문체 유형명: ')[1].trim().replace(/^[\`*]+|[\`*]+$/g,'');
  const tagged=w.critiques.filter(c=>c.rule_id==='STYLE-FIXED');
  if(!tagged.length){console.error('rule_id=STYLE-FIXED 인 지적이 없다 — Task 3 4단계 미실행');process.exit(1)}
  const types=new Set(tagged.map(c=>c.type));
  if(types.size!==1){console.error('한 규칙에 유형이 '+types.size+'개 걸렸다: '+[...types].join(' / '));process.exit(1)}
  if([...types][0]!==NAME){console.error('태그된 유형 ['+[...types][0]+'] 이 문서가 정한 ['+NAME+'] 과 다르다');process.exit(1)}
  const rounds=new Set(tagged.map(c=>c.round));
  if(s.hits!==rounds.size){console.error('hits='+s.hits+' 인데 그 유형의 재발은 '+rounds.size+' 다');process.exit(1)}
  if(tagged.some(c=>c.disposition!=='규칙됨')){console.error('rule_id 는 있는데 disposition 이 규칙됨 이 아니다');process.exit(1)}
  console.log('hits='+s.hits+' == 유형 ['+NAME+'] 의 라운드 '+rounds.size+'개 (유형명은 재계수 문서가 정했다)');
" "$W" "$RECOUNT"
# learn.md 는 **그 절 안에** 고쳐졌는가. 파일 어딘가에 낱말이 있는 것으로는 통과시키지 않는다
# — 초안의 grep 은 문서 맨 아래에 두 낱말을 적어도 지나갔다 (L2-R5 test/HIGH 흡수).
node -e "
  const t=require('fs').readFileSync('plugins/pccp/commands/learn.md','utf8').split(/^### /m);
  const sec=n=>t.find(s=>s.startsWith(n+'.'))||'';
  const s1=sec('1'), s3=sec('3');
  if(!s1.includes('backfilled')||!/발화 주체|사용자/.test(s1)){
    console.error('§1 에 D4 수정이 없다 — by 와 backfilled 를 가르는 문장');process.exit(1)}
  if(s1.includes('by: 자기관측')&&!s1.includes('발화 주체')){
    console.error('§1 이 여전히 소급=자기관측 으로 읽힌다');process.exit(1)}
  if(!s3.includes('필요조건')||!s3.includes('3대 차단 축')){
    console.error('§3 에 D5 단서가 없다 — block 승격의 필요조건/충분조건 구분');process.exit(1)}
  console.log('learn.md §1·§3 수정 확인');
"

# 4) Task 4 — 회귀 표본
node $L --selftest | tail -1 | grep -q "자체 점검 통과 (97건)"
node $L --selftest | grep -q "CR10\] 통과"
node $L --selftest | grep -q "CR10b\] 통과"
node $L --selftest | grep -q "CR11\] 통과"

# 4b) **실운영 포착** — 이것이 M4 의 "다음 라운드에서 작동한다" 다 (D7).
#     인공 입력이 아니라 기준선 스냅샷 본문에서 문다. 건수는 계획이 예언하지 않는다 —
#     1건 이상이면 통과이고, 실제 수와 어느 절인지는 구현 보고서에 옮겨 적는다.
W_PATH="$W" node $L --work $W --stage 3-한장 --json | W_PATH="$W" node -e "
  const j=JSON.parse(require('fs').readFileSync(0,'utf8'));
  const s=j.results.find(r=>r.id==='STYLE-FIXED');
  if(!s){console.error('실운영 포착 0건 — 규칙이 안 물었다. D7 의 주장이 무너진 것이므로 계획을 고친다');process.exit(1)}
  if(s.level!=='warn'){console.error('level 이 warn 이 아니다');process.exit(1)}
  if(j.blocked){console.error('warn 이 막았다 — D5 위반');process.exit(1)}
  // **분포를 본다. 총 건수는 못박지 않는다** — 금칙 목록이 재계수 문서에서 오므로 건수는
  // 그 목록에 따라 움직인다. 못박아야 하는 것은 D7 이 실제로 주장하는 **판별**이다:
  //   s2·s3 에서는 물고, s1 에서는 안 문다. 셋 다 물거나 셋 다 안 물면 규칙이 아니라 잡음이다.
  // \`where\` 의 모양은 lint.mjs:122 가 정한다 — \`\${target}[\${i}] \${title||id}\`. 그래서
  // 'sections[0]' 접두 대조가 절을 정확히 가른다. \`found\` 는 실제로 문 금칙 문자열이다(:105).
  // **문 이유가 금칙 목록 안인지도 본다** — s 는 이미 STYLE-FIXED 로 좁혀졌지만, found 를 안 보면
  // "그 규칙이 물었다" 만 알고 "무엇으로 물었다" 는 모른다 (L2-R9 test/CRITICAL 흡수).
  const PH=new Set(JSON.parse(require('fs').readFileSync(process.env.W_PATH+'/work.json','utf8')).rule_params['STYLE-FIXED'].phrases);
  const alien=s.violations.filter(v=>!PH.has(v.found));
  if(alien.length){console.error('금칙 목록 밖 사유로 물었다: '+alien.map(v=>v.found).join(', '));process.exit(1)}
  const by=w=>s.violations.filter(v=>String(v.where).startsWith(w)).length;
  const n1=by('sections[0]'), n2=by('sections[1]'), n3=by('sections[2]');
  if(n1!==0){console.error('sections[0](완주감사 쿠폰)에서 물었다 — 실측은 0건이었다. 오탐이거나 추출이 달라졌다');process.exit(1)}
  if(n2===0||n3===0){console.error('sections[1] 또는 [2] 에서 안 물었다 (n2='+n2+' n3='+n3+') — 실측과 다르다');process.exit(1)}
  console.log('실운영 포착 '+s.violations.length+'건 — s1:0 s2:'+n2+' s3:'+n3+' (참고: dry-run 실측은 0/4/5)');
"

# 4c) 대조 — fc-coupon-b(조사 초안)에서는 안 문다. 같은 규칙이 산출물에 따라 갈린다.
node $L --work .pccp/fc-coupon-b --stage 3-한장 | grep -q "위반 없음"

# 5) Task 5 — 사람 채점 카드
test -f .pccp/fc-coupon-b/score-human.md
test -f .pccp/fc-coupon-b/score.md        # 자기채점 기록은 덮지 않았다
grep -q "자기채점" .pccp/fc-coupon-b/score-human.md
node -e "
  const t=require('fs').readFileSync('.pccp/fc-coupon-b/score-human.md','utf8');
  const rows=t.split(/\r?\n/).filter(l=>/서비스 정합|근거 실재성|두괄식 준수/.test(l)&&l.includes('|'));
  if(rows.length<3){console.error('채점 3행이 없다');process.exit(1)}
  for(const r of rows){
    const c=r.split('|').map(s=>s.trim());
    if(c.filter((x,i)=>i>0&&i<c.length-1&&x==='').length){console.error('빈 칸이 남았다: '+r.slice(0,50));process.exit(1)}
  }"
test "$(git log --oneline --follow -- .pccp/fc-coupon-b/score-human.md | wc -l)" -ge 2
FIRST=$(git log --follow --format=%H -- .pccp/fc-coupon-b/score-human.md | tail -1)
git show "$FIRST:.pccp/fc-coupon-b/score-human.md" | node -e "
  const t=require('fs').readFileSync(0,'utf8');
  const rows=t.split(/\r?\n/).filter(l=>/서비스 정합|근거 실재성|두괄식 준수/.test(l)&&l.includes('|'));
  const filled=rows.some(r=>{const c=r.split('|').map(s=>s.trim());
    return c.filter((x,i)=>i>0&&i<c.length-1&&x==='').length===0});
  if(filled){console.error('첫 커밋에 이미 점수가 채워져 있다 — 빈 판 선행이 아니다');process.exit(1)}
  console.log('첫 커밋 판본은 빈 판이다')"

# 6) Task 6 — 삭제와 참조 수리
test ! -f plugins/pccp/commands/score.md
test ! -f plugins/pccp/commands/extract.md
test "$(ls plugins/pccp/commands/*.md | wc -l)" = "6"
! grep -rn "/pccp:score\|/pccp:extract" plugins/
node $L --selftest > /dev/null

# 7) Task 7 — PRD
node -e "
  const {execFileSync}=require('child_process');
  const t=require('fs').readFileSync('.claude/prds/pccp-v0.prd.md','utf8');
  const p='.claude/plans/pccp-v0-m4-dogfood-scoring-rule-growth.plan.md';
  const h=execFileSync('node',[process.argv[1],'--hash-plan',p],{encoding:'utf8'}).trim();
  if(!t.includes(h)){console.error('PRD 의 M4 계획 해시가 디스크와 다르다');process.exit(1)}
  const row=t.split(/\r?\n/).find(l=>l.startsWith('| 4 |')&&l.includes('dogfood'));
  if(!row||!/complete/.test(row)){console.error('M4 가 complete 가 아니다');process.exit(1)}
  if(/2중 판정/.test(row)){console.error('M4 행이 아직 기준선 2중 판정을 Outcome 으로 갖고 있다 — 그것은 M4.5 다');process.exit(1)}
  const r45=t.split(/\r?\n/).find(l=>/^\|\s*4\.5\s*\|/.test(l));
  if(!r45){console.error('M4.5 행이 없다');process.exit(1)}
  if(!/2중 판정/.test(r45)){console.error('M4.5 행에 기준선 2중 판정이 없다 — 옮겨지지 않았다');process.exit(1)}
  // 날짜는 **M4.5 행 안**에서 본다. 문서 전체(t)를 보면 다른 절의 개정 각주에 이미 그 날짜가
  // 있어 Task 7 이 M4.5 에 안 적어도 통과한다 (L2-R7 invariant/MEDIUM 흡수 — R5 test#1 과 같은
  // 유형이다: 문서 아무 데나 있으면 통과하는 grep).
  if(!/2026-09-04/.test(r45)){console.error('M4.5 행에 분리 사유의 출처(2026-09-04 사용자 확정)가 없다');process.exit(1)}
" "$L"

# 8) 회귀 — M1~M3 이 세운 것이 안 깨졌다
node $L --work .pccp/fc-coupon-b --check-approval > /dev/null || test $? -ne 2
node $L --work .pccp/fc-coupon-b --critiques | grep -q "표시 0건"
node $L --work plugins/pccp/fixtures/ledger-unsane > /dev/null 2>&1 || test $? -eq 2

echo "ALL PASS"
```

### `transcript-anchor.mjs` 가 하는 일 (Validation 1b 의 본체)

`lint.mjs` 에 넣지 않는다. 이것은 **이 마일스톤의 실측을 검증하는 도구**이지 규칙이 아니다.

| 검사 | 무엇을 막나 | 어기면 |
|---|---|---|
| 문서의 `> ` 인용 하나하나가 `.jsonl` **정확히 한 파일**에만 있다 | 세션 오귀속. 초안은 4파일을 이어 붙여 검사해 어느 세션 것이든 통과했다 | exit 1 |
| 그 파일의 **첫 발화 시각 순위**가 원장의 `critiques[].round` 와 같다 | 매핑 순환. 원장이 자기 자신을 확인하던 자리 | exit 1 |
| 문서의 인용 수가 기계가 센 **세션별 사용자 발화 수의 합**과 같다 | 누락. "유형 1·2 만 뽑는다" 로는 빠뜨린 발화가 안 걸린다 | exit 1 |
| 비교 전에 **양쪽에 같은 정규화**를 건다(마크다운 강조·둥근따옴표·연속 공백) | 축자 비교가 문장부호 차이로 헛도는 것 | — |

정규화를 한쪽에만 걸면 "축자" 검사가 오탐을 낸다. 그래서 `haystack` 과 `needle` 을 **같은 함수로**
통과시킨 뒤 비교한다.

> **이 스크립트가 증명하지 않는 것 셋** — Acceptance 가 그 이상을 주장하지 않도록 여기 적는다.
> (i) **유형 판정의 옳음.** `type` 은 사람이 붙인다(`learn.md`·`critique-ledger.md`). 기계는 완결성만 센다.
> (ii) **채점 칸의 저작자.** 5)는 "빈 판이 먼저 커밋됐다" 까지다(D8).
> (iii) **"세션 = 라운드" 라는 해석 자체.** 순위 계산은 결정적이지만, 세션을 라운드로 보는 것은
> 사람의 판정이고 세션 2·3 이 겹친다는 실측이 그 해석의 한계다(D2).

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| 재계수 값이 §E2 의 `25`·`4`·`4` 와 다르다 | **확정(실측)** | 이미 다르다 — 기계 계수 32건 대 §E2 25건. 이것은 실패가 아니라 정보다(§E6 이 같은 유형의 교정을 3건 기록했다). 다른 값을 재계수 문서에 적고, PRD §Evidence 의 해당 문장도 Task 7 에서 같이 고친다 |
| **"세션 = 라운드" 해석이 틀렸다** | 중간 | 세션 2·3 이 시간상 겹친다는 실측이 이미 이 해석의 한계다. 순위 계산은 결정적이라 재현되고(D2), 재발 판정은 **개수**만 쓰므로 겹침이 답을 바꾸지 않는다. 해석 자체는 사람의 판정이라고 `note` 와 재계수 문서에 적는다 |
| 실운영 포착의 상당수가 **오탐**이다 | **확정(실측)** | `3-…modes` 의 위반 다수는 덱 안에 목업된 고객 알림톡 문구이고, 고객 문구는 존댓말이 맞다. 숨기지 않고 재계수 문서 §오탐 판정에 갈라 적는다. **이 오탐이 D5 가 `warn` 을 고집하는 실물 근거다** — `block` 이면 목업 문구가 진행을 막는다 |
| 채점 칸을 모델이 채워도 검사가 못 가른다 | 중간 | 기계가 저작자를 판별할 방법이 없다. **완화가 아니라 한계로 적는다**(D8). 빈 판 선행 커밋이 남기는 것은 "빈 채로 나갔다" 까지이고 Acceptance 도 그만큼만 주장한다 |
| 유형 판정을 모델이 대신 한다 | 중간 | `type` 은 사용자가 부여한다(`learn.md`·`critique-ledger.md`). 기계는 **완결성만** 센다(D12). 재계수 문서가 원문을 축자로 실으므로 사람이 나중에 다시 판정할 수 있다 |
| `sections[]` 텍스트 추출이 CSS·스크립트를 흘려 오탐을 만든다 | 중간 | `<script>`·`<style>`·주석을 먼저 지우고 태그를 벗긴다. Validation 2 가 절 본문 길이 하한(1,000자)을 보고, 실측에서 `sections[0]` 이 0건으로 나온 것이 오탐 없음의 대조군이다 |
| 삭제 2건이 예상 밖 참조를 끊는다 | 낮음 | 실측으로 참조 3곳을 특정했다. Validation 6 이 `grep` 0건과 `selftest` 통과를 같이 본다 |
| transcript 를 못 읽는다(파일 손상·형식 변경) | 낮음 | 4개 파일을 이미 읽어 순위·발화 수를 뽑았다. 못 읽으면 §E2 값을 그대로 쓰지 말고 그 사실을 적고 `hits` 갱신을 보류한다 — 못 센 값을 센 척하지 않는다 |

## Acceptance

- [ ] 모든 태스크 완료
- [ ] Validation 전 구간 통과 (`ALL PASS`)
- [ ] 패턴을 재발명하지 않고 그대로 따랐다 — 표본은 `work.json` 한 파일, assertion 은 `[CRn]` 태그,
      원장 편집 뒤 `--critiques` + `lint` 재실행
- [ ] `lint.mjs` 의 `CHECKS`·`assertRulesSane`·`assertLedgerSane`·`checkCritiques` 가 한 줄도 안 바뀌었다
      (`git diff` 로 확인). 바뀐 것은 `selftest()` 뿐이다 (D10·UI4)
- [ ] `rules.json` 의 규칙 수가 5 그대로다 (UI12)
- [ ] **게이트/경로를 실제로 1회 완주하고 산출물을 확인** — 단위 test 통과 ≠ 경로 작동:
      - `--critiques` 가 `.pccp/fc-coupon-artifacts` 에서 `사용자 N(N≥1) · 규칙됨 N(N≥1) · 표시 0건` 을 찍는다
      - **`--stage 3-한장` 이 기준선 본문에서 `STYLE-FIXED` 위반을 1건 이상 잡고**, 그 출력이 구현
        보고서에 붙어 있다 (M4 의 *"다음 라운드에서 작동한다"* 는 이것으로 충족된다)
      - 같은 규칙이 `.pccp/fc-coupon-b` 에서는 `위반 없음` 이다 (산출물에 따라 갈린다는 대조)
      - `transcript-anchor.mjs` 가 인용 전수를 `.jsonl` 에서 확인하고 라운드를 건별로 대조한 출력이 붙어 있다
      - **그 도구를 네 갈래로 어긋냈을 때 각각 `exit 1` 로 죽은 출력**이 붙어 있다 (Task 0 Validate) —
        정상 통과만 확인한 것은 검증이 아니다
      - `--mode extract` 재실행이 `sections[].body` 와 **글자까지 일치**한 출력이 붙어 있다
      - `.pccp/fc-coupon-b/score-human.md` 의 점수 3개·근거 3줄이 채워졌고 **빈 판이 먼저 커밋됐다**
- [ ] PRD M4 가 `complete` 이고 계획 해시가 디스크와 일치하며, M4.5 행이 신설됐다
- [ ] 구현 보고서에 착수 전 기준선(Validation 0) 출력과 완주 후 출력이 **둘 다** 적혀 있다
      (UI7 — 자기보고가 아니라 전후 대조)

**이 Acceptance 가 주장하지 않는 것 셋** — 지키지 못할 것을 체크박스로 만들지 않는다.

1. **채점 칸의 저작자.** 증명 범위는 "빈 판이 먼저 나갔다" 까지다(D8).
2. **유형 판정의 옳음.** 기계는 완결성만 센다. 분류는 사람이 하고, 원문이 축자로 남아 재판정이 가능하다(D12).
3. **"세션 = 라운드" 해석의 옳음.** 순위 계산은 결정적이고 검증되지만, 세션을 라운드로 보는 것은
   사람의 판정이다. 세션 2·3 의 겹침이 그 한계다(D2).

## L2 Review Absorption — round 1

패널 4/4 `fail`, blocking 12건.

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| architect#1·#2·#3·#4 | HIGH×3·MEDIUM | **수용** | `types[].rule_ids` 는 실재하지 않는 칸이었다. Validation 3 이 `work.json.critiques[].rule_id` 를 직접 읽고, 유형이 둘 이상이면 실패한다. 조용한 `||` 폴백을 없앴다 → D13 |
| security#1 | MEDIUM | **반박** | `by` 와 `backfilled` 사이에 제약이 없는 것이 맞다. D4 문장이 제약으로 읽혔던 것이라 독립임을 명시했다 |
| security#2 | MEDIUM | **반박(근거 있음)** | `cb1`·`cb2`·`cb3` 의 `quote` 는 `score.md` 의 모델 자기관측 문장이지 사용자 발화가 아니다(원문 확인). `by: 자기관측` 이 맞다 |
| security#3 | MEDIUM | 부분 수용 | 두 원장을 합산할 자리가 없다는 것을 D2b 로 명시 |
| test#1 | HIGH | **수용** | Validation 1 이 존재만 봤다. 네 절 + 결과 문자열 검사로 바꿨다 |
| test#2 | MEDIUM | 수용 | `note` 검사 추가 |
| test#3 | LOW | 수용 | 기준선 표의 단계를 `3-한장` 으로 바꾸고 실제로 돌려 확인 |
| invariant#1 | **CRITICAL** | **수용** | `hits ↔ rounds.length` 대조가 순환이었다 → D11 |
| invariant#2·#5 | HIGH·MEDIUM | 수용 | `learn.md` 산문 수정을 grep 으로 검사 |
| invariant#3 | HIGH | **한계로 수용** | 기계는 저작자를 못 가린다. 빈 판 선행 커밋 + 증명 범위 명시 |
| invariant#4 | HIGH | **수용** | 세션 id grep 대신 축자 인용을 `.jsonl` 에 재대조 |
| invariant#6 | MEDIUM | **수용** | 표본+차분+실운영을 "작동 확인" 으로 합산하던 서술을 고쳤다 |

## L2 Review Absorption — round 2

패널 3/4 `fail` (security 는 `pass`, 지적 0건), blocking 다수. **라운드 1 의 흡수가 만든
새 문제 하나를 정확히 지목했다** — 정직해졌지만 M4 를 충족하지 못하게 됐다.

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| architect#1 · test#3 | **CRITICAL**·HIGH | **수용 — 계획의 뿌리를 고쳤다** | *"규칙이 불활성"* 은 **엉뚱한 산출물에 대 봤기 때문**이었다. 문체 지적은 조사 초안이 아니라 **아티팩트 3건**에 대한 것이다. 기준선 본문을 `sections[]` 로 넣고 돌리니 **실측 9건**이 잡혔다(`sections[1]` 4 · `sections[2]` 5 · `sections[0]` 0). M4 의 *"다음 라운드에서 작동한다"* 가 실제로 충족된다 → D1·D7 전면 개정 |
| architect#2 | HIGH | **반박** | PRD M4 Outcome 이 *"규칙화 재료는 §Evidence 의 유형 1·2"* 로 하네스 밖 발화를 지목했다. M4 가 주장하는 것은 "하네스가 지적을 **규칙으로 바꾼다**" 이지 "하네스가 지적을 낳는다" 가 아니다. Scope 5 의 "실제 지적" 은 실재하는 지적이라는 뜻이다 |
| architect#3 · test#2 · invariant#1 | HIGH×3 | **수용** | 집합 일치 검증은 순환을 못 끊는다. 라운드를 **세션 첫 발화 시각 순위**라는 알고리즘으로 바꾸고(D2), 검증을 **건별**로 바꿨다 — quote → 그 quote 를 담은 `.jsonl` 정확히 1개 → 그 파일의 순위 → `round` 일치 (D11) |
| invariant#2 | MEDIUM | **수용** | 4파일을 이어 붙여 검사하던 것을 파일별로 바꿨다. 세션 오귀속이 이제 걸린다 |
| invariant#3 | MEDIUM | **수용(제거)** | 매핑표 정규식 자체가 없어졌다. 순위는 타임스탬프에서 계산한다 |
| invariant#5 | MEDIUM | **수용** | "판정" 을 **알고리즘**으로 바꿨다 — 첫 발화 시각 오름차순 순위. 재현된다 |
| test#1 · invariant#4 | HIGH·MEDIUM | **수용** | 재계수 문서가 **사용자 발화 전수**를 싣고, 문서의 인용 수를 기계가 센 발화 수와 대조한다 → D12 |
| test#5 | MEDIUM | 수용 | `hits` 가 건별 라운드 검증을 통과한 라운드 수에서 나온다 |
| test#6 | MEDIUM | **한계로 수용** | 유형 판정은 기계가 못 한다 — `type` 은 사용자가 부여한다는 것이 이 저장소의 규정이다. 완결성만 검증하고 한계로 적는다 |
| architect#4 | MEDIUM | **반박** | `checkCritiques` 는 `by_user`·`by_self`·`backfilled` 를 각각 독립으로 센다(`plugins/pccp/scripts/lint.mjs:543-546`). 둘을 결합해 읽는 소비자가 없다. 검사 추가는 UI4 위반 |
| architect#5 | MEDIUM | **수용** | 승격·은퇴 조건을 산문에서 `rules.json` 의 `note`·`retire_when` **문자열**로 옮기고 Validation 이 grep 한다(Q5 가 `blocking_axis` 로 한 것과 같은 방식) |
| architect#6 | MEDIUM | **수용** | 정규화를 **양쪽에 같이** 건다. 한쪽만 걸면 축자 비교가 문장부호 차이로 헛돈다 |
| test#4 | MEDIUM | 이미 답함 | 라운드 1 `invariant#3` 에서 한계로 기록했다. 재차 답한다 — 기계는 저작자를 못 가린다 |

**두 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 검증 도구 1개(`transcript-anchor.mjs`,
`plugins/` 밖)와 원장의 `sections[]` 다. 줄어든 것은 도피구 셋 — `types[].rule_ids` 폴백,
"필드명은 구현 시점에 맞춘다" 는 유예 문구, 그리고 **"규칙은 불활성이다" 라는 자기면제**.
마지막 것이 가장 컸다: 그것을 지우려고 산출물을 바꿔 대 봤고, 거기서 M4 의 실물 증거가 나왔다.
새 검사 장치는 여전히 0건이고 `rules.json` 의 규칙 수는 5 그대로다.

## L2 Review Absorption — round 3

패널 4/4 `fail`. **architect 의 CRITICAL 3건은 사실이 틀렸다** — 나머지는 한 구멍의 여러 얼굴이었다.

| 출처 | 등급 | 판정 | 근거 / 어디로 갔나 |
|---|---|---|---|
| architect#1·#2·#3 | CRITICAL×3 | **반박 — 측정으로** | *"자체 점검은 94가 아니라 82"* 라고 했다. 실행 출력은 `자체 점검 통과 (94건)` 이다(2026-09-04 재확인). 리뷰어가 센 `grep -c "A("` = 82 는 **줄 수**이고, 일부 `A(` 는 루프 안에서 여러 번 돈다. M3 보고서의 82 도 그 시점 값이다. 계획의 94·97 은 그대로 둔다 |
| security#2 · test#1 | HIGH·CRITICAL | **수용 — 진짜 구멍** | `transcript-anchor.mjs` 를 Files to Change 에만 적고 **어느 태스크도 만들지 않았다.** 계약을 표로만 적으면 구현이 표를 안 지켜도 아무도 모른다. **Task 0 신설** — 위치·인자·모드 3종·"사용자 발화" 의 정의를 코드가 갖게 하고, **어긋난 입력 4갈래에서 실제로 죽는지**를 Validate 로 요구한다 |
| security#3 | HIGH | **수용** | 정규화 형(form)을 안 정하면 자모 분리(NFD) 한글이 조합형(NFC)과 안 맞아 거짓 실패가 난다. **NFC 로 못박고** 양쪽에 같은 함수를 건다 |
| security#1·#4 | CRITICAL·MEDIUM | **부분 수용** | 서명 체계는 안 만든다 — v0 은 1인 로컬 전제다(PRD). 대신 **§입력 봉인**을 만든다: transcript 4 + 기준선 3의 `sha256` 을 재계수 시점에 찍어 문서에 남기고 Validation 이 다시 계산해 대조한다. 막는 것은 *"재계수한 뒤 원본이 바뀌었는데 아무도 모르는 것"* 하나이고, 그 이상은 주장하지 않는다 |
| security#5 · test#4 | MEDIUM·HIGH | **수용** | 본문 길이 하한(1,000자)만 보면 잘린 추출도 손으로 고친 본문도 통과한다. 추출을 `--mode extract` 로 옮기고 Validation 2b 가 **재실행 결과와 글자까지** 대조한다 |
| test#3 | HIGH | 수용 | transcript 경로가 고정 리터럴이라는 전제를 Validation 1 이 확인한다(파일 정확히 4개) |
| test#5 · test#2 | HIGH·CRITICAL | 수용 | 매핑·발화 수 검증이 Task 0 의 `--mode all` 안에 코드로 들어갔다. 표가 아니라 프로그램이 계약을 갖는다 |
| invariant#1·#2·#3 · test#6·#7 | CRITICAL·HIGH×2·MEDIUM×2 | **수용** | Task 3 이 *"문체 유형"* 이라고만 적어 **구현이 유형을 고를 수 있었다.** 재계수 문서 §재계수 결과가 `문체 유형명:` 과 `금칙 종결:` 두 줄을 못박고, Task 2·3 이 그것을 옮기며, Validation 3 이 태그된 유형이 **문서가 정한 이름과 같은지**를 본다. "재발이 가장 많은 유형" 폴백은 없다 |
| invariant#4 | MEDIUM | 수용(문구) | Task 3 1단계가 명령 출력을 옮겨 적는 것임을 다시 명시했다 |

**이 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 Task 0 하나와 재계수 문서의 절 하나(§입력 봉인),
그리고 문서가 못박는 두 줄(`문체 유형명`·`금칙 종결`)이다. 줄어든 것은 **구현이 고를 수 있던 자리
셋** — 유형 선택, 금칙 목록 작성, 본문 추출. 셋 다 이제 재계수 문서가 정하고 기계가 대조한다.
`lint.mjs` 는 여전히 `selftest()` 만 바뀌고 `rules.json` 의 규칙 수는 5 그대로다.

## L2 Review Absorption — round 4

패널 4/4 `fail`. **CRITICAL 0건.** 지적이 설계에서 규격 세부로 내려왔고, 전부 값싸고 전부 진짜였다.

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| architect#1·#2 | HIGH×2 | **수용 — 오기였다** | D4·Task 3 이 `by: 자기관측` 지시를 `learn.md` **4절**이라고 적었는데 실제로는 **1절 `:45`** 다(4절은 승인·저장이다). 구현이 4절을 열면 고칠 것이 없어 그냥 지나친다. 두 곳 다 `:45`(§1)·`:78`(§3) 으로 줄 번호까지 고쳤다 |
| architect#3 | MEDIUM | 수용 | `cb1`~`cb3` 주장에 원장 파일 경로와 "세 항목 전부" 라는 범위를 붙였다. 행 번호는 안 쓴다 — `.pccp/` 는 점으로 시작하는 폴더라 L1 의 인용 검사가 `file:line` 꼴을 못 푼다(실측: `C6_UNRESOLVED_CITATION`). id 로 가리키는 편이 행 이동에도 안 죽는다 |
| security#1 · test#2 | MEDIUM·HIGH | **수용** | `sections[].title` 이 그대로 경로에 붙어 `../` 가 섞이면 저장소 밖을 읽는다. **화이트리스트 셋**으로 막고, `--file` 에도 같은 화이트리스트를 건다. Task 2 가 `id`·`title` 값을 못박는다(초안은 안 적어 구현이 고를 수 있었다) |
| security#2 | MEDIUM | **수용** | Validation 이 `--file` 을 쓰는데 Task 0 의 인자 계약에 그 이름이 없었다. 계약에 넣었다 |
| test#1 | HIGH | **수용** | 어긋내기 4갈래는 **"사용자 발화" 의 정의가 틀려도 전부 통과한다.** 정의를 재는 표본을 따로 만든다 — `--mode selftest` 가 6줄 인라인 표본(진짜 2 · `tool_result` 1 · `<command-` 1 · `<system-reminder` 1 · `<task-notification` 1)에서 **정확히 2** 를 내야 한다 |
| test#3 | MEDIUM | 수용 | D13 의 전제(`types[]` 에 `rule_ids` 없음)를 Validation 0 이 칸 목록으로 확인한다. 칸이 늘면 D13 을 다시 본다 |

**이 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 검사 3개(`--mode selftest`, 화이트리스트,
`types[]` 칸 대조)이고 전부 계획의 Validation 안이다 — `lint.mjs` 는 그대로다. 줄어든 것은
구현이 고를 수 있던 자리 둘(절 `id`·`title`)과 잘못된 좌표 하나(`learn.md` 4절 → 1절).

## L2 Review Absorption — round 5

패널 2/4 `pass`(security · invariant, 둘 다 지적 0건), 2/4 `fail`. 정족수 3 미달.
남은 지적은 전부 **문구 하나 또는 검사 한 줄**이었고 전부 수용했다.

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| architect#1 | HIGH | **수용 — 우리말이 애매했다** | D1 이 *"`critiques[]` 만 담지 않는다"* 라고 써서 "critiques 를 안 담는다" 로도 읽혔다. Task 2 는 담으라 하고 Validation 은 있는지 확인하니 서로 어긋난 것처럼 보인다. *"`critiques[]` 하나만 담는 원장이 아니다"* 로 고쳤다 |
| test#1 | HIGH | **수용** | `grep -q backfilled learn.md` 는 문서 **아무 데나** 그 낱말이 있으면 통과한다 — 맨 아래에 적어도 지나간다. §1·§3 을 잘라 그 안에서 본다 |
| test#2 | HIGH | **수용** | `--selftest-break` 이름 넷을 Validation 이 하드코딩하는데 Task 0 이 안 적었다. 구현이 다른 이름을 쓰면 검사가 통과하는 척하며 아무것도 안 어긋낸다. 이름 넷을 계약에 못박았다 |
| test#3 | HIGH | **수용 — 다만 건수는 안 박는다** | Validation 4b 가 *"물었나"* 만 봤다. 그런데 금칙 목록이 재계수 문서에서 오므로 **총 건수는 목록에 따라 움직인다** — `9` 를 박으면 정당한 목록 변경이 실패가 된다. 대신 D7 이 실제로 주장하는 **판별**을 박는다: `s1` 은 0, `s2`·`s3` 은 각각 1건 이상. 셋 다 물거나 셋 다 안 물면 규칙이 아니라 잡음이다 |
| test#4 | MEDIUM | **수용 — 진짜 구멍이었다** | PRD M4 `Outcome` 은 아직 *"기준선 3건과의 2중 판정이 1건 이상 기록된다"* 를 담고 있다. 이 계획은 그것을 안 한다(UI1). **문장을 남긴 채 `complete` 로 바꾸면 자기 Outcome 을 안 지킨 마일스톤이 완료로 적힌다.** Task 7 이 그 절을 M4.5 로 **옮기게** 했고, Validation 7 이 M4 행에 그 문구가 남아 있으면 실패한다 |
| test#5 | MEDIUM | 수용 | 정규화가 **간접**으로만 확인됐다 — 원본 두 쪽이 이미 같은 형이면 정규화를 통째로 빼도 안 걸린다. `--mode selftest` 가 NFD↔NFC 매칭을 직접 잰다 |

**이 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 검사 셋(§절 범위 grep, 분포 판별, NFD↔NFC)
이고 전부 계획의 Validation 안이다. 줄어든 것은 **거짓으로 통과할 수 있던 자리 넷** — 문서 아무 데나
낱말, 이름이 다른 break, 어느 절에서 물어도 통과, 그리고 **지키지 않은 Outcome 을 남긴 채 complete**.
마지막 것이 이 라운드에서 가장 컸다.

## L2 Review Absorption — round 6

패널 1/4 `pass`(test, 지적 0건) · 1/4 산출 실패(security 가 구조화 출력을 안 냈다 — 인프라
문제이지 판정이 아니다) · 2/4 `fail`. **가장 큰 것은 invariant 가 잡았다.**

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| invariant#1·#3 | **CRITICAL**·HIGH | **수용 — 절차에 구멍이 있었다** | §입력 봉인이 "어디서 오는지" 를 표로만 적고 **어느 단계도 `--mode seal` 을 돌리지 않았다.** 봉인이 없으면 `--mode all` 은 대조할 상대가 없다. Task 1 Action 첫머리에 실행 줄을 넣고, *"명령이 찍은 것을 옮기는 것이지 계산하는 것이 아니다"* 를 `/pccp:next` 의 `artifact_hash` 규율과 같은 문장으로 못박았다 |
| invariant#4 | HIGH | **수용** | 봉인이 **아예 비었을 때** `--mode all` 이 무엇을 대조하는지가 구현에 달렸다. Validation 1a 가 seal 을 다시 돌려 그 7줄이 문서에 `grep -F` 로 **글자 그대로** 있는지 보고, 줄 수가 7인지도 센다. seal 출력 형식(`<sha256>  <경로>`, 7줄)을 Task 0 계약에 고정했다 |
| invariant#2·#5 | HIGH·MEDIUM | **수용** | `$TR` 이 이 기계의 고정 경로다. v0 은 1인 로컬 전제라(PRD) 재현성 요구는 아니지만 **없을 때 죽는 모양**이 나빴다. Validation 0a 가 세션별로 확인하고 **무엇이 없는지 이름을 대며** 멈춘다 |
| architect#1 | MEDIUM | **수용** | UI1·UI2 가 PRD 에 없다 — 이 계획 직전 대화에서 받은 답이라 저장소에서 확인되지 않는다. User Intent 표에 **`출처` 칸**을 붙여 `대화`·`CLAUDE.md`·`PRD` 를 갈랐고, Task 7 이 M4.5 행에 분리 사유와 날짜를 남기게 했다. 그 시점부터 UI1 이 저장소 안에서 확인된다 |

**이 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 실행 줄 하나(seal), 검사 둘(0a 전제·1a 봉인
대조), 표 칸 하나(출처)다. 줄어든 것은 **아무도 안 하는 채로 있던 단계 하나** — 그것이 없으면 뒤의
모든 봉인 검사가 빈 문자열을 대조하고 통과한다. 계획이 여섯 라운드째에 발견한 것이 "표에는 있는데
실행하는 사람이 없는 단계" 라는 점은, 계약을 표로 적는 것과 절차로 적는 것이 다르다는 증거다.

## L2 Review Absorption — round 7

패널 2/4 `pass`(architect · security), 2/4 `fail`. 정족수 3 미달. **CRITICAL 0건이 두 라운드째다.**
남은 넷은 전부 계획 안의 검사 한 줄 또는 문장 하나였고 전부 수용했다.

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| test#1·#2·#3 | **HIGH×3** | **수용 — 한 구멍의 세 얼굴** | Validation 0b 가 `--selftest-break` 넷에 대해 **exit code 만** 봤다. 그러면 `if(breakMode) exit(1)` 짜리 구현이 통과하고, 검사 4갈래는 *"죽는 척할 수 있는가"* 만 재게 된다 — seal 해시만 실물로 대조되고 인용 유일성·라운드·인용 수 셋은 **아무 데서도 실물로 안 재진다.** `--selftest-break` 의 **의미**를 계약에 못박았다: 실제 입력을 메모리에서 변형 · `--mode all` 과 같은 검사 경로 · `caught: <n>` 으로 몇 번 검사가 잡았는지 출력. Validation 0b 가 그 번호를 대조한다 |
| invariant#1 | MEDIUM | **수용 — R5 와 같은 유형** | Validation 7 의 날짜 검사가 `t`(PRD 전체)를 봤다. 개정 각주에 이미 `2026-09-04` 가 있으므로 Task 7 이 M4.5 행에 안 적어도 통과한다. `r45` 로 좁혔다. 라운드 5 test#1(`grep -q backfilled learn.md`)에서 절 범위로 좁힌 것과 **같은 결함이 다른 자리에 남아 있었다** |
| architect#2 | MEDIUM | **수용** | Task 3 이 *"원장에 대고"* 라고만 적어 대상 원장을 Validation 의 `$W` 로만 알 수 있었다. 제목과 Action 1 에 `.pccp/fc-coupon-artifacts` 를 적었다 — 명령을 돌리는 사람이 계획만 읽고 알아야 하는 값이다 |
| architect#1 | MEDIUM | **수용(주장 축소)** | 세션 2·3·4 가 벽시계로 겹치므로 *"순위가 시간 순서"* 라는 암묵 계약이 깨진다는 지적이다. 겹침 자체는 D2 가 이미 적었고, 빠진 것은 **그 계약을 주장하지 않는다는 명시**였다. 순위는 파일 단위 이름표이고 발화 단위 시간 순서는 이 계획이 쓰지 않는다 — 쓰는 곳이 없으니 맞출 것도 없다 |

**이 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 계약 문단 하나(`--selftest-break` 의 의미),
검사 한 줄(`caught: <n>` 대조), 문장 둘(순위의 의미 · Task 3 대상 원장)이다. `lint.mjs` 는 그대로,
`rules.json` 규칙 수 5 그대로, 새 검사 장치 0건. 줄어든 것은 **거짓으로 통과할 수 있던 자리 둘** —
죽는 척하는 도구, 그리고 문서 아무 데나 있는 날짜. 둘 다 이전 라운드가 **같은 유형을 다른 자리에서
이미 고친** 것이라, 이 라운드가 실제로 보여 준 것은 *"유형을 고칠 때 그 유형의 모든 자리를 세지
않았다"* 는 점이다.

## L2 Review Absorption — round 8

패널 2/4 `pass`(architect · security — **둘 다 지적 0건**), 2/4 `fail`. 정족수 3 미달.
CRITICAL 0건이 세 라운드째다. **`test` 의 HIGH 2건이 진짜였고, `invariant` 의 HIGH 2건은 사실이 틀렸다.**

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| test#1·#2 | **HIGH×2** | **수용 — 한 구멍의 원인과 결과** | Validation 2c 가 `extra`(문서에 근거 없는 금칙)만 봤다. **누락은 안 걸렸다** — 문서가 3종을 적고 `work.json` 이 2종만 담아도 통과한다. 그러면 *"그대로 옮긴다"* 는 계약이 아무 데서도 검증되지 않고, 4b 의 분포 판별(s2·s3 각 1건 이상)은 남은 금칙이 우연히 두 절을 다 물면 통과해 **불완전한 목록이 "규칙이 작동한다" 로 기록된다.** 2c 를 **양방향 집합 일치**로 바꿨다(누락·초과·중복 셋 다) |
| invariant#4 | HIGH | **반박 — 자기 반박이다** | *"Validation 0b 가 exit code 만 본다"* 고 적었는데, 그 근거로 **이번 라운드 직전에 고친 자리**(계획 541~550행의 `caught: <n>` 대조)를 스스로 인용하며 *"Amended in plan at line 541-550 to also check `caught: <n>` output"* 이라고 썼다. 고친 것을 읽고 고치기 전 상태를 지적으로 냈다. 계획은 그대로 둔다 |
| invariant#5 | HIGH | **반박 — 순서가 이미 그렇다** | *"도구가 쓰이기 전에 형식적으로 test 되지 않는다"* 는 지적이다. Validation **0b** 가 정상 exit 0 · 어긋냄 4갈래 exit 1 + `caught: <n>` · `--mode selftest` 발화 정의 표본 · NFD↔NFC · 화이트리스트 밖 경로 거부를 **모두 도구를 쓰는 Validation 1 보다 앞에서** 돌린다. 번호가 0b 인 이유가 그것이다. 계획은 그대로 둔다 |
| invariant#1 | MEDIUM | **수용(반박 + 문장)** | *"사용자 승인을 안 받아도 검증이 통과한다"* — 아니다. 승인을 못 받으면 `hits` 가 `1` 로 남고 Validation 3 의 `hits == 서로 다른 round 개수` 가 실패한다. 거부는 **이미 fail-closed** 다. 다만 계획이 그렇게 적지 않아 읽는 사람이 알 수 없었다 — Task 3 2단계에 명시하고, 복구 경로가 Task 2 로 돌아가는 것임을(`rules.json` 을 억지로 맞추는 것이 아니라) 같이 적었다 |
| invariant#3 | MEDIUM | **수용** | `note`·`retire_when` 검사가 낱말 존재(`warn`·`반려`·`3과제`)만 봤다. 조건의 본체는 **발동 조건**이므로 `사건 1건`·`3과제 연속` 으로 좁혔다. 낱말만 보면 6개월 뒤 아무도 승격·은퇴를 판정할 수 없다(UI5) |
| invariant#2 | MEDIUM | **수용(반박 + 문장)** | `critiques[].source` 가 해시가 아니라 경로라는 지적이다. 재계수 문서는 **한 번 믿고 넘어가는 입력이 아니라 Validation 이 돌 때마다 transcript 원본에 대고 다시 검증되는** 문서다 — `--mode all` 의 검사 2·3·4 가 인용 전수·건별 라운드·인용 수를 매번 재계산한다(D11·D12). `source_sha256` 을 늘려 더 막을 것은 *"그 세 값을 안 바꾸는 편집"* 뿐이므로 칸을 늘리지 않는다(UI4). 대신 그 판단을 계획에 적었다 |

**이 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 검사 세 줄(2c 의 누락·중복, `note`·`retire_when`
의 조건 문구)과 문장 둘(승인 거부의 fail-closed 경로, `source` 가 해시가 아닌 이유)이다. `lint.mjs`
무변경 · `rules.json` 규칙 5 · 새 검사 장치 0건. 줄어든 것은 **거짓 통과 자리 셋** — 목록 누락,
낱말만 있는 승격·은퇴 조건, 그리고 "승인을 안 받아도 지나간다" 는 오해.

**이 라운드가 실제로 보여 준 것.** `architect`·`security` 가 처음으로 **동시에 지적 0건**을 냈고,
`invariant` 의 HIGH 2건은 **자기가 인용한 최신 본문과 모순**됐다. 지적의 밀도가 떨어지고 오탐이
섞이기 시작하는 지점이다 — 라운드를 계속 돌려 얻을 것이 줄어들고 있다는 신호이고, PRD §7 답 5
(*"실효 없는 검사는 실제로 꺼진다"*)가 가리키는 자리다. 다음 라운드가 또 오탐 위주면 `warn` 이 아니라
게이트 자체를 줄이는 쪽을 본다.

## L2 Review Absorption — round 9

패널 1/4 `pass`(architect, 지적 0건), 3/4 `fail`. 지적 **18건**(라운드 8 은 9건)에 CRITICAL 2건.
**수가 늘었지만 신호는 줄었다** — 18건 중 실제 구멍은 4건이고, 나머지는 계획이 **이미 한계로
적어 둔 것을 지적으로 다시 낸 것**이거나 코드를 잘못 읽은 것이다. 라운드 8 말미에 적은 신호 감쇠가
이번에 수치로 나왔다.

| 출처 | 등급 | 판정 | 어디로 갔나 |
|---|---|---|---|
| test#4 | **CRITICAL** | **부분 수용** | Validation 4b 가 *"무엇으로 물었는가"* 를 안 봤다. `found` 가 금칙 목록 안인지 대조하는 줄을 넣었다. 나머지 셋은 반박 — `where` 모양은 `lint.mjs:122` 가 정하고(`${target}[${i}] ${title}`), `s` 는 이미 `id==='STYLE-FIXED'` 로 좁혀졌으며, s1=0·s2·s3≥1 판별이 바로 (c) 가 없다고 한 그 검사다 |
| test#2 | HIGH | **수용 — 진짜 구멍** | 검사 4는 `문서 인용 수 == 기계 계수` 라는 **일치**만 본다. 도구의 발화 정의가 틀려 양쪽이 **같이** 적게 세면 통과한다. `--mode all` 이 `사용자 발화 합계: <n>` 을 찍게 하고 32와 대조한다. `--mode selftest` 의 6줄 표본과 다른 것을 막는다 — 하나는 정의를, 하나는 그 정의의 실제 4파일 적용값을 잰다 |
| security#2 | MEDIUM | **수용 — 진짜 구멍** | 2c 의 집합 일치는 **복사 충실도**만 잰다. 문서가 지어낸 종결을 적고 work.json 이 성실히 베끼면 통과한다. 각 금칙이 §사용자 발화 전수의 `> ` 인용 안에 실제로 있는지 본다 |
| security#1 | MEDIUM | **수용(방어 한 줄)** | 규격은 *"경로를 정규화한 뒤 대조"* 인데 Validation 코드는 화이트리스트 정확 일치만 한다는 지적. 둘은 다른 층이다(도구의 `--file` vs Validation 의 `title`). 다만 `title` 에 경로 구분자·`..` 가 있으면 먼저 죽이는 줄을 넣었다 — 화이트리스트가 이미 막지만 값싸다 |
| invariant#1 | **CRITICAL** | **반박** | *"STYLE-FIXED 가 조용히 관대해진다(fail-open drift)"* — 조용하지 않다. `level: off` + 과제별 `rule_overrides: warn` 은 PRD 제약 3(**새 규칙은 `warn` 으로 시작**)과 판정 규칙 3 이 요구한 것이고, 승격 조건은 `note` 에, 은퇴 조건은 `retire_when` 에 문자로 있으며 라운드 8 에서 그 문구를 검사가 대조하게 했다. 지적은 **설계를 결함으로 다시 읽은 것**이다 |
| invariant#2 | HIGH | **반박** | *"승격이 미래 마일스톤에 걸려 있는데 안 일어나면 영원히 warn"* — 그것이 의도다. 규칙은 **사건 1건**으로 승격하고 **3과제 연속 무발동**으로 은퇴한다(UI5). 일어나지 않은 사건에 HALT 를 거는 것은 검사를 하나 더 만드는 일이고(UI4), 미래 사건을 기다리는 게이트는 영원히 안 닫힌다 |
| invariant#3 | HIGH | **반박 — 계획이 먼저 적었다** | *"채점 카드 저자 증명이 커밋 순서라 위조 가능"* — D8 이 *"기계는 누가 칸을 채웠는지 판별할 수 없다. 완화가 아니라 한계로 적는다"* 로 이미 적었고, Acceptance 도 주장을 *"빈 판이 먼저였다"* 로 줄여 뒀다. 라운드 6 test#4 에 같은 답을 했다 |
| invariant#4 | HIGH | **반박** | *"문서의 유형명과 Task 2 가 적은 유형의 양방향 검증이 없다"* — Validation 3 의 `[...types][0] !== NAME` 이 정확히 그 대조이고, `types.size===0` 은 바로 위 `if(!tagged.length)` 가 먼저 죽인다 |
| test#3·#6·#7·#8 · security#3·#4 · invariant#5·#6 | MEDIUM·LOW | 반박·이미 답함 | 유형 분류의 정오는 기계가 못 잰다(라운드 6 test#6 과 같은 답) · 금칙이 "한국어로 맞는 종결인가" 는 문서가 정하고 사람이 승인한다 · 도구 위치가 산문이라는 지적은 absorption 절을 근거로 든 stale 이다 |

**이 라운드에서 늘어난 것과 줄어든 것.** 늘어난 것은 검사 네 줄(`found` 대조, 발화 합계 32,
금칙의 인용 근거, `title` 경로 구분자)과 Task 0 계약의 출력 형식 한 줄이다. `lint.mjs` 무변경 ·
`rules.json` 규칙 5 · 새 검사 장치 0건. 줄어든 것은 **거짓 통과 자리 셋** — 금칙 목록 밖 사유로
물어도 통과, 양쪽이 같이 적게 세도 통과, 지어낸 금칙도 통과.

**게이트의 수확이 꺾였다.** 라운드 7·8·9 에서 실제 구멍은 4·5·4 건인데 총 지적은 6·9·18 건으로
늘었고, 이번에는 CRITICAL 2건 중 1건이 **설계를 결함으로 다시 읽은 것**, HIGH 4건 중 3건이
**계획이 스스로 한계로 적어 둔 문장을 인용한 것**이었다. 라운드 9 는 stale 금지 지시를 넣고 돌린
것이라, 지시로 고쳐지는 종류가 아니라는 것도 같이 확인됐다. PRD §7 답 5(*"실효 없는 검사는 실제로
꺼진다"*)가 가리키는 자리다 — 라운드 10 이 같은 모양이면 계획을 더 고치는 것이 아니라 `divergent`
를 봉인하고 findings 를 backlog 로 넘기는 쪽(`MCCP_REVIEW_SINGLE_PASS`)이 맞다. **그 판단은
사용자가 한다.**

## 이 계획이 하지 않는 것

- **기준선 초과 판정** — 과제 2가 없으면 눈금이 안 생긴다. M4.5 로 뺀다 (UI1)
- **새 규칙 등록** — `STYLE-FIXED` 재사용 (UI2·UI12). 유형 1(실물 결속)은 M5 담당이라 `열림` 으로 둔다
- **`lint.mjs` 에 검사 추가** — 규칙 수 5, 검사 종류 4 그대로 (UI4·D10)
- **훅** (UI9) · **자동 5축 점수화** (UI8) · **자동 규칙 은퇴** (PRD Out of scope)
- **fc-coupon-b 라운드 4 실행** — 새 산출물 없이 채점 대조쌍을 얻는 길이 있다 (D8)
- **기준선 아티팩트를 고치는 것** — 규칙이 잡은 9건을 이 계획이 고치지 않는다. 기준선은 **비교
  대상으로 고정된 스냅샷**이고(PRD §Risks: *"비교는 URL 이 아니라 스냅샷과 한다"*), 고치면 그
  기준선이 사라진다. 이 계획은 **잡혔다는 것을 기록**할 뿐이다
- **오탐을 없애려고 규칙을 좁히는 것** — 덱 산문과 목업 고객 문구를 기계가 가르려면 새 검사가
  필요하다(UI4). 오탐은 `warn` 으로 사람에게 보이고, 어느 것이 오탐인지는 재계수 문서가 적는다
- **`plugins/` 한국어 문서의 영어 전환** — 이번에 손대는 `plugins/pccp/commands/learn.md`·`plugins/pccp/commands/next.md`·`plugins/pccp/README.md` 는
  이미 한국어이므로 그 파일의 언어를 따른다 (UI6, CLAUDE.md §8)

## Design Routing Guide

routing mode: auto (effective at implement stage). At implement the design gate routes these
stage-appropriate impeccable commands; here they are a checklist only.

**이 계획에는 프론트엔드 설계 표면이 없다.** 탐지기가 걸린 것은 `## Design Decisions` 라는 절
제목의 `design` 이라는 낱말이고(`signal_files: ["<keyword:design>"]`), 이 마일스톤이 만드는 것은
지적 원장·규칙집·채점 카드다. 아래 표는 구현 단계에서 설계 표면이 실제로 생겼을 때만 쓴다.

| Stage | Command |
|---|---|
| discovery | `/impeccable shape` |
| refine | `/impeccable layout` |
| refine | `/impeccable typeset` |
| refine | `/impeccable animate` |
| refine | `/impeccable colorize` |
| refine | `/impeccable bolder` |
| refine | `/impeccable quieter` |
| refine | `/impeccable overdrive` |
| refine | `/impeccable delight` |
| simplify | `/impeccable adapt` |
| simplify | `/impeccable distill` |
| simplify | `/impeccable clarify` |
| evaluate | `/impeccable critique` |
| evaluate | `/impeccable audit` |
| harden | `/impeccable harden` |
| harden | `/impeccable optimize` |
| harden | `/impeccable onboard` |
| polish | `/impeccable polish` |
| system | `/impeccable document` |
| system | `/impeccable extract` |

## Codex Adversarial Review

<!-- placeholder: will be replaced by Phase 7.3 -->
