## 1. Source-scoped ref resolution

- [x] 1.1 Add the `PlaybookSource` interface (`url`, `refs`, `available`) and replace `ReleaseState.playbookRefs` with `playbookSources` (`src/release-check.ts`)
- [x] 1.2 Add `normalizeUrl` and `sourceAvailability` as exported pure helpers
- [x] 1.3 Read each source's own refs in `gatherState` with `git ls-remote --heads --tags <url>`, cached per distinct URL, and union this checkout's refs only for the source whose URL names this repository
- [x] 1.4 Report a declared ref that its own source lacks in `checkConsistency`, naming the source URL
- [x] 1.5 Tests in `test/release-check.test.ts`: an external source's ref that only its repository holds passes, the same ref absent there is reported, this checkout's refs are kept for this repository's source and not lent to another, and an ssh URL and an https URL of one repository compare equal

## 2. Serve the released documentation

- [x] 2.1 `antora-playbook-ci.yml`: the tracer-spec source gains `v0.1.x` beside `main`
- [x] 2.2 Build the site and confirm the tracer-spec component serves both the unversioned pages and the derived `0.1` version, with no duplicate-version error — `public/docs/tracer-spec/{specs,0.1}/`, and the version menu on the `0.1` page offers `default` beside `0.1`

## 3. Example site and docs

- [x] 3.1 Update the release-consistency requirement items in `examples/tracer/modules/requirements/pages/index.adoc` so the playbook-ref requirement states its per-source scope
- [x] 3.2 Update the release-consistency verification items in `examples/tracer/modules/self-traceability/test-plan.adoc` with a case per new scenario
- [x] 3.3 Check `examples/tracer/modules/ROOT/pages/how-to/contribute.adoc` and `explanation/adr/0014-refname-derived-versioning.adoc` for statements the new scope makes wrong — both stay accurate: the how-to names the step without describing its scope, and the ADR lists `playbook refs` among the validated invariants

## 4. Verification

- [x] 4.1 `pnpm test` — 908 passing
- [x] 4.2 `node scripts/release-check.js` — exit 0 on the current tree, with `v0.1.x` resolved from tracer-spec's own remote
- [x] 4.3 `pnpm run lint` and Vale on the edited prose — both pass in the pre-commit hook
- [x] 4.4 `pnpm exec antora antora-playbook.yml` (exit 0, 0 validation errors) and `pnpm exec antora --fetch antora-playbook-ci.yml` (exit 0)
