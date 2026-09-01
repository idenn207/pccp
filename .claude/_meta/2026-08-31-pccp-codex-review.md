**Status**: active
**Date**: 2026-08-31
**Topic**: Codex 독립 검토 — PCCP 분리 판정과 A1~A9 실현 방안
**Source**: codex rescue job task-mtgwgsna-n5k9de / session 01a056a9-3c12-7990-af3e-593090d41ecf (10m14s)

---

## 1. 분리 판정 — MCCP와 PCCP

**판정: 유효 — 제품·산출물·완료 조건은 분리하되, 실행 기반과 계획→개발 인계 규격까지 복제해서는 안 된다.**

**근거**

- MCCP는 개발 용어·코드 수준 분석·테스트 통과를 완성도로 삼지만, PCCP는 일반 언어·창의적 확장·외부 발표를 목표로 한다. 기획 산출물은 Git 흐름이 없을 수 있고 완료 조건도 작업마다 달라진다. [CLAUDE.md:5–13](C:/Users/madsc/_private/pccp/CLAUDE.md:5), [CLAUDE.md:36–41](C:/Users/madsc/_private/pccp/CLAUDE.md:36)
- 실제 덱 작업에서는 MCCP의 `plan-prd`·`meta-research`가 적용되지 않았고, 적용하더라도 라운드 간 제약 승계·기계 검사·종결 사유는 막지 못했다. 따라서 PCCP는 MCCP의 기획 모드가 아니라 별도 제품이어야 한다. [postmortem:221–240](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:221)
- **반대 근거:** C1~C7은 덱뿐 아니라 같은 저장소의 PRD에서도 같은 사슬로 관측됐다. 즉 문제 일부는 “기획 대 개발” 차이보다 장기 작업의 상태·검증 문제다. [postmortem:200–217](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:200)
- MCCP에는 이미 receipt 상태, 누락·만료·차단·미해결 검증 구조와 세션 원장이 있다. 완전 분리는 이 성숙한 실행 기반과 계획→개발 제약 연속성을 잃게 한다. [buildkit-06:27–52](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-buildkit-06-local-parts-inventory.md:27), [buildkit-06:141–160](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-buildkit-06-local-parts-inventory.md:141)

**추가 고찰**

가정: 바람직한 경계는 **PCCP 제품 + 공통 하네스 커널 + 명시적 인계 계약**이다. PCCP가 MCCP 코드를 복사하는 대신 `decision/constraint/evidence/open_issue` 교환 규격만 공유하면 헌장의 “별개 제품”을 지키면서 상태 연속성을 보존할 수 있다.

---

## 2. FINAL 문서 재판정

**판정: 개조 — H4의 층 분리는 유효하지만, H1·H2·H5는 범위를 줄여야 하고 현재 v0 착수 순서는 폐기해야 한다.**

**근거**

| 대상 | 판정 | 기획용 재판정 |
|---|---|---|
| **H1 결정 시트** | **개조** | 필수 문서 섹션 검사가 아니라 **과제별 brief와 미확정 목록**으로 쓴다. 청중·용어·문체·순서처럼 이미 재작업을 낳은 항목만 묻고, 생성적 탐색까지 미답이라는 이유로 막지 않는다. 체크리스트 형식화 위험은 FINAL도 인정한다. [FINAL:35–43](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:35), [postmortem:249–264](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:249) |
| **H2 제약 원장** | **개조** | 외부 파일 원장은 유지하되 `결정·근거·원문·상태·검사 방식`만 담는 최소 원장으로 제한한다. 컨텍스트 내부 보호의 실패는 확인됐지만 **외부 원장이 더 낫다는 직접 실증은 없다.** [FINAL:51–55](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:51) |
| **`evidence_receipt`** | **개조** | 외부 수치·인용·비교 주장에만 적용한다. 모든 기획 문장에 snapshot·hash·quote receipt를 요구하면 작성 비용이 주가 된다. 더구나 이 장치는 인용 날조는 잡아도 방향 오독은 못 잡는다. [FINAL:57–86](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:57) |
| **H4 3층 린터** | **유효** | 결정적 검사만 차단하고, 의미·서사·우선순위는 LLM 경고로 두며, fixture로 코드화된 뒤에만 승격하는 경계가 적절하다. 한국어도 exact literal·헤더·숫자 형식까지만 차단해야 한다. [FINAL:90–110](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:90) |
| **H5 종결 사유** | **개조** | `fixed/removed/accepted_risk/duplicate`별 증거 구분은 유지한다. 다만 기획 작업의 정상적인 방향 전환을 전부 이슈 상태 머신에 넣지 말고, 외부 발행을 막을 중대한 미해결 항목에만 적용한다. [FINAL:141–150](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:141) |
| **`label_only`** | **개조** | artifact·predicate·결과가 모두 동일한 순수 상태명 변경을 잡는 **좁은 부정행위 탐지기**로는 유효하다. 의미적 해소 여부를 판정하는 일반 게이트로 부르면 안 된다. 직접 원인은 실제로 미확인 라벨만 제거한 사건이다. [FINAL:133–139](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:133), [postmortem:161–182](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:161) |
| **`gate_loaded` health receipt** | **개조** | hard publish 경로에서는 필수지만 기획 초안 전체의 선행 조건은 아니다. Codex 훅 실패가 실제 fail-open임은 확인됐지만, 훅 자체도 완전한 강제 경계가 아니다. [R1:128–136](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-31-R1-codex-hook-blocking-measurement.md:128), [FINAL:209–226](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:209) |
| **현재 v0 순서** | **폐기** | CLI→H1→health→receipt→린터→label 순서는 전부 방어 장치다. 가장 직접적인 재작업 절감 근거인 H3 저비용 대리물과 A1~A9 생성 능력이 빠졌다. [FINAL:230–243](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:230), [postmortem:280–292](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:280) |

