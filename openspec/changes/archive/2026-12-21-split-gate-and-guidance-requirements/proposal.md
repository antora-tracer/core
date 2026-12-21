## Why

Two requirements archived by `2026-12-20-metadata-aware-configuration` and `2026-12-20-role-guidance-merge-and-metadata-report` each state several independent obligations in one block, which `openspec validate` flags:

```
✓ spec/validation-metadata-gates
  ℹ [INFO] requirements[0]: Requirement text is very long (>500 characters). Consider breaking it down.
✓ spec/role-guidance
  ℹ [INFO] requirements[3]: Requirement text is very long (>500 characters). Consider breaking it down.
```

`validation-metadata-gates` `requirements[0]` is `A validation rule names the relation and the related item's vocabulary` (844 characters): what a `requiresRelations` entry declares and when it is satisfied, which entries fail configuration loading, and what an unmet obligation reports. `role-guidance` `requirements[3]` is `CLI resolves and reports guidance` (940 characters): the command and its prose output, the `--json` object's fields and their omission rules, and the no-guidance case.

Each is a unit a consumer traces to design and tests, and the mirror can only record a bundle as one item. The mechanism is the one the two earlier splits recorded; they are cited in `design.md`.

`openspec` cannot express either split as MODIFIED: a MODIFIED block may not drop a scenario the current spec has, and each bundle's scenarios distribute across its successors. Both splits are therefore REMOVED plus ADDED, as in the precedents.

## What Changes

| Withdrawn | Split into |
|---|---|
| `A validation rule names the relation and the related item's vocabulary` | `requiresRelations states a relation obligation and how it is met` · `An undeclared relation or role in a requiresRelations entry fails configuration loading` · `An unmet requiresRelations obligation is reported with the item's identity and location` |
| `CLI resolves and reports guidance` | `The CLI resolves a role's guidance and reports it` · `The role-guidance JSON report carries the resolved fields and omits undeclared ones` · `A role with no roleGuidance entry is reported as having no guidance` |

- **Each added requirement carries one obligation** and the scenarios that exercise it, so a change to one behaviour invalidates one requirement.
- **Every scenario survives, unrewritten.** The satisfied/wrong-role/wrong-vocabulary/value-list scenarios stay with matching; the two undeclared-name scenarios move to the load-time requirement; the missing-relation scenario moves to the report requirement. The known-role and prose-output scenarios stay with the command; the four report scenarios move to the JSON requirement; the two no-guidance scenarios move to the last.
- **One scenario is added**, on the report requirement, for the obligation's role and status — a clause the predecessor's text already stated and its diagnostic already prints, which no scenario pinned.
- **The mirror follows the split like any requirement split.** `REQ-268` and `REQ-473` become superseded history; six new items carry `supersedes:REQ-268[]` / `supersedes:REQ-473[]`, and the `addresses:`/`verifies:` links that pointed at the old IDs are re-pointed at their successors.

## Capabilities

### Modified Capabilities

- `validation-metadata-gates`: one requirement withdrawn and replaced by three, one obligation each.
- `role-guidance`: one requirement withdrawn and replaced by three, one obligation each.

## Impact

- `openspec/specs/validation-metadata-gates/spec.md` — one requirement removed, three added; every scenario retained plus one added.
- `openspec/specs/role-guidance/spec.md` — one requirement removed, three added; every scenario retained.
- `examples/tracer/modules/requirements/pages/index.adoc` — `REQ-268` and `REQ-473` kept as superseded history, and six new items added with `supersedes:` links.
- `examples/tracer/modules/ROOT/pages/explanation/architecture.adoc` — `ARC-047` and `ARC-049` re-point their `addresses:` links to the successors.
- `examples/tracer/modules/ROOT/pages/self-traceability/test-plan.adoc` — the `verifies:` links that named `REQ-268` and `REQ-473` are re-pointed at the successors whose scenarios their cases exercise.
- No `src/` or `test/` change; the split records behaviour that is already implemented.
