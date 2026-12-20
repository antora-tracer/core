/**
 * Tests for per-role vocabulary (`roleMetadata`): declaration, shape
 * validation, merge through the extends chain, and the inert default.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "chai";
import { ConfigLoader } from "../src/config/TraceabilityConfig.js";

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "role-metadata-"));
}

function load(dir: string, content: string) {
  const configPath = join(dir, "traceability.yml");
  writeFileSync(configPath, content);
  const loader = new ConfigLoader();
  return loader.load(configPath);
}

describe("roleMetadata", () => {
  it("resolves a declared list value", () => {
    const dir = tempDir();
    try {
      const config = load(
        dir,
        `
roles:
  - requirement
roleMetadata:
  requirement:
    levels: [platform, component]
`,
      );
      expect(config.roleMetadata?.requirement.levels).to.deep.equal([
        "platform",
        "component",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("accepts a scalar value", () => {
    const dir = tempDir();
    try {
      const config = load(
        dir,
        `
roles:
  - requirement
roleMetadata:
  requirement:
    owner: platform-team
`,
      );
      expect(config.roleMetadata?.requirement.owner).to.equal("platform-team");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("lowercases the role key and keeps vocabulary keys verbatim", () => {
    const dir = tempDir();
    try {
      const config = load(
        dir,
        `
roles:
  - requirement
roleMetadata:
  Requirement:
    externalId: jira-1
`,
      );
      expect(config.roleMetadata?.requirement).to.deep.equal({
        externalId: "jira-1",
      });
      expect(config.roleMetadata?.Requirement).to.equal(undefined);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects a role the configuration does not declare", () => {
    const dir = tempDir();
    try {
      expect(() =>
        load(
          dir,
          `
roles:
  - requirement
roleMetadata:
  unknownrole:
    levels: [platform]
`,
        ),
      ).to.throw(/roleMetadata role 'unknownrole' is not defined in roles/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects a value that is neither a scalar nor a list of scalars", () => {
    const dir = tempDir();
    try {
      expect(() =>
        load(
          dir,
          `
roles:
  - requirement
roleMetadata:
  requirement:
    levels:
      name: platform
`,
        ),
      ).to.throw(
        /roleMetadata for role 'requirement' key 'levels' must be a scalar or a list of scalars/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("rejects a list holding a non-scalar", () => {
    const dir = tempDir();
    try {
      expect(() =>
        load(
          dir,
          `
roles:
  - requirement
roleMetadata:
  requirement:
    levels: [platform, {name: component}]
`,
        ),
      ).to.throw(/key 'levels' must be a scalar or a list of scalars/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("is inert when no vocabulary is declared", () => {
    const dir = tempDir();
    try {
      const config = load(
        dir,
        `
roles:
  - requirement
`,
      );
      expect(config.roleMetadata).to.equal(undefined);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("merges per key through the extends chain", () => {
    const dir = tempDir();
    try {
      // No built-in preset declares roleMetadata: the vocabulary is project
      // data, so the base of the merge is supplied here and the resolver is
      // pointed at it rather than at the shipped preset tree.
      const presetPath = join(dir, "base.yml");
      writeFileSync(
        presetPath,
        `
name: base
version: 1.0.0
traceability:
  roles:
    - requirement
  roleMetadata:
    requirement:
      levels: [platform, component]
      kinds: [functional]
`,
      );
      const configPath = join(dir, "traceability.yml");
      writeFileSync(
        configPath,
        `
extends: base
roles:
  - requirement
roleMetadata:
  requirement:
    levels: [system, software]
`,
      );

      const loader = new ConfigLoader();
      // The private resolver knows built-ins and cwd-relative files only, so the
      // fixture is injected through it rather than through the working directory.
      const seam = loader as unknown as {
        getPresetPath: (name: string) => string | null;
      };
      seam.getPresetPath = () => presetPath;
      const config = loader.load(configPath);

      // The overridden key takes the project's value; the preset's other key
      // survives the merge.
      expect(config.roleMetadata?.requirement.levels).to.deep.equal([
        "system",
        "software",
      ]);
      expect(config.roleMetadata?.requirement.kinds).to.deep.equal([
        "functional",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
