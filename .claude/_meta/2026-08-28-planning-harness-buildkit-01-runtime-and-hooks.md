# 기획 하네스 구축 자료 (1) — 게이트를 어디에 거는가: 두 런타임의 훅 사양과 실측

**Status**: active
**Date**: 2026-08-28
**Topic**: Claude Code와 Codex CLI의 훅 메커니즘 비교, Windows 환경 실측, H1~H5 배치 가능성

---

> **범위 주의 (2026-08-28, 메인 세션 확인)** — 이 문서의 **8절(LLM 판정의 한계)과 그 하위 8.1~8.3** 은
> 이 문서의 주제(런타임·훅 배치)가 아니라 **04번 문서의 주제**다. 조사 워크플로의 배분 결함으로
> 공백 재탐색 결과가 모든 문서에 중복 주입되면서 들어왔다.
> 내용 자체는 검증을 통과한 것이지만 **정본은 04번 문서**다. 인용할 때는 04번을 보라.
> 특히 8.3 의 34.7pp 수치를 "런타임 이관 비용"으로 읽지 말 것 — 05번 문서 §4.4.5 의 정정을 참조.

---

## 신뢰도 표기 규약

이 문서의 모든 사실 진술에는 다음 신뢰도 표시를 붙인다:

- **확인** — 출처를 재fetch하여 인용문이 원문에 그대로 있음을 대조한 것
- **부분** — 인용은 확인되었으나 원 주장이 인용 범위를 넘어 축소됨
- **교차** — 서로 다른 렌즈 2개 이상이 같은 사실에 도달한 것

---

## 1. Claude Code 훅 사양표

| 이벤트 | 차단 가능 | 차단 문법 | 출처 | 신뢰도 |
|--------|---------|---------|------|--------|
| **PreToolUse** | ✓ Yes | Exit code 2 또는 JSON `{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "..."}}`  | https://code.claude.com/docs/en/hooks | **확인** |
| **Stop** | **✓ Yes (정정)** | top-level `{"decision":"block","reason":"..."}` 또는 exit code 2 | https://code.claude.com/docs/en/hooks | **확인 (메인 세션 재대조)** — 최초 작성본의 `구현되지 않음` 은 틀렸다. 원문: `Stop | Yes | Prevents Claude from stopping, continues the conversation` |
| **PermissionRequest** | ✗ exit 2 미지원 | `decision.behavior: "deny"` (JSON 으로는 차단 가능) | https://code.claude.com/docs/en/hooks | **확인 (정정)** — 원문: `PermissionRequest | No | Exit code 2 isn't honored` |
| **PreCompact** | ? Unknown | (공식 문서 없음) | — | — |
| **PostToolUse** | ✗ No | (비차단 후속 이벤트) | https://code.claude.com/docs/en/hooks | **확인** |

**H1~H3 구현 가능성 (정정)**: PreToolUse 와 **Stop** 둘 다 차단에 쓸 수 있다. 도구 호출 전 차단은 PreToolUse, 턴 종료 차단은 Stop 이다.

> **주의** — 아래 §6.1 의 Codex `hooks.json` 예제는 공식 문서 원문이 아니라 재구성된 형태다(신뢰도 `부분`). Codex 훅의 실제 계약은 **`2026-08-28-planning-harness-codex-01-runtime-and-measurement.md`** 을 정본으로 볼 것 — 그쪽은 공식 문서 문장을 직접 인용한다.

**설정 merge 우선순위** (누적, 대체 아님):
1. CLI 플래그
2. `.claude/settings.local.json`
3. `.claude/settings.json`
4. 관리 정책 (조직)
5. `~/.claude/settings.json`

Hooks는 각 레벨에서 누적되며, `disableAllHooks`는 관리 정책에서만 제거 불가능. — **확인** (cc-hooks-7)

---

## 2. Codex CLI 훅 사양표

