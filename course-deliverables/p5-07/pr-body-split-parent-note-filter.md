<!--
Upstream PR body for P5-01 (fork PR #9 -> actualbudget/actual).
Template: .github/PULL_REQUEST_TEMPLATE.md @ 538e6b8f (25 Nov 2026).
Agent rules applied:
  - Human Summary left empty (the human author writes it before review).
  - Description + Testing = ~150 words total (checker caps at 150).
  - Every Checklist box unticked.
  - Related issue(s) uses full URLs.
  - Proof needs a before AND an after image (or video) from a real browser.
    One placeholder below must be replaced with the second capture.
When posting, copy from "## 👱 Human Summary" down; drop this comment.
-->

## 👱 Human Summary

<!-- Written by you, in your own words - not by an AI tool. A sentence or two is enough: why do we need this change? What problem is it solving for you? -->

> 🤖 The sections below this line are mostly written by AI tools.

## Description

Split transactions store the note on the parent but count money on the children, so a filter never saw a parent-tagged split. Semantics: a child inherits its parent's note for matching only — nothing flows upward and display is unchanged. `is`, `contains`, `matches`, `has tags` and `has any tag` accept either note; `does not contain` requires both to miss.

## Related issue(s)

Fixes https://github.com/actualbudget/actual/issues/4381
Fixes https://github.com/actualbudget/actual/issues/5640

Both issues are the same defect: a note on a split parent is invisible to filtering, so filtered balances (#4381) and custom reports (#5640) skip the split.

## Testing

1. Create a $333.33 transaction, split it into $222.22 and $111.11, and put `#split-tag` in the parent's note.
2. Filter the account by Notes → `#split-tag`. The filtered balance shows −333.33 (previously 0.00).
3. Build a custom report filtered by the same tag: the total includes the whole split (previously it was skipped).

## Proof

<!-- Before: filtered balance 0.00 / report total $50 — attach the base-commit capture from the evidence pack. -->
<img width="2592" height="736" alt="image" src="https://github.com/user-attachments/assets/0f08a118-1ac2-46cc-ac5b-72a52f758819" />

- [ ] This change has no user-visible effect (e.g. refactor, types, tests), so there is nothing to show

## Checklist

- [ ] Release notes added (see link above)
- [ ] No obvious regressions in affected areas
- [ ] Self-review has been performed - I have read every line of this diff and can explain what each change does and why it is needed

<!--- actual-bot-sections --->
