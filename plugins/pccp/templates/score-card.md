# Dogfood score card — `<work name>`, round `<N>`

> This is a document format, not a check.

Three items, fixed **before** the output was generated. Choosing the criteria after seeing the output
turns the choice into post-hoc justification. The harness does not compute these — a person scores
them, and the score does not block any stage.

Two items discriminate and one is a control. If the control moves as much as the discriminators, the
scorer is the variable, not the output. Say so in that row rather than reporting a clean win.

## Scores

| # | Item | Kind | Score (1-5) | Reason sentence — what in the output produced this score |
|---|---|---|---|---|
| 1 | `서비스 정합` — do the conclusions hold inside this service's policy, vendor semantics, and flow? | discriminator | | |
| 2 | `근거 실재성` — does every core claim point at a passage or query that actually exists and says that? | discriminator | | |
| 3 | `두괄식 준수` — does each section state its conclusion first and the support after? | control | | |

The reason sentence is mandatory. A bare number cannot be argued with next round, and being argued
with next round is the only thing that makes a one-person score worth recording.

## Scorer bias check

| Question | Answer |
|---|---|
| Did the control item move as much as the discriminators? | |
| If yes, what is the alternative explanation for the discriminator gap? | |
| Was the scorer the same person who produced the output? | |

## Condition validity

| Field | Value |
|---|---|
| `condition_a_status` read from `work.json` | `valid` / `invalidated-leak` |
| If invalidated, what is this score still good for? | |

An invalidated condition is not deleted. It stays as recorded material for the question of whether the
harness ever made an outcome worse.
