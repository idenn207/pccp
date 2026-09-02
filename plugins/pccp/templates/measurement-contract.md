# Measurement contract — `<metric name>`

> This is a document format, not a check.

Fill all six cells **before** registering any `GA4:` ground. Analytics knows how many events fired. It
does not know whether that is one person or one session, and it does not know what a failure means in
this service's policy. Without these six, a plausible number gets promoted to `실측 관측` and the next
round inherits it as settled.

`lint.mjs` does not read this file. Nothing fails if you skip it — which is why skipping it is the
failure to watch for.

## The six cells

| # | Cell | Value | Why it changes the number |
|---|---|---|---|
| 1 | Event name | | A renamed or duplicated event silently splits or doubles the count |
| 2 | Identity unit | person / session / device | The same query returns different numbers per unit. This is the cell that turns an event count into a people count |
| 3 | Timezone | | A day boundary in the wrong zone moves events between periods |
| 4 | Period | | Week-over-week and month-to-date are not the same denominator |
| 5 | Filters | | Internal traffic, bots, and test accounts inflate every funnel stage |
| 6 | Deduplication | | Retries and client-side resends count as separate events unless collapsed |

## Resulting query

Paste the query that can actually be run. This string is what goes into `evidence_ref.text` when
`kind` is `query`.

```
```

`evidence_ref.source` is the named data source, `NAME:identifier` — for example `GA4:property-123`.
Not a path.

## What this contract still cannot tell you

| Question | Who answers it |
|---|---|
| What does this failure mean in policy terms? | the service policy document, as a `passage` ground |
| Is this user blocked or did they abandon? | flow / IA notes, or the user — as `보고된 진술` |

Record those separately. Do not fold a policy meaning into a measurement cell.
