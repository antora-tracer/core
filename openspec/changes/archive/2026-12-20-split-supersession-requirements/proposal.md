## Why

The two requirements archived by `2026-12-20-implicit-supersession-and-inherited-check` each state several independent obligations in one block, which `openspec validate` flags:

```
✓ spec/traceable-item-supersession
  ℹ [INFO] requirements[14]: Requirement text is very long (>500 characters). Consider breaking it down.
  ℹ [INFO] requirements[15]: Requirement text is very long (>500 characters). Consider breaking it down.
```

`requirements[14]` is `Supersession is implicit for every role that admits the superseded state` (378 → 880 characters): availability without a `relations` entry, same-role scope, the workflow-based withdrawal, the pair's standing among the declared relation types, and canonicalization. `requirements[15]` is `The supersession check classifies inherited links` (442 → 1200): the carrier rule, the storage-direction independence, the human table, the `--json` array, and the unclassified path.

Each is a unit a consumer traces to design and tests, and the example site's mirror can only record a bundle as one item. The repo has split bundled requirements once before — `2026-08-23-split-shall-not-requirements` split four `SHALL`/`SHALL NOT` pairs into successors that supersede their predecessor — and this follows the same mechanism.

`openspec` cannot express the split as MODIFIED: a MODIFIED block may not drop a scenario the current spec has, and each bundle's scenarios distribute across both halves (the pair's canonicalization and declared-type scenarios move out of the availability requirement; the report's scenarios move out of the classification requirement). The split is therefore REMOVED plus ADDED, as in the precedent.

## What Changes

| Withdrawn | Split into |
|---|---|
| `Supersession is implicit for every role that admits the superseded state` | `Supersession is implicit and same-role, withdrawn by the workflow` · `The implicit pair counts as a declared relation type and canonicalizes to the primary edge` |
| `The supersession check classifies inherited links` | `The supersession check classifies each link by its carrier` · `The classification report names each verdict and its carriers` |

- **Each added requirement carries one obligation** and the scenarios that exercise it, so a change to one behaviour invalidates one requirement.
- **Every scenario survives.** The four availability scenarios stay with the availability requirement, the canonicalization and declared-type scenarios move to the pair requirement, the three classification scenarios stay with the carrier rule, and the report scenarios move to the report requirement. No scenario text is reworded by the move.
- **The mirror follows the split like any requirement split.** `REQ-475` and `REQ-476` become superseded history; four new items carry `supersedes:REQ-475[]` / `supersedes:REQ-476[]`, and the `addresses:`/`verifies:` links that pointed at the old IDs are re-pointed at their successors.

## Capabilities

### Modified Capabilities

- `traceable-item-supersession`: two requirements withdrawn and replaced by four, one obligation each.

## Impact

- `openspec/specs/traceable-item-supersession/spec.md` — two requirements removed, four added; every scenario retained.
- `examples/tracer/modules/requirements/pages/index.adoc` — `REQ-475` and `REQ-476` kept as superseded history, and four new items added with `supersedes:` links.
- `examples/tracer/modules/ROOT/pages/explanation/architecture.adoc` — `ARC-039` re-points its `addresses:` links to the four successors and names the report shape in its body.
- `examples/tracer/modules/ROOT/pages/self-traceability/test-plan.adoc` — `TST-045` and `TST-046` re-point their `verifies:` links to the successors.
- No `src/` or `test/` change.
