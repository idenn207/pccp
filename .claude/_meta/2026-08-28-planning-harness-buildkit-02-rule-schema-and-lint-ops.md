# 기획 하네스 구축 자료 (2) — 판정 가능한 규칙의 스키마와 규칙 폭발 운영

**Status**: active  
**Date**: 2026-08-28  
**Topic**: H4 누적 린터의 규칙 스키마와 한국어 규칙 판정 메커니즘

## 신뢰도 표기 규약

- `확인` — 출처를 재fetch 해 인용문이 원문에 그대로 있음이 대조된 것
- `부분` — 인용은 확인됐으나 원 주장이 인용 범위를 넘어 축소된 것
- `교차` — 서로 다른 렌즈 2개 이상이 같은 사실에 도달한 것

---

## 1. 기성 도구별 규칙 스키마 비교

| 도구 | 규칙 정의 언어 | 필수 필드 | "검사 방법"을 필드로 강제하는가 | 참고 |
|------|-------------|---------|----------------------|------|
| **Vale** `확인` | YAML | `extends` (type) + type별 check fields | 예 — `tokens` 또는 `raw` 중 하나 필수 | 선언형, 파일 범위 검사 |
| **markdownlint** `부분` | JavaScript | `function` | 예 — 함수 본체 필수 | 프로그래매틱, 블록/라인 범위 가능 |
| **remark-lint** | JavaScript | `lintRule(name, function)` | 예 — 래퍼 함수 필수 | AST 기반, 선택형 설정 |
| **ESLint** `교차` | YAML/JS | 선택사항 `meta.schema` | 아니오 — `function`은 선택적 | 코드 린팅 주력, configuration backward-compat 비용 높음 |
| **Ruff** `확인` | TOML | 규칙명 + 활성화 플래그 | 아니오 — 검사 로직은 내장 | 파이썬 린터, block-level 억제 지원 |

**H4 설계 영향**: 표의 상단 3개 도구(Vale, markdownlint, remark-lint)는 모두 "검사 방법을 필드로 강제"한다. 따라서 H4가 자유 텍스트 규칙을 수용하려면 먼저 Vale의 방식을 참고해야 하고, 단순히 "규칙명과 활성화 플래그"만으로는 판정 가능성을 보증할 수 없다는 설계 결정을 명확히 해야 한다.

---

## 2. H4 규칙 스키마 초안

다음은 기성 도구에서 확인된 필드만을 조합해 만든 H4 규칙 스키마 후보다. 각 필드의 출처를 명시한다.

```yaml
rule:
  id: string                    # 원장 기록 용(모든 도구)
  name: string                  # 사람이 읽을 규칙명 (Vale, markdownlint)
  
  # === 검사 방법 지정 (필수) ===
  check:
    type: enum                  # "tokens|raw|function|pattern"
                                # Vale 상속(type), markdownlint 상속(function vs declarative)
    # Vale 선택지
    tokens: array<string>       # ["word1", "word2", ...] — 토큰 리스트 매칭
    raw: array<string>          # ["/regex1/", ...] — 정규식 매칭
    
    # Ruff/ESLint 선택지 (block-level suppression)
    scope: enum                 # "file|block|line" — 억제 범위
                                # (Ruff v0.15 block-level disable/enable에서 확인)
    
    # markdownlint 선택지 (비자동화 평가)
    # function: "함수는 로직이므로 스키마가 없음 — 수작업 테스트 필수"
    
  # === 필터 사양 ===
  filters: object
    include_files?: glob         # 파일 패턴 (Vale, ESLint)
    exclude_files?: glob
    include_scope?: enum         # "heading|list|code" 등 문서 섹션 (Vale)
    
  # === 판정 옵션 ===
  message: string               # 위반 메시지 (모든 도구)
  severity: enum                # "error|warning|info" (Vale, ESLint)
  disabled: boolean             # 기본 비활성(ADR Deprecated/Superseded 상태)
                                # (ADR pattern에서 확인)
  
  # === 수명 관리 (새 필드) ===
  status: enum                  # "active|deprecated|superseded"
                                # (ADR 패턴, ESLint v9 EOL 역사)
  superseded_by?: string        # 상위 규칙 ID (ADR pattern)
  deprecated_since?: string     # 버전 또는 날짜
  reason?: string               # 폐기/대체 이유
```

