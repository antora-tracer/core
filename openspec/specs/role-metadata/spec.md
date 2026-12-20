# role-metadata Specification

## Purpose
Let a project declare a role's vocabulary in configuration — the values its items are expected to carry — so matrices, validation gates, and workflow skills read one declaration instead of repeating it in prose.

## Requirements

### Requirement: A role's vocabulary is declared in configuration

The configuration SHALL accept a `roleMetadata` section mapping a role name to an object of vocabulary keys, each holding a scalar or a list of scalars. The section SHALL merge through the preset `extends` chain per role and per key, with the more-derived configuration overriding the base. A `roleMetadata` entry naming a role the configuration does not declare SHALL fail configuration loading, naming the role. An entry whose value is neither a scalar nor a list of scalars SHALL fail configuration loading, naming the role and the key.

#### Scenario: Vocabulary is declared for a role

- **WHEN** the configuration declares `roleMetadata.requirement.levels: [platform, component]`
- **THEN** the resolved configuration SHALL hold `requirement` with the key `levels` and that list

#### Scenario: A scalar value is accepted

- **WHEN** a role's vocabulary key holds a single scalar
- **THEN** the resolved configuration SHALL hold that key with that value

#### Scenario: Merge keeps the preset's other keys

- **WHEN** a preset declares two vocabulary keys for a role and the project config declares one of them
- **THEN** the resolved configuration SHALL hold the project's value for the overridden key and the preset's value for the other

#### Scenario: An undeclared role is rejected

- **WHEN** `roleMetadata` names a role that is not in `roles`
- **THEN** configuration loading SHALL fail naming that role

#### Scenario: A malformed value is rejected

- **WHEN** a vocabulary key's value is a nested object
- **THEN** configuration loading SHALL fail naming the role and the key

#### Scenario: No declaration is inert

- **WHEN** the configuration declares no `roleMetadata`
- **THEN** loading SHALL succeed and every role SHALL report no vocabulary

### Requirement: A role's vocabulary is reportable without guidance

The CLI SHALL provide a `role-metadata <role>` command that resolves the named role's declared vocabulary through the preset `extends` chain and reports it, whether or not the role declares a guidance entry.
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
