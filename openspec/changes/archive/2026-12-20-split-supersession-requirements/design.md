## Context

`2026-12-20-implicit-supersession-and-inherited-check` specified two previously undocumented behaviours as two requirements, both longer than the 500-character limit `openspec` checks. The bundled text came from the behaviours themselves: `ConfigLoader.maySupersede` decides availability and the pair's standing among declared types, and `linkInheritance` decides a verdict while the CLI decides how it is reported.

## Goals / Non-Goals

**Goals**

- One obligation per requirement, so a consumer traces a behaviour to its design and its tests.
- Keep every scenario, and keep each clause's wording.
- Follow the recorded split procedure (`2026-08-23-split-shall-not-requirements`): successors supersede the predecessor, and the links that pointed at it are re-pointed.

**Non-Goals**

- Changing any implemented behaviour; no source file is edited.
- Keeping `REQ-475`/`REQ-476` as live items: their headings are withdrawn, so they become history.

## Decisions

### The split axis is "does the pair exist" versus "what is the pair worth"

Two of the pair's clauses describe when it exists — availability to a role, its same-role scope, and the workflow-based withdrawal — and two describe what it is worth once it exists — its standing among the declared relation types and the canonicalization of its reverse. The first two are answerable from `maySupersede`; the second two only from `getInverseType`, `isRelationType`, and `getDeclaredRelationTypes`, which a lint rule or a matrix reference depends on. Splitting there puts each requirement against one set of read sites.

The classification requirement splits the same way: the carrier rule is a graph question (`linkInheritance`), the verdict's presentation is a CLI question (the table, the decision count, the `--json` array). A future change to the table's columns should not invalidate the rule.

### REMOVED plus ADDED, not MODIFIED

A MODIFIED block replaces a requirement wholesale and `openspec` refuses one that drops a scenario the current spec still has. Every scenario survives the split, but not under its old requirement: the canonicalization and declared-type scenarios leave the availability requirement, and the report scenarios leave the classification requirement. Expressed as MODIFIED, the delta could only repeat those scenarios under both halves, leaving the spec with each of them twice. The precedent used REMOVED plus ADDED for the same reason.

### The mirror is split with the supersession feature

`REQ-475` and `REQ-476` are two commits old and already referenced, so they are kept as history and their successors declare `supersedes`. Re-pointing is what the precedent did: `ARC-039`'s `addresses:` links move to the four successors, and `TST-045`/`TST-046`'s `verifies:` links move with the scenarios they cover. A superseded item that keeps no functional referrer is the normal end state (see `REQ-129`, `REQ-071`, `REQ-174`, `REQ-215`), and its `Source:` line still resolves.

## Risks / Trade-offs

- **Six items where there were two.** The predecessors stay in the index as history (canonical for this repo, per the test-plan's superseded-items rule); the graph gains four live rows, which is what makes the matrices informative.
- **A split can lose the whole.** Mitigation: `ARC-039` still describes the implicit pair as one mechanism and the classification as one report, so the design keeps the whole the requirements divide.
- **Nothing fails if the four requirements drift from the code.** The successors keep the `verifies:` links, so a behaviour change that leaves a requirement stale shows up as a test under a mismatched requirement.
