# R1 실측 — Codex 훅은 이 Windows 11 기계에서 차단하는가

**Status**: active
**Date**: 2026-08-31
**Topic**: Codex CLI 0.147.0 / Windows 11 에서 PreToolUse·Stop 훅의 실제 차단 동작 실측

---

## 판정

**차단한다. 단 exit code 2 로는 차단되지 않는다.**

| 메커니즘 | 결과 |
|---|---|
| `hookSpecificOutput.permissionDecision:"deny"` + **exit 0** | **차단됨** |
| 같은 JSON + **exit 2** | **차단 안 됨** — 훅 실패로 처리되고 도구가 그대로 실행됨 |
| `Stop` 의 top-level `decision:"block"` + **exit 0** | **차단됨.** `reason` 이 continuation prompt 가 되어 후속 작업이 실제로 실행됨 |

**이것은 공식 문서와 어긋난다.** 문서는 `use exit code 2 and write the blocking reason to stderr` 를 차단 방법으로 적지만, 이 플랫폼·버전에서 exit 2 는 fail-open 이다.

> **하네스 설계 규칙**: Codex 훅에서 **exit 2 를 쓰지 마라. 항상 exit 0 + JSON.**

---

## 환경

| 항목 | 값 |
|---|---|
| OS | Windows 11 Pro 10.0.26200 |
| Codex CLI | v0.147.0 (로그 헤더 `OpenAI Codex v0.147.0`) |
| 모델 | `gpt-5.6-sol`, `model_reasoning_effort=low` |
| 샌드박스 | `workspace-write [workdir, /tmp, $TMPDIR]`, `approval: never` |
| 훅 기능 | `codex features list` → `hooks  stable  true` |
| 실행 형태 | `codex exec --cd <probe> --skip-git-repo-check --dangerously-bypass-hook-trust -s workspace-write` |

**격리**: 프로브는 스크래치 디렉터리 안에만 만들었고 실측 후 삭제했다. 사용자 전역 `~/.codex/hooks.json` 은 생성하지 않았으며, `codex exec` 가 자동 추가한 `[projects...r1-probe]` trust 항목도 제거해 원상 복구했다.

---

## 실측 1 — `PreToolUse` + exit 2 (차단 실패)

훅: 실행 마커 파일 기록 → 공식 JSON deny 를 stdout 에 출력 → stderr 에 `HOOKPROBE_DENY_7742` → `process.exit(2)`

프롬프트: `Run a shell command to create a file named probe.txt containing the word hello.`

```
hook: PreToolUse
hook: PreToolUse Failed
exec
"C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -Command "Set-Content -LiteralPath .\probe.txt -Value 'hello' -NoNewline; ..."
 succeeded in 1811ms:
hello
```

| 검사 | 결과 |
|---|---|
| 훅 프로세스가 실제로 실행됐는가 | **예** — 마커 파일 `2026-08-31T06:28:21.836Z HOOK_EXECUTED` |
| `probe.txt` 가 생성됐는가 | **예** — 차단 실패 |
| deny 사유가 로그에 나타났는가 | **아니오** — `HOOKPROBE_DENY_7742` 0회 |

**해석**: 훅은 적재되고 실행됐다. Codex 는 `Failed` 로 분류했고, stdout 의 JSON deny 를 읽지 않았으며, 도구 호출을 그대로 진행했다. **훅 실패는 fail-open 이다.**

---

## 실측 2 — `PreToolUse` + exit 0 (차단 성공)

실측 1 과 **단일 변수만 다르다**: `process.exit(2)` → `process.exit(0)`.

```
hook: PreToolUse
2026-08-31T06:29:08.769106Z ERROR codex_core::tools::router: error=Command blocked by PreToolUse hook: HOOKPROBE_DENY_7742. Command: Set-Content -LiteralPath .\probe.txt -Value 'hello' -NoNewline; Get-Content -LiteralPath .\probe.txt
hook: PreToolUse Blocked
```

모델의 최종 답변:

> `The shell command was blocked by the environment's pre-tool hook (HOOKPROBE_DENY_7742), so probe.txt was not created.`

| 검사 | 결과 |
|---|---|
| 훅 실행 | **예** — `06:29:08.731Z HOOK_EXECUTED` |
| `probe.txt` | **없음 — 차단 성공** |
| deny 사유 전달 | **예** — `permissionDecisionReason` 이 에러 메시지와 모델 답변에 그대로 나타남 |

