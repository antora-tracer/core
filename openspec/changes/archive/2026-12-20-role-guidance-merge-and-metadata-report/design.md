## Context

`roleGuidance.<role>` holds two keys, `page` and `idPrefix`, and `roleMetadata.<role>` holds arbitrary vocabulary. The previous change made `roleMetadata` merge per role and per key through `extends`, and left `roleGuidance` merging per role only, which the `role-guidance` capability already claims it does not — it says the section merges "the same way `relations` does".

That claim is not just prose: `relations` merges two levels deep (`relations.<source>.<target>`), and a project that declares one relation between two roles keeps every other relation the preset declared. `roleGuidance`'s two keys are the same shape one level down, so a project that declares `page` currently loses `idPrefix`, and the CLI's report is the surface where that loss is visible.

The report itself is the second gap. `roleMetadata` is reported only inside the guidance report, so the vocabulary of a role without guidance is unreachable, and a consumer that only wants vocabulary has two bad options: parse the configuration file itself (what tracer-spec does, and it resolves `extends` by hand or not at all), or declare a guidance page it does not have.

## Decisions

### The `roleGuidance` entry merges per key, base first

`mergeConfig` combines the base entry's keys with the derived entry's keys applied over them, and does so at every step of the chain, the same loop `roleMetadata` uses. A project declaring `roleGuidance.requirement.page` alone keeps the preset's `idPrefix: REQ`.

Rejected: leaving per-role merge and documenting it. The capability states the other behavior, so the code contradicts a spec a consumer reads, and the GPS of the workaround — restating the prefix — is a copy that drifts. Rejected: merging per key only when the project declares no keys for that role. That is the same thing stated in more words, and it makes "override the page but keep the prefix" and "override both" reachable only through the shape of the declaration.

### An explicitly empty `idPrefix` clears the inherited value

Per-key merge makes a preset's `idPrefix` unloseable, so the clear needs a spelling: `idPrefix: ''` resolves to no prefix. The JSON report omits the field, the prose form prints no `idPrefix:` line, and a `page`-only project that declines the preset's convention declares one empty value instead of a wrong prefix. Every read site already tests the value for truthiness (`if (guidance.idPrefix)`), so the empty string is the spelling that needs no consumer change.

Rejected: `idPrefix: null`. The configuration type is `idPrefix?: string`, the loader's normalization rejects a non-string, and a null must then be distinguished from an absent key by every consumer. Rejected: no clear operation. A project that adopts a preset whose prefix it does not use would carry a wrong prefix into whatever reports it.

### A `role-metadata` command answers the vocabulary question

`antora-tracer role-metadata <role> --json` writes `{ role, metadata }`; prose writes one `key: value` line per declared key, lists comma-joined, and prints nothing for a role that declares none. The role argument is required: a caller that wants vocabulary knows the role it is asking about, and an all-roles form invites a consumer to re-implement the resolution it is calling the command to avoid. An unknown role fails, naming the roles the configuration declares, which is the message `roleMetadata` already gives at load time for an undeclared role.

Rejected: teaching `role-guidance` to answer for a role without guidance. Its contract is guidance resolution and its `role-guidance-not-found` error is specified and consumed; widening it would make "no guidance page exists" and "no guidance but vocabulary exists" the same JSON shape, distinguishable only by the caller knowing which fields to expect. Rejected: a `--vocabulary` flag on `role-guidance`. It is the same widening with a longer name, and it leaves the vocabulary question reachable only through a command about guidance pages.

### `role-guidance --json` keeps its `metadata` field

The field stays, and the two surfaces resolve the same value by the same rules, so no existing consumer changes and no second meaning appears. The new command exists because the vocabulary question must be answerable when the guidance question is not.

## Risks

- **A project relying on the current wholesale replacement.** A project that overrode a preset role's `page` and *depended* on losing the preset's `idPrefix` now keeps it. Mitigation: the clear spelling is documented in the same paragraph as the merge rule, and the change is a behavior a spec already promised.
- **Two reports of one fact.** `role-guidance --json` and `role-metadata --json` both carry vocabulary. They resolve from one function so they cannot disagree, and the reference states that both read the resolved configuration rather than the file.
- **The clear spelling is invisible in a diff.** An empty string differs from an absent key in one character. Mitigation: the reference names it as the only way to drop an inherited prefix and shows it in a worked example. The example site's configuration does not use the clear: a cleared prefix is also the only thing that silences the `id-prefix-mismatch` lint rule for that role, so the site keeps the prefixes its items are checked against.
