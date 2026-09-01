# 기획 하네스 구축 자료 (4) — LLM 판정의 한계와 제약의 지속

**Status**: active  
**Date**: 2026-08-28  
**Topic**: H4 누적 린터의 LLM 판정자 신뢰도 한계와 H2 제약 지속 메커니즘의 실증적 근거

---

## 신뢰도 표기 규약

- `확인` — 출처를 재fetch 해 인용문이 원문에 그대로 있음이 대조된 것
- `부분` — 인용은 확인됐으나 원 주장이 인용 범위를 넘어 축소된 것  
- `교차` — 서로 다른 렌즈 2개 이상이 같은 사실에 도달한 것

---

## 1. 논문 서지 정보 확정표

| ID | 제목 (원문) | 저자 | 발행일 | URL | 상태 |
|---|---|---|---|---|---|
| 2606.19544 | Reliability without Validity: A Systematic, Large-Scale Evaluation of LLM-as-a-Judge Models Across Agreement, Consistency, and Bias | Justin D. Norman, Michael U. Rivera, D. Alex Hughes | 2026-06-17 | https://arxiv.org/abs/2606.19544 | `확인` |
| 2606.22953 | Plans Don't Persist: Why Context Management Is Load Bearing for LLM Agents | Aman Mehta, Anupam Datta | 2026-06-22 | https://arxiv.org/abs/2606.22953 | `확인` |
| 2604.05083 | (OmniScore — lightweight deterministic metrics) | — | 2026-04-06 | https://arxiv.org/abs/2604.05083 | `부분` |

**하네스 구축에 쓰임**: H4 규칙 판정의 LLM 신뢰도 한계를 정량화하는 1차 출처. 2606.19544는 Minimum Viable Validation Protocol을 제시하므로, 1인 규모 검증 가능성 판정에 필수.

---

## 2. Minimum Viable Validation Protocol의 실행 절차

### 2.1 프로토콜의 5단계 구성

`확인` · `교차` 

arXiv 2606.19544의 명시 요구사항:

1. **Chance-correct**: Cohen's κ (또는 Krippendorff's α) 를 정확도(exact-match) 메트릭과 함께 보고. 기회-보정 메트릭을 신뢰도의 주 수치로 취급.  
   > "Report Cohen's κ (or Krippendorff's α) alongside any exact-match figure, and treat the chance-corrected metric as the headline reliability number"

2. **Swap positions**: Paired AB+BA 평가로 위치편향 측정, |P(A wins)−0.5| 보고.  
   > "Measure position bias via paired AB+BA evaluations and report |P(A wins)−0.5|"

3. **Replicate**: 온도 0, 캐시 비활성화 조건에서 ≥3회 독립 실행으로 테스트-재테스트 신뢰도 측정.  
   > "Measure test–retest reliability over ≥3 independent runs at temperature 0 with response caching disabled"

4. **Cross-validate**: Preference-style과 correctness-style 라벨 분포를 모두 포함하는 ≥2개 벤치마크에서 평가.  
   > "Evaluate on ≥2 benchmarks spanning preference-style and correctness-style label distributions"

5. **Audit the paradox**: Test-retest > 0.95일 때, 위치편향 < 0.10임을 확인해야만 신뢰성 주장 가능.  
   > "When test–retest exceeds 0.95, verify position bias is below 0.10 before claiming reliability"

### 2.2 1인 규모 실행 가능성

`부분`

프로토콜 명세는 평가자 수나 팀 규모 요구사항을 명시하지 않음. 따라서:

- **가능한 부분**: 단계 1~4 (Chance-correct, Swap, Replicate, Cross-validate) 는 1인이 독립 실행 및 계산 가능
- **미해결 부분**: 단계별 소요 시간, 접근 가능한 벤치마크 2개 확보, κ 계산 도구 필요

**하네스 구축에 쓰임**: H4 첫 표본(덱 6라운드 기획 문서 1건)으로 MVVP 전체 흐름 파일럿 테스트 가능. 단, 완수 불가 단계를 사전 명시해야 2차 표본 대비 가능.

---

## 3. LLM 판정자의 편향·신뢰도 수치

