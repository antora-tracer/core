## Context

Supersession is a structural operation of the tool rather than an ordinary modelling choice: `isSuperseded` and the history-relation set are hardcoded, and every role's items can be replaced. That is why the pair was made implicit instead of asking every project to declare it — and why the rule ended up in a code comment rather than in a spec.

The check's inheritance classification answers the question an author asks after a supersession: the links that pointed at the predecessor either moved to the successor already, or they are the only record of that relationship and need a decision.

## Goals / Non-Goals

**Goals**

- State both behaviours as requirements the graph and the test plan can link to.
- Describe the implemented rule exactly, so the spec is a projection of the code and not a wish.

**Non-Goals**

- Changing `src/` behaviour. No code is edited by this change.
- Specifying the CLI's pre-existing unclassified report beyond the statement that it is unchanged without the flag; `CLI reports supersession impact` already covers it.

## Decisions

### The pair is implicit and same-role, withdrawable through the workflow

`ConfigLoader.maySupersede(role)` returns true when the role's resolved workflow declares no states, or declares `superseded` among them. A role opts out precisely by declaring states that exclude `superseded` — a `change` is closed or rejected, never superseded. The relation connects items of the same role only; a role cannot supersede an item of another role.

The opt-out is a property of the *declared* workflow, so it merges through the preset `extends` chain like every other workflow field: a project that narrows a preset's states withdraws the relation for that role without touching `relations`.

*Consequence for read sites:* because the pair is declared nowhere, the helpers that walk the `relations` map must account for it explicitly, or the authoring side and the read side disagree. `getInverseType`, `isRelationType`, and `getDeclaredRelationTypes` all consult `hasImplicitSupersession()` — a lint rule comparing `coverageRelations` or `labels` against the declared set therefore accepts `supersedes` even with no `relations` entry. The requirement states this so the four sites stay in step.

*Consequence for canonicalization:* the pair is a primary plus its reverse, so `superseded_by` authored from the successor side stores the canonical `supersedes` edge with flipped endpoints, the same treatment a declared `reverse` name receives (`Authoring the reverse name canonicalizes to the primary edge`). A role that has withdrawn does not canonicalize — there is no pair to canonicalize to.

*Risk:* a project declaring `superseded` but no `supersedes` entry gets a relation it never wrote. That is the intended trade: the alternative is every project repeating a declaration whose semantics the tool already fixes.

### Inheritance is decided by relation type and the other endpoint

For each functional link involving the superseded item, `linkInheritance(rel, supersededId)` resolves the *other* endpoint — the item that still points at the superseded one — then looks for a successor carrying an edge of the same relation type to that same other endpoint. At least one such successor makes the link `inherited` and names the carriers; none makes it `action`.

Storage direction cannot be used: a test authoring `verifies:REQ-042[]` stores the edge as `REQ-042 -> TST-001 verified_by`, so which item authored the macro is not recoverable from the edge. Identifying the link by its type and its other endpoint is what makes the classification independent of that.

*Consequence:* the classification reads the successor's links, so a successor that carries the relationship under a *different* relation type is not a carrier — the replacement is a new relationship, not an inherited one.

## Risks / Trade-offs

- **The spec may drift from the code.** Both requirements describe existing behaviour, so nothing in the build fails if they diverge. Mitigation: `TST-045` and `TST-046` name the test files whose cases the requirements restate, so a behaviour change that leaves the spec stale shows up as a failing test under a mismatched requirement.
- **Two requirements in one capability.** The implicit pair is a configuration rule and the classification is a CLI report; both are facets of the supersession relation the capability already owns. Splitting them into their own capabilities would fragment one mechanism across three files.
