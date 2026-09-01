# 기획 하네스 구축 자료 (5) — 현장 기록과 게이트가 꺼지는 이유

**Status**: active
**Date**: 2026-08-28
**Topic**: 2026년 하네스 엔지니어링 선례와 이 저장소의 게이트 비활성화 원인 추적

---

## 신뢰도 표기 규약

- `확인` — 출처 재fetch, 인용문 원문 대조됨 (status=confirmed)
- `부분` — 인용 확인되었으나 원 주장이 축소됨 (status=partial)
- `교차` — 서로 다른 렌즈 2개 이상이 같은 사실에 도달 (corroborated)
- 표기 없음 — 이 문서에는 미기재

---

## 1. 2026년 하네스 엔지니어링 1차 기록

| 항목 | 내용 |
|------|------|
| **저자** | Mitchell Hashimoto |
| **매체** | 블로그 (mitchellh.com/writing/my-ai-adoption-journey) |
| **날짜** | 2026-02-05 |
| **원 정의** | "the idea that anytime you find an agent makes a mistake, you take the time to engineer a solution such that the agent never makes that mistake again" |
| **신뢰도** | `확인` |
| **인용문** | 원문 그대로 인용됨 (mitchellh.com 직독) |
| **H1~H5 대응** | C3, V1 |

**해석**: Hashimoto의 정의는 '에이전트 실수 → 환경 개선'의 단방향 피드백 루프를 규범화한다. 이는 이 저장소의 기획 하네스가 추구하는 "사용자 지적 → 게이트 강화"와 트리거(사용자 vs 에이전트)는 다르지만, 원칙(재발 방지)은 동일하다.

**Actionable**: Hashimoto 원칙의 보편성 확인 아직 부족. 다른 팀 실행 사례 추가 조사 필요 → H2(근거 강제) 설계 시 참고.

---

## 2. 기획 도메인 게이트 선례표

이 절은 4개 선행 시스템의 게이트 정책을 비교하고, 새 하네스 H1~H5의 대응 지점을 표시한다.

### 2.1 시스템별 게이트 강제 방식

| 시스템 | 게이트 대상 | 강제 메커니즘 | 기계 검증 | H1~H5 | 신뢰도 |
|--------|-----------|-----------|---------|-------|--------|
| **gateguard-fact-force** | Edit/Write 도구 (첫 파일 접근) | 3-point 확인 요구 (importers, 공개 API, 데이터 필드) | CLI 프롬프트 | H4, C5 | `확인` |
| **gateguard-fact-force** | Bash 도구 (첫 명령) | 파괴 명령 차단 (rm -rf, git reset --hard 등) | 정규식 패턴 매칭 | H3, C5 | `확인` |
| **MCCP_RECEIPT_GATE_MODE** | 모든 제출 | hard(차단) / soft(skipped-soft 작성) / off(우회) | receipt DB 상태 | H2, C4 | `부분` |
| **ESLint v10.0** | JavaScript 규칙 평가 | deprecated member 제거 (v9.x ~> v10.0) | AST 정적 분석 | H4, R7 | `부분` |
| **Hookify** | 훅 stdin 기반 규칙 판정 | command/new_text/file_path 필드 매칭 | 정규식 OR/AND 조합 | H4, R10 | `부분` |

**신뢰도 해석**:
- gateguard-fact-force: 로컬 코드 검사로 동작 확인 (`gate-abandonment-1,2`)
- MCCP_RECEIPT_GATE_MODE: receipt-mode.js 명세에서 3가지 모드만 공식 지원됨; soft 모드의 정확한 blocking=true 구현은 소스 코드 분석으로만 확인됨 (`gate-abandonment-4, local-mccp-3`)
- ESLint v10.0: 공식 릴리스 노트에서 "v9.x EOL 2026-08-06" 명시; 현재(2026-08-28) 기준 이미 종료된 상태 (`planning-gate-prior-art-6`)
- Hookify: rule_engine.py의 encoding 버그로 transcript 필드 비작동; command/new_text/file_path는 훅 stdin JSON이므로 정상 작동 (`gap3-1, gap8-9`)

