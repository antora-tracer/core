## 1. Split the pair requirement

- [x] 1.1 Remove `Supersession is implicit for every role that admits the superseded state` and add `Supersession is implicit and same-role, withdrawn by the workflow` with the four availability and scope scenarios
- [x] 1.2 Add `The implicit pair counts as a declared relation type and canonicalizes to the primary edge` with the declared-type and canonicalization clauses and their four scenarios
- [x] 1.3 Verify the clauses against `maySupersede`, `hasImplicitSupersession`, `getInverseType`, `isRelationType`, and `getDeclaredRelationTypes` (`src/config/TraceabilityConfig.ts`)

## 2. Split the classification requirement

- [x] 2.1 Remove `The supersession check classifies inherited links` and add `The supersession check classifies each link by its carrier` with the carrier rule and its three classification scenarios
- [x] 2.2 Add `The classification report names each verdict and its carriers` with the table, the decision count, the `--json` array, and the unchanged-without-flag clause
- [x] 2.3 Verify the clauses against `TraceabilityGraph.linkInheritance` and the CLI's report path (`src/cli.ts`)

## 3. Split the mirror items

- [x] 3.1 Allocate four `REQ` IDs with `antora-tracer next-id` and write one item per added requirement, each declaring `supersedes:REQ-475[]` (pair) or `supersedes:REQ-476[]` (classification), body text copied from the spec
- [x] 3.2 Keep `REQ-475` and `REQ-476` in the index as superseded history, with no `status=` attribute
- [x] 3.3 Re-point `ARC-039`'s `addresses:` links from `REQ-475`/`REQ-476` to the four successors, and name the report shape in its body
- [x] 3.4 Re-point `TST-045` and `TST-046`'s `verifies:` links to the successors whose scenarios their cases exercise

## 4. Verify

- [x] 4.1 `openspec validate --strict` passes for the change, and after archiving no `>500 characters` info remains for `traceable-item-supersession` (four requirements, none long)
- [x] 4.2 Spec↔index diff clean: the two withdrawn titles are gone from the mirror's live items, the four added titles are present, and no mirror item is unmatched except the permitted `REQ-284`
- [x] 4.3 `antora-tracer validate antora-playbook.yml` reports no errors; `lint antora-playbook.yml` is unchanged
- [x] 4.4 `node examples/run-example.js` and `npx antora antora-playbook.yml` succeed, with all four requirements rendering and covered in the design and test matrices, and `REQ-475`/`REQ-476` rendered as superseded
