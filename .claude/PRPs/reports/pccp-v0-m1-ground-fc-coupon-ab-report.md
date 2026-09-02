# 구현 보고서: Milestone 1 — 서비스 근거 확보 단계 (fc-coupon A/B 결속)

**계획**: `.claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md` @ `d4c797b6ba0d3ee16ca26ad19b685a1d9b4048e1a94a2393508e6bcd1b817925`
**브랜치**: `feat/pccp-v0-m1-ground-fc-coupon-ab`
**일자**: 2026-09-02

## 요약

`0-근거` 단계와 `GROUND-LABEL-PROMOTION` 규칙을 하네스에 넣고, 그 규칙이 실제로 막으려면 먼저
닫아야 했던 실행기 fail-open 2건을 닫았다. 그리고 실제 기획 과제 fc-coupon 을 정보 미제공(A)/
제공(B) 두 조건으로 완주해 인용률 기준선과 dogfood 채점 1회를 실측했다.

**막기로 한 것 하나가 실제 과제에서 막혔다.** 조건 B 라운드 2에서 일부러 만든 무근거 승격
(`gb4`: `문서화된 규칙` → `실측 관측`, 증거 그대로)이 exit 1 로 차단됐고, 그 시점의 `work.json`
사본을 남겨 같은 실행기로 재현된다.

## 계획 대비 실제

| 항목 | 계획 예측 | 실제 |
|---|---|---|
| 복잡도 | Medium | Medium |
| 태스크 | 13 | 13 전부 실행 |
| Validation | 23개 전부 통과가 인수 | **23개 전부 통과** |
| selftest 케이스 | ≥23 (기존 6 + 신규 17) | **30건** (기존 9 + 신규 17 + 추가 4) |
| 변경 파일 | 표 기준 17개 경로 | 20개 (아래 §계획에 없던 파일) |

## 태스크

| # | 태스크 | 상태 | 비고 |
|---|---|---|---|
| 1 | Q1·Q2·Q5 를 PRD 에 확정 기입 | 완료 | Milestone 1 `in-progress` + `경로 @ pending`. Q1 에 선정 규칙 (a) 위반과 그 대가를 같이 적었다 |
| 2 | 실행기 fail-open 2건 + 무결성 + `--hash-plan` | 완료 | (a)~(e) 전부. **이탈 1건** — 아래 §이탈 D1 |
| 3 | `0-근거` 단계와 `label_promotion` 검사 | 완료 | 승격·최초 결속·형식 세 판정을 항목마다 전부 돌린다. **이탈 1건** — §이탈 D2 |
| 4 | 회귀 표본 4건 | 완료 | `ground-promotion`(1) · `-ok`(0) · `-empty`(0) · `-override-off`(1) |
| 5 | `GROUND-LABEL-PROMOTION` 등록 + Q5 정합 | 완료 | `born_from.blocking_axis` 를 두 규칙에 기입 |
| 6 | `commands/ground.md` (영어) | 완료 | 산출 경계·이름 검증·불활성 증거·GA4 contract 선행 |
| 7 | 템플릿 3종 (영어) | 완료 | 자기 규정 문장 고정 + 표 구조 |
| 8 | 누출 통제 + 조건 A 사전등록 | 완료 | 봉투와 사전등록을 다른 파일로. 조건 A 실행 **전에** 커밋(`079086b`) |
| 9 | `start.md`·`next.md` 연결 | 완료 | `0-근거` 행 · 승인 질의 명시 · `grounds_ref` 규정 |
| 10 | 조건 A 실행 | 완료 | 별도 컨텍스트 에이전트. 인용률 **0.0%** (0/8). `condition_a_status=invalidated-leak` |
| 11 | 조건 B 실행 (라운드 2회) | 완료 | 인용률 R1 **25.0%** → R2 **66.7%**. 이관 대조 일치. 차단 1회 재현 |
| 12 | dogfood 채점 1회 + PRD 기준선 기입 | 완료 | **이탈 1건 — 채점자가 사용자가 아니다.** §이탈 D3 |
| 13 | 판본 앵커 각인 | 완료 | Validation 7 통과 |

## 검증 결과

Validation 블록 23개(0~16 + 2b·5b·7b·9b·9c·9d)를 `set -e` + `expect_exit` 로 순서대로 돌려
**전부 통과**했다. 특기할 것 넷.