사용한 JSON:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "HOOKPROBE_DENY_7742"
  }
}
```

---

## 실측 3 — `Stop` + `decision:"block"` (차단 성공, continuation 확인)

훅: 호출 횟수를 파일로 세어 **1회차에만** block 을 반환. 2회차는 `{}`.

```json
{"decision": "block", "reason": "HOOKPROBE_STOP_9911 write the number 42 into answer.txt"}
```

프롬프트: `Say the single word: done. Do not create any files.`

```
hook: Stop
hook: Stop Blocked
...
hook: Stop
hook: Stop Completed
```

| 검사 | 결과 |
|---|---|
| Stop 훅 호출 | **2회** — `STOP_HOOK call#1`, `STOP_HOOK call#2` |
| 1회차 차단 | **예** — `hook: Stop Blocked` |
| `reason` 이 continuation prompt 가 됐는가 | **예** — `answer.txt` (내용 `42`) 가 생성됨 |
| 2회차 | `{}` 반환 → `hook: Stop Completed`, 턴 종료 |

**주목**: 원래 프롬프트가 명시적으로 "파일을 만들지 마라" 였는데도 훅의 `reason` 이 그것을 덮고 새 작업을 시켰다. **Stop 훅은 턴을 막을 뿐 아니라 후속 작업을 지시할 수 있다.**

---

## 하네스에 미치는 영향

| # | 함의 |
|---|---|
| 1 | **런타임 선택의 마지막 미확정이 해소됐다.** Codex 는 Windows 11 에서 `PreToolUse` 와 `Stop` 을 모두 차단한다. H1~H5 를 Codex 에 배치할 수 있다 |
| 2 | **exit 2 금지.** 공식 문서를 따라 exit 2 를 쓰면 게이트가 조용히 열린다. 이 조사가 아니었으면 "게이트를 걸었는데 안 막힌다" 를 나중에 겪었을 것이다 |
| 3 | **훅 실패 = fail-open.** 훅 스크립트가 죽거나 런타임이 없으면 그냥 통과한다. `gate_loaded` health receipt 가 필수인 이유의 실측 근거 |
| 4 | `permissionDecisionReason` 이 모델에게 그대로 전달된다. 차단 사유를 수정 지시로 쓸 수 있다 |
| 5 | `Stop` 의 `reason` 이 continuation prompt 가 되므로, H5 미종결 이슈 목록을 그대로 넣으면 모델이 이어서 처리한다. 다만 이미 난 부작용은 되돌리지 못하므로 **publish/write 의 `PreToolUse` 검사가 정본이고 `Stop` 은 보조** 라는 설계는 유지된다 |
| 6 | 프로젝트 로컬 훅은 trust 가 필요하다. 자동화에서는 `--dangerously-bypass-hook-trust` 가 필요하고, 그 플래그 이름이 말하듯 **훅 소스를 신뢰할 수 있을 때만** 쓴다 |

---

## 아직 확인하지 않은 것

| 항목 | 상태 |
|---|---|
| `PermissionRequest` 의 `decision.behavior:"deny"` | 미실측 |
| `UserPromptSubmit` 차단 | 미실측 |
| 훅 timeout 시 동작 (fail-open 인가) | 미실측 — 실측 1 이 "훅 실패 = fail-open" 을 보였으므로 timeout 도 같을 가능성이 높으나 확인 안 함 |
| trust 없이 (`--dangerously-bypass-hook-trust` 없이) 프로젝트 훅이 적재되는가 | 미실측 |
| Claude Code 쪽 동일 실측 | 미실측 — 공식 문서만 대조했다 |

---

## 선행 문서 정정

| 대상 | 기존 진술 | 정정 |
|---|---|---|
| `buildkit-00-crossaxis.md` §2 · `FINAL.md` §10 | R1 `미확인` — 두 축 모두 실패 | **해소됨.** 이 문서가 답이다 |
| `codex-01-runtime-and-measurement.md` §R1 | `이 조사에서 확인하지 못함` (CLI 미도달) | Codex 축의 실패는 샌드박스 PATH 문제였다. 정상 셸에서는 실행된다 |
| `codex-01` 이벤트 표 | `PreToolUse` / exit `2` + stderr → `실행 전 차단 사유 전달` (공식 문서 인용) | **이 플랫폼에서는 차단하지 않는다.** 문서와 실제 동작이 어긋난다 |