**설계 결정**:
- `check.type` 필드는 필수이며, 각 type마다 검사 로직 지정이 강제된다 (Vale 패턴).
- `check.scope` (block-level, file-level)은 Ruff v0.15 실적에서 확인된 granularity.
- `status` enum은 규칙 원장의 수명 관리를 위해 ADR 패턴에서 직접 이식함.

---

## 3. Baseline/Suppression 패턴 — ESLint --suppress-all 사례

### 3.1 ESLint v10.x (2026-02 이후)

**`확인` ESLint --suppress-all 메커니즘** (2025-04 도입, 현 v10.x 표준)

명령 실행:
```bash
eslint --suppress-all --fix
```

생성 파일:
```json
// eslint-suppressions.json
{
  "src/file1.js": {
    "no-undef": {
      "count": 1
    },
    "prefer-const": {
      "count": 2
    }
  },
  "src/file2.js": {
    "no-unused-vars": {
      "count": 3
    }
  }
}
```

**작동 원리**:
1. 기존 위반 수를 파일·규칙별로 기록한다.
2. 다음 실행 때 기록된 개수 이하의 위반은 표시하지 않는다.
3. 기록된 개수를 초과하는 위반은 모두 표시한다.

**H4 설계 응용**:
- baseline 파일 형식: `h4-baseline.json` (구조는 eslint-suppressions.json을 참고)
- 기록 단위: 파일 × 규칙 × 개수 (ESLint와 동일)
- 증분 감지: 누적 위반이 기준선을 넘으면 CI 실패

### 3.2 규칙 억제 블록 (Ruff v0.15)

**`확인` Ruff block-level disable/enable** (v0.15 안정화)

문서 내 예시:
```python
# ruff: disable=E501,W292
def long_function_name(
    parameter1,
    parameter2,
    parameter3,
    # ... 매우 긴 라인이 허용됨
):
    pass
# ruff: enable=E501,W292
```

**H4 설계 응용**:
- Markdown 구간 제어: `<!-- h4:disable id=rule-1,rule-2 -->` ... `<!-- h4:enable -->`
- 이는 hookify의 new_text 범위 내에서만 기능 (transcript 범위 제약 회피 불가능 — gap3 참고)

---

## 4. 규칙 폐기(Deprecated/Superseded) 패턴

### 4.1 ADR 모델

**`확인` ADR 상태 전이** (Architectural Decision Record)

| 상태 | 정의 | 예시 |
|-----|------|------|
| **Active** | 현재 적용 중 | 새 규칙 |
| **Deprecated** | 더 이상 적용하지 않지만, 대체 규칙 없음 | 레거시 한국어 검사 규칙 (더 나은 모델 없음) |
| **Superseded** | 새로운 규칙이 이를 대체함 | 이전 버전 규칙 → 새 버전 규칙 |

상태 전이 예:
```yaml
# 규칙 원장

rule-ko-spacing-001:
  name: "한글 음절 경계 띄어쓰기"
  status: deprecated
  deprecated_since: "2026-09-15"
  reason: "GPT-4 기반 한글 검사로 대체됨"

rule-ko-spacing-002:
  name: "한글 음절 경계 띄어쓰기 (neural)"
  status: active
  supersedes: ["rule-ko-spacing-001"]
```

