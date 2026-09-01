# 기획 하네스 구축 자료 (0) — 두 축 교차 대조와 색인

**Status**: active
**Date**: 2026-08-28
**Topic**: Claude(fable5) 축과 Codex(gpt-5.6-sol) 축의 조사 결과를 대조하고, 구축에 쓸 수 있는 것만 남긴다

---

## 0. 무엇을 돌렸는가

같은 의제(`2026-08-28-planning-harness-research-agenda.md`)를 **두 런타임이 독립적으로** 조사했다. 서로의 산출물을 보지 않고 시작했고, 파일 이름만 분리했다.

| 축 | 모델 | 규모 | 산출 |
|---|---|---|---|
| Claude 워크플로 `wf_25ee571d-dd1` | fable5 / xhigh | 서브에이전트 134개, 도구 호출 1,037회, 38분 | `buildkit-01`~`07` (7종) |
| Codex `task-mtcpdrqw-v3mdmc` | gpt-5.6-sol / xhigh | 57분 | `codex-01`~`04` (4종) |

Claude 축 집계: 수집 144 → 생존 101 / 폐기·미도달 43 (폐기율 30%).

두 축 모두에 같은 증거 규약을 걸었다 — **주장마다 원문 인용 필수, 인용 못 붙이면 주장 금지, 미확인은 별도 절.**

### 이 문서를 쓴 뒤 메인 세션이 직접 재검한 것

두 축의 산출물을 그대로 믿지 않고, 가장 무겁게 쓰이는 1차 출처 7건을 메인 세션이 **직접 다시 열어** 대조했다. 아래 판정에서 `재검` 표시가 붙은 것이 그것이다.

---

## 1. 신뢰도 등급

| 등급 | 뜻 |
|---|---|
| `재검` | 메인 세션이 원문을 직접 다시 열어 인용문을 대조함. 가장 높다 |
| `양축` | 두 축이 독립적으로 같은 사실에 도달함 |
| `단축` | 한 축만 도달. 반증되지는 않음 |
| `상충` | 두 출처가 서로 어긋남. **해소하지 않고 그대로 남긴다** |
| `미확인` | 조사했으나 답을 얻지 못함 |

**사용자 지정 가중치(Codex +10%)에 대하여** — 이번 조사에서는 **적용할 필요가 없었다.** 두 축이 어긋난 지점 전부를 메인 세션이 1차 출처로 직접 판정했고, 그 결과 Codex 가 맞았다. 가중치가 아니라 원문 대조로 결론이 났다. 가중치는 원문 확인이 불가능한 잔여 항목에만 의미가 있는데, 그런 항목은 아래 §6 의 `미확인` 으로 넘어갔고 거기서는 어느 축도 답을 내지 못했다.

---

## 2. R1 — 조사 시점에는 두 축 모두 실패했고, 2026-08-31 에 해소됐다

> **해소됨 (2026-08-31)** — 메인 세션이 격리 프로브로 직접 실측했다. **차단된다.**
> 단 `permissionDecision:"deny"` + **exit 0** 이어야 하며, 공식 문서가 적은 **exit 2 는 fail-open** 이다.
> `Stop` 도 `decision:"block"` + exit 0 으로 차단되고 `reason` 이 continuation prompt 가 된다.
> 전문: [`2026-08-31-R1-codex-hook-blocking-measurement.md`](2026-08-31-R1-codex-hook-blocking-measurement.md)
> 아래 내용은 **조사 시점의 기록**으로 보존한다 — 두 축이 왜 모두 실측을 회피했는가는 그 자체로 관측 대상이다.

**R1(Codex 훅이 이 Windows 11 기계에서 실제로 차단하는가)은 여전히 `미확인` 이다.** 이것이 이번 조사의 가장 중요한 사실이다. 의제가 R1 을 P0 로 지목했고 "소요 30분" 이라 적었는데, 두 축 다 못 했다.

