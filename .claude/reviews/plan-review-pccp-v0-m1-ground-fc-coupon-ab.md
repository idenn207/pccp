# Plan Review Panel — pccp-v0-m1-ground-fc-coupon-ab

**Plan**: `.claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md` · **Plan version**: `sha256:7709997b1e0fcf165ba41c788a2a058fc8906d4dec8fe4299ff1da36d108ec47`
**Verdict**: `divergent` via `multi-agent`
**Quorum**: 4/3 responses · 4 distinct roles (of 4 fielded) · passed=false
**Layers**: L1 converged · L2 divergent · L3 not fired

> Reason: L2 quorum not satisfied: 4 blocking finding(s): test/HIGH, test/HIGH, test/FAIL, invariant/FAIL — MCCP_REVIEW_SINGLE_PASS=deferred_to_prd_completion 로 진행한다. verdict는 divergent 그대로 봉인된다.

## Findings

| Perspective | Severity | Claim | Evidence |
|---|---|---|---|
| test | MEDIUM | Task 2(a) removes `&& !r.error` from line 152 of lint.mjs to fix fail-open condition. Validation 0 checks this with a regex grep. | Plan line 555 checks: `if(/&&\\s*!r\\.error/.test(src)) miss.push("Task 2a: blocked 집계에 && !r.error 가 아직 있다");` But this grep pattern would match false positives in comments or strings elsewhere in the file. More critically, the regex does NOT verify this is from line 152 or within the specific `results.filter()` call. An implementer could add a different filter elsewhere and Validation 0 would pass, but Task 2(a) would not be correctly executed. |
| test | MEDIUM | Task 3 adds `0-근거` to STAGE_ORDER as the first element: `['0-근거','1-제목',...]`. Validation 0 checks this. | Plan line 550 checks: `if(!/["\\x27]0-근거["\\x27]/.test(src)) miss.push("Task 3: STAGE_ORDER 에 0-근거 가 없다");` This grep only verifies the string exists, NOT its position in the array. If someone incorrectly adds it as the last element (`['1-제목', ..., '0-근거']`), Validation 0 passes. However, this would then fail Validation 2+ when trying to run `--stage 0-근거`. So while Validation 0 is lenient, downstream tests catch it. Still, this represents a gap in static validation. |
| test | HIGH | Validation 1 confirms 23 test cases exist (6 existing + 5 new from Task 2 + 12 from Task 3) by checking count and identifiers [T2a]-[T2e], [GP1]-[GP12]. | Plan lines 570-579 execute selftest and check for identifier strings. However, the validation only checks that these identifiers APPEAR in output, not that they test what they claim. Plan acknowledges this at line 581-584: 'this 확인이 증명하는 것은 **수와 식별자 목록**까지다... [GP7] 이 정말 충돌쌍을 보는지까지는 기계가 판정할 수 없다'. This means critical test cases like [GP8] (absolute path validation), [GP10] (path injection in query), and [GP11] (unknown kind validation) are verified to EXIST but never verified to TEST WHAT THEY CLAIM. They are only re-tested in Validation 1 (selftest), never re-tested in the operational path (Validations 2-12 test label_promotion behavior, but not these specific cases). |
| test | MEDIUM | Validation 2 tests that `ground-promotion` fixture blocks with `--stage 0-근거` by checking `expect_exit 1`. | Plan lines 587-588. This test only validates exit code (1), not the specific violation or reason. If multiple checks existed at stage 0-근거 and any of them blocked, the test would pass. More critically, the test does not validate that the fixture is correctly constructed per Task 4's spec. If Task 4 creates the fixture with wrong structure (e.g., all three items having identical evidence preventing any real promotion test), Validation 0 only checks file existence. Validation 2 would then pass due to hitting exit 1, but for wrong reasons. The plan acknowledges test fixtures come from English descriptions (lines 327-333) without JSON schema, creating ambiguity in correct construction. |
| test | HIGH | Task 2(b) implements override protection by checking `rule.born_from.blocking_axis` and ignoring rule_overrides for such rules. Plan says field position 'born_from 안 이다. 최상위 rule.blocking_axis 가 아니다' (line 239). | Plan lines 674-678 in Validation 9b inject a top-level `rule.blocking_axis` and expect exit 2, testing that top-level placement triggers assertRulesSane guard. But there is NO validation that the CORRECT implementation (nested under born_from) is actually created in Task 5. Validation 9d tests operational override bypass, but doesn't verify the field is at the correct nested location. If someone implements the override check but looks for `rule.blocking_axis` (wrong location) instead of `rule.born_from.blocking_axis` (correct location), then Validation 9b would fail (correctly catching top-level), but the actual CORRECT implementation is never validated to be in place. |
| test | MEDIUM | Validations 10-12 depend on Tasks 10-12 (actual fc-coupon work) being successfully completed. The Validation block enforces ordering with `set -e` so tests run sequentially. | Plan line 195-196 says '5·10 은 Task 12 완료 후에야 통과한다'. But Validation block is a single bash script (lines 522-770) with `set -e` at line 525, meaning if Validation 5 or 10 fails, the block stops. However, there is no mechanism WITHIN the Validation block to enforce that Tasks 10-12 were actually executed with complete success. If Task 10 or 11 fail partway (e.g., creates .pccp/fc-coupon-a but not .pccp/fc-coupon-b), Validation 10 will fail, but it will be unclear which task failed. The plan relies on external enforcement (tasks execute in order, each task's own Validate passes first). This is acceptable for a plan document, but it means Validation block assumes perfect upstream execution—it cannot detect partial failures. |
| invariant | MEDIUM | The plan requires `.pccp/<name>/ground.md` to be generated by `/pccp:ground` command as a derived artifact (Task 6, line 385: 'same-execution derivation'), but the final Validation block (lines 717-744) does not verify this file exists for fc-coupon tasks | (1) Requirement at line 385: 생성 주체와 시점: `/pccp:ground` 가 `grounds[]` 를 쓴 **직후 같은 실행에서** 파생한다. (2) Task 6 Validate line 397-398 explicitly checks: 명령을 1회 돌린 뒤 `ground.md` 의 행 수가 `grounds.length` 와 같다. (3) Validation 10 loop lines 717-725 checks: .pccp/fc-coupon-a/work.json .pccp/fc-coupon-b/work.json .pccp/fc-coupon-a/score.md .pccp/fc-coupon-b/score.md plugins/pccp/commands/ground.md [command file] — but NOT .pccp/fc-coupon-{a,b}/ground.md [output files]. (4) Line 381 confirms ground.md is load-bearing for human review: 사람이 읽는 파생본 |

## Refutation attempted

| Perspective | Verdict | What was attacked |
|---|---|---|
| architect | pass | Citation accuracy of code patterns (lint.mjs:72-103, :78, :152); abstraction boundary between canonical source work.json.grounds and derived ground.md; critical operation sequencing for _previous.grounds transfer; evidence normalization spec collision prevention; synchronized value drift across enumeration/validation/acceptance; edge case handling for missing grounds key; boundary specifications for evidence_ref.source format validation across passage/query kinds. |
| security | pass | Attacked: (1) evidence source validation — tested absolute paths, `..` traversal, query-kind bypass; (2) evidence identity collisions via length-prefix serialization; (3) blocking_axis override bypass via field placement and override logic; (4) leakage of absolute paths/machine names in durable artifacts; (5) condition_a_status trust boundary and single-point-of-judgment; (6) `_previous.grounds` tampering via escalation logic; (7) path normalization order and string collision via `docs/./x.md` vs `docs/x.md`; (8) null/undefined coercion in norm() without TypeError. Found no code path where untrusted input bypasses validation before checkpoint. Blocking axis protection is three-layered (runtime logic + precondition checks + Validation 9b operational test). Snapshot integrity check (Validation 11) catches modifications to `_previous.grounds`. Repository-relative paths enforced. No absolute paths or machine names leak into rules.json or PRD. Escalation checks require both source AND label change to bypass. |
| test | fail | Examined four primary layers: (1) Static code validation (Validation 0) - checked whether grepping strategies correctly validate code presence and placement (found: position of '0-근거' in array not validated, Task 2a fix location not verified to line 152 specifically). (2) Unit test layer (Validation 1) - checked whether selftest case identifiers validate test content vs just existence (found: cases [GP8], [GP10], [GP11] for path validation exist but never re-tested in operational path, only presence validated). (3) Integration test layer (Validations 2-4) - checked fixture-based tests and whether fixture structure is validated (found: Validation 2 checks exit code only, not specific violations; fixture construction from English descriptions without JSON schema creates ambiguity). (4) Operational path layer (Validations 5-12) - checked whether critical claims are tested end-to-end (found: Task 2(b)'s born_from.blocking_axis placement is tested indirectly for top-level wrongness but not directly for correct nested placement). Verified all file paths referenced in Validation block against actual filesystem. Confirmed existing fixtures and lint.mjs current state. Examined regex patterns and shell assertion helpers for precision. Traced dependency chain for Tasks 10-12 and found Validation block assumes successful upstream completion. |
| invariant | fail | Traced Validation block (lines 522-772) line-by-line: (1) Validation 0 diagnostic checks for stage/check/rule presence; (2) Validation 1 counts selftest cases; (3) Validations 2-4 test fixtures on new 0-근거 stage; (4) Validation 5 runs complete fc-coupon-b path; (5) Validation 6 logs git history; (6) Validation 7 anchors plan hash to PRD; (7) Validation 8 verifies stage drift doesn't affect rule emissions; (8) Validations 9/9b/9c/9d verify blocking_axis protection and override enforcement in both selftest and operating paths; (10) **Validation 10 checks file existence and condition_a_status** — verified the exact file list at lines 717-725 and confirmed .pccp/fc-coupon-{a,b}/ground.md is not in that list. Cross-checked against documented requirements at line 385 (mandatory derivation) and line 397-398 (Task 6 Validate checks for it). Examined existing lint.mjs to confirm command structure; confirmed start.md and next.md create sections but not grounds. Found no comment explaining intentional omission (cf. line 731-732 which explicitly acknowledges and justifies skipping grounds_ref content checks). Checked Task 6 to Task 12 to trace ground.md usage: no downstream task uses or re-verifies the file, making Validation 10 the sole final gate opportunity. Conclusion: gate can pass if ground.md generation silently fails." |

## Measurement

<!-- Written by plan-review/cli.js record on EVERY exit path, pass or halt.
     Machine-readable; do not hand-edit. A null field means the axis was
     not observed, never that it was zero. -->

```json
{
  "verdict": "divergent",
  "source": "multi-agent",
  "layers": {
    "l1": "converged",
    "l2": "divergent",
    "l3": "not fired"
  },
  "quorum": {
    "responded": 4,
    "required": 3,
    "roles": 4,
    "of": 4,
    "passed": false
  },
  "wall_clock_ms": 493906,
  "halt_stage": null,
  "backlog_appended": 4,
  "backlog_skipped_nonblocking": 5,
  "granted": 4,
  "reviewed_plan_hash": "sha256:7709997b1e0fcf165ba41c788a2a058fc8906d4dec8fe4299ff1da36d108ec47",
  "plan_path": ".claude/plans/pccp-v0-m1-ground-fc-coupon-ab.plan.md",
  "recorded_at": "2026-09-01T08:45:07.163Z"
}
```
