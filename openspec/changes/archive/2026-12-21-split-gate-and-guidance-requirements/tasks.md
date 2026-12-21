## 1. Split the gate requirement

- [x] 1.1 Remove `A validation rule names the relation and the related item's vocabulary` and add `requiresRelations states a relation obligation and how it is met` with the satisfied, wrong-role, wrong-vocabulary, and value-list scenarios
- [x] 1.2 Add `An undeclared relation or role in a requiresRelations entry fails configuration loading` with the two load-time scenarios
- [x] 1.3 Add `An unmet requiresRelations obligation is reported with the item's identity and location` with the missing-relation scenario and a new scenario for the role and status the diagnostic prints
- [x] 1.4 Verify the clauses against `matchesRelationObligation` and `getRelatedByType` (`src/TraceabilityGraph.ts`), the load-time validation (`src/config/TraceabilityConfig.ts`), and the diagnostic in the workflow-gate loop

## 2. Split the guidance requirement

- [x] 2.1 Remove `CLI resolves and reports guidance` and add `The CLI resolves a role's guidance and reports it` with the known-role and prose-output scenarios
- [x] 2.2 Add `The role-guidance JSON report carries the resolved fields and omits undeclared ones` with the JSON, `idPrefix`, `--content`, and vocabulary scenarios
- [x] 2.3 Add `A role with no roleGuidance entry is reported as having no guidance` with the no-guidance and vocabulary-is-not-guidance scenarios
- [x] 2.4 Verify the clauses against the `role-guidance` action's prose, `--json`, and `role-guidance-not-found` branches (`src/cli.ts`) and `roleVocabulary`

## 3. Split the mirror items

- [x] 3.1 Allocate six `REQ` IDs with `antora-tracer next-id --prefix REQ -i examples` and write one item per added requirement, each declaring `supersedes:REQ-268[]` (guidance) or `supersedes:REQ-473[]` (gate), body text copied from the spec
- [x] 3.2 Keep `REQ-268` and `REQ-473` in the index as superseded history, with no `status=` attribute
- [x] 3.3 Re-point `ARC-047`'s and `ARC-049`'s `addresses:` links from `REQ-268`/`REQ-473` to the successors
- [x] 3.4 Re-point the `verifies:` links that named `REQ-268` and `REQ-473` to the successors whose scenarios their cases exercise

## 4. Verify

- [x] 4.1 `openspec validate --strict` passes for the change, and after archiving no `>500 characters` info remains for `validation-metadata-gates`; `role-guidance` keeps only its `Default guidance ships with presets` info, which this change does not touch
- [x] 4.2 Spec↔index diff clean: the two withdrawn titles are gone from the mirror's live items, the six added titles are present, no spec requirement lacks a live mirror item, and the only mirror items without a spec heading are the two pre-existing exceptions (`REQ-284`, `REQ-355`)
- [x] 4.3 `antora-tracer validate antora-playbook.yml` reports no errors; `lint antora-playbook.yml` is unchanged
- [x] 4.4 The example site rebuilds, with all six requirements rendering and covered in the design and test matrices, and `REQ-268`/`REQ-473` rendered as superseded