| # | 확인한 것 | 결과 |
|---|---|---|
| 1 | selftest 케이스 수와 지정 식별자 17개 | 30건 · `[T2a]`~`[T2e]` · `[GP1]`~`[GP12]` 전부 출력 |
| 9b | 운영 경로(`--work`)에서 `assertRulesSane` 조건 **셋 전부** exit 2 | 단계 불일치 · 최상위 `blocking_axis` · `stages` 키 집합 전부 exit 2 |
| 9c·9d | 이 계획이 막겠다고 한 fail-open 2건이 **운영 경로에서** 막는가 | 미지 검사 종류+block exit 1 · `off` override 무시 exit 1 |
| 12 | 실제 과제의 무근거 승격이 막힌 사본 재실행 | exit 1 |

**Validation 9 의 2번 케이스가 의도한 조건을 안 짚는다 — 기록해 둔다.** 계획이 준 테스트 데이터
`{id:'Y', blocking_axis:..., level:'block', ...}` 에는 `stage` 가 없어서, 최상위 `blocking_axis`
조건(3)에 닿기 전에 조건(1)(stage 가 `STAGE_ORDER` 에 없다)이 먼저 던진다. 가드는 발화하므로
9번은 통과하지만, **그 통과가 조건 (3)의 증명은 아니다.** 조건 (3)은 9b 의 두 번째 주입
(정상 stage + 최상위 `blocking_axis`)이 exit 2 로 실제 증명한다.

### Design Grounding

| 항목 | 값 |
|---|---|
| Verdict | `anchor_clean` |
| Mode | `enforce` |
| 렌더 delta | 없음 — 산출이 `.mjs`·`.json`·`.md` 다 |
| Advisories | 없음 |

### Design Finish

라우팅 오라클이 `clarify`·`distill`·`harden`·`optimize`·`polish` 를 `invoke` 로 냈으나 **다섯 건 전부
`recommended` 로 기록하고 호출하지 않았다.** 감지된 유일한 렌더 표면이 `.claude/cache/status.html`
이고, 그 파일은 이전 세션이 남긴 대시보드 생성물로 이 작업이 소유하지 않는다. 호출하면 소유하지
않은 생성물을 고치게 된다. 결과는 receipt 의 `impeccable_commands_routed` 에 그대로 restamp 했다.

## 변경 파일

| 파일 | 동작 | 태스크 |
|---|---|---|
| `.claude/prds/pccp-v0.prd.md` | UPDATE | 1, 12, 13 |
| `plugins/pccp/scripts/lint.mjs` | UPDATE | 2, 3 |
| `plugins/pccp/rules/rules.json` | UPDATE | 5 |
| `plugins/pccp/fixtures/ground-promotion/work.json` | CREATE | 4 |
| `plugins/pccp/fixtures/ground-promotion-ok/work.json` | CREATE | 4 |
| `plugins/pccp/fixtures/ground-empty/work.json` | CREATE | 4 |
| `plugins/pccp/fixtures/ground-override-off/work.json` | CREATE | 4 |
| `plugins/pccp/commands/ground.md` | CREATE | 6 |
| `plugins/pccp/commands/start.md` | UPDATE | 9 |
| `plugins/pccp/commands/next.md` | UPDATE | 9 |
| `plugins/pccp/templates/ground-ledger.md` | CREATE | 7 |
| `plugins/pccp/templates/measurement-contract.md` | CREATE | 7 |
| `plugins/pccp/templates/score-card.md` | CREATE | 7 |
| `docs/2026-09-01-fc-coupon-a-envelope.md` | CREATE | 8 |
| `docs/2026-09-01-fc-coupon-ab-leakage-control.md` | CREATE | 8 |
| `.pccp/fc-coupon-a/{work.json,ground.md,score.md}` | CREATE | 10, 12 |
| `.pccp/fc-coupon-b/{work.json,ground.md,score.md}` | CREATE | 11, 12 |
| `.pccp/fc-coupon-b/round1-grounds.json` | CREATE | 11 |
| `.pccp/fc-coupon-b/blocked-attempt/work.json` | CREATE | 11 |
| `.pccp/fc-coupon-b/approval-refusal.txt` | CREATE | 11 |

### 계획에 없던 파일 1건

`.pccp/fc-coupon-b/sources/service-evidence.md` — 조건 B 의 서비스 근거 원문 사본이다. `Files to
Change` 에 없다. 필요했던 이유: 서비스 원본이 이 저장소 **밖**(`insuniverse-temp`)에 있고,
`evidence_ref.source` 는 저장소 상대 POSIX 경로여야 한다. PRD §결정 기록 4 가 *"표본 원료 복사 vs
참조 → 복사(저장소 안 고정 경로), 원본이 바뀌면 회귀 표본이 죽는다"* 로 이미 정해 둔 처리다.

