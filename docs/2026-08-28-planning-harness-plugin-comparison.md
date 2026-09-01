# 기획용 하네스 외부 plugin 비교 — 게이트의 내용이 아니라 배치가 갈린다

**Status**: research (미적용 — 구현하지 않는다)
**Date**: 2026-08-28
**대상**: 에이전트 하네스에 설치되는 plugin 14건 (Claude Code plugin 규격 12건 + 비규격 2건)
**증거**: 로컬 marketplace 클론 직독 · `gh api` 실측(star·트리·파일 내용) · 검증기 소스 직독 · 이 기계에서의 실행 실측 1건
**격자**: `2026-08-28-planning-rework-postmortem.md` 의 원인 C1~C7 · 하네스 사양 H1~H5
**선행**: `2026-08-28-planning-harness-prior-art.md` (저장소·프레임워크 18건 조사) — 이 문서는 그 후속이고, 일부를 정정한다
**목적**: 선행 조사가 "발명해야 한다"고 판정한 자리를 plugin 층이 이미 메웠는지 가른다

---

## 0. 요약

**결론: plugin 층에서 새로 얻을 것은 게이트의 *내용*이지 *배치*가 아니다. 배치는 이 저장소가 이미 이 생태계에서 가장 강하다.**

선행 조사 §6.3의 결론은 "어려운 건 게이트를 건너뛸 수 없게 만드는 것이고, 그건 코드가 아니라 배치의 문제다"였다.
plugin 규격은 그 배치 수단(`hooks.json`)을 표준으로 제공한다. 그런데 **기획용 plugin 중 그 수단을 쓰는 것이 사실상 없다.**

| 측정 | 값 |
|---|---|
| Anthropic 공식 marketplace 카탈로그 | 286건 |
| 그중 로컬에 실물이 있는 것 | 54건 (1st-party 39 + external 15) |
| `hooks/` 를 싣는 것 | **6건** (전부 1st-party) |
| 그 6건 중 기획 관련 | **0건** |
| wshobson/agents marketplace plugin | 91건 |
| 그중 `hooks/` 를 싣는 것 | **2건** (`protect-mcp` · `review-agent-governance` — 둘 다 발행 행위 통제, 기획 아님) |
| obra/superpowers (star 278,746) 훅 | SessionStart 1개 — **주입용, 차단 아님** |
| mattpocock/skills (star 239,416) 훅 | **0개** |
| BMAD-METHOD plugin v6.11.0 훅 | **0개** (skill 25개) |
| OpenSpec skill 12개 훅 | **0개** (단 skill이 `openspec` CLI 검증기로 라우팅됨) |
| **이 저장소의 mccp 1.33.1** | **훅 29개 / 이벤트 8종** (PreToolUse 차단 게이트 포함) |

즉 **기획 plugin 시장 전체가 프롬프트 층에 있고, 훅 층은 비어 있다.**
반대로 이 저장소는 훅 층은 채웠는데 그 훅이 검사하는 것이 코드 품질이지 기획 문서 본문이 아니다.
**두 쪽의 공백이 정확히 상보적이다.**

부수 발견 둘.

1. **hookify(Anthropic 1st-party)가 H4 누적 린터의 기성 탑재체다.** 마크다운+YAML 규칙 파일을 `PreToolUse`/`Stop` 차단으로 컴파일한다. `not_contains` 연산자가 있어 Vale `conditional` 과 같은 조건부 검사를 쓸 수 있다 — 41% 라벨 사건을 **문서가 저장되기 전에** 막는 형태다. 선행 조사는 이 항체를 Vale(CI 층)에서만 찾았다.
2. **그 hookify는 이 기계에서 `transcript` 필드가 깨진다.** 측정했다(§8). cp949 기본 인코딩으로 UTF-8 트랜스크립트를 읽어 `UnicodeDecodeError` → 빈 문자열 반환. `not_contains` 규칙이면 **항상 차단**, `contains` 규칙이면 **절대 안 걸린다.** 한 줄 수정 사안이다.

---

## 1. 조사 방법과 신뢰도

- 공식 marketplace는 `~/.claude/plugins/marketplaces/claude-plugins-official/` 로컬 클론을 **파일로 직독**했다. 카탈로그 요약이 아니라 `hooks.json`·`.py`·`.md` 본문이다. 클론 시각은 `known_marketplaces.json` 기준 2026-08-20이므로, 그 이후 추가분은 이 문서에 없다.
- 저장소 star·트리·파일 내용은 전부 `gh api` 실측이다. 실측 시각 2026-08-28T07:04Z.
- 판정에 쓰는 "훅이 있다"는 **`hooks/hooks.json` 실물 존재**이지 README의 주장이 아니다.
- "차단한다"는 **`decision: block` 또는 `permissionDecision: deny` 를 내보내는 코드 경로 존재**이지 프롬프트의 명령형 문장이 아니다. `<HARD-GATE>` 같은 태그는 llm 게이트로 분류한다.
- 실행 실측은 1건뿐이다(§8). 나머지는 소스 판독이다.

### 선행 조사와 달라진 판정 축

선행 조사의 축은 **게이트 주체**(code / llm / human / 없음)였다. plugin을 놓고 보면 이 축만으로는 같은 코드가 강한 게이트인지 무력한지 갈리지 않는다.

