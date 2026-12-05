# P5-02 — Report-path verification for upstream #5640

Verdict: the P5-01 change in `conditionsToAQL` **does** cover the report path —
no separate PR needed.

## What was run

`p502-report-path.test.ts` (on this branch under
`packages/loot-core/src/server/transactions/`) replicates the custom-report
pipeline byte-for-byte: `conditionsToAQL` → the `makeQuery` aggregation shape
(`fetchSpreadsheetQueryData` → debts `< 0`, month interval, groupBy +
`$sum`) → `aqlQuery`.

| Run            | Command                                                                                             | Result                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| base `2add1b4` | `yarn workspace @actual-app/core run vitest --run src/server/transactions/p502-report-path.test.ts` | `hasTags` → **−5000**, `contains` → **−5000** (the reported $50); child-only tag → −3000 |
| branch         | same + `split-parent-note-filter.test.ts`                                                           | **−105000** ($1,050) for both ops; child-only tag → −3000; 11/11 pass                    |

Logs: `../P5-repro-5640-report-base.log`, `../P5-repro-5640-report-branch.log`.

## Checklist status

- [x] Reproduce `$50` vs `$1,050` on `2add1b4` through the report path
- [x] Re-run against P5-01's branch — `$1,050` confirmed
- [x] Split tagged only on a child still reports just that child (−3000 both)
- [x] No VRT snapshot changes — the PR diff contains zero `*-snapshots`/png
      files; the new e2e spec makes no screenshot assertions
- [x] P5-01 covers reports — confirmed, does not reopen a separate PR

## Proof captures (for the upstream PR's Proof section)

`capture-proof.mjs` drives Chromium (headless) through the same flow the e2e
spec uses — demo file → Ally Savings → $333.33 split tagged `#split-tag` on
the parent only → filter by Note:

```
node capture-proof.mjs https://edge.actualbudget.org ./before   # buggy build
node capture-proof.mjs http://localhost:3001 ./after            # yarn start
```

- `before/filtered-balance.png` — edge (upstream master nightly):
  **Filtered balance: 0.00** with the tagged split visible
- `after/filtered-balance.png` — this branch:
  **Filtered balance: -333.33**

These are attachable to the upstream PR's Proof section verbatim.
