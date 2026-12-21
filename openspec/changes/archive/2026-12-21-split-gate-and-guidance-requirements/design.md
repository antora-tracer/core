## Context

`2026-12-20-metadata-aware-configuration` specified `requiresRelations` as one requirement, and `2026-12-20-role-guidance-merge-and-metadata-report` added the vocabulary field to the `role-guidance` report in one requirement. Both exceeded the 500-character limit `openspec` checks, and in both the length comes from the same cause: one paragraph carries what a surface declares, when it fails, and what it reports.

The read sites are already separate. `requiresRelations` matching is `TraceabilityGraph.matchesRelationObligation` (`src/TraceabilityGraph.ts:966`) reached through `getRelatedByType` (`:947`); its load-time rejection is `TraceabilityConfig`'s validation of `validation.<role>.<status>` (`src/config/TraceabilityConfig.ts:919-999`); its diagnostic is the `errors.push` in the graph's workflow-gate loop (`:926`). The `role-guidance` command's prose path, its `--json` path, and the `roleGuidance-not-found` path (`src/cli.ts:1306-1348`) are three branches of one action, and the JSON shape is built from `roleVocabulary` (`:1291`).

## Goals / Non-Goals

**Goals**

- One obligation per requirement, so a consumer traces a behaviour to its design and its tests.
- Keep every scenario, and keep each clause's wording.
- Follow the recorded split procedure (`2026-08-23-split-shall-not-requirements`, `2026-12-20-split-supersession-requirements`): successors supersede the predecessor, and the links that pointed at it are re-pointed.

**Non-Goals**

- Changing any implemented behaviour; no source file is edited.
- Splitting the other 17 long requirements. Only the two that bundle obligations with different carriers are split; the rest state one rule whose length is its examples.
- Keeping `REQ-268`/`REQ-473` as live items: their headings are withdrawn, so they become history.

## Decisions

### The gate requirement splits by carrier: matching, loading, reporting

Three questions with three different code owners. *Does the obligation hold?* is a graph question — `matchesRelationObligation` compares the other endpoint's role and looks up each listed attribute in `item.attributes`, so the requirement's "every value the entry lists" and "absent `attributes` is not matched against" describe that function. *Is the entry expressible?* is a configuration question — `TraceabilityConfig` fails loading when the entry names a relation outside `relations` or a role outside `roles`, naming the rule and the name. *What does a violation look like?* is a diagnostic question — the message names the item's id, role, status, and source location, then the relation and related role. A future change to the diagnostic's wording should not invalidate the matching rule.

The predecessor's `A missing relation fails the gate` scenario moves to the reporting requirement: its observable is the reported obligation, not the matching rule, and the matching requirement keeps three scenarios that fail for the other reasons.

One scenario is new — the report naming the item's role and status. Both halves of that sentence were already in the predecessor's text and are printed by the diagnostic, but no scenario asserted them; a clause no scenario pins is exactly what a split should not preserve silently.

### The guidance requirement splits by output contract: command, JSON, absence

*What does the command do?* is the command and its prose lines. *What does the machine-readable report contain?* is the `--json` object — its `role` and `page`, the `idPrefix` and `metadata` fields that are present only when the configuration declares them, and the `content` field `--content` adds. Those four fields are one contract a consumer parses, and they change together. *What happens with no guidance in the chain?* is the `role-guidance-not-found` path, which is checked before the vocabulary is read, and which the last requirement states together with the pointer to `role-metadata`.

Splitting the JSON object from the `--content` flag would separate a report from one of its own fields; the vocabulary field and the `--content` field are the same object's contract, so they stay together.

### REMOVED plus ADDED, not MODIFIED

A MODIFIED block replaces a requirement wholesale and `openspec` refuses one that drops a scenario the current spec still has. Every scenario survives each split, but not under its old requirement: the load-time and reporting scenarios leave the matching requirement, and the no-guidance and JSON scenarios leave the command requirement. Expressed as MODIFIED, a delta could only repeat those scenarios under both halves, leaving the spec with each of them twice. Both precedents used REMOVED plus ADDED for the same reason.

### Two capabilities in one change

Both splits are the same edit for the same reason, they share one mirror pass and one verification pass, and the deltas total eight — under the ten-delta threshold. One change keeps the precedent's structure (`2026-12-20-role-guidance-merge-and-metadata-report` also spanned two capabilities) without a second set of proposal and task files describing half of one intent.

### The mirror is split with the feature

`REQ-268` and `REQ-473` are already referenced, so they are kept as history and their successors declare `supersedes`. Re-pointing is what the precedents did. `ARC-047` addresses `REQ-268` for authoring guidance and `ARC-049` addresses `REQ-473` for workflow gates; each moves its `addresses:` link to the successors of the requirement it covered. The test-plan cases that `verifies:` those IDs move with the scenarios they exercise. A superseded item that keeps no functional referrer is the normal end state.

## Risks / Trade-offs

- **Six items where there were two.** The predecessors stay in the index as history; the graph gains four live rows, which is what makes the matrices informative.
- **A split can lose the whole.** Mitigation: `ARC-047` and `ARC-049` each still describe their mechanism as one thing, so the design keeps the whole the requirements divide.
- **Nothing fails if a successor drifts from the code.** The successors keep the `verifies:` links, so a behaviour change that leaves one stale shows up as a test under a mismatched requirement.
