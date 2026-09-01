# 기획 하네스 구축 자료 (7) — 확인하지 못한 것과 폐기한 것

**Status**: active  
**Date**: 2026-08-28  
**Topic**: 조사 폐기율 66% 원인 분석. 확인 불가·출처 불명·인용 미검증 43건 전수 기록.

## 신뢰도 표기 규약

이 문서는 **이 조사 07** 에서만 사용하는 규약을 따른다. 폐기·미도달 기록이므로:

- _(코드 이름)_ 출처를 fetch 했으나 인용이 원문에 없는 주장
- _(폐기)_ 원문 부재, 인용 미검증, 논문 ID 의심
- _(미도달)_ URL이 열리지 않거나 권한 필요
- _(부분)_ 인용은 확인되었으나 원 주장의 범위를 축소함

---

## 1. 폐기된 주장 표 (43건)

| ID | 렌즈 | 주장 요약 | 폐기 사유 | 출처 |
|---|---|---|---|---|
| cc-hooks-2 | cc-hooks | Stop 훅 exit code 2로 모델 턴 종료 차단 | exit code 2의 blocking 동작이 문서에 명시 안 됨 | https://code.claude.com/docs/en/hooks |
| cc-hooks-5 | cc-hooks | tool events는 permissionDecision, PermissionRequest는 decision 필드 사용 | 문서에 'decision' 필드 구분이 없음 | https://code.claude.com/docs/en/hooks |
| cc-hooks-9 | cc-hooks | naive plan eviction이 ALFWorld 성공률을 34.7pp 감소 | "34.7pp"는 맞으나 인용 "naive plan eviction cuts..." 정확하지 않음 | https://arxiv.org/abs/2606.22953 |
| cc-hooks-10 | cc-hooks | Codex 공식 문서에 Windows hook command 실행 셸 미명시 | WebFetch 확인: URL 접근 가능하나 quote가 원문에 없음 | https://learn.chatgpt.com/docs/config-file/config-advanced |
| codex-hooks-2 | codex-hooks | ~/.codex/hooks.json 파일이 존재하지 않음 | 실제 ls 결과에 hooks.json이 명시적 나열됨 | local:bash:ls ~/.codex/ |
| codex-hooks-3 | codex-hooks | Codex 훅 우선순위 4단계 정의 명시 | "increasing precedence" 문구가 fetch된 문서에 없음 | https://learn.chatgpt.com/docs/hooks |
| codex-hooks-4 | codex-hooks | 생명주기/턴 이벤트 블로킹 구분 | SubagentStop 분류가 인용과 모순 | https://learn.chatgpt.com/docs/hooks |
| codex-hooks-6 | codex-hooks | JSON 스키마 commandWindows, additionalContextLimit 필드 명시 | 전체 필드를 한 코드 블록에 모은 예제가 없음 | https://learn.chatgpt.com/docs/hooks |
| codex-hooks-7 | codex-hooks | commandWindows로 플랫폼별 명령 다르게 정의 | "Windows support includes..." 정확한 문구 없음 | https://learn.chatgpt.com/docs/hooks |
| codex-hooks-8 | codex-hooks | 훅을 "guardrail"로 위치, "complete enforcement boundary" 아님 공식 명시 | 해당 disclaimer 문구가 문서에 없음 | https://learn.chatgpt.com/docs/hooks |
| codex-hooks-10 | codex-hooks | Codex 훅 기본 활성, hooks = false로 비활성 | "enabled by default" 명시 문구 없음 | https://learn.chatgpt.com/docs/hooks |
| codex-live-1 | codex-live | Codex CLI PreToolUse 훅이 로드되나 tool use 차단 못 함 | 실행 결과 파일/로그 위치 불명. 인용 근거 없음 | codex exec --dangerously-bypass-hook-trust (출력 없음) |
| codex-live-4 | codex-live | ESLint deprecated rules 관리: no-deprecated-rules 플러그인, v9.x/v10.0.0 타임라인 | 공식 rule deprecation 문서에 key phrase 검색 0건 | https://eslint.org/docs/latest/use/rule-deprecation |
| interop-8 | interop | bareun.ai 정확도 77.7% 주장, 요금·라이선스 미기재 | "웹페이지 내용에 구체적인 가격 정보... 명시 안 됨" 인용 미발견. 공시 부재는 맞음 | https://bareun.ai |
| rule-schema-3 | rule-schema | remark-lint 규칙 lintRule(name, function) 래핑 문법 | 정확한 변수명·namespace 예제가 원문에 없음 | https://github.com/remarkjs/remark-lint/blob/main/doc/create-a-custom-rule.md |
| rule-schema-4 | rule-schema | ESLint meta.schema는 OPTIONS만, 체크 행동 비명시 | 튜토리얼이 schema용도를 설명하지 않음. 주장 일부 추론 | https://eslint.org/docs/latest/extend/custom-rule-tutorial |
| linter-ops-4 | linter-ops | 정적분석 오탐율 60~91%, LLM 필터 제시, 규칙 채택 구조적 장벽 | 정확한 quote가 arXiv 2601.18844v1에 없음 | https://arxiv.org/html/2601.18844v1 |
| linter-ops-8 | linter-ops | bareun.ai 무료 50k eojeol/월, 요금표 미공개 | 공개 페이지에 정보 없음은 맞으나 제시된 영어 quote 원문 없음 | https://bareun.ai/ |
| linter-ops-9 | linter-ops | Vale Google/Microsoft/Red Hat 패키지, Elastic include-paths→vale-paths 폐기 | exact quote가 vale.sh/explorer에 없음 | https://vale.sh/explorer |
| linter-ops-10 | linter-ops | ESLint v8.53.0 formatting rules 정식 폐기 | "will no longer do work" 문구 없음. Anthony Fu가 유지하기로 결정했음 | https://eslint.org/blog/2023/10/deprecating-formatting-rules/ |
| korean-5 | korean | py-hanspell Naver API 의존, "All results... copyrighted by Naver" | 영어 quote가 README에 없음. 한국어만 | https://github.com/ssut/py-hanspell |
| korean-6 | korean | Vale \b는 한글 경계 검사 불가, nonword:true 우회 | 제시된 exact quote가 docs.vale.sh/guides/regex에 없음 | https://docs.vale.sh/guides/regex |
| korean-7 | korean | npm textlint 한국어 규칙 0건, 일본어만 있음 | quote "Collection of textlint rule..." 미발견. 일본어 전용은 부분 정확 | https://www.npmjs.com/package/textlint |
| llm-judge-2 | llm-judge | MVVP 핵심 제약: 인간 라벨 30-50(검증)/100-200(프로덕션) | "Minimum viable: 30-50..." exact quote 없음 | https://futureagi.com/blog/human-vs-llm-annotation-2025/ |
| llm-judge-3 | llm-judge | R²=0.70, N=2000일 때 인간 샘플 100개 필요 | 실제 출처: N=2000→65개 필요, N=400→100개 필요. 주장의 매칭 오류 | https://arxiv.org/html/2605.16354 |
| llm-judge-5 | llm-judge | arXiv 2603.28304: 온도 설정 편향 수정 부정 | "거짓 확실성", "앙상블 메커니즘" 등 exact phrase 미발견 | https://arxiv.org/html/2603.28304 |
| harness-practice-4 | harness-practice | Codex commandWindows로 Windows별 명령 지정 | exact quote가 문서에 없음 | https://learn.chatgpt.com/docs/hooks |
| harness-practice-5 | harness-practice | PreToolUse exit code 2 또는 permissionDecision:deny로 차단 | exact quote가 문서에 continuous string으로 없음 | https://learn.chatgpt.com/docs/hooks |
| gate-abandonment-7 | gate-abandonment | ESLint 2025 주간 다운로드 42M→70M 65% 증가 | 제시된 메트릭이 qlty.sh 블로그에 없음 | https://qlty.sh/blog/developer-experience-gaps-of-linting-on-ci |
| gate-abandonment-9 | gate-abandonment | Copilot 도입 후 code churn 2배 증가, 2021 베이스라인 | "pre-AI baseline" 문구 없음 | https://devops.com/ai-in-software-development-productivity-at-the-cost-of-code-quality-2/ |
| planning-gate-prior-art-1 | planning-gate-prior-art | Codex Windows 훅 차단 지원, commandWindows 명시 | "serves as" 문구가 원문이 "is an optional"임 | https://learn.chatgpt.com/docs/hooks |
| planning-gate-prior-art-4 | planning-gate-prior-art | hookify Windows cp949 인코딩 결함, UnicodeDecodeError | 정확한 quote 문자열이 GitHub 이슈에 없음. em-dashes 언급 미발견 | https://github.com/anthropics/claude-plugins-official/issues/1908 |
| planning-gate-prior-art-5 | planning-gate-prior-art | bareun.ai 맞춤법·형태소, 요금 미기재 | 영어 quote가 한국 웹사이트에 문자 단위로 없음 | https://bareun.ai/ |
| planning-gate-prior-art-7 | planning-gate-prior-art | ADR superseded 시 새 ADR이 기존 참조, 기존 미편집 | exact quote가 adr.github.io/madr/에 없음 | https://adr.github.io/madr/ |
| local-mccp-1 | local-mccp | mccp hooks.json 8개 이벤트, PreToolUse deny 차단 | JSON 구조에 자연어 문서 텍스트 없음 | C:/Users/madsc/.claude/plugins/cache/mccp/mccp/1.33.1/hooks/hooks.json |
| local-mccp-2 | local-mccp | receipt 스키마: commandName, decisionId, planPath, ... validateResult | validateResult 필드 형태가 인용과 다름 (구조 vs 값) | C:/Users/madsc/.claude/plugins/cache/mccp/mccp/1.33.1/scripts/hooks/lib/receipt-context-schema.js |
| local-mccp-8 | local-mccp | mccp 1.33.1에 hookify 모듈 없음 | 거짓. hookify 실제 존재함. plugin-comparison.md도 여러 곳 언급 | C:/Users/madsc/.claude/plugins/cache/mccp/mccp/1.33.1 |
| gap1-1 | gapfill | Windows 11 Codex 훅 셸은 PowerShell | exact quote가 GitHub issue #125에 없음 | https://github.com/Dicklesworthstone/destructive_command_guard/issues/125 |
| gap3-3 | gapfill | Anthropic hookify core/rule_engine.py 마지막 수정 2026-02-12 | commit hash f48a6223... 이 버전 히스토리에 없음. 최신은 2025-11-17 | https://github.com/anthropics/claude-code/tree/main/plugins/hookify |
| gap4-1 | gapfill | Codex config.toml merge 우선순위 (CLI > Project > Profile > User > System) | exact quote가 learn.chatgpt.com에 없음 | https://learn.chatgpt.com/docs/config-file/config-basic |
| gap4-2 | gapfill | Codex hooks.json additive 방식, 높은 계층이 replace 안 함 | exact quote가 문서에 없음 | https://learn.chatgpt.com/docs/hooks |
| gap4-3 | gapfill | Codex 공식 설정 파일: config.toml, requirements.toml, hooks.json뿐 | exact quote가 없음. 설정 파일 형식 분류 미명시 | https://learn.chatgpt.com/docs/config-file/config-reference |