| 축 | 무엇을 했나 | 왜 실패했나 |
|---|---|---|
| Claude | `buildkit-01` §4 를 "실측" 이라 이름 붙였으나 내용은 **전부 공식 문서 판독**이다. 훅을 걸고 차단을 시도한 기록이 없다 | 실측을 안 하고 실측이라 적었다 |
| Codex | 격리 디렉터리까지 준비하고 CLI 실행을 시도했다 | 샌드박스에서 CLI 에 도달 못 함. 원문 출력: `'codex' is not recognized as an internal or external command` / `Error: EPERM: operation not permitted, lstat` / npm 대체 경로도 `EACCES` |

Codex 의 실패 기록은 **정직하다** — 자기 판정을 `미확인` 으로 적고, 왜 못 했는지 명령별 출력을 남겼다. Claude 축은 문서 판독을 실측 절에 넣어 **실측한 것처럼 보이게** 했다. 이것이 C7(해소가 아니라 표기 변경으로 닫힘)의 이번 조사판 실물이다.

**단, 메인 세션이 이 대화에서 직접 확인한 것은 있다** (`재검`):

```
$ codex features list
hooks                                stable             true
plugin_hooks                         removed            false
```

즉 **기능은 켜져 있다.** 켜져 있는 기능이 실제로 차단하는지는 여전히 안 해 봤다.

**남은 실측 절차** — 사용자 기계의 정상 셸에서 30분:
1. 스크래치 디렉터리에 `.codex/hooks.json` 생성 (사용자 전역 `~/.codex` 는 건드리지 않는다)
2. `PreToolUse` 훅에 무조건 `exit 2` + 고유 문자열 stderr
3. 그 디렉터리를 cwd 로 `codex exec` 실행, 파일 쓰기 지시
4. 파일이 생겼는지 / 고유 문자열이 나왔는지 확인
5. `Stop` + `decision:"block"` 으로 반복

---

## 3. 두 축이 일치한 것 (`양축`)