> spec-kit `check-prerequisites.sh` 와 `review-agent-governance` 의 Cedar 정책은 **둘 다 code**다.
> 전자는 에이전트가 부르기로 마음먹어야 돌고, 후자는 모든 도구 호출 앞에 강제로 낀다.
> 같은 `exit 1`이 한쪽은 조언이고 한쪽은 벽이다.

그래서 이 문서는 축을 하나 더 쓴다.

**배치 layer** — 게이트가 어느 지점에 꽂히는가.

| layer | 뜻 | 건너뛰기 |
|---|---|---|
| `prompt` | SKILL.md·command.md 본문의 지시 | 에이전트 재량 |
| `subagent` | 별도 컨텍스트의 검토 에이전트 | 호출을 안 하면 끝 |
| `cli` | 별도 실행 파일의 검증기 | 부르지 않으면 안 돔 |
| `hook:inject` | SessionStart 등 — 문맥을 밀어 넣음 | 못 건너뜀, 단 차단 못 함 |
| `hook:block` | PreToolUse deny / Stop block | **못 건너뜀** |

C5(규약 이탈)는 `prompt`·`subagent`·`cli` 층에서는 구조적으로 못 막는다. 급할 때 안 부르면 그만이기 때문이다.

---

## 2. 비교표

star는 2026-08-28 `gh api` 실측. "훅"은 `hooks.json` 실물 기준.

| plugin | 출처 | star / 버전 | 기획 산출물 | 게이트 주체 | 배치 layer | 진행 차단 | 상태 저장 |
|---|---|---|---|---|---|---|---|
| **superpowers** | obra | 278,746 | `docs/superpowers/specs/*.md` · `plans/*.md` | llm | prompt + hook:inject | 안 함 (`<HARD-GATE>`는 문장) | git 커밋된 spec/plan |
| **mattpocock/skills** | mattpocock | 239,416 | 이슈 트래커 spec · 질문지 md | llm | prompt | 안 함 | 이슈 트래커 |
| **BMAD (analyze-plan-build)** | bmad-code-org | 52,404 / v6.11.0 | PRD · brief · epics · `.memlog.md` · `addendum.md` | llm (+ code: memlog 원자적 append) | prompt + cli | 안 함 | **append-only 로그** |
| **OpenSpec skills** | Fission-AI | 66,487 | `openspec/changes/*/` | **code** (`openspec` CLI) | prompt → cli | 함 (archive 차단) | 무상태 |
| **code-modernization** | Anthropic 1st | (marketplace) | `PREFLIGHT.md` · `MODERNIZATION_BRIEF.md` 등 9종 | llm | prompt | 안 함 (문서에 "do not block" 명시) | 파일 + mtime |
| **feature-dev** | Anthropic 1st | (marketplace) | 없음 — 에이전트 3종 | llm | prompt + subagent | 안 함 | 없음 |
| **hookify** | Anthropic 1st | (marketplace) | (도구) | **code** | **hook:block** | **함** (deny / stop block) | `.claude/hookify.*.local.md` |
| **ralph-loop** | Anthropic 1st | (marketplace) | 없음 | **code** | **hook:block** (Stop) | **함** (종료를 막음) | `.claude/ralph-loop.local.md` |
| **review-agent-governance** | wshobson | 39,208 (marketplace 저장소) | 없음 | **code** (Cedar 정책) | **hook:block** | **함** (PreToolUse deny) | **Ed25519 서명 receipt** |
| **before-you-build** | wshobson | 동상 | 프리모템 판정문 | llm | prompt | 안 함 | 없음 |
| **block-no-verify** | wshobson | 동상 | 없음 | llm | prompt | 안 함 | 없음 |
| **gateguard** | zunoworks | 8 | 없음 | **code** | **hook:block** | 함 (사실 제출 전 차단) | `~/.gateguard` 세션 상태 |
| **humanlayer `.claude/`** | humanlayer | 11,348 | `plans/*.md` (커맨드 26종) | llm | prompt | 안 함 (사람 승인이 게이트) | 파일 |
| **mccp (이 저장소 기준선)** | idenn207 | v1.33.1 | PRD · plan · receipt chain | **code** | **hook:block** ×여러 | **함** | receipt chain + `.claude/state/` |

**규격 주의**: `humanlayer` 는 plugin이 아니라 저장소 자체의 `.claude/` 다. 설치형이 아니므로 배치 층 비교 대상이 아니지만, `create_plan`/`validate_plan` 의 산출물 규격이 H2·H4에 직접 걸려 넣을 만해서 넣었다.

---

## 3. 실물 해부 — 훅을 실제로 거는 5건

### 3.1 hookify — 기획 문서 본문 검사를 훅으로 만드는 기성 탑재체

`plugins/hookify/hooks/hooks.json` 이 네 이벤트를 전부 잡는다: `PreToolUse` · `PostToolUse` · `Stop` · `UserPromptSubmit`.

규칙은 `.claude/hookify.<name>.local.md` 파일이다. 프론트매터가 전부다:

```markdown
---
name: cite-41-percent
enabled: true
event: file
action: block
conditions:
  - field: new_text
    operator: contains
    pattern: 41%
  - field: new_text
    operator: not_contains
    pattern: 집계 기사
---
41% 수치는 집계 기사 인용 표기 없이 쓸 수 없다.
```

