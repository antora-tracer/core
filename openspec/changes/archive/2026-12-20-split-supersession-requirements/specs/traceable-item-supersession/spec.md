## REMOVED Requirements

### Requirement: Supersession is implicit for every role that admits the superseded state

### Requirement: The supersession check classifies inherited links

## ADDED Requirements

### Requirement: Supersession is implicit and same-role, withdrawn by the workflow

The `supersedes` and `superseded_by` relation types SHALL be available to every declared role without a `relations` entry, and SHALL connect items of the same role only.
A role SHALL withdraw from the pair when its `workflow` entry declares states and `superseded` is not among them; a role with no `workflow` entry, or a `workflow` that declares no states, SHALL keep the pair.

#### Scenario: A role with no workflow supersedes itself

- **WHEN** a role declares no `workflow` entry
- **AND** no `relations` entry declares `supersedes`
- **AND** an item of that role authors `supersedes:SAME-ROLE-ID[]`
- **THEN** the graph SHALL contain that `supersedes` edge

#### Scenario: A declared superseded state keeps the pair

- **WHEN** a role's `workflow` declares `states: [draft, approved, superseded]`
- **THEN** an item of that role SHALL be able to author `supersedes` and `superseded_by`

#### Scenario: A workflow without the superseded state withdraws the pair

- **WHEN** a role's `workflow` declares `states: [open, closed, rejected]`
- **THEN** an item of that role SHALL NOT be able to author `supersedes` or `superseded_by`

#### Scenario: The pair is same-role only

- **WHEN** two different roles both admit the pair
- **AND** an item of one authors `supersedes:ITEM-OF-THE-OTHER-ROLE[]`
- **THEN** the relation SHALL be rejected as not allowed between those roles

### Requirement: The implicit pair counts as a declared relation type and canonicalizes to the primary edge

The pair SHALL count as a declared relation type while at least one declared role admits it: `supersedes` and `superseded_by` SHALL resolve as each other's inverse, and both names SHALL count as declared when a configured reference is checked against the declared set.
Authoring `superseded_by` SHALL store the canonical `supersedes` edge with flipped endpoints, as a declared reverse name canonicalizes to its primary; a role that has withdrawn SHALL NOT canonicalize.

#### Scenario: Both names count as declared while the pair is live

- **WHEN** at least one declared role admits the pair
- **THEN** `supersedes` and `superseded_by` SHALL resolve as each other's inverse
- **AND** both SHALL be reported among the declared relation types

#### Scenario: The pair is absent once every role withdraws

- **WHEN** every declared role's `workflow` excludes `superseded`
- **THEN** neither `supersedes` nor `superseded_by` SHALL count as a declared relation type

#### Scenario: The reverse name canonicalizes to the primary edge

- **WHEN** an item authors `superseded_by:SUCCESSOR-IDS[]` and its role admits the pair
- **THEN** the stored edge SHALL be the canonical `supersedes` edge with the endpoints flipped
- **AND** no `superseded_by`-typed edge SHALL be stored

#### Scenario: A withdrawn role does not canonicalize

- **WHEN** every declared role's `workflow` excludes `superseded`
- **AND** an item authors `superseded_by:SAME-ROLE-ID[]`
- **THEN** the stored edge SHALL NOT be the canonical `supersedes` edge

### Requirement: The supersession check classifies each link by its carrier

When a supersession check is requested with `--inherited`, the CLI SHALL classify each functional link of the superseded item by its relation type and its other endpoint, and SHALL NOT depend on which endpoint the relationship stores as its source.
A link SHALL count as inherited, naming the successors that carry it, when at least one successor holds a relationship of the same type to that same other endpoint; otherwise it SHALL be classified as requiring a decision.

#### Scenario: A successor carrying the link marks it inherited

- **WHEN** REQ-042 is superseded by REQ-043
- **AND** DES-007 `addresses` REQ-042
- **AND** REQ-043 also `addresses` DES-007
- **THEN** `supersession check REQ-042 --inherited` SHALL classify that link as inherited
- **AND** SHALL name REQ-043 among its carriers

#### Scenario: A link no successor carries requires a decision

- **WHEN** DES-007 `addresses` REQ-042
- **AND** REQ-043 supersedes REQ-042 without carrying a link to DES-007
- **THEN** the classification SHALL mark the link as requiring a decision

#### Scenario: A live item pointing at the superseded one requires a decision

- **WHEN** a test still authors `verifies:REQ-042[]` and no successor verifies that test
- **THEN** the classification SHALL mark that link as requiring a decision

### Requirement: The classification report names each verdict and its carriers

The human output SHALL present the verdict and the carrying successors for each link and SHALL report how many links require a decision.
With `--json`, the document SHALL carry the classification as an `inherited` array whose entries name the item that still points at the superseded one, the relation type, the verdict, and the carriers.
Without `--inherited`, the command SHALL report the functional links as it did before the flag existed.

#### Scenario: The verdict and its carriers are machine-readable

- **WHEN** `supersession check REQ-042 --inherited --json` runs
- **THEN** the document SHALL carry an `inherited` array
- **AND** each entry SHALL name the other endpoint, the relation type, the verdict, and the carriers

#### Scenario: The unclassified report is unchanged without the flag

- **WHEN** `supersession check REQ-042` runs without `--inherited`
- **THEN** the output SHALL list the functional links requiring review as before
- **AND** the JSON document SHALL carry no `inherited` field
