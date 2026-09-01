# Codex / L2 지적 원장 (append-only)

게이트가 차단하지 않기로 한 지적을 여기 적재한다. **행을 지우거나 고치지 않는다** —
과거 행에는 흡수 주석이 붙어 있을 수 있다. 적재 주체는 `/mccp:plan` 5.2g2 와 5.4 이고,
`derive/sources/backlog.js` 가 이 표를 읽어 대시보드에 이월 지적으로 띄운다.

표 앵커는 아래 헤더 행 **한 줄**이다. 그 줄이 없으면 어떤 소비자도 이 파일을 읽지 못한다.

| Date | Severity | Source plan | Finding |
|---|---|---|---|
| 2026-09-01 | HIGH | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | L2 test: Validation 1 confirms 23 test cases exist (6 existing + 5 new from Task 2 + 12 from Task 3) by checking count and identifiers [T2a]-[T2e], [GP1]-[GP12]. · 원문 .claude/reviews/plan-review-pccp-v0-m1-ground-fc-coupon-ab.md · id=ea58a675 |
| 2026-09-01 | HIGH | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | L2 test: Task 2(b) implements override protection by checking `rule.born_from.blocking_axis` and ignoring rule_overrides for such rules. Plan says field position 'born_from 안 이다. 최상위 rule.blocking_ax… · 원문 .claude/reviews/plan-review-pccp-v0-m1-ground-fc-coupon-ab.md · id=942c5c2f |
| 2026-09-01 | FAIL | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | L2 test: reviewer returned verdict=fail · 원문 .claude/reviews/plan-review-pccp-v0-m1-ground-fc-coupon-ab.md · id=a298d405 |
| 2026-09-01 | FAIL | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | L2 invariant: reviewer returned verdict=fail · 원문 .claude/reviews/plan-review-pccp-v0-m1-ground-fc-coupon-ab.md · id=3f6ca4f6 |
| 2026-09-01 | HIGH | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | santa R0 B(gpt-5.4): Task 12 의 채점 카드·PRD 기준선 지표는 Validation 10 이 **존재만** 본다 — 빈 score.md 와 미변경 PRD 지표행으로도 통과. 비차단 판정(failure_scenario 가 gate 기준 미달) · id=santa-r0-b3 |
| 2026-09-01 | MEDIUM | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | santa R0 B(gpt-5.4): Task 7 의 템플릿 3종·measurement-contract 6칸을 어느 Validation 도 읽지 않는다 · id=santa-r0-b6 |
| 2026-09-01 | MEDIUM | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | santa R0 B(gpt-5.4): 계획이 PRD §Risks 의 "다음 단계 입력이 비어서 막힌다" 기제를 반려했는데 PRD 정정을 어느 Task 도 하지 않는다 — 구현 후 PRD 와 명령이 서로 다른 차단 기제를 말한다 · id=santa-r0-b7 |
| 2026-09-01 | MEDIUM | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | santa R0 B(gpt-5.4): selftest 개수 산술이 "기존 6" 기준인데 현재 selftest() 의 A() 호출은 9건 — 총 23 을 맞추려다 기존 단정 3건을 지울 압력 · id=santa-r0-b8 |
| 2026-09-01 | MEDIUM | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | santa R1 B(gpt-5.4): Acceptance 의 '증거를 교체한 승격은 통과한다' 와 충돌쌍 처리에 falsifiable check 가 없다 — Validation 1 은 케이스 식별자 출력만 증명하고, Validation 2 의 혼합 fixture 는 다른 나쁜 케이스 때문에 exit 1 이라 [GP2]/[GP7] 의 실제 동작을 가리지 못한다 · id=santa-r1-b6 |
