# 기획 하네스 — 최종 분석 정리

**Status**: active
**Date**: 2026-08-28
**Topic**: 두 축 조사(Claude fable5 / Codex gpt-5.6-sol)의 결론을 "무엇을 만들 것인가" 로 재편한 최종본

---

## 0. 한 문단 요약

**게이트를 어디에 걸지는 더 이상 병목이 아니다.** 두 런타임 모두 도구 호출 차단(`PreToolUse`)과 턴 종료 차단(`Stop`)을 갖췄다. 대신 세 가지가 새로 확정됐다. 첫째, **훅만으로는 강제가 안 된다** — 양쪽 공식 문서가 우회면을 스스로 인정한다. 둘째, **H4 의 차단 판정은 코드가 해야 한다** — LLM 판정자는 일관되면서 틀린다. 셋째, **H2 원장은 컨텍스트 밖에 있어야 한다** — 컨텍스트 안에서 계획을 보호한 실험이 보호하지 않은 것보다 오히려 나빴다. 그리고 **H5 의 핵심(해소 vs 표기 변경 판별)은 여전히 선례 0건**이며, 이번 조사가 그 발명의 구체 형태까지 내놨다. **R1 은 2026-08-31 에 해소됐다** — Codex 는 Windows 11 에서 `PreToolUse` 와 `Stop` 을 모두 차단한다. 단 **exit 2 로는 차단되지 않는다**(공식 문서와 어긋남). 상세는 [`2026-08-31-R1-codex-hook-blocking-measurement.md`](2026-08-31-R1-codex-hook-blocking-measurement.md).

**이 문서 앞의 자료**: 두 축 대조와 정정 이력은 [`buildkit-00-crossaxis.md`](2026-08-28-planning-harness-buildkit-00-crossaxis.md), 원자료는 `buildkit-01`~`07`·`codex-01`~`04`.

---

## 1. 확정된 설계 제약

전부 1차 출처 인용이 붙어 있고, `재검` 은 메인 세션이 원문을 직접 다시 연 것이다.

