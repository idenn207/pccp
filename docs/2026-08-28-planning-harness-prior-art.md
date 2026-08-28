# 기획용 하네스 선례 조사 — 18개 공개 프로젝트에서 C1~C7이 실제로 막히는가

**Status**: research (미적용 — 구현하지 않는다)
**Date**: 2026-08-28
**대상**: 기획·설계 문서에 게이트를 갖췄다고 알려진 공개 프로젝트 18건
**증거**: `gh api` 실측(star·파일 트리·파일 내용) · 각 저장소 검증기 소스 직독 · 2라운드 반증 검증
**격자**: `2026-08-28-planning-rework-postmortem.md` 의 원인 C1~C7 · 하네스 사양 H1~H5
**목적**: H1~H5를 새로 발명해야 하는지, 이미 있는 것을 옮기면 되는지 가른다

---

## 0. 요약

**결론: H1~H5 중 셋은 공개 선례가 있고, 둘은 0건이다.**

| 사양 | 선례 | 최근접 실물 |
|---|---|---|
| H1 결정 시트 | 있음 (LLM 판본) | spec-kit `templates/commands/clarify.md` |
| H2 제약 원장 | 부분 | spec-kit `constitution.md` · OpenSpec delta 연산 |
| H3 대리물 게이트 | 있음 (가장 싼 형태) | spec-kit `check-prerequisites.sh` |
| H4 누적 린터 | 있음 (도구 완성형) | Vale check 6종 · OpenSpec `validator.ts` |
| H5 종결 사유 게이트 | **0건** | KEP Status enum이 절반 |

그리고 **C6(근거 없는 제약 승계)과 C3(사후에만 자라는 검사)를 막는 공개 선례는 없다.**
18건 어디에도 제약에 `근거` 필드를 필수화하는 곳이 없고, "지적을 받으면 고치기 전에 검사를 먼저 추가한다"는 순서 규약을 가진 곳이 없다.

부수 발견 하나가 더 크다. **가장 유명한 SDD 프레임워크(spec-kit, star 131,920)의 유일한 실행 게이트는 파일 존재 검사다.** 기획 문서 본문에 대한 기계 검사는 0건이고, 문서가 그렇게 설계했다고 명시한다. 즉 C1·C3는 우리만의 실패가 아니라 이 분야 전체의 미해결 구간이다.

---

## 1. 조사 방법과 신뢰도

- star·파일 경로·파일 내용은 전부 `gh api` 실측이다. 에이전트 기억에서 나온 숫자는 쓰지 않았다.
- 각 대상마다 정독 1회 + **반증 1회**를 돌렸다. 반증 과제는 "주장된 검증기 파일이 실제로 존재하는가"였다.
- 1차 조사는 폐기했다. 서브에이전트가 star 수를 날조했고(`OpenSpec 37K` 등 전건 허위), 절단 규칙이 spec-kit·BMAD·task-master를 최종 표에서 떨어뜨렸다.
- 2차 합성본에도 오류가 남아 아래 3건은 직접 대조해 정정했다. 정정 내역은 §7.

**판정 축은 하나다: 기획 문서를 검사하는 주체가 code인가, llm인가, human인가, 없는가.**
커맨드 정의(`.md` 프롬프트)가 "검증하라"고 지시하는 것은 `llm`이지 `code`가 아니다. `code`로 적으려면 저장소에 실재하는 검증기 파일 경로를 대야 했다.

---

## 2. 핵심 발견 — 게이트 주체 분포

| 게이트 주체 | 건수 | 대상 |
|---|---|---|
| **code + 진행 차단** | 3 | OpenSpec · spec-workflow-mcp · Kubernetes KEP |
| **code + 차단 안 함** | 4 | claude-task-master · Roo Code · SuperClaude · BMAD(skill 층만) |
| **llm (조언)** | 5 | spec-kit · context-engineering-intro · AWS Kiro · CCPM · ruflo |
| **없음** | 4 | Cline · Aider · Agent OS · Spectral |
| (도구 자체) | 2 | Vale · Spectral — 기획 검증의 *대상*이 아니라 *수단* |

