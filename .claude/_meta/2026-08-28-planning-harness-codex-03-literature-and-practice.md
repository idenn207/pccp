# Codex 조사 03 — 문헌·현장 기록과 기획 도메인 선례

**Status**: active
**Date**: 2026-08-28
**Topic**: LLM 판정 한계, 계획 지속, harness 운영·철거, 비코드 산출물 게이트

## 범위

관점 F·G·H·I를 다룬다. 논문 ID·제목·저자는 arXiv abs를 직접 열어 확인한 경우만 적는다. 문헌 간 결론이 어긋나면 적용 범위를 나누고 그대로 남긴다.

## F. LLM 판정 한계

### `arXiv:2606.19544` 식별

| 주장 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|
| `arXiv:2606.19544`의 제목은 *Reliability without Validity: A Systematic, Large-Scale Evaluation of LLM-as-a-Judge Models Across Agreement, Consistency, and Bias* | 확인 | [arXiv abs](https://arxiv.org/abs/2606.19544), 2026-06-17 | `arXiv:2606.19544` / `Reliability without Validity: A Systematic, Large-Scale Evaluation of LLM-as-a-Judge Models Across Agreement, Consistency, and Bias` |
| 저자는 Justin D. Norman, Michael U. Rivera, D. Alex Hughes | 확인 | 같은 URL, 2026-06-17 | `Justin D. Norman` / `Michael U. Rivera` / `D. Alex Hughes` |
| 최초 제출은 2026-06-17이며 abs에는 arXiv v1만 표시된다 | 확인 | 같은 URL, 2026-06-17 | `[Submitted on 17 Jun 2026]` / `[v1] Wed, 17 Jun 2026 19:37:13 UTC` |

### Minimum Viable Validation Protocol

| 단계 | 원문 요구 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|---|
| 1. Chance-correct | exact match와 함께 Cohen's κ 또는 Krippendorff's α를 보고하고 대표 신뢰도 수치로 삼음 | 확인 | [논문 HTML](https://arxiv.org/html/2606.19544v1), 2026-06-17 | `Report Cohen's κ (or Krippendorff's α) alongside any exact-match figure, and treat the chance-corrected metric as the headline reliability number.` |
| 2. Swap positions | AB·BA 쌍을 평가하고 위치 편향을 측정 | 확인 | 같은 URL | `Measure position bias via paired AB+BA evaluations and report \|P(A wins)-0.5\|.` |
| 3. Replicate | temperature 0·cache off에서 독립 실행 3회 이상 | 확인 | 같은 URL | `Measure test–retest reliability over ≥3 independent runs at temperature 0 with response caching disabled.` |
| 4. Cross-validate | 선호형·정답형 label distribution을 포괄하는 benchmark 2개 이상 | 확인 | 같은 URL | `Evaluate on ≥2 benchmarks spanning preference-style and correctness-style label distributions.` |
| 5. Audit the paradox | test–retest가 0.95를 넘으면 position bias가 0.10 미만인지 확인 | 확인 | 같은 URL | `When test–retest exceeds 0.95, verify position bias is below 0.10 before claiming reliability.` |

### 최소 반복·표본의 실제 범위

| 주장 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|
| consistency 실험은 항목마다 3~5회 독립 실행하고 AB·BA 순서를 제시했다 | 확인 | [논문 HTML](https://arxiv.org/html/2606.19544v1), 2026-06-17 | `runs N∈[3,5] independent evaluations per item` / `presenting each pair in both AB and BA orderings` |
| 저자 실험의 benchmark 크기는 2,391쌍·350항목·2,981쌍이다. 이는 MVVP 최소치가 아니다 | 확인 | 같은 URL | `MT-Bench contributes 2,391` / `JudgeBench contributes 350` / `RewardBench contributes 2,981` |
| MVVP에는 최소 item/document 수가 없고, 논문도 그 결정을 future work로 둔다 | 확인 | 같은 URL | `providing a principled basis for sample-size and replicate-count decisions in future judge-validation work` |
| 연구 범위는 영어 text-only benchmark이며 다국어 외삽을 경고한다 | 확인 | 같은 URL | `three established English-language, text-only benchmarks` / `caution against extrapolating` / `without further measurement.` |
| 모든 judge가 단일 pairwise template에서 평가됐다 | 확인 | 같은 URL | `All judges were evaluated under a single pairwise comparison template` |

### R6 적용 판정

| 원문 요구 | 1인·문서 수십 건 적용 판정 | 신뢰도 | 근거 |
|---|---|---|---|
| 항목당 `≥3`회 + AB·BA | 호출 자체는 가능하다. 다만 “최소 6판정/문서쌍”은 두 요구를 곱한 산술 추론이지 논문이 명시한 총판정 최소치는 아니다 | 부분 | MVVP 2·3단계 및 `N∈[3,5]` |
| chance-corrected human agreement | 1인이 gold label을 만들 수는 있으나 그 인간의 self-reliability 최소 표본은 원문에 없다 | 부분 | item 최소치가 future work |
| `≥2` benchmark·선호형/정답형 | 현재 문서 수십 건이 두 독립 benchmark와 gold label을 갖췄다는 증거가 없다 | 부분 | MVVP 4단계 |
| 한국어 기획 문서 | 직접 적용 근거 없음 | 확인 | 영어 text-only limitation |

종합 판정은 **부분**이다. AB·BA·3회 반복은 pilot으로 실행 가능하지만, 이를 “MVVP 검증 완료”라고 부를 근거는 없다. 최소 item 수·한국어 gold set·독립 benchmark 구성이 비어 있다.

### 2025-08 이후 추가 1차 문헌

| 문헌 | 확인 사실 | 신뢰도 | 원문 인용 | 적용 경계 |
|---|---|---|---|---|
| Haldar·Hockenmaier, *Rating Roulette: Self-Inconsistency in LLM-As-A-Judge Frameworks*, Findings of EMNLP 2025, [공식 논문](https://aclanthology.org/2025.findings-emnlp.1361/), 2025-11 | 같은 설정의 반복 실행에서 낮은 intra-rater reliability를 보고 | 확인 | `Rating Roulette: Self-Inconsistency in LLM-As-A-Judge Frameworks` / `Rajarshi Haldar, Julia Hockenmaier` / `LLM judges have low intra-rater reliability in their assigned scores across different runs.` | 단일 실행 판정을 차단 근거로 쓰기 어려움 |
| 같은 논문 | 5회까지 늘려도 그 실험의 self-reliability 차이는 유의하지 않았음 | 확인 | `up to 5 runs but found no significant difference in self-reliability` | 3회가 보편 최소라는 증명은 아님 |
| 같은 논문 | 단순 다수결은 human agreement를 높였지만 variance를 완전히 끄면 성능이 낮아짐 | 확인 | `simple majority vote, can improve agreement` / `eliminating variance entirely` / `hurts performance.` | MVVP temperature 0 요구와 긴장; 그대로 병존 |
| Wang·Zhang·Choi, *Improving LLM-as-a-Judge Inference with the Judgment Distribution*, [공식 논문](https://aclanthology.org/2025.findings-emnlp.1259/), 2025-11 | judgment token distribution의 mean이 mode보다 모든 평가 설정에서 우세 | 확인 | `Improving LLM-as-a-Judge Inference with the Judgment Distribution` / `Victor Wang, Michael JQ Zhang, Eunsol Choi` / `taking the mean of the judgment distribution consistently outperforms taking the mode` / `in all evaluation settings` | token distribution 접근 없는 하네스에는 바로 이식 불가 |
| 같은 논문 | CoT가 분포 폭을 줄여 성능을 해칠 수 있음 | 확인 | `CoT can collapse the spread of the judgment distribution, often harming performance.` | 긴 판정 이유가 정확도를 보장하지 않음 |
| Collot 외, *Balanced Accuracy: The Right Metric for Evaluating LLM Judges -- Explained through Youden's J statistic*, [arXiv abs](https://arxiv.org/abs/2512.08121), 2025-12-08 | ground-truth 분류에서 Accuracy·Precision·F1의 class imbalance 민감성을 지적 | 확인 | `arXiv:2512.08121` / `Title:Balanced Accuracy: The Right Metric for Evaluating LLM Judges -- Explained through Youden's J statistic` / `Authors:Stephane Collot` / `Accuracy, Precision, and F1, are sensitive to class imbalance` | pointwise deterministic rule에는 κ와 다른 지표 필요 |
| 같은 논문 | judge 선택 목표가 ground truth accuracy이면 agreement가 목적과 다르다고 함 | 확인 | `our goal is accuracy against ground truth, not consistency with another label source.` | pairwise 선호와 pointwise 정답 판정을 합치면 안 됨 |
| 같은 논문 | Balanced Accuracy도 confusion matrix·class별 오류율과 함께 보라고 함 | 확인 | `should be complemented with` / `confusion matrix and class-specific error rates.` | 단일 scalar threshold로 충분하지 않음 |
| Choi 외, *Diagnosing the Reliability of LLM-as-a-Judge via Item Response Theory*, [arXiv abs](https://arxiv.org/abs/2602.00521), 2026-01-31 | reliability를 prompt variation에 대한 intrinsic consistency와 human alignment로 분리 | 확인 | `arXiv:2602.00521` / `Title:Diagnosing the Reliability of LLM-as-a-Judge via Item Response Theory` / `Authors:Junhyuk Choi` / `intrinsic consistency` / `under prompt variations` / `human alignment` | 반복 안정성과 정확성을 분리해야 함 |
| Fu·Liu, *How Reliable is Multilingual LLM-as-a-Judge?*, [공식 논문](https://aclanthology.org/2025.findings-emnlp.587/), 2025-11 | 다언어 평가에서 언어 간 불일치와 저자 보고 평균 Fleiss' κ 약 0.3 | 확인 | `How Reliable is Multilingual LLM-as-a-Judge?` / `Xiyan Fu, Wei Liu` / `five models` / `five diverse tasks involving 25 languages` / `average Fleiss’ Kappa of approximately 0.3` | 영어 결과를 한국어에 그대로 승계 불가 |

### 문헌끼리 어긋나는 지점

| 축 | 문헌 A | 문헌 B | 유지할 불일치 |
|---|---|---|---|
| sampling | `2606.19544`: temperature 0에서 `≥3`회 | *Rating Roulette*: variance를 완전히 끄면 human agreement 성능 저하 | 합의시키지 않음. deployment 목적별로 별도 검증 필요 |
| headline metric | `2606.19544`: κ/α | `2512.08121`: pointwise ground truth에는 Balanced Accuracy·confusion matrix | pairwise 선호와 pointwise 정답에 다른 metric |
| 언어 | `2606.19544`: 영어 pairwise 중심 | multilingual EMNLP: 언어 간 일관성 낮음 | 한국어 별도 표본 필요 |

## G. 계획 지속과 외부 원장

### `arXiv:2606.22953` 식별·핵심 수치

| 주장 | 신뢰도 | 출처·날짜 | 원문 인용 |
|---|---|---|---|
| `arXiv:2606.22953`의 제목·저자는 *Plans Don't Persist: Why Context Management Is Load Bearing for LLM Agents*, Aman Mehta·Anupam Datta | 확인 | [arXiv abs](https://arxiv.org/abs/2606.22953), 2026-06-22 | `arXiv:2606.22953` / `[Submitted on 22 Jun 2026]` / `Title:Plans Don't Persist: Why Context Management Is Load Bearing for LLM Agents` / `Authors:Aman Mehta , Anupam Datta` |
| `34.7pp`는 초록에 있다 | 확인 | 같은 URL | `naive plan eviction cuts ALFWorld success by 34.7pp` |
| `56.7%→22.0%`도 본문에 있다 | 확인 | [논문 HTML](https://arxiv.org/html/2606.22953v1), 2026-06-22 | `Naive eviction nearly thirds task success (56.7%→22.0%, -34.7pp, p<0.001)` |

두 표현은 같은 실험 결과다. 조사 의제 PA0의 **“`56.7%→22%`는 날조” 판정은 오판**이다.

### 실제 시험한 정책과 결과

| 항목 | 신뢰도 | 출처·원문 인용 | 엄격 판정 |
|---|---|---|---|
| 표본·실행 | 확인 | [논문 HTML](https://arxiv.org/html/2606.22953v1) — `30 ALFWorld tasks (×5 runs =150 runs/policy` / `20-step cap` | task 30개, task당 5회, 정책당 150 run |
| 정책 | 확인 | `none (no eviction); naive` / `plan_protected (naive with the plan span always pinned)` / `probe_gated (naive, re-injecting the plan only on steps where the probe fires)` | append-only 원장이 아니라 네 context 정책 |
| 검정 | 확인 | `paired permutation (10k) with bootstrap 95% CIs` | 통계 절차 확인 |
| 정책별 결과 | 확인 | `none \| 56.7%` / `naive \| 22.0%` / `plan_protected \| 20.7%` / `probe_gated \| 24.7%` | plan 고정과 probe 재주입 모두 회복 증거 없음 |
| 저자 해석 | 확인(저자 해석) | `the evicted context is mostly recent observations and actions` / `re-surfacing a stale plan does not restore.` | likely reason이지 인과를 분리한 실험은 아님 |

별도 미확인: 자기갱신 scratchpad가 compression에서 static block보다 강한지는 논문이 `whether such a self-refreshing scratchpad survives compression better than a static block is an open question`이라고 남겼다([논문 HTML](https://arxiv.org/html/2606.22953v1), 2026-06-22).

### H2 근거 범위

HTML 전체에서 `append-only`, `ledger`, `constraint`를 검색했지만 일치 문장을 찾지 못했다. 이 논문이 지지하는 범위는 **중요 plan이 내부 상태에 지속된다고 가정하지 말고 필요한 context에 노출해야 한다**까지다. append-only 제약 원장의 효과를 지지한다고 쓰면 범위를 넘는다. 더구나 `plan_protected`와 `probe_gated`는 유의한 회복에 실패했다.

### 2025-08 이후 인접 자료

| 자료 | 확인 사실 | 신뢰도 | 출처·원문 인용 | H2 적용 경계 |
|---|---|---|---|---|
| *APEX-MEM: Agentic Semi-Structured Memory with Temporal Reasoning for Long-Term Conversational AI*, [arXiv abs](https://arxiv.org/abs/2604.14362), 2026-04-15 | temporal event를 append-only로 저장 | 확인 | `Title:APEX-MEM: Agentic Semi-Structured Memory with Temporal Reasoning for Long-Term Conversational AI` / `arXiv:2604.14362` / `append-only event storage where facts are anchored to temporally grounded events` | conversational memory이며 기획 제약 아님 |
| 같은 논문 | 변경·충돌 이력을 보존해 retrieval 때 resolution | 확인 | `preserves the full evolution of information including contradictions and revisions` | 보존 메커니즘 확인 |
| 같은 논문 Appendix F | 시스템 간 temporal reasoning 비교를 append-only의 간접 증거로 해석 | 부분 | `indirect evidence supporting APEX-MEM's append-only design by comparing temporal reasoning accuracy across systems with different update strategies.` | 동일 시스템 ablation이 아니라 독립 효과 미분리 |
| *Beyond Memory: A Templated Substrate for Heterogeneous Collaborative Knowledge Work with LLM Agents*, [arXiv abs](https://arxiv.org/abs/2607.24759), 2026-05-29 | wiki가 관행상 append-only이며 page amendment 허용 | 확인 | `Title:Beyond Memory: A Templated Substrate for Heterogeneous Collaborative Knowledge Work with LLM Agents` / `arXiv:2607.24759` / `append-only by convention: pages are added and amended, never deleted` | 저장 불변성과 같지 않음 |
| 같은 논문 | per-experiment detail 보존으로 재실행 없이 소급 감사 | 부분 | `the wiki preserved per-experiment run summaries with full per-question detail` / `R1 could retroactively audit without re-running.` | 소규모 case, 통제 비교 없음 |
| 같은 논문 limitation | longitudinal evidence와 팀 규모가 작고 대체 substrate 비교가 없음 | 확인 | `Longitudinal evidence is small` / `Case B is two researchers rather than a team.` / `does not compare against alternative substrates` | 효과 크기 일반화 불가 |
| *Organize then Retrieve: Hierarchical Memory Navigation for Efficient Agents* (`HORMA`), [arXiv abs](https://arxiv.org/abs/2606.11680), 2026-06-10 | summarized entity를 raw trajectory와 연결하고 raw를 timestamped directory에 저장 | 확인 | `Title:Organize then Retrieve: Hierarchical Memory Navigation for Efficient Agents` / `arXiv:2606.11680` / `we present HORMA` / `summarized entities are linked to the corresponding raw trajectories` | append-only·constraint ledger 아님 |

G의 최종 판정: append-only 보존이 감사 가능성을 높인 인접 자료는 있으나, **제약 준수 성공률에 대한 H2 직접 실증은 이 조사에서 확인하지 못했다.**

## H. 현장 기록

### Mitchell Hashimoto 원글 직독

| 주장 | 신뢰도 | 원출처·날짜 | 원문 인용 | 적용 한계 |
|---|---|---|---|---|
| 원글은 Mitchell Hashimoto의 *My AI Adoption Journey* | 확인 | [원글](https://mitchellh.com/writing/my-ai-adoption-journey), 2026-02-05 | `Mitchell Hashimoto` / `My AI Adoption Journey` / `February 5, 2026` | 제목·저자·날짜 직접 대조 |
| `harness engineering`은 agent mistake 뒤 재발 방지 해법을 환경에 넣는 원칙 | 확인 | 같은 URL | `anytime you find an agent makes a mistake, you take the time to engineer a solution such that the agent never makes that mistake again.` | C3 원칙의 직접 근거. 사용자 지적→검사 우선·차단 훅은 말하지 않음 |
| 구현 형태는 `AGENTS.md`와 programmed tools 두 가지 | 확인 | 같은 URL | `two forms: 1. Better implicit prompting (AGENTS.md)` / `2. Actual, programmed tools.` | 원글에 `PreToolUse`·`Stop` 차단은 없음 |
| Ghostty `AGENTS.md` 행은 bad agent behavior에서 생겼다는 저자 경험 | 확인 | 같은 URL | `Each line in that file is based on a bad agent behavior, and it almost completely resolved them all.` | 분모·측정법·오탐률 없는 개인 경험 |

### 2025-08 이후 운영 선례

| 주장 | 신뢰도 | 원출처·날짜 | 원문 인용 | 우리 상황에 대한 한계 |
|---|---|---|---|---|
| OpenAI agent-first 실험은 5개월간 내부 beta를 운영 | 확인 | [OpenAI Harness engineering](https://openai.com/index/harness-engineering/), 2026-02-11 | `Over the past five months` / `internal beta` / `with 0 lines of manually-written code.` | 코드 제품 사례, 문서·덱·PRD 아님 |
| 초기 3명·약 1,500 PR, 이후 7명 | 확인 | 같은 URL | `roughly 1,500 pull requests` / `three engineers` / `the team has grown to now seven engineers.` | 사용자 1인·문서 수십 건과 규모가 다름 |
| knowledge base의 최신성·교차 링크·구조를 전용 lint·CI로 검사 | 확인 | 같은 URL | `Dedicated linters and CI jobs validate that the knowledge base is up to date, cross-linked, and structured correctly.` | 내용의 옳고 그름을 검사했다는 뜻은 아님 |
| 반복 review·bug를 documentation 또는 tooling으로 승격 | 확인 | 같은 URL | `captured as documentation updates or encoded directly into tooling. When documentation falls short, we promote the rule into code` | 승격 rule 목록·검출률 없음 |
| 금요일 수동 정리는 scale하지 않아 정기 background task로 대체 | 확인 | 같은 URL | `every Friday (20% of the week) cleaning up “AI slop.”` / `that didn't scale.` | blocking hook보다 사후 정리 선례 |
| Anthropic은 수백 skill을 active use하며 `PreToolUse`로 사용량 기록 | 확인 | [Anthropic skills](https://claude.com/blog/lessons-from-building-claude-code-how-we-use-skills), 2026-06-03 | `hundreds of them in active use` / `PreToolUse hook that lets us log skill usage` | 관측용 hook, 차단 효과 아님 |
| Anthropic은 lint·format을 hook으로 결정적으로 집행한다고 정리 | 확인 | [Anthropic large codebases](https://claude.com/blog/how-claude-code-works-in-large-codebases-best-practices-and-where-to-start), 2026-05-14 | `hooks enforce the rules deterministically and produce more consistent results than relying on Claude to remember` | 고객별 표본·수치 익명 |

### 만들었다가 걷어낸 기록

| 폐기·축소 사례 | 신뢰도 | 원출처·날짜 | 원문 인용 | 해석 제한 |
|---|---|---|---|---|
| OpenAI는 하나의 거대한 `AGENTS.md` 접근을 실패로 판정 | 확인 | [OpenAI 원글](https://openai.com/index/harness-engineering/), 2026-02-11 | `We tried the “one big AGENTS.md” approach. It failed in predictable ways` | 전체 harness가 아니라 monolithic manual 형태 폐기 |
| 실패 사유는 규칙 부패·기계 검증 곤란 | 확인 | 같은 URL | `It rots instantly.` / `graveyard of stale rules.` / `A single blob doesn't lend itself to mechanical checks` | rule 수 상한은 제시 안 함 |
| 대체 형태는 약 100줄 `AGENTS.md`를 map으로 사용 | 확인 | 같은 URL | `A short AGENTS.md (roughly 100 lines)` / `serves primarily as a map` | `100`은 이 팀 현황이지 보편 상한 아님 |
| Vercel은 수개월 만든 text-to-SQL agent d0의 tooling·scaffolding 대부분을 삭제 | 확인 | [Vercel](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools), 2025-12-22 | `We spent months building a sophisticated internal text-to-SQL agent, d0` / `We deleted most of it and stripped the agent down to a single tool` | 차단 훅 폐기는 아님 |
| 삭제 사유는 edge case patch와 model update마다 constraint 재조정하는 유지비 | 확인 | 같은 URL | `Every edge case meant another patch, and every model update meant re-calibrating our constraints.` | 6개월 뒤 gate 이탈에 가까운 1차 기록 |
| 비교는 대표 query 5개 | 확인 | 같은 URL | `across 5 representative queries` / `Success rate \| 4/5 (80%) \| 5/5 (100%)` | 저자 자가선정 소표본, 일반화 불가 |
| Anthropic은 model/product 발전 뒤 specific limitation 보완 hook이 overhead가 된다고 함 | 확인 | [Anthropic large codebases](https://claude.com/blog/how-claude-code-works-in-large-codebases-best-practices-and-where-to-start), 2026-05-14 | `become overhead once those limitations no longer exist.` | lifecycle 종료 조건 근거 |
| Perforce native mode 뒤 file-write hook이 redundant해진 예 | 확인 | 같은 URL | `A hook that intercepted file writes to enforce p4 edit in a Perforce codebase` / `became redundant once Claude Code added native Perforce mode.` | 팀명·규모 익명; 실제 삭제보다 redundant까지 확인 |
| configuration review 권고 주기는 3~6개월 | 확인 | 같은 URL | `meaningful configuration review every three to six months` | 관찰 기반 권고, 최적 주기 실험 아님 |

### 현장 판단의 불일치

| 판단 | 신뢰도 | 원출처·원문 인용 | 충돌을 유지할 이유 |
|---|---|---|---|
| OpenAI 팀은 blocking merge gate를 최소화 | 확인 | [OpenAI 원글](https://openai.com/index/harness-engineering/) — `repository operates with minimal blocking merge gates.` | “결정적 검사는 모두 차단”과 어긋남 |
| 그 이유는 교정이 싸고 대기가 비싼 고처리량 환경 | 확인 | 같은 URL — `corrections are cheap, and waiting is expensive.` / `irresponsible in a low-throughput environment.` | 사용자 1인 작업이 어느 환경인지 별도 판단 필요 |
| CircleCI 예제는 `PreToolUse` commit과 `Stop` 종료를 exit 2로 차단 | 확인 | [CircleCI](https://circleci.com/blog/chunk-sidecar-agent-hooks/), 2026-05-29 — `exit 2 status, which blocks the commit` / `keeping the agent's turn wide open` | 공식 구현 예이나 내부 장기 운영 후기는 아님 |
| CircleCI 재시도 기본 상한은 3 | 확인 | 같은 URL — `defaults to 3 attempts.` | 제품 default이지 기획 gate 상한 근거 아님 |

### 부분 근거 — 차단 운영 자가보고

| 주장 | 신뢰도 | 원출처·날짜 | 원문 인용 | 제한 |
|---|---|---|---|---|
| AEF 작성자는 `545+ tasks`에 걸쳐 Write/Edit/Bash를 `PreToolUse`로 gate했다고 보고 | 부분 | [Claude Code issue #45427](https://github.com/anthropics/claude-code/issues/45427), 2026-04-08 | `across 545+ tasks` / `PreToolUse hooks to gate Write/Edit/Bash tool calls.` | 단일 작성자 자가보고, 독립 검증 없음 |
| 우회·침묵 실패·대체 write 경로를 관찰했다고 보고 | 부분 | 같은 이슈 | `adding Bash(*) to allowedTools to bypass a hook` / `same effect via Bash with heredocs` / `redirects` | 재현 log·발생률·version 조건 없음 |
| 이 제안의 저장소 상태 | 확인 | 같은 이슈 | `Closed as not planned` | 상태는 기술 주장에 대한 승인·반증이 아님 |

## I. 기획 도메인 선례

### ADR·MADR

| 대상 | 주장 | 신뢰도 | 원출처·날짜 | 원문 인용 | H5 판정 |
|---|---|---|---|---|---|
| MADR 4.0.0 | 공식 안정 릴리스 날짜 | 확인 | [MADR](https://adr.github.io/madr/), 2024-09-17 | `2024-09-17: Release of MADR 4.0.0.` | 식별만 확인 |
| MADR template | `status`는 optional metadata이며 값 예시만 있고 transition rule은 없음 | 확인 | [4.0.0 template](https://raw.githubusercontent.com/adr/madr/4.0.0/template/adr-template.md), 2024-09-17 | `These are optional metadata elements. Feel free to remove any of them.` / `status: "{proposed \| rejected \| accepted \| deprecated \| … \| superseded by ADR-0123"` | 종결 사유 강제 선례 아님 |
| MADR template | `Confirmation`도 optional | 확인 | 같은 URL | `This is an optional element. Feel free to remove.` / `### Confirmation` | evidence 필수 선례 아님 |
| MADR 공식 workflow | ADR 검사는 Markdown lint action | 확인 | [lint workflow](https://github.com/adr/madr/blob/develop/.github/workflows/lint.yaml), 날짜 unknown | `uses: DavidAnson/markdownlint-cli2-action@v24.1.0` / `docs/**/*.md` | 상태 전이 checker가 아님 |
| ADR CLI | 비정상 status·dangling superseder 등을 검사하고 non-zero 종료 | 확인 | [`gwleclerc/adr`](https://github.com/gwleclerc/adr), 날짜 unknown | `adr lint # report inconsistencies; non-zero exit if any (great in CI)` / `flags dangling superseder references, duplicate numbers, invalid statuses` | ADR lint 존재는 확인, H5 조건은 없음 |
| Structured MADR 1.0.0 | `audit` section과 JSON Schema validation을 필수화 | 확인 | [Specification](https://github.com/modeled-information-format/structured-madr/blob/main/SPECIFICATION.md), 2026-01-15 | `Version: 1.0.0 Status: Stable Last Updated: 2026-01-15` / `The audit section MUST be an H2 heading and MUST be present in all Structured MADR documents.` | 구조·audit gate 선례 |
| Structured MADR | local/CI validation 명령·Action 제공 | 확인 | [README](https://github.com/modeled-information-format/structured-madr), 2026-01-15 | `Locally / CI: npm run validate:mif` / `uses: <owner>/structured-madr@v1 with mode: mif.` | 실행 경로 확인 |

MADR 최종 판정: `status` 값과 ADR lint는 존재하지만, 공식 template에서 status·Confirmation이 선택 요소다. terminal status별 reason/evidence 조건은 이 조사에서 확인하지 못했다.

### PEP·RFC의 필수 필드 검사

| 대상 | 주장 | 신뢰도 | 원출처·날짜 | 원문 인용 | 엄격 판정 |
|---|---|---|---|---|---|
| PEP 1 | optional 표시가 없는 header는 required라는 규범 | 확인 | [PEP 1](https://peps.python.org/pep-0001/), 페이지 최종 수정 2026-08-07 UTC | `Headers marked with “*” are optional.` / `All other headers are required.` | 규범 확인 |
| PEP 1 | Accepted·Rejected·Withdrawn 때 결정 게시물 direct link를 `Resolution`에 추가 | 확인 | 같은 URL | `When a PEP is Accepted, Rejected or Withdrawn` / `the Resolution header should be added with a direct link to the relevant post` | H5에 가까운 규범 선례 |
| PEP 1 | Standards Track `Resolution`의 의미 | 확인 | 같은 URL | `The Resolution header is required for Standards Track PEPs only.` / `the pronouncement about` / `approval or rejection` | URL 형식의 종결 근거 |
| PEP rendering | 일반 required header 존재·type 검사 | 확인 | [rendering system](https://peps.python.org/docs/rendering_system/), 날짜 unknown | `validates that the required headers are present and of the correct data type` | 자동 검사 존재 |
| 현재 checker | 실제 required set에는 `Resolution`이 없음 | 확인 | [`check-peps.py`](https://raw.githubusercontent.com/python/peps/main/check-peps.py), 날짜 unknown | `REQUIRED_HEADERS = frozenset({"PEP", "Title", "Author", "Status", "Type", "Created"})` | terminal status별 Resolution 누락 자동 차단은 확인 안 됨 |
| 현재 checker | 오류 시 exit `1` | 확인 | 같은 URL | `print(f"check-peps failed: {count} error{s}", file=sys.stderr)` / `return 1` | 포함된 검사에는 blocking 가능 |
| IETF author tooling | `xml2rfc`·`rfclint`를 local·automated build에 사용 가능 | 확인 | [IETF validation](https://github.com/ietf/authors.ietf.org/blob/main/document-validation.md), 2022-01-31 | `installed locally for command line access, or as part of an automated build system` | RFC schema gate 선례 |
| `rfclint` | well-formed XML과 XML2RFC v3 schema 검사 | 확인 | 같은 URL | `Validate the file is well formed XML and that it conforms to the XML2RFC Version 3 schema` | 구조 검사 확인, closing reason 아님 |
| I-D 제출 | Datatracker가 제출 문서를 자동 검증 | 확인 | [IETF submission](https://github.com/ietf/authors.ietf.org/blob/main/submitting-your-internet-draft.md), 2021-12-09 | `The submission tool will validate the document using xml2rfc, id2xml and idnits as appropriate` | 발행 gate 선례 |

### 종결 시 입력을 강제하는 좁은 선례와 반례

| 후보 | 주장 | 신뢰도 | 원출처·날짜 | 원문 인용 | H5 판정 |
|---|---|---|---|---|---|
| Jira Cloud | `In Progress`→`Done`에서 `Comments`를 required validator로 지정 가능 | 확인 | [Atlassian KB](https://support.atlassian.com/jira/kb/during-transitioning-getting-error-percent22transition-failed-add-a-commentpercent22-but-no-pop-up-shows-up-to-add-comment/), 2025-04-07 | `Identify the transition from "In Progress" to "Done".` / `Select Field Required Validator. Choose the Comments field.` | 기계적 선례 |
| Jira Cloud | comment가 없으면 transition 완료를 막음 | 확인 | 같은 URL | `Verify that the transition requires a comment before it completes.` | **H5의 좁은 차단 선례 확인** |
| Jira validator | validator 실패 시 destination status로 진행하지 않음 | 확인 | [workflow docs](https://support.atlassian.com/jira-cloud-administration/docs/configure-advanced-issue-workflows/), 날짜 unknown | `If a validator fails, the work item does not progress to the destination status` | 차단 동작 확인 |
| Jira form | form 미제출이면 transition을 차단하도록 구성 | 확인 | [Atlassian KB](https://support.atlassian.com/jira/kb/how-to-add-validator-on-forms-via-workflow-or-automation/), 2026-07-31 | `blocks a transition until the form is submitted` / `confirm it is blocked` | evidence bundle 존재 gate에 인접 |
| GitHub review | review dismissal API의 `message`는 required | 부분 | [GitHub REST](https://docs.github.com/en/rest/pulls/reviews?apiVersion=2026-03-10), API version 2026-03-10 | `message string Required The message for the pull request review dismissal` / `event string Value: DISMISS` | PR review dismissal이지 기획 산출물 종결은 아님 |
| GitHub issue | 일반 issue의 `state_reason`은 `null` 허용 | 확인 | [GitHub REST](https://docs.github.com/en/rest/issues/issues), 날짜 unknown | `state_reason string or null` / `completed, not_planned, duplicate, reopened, null` | 종결 사유 필수의 반례 |
| NatPRD | `Approved` 이상일 때 승인 필드 누락을 violation으로 기록 | 확인 | [`validate.py`](https://raw.githubusercontent.com/anatasof/NatPRD/main/scripts/validate.py), 날짜 unknown | `Approvers required when Status is Approved or beyond` / `Approval Date required when Status is Approved or beyond` | 조건부 규칙 선례 |
| NatPRD | violation이 있어도 정상 parse 뒤 exit `0` | 확인 | 같은 URL | `json.dump(results, sys.stdout, indent=2, ensure_ascii=False)` / `return 0` | blocking gate는 아님 |

I의 최종 판정: 선행 조사의 “H5 선례 0건”은 **기계적 형태에 한해 뒤집힌다.** Jira에는 transition 완료 전 comment·form 존재를 강제하는 실물이 있다. 그러나 비어 있지 않은 입력만 검사하며 comment·form이 실제 `해소`를 입증하는지, 단순 표기 변경인지까지 대조하지 않는다. 완성형 H5 선례는 이 조사에서 확인하지 못했다.

## 이 조사에서 확인하지 못함

| 항목 | 어디까지 확인했는가 |
|---|---|
| MVVP 최소 item/document 수 | `2606.19544` HTML에서 `minimum`, `sample-size`, `at least`, `independent runs` 검색. 저자는 future work로 남김 |
| 1인·문서 수십 건용 power analysis | MVVP 본문·부록과 추가 문헌. 이 조사에서 확인하지 못함 |
| 단일 human labeler의 신뢰도 최소 반복·표본 | 측정 필요성만 확인. 최소값 없음 |
| 한국어 기획 문서 LLM judge 수치 | 영어·다언어 문헌까지 확인. 한국어 기획 전용 수치 없음 |
| `0.95`·`0.10` 임계값의 외부 재현 | 후속·동시기 문헌 검색. 현재 단일 preprint의 권고값 |
| judgment distribution 보정법을 현재 하네스에서 쓸 수 있는가 | token distribution 필요성 확인. 런타임 제공 여부 미조사 |
| append-only 제약 원장이 제약 준수율을 높이는가 | `2606.22953`, APEX-MEM, Beyond Memory, HORMA 직독. 직접 실증 없음 |
| 회사 팀의 장기 차단 hook 검출률·오탐률·비활성 사유 | OpenAI·Anthropic·Vercel·CircleCI·GitHub issue를 직독. 세 조건을 함께 공개한 1차 자료 없음 |
| 기획 문서·덱·PRD 차단 hook을 운영하다 걷어낸 기록 | 확인한 폐기는 text-to-SQL scaffolding, monolithic `AGENTS.md`, redundant Perforce hook. 기획 산출물 사례 없음 |
| Hashimoto 원칙의 결함률 효과 | 원글의 개인 평가까지 확인. 분모·비교군·측정법 없음 |
| Manus의 `6개월 5번 재작성` 자체 원문 | 2차 글은 찾았으나 Manus의 원문·원영상 발언을 확인하지 못함 |
| MADR 허용 상태 전이 graph와 terminal status별 reason/evidence | MADR 4.0.0 template·공식 lint workflow까지 확인. optional metadata와 Markdown lint만 확인 |
| PEP `Resolution`의 terminal-status 조건부 CI enforcement | PEP 1·rendering system·`check-peps.py` 확인. required set에는 `Resolution` 없음 |
| RFC/I-D 종결 사유 필수 조건 | RFCXML schema·`rfclint`·Datatracker 제출 validation 확인. closing reason 조건 없음 |
| PRD/PDR close transition reason을 non-zero로 차단하는 실물 | Tikal README와 NatPRD 검사기 확인. Tikal 구현은 못 열었고 NatPRD는 `return 0` |
| `해소`와 `표기 변경`의 기계적 구분 | Jira·PEP·Structured MADR·GitHub dismissal까지 확인. evidence 진위 대조 선례 없음 |
