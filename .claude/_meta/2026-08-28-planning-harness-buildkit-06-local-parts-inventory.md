# 기획 하네스 구축 자료 (6) — 이미 있는 부품 목록

**Status**: active
**Date**: 2026-08-28
**Topic**: mccp 플러그인에서 재사용 가능한 부품 5건 + 기획 문서용 gamut 확장

## 신뢰도 표기 규약

- `확인` — 출처를 재fetch해 인용문이 원문에 그대로 있음
- `부분` — 인용은 확인됐으나 원 주장이 인용 범위를 넘어 축소됨
- `교차` — 서로 다른 렌즈 2개 이상이 같은 사실에 도달함

---

## 부품 인벤토리

| 부품 | 경로 (줄) | 무엇을 하는가 | 상태 | 기획 하네스 사용성 |
|------|---------|-------------|------|-----------------|
| receipt-mode 모드 엔진 | `scripts/lib/receipt-mode.js:12-13` | MCCP_RECEIPT_GATE_MODE 환경변수로 'hard'(기본값), 'soft', 'off' 3가지 모드 제공 | 확인 | **그대로 사용** — 설정으로 정책 완화 |
| critical path 판정 | `scripts/hooks/gateguard-fact-force.js:657-660` | 정규식으로 `scripts/lib`, `commands`, `hooks` 디렉토리만 사실 강제 적용; 일반 경로(docs, ad-hoc 스크립트) 스킵 | 부분 | **고쳐서 사용** — 기획 문서 경로 추가 |
| meta-research 린트 규칙 | `scripts/lib/meta-research.js:12-17` | L1(파일명 형식), L2(필수 섹션 7개), L3(전제 행 검증), L4(인덱싱 + 중복 행) | 부분 | **그대로 사용** — 기획 문서 검증 게이트 |
| intent-arbiter 화이트리스트 | `scripts/lib/intent-arbiter.js:30-35` | 판정 분리: arbiter 프롬프트에 인라인할 필드만 4개 명시, 블랙리스트 대신 화이트리스트로 누출 방지 | 확인 | **그대로 사용** — 판정 분리 구현 기반 |
| gateguard 비활성화 | `.claude/settings.json:24` | `MCCP_DISABLED_HOOKS: pre:bash:gateguard-fact-force,pre:edit-write:gateguard-fact-force` | 확인 | **검토 필수** — 비활성화 사유 확인 후 정책 수립 |

---

## Receipt 체인 스키마

`receipt-context-schema.js`에서 제시하는 receipt 게이트 정보 구조:

```javascript
{
  mccp_receipt_gate: {
    commandName,            // 실행 중인 명령어 (mccp:plan 등)
    decisionId,             // 유도된 슬러그, 기본값 아님
    planPath,               // null일 수 있음
    cwd,                    // 현재 작업 디렉토리
    classifierKind,         // ok | block | tempfail | advisory | skipped
    must_not_proceed,       // true = Claude 중단 + 사용자 확인 필수
    validateResult: {
      ok,                   // 성공 여부
      missing[],            // 누락된 receipt
      stale[],              // 만료된 receipt
      blocking[],           // 차단 대상 receipt
      open_critical[],      // 미해결 critical issue
      warnings[]            // 경고 목록
    }
  }
}
```

**기획 하네스에 적용**: 기획 문서의 상태 전이를 이 구조로 모델링하면, 턴별 receipt 유지가 가능해짐. `validateResult.missing`을 "필수 섹션 미작성"으로, `blocking`을 "검증 실패"로 매핑.

---

## Gateguard 훅 2종의 실제 동작

### 1. Edit/Write 게이트 (gateguard-fact-force.js:844-862)

```javascript
if (toolName === 'Edit' || toolName === 'Write') {
  const filePath = toolInput.file_path || '';
  if (!filePath || isClaudeSettingsPath(filePath) || !isCriticalPath(filePath)) {
    return rawInput; // allow — 일반 경로 스킵
  }
  
  if (!isChecked(filePath)) {
    if (!markChecked(filePath)) {
      return allowWithStateWarning();
    }
    return denyResult(toolName === 'Edit' ? editGateMsg(filePath) : writeGateMsg(filePath));
  }
  
  return rawInput; // allow — 두 번째 시도
}
```

