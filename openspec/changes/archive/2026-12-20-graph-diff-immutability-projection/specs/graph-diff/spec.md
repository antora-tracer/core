## ADDED Requirements

### Requirement: The diff reports baselined items edited in place

The `diff` command SHALL report, alongside the item and relationship delta, each item
that was in a state named by `workflow.<role>.baselined` in the baseline graph, whose
`content` or `title` differs in the current graph, and that no item supersedes in the
current graph. The report SHALL name the item, its role, and the changed body fields.
The projection SHALL be advisory: it SHALL NOT change the command's exit status, and a
configuration that declares no `baselined` state SHALL yield no violations.

#### Scenario: a baselined item's body change is reported

- **WHEN** `REQ-005` is in a state named by `workflow.requirement.baselined` in the baseline graph
- **AND** its `content` differs in the current graph
- **AND** no item supersedes it
- **THEN** the report SHALL list `REQ-005` with `content` among its changed fields

#### Scenario: a superseded item is not reported

- **WHEN** `REQ-005` is baselined in the baseline graph and its body differs in the current graph
- **AND** an item supersedes `REQ-005` in the current graph
- **THEN** the report SHALL NOT list `REQ-005`

#### Scenario: a metadata-only change is not reported

- **WHEN** a baselined item's `attributes` or `tags` differ between the graphs
- **AND** its `content` and `title` are unchanged
- **THEN** the report SHALL NOT list that item

#### Scenario: an item outside a baselined state is not reported

- **WHEN** an item's body differs between the graphs
- **AND** its baseline status is not named by `workflow.<role>.baselined`
- **THEN** the report SHALL NOT list that item

#### Scenario: no baselined state is configured

- **WHEN** the configuration declares no `workflow.<role>.baselined`
- **THEN** the report SHALL list no violations

#### Scenario: JSON output carries the violations

- **WHEN** `antora-tracer diff --from docs-v1 --to docs-v2 --json` runs
- **THEN** the JSON object SHALL carry the delta's items and relationships
- **AND** SHALL carry the violations under a `violations` field

#### Scenario: violations do not change the exit status

- **WHEN** the report lists one or more violations
- **THEN** the command SHALL exit 0

### Requirement: A graph snapshot may stand in for the baseline sources

The `diff` command SHALL accept a JSON graph snapshot as the baseline in place of a
source directory, so a published artifact is comparable without a checkout. `--from`
and `--baseline` SHALL be mutually exclusive, and exactly one of them SHALL be
required.

#### Scenario: a snapshot is the baseline

- **WHEN** `antora-tracer diff --baseline snapshot.json --to docs-v2` runs
- **THEN** the delta SHALL be computed between the snapshot and the scanned sources

#### Scenario: the snapshot form reports violations the same way

- **WHEN** the baseline is a snapshot
- **AND** a baselined item's body changed with no successor
- **THEN** the report SHALL list that item

#### Scenario: both baseline forms are given

- **WHEN** `--from` and `--baseline` are both supplied
- **THEN** the command SHALL fail with a usage error

#### Scenario: no baseline is given

- **WHEN** neither `--from` nor `--baseline` is supplied
- **THEN** the command SHALL fail with a usage error
