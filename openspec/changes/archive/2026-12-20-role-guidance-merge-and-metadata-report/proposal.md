## Why

Two capabilities landed by `2026-12-20-metadata-aware-configuration` do not yet serve a consumer that reads role vocabulary without needing a guidance page. Both gaps are measured at `0.43.0`.

- **`roleGuidance` does not merge per key.** The capability states that the section merges through the `extends` chain "the same way `relations` does" (`openspec/specs/role-guidance/spec.md`), and `relations` merges per role and per key, exactly as `roleMetadata` now does. `mergeConfig` instead assigns `{ ...base.roleGuidance, ...override.roleGuidance }` (`src/config/TraceabilityConfig.ts:1277`), so the project's entry replaces the preset's entry for that role wholesale. Measured: a project extending `requirements-engineering` that declares only `roleGuidance.requirement.page` reports `{"role":"requirement","page":"…"}` — the preset's `idPrefix: REQ` is gone — while the same project declaring no `roleGuidance` at all reports `REQ`. A project that adopts a preset's ID-prefix convention and points one role at its own page must therefore restate the prefix, and the two copies can drift.

- **A role's vocabulary is reachable only through its guidance.** `role-guidance <role> --json` is the only report of `roleMetadata`, and it fails before it considers the vocabulary when the role has no `roleGuidance` entry anywhere in the chain (`src/cli.ts:1302`). Measured: a project declaring `roles: [requirement, test, risk]` and `roleMetadata.risk: { kind: technical, levels: [system, unit] }` passes `antora-tracer validate` and reports `{"code":"role-guidance-not-found","message":"No guidance for role 'risk'"}`. A consumer that needs the vocabulary alone — tracer-spec's `tspec levels <role>` does exactly that today — parses the configuration YAML itself, so it can read a different value than the one core resolved, and it cannot read a vocabulary a preset carries.

Both gaps are in capabilities this project already specifies, so this change completes them rather than adding a new one. Core still never learns what a "level" is.

## What Changes

- **`roleGuidance` merges per role and per key.** The resolved entry is the base entry's keys with the more-derived entry's keys applied over them, matching `roleMetadata` and `relations`. A project that declares only `page` for a role keeps the preset's `idPrefix` and the reverse.
- **An empty `idPrefix` clears the inherited one.** `idPrefix: ''` resolves to no `idPrefix`: the JSON report omits the field, the prose form prints no `idPrefix:` line, and the site renders without a prefix claim. A non-empty value keeps its present meaning.
- **A `role-metadata <role> [--json]` command reports a role's declared vocabulary.** It resolves the vocabulary through the `extends` chain, needs no guidance entry, and reports `{ role, metadata }` in JSON or one `key: value` line per key in prose. An unknown role fails, naming the roles the configuration declares.
- **`role-guidance` keeps reporting vocabulary.** The `metadata` field and the `role-guidance-not-found` error stay as they are, so existing consumers are unaffected.

## Capabilities

### Modified Capabilities

- `role-guidance`: the section merges per role and per key, and an empty `idPrefix` clears the inherited value.
- `role-metadata`: the CLI reports a role's declared vocabulary for a role that declares no guidance.

## Impact

- `src/config/TraceabilityConfig.ts` — the `roleGuidance` merge becomes per key and honors an explicitly empty `idPrefix`.
- `src/cli.ts` — a `role-metadata <role>` command with `--json`, mirroring `role-guidance`'s report shape.
- `test/config-role-guidance-merge.test.ts`, `test/role-metadata.test.ts` — the per-key merge, the clear, and the report.
- `examples/tracer/modules/ROOT/pages/reference/configuration.adoc` — the merge rule and the clear beside `roleGuidance`.
- `examples/tracer/modules/ROOT/pages/reference/cli.adoc` — the new command and its output shape.
- `examples/tracer/modules/ROOT/pages/explanation/adr/` — the change adds public configuration semantics and a CLI command, so it records an ADR (next number, registered in `adr/index.adoc`).
- tracer-spec consumes this in a separate repository: its `resolveLevels` can read the resolved vocabulary instead of parsing `traceability.yml`, and a project pointing one role at its own guidance page need not restate the preset's prefix.

## Non-goals

- **Core learning what a level is.** Ordering, ownership, and the meaning of `levels` remain project data; the command reports opaque values.
- **Removing guidance for a preset role.** A project cannot delete a preset's `page`; to decline a preset's guidance it does not extend that preset or declares its own page. Clearing `page` has no defined meaning, since guidance without a page has nothing to render.
- **Merging a preset's legacy `metadata` block per key.** `mergeConfig` keeps the override's top-level `metadata` alone; that key is not this change's subject and changing it has its own blast radius.
- **Widening `role-guidance` to answer for a role without guidance.** Its documented error and report shape stay, so the two questions — what does authoring guidance say, and what vocabulary does the role declare — remain separately answerable.