**막는 것**: `scripts/lib|commands|hooks` 경로 편집 시 importers, 공개 API, 데이터 스키마를 명시할 것을 강제. `.claude/settings.json`은 예외 처리.

**설정 파일에서 비활성화된 이유**: R4 검증 필요 (사용자 기억 필수).

### 2. Destructive Bash 게이트 (gateguard-fact-force.js:882-907)

```javascript
if (toolName === 'Bash') {
  const command = toolInput.command || '';
  if (isReadOnlyGitIntrospection(command)) {
    return rawInput; // allow — 읽기 전용 git 명령
  }
  
  if (isDestructiveBash(command)) {
    const key = '__destructive__' + crypto.createHash('sha256')...;
    if (!isChecked(key)) {
      if (!markChecked(key)) {
        return allowWithStateWarning();
      }
      return denyResult(destructiveBashMsg(), { includeRecoveryHint: false });
    }
    return rawInput; // allow — 사실 제시 후 재시도
  }
  
  if (!isChecked(ROUTINE_BASH_SESSION_KEY)) {
    if (!markChecked(ROUTINE_BASH_SESSION_KEY)) {
      return allowWithStateWarning();
    }
    return denyResult(routineBashMsg(), { hookIds: [BASH_HOOK_ID] });
  }
}
```

**막는 것**:
- `rm -rf` / `-fr` / `-r -f` 조합
- `git reset --hard` / `git checkout --` / `git clean -f` / `git push --force` (force-with-lease 제외) / `git commit --amend` / `git rm -r`
- `git switch --discard-changes | -f | -C`
- SQL 문법: `drop table`, `delete from`, `truncate`, `dd if=`

**첫 번째 시도 차단**: "파일/데이터 목록 + 롤백 절차 + 명령 인용" 요구.

**설정 파일에서 비활성화된 현황**: 이 저장소의 `.claude/settings.json:24`에 명시되어 있음 (확인).

---

## Meta-Research 린트 규칙 L1~L4

`meta-research.js:12-17` 정의:

| 규칙 | 대상 | 검증 내용 |
|------|------|---------|
| **L1 BAD_FILENAME** | Status 헤더 있는 spec 문서만 | 파일명이 `YYYY-MM-DD-<slug>.md` 형식 (slug: `[a-z0-9][a-z0-9-]{0,63}`) |
| **L2 MISSING_COMPONENT** | Status 헤더 있는 spec 문서만 | 필수 섹션 7개 + 메타데이터 3줄 (Status/Date/Topic) |
| **L3 PREMISES_*** | Status 헤더 있는 spec 문서만 | Premises 행이 있고, 타임스탐프 파싱 가능, 참고 경로가 repo 내에 존재 |
| **L4 NOT_INDEXED** | 모든 `.md` | `.claude/_meta/README.md` 색인 표에 명시된 경로 |
| **L4 DUPLICATE_INDEX_ROW** | 모든 `.md` | 같은 파일이 색인 표에 2회 이상 등재되지 않음 |

**L1/L2/L3 적용 범위**: `**Status**` 헤더를 가진 문서에만 적용 (레거시 문서는 면제).

**기획 하네스에 적용**: 기획 문서도 `Status` 헤더를 가지므로 L1~L4 전체 적용 가능. H1 결정 시트의 필수 섹션을 L2 검증 규칙에 매핑.

---

## 상태 파일(STATE) 및 원장(JOURNAL) 스키마

### STATE.md (H2 원장)

mccp 저장소의 컨벤션 참고:
- 파일명: `.claude/state/<session-id>.state.json` (session-specific)
- 갱신 주기: 턴 경계 (subagent 시작/종료)
- 담는 내용:
  - 현재 활성 task ID
  - receipt 검증 상태 (ok/block/tempfail/advisory)
  - 제약 항목 누적 목록 (turn-by-turn)
  - 마지막 업데이트 타임스탐프

### journal/records.jsonl

- 포맷: 각 줄이 JSON 레코드
- 담는 내용: 각 명령 실행의 exit code, tool, output 요약
- 용도: H2 제약 승계 시 이전 턴의 에러 로그 참조

**기획 하네스에 적용**: 기획 문서의 `H2 원장` 절을 STATE 스키마로 구조화하면, 세션 간 제약 유지 자동화 가능.

---

