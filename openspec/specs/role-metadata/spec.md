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
