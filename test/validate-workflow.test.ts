/**
 * Tests for `requiresRelations`: a validation rule that names the relation,
 * the related role, and the related item's attribute values.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "chai";
import { ConfigLoader } from "../src/config/TraceabilityConfig.js";
import { TraceabilityGraph } from "../src/TraceabilityGraph.js";

const RELATIONS = `
relations:
  requirement:
    requirement:
      refines:
        reverse: refined_by
    use_case:
      refines:
        reverse: refined_by
  use_case:
    requirement:
      realizes:
        reverse: realized_by
`;

function load(dir: string, content: string) {
  const configPath = join(dir, "traceability.yml");
  writeFileSync(configPath, content);
  const loader = new ConfigLoader();
  loader.load(configPath);
  return loader;
}

function item(
  graph: TraceabilityGraph,
  id: string,
  role: string,
  status: string,
  attributes: Record<string, string> = {},
) {
  graph.addItem({
    id,
    role,
    title: id,
    status,
    attributes,
    sourceFile: "test.adoc",
    sourceLine: 1,
  });
}

function relate(
  graph: TraceabilityGraph,
  id: string,
  fromId: string,
  targetId: string,
  type: string,
) {
  graph.addRelationship({
    id,
    fromId,
    targetId,
    type,
    sourceFile: "test.adoc",
  });
}

const PLATFORM_GATE = `
validation:
  requirement:
    approved:
      requiresRelations:
        - relation: refines
          role: requirement
          attributes:
            level: platform
`;

describe("requiresRelations", () => {
  it("passes when the named relation reaches an item of the role with the listed value", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      const loader = load(
        dir,
        `roles:\n  - requirement\n  - use_case\n${RELATIONS}${PLATFORM_GATE}`,
      );
      const graph = new TraceabilityGraph(loader);
      item(graph, "REQ-001", "requirement", "approved", { level: "component" });
      item(graph, "REQ-002", "requirement", "draft", { level: "platform" });
      relate(graph, "R1", "REQ-001", "REQ-002", "refines");

      expect(graph.getWorkflowValidationErrors()).to.deep.equal([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reports an unmet gate naming the item, the relation, and the value", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      const loader = load(
        dir,
        `roles:\n  - requirement\n  - use_case\n${RELATIONS}${PLATFORM_GATE}`,
      );
      const graph = new TraceabilityGraph(loader);
      item(graph, "REQ-003", "requirement", "approved", { level: "component" });

      const errors = graph.getWorkflowValidationErrors();
      expect(errors).to.have.lengthOf(1);
      expect(errors[0]).to.include("'REQ-003' (role: requirement, status: approved)");
      expect(errors[0]).to.include(
        "requires a 'refines' relation to an item with role 'requirement' and level='platform'",
      );
      expect(errors[0]).to.include("at test.adoc:1");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reports a gate whose only relation points at another role", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      const loader = load(
        dir,
        `roles:\n  - requirement\n  - use_case\n${RELATIONS}${PLATFORM_GATE}`,
      );
      const graph = new TraceabilityGraph(loader);
      item(graph, "REQ-004", "requirement", "approved", { level: "component" });
      item(graph, "UC-001", "use_case", "draft");
      relate(graph, "R2", "REQ-004", "UC-001", "refines");

      expect(graph.getWorkflowValidationErrors()).to.have.lengthOf(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reports a gate whose related item holds another value", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      const loader = load(
        dir,
        `roles:\n  - requirement\n  - use_case\n${RELATIONS}${PLATFORM_GATE}`,
      );
      const graph = new TraceabilityGraph(loader);
      item(graph, "REQ-005", "requirement", "approved", { level: "component" });
      item(graph, "REQ-006", "requirement", "draft", { level: "component" });
      relate(graph, "R3", "REQ-005", "REQ-006", "refines");

      expect(graph.getWorkflowValidationErrors()).to.have.lengthOf(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("requires every listed value to match", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      const loader = load(
        dir,
        `roles:
  - requirement
  - use_case
${RELATIONS}
validation:
  requirement:
    approved:
      requiresRelations:
        - relation: refines
          role: requirement
          attributes:
            level: platform
            kind: functional
`,
      );
      const graph = new TraceabilityGraph(loader);
      item(graph, "REQ-007", "requirement", "approved", { level: "component" });
      item(graph, "REQ-008", "requirement", "draft", {
        level: "platform",
        kind: "quality",
      });
      relate(graph, "R4", "REQ-007", "REQ-008", "refines");

      expect(graph.getWorkflowValidationErrors()).to.have.lengthOf(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("evaluates both keys independently", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      const loader = load(
        dir,
        `roles:
  - requirement
  - use_case
${RELATIONS}
validation:
  requirement:
    approved:
      requiresRoles: [use_case]
      requiresRelations:
        - relation: refines
          role: requirement
          attributes:
            level: platform
`,
      );
      const graph = new TraceabilityGraph(loader);
      item(graph, "REQ-009", "requirement", "approved", { level: "component" });
      item(graph, "UC-002", "use_case", "draft");
      // The use_case edge satisfies requiresRoles; the missing refines edge
      // leaves the relation obligation unmet, and only that is reported.
      relate(graph, "R5", "UC-002", "REQ-009", "realizes");

      const errors = graph.getWorkflowValidationErrors();
      expect(errors).to.have.lengthOf(1);
      expect(errors[0]).to.include("requires a 'refines' relation");
      expect(errors[0]).to.not.include("requires a related item with role");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("leaves a requiresRoles-only rule unchanged", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      const loader = load(
        dir,
        `roles:
  - requirement
  - use_case
${RELATIONS}
validation:
  requirement:
    approved:
      requiresRoles: [use_case]
`,
      );
      const graph = new TraceabilityGraph(loader);
      item(graph, "REQ-010", "requirement", "approved");

      const errors = graph.getWorkflowValidationErrors();
      expect(errors).to.have.lengthOf(1);
      expect(errors[0]).to.include(
        "requires a related item with role 'use_case'",
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects an undeclared relation at load", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      expect(() =>
        load(
          dir,
          `roles:
  - requirement
${RELATIONS}
validation:
  requirement:
    approved:
      requiresRelations:
        - relation: depends_on
          role: requirement
`,
        ),
      ).to.throw(
        /Validation rule 'requirement.approved'.requiresRelations names relation 'depends_on', which is not declared in relations/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects an undeclared role at load", () => {
    const dir = mkdtempSync(join(tmpdir(), "validate-workflow-"));
    try {
      expect(() =>
        load(
          dir,
          `roles:
  - requirement
${RELATIONS}
validation:
  requirement:
    approved:
      requiresRelations:
        - relation: refines
          role: implementation
`,
        ),
      ).to.throw(
        /Validation rule 'requirement.approved'.requiresRelations names role 'implementation', which is not defined in roles/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
