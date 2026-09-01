# Codex 조사 01 — 런타임·배치와 Windows 실측

**Status**: active
**Date**: 2026-08-28
**Topic**: Codex·Claude Code 훅의 차단 계약과 이 Windows 기계의 격리 실측

## 범위와 판정

이 문서는 관점 A·B와 R1만 다룬다. `확인`은 URL 원문 또는 명령 출력과 대조한 사실, `부분`은 인용 범위를 넘는 적용 판단이다. `미확인`은 별도 절과 04번 문서에 모았다.

| 항목 | 판정 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|---|
| 현행 Codex 훅 기능 플래그 | 훅은 기본 활성화이고 `hooks=false`가 비활성 문법이다. 선행 의제의 “`hooks=true`를 켜야 한다”는 설명은 현행 문서 기준으로 낡았다 | 확인 | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), unknown | `Hooks are enabled by default.` / `hooks = false` / ``codex_hooks` still works as a deprecated alias.` |
| Windows 문서 상충 | 2026-03-20에는 공식 PR로 Windows 훅이 꺼졌고, 현행 문서는 Windows 전용 필드를 싣는다. 정확한 재활성화 버전은 확인하지 못했다 | 부분 | [openai/codex #15252](https://github.com/openai/codex/pull/15252), 2026-03-20; [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), unknown | `Disable hooks on windows for now` / ``commandWindows` is an optional Windows-only command override.` |
| 강제 경계의 범위 | tool hook은 완전한 enforcement boundary가 아니다 | 확인 | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), unknown | `Some specialized tool paths can opt out of the default hook path. Treat tool hooks as a useful guardrail, not a complete enforcement boundary.` |
| 비관리 훅의 지속성 | 사용자는 비관리 훅을 끌 수 있고, 관리 훅은 사용자 hook browser에서 끌 수 없다 | 확인 | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), unknown | `disable individual non-managed hooks` / `Managed hooks` / `can't be disabled from the user hook browser.` |

### R1 미확인 판정

| 항목 | 판정 | 신뢰도 | 실행한 명령·날짜 | 원문 출력 |
|---|---|---|---|---|
| R1: Windows에서 Codex 훅이 실제 차단하는가 | **이 조사에서 확인하지 못함.** CLI 엔트리포인트를 실행하지 못해 훅 호출 단계에 도달하지 못했다 | 미확인 | `cmd.exe /d /c "codex --version"`, 2026-08-28T17:53:54+09:00 | `'codex' is not recognized as an internal or external command, operable program or batch file.` / `CODEX_VERSION_EXIT=1` |

## Codex `hooks.json` 계약

### 발견·신뢰·병합

| 사실 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|
| 사용자·프로젝트 계층 모두 `hooks.json`과 `config.toml`을 쓸 수 있다 | 확인 | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), unknown | `~/.codex/hooks.json` / `~/.codex/config.toml` / `<repo>/.codex/hooks.json` / `<repo>/.codex/config.toml` |
| 상위 계층이 하위 훅을 덮지 않고, 일치 훅을 모두 적재한다 | 확인 | 같은 URL, unknown | `Codex loads all matching hooks. Higher-precedence config layers don't replace lower-precedence hooks.` |
| 프로젝트 로컬 훅은 프로젝트 `.codex/` 계층이 trusted여야 한다 | 확인 | 같은 URL, unknown | `Project-local hooks load only when the project .codex/ layer is trusted.` |
| 훅 신뢰는 정의 hash에 결속된다 | 확인 | 같은 URL, unknown | `Codex records trust against the hook's current hash, so new or changed hooks are marked for review and skipped until trusted.` |
| 영구 신뢰 저장 없이 1회 실행할 수 있는 공식 플래그가 있다 | 확인 | 같은 URL, unknown | `pass --dangerously-bypass-hook-trust to run enabled hooks without requiring persisted hook trust for that invocation.` |
| 설정 구조는 event → matcher group → handler다 | 확인 | 같은 URL, unknown | `A hook event` / `A matcher group` / `One or more hook handlers` |
| 현재 실행되는 handler는 `command`와 `mcp_tool`이다 | 확인 | 같은 URL, unknown | ``command` and `mcp_tool` handlers are supported. `prompt` and `agent` handlers are parsed but skipped.` |
| 같은 이벤트의 여러 command hook은 병렬로 시작된다 | 확인 | 같은 URL, unknown | `Multiple matching command hooks for the same event are launched concurrently, so one hook can't prevent another matching hook from starting.` |