## 이탈

### D1 — `assertRulesSane` 에 네 번째 조건을 추가했다

계획은 조건 셋을 규정했다. 넷째를 넣었다: **`born_from.blocking_axis` 를 가진 규칙은 `level` 이
`block` 이어야 한다.**

이유: Task 2(b)의 override 하한은 `rule.level` 을 쓴다. 규칙집에서 그 규칙을 `warn` 으로 내려 두면
하한이 지킬 것이 없어 보호가 공회전한다. Codex 구현 게이트 R1 F4 가 지적했고 흡수했다. 새 검사
**장치**가 아니라 이미 있는 가드의 조건 한 줄이라 판정 규칙 3 과 충돌하지 않는다.

### D2 — `미상` + `evidence_ref` 부재를 형식 위반에서 뺐다

계획은 *"`kind` 가 `passage`·`query` 가 아닌 값은 위반"* 을 `kind` 와 무관하게 항상 적용하라고
읽힌다. 그대로 구현하면 **`evidence_ref` 자체가 없는 `미상` 항목이 위반**이 되어, 같은 계획의
*"`미상` 이 아닌데 증거가 없으면 위반"*(=`미상`은 증거를 요구하지 않는다)과 PRD §Scope 7 의 사실
0건 허용에 정면으로 부딪힌다.

해소: `evidence_ref` 가 **있으면** `kind`·`source` 를 fail-closed 로 본다. **없으면** 형식 위반이
아니라 결속 위반의 문제로 넘긴다 — 그래서 `미상` 은 통과하고 `실측 관측` 은 막힌다. selftest 에
두 케이스를 붙였다(`[GP*]` 번호는 계획이 못박았으므로 건드리지 않고 무번호로 추가).

### D3 — dogfood 채점자가 사용자가 아니다

계획은 *"확정된 3항목으로 A·B 산출물을 **사람이** 채점한다"* 로 규정했다. 채점한 것은 사용자가
아니라 **조건 B 산출물을 직접 만든 실행 모델**이다. 자기 산출물의 자기 채점이라 계획이 예상한
1인 자기 확증보다 한 단계 더 나쁘다. 두 `score.md` 의 머리에 이 사실을 박아 뒀고, 사용자가
점수를 고쳐 적는 것이 맞다. **Validation 은 이 이탈을 잡지 못한다** — 카드의 구조만 보기 때문이다.

### D4 — `lint.mjs` 진입부를 직접 실행 가드로 감쌌다

Validation 9 가 `import()` 로 모듈을 불러 `assertRulesSane` 을 직접 호출하는데, 진입부가 import
시점에 그대로 돌아 인자 없음으로 exit 2 로 죽었다. 계획에 없던 수정이고, export 의 목적(밖에서
검증)을 진입부가 깨고 있었다.

### D5 — 계획 본문의 주석 문구를 바꿨다

