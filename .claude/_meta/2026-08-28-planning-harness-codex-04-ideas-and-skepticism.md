# Codex 조사 04 — 아이디어와 회의론

**Status**: active
**Date**: 2026-08-28
**Topic**: 사실 주장 감사, 적용 한계, 설계 아이디어, 남은 공백과 사용자 결정 항목

## J. 회의론자 감사

### 원문으로 뒤집힌 주장

| 감사 대상 | 대상 문서·원문 인용 | 대조한 1차 출처·날짜·원문 인용 | 신뢰도 | 판정 |
|---|---|---|---|---|
| `56.7%→22%`가 날조라는 조사 의제 판정 | `.claude/_meta/2026-08-28-planning-harness-research-agenda.md`, 2026-08-28 — `“56.7%→22%”는 날조` | [arXiv HTML](https://arxiv.org/html/2606.22953v1), 2026-06-22 — `Naive eviction nearly thirds task success ($56.7\%\to 22.0\%$, $-34.7$pp, $p<0.001$)` | 확인 | **조사 의제의 판정이 틀렸다.** `56.7%→22.0%`와 `-34.7pp`는 같은 원문 결과다. |
| `none`을 성공률 `100%`로 쓴 병행 문서 표 | `.claude/_meta/2026-08-28-planning-harness-buildkit-04-llm-judge-and-persistence.md`, 2026-08-28 — `none (제거 없음) \| 기준값 (100%)` | [같은 논문](https://arxiv.org/html/2606.22953v1), 2026-06-22 — `none \| 56.7%` / `naive \| 22.0%` | 확인 | `100%`는 기준 지수로도 명시되지 않았다. 원문 성공률은 `56.7%`다. |
| 논문이 H2의 턴별 제약 이관 필요성을 정량 입증했다는 병행 결론 | 같은 buildkit 파일 — `H2 제약 원장에서 '턴별 제약 이관' 설계의 필요성을 정량적으로 입증` | [같은 논문](https://arxiv.org/html/2606.22953v1), 2026-06-22 — `none (no eviction); naive` / `plan_protected` / `probe_gated` / `whether such a self-refreshing scratchpad survives compression better than a static block is an open question` | 확인 | 시험 대상은 네 context policy다. append-only ledger·제약 원장은 시험하지 않았으므로 H2 직접 근거로 승계하면 안 된다. |
| MVVP를 네 단계로 줄이고 기획 문서 최소 표본을 넣은 병행 문서 | `.claude/_meta/2026-08-28-planning-harness-buildkit-05-field-practice.md`, 2026-08-28 — `MVVP 4가지 요구사항` / `기획 문서 표본 ≥30건` / `기획 문서 쌍 ≥10 쌍` | [arXiv HTML](https://arxiv.org/html/2606.19544v1), 2026-06-17 — `Minimum Viable Validation Protocol (MVVP)` / `Measure test–retest reliability over ≥3 independent runs at temperature 0 with response caching disabled.` / `Evaluate on ≥2 benchmarks` / `Audit the paradox` | 확인 | 원문 절차는 다섯 단계다. `30건`·`10쌍`은 원문에 없고 item 수 결정은 future work다. |
| consistency-bias paradox가 21개 판정자 전부에서 관찰됐다는 병행 결론 | `.claude/_meta/2026-08-28-planning-harness-buildkit-04-llm-judge-and-persistence.md`, 2026-08-28 — `21개 모든 모델에서 일관되게 관찰됨` | [같은 논문](https://arxiv.org/html/2606.19544v1), 2026-06-17 — `two production-deployed judges exhibit the consistency-bias paradox` | 확인 | `two`를 `21개 모두`로 확대했다. 21개 전부에 관한 결과와 이 역설을 구분해야 한다. |
| bareun 공개 가격이 없다는 병행 결론 | `.claude/_meta/2026-08-28-planning-harness-buildkit-05-field-practice.md`, 2026-08-28 — `공개 가격 정보는 없다.` | [bareun 제품 페이지](https://bareun.ai/product), 날짜 unknown, 2026-08-28 열람 — `Free ₩0 / mo` / `Standard ₩9,900 / mo` / `Business ₩49,000 / mo` | 확인 | 공개된 세 플랜 가격이 있다. Enterprise 가격만 `Contact us`다. |
| Claude Code에서는 `Stop` 차단이 불가능하다는 병행 결론 | `.claude/_meta/2026-08-28-planning-harness-buildkit-01-runtime-and-hooks.md`, 2026-08-28 — `턴 종료 차단 \| ✗ 불가능` / `H5는 Codex 전용` | [Claude Code hooks](https://code.claude.com/docs/en/hooks), 날짜 unknown — `Stop \| Yes \| Prevents Claude from stopping, continues the conversation` / `“block” prevents Claude from stopping.` | 확인 | 현행 Claude Code도 `Stop`을 차단한다. 다만 이미 일어난 write·publish를 되돌린다는 뜻은 아니다. |

### 원문 수치는 맞지만 적용이 성립하지 않는 주장

| 주장 또는 유혹 | 실제 원문·날짜·인용 | 신뢰도 | 적용 불가 사유 |
|---|---|---|---|
| 보안 경보 `63%`를 개발자의 게이트 무시 확률이나 규칙 수 상한으로 사용 | `.claude/_meta/2026-08-28-planning-harness-buildkit-05-field-practice.md`, 2026-08-28 — 원인용 인용은 `2,992 security alerts daily, yet 63% go unaddressed.`; 파생 결론은 `개발자는 63% 확률로 무시하거나 회피` | 확인 | 원문 단위는 조직의 보안 경보다. 1인 기획 훅의 행동 확률·규칙 수를 측정한 값이 아니다. `63%`를 하네스 임계값으로 이식할 근거는 없다. |
| SAST false positive 표본으로 “개발자가 게이트를 비활성화한다”는 인과 결론 | 같은 buildkit 파일 — `433개 경보 중 328개(75.8%)가 거짓 양성이었다.` / `개발자는 게이트를 비활성화한다.`; [arXiv abs](https://arxiv.org/abs/2601.18844), 2026-01-26 — `arXiv:2601.18844` / `433 alarms (328 false positives, 105 true positives)` | 부분 | alarm 구성은 확인되지만 훅 폐기 행동은 이 연구가 측정한 결과가 아니다. |
| `p=0.9`를 현실적인 마감으로 해석해 품질 설계에 사용 | 같은 buildkit 파일 — 앞부분 `p 는 마감이 비현실적으로 드러날 확률`과 뒤 결론 `마감 현실성(p=0.9)` | 확인 | 같은 문서 안에서 변수 의미가 반대로 쓰였다. 결론을 승계할 수 없다. |
| `34.7pp`를 런타임 이관·외부 제약 원장의 효과 크기로 사용 | [Plans Don't Persist](https://arxiv.org/html/2606.22953v1), 2026-06-22 — `30 ALFWorld tasks ($\times 5$ runs $=150$ runs/policy, Llama-3.1-70B, 20-step cap)` | 확인 | 특정 모델·환경·context budget의 축출 stress test다. Codex/Claude 전환이나 문서 제약 원장을 측정하지 않았다. |
| MVVP를 한국어 PRD 게이트의 완성된 합격 규격으로 사용 | [MVVP 논문](https://arxiv.org/html/2606.19544v1), 2026-06-17 — `English-language text only, a single pairwise comparison template` | 확인 | 영어 text·pairwise template 범위다. 한국어·단일 문서·1인 라벨링으로의 외삽은 별도 검증 대상이다. |
| OpenAI의 운영 규모와 최소 blocking gate를 그대로 1인 문서 작업에 적용 | [OpenAI Harness engineering](https://openai.com/index/harness-engineering/), 2026-02-11 — `roughly 1,500 pull requests have been opened and merged with a small team of just three engineers` / `minimal blocking merge gates` / `This would be irresponsible in a low-throughput environment.` | 확인 | 원문 스스로 처리량에 따라 판단이 달라진다고 제한한다. 1인·문서 수십 건은 같은 조건으로 확인되지 않았다. |
| Vercel의 단순화 성공을 하네스 일반 폐기 근거로 사용 | [Vercel](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools), 2025-12-22 — `across 5 representative queries` / `4/5 (80%) \| 5/5 (100%)` | 확인 | 저자 자가선정 5개 query이며 차단 훅이나 기획 문서 하네스를 시험하지 않았다. |
| Kiwi/Vale가 설치 가능하다는 문구를 이 기계의 `<1초` 판정으로 대체 | [kiwipiepy PyPI](https://pypi.org/project/kiwipiepy/), 2026-06-11 — `kiwipiepy-0.23.2-cp39-abi3-win_amd64.whl`; [Vale docs](https://vale.sh/docs/install), 날짜 unknown — `Vale is a single, cross-platform (Windows, macOS, and Linux) binary` | 확인 | 배포물 존재는 이 Windows 기계에서 모델 로드·검사까지 1초 안에 끝난다는 실측이 아니다. |
| C1~C7을 기획 일반의 보편 원인으로 확대 | `docs/2026-08-28-planning-rework-postmortem.md`, 2026-08-28 — `같은 저장소의 PRD 작업에서 이미 관측됐다.` | 부분 | 덱 한 건과 같은 사용자·저장소 PRD까지만 원문에 있다. 외부 팀·도메인 일반화 자료가 아니다. |
| `6라운드→3라운드`를 하네스의 실측 효과로 사용 | 같은 파일 — `라운드 \| 실제 \| 하네스 적용 시` / `6라운드 → 3라운드.` | 부분 | 재실행 결과가 아니라 사후분석의 반사실적 표다. 구축 아이디어의 기대값으로만 남긴다. |

### 단일 출처 또는 아직 좁은 근거

| 중요 결론 | 현재 근거·원문 인용 | 신뢰도 | 보수적 사용 범위 |
|---|---|---|---|
| MVVP의 `>0.95`·`<0.10` 임계값 | [arXiv 2606.19544](https://arxiv.org/html/2606.19544v1), 2026-06-17 — `reliability is very high (>0.95) yet position bias exceeds 0.10` | 확인 | 이 preprint의 audit rule로만 표시한다. 외부 재현된 산업 표준으로 부르지 않는다. |
| append-only 저장이 H2 제약 준수에 효과 | [APEX-MEM](https://arxiv.org/html/2604.14362v1), 2026-04-15 — `indirect evidence supporting APEX-MEM's append-only design` | 부분 | 대화 기억의 cross-system 간접 비교다. H2의 직접 실증으로 사용하지 않는다. |
| 차단 훅을 장기간 운영한 규모 있는 현장 자료 | [Claude Code issue #45427](https://github.com/anthropics/claude-code/issues/45427), 2026-04-08 — `across 545+ tasks` / `We use PreToolUse hooks to gate Write/Edit/Bash` | 부분 | 단일 작성자 자가보고다. 회사 운영 통계로 취급하지 않는다. |
| Hashimoto 원칙의 효과 크기 | [원글](https://mitchellh.com/writing/my-ai-adoption-journey), 2026-02-05 — `almost completely resolved them all` | 부분 | 분모·비교군·측정법 없는 개인 평가다. 원칙의 출처로만 사용한다. |
| 이전 조사의 `66%` 폐기와 생존분 재검 `50%` 오류 | `.claude/_meta/2026-08-28-planning-harness-research-agenda.md`, 2026-08-28 — `98건 중 65건(66%)` / `4건을 직접 재검했더니 2건의 숫자가 여전히 날조` | 부분 | 의제가 보고한 집계는 확인했지만 98건 전체의 원시 claim ledger·반증 log가 이 문서에 결속돼 있지 않다. 보고 수치 이상으로 승계하지 않는다. |

### H5 선례 최종 판정

| 후보 | 원출처·날짜·원문 인용 | 신뢰도 | 판정 |
|---|---|---|---|
| Jira transition comment validator | [Atlassian KB](https://support.atlassian.com/jira/kb/during-transitioning-getting-error-percent22transition-failed-add-a-commentpercent22-but-no-pop-up-shows-up-to-add-comment/), 2025-04-07 — `Select Field Required Validator. Choose the Comments field.` / `requires a comment before it completes.` | 확인 | transition 전에 non-empty comment를 강제하는 **좁은 H5 선례**다. |
| Jira form validator | [Atlassian KB](https://support.atlassian.com/jira/kb/how-to-add-validator-on-forms-via-workflow-or-automation/), 2026-07-31 — `blocks a transition until the form is submitted` | 확인 | evidence bundle의 존재 gate에 가깝지만 내용의 진위를 검사하지 않는다. |
| GitHub review dismissal | [GitHub REST](https://docs.github.com/en/rest/pulls/reviews?apiVersion=2026-03-10), API version 2026-03-10 — `message string Required The message for the pull request review dismissal` | 부분 | required reason 메커니즘은 있으나 PRD·ADR 종결이 아닌 review dismissal이다. |
| PEP `Resolution` | [PEP 1](https://peps.python.org/pep-0001/), 2026-08-07 UTC — `Resolution header should be added with a direct link`; [`check-peps.py`](https://raw.githubusercontent.com/python/peps/main/check-peps.py), 날짜 unknown — `REQUIRED_HEADERS = frozenset({"PEP", "Title", "Author", "Status", "Type", "Created"})` | 확인 | 규범 선례는 맞지만 현재 checker의 조건부 자동 gate는 아니다. |
| MADR 4.0.0 | [template](https://raw.githubusercontent.com/adr/madr/4.0.0/template/adr-template.md), 2024-09-17 — `These are optional metadata elements.` | 확인 | status·Confirmation이 optional이므로 H5 강제 선례가 아니다. |
| GitHub issue close | [GitHub REST](https://docs.github.com/en/rest/issues/issues), 날짜 unknown — `state_reason string or null` | 확인 | 종결 사유 필수의 반례다. |

따라서 “공개 H5 선례가 전혀 없다”도, “Jira가 해소 판정을 해결했다”도 채택하지 않는다. comment·form 존재를 transition 전에 강제하는 배치 선례는 확인됐고, 그 내용이 실제 해소인지 표기 변경인지 대조하는 완성형은 이 조사에서 확인하지 못했다.

### 충돌은 충돌대로 유지

| 쟁점 | 서로 어긋나는 원문 | 판정 |
|---|---|---|
| 결정적 검사를 항상 차단할 것인가 | [Anthropic](https://claude.com/blog/how-claude-code-works-in-large-codebases-best-practices-and-where-to-start), 2026-05-14 — `hooks enforce the rules deterministically`; [OpenAI](https://openai.com/index/harness-engineering/), 2026-02-11 — `minimal blocking merge gates` | 둘 다 확인. 결정성은 차단 필요조건이 될 수 있지만 충분조건이라는 합의는 없다. |
| LLM 판정 분산을 제거할 것인가 | [MVVP](https://arxiv.org/html/2606.19544v1), 2026-06-17 — `≥3 independent runs at temperature 0 with response caching disabled.`; [Rating Roulette](https://aclanthology.org/2025.findings-emnlp.1361/), 2025-11 — `eliminating variance entirely` / `hurts performance.` | 둘 다 확인. 전자는 반복으로 불안정을 측정하고 후자는 다중 sampling의 효용을 보고하므로 운영 목적에 따라 갈린다. |
| 규칙을 계속 누적할 것인가 | [Hashimoto](https://mitchellh.com/writing/my-ai-adoption-journey), 2026-02-05 — `engineer a solution such that the agent never makes that mistake again`; [Vercel](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools), 2025-12-22 — `every model update meant re-calibrating our constraints` | 둘 다 확인. incident에서 규칙을 만들되 종료 조건도 함께 만들어야 한다는 설계 긴장으로 남긴다. |

## 아이디어

아래는 사실 보고가 아니라 위 사실에서 파생한 설계 후보이다. 채택 결정과 수치는 포함하지 않는다.

### H4 — 결정적 차단층과 LLM 경고층의 경계

| 층 | 구체 경계 아이디어 | 어느 사실에서 나왔는가 |
|---|---|---|
| 결정적·차단 | 입력 byte가 같으면 항상 같은 결과를 내고, 실패 위치와 수정 조건을 기계가 열거할 수 있는 검사만 둔다: 필수 key·enum·ID uniqueness·참조 대상 존재·상태 전이·exact quote의 snapshot substring·hash 일치·명령 exit code·diff에 새 위반이 생겼는지 여부. | Anthropic `hooks enforce the rules deterministically`; OpenAI `structured correctly`; ESLint bulk suppression의 `Suppress new violations going forward` ([ESLint](https://eslint.org/blog/2025/04/introducing-bulk-suppressions/), 2025-04-04). |
| 휴리스틱·경고 | “근거가 충분한가”, 모호성·서사 일관성·우선순위·중복 의미·`해소`의 의미 판정은 LLM이 후보와 이유를 내되 exit 성공으로 둔다. 결과에는 model·prompt hash·AB/BA·반복 결과를 붙인다. | MVVP의 `at least three independent runs`, `at least two benchmarks`; 영어 pairwise 한계. |
| 승격 경계 | 휴리스틱 경고가 반복되어도 바로 차단하지 않는다. 사람이 고정한 positive/negative fixture에서 코드 판정식이 동일 결과를 내고, 기존 문서 baseline을 깨지 않는 경우에만 결정적 규칙으로 승격한다. | OpenAI `When documentation falls short, we promote the rule into code`; Ruff `start small and grow your rule selection over time` ([Ruff docs](https://docs.astral.sh/ruff/linter/), 날짜 unknown). |
| 한국어 경계 | Unicode `\b`·형태소 분석 결과만으로 문장 의미를 차단하지 않는다. exact literal·금칙어·헤더·숫자 형식은 결정층, 조사 호응·중의성·문체는 경고층에 둔다. | [Python `re`](https://docs.python.org/3/library/re.html), 날짜 unknown — `Unicode alphanumerics or the underscore`; [RE2 syntax](https://github.com/google/re2/wiki/Syntax), 날짜 unknown — `\b at ASCII word boundary`. |

### H5 — `해소`와 `표기 변경`을 분리하는 종결 영수증

| 아이디어 | 기계 판정 | 어느 사실에서 나왔는가 |
|---|---|---|
| issue에 stable `issue_id`, 최초 `predicate`, 대상 artifact hash를 고정한다. `status` 문자열만 바뀌고 predicate 입력·검증 결과가 같으면 `label_only`로 판정해 종결을 거부한다. | before/after artifact hash, predicate result, target locator가 모두 동일한지 비교한다. | `Plans Don't Persist`가 static plan 재노출의 회복을 열린 문제로 남긴 점; C7의 “해소와 제거 혼동”을 기계 상태로 분리하려는 아이디어. |
| terminal transition은 `resolution_kind`별 서로 다른 영수증을 요구한다. `fixed`는 failing→passing checker receipt, `removed`는 target absence receipt, `accepted_risk`는 사용자 승인 receipt, `duplicate`는 살아 있는 canonical issue ID를 요구한다. | enum별 JSON Schema `if/then`으로 필수 필드를 달리하고, checker가 영수증을 재실행·대조한다. | Jira의 좁은 선례가 non-empty comment만 강제한다는 한계; PEP `Resolution`이 규범상 요구되지만 현재 checker의 공통 required header가 아니라는 간극. |
| `Stop` 단독으로는 H5 발행 게이트를 맡기지 않는다. 실제 publish/write command의 `PreToolUse`에서 receipt를 검사하고, `Stop`은 미종결 issue가 남았다는 continuation prompt로만 사용한다. | publish/write 전 검사는 side effect 전에 deny; Stop은 대화를 계속시키는 보조 검사가 된다. | [Codex hooks](https://learn.chatgpt.com/docs/hooks), 날짜 unknown — `PreToolUse` / `permissionDecision: “deny”`; [Claude hooks](https://code.claude.com/docs/en/hooks), 날짜 unknown — `Prevents Claude from stopping, continues the conversation`. |

### H2 — “근거가 적힘”이 아니라 “대조 흔적이 있음”을 검사

| 아이디어 | 결정적 검사 | 어느 사실에서 나왔는가 |
|---|---|---|
| `evidence_receipt`를 `claim_id`, `source_locator`, `source_date`, `retrieved_at`, `retrieval_command`, `snapshot_sha256`, `quote_exact`, `quote_sha256`, `comparison_result`, `checker_version`으로 구성한다. URL 문자열만 있으면 실패시킨다. | 로컬 snapshot hash를 확인한 뒤 `quote_exact`가 그 byte sequence에 존재하는지 검사한다. `comparison_result`는 `found`일 때만 통과한다. | 이번 조사 의제의 실패 원인인 “URL은 있으나 원문에 내용 없음”; Beyond Memory의 `retroactively audit without re-running` ([arXiv](https://arxiv.org/html/2607.24759v1), 2026-05-29). |
| 네트워크가 없는 hook에서는 URL 재요청 대신 versioned snapshot·command stdout·file path를 대조한다. 원문 갱신은 별도 명령이 새 receipt를 만들게 한다. | `retrieval_command` exit code·snapshot hash·quote inclusion만 hook에서 재현한다. | HORMA의 `archives the raw trajectory into a timestamped directory` ([arXiv](https://arxiv.org/html/2606.11680v1), 2026-06-10); py-hanspell이 외부 요청을 사용해 offline 조건을 만족하지 못한 대조. |
| 사실과 해석을 분리한다. 한 claim의 `quote_exact`는 사실만 통과시키고, `scope_note`가 없는 수치 외삽·인과 해석은 실패시킨다. | claim 안의 숫자·모델명·논문 ID가 exact quote에 전부 포함되는지 token 대조한다. | `34.7pp`를 H2 효과 크기로 옮긴 병행 문서 오류; `63%`를 사용자 회피 확률로 옮긴 오류. |

### 6개월 뒤 게이트가 이유 없이 꺼지지 않게 하는 조건

| 아이디어 | 검사 가능한 형태 | 어느 사실에서 나왔는가 |
|---|---|---|
| 규칙마다 `origin_incident`, `owner`, `created_at`, `last_hit_at`, `false_positive_count`, `review_due`, `native_replacement`, `retire_when`을 필수로 둔다. | 새 규칙은 incident receipt와 executable checker가 없으면 등록 실패; review 기한이 지나면 block이 아니라 유지·수정·폐기 결정을 요구한다. | Hashimoto `based on a bad agent behavior`; Anthropic `became redundant once Claude Code added native Perforce mode.` |
| `documented → shadow → warn → block` 승격 사다리와 `block → warn → retired` 강등 경로를 같은 schema에 둔다. | 승격에는 fixture pass와 관측 기간 receipt, 강등에는 `retirement_reason`과 replacement link를 요구한다. | OpenAI `promote the rule into code`; Vercel `more time maintaining the scaffolding than improving the agent`. |
| baseline은 기존 문서를 면제하되 새·증가 위반만 막고, suppression은 이유·만료일·책임자를 요구한다. | baseline count보다 위반이 늘면 실패; 줄어든 suppression은 prune; wildcard suppression 금지. | [ESLint bulk suppressions](https://eslint.org/blog/2025/04/introducing-bulk-suppressions/), 2025-04-04 — `Suppress new violations going forward`; `--prune-suppressions`. |
| gate가 실제 로드됐다는 별도 health receipt를 발행 경로가 요구한다. “검사 통과”와 “검사 미실행”을 구분한다. | `gate_loaded`, config hash, ruleset hash, timestamp가 없는 publish receipt는 실패시킨다. | Codex project hook이 trust 없으면 load되지 않는 조건; 현재 `.claude/settings.json`의 `MCCP_DISABLED_HOOKS` 값 `pre:bash:gateguard-fact-force,pre:edit-write:gateguard-fact-force`. |
| 자동 재시도에는 `max_attempts`와 `blocked_unresolved` 종착 상태를 둔다. 상한 도달을 성공으로 바꾸지 않는다. | 동일 rule ID가 상한을 넘으면 사람용 receipt를 남기고 publish는 보류한다. | CircleCI `defaults to 3 attempts`; AEF 자가보고의 대체 shell write 우회. |
| 정기 검토는 “항상 유지”가 아니라 유지 근거 갱신 또는 의도적 폐기 중 하나를 요구한다. | 검토 결과 enum과 exact reason 없이 enabled↔disabled 변경을 금지한다. | Anthropic `meaningful configuration review every three to six months`; Vercel의 constraint 재조정 유지비. |

### 런타임 결정을 늦추는 휴대형 구조

| 아이디어 | 어느 사실에서 나왔는가 |
|---|---|
| 판정 로직은 stdin JSON→stdout JSON·exit code인 독립 CLI로 두고 Codex/Claude에는 얇은 event adapter만 둔다. R1이 해결되기 전에는 어느 런타임도 유일한 강제 경계로 선언하지 않는다. | Codex와 Claude가 모두 `PreToolUse`·`Stop`을 제공하지만 출력 schema와 Windows 상태가 다르고, 현재 기계에서는 `codex` 실행 자체가 되지 않은 사실. |
| write·publish의 실제 경로 목록을 threat model로 관리한다. `Stop`은 이미 난 side effect를 되돌리지 못하므로 종료 훅 하나로 완전한 H5라고 부르지 않는다. | Codex 공식 한계 `useful guardrail, not a complete enforcement boundary`; AEF 자가보고 `same effect via Bash with heredocs` / `redirects`. |

## 공백·미확인 전량

아래 표는 확인 표와 분리한 **미확인** 목록이다. 원문 인용을 확보하지 못했거나 이 기계에서 실행하지 못한 내용만 둔다.

| 관점 | 미확인 항목 | 어디까지 찾았는가 |
|---|---|---|
| A | 현행 Codex가 Windows hook을 언제·어느 version에서 다시 활성화했는지 | 현행 Hooks 문서의 `commandWindows`와 2026-03-20 disable PR까지 확인. re-enable PR·release note는 이 조사에서 확인하지 못함. |
| A | `PermissionRequest`에서 exit `2`만으로 deny되는지 | 공식 event별 표와 output schema를 확인했으나 이 event의 exit-2 차단 문장은 확인하지 못함. |
| A | specialized tool path 전수 목록과 우회 불가능한 보안 경계 | 공식 문서가 opt-out·hosted tool 미적용을 명시하는 데까지 확인. 완전한 목록·보안 보장은 없음. |
| A | hook timeout·실행 오류의 event별 fail-open/fail-closed 행렬 | OpenAI 공식 페이지의 각 event 절까지 확인. Claude Code와 같은 통합 행렬은 찾지 못함. |
| B / R1 | 이 Windows 11 기계에서 project-local Codex hook이 실제 PreToolUse·Stop을 차단하는지 | 격리 `.codex/hooks.json`을 준비했으나 `codex --version`부터 exit `1`. CLI 실행 단계에 도달하지 못해 미확인. 임시 항목은 삭제 검증함. |
| B | project trust와 `--dangerously-bypass-hook-trust`를 적용한 실측 | CLI 미도달로 실행하지 못함. 사용자 `~/.codex/config.toml`·`~/.codex/hooks.json`은 열거나 수정하지 않음. |
| B | 사용자 제공 `hooks stable true`·`plugin_hooks removed false`의 독립 재확인 | `codex features list`가 exit `1`이어서 이번 세션 출력으로 재확인하지 못함. |
| C | “규칙 1건 = 실행 가능한 검사 1건”을 schema만으로 강제하는 기성 도구 | Vale·ESLint·textlint·remark-lint·Danger·Rego·CUE·Gherkin 원문/예제를 확인. 빈 visitor/body/step 또는 외부 컴파일 없음을 schema가 막지 못해 찾지 못함. |
| C | Vale 타입별 operand 누락, ESLint `create` 부재, textlint 빈 return의 정확한 runtime 오류 | 각 공식 schema·rule 작성 문서까지 확인. 이 세 실패 형식의 실제 error 계약은 확인하지 못함. |
| C | CUE의 범용 `lint rule record` 표준 | language specification·required field constraint까지 확인. 사용자가 제작할 수 있다는 것 외 기성 표준은 찾지 못함. |
| D | Vale의 공식 baseline/suppression file·command | Vale config·vocabulary·comment suppression까지 확인. ESLint bulk suppression 같은 중앙 baseline 실물은 확인하지 못함. |
| D | Stylelint의 구조화된 `replacedBy`·`deprecatedSince`·`availableUntil` | 공식 deprecation 문서는 boolean·경고 문자열까지 확인. 이 구조화 필드는 찾지 못함. |
| D | Semgrep rule lifecycle의 표준 `superseded`·`replacedBy` | ignore·CI·rule 공식 문서를 확인했으나 수명 관계 표준 필드는 찾지 못함. |
| D | 오탐 때문에 도구가 실제 폐기됐다는 2025-08 이후 인과 실증 | suppression·false-positive 실측과 Vercel scaffolding 폐기는 확인. 동일 도구의 FP→폐기 인과를 측정한 자료는 찾지 못함. |
| D | 규칙 수와 오탐·채택률의 보편 임계값 | 검색한 실증은 도메인·도구별 표본이다. 하네스 규칙 수 상한으로 쓸 수치를 확인하지 못함. |
| E | Kiwi/Vale/bareun/KoNLPy가 이 기계의 offline hook에서 1초 이내인지 | `python`, `python3`, `py`, `vale`는 `NOT_FOUND`; `uv`만 발견. 후보 설치·warm/cold 측정을 수행하지 못함. |
| E | Vale가 한국어 어절 경계를 원하는 방식으로 검사하는지 | Vale가 RE2를 쓰고 RE2 `\b`가 ASCII임은 확인. 실제 한국어 fixture는 실행하지 못함. |
| E | kiwipiepy가 모델까지 완전 offline 설치·실행되는지 | Windows wheel과 local model path는 확인. clean machine 설치 시 network 불필요 여부와 load time은 미확인. |
| E | KoNLPy Hannanum·Kkma·Komoran·Okt의 Windows 11 cold-start | 공식 설치 문서와 과거 benchmark까지 확인. 현재 hook 조건에서 실행하지 못함. |
| E | `py-hanspell`의 현재 Naver endpoint 생존 여부 | PyPI release와 source의 HTTP 호출까지 확인. 외부 서비스는 호출하지 않았으므로 endpoint 정상 동작은 확인하지 못함. |
| E | bareun on-prem의 이 저장소 사용 조건·지연·정확한 견적 | 공개 플랜과 on-prem license 단위를 확인. 계약 조건·local latency·Enterprise 견적은 공개 원문에서 확인하지 못함. |
| F / R6 | MVVP의 최소 item/document 수와 1인·문서 수십 건용 power | 논문은 `≥3 runs`, `≥2 benchmarks`만 제시하고 sample-size 결정을 future work로 남김. |
| F | 단일 human labeler 최소 반복·표본, 한국어 기획 문서 수치 | 영어 text·다언어 benchmark까지 확인. 한국어 PRD·ADR의 전용 검증값은 찾지 못함. |
| F | `>0.95`·`<0.10` 임계값의 외부 재현 | 동시기·후속 논문을 검색했으나 동일 protocol·임계의 독립 재현을 찾지 못함. |
| F | judgment distribution 보정을 현재 hook runtime에서 구현 가능한지 | token-level distribution을 쓰는 문헌까지 확인. 현재 사용할 API가 필요한 값을 제공하는지는 조사 범위에서 확인하지 못함. |
| G / H2 | append-only 외부 제약 원장이 제약 준수율을 높이는 직접 실증 | `2606.22953`, APEX-MEM, Beyond Memory, HORMA를 직독. context·memory 인접 근거뿐 직접 실험은 없음. |
| G | 자기 갱신 scratchpad가 static block보다 compression에 강한지 | `2606.22953`이 이를 `open question`으로 남김. 후속 직접 실증을 찾지 못함. |
| H | 회사 팀이 차단 훅을 장기 운영하며 검출률·오탐률·비활성 사유를 함께 공개한 후기 | OpenAI·Anthropic·Vercel·CircleCI와 GitHub issue를 직독. 규모·차단·장기 결과를 모두 공개한 1차 자료는 찾지 못함. |
| H | 기획 문서·덱·PRD 차단 훅을 운영하다 걷어낸 기록 | 확인한 폐기는 text-to-SQL scaffolding, monolithic `AGENTS.md`, redundant Perforce hook이다. 기획 산출물 사례는 찾지 못함. |
| H | Hashimoto 원칙의 결함률 효과와 Manus의 `6개월 5번 재작성` 원문 | Hashimoto 원글에는 수치가 없고, Manus 자체 원문·원영상은 확인하지 못함. |
| I / H5 | “해소”와 “표기 변경”을 증거까지 대조해 구분하는 기성 시스템 | Jira의 non-empty comment validator와 상태·metadata schema까지 확인. 의미적 해소·증거 진위를 함께 강제하는 선례는 찾지 못함. |
| I | ADR linter가 terminal status마다 reason/evidence를 조건부 필수화하는 실물 | MADR·Structured MADR·공개 ADR lint를 확인. 해당 조건을 갖춘 공식 checker를 찾지 못함. |
| I | PEP/RFC checker가 거절·철회 때 closing reason을 자동 강제하는지 | PEP 규범과 current checker를 대조. `Resolution`은 공통 required headers에 없었고 RFC의 동등한 자동 gate도 찾지 못함. |
| I | Tikal Product extension `validate-prd.sh`의 실제 strict exit 동작 | README의 `--strict`·exit `1` 문구까지 확인. raw 구현 fetch가 실패해 코드를 직접 대조하지 못함. |
| I / H5 | `2회 이월`을 종결 gate 발화 임계값으로 삼는 외부 근거 | 학술·현장 자료에서 해당 임계값을 찾지 못함. |
| J | 현재 두 gateguard가 왜 비활성화됐는지 | `.claude/settings.json`에서 `MCCP_DISABLED_HOOKS` 값만 확인. 원인·시점·오탐 기록은 문헌·명령으로 확인하지 못함. |

## 사용자에게 물어야 답이 나오는 것

| 결정 항목 | 왜 사용자 결정이 필요한가 |
|---|---|
| 현재 `gateguard-fact-force` 두 hook은 왜, 언제 껐는가? 다시 켜지 말아야 할 실패 사례가 있는가? | 설정에는 disabled 상태만 있고 원인 기록이 없다. 6개월 생존 조건은 이 사건을 알아야 정할 수 있다. |
| 강제 경계는 개인 로컬 hook인가, 팀 공유 CI/publish 경로인가, 둘 다인가? | Codex 비관리 환경의 hook은 완전한 enforcement boundary가 아니며 권한·우회 모델이 선택에 따라 달라진다. |
| 문서 발행을 막아도 되는 최대 지연과 허용 오탐은 얼마인가? cold start도 포함하는가? | `<1초` 목표만으로는 실제 timeout·fail-open/fail-closed·오탐 예산을 결정할 수 없다. |
| H5의 `accepted_risk`를 승인할 사람과 승인 영수증 형식은 무엇인가? | exact comment, 커밋 서명, 사용자 대화 transcript, issue transition 중 무엇을 신뢰할지는 문헌이 정할 수 없다. |
| 기존 문서 중 baseline을 만들 첫 corpus와 “좋은 문서”의 human label은 무엇인가? | R6의 표본 수와 threshold는 ground truth corpus 없이는 실측할 수 없다. |
| 한국어 검사에 유료·상용 on-prem을 허용하는가, 아니면 OSS·offline-only가 절대조건인가? | bareun 계약 검토와 Kiwi/KoNLPy 설치 실험의 후보 범위가 달라진다. |
| 차단 뒤 자동 수정은 몇 회까지 허용하고, 실패 뒤 `blocked_unresolved`를 누가 해소하는가? | 공개 제품의 기본값은 우리 작업의 적정값이 아니다. |
| 규칙을 block으로 승격할 최소 재발 횟수와 suppression 승인자는 누구인가? | 보편 임계값은 확인되지 않았으며 규칙 폭발·오탐 비용에 대한 사용자의 선호가 필요하다. |