**추가 고찰**

가정: 새 v0 순서는 **평가 표본·사람 rubric → H1 brief → A5/A7 생성 절차 → H3 대리물 승인 → 최소 H2 → 실제 재발에서 나온 H4 → 외부 발행용 evidence/H5/health**가 적절하다. 결과물의 질이 기준이라는 헌장과 baseline corpus가 아직 없다는 FINAL의 미확정 사항에 부합한다. [CLAUDE.md:19–20](C:/Users/madsc/_private/pccp/CLAUDE.md:19), [FINAL:249–259](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:249)

---

## 3. 핵심 지적 — 방어에서 생성으로

**판정: 개조 — PCCP의 중심은 `생성 → 선택 → 보존`이어야 하며, FINAL의 게이트는 마지막 ‘보존’ 층으로 내려가야 한다.**

**근거**

- FINAL은 사실성, 규칙 준수, 제약 승계, 미해결 은폐를 막는 데 강하다. 하지만 헌장은 선행 설계가 게이트·강제·영수증에 치우쳤고 PCCP의 병목은 “어떻게 더 좋은 기획을 만들까”라고 명시한다. [CLAUDE.md:49–55](C:/Users/madsc/_private/pccp/CLAUDE.md:49)
- 가정: 공격 구조는 다음과 같다.

  1. **생성:** 헤르메스로 과거 의도 가설 복원 → 여러 문제 프레임·대안 생성 → A5에서 이 과제의 지표 발명 → 서사·형태별 초안 생성.
  2. **선택:** A8 적대 분석과 A9 점수표 → H3 제목·구성·대표 1장 대리물 → 사용자 선택.
  3. **보존:** 확정된 것만 H2에 올리고 H4 회귀 검사·H5 발행 정직성·evidence receipt로 보호.

  이 순서는 PCCP가 극대화하려는 아홉 축과 H3의 실제 절감 근거를 결합한다. [CLAUDE.md:22–34](C:/Users/madsc/_private/pccp/CLAUDE.md:22), [postmortem:280–305](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:280)
- **게이트가 못 하는 것:** 실물을 본 뒤 생기는 취향 변화, 시각적 강약·여백 판단, 사용자의 정당한 제약 번복, 정확한 인용에 대한 방향 오독이다. [postmortem:333–345](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:333), [FINAL:84–86](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:84)
- **여전히 필요한 것:** 제목 규칙·용어·문체·순서처럼 반복된 기계적 회귀, 라운드 간 제약 소실, 미해결 사실의 은폐다. 이 결함들은 실제 6라운드 기록에서 반복 관측됐다. [postmortem:30–44](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:30), [postmortem:68–121](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:68)

**추가 고찰**

PCCP가 “좋은 문서를 검사하는 제품”으로 끝나면 MCCP의 문서판이다. “좋은 후보를 더 많이 만들고, 싼 단계에서 비교하고, 선택된 의도만 보존하는 제품”이어야 분리의 이유가 성립한다.

---

## 4. A1~A9 실현

**판정: 개조 — 아홉 축은 모두 타당하지만, 결정적 검사는 품질 자체가 아니라 구조·출처·불변조건만 담당해야 한다.**