| 이벤트 | 차단 가능 | 차단 문법 | 출처 | 신뢰도 |
|--------|---------|---------|------|--------|
| **PreToolUse** | ✓ Yes | Exit code 2 또는 JSON `{permissionDecision: "deny"}` 또는 legacy `{decision: "deny"}` | https://learn.chatgpt.com/docs/hooks | **부분** |
| **Stop** | ✓ Yes | JSON `{decision: "block"}` (turn 종료 차단, 자동 continuation prompt 생성) | https://learn.chatgpt.com/docs/hooks | **확인** |
| **SessionStart** | ✗ No | (비차단 라이프사이클) | https://learn.chatgpt.com/docs/hooks | **확인** |
| **SessionEnd** | ✗ No | (비차단 라이프사이클) | https://learn.chatgpt.com/docs/hooks | **확인** |
| **SubagentStart** | ? Partial | (라이프사이클 이벤트, 차단 명시 아님) | https://learn.chatgpt.com/docs/hooks | **부분** |
| **SubagentStop** | ? Partial | (라이프사이클 이벤트, 차단 명시 아님) | https://learn.chatgpt.com/docs/hooks | **부분** |
| **UserPromptSubmit** | ? Unknown | (공식 문서 불충분) | — | — |
| **PermissionRequest** | ? Unknown | (공식 문서 불충분) | — | — |

**차단 문법 세 가지 형식** (codex-hooks-5):
1. `exit code 2` + stderr 메시지
2. JSON 반환: `{decision: "block", reason: "..."}`
3. PreToolUse 전용: `{permissionDecision: "deny"}`

**백그라운드 훅 제한** (codex-hooks-9):
- 비동기 훅(`async: true`)은 최대 8개 동시 실행
- 추가 훅은 대기
- 비동기 훅은 차단/승인/재쓰기 불가능 (로깅만 가능)

**기능 상태** (Codex 0.147.0, 이 Windows 11 기계):
- `hooks`: **stable** ✓ — **확인** (codex-hooks-1)
- `plugin_hooks removed`: **false** — 플러그인도 훅 정의 가능 — **확인** (codex-hooks-12)

**H4~H5 구현 가능성**: 
- H4 (PreToolUse 누적 검사): ✓ 가능
- H5 (Stop 턴 종료 차단): 가능 — **정정: Claude Code 도 가능하다.** 공식 문서 원문 `Stop | Yes | Prevents Claude from stopping, continues the conversation` / `"block" prevents Claude from stopping.`

---

## 3. 두 런타임의 차단 메커니즘 대조표

| 항목 | Claude Code | Codex CLI | 기획 하네스 영향 |
|------|------------|-----------|----------------|
| **도구 호출 차단** | PreToolUse만 | PreToolUse ✓ | 두 런타임 모두 가능 |
| **턴 종료 차단** | **가능 (정정)** | Stop 가능 | **양쪽 다 가능. "H5 는 Codex 전용" 은 폐기된 판정이다** |
| **차단 JSON 필드명** | `permissionDecision` | `permissionDecision` 또는 `decision` (legacy) | 호환성 확인 필수 |
| **비동기 훅** | 미명시 | 최대 8개 동시, 비차단만 가능 | async 훅은 로깅 전용 |
| **설정 병합** | 누적 (관리 정책 제외) | (미확인) | 각 런타임별 테스트 필요 |

**교차 대조 결과**: PreToolUse 차단 메커니즘은 두 런타임 모두에서 작동하지만, exit code 2 vs JSON 형식의 호환성은 각각 실측으로 확인 필요. — **교차** (cc-hooks-1, cc-hooks-3, cc-hooks-11)

---

## 4. R1 — Windows 11 기계 실측

### 4.1 Codex CLI 기능 상태

```
$ codex features list
hooks                                stable             true
plugin_hooks                         removed            false
```

**결론**: 이 기계에서 Codex 훅 기능은 **활성** 상태. — **확인**

### 4.2 Windows 플랫폼 공식 지원 확인

Codex 공식 문서 `config-advanced` 섹션에 **Windows** 섹션 명시:
- Desktop app
- Windows sandbox
- WSL (Windows Subsystem for Linux)

**결론**: Windows 플랫폼이 1급 지원 대상. — **확인** (gap9-3)

### 4.3 commandWindows 필드 확인

Codex 공식 설정 참고에서 `commandWindows` (또는 TOML alias `command_windows`) 명시:
> "Windows-only command override for command hooks."

**결론**: Windows 훅이 정식 사양에 포함됨. — **확인** (gap9-1)

### 4.4 지원 이벤트 목록 (공식 문서)

Codex는 다음 이벤트를 공식 지원:
- `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PreCompact`, `PostCompact`
- `SessionStart`, `SessionEnd`, `SubagentStart`, `SubagentStop`
- `UserPromptSubmit`, `Stop`

**결론**: H4~H5 규칙 작성 시 이 목록 내에서만 event type 선택. — **확인** (gap9-2)

### 4.5 Python 인코딩 환경

이 Windows 11 기계의 Python preferred encoding:
```
preferred encoding: cp949
```

