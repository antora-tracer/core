## Why

Two behaviours ship and are covered by tests, but no requirement in `openspec/specs/` states them. Measured at `0.44.0`:

- **The implicit same-role supersession pair is unspecified.** `ConfigLoader.maySupersede()` (`src/config/TraceabilityConfig.ts:1382`) makes `supersedes`/`superseded_by` available to every role, same-role only, and needs no `relations` entry; a role withdraws by declaring a `workflow` whose states exclude `superseded`. `grep -rin 'implicit' openspec/specs/*/spec.md` returns nothing, so the rule is recorded only by a code comment. `test/implicit-supersession.test.ts` asserts it in 13 cases, and the example site's test item for that file (`TST-045`) carries no `verifies:` link because there is no requirement to name.
- **`supersession check --inherited` is unspecified.** `TraceabilityGraph.linkInheritance()` (`src/TraceabilityGraph.ts:484`) classifies each functional link of a superseded item as inherited by a successor or as requiring a decision, and `src/cli.ts:1955` prints the classification, adding an `inherited` array under `--json`. `grep -rin 'inherited\|carrier' openspec/specs/*/spec.md` returns nothing for this surface, so five test cases (`test/supersession-inherited.test.ts`) and `TST-046` cover behaviour no requirement describes.

Both behaviours belong to a capability this project already specifies — `traceable-item-supersession` states the supersession relation and the CLI's impact report — so this change completes that capability rather than adding a new one. No implemented behaviour changes.

## What Changes

- **The supersession relation is implicit and same-role for every role that admits the superseded state.** It needs no `relations` entry, and a role withdraws by declaring a `workflow` whose states exclude `superseded`; a role with no `workflow` entry keeps it. While at least one role admits the pair, `supersedes` and `superseded_by` count among the declared relation types and resolve as each other's inverse, and authoring `superseded_by` stores the canonical `supersedes` edge with flipped endpoints.
- **`supersession check --inherited` classifies each functional link** of a superseded item as inherited — a successor carries an edge of the same relation type to the same other endpoint — or as requiring a decision when no successor carries it. The human output shows the verdict and the carrying successors per link and summarises how many links require a decision; `--json` carries the classification as an `inherited` array. Without the flag the command's output is unchanged.

## Capabilities

### Modified Capabilities

- `traceable-item-supersession`: the supersession relation is implicit per role with a workflow-based withdrawal, and the supersession check classifies links by inheritance.

## Impact

- `openspec/specs/traceable-item-supersession/spec.md` — two requirements added; no existing requirement changes.
- `examples/tracer/modules/requirements/pages/index.adoc` — the two requirements mirrored as items.
- `examples/tracer/modules/ROOT/pages/explanation/architecture.adoc` — `ARC-039` addresses them and describes the rule.
- `examples/tracer/modules/ROOT/pages/self-traceability/test-plan.adoc` — `TST-045` and `TST-046` gain the `verifies:` links they could not carry.
- No `src/` or `test/` change: the behaviour is implemented and already covered.