**star 상위 5건 중 code 게이트는 OpenSpec 1건뿐이다.** 유명세와 게이트 강도는 무관하거나 오히려 역상관이다.

### 비교표

star는 2026-08-28 `gh api` 실측값.

| 프로젝트 | star | 기획 산출물 | 게이트 주체 | 진행 차단 | 상태 저장 |
|---|---|---|---|---|---|
| github/spec-kit | 131,920 | `.specify/` — spec.md · plan.md · tasks.md | llm (`/analyze`) | **안 함** (문서에 명시) | 없음 |
| ruvnet/ruflo | 69,580 | `v3/implementation/planning/*.md` | llm (SPARC 에이전트) | 안 함 | `verification/` JSON |
| cline/cline | 67,029 | 없음 — 채팅 응답 | 없음 | 해당 없음 | 대화 이력 |
| Fission-AI/OpenSpec | 66,480 | `openspec/changes/*/` — proposal · spec delta · tasks | **code** | **함** (exit≠0이 archive 차단) | 없음 (무상태) |
| bmad-code-org/BMAD-METHOD | 52,400 | PRD · Epic · Story 마크다운 | llm (기획) / code (skill 파일) | 기획은 안 함 | `.memlog.md` |
| Aider-AI/aider | 48,539 | 없음 — 메모리 | 없음 | 안 함 (기본 auto-accept) | 없음 |
| eyaltoledano/claude-task-master | 28,029 | `.taskmaster/tasks/tasks.json` | code (의존 그래프) | **안 함** (`process.exit(1)` 주석 처리됨) | JSON |
| RooCodeInc/Roo-Code | 24,323 | todo 마크다운 · `.roomodes` | code (체크리스트 형식) | 사람 승인이 게이트 | 파일 |
| SuperClaude_Framework | 23,847 | `/sc:brainstorm` 등 프롬프트 | llm (+ confidence 점수) | 안 함 | 없음 |
| coleam00/context-engineering-intro | 13,803 | `PRPs/templates/prp_base.md` | llm (Quality Checklist) | 안 함 | PRP 파일 |
| automazeio/ccpm | 8,351 | `.claude/prds/` · `.claude/epics/` | llm | **안 함** (`validate.sh`가 항상 exit 0) | 프론트매터 |
| vale-cli/vale | 6,036 | (도구) | code | 함 (CI) | 없음 |
| buildermethods/agent-os | 5,341 | `specs/YYYY-MM-DD-HHMM-slug/` | 없음 | 안 함 | git |
| Pimzino/spec-workflow-mcp | 4,291 | `.spec-workflow/` 3종 세트 | **code** | **함** (승인 요청 생성 거부) | `approvals/` JSON |
| kubernetes/enhancements | 3,932 | `kep.yaml` + `README.md` | **code** | **함** (Prow required check) | GitHub |
| stoplightio/spectral | 3,189 | (도구) | 없음 (기획 층 없음) | — | — |
| Wirasm/prp | 2,238 | PRP 마크다운 | llm | 안 함 | 파일 |
| AWS Kiro | — | `requirements.md` · `design.md` · `tasks.md` | llm (neuro-symbolic) | **안 함** (건너뛰기 공식 허용) | 클라우드 |

---

## 3. 실물 해부 — 코드가 실제로 도는 4건

### 3.1 OpenSpec — 유일하게 본문을 검사한다

`src/core/schemas/base.schema.ts`:

```ts
export const RequirementSchema = z.object({
  text:      z.string().min(1, VALIDATION_MESSAGES.REQUIREMENT_EMPTY),
  scenarios: z.array(ScenarioSchema).min(1, VALIDATION_MESSAGES.REQUIREMENT_NO_SCENARIOS),
});
```

