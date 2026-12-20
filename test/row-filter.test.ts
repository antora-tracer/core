/**
 * Tests for the matrix row filter grammar: status, tag membership, and
 * attribute predicates, with the absent-attribute semantics spelled out.
 */

import { expect } from "chai";
import { compileRowFilter } from "../src/RowFilter.js";

type Filterable = {
  status?: string;
  tags?: string[];
  attributes: Record<string, string>;
};

function item(overrides: Partial<Filterable> = {}): Filterable {
  return { status: "approved", tags: [], attributes: {}, ...overrides };
}

describe("compileRowFilter", () => {
  it("selects by status", () => {
    const filter = compileRowFilter("status == 'approved'");
    expect(filter(item())).to.equal(true);
    expect(filter(item({ status: "draft" }))).to.equal(false);
  });

  it("excludes by status inequality", () => {
    const filter = compileRowFilter("status != 'approved'");
    expect(filter(item({ status: "draft" }))).to.equal(true);
    expect(filter(item())).to.equal(false);
  });

  it("selects by tag membership", () => {
    const filter = compileRowFilter("'security' in tags");
    expect(filter(item({ tags: ["security"] }))).to.equal(true);
    expect(filter(item({ tags: ["performance"] }))).to.equal(false);
  });

  it("selects an item whose attribute equals the value", () => {
    const filter = compileRowFilter("level == 'platform'");
    expect(
      filter(item({ attributes: { level: "platform" } })),
    ).to.equal(true);
  });

  it("excludes an item whose attribute holds another value", () => {
    const filter = compileRowFilter("level == 'platform'");
    expect(
      filter(item({ attributes: { level: "component" } })),
    ).to.equal(false);
  });

  it("does not match equality when the attribute is absent", () => {
    const filter = compileRowFilter("level == 'platform'");
    expect(filter(item({ attributes: {} }))).to.equal(false);
  });

  it("matches inequality when the attribute is absent", () => {
    const filter = compileRowFilter("level != 'platform'");
    expect(filter(item({ attributes: {} }))).to.equal(true);
  });

  it("matches inequality when the attribute differs", () => {
    const filter = compileRowFilter("level != 'platform'");
    expect(
      filter(item({ attributes: { level: "component" } })),
    ).to.equal(true);
    expect(
      filter(item({ attributes: { level: "platform" } })),
    ).to.equal(false);
  });

  it("addresses an attribute key containing a hyphen", () => {
    const filter = compileRowFilter("external-id == 'jira-1'");
    expect(
      filter(item({ attributes: { "external-id": "jira-1" } })),
    ).to.equal(true);
  });

  it("combines an attribute predicate with a status predicate", () => {
    const filter = compileRowFilter(
      "status == 'approved' and level == 'platform'",
    );
    expect(
      filter(item({ attributes: { level: "platform" } })),
    ).to.equal(true);
    expect(
      filter(item({ status: "draft", attributes: { level: "platform" } })),
    ).to.equal(false);
    expect(filter(item({ attributes: { level: "component" } }))).to.equal(
      false,
    );
  });

  it("combines tag negation with an attribute predicate in parentheses", () => {
    const filter = compileRowFilter(
      "('security' not in tags) and level == 'platform'",
    );
    expect(filter(item({ attributes: { level: "platform" } }))).to.equal(true);
    expect(
      filter(item({ tags: ["security"], attributes: { level: "platform" } })),
    ).to.equal(false);
    expect(filter(item({ attributes: { level: "component" } }))).to.equal(
      false,
    );
  });

  it("rejects a key that no operator follows, naming the position", () => {
    expect(() => compileRowFilter("level and status == 'approved'")).to.throw(
      /expected '==' or '!=' at position 6/,
    );
  });

  it("rejects an expression the tokenizer cannot read", () => {
    expect(() => compileRowFilter("status ~ 'approved'")).to.throw(
      /unsupported syntax at position 6/,
    );
  });

  it("rejects an unquoted value", () => {
    expect(() => compileRowFilter("level == platform")).to.throw(
      /expected a quoted string at position 9/,
    );
  });

  it("rejects an empty expression", () => {
    expect(() => compileRowFilter("   ")).to.throw(
      /expression must not be empty/,
    );
  });
});