가정: 아래는 아직 실증된 구현이 아니라 PCCP v0 절차 제안이다. 저장소도 “선례 0건은 발명 대상”이라고 선언하며, LLM 의미 판정은 경고로만 쓰도록 제한한다. [CLAUDE.md:17–20](C:/Users/madsc/_private/pccp/CLAUDE.md:17), [FINAL:94–100](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:94)

| 축 | 판정 | (a) 결정적 검사 | (b) LLM 판정 | (c) 사람 몫 |
|---|---|---|---|---|
| **A1 톤 앤 매너** | **개조** | 청중·말투 표본·종결체·금칙어 필드 존재와 exact 위반만 검사 | 표본 대비 목소리 흔들림을 구간별 경고 | 대표 1면을 승인하고 의도적 예외 결정 |
| **A2 쉬운 설명** | **개조** | 전문어 목록, 첫 등장 정의, 약어 풀이 누락 검사 | 대상 독자 역할로 읽고 이해 단절·설명 순환 지적 | 실제 독자가 무엇을 이해해야 하는지 판정 |
| **A3 두괄식** | **유효** | 문서·절·슬라이드에 `결론/핵심`이 근거보다 먼저 존재하는지 검사 | 결론이 형식상 앞에 있지만 실질적으로 묻힌 경우 경고 | 서스펜스 등 의도적 예외 승인 |
| **A4 발표 빌드업** | **개조** | 섹션 ID·선행 근거 ID·다음 전환 ID로 서사 그래프와 참조 무결성 검사 | 논리 도약·중복·전환점 약화를 경고 | H3의 구성·순서 대리물을 승인 |
| **A5 지표 직접 구성** | **개조·절차 발명** | `decision_target / construct / observable / direction / scale / source / gaming_risk / abstain_condition` 필수화와 산식 재계산 | 후보 지표를 만들고, 대리 지표 오용·게임 가능성을 적대 검토 | 무엇을 성공으로 볼지, 가중치·임계·허용 오차를 확정 |
| **A6 형태 치환** | **개조** | 정본 주장에 stable ID를 주고 형식별 coverage matrix·누락 사유 검사 | 의미 손실·새 주장 삽입·청중 부적합을 비교 | 형식 때문에 생긴 정당한 축약·강조 변화 승인 |
| **A7 헤르메스** | **개조·절차 발명** | 버전 순서·hash·diff·사용자 발언 locator를 검증; 의도는 판정하지 않음 | `변경→피드백→의도 가설`과 반대 가설을 함께 생성 | 사용자가 가설을 확인·반박하고 최종 방안 선택 |
| **A8 다관점·적대 분석** | **유효** | 선택한 관점별 반론·위험·반증 자료 필드가 비지 않았는지만 검사 | 각 안의 최강 반론, 대안 프레임, 실패 전제 생성 | 감수할 위험과 가치 충돌을 결정 |
| **A9 점수화** | **개조** | 차원·척도·가중치·근거 locator·산식 완결성과 재계산만 검사 | 동일 rubric으로 AB/BA·반복 채점하되 경고 자료로만 사용 | rubric·앵커 사례·최종 점수와 동점 처리 소유 |

**근거**

- A1~A9의 목적 정의는 헌장의 아홉 축이다. [CLAUDE.md:24–34](C:/Users/madsc/_private/pccp/CLAUDE.md:24)
- A4는 순서와 함께 있던 근거가 승계되지 않아 서사가 깨진 실제 사건에서 필요성이 확인됐다. [postmortem:135–159](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:135)
- A5·A7은 저장소 내 정의 외에는 절차 선례가 없으므로, 최초 구현부터 “발견된 진실”이 아니라 **검증할 가설**로 취급해야 한다. [CLAUDE.md:19](C:/Users/madsc/_private/pccp/CLAUDE.md:19), [CLAUDE.md:30–32](C:/Users/madsc/_private/pccp/CLAUDE.md:30)
- 사람은 결과물의 질을 평가하는 최종 주체이며, LLM의 의미 판정은 일관되면서 틀릴 수 있다. [CLAUDE.md:20](C:/Users/madsc/_private/pccp/CLAUDE.md:20), [FINAL:94–100](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:94)

**추가 고찰**

A5와 A7의 첫 산출물은 훅이나 에이전트가 아니라 각각 `metric-card`와 `history-hypothesis` 문서여야 한다. 사용자가 실제 과제에서 유용성을 확인한 뒤에만 에이전트·루프·게이트로 승격하는 편이 헌장의 결과 중심 원칙에 맞다.

---