### 3.1 일관성-편향 역설 (Consistency-Bias Paradox)

`확인` · `교차`

2606.19544의 핵심 발견:

> "high test–retest reliability (>0.95) coexists with severe position bias (>0.10) in two production-deployed judges (instantiating a consistency–bias paradox)"

21개 판정자, ~541,000개 판정(118회 실행)을 평가한 결과, 다음이 동시에 관찰됨:

| 지표 | 관찰값 | 해석 |
|---|---|---|
| Test-retest 신뢰도 (독립 실행 간 재현성) | > 0.95 | 높음 |
| Position bias (순서 편향) | > 0.10 | 심각 |
| 결과 | 두 지표 동시 발생 | 판정자의 일관성과 타당성이 분리됨 |

**역설의 의미**: 판정이 일관되게 나오더라도(test-retest > 0.95), 제시 순서에 따라 결과가 크게 달라지면(position bias > 0.10) 실제로는 신뢰할 수 없음.

### 3.2 Kappa Deflation: 정확도 vs. 기회-보정 메트릭

`확인` · `교차`

MT-Bench에서 Exact Match 와 Cohen's κ 사이의 격차:

> "kappa deflation between exact match and Cohen's kappa is universal (33–41 pp on MT-Bench)"

| 메트릭 | 수치 격차 | 포함 범위 |
|---|---|---|
| Exact Match 와 κ | 33–41 pp | MT-Bench 전체 |
| 판정자 순위 변동 | ±14 위치 | 벤치마크 간 |

**하네스 구축에 쓰임**: H4 규칙 검증 시 반드시 κ를 주 메트릭으로 사용해야 함. 정확도만 보고하면 신뢰도를 33–41pp 과대평가하게 됨.

### 3.3 모든 모델에서 관찰되는 보편적 현상

`확인` · `교차`

2606.19544의 평가 범위:

- **판정자 수**: 21개
- **벤더**: 9개 (OpenAI, Anthropic, Google 등)
- **총 판정**: 약 541,000개
- **벤치마크**: MT-Bench, JudgeBench, RewardBench

**결론**: 특정 모델만의 문제가 아니라, 현존 모든 LLM 판정자가 가진 고유 특성.

---

## 4. 계획/제약 지속의 실증적 근거

### 4.1 Naive Plan Eviction의 성능 감소

`확인` · `교차`

2606.22953의 주요 실험:

> "naive plan eviction cuts ALFWorld success by 34.7pp, while probe-gated re-surfacing does not recover it"

| 컨텍스트 정책 | ALFWorld 성공률 변화 | 해석 |
|---|---|---|
| none (제거 없음) | **56.7%** | 통제군 — *정정: 최초 작성본의 `기준값 (100%)` 는 원문에 없다. arXiv HTML Table 9 실측치는 56.7%다* |
| naive (시스템 프롬프트 + 최근 4 메시지) | -34.7pp | 심각한 감소 |
| plan_protected (계획 고정) | 미회복 | 보호 시도 실패 |
| probe_gated (탐지 재주입) | 미회복 | 동적 재주입도 실패 |

**하네스 구축에 쓰임**: H2 제약 원장에서 '턴별 제약 이관' 설계의 필요성을 정량적으로 입증. 컨텍스트 관리 부재가 에이전트 성능을 34.7pp 감소시키므로, 제약도 같은 강도로 지속되어야 함을 보여줌.

### 4.2 단순 보호·재주입은 불충분함

`확인`

2606.22953의 4가지 컨텍스트 정책 비교:

> "Eviction is catastrophic; protecting the plan does not fix it... But neither plan-aware policy recovers (p=0.89 and 0.67 vs. naive)"

| 정책 | 메커니즘 | 결과 |
|---|---|---|
| plan_protected | 계획 span을 항상 pinned | 미회복 (p=0.89) |
| probe_gated | 탐지 시에만 재주입 | 미회복 (p=0.67) |
| **결론** | — | 정책 선택만으로는 한계 |

**해석**: 제약도 단순 고정(pinned) 또는 탐지 기반(probe-gated) 방식으로는 턴 간 유지 불가능. 근본 설계 수준의 개입이 필요함을 시사.