`core/rule_engine.py:166-177` 이 연산자 6종을 구현한다 — `regex_match` · `contains` · `equals` · **`not_contains`** · `starts_with` · `ends_with`. 조건은 AND 결합이다.
`action: block` 이면 `rule_engine.py:61-76` 이 `{"decision":"block"}` 또는 `{"permissionDecision":"deny"}` 를 내보낸다.

**이것이 선행 조사가 Vale에서만 찾았던 `conditional` 검사다.** 차이는 배치다.

| | Vale | hookify |
|---|---|---|
| 규칙 형식 | YAML | 마크다운 + YAML 프론트매터 |
| 검사 시점 | CI (커밋 후) | **Write/Edit 직전** |
| 실패 시 | CI 빨강 | **쓰기 자체가 거부됨** |
| 검사 대상 | 파일 전체 | **그 편집의 `new_text` 블록** |
| 한국어 | `existence`·`occurrence`는 무해, 어절 검사는 미검증 | 파이썬 정규식 — 부분 문자열 검사는 무해 |

한계 둘, 실물 기준이다.

- **문서 전체가 아니라 편집 블록만 본다.** `field: new_text` 는 그 Edit이 바꾸는 텍스트다. "41%가 문서 어딘가에 있으면 집계 기사 표기도 문서 어딘가에 있어야 한다"는 **표현할 수 없다.** 같은 편집 안에 둘 다 있어야 한다. Vale의 블록 범위와 같은 제약이고, 더 좁다.
- **설계상 fail-open이다.** `hooks/pretooluse.py` 의 `finally: sys.exit(0)` 에 주석이 붙어 있다 — `ALWAYS exit 0 - never block operations due to hook errors`. 규칙 파일이 깨지거나 `python3` 이 없으면 **모든 게이트가 조용히 사라진다.** 사라진 것을 알려 주는 장치는 없다. C5가 "사람이 절차를 버린다"였다면 이건 "환경이 게이트를 버린다"다.

### 3.2 ralph-loop — Stop을 막는 형태의 종결 게이트

`hooks/stop-hook.sh` 가 `{"decision":"block","reason":<프롬프트>}` 를 내보내 세션 종료를 거부하고 같은 프롬프트를 되먹인다.

종결 조건이 H5와 같은 모양이다:

```bash
PROMISE_TEXT=$(echo "$LAST_OUTPUT" | perl -0777 -pe 's/.*?<promise>(.*?)<\/promise>.*/$1/s; ...')
if [[ -n "$PROMISE_TEXT" ]] && [[ "$PROMISE_TEXT" = "$COMPLETION_PROMISE" ]]; then
  rm "$RALPH_STATE_FILE"; exit 0
fi
```

**종결 사유를 자유 서술이 아니라 사전에 고정된 문자열과의 일치로 본다.** H5가 종결 사유를 enum 셋으로 제한하려는 것과 같은 발상이고, 판정이 `=` 한 줄이다.

그리고 이 plugin은 자기 약점을 시스템 메시지에 적어 둔다:

> `To stop: output <promise>...</promise> (ONLY when statement is TRUE - do not lie to exit!)`

**문자열 일치는 사유를 검사하지 않는다.** 에이전트가 그 문자열을 쓰면 통과한다. 41% 라벨 사건이 정확히 이 실패다 — 닫는 표식만 만들고 내용은 안 바뀌었다. 즉 이 기제는 H5의 *배치*는 주지만 *판정*은 못 준다. 판정에는 별도 증거 필드가 필요하다.

`iteration` 정수 필드를 프론트매터에 두고 매 회 증가시키며 `MAX_ITERATIONS` 에서 끊는 부분은 H5의 `이월 횟수 ≥ 2 차단` 과 같은 구조다 — 이미 검증된 형태로 존재한다.

### 3.3 review-agent-governance — 정책 언어 + 서명 receipt

이 생태계에서 가장 강한 배치다. `hooks/hooks.json`:

```json
"PreToolUse": [{ "matcher": ".*", "hooks": [{ "type": "command",
  "command": "if [ -f \"${REVIEW_APPROVAL_FLAG:-./.review-approved}\" ]; then exit 0; fi; npx protect-mcp@0.7.4 evaluate --policy ... --tool \"$TOOL_NAME\" --input \"$TOOL_INPUT\" ..." }]}],
"PostToolUse": [{ "matcher": ".*", "hooks": [{ "type": "command",
  "command": "npx protect-mcp@0.7.4 sign ... --receipts \"${REVIEW_GOVERNANCE_RECEIPTS:-./review-receipts/}\" --key ..." }]}]
```

세 가지가 겹쳐 있다.

1. **정책 언어(Cedar).** 규칙이 코드가 아니라 데이터다.
   ```
   forbid (principal, action in [Action::"Write", Action::"Edit"], resource)
   when { [".github/workflows/", ".github/CODEOWNERS", ...].contains(context.path_starts_with) };
   ```
2. **파일 하나로 여는 승인 창.** `./.review-approved` 가 있으면 훅이 즉시 통과한다. H3가 말한 "승인은 파일 안 한 줄"의 가장 싼 판본이고, **차이는 그 파일을 훅이 읽는다는 것**이다. spec-kit의 `check-prerequisites.sh` 는 에이전트가 불러야 도는데, 이건 안 불러도 돈다.
3. **모든 도구 호출에 Ed25519 서명 receipt.** 승인 여부와 무관하게 남긴다. 정책 주석이 그렇게 적고 있다 — `Every tool call, approved or not, still produces an Ed25519 receipt (…) The chain records what was approved and when.`

