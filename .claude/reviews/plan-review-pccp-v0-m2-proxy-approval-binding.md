# Plan Review Panel — pccp-v0-m2-proxy-approval-binding

**Plan**: `.claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md` · **Plan version**: `sha256:fdfd0ed7a534a9477e9fa28746bd262dc1746e0f8be700b87f694accb9559615`
**Verdict**: `converged` via `multi-agent`
**Quorum**: 4/3 responses · 4 distinct roles (of 4 fielded) · passed=true
**Layers**: L1 converged · L2 converged · L3 not fired

> Reason: L1 + L2 quorum satisfied (4/3 responses, 4 distinct roles); L3 not fired

## Findings

| Perspective | Severity | Claim | Evidence |
|---|---|---|---|
| test | LOW | All approval verdict states (missing, unbound, stale, ok) are tested through fixtures and real workflows | Fixtures test bound/stale/unbound (Validation 3, lines 714-720). Code path for 'missing' verdict exists (Task 3, line 303: `if (!here) return { ok: false, verdict: 'missing' }`) but no fixture or test creates a scenario where approval entry is completely absent from approvals array. Normal workflow always populates approvals via /pccp:next gate, so missing approval scenario only occurs via unsupported manual editing. |
| invariant | LOW | Validation 1 runs M1 tests dynamically from disk rather than static recorded baseline; M1 plan file edits on disk could change behavior without being detected by hash mismatch | .claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md:519-550 extracts and runs bash block from M1 plan file directly; PRD pins M1 plan to content hash but Validation 1 does not verify that hash matches disk. If M1 plan is edited but tests still pass, change is undetected. |
| invariant | LOW | Approval state transition from M1 to M2: old approvals without artifact_hash change from passing (under old gate) to unbound/failing (under new gate); gate does not prevent this transient failure window before Task 8 completes | .claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md:94-101 (D4) and line 166-169 document this: 'unbound으로 남지만 라운드가 다르므로 현재 판정에 안 걸린다'. Validation 0 requires artifact_hash on current round (line 500-502), which blocks M2 until Task 8 adds hashes. |
| invariant | LOW | Documented gap: next.md command invocation is documentation only, not enforced; user can bypass --check-approval without gate detecting it until next approval attempt | .claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md §Threat Model line 40-41: '명령 본문은 실행 파일이 아니다. approval-refusal.txt 가 이미 같은 층위를 적었다'. Acknowledged as v0 limitation pending hook implementation. |

## Refutation attempted