## 5. 회의론자 감사

**판정: 개조 — 방향은 타당하지만 현재 전체 설계를 한 번에 만들면 1인·Windows·문서 수십 건 환경에서 운영 부담이 품질 이득을 압도할 위험이 크다.**

**근거 — 실패 시나리오 3가지**

1. **준수 극장:** receipt·상태·규칙 통과가 성공 지표가 되고 실제 기획 품질은 그대로일 수 있다. 현재 MCCP도 receipt가 `soft`이고 핵심 gateguard 두 개가 비활성화돼 있다. [settings.json:10–24](C:/Users/madsc/_private/pccp/.claude/settings.json:10), [CLAUDE.md:49–55](C:/Users/madsc/_private/pccp/CLAUDE.md:49)
2. **한 덱에 대한 과적합:** C1~C7의 외부 일반화는 검증되지 않았고 두 번째 평가 표본도 미착수다. 덱의 사고 흔적을 제품 전체 ontology로 굳히면 다른 기획 유형에서 잡음이 된다. [codex-04:30–34](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-codex-04-ideas-and-skepticism.md:30), [crossaxis:170–175](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-buildkit-00-crossaxis.md:170)
3. **거짓 안전감:** Windows 실측에서 exit 2 훅은 실제 도구 실행을 허용했고, Stop의 후속 지시는 원래 사용자 금지까지 덮었다. 훅 실패·우회 경로가 남은 상태에서 “발행 게이트가 있다”고 믿는 것이 가장 위험하다. [R1:40–61](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-31-R1-codex-hook-blocking-measurement.md:40), [R1:99–136](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-31-R1-codex-hook-blocking-measurement.md:99)

**과설계 지점**

- baseline corpus·허용 오탐·허용 지연·승인자도 정하지 않은 상태에서 snapshot hash receipt, 규칙 생명주기, 승격 사다리, 두 런타임 adapter, H5 상태 머신까지 먼저 설계했다. [FINAL:167–205](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:167), [FINAL:247–259](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:247)
- 독립 CLI 자체는 장기적으로 타당하지만, 실제 PCCP 가치가 확인되기 전 두 런타임 adapter를 모두 만드는 것은 시기상조다. [FINAL:209–226](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:209)

**6개월 뒤 꺼져 있을 가능성이 큰 컴포넌트 — 가정**

- 모든 주장에 적용한 **전체형 `evidence_receipt`**
- 한 사람에게 반복 평가를 요구하는 **상시 LLM/MVVP 판정 루프**
- 모든 기획 작업을 이슈화하는 **범용 `label_only`·H5 상태 머신**
- 실제로 사용하지 않는 런타임의 **두 번째 adapter**

반대로 H1 최소 brief, H3 대리물, 작은 H2, 사건에서 나온 결정적 H4 몇 건은 작업 흐름과 직접 맞닿아 있어 생존 가능성이 높다. 규칙에는 종료 조건이 있어야 한다는 헌장도 같은 방향이다. [CLAUDE.md:62](C:/Users/madsc/_private/pccp/CLAUDE.md:62)

---

## 6. Claude 축의 사각지대

**판정: 개조 — 선행 조사는 방어 메커니즘을 깊게 팠지만, 사용자 피드백·품질 효과·제품 간 경계 계약을 놓쳤다.**

- **H3 소실:** 14장 전량 폐기를 제목 대리물 단계에서 막을 수 있었다는 가장 직접적인 근거가 있는데 FINAL v0에서는 H3가 통째로 빠졌다. [postmortem:280–292](C:/Users/madsc/_private/pccp/docs/2026-08-28-planning-rework-postmortem.md:280), [FINAL:230–240](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:230)
- **품질 효과 미측정:** 훅 차단·receipt 적재는 측정했지만 “PCCP가 더 좋은 기획을 만들었는가”를 판정할 human label·baseline corpus·두 번째 과제는 아직 없다. [FINAL:253–259](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-FINAL.md:253), [crossaxis:173–175](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-buildkit-00-crossaxis.md:173)
- **분리 경계의 계약 부재:** PCCP와 MCCP를 별도 제품으로 선언했지만, PCCP의 결정·근거·미해결 항목을 MCCP 구현 단계로 넘기는 안정된 인계 규격은 설계하지 않았다. [CLAUDE.md:5–18](C:/Users/madsc/_private/pccp/CLAUDE.md:5), [buildkit-06:141–160](C:/Users/madsc/_private/pccp/.claude/_meta/2026-08-28-planning-harness-buildkit-06-local-parts-inventory.md:141)