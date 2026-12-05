# Split Parent Note Filtering Semantics

This note defines how split-transaction notes behave when filtering, as implemented in upstream PR [#9836](https://github.com/actualbudget/actual/pull/9836) for [#4381](https://github.com/actualbudget/actual/issues/4381) and [#5640](https://github.com/actualbudget/actual/issues/5640).

When filtering transactions by `notes`, a split child inherits its parent's note for matching only: positive filters match if either the child or its parent matches, `does not contain` requires both to miss, display stays the same, and rules stay row-level.

## Core Rules

- **Parent notes apply to children:** Every split child inherits its parent's notes and `#tags`. A child's own note adds to them — it never removes or overrides what it inherits.
- **Matching only:** The parent's note is read at query time and never copied into child rows. Each child still displays only its own note.
- **Nothing flows upward:** A note or tag on a child does not apply to its parent or sibling splits.
- **No double-counting:** Filtered balances and custom reports sum non-parent rows (`is_parent = 0`) only; the parent is never counted alongside its children.
- **Explicit exclusion only:** A child leaves a matched split only through an explicit negative filter (`does not contain`).
- **Plain text and `#tags`:** Inheritance applies to both `#tags` and regular note text (for example, `"Kroger Card"`).

## Operators

| Operator                | Behavior for a split child                                       |
| ----------------------- | ---------------------------------------------------------------- |
| `is` (non-empty)        | Matches if either the child's note or the parent's note matches. |
| `contains`              | Matches if either the child or the parent contains the text.     |
| `matches`               | Matches if either the child or the parent matches the regex.     |
| `has all tags`          | Each requested tag must appear on the child or the parent.       |
| `has any tag`           | At least one requested tag must appear on the child or parent.   |
| `does not contain`      | Passes only if neither the child nor the parent contains it.     |
| `is` (empty) / `is not` | Checked against the row's own note only.                         |

## Examples

- **Tags (`#4381`):** `-$333.33` split (`-$222.22` empty, `-$111.11` `#lunch`), parent `#trip` -> `has all tags #trip` = `-$333.33`; `has all tags #lunch` = `-$111.11`; `has all tags #trip #lunch` = `-$111.11`.
- **Plain text + exclusion (`#4381`):** `-$140.73` split (`-$40.73` `"mine"`, `-$100.00` empty), parent `"Kroger Card"` -> `contains kro` = `-$140.73`; `contains kro` + `does not contain mine` = `-$100.00`.
- **Custom report (`#5640`):** `-$50` normal (`#test-tag`) + `-$1,000` split (`-$750` / `-$250`, parent `#test-tag`) -> `has all tags #test-tag` = `-$1,050`.

## Rules Engine

Rule execution (`Condition.eval`) keeps row-level matching. This change applies to filter and report queries only, so existing transaction rules continue to behave as before.
