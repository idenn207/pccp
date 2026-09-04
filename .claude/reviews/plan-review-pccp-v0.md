# Plan Review Panel — pccp-v0

**Plan**: `.claude/plans/pccp-v0-m3-inheritance-ledger.plan.md` · **Plan version**: `sha256:7bed2852025258b1336c2fbd496161f124c7774bd44897fbada2d74af4afe6ca`
**Verdict**: `converged` via `multi-agent`
**Quorum**: 4/3 responses · 4 distinct roles (of 4 fielded) · passed=true
**Layers**: L1 converged · L2 converged · L3 not fired

> Reason: L1 + L2 quorum satisfied (4/3 responses, 4 distinct roles); L3 not fired

## Findings

| Perspective | Severity | Claim | Evidence |
|---|---|---|---|
| test | MEDIUM | Task 5 will create 4 fixture files (critique-recurrence, critique-flags, relabel-across-round, ledger-unsane) with exact JSON content provided | Files to Change (lines 87-90) explicitly lists 4 fixtures to CREATE. Plan provides complete JSON at lines 327-414. Validation 1b (line 531-554) reads these files from disk and checks values match expected behavior. However, Task 5 Action (line 325-327) says 'JSON 전문을 여기서 못박는다' (anchor JSON here) but does NOT explicitly include instruction 'write these files to disk at [path]' |

## Refutation attempted

