## 1. Config: `roleGuidance` merges per key

- [x] 1.1 Replace the per-role assignment in `mergeConfig` (`src/config/TraceabilityConfig.ts`) with a per-key merge: the base entry's keys with the derived entry's keys applied over them, at every step of the chain
- [x] 1.2 Treat an empty-string `idPrefix` as a cleared value, so a derived config can drop an inherited prefix; keep the `page` value as the derived config declares it
- [x] 1.3 Verify no other reader depends on wholesale replacement: grep `roleGuidance` across `src/` and confirm every read site tests `idPrefix` for truthiness
- [x] 1.4 Verify the merge against a preset-carried value: a project extending `requirements-engineering` that declares only `roleGuidance.requirement.page` reports the `REQ` idPrefix, where it reported none before this change

## 2. CLI: report a role's vocabulary

- [x] 2.1 Add `role-metadata <role>` (`src/cli.ts`) beside `role-guidance`, resolving `roleMetadata.<role>` through the `extends` chain
- [x] 2.2 `--json` writes `{ role, metadata }`; omit `metadata` when the role declares none; the prose form writes one `key: value` line per key with a list joined by `, `
- [x] 2.3 Fail for an undeclared role, naming the roles the configuration declares; exit successfully for a declared role with no vocabulary
- [x] 2.4 Resolve the vocabulary from one function shared with `role-guidance --json`, so the two reports cannot disagree
- [x] 2.5 Leave `role-guidance`'s report, its `role-guidance-not-found` error, and its prose output unchanged

## 3. Tests

- [x] 3.1 `test/config-role-guidance-merge.test.ts`: per-key merge keeps the untouched key, an empty `idPrefix` clears the inherited one, a project entry for one role leaves the preset's other roles equal to the preset, `page` override takes effect
- [x] 3.2 `test/role-metadata.test.ts`: JSON report with scalar and list values, report for a role with no guidance, declared role with no vocabulary (absent field, empty prose), undeclared role fails naming the declared roles, resolution through the chain
- [x] 3.3 Extend `test/role-guidance.test.ts` with the case that vocabulary does not make a role's guidance resolvable
- [x] 3.4 Confirm the existing suites still pass unchanged where behavior is unchanged (`test/role-guidance.test.ts`, preset and config-loading suites)

## 4. Documentation

- [x] 4.1 `examples/tracer/modules/ROOT/pages/reference/configuration.adoc` — the per-key merge rule and the empty-`idPrefix` clear beside `roleGuidance`, with the base-first order stated
- [x] 4.2 `examples/tracer/modules/ROOT/pages/reference/cli.adoc` — `role-metadata` with its JSON shape, its prose shape, and its undeclared-role error
- [x] 4.3 State on both pages that the reports read the resolved configuration, not the file, so a preset-carried value appears

## 5. Decision, example site, self-traceability

- [x] 5.1 ADR in `examples/tracer/modules/ROOT/pages/explanation/adr/` (next number, registered in `adr/index.adoc`): why guidance merges per key, why an empty string is the clear spelling, and why vocabulary gets its own command rather than a wider `role-guidance`
- [x] 5.2 Rebuild the example site (`pnpm exec antora antora-playbook.yml`) and confirm the guidance pages still render and the new command's output matches the reference
- [ ] 5.3 After archive: sync the delta specs into `openspec/specs/` (`/opsx-sync`) and refresh the example site's self-traceability pages per the `update-example-site` skill, as AGENTS.md orders

## 6. Hand-off

- [x] 6.1 Bump the extension version per the release-consistency rules and note the behavior change for tracer-spec's pinned range
- [x] 6.2 Reported 2026-12-20 to tracer-spec: the ladder can be read from `role-metadata requirement --json` instead of a parsed `traceability.yml`, and a project pointing one role at its own guidance page keeps the preset's prefix — a separate repository follow-up, with no further core change
