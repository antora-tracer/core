## Context

Item metadata is already a first-class part of the parsed graph: `DocumentParser` deletes `id`, `role`, `title`, `status`, and `tags` from the header attributes and keeps everything else on `item.attributes`; any attribute naming a relation type becomes a relationship instead. `GraphDiff`'s `COMPARED_FIELDS` includes `attributes`, so metadata changes are already diff-visible.

Three surfaces read configuration today and none reads metadata:

- `RowFilter.compileRowFilter` tokenizes a constrained expression and compiles a predicate over `item.status` and `item.tags`. The grammar is closed: `parsePrimary` accepts a status comparison or a `'tag' in tags` test, and anything else throws `expected 'status' at position <n>`, which `TraceabilityConfig.validateConfig` surfaces as a matrix error at load time.
- `TraceabilityGraph.getWorkflowValidationErrors` reads `validation.<role>.<status>.requiresRoles` and asks only whether *some* related item of that role exists, in either direction. Relation names are not part of the rule.
- `role-guidance --json` reads `config.roleGuidance[role]` and emits `{role, page, idPrefix?}`. No other configuration reaches a skill.

`mergeConfig` handles `roles` (union), `relations` (deep merge), `matrices` (by name), `roleGuidance` (per role), `workflow` and `validation` (per role), and `labels` (per key). `metadata` is assigned from the override only, so a preset's top-level `metadata` is dropped.

## Goals / Non-Goals

**Goals:**
- Let a project declare a role's vocabulary once, in configuration, merged through `extends`.
- Report that vocabulary to a machine caller through `role-guidance --json`.
- Select matrix rows by attribute value in the existing filter grammar, without executable evaluation.
- Express a gate that names a relation, a related role, and the related item's attribute values.
- Keep the configuration surface additive: an existing config behaves identically.

**Non-Goals:**
- A level, tier, or ordering concept in core. `roleMetadata` values are opaque strings; ordering and ownership live in the project's skill guidance and its own tooling.
- Rewriting existing requirement statements in the example site for the new gate type.
- Changing `validate`'s structural checks or adding a new enforcement point.
- Fixing the preset `metadata` merge while adding `roleMetadata` — different key, different blast radius, separate change if wanted.

## Decisions

### One vocabulary section, not a level key

The alternative considered was a first-class `levels` key (`levels.requirement: [platform, component]`) with core understanding order. Rejected: ordering is the only thing it would buy, core would carry a domain concept it cannot use anywhere else, and a project with two vocabularies (`levels` and `kinds`, say) would need a second key and a second implementation. `roleMetadata` is one mechanism for any per-role vocabulary, and the order a project needs lives in the list itself.

### Attribute predicates in the existing grammar

`status` and tags stay, and any declared attribute becomes addressable as `<key> == '<value>'`. Rejected alternatives: a `metadata.<key> == '<value>'` namespace (more syntax for the same predicate), a JSONPath expression (unbounded, and the current grammar's constraint is a stated feature of `item-metadata-filtering`), and a `tags` duplication convention (the workaround this change removes — it authors one fact twice).

Absent-attribute semantics are explicit: `==` fails, `!=` passes. A filter that must select only items declaring the key uses equality; nothing needs a third operator.

### Gates name relations; `requiresRoles` keeps its meaning

`requiresRelations` is additive rather than a replacement, because `requiresRoles` is deliberately relation-agnostic: for some rules any relationship is the correct obligation, and rewriting those configs to name relation types would be a breaking change with no gain. The new list carries the stronger obligation, and both may be declared.

The related item's `attributes` are the match surface rather than a nested expression, because the gate's job is to name a shape ("a platform-level requirement"), not to filter a set. A project needing a set query uses a matrix.

### Core stays domain-agnostic

`roleMetadata` is validated as an object of scalars or string lists, then never interpreted. This keeps the change a storage-and-report change: no core code learns the word "level", and tracer-spec can own the ladder, its default, and its enforcement in `tspec check --all`.

### Diagnostics stay load-time and named

Both new surfaces fail configuration loading, naming what is wrong: an undeclared role in `roleMetadata`, an unknown relation or role in `requiresRelations`, and the position of an unsupported filter form. This matches the existing matrix and validation diagnostics, and keeps a broken rule from silently never matching — the failure mode a typo would otherwise produce.
