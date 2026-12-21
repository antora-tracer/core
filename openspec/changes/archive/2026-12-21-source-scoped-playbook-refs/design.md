# Design — source-scoped playbook refs

## Context

`gatherState` flattens the `branches` and `tags` of every content source into one `playbookRefs` list, and `checkConsistency` tests each name against this repository's branches and tags. Four sources are declared, and one of them — the tracer-spec repository, whose docs this playbook builds — is a different repository. Its refs are not this repository's refs, so the check passes for that source only while the two repositories happen to share a ref name, which today means `main`.

## Decisions

### Resolve each source's refs against that source's own repository

`ReleaseState` carries a `PlaybookSource` per source: the `refs` it declares and the `available` refs where it points. `gatherState` lists them with `git ls-remote --heads --tags <url>`, cached per distinct URL, since three of the four sources share one URL.

Rejected: one flat list tested against this repository — the defect.

Rejected: test each ref against the union of every source's refs — a ref missing from the source that declares it would pass because another source happens to hold that name. That is the same coincidence, one level up.

Rejected: skip sources whose URL is not this repository. It needs the same URL normalization as the chosen option, and a normalization miss silently turns the check off for the source it was written for. Classifying a source wrongly here fails a release loudly instead of passing one quietly.

### Keep this checkout's refs for this repository's own source

The documented release sequence runs `node scripts/release-check.js` before `git push origin main v0.19.0 v0.19.x`, so the tag and the maintenance branch exist only locally at that moment. `sourceAvailability` adds this checkout's refs for the source whose URL names this repository, and for no other source.

`normalizeUrl` compares repositories rather than strings: CI sets `origin` to `https://github.com/rattermeyer/antora-tracer` while the playbook spells the same repository with a `.git` suffix, and an ssh URL is a third spelling of it.

### A source whose refs cannot be listed is reported

`git ls-remote` fails when the repository is unreachable, and its empty output is indistinguishable from a repository that lists nothing. The source's declared refs are then reported as missing, with the source URL in the message. A release gate that cannot verify a ref should not pass it, and the finding names the repository so an offline run is recognizable.

## Non-goals

- Cross-repository version agreement. tracer-spec verifies its own version, tag, maintenance branch, and refname projection with its own check.
- Retrying or caching a failed `ls-remote` beyond one call per URL per run.

## Impact on specs

`release-consistency`: the requirement "Playbook refs exist in the repository" is restated per source, with the local-ref union and the external-source cases as scenarios.
