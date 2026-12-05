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

| Requirement | Status |
|---|---|
| Title has no prefix; commit subject imperative | Title OK ("Apply a split parent's note to its children when filtering"). ⚠ commit `fad2845` still carries `[AI]` — strip at the upstream rebase (P5-08) |
| Body = new template, Human Summary empty, Desc+Testing ≤150 w | Drafted in `pr-body-split-parent-note-filter.md` — checker-validated |
| Checklist unticked | Drafted unticked — the human ticks after review |
| `Related issue(s)` full URLs | `Fixes https://github.com/actualbudget/actual/issues/4381` + `/5640` |
| Release note `category:` + `authors:` | `upcoming-release-notes/split-parent-note-filter.md` — `Bugfix` / `[MidnightEmoClub]`, wording updated (commit `5b2a1cb`) |
| No hand-edited generated files | Diff: `compiler.ts`, `transaction-rules.ts`, 2 test/spec files, release note — none generated |
| `yarn typecheck && yarn lint && yarn test` on base | typecheck: 10/10 green on branch. lint: oxlint clean on changed files; `oxfmt --check` shows 537 pre-existing CRLF artifacts of this Windows checkout (`core.autocrlf=true`) — none introduced by the branch. tests: 11/11 green (PR spec + report-path spec) |
| Proof: before AND after browser shots | ⚠ after-shot exists in fork PR #9; **before-shot still needed** (see `proving-actual-changes` skill: capture base from edge.actualbudget.org or merge-base) |

## PR 2 — `fix/rule-split-remainder` → upstream (P5-04)

Branch does not exist yet. `pr-body-rule-split-remainder.md` is a
checker-validated skeleton: all six headings present, Human Summary empty,
checklist unticked, `Fixes https://github.com/actualbudget/actual/issues/8074`
already in place. `[FILL]` slots for the owner; re-run the agent-mode check
after filling (word cap is on Description + Testing combined).

## Release-note wording

Required phrasing "notes on a split parent are now visible to its lines" is
carried by the updated note:

> Make notes on a split parent visible to its lines when filtering, so
> filtered balances and custom report totals include splits tagged on the parent.
