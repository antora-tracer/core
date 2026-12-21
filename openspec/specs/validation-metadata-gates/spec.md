# validation-metadata-gates Specification

## Purpose
Let a workflow validation rule state the obligation a status carries precisely — which relation, to which role, and carrying which attribute values — so a project's own discipline about item metadata is checkable by configuration rather than by prose.

## Requirements

### Requirement: `requiresRoles` keeps its meaning beside the new rule

A rule SHALL be able to declare `requiresRoles` and `requiresRelations` together, and each SHALL be evaluated independently. A status with no rule, or a rule declaring neither key, SHALL impose no gate. An item whose status declares no rule SHALL be unaffected by any gate.

#### Scenario: Both keys are evaluated

- **WHEN** a rule declares `requiresRoles: [use_case]` and a `requiresRelations` entry that the item does not satisfy
- **THEN** validation SHALL report the unmet `requiresRelations` obligation and SHALL NOT report an unmet `requiresRoles` obligation for the same item

#### Scenario: Relation-agnostic rules are unchanged

- **WHEN** a rule declares only `requiresRoles`
- **THEN** its behaviour SHALL be identical to the behaviour before this change

### Requirement: requiresRelations states a relation obligation and how it is met

The configuration SHALL accept `requiresRelations` on `validation.<role>.<status>`, a list of entries each naming a `relation`, a `role`, and optionally an `attributes` object. For every item at that status, the rule SHALL be satisfied when at least one relation of that name exists whose other endpoint has the named role and whose attributes match every value the entry lists. Absent `attributes`, the related item's attributes SHALL NOT be matched against.

#### Scenario: A satisfied gate passes

- **WHEN** `validation.requirement.approved.requiresRelations` requires `refines` to a `requirement` whose `level` is `platform`
- **AND** an approved requirement declares `refines:REQ-001[]` and `REQ-001` has `level=platform`
- **THEN** validation SHALL report no unmet rule for that item

#### Scenario: A related item of the wrong role fails the gate

- **WHEN** the only relation of the named type points at an item of a different role
- **THEN** validation SHALL report the unmet rule

#### Scenario: A related item whose vocabulary differs fails the gate

- **WHEN** the related item has the named role but its attribute holds a different value
- **THEN** validation SHALL report the unmet rule

#### Scenario: Every listed value must match

- **WHEN** an entry lists two attribute values and the related item matches only one
- **THEN** validation SHALL report the unmet rule

### Requirement: An undeclared relation or role in a requiresRelations entry fails configuration loading

A `requiresRelations` entry naming a relation type the configuration does not declare, or a role it does not declare, SHALL fail configuration loading, naming the rule and the offending name.

#### Scenario: An undeclared relation is rejected at load

- **WHEN** a `requiresRelations` entry names a relation type the configuration does not declare
- **THEN** configuration loading SHALL fail naming the rule and the relation

#### Scenario: An undeclared role is rejected at load

- **WHEN** a `requiresRelations` entry names a role the configuration does not declare
- **THEN** configuration loading SHALL fail naming the rule and the role

### Requirement: An unmet requiresRelations obligation is reported with the item's identity and location

An unmet rule SHALL be reported with the item's identifier, its role and status, and its source location.

#### Scenario: A missing relation fails the gate

- **WHEN** an approved requirement declares no relation of the named type
- **THEN** validation SHALL report the unmet rule naming the item and its source location

#### Scenario: An unmet rule names the item's role and status

- **WHEN** an approved requirement's `requiresRelations` obligation is unmet
- **THEN** the report SHALL name the item's role and status alongside its identifier