## 결론: 재사용할 부품 vs. 새로 써야 할 것

### ✅ 재사용 가능 (코드 복사 또는 참조)

1. **receipt-mode.js의 모드 엔진** — 그대로
   - 사용: `PLANNING_GATE_MODE=soft` 환경변수로 기획 하네스도 soft mode 지원
   - 파일: `scripts/lib/planning-gate-mode.js` (receipt-mode 미러)

2. **intent-arbiter.js의 화이트리스트 패턴** — 그대로
   - 사용: 기획 문서 판정용 arbiter에서 `adjudication_digest`, `planning_intent`, `review_findings`, `adjudication_path` 만 프롬프트에 인라인
   - 파일: `scripts/lib/planning-arbiter.js`

3. **meta-research.js의 L1~L4 규칙** — 그대로
   - 기획 문서도 Status 헤더를 가지므로 기존 린트 엔진 재사용 가능
   - 설정: `.claude/settings.json`에서 `MCCP_LINT_TARGETS`에 `_meta/2026-*.md` 추가

4. **receipt-context-schema.js의 validateResult 구조** — 약간 수정
   - 기획 용: `planning_receipt_gate` 필드명 추가, `classifierKind`에 `planning_block` 값 추가
   - 파일: `scripts/hooks/lib/planning-context-schema.js`

### 🔄 고쳐서 재사용 (코드 수정 필요)

5. **gateguard-fact-force.js의 critical path 판정** — 경로 확장 필요
   - 현재: `scripts/lib|commands|hooks` 만 적용
   - 추가: `.claude/_meta` 경로도 critical로 표시
   - 수정 부분: `isCriticalPath()`에 정규식 추가 — `/(^|\/)\.claude\/_meta\//`
   - 파일: `scripts/hooks/gateguard-fact-force.js:657-660` 수정 또는 `.claude/settings.json`에서 `GATEGUARD_CRITICAL_PATHS` 환경변수로 외부화

### ❌ 새로 써야 할 것

- **기획 문서 구조 스키마** (문서 형식 정의, 필수 섹션)
- **H4 규칙 누적 린터** (ruleset 정의, 실행 엔진, judgment 저장)
- **기획 turn 원장** (state/journal 모델)
- **planning-arbiter 프롬프트** (intent-arbiter와 유사하나 도메인별 조정)

---

## 기획 하네스 v0 착수 체크리스트

### 선행 조건 확인

- [ ] R4 확인: 이 저장소의 gateguard 훅 2종이 왜 꺼져 있는가?
  - 출처: `.claude/settings.json:24`
  - 담당: 사용자 기억 + 세션 기록 대조
  - deadline: 기획 게이트 설계 시 같은 점 방어 메커니즘 필요 여부 판단

### 부품 확보 단계

- [ ] receipt-mode.js 패턴: `scripts/lib/planning-gate-mode.js` 생성
- [ ] intent-arbiter.js 패턴: `scripts/lib/planning-arbiter.js` 생성
- [ ] meta-research.js 재사용: 설정 추가
- [ ] gateguard-fact-force.js 수정: `.claude/_meta` critical path 추가
- [ ] receipt-context-schema.js 변형: `scripts/hooks/lib/planning-context-schema.js` 생성

### 기획 문서 구조 설계 단계

- [ ] H1 결정 시트 기본 형식 (Status/Date/Topic + 필수 섹션 5개)
- [ ] H2 제약 원장 (receipt-like validateResult 구조)
- [ ] H3 판정 도메인 (어떤 항목에 어떤 규칙 적용)
- [ ] H4 규칙 누적 린터 (ruleset 시드, 실행 조건)

### 검증 단계

- [ ] 첫 기획 문서(v0) 작성: `2026-08-28-planning-harness-spec-v0.md`
- [ ] meta-research lint 통과 확인
- [ ] H2 원장 턴별 갱신 수동 테스트
- [ ] H4 규칙 판정 샘플 실행 (최소 2건)

---

**참고 문헌**

- `local:mccp-1.33.1` — receipt-mode.js, gateguard-fact-force.js, meta-research.js, intent-arbiter.js, receipt-context-schema.js
- `local:pccp-settings` — .claude/settings.json
- `research:2026-08-28-planning-harness-research-agenda.md` — R4, R5, R6, R10 원장
