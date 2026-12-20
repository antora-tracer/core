## MODIFIED Requirements

### Requirement: Matrix definitions filter rows by item metadata

A matrix definition MAY specify a row filter expression. The matrix SHALL include only current items of the configured row role for which the expression evaluates to true. If no row filter is configured, row selection SHALL remain unchanged. The expression SHALL support status equality/inequality, tag membership tests, and attribute equality/inequality tests on any attribute the item declares, combined with logical `and`, `or`, `not`, and parentheses. Evaluation SHALL NOT execute arbitrary code.

For an attribute test, the item SHALL match equality when it declares that attribute with that value and SHALL NOT match when it does not declare the attribute; it SHALL match inequality when it declares a different value or declares no such attribute.

#### Scenario: Select rows by status and tag
- **WHEN** a matrix row filter requires status `approved` and membership of tag `security`
- **AND** a current row item has that status and tag
- **THEN** the item SHALL appear as a matrix row

#### Scenario: Select rows by a declared attribute
- **WHEN** a matrix row filter requires `level` to equal `platform`
- **AND** a current row item declares `level="platform"`
- **THEN** the item SHALL appear as a matrix row

#### Scenario: Exclude rows by a declared attribute
- **WHEN** a matrix row filter requires `level` to equal `platform`
- **AND** a current row item declares `level="component"`
- **THEN** the item SHALL NOT appear as a matrix row

#### Scenario: An absent attribute does not match equality
- **WHEN** an attribute test requires `level` to equal `platform`
- **AND** a current row item declares no `level` attribute
- **THEN** the item SHALL NOT appear as a matrix row

#### Scenario: An absent attribute matches inequality
- **WHEN** an attribute test requires `level` not to equal `platform`
- **AND** a current row item declares no `level` attribute
- **THEN** the item SHALL appear as a matrix row

#### Scenario: Attribute and status predicates combine
- **WHEN** a row filter combines a status predicate with an attribute predicate using `and`
- **THEN** only items satisfying both SHALL appear as rows

#### Scenario: Exclude rows that do not satisfy the expression
- **WHEN** a current row item does not satisfy the configured filter expression
- **THEN** the item SHALL NOT appear as a matrix row

#### Scenario: Preserve default row selection
- **WHEN** a matrix definition has no row filter
- **THEN** all current items with the configured row role SHALL remain eligible as rows

#### Scenario: Reject invalid filter expressions
- **WHEN** a matrix definition contains an invalid or unsupported row filter expression
- **THEN** configuration validation SHALL report the matrix name and filter error
- **AND** the expression SHALL NOT be executed as code
