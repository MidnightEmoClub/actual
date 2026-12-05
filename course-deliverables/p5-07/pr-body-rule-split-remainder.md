<!--
Upstream PR body for P5-04 (fix/rule-split-remainder -> actualbudget/actual).
DRAFT: the fix branch does not exist yet. Slots marked [FILL] are for the
owner (P5-04) or upstream assembly (P5-08) to complete. Everything outside the
slots already satisfies .github/agents/pr-and-commit-rules.md @ 538e6b8f:
  - Human Summary left empty, every Checklist box unticked.
  - Description + Testing must stay <= 150 words total once [FILL] is done —
    re-run the checker after filling:
      printf '%s' "$(cat <body>)" | node checker/bin/pr-description-check.mjs --agent
  - Related issue(s) uses a full URL.
  - Proof needs a before AND an after image (or video) from a real browser.
When posting, copy from "## 👱 Human Summary" down; drop this comment.
-->

## 👱 Human Summary

<!-- Written by you, in your own words - not by an AI tool. A sentence or two is enough: why do we need this change? What problem is it solving for you? -->

> 🤖 The sections below this line are mostly written by AI tools.

## Description

[FILL: what the fix changes — root cause named in the P5-04 fixture. One sentence must state the semantics it implements, e.g. "a rule-generated remainder keeps the parent's total unchanged" — worded once the actual rule is known.]

## Related issue(s)

Fixes https://github.com/actualbudget/actual/issues/8074

## Testing

[FILL: numbered steps a maintainer follows in the app — create the rule, run it against the P5-04 fixture transaction, expected remainder before vs after.]

## Proof

[FILL: before capture showing the wrong remainder + after capture showing the correct one, from a real browser.]

- [ ] This change has no user-visible effect (e.g. refactor, types, tests), so there is nothing to show

## Checklist

- [ ] Release notes added (see link above)
- [ ] No obvious regressions in affected areas
- [ ] Self-review has been performed - I have read every line of this diff and can explain what each change does and why it is needed

<!--- actual-bot-sections --->
