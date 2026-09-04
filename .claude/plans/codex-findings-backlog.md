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
| 2026-09-02 | HIGH | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | Codex implement R1 F3: 미지 검사 종류가 warn 수준이면 여전히 exit 0 으로 조용히 지나간다 — Validation 9c 가 exit 1 을 못박아 이 계획에서는 닫을 수 없다. 별도 라운드에서 fatal-errors 필드 + exit 2 로 분리 검토 · id=codex-impl-r1-f3 |
| 2026-09-02 | HIGH | .pccp/fc-coupon-b/score.md | M1 실측 발견: 증거 종류를 passage->query 로 바꾸면 norm() 이 달라져 승격이 통과한다. 밑에 깔린 사실이 같은 문서의 같은 수치여도 규칙은 못 가른다 — 규칙이 막는 것은 '문자열이 같은 증거' 이지 '같은 출처의 다른 표현' 이 아니다 · id=m1-obs-1 |
| 2026-09-02 | MEDIUM | plugins/pccp/commands/next.md | M1 실측 발견: approvals 가 라운드를 구분하지 않는다. 라운드 1의 0-근거 승인이 남아 있으면 라운드 2의 같은 단계가 approvals.some(a=>a.stage===work.stage) 를 자동 통과한다 · id=m1-obs-2 |
| 2026-09-02 | MEDIUM | .pccp/fc-coupon-b/work.json | M1 실측 발견: sections[].grounds_ref 의 대응이 옳은지는 아무도 안 본다. 배열 여부와 끊어진 참조까지가 판정이고 의미 대응은 규칙으로 만들지 않았다 · id=m1-obs-3 |
| 2026-09-02 | MEDIUM | .claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md | M1 실측 발견: Validation 9 의 2번 케이스({id:'Y'} 에 stage 없음)가 최상위 blocking_axis 조건(3)에 닿기 전에 조건(1) stage 검사에서 던진다. 가드는 발화하지만 그 통과가 조건(3)의 증명은 아니다 — 조건(3)은 9b 두번째 주입이 증명한다 · id=m1-obs-4 |
2026-09-03 | MEDIUM | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 test/MEDIUM (round 7, non-blocking): Task 5 pins the 4 fixtures' full JSON but never says "write file X to path Y" — Files to Change carries the CREATE mapping instead. Absorb at implement time, not by editing the frozen reviewed plan.
| 2026-09-04 | CRITICAL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 security: assertLedgerSane must be called in main() before --check-approval to prevent corrupted ledgers from passing approval. If placed in lint() instead, --check-approval exits early before the… · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=77b21a03 |
| 2026-09-04 | FAIL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 security: reviewer returned verdict=fail · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=df9b127c |
| 2026-09-04 | CRITICAL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 test: Validation 10 tests that assertLedgerSane catches the broken state in fc-coupon-b before the fix and passes after `/pccp:ground` runs · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=399e1636 |
| 2026-09-04 | HIGH | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 test: The plan's Validation section can be executed end-to-end to confirm the design works · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=7c5df540 |
| 2026-09-04 | FAIL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 test: reviewer returned verdict=fail · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=bb3741dd |
| 2026-09-04 | CRITICAL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 invariant: assertLedgerSane function does not exist in the codebase · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=646bab68 |
| 2026-09-04 | CRITICAL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 invariant: The --critiques flag is not implemented · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=6b4cb1ad |
| 2026-09-04 | CRITICAL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 invariant: The plan claims to have solved invariant/CRITICAL vulnerabilities (3 instances) from L2 review round 1, but the proposed solution code does not exist · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=929e69a9 |
| 2026-09-04 | HIGH | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 invariant: The ordering of assertLedgerSane in main() is critical for the gate but is described only in prose without actual implementation · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=89faa076 |
| 2026-09-04 | HIGH | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 invariant: The plan's mitigation for fail-open risk (D10: assertLedgerSane as mandatory check) depends on a piece of code not yet implemented · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=e4a701f4 |
| 2026-09-04 | FAIL | .claude/plans/pccp-v0-m3-inheritance-ledger.plan.md | L2 invariant: reviewer returned verdict=fail · 원문 .claude/reviews/plan-review-pccp-v0-m3-inheritance-ledger.md · id=66ded609 |
