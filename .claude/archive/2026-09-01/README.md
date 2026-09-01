# 2026-09-01 폐기 처리

사용자 지시로 아래 넷을 archive 했다. **되살려 쓰지 않는다** — 참고 기록용이다.

| 파일 | 원래 위치 | 폐기 사유 |
|---|---|---|
| `pccp-v0-m1-service-ground.plan.md` | `.claude/plans/` | M1 착수 전 prototype 계획. 그 뒤 `.claude/_meta/2026-09-01-pccp-external-parts-deep-survey.md` 의 D1 이 M1 Outcome 자체를 바꿨다(사실 0건 허용 + 라벨 승격 금지). 계획이 전제한 outcome 이 더는 유효하지 않다 |
| `codex-findings-backlog.md` | `.claude/plans/` | 위 계획에 걸린 미해결 지적 2건. 계획과 함께 폐기 |
| `findings-pccp-v0.jsonl` | `.claude/state/findings/` | 위 계획을 `cited_path` 로 가진 게이트 finding 13건. 대상이 사라져 open finding 승격이 무의미 |
| `receipt-mccp-plan-codex-pccp-v0.json` | `.claude/receipts/mccp-plan-codex/` | 위 계획의 `plan_hash` 에 결속된 영수증. `codex_verdict: divergent` 로 escalation 이 열려 있었다 |

`.claude/state/STATE.md` 의 `escalate_pending` 도 같이 내렸다 — 대상 결정(`pccp-v0`)의 영수증이 archive 로 갔기 때문이다.

**PRD 는 폐기 대상이 아니다.** `.claude/prds/pccp-v0.prd.md` 는 D1~D9 개정본이 유효하다.
