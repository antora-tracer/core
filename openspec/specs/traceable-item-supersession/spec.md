# traceable-item-supersession

## Purpose

Traceable items may explicitly supersede predecessor items. Superseded items are omitted from current-state matrices, while functional links that still target them remain visible and are identified for review.

## Requirements

### Requirement: A successor declares a supersedes relationship
When a traceable item replaces another item, the successor SHALL declare a `supersedes` relationship to the predecessor.

#### Scenario: One successor replaces one predecessor
- **WHEN** REQ-043 declares `supersedes:REQ-042[]`
- **THEN** the graph SHALL contain `REQ-043 supersedes REQ-042`

#### Scenario: One predecessor is split into multiple successors
- **WHEN** REQ-043 and REQ-044 each supersede REQ-042
- **THEN** REQ-042 SHALL have both REQ-043 and REQ-044 as direct successors

#### Scenario: One successor merges multiple predecessors
- **WHEN** REQ-045 supersedes REQ-041 and REQ-042
- **THEN** both REQ-041 and REQ-042 SHALL have REQ-045 as a direct successor

### Requirement: The reverse superseded_by relationship is derivable
When a successor declares a `supersedes` relationship, the predecessor's `superseded_by` relationship SHALL be derivable from the graph.

#### Scenario: Reverse relationship is queryable
- **WHEN** REQ-043 declares `supersedes:REQ-042[]`
- **THEN** `REQ-042 superseded_by REQ-043` SHALL be queryable

### Requirement: Superseded state is derived from relationships
An item SHALL be effectively superseded when at least one valid incoming `supersedes` relationship targets it.

#### Scenario: Incoming supersedes relationship determines state
- **WHEN** REQ-043 supersedes REQ-042
- **THEN** REQ-042 SHALL be effectively superseded
- **AND** REQ-043 SHALL remain current unless another item supersedes it

### Requirement: Orphaned state is derived from supersession and functional links
An effectively superseded item SHALL be considered orphaned when no functional (non-history) relationship involves it at either endpoint. A functional link counts whether the superseded item is the relationship's stored source or its stored target.

#### Scenario: Superseded with no functional links is orphaned
- **WHEN** REQ-043 supersedes REQ-042
- **AND** no functional relationship involves REQ-042
- **THEN** REQ-042 SHALL be orphaned

#### Scenario: Superseded but still referenced is not orphaned
- **WHEN** REQ-043 supersedes REQ-042
- **AND** ARC-001 declares `addresses:REQ-042[]`
- **THEN** REQ-042 SHALL NOT be orphaned

#### Scenario: Superseded item as the stored source of a functional link is not orphaned
- **WHEN** REQ-043 supersedes REQ-042
- **AND** a test authors `verifies:REQ-042[]`, storing a relationship whose source is REQ-042
- **THEN** REQ-042 SHALL NOT be orphaned

#### Scenario: History links alone leave an item orphaned
- **WHEN** REQ-043 supersedes REQ-042
- **AND** the only relationship involving REQ-042 is `REQ-043 supersedes REQ-042`
- **THEN** REQ-042 SHALL be orphaned

#### Scenario: Non-superseded items are never orphaned
- **WHEN** an item is not superseded
- **THEN** the item SHALL NOT be orphaned, regardless of incoming links

### Requirement: Invalid supersession structures are rejected
If the supersession graph contains a self-reference, duplicate relationship, or cycle, then validation SHALL report an error.

#### Scenario: Self-supersession is invalid
- **WHEN** REQ-042 declares `supersedes:REQ-042[]`
- **THEN** validation SHALL report an error

#### Scenario: Supersession cycle is invalid
- **WHEN** REQ-043 supersedes REQ-042 and REQ-042 supersedes REQ-043
- **THEN** validation SHALL report a supersession-cycle error

### Requirement: Current-state matrices omit superseded items
When a current-state matrix is generated, the system SHALL omit effectively superseded items from both rows and columns by default.

#### Scenario: Superseded row is omitted
- **WHEN** REQ-043 supersedes REQ-042
- **AND** a matrix uses requirements as rows
- **THEN** REQ-042 SHALL NOT appear as a row

#### Scenario: Superseded column item is omitted
- **WHEN** ARC-043 supersedes ARC-042
- **AND** a matrix uses designs as columns
- **THEN** ARC-042 SHALL NOT appear in a matrix cell

### Requirement: Functional links to superseded items remain visible
When a relationship macro renders a functional relationship targeting a superseded item, the system SHALL retain the relationship and identify it as requiring review, naming every direct successor.

#### Scenario: Design link requires review
- **WHEN** DES-007 `addresses` REQ-042
- **AND** REQ-043 supersedes REQ-042
- **THEN** DES-007's relationship view SHALL still list REQ-042
- **AND** it SHALL mark the relationship as requiring review
- **AND** it SHALL name REQ-043 as a direct successor