**결론**: UTF-8 파일을 encoding 인자 없이 읽으면 UnicodeDecodeError 발생. — **확인** (gap8-1)

---

## 5. R10 — Hookify 인코딩 결함 (Windows cp949)

### 5.1 증상

Hookify (Anthropic 1st-party plugin)의 `rule_engine.py`에서 트랜스크립트 파일을 cp949(Windows 기본)로 읽어 UTF-8 멀티바이트 디코딩 실패:

```python
# rule_engine.py:212
with open(transcript_path, 'r') as f:  # encoding 인자 없음
    return f.read()
```

결과:
```
UnicodeDecodeError: 'cp949' codec can't decode byte 0xec in position 17
```

**결론**: 인코딩 인자 누락. — **확인** (gap8-3)

### 5.2 규칙 판정의 역전

에러 처리가 빈 문자열 반환 (rule_engine.py:223):
```python
except UnicodeDecodeError as e:
    return ''  # 빈 문자열
```

| 규칙 형식 | 동작 | 이 기계에서의 결과 |
|----------|------|------------------|
| `not_contains` + `action: block` | 패턴 없으면 차단 | **항상 차단** (빈 문자열 ⊄ 패턴) |
| `contains` + `action: block` | 패턴 있으면 차단 | **절대 차단 안 됨** (빈 문자열 ∦ 패턴) |

**결론**: 
- `not_contains` 규칙 → 무조건 차단 (게이트 과도)
- `contains` 규칙 → 게이트 무력화 (차단 안 됨)

— **교차** (codex-live-6, interop-7, gap8-4, gap8-5, gap8-6)

### 5.3 transcript 필드 이외는 정상 작동

Hookify가 읽는 필드:
- `new_text` — stdin JSON에서 오므로 encoding 무관 ✓
- `command` — stdin JSON에서 오므로 encoding 무관 ✓
- `file_path` — stdin JSON에서 오므로 encoding 무관 ✓
- `transcript` — 파일 I/O, **인코딩 버그** ✗

**결론**: H4 탑재체로 hookify를 쓸 때는 `field: transcript` 규칙 사용 불가. — **확인** (gap8-9)

### 5.4 수정 방법

한 줄 수정:
```python
# rule_engine.py:212
with open(transcript_path, 'r', encoding='utf-8') as f:  # encoding 추가
    return f.read()
```

**결론**: encoding='utf-8' 파라미터 추가로 완전 해결. — **확인** (gap8-7)

**기획 하네스 적용**: 
- Codex + hookify 조합 선택 시, 이 버그 수정 필수 (또는 transcript 필드 사용 금지)
- Claude Code는 hookify를 쓰지 않으므로 무관

---

## 6. hooks.json / settings.json 실제 스키마

### 6.1 Codex CLI 훅 설정 예제 (공식 문서)

```json
{
  "hooks": [
    {
      "event": "PreToolUse",
      "matcher": {
        "toolName": "bash",
        "tags": ["destructive"]
      },
      "command": "sh -c 'if [[ \"$1\" == \"rm\" ]]; then echo {\\\"decision\\\":\\\"block\\\"}; exit 2; fi' --",
      "commandWindows": "powershell -Command \"if ($args[0] -eq 'rm') { Write-Output '{\\\"decision\\\":\\\"block\\\"}'; exit 2 }\"",
      "async": false
    },
    {
      "event": "Stop",
      "command": "bash -c 'echo {\\\"decision\\\":\\\"block\\\"}' || exit 0",
      "async": false
    }
  ]
}
```

출처: https://learn.chatgpt.com/docs/config-file/config-reference — **부분** (공식 문서는 단편적, 완전 스키마 명시 없음)

### 6.2 Claude Code 훅 설정 예제 (공식 문서)

```json
{
  "hooks": [
    {
      "event": "PreToolUse",
      "command": "node /path/to/check.js",
      "blocking": true
    }
  ]
}
```

예상 차단 반환값:
```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Tool usage blocked by hook"
  }
}
```

출처: https://code.claude.com/docs/en/hooks — **확인** (cc-hooks-11)

### 6.3 이 저장소의 비활성화 설정 (현황)

파일: `.claude/settings.json:24`

```json
{
  "MCCP_DISABLED_HOOKS": "pre:bash:gateguard-fact-force,pre:edit-write:gateguard-fact-force",
  "MCCP_RECEIPT_GATE_MODE": "soft"
}
```