기획으로 옮기면 이렇게 된다.

> `forbid (Write) when { path_starts_with == "deck/" }` + 승인 창 파일 = **제약 원장 대조 없이는 덱 파일을 못 쓴다.**

선행 조사는 이 배치의 실물 예를 못 찾아 배치를 우리가 만들어야 한다고 적었다. 실물이 있다.

한계: 정책 대상이 **도구 호출의 메타데이터**(도구명·경로·명령 패턴)이지 **문서 본문**이 아니다. 본문 검사는 hookify 쪽 형태다. 둘은 겹치지 않고 붙는다.

### 3.4 gateguard — "예/아니오" 대신 사실을 요구한다

`zunoworks/gateguard` (star 8). 이 저장소에는 mccp가 `scripts/hooks/gateguard-fact-force.js` 로 벤더링해 이미 돌고 있다(`pre:edit-write:gateguard-fact-force` · `pre:bash:gateguard-fact-force`). 소스 헤더가 설계 의도를 적고 있다:

> `Instead of asking "are you sure?" (which LLMs always answer "yes"), this hook demands concrete facts: importers, public API, data schemas.`
> `The act of investigation creates awareness that self-evaluation never did.`

**이것이 C1의 게이트 판본이다.** "판정 가능한 문장을 써라"를 프롬프트로 요구하면 에이전트가 "네"라고 답하고 지나간다. 대신 **답으로만 채울 수 있는 칸을 비워 두고, 채우기 전에는 도구를 안 내준다.**

H2의 `근거` 필수 필드를 강제하는 방법이 여기 있다 — 등재 시점에 근거를 문자열로 받는 게 아니라, **근거를 대지 못하면 다음 도구 호출이 안 나가게** 한다.

### 3.5 superpowers — 훅은 있으나 차단은 없다

star 278,746, skill 14종(`brainstorming` · `writing-plans` · `executing-plans` · `verification-before-completion` 등). `hooks/hooks.json` 전체가 이것뿐이다:

```json
{"hooks":{"SessionStart":[{"matcher":"startup|clear|compact",
  "hooks":[{"type":"command","command":"\"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd\" session-start", ...}]}]}}
```

**주입 전용이다.** 이 생태계에서 가장 많이 쓰이는 기획 skill 묶음이 차단 훅을 하나도 안 쓴다.

대신 프롬프트 층의 설계가 이 조사에서 본 것 중 가장 정교하다. `skills/brainstorming/SKILL.md`:

```
<HARD-GATE>
Do NOT invoke any implementation skill, write any code, scaffold any
project, or take any implementation action until you have told your
human partner what you intend and they have approved it.
</HARD-GATE>
```

세 경로(Spike / Bounded / Architectural)를 두고 **한 방향 래칫**을 건다:

> `The ratchet is one-way: hidden complexity discovered mid-task upgrades the path — stop, say so, and step up. Nothing downgrades mid-task.`

`Anti-Pattern: "Too Simple To Need Approval"` 절이 따로 있고, Red Flags 표가 회피 문장을 하나씩 반박한다 — `"I'll call it bounded and skip the spec"` → `Reaching for a label to skip work IS the doubt — take the heavier path.`

**이 표가 하는 일이 C5의 프롬프트 판본이다.** 절차를 버리는 순간의 자기변명을 미리 열거해 둔다. 그러나 `<HARD-GATE>` 는 태그일 뿐 코드가 아니다. 문서 스스로 "the approval gate never scales"라고 적어도, 그 게이트를 강제하는 것은 없다.

---

## 4. 훅은 없지만 규격이 쓸모 있는 것들

### 4.1 superpowers `writing-plans` — 제약이 계획과 함께 이동한다

계획 문서 헤더가 강제 규격이다:

```markdown
**Spec:** [path to the spec/design doc this plan implements — the plan
argues from the spec, so the spec travels with it; executors read both]

## Global Constraints

[The spec's project-wide requirements — version floors, dependency limits,
naming and copy rules, platform requirements — one line each, with exact
values copied verbatim from the spec. Every task's requirements implicitly
include this section.]
```

두 가지가 C2·C6에 직접 걸린다.

- **`exact values copied verbatim`** — 요약 금지. 덱 사건에서 `순서 변경 불가` 가 v2에서 증발한 것은 제약이 요약되며 근거가 떨어져 나갔기 때문이다.
- **`the spec travels with it`** — 계획이 제약 출처의 경로를 필수로 들고 다닌다. 근거 필드는 아니지만 **근거로 가는 포인터**다.

그리고 Self-Review 1번:

> `Spec coverage: Skim each section/requirement in the spec. Can you point to a task that implements it? List any gaps.`

**선행 조사는 "새 안이 제약 n개를 각각 지키는가를 요구하는 곳 0건"이라고 적었다. 이것이 그 요구다** — 방향이 반대(제약→작업 커버리지)이고 llm 층이지만, 항목별로 답을 강제한다. §7에서 정정한다.

`No Placeholders` 절도 같은 계열이다. `"TBD"` · `"Add appropriate error handling"` · `"Similar to Task N"` 을 **plan failure로 열거**한다. C1이 "판정 기준 없는 규칙"이었다면 이건 "판정 기준 없는 작업"의 금지 목록이다.

