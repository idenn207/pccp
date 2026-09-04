# Ground ledger — `<work name>`, round `<N>`

> This is a document format, not a check.

Derived from `.pccp/<name>/work.json` → `grounds[]` by `/pccp:ground`, in the same run that writes it.
`work.json` is canonical. Editing this file changes nothing the checker reads.

## Grounds

| id | claim | label | evidence_ref.kind | evidence_ref.source | evidence_ref.text (verbatim) | change vs previous round |
|---|---|---|---|---|---|---|
| g1 | | | passage / query | | | `가정` → `문서화된 규칙`, evidence replaced |
| g2 | | | | | | unchanged |
| g3 | | | | | | new this round |

- `change vs previous round` compares against `_previous.grounds` only, and **one round back is all
  it needs** — the promotion check climbs the ladder one rung at a time, so the round before is the
  only comparison that can decide anything. This scope is about grounds, not about the ledger as a
  whole: `critiques[]` is append-only and carries its full history in one array.
- Deeper per-round history is `git log -p .pccp/<name>/work.json`. `.pccp/` is tracked, so every
  round is already a commit — no second copy of the state was created for it. `_previous` stays
  because a check cannot shell out to git; git stays because an audit does not need a schema.
- A label that moved **up** with the same `evidence_ref` is blocked by `GROUND-LABEL-PROMOTION`. It
  cannot reach this table as an accepted row.
- A label that moved **down** is fine and needs no justification here.

## Labels not used, and why

| label | count | note |
|---|---|---|
| `미상` | | claims parked with no source yet — list them rather than dropping them |
| `가정` | | oral premises. Record who said it and when |

## Zero facts

An empty table is a valid state. A task with no service documents starts here and moves on. Write the
sentence below instead of inventing rows:

> This task starts at zero facts. No service document was available at round `<N>`.
