## Why

`lint` reports `id-padding-drift` when one prefix carries two digit widths, and `--fix` resolves it by padding the off-width IDs to the width the prefix mostly uses.
That works while every ID fits the width: `REQ-7` beside `REQ-007` becomes two `REQ-007`s.

It stops working at a power of ten.
The shared allocator hands out `REQ-1000` while a project's earlier IDs use three digits, so the graph carries both widths.
Padding the older IDs to four digits rewrites hundreds of authored, referenced identifiers across components; leaving the finding reported means a project that lints with `--max-warnings 0` cannot write its next requirement at all.
`--fix` cannot help either way: `padStart` cannot shorten `1000`, and the width it targets is the one the prefix mostly uses, so the reported finding survives the fix it advertises.

## What Changes

- `id-padding-drift` reports a prefix's two widths only while the narrowest width present still holds every value that prefix carries.
- A prefix whose largest value needs more digits than its narrowest width is not reported: its widths are two padding eras, and no padding reconciles them.
- Nothing else changes: a genuine drift inside one decade (`REQ-7` beside `REQ-007`) is still reported, and `--fix` still rewrites it.

## Capabilities

- `authoring-lint` — the graph-level padding check gains the crossing exception and its scenarios.

## Impact

- `src/LintRules.ts` — `paddingDrift` tracks each prefix's largest value while it groups IDs by width, and skips the finding when that value needs more digits than the narrowest width present.
- `test/lint.test.ts` — a case for the crossing (`REQ-546` beside `REQ-1000`) beside the existing case for one decade.
- `openspec/specs/authoring-lint/spec.md` — the crossing requirement and its two scenarios.