Validation 0 이 `/&&\s*!r\.error/` 를 소스에서 찾는데, 내가 쓴 **주석**이 그 리터럴을 담고 있어
"fail-open 이 안 닫혔다" 로 오탐했다. 계획이 예고한 진단 오탐이다(*"이름을 바꾸면 이 진단이 헛짚을
수 있고, 그때는 뒤 번호가 원래대로 잡는다"*). 주석 문구를 바꿔 해소했다. 집행 로직은 안 건드렸다.

## 실측 결과

### 인용률

| 구간 | 상위 라벨 / 전체 | 인용률 |
|---|---|---|
| 조건 A 라운드 1 | 0 / 8 | **0.0%** |
| 조건 B 라운드 1 | 2 / 8 | **25.0%** |
| 조건 B 라운드 2 | 6 / 9 | **66.7%** |

PRD `Success Metrics` 의 기준선은 **조건 B 라운드 1 의 25.0%** 로 기입했다. 조건 A 는 무효라
기준선이 될 수 없다.

### 조건 A 의 판정

`condition_a_status = invalidated-leak`. **누출이 탐지돼서가 아니다** — 사전등록의 누출 신호
L1~L5 를 산출물과 대조한 결과 **0/5** 로 미해당이었다. 무효 사유는 절차적이다: 격리 경계를
강제하지 못했다. 조건 A 를 돌린 것은 별도 프로세스가 아니라 오염된 오케스트레이터가 띄운 하위
에이전트이고, 읽기 금지는 허용목록 강제가 아니라 프롬프트의 지시였다. Codex 구현 게이트 R1 F6 이
같은 것을 지적했고, 통제 문서 §통제의 한계 4 가 이 경우 무효를 기본값으로 정해 뒀다.
하위 에이전트의 "허용목록 밖을 읽지 않았다" 는 자기보고는 증거로 쓰지 않았다(CLAUDE.md §9).

**A 가 무효여도 M1 완료 조건(라벨 분리·passage 결속·승격 거부)은 조건 B 만으로 충족된다.**

### dogfood 채점

| 항목 | 성격 | 조건 A | 조건 B | 차 |
|---|---|---|---|---|
| `서비스 정합` | 판별 | 1 | 5 | +4 |
| `근거 실재성` | 판별 | 3 | 4 | +1 |
| `두괄식 준수` | **대조군** | 3 | 4 | +1 |

판별 1번의 격차가 대조군보다 뚜렷하다. 다만 **대조군도 +1 움직였고**, 조건 B 는 라운드 2까지
돌았는데 조건 A 는 라운드 1에서 끝났다 — 라운드 수가 통제되지 않았다. 이 교란은 이번 실측이 못
걷어낸다. 그리고 조건 A 는 무효이므로 이 표는 참고 수치이지 판정이 아니다.

## 이 라운드가 하네스에서 실제로 발견한 것

1. **증거 종류를 바꾸는 것만으로 승격이 통과한다.** 조건 B 라운드 2의 `gb1`·`gb2`·`gb3` 은
   `passage` → `query` 로 증거를 교체해 `실측 관측` 으로 올라갔고 규칙은 통과시켰다. `norm()` 이
   다르기 때문이다. 그런데 **밑에 깔린 사실은 같은 문서의 같은 수치**다. 이번에는 원 문서가 GA4
   직접 조회 결과를 기록한 것이라 승격이 정당하지만, **정당성을 판정한 것은 사람이지 규칙이
   아니다.** 규칙이 막는 것은 "문자열이 같은 증거" 이지 "같은 출처의 다른 표현" 이 아니다.
2. **`approvals` 가 라운드를 구분하지 않는다.** 라운드 1의 `0-근거` 승인이 남아 있으면 라운드 2의
   같은 단계는 `approvals.some(a => a.stage === work.stage)` 를 자동 통과한다. `next.md` 가
   "중복은 재승인" 으로 규정했고 라운드 개념이 그 규정에 없다. 그래서 승인 거부 관측
   (`approval-refusal.txt`)은 라운드 1 진입 상태에서만 성립했다.
3. **`grounds_ref` 의 옳고 그름은 아무도 안 본다.** 배열인지와 끊어진 참조 유무까지가 판정이고,
   어느 근거가 어느 절에 맞는지는 의미 판정이라 규칙으로 만들지 않았다.
4. **Validation 9 의 2번 케이스가 의도한 조건을 안 짚는다** (위 §검증 결과).

넷 다 `.claude/plans/codex-findings-backlog.md` 로 이관할 후보이지, 이 계획에서 닫을 것이 아니다.

## 게이트 상태 — 공시

**`mccp-plan-codex` receipt 가 stale 하다.** 승인 봉인 해시는 `7709997b…` 인데 HEAD 시점의 계획이
이미 `fbe41700…` 였다. 승인 뒤 santa-loop 수정 4커밋(`eb03612`·`53ead94`·`0772ae0`·`474a43c`)이
본문을 고쳤고 그때 승인-판본 결속이 끊겼다. **이번 세션 이전 상태다.**

`/mccp:prp-implement` 2.5.7 은 여기서 Phase 3 진입 금지다. 사용자가 "드리프트 공시하고 진행" 을
선택해 진행했다. 그러므로:

- `/mccp:pr` 이 이 상태에서 막힐 수 있다. 막히면 `/mccp:plan <계획 경로>` 로 현재 본문에 대한
  승인 receipt 를 갱신한 뒤 재진입하는 것이 정규 복구다.
- Implement-Codex receipt 의 `codex_verdict` 는 `divergent` 로 정직하게 봉인돼 있다 — Codex 가
  `needs-attention` 을 냈고, 그중 F3 을 원장으로 이관했기 때문이다.

## 다음 단계

- [ ] 사용자가 `score.md` 두 장의 점수를 직접 고쳐 적는다 (D3)
- [ ] `/mccp:plan` 으로 계획 재승인 (게이트 드리프트 해소)
- [ ] 위 §발견 4건을 `codex-findings-backlog.md` 로 이관