공식 문서의 최소 골격은 다음과 같다.

```json
{
  "description": "Optional lifecycle hooks for this workspace.",
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "/usr/bin/python3 \"$(git rev-parse --show-toplevel)/.codex/hooks/pre_tool_use_policy.py\"",
            "statusMessage": "Checking Bash command"
          }
        ]
      }
    ]
  }
}
```

출처: [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), 날짜 unknown. 원문 인용: `Hooks are organized in three levels` 및 위 예제 본문. 문서는 생성 스키마보다 릴리스 동작 설명을 우선하라고 경고한다: `The linked main branch schemas may include hook fields that are not in the current release. Use this page as the release behavior reference.` (확인)

### 이벤트별 차단·제어 문법

| 이벤트 | 문서화된 형태 | 실제 의미 | 신뢰도 | 출처·원문 인용 |
|---|---|---|---|---|
| `PreToolUse` | `hookSpecificOutput.permissionDecision: "deny"` | 지원되는 tool call을 실행 전에 거부 | 확인 | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), unknown — `To deny a supported tool call` / `permissionDecision: "deny"` |
| `PreToolUse` | top-level `decision: "block"` | 호환용 구형 차단 형태 | 확인 | 같은 URL — `Codex also accepts this older block shape` |
| `PreToolUse` | exit `2` + `stderr` | 실행 전 차단 사유 전달 | 확인 | 같은 URL — `use exit code 2 and write the blocking reason to stderr` |
| `PreToolUse` | `continue:false` | 현재 미지원이며 오류를 보고하고 tool call을 계속함 | 확인 | 같은 URL — `parsed but not supported yet` / `reports the error, and continues the tool call` |
| `PermissionRequest` | `hookSpecificOutput.decision.behavior: "deny"` | 승인 요청 거부. 여러 hook 중 deny 우선 | 확인 | 같은 URL — `If multiple matching hooks return decisions, any deny wins.` |
| `PostToolUse` | `decision:"block"` 또는 exit `2` | 이미 실행된 부작용은 취소하지 못하고 결과를 피드백으로 대체 | 확인 | 같은 URL — `decision: "block" doesn't undo the completed Bash command.` |
| `PostToolUse` | `continue:false` | 원래 결과의 정상 처리를 멈추고 피드백에서 모델을 계속함 | 확인 | 같은 URL — `replace the tool result with your feedback or stop text and continue from there.` |
| `PreCompact` | `continue:false` | compaction 전에 정지 | 확인 | 같은 URL — `Codex stops before compacting.` |
| `PostCompact` | `continue:false` | compaction 뒤 정지 | 확인 | 같은 URL — `Codex stops after compacting.` |
| `UserPromptSubmit` | `decision:"block"` 또는 exit `2` | prompt 제출 차단 | 확인 | 같은 URL — `To block the prompt` / `use exit code 2` |
| `SubagentStop` | `decision:"block"` 또는 exit `2` | subagent 흐름에 추가 실행 요구 | 확인 | 같은 URL — `To ask Codex to continue the subagent flow` |
| `Stop` | `decision:"block"` 또는 exit `2` | 종료를 거부하고 `reason`을 새 continuation prompt로 넣음 | 확인 | 같은 URL — `automatically creates a new continuation prompt` / `using your reason as that prompt text.` |
| `Stop`·`SubagentStop` | `continue:false` | 다른 continuation 결정보다 우선 | 확인 | 같은 URL — `continue: false` / `takes precedence over continuation decisions` |
| `SessionEnd` | advisory | Codex 흐름을 바꾸거나 thread를 열어 두지 못함 | 확인 | 같은 URL — `their output won't steer Codex or keep the thread open.` |

`PermissionRequest`에서 exit `2`의 의미는 해당 공식 절에서 찾지 못했다. 문서가 명시한 거부 계약은 `decision.behavior:"deny"`다.

## 우회·fail-open 표면