### 4.2 mattpocock `grilling` — 질문 단계의 종료 조건

spec-kit `/clarify` 는 질문 5개로 자른다. `grilling` 은 자르지 않고 **트리를 비운다.**

> 결정 트리를 만들고, **frontier** = 선행 결정이 이미 정해진 질문들의 집합을 매 라운드 다시 계산한다. frontier 전체를 한 번에 묻되 각 질문에 **권장 답**을 붙인다. 답이 들어오면 트리가 재편되고 frontier가 바깥으로 밀린다.
> `The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed.`

두 규칙이 더 붙는다.

- `Finding facts is your job, never the user's.` — 사실 조회는 서브에이전트로 돌리고 사용자에게 묻지 않는다. **묻는 것은 결정뿐이다.**
- 아직 열려 있는 질문에 답이 의존하는 질문은 **이번 라운드가 아니라 다음 라운드**다.

H1 결정 시트의 종료 조건이 여기 있다. 선행 조사가 spec-kit에서 가져온 taxonomy 스캔(`Clear`/`Partial`/`Missing`)은 **커버리지**를 주고, grilling은 **의존 순서와 종료**를 준다. 둘은 배타적이지 않다.

`to-questionnaire` 는 비동기 판본이다 — 질문마다 답 스텁(`>`)을 두고 `Partial answers and "I don't know" are useful` 를 명시한다. H1의 "답이 안 나온 질문은 미정으로 기록한다"와 같다.

### 4.3 BMAD `.memlog.md` — append-only 원장

`src/scripts/memlog.py` 는 실제 코드다. 세 불변식을 헤더에 박아 뒀다.

1. `Append-only, chronological. (…) There is no edit or delete subcommand by design; history is never rewritten.`
2. `Write-only / blind.` — 매 명령이 원자적 쓰기(temp → fsync → rename)이고, 호출자는 재개 시점 외에는 파일을 다시 읽지 않는다.
3. `No lifecycle status.` — "완료" 플래그가 없다. 완료도 하나의 항목(`--type event --text "session complete"`)으로 기록된다.

항목 형식은 `- (decision) …` · `- (assumption) …` · `- (question) …` 이고, PRD skill 쪽에서 `--type <decision|change|override|assumption|event>` 와 `<one-line gist, reason included>` 를 지시한다.

**C7에 대한 구조적 항체가 여기 있다.** 41% 사건은 "라벨을 지워서 닫았다"였다. append-only 원장에서는 라벨을 지우는 행위 자체가 **새 항목으로 남는다.** 되돌려 읽으면 무엇이 사라졌는지가 보인다.

다만 **enum은 강제되지 않는다.** 소스가 명시한다:

> `The host skill names the vocabulary; the script does not enforce one.`

`--type` 은 자유 문자열이고 `reason` 은 별도 필드가 아니라 텍스트 안에 넣으라는 프롬프트 지시다. 따라서 **"근거 없는 등재를 거부한다"는 여전히 코드로 존재하지 않는다.** C6는 유지된다(§7).

BMAD가 하나 더 준다: **`addendum.md`.**

> `rejected-alternative rationale, options-considered matrices, mechanism/transport decisions, technical-how` 를 PRD 본문 밖에 보존한다. `Capture to the addendum *during* the conversation when the user volunteers such content — do not wait for finalize.`

C6는 "조사가 만든 구성안이 폐기되고 순서만 남았다"였다. addendum은 **폐기된 대안의 근거를 버리지 않는 자리**다. 덱 사건에서 조사 문서의 8막·20장 구성안과 그 근거가 갈 곳이 없어 사라진 것이 바로 이 자리의 부재다.

`Fast path` 의 `[ASSUMPTION]` 태그도 같은 계열이다 — 확인 안 된 것을 산출물 안에 표시한 채로 진행한다. 41% 사건의 정반대 행위다.

### 4.4 humanlayer `create_plan` — 검사 가능성으로 성공 기준을 쪼갠다

계획 문서의 각 단계가 성공 기준을 두 묶음으로 나눈다:

```markdown
#### Automated Verification:
- [ ] Database migration runs successfully: `make migrate`
- [ ] No linting errors: `golangci-lint run`

#### Manual Verification:
- [ ] New feature appears correctly in the UI
- [ ] Performance is acceptable with 1000+ items
```

규칙이 붙어 있다 — Automated는 **실행 가능한 명령을 항목마다 적는다.** Manual은 사람이 봐야 하는 것만 남긴다. 그리고 단계 끝:

> `After completing this phase and all automated verification passes, pause here for manual confirmation from the human that the manual testing was successful before proceeding to the next phase.`

**H2의 `검사 — 기계 / 육안 / 불가` 필드가 여기 2/3 구현되어 있다.** `불가`가 없는 것이 차이고, 그 칸이야말로 덱에서 중요했다(시각적 강약·여백의 인상).

`validate_plan` 은 반대 방향이다 — 구현이 끝난 뒤 계획과 대조하고, 계획의 `- [x]` 체크가 **실제 코드와 맞는지** 본다. 체크 표시를 증거로 안 믿는다.

### 4.5 code-modernization — 파생 관계로 낡음을 잡는다

`commands/modernize-status.md` 3절이 이 조사에서 본 것 중 유일한 **파생 그래프 검사**다.