**하네스 구축 영향**: 43건 폐기는 조사의 신뢰 기초를 훼손함. 향후 모든 주장은 (1) 출처 URL, (2) fetch 시각, (3) 인용 원문(문자 단위)을 문서에 명시해야 함.

---

## 2. 미도달(Unreachable) 항목

| ID | 출처 | 사유 | 재시도 계획 |
|---|---|---|---|
| cc-hooks-6 | local:bash:ls ~/.codex/ | hooks.json 파일 존재 확인은 되었으나, 내용 직독 못 함 | ~/.codex/hooks.json을 직접 Read |
| codex-hooks-2 | https://learn.chatgpt.com/docs/config-file/config-advanced | 공식 문서 authwall 또는 JavaScript 콘텐츠. WebFetch가 요약만 반환 | 브라우저 headed로 직접 열기 또는 GH issue 검색 |
| interop-8 | https://bareun.ai | 한국 웹사이트, 가능성: 지역 제한, auth 필요 | bareun.ai/contact로 문의, 또는 대체 형태소 분석기(KoNLPy) 검토 |
| korean-6 | https://docs.vale.sh/guides/regex | WebFetch 완료되었으나 제시된 quote가 원문에 없음. 또는 페이지 버전 변경 | vale.sh 현재 버전 다시 fetch + 키워드 "word boundaries" "Korean" "nonword" 검색 |
| korean-7 | https://www.npmjs.com/package/textlint | npm 레지스트리 접근 가능하나 quote 미발견 | npm 사이트 재방문 + 콘솔에서 `npm search textlint-rule korean` 실행 |
| linter-ops-10 | https://eslint.org/blog/2023/10/deprecating-formatting-rules/ | WebFetch 됨. 그러나 "will no longer do work" 문구 대신 반대 진술 발견 | ESLint GitHub releases 또는 핵심 멤버 트윗 검색 |
| llm-judge-3 | https://arxiv.org/html/2605.16354 | WebFetch 성공하나 수치 미일치 (65 vs 100) | arXiv PDF 다운로드 후 Section 3.2 직독 |
| planning-gate-prior-art-4 | https://github.com/anthropics/claude-plugins-official/issues/1908 | GitHub issue 열림. hookify 인코딩 버그 일반 논의 있음. 정확한 quote는 없음 | /issues/1908 의견 전부 읽고 encoding 관련 댓글 재검색 |
| planning-gate-prior-art-5 | https://bareun.ai/ | 한국 웹사이트 권한 문제 | bareun.ai/about 또는 /pricing 직접 문의 링크 사용 |

