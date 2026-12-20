## Why

`baselined-item-immutability` shipped the rule that reports a baselined item edited
in place, and its proposal declared two capability deltas. Only one was written:
`specs/baselined-item-immutability/`. No `graph-diff` delta was ever authored, so
the main `graph-diff` spec records nothing about the projection the `diff` command
now computes or the `--baseline` input it accepts. The behaviour is shipped, tested,
and released in 0.42.0; the specification is what is missing.

The gap is the exact failure the archived change exists to catch, one level up: a
capability changed while its recorded meaning stayed put. This change records the
delta that should have travelled with it, and nothing else.

## What Changes

- **Record the in-place-edit projection on `diff`.** The command already computes
  `immutabilityViolations` and prints it as a `Baselined items edited in place`
  section, and carries it in `--json` under `violations`. The spec gains the
  obligation, its three exclusion rules (superseded, metadata-only, not baselined),
  and its advisory status.
- **Record the snapshot baseline.** `diff` already accepts `--baseline
  <snapshot.json>` as an alternative to `--from <dir>`, mutually exclusive with it
  and required in its place. The spec gains the obligation.

No source changes. Every scenario in the delta is verified against the shipped
implementation, and the tasks below record that verification rather than new work.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `graph-diff`: the delta gains a baselined-item immutability projection, and the
  baseline may be a JSON graph snapshot instead of a source directory.

## Impact

- `openspec/specs/graph-diff/spec.md` — the delta in this change folds into it.
- No source, test, or documentation change: `src/GraphDiff.ts`
  (`immutabilityViolations`), `src/cli.ts` (the `diff` command), and
  `test/graph-diff*.test.ts` already implement and cover the behaviour.

## Non-Goals

- Changing the projection's behaviour. This records what ships; a behaviour change
  is a separate change with its own spec delta.
- Backfilling the archived `baselined-item-immutability` change directory. Its own
  delta is folded and its record stays as it was; the missing half is recorded here.
- Promoting the projection from advisory to an error. `DEC-004` permits editing
  typos in place, so the judgment stays with a human.
