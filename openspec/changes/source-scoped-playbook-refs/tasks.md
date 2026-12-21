## 1. Source-scoped ref resolution

- [ ] 1.1 Add the `PlaybookSource` interface (`url`, `refs`, `available`) and replace `ReleaseState.playbookRefs` with `playbookSources` (`src/release-check.ts`)
- [ ] 1.2 Add `normalizeUrl` and `sourceAvailability` as exported pure helpers
- [ ] 1.3 Read each source's own refs in `gatherState` with `git ls-remote --heads --tags <url>`, cached per distinct URL, and union this checkout's refs only for the source whose URL names this repository
- [ ] 1.4 Report a declared ref that its own source lacks in `checkConsistency`, naming the source URL
- [ ] 1.5 Tests in `test/release-check.test.ts`: an external source's ref that only its repository holds passes, the same ref absent there is reported, this checkout's refs are kept for this repository's source and not lent to another, and an ssh URL and an https URL of one repository compare equal

## 2. Serve the released documentation

- [ ] 2.1 `antora-playbook-ci.yml`: the tracer-spec source gains `v0.1.x` beside `main`
- [ ] 2.2 Build the site and confirm the tracer-spec component serves both the unversioned pages and the derived `0.1` version, with no duplicate-version error

## 3. Example site and docs

- [ ] 3.1 Update the release-consistency requirement items in `examples/tracer/modules/requirements/pages/index.adoc` so the playbook-ref requirement states its per-source scope
- [ ] 3.2 Update the release-consistency verification items in `examples/tracer/modules/self-traceability/test-plan.adoc` with a case per new scenario
- [ ] 3.3 State what the check verifies in `examples/tracer/modules/ROOT/pages/how-to/contribute.adoc` where the release step is described

## 4. Verification

- [ ] 4.1 `pnpm test` — the suite passes
- [ ] 4.2 `node scripts/release-check.js` — exit 0 on the current tree
- [ ] 4.3 `pnpm run lint` and Vale on the edited prose
- [ ] 4.4 `pnpm run build` and `pnpm exec antora antora-playbook-ci.yml`
