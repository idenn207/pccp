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