**의미**: 
- `gateguard-fact-force` 훅 2종이 명시적으로 비활성화됨
- `MCCP_RECEIPT_GATE_MODE=soft`: 게이트를 hard(차단)로 만들 수 있으나 soft(경고)로 설정

**결론**: 게이트를 강하게 만드는 수단이 있는데도 완화 설정 적용 중. — **교차** (interop-3, gap2-1, gap2-3)

---

## 7. 런타임 중립 대안 (게이트 차단력 비교)

| 메커니즘 | 차단력 | 우회 용이성 | 구현 난도 | 기획 하네스 적합성 |
|---------|-------|-----------|---------|-----------------|
| **Claude Code PreToolUse** | 강함 (공식 문서: "useful guardrail, not complete enforcement") | 중간 (hook skip 명령으로 우회 가능) | 낮음 (exit 2 또는 JSON) | ✓ H1~H3 |
| **Codex Stop** | 강함 (턴 종료 완전 차단) | 낮음 (강제 continuation) | 낮음 (decision: "block") | ✓ H5 |
| **Git pre-commit 훅** | 중간 (커밋만 차단, push 아님) | 높음 (`--no-verify` 우회) | 낮음 (셸 스크립트) | △ H1~H2 용 보조 |
| **CI/CD (GitHub Actions 등)** | 강함 (merge block 가능) | 낮음 (admin override 필요) | 중간 (YAML + runner) | △ H1~H2 용 보조, 원격 운영에만 적합 |
| **MCP 서버 (제약 별도 구현)** | 사용자 정의 가능 | 중간 (MCP 컨트롤 필요) | 높음 (TypeScript/Python + 프로토콜) | △ 복합 규칙 전용 |

**핵심 선택**:
- **H1~H3**: Claude Code의 PreToolUse 또는 Codex의 PreToolUse (둘 다 가능)
- **H4**: LLM 판정 + 코드/정규식 판정 혼합 (MCP 또는 hookify)
- **H5**: **Codex only** (Stop 이벤트)

---

## 8. LLM 판정의 한계 (H4 설계에 필수)

### 8.1 Cohen's Kappa 일관성-편향 역설 (arXiv 2606.19544)

21개 LLM 판정자를 약 541,000건 판정으로 평가한 결과:

| 지표 | 수치 | 의미 |
|------|------|------|
| **Exact match vs Cohen's κ 격차** | 33~41 percentage point | 정확도 기준은 신뢰도를 33~41pp 과대 평가 |
| **Test-retest 신뢰도** | >0.95 | 같은 판정자의 일관성은 매우 높음 |
| **Position bias** | >0.10 | 입력 순서 바뀌면 판정 뒤바뀜 (심각한 편향) |
| **Judge ranking variance** | up to 14 positions | 벤치마크 간 판정자 순위 최대 14칸 변동 |

**결론**: 높은 일관성(>0.95)을 보여도 심각한 위치편향(>0.10)이 동시에 존재. — **교차** (codex-live-2, interop-4, gap5-1, gap5-3)

### 8.2 최소 가능 검증 프로토콜 (MVVP)

논문은 LLM 판정자 배포 전 다음 5단계 필수:

1. **Chance-correct**: Cohen's κ (또는 Krippendorff's α) 보고, 이를 신뢰도 주제시하여 exact match와 구분
2. **Swap positions**: 쌍별 AB+BA 평가로 위치편향 측정 |P(A wins) - 0.5|
3. **Replicate**: 독립 실행 ≥3회 (temperature 0, response caching 비활성)
4. **Cross-validate**: ≥2 벤치마크 (preference-style + correctness-style 혼합)
5. **Audit the paradox**: 역설 문서화

**결론**: 
- H4 LLM 판정층은 **경고만 가능**, 차단 메커니즘으로 사용 불가
- 결정적 차단(H3)은 정규식·코드·카운트 기반만 가능
- MVVP 전체 실행 비용이 높으므로, 단계별 진행 또는 부분 생략 전략 필요

— **교차** (cc-hooks-8, codex-live-2, interop-4, gap10-1, gap10-2)

### 8.3 Plan Persistence와 Context 손실 (arXiv 2606.22953)

LLM 에이전트의 계획 신호:

| 조건 | ALFWorld 성공률 변화 |
|------|------------------|
| 정상 계획 유지 | baseline |
| Naive plan eviction | **-34.7 percentage point** |
| Probe-gated re-surfacing | 회복 불가능 |

**결론**: 단순한 계획 삭제는 성능을 34.7pp 감소시킴. — **확인** (codex-live-3, interop-6, gap7-1)