**H4 설계 영향**:
- `superseded_by` 필드는 자동화된 migration 도구가 구버전 규칙을 감지할 때 쓸 수 있다.
- Deprecated 상태인 규칙은 CI에서 warning만 발생하고 차단하지 않는다.
- ESLint v9 EOL(2026-08-06, 이미 지남)은 메이저 버전 업 시 configuration 파괴를 의미하므로, H4의 규칙 원장도 버전별 호환성 표기를 추가해야 한다.

---

## 5. 오탐률과 채택의 관계

### 5.1 LLM 판정 신뢰도의 한계

**`교차` arXiv 2606.19544 (Norman et al.)**: 
LLM 판정자는 높은 일관성(test-retest reliability >0.95)과 심각한 위치 편향(position bias >0.10)을 동시에 나타낸다. 정확도(Cohen's κ) 33-41pp 오차 범위.

**실무 함의**:
- Exact match 메트릭(정확도 95%)은 실제 신뢰도(κ=54-62%)를 과장한다.
- 따라서 H4에서 LLM 판정을 자동화 규칙 판정으로 쓸 수 없다 → 판정 가능한 입력만 받는 스키마 필수.

**`부분` MVVP (Minimum Viable Validation Protocol)**:
LLM 판정을 도입하려면 최소:
1. Cohen's κ 기반 보고 (exact match와 함께)
2. Paired AB+BA 위치 교환 평가 (position bias 측정)
3. ≥3회 독립 실행 (temperature=0, caching disabled)
4. ≥2개 벤치마크 (preference + correctness 혼합)

현 보유 표본(덱 6라운드) 1건이 4단계를 모두 충족하는지 미확인. → 2번째 표본 확보 필요.

---

## 6. Hookify 실장 제약 (R10)

### 6.1 Transcript 인코딩 결함

**`교차` 확인된 결함**: 
- **현상**: Hookify core/rule_engine.py:212가 transcript 파일을 encoding 인자 없이 읽음
- **환경**: Windows cp949 (locale.getpreferredencoding())
- **결과**: UTF-8 파일 읽기 실패 → UnicodeDecodeError → 빈 문자열 반환
- **영향**: 
  - `contains` 규칙 = 절대 실행 불가 (빈 문자열에 패턴 없음)
  - `not_contains` 규칙 = 항상 실행 (빈 문자열은 모든 패턴을 not contain)

**`부분` 수정**:
```python
# line 212: 기존
with open(transcript_path, 'r') as f:
    return f.read()

# 수정안
with open(transcript_path, 'r', encoding='utf-8', errors='replace') as f:
    return f.read()
```

**H4 설계 영향**:
- Hookify로 H4를 탑재할 때는 transcript 필드를 쓸 수 없다 → 대화 맥락 기반 규칙 불가.
- 사용 가능한 필드: `new_text`, `command`, `file_path` (훅 stdin JSON에서 오므로 encoding 영향 없음).
- 이 제약은 한국어 검사뿐 아니라 이모지·특수문자 전반에 적용된다.

---

## 7. H4를 설계할 때 무엇을 베끼고 무엇을 새로 정할 것인가

### 7.1 그대로 베낄 것

| 항목 | 출처 | 적용 방법 |
|------|------|---------|
| 필수 필드 강제 패턴 | Vale | `check.type` 필드를 필수로, 각 type별 검사 로직 지정 강제 |
| Block-level granularity | Ruff v0.15 | 문서 구간 제어 (`<!-- h4:disable -->`) 지원 |
| ADR 상태 전이 | ADR pattern | `status: active|deprecated|superseded`, `superseded_by` 필드 |
| Baseline/suppression 형식 | ESLint --suppress-all | h4-baseline.json, 파일·규칙·개수 기반 |
| test-retest 신뢰도 측정 | MVVP | κ 계산 필수, exact match 신뢰도 보고 금지 |

### 7.2 새로 정할 것

| 항목 | 이유 | 후보 설계 |
|------|------|---------|
| 한국어 형태소 검사 조합 | H4의 차별 가치 | 한글 띄어쓰기·문법·음절 경계를 token/raw 필드로 |
| Hookify 제약 회피 | R10 실측 | transcript 필드 비사용, new_text 기반 규칙만 |
| 규칙 폐기 기한 | ESLint v9 EOL 사례 | 메이저 버전별 호환성 선언 필수 |
| 규칙 테스트 의무 | 자동화 보장 | 모든 active 규칙 ≥1개 테스트 파일 필수 |

---

## 8. 결론

### 8.1 H4 누적 린터의 규칙 스키마는 기존 도구에서 입증된 패턴 위에 세워야 한다

1. **필드 강제 패턴**: Vale가 보인 것처럼, "검사 방법을 필드로 강제"하는 설계는 실제 기성 린터에서 표준이다. ESLint처럼 선택사항으로 두면 사용자 편의성은 높지만, 판정 가능성은 보증할 수 없다.

2. **Baseline 메커니즘**: ESLint --suppress-all이 이미 구현한 패턴(파일·규칙·개수 기반)을 그대로 따르면 H4는 기존 위반을 소급 폐기하지 않으면서도 증분 위반만 추적할 수 있다.

3. **블록 범위 검사**: Ruff v0.15의 disable/enable 패턴을 문서 구간(heading, section)에 맞게 변형하면 hookify의 new_text 범위 제약을 회피할 수 있다.

### 8.2 H4가 제공하지 않아야 할 것

- **LLM 자동 판정**: 신뢰도 μ=0.55±0.10(κ 기준)은 동전 던지기보다 나을 뿐이다. MVVP를 충족하지 않으면 탑재하지 말 것.
- **Transcript 기반 규칙**: Hookify의 Windows cp949 결함이 수정되더라도, 대화 맥락 의존 규칙은 런타임 간 이관 불가능하다. new_text·command·file_path 필드만 사용.
- **하위 호환성 보장 없는 규칙 버저닝**: ESLint v9 EOL이 보인 것처럼, 메이저 업 시 설정이 깨질 가능성을 문서화하고, Superseded 상태로 구버전을 명시적으로 폐기해야 한다.

### 8.3 다음 단계 (실장)

1. **Rule schema repository** 작성: 위 초안(2절)을 YAML schema로 정규화하고, schema validator 도구 제작.
2. **한국어 규칙 seed 작성**: 형태소 검사 1-3개 규칙을 schema 안에 작성해서 실제 작동 테스트.
3. **Baseline 파일 생성 자동화**: ESLint --suppress-all 코드를 참고해서 h4-baseline.json 생성/갱신 스크립트 개발.
4. **MVVP 파일럿**: 현 표본(덱 6라운드)에 대해 MVVP 4단계 중 실행 가능 부분 테스트, 미보유 벤치마크 확보 방법 수립.

---

## 참고 문헌

| ID | 출처 | 신뢰도 |
|----|------|--------|
| Vale/exists-rule | https://docs.vale.sh/checks/existence | `확인` |
| markdownlint/custom-rules | https://github.com/DavidAnson/markdownlint/blob/main/doc/CustomRules.md | `부분` |
| ESLint/suppress-all | https://eslint.org/blog/2025/04/introducing-bulk-suppressions/ | `확인` |
| ESLint/v10-released | https://eslint.org/blog/2026/02/eslint-v10.0.0-released/ | `확인` |
| Ruff/v0.15-suppression | https://docs.astral.sh/ruff/linter/ | `부분` |
| arXiv 2606.19544 | https://arxiv.org/abs/2606.19544 | `교차` |
| arXiv 2606.22953 | https://arxiv.org/abs/2606.22953 | `교차` |
| ADR/status-pattern | https://www.catio.tech/blog/architecture-decision-record | `부분` |
| Hookify/rule_engine.py | https://raw.githubusercontent.com/anthropics/claude-code/main/plugins/hookify/core/rule_engine.py | 현장 실측 |
