## MODIFIED Requirements

### Requirement: Guidance resolves through the extends chain

The `roleGuidance` section SHALL merge through the preset `extends` chain per role and per key, with the more-derived configuration overriding the base key by key, the way `roleMetadata` and `relations` merge. A key the more-derived configuration does not name SHALL keep the base value. An `idPrefix` declared as an empty string SHALL resolve to no `idPrefix`, clearing any inherited value; a `page` SHALL keep the value the more-derived configuration declares, and clearing it is not defined.

#### Scenario: merged guidance across two levels

- **WHEN** a preset defines `roleGuidance.requirement` and a project config defines only `roleGuidance.design`
- **THEN** the resolved guidance SHALL include both `requirement` (from the preset) and `design` (from the project)

#### Scenario: overriding one key keeps the other

- **WHEN** a preset defines `roleGuidance.requirement.page` and `roleGuidance.requirement.idPrefix`
- **AND** a project config declares only `roleGuidance.requirement.page`
- **THEN** the resolved guidance for `requirement` SHALL carry the project's page and the preset's `idPrefix`

#### Scenario: an empty idPrefix clears the inherited one

- **WHEN** a preset defines `roleGuidance.requirement.idPrefix` as `REQ`
- **AND** a project config declares `roleGuidance.requirement.idPrefix` as an empty string
- **THEN** the resolved guidance for `requirement` SHALL carry no `idPrefix`
- **AND** the JSON report SHALL omit the `idPrefix` field rather than emit an empty string

#### Scenario: a preset's other roles are untouched

- **WHEN** a project config declares `roleGuidance.design.page` and nothing else
- **THEN** every other role's resolved guidance SHALL equal the preset's

### Requirement: CLI resolves and reports guidance

The CLI SHALL provide a `role-guidance <role>` command that resolves the guidance through the `extends` chain and reports the resolved page path and `idPrefix`.
The command SHALL accept `--json`, and with it SHALL write a single JSON object to standard output containing the role, the resolved page path, the `idPrefix` when one exists, and the role's declared vocabulary (`roleMetadata.<role>`) when one exists; `--content` SHALL add the page body to that object. The vocabulary field SHALL be omitted when the role declares none, and the `idPrefix` field SHALL keep the same rule. Without `--json`, the command SHALL keep printing the prose `page:` and `idPrefix:` lines unchanged.
A role that declares no `roleGuidance` entry anywhere in the chain SHALL be reported as having no guidance, whatever vocabulary it declares; the vocabulary of such a role SHALL be answered by `role-metadata`.

#### Scenario: resolved guidance for a known role

- **WHEN** `antora-tracer role-guidance requirement` runs against a project extending `requirements-engineering`
- **THEN** the output SHALL include the resolved page path and the `REQ` idPrefix

#### Scenario: role without guidance

- **WHEN** `antora-tracer role-guidance` runs for a role that has no `roleGuidance` entry anywhere in the chain
- **THEN** the command SHALL report that no guidance exists for that role

#### Scenario: resolved guidance as JSON

- **WHEN** `antora-tracer role-guidance requirement --json` runs against a project extending `requirements-engineering`
- **THEN** standard output SHALL be a single JSON object
- **AND** that object SHALL carry the role name, the resolved page path, and the `REQ` idPrefix

#### Scenario: idPrefix absent from the JSON object

- **WHEN** `role-guidance <role> --json` resolves a role whose guidance declares no `idPrefix`
- **THEN** the JSON object SHALL carry the role and the page path
- **AND** it SHALL omit the `idPrefix` field rather than emit a null

#### Scenario: page body included on request

- **WHEN** `role-guidance requirement --json --content` runs
- **THEN** the JSON object SHALL include the guidance page body as a field
- **AND** without `--content` that field SHALL be absent

#### Scenario: declared vocabulary is reported

- **WHEN** the configuration declares `roleMetadata.requirement.levels: [platform, component]`
- **AND** `role-guidance requirement --json` runs
- **THEN** the JSON object SHALL include a `metadata` field holding that key and value

#### Scenario: vocabulary field is omitted when undeclared

- **WHEN** the configuration declares no `roleMetadata` for the role
- **THEN** the JSON object SHALL omit the `metadata` field rather than emit an empty object or a null

#### Scenario: prose output unchanged without the flag

- **WHEN** `role-guidance requirement` runs without `--json`
- **THEN** it SHALL print the same `page:` and `idPrefix:` lines as before this change

#### Scenario: vocabulary does not make guidance resolvable

- **WHEN** a role declares `roleMetadata` and no `roleGuidance` entry anywhere in the chain
- **AND** `role-guidance <role> --json` runs
- **THEN** the command SHALL report that no guidance exists for that role
- **AND** it SHALL NOT report the vocabulary instead
