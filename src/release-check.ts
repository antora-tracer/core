/**
 * Release-consistency checking: validates that package.json, git tags,
 * maintenance branches, CI playbook refs, and the changelog agree on the
 * release version. Pure validation logic plus a git/file reader.
 *
 * This is a self-check utility for the repository, not part of the extension.
 */

import { execFileSync, execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load as yamlLoad } from "js-yaml";

/**
 * A CI playbook content source: the refs it declares and the refs that exist
 * where it points. A source may point at another repository, whose refs this
 * repository does not hold.
 */
export interface PlaybookSource {
  url: string;
  refs: string[];
  available: string[];
}

export interface ReleaseState {
  version: string;
  branches: string[];
  tags: string[];
  playbookSources: PlaybookSource[];
  changelog: string;
}

function git(args: string, cwd: string): string {
  try {
    return execSync(`git ${args}`, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function gitArgs(args: string[], cwd: string): string {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

/**
 * Compare two git URLs by the repository they name, so `git@github.com:o/r.git`
 * and `https://github.com/o/r` are one repository. CI sets `origin` without the
 * `.git` suffix the playbook spells out.
 */
export function normalizeUrl(url: string): string {
  return url
    .replace(/^git@([^:]+):/, "https://$1/")
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");
}

/** Branch and tag names a git URL lists, without the peeled-tag entries. */
function remoteRefs(url: string, cwd: string): string[] {
  const refs: string[] = [];
  for (const line of gitArgs(
    ["ls-remote", "--heads", "--tags", url],
    cwd,
  ).split("\n")) {
    const ref = line.split("\t")[1];
    if (!ref || ref.endsWith("^{}")) continue;
    refs.push(ref.replace(/^refs\/(?:heads|tags)\//, ""));
  }
  return refs;
}

/**
 * The refs a source can offer: what its own URL lists, plus this checkout's
 * refs when the source is this repository. Local refs matter there because the
 * documented release sequence runs the check before the tag and the maintenance
 * branch are pushed.
 */
export function sourceAvailability(
  url: string,
  originUrl: string,
  localRefs: string[],
  remote: string[],
): string[] {
  const available = new Set(remote);
  if (originUrl && normalizeUrl(url) === normalizeUrl(originUrl)) {
    for (const ref of localRefs) available.add(ref);
  }
  return [...available];
}

/**
 * List branches and tags visible to this checkout, merged with the refs on
 * `origin`. CI checkouts are shallow and single-ref, so local refs alone miss
 * the maintenance branch and the release tag; querying the remote keeps the
 * check meaningful there.
 */
function listRefs(cwd: string): { branches: string[]; tags: string[] } {
  const branches = new Set(
    git("for-each-ref --format='%(refname:short)' refs/heads/", cwd)
      .split("\n")
      .filter(Boolean),
  );
  const tags = new Set(git("tag --list", cwd).split("\n").filter(Boolean));

  for (const line of git("ls-remote --heads --tags origin", cwd).split("\n")) {
    const ref = line.split("\t")[1];
    if (!ref) continue;
    if (ref.startsWith("refs/heads/")) {
      branches.add(ref.slice("refs/heads/".length));
    } else if (ref.startsWith("refs/tags/") && !ref.endsWith("^{}")) {
      tags.add(ref.slice("refs/tags/".length));
    }
  }

  return { branches: [...branches], tags: [...tags] };
}

/**
 * Read the live repository state from the given working directory.
 */
export function gatherState(cwd: string): ReleaseState {
  const pkg = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
  const playbook = yamlLoad(
    readFileSync(join(cwd, "antora-playbook-ci.yml"), "utf8"),
  ) as {
    content?: {
      sources?: Array<{ url?: string; branches?: string[]; tags?: string[] }>;
    };
  };
  const { branches, tags } = listRefs(cwd);
  const localRefs = [...branches, ...tags];
  const originUrl = git("remote get-url origin", cwd);
  const remoteByUrl = new Map<string, string[]>();
  const playbookSources: PlaybookSource[] = [];
  for (const src of playbook.content?.sources ?? []) {
    const url = src.url ?? "";
    if (!remoteByUrl.has(url)) remoteByUrl.set(url, remoteRefs(url, cwd));
    playbookSources.push({
      url,
      refs: [...(src.branches ?? []), ...(src.tags ?? [])],
      available: sourceAvailability(
        url,
        originUrl,
        localRefs,
        remoteByUrl.get(url) ?? [],
      ),
    });
  }
  return {
    version: pkg.version,
    branches,
    tags,
    playbookSources,
    changelog: readFileSync(join(cwd, "CHANGELOG.md"), "utf8"),
  };
}

/**
 * Validate a release state object. Returns findings (empty array = consistent).
 */
export function checkConsistency(state: ReleaseState): string[] {
  const findings: string[] = [];
  const { version, branches, tags, playbookSources, changelog } = state;

  const tag = `v${version}`;
  if (!tags.includes(tag)) {
    findings.push(`missing git tag ${tag} (package.json is ${version})`);
  }

  const [major, minor] = version.split(".").map(Number);
  const maintBranch = `v${major}.${minor}.x`;
  if (!branches.includes(maintBranch)) {
    findings.push(
      `missing maintenance branch ${maintBranch} for release ${version}`,
    );
  }

  if (!changelog.includes(`## [${version}]`)) {
    findings.push(`missing changelog entry [${version}]`);
  }

  for (const source of playbookSources) {
    for (const ref of source.refs) {
      if (ref === "HEAD") continue; // local preview sentinel, not a real ref
      if (!source.available.includes(ref)) {
        findings.push(`playbook ref '${ref}' does not exist in ${source.url}`);
      }
    }
  }

  return findings;
}
