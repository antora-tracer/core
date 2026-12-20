## Context

`baselined-item-immutability` declared a `graph-diff` modification and shipped the
behaviour — `immutabilityViolations` in `src/GraphDiff.ts`, wired into the `diff`
command in `src/cli.ts` — but wrote no `graph-diff` delta, so the main spec never
learned it. This change records the shipped behaviour; it is a specification
repair, not a behaviour change.

## Goals

- Record the two obligations the `diff` command already meets: the in-place-edit
  projection and the snapshot baseline.
- State the projection's boundaries as the implementation draws them, so the spec
  and the code cannot drift apart silently.

## Non-Goals

- Any source change. The tasks verify the shipped behaviour; they do not build it.
- Reopening the archived change's own delta.

## Decisions

### The projection is a projection, not a rule of its own

`immutabilityViolations(prev, next, config)` reuses `diffGraphs`' field comparison
and component-qualified identity, and reads supersession from the current graph's
`supersedes` relationships. It reports only `content` and `title` changes
(`BODY_FIELDS`), so a metadata-only edit is outside its scope by construction
rather than by a second exclusion rule. Recording it under `graph-diff` keeps that
relationship visible: the delta is the projection's input, so a change to what the
delta reports changes what the projection can report.

### Advisory, and outside the exit status

`DEC-004` permits editing a typo in place, and the code cannot tell a typo from a
meaning change. The command prints the section and exits 0; `--json` carries the
violations as data so a caller decides. The spec states the exit status explicitly
so a later change cannot quietly promote the finding to an error.

### Both baseline forms accepted, exactly one required

The rule compares graphs, so a git worktree and a published `site-graph` snapshot
are the same input. `--from` and `--baseline` are mutually exclusive and one is
required, which is what makes the CI case — a baseline artifact, not a checkout —
work without a second command.