`src/core/validation/validator.ts` 가 추가로 잡는 것:

- 요구사항 본문에 **SHALL / MUST 규범 키워드**가 있는가. 헤더에만 있고 본문에 없으면 별도 메시지로 구분한다 (`#1156`, `#243`)
- 요구사항 텍스트 길이 상한 (`MAX_REQUIREMENT_TEXT_LENGTH`)
- delta 연산(ADDED/MODIFIED/REMOVED/RENAMED)에 요구사항이 비어 있는가
- **시나리오 소실 탐지** — 수정 과정에서 시나리오가 사라졌는가

마크다운을 실제로 파싱한다: `src/core/parsers/requirement-blocks.ts` · `requirement-text.ts` · `spec-structure.ts` · `code-fence.ts`.

**이것이 C1의 코드 판본이다.** "판정 가능한 문장을 써라"는 규범을 *규범 키워드 강제*로 물화했다. `strict` 모드에서 guidance가 error로 승격된다.

한계: SHALL이 있다고 판정 가능해지지는 않는다. `시스템은 사용자 경험을 개선해야 한다(SHALL)`는 통과한다. 키워드 존재는 판정 가능성의 **필요조건 대리물**이다.

### 3.2 Kubernetes KEP — 메타데이터 + 교차 필드 정합성

`api/proposal.go`:

```go
Title      string   `yaml:"title"       validate:"required"`
Number     string   `yaml:"kep-number"  validate:"required"`
Authors    []string `yaml:"authors"     validate:"required"`
OwningSIG  string   `yaml:"owning-sig"  validate:"required"`
Approvers  []string `yaml:"approvers"   validate:"required"`
Status     Status   `yaml:"status"      validate:"required"`
```

여기에 더해:

- `Stage.IsValid()` · `Status.IsValid()` — enum 소속 검사
- `validateGroups()` — owning-sig가 실재하는 SIG 목록에 있는가
- **교차 필드 정합성**: `status:implemented implies stage:stable but found: %v`

실행 경로: `hack/verify-kep-metadata.sh` → `go test ./test/metadata_test.go` → `hack/verify.sh` → Prow `pull-enhancements-verify` → tide가 merge 차단.

**주목할 것 하나.** `pkg/repo/testdata/` 에 `invalid-stage.yaml` · `invalid-status.yaml` · `invalid-owning-sig.yaml` 이 있다. 검사마다 **깨진 입력 픽스처**를 둔 것이다. 우리 plan-kit의 `# 음성:` 마커와 같은 발상이 독립적으로 나왔다.

한계: `README.md` 본문 — 즉 제안 내용 자체 — 은 검사 대상이 아니다. 게이트는 프론트매터에 걸려 있다.

### 3.3 spec-workflow-mcp — 승인 요청 자체를 거부한다

`src/tools/approvals.ts` (280~330행)이 승인 요청 생성 시점에 두 검증기를 부른다:

- `src/core/mdx-validator.ts` — 모든 `.md`의 MDX 구문 컴파일. 깨지면 실패
- `src/core/task-validator.ts` — `tasks.md`의 체크박스 형식, task ID 숫자, 메타데이터 구분자

실패하면 `{success: false}` 를 돌려 **승인 요청이 만들어지지 않는다.** 승인이 없으면 다음 단계로 못 간다.

**이것이 H5에 가장 가까운 실물이다** — 게이트가 "경고"가 아니라 "다음 단계의 입구를 닫는" 형태다. 다만 닫는 조건이 형식이지 종결 사유가 아니다.

한계: MCP tool을 사람이 호출할 때만 돈다. CI 자동이 아니다.

### 3.4 Vale — 산문 규칙을 YAML로 쓴다

`internal/check/` 의 검사 타입:

