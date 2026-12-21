/**
 * Canonical graph snapshot — serialize a traceability graph to a durable JSON
 * artifact and load it back for diffing. Shared by the `site-graph` harvest,
 * the `diff-graphs` command, and the extension's per-version `graph.json`.
 */

import type { TraceabilityGraph } from "./TraceabilityGraph.js";
import { type Item, type ItemRelationship, itemIdentity } from "./types.js";

/** Current snapshot schema version. Reject any other value on load. */
export const SNAPSHOT_FORMAT = 1;

/**
 * A loaded graph snapshot: the item and relationship lists plus the schema
 * version. Extra top-level fields (e.g. the extension's `component`/`version`
 * stamps) are tolerated but not required.
 */
export interface GraphSnapshot {
  format: number;
  items: Item[];
  relationships: ItemRelationship[];
}

/**
 * Order key for a relationship: endpoints, then type, then the fields that
 * tell otherwise-equal edges apart. Without it the array keeps registration
 * order, which follows the order content files were processed.
 *
 * ponytail: identity fields only; two edges equal in every one of them are
 * indistinguishable, so their relative order stays registration order.
 */
function relationshipKey(rel: ItemRelationship): string {
  return [
    rel.fromIdentity ?? rel.fromId,
    rel.type,
    rel.targetIdentity ?? rel.targetId,
    rel.inverseOf ?? "",
    rel.id,
    rel.sourceFile ?? "",
    String(rel.line ?? 0),
  ].join("\u0000");
}

/**
 * The snapshot payload: items and relationships in a build-independent order,
 * dropping the per-page `pubUrl` (which embeds the version segment and is
 * recomputable) and the content-source `sourceRoot` (an absolute
 * build-machine directory — a snapshot must stay machine-independent so two
 * harvests remain comparable).
 *
 * Registration order follows the order content files were processed, so both
 * lists are sorted here: an unsorted snapshot differs between two builds of
 * one tree, and this artifact is published for users to diff. Items sort by
 * stable identity, which the graph keeps unique; relationships by
 * {@link relationshipKey}.
 */
export function snapshotPayload(graph: TraceabilityGraph): {
  items: Item[];
  relationships: ItemRelationship[];
} {
  const items = graph
    .getAllItems()
    .map(({ pubUrl: _pubUrl, sourceRoot: _sourceRoot, ...item }) => item)
    .sort((a, b) => itemIdentity(a).localeCompare(itemIdentity(b)));
  const relationships = [...graph.getAllRelationships()].sort((a, b) =>
    relationshipKey(a).localeCompare(relationshipKey(b)),
  );
  return { items, relationships };
}

/**
 * Serialize a graph to the canonical snapshot format, in the payload order
 * {@link snapshotPayload} defines.
 */
export function serializeSnapshot(graph: TraceabilityGraph): string {
  return JSON.stringify(
    { format: SNAPSHOT_FORMAT, ...snapshotPayload(graph) },
    null,
    2,
  );
}

/**
 * Parse and validate a snapshot. Unknown `format` values fail explicitly
 * (snapshots are durable artifacts; silently mis-parsing is worse than erroring).
 */
export function deserializeSnapshot(json: string): GraphSnapshot {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("Snapshot is not valid JSON");
  }
  const snapshot = data as Partial<GraphSnapshot>;
  if (snapshot.format !== SNAPSHOT_FORMAT) {
    throw new Error(
      `Unsupported snapshot format '${String(snapshot.format ?? "none")}'. Re-run 'site-graph' to regenerate.`,
    );
  }
  if (
    !Array.isArray(snapshot.items) ||
    !Array.isArray(snapshot.relationships)
  ) {
    throw new Error(
      "Invalid snapshot: expected 'items' and 'relationships' arrays",
    );
  }
  return snapshot as GraphSnapshot;
}
