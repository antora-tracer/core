/**
 * Tests for `roleGuidance` merging through the `extends` chain: the entry merges
 * per role and per key, and an explicitly empty `idPrefix` clears an inherited
 * one instead of the derived entry replacing the base entry wholesale.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect } from "chai";
import { ConfigLoader } from "../src/config/TraceabilityConfig.js";

const TMP_PREFIX = join(tmpdir(), "role-guidance-merge-");

const BASE = `
name: base
version: 1.0.0
traceability:
  roles:
    - requirement
    - design
  roleGuidance:
    requirement:
      page: base-requirement.adoc
      idPrefix: REQ
    design:
      page: base-design.adoc
      idPrefix: ARC
`;

/**
 * Load a project config whose `extends` base is the fixture above.
 *
 * The private resolver knows built-ins and cwd-relative files only, so the
 * fixture is injected through it rather than through the working directory.
 */
function loadProject(dir: string, projectYaml: string) {
  const presetPath = join(dir, "base.yml");
  writeFileSync(presetPath, BASE);
  const configPath = join(dir, "traceability.yml");
  writeFileSync(configPath, projectYaml);

  const loader = new ConfigLoader();
  const seam = loader as unknown as {
    getPresetPath: (name: string) => string | null;
  };
  seam.getPresetPath = () => presetPath;
  return loader.load(configPath);
}

describe("roleGuidance merge", () => {
  it("keeps the base's idPrefix when the derived config declares only the page", () => {
    const dir = mkdtempSync(TMP_PREFIX);
    try {
      const config = loadProject(
        dir,
        `
extends: base
roles: [requirement]
roleGuidance:
  requirement:
    page: project-requirement.adoc
`,
      );

      // The measured defect: the whole entry used to be replaced, so REQ was
      // lost and a project had to restate a convention it only wanted to keep.
      expect(config.roleGuidance?.requirement.page).to.match(
        /project-requirement\.adoc$/,
      );
      expect(config.roleGuidance?.requirement.idPrefix).to.equal("REQ");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("keeps the base's page when the derived config declares only the idPrefix", () => {
    const dir = mkdtempSync(TMP_PREFIX);
    try {
      const config = loadProject(
        dir,
        `
extends: base
roles: [requirement]
roleGuidance:
  requirement:
    idPrefix: FR
`,
      );

      expect(config.roleGuidance?.requirement.idPrefix).to.equal("FR");
      expect(config.roleGuidance?.requirement.page).to.match(
        /base-requirement\.adoc$/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("clears an inherited idPrefix declared as an empty string", () => {
    const dir = mkdtempSync(TMP_PREFIX);
    try {
      const config = loadProject(
        dir,
        `
extends: base
roles: [requirement]
roleGuidance:
  requirement:
    idPrefix: ""
`,
      );

      // The empty string is the spelling that drops the inherited prefix; the
      // value is kept rather than dropped at normalization so the merge can
      // tell it apart from a key the derived config never names.
      expect(config.roleGuidance?.requirement.idPrefix).to.equal("");
      expect(config.roleGuidance?.requirement.page).to.match(
        /base-requirement\.adoc$/,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("leaves the base's other roles equal to the base", () => {
    const dir = mkdtempSync(TMP_PREFIX);
    try {
      const config = loadProject(
        dir,
        `
extends: base
roles: [requirement, design]
roleGuidance:
  design:
    page: project-design.adoc
`,
      );

      expect(config.roleGuidance?.design.page).to.match(
        /project-design\.adoc$/,
      );
      expect(config.roleGuidance?.design.idPrefix).to.equal("ARC");
      expect(config.roleGuidance?.requirement.page).to.match(
        /base-requirement\.adoc$/,
      );
      expect(config.roleGuidance?.requirement.idPrefix).to.equal("REQ");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("keeps a built-in preset's idPrefix when a project overrides its page", () => {
    const dir = mkdtempSync(TMP_PREFIX);
    try {
      writeFileSync(join(dir, "my-req.adoc"), "= Custom\n");
      const configPath = join(dir, "traceability.yml");
      writeFileSync(
        configPath,
        [
          "extends: requirements-engineering",
          "roles: [requirement]",
          "roleGuidance:",
          "  requirement:",
          "    page: my-req.adoc",
        ].join("\n"),
      );

      const config = new ConfigLoader().load(configPath);

      expect(config.roleGuidance?.requirement.page).to.match(/my-req\.adoc$/);
      expect(config.roleGuidance?.requirement.idPrefix).to.equal("REQ");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