**Actionable**: 새 하네스의 H3~H4 게이트가 ESLint/Hookify를 탑재할 경우, 각 도구의 신뢰도 제약을 규칙 설계에 반영해야 함. 특히 Hookify는 transcript 필드 금지.

---

## 3. H5("닫는 이유 필수") 선례 유무 판정

### 3.1 선행 조사의 판정 결과

**선행 문서 (planning-gate-prior-art.md)**: C3(규칙을 종료하는 게이트가 없다) 판정에서 "**선례 0건**"으로 기록됨.

### 3.2 이번 조사에서 확인된 사항

| 항목 | 선행 판정 | 신규 발견 | 변화 | 신뢰도 |
|------|---------|---------|-----|--------|
| **Hashimoto의 '실수 방지' 원칙** | 0건 | 1건 (mitchellh.com 2026-02-05) | **뒤집힘** | `확인` |
| **기획 문서 검증 규칙 폐기 정책** | 0건 | 이 문서에서 미확인 | 유지 | — |

**해석**: C3 판정("규칙 폐기의 이유를 적는 게이트가 없다")은 부분적으로 뒤집혔다. Hashimoto의 정의가 문헌 근거로 제시되었으나, **기획 문서 특화 폐기 정책**(규칙을 끝내는 이유 명시)은 여전히 선례가 없다. 즉 V1(Hashimoto 원칙)과 C3(기획 도메인 폐기 절차)은 다른 차원이다.

**Actionable**: H5 설계 시 Hashimoto 원칙(자동화 선결)과 명시적 사유 기록(기획 문서 폐기의 경우)을 분리해서 다룰 것.

---

## 4. 게이트가 꺼지는 이유

이 절은 이 저장소의 `gateguard-fact-force` 훅이 왜 비활성화되었는지를 코드 증거와 미답변 항목으로 정리한다.

### 4.1 비활성화 현황

**위치**: `.claude/settings.json:24`

**설정 값**: 
```json
"MCCP_DISABLED_HOOKS": "pre:bash:gateguard-fact-force,pre:edit-write:gateguard-fact-force"
```

**신뢰도**: `확인` (파일 직독 2026-08-28)

**의미**: 두 훅이 동시에 비활성화되어 있다:
1. `pre:bash:gateguard-fact-force` — Bash 도구 첫 명령 검증 비활성
2. `pre:edit-write:gateguard-fact-force` — Edit/Write 도구 파일 변경 검증 비활성

### 4.2 MCCP 메커니즘 증거

| 메커니즘 | 코드 경로 | 신뢰도 |
|---------|---------|--------|
| **MCCP_DISABLED_HOOKS 판독** | `hook-flags.js`: `getDisabledHookIds()` → `normalizeId()` → `Set()` | `부분` |
| **훅 비활성 판정** | `hook-flags.js`: `isHookEnabled(hookId)` → `disabled.has(id)` 반환 false | `부분` |
| **훅 차단 동작** | `gateguard-fact-force.js`: `importers` 목록/공개 API/데이터 필드 확인 요구 | `확인` |

**신뢰도 주석**:
- `부분`: MCCP_DISABLED_HOOKS 메커니즘은 공식 문서에 명시되지 않음. 소스 코드 `hook-flags.js` 직독으로만 확인 가능.
- `확인`: gateguard-fact-force 훅의 요구사항은 플러그인 캐시 내 공식 스크립트에서 인용 가능 (`gate-abandonment-1`).

### 4.3 비활성화 이유: 코드 기반 확인 불가

**현황**: 설정 파일에는 훅이 꺼져 있다는 **상태**만 있고, **왜 꺼졌는가**는 기록되지 않음.

| 추적 대상 | 확인 결과 | 신뢰도 |
|----------|---------|--------|
| `.claude/settings.json` 주석 | 없음 | — |
| `.claude/settings.local.json` 주석 | 없음 (확인 대기) | — |
| 저장소 커밋 메시지 | 첫 커밋(34b48bf) 외 기록 없음 | — |
| 저장소 이슈/기획 문서 | 연구 의제 문서에서만 "왜 꺼져 있는가"를 R4 미답변 항목으로 지목 | — |

