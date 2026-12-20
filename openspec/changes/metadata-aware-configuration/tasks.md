## 1. Config: per-role vocabulary

- [ ] 1.1 Add `roleMetadata?: Record<string, Record<string, string | string[]>>` to the configuration type (`src/config/TraceabilityConfig.ts`)
- [ ] 1.2 Normalize keys to lowercase with the rest of the config; accept a scalar or a list of scalars as a value and reject any other shape by role and key
- [ ] 1.3 Merge `roleMetadata` through `extends` per role and per key, the way `roleGuidance` merges — verify a project overriding one key of a preset role keeps the preset's other keys
- [ ] 1.4 Fail configuration loading when `roleMetadata` names a role the config does not declare, naming the role; verify with a config naming `roleMetadata.unknownrole`
- [ ] 1.5 Tests in `test/config-role-metadata.test.ts`: scalar value, list value, per-key merge, undeclared role rejected, non-object entry rejected

## 2. `role-guidance` reports the vocabulary

- [ ] 2.1 `role-guidance <role> --json` adds `metadata` when the role declares vocabulary, and omits the field when it does not
- [ ] 2.2 Leave the prose (`page:`, `idPrefix:`) output byte-identical; leave `--content` unchanged
- [ ] 2.3 Tests in `test/role-guidance.test.ts`: field present with values, field absent without a declaration, prose unchanged

## 3. Row filter: attribute predicates

- [ ] 3.1 Extend the tokenizer and parser (`src/RowFilter.ts`) with `<key> == '<value>'` and `<key> != '<value>'` beside `status` and tag membership; keep `and`, `or`, `not`, and parentheses
- [ ] 3.2 Resolve a key that is not `status` against the item's `attributes` map; an absent attribute fails `==` and passes `!=` — verify both directions with an item that declares no such attribute
- [ ] 3.3 Keep the rejection diagnostics: an unsupported form still fails configuration loading with the matrix name and the position, and the message names what was expected
- [ ] 3.4 Pass the whole item to the compiled filter in `src/MatrixGenerator.ts`; confirm rows still come from `getCurrentItemsByRole` before filtering
- [ ] 3.5 Tests in `test/row-filter.test.ts` and `test/matrix-generator.test.ts`: attribute equality selects, inequality excludes, absent attribute on both operators, combined `and` with a status predicate, invalid expression still rejected with the matrix named, no-`rowFilter` matrix unchanged

## 4. Validation: relation- and metadata-aware gates

- [ ] 4.1 Accept `requiresRelations: [{ relation, role, attributes? }]` on `validation.<role>.<status>` (`src/config/TraceabilityConfig.ts`), alongside `requiresRoles`
- [ ] 4.2 Fail configuration loading when `relation` is not a declared relation type or `role` is not declared, naming the rule and the offending name — verify with a gate naming `refines` in a config that declares no `refines`
- [ ] 4.3 Evaluate the gate in `getWorkflowValidationErrors` (`src/TraceabilityGraph.ts`): for every item at the named status, at least one relation of that name, with that role as the other endpoint, whose attributes match every listed value; report the unmet rule with the item's file and line, as `requiresRoles` does
- [ ] 4.4 Keep `requiresRoles` semantics and its existing tests unchanged when both keys are absent
- [ ] 4.5 Tests in `test/validate-workflow.test.ts`: satisfied gate, unmet gate, wrong-role target, attribute mismatch, `requiresRoles` and `requiresRelations` declared together, undeclared relation rejected at load
- [ ] 4.6 Confirm `validate` and the Antora build both fail on an unmet gate, and that `antora-tracer lint` reports nothing new for a config that declares no gate

## 5. Documentation and example site

- [ ] 5.1 `reference/configuration.adoc` — `roleMetadata` and `requiresRelations` beside their sibling keys, each with a worked example
- [ ] 5.2 `reference/cli.adoc` — the `role-guidance --json` shape gains `metadata`
- [ ] 5.3 `reference/item-macro.adoc` or `reference/traceability-macros.adoc` — the row filter grammar's attribute predicates, wherever the grammar is restated
- [ ] 5.4 ADR in `examples/tracer/modules/ROOT/pages/explanation/adr/` (next number, registered in `adr/index.adoc`): why gates name relations and metadata instead of gaining per-role rule types, and why core stores vocabulary opaquely
- [ ] 5.5 Rebuild the example site (`pnpm exec antora antora-playbook.yml`) and confirm matrices, the `role-guidance` output, and a gate on an example requirement all render

## 6. Hand-off

- [ ] 6.1 Bump the extension version per the release-consistency rules, and note the config surface addition for tracer-spec's pinned range
- [ ] 6.2 Report to tracer-spec: the three surfaces are available (`roleMetadata`, attribute row filters, `requiresRelations`), so CHG-074 can consume them in a follow-up change with no core change of its own