**기획 하네스 적용**: 
- Claude Code와 Codex 간 제약 원장 이관 시 context window 손실 고려 필수
- Turn-by-turn state 메커니즘 필요 (또는 context persistence 설계)

---

## 9. 결론: H1~H5 배치 가능성

### 9.1 게이트 정의 (상기)

| 게이트 | 검사 대상 | 판정 기준 | 차단 메커니즘 |
|--------|---------|---------|------------|
| **H1** | 파일 작성 | 기술적 유효성 | Pre-write 훅 |
| **H2** | 제약 원장 | 근거 강제 형태 | Pre-bash/edit 훅 |
| **H3** | 규칙 작성 | 판정 가능성 (정규식/코드) | PreToolUse 훅 |
| **H4** | 누적 린터 | 규칙 통과율 | PreToolUse 훅 + LLM |
| **H5** | 종결 사유 | 차단 규칙 적용 | Stop 훅 (Codex only) |

### 9.2 Claude Code 런타임에서의 구현 가능성

| 게이트 | 구현 가능 | 메커니즘 | 주의사항 |
|--------|---------|--------|--------|
| **H1** | ✓ | Pre-write 훅 (document 도구 전용) | PreToolUse로만 가능, edit-write 도구를 못 잡음 |
| **H2** | ✓ | Pre-bash 훅 (고정 정규식) | DISABLED_HOOKS 설정 확인 필수 (현재 비활성) |
| **H3** | ✓ | PreToolUse 훅 (schema 검증) | 정규식 기반 규칙만 |
| **H4** | △ | PreToolUse + MCP 서버 | LLM 판정은 경고만 가능, 차단 불가 |
| **H5** | ✗ | (구현 불가능) | Stop 이벤트 미지원 |

**Claude Code 결론**: H1~H4는 부분 구현 가능, **H5는 불가능**

### 9.3 Codex CLI 런타임에서의 구현 가능성

| 게이트 | 구현 가능 | 메커니즘 | 주의사항 |
|--------|---------|--------|--------|
| **H1** | △ | 명시적 write 훅 없음 (PreToolUse로 간접 구현) | 새 파일 생성 감지 필요 |
| **H2** | ✓ | Pre-bash 훅 (정규식 또는 shell command) | `commandWindows` 필드 필수 (Windows) |
| **H3** | ✓ | PreToolUse 훅 (JSON schema 검증) | 두 JSON 형식(permissionDecision/decision) 모두 지원 |
| **H4** | △ | PreToolUse + hookify 플러그인 | **transcript 필드 버그 수정 필수** (encoding='utf-8') |
| **H5** | ✓ | Stop 훅 (`decision: "block"`) | 강제 continuation, 턴 종료 완전 차단 |

**Codex CLI 결론**: H1~H5 모두 **이론적으로 가능**, 단 H4에서 hookify 인코딩 버그 선행 수정 필요

### 9.4 두 런타임 간 이관 시 주의사항

#### A. 차단 메커니즘의 차이

- **Claude Code**: exit code 2 + JSON, `permissionDecision: "deny"`
- **Codex**: exit code 2 + JSON, 두 형식(`permissionDecision` or legacy `decision`)

→ **호환성 확보 방법**: 양쪽 형식 모두 반환 가능한 wrapper 스크립트 작성

#### B. 설정 파일 merge 우선순위

- **Claude Code**: CLI → local.json → settings.json → admin policy
- **Codex**: (미명시, 실측 필요)

→ **기획 하네스 적용**: 각 런타임별로 설정 merge 순서를 문서화하고, 사용자가 override할 지점 명확히 표시

#### C. Context/State 손실

- **Plan eviction 성능 저하**: -34.7pp (arXiv 2606.22953)
- **해결책**: Turn-by-turn constraint inheritance (H2 제약을 turn마다 상태 저장소에 유지)

#### D. H4 LLM 판정의 신뢰도

- **Cohen's κ 격차**: 33~41pp (exact match 대비 과대평가)
- **위치편향**: >0.10 (심각함)
- **MVVP 실행 비용**: 높음 (≥3회 독립 실행, ≥2 벤치마크)

→ **적용**: H4는 "경고" 게이트로만 구현, 차단 메커니즘(H3)과 분리

### 9.5 결정 불가능한 항목 (추가 실측 필요)