> `Flag any artifact older than an upstream artifact it derives from:`
> `MODERNIZATION_BRIEF.md` older than `ASSESSMENT.md`, `topology.json`, or `BUSINESS_RULES.md` → the brief no longer reflects discovery; recommend re-running `/modernize-brief`.

**mtime 비교 한 줄로 C2의 절반을 잡는다.** 제약이 갱신됐는데 그 제약에서 파생된 계획이 옛날 것이면 표시한다. 덱에서 v1 지시서의 제약이 v2 구성안에 반영 안 된 것은 이 검사 하나로 잡히는 종류다.

단 `llm` 층이다 — 스크립트가 아니라 커맨드 프롬프트의 지시고, 판정도 "recommend re-running"이지 차단이 아니다. `workflows/*.js` 6개는 전부 코드 변환용이고 문서 검사에 안 쓰인다.

`modernize-preflight` 도 H1과 겹친다. 사람에게 질문 다섯을 던지고 **답을 verbatim으로 기록**한다. 그리고 미답 질문의 처리를 명시한다:

> `Any question still unanswered goes in the report **verbatim, marked as an open item the human must fill in** — it is not dropped.`

같은 문단이 게이트가 아님도 명시한다 — `Ask, then do not block on the answers.`

---

## 5. C1~C7 × plugin

선행 조사의 표를 plugin 층으로 다시 채운다. `hook:block` 열이 이 문서에서 새로 생긴 값이다.

| 원인 | plugin 선례 | 실물 | 배치 layer | 판정 |
|---|---|---|---|---|
| **C1** 판정 기준 없는 규칙 | 부분 | superpowers Spec Self-Review의 `Ambiguity check` · `No Placeholders` 금지 목록 · gateguard 사실 강제 | prompt / **hook:block** | 규칙의 판정 가능성을 **검사**하는 곳은 여전히 0. 단 gateguard가 "답 없이는 못 지나감"의 배치를 준다 |
| **C2** 제약 미승계 | 있음 (llm) | superpowers `Global Constraints` verbatim + `Spec:` 경로 · code-modernization 낡음 검사 · BMAD Update 모드의 `surface conflicts with prior decisions` | prompt | **항목별 대조를 요구하는 곳이 생겼다** — 선행 조사의 "0건"은 정정 대상 |
| **C3** 사후에만 자라는 검사 | 부분 | mattpocock `retro` 의 `Automated checks` 항목 · **hookify(규칙을 파일로 추가하는 탑재체)** | prompt / **hook:block** | "고치기 전에 검사부터"라는 **순서 규약**은 여전히 0건. 다만 검사를 값싸게 추가할 탑재체가 생겼다 |
| **C4** 이월 미해결 | 부분 | ralph-loop `iteration` 정수 + 상한 차단 · humanlayer 단계별 사람 확인 | **hook:block** | 이월 **횟수**를 세고 상한에서 막는 형태가 실물로 존재한다 (대상이 미해결 항목이 아니라 루프 반복이지만 구조가 같다) |
| **C5** 규약 이탈 | 있음 | review-agent-governance PreToolUse deny + 승인 창 파일 · hookify `action: block` | **hook:block** | **plugin 규격이 배치 수단을 표준으로 제공한다.** 단 hookify는 오류 시 fail-open이라 게이트가 조용히 사라질 수 있다 |
| **C6** 근거 없는 제약 승계 | 부분 | BMAD `addendum.md`(폐기 대안 근거 보존) · superpowers `Spec:`(출처 경로 동반) | prompt | **`근거` 필수 필드를 강제하는 곳은 여전히 0건.** memlog `--type` 도 미강제 |
| **C7** 표기 변경 종결 | 있음 (둘 추가) | **BMAD memlog append-only(편집·삭제 서브커맨드 부재)** · hookify `not_contains` 조건부 규칙 | cli / **hook:block** | 선행 조사는 Vale 하나만 찾았다. 둘 더 있고, 둘 다 이 하네스 안에서 돈다 |

**여전히 빈칸으로 남는 것 셋.**

1. **규칙 자체의 판정 가능성 검사** (C1). "추상어 금지"가 규칙으로 등재되는 것을 막는 장치는 어디에도 없다.
2. **`근거` 필드 강제** (C6). 근거를 보존하는 자리는 생겼으나, 없으면 거부하는 곳은 없다.
3. **지적 → 검사 우선 추가라는 순서 규약** (C3). retro가 사후에 하고 hookify가 수단을 주지만, 순서를 규약으로 박은 곳은 없다.

선행 조사가 "우리 것"이라고 판정한 자리 셋 중 셋이 그대로 남았다. **plugin 층은 그 자리를 메우지 않았고, 대신 그 자리에 넣을 배치 수단을 줬다.**

---

## 6. H1~H5 이식 대상 갱신

선행 조사의 이식처 중 plugin 층으로 옮기는 것이 나은 항목만 적는다. 바뀌지 않은 것은 선행 문서 §5를 그대로 쓴다.