| 타입 | 의미 | 우리 격자 |
|---|---|---|
| `existence` | 금지 표현 검출 | 존댓말 0건 · 금지 어휘 |
| `consistency` | A와 B 중 하나만 쓸 것 | 용어 통일 (`메타서치` vs `조사`) |
| **`conditional`** | **First가 나오면 같은 블록에 Second가 반드시 있을 것** | **C7 직접 항체** |
| `occurrence` | 등장 횟수 상한/하한 | 분량 상한 · 카운트 검사 |
| `capitalization` · `matchcase` | 표기 규칙 | 제목 표기 |
| `repetition` · `readability` | 반복 · 가독성 지표 | — |

`internal/check/conditional.go` 주석 원문:

> `Conditional ensures that the present of First ensures the present of Second.`

**41% 라벨 사건이 정확히 이 규칙 하나로 막힌다.** `41%`가 나오면 같은 블록에 `집계 기사 인용`이 있어야 한다 — YAML 몇 줄, 코드 0.

### 3.5 대조군 — spec-kit이 무엇을 하지 않는가

star 131,920. 유일한 실행 게이트가 `scripts/bash/check-prerequisites.sh`:

```bash
if [[ ! -f "$IMPL_PLAN" ]]; then
    echo "ERROR: plan.md not found in $FEATURE_DIR" >&2
    exit 1
fi
```

**파일이 있는지만 본다.** 내용은 한 글자도 안 읽는다.
`/analyze`는 `templates/commands/analyze.md` — LLM 프롬프트다. 읽기 전용이고, 문서가 "차단하지 않는다"고 명시한다. 사용자는 `/analyze` 출력과 무관하게 `/implement`를 부를 수 있다.

`.github/scripts/`에 있는 유일한 검사 스크립트는 `check_security_requirements.py` 로, 기획과 무관하다.

---

## 4. C1~C7 × 선례 매핑

원인마다 "공개 선례가 이걸 막는가"를 실측으로 답한다.

| 원인 | 막는 선례 | 실물 | 판정 |
|---|---|---|---|
| **C1** 판정 기준 없는 규칙 | 부분 | OpenSpec SHALL/MUST 강제 · KEP enum · spec-kit `/clarify`의 "레이블은 질문이 아니다" | **대리물까지만.** 규칙 자체의 판정 가능성을 검사하는 곳은 0건 |
| **C2** 제약 미승계 | 부분 | spec-kit `.specify/memory/constitution.md` (매 실행 로드) · BMAD `.memlog.md` | **로드는 하고 대조는 안 한다.** "새 안이 제약 n개를 각각 지키는가"를 요구하는 곳 0건 |
| **C3** 사후에만 자라는 검사 | **없음** | — | 0건. 규칙을 누적 린터로 물화하는 규약을 가진 프로젝트가 없다 |
| **C4** 이월 미해결이 메모 | 부분 | spec-workflow-mcp 승인 요청 거부 · KEP Status enum | **이월 횟수 개념 0건.** n회 이상이면 차단하는 곳 없음 |
| **C5** 규약 이탈 | 있음 | KEP Prow required check (사람이 못 건너뜀) | spec-kit·Kiro는 반대로 **건너뛰기를 공식 허용**한다 |
| **C6** 근거 없는 제약 승계 | **없음** | — | 0건. 제약에 `근거` 필수 필드를 둔 곳이 하나도 없다 |
| **C7** 표기 변경 종결 | 있음 | **Vale `conditional`** | 유일한 기계 항체. 단 문서 내 동시 등장만 본다 |

**C3와 C6이 빈칸이다.** 사후분석이 "이 둘이 상위 원인"이라고 짚은 자리가 정확히 공개 선례의 공백이다. 우연이 아니라고 본다 — 둘 다 *산출물*이 아니라 *라운드 사이*를 대상으로 하고, 공개 도구는 단일 실행을 전제로 설계된다.

---

## 5. H1~H5 이식 대상

각 항목: 무엇을 · 어디서 · 여기서 어떤 형태로 · 비용.