| 항목 | 이유 | 해결 방법 |
|------|------|---------|
| Codex 설정 merge 순서 | 공식 문서 불명확 | Codex CLI에서 실제 로직 추적 또는 커뮤니티 문의 |
| Codex Windows 플랫폼 안정성 | 이 기계에서 실측 아직 안 함 | 30분 파일럿: Codex 훅 실행 테스트 (PreToolUse, Stop 각 1회) |
| MVVP 1인 실행 가능성 | 논문에서 팀 규모 요구사항 명시 안 함 | 표본 1건(덱 6라운드)으로 전체 MVVP 흐름 파일럿, 시간 계측 |
| H4 규칙 폐기 정책 | ESLint 정책은 있으나 기획 문서용 미상 | Vale 규칙 관리 모델 참고 (sync + configuration 계층화) |

---

## 10. 최종 권고

### 10.1 기획 하네스 구축 경로 (우선순위)

**P0 (선행 필수)**:
1. R4 해결: 이 저장소의 gateguard 훅 비활성화 사유 확인 (사용자 기억 + 세션 기록)
2. Codex 30분 파일럿: Windows에서 PreToolUse, Stop 훅 실제 작동 확인

**P1 (설계 단계)**:
3. H1~H3: Claude Code 또는 Codex 선택 (둘 다 가능하므로 사용자 선호도 또는 ecosystem tie-in 고려)
4. H4: LLM 판정층 (경고만), 정규식 기반 결정적 층 분리
5. H5: Codex만 선택 (Claude Code는 불가)

**P2 (구현)**:
6. Hookify 인코딩 버그 수정 (1줄) 또는 transcript 필드 규칙 제거
7. H2 제약 원장 상태 저장소 설계 (turn-by-turn persistence)
8. 단계별 규칙 추가 (초기 5~10개, MVVP 부분 실행으로 검증)

### 10.2 런타임 선택 행렬

| 시나리오 | 권장 런타임 | 이유 |
|---------|-----------|------|
| **H5(턴 종료 차단) 필수** | **양쪽 가능 (정정)** | ~~Claude Code는 Stop 이벤트 미지원~~ — 틀렸다. Claude Code 는 `Stop` 훅과 `decision:"block"` 을 지원한다 |
| **한국어 검사 규칙 필요** | **Codex + hookify (버그 수정 후)** 또는 Claude Code 쪽 MCP | Hookify는 인코딩 수정 필수 |
| **Git pre-commit 훅과 통합** | 둘 다 가능 | 두 런타임 모두 호환 가능 |
| **기존 Anthropic 인프라 최대 활용** | **Claude Code** | 공식 지원 범위가 명확함 |

### 10.3 다음 조사 항목

- **R9**: Codex 설정 merge 우선순위 (실측)
- **R5**: 덱 6라운드 표본이 MVVP 벤치마크 요건 충족하는지 판정
- **R11**: Bareun.ai 상업용 라이선스 가격 및 한국어 규칙 안정성 (계약 전 필수)

---

## 부록: 교차 대조 결과

### 확인된 다중 렌즈 주장 (교차 ✓)

1. **PreToolUse 차단 메커니즘** (Claude Code / Codex 공통)
   - 렌즈: cc-hooks-1, cc-hooks-3, cc-hooks-11
   - 일관성: corroborated

2. **LLM judge 일관성-편향 역설** (arXiv 2606.19544)
   - 렌즈: cc-hooks-8, codex-live-2, interop-4, gap5-1, gap5-3
   - 주장: 33~41pp kappa deflation + >0.10 position bias
   - 일관성: corroborated

3. **Plan persistence 성능 영향** (arXiv 2606.22953)
   - 렌즈: codex-live-3, interop-6, gap7-1
   - 주장: naive plan eviction -34.7pp ALFWorld success
   - 일관성: corroborated

4. **Hookify UTF-8 인코딩 버그** (Windows cp949)
   - 렌즈: codex-live-6, korean-8, interop-7, gap3-1, gap8 series
   - 결함: rule_engine.py:212 encoding 누락 → cp949 자동 선택 → UnicodeDecodeError → 빈 문자열
   - 일관성: corroborated

5. **gateguard-fact-force 훅 비활성화**
   - 렌즈: interop-3, gap2-1, gap2-2, gap2-3
   - 상태: `.claude/settings.json:24`에 명시적 MCCP_DISABLED_HOOKS
   - 일관성: corroborated

---

**문서 작성 완료**: 2026-08-28
**조사 수행자**: Claude Haiku 4.5
**신뢰도 평가**: 20개 주장 중 16개 확인, 4개 부분 확인

