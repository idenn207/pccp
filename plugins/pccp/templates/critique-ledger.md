# Critique ledger — `<work name>`

> This is a document format, not a check. Nothing here blocks anything.

Derived from `.pccp/<name>/work.json` → `critiques[]`. `work.json` is canonical; editing this file
changes nothing the checker reads. The machine-rendered version of this table is
`lint.mjs --work .pccp/<name> --critiques`, which always exits `0`.

## Why this ledger exists

The PRD measures "zero recurrences of the same critique type — checked against the work ledger's
critique history". Before this ledger there was no such history: `/pccp:learn` turned critiques into
rules but never stored the critiques themselves, and `rules.json.hits` was a hand-maintained number.
A metric with nothing to compare against is not measurable.

**Rounds are the axis.** The same type twice in one round is one miss, not a recurrence. The same
type in two different rounds is a recurrence — that is what the report flags.

`critiques[]` is **append-only**. It is NOT moved into `_previous` on a round change. Every entry
carries its own `round`, so one array is the whole history; moving it would make recurrence visible
only one round back, and the case that matters (round 1 and round 3) would disappear.

## Fields

| field | values | who fills it |
|---|---|---|
| `id` | short unique string within the array | `/pccp:next` |
| `round` | integer, equals `work.json.round` at the time | `/pccp:next` |
| `stage` | earliest stage this could have been caught at | the user, when asked |
| `by` | `사용자` or `자기관측` | `/pccp:next` |
| `type` | free string, **assigned by the user, never by the model** | the user |
| `quote` | the utterance verbatim. Free text. **No paths here** | `/pccp:next` |
| `source` | `null`, or a repo-relative POSIX path | `/pccp:next` |
| `at` | date | `/pccp:next` |
| `disposition` | `열림` / `고침` / `규칙됨` / `반려` | `/pccp:next`, then `/pccp:learn` |
| `rule_id` | rule id, required when `disposition` is `규칙됨` | `/pccp:learn` |
| `backfilled` | `true` when reconstructed after the fact, not recorded live | whoever writes it |

Three of these carry a decision that is easy to get wrong silently:

- **`type` is the user's word, not the model's.** Automatic classification splits one defect across
  two names, and then recurrence reads as zero. The easiest way to pass the metric would be to make
  the metric meaningless.
- **`by` separates the metric's denominator from everything else.** The PRD counts *user* critiques.
  Self-observations are worth recording, but counting them together inflates the denominator.
- **`backfilled` marks retroactive records.** M2 backfilled three `artifact_hash` values and it cost
  the ledger credibility. A ledger that cannot say which rows were written live is a ledger that
  claims more than it knows.

## Ledger

| id | round | stage | by | type | quote (verbatim) | source | disposition | rule_id | backfilled |
|---|---|---|---|---|---|---|---|---|---|
| c1 | 1 | `1-제목` | 사용자 | | | | 고침 | | false |
| c2 | 3 | `1-제목` | 사용자 | | | | 열림 | | false |

## Recurrence

| type | rounds | count | recurring | by user |
|---|---|---|---|---|
| | 1, 3 | 2 | yes | 2 |
| | 2 | 1 | no | 0 |

**Always show the full type list, not only the recurring ones.** Whoever writes the next critique
needs to see the existing types in front of them, or the same defect gets a second name and the
count splits into 1 and 1.

## Flags

Six conditions are **shown, never blocked**. They are candidates for the ledger lying about itself,
not one of the three blocking axes — blocking them would violate the "no new checks" constraint, and
showing them lets a person fix the ledger.

| kind | condition |
|---|---|
| `rule-id-missing` | `disposition` is `규칙됨` but `rule_id` is empty |
| `source-fault` | `source` fails `passageSourceFault` — the same path validator the evidence refs use |
| `quote-abs-path` | `quote` contains an absolute-path shape (drive letter, backslash, leading slash) |
| `enum-out-of-range` | `by` or `disposition` is outside its allowed set |
| `round-not-integer` | `round` is not an integer — `"2"` counts as a different round from `2` |
| `duplicate-id` | two entries share one `id`, so no flag can name which entry to fix |

The last two attack the report's own arithmetic rather than a single field. A `round` that splits
across `1` and `"1"` turns one critique into a recurrence, and `/pccp:learn` reads that count as the
`block` promotion threshold. The report normalises the value before counting so the number stays
right, and flags it so the normalisation is not silent — the same value discipline `asRound` enforces
by throwing, except this is a report and a report must not throw. `duplicate-id` is raised **once per
id**, not once per entry: one line per defect, or the reader cannot tell the two entries apart either.

`work.json` is committed and read on other machines, which is why paths get a field of their own
(`source`, validated) and free text does not (`quote`, shown-only). Splitting them is what lets the
utterance stay verbatim without censoring it.

## Zero critiques

An empty array is a valid state. A round where the user said nothing is recorded as zero — it is not
invented. The report prints `지적 0건`, and that string is deliberately distinct from
`원장을 읽지 못했다`, which is what a broken ledger prints. A silent `0` would not tell the two apart.

## Deeper history

One round back lives in `_previous`, and that is for the promotion check only. The full per-round
history is `git log -p .pccp/<name>/work.json` — `.pccp/` is tracked, so every round is already a
commit. No new state was added for it.