| 표면 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|
| hosted tool은 `PreToolUse`·`PostToolUse` 경로 밖이다 | 확인 | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks), unknown | `Hosted tools, such as WebSearch \| No \| No \| These don't use the local function-tool hook path.` |
| 이미 통과한 unified-exec 세션의 `write_stdin`은 `PreToolUse`를 다시 실행하지 않는다 | 확인 | 같은 URL, unknown | `It doesn't run PreToolUse again when it sends input or polls a command that already passed PreToolUse.` |
| MCP hook 오류·서버 부재·tool 부재는 operation을 차단하지 않는다 | 확인 | 같은 URL, unknown | `Errors, missing servers, and unavailable tools don't block the operation.` |
| background hook은 차단·승인·rewrite를 할 수 없다 | 확인 | 같은 URL, unknown | `Background hooks can't block, approve, rewrite, or otherwise control the operation that triggered them.` |
| `PostToolUse`는 이미 발생한 부작용을 되돌리지 못한다 | 확인 | 같은 URL, unknown | `It can't undo side effects from a tool that already ran.` |

선행 의제의 “모델이 스크립트를 직접 써서 우회할 수 있다”는 구체 문장은 이번 공식 원문에서 찾지 못했다. 공식 문장이 확인한 범위는 specialized path·hosted tool·`write_stdin` 재사용·비관리 훅 비활성화까지다.

## Windows 지원 상충

