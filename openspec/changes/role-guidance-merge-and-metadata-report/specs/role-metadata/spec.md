## ADDED Requirements

### Requirement: A role's vocabulary is reportable without guidance

The CLI SHALL provide a `role-metadata [role]` command that resolves the named role's declared vocabulary through the preset `extends` chain and reports it, whether or not the role declares a guidance entry.
The command SHALL accept `--json`, and with it SHALL write a single JSON object to standard output carrying the role and its declared vocabulary as `metadata`.
The prose form SHALL write one `key: value` line per declared key, in the configuration's key order, with a list value joined by `, `.
A role that declares no vocabulary SHALL be reported as declaring none rather than as an error.
A role the configuration does not declare SHALL fail, naming the roles the configuration declares.

#### Scenario: vocabulary is reported as JSON

- **WHEN** the configuration declares `roleMetadata.risk: { kind: technical, levels: [system, unit] }` and `risk` is a declared role
- **AND** `antora-tracer role-metadata risk --json` runs
- **THEN** standard output SHALL be a single JSON object
- **AND** that object SHALL carry the role name and a `metadata` field holding both keys
- **AND** the list value SHALL be reported as a JSON array

#### Scenario: vocabulary is reported for a role without guidance

- **WHEN** `risk` declares `roleMetadata` and no `roleGuidance` entry anywhere in the chain
- **AND** `antora-tracer role-metadata risk --json` runs
- **THEN** the command SHALL report the vocabulary and exit successfully

#### Scenario: a role declaring no vocabulary is not an error

- **WHEN** a declared role carries no `roleMetadata` entry
- **AND** `antora-tracer role-metadata <role> --json` runs
- **THEN** the command SHALL exit successfully
- **AND** the JSON object SHALL omit the `metadata` field rather than emit an empty object
- **AND** the prose form SHALL print no keyword line

#### Scenario: prose output names each key

- **WHEN** `antora-tracer role-metadata risk` runs without `--json`
- **THEN** it SHALL print one `key: value` line per declared key
- **AND** a list value SHALL be joined by `, `

#### Scenario: vocabulary resolves through the extends chain

- **WHEN** a preset declares `roleMetadata.requirement.levels` and a project config declares `roleMetadata.requirement.owner`
- **THEN** `role-metadata requirement --json` SHALL report both keys

#### Scenario: an undeclared role fails naming the declared roles

- **WHEN** `antora-tracer role-metadata unknownrole` runs against a configuration that does not declare that role
- **THEN** the command SHALL fail without writing a JSON object
- **AND** the message SHALL name the roles the configuration declares
