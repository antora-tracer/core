/**
 * Tests for `historyRelations`: normalization, validation, and merge through
 * the extends chain.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "chai";
import { ConfigLoader } from "../src/config/TraceabilityConfig.js";

function load(dir: string, content: string) {
  const configPath = join(dir, "traceability.yml");
  writeFileSync(configPath, content);
  const loader = new ConfigLoader();
  return loader.load(configPath);
}

describe("historyRelations", () => {
  it("normalizes configured types and keeps them through extends", () => {
    const dir = mkdtempSync(join(tmpdir(), "history-relations-"));
    try {
      const config = load(
        dir,
        `
extends: minimal
roles:
  - requirement
  - design
relations:
  requirement:
    design:
      records:
        reverse: recorded_by
historyRelations:
  - Records
`,
      );
      expect(config.historyRelations).to.deep.equal(["records"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects a history relation that is not declared in relations", () => {
    const dir = mkdtempSync(join(tmpdir(), "history-relations-"));
    try {
      expect(() =>
        load(
          dir,
          `
roles:
  - requirement
relations:
  requirement:
    requirement:
      refines:
        reverse: refined_by
historyRelations:
  - records
`,
        ),
      ).to.throw(/historyRelations type 'records' is not declared in relations/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
