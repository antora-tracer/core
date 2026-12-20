## 1. Spec the implicit same-role supersession pair

- [x] 1.1 Write the requirement and its scenarios in `specs/traceable-item-supersession/spec.md`, stating availability without a `relations` entry, same-role scope, and the workflow-based withdrawal
- [x] 1.2 Verify every clause against `ConfigLoader.maySupersede` and `hasImplicitSupersession` (`src/config/TraceabilityConfig.ts:1382`, `:1516`): a role with no workflow keeps the pair, a workflow declaring states without `superseded` withdraws it
- [x] 1.3 Verify the declared-type clauses against the three read sites (`getInverseType`, `isRelationType`, `getDeclaredRelationTypes`) so the requirement claims exactly what those helpers do
- [x] 1.4 Verify the canonicalization clause against `test/implicit-supersession.test.ts`: `superseded_by` canonicalizes to `supersedes` with flipped endpoints, and does not canonicalize once every role withdrew

## 2. Spec the inherited classification

- [x] 2.1 Write the requirement and its scenarios, stating the carrier rule (same relation type to the same other endpoint), the storage-direction independence, the human table plus decision count, and the `--json` array
- [x] 2.2 Verify the carrier rule against `TraceabilityGraph.linkInheritance` (`src/TraceabilityGraph.ts:484`) and the output shape against `src/cli.ts:1955`
- [x] 2.3 Verify the unchanged-without-flag clause against the existing `supersession check` path and the `CLI reports supersession impact` requirement it already satisfies

## 3. Mirror and wire in the example site

- [x] 3.1 Allocate the next `REQ` IDs with `antora-tracer next-id` and mirror both requirements as items in `examples/tracer/modules/requirements/pages/index.adoc`, body text copied from the spec
- [x] 3.2 Add the two IDs to `ARC-039`'s `addresses` list and describe the implicit pair and the classification in its body
- [x] 3.3 Replace the "no requirement states this behaviour" note in `TST-045` and `TST-046` with the `verifies:` links the requirements now provide

## 4. Verify

- [x] 4.1 `antora-tracer validate antora-playbook.yml` reports no errors and the item and relationship counts grow as expected
- [x] 4.2 `antora-tracer lint antora-playbook.yml` is unchanged: the standing `constraint` warning and the two `relation-type-unused` infos
- [x] 4.3 `node examples/run-example.js` regenerates the Neo4j CSVs and `npx antora antora-playbook.yml` builds, with both requirements rendering and appearing in the requirements-to-design and requirements-to-tests matrices
- [x] 4.4 `openspec validate --strict` passes for the change, and the archive folds the two requirements into `openspec/specs/traceable-item-supersession/spec.md` without altering an existing requirement
