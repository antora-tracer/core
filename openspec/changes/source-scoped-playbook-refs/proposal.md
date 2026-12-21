## Why

The release-consistency check reads the `branches` and `tags` of every content source in `antora-playbook-ci.yml` and tests each name against the refs of *this* repository:

```ts
for (const src of playbook.content?.sources ?? []) {
  for (const b of src.branches ?? []) refs.push(b);
  …
}
…
if (!branches.includes(ref) && !tags.includes(ref)) findings.push(`playbook ref '${ref}' does not exist in the repository`);
```

One of those sources is another repository — `https://github.com/antora-tracer/tracer-spec.git`, whose docs this playbook builds. Its refs are not this repository's refs, so the check can only pass for that source by coincidence, and it does: `main` exists in both.

The coincidence is about to end. tracer-spec now publishes versioned documentation from a maintenance branch (`v0.1.x`, carrying a refname projection so the branch resolves to version `0.1`), and the site serves the branches this playbook lists. Listing `v0.1.x` is what makes the released documentation reachable — and it is exactly the line the check then rejects:

```
✖ playbook ref 'v0.1.x' does not exist in the repository
```

The gate that is supposed to protect the release blocks the change that publishes its documentation.

## What Changes

- **Each content source's refs are resolved against that source's own repository.** A ref passes when it exists in the source's remote (`git ls-remote <source url>`) or in this checkout, so no source is ever tested against another repository's refs.
- **A locally-created, not-yet-pushed ref still passes.** The documented release sequence runs the check before `git push origin main v0.19.0 v0.19.x`, so local refs stay in the union.
- **The playbook lists the tracer-spec maintenance branch.** `branches: ['main', 'v0.1.x']` on the tracer-spec source, so the released documentation is served beside the development documentation.

## Capabilities

### Modified Requirements

- `release-consistency`: a playbook ref is verified in the repository its source points at, not in this repository; the local-ref union is stated, so an unpushed ref stays valid.

## Impact

- `src/release-check.ts` — ref resolution per content source, replacing the single `ls-remote origin` listing.
- `test/release-check.test.ts` — the existing cases plus an external-source ref that is absent from this repository.
- `antora-playbook-ci.yml` — the tracer-spec source gains `v0.1.x`.
- `examples/tracer/modules/requirements/pages/index.adoc`, `examples/tracer/modules/self-traceability/test-plan.adoc` — the requirement and its verification item follow the new scope.
- `examples/tracer/modules/ROOT/pages/how-to/contribute.adoc` — the release step names what the check now verifies.