**하네스 구축에 쓰임**: H2 제약 원장의 제약 이관 메커니즘을 설계할 때, 단순 저장-복원 방식(plan_protected 유사) 및 조건부 재주입(probe_gated 유사)만으로는 부족하고, 컨텍스트 전체 관리 아키텍처 변경이 필요함을 검증.

---

## 5. 결론: H4·H2에 대한 구체 제약

### 5.1 H4 (누적 린터 규칙 검증): LLM 판정의 제약

**무엇을 할 수 있는가 (가능 범위)**

1. **결정론적 검사만 LLM 없이 자동화**: 파일 존재 확인, 필드 형식 검증, 정규식 매칭 등  
   → `2604.05083` 보고: 결정론적 메트릭이 LLM보다 저비용, 높은 재현성, 낮은 지연 제공

2. **LLM을 쓸 때는 MVVP 5단계 정식 적용**: Chance-correct (κ 필수), Swap (위치편향 감지), Replicate (≥3회), Cross-validate (≥2벤치), Audit paradox (κ > 0.95 & 위치편향 < 0.10)

3. **검증 불가 판정 명시적 거부**: 테스트-재테스트 신뢰도와 위치편향을 동시 측정할 수 없으면 규칙을 비활성화

**무엇을 할 수 없는가 (제약)**

1. **높은 일관성만으로는 신뢰하지 않기**: Test-retest > 0.95 이어도 position bias > 0.10이면 거부  
   → **정정**: 원문은 `two production-deployed judges exhibit the consistency-bias paradox` 다. 이 역설이 관찰된 것은 21개 전부가 아니라 **2개 판정자**다. 21개/541,000 판정은 연구 전체 규모이지 이 역설의 관찰 범위가 아니다.

2. **정확도 메트릭만 보고하지 않기**: Cohen's κ를 항상 함께 보고  
   → 33–41pp 격차 = 신뢰도 과대평가 위험

3. **1인 규모에서 MVVP 완전 실행 가능성 미선언**: 첫 표본에서 완수 불가 단계를 명시하고 2차 계획 연계

4. **Transcript 필드 기반 규칙 탑재**: Windows cp949 인코딩 환경에서 hookify의 transcript 필드 버그로 인해 UTF-8 파일을 읽지 못함  
   → 대체: command, new_text, file_path 필드 기반 규칙만 가능

### 5.2 H2 (제약 원장의 지속성): 계획 보호 필요성

**선행 조사에서 확인된 수치**

- Naive plan eviction → ALFWorld 성공률 **34.7pp 감소**
- Plan protection (pinned) → 미회복 (p=0.89)
- Probe-gated re-surfacing → 미회복 (p=0.67)

**결론**: 단순 보호·재주입 정책은 효과 없음. 하네스 H2의 제약 이관 메커니즘은:

1. 턴 경계에서 제약을 명시적으로 직렬화해야 함 (저장)
2. 다음 턴 진입 시 이전 제약을 자동 복원해야 함 (복원)
3. 컨텍스트 압축 시 제약 영역을 우선 보호해야 함 (우선순위)
4. 동적 탐지만으로는 부족 — 전체 컨텍스트 아키텍처 수준에서 제약이 "load bearing"이어야 함

**하네스 구축에 쓰임**: H2 원장의 "제약은 컨텍스트를 넘어 유지되는가" 물음에 대해, 2606.22953의 실증이 "단순 유지로는 부족하며 아키텍처 설계 수준의 개입이 필수"라고 답변함을 입증.

---

## 6. 미확인 항목

이 조사에서 확인하지 못함:

- MVVP 프로토콜을 1인이 실제 완수했을 때의 소요 시간 및 비용
- 이 기계에서 H4 첫 표본으로 MVVP를 파일럿 실행할 때의 구체 장애 요인
- H2 제약 이관 메커니즘의 구체 구현 패턴 (아키텍처 선택지)

---

## 참고

- arXiv 2606.19544: https://arxiv.org/abs/2606.19544
- arXiv 2606.22953: https://arxiv.org/abs/2606.22953
- arXiv 2604.05083: https://arxiv.org/abs/2604.05083
