/**
 * Tests for the `role-metadata` report: a role's declared vocabulary is
 * answerable for a role that declares no guidance anywhere in the chain.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "chai";

// The built CLI, beside this compiled test file: lib/test -> lib/src/cli.js.
const CLI = fileURLToPath(new URL("../src/cli.js", import.meta.url));

// `risk` is declared as a role and carries vocabulary, and no preset or project
// entry gives it a guidance page: the case the guidance report cannot answer.
const CONFIG = `extends: minimal

roles:
  - requirement
  - test
  - risk

roleMetadata:
  requirement:
    levels: [platform, component]
  risk:
    kind: technical
    levels: [system, unit]
`;

function project(): string {
  const dir = mkdtempSync(join(tmpdir(), "role-metadata-"));
  writeFileSync(join(dir, "traceability.yml"), CONFIG);
  return dir;
}

function run(dir: string, ...args: string[]) {
  return spawnSync(
    "node",
    [CLI, "--config", join(dir, "traceability.yml"), ...args],
    { encoding: "utf8" },
  );
}

describe("role-metadata command", () => {
  it("reports a role's vocabulary as a JSON object", () => {
    const dir = project();
    try {
      const res = run(dir, "role-metadata", "risk", "--json");

      expect(res.status, res.stderr).to.equal(0);
      expect(JSON.parse(res.stdout)).to.deep.equal({
        role: "risk",
        metadata: { kind: "technical", levels: ["system", "unit"] },
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reports vocabulary for a role the guidance report cannot answer for", () => {
    const dir = project();
    try {
      const guidance = run(dir, "role-guidance", "risk", "--json");
      expect(guidance.status, guidance.stdout).to.not.equal(0);
      expect(`${guidance.stdout}${guidance.stderr}`).to.include(
        "No guidance for role 'risk'",
      );

      const res = run(dir, "role-metadata", "risk", "--json");
      expect(res.status, res.stderr).to.equal(0);
      expect(JSON.parse(res.stdout).metadata).to.deep.equal({
        kind: "technical",
        levels: ["system", "unit"],
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("prints one key per line without --json", () => {
    const dir = project();
    try {
      const res = run(dir, "role-metadata", "risk");

      expect(res.status, res.stderr).to.equal(0);
      expect(res.stdout).to.equal("kind: technical\nlevels: system, unit\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("omits the metadata field for a declared role that declares no vocabulary", () => {
    const dir = project();
    try {
      // `test` is declared and carries no roleMetadata: the absence is a fact
      // about the project, not a failure, and the field is omitted rather than
      // emitted as an empty object.
      const json = run(dir, "role-metadata", "test", "--json");
      expect(json.status, json.stderr).to.equal(0);
      expect(JSON.parse(json.stdout)).to.deep.equal({ role: "test" });

      const prose = run(dir, "role-metadata", "test");
      expect(prose.status, prose.stderr).to.equal(0);
      expect(prose.stdout).to.equal("");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("fails for an undeclared role, naming the declared roles", () => {
    const dir = project();
    try {
      const res = run(dir, "role-metadata", "unknownrole");
      const out = `${res.stdout}${res.stderr}`;

      expect(res.status, out).to.not.equal(0);
      expect(out).to.include("unknownrole");
      for (const role of ["requirement", "test", "risk"]) {
        expect(out, `the message must name '${role}'`).to.include(role);
      }
      expect(res.stdout).to.not.include("metadata");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("resolves the vocabulary the configuration declares for the role", () => {
    const dir = project();
    try {
      const res = run(dir, "role-metadata", "requirement", "--json");

      expect(res.status, res.stderr).to.equal(0);
      expect(JSON.parse(res.stdout).metadata).to.deep.equal({
        levels: ["platform", "component"],
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