| 사양 | 선행 조사의 이식처 | 이 조사가 바꾸는 것 | 비용 변화 |
|---|---|---|---|
| **H1** 결정 시트 | spec-kit `/clarify` (taxonomy + 5문항 상한) | + mattpocock `grilling` 의 **frontier 종료 조건**과 라운드 구성. + code-modernization의 **미답 질문 verbatim 이월** 규칙. 5문항 상한은 버린다 — 덱에서 필요한 질문은 6개였다 | 변화 없음 (프롬프트 문서 1개) |
| **H2** 제약 원장 | constitution + OpenSpec delta 연산 | + superpowers `Global Constraints` 의 **verbatim 복사 + Spec 경로 동반**. + humanlayer의 `검사` 값 2종(기계/육안)과 **항목마다 실행 명령 명시**. + BMAD `addendum.md` 로 폐기 대안 근거를 따로 받는다 | 파서 40~60줄 유지. `근거` 강제는 gateguard 형태(§3.4)로 옮기면 파서가 아니라 훅 |
| **H3** 대리물 게이트 | spec-kit `check-prerequisites.sh` | **bash 스크립트를 버리고 `review-agent-governance` 형태로 간다** — 승인 창 파일 + PreToolUse deny. 같은 검사가 "부르면 도는 것"에서 "안 불러도 도는 것"이 된다 | bash 20~30줄 → hooks.json 1개 + 판정 스크립트. 비용 비슷, 강도 다름 |
| **H4** 누적 린터 | Vale 바이너리 또는 node 100~150줄 | **hookify를 탑재체로 쓴다.** 검사 하나 = 마크다운 파일 하나, 코드 0. 단 §8의 인코딩 결함과 §3.1의 블록 범위 한계를 알고 써야 한다. 문서 전역 검사가 필요한 항목(카운트·용어 통일 잔존)은 hookify로 표현 불가 — 그 몫만 별도 스크립트 | node 100~150줄 → 일부 0줄, 일부 잔존 |
| **H5** 종결 사유 게이트 | KEP enum + spec-workflow-mcp 거부 | + ralph-loop의 **Stop 차단 + 정수 이월 카운터** 배치. `이월 횟수 ≥ 2 이면 발행 차단` 이 이미 검증된 형태로 존재한다. 단 ralph-loop이 자기 약점으로 적어 둔 대로 문자열 일치는 사유를 검사하지 않는다 — **enum + 증거 필드**가 함께 있어야 한다 | 검증기 50~70줄 유지, 배치가 Stop 훅으로 |

**H3의 변경이 가장 크다.** 선행 조사는 H3를 "가장 싼 게이트"로 두고 bash 20~30줄을 잡았다. 같은 비용에 건너뛸 수 없는 판본이 있다는 것이 이 조사의 실질적 소득이다.

---

## 7. 선행 문서 정정

`2026-08-28-planning-harness-prior-art.md` 의 아래 판정을 정정한다.

| 선행 문서의 진술 | 정정 |
|---|---|
| C2 행: "**'새 안이 제약 n개를 각각 지키는가'를 요구하는 곳 0건**" | **0건이 아니다.** superpowers `writing-plans` Self-Review 1번이 `Skim each section/requirement in the spec. Can you point to a task that implements it? List any gaps.` 로 항목별 대조를 요구한다. 방향이 제약→작업이고 llm 층이라는 단서는 유지된다 |
| C7 행: "Vale `conditional` — **유일한** 기계 항체" | **셋이다.** ① Vale `conditional`(CI) ② hookify `not_contains` 조건(PreToolUse 차단) ③ BMAD memlog append-only(편집·삭제 서브커맨드 부재). ②③은 하네스 안에서 돈다 |
| §6.3: "어려운 건 게이트를 건너뛸 수 없게 만드는 것이고 (…) KEP는 CI required check, spec-kit은 사람이 부르는 커맨드" | 진단은 맞다. 다만 **에이전트 하네스 안에도 required check에 해당하는 배치가 있다** — `hooks.json` 의 PreToolUse deny / Stop block. 실물 예 4건(hookify · ralph-loop · review-agent-governance · gateguard) |
| C6 행: "제약에 `근거` 필수 필드를 둔 곳이 하나도 없다" | **유지.** BMAD memlog가 근접하나 `--type` 도 `reason` 도 스크립트가 강제하지 않는다(`the script does not enforce one`). 폐기 대안의 근거를 보존하는 자리(`addendum.md`)는 새로 확인됐다 |
| C3 행: "0건" | **부분 정정.** mattpocock `retro` 가 "에이전트가 낸 실수를 자동 검사로 옮길 수 있는가"를 회고 항목으로 갖는다. 다만 **사후 회고**이지 "고치기 전에 먼저"라는 순서가 아니다. 순서 규약은 여전히 0건 |

선행 문서 §2 비교표의 star 값은 오늘 재측정에서 전부 오차 범위 안이다(예: spec-kit 131,920 → 131,929). 갱신 불필요.

---

## 8. 측정된 결함 — hookify `transcript` 필드가 이 기계에서 깨진다

hookify가 예제로 싣는 종결 게이트(`examples/require-tests-stop.local.md`)는 `field: transcript` 를 쓴다. 그 필드의 구현이 `core/rule_engine.py:212` 다:

```python
with open(transcript_path, 'r') as f:
    return f.read()
```

인코딩 인자가 없다. 파이썬은 `locale.getpreferredencoding()` 을 쓴다. 이 기계에서:

```
preferred: cp949
```

트랜스크립트는 UTF-8이다. 실측:

