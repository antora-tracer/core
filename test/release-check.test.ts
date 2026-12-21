/**
 * Tests for the release-consistency checker: the pure validation logic that
 * decides whether a release state is internally consistent.
 */

import { expect } from "chai";
import {
  checkConsistency,
  normalizeUrl,
  type ReleaseState,
  sourceAvailability,
} from "../src/release-check.js";

const SELF_URL = "https://github.com/rattermeyer/antora-tracer.git";
const OTHER_URL = "https://github.com/antora-tracer/tracer-spec.git";

function state(overrides: Partial<ReleaseState> = {}): ReleaseState {
  return {
    version: "0.20.0",
    branches: ["main", "v0.20.x"],
    tags: ["v0.20.0"],
    playbookSources: [
      {
        url: SELF_URL,
        refs: ["main", "v0.20.x"],
        available: ["main", "v0.20.x", "v0.20.0"],
      },
    ],
    changelog: "# Changelog\n\n## [0.20.0] — 2026-08-19\n\n### Added\n- x\n",
    ...overrides,
  };
}

describe("release-check", () => {
  it("passes a consistent release", () => {
    expect(checkConsistency(state())).to.be.empty;
  });

  it("reports a missing git tag", () => {
    const findings = checkConsistency(state({ tags: [] }));
    expect(findings.some((f) => f.includes("missing git tag v0.20.0"))).to.be
      .true;
  });

  it("reports a missing maintenance branch", () => {
    const findings = checkConsistency(state({ branches: ["main"] }));
    expect(findings.some((f) => f.includes("maintenance branch v0.20.x"))).to.be
      .true;
  });

  it("reports a missing changelog entry", () => {
    const findings = checkConsistency(state({ changelog: "# Changelog\n" }));
    expect(findings.some((f) => f.includes("[0.20.0]"))).to.be.true;
  });

  it("reports a playbook ref that does not exist", () => {
    const findings = checkConsistency(
      state({
        playbookSources: [
          {
            url: SELF_URL,
            refs: ["main", "v0.99.x"],
            available: ["main", "v0.20.x"],
          },
        ],
      }),
    );
    expect(findings.some((f) => f.includes("v0.99.x"))).to.be.true;
  });

  it("accepts an external source's ref that only its own repository has", () => {
    const findings = checkConsistency(
      state({
        branches: ["main", "v0.20.x"],
        playbookSources: [
          {
            url: OTHER_URL,
            refs: ["main", "v0.1.x"],
            available: ["main", "v0.1.x"],
          },
        ],
      }),
    );
    expect(findings).to.be.empty;
  });

  it("reports an external source's ref that its repository lacks", () => {
    const findings = checkConsistency(
      state({
        playbookSources: [
          { url: OTHER_URL, refs: ["main", "v0.1.x"], available: ["main"] },
        ],
      }),
    );
    expect(findings.some((f) => f.includes("v0.1.x") && f.includes(OTHER_URL)))
      .to.be.true;
  });
});

describe("release-check ref availability", () => {
  it("keeps this checkout's refs for this repository's own source", () => {
    const available = sourceAvailability(
      SELF_URL,
      "https://github.com/rattermeyer/antora-tracer",
      ["v0.20.x"],
      [],
    );
    expect(available).to.include("v0.20.x");
  });

  it("does not lend this checkout's refs to another repository's source", () => {
    const available = sourceAvailability(
      OTHER_URL,
      "https://github.com/rattermeyer/antora-tracer",
      ["v0.20.x"],
      ["main"],
    );
    expect(available).not.to.include("v0.20.x");
  });

  it("treats an ssh and an https URL of one repository as one", () => {
    expect(
      normalizeUrl("git@github.com:antora-tracer/tracer-spec.git"),
    ).to.equal(normalizeUrl("https://github.com/antora-tracer/tracer-spec"));
  });
});