### H1 결정 시트 ← spec-kit `/clarify`

**어디서**: `templates/commands/clarify.md`

가져올 구조:
1. taxonomy로 커버리지 스캔 → 항목마다 `Clear` / `Partial` / `Missing` 표시
2. `Partial`·`Missing`만 질문 후보로 승격
3. 최대 5문항, **한 번에 하나씩**, 남은 질문 미리 공개 금지
4. 답을 문서에 `- Q: <질문> → A: <답>` 으로 되쓰기
5. 답이 앞 서술을 무효화하면 **중복 추가가 아니라 교체**

질문 품질 규칙까지 프롬프트에 박혀 있다 — `Acceptance device/runtime matrix (FR-023)` 는 레이블이지 질문이 아니므로 무효. 우리 C1과 같은 벽을 만난 자국이다.

**여기서**: 결정 시트의 질문 생성 프롬프트. 사후분석 §H1의 6개 질문이 taxonomy의 초기값이 된다.
**비용**: 프롬프트 문서 1개. 코드 0.

### H2 제약 원장 ← spec-kit `constitution.md` + OpenSpec delta 연산

**어디서**: `.specify/memory/constitution.md` · OpenSpec `ADDED/MODIFIED/REMOVED/RENAMED` 연산

constitution은 "원칙을 한 파일에 두고 매 실행에 로드한다"까지만 한다. 부족한 절반은 OpenSpec에 있다 — 제약 변경을 **명시적 연산**으로 기록하고, 연산에 내용이 비면 검증기가 잡는다.

**여기서**: 원장의 `상태` 필드를 자유 문자열이 아니라 enum(`active` / `superseded`)으로 두고, `superseded`는 덮어쓴 제약 id를 필수로 요구한다. `근거` 필드 부재 시 등재 거부는 **선례가 없으므로 우리가 만든다** (C6).
**비용**: 원장 파서 40~60줄 (node, 의존 0).

### H3 대리물 게이트 ← spec-kit `check-prerequisites.sh`

**어디서**: `scripts/bash/check-prerequisites.sh`

가장 싼 게이트의 형태를 그대로 보여준다 — 단계 산출물이 파일로 존재하는지만 보고 `exit 1`. 우습게 보이지만 **spec-kit이 실제로 가진 유일한 실행 게이트**이고, H3 1~4단계에는 이걸로 충분하다. 1단계 산출물(제목 목록)이 파일로 없으면 2단계 착수 불가.

**여기서**: 단계별 산출물 경로 4개 + 존재 검사. 승인은 파일 안 `승인: yes/no` 한 줄.
**비용**: bash 20~30줄.

### H4 누적 린터 ← Vale check 타입 + OpenSpec 파서

**어디서**: `internal/check/{existence,consistency,conditional,occurrence}.go`

두 갈래가 있다.

1) **Vale을 그대로 쓴다.** 단일 Go 바이너리, 규칙은 YAML. npm 의존이 아니다. 사후분석 §H4의 검사 6개 중 5개가 Vale 규칙 타입에 그대로 대응한다 — 존댓말(existence), 용어 통일(consistency), 41% 라벨(conditional), 카운트(occurrence), 제목 표기(capitalization).
2) **타입만 베낀다.** 위 4종을 node 정규식으로 재현하면 100~150줄. 의존 0.

미구현으로 남아 있는 "제목의 대명사·수량어·범주어 검출"(V2-G7)은 `existence` 규칙 하나다.

**여기서**: 어느 쪽이든 **규칙 추가 순서를 규약으로 박는 것이 본체다.** 지적을 받으면 고치기 전에 검사를 먼저 추가한다. 이 순서에 대한 선례는 0건이므로 우리가 쓴다.
**비용**: (1) 바이너리 + YAML 30줄, (2) node 100~150줄.

### H5 종결 사유 게이트 ← KEP Status + spec-workflow-mcp 거부

