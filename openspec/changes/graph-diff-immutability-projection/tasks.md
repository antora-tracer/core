# Tasks

No source change: the behaviour ships in 0.42.0. These tasks record the delta that
was missing and the verification behind each scenario, run 2026-12-20 against
`lib/src` built from `src/` at `d72de4c`.

## 1. The delta

- [x] 1.1 Write `specs/graph-diff/spec.md` with the two added requirements — the in-place-edit projection and the snapshot baseline — under `## ADDED Requirements`
- [x] 1.2 State the projection's three exclusions as scenarios: a superseded item, a metadata-only change, and an item outside a baselined state
- [x] 1.3 State the advisory contract as a scenario: the violations do not change the exit status
- [x] 1.4 State the baseline-input contract as scenarios: a snapshot stands in, both forms are a usage error, neither is a usage error

## 2. Verification against the shipped implementation

Bed: `/tmp/immut/` with `traceability.yml` declaring `workflow.requirement.baselined: [approved]`, a baseline item, and three variants of it.

- [x] 2.1 A baselined item whose `content` changed is reported with `content` among its changed fields — `diff --from a --to b` prints the section, exit 0
- [x] 2.2 A superseded item is not reported — the `supersedes` variant prints no section
- [x] 2.3 A metadata-only change is not reported — the `owner="bob"` variant prints no section
- [x] 2.4 An item outside a baselined state is not reported — `baselined: [draft]` prints no section for an `approved` item
- [x] 2.5 A configuration declaring no `baselined` prints no section
- [x] 2.6 `--json` carries `violations` beside the delta: `{"violations":[{"id":"REQ-001","role":"requirement","changedFields":["content"]}],"itemCount":1}`
- [x] 2.7 Violations do not change the exit status — the reported case exits 0
- [x] 2.8 A `serializeSnapshot` baseline reports the same violation via `--baseline snapshot.json --to b`, and reports none for the superseded variant
- [x] 2.9 Both `--from` and `--baseline` exit 2 with `Use either --from <dir> or --baseline <snapshot.json>, not both`
- [x] 2.10 Neither `--from` nor `--baseline` exits 2 with `Provide --from <dir> or --baseline <snapshot.json>`

## 3. Close-out

- [x] 3.1 Confirm the main `graph-diff` spec carries no immutability obligation before this change — `grep -c immutab openspec/specs/graph-diff/spec.md` returns 0
- [x] 3.2 Archive the change so the delta folds into `openspec/specs/graph-diff/spec.md`