| Perspective | Verdict | What was attacked |
|---|---|---|
| architect | pass | Verified core structural claims: 1. **Citation accuracy**: Checked that D3's reference to `.pccp/fc-coupon-b/score.md §관측한 구멍 2` correctly cites the round-discrimination gap in approvals (score.md lines 56-59). ✓ 2. **D5 canonical pattern**: Verified that `plugins/pccp/commands/ground.md:25-29` establishes work.json as canonical and ground.md as derived, exactly as D5 claims. ✓ 3. **Pattern to mirror**: Confirmed that `--hash-plan` mode exists at lint.mjs:290-295 (hashPlanText function) and lint.mjs:575-583 (main() branching with try/catch), matching the cited precedent for "tool mode" pattern. ✓ 4. **Fixture state**: Verified that `.pccp/fc-coupon-b/work.json` currently has NO `round` or `artifact_hash` fields in approvals array (lines 242-271), confirming D4's claim that existing approvals are unbound. ✓ 5. **STAGE_ORDER consistency**: Confirmed Task 1's proposed STAGE_FIELDS definition (lines 202-209) matches D2's table exactly: each stage covers its own output plus predecessors' outputs, excluding later stages. ✓ 6. **Input validation boundary**: Examined checkApprovals function (Task 3). Found that work.stage is normalized via v() but never validated against STAGE_FIELDS keys. If work.stage is invalid/missing, the function returns verdict='missing' rather than throwing. This treats "malformed stage" and "no approval at this stage" identically, but the plan acknowledges this is a "tool mode" that operates independently from lint() validation. Mitigated by: (a) main() error handling wraps checkApprovals in try/catch (lines 594-604 pattern cited at Task 4), (b) Validation 2b tests unknown stages by passing unknown stage to stageArtifactHash (line 649), which DOES throw. ✓ 7. **Fixture specification**: Task 5 specifies what approval-bound/stale/unbound fixtures must contain (stage, round, depends_on with 2+ items, grounds, open_issues) but does not provide the complete JSON structure. However, Validation 2b(e) (lines 616, 697) explicitly fails if fixtures lack required elements, forcing correct implementation. ✓ 8. **Approval binding invariant (D2)**: Traced that stageProjection filters sections by stage-specific field list (Task 1 lines 223-224), then JSON.stringify preserves structure-based boundaries via array serialization (distinguishing ["ab","c"] from ["a","bc"]). Differential tests in Validation 2b(a–c,e,g) verify that: body changes don't affect 1-제목 hash; order changes ARE detected; grounds changes affect all 6 stages. ✓ 9. **Rules/approvals separation**: D1 justifies separating approval binding from rules.json: (a) Judgment rule 3 forbids adding checks for uncovered axes, (b) promotion rules would conflict, (c) rule_overrides would bypass it. Plan explicitly acknowledges these conflicts and mitigates by running checkApprovals as independent tool mode. No ambiguity about when each system applies. ✓ 10. **Validation completeness**: The 14-step validation block (0–12) covers prerequisites, M1 carryover, differential testing, fixture behavior, cascade semantics, document wording, actual task completion, and PRD ledger updates. No gaps detected — cascading approval check (Validation 5, lines 748–750) specifically tests that stale earlier-stage approval blocks reapproval of later stage. ✓ 11. **Circular fixture sampling**: Plan acknowledges (§위협 모델, line 44-45) that fixtures encode implementation output as ground truth. Mitigations: (a) Validation 2b(a–c,e) performs differential testing by varying inputs and confirming hash changes, (b) Validation 5 creates test case where prior stage is deliberately broken and confirms later stage fails, breaking circularity. ✓ 12. **D3 to D5 dependency chain**: Verified that D3's claim about round discrimination flows into Task 7's implementation (ground.md must increment round), and that D5's canonical pattern (work.json only) is consistent with Task 6's requirement that artifact_hash comes from command output (lines 376-380). ✓ |
| security | pass | Traced attack surface through: (1) evidence_ref.source field inclusion in hash — mitigated by existing M1 validation that rejects absolute paths and traversal patterns (passageSourceFault in lint.mjs:50-58); (2) Round field type confusion — blocked by asRound() strict integer enforcement (Task 3); (3) Field omission in hash projection — each stage explicitly checks required fields, with Validation 2b testing all six grounds fields individually and open_issues handling; (4) Approval bypass through selective stage re-approval — blocked by verdict logic that checks all rounds' approvals (Task 3, bad.length condition); (5) Hash collision through field omission — Task 1 code explicitly includes evidence_ref.kind, source, text; (6) Stale approval resurrection — mitigated by {stage, round} keying preventing old rounds from affecting current verdict; (7) Manual tampering of artifact_hash or work.json fields — explicitly out of scope per documented threat model (v0 is 1-person local with git history); (8) --check-approval bypassing validation — examined whether work.json could reach hash computation unvalidated; found M1's passageSourceFault/querySourceFault validation is upstream and workflow assumes linted work; no unmitigated path found. No HIGH/CRITICAL findings identified. |
| test | pass | Attacked the plan by: (1) Reading all 817 lines of plan and PRD to understand scope and claims. (2) Tracing 14 validation steps to verify each claim has a test. (3) Examining fixtures (approval-bound, approval-stale, approval-unbound) to identify tested states. (4) Checking Validation 2b(e) differential testing—verified it mutates inputs and observes changed hashes to break circularity. (5) Verifying M1 extraction safeguards in Validation 1 against stale assertions. (6) Confirming all six approval verdict code paths from Task 3 lines 302-307. (7) Tracing round filtering (Validation 2b(d)) and type enforcement (Validation 2b(f)). (8) Confirming cascade enforcement in Task 3 code and Validation 5. (9) Checking path validity of all files referenced. (10) Verifying task sequencing has no circular dependencies. Result: Found one LOW-severity test coverage gap for an unsupported edge case; all HIGH and CRITICAL claims are tested; all review feedback from R1-R6 was addressed and verified in plan text." |
| invariant | pass | Attacked fail-open paths: checked `round` type coercion (line 268-276 correctly throws on invalid type despite defaults missing to 1); checked artifact_hash coverage in stageProjection (Validation 2b(a-e) verify order and field presence per stage); checked approval state bypass (stale/unbound verdicts properly fail, line 304-306 prioritizes unbound before ok, line 315-317 requires all same-round stages valid). Traced Validation 0 dependency enforcement (line 500-502 lists bare stages causing Validation 0 to raise diagnostic). Found no fail-open vulnerabilities; all documented gaps are outside v0 scope (git assumes tampering prevention,훅 deferred, 1-person local)." |

## Measurement

<!-- Written by plan-review/cli.js record on EVERY exit path, pass or halt.
     Machine-readable; do not hand-edit. A null field means the axis was
     not observed, never that it was zero. -->

```json
{
  "verdict": "converged",
  "source": "multi-agent",
  "layers": {
    "l1": "converged",
    "l2": "converged",
    "l3": "not fired"
  },
  "quorum": {
    "responded": 4,
    "required": 3,
    "roles": 4,
    "of": 4,
    "passed": true
  },
  "wall_clock_ms": 879967,
  "halt_stage": null,
  "backlog_appended": null,
  "backlog_skipped_nonblocking": null,
  "granted": 4,
  "reviewed_plan_hash": "sha256:fdfd0ed7a534a9477e9fa28746bd262dc1746e0f8be700b87f694accb9559615",
  "plan_path": ".claude/plans/pccp-v0-m2-proxy-approval-binding.plan.md",
  "recorded_at": "2026-09-02T04:50:15.663Z"
}
```
