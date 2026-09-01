# 메타 조사 (`_meta`)

PRD 를 쓰기 전 단계의 조사 산출물을 둔다. 각 문서는 `## Premises` 에 **무엇을 근거로 어느 시점 코드를 보고 판정했는가**를 적고, 아래 색인에 등재된다.

- 조사는 게이트가 아니다 — receipt 를 발행하지 않고 다음 단계를 막지도 열지도 않는다.
- 형식 검증: `node <mccp>/scripts/lib/meta-research.js lint --all --json`

## 색인

| 문서 | 날짜 | 상태 | 한 줄 |
|---|---|---|---|
| [**2026-08-31-pccp-v0-prd-brief.md**](2026-08-31-pccp-v0-prd-brief.md) | 2026-08-31 | active | **v0 PRD 착수 브리프 — `/mccp:plan-prd` 에 넣는다. 여기부터 읽는다** |
| [2026-08-31-pccp-verdict-generation-first.md](2026-08-31-pccp-verdict-generation-first.md) | 2026-08-31 | active | PCCP 판정 — 게이트 우선 반려, 생성 우선으로 전환 |
| [2026-08-31-pccp-codex-review.md](2026-08-31-pccp-codex-review.md) | 2026-08-31 | active | Codex 독립 검토 — 분리 판정, FINAL 재판정, A1~A9 실현 방안 |
| [2026-08-31-pccp-harness-design.md](2026-08-31-pccp-harness-design.md) | 2026-08-31 | superseded | 게이트 우선 설계 후보 (24/70 반려). 판정의 증거물로 보존 |
| [2026-08-28-planning-harness-research-agenda.md](2026-08-28-planning-harness-research-agenda.md) | 2026-08-28 | active | 기획용 하네스 — 무엇을 더 조사해야 하는가 (조사 의제 확정) |
| [2026-08-31-R1-codex-hook-blocking-measurement.md](2026-08-31-R1-codex-hook-blocking-measurement.md) | 2026-08-31 | active | R1 실측 — Codex 훅은 차단한다. 단 exit 2 는 fail-open |
| [2026-08-28-planning-harness-FINAL.md](2026-08-28-planning-harness-FINAL.md) | 2026-08-28 | 부분 유효 | 선행 조사 정리. **사실 판정 P1~P9 는 유효, 착수 순서는 폐기** (판정 문서 §5 참조) |
| [2026-08-28-planning-harness-buildkit-00-crossaxis.md](2026-08-28-planning-harness-buildkit-00-crossaxis.md) | 2026-08-28 | active | 두 축(Claude fable5 / Codex gpt-5.6-sol) 교차 대조와 색인 — **먼저 읽는다** |
| […buildkit-01-runtime-and-hooks.md](2026-08-28-planning-harness-buildkit-01-runtime-and-hooks.md) | 2026-08-28 | active | 두 런타임 훅 사양과 배치 가능성 |
| […buildkit-02-rule-schema-and-lint-ops.md](2026-08-28-planning-harness-buildkit-02-rule-schema-and-lint-ops.md) | 2026-08-28 | active | 판정 가능한 규칙 스키마와 규칙 폭발 운영 |
| […buildkit-03-korean-checks.md](2026-08-28-planning-harness-buildkit-03-korean-checks.md) | 2026-08-28 | active | 한국어 기획 문서에 대한 결정적 검사 |
| […buildkit-04-llm-judge-and-persistence.md](2026-08-28-planning-harness-buildkit-04-llm-judge-and-persistence.md) | 2026-08-28 | active | LLM 판정의 한계와 제약의 지속 |
| […buildkit-05-field-practice.md](2026-08-28-planning-harness-buildkit-05-field-practice.md) | 2026-08-28 | active | 현장 기록과 게이트가 꿐지는 이유 |
| […buildkit-06-local-parts-inventory.md](2026-08-28-planning-harness-buildkit-06-local-parts-inventory.md) | 2026-08-28 | active | mccp 재사용 부품 인벤토리 |
| […buildkit-07-gaps-and-unverified.md](2026-08-28-planning-harness-buildkit-07-gaps-and-unverified.md) | 2026-08-28 | active | 폐기·미도달·공백 전량 |
| […codex-01-runtime-and-measurement.md](2026-08-28-planning-harness-codex-01-runtime-and-measurement.md) | 2026-08-28 | active | Codex 훅 계약·Windows 상충·R1 실패 기록 |
| […codex-02-rules-and-korean.md](2026-08-28-planning-harness-codex-02-rules-and-korean.md) | 2026-08-28 | active | 규칙 스키마 판정·수명·한국어 |
| […codex-03-literature-and-practice.md](2026-08-28-planning-harness-codex-03-literature-and-practice.md) | 2026-08-28 | active | 논문 직독·현장 기록·기획 선례 |
| […codex-04-ideas-and-skepticism.md](2026-08-28-planning-harness-codex-04-ideas-and-skepticism.md) | 2026-08-28 | active | 회의론자 감사·설계 아이디어·상충 유지 |
| [2026-09-01-pccp-external-parts-deep-survey.md](2026-09-01-pccp-external-parts-deep-survey.md) | 2026-09-01 | active | 기획 하네스용 외부 부품 심층 조사 — 검증·구조 재설계·PRD 개정안 |