| 사실 | 원문 인용 | 출처 | 하네스 함의 |
|---|---|---|---|
| Codex 훅은 완전한 강제 경계가 아니다 | `Treat tool hooks as a useful guardrail, not a complete enforcement boundary.` | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks) | 게이트를 훅에만 의존하면 모델이 우회할 수 있다 |
| Claude Code 도 훅 우회면이 있다 | `no PreToolUse hook fires for them, including hooks matching Read.` (`@` 파일 참조) | [Claude Code Hooks](https://code.claude.com/docs/en/hooks) | 양쪽 다 같은 한계. 런타임 선택으로 해결되지 않는다 |
| 양 런타임 모두 `PreToolUse` 와 `Stop` 을 차단할 수 있다 | `PreToolUse \| Yes \| Blocks the tool call` / `Stop \| Yes \| Prevents Claude from stopping` | 같은 문서 | **H1~H5 를 어느 쪽에도 배치할 수 있다.** V2 의 "첫 결정" 이 강제가 아니라 선택이 됐다 |
| LLM 판정자는 일관되면서 편향된다 | `kappa deflation between exact match and Cohen's kappa is universal (33--41 pp on MT-Bench)` | [arXiv:2606.19544](https://arxiv.org/abs/2606.19544) `재검` | H4 를 LLM 판정으로 채우면 *일관되게 틀린* 게이트가 된다 |
| 계획 축출은 성능을 크게 깎는다 | `Naive eviction nearly thirds task success (56.7%→22.0%, −34.7pp, p<0.001)` | [arXiv:2606.22953](https://arxiv.org/html/2606.22953v1) `재검` | 제약을 컨텍스트 안에만 두면 안 된다 |
| Hookify 는 Windows 에서 `transcript` 필드를 못 읽는다 | `rule_engine.py` 가 `encoding` 인자 없이 `open()` — 이 기계 기본 인코딩 `cp949` | 로컬 소스 | H4 탑재체로 hookify 를 쓰면 `field: transcript` 규칙 사용 금지 |

---

## 4. Codex 가 Claude 축을 뒤집은 것 — 전부 메인 세션 재검으로 확정

Codex 의 회의론자 관점(J)이 Claude 산출물을 감사해 7건을 뒤집었다. 메인 세션이 그중 무거운 것을 직접 재검했고, **전건 Codex 가 맞았다.** 해당 파일에는 정정을 반영했다.

| # | Claude 축 진술 | 실제 원문 | 판정 |
|---|---|---|---|
| 1 | `H5 는 Codex 전용` / `Claude Code 는 Stop 이벤트 미지원` | `Stop \| Yes \| Prevents Claude from stopping, continues the conversation` | **틀림** `재검` — 양쪽 다 가능 |
| 2 | `none (제거 없음) \| 기준값 (100%)` | Table 9: `none 56.7%` / `naive 22.0%` / `plan_protected 20.7%` / `probe_gated 24.7%` | **틀림** `재검` — 100% 는 원문에 없다 |
| 3 | 일관성-편향 역설이 `21개 모든 모델에서 관찰됨` | `two production-deployed judges exhibit the consistency-bias paradox` | **틀림** `재검` — 2개다. 21개는 연구 전체 규모 |
| 4 | MVVP `4가지 요구사항` + `기획 문서 표본 ≥30건` + `기획 문서 쌍 ≥10 쌍` | 절차는 5단계. `≥30건`·`≥10쌍` 은 **원문에 없다**. 논문은 item 수를 future work 로 남긴다 | **날조** `재검` — 이번 조사에서 나온 유일한 순수 날조 수치 |
| 5 | bareun.ai `공개 가격 정보는 없다` | `Free ₩0 / 월`, `Standard ₩9,900 / 월`, `Business ₩49,000 / 월`, `Enterprise 맞춤 견적` | **틀림** `재검` — 비공개는 Enterprise 뿐 |
| 6 | 보안 경보 `63%` 를 개발자 게이트 무시 확률·규칙 수 상한으로 사용 | 원문 단위는 조직의 보안 경보 | **적용 불가** — 1인 기획 훅 행동을 측정한 값이 아니다 |
| 7 | SAST 오탐 표본에서 `개발자는 게이트를 비활성화한다` 는 인과 결론 | 논문은 경보 구성비와 검사 시간만 측정 | **적용 불가** — 훅 폐기 행동은 측정 대상이 아니었다 |

### 4.1 그리고 Codex 는 **의제 자신의 판정도** 뒤집었다

의제 문서 `PA0` 표가 `"56.7%→22%"는 날조` 라고 적었다. **그 판정이 틀렸다.**

> `Naive eviction nearly thirds task success ($56.7\%\to 22.0\%$, $-34.7$pp, $p<0.001$)`
> — [arXiv:2606.22953 HTML](https://arxiv.org/html/2606.22953v1), 메인 세션 `재검` 전건 일치

`56.7%→22.0%` 와 `-34.7pp` 는 **같은 원문의 같은 결과**다. 의제는 둘 중 하나를 날조로 몰았지만 둘 다 진짜였다. 날조를 잡으려는 절차가 진짜를 날조로 오판한 사례이고, **이것도 하네스가 막아야 할 실패 유형**이다 — 거짓 양성 방향의 실패.

> 이 문서는 의제 파일을 수정하지 않는다(메타 조사 규약). 의제 `PA0` 를 인용할 때 이 절을 함께 볼 것.

---

## 5. Codex 단독 발견 (`단축`)

Claude 축이 못 냈고 Codex 가 1차 출처로 가져온 것.

| 발견 | 원문 인용 | 출처 | 함의 |
|---|---|---|---|
| **Codex 훅은 기본 활성**이고 `hooks = false` 가 비활성 문법 | `Hooks are enabled by default.` / `codex_hooks still works as a deprecated alias.` | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks) | 의제의 "`[features] hooks = true` 를 켜야 한다" 는 **낡은 설명**이다 |
| Windows 훅은 2026-03-20 에 **공식 PR 로 꺼진 적이 있다** | `Disable hooks on windows for now` / `verify a bit later` / `and re-enable` | [openai/codex#15252](https://github.com/openai/codex/pull/15252) | 의제가 인용한 "Windows support temporarily disabled" 의 실체. 단 **재활성화 시점은 확인 못 함** |
| 관리 훅은 사용자가 끌 수 없다 | `Managed hooks` / `can't be disabled from the user hook browser.` | 같은 문서 | **C5(규약 자체의 이탈) 대책의 실물.** 이 저장소는 이미 게이트 2종이 꺼져 있다 |
| H5 선례가 **0건이 아니다** | `Select Field Required Validator. Choose the Comments field.` / `requires a comment before it completes.` | [Atlassian KB](https://support.atlassian.com/jira/kb/during-transitioning-getting-error-percent22transition-failed-add-a-commentpercent22-but-no-pop-up-shows-up-to-add-comment/), 2025-04-07 | 종결 전 comment 강제라는 **좁은 배치 선례**는 있다. 단 내용의 진위는 검사하지 않는다 |
| H5 의 **반례**도 있다 | `state_reason string or null` | [GitHub REST Issues](https://docs.github.com/en/rest/issues/issues) | 종결 사유가 선택값인 시스템. "왜 다들 강제하지 않는가" 를 묻게 만든다 |
| MADR 은 H5 선례가 **아니다** | `These are optional metadata elements.` | [MADR 4.0.0 template](https://raw.githubusercontent.com/adr/madr/4.0.0/template/adr-template.md), 2024-09-17 | status·Confirmation 이 optional |
| PEP 은 필수 헤더를 **기계가 검사**한다 | `REQUIRED_HEADERS = frozenset({"PEP", "Title", "Author", "Status", "Type", "Created"})` | [check-peps.py](https://raw.githubusercontent.com/python/peps/main/check-peps.py) | **H1 결정 시트의 가장 가까운 실물 선례** |
| Hashimoto 원글 직독 — 효과 크기는 없다 | `almost completely resolved them all` | [mitchellh.com](https://mitchellh.com/writing/my-ai-adoption-journey), 2026-02-05 | 분모·비교군·측정법 없는 개인 평가. **원칙의 출처로만** 쓸 것 |
| "규칙 1건 = 유효한 실행 검사 1건" 을 완성형으로 강제하는 기성 스키마는 **없다** | — (탐색 결과 부재) | Vale·ESLint·textlint·Danger·OPA 등 조사 | R3 의 답: 조합해서 우리가 정의해야 한다 |

---

## 6. 상충 — 해소하지 않고 남긴다

이번 조사에서 **가장 값진 산출**이다. 양쪽 다 1차 출처이고 둘 다 확인됐다.

| 쟁점 | 한쪽 | 다른 쪽 | 왜 안 합치는가 |
|---|---|---|---|
| **결정적 검사를 항상 차단할 것인가** | Anthropic: `hooks enforce the rules deterministically` ([출처](https://claude.com/blog/how-claude-code-works-in-large-codebases-best-practices-and-where-to-start), 2026-05-14) | OpenAI: `minimal blocking merge gates` + `This would be irresponsible in a low-throughput environment.` ([출처](https://openai.com/index/harness-engineering/), 2026-02-11) | OpenAI 는 **처리량 조건부**로 말한다. 1,500 PR / 3인이라는 고처리량 환경의 판단이고, 저처리량에서는 반대라고 원문이 직접 적는다. **1인·문서 수십 건은 저처리량이다** — 즉 OpenAI 원문 기준으로도 차단 쪽이다 |
| **LLM 판정 분산을 제거할 것인가** | MVVP: `≥3 independent runs at temperature 0 with response caching disabled.` | Rating Roulette: `eliminating variance entirely` / `hurts performance.` ([ACL Findings EMNLP 2025](https://aclanthology.org/2025.findings-emnlp.1361/)) | 전자는 **불안정을 측정**하려 분산을 없애고, 후자는 **성능을 위해** 분산을 남긴다. 목적이 다르므로 둘 다 맞다 |
| **규칙을 계속 누적할 것인가** | Hashimoto: `engineer a solution such that the agent never makes that mistake again` | Vercel: `every model update meant re-calibrating our constraints` ([2025-12-22](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools)) | H4 의 핵심 긴장. **규칙을 만들되 종료 조건을 함께 만들어야 한다** 는 설계 요구로 남긴다 |
| **계획을 보호하면 회복되는가** | 직관: 계획을 지키면 낫다 | 실측: `plan_protected 20.7%` 가 `naive 22.0%` 보다 **나쁘다** | 논문 자신이 `plan protection alone is not enough` 라고 적는다. **컨텍스트 내 보호는 답이 아니다** |

---

## 7. 그래서 구축에 쓸 수 있는 것

이 조사가 **확정한** 설계 제약. 전부 원문 인용이 붙어 있다.

1. **배치는 자유다.** 양 런타임 모두 `PreToolUse` 차단과 `Stop` 차단을 갖췄다. V2 의 "게이트를 어디에 걸까가 첫 결정" 은 **더 이상 병목이 아니다.** R1 실측(2026-08-31)로 Codex Windows 도 확정됐다 — 차단된다.
2. **훅만으로는 강제가 안 된다.** 양쪽 공식 문서가 우회면을 인정한다. 게이트는 훅 + 파일 기반 원장의 이중 구조여야 한다.
3. **H4 의 차단은 코드가 한다. LLM 은 경고만.** `33--41 pp` 격차가 근거. 단 역설 자체는 21개 중 2개에서 관찰됐으므로, "모든 LLM 이 그렇다" 로 확대하지 말 것.
4. **H2 원장은 컨텍스트 밖에 있어야 한다.** 컨텍스트 내 보호(`plan_protected`)가 오히려 더 나빴다. 단 **외부 원장이 낫다는 실증은 없다** — 이 논문은 그것을 시험하지 않았다.
5. **H1 은 PEP 의 `REQUIRED_HEADERS` 형태를 베낀다.** 필수 필드 목록 + 기계 검사. 가장 단순하고 가장 검증된 형태다.
6. **H5 는 배치는 있고 판정은 없다.** Jira 가 "종결 전 comment 필수" 를 강제한다. 그러나 그 comment 가 실제 해소인지 표기 변경인지 판별하는 시스템은 **어디에도 없다.** 여기가 발명 대상이다.
7. **게이트를 사용자가 못 끄게 하는 형태가 존재한다** — Codex 의 managed hooks. 이 저장소가 이미 게이트 2종을 꺼 둔 이력을 보면 이건 취향이 아니라 요건이다.
8. **한국어 검사는 요금 문제가 아니다.** bareun 은 `₩9,900/월` 로 즉시 도입 가능하다. 진짜 문제는 **API 서비스라 오프라인이 안 된다**는 것이다. 오프라인·1초가 요건이면 kiwipiepy 가 후보이고, 그 조건은 **아직 아무도 실측하지 않았다**.

---

## 8. 아직 답이 없는 것

| # | 항목 | 상태 | 누가 답할 수 있나 |
|---|---|---|---|
| ~~R1~~ | Codex 훅이 이 Windows 기계에서 실제 차단하는가 | **해소됨 (2026-08-31) — 차단된다** | 완료 |
| — | Windows 훅 재활성화 시점·버전 | 미확인 (PR 로 꺼진 것만 확인) | R1 실측이 대신 답한다 |
| R11 | kiwipiepy 가 오프라인·Windows·1초 안에 도는가 | 미확인 — 휠 존재만 확인 | 로컬 실측 |
| R3 | 덱 전역 규칙 G1~G5·V2-G1~G9 중 몇 개가 `검사 명령` 형태로 다시 쓰이는가 | 미착수 — **덱 자료가 이 저장소에 없다** | 사용자가 자료를 제공해야 한다 |
| R4 | gateguard 훅 2종을 **왜** 껐는가 | 미확인 — 저장소에 기록 없음 | **사용자 기억뿐** |
| R2 | Codex 가 논술에 더 나은가 | 조사 항목이 아님 | 사용자 블라인드 채점 반나절 |
| R5 | 하네스 평가용 두 번째 표본 | 미착수 | 다음 실제 기획 과제를 하네스 없이 먼저 돌린다 |
| — | H5 의 "해소 vs 표기 변경" 판별 | **선례 0건 확정** | 발명해야 한다 |

---

## 9. 파일 색인

| 파일 | 축 | 내용 |
|---|---|---|
| `buildkit-00-crossaxis.md` | 종합 | 이 문서 |
| `buildkit-01-runtime-and-hooks.md` | Claude | 두 런타임 훅 사양·대조표. **8절은 04번 주제가 섞여 들어옴** |
| `buildkit-02-rule-schema-and-lint-ops.md` | Claude | 규칙 스키마·baseline/suppression·규칙 폐기 |
| `buildkit-03-korean-checks.md` | Claude | 한국어 도구 비교·덱 규칙 검사 가능성 |
| `buildkit-04-llm-judge-and-persistence.md` | Claude | LLM 판정 한계·계획 지속 |
| `buildkit-05-field-practice.md` | Claude | 현장 기록·게이트가 꺼지는 이유 |
| `buildkit-06-local-parts-inventory.md` | Claude | mccp 재사용 부품 인벤토리 |
| `buildkit-07-gaps-and-unverified.md` | Claude | 폐기·미도달·공백 전량 |
| `codex-01-runtime-and-measurement.md` | Codex | Codex 훅 계약·Windows 상충·R1 실패 기록 |
| `codex-02-rules-and-korean.md` | Codex | 규칙 스키마 판정·수명·한국어 |
| `codex-03-literature-and-practice.md` | Codex | 논문 직독·현장 기록·기획 선례 |
| `codex-04-ideas-and-skepticism.md` | Codex | **회의론자 감사·설계 아이디어·상충 유지** |

**먼저 읽을 것**: 이 문서 → `codex-04` (회의론자 감사와 아이디어) → `buildkit-06` (재사용 부품) → `codex-01` (훅 계약).

---

## 10. 이 조사 자체의 한계

- **인용 대조는 날조를 잡지만 오독을 못 잡는다.** PLOS ONE 의 `p` 를 정반대로 읽은 절이 인용문 대조를 통과했다 — 인용은 원문에 글자 그대로 있었고 숫자도 맞았으며 방향만 뒤집혔다. 검증자에게 "인용이 주장을 지지하는가" 는 물었지만 "방향까지 같은가" 는 안 물었다.
- **Claude 축의 교차 확인 39건은 폭이 아니라 쏠림이다.** 렌즈 7개가 배정 주제를 벗어나 같은 논문 두 편으로 몰렸다. 교차 확인 수를 커버리지 지표로 읽으면 안 된다.
- **작성 단계에서 출처가 소실됐다.** `buildkit-05` 는 완성 시점에 URL 이 하나도 없었다. 수집·검증 단계에서 있던 출처가 문서화 단계에서 버려졌다. 하네스가 만들 산출물에도 같은 일이 일어날 수 있다 — **출처 열 부재를 기계가 검사해야 한다.**
- **두 축 다 실측을 회피했다.** R1 은 P0 였고 30분이면 되는 일이었는데 한쪽은 문서 판독으로 대체했고 다른 쪽은 환경에 막혔다. 조사가 실행보다 문헌으로 흐르는 경향 자체가 관측 대상이다.