| 증거 시점 | 신뢰도 | 출처 | 원문 인용 | 판정 |
|---|---|---|---|---|
| 2026-03-20 | 확인 | [openai/codex #15252](https://github.com/openai/codex/pull/15252) | `Disable hooks on windows for now` / `verify a bit later` / `and re-enable` | 당시 Windows 훅 비활성화 확인 |
| 현행 문서, 날짜 unknown | 확인 | [OpenAI Hooks](https://learn.chatgpt.com/docs/hooks) | ``commandWindows` is an optional Windows-only command override. In TOML, use `command_windows` or `commandWindows`.` | 현행 설정 계약에 Windows 포함 |
| 현행 관리 훅 예제, 날짜 unknown | 확인 | 같은 URL | ``windows_managed_dir` is used on Windows.` | 관리 배포에도 Windows 경로 포함 |

정확한 문구 `Windows support temporarily disabled`는 현행 공식 문서에서 찾지 못했다. 2026-03-20 공식 PR의 `Disable hooks on windows for now`가 같은 역사적 상태를 확인하지만, 현행 상태를 뜻하지는 않는다.

별도 미확인: 재활성화 커밋·최초 버전은 공식 문서·릴리스·PR·issue까지 검색했으나 이 조사에서 확인하지 못했다. 현행 네이티브 동작은 R1 재시험이 필요하다.

## Claude Code 공식 대조

출처는 [Claude Code Hooks reference](https://code.claude.com/docs/en/hooks), 날짜 unknown이다.

| 항목 | Codex | Claude Code | 신뢰도·Claude 원문 인용 |
|---|---|---|---|
| 프로젝트 설정 | `.codex/hooks.json` 또는 `.codex/config.toml` | `.claude/settings.json`, `.claude/settings.local.json`, plugin hooks | 확인 — `~/.claude/settings.json` / `.claude/settings.json` / `.claude/settings.local.json` |
| handler | `command`, `mcp_tool` | `command`, `http`, `mcp_tool`, `prompt`, `agent` | 확인 — `There are five types` 뒤 5개 열거 |
| 병렬성 | 같은 이벤트 command hook 병렬 | 모든 matching hook 병렬 | 확인 — `All matching hooks run in parallel.` |
| `PreToolUse` JSON | `permissionDecision:"deny"`; 구형 top-level block도 수용 | `permissionDecision:"deny"`; 과거 top-level block은 deprecated | 확인 — `PreToolUse previously used top-level decision` / `these are deprecated` |
| `PermissionRequest` | `decision.behavior:"allow"\|"deny"` | 같은 계열 | 확인 — `decision.behavior (allow/deny)` |
| `Stop` | 새 continuation prompt 생성 | top-level `decision:"block"`으로 대화 계속 | 확인 — `decision: "block" prevents Claude from stopping.` |
| `continue:false` | 이벤트별 지원 차이. `PreToolUse`에서는 미지원 | 전역 우선권을 가지며 Claude 처리를 완전히 중단 | 확인 — `If false, Claude stops processing entirely` / `Takes precedence` |
| exit `2` | 이벤트별로 문서화 | `PreToolUse`는 차단, `PermissionRequest`는 미지원, `Stop`은 대화 계속, `PostToolUse`는 이미 실행됨 | 확인 — `Exit code 2 is the way a hook signals “stop, don't do this.” The effect depends on the event` |
| Windows command | `commandWindows` override | `"shell":"powershell"` | 확인 — `On Windows` / `setting "shell": "powershell"` |
| 강제 한계 | specialized path opt-out | `@` 파일 참조는 `PreToolUse` 미발화 | 확인 — `no PreToolUse hook fires for them, including hooks matching Read.` |

Claude Code의 exit `2` 표 원문은 다음 범위를 명시한다(확인): `PreToolUse | Yes | Blocks the tool call`, `PermissionRequest | No | Exit code 2 isn't honored`, `Stop | Yes | Prevents Claude from stopping`, `PostToolUse | No` / `the tool already ran`.

## R1 격리 실측

### 지킨 경계

사용자의 `~/.codex/config.toml`과 `~/.codex/hooks.json`은 열거나 수정하지 않았다. 임시 실험 경로는 `C:\Users\madsc\_private\pccp\.tmp-codex-hook-r1` 하나였고, 실험 후 삭제했다.

| 단계 | 실행 명령·경로 | 신뢰도 | 출력 원문 | 판정 |
|---|---|---|---|---|
| PATH 확인 | `Get-Command codex -ErrorAction SilentlyContinue` | 확인 | `GET_COMMAND: NOT_FOUND` | 현재 연구용 PowerShell PATH에 CLI 없음 |
| 버전 | `cmd.exe /d /c "codex --version"` | 확인 | `'codex' is not recognized as an internal or external command, operable program or batch file.` / `CODEX_VERSION_EXIT=1` | 실행 실패 |
| feature | `cmd.exe /d /c "codex features list"` | 확인 | `'codex' is not recognized as an internal or external command, operable program or batch file.` / `CODEX_FEATURES_EXIT=1` | 사용자 제공 feature 값을 독립 재확인하지 못함 |
| 설치 후보 직접 실행 | `node C:\Users\madsc\AppData\Roaming\npm\node_modules\@openai\codex\bin\codex.js --version` | 확인 | `Error: EPERM: operation not permitted, lstat` | 샌드박스가 후보 경로 접근 거부 |
| npm 대체 | 임시 cache를 지정한 `npm view '@openai/codex' version --json` | 확인 | `http fetch GET https://registry.npmjs.org/@openai%2fcodex attempt 1 failed with EACCES` | 네트워크 대체 경로도 거부 |
| 정리 | 절대 경로·부모·빈 디렉터리 검증 후 삭제 | 확인 | `CLEANUP_VERIFIED_ABSENT=C:\Users\madsc\_private\pccp\.tmp-codex-hook-r1` / `TEMP_EXISTS=False` | 임시 파일·디렉터리 부재 확인 |

### 실측 결론

`PreToolUse`의 exit `2`·`permissionDecision:"deny"`와 `Stop`의 `decision:"block"`은 **실행하지 못했다**. 따라서 R1은 `미확인`이다. 이번 결과는 Windows 훅 미지원의 증거가 아니라, 이 연구용 샌드박스에서 CLI 실행 경로와 네트워크 대체 경로가 모두 막혔다는 증거다.

## 이 조사에서 확인하지 못함

| 항목 | 어디까지 확인했는가 |
|---|---|
| Windows에서 `PreToolUse` exit `2`가 실제 실행 전에 차단하는가 | 격리 파일 준비 뒤 CLI 탐색까지. CLI 미실행으로 hook 단계 미도달 |
| Windows에서 `permissionDecision:"deny"`가 동작하는가 | 공식 계약만 확인. 실측 미도달 |
| Windows에서 `Stop`의 `decision:"block"`가 continuation을 만드는가 | 공식 계약만 확인. 실측 미도달 |
| 사용자 제공 `hooks stable true`, `plugin_hooks removed false` | 이번 세션의 `codex features list`가 실행되지 않아 독립 재확인하지 못함 |
| Windows 훅 재활성화의 정확한 PR·최초 버전 | 공식 release·PR·issue 검색에서 특정하지 못함 |
| Codex `PermissionRequest` command hook의 exit `2` 의미 | 현행 공식 event 절은 JSON `decision.behavior`만 명시 |
| hook timeout·실행 오류의 전체 event별 fail-open/fail-closed 행렬 | OpenAI 공식 페이지에 Claude Code와 같은 통합 표를 찾지 못함 |