**어디서**: `api/proposal.go` (enum + 교차 필드) · `src/tools/approvals.ts` (요청 생성 거부)

KEP에서 가져올 것 셋:
- 종결 사유를 자유 문자열이 아니라 **enum**으로 (`해소` / `제거` / `승인`). `Status.IsValid()`가 그 형태다
- **교차 필드 정합성** 1개 — `status:implemented implies stage:stable` 과 같은 꼴로, `종결사유=승인`이면 `사용자 발언 원문` 필드가 비면 안 된다
- **음성 픽스처** — `testdata/invalid-status.yaml` 처럼 깨진 입력 파일을 검사마다 하나씩

spec-workflow-mcp에서 가져올 것 하나: 실패를 경고로 찍지 말고 **다음 단계의 입구를 닫는다.**

`이월 횟수 ≥ 2 이면 발행 차단`은 선례가 없다. 정수 필드 하나 + 비교 한 줄이다.
**비용**: 검증기 50~70줄 + 음성 픽스처 3개.

---

## 6. 이 조사가 뒤집은 전제

1. **"기존 자산에 기계 검사가 없는 것은 우리가 덜 만들어서다"** — 아니다. star 상위 5건 중 4건이 기계 검사 없이 돌고, spec-kit은 없는 쪽을 **설계 의도로 명시**한다. 공백이지 낙후가 아니다.
2. **"spec-driven 프레임워크를 도입하면 C1~C7이 줄어든다"** — 안 준다. spec-kit·Kiro·Agent OS·CCPM 전부 C3·C6·C7에 무방비다. CCPM의 `validate.sh`는 발견 여부와 무관하게 `exit 0`이다.
3. **"게이트를 만드는 것이 어려운 일이다"** — 아니다. 실측된 가장 강한 게이트(KEP)가 struct 태그 + enum + 교차 규칙 1개다. 어려운 건 게이트를 **건너뛸 수 없게 만드는 것**이고, 그건 코드가 아니라 배치의 문제다(KEP는 CI required check, spec-kit은 사람이 부르는 커맨드).

---

## 7. 정정 내역

2차 워크플로 합성본에서 아래 3건이 틀려 직접 대조 후 고쳤다.

| 주장 | 실측 |
|---|---|
| KEP 검증기가 `pkg/repo/validate.go` | 그 파일은 **없다.** 실체는 `api/proposal.go` + `test/metadata_test.go` + `hack/verify-kep-metadata.sh` |
| OpenSpec 차단 여부 `?` | `exit≠0`이 archive를 막는다. 본문 SHALL/MUST·시나리오 소실까지 검사한다 |
| Vale 게이트는 `README.md`만 | 그건 Vale 저장소의 자기 lint다. Vale은 검증 *대상*이 아니라 *수단*으로 봐야 한다 |

1차 워크플로는 통째로 폐기했다 — 서브에이전트가 star 수를 날조했고(`ECC 244K` 등), MIL-STD·SPARK Ada·checkpatch를 기획 하네스로 분류했다.

---

## 8. 이 조사가 못 본 것

- **비공개·사내 프로세스.** 조사 범위가 공개 저장소다. 규제 산업의 design history file, 제안서 심사 프로세스는 표면만 봤고 실물 검증기를 못 봤다.
- **AWS Kiro의 neuro-symbolic 검증 내부.** 벤더 문서 기준이라 SMT 부분이 실제로 무엇을 푸는지 (미확인). 다만 "건너뛰기 허용"은 공식 문서 명시라 차단 판정에는 영향 없다.
- **각 도구의 실사용 실패율.** 게이트 존재는 확인했으나 그 게이트가 현장에서 실제로 결함을 잡는 비율은 조사 범위 밖이다.
- **한국어 산문에 대한 Vale 규칙의 적합성.** `existence`·`occurrence`는 문제없으나, 어절 단위 검사와 `readability` 지표는 한국어에서 (미검증).
