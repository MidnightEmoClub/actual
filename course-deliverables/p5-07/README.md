# P5-07 — Release notes + PR bodies

Upstream rules as of `538e6b8f` (25 Nov 2026): **no `[AI]` prefix** on titles or
commits; template has `Human Summary` (human-only) and `Proof` (mandatory for
app-code changes). Validation source: `packages/ci-actions/src/pr-description/check.mjs`
on upstream `master` (vendored under `checker/` for offline runs).

## Validation

Both drafted bodies were run through the real upstream checker:

```bash
# agent mode — what the hook enforces at PR creation
printf '%s' "$(cat pr-body-<slug>.md)" | node checker/bin/pr-description-check.mjs --agent
# merged mode — what CI enforces on the PR (needs Human Summary + 2 proof images)
PR_BODY="$(cat <body-with-human-summary>)" CHANGED_FILES="<files>" \
  node checker/bin/pr-description-check.mjs
```

- `pr-body-split-parent-note-filter.md`: agent mode PASS; merged-simulation PASS.
- `pr-body-rule-split-remainder.md`: agent mode PASS (skeleton; `[FILL]` slots).

## PR 1 — `fix/split-parent-note-filter` → upstream (fork PR #9)

**Semantics (one sentence):** a split child inherits its parent's note for
filter matching only — `is`/`contains`/`matches`/`has tags`/`has any tag`
accept either note, `does not contain` requires both to miss, nothing flows
upward and display is unchanged.

**Fails-on-base test:** `packages/loot-core/src/server/transactions/split-parent-note-filter.test.ts`
(8 tests) plus P5-02's report-path spec `p502-report-path.test.ts`, which fails
with −5000 on `2add1b4` and passes with −105000 on the branch
(`course-deliverables/P5-repro-5640-report-{base,branch}.log`).

| Requirement                                                   | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title has no prefix; commit subject imperative                | Title OK ("Apply a split parent's note to its children when filtering"). ⚠ commit `fad2845` still carries `[AI]` — strip at the upstream rebase (P5-08)                                                                                                                                                                                                                                                                                                       |
| Body = new template, Human Summary empty, Desc+Testing ≤150 w | Drafted in `pr-body-split-parent-note-filter.md` — checker-validated                                                                                                                                                                                                                                                                                                                                                                                          |
| Checklist unticked                                            | Drafted unticked — the human ticks after review                                                                                                                                                                                                                                                                                                                                                                                                               |
| `Related issue(s)` full URLs                                  | `Fixes https://github.com/actualbudget/actual/issues/4381` + `/5640`                                                                                                                                                                                                                                                                                                                                                                                          |
| Release note `category:` + `authors:`                         | `upcoming-release-notes/split-parent-note-filter.md` — `Bugfix` / `[MidnightEmoClub]`, wording updated (commit `5b2a1cb`, on `p5-02-07-report-verification` → fork PR #11 into `fix/split-parent-note-filter`)                                                                                                                                                                                                                                                |
| No hand-edited generated files                                | Diff: `compiler.ts`, `transaction-rules.ts`, 2 test/spec files, release note — none generated                                                                                                                                                                                                                                                                                                                                                                 |
| `yarn typecheck && yarn lint && yarn test` on base            | typecheck: 10/10 green on branch. lint: oxlint clean on changed files; `oxfmt --check` shows 537 pre-existing CRLF artifacts of this Windows checkout (`core.autocrlf=true`) — none introduced by the branch. tests: full loot-core suite 1553/1564 — the 8 failures are Windows-only (EBUSY/EEXIST file locks in `main.test.ts`, `EPERM` symlink in `atomic-write.test.ts`, windows-1252/iso-8859-1 ICU decode in `parse-file.test.ts`), none touch the diff |
| Proof: before AND after browser shots                         | CAPTURED — `../p5-02/before/filtered-balance.png` (edge.actualbudget.org: `Filtered balance: 0.00`) and `../p5-02/after/filtered-balance.png` (branch dev server: `Filtered balance: -333.33`), same flow both times. Script: `../p5-02/capture-proof.mjs`                                                                                                                                                                                                    |

## PR 2 — `fix/rule-split-remainder` → upstream (P5-04, fork PR #10)

Fork PR #10 exists now ("Fix rule-generated split remainder sign", base
`master`, files `rules/action.ts` + `rules/index.test.ts`). Audit against the
per-PR checklist:

| Requirement                             | Status                                                                                                                                                                                                                                       |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title has no prefix; imperative subject | PASS — "Fix rule-generated split remainder sign"                                                                                                                                                                                             |
| Body = new template                     | PASS — all six sections present                                                                                                                                                                                                              |
| Desc + Testing ≤ 150 w                  | PASS (~95 words)                                                                                                                                                                                                                             |
| Human Summary                           | Written by the human author                                                                                                                                                                                                                  |
| Checklist                               | Ticked by the human author — but see release note below                                                                                                                                                                                      |
| `Related issue(s)` full URL             | PASS — `Fixes https://github.com/actualbudget/actual/issues/8074`                                                                                                                                                                            |
| Release note                            | **MISSING** — the diff contains no `upcoming-release-notes/` file although the checklist box is ticked. Draft ready: `release-note-rule-split-remainder.md` → commit as `upcoming-release-notes/rule-split-remainder-sign.md` on that branch |
| Proof                                   | ⚠ the "no user-visible effect" box is ticked. The change alters the amounts a rule writes — arguably user-visible. If maintainers push back, capture rule runs before/after or re-justify the tick                                           |
| Semantics sentence                      | PASS — "a fixed split amount now follows the parent transaction's sign"                                                                                                                                                                      |
| Fails-on-base test                      | `packages/loot-core/src/server/rules/index.test.ts` → "fixed amount follows the parent sign when calculating remainder" (both assertions name the wrong and expected numbers)                                                                |
| Commit prefix                           | ⚠ check the branch's commits for `[AI]` prefixes to strip at the upstream rebase                                                                                                                                                             |

`pr-body-rule-split-remainder.md` (skeleton) is kept as the fallback if the
upstream submission needs a rewritten body.

## Release-note wording

Required phrasing "notes on a split parent are now visible to its lines" is
carried by the updated note:

> Make notes on a split parent visible to its lines when filtering, so
> filtered balances and custom report totals include splits tagged on the parent.
