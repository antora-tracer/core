## MODIFIED Requirements

### Requirement: Playbook refs exist in the repository

The script SHALL verify that every branch and tag referenced by a CI playbook content source exists in the repository that source points at, and SHALL NOT test a source's refs against another repository's refs.
A ref SHALL count as existing when the source's remote lists it or when this checkout holds it locally, so a ref that is created but not yet pushed remains valid.

#### Scenario: playbook references a missing ref

- **WHEN** the playbook references branch `v0.20.x` in this repository's own source but the repository lacks it
- **THEN** the script SHALL report the missing ref

#### Scenario: an external source's ref is verified in that source's repository

- **WHEN** the playbook references branch `v0.1.x` in a source whose URL is another repository
- **AND** that repository has `v0.1.x`
- **AND** this repository has no `v0.1.x`
- **THEN** the script SHALL NOT report a missing ref

#### Scenario: an external source's ref that its repository lacks is reported

- **WHEN** the playbook references branch `v0.1.x` in a source whose URL is another repository
- **AND** that repository has no `v0.1.x`
- **THEN** the script SHALL report the missing ref

#### Scenario: a locally-created ref passes before it is pushed

- **WHEN** tag `v0.20.0` and branch `v0.20.x` exist in this checkout but not yet on the remote
- **THEN** the script SHALL NOT report a missing ref