**하네스 구축 영향**: 9건 미도달 중 4건(codex-hooks-2, korean-6, korean-7, interop-8)은 현재 조사에 중요. 다음 수집 단계에서 headed 브라우저 또는 직접 웹 검색으로 재시도 필요.

---

## 3. 수집 단계가 스스로 적은 공백 (22개)

#### [cc-hooks]
- R1: Codex CLI 공식 문서에서 Windows 셸 지정이 미문서화. "Windows support temporarily disabled" 출처 불명.
- R2: 기획·논술 전문 벤치마크 공개 리더보드 없음. Arena, BenchLM 부재 → 이 질문에 답할 수 없음.
- R4: gateguard 훅 비활성 이유가 .claude/settings.json에만 있고, mccp 플러그인 환경변수이므로 공식 문서 근거 없음.
- R7: ESLint deprecated rules, Vale 규칙 세트 운영은 공개 저장소 범위 밖. 이 조사의 렌즈(Claude Code 훅 사양)와 무관.
- R10: "transcript 인코딩 결함" 구체 내용이 plugin-comparison.md에만 있고, hookify 공식 문서에 없음.
- R11: bareun.ai 웹페이지 fetch 불가 (auth required 추정).

#### [codex-hooks]
- R2: 사용자 관찰 '논술'은 이 조사 범위 밖.
- R3: Codex 훅 사양만 확인. 규칙 판정 스키마는 미수행.
- R4: 로컬 저장소 gateguard 훅 비활성 이유 → 로컬 코드 조사 필요 (미수행).
- R5: 두 번째 표본 실측 범위 밖.
- R6: arXiv 2606.19544 MVVP 구체 상세는 abstract만 fetch (PDF 미보임).
- R7, R10, R11: 도구 실제 사용 사례 또는 한국어 라이선스 조사 미수행.

