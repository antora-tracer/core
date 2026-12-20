## Why

Items already carry vocabulary that core stores and nothing reads. `level=product` on a requirement survives parsing as metadata (`DocumentParser` keeps unrecognized attributes), `validate` accepts any value, no lint rule checks it, and `diff` reports a change to it as `attributes` without naming the key. Three configuration surfaces cannot see it, and tracer-spec works around all three today:

- **Matrices cannot select by it.** `MatrixDefinition.rowFilter` compiles through `compileRowFilter`, whose grammar is `status == '<state>'` and `'<tag>' in tags`. A project that wants "the platform SRD rows" duplicates the value into `tags=platform`, so one fact is authored twice and the two can drift. A level predicate is not a no-op today either — `rowFilter: "level == 'platform'"` fails configuration loading with `expected 'status' at position 0`.
- **Validation gates cannot name a relation or read metadata.** `validation.<role>.<status>.requiresRoles` requires any related item of a role, in either direction. "A `component` requirement must `refines` a `platform` requirement" is not expressible, so no configured gate catches a project's level discipline.
- **`role-guidance --json` reports only `{role, page, idPrefix}`.** A workflow skill that must write an item at the right level has nowhere machine-readable to read the vocabulary, so tracer-spec's skills hardcode `product`, `component`, `software` and a project with different tier names cannot use them unmodified.

Core stays domain-agnostic under this change: it stores a role's vocabulary, reports it, and evaluates expressions over it. It never learns what a "level" is.

## What Changes

- **Declare per-role vocabulary.** A new `roleMetadata` section maps a role to an arbitrary key→value object (`roleMetadata.requirement.levels: [platform, component]`). Values are scalars or lists of scalars; the section merges through `extends` per role and per key. An undeclared role or a non-object entry fails configuration loading by name.
- **`role-guidance` reports it.** `role-guidance <role> --json` gains a `metadata` field carrying that role's declared vocabulary. Absent, the field is omitted rather than emitted as null, matching the `idPrefix` precedent. Prose output is unchanged.
- **`rowFilter` gains attribute predicates.** The grammar accepts `<key> == '<value>'` and `<key> != '<value>'` beside `status` equality/inequality and tag membership, with `and`, `or`, `not`, and parentheses unchanged. An item whose attribute is absent does not match `==` and matches `!=`. A key that is neither `status` nor a tag is not an error: any declared attribute is addressable. Evaluation stays a compiled predicate over parsed values — never `eval`.
- **Validation gates name relations and metadata.** `validation.<role>.<status>` accepts `requiresRelations`, a list of `{ relation, role, attributes? }`. The item must carry a relation of that name to an item of that role whose attributes match every listed value. `requiresRoles` keeps its meaning and the two may be declared together. An undeclared relation name or role fails configuration loading by name.

## Capabilities

### New Capabilities

- `role-metadata`: configuration declares a role's opaque vocabulary, merges it through `extends`, and reports it.
- `validation-metadata-gates`: a workflow validation rule names the relation, the related role, and optionally the related item's attribute values.

### Modified Capabilities

- `item-metadata-filtering`: the matrix row filter grammar and its diagnostics gain attribute predicates.
- `role-guidance`: the JSON report carries a role's declared vocabulary.

## Impact

- `src/RowFilter.ts` — attribute predicates; the error for an unsupported key names the key.
- `src/MatrixGenerator.ts` — the compiled filter receives the whole item, whose `attributes` map is already present.
- `src/config/TraceabilityConfig.ts` — `roleMetadata` normalization, merge, and validation; `requiresRelations` validation.
- `src/TraceabilityGraph.ts` — `getWorkflowValidationErrors` evaluates `requiresRelations` beside `requiresRoles`.
- `src/cli.ts` — `role-guidance --json` adds `metadata`.
- `test/row-filter.test.ts`, `test/matrix-generator.test.ts`, `test/validate-workflow.test.ts` — the new predicates, the metadata report, and the gate's cases.
- `examples/tracer/modules/ROOT/pages/reference/configuration.adoc` — `roleMetadata` and `requiresRelations`; `reference/cli.adoc` — the `role-guidance` JSON shape; `reference/traceability-macros.adoc` if the filter grammar is restated there.
- `examples/tracer/modules/ROOT/pages/explanation/adr/` — the change adds public configuration surface and graph semantics, so it records an ADR (next number, registered in `adr/index.adoc`) rather than leaving the choice in `design.md`.
- tracer-spec consumes all three (separate repository, follow-up change).

## Non-goals

- **Core learning what a level is.** Ordering, ownership, and the meaning of `levels` stay project data. Core evaluates `roleMetadata` values as opaque strings.
- **Merging a preset's `metadata` block.** `mergeConfig` currently keeps only the override's top-level `metadata`; a preset-carried vocabulary is not needed while a project declares its own, and changing that merge is a separate decision with its own blast radius.
- **Blocking a build on a gate.** `requiresRelations` joins `requiresRoles`: `validate` and the Antora build fail on an unmet gate, exactly as they do today. No new enforcement point.
- **Filtering by item status *and* metadata in one column.** The row filter stays row-only.