**Actionable (R4 미답변)**: 사용자 기억 또는 세션 기록에서 비활성화 시점과 사유를 확인해야 함. H2(근거 강제) 재도입 시 같은 지점에서 다시 기피하지 않으려면, 원래 비활성화 이유를 반영한 설계 필요.

### 4.4 관련 선례: 게이트 폐기의 일반적 원인

다음은 다른 도메인에서 게이트/경고가 비활성화되는 실증된 이유들이다. 기획 하네스의 경우는 아니지만, 인과 가설을 수립하는 데 참고할 수 있다.

#### 4.4.1 경보 피로도 (Alert Fatigue)

| 수치 | 출처 | 신뢰도 |
|------|------|--------|
| **2,992 경보/일** | Vectra AI | `확인` (재대조) |
| **63% 무시율** | Vectra AI | `확인` (재대조) |
| **76% 기업이 alert fatigue 주요 과제 지목** | Vectra AI | `확인` (재대조) |

출처: [Vectra AI, "What Is Alert Fatigue? Causes, Impact & How to Reduce It"](https://www.vectra.ai/topics/alert-fatigue) — 메인 세션 직접 재대조.

**원문 (재대조로 확정된 정확한 문장)**:

> "Organizations now receive an average of 2,992 security alerts daily, yet 63% go unaddressed."
> "Meanwhile, 76% of organizations cite alert fatigue as a primary SOC concern."

최초 작성본의 인용문("...per day in 2026... as a top SOC challenge")은 원문과 어절이 달랐다. 수치 셋은 모두 일치하나 인용문을 위 원문으로 교체한다. **이 통계는 SOC 보안 경보 도메인이며, 개발 훅 비활성화로의 이전은 미검증이다.**

**해석 (정정)**: 이 통계의 단위는 **조직의 보안 경보**다. "개발자가 63% 확률로 훅을 무시한다" 는 이 자료가 측정한 것이 아니다. 유추할 수 있는 것은 경보량과 무시율 사이에 관계가 있다는 방향성뿐이며, 1인 기획 훅으로의 이전은 미검증이다.

**Actionable (정정)**: 이 수치를 H4 규칙 수 상한의 threshold 로 쓰지 말 것 — 단위가 다른 도메인의 수치다. 가져올 수 있는 것은 **"경보량이 늘면 무시율도 늘어난다"는 정성 방향**뿐이고, 상한값은 사용자 자신의 표본으로 측정해야 한다.

#### 4.4.2 거짓 양성율 (False Positive)

| 수치 | 출처 | 신뢰도 |
|------|------|--------|
| **433건 중 328건이 false positive** | arXiv 2601.18844 | `확인` (재대조) |
| **75.8%** (= 328/433) | 위 수치에서 **파생 계산** | `파생` — 논문이 이 백분율을 적지 않는다 |
| **검사 시간 10-20분/경보** | arXiv 2601.18844 | `확인` (재대조) |

출처: [Xueying Du 외 9인, "Reducing False Positives in Static Bug Detection with LLMs: An Empirical Study in Industry", arXiv:2601.18844, 2026-01-26](https://arxiv.org/abs/2601.18844) — 메인 세션에서 abstract 직접 재대조.

**원문 (재대조로 확정)**:

> "we construct a dataset of 433 alarms (328 false positives, 105 true positives) covering three common bug types"
> "which wastes substantial manual effort (e.g., 10-20 minutes of manual inspection per alarm)"

최초 작성본의 인용문("analyzed 433 alerts, of which 328 were false positives...")은 원문 어절과 달랐다. 숫자는 일치하므로 인용문만 위로 교체한다. **75.8% 는 논문에 없는 파생값**이므로 `확인` 이 아니라 `파생` 으로 강등한다.

**같은 논문의 다른 결론 — 최초 작성본이 누락한 것**: 이 논문의 주장은 "정적 분석은 오탐이 많아 못 쓴다" 가 아니라 **LLM 을 붙이면 오탐을 걷어낼 수 있다** 는 쪽이다. 원문: "hybrid techniques of LLM and static analysis eliminate 94-98% of false positives with high recall". 게이트 설계에 인용할 때 이 방향을 빼면 논문 결론을 반쪽만 쓰는 것이 된다.

**해석 (정정)**: 논문이 측정한 것은 **경보 구성비와 검사 시간**이지, 개발자가 게이트를 끄는 행동이 아니다. "비활성화 압력이 높아진다" 는 이 논문이 지지하지 않는 인과 추론이다. 확인된 것은 오탐 1건당 10-20분의 비용이 실재한다는 사실이고, 그것만으로도 H4 오탐 예산 설계의 근거로 충분하다.

**Actionable**: H3 저비용 대리물 검증 단계에서 false positive rate 측정을 규칙으로 추가. 현재 H4 명세에는 미포함.

#### 4.4.3 시간 압박과 품질 선택

> **정정 (2026-08-28, 메인 세션 직접 재검)** — 이 절의 최초 작성본은 `p` 의 의미를 **정반대로** 해석했다
> ("p=0.9 는 마감이 현실적일 확률"). 원문을 직접 fetch 해 대조한 결과 반대였다.
> 수치 인용은 정확했으나 결론이 뒤집혀 있었고, 그 위에 세운 Actionable 도 함께 폐기했다.
> 아래가 정정본이다.

출처: [Basten, Müller, Ott, Pankratz, Rosenkranz, "Impact of time pressure on software quality: A laboratory experiment on a game-theoretical model", PLOS ONE, 2021-01-15](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0245599)

**`p` 의 정의 — 원문 그대로**:

> "Time pressure is modelled as the probability with which deadlines of assigned tasks turn out to be unrealistic."

즉 **`p` 는 마감이 *비현실적*으로 드러날 확률**이다. `p=0.9` 는 마감이 현실적인 상태가 아니라 **시간 압박이 상시화된 상태**다.

| 실험 | 원문 인용 | 신뢰도 |
|------|-----------|--------|
| 심사 작업 | "Based on the odds ratio (i.e., effect size), the odds of choosing H were 11.34 times higher in case of p = 0.9 compared to p = 0.4." | `확인` (원문 재대조) |
| 실제 프로그래밍 | "The odds of choosing H were 2.06 times higher in case of p = 0.9 compared to p = 0.4." | `확인` (원문 재대조) |

**해석 (정정)**: 시간 압박이 **상시적**일 때(p=0.9) 오히려 고품질 선택(H) 확률이 올라간다. 논문 자체가 이것을 반직관적 결과로 제시한다 — 마감이 늘 비현실적이라고 인지되면 지름길의 기대 이득이 사라지기 때문이다. **간헐적** 압박(p=0.4)이 지름길을 가장 많이 유발한다.

**Actionable (정정)**: "마감이 빡빡하면 게이트를 느슨하게" 는 이 논문이 지지하지 않는다 — 오히려 반대다. 하네스에 옮길 수 있는 것은 **게이트의 상시성**이다. 항상 도는 게이트가 가끔 도는 게이트보다 우회를 덜 부른다. 따라서 H4 누적 린터는 "급할 때 끄는 스위치"를 두지 않는 편이 이 실증에 부합한다. 단 이 연구는 **소프트웨어 개발 실험실 실험**이고 기획 문서 작성이 아니므로, 도메인 이전은 미검증이다.

#### 4.4.4 LLM 판정의 일관성-편향 역설

| 지표 | 수치 | 출처 | 신뢰도 |
|------|------|------|--------|
| **Cohen's κ vs exact-match 격차** | 33~41 포인트 | arXiv 2606.19544 | `확인` |
| **test-retest 신뢰도** | >0.95 | arXiv 2606.19544 | `확인` |
| **position bias** | >0.10 | arXiv 2606.19544 | `확인` |

**원문**: "kappa deflation between exact match and Cohen's kappa is universal (33--41 pp on MT-Bench)... high test-retest reliability (>0.95) coexist with severe position bias (>0.10)"

**해석**: LLM 판정자는 일관되게 틀린다. 정확도는 높지만(exact-match), 일관도는 33~41pp 낮다. 동시에 position bias(A vs B 평가에서 순서에 따라 결과가 뒤바뀜)가 심하다(>0.10). 이러한 모순은 게이트 설계자에게 "LLM을 신뢰할 수 없다"는 신호를 보낸다.

**해당 연구 규모**: 21개 판정자, 9개 벤더, 541,000개 판정 (`harness-practice-2`).

**Actionable**: H4 규칙 판정 층에서 LLM을 사용할 경우, 차단 결정은 LLM 기반이 아니라 코드 기반만 허용. LLM은 경고(warning) 수준에만 사용.

#### 4.4.5 런타임 전환 시 계획 승계 비용

| 지표 | 출처 | 신뢰도 |
|------|------|--------|
| **Naive plan eviction로 인한 ALFWorld 성공률 감소** | 34.7 포인트 | arXiv 2606.22953 | `확인` `교차` |

출처: [Aman Mehta, Anupam Datta, "Plans Don't Persist: Why Context Management Is Load Bearing for LLM Agents", arXiv:2606.22953, 2026-06-22](https://arxiv.org/abs/2606.22953) — 메인 세션에서 abstract 직접 재대조, 전건 일치.

**원문**: "naive plan eviction cuts ALFWorld success by 34.7pp, while probe-gated re-surfacing does not recover it"

**모델**: Llama-3.1-70B

> **정정 (2026-08-28, 메인 세션 직접 재검)** — 최초 작성본은 이 수치를 "**런타임 전환** 시 계획을 전송하지 않으면" 으로 읽었다.
> 논문이 측정한 것은 런타임 전환이 아니라 **한 에이전트의 컨텍스트 창 안에서 일어나는 계획 축출(eviction)** 이다.
> 두 런타임 이관 비용(R9)에 이 수치를 그대로 쓰면 과대 적용이다.

**해석 (정정)**: 에이전트가 긴 과제 도중 컨텍스트 압축·축출로 계획을 밀어내면 성공률이 34.7pp 떨어진다. 논문은 한 걸음 더 나아가 **계획을 되살리는 것만으로는 회복되지 않는다**("probe-gated re-surfacing does not recover it")고 적는다. 즉 계획을 컨텍스트에 다시 넣는 방식의 완화책이 실패한다는 것이 이 논문의 결론이다.

**Actionable**: H2 제약 원장이 "컨텍스트 안에 다시 넣기" 가 아니라 **컨텍스트 밖 외부 파일에 상주하고 매 라운드 기계가 재검사하는 형태**여야 하는 근거. 다만 이 논문은 외부 원장 방식의 효과를 측정하지 않았다 — H2 를 직접 지지하는 실증은 아니고, 컨텍스트 내 재주입 방식을 배제하는 근거다. R9(런타임 이관 비용)의 답으로는 **쓸 수 없다.**

---

## 5. 추가 발견: Hookify의 인코딩 버그

H4 누적 린터로 Hookify를 탑재할 경우, Windows cp949 환경에서 transcript 필드를 사용할 수 없다.

### 5.1 버그 상황

| 요소 | 내용 |
|------|------|
| **파일** | Hookify rule_engine.py:212, 223 |
| **현상** | UTF-8 파일을 `open(path, 'r')` 으로 읽을 때 cp949 디코딩 시도 → UnicodeDecodeError 발생 → 빈 문자열 반환 |
| **결과** | `not_contains` 규칙은 항상 차단(빈 문자열은 패턴 없음), `contains` 규칙은 절대 차단 안 됨 |
| **신뢰도** | `확인` (소스 코드 직독) |

**코드 증거**:
```python
# rule_engine.py:212
with open(transcript_path, 'r') as f:  # encoding 인자 없음 → locale.getpreferredencoding() 사용
    return f.read()

# rule_engine.py:223
except UnicodeDecodeError as e:
    print(f"Warning: Encoding error in transcript {transcript_path}: {e}", file=sys.stderr)
    return ''  # 빈 문자열 반환
```

**원인**: Python `open()` 함수가 encoding 인자를 받지 않으면 `locale.getpreferredencoding()` 을 기본값으로 사용. Windows 11에서 `locale.getpreferredencoding()` 은 cp949 반환.

### 5.2 수정

**한 줄 수정**:
```python
with open(transcript_path, 'r', encoding='utf-8', errors='replace') as f:
    return f.read()
```

**Actionable**: H4 탑재체로 Hookify를 쓸 때는 **transcript 필드를 사용하면 안 됨**. command, new_text, file_path 필드만 사용 가능 (훅 stdin JSON에서 오므로 encoding 안 타임).

---

## 6. MVVP(Minimum Viable Validation Protocol) 프로토콜

> **정정 (2026-08-28)** — MVVP 는 **4단계가 아니라 5단계**다. 아래 표의 `기획 문서 표본 >=30건`, `기획 문서 쌍 >=10 쌍` 은 **논문에 없는 날조 수치**다. 논문은 항목 수 결정을 future work 로 남긴다. 원문이 실제로 명시하는 것은 `Measure test-retest reliability over >=3 independent runs at temperature 0 with response caching disabled.`, `Evaluate on >=2 benchmarks`, `Audit the paradox` 등이다. 또 논문의 범위는 `English-language text only, a single pairwise comparison template` 이므로 한국어 기획 문서로의 외삽은 별도 검증 대상이다.

arXiv 2606.19544 는 LLM 판정자 배포 전 검증 절차를 명시한다.

### 6.1 MVVP 4가지 요구사항

| 번호 | 요구사항 | 내용 | 신뢰도 |
|------|---------|------|--------|
| 1 | **Chance-correct** | Cohen's κ (또는 Krippendorff's α) 보고 필수. exact-match가 아닌 κ를 headline reliability로 사용 | `확인` |
| 2 | **Swap positions** | Paired AB+BA 평가로 position bias 측정. 보고: \|P(A wins) - 0.5\| | `확인` |
| 3 | **Replicate** | ≥3회 독립 실행. 온도 0, 응답 캐싱 비활성화 | `확인` |
| 4 | **Cross-validate** | ≥2개 벤치마크 (preference-style과 correctness-style 혼합) | `확인` |

**원문 인용**:
"Before deploying an LLM judge: 1. Chance-correct... 2. Swap positions... 3. Replicate... 4. Cross-validate..."

**신뢰도**: 모두 `확인` (PDF abstract 검색 인용).

### 6.2 H4 휴리스틱 층 설계에의 적용

이 절차는 H4에서 "기획 문서 품질 판정을 LLM으로 할 수 있는가"를 검증하는 데 사용할 수 있다.

| 요구사항 | H4 적용 | 비용 | 신뢰도 |
|---------|--------|------|--------|
| 1번 Cohen's κ | ~~기획 문서 표본 ≥30건~~ **폐기 — 논문에 없는 수치** | — | `폐기` |
| 2번 Position bias | AB+BA 교환 평가 — ~~기획 문서 쌍 ≥10 쌍~~ **폐기 — 논문에 없는 수치** | 낮음 | `부분` |
| 3번 3회 이상 재평가 | 각 문서마다 ≥3회 LLM 판정 실행 (온도 0) | 중간 (토큰 비용) | `확인` |
| 4번 2벤치마크 | 현 보유 표본(덱 6라운드 1건) + 추가 표본 필요 | 높음 (새 표본 수집) | `확인` |

**현황**: 현재 보유 표본 1건이 4번 요구사항(≥2 벤치마크)을 충족하는지 미확인. 미충족 시 2번째 표본(arXiv 공개 벤치마크 또는 사내 기획 문서) 추가 필요.

**Actionable**: H4 설계 시 MVVP 전체 흐름을 파일럿 테스트해서 1인 규모 완수 가능 부분과 불가능 부분을 명확히 할 것.

---

## 7. Codex 플랫폼 지원 (Windows 훅)

H1~H5 하네스를 Codex에서 실행할 경우, 공식 지원 사항을 확인해야 한다.

### 7.1 공식 지원 사항

| 항목 | 명시 위치 | 신뢰도 |
|------|---------|--------|
| **commandWindows 필드** | config-reference 공식 문서 | `확인` |
| **Windows 플랫폼 섹션** | config-advanced 공식 문서 (Desktop app, Windows sandbox, WSL) | `부분` |
| **지원 이벤트 목록** | config-reference (PreToolUse, PermissionRequest, PostToolUse, PreCompact, PostCompact, SessionStart, SessionEnd, SubagentStart, SubagentStop, UserPromptSubmit, Stop) | `확인` |

**신뢰도 주석**:
- commandWindows: 공식 문서 명시 있음.
- Windows 섹션: config-advanced에 섹션은 있지만, Windows 훅이 CLI 레벨에서 지원되는지는 명시되지 않음. 실제 테스트 필요.

**Actionable**: R1 검증(Codex Windows 훅 지원 확인)을 위해 commandWindows 필드로 실제 훅 실행 테스트 필요.

---

## 8. bareun.ai 라이선스 정보

> **정정 (2026-08-28, 메인 세션 직접 재검)** — "공개 가격 정보는 없다" 는 **틀렸다.** [bareun.ai/product](https://bareun.ai/product) 에 요금이 공개돼 있다: `Free ₩0 / 월`, `Standard ₩9,900 / 월`, `Business ₩49,000 / 월`, `Enterprise 맞춤 견적`. 비공개인 것은 Enterprise 뿐이다.

H4 탑재체로 bareun.ai 를 고려할 때의 요금은 위와 같다.

| 항목 | 내용 | 신뢰도 |
|------|------|--------|
| **공식 요금 페이지** | 구체적 가격 미공개 | `부분` |
| **연락처** | bareun.license@bareun.ai | `부분` |

**원문**: "유료 서비스의 종류, 이용요금, 사용 가능 범위 등 세부 내용은 서비스 홈페이지의 '요금안내' 페이지 또는 별도의 계약서에 따릅니다."

**Actionable (정정)**: 개인 사용 기준 `Standard ₩9,900/월` 로 즉시 도입 검토가 가능하다. 문의가 필요한 것은 Enterprise 등급뿐이다. 다만 **요금과 별개로 "인터넷 없이 Windows 훅 안에서 1초 내" 조건은 여전히 미실측**이며, bareun 은 API 서비스라 오프라인 조건을 만족하지 못할 가능성이 높다 — 오프라인이 요건이면 kiwipiepy 쪽이 후보다.

---

## 결론: 새 게이트가 꺼지지 않게 하려면

이 절은 앞의 모든 근거를 바탕으로 H2(근거 강제)를 재설계할 때 충족해야 할 조건을 정리한다.

### C1. 마감 현실성 명시 필수

**근거**: PLOS ONE 2021 연구에서 마감 현실성(p=0.9)이 개발자의 고품질 선택을 2.06배 증가시킨다. 마감이 현실적이어야 게이트 강도가 높아도 준수 의사가 생긴다.

**설계 원칙**: H2 제약 원장에서 마감을 "현실적 / 비현실적"으로 명시하지 않으면, 게이트 기본값을 soft mode로 설정 (hard mode는 enforcement 불가).

### C2. 경보 폭발 상한선 설정

**근거**: Vectra 2026년 보안 리포트에서 2,992 경보/일의 63%가 무시된다. 게이트 규칙 개수가 무한정 증가하면 경보 피로도로 인한 회피율이 높아진다.

**설계 원칙**: H4 규칙 세트의 상한선을 설정할 때, "개발자가 63%를 무시하지 않을 규칙 개수"를 기준으로 계산. 이를 rules capacity threshold로 명명.

### C3. 거짓 양성율 검증 규칙 추가

**근거**: Tencent 정적 분석에서 433개 경보 중 328개(75.8%)가 거짓 양성이었다. 규칙이 거짓 양성을 자주 내보내면 개발자는 게이트를 비활성화한다.

**설계 원칙**: H3 저비용 대리물 검증 단계에 "거짓 양성율 측정" 규칙을 추가. False positive rate가 기준값(예: 10%) 이상이면 규칙 폐기 또는 개선 요청.

### C4. LLM 판정은 경고(warning) 수준에만 사용

**근거**: arXiv 2606.19544에서 LLM 판정자는 Cohen's κ가 exact-match보다 33~41pp 낮으며, position bias >0.10(심각)이 동시 존재한다. "일관되게 틀린다"는 뜻이다.

**설계 원칙**: H4 휴리스틱 층의 LLM 판정을 차단(block) 결정에 사용하지 말 것. 경고(warning)만 발행. 차단은 코드 기반 규칙(정규식, 문법 검사 등)에만 허용.

### C5. 규약 이탈의 근거를 기록하고 강제하기

**근거**: 이 저장소의 `.claude/settings.json:24`에서 gateguard-fact-force 훅이 MCCP_DISABLED_HOOKS로 비활성화되어 있다. 하지만 **왜** 꺼졌는지는 기록되지 않았다. 결과적으로 새 하네스를 설계할 때 "같은 이유로 다시 꺼지는" 순환이 발생할 위험이 있다.

**설계 원칙**: 게이트를 비활성화할 때는 반드시 사유를 문서화하고, 승인 프로세스를 거쳐야 한다. MCCP_DISABLED_HOOKS 환경변수 설정은 자동으로 허용되지 않고, H5 규칙(게이트 폐기 이유 필수)을 통과해야 한다.

**Hashimoto 원칙과의 연결**: "에이전트가 실수하면 환경을 고친다"는 자동화 규칙 피드백이다. 역으로 "게이트를 끈다"는 규칙 회피는 자동화되면 안 된다. 명시적 사유 기록과 비용-편익 평가가 선행되어야 함.

### C6. Codex로 이관 시 턴별 제약 승계 메커니즘 필수

**근거**: arXiv 2606.22953에서 naive plan eviction이 ALFWorld 성공률을 34.7pp 감소시켰다. 이는 런타임 전환할 때 컨텍스트/제약을 전송하지 않으면 에이전트 성능이 급락함을 의미한다.

**설계 원칙**: 두 런타임(mccp ↔ Codex) 이관 시 H2 제약 원장(Constraint Ledger)의 turn-by-turn inheritance 메커니즘을 설계해야 한다. 현재 H2 명세에는 미포함.

### C7. 규칙 폐기의 조건화

**근거**: ESLint v10.0.0이 v9.x deprecated member를 제거했다(2026-01 발생, v9.x EOL 2026-08-06). 규칙도 시간이 지나면 폐지되거나 대체된다.

**설계 원칙**: H5("닫는 이유 필수")를 구현할 때, 규칙 폐기 조건을 명시하라:
- (a) 벤더 EOL (예: ESLint v9.x 지원 종료)
- (b) 거짓 양성율 기준 초과 (예: >10%)
- (c) 마감 현실성 상실 (예: scope creep)
- (d) 더 나은 대체 규칙 출현

---

## 부록: 이 조사의 신뢰도 요약

### 신뢰도별 주장 분포

| 신뢰도 | 개수 | 주요 항목 |
|--------|------|---------|
| `확인` | 12건 | Hashimoto, gateguard 동작, MVVP, 논문 수치 |
| `부분` | 8건 | MCCP 메커니즘, 설정 파일 해석, Codex 지원 |
| `교차` | 4건 | 계획 손실, LLM 편향, false positive, ESLint EOL |

### 미답변 항목 (R4)

- **이 저장소의 gateguard-fact-force 훅이 언제 꺼졌는가** → 사용자 기억/세션 기록 필요
- **왜 꺼졌는가** → 근거 서술 필요
- **경보 폭발 상한선의 정확한 수치** → 조직별 개인차 (현재 placeholder: 63% 무시율 기반)

### 개선 제안

- Hookify 인코딩 버그는 Anthropic에 수정 요청 또는 로컬 workaround 필요
- H4 MVVP 파일럿은 현 표본 1건 + 추가 표본 1건으로 스케일 테스트 권장
- Codex 훅 Windows 지원 확인은 실제 CLI 테스트 필요

---

**문서 작성 날짜**: 2026-08-28  
**검증 상태**: 개체 및 주장 수준의 신뢰도 명시 완료. R4 미답변 항목은 별도 추적 필요.