### Requirement: History links are excluded from review worklists
Supersession history relationships SHALL NOT be classified as stale functional links.

#### Scenario: Valid supersedes link is not reported as suspect
- **WHEN** REQ-043 supersedes REQ-042
- **THEN** `REQ-043 supersedes REQ-042` SHALL NOT be included in the stale-link worklist

### Requirement: Superseded item blocks link to successors
When a superseded item's source block is rendered, the system SHALL display a superseded marker that links to every direct successor.

#### Scenario: Superseded block lists multiple successors
- **WHEN** REQ-043 and REQ-044 supersede REQ-042
- **THEN** the rendered REQ-042 block SHALL show a superseded marker
- **AND** the marker SHALL link to both REQ-043 and REQ-044

### Requirement: CLI reports supersession impact
When a supersession check is requested, the CLI SHALL report direct successors and every functional relationship requiring review, listing the item that still points at the superseded one regardless of which endpoint the relationship stores as its source.

#### Scenario: Direct impact report
- **WHEN** `antora-tracer supersession check REQ-042` runs
- **AND** REQ-043 supersedes REQ-042
- **AND** DES-007 still `addresses` REQ-042
- **THEN** the output SHALL name REQ-043 as a successor
- **AND** SHALL report DES-007 and its `addresses` relation as requiring review

#### Scenario: Source-side functional link is listed for review
- **WHEN** a test authors `verifies:REQ-042[]`, storing REQ-042 as the relationship's source
- **AND** REQ-043 supersedes REQ-042
- **THEN** `supersession check REQ-042` SHALL list the test's link under "Functional links requiring review"

#### Scenario: Optional transitive impact report
- **WHEN** `antora-tracer supersession check REQ-042 --impact` runs
- **THEN** the output SHALL include the transitive impact returned by the graph's impact analysis

### Requirement: Supersession checks do not modify source files
When a supersession check is requested, the CLI SHALL NOT modify any source file.

#### Scenario: Source remains unchanged
- **WHEN** `antora-tracer supersession check REQ-042` runs
- **THEN** every AsciiDoc source file SHALL remain byte-for-byte unchanged

### Requirement: Validation warns about stale functional links
When a functional relationship involves an effectively superseded item at either endpoint, validation SHALL emit a non-blocking warning naming the item that still points at the superseded one, the relation type, the predecessor, and all direct successors.

#### Scenario: Advisory warning names affected items
- **WHEN** DES-007 `addresses` REQ-042
- **AND** REQ-043 supersedes REQ-042
- **THEN** validation SHALL warn that DES-007's `addresses` relation requires review
- **AND** SHALL name REQ-042 and REQ-043
- **AND** SHALL NOT fail validation solely because of this warning

#### Scenario: Warning covers a link stored with the superseded item as source
- **WHEN** TST-008 authors `verifies:REQ-042[]`, storing REQ-042 as the relationship's source
- **AND** REQ-043 supersedes REQ-042
- **THEN** validation SHALL warn that the relation requires review
- **AND** SHALL name REQ-042 and REQ-043

### Requirement: Superseded items and links can be hidden
The system SHALL support a display-only `renderSuperseded` option. When set to false, superseded item blocks and the `supersedes`-related links in their successors SHALL be omitted from rendered output, without affecting the graph or matrices.

#### Scenario: Rendering suppressed
- **WHEN** `renderSuperseded` is false
- **AND** REQ-042 is superseded by REQ-043
- **THEN** the REQ-042 block SHALL NOT appear in rendered output
- **AND** the `supersedes:REQ-042[]` link in REQ-043 SHALL NOT render

#### Scenario: Default renders superseded items
- **WHEN** `renderSuperseded` is unset
- **THEN** superseded items and their links SHALL render as before

#### Scenario: Graph and matrices are unaffected
- **WHEN** `renderSuperseded` is false
- **THEN** the graph SHALL still contain the superseded item
- **AND** current-state matrices SHALL still omit it (unchanged behaviour)

### Requirement: Dangling history links are advisory
A dangling link whose type is `supersedes` or `superseded_by` SHALL be reported as an advisory worklist item, not a validation error. A dangling link of any other type SHALL remain a validation error.

#### Scenario: Dangling history link is not an error
- **WHEN** REQ-219 declares `supersedes:REQ-129[]`
- **AND** REQ-129 does not exist in the graph
- **THEN** validation SHALL NOT fail
- **AND** the link SHALL be reported in the dangling-reference worklist

#### Scenario: Dangling functional link is an error
- **WHEN** ARC-001 declares `addresses:REQ-999[]`
- **AND** REQ-999 does not exist in the graph
- **THEN** validation SHALL report an error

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