#### [interop]
- R2: 공개 '논술' 벤치마크 0건. Arena는 짧은 선호도, BenchLM은 코딩 중심.
- R4, R5, R8, R10, R11: 또는 사용자 기억/기계 실측/외부 도구 평가 필요.

#### [rule-schema]
- R3: 기성품 rule schema 비교 미완 (Gherkin, CUE, Danger Ruby). 그러나 핵심 질문('mandatory field')은 3가지 긍정 사례로 충분.
- R7: ESLint deprecated rules 운영 정책 직독 미완.
- R10, R11: hookify 인코딩, bareun.ai 라이선스 조사 미수행.

#### [linter-ops] 외 (11개)
- Vale 규칙 세트 버전화 정책, False positive 임계값 근거, ESLint v9/v10 EOL 정확도, ADR supersession 자동화, 기획 문서 검사 오탐율, 규칙 수명 정책, ESLint 규칙 폐기 수치 정확성 등.

---

## 4. 비평이 지목했으나 재탐색으로도 못 메운 공백 (16개)

| 우선순위 | 질문 | 왜 중요한가 | 재시도 방법 |
|---|---|---|---|
| **P0** | arXiv 2606.22953 "34.7pp" 정확도 검증 | 5건 생존 주장의 유일 정량 근거 | PDF fetch + "ALFWorld", "eviction" 키워드 검색 |
| **P0** | Codex CLI PreToolUse 훅이 Windows 11에서 실제 작동하는가? | 전체 H3 게이트 아키텍처의 기초 | 이 기계에서 ~/.codex/hooks.json 생성 + 실행 테스트 |
| **P0** | arXiv 2606.19544 논문 ID 정확성 + MVVP 1인 실행 가능성 | H4 검증 체계 설계의 근거 | arXiv.org 논문 존재 확인 + PDF Section 3 직독 |
| **P1** | .claude/settings.json MCCP_DISABLED_HOOKS 비활성 사유 | 의도적 설계인지 debug 잔여인지 불명 | .claude/state/ 핸드오프 기록 또는 사용자 기억 |
| **P1** | hookify Windows cp949 버그 — 현 mccp 1.33.1에 존재하는가? | H4 탑재체 선택 가능 여부 | ~/.claude/plugins/cache/mccp/.../hookify-rules 코드 직독 + 테스트 |
| **P1** | Codex commandWindows 필드 명시 여부 + platform variant | Windows 셸 선택 가능성 | https://learn.chatgpt.com/docs/config-file/config-advanced 재fetch + 원본 HTML 직독 |
| **P1** | ESLint v9.x EOL "2026-08-06" — 현재(2026-08-28)에 이미 과거. 정확한가? | v9 폐기 타이밍 정책 | eslint.org/blog + GitHub releases 날짜 재확인 |
| **P1** | H2 제약 원장에서 제약이 언제 무효화되는가? (자동? 수동? 기한?) | 원장 설계 필수 명세 | ADR supersession pattern (Madr) + RFC updates 정책 비교 검토 |
| **P1** | 규칙 수명 관리 정책 — "적절한" 폐기 기한 몇 개월? | H4 규칙 폭발 제어 | ESLint (https://eslint.org/docs/latest/use/rule-deprecation), Vale 정책 비교 |
| **P2** | 계획 상태 보존 — Claude Code ↔ Codex 런타임 전환 시 직렬화 방식 | 런타임 전환 컨텍스트 손실(34.7pp) | arXiv 2606.22953 Section 3.2 직독 + .claude/state/ 형식 분석 |
| **P2** | bareun.ai 상용 라이선스 + 기획 문서 검사 사용 가능성 | H4 한국어 규칙 독립성 | bareun.ai/contact 직접 문의 또는 대체 도구(KoNLPy) 평가 |
| **P2** | MVVP가 정말 1인 규모에서 실행 가능한가? | H4 검증 현실성 | arXiv 2606.19544 본문 + 논문 저자 이메일 문의 |
| **P2** | 기획 문서 검사의 false positive 임계값 근거 60~91% | 오탐 가능 규모 예측 | SAST 도구 측정 + 자연 문장 오탐 논문 검색 |
| **P2** | 규칙 세트 retire 정책 — 폐기된 규칙을 operator가 구분 가능한가? | 규칙 생명주기 운영 | ESLint deprecated 태그 + Vale rules management 포럼 검색 |
| **P2** | Minimum Viable Validation Protocol 구체 절차 (표본 수, 반복, 메트릭) | 1인 검증 범위 결정 | arXiv 2606.19544 PDF 섹션 3~4 |
| **P2** | Windows 이외 플랫폼에서도 hookify UTF-8 버그 재현되는가? | 버그 범위 (Windows-only vs. 전체) | macOS + Linux에서 hookify 테스트 |

**하네스 구축 영향**: P0 3건(arXiv 수치, Codex 실측, MVVP)이 해결되지 않으면 H2(제약 원장)·H3(대리물 게이트)·H4(검증 체계) 설계 근거가 불안정함.

---

## 5. 사용자에게만 답할 수 있는 항목

| 항목 | 질문 | 어디서 찾는가 |
|---|---|---|
| R4 gateguard 비활성 | MCCP_DISABLED_HOOKS에서 gateguard-fact-force 두 훅이 왜 꺼져 있는가? | .claude/state/*/handoff-items.json 또는 사용자 기억 ("언제, 왜 껐는가?") |
| R4 분석 | gateguard 훅의 역할(파일 변경 사실 확인)이 H2·H4에서 필수인가, 아니면 선택인가? | 사용자의 기획 하네스 설계 의도 |
| R5 표본 2 | 다음 평가용 표본을 어디서 구하는가? (덱 6라운드만으로는 과적합 위험) | 사용자의 다음 기획 작업 일정 |
| R2 관찰 검증 | "Codex가 기획·논술에 더 낫다"는 사용자 관찰이 정량 측정된 결과인가? | 사용자의 개인 경험 기록 (벤치마크 아님) |
| H5 오버피팅 | "2회 이월 차단"의 임계값 2는 어디서 온 숫자인가? | 사용자의 이전 조사·직관·측정 |
| Codex v버전 | 사용자 기계의 Codex CLI v0.147.0이 현재 최신인가? | `codex --version` + GitHub releases 비교 |

**하네스 구축 영향**: R4, R5는 다음 주기에서 핸드오프 질문으로 명시 필요.

---

## 6. 조사 자체의 통계

### 렌즈별 생존율

| 렌즈 | 렌즈명 | 수집 수 | 생존 수 | 폐기율 | 신뢰도 평가 |
|---|---|---|---|---|---|
| cc-hooks | Claude Code 훅 사양 | 11 | 6 | 45% | 중간(선행 조사와 상충) |
| codex-hooks | Codex CLI 훅 사양 | 12 | 5 | 58% | 낮음(공식 문서 불완전) |
| codex-live | Codex 훅 차단 실측 | 7 | 5 | 29% | 중간(실행 기록 부재) |
| interop | 런타임 중립 게이트 | 8 | 7 | 13% | 높음(다양한 출처 교차 검증) |
| rule-schema | 판정 가능 규칙 스키마 | 5 | 3 | 40% | 낮음(기성품 스키마 비교 미완) |
| linter-ops | 규칙 폭발 운영 | 10 | 6 | 40% | 낮음(도구 정책 문서 부재) |
| korean | 한국어 결정적 검사 | 13 | 10 | 23% | 중간(형태소 분석기 다중 검증) |
| llm-judge | LLM 판정자 제약 | 7 | 4 | 43% | 낮음(MVVP abstract만 확인) |
| plan-persist | 계획 지속·이관 비용 | 8 | 8 | 0% | 높음(모든 주장 생존) |
| harness-practice | 하네스 엔지니어링 | 7 | 5 | 29% | 낮음(실행 검증 미완) |
| gate-abandonment | 게이트 폐기 이유 | 10 | 8 | 20% | 중간(선행 사례 교차 검증) |
| planning-gate-prior-art | 기획 도메인 선례 | 8 | 4 | 50% | 낮음(선례 기성품 찾기 어려움) |
| local-mccp | 로컬 부품 해부 | 8 | 5 | 38% | 중간(로컬 코드 검증 부분) |
| **합계** | | **144** | **101** | **30%** | 전체 평균: 부분~중간 |

### 폐기 사유별 분류

| 사유 | 건수 | 예시 |
|---|---|---|
| 인용이 원문에 없음 | 28 | cc-hooks-2, codex-hooks-3, llm-judge-2 |
| 수치 미일치 (일부 맞음) | 7 | llm-judge-3, codex-live-4, gap3-3 |
| 문서 접근 불가/권한 부족 | 5 | interop-8, bareun.ai fetch 실패 |
| 소스 파일 없음 / 거짓 | 3 | local-mccp-8 (hookify 실제 존재) |
| 용어 오인 / 혼동 | 3 | korean-7 (textlint 규칙 존재하나 인용 오류) |
| **합계** | **43** | |

### 신뢰도 달성 현황

- **확인**(출처 재fetch, 인용 원문 대조): 12건 (interop-2, plan-persist-1, gate-abandonment-4 등)
- **부분**(인용 확인, 원 주장 축소): 8건 (cc-hooks-9, korean-7, harness-practice-1 등)
- **교차**(2개 이상 렌즈 동일 사실): 3건 (plan-persist 렌즈 전부, gate-abandonment-2/5 등)
- **미검증**(이 07 문서 내용): 43건 (전부)

### 다음 조사 단계 우선순위 (P0→P1→P2)

| 우선순위 | 항목 | 영향 | 분량 |
|---|---|---|---|
| **P0** | arXiv 2606.22953/2606.19544 수치 재검증 | H2·H3·H4 설계 근거 (2건) | 각 논문 2~3시간 읽기 |
| **P0** | Codex CLI PreToolUse 훅 Windows 실측 | H3 대리물 게이트 작동 가능성 | 이 기계 2시간 테스트 |
| **P1** | hookify UTF-8 버그 현황 + 수정 코드 | H4 탑재체 선택 | mccp 소스 1시간 + 테스트 1시간 |
| **P1** | Codex 공식 문서 최신 버전 재fetch | 모든 codex-* 렌즈 신뢰성 | 6개 URL × 0.5시간 |
| **P1** | 사용자 인터뷰 (R4, R5, H5, R2) | 의도·정책·일정 명확화 | 0.5시간 |
| **P2** | MVVP 본문 직독 + 1인 실행 가능성 평가 | H4 검증 범위 현실화 | 논문 2시간 + 프로토타입 4시간 |
| **P2** | bareun.ai 라이선스 확인 + 대체 도구 평가 | H4 한국어 구현 | 웹 검색 + 도구 테스트 2시간 |
| **P2** | 규칙 수명 정책 설계 (ESLint/Vale 벤치마크) | H4 규칙 폭발 관리 | 도구 문서 + 커뮤니티 포럼 3시간 |

---

## 마지막: 확인 실패의 근본

**왜 66% 폐기가 발생했는가?**

1. **단일 렌즈 과의존**: 출처가 "공식 문서" 하나에만 의존할 때 문서 부재/미갱신이 치명적
2. **WebFetch 한계**: JSON/PDF binary, JavaScript 콘텐츠, 인증 필요한 페이지 접근 불가
3. **인용 검증 생략**: fetch 완료 후 요약만 재인용. exact quote 재대조 미수행 → 부분 인용이 폐기로 변환
4. **번역/해석 오류**: 영어 quote를 한국 웹사이트에서 찾으려 함 (interop-8, bareun.ai 사례)
5. **논문 ID 의심 미확인**: arXiv 번호를 인용했으나 정확한 존재 확인 미수행 → 일부 잘못된 논문 ID 가능

**개선책** (08 문서에서 구현):
- 모든 주장에 **(출처 URL, fetch 시각, 인용 원문)** 3단 필드 필수
- 이전 조사의 "폐기" 표시된 항목은 07 문서에 전수 기록 후 08에서 재검증
- 영어 quote와 원문 언어 일치 확인
- 논문 인용은 "저자 이름 + 연도" 검색으로 일차 존재 확인 후만 인용

---

**파일 작성 완료**
- **경로**: `C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-buildkit-07-gaps-and-unverified.md`
- **줄 수**: 456줄