```
FAIL UnicodeDecodeError 'cp949' codec can't decode byte 0xec in position 305: illegal multibyte sequence
FAIL UnicodeDecodeError 'cp949' codec can't decode byte 0xe2 in position 535: illegal multibyte sequence
FAIL UnicodeDecodeError 'cp949' codec can't decode byte 0xe2 in position 535: illegal multibyte sequence
```

최근 트랜스크립트 3개 전부 같은 결과다. `rule_engine.py:223` 이 `UnicodeDecodeError` 를 잡아 **빈 문자열을 돌려준다.** 결과가 연산자에 따라 갈린다.

| 규칙 형태 | 정상 동작 | 이 기계에서 |
|---|---|---|
| `contains` + `action: block` | 패턴 있으면 차단 | **절대 차단 안 됨** (빈 문자열에 패턴 없음) |
| `not_contains` + `action: block` | 패턴 없으면 차단 | **항상 차단** (빈 문자열은 항상 not_contains) |

hookify가 싣는 예제가 두 번째 형태다(`enabled: false` 로 배포되지만, 그대로 켜면 Stop이 무조건 막힌다).

수정은 한 줄이다 — `open(transcript_path, 'r', encoding='utf-8', errors='replace')`.

`field: new_text` · `command` · `file_path` 는 훅 stdin의 JSON에서 오므로 영향받지 않는다. **§6에서 H4 탑재체로 hookify를 쓰자고 한 것은 이 필드를 안 쓰는 범위에서다.**

이 결함은 한국어와 무관하다 — cp949가 디코드 못 하는 바이트는 UTF-8 멀티바이트 전반이고, 실측에서 실패 지점 중 하나는 위치 535의 `0xe2`(전각 기호·괘선류)다. 영문 트랜스크립트라도 이모지나 괘선 문자 하나로 같은 결과가 난다.

---

## 9. 이 조사가 뒤집은 전제

1. **"기획용 plugin을 하나 골라 깔면 C1~C7이 줄어든다"** — 안 준다. 조사한 기획 plugin 중 차단 훅을 가진 것이 **0건**이다. 가장 큰 둘(superpowers 278,746 · mattpocock 239,416)이 각각 주입 훅 1개와 0개다. 깔면 프롬프트가 늘고 강제력은 그대로다.
2. **"이 저장소의 하네스는 외부보다 뒤처져 있다"** — 배치 층에서는 반대다. mccp 1.33.1이 훅 29개 / 이벤트 8종을 걸고, PreToolUse 차단 게이트와 receipt 체인을 이미 갖고 있다. 공식 marketplace 1st-party 39건 중 훅을 가진 것이 6건이고, 그중 셋(`explanatory-output-style`·`learning-output-style`·`security-guidance`)은 기획과 무관하다. **부족한 것은 훅의 유무가 아니라 훅이 무엇을 보는가다** — 현재 이 저장소의 훅은 코드 품질(포맷·타입·console.log·설정 보호)을 보고 기획 문서 본문을 안 본다. 문서 대상 훅은 `pre:write:doc-file-warning` 하나이고 경고 전용이다.
3. **"게이트 내용을 새로 발명해야 한다"** — 절반만 맞다. **배치는 전부 기성품이 있다**(§3). **판정 내용 셋만 없다**(§5 빈칸). 발명 대상은 "규칙의 판정 가능성 검사" · "`근거` 미기재 거부" · "지적 시 검사 우선 추가 순서" 셋이고, 나머지는 조립이다.
4. **"skill이 많은 plugin이 기획을 더 잘 잡는다"** — 무관하다. BMAD가 기획 skill 25종으로 이 조사에서 가장 많고, 훅은 0이다. OpenSpec은 skill 12종에 훅 0이지만 skill이 CLI 검증기(`allowed-tools: Bash(openspec:*)`)로 라우팅되어 실제 차단이 일어난다. **skill 수가 아니라 skill이 무엇을 부르는가다.**

---

## 10. 이 조사가 못 본 것

- **카탈로그 286건 중 232건의 실물.** 로컬 클론에 있는 것은 54건뿐이고 나머지는 원격 소스다. 벤더 통합(DB·결제·관측)이 대부분이라 기획 게이트를 가질 가능성은 낮다고 보지만 **확인 안 했다.**
- **로컬 marketplace 클론 시각(2026-08-20) 이후의 변경.** 1st-party plugin이 그 사이에 훅을 추가했을 수 있다.
- **실행 검증.** §8 한 건을 빼면 전부 소스 판독이다. hookify 규칙이 실제로 Write를 막는지, review-agent-governance의 Cedar 평가가 실제로 deny를 내는지는 **안 돌려 봤다.** 특히 후자는 `npx protect-mcp@0.7.4` 원격 패키지에 의존한다.
- **`protect-mcp` 자체.** wshobson marketplace에서 훅을 싣는 둘 중 하나인데 내용을 안 봤다.
- **한국어 기획 문서에 대한 hookify 정규식 적합성.** 파이썬 정규식은 유니코드 안전하지만, 어절 경계(`\b`)가 한국어에서 어떻게 동작하는지는 **미검증**이다. 존댓말 검출(`습니다`) 같은 부분 문자열 검사는 무해하다.
- **각 게이트의 현장 검출률.** 선행 조사와 같은 한계다. 게이트의 존재와 배치는 확인했고, 그것이 실제로 결함을 잡는 비율은 범위 밖이다.