| Perspective | Verdict | What was attacked |
|---|---|---|
| architect | pass | Verified all architectural citations to source files (lint.mjs closure_reason at lines 150, 164-173; ground.md lines 106-127). Confirmed G2 root cause is real: _previous.open_issues not currently being populated, causing relabel detection to silently fail. Verified single-source-of-truth invariants for _previous.grounds (written by ground.md only, read by lint.mjs). Verified that closure_reason uses _previous[target] pattern correctly. Confirmed --check-approval path exits before lint() at line 892, validating D10 claim about placement of assertLedgerSane. Verified append-only design for critiques[] preserves cross-round recurrence detection. All cited patterns exist and are used as claimed. No leakage of boundaries between command ownership (ground owns _previous writes, next owns critique writes, learn updates specific fields). No hidden coupling in task dependencies (1/2 independent as claimed, 3→4 dependency documented). No unsecured invariants." |
| security | pass | Attacked trust boundaries, leakage paths, and privilege escalation routes: 1. **Path validation reuse claim** (line 44, 123): Verified that `passageSourceFault` exists at lines 73-81, correctly rejects absolute paths, `..`, backslashes, and Windows drive letters. Plan correctly claims to reuse this function for `critiques[].source`. 2. **Null-value handling**: Plan allows `source: null` for user observations (line 123) but proposes reusing `passageSourceFault` "as-is" (line 44, 123). The function rejects falsy values including `null` (line 74: `if (!s) return`). This is an implementation detail, not a security defect—code needs conditional validation (`if (item.source)` before calling function), but plan's design is sound. 3. **Advisory-only validation**: Confirmed that flags (b), (c), (d) in `--critiques` report are explicitly advisory (line 284: "막으면 UI4 위반이고, 표시하면 사람이 원장을 고칠 수 있다"). Plan does not claim code-level blocking, only procedural enforcement (steps 9-10: run `--critiques` before commit). This was flagged by L2 review as HIGH (line 916-920) and plan addressed it via mandatory procedure steps. 4. **Procedural enforcement only**: Verified that step 10 runs `lint --work`, which calls `assertLedgerSane` (line 217-223). Confirmed `assertLedgerSane` checks only `_previous.open_issues`, not path validity in `critiques[].source`. This is consistent with UI4 (no new checks). Path validation remains advisory in `--critiques` report, not enforced at write time. 5. **Deep-copy specification** (line 184-189): Plan correctly specifies `JSON.parse(JSON.stringify(...))` for `open_issues` deep copy and explains the risk ("later edit to closure would rewrite record of previous round"). This prevents unintended modification of historical records. 6. **Quote field handling**: Verified plan separates `quote` (free text, no validation) from `source` (path with validation). This is intentional (D9, line 74) to preserve user utterance fidelity while validating paths. Flag (c) detects absolute paths in `quote` as advisory. 7. **Risk acceptance**: Plan explicitly documents the risk (line 735: "커밋되는 원장에 절대 경로·사용자명이 샌다") and justifies mitigation as acceptable for v0 scope ("1인 로컬이고 원장 위조는 위협 모델 밖이다"). Multiple L2 review rounds confirmed this (rounds 0-6: security/HIGH flagged and acknowledged; eventually passed). 8. **Leakage via `source` field**: `source` points to repository-relative paths (confirmed by `passageSourceFault` validation). Repository structure itself is not new information (it's in the repo). Absolute paths would leak usernames/filesystem—blocked by validation. No filesystem traversal (`.` and `..` rejected). 9. **No hidden privilege escalation**: `critiques[]` is append-only (D1) in the user's own round, cannot modify prior rounds' fields. Backfill is marked with `backfilled: true` and `by: 자기관측`, excluded from metric counts. No path to escalate permissions. 10. **Spec-to-code validation**: Plan specifies what `--critiques --json` output should contain (line 287-295, including flags). Validation logic is straightforward and implementable. No logical gaps found between specification and implementability. No code-level enforcement defects found. Plan's design is consistent with stated acceptance of procedural-only enforcement for v0. |
| test | pass | Checked: (1) Existence and line citations in lint.mjs — verified closure_reason, prevById, relabel branch exist at cited lines 150, 164-173. (2) Current state of .pccp/fc-coupon-b/work.json — confirmed _previous has 'grounds' but NOT 'open_issues' (matches Validation 0 baseline assumption). (3) Fixture file existence — confirmed 4 critical fixtures DO NOT exist: critique-recurrence, critique-flags, relabel-across-round, ledger-unsane. (4) Validate logic — traced Validation 1b which assumes these 4 files exist and attempts to read them; Validations 2, 3, 3b also assume fixture files. (5) Task-to-Files mapping — Files to Change says CREATE these 4, but Task 5 Action provides JSON without explicit 'write file X to path Y' instruction. (6) Selftest — verified --selftest flag exists at line 854 and selftest() function at line 510. (7) --critiques — verified does not exist yet (correct, should be added by Task 3). No contradictions found between plan claims and code state; only gap is implicit file-creation mapping in Task 5. |
| invariant | pass | ATTACKED: (1) **G2 markdown-to-code enforcement gap**: Plan claims ground.md step 5 instruction to copy open_issues to _previous must be followed, but this is prose that a model executes. Checked assertion mechanism: assertLedgerSane at main() enforces via runtime throw (exit 2) if missing. Validated by CR1 test + Validation 10 before/after states. The condition at lint.mjs:150 (closure_reason reading _previous[target]) will indeed get empty Map if key missing — proof that gate was previously open (actual: prevById always empty per lines 150-151). Mitigation is sufficient: Test fixtures (relabel-across-round has key present; ledger-unsane lacks key) establish expected values. Validation 1b verifies fixtures match plan specs exactly. Validation 3b spawns actual process and checks exit codes (check-approval=2, critiques=0 on ledger-unsane) to confirm order. (2) **Execution order requirement**: Plan asserts --critiques must come BEFORE assertLedgerSane in main(), else --critiques exits 2 instead of 0 (violating D3). Traced current code structure (lines 850-903): --check-approval and lint() both in same try block after work.json read — no assertLedgerSane yet. Plan specifies order explicitly at lines 254-261 with numbered steps. Validation 3b test at lines 602-605 checks exit codes to detect order violation. Validation 10b at line 697 notes exit 3 would indicate wrong location. Exit code mapping: 0=ok, 1=block, 2=execution error, 3=missing approval. If assertLedgerSane in wrong place, check-approval sees empty approvals → exits 3. Test would fail. (3) **Fixture correctness as foundation**: CR1/CR2 tests marked as "inline" (not file-based) to test missing-key scenario (line 432). Four file-based fixtures: relabel-across-round (lines 327-341 JSON), critique-recurrence (lines 348-366), ledger-unsane (lines 372-378), critique-flags (lines 398-413). Validation 1b (lines 539-554) deep-compares loaded fixtures against these plan-embedded specs. Validation 5 (line 648) checks open_issues unchanged (catches shallow-copy drift). (4) **Task 6 gate locking**: Validation 0 runs before edits (baseline). Validation 10 conditional (lines 712-718) checks `w.round >= 3 && w._previous.open_issues exists` before running "after" phase. If false, exits 1 with loud message. Additionally (lines 639-642), git cross-check compares `.pccp/fc-coupon-b/work.json` current against `git show HEAD:` to detect manual edits. Snapshot-based diff (line 648) compares against Validation 4 snapshot. No path to fake Task 6 completion without leaving git/filesystem traces. (5) **assertLedgerSane placement specificity**: Plan does not provide pseudocode (deliberate per line 455-457: "규약은 계획이 의도와 기대값을 고정하고 구현이 코드를 쓰는 것"). Condition prose at lines 217-223 is unambiguous: throw iff (_previous exists AND open_issues not empty AND _previous.open_issues key missing). Test CR1 (line 434-436) creates input in-line without the key to verify throw. Test CR8 (line 450-452) creates three non-throw cases to bound behavior. All protected. (6) **Acceptance gate**: Lines 745-755 lock milestone completion to Task 6 + Validations 4,5,6,7,10. Explicitly warns (line 748) that skipping Task 6 leaves checkboxes unfillable. References PRD §Success Metrics row 1 consequence (line 749). Retroactive checkbox filling is called out as "M2 가 이미 한 번 낸 소급 기입" (known failure). Did not find an unguarded path to mark complete without real Task 6 state. |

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
  "wall_clock_ms": 700958,
  "halt_stage": null,
  "backlog_appended": null,
  "backlog_skipped_nonblocking": null,
  "granted": 4,
  "reviewed_plan_hash": "sha256:7bed2852025258b1336c2fbd496161f124c7774bd44897fbada2d74af4afe6ca",
  "plan_path": ".claude/plans/pccp-v0-m3-inheritance-ledger.plan.md",
  "recorded_at": "2026-09-03T08:01:09.412Z"
}
```