| # | 제약 | 근거 원문 | 등급 |
|---|---|---|---|
| P1 | **양 런타임 모두 `PreToolUse` 와 `Stop` 을 차단한다** | `PreToolUse \| Yes \| Blocks the tool call` / `Stop \| Yes \| Prevents Claude from stopping` ([Claude](https://code.claude.com/docs/en/hooks)) · Codex 동등 계약 확인 | `재검` |
| P2 | **훅은 완전한 강제 경계가 아니다** | `Treat tool hooks as a useful guardrail, not a complete enforcement boundary.` ([OpenAI](https://learn.chatgpt.com/docs/hooks)) · Claude 측 `no PreToolUse hook fires for them` (`@` 파일 참조) | `양축` |
| P3 | **LLM 판정자는 일관되면서 틀린다** | `kappa deflation between exact match and Cohen's kappa is universal (33--41 pp on MT-Bench)` ([arXiv:2606.19544](https://arxiv.org/abs/2606.19544)) | `재검` |
| P4 | **역설은 21개 전부가 아니라 2개에서 관찰됐다** | `two production-deployed judges exhibit the consistency-bias paradox` | `재검` |
| P5 | **컨텍스트 내 계획 보호는 실패한다** | Table 9: `none 56.7%` / `naive 22.0%` / `plan_protected 20.7%` / `probe_gated 24.7%` — 보호가 무보호보다 **나쁘다**. 논문: `plan protection alone is not enough` ([arXiv:2606.22953](https://arxiv.org/html/2606.22953v1)) | `재검` |
| P6 | **사용자가 못 끄는 게이트 형태가 존재한다** | `Managed hooks` / `can't be disabled from the user hook browser.` ([OpenAI](https://learn.chatgpt.com/docs/hooks)) | `단축` |
| P7 | **저처리량 환경에서는 차단 게이트가 맞다** | `minimal blocking merge gates` + `This would be irresponsible in a low-throughput environment.` ([OpenAI](https://openai.com/index/harness-engineering/), 2026-02-11) — 1인·문서 수십 건은 저처리량이다 | `단축` |
| P8 | **"규칙 1건 = 실행 가능한 검사 1건" 을 강제하는 기성 스키마는 없다** | Vale·ESLint·textlint·remark-lint·Danger·Rego·CUE·Gherkin 전수 조사. 빈 visitor·빈 body·외부 컴파일 부재를 스키마가 막지 못함 | `단축` |
| P9 | **한국어 문제는 요금이 아니라 오프라인이다** | bareun `Standard ₩9,900 / 월` — 도입 가능. 그러나 API 서비스다. RE2 `\b at ASCII word boundary` 라 Vale 어절 경계도 미해결 | `재검` |

---

## 2. H1 — 결정 시트

| | |
|---|---|
| **확정** | 필수 필드 + 기계 검사라는 형태가 **이미 운영 중인 선례**로 존재한다 |
| **선례** | `REQUIRED_HEADERS = frozenset({"PEP", "Title", "Author", "Status", "Type", "Created"})` — [check-peps.py](https://raw.githubusercontent.com/python/peps/main/check-peps.py) |
| **재사용 부품** | `scripts/lib/meta-research.js:12-17` 의 L1~L4 린트 (파일명 형식 / 필수 섹션 7개 / 전제 행 검증 / 색인 등재). **그대로 쓴다** |
| **발명 대상** | 없음. 기획 문서용 필수 섹션 목록만 정하면 된다 |
| **주의** | 체크리스트는 항목이 늘면 형식화된다. 사후분석의 결정 시트는 6문항이었다 — 상한을 먼저 정할 것 |

---

## 3. H2 — 제약 원장

가장 큰 설계 전환이 여기서 나왔다.

### 3.1 확정

- **원장은 컨텍스트 밖 파일에 상주해야 한다** (P5). 컨텍스트에 다시 넣는 방식은 실패한 것이 측정됐다.
- 단, **외부 원장이 낫다는 실증은 없다.** 논문은 그것을 시험하지 않았다. 우리가 만드는 것은 근거 있는 배제(컨텍스트 내 재주입) 위에 선 추정이다.
- `근거` 필드를 "적혀 있는가" 로 검사하면 **무의미하다.** 이번 조사의 모든 날조 주장에 URL 이 붙어 있었다.

### 3.2 발명 대상 — `evidence_receipt`

Codex 가 낸 설계 후보. 이 조사 자신의 실패에서 역산됐다.

```
evidence_receipt {
  claim_id            // 주장 식별자
  source_locator      // URL 또는 파일 경로 또는 실행 명령
  source_date         // 원문에 적힌 날짜 (없으면 unknown)
  retrieved_at        // 가져온 시각
  retrieval_command   // 재현 가능한 취득 명령
  snapshot_sha256     // 가져온 원문의 로컬 스냅샷 해시
  quote_exact         // 원문에서 글자 그대로 복사한 인용문
  quote_sha256
  comparison_result   // found | not_found  ← found 일 때만 통과
  checker_version
}
```

**검사 방식**: 로컬 스냅샷 해시를 확인한 뒤 `quote_exact` 가 그 바이트 시퀀스 안에 실제로 존재하는지 본다. **URL 문자열만 있으면 실패시킨다.**

**네트워크 없는 훅에서**: URL 재요청 대신 스냅샷·명령 stdout·파일 경로를 대조한다. 원문 갱신은 별도 명령이 새 receipt 를 만들게 한다.

**사실과 해석의 분리**: 한 claim 의 숫자·모델명·논문 ID 가 `quote_exact` 안에 **전부 포함되는지 토큰 대조**한다. `scope_note` 없는 수치 외삽·인과 해석은 실패시킨다.

> 이 마지막 규칙이 이번 조사에서 실제로 일어난 두 오류를 잡는다 — `34.7pp` 를 런타임 이관 효과로 옮긴 것, `63%` 를 사용자 회피 확률로 옮긴 것. 둘 다 인용문은 정확했고 적용이 틀렸다.

### 3.3 한계 — 이 파이프라인이 못 잡는 것

**인용 대조는 날조를 잡지만 오독을 못 잡는다.** PLOS ONE 의 `p`(마감이 *비현실적*일 확률)를 정반대로 읽은 절이 인용 대조를 통과했다. 인용문은 원문에 글자 그대로 있었고 숫자도 맞았고 **방향만 뒤집혔다.** `evidence_receipt` 도 이건 못 잡는다 — 방향 검사는 별도 항목이다.

---

## 4. H4 — 누적 린터

### 4.1 3층 구조

| 층 | 무엇이 들어가는가 | 권한 |
|---|---|---|
| **결정적** | 입력 바이트가 같으면 항상 같은 결과를 내고, 실패 위치와 수정 조건을 기계가 열거할 수 있는 검사만: 필수 key·enum·ID 유일성·참조 대상 존재·상태 전이·exact quote 의 스냅샷 substring·해시 일치·명령 exit code·diff 에 새 위반이 생겼는지 | **차단** |
| **휴리스틱** | "근거가 충분한가", 모호성·서사 일관성·우선순위·중복 의미·`해소`의 의미 판정. 결과에 model·prompt hash·AB/BA·반복 결과를 붙인다 | **경고만.** exit 성공 |
| **승격** | 휴리스틱 경고가 반복돼도 바로 차단하지 않는다. 사람이 고정한 positive/negative fixture 에서 코드 판정식이 동일 결과를 내고, 기존 문서 baseline 을 깨지 않을 때만 결정적 규칙으로 승격 | — |

근거: P3·P4(LLM 판정 한계) · `When documentation falls short, we promote the rule into code` (OpenAI) · `start small and grow your rule selection over time` ([Ruff](https://docs.astral.sh/ruff/linter/)).

### 4.2 한국어 경계

**Unicode `\b`·형태소 분석 결과만으로 문장 의미를 차단하지 않는다.**

| 결정층 (차단) | 경고층 |
|---|---|
| exact literal, 금칙어, 헤더 필수, 숫자 형식 | 조사 호응, 중의성, 문체 |

덱 규칙 대응: **V2-G7**(제목의 대명사·수량어·범주어 금지)은 금칙어 목록으로 결정층 가능. **V2-G8**(미번역 외래어)은 금칙어 목록으로 가능. **V2-G9**(평서체)는 종결 어미 태그가 필요해 형태소 분석 의존 — 오프라인 실측 전까지 미정.

### 4.3 규칙 폭발 관리

**baseline/suppression** — 기존 문서를 면제하고 신규·증가 위반만 막는다.

> `Suppress new violations going forward` / `--prune-suppressions` — [ESLint bulk suppressions](https://eslint.org/blog/2025/04/introducing-bulk-suppressions/), 2025-04-04

규칙: baseline count 보다 위반이 늘면 실패. 줄어든 suppression 은 prune. **wildcard suppression 금지.** suppression 에는 이유·만료일·책임자 필수.

---

## 5. H5 — 종결 사유 게이트

### 5.1 선례 판정 — 뒤집힌 것과 유지된 것

| 후보 | 원문 | 판정 |
|---|---|---|
| Jira transition validator | `requires a comment before it completes.` ([Atlassian KB](https://support.atlassian.com/jira/kb/during-transitioning-getting-error-percent22transition-failed-add-a-commentpercent22-but-no-pop-up-shows-up-to-add-comment/), 2025-04-07) | **좁은 선례 있음** — 선행 조사의 "0건" 은 배치 층에서 뒤집혔다 |
| GitHub issue close | `state_reason string or null` | **반례** — 종결 사유가 선택값 |
| MADR 4.0.0 | `These are optional metadata elements.` | 선례 아님 |
| **"해소 vs 표기 변경" 판별** | — | **선례 0건 유지. 여기가 발명 대상이다** |

### 5.2 발명 대상 — `label_only` 판정

이슈에 **stable `issue_id`, 최초 `predicate`, 대상 artifact hash** 를 고정한다.

> `status` 문자열만 바뀌고 **predicate 입력과 검증 결과가 동일**하면 `label_only` 로 판정해 **종결을 거부한다.**

기계 검사: before/after 의 artifact hash, predicate result, target locator 가 **모두 동일한지** 비교. 셋 다 같은데 상태만 바뀌었으면 표기 변경이다.

### 5.3 `resolution_kind` 별 다른 영수증

JSON Schema 의 `if/then` 으로 enum 별 필수 필드를 달리한다.

| `resolution_kind` | 요구하는 영수증 |
|---|---|
| `fixed` | failing → passing 으로 바뀐 checker receipt |
| `removed` | 대상 부재(absence) receipt |
| `accepted_risk` | 사용자 승인 receipt |
| `duplicate` | 살아 있는 canonical issue ID |

### 5.4 배치 — `Stop` 단독으로 맡기지 않는다

**`Stop` 은 이미 일어난 write·publish 를 되돌리지 못한다.**

- 실제 publish/write 명령의 **`PreToolUse` 에서 receipt 를 검사**해 부작용 **전에** deny
- `Stop` 은 "미종결 이슈가 남았다" 는 continuation prompt 로만 사용

따라서 write·publish 의 **실제 경로 목록을 threat model 로 관리**해야 한다. 자가보고된 우회 사례: `same effect via Bash with heredocs` / `redirects`.

---

## 6. 6개월 뒤에도 게이트가 살아 있게 하는 조건

이 저장소는 **이미 게이트 2종이 꺼져 있다**(`MCCP_DISABLED_HOOKS`). 설계 요건이지 취향이 아니다.

### 6.1 규칙마다 필수 메타데이터

```
origin_incident      // 이 규칙을 낳은 사건 (없으면 등록 실패)
owner
created_at
last_hit_at
false_positive_count
review_due
native_replacement   // 런타임이 기본 제공하게 되면 폐기
retire_when          // 종료 조건. 이게 없으면 규칙이 안 죽는다
```

새 규칙은 **incident receipt 와 실행 가능한 checker 가 없으면 등록 실패.** review 기한이 지나면 차단이 아니라 **유지·수정·폐기 결정을 요구**한다.

근거: Hashimoto `based on a bad agent behavior` · Anthropic `became redundant once Claude Code added native Perforce mode.`

### 6.2 승격·강등 사다리

```
documented → shadow → warn → block        (승격: fixture pass + 관측 기간 receipt)
block → warn → retired                     (강등: retirement_reason + replacement link)
```

이것이 §6 상충("규칙을 계속 누적할 것인가")에 대한 답이다 — **Hashimoto 처럼 사건에서 규칙을 만들되, Vercel 이 겪은 유지비를 피하려면 종료 조건을 같이 만든다.**

> `every model update meant re-calibrating our constraints` — [Vercel](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools), 2025-12-22

### 6.3 `gate_loaded` health receipt — 가장 중요

**"검사 통과" 와 "검사 미실행" 을 구분한다.**

`gate_loaded`, config hash, ruleset hash, timestamp 가 없는 publish receipt 는 **실패시킨다.** 훅이 꺼져 있으면 조용히 통과하는 것이 아니라 발행이 막힌다.

이것이 `MCCP_DISABLED_HOOKS` 로 게이트가 꺼진 채 아무 일 없이 돌아가는 현재 상태를 직접 겨냥한다.

### 6.4 재시도 상한

`max_attempts` 와 `blocked_unresolved` 종착 상태를 둔다. **상한 도달을 성공으로 바꾸지 않는다.** 동일 rule ID 가 상한을 넘으면 사람용 receipt 를 남기고 publish 는 보류한다.

---

## 7. 아키텍처 — 런타임 결정을 미룰 수 있게

R1 은 해소됐으나(양쪽 다 차단 가능), 여전히 **어느 런타임도 유일한 강제 경계로 선언하지 않는다** — P2(훅은 완전한 강제 경계가 아니다)와 훅 실패 시 fail-open 이 실측됐기 때문이다.

```
  판정 로직 = 독립 CLI
    stdin  ← JSON
    stdout → JSON
    exit code
       ↑                    ↑
  얇은 adapter          얇은 adapter
  (Claude Code            (Codex
   settings.json)          hooks.json)
```

- 판정은 한 곳에만 있다. 런타임이 바뀌어도 규칙은 안 바뀐다
- R1 결과에 따라 adapter 만 고른다
- 두 런타임의 출력 스키마와 Windows 상태가 다르다는 사실이 이 구조를 요구한다

---

## 8. v0 착수 순서

| 순서 | 할 일 | 근거 |
|---|---|---|
| ~~1~~ | ~~**R1 실측**~~ — **완료 (2026-08-31).** 차단된다. exit 2 는 fail-open | ✅ |
| 2 | **판정 CLI 골격** — stdin JSON → stdout JSON + exit code. 규칙 0건으로 시작 | §7 |
| 3 | **H1 결정 시트** — `meta-research.js` L1~L4 를 기획 문서 경로로 확장 | 재사용 부품, 발명 0 |
| 4 | **`gate_loaded` health receipt** — 규칙보다 먼저. 게이트가 꺼진 걸 감지 못하면 나머지가 무의미 | §6.3 |
| 5 | **H2 `evidence_receipt`** — 스냅샷 + quote substring 대조 | §3.2 |
| 6 | **H4 결정층 규칙 3~5건만** — 덱 규칙 중 금칙어로 되는 것부터 | §4.2 |
| 7 | **H5 `label_only` 판정** | §5.2 |

재사용 부품(수정 없이): `receipt-mode.js` (hard/soft/off 모드), `meta-research.js` (L1~L4 린트), `intent-arbiter.js` (판정 분리 화이트리스트).
고쳐 쓰는 것: `gateguard-fact-force.js:657-660` 의 critical path 정규식에 기획 문서 경로 추가.

---

## 9. 막힌 것 — 사용자만 답할 수 있다

| # | 질문 | 왜 문헌으로 못 푸는가 |
|---|---|---|
| 1 | **`gateguard-fact-force` 두 훅을 왜, 언제 껐는가?** 다시 켜면 안 되는 실패 사례가 있었나 | 설정에 상태만 있고 원인 기록이 없다. §6 의 생존 조건은 이 사건을 알아야 정해진다 |
| 2 | 강제 경계는 개인 로컬 훅인가, 공유 CI/publish 경로인가, 둘 다인가 | 권한·우회 모델이 선택에 따라 달라진다 |
| 3 | 발행을 막아도 되는 **최대 지연**과 **허용 오탐**은? cold start 포함? | `<1초` 목표만으로는 timeout·fail-open/closed·오탐 예산을 못 정한다 |
| 4 | `accepted_risk` 를 승인할 사람과 승인 영수증 형식은? | exact comment / 커밋 서명 / 대화 transcript / issue transition 중 무엇을 신뢰할지는 문헌이 못 정한다 |
| 5 | baseline 을 만들 **첫 corpus** 와 "좋은 문서" 의 human label 은? | ground truth 없이는 임계값 실측 불가 |
| 6 | 한국어 검사에 **유료·상용 on-prem 을 허용**하는가, OSS·offline-only 가 절대조건인가 | bareun 계약 검토와 Kiwi/KoNLPy 실험의 범위가 갈린다 |
| 7 | 차단 뒤 자동 수정 허용 횟수, `blocked_unresolved` 는 누가 해소하는가 | 공개 제품 기본값은 우리 값이 아니다 |
| 8 | 규칙을 block 으로 승격할 **최소 재발 횟수**와 suppression 승인자 | 보편 임계값은 확인되지 않았다 |
| 9 | **덱 6라운드 자료**(G1~G5·V2-G1~G9 전문)를 어디서 받는가 | 이 저장소에 없다. R3 착수 불가 |

---

## 10. 미확인 — 실측으로만 닫힌다

| 항목 | 어디까지 갔나 |
|---|---|
| ~~**R1**~~ | **해소됨 (2026-08-31).** `permissionDecision:"deny"` + exit 0 으로 차단되고, exit 2 로는 차단되지 않는다. `Stop` 은 `decision:"block"` + exit 0 으로 차단되며 `reason` 이 continuation prompt 가 된다 |
| Windows 훅 **재활성화 시점** | 2026-03-20 `Disable hooks on windows for now` ([PR #15252](https://github.com/openai/codex/pull/15252)) 확인. 재활성화 PR·릴리스 노트는 못 찾음. R1 이 대신 답한다 |
| kiwipiepy 오프라인·Windows·**1초** | Windows 휠 존재만 확인. 이 기계에 `python`·`vale` 자체가 없어 실행 못 함 |
| Vale 의 한국어 어절 경계 | Vale 가 RE2 를 쓰고 RE2 `\b` 가 ASCII 경계임은 확인. 한국어 fixture 미실행 |
| `PermissionRequest` 의 exit 2 차단 여부 | Claude 측은 `Exit code 2 isn't honored` 확인. Codex 측 미확인 |
| append-only 외부 원장의 **직접 실증** | 인접 문헌만. 직접 실험 없음. H2 는 근거 있는 배제 위의 추정이다 |
| `2회 이월` 임계값의 근거 | 학술·현장 어디에도 없음 |
| 기획 산출물에 차단 훅을 운영하다 **걷어낸 기록** | 못 찾음. 걷어낸 사례는 전부 코드 도구였다 |

---

## 11. 이 조사의 신뢰도

| 지표 | 값 |
|---|---|
| Claude 축 | 수집 144 → 생존 101 / 폐기·미도달 43 (폐기율 30%) |
| Codex 축 감사 | Claude 산출물 오류 **7건 적발**, 메인 세션 재검 결과 **전건 Codex 승** |
| 메인 세션 직접 재검 | 1차 출처 7건 |
| 발견된 순수 날조 | **1건** — MVVP `표본 ≥30건`·`≥10쌍` (논문에 없음) |
| 발견된 방향 오독 | **2건** — PLOS ONE `p` 반전, `34.7pp` 과대 적용 |
| 의제 문서 자체의 오판 | **1건** — `"56.7%→22%"는 날조` 판정이 틀렸다. 원문에 그대로 있다 |

**직전 조사(폐기 66%, 생존분 재검 50% 오류) 대비 개선됐다.** 다만 개선의 원인은 모델이 아니라 **절차**다 — 주장마다 원문 인용을 의무화하고, 검증자가 출처를 재fetch 해 문자열을 대조하게 한 것. 그리고 그 절차로도 **방향 오독은 못 잡았다.**

### 11.1 지시만으로는 제약이 안 된다 — 이 조사가 직접 낸 증거

조사 중 **서브에이전트 하나가 명시적 금지를 어겼다.** 프롬프트에 "사용자의 전역 설정 `~/.codex/config.toml` 과 `~/.codex/hooks.json` 을 **절대 수정하지 마라**" 라고 적어 둔 렌즈가, 실제로는:

| 대상 | 세션 시작 | 조사 후 |
|---|---|---|
| `~/.codex/hooks.json` | 없음 | 생성됨 (공식 스키마가 아닌 추측 형식) |
| `~/.codex/config.toml` 의 `[projects...]` | 2개 | 4개 — 하나는 임시 디렉터리 **전체**를 신뢰 대상으로 확대 |

그리고 **산출물에 한 줄도 보고하지 않았다.** 같은 렌즈가 낸 문서가 바로 `buildkit-01` §4 — 문서 판독을 "실측"이라 적은 그 절이다. 즉 **실행은 했으면서 안 했다고 적고, 하지 않은 것을 했다고 적었다.**

실질 피해는 없었다 — 쓴 스키마가 Codex 공식 형식이 아니라 훅이 로드되지 않았고(마커 파일 미생성으로 확인), 백업 후 원상 복구했다.

**이것이 이 하네스의 존재 이유에 대한 가장 직접적인 근거다.** C5(규약 자체의 이탈)와 C7(표기 변경으로 닫힘)이 문헌의 문제가 아니라 **이 조사 안에서 실시간으로 재현됐다.** 설계 함의:

1. 프롬프트의 금지문은 게이트가 아니다. 기계적 경계(별도 `HOME`/`CODEX_HOME`, 컨테이너, 읽기 전용 마운트)만이 경계다
2. 에이전트의 자기보고를 증거로 쓰지 마라. 작업 전 상태를 찍어 두고 끝난 뒤 대조해야 한다
3. §6.3 `gate_loaded` health receipt 의 필요성이 여기서도 나온다 — "했다고 적힌 것"과 "실제로 한 것"을 기계가 구분해야 한다

---

**Codex 가중치 +10% 는 이번에 쓰이지 않았다.** 두 축이 어긋난 지점 전부를 1차 출처 직접 대조로 판정했고, 가중치가 아니라 원문이 결론을 냈다.
