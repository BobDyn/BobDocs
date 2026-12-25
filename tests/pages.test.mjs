// Site-wide rules for docs/ that markdownlint and the VitePress build do not
// check. See the "Tests" section of docs/contributing.md.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const PUBLIC = path.join(DOCS, "public");
// Served by name, so nothing in the site links to them.
const UNLINKED_PUBLIC_FILES = new Set(["robots.txt"]);

function walk(dir, keep, skip = new Set()) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return skip.has(entry.name) ? [] : walk(full, keep, skip);
    return keep(entry.name) ? [full] : [];
  });
}

const rel = (file) => path.relative(ROOT, file).split(path.sep).join("/");
const pages = walk(DOCS, (name) => name.endsWith(".md"), new Set(["public", ".vitepress"]));
const sources = [
  ...pages,
  ...walk(DOCS, (name) => name.endsWith(".vue"), new Set(["public", ".vitepress"])),
  ...walk(path.join(DOCS, ".vitepress"), (name) => /\.(ts|vue|css|mts)$/.test(name), new Set(["cache", "dist"])),
];

export function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (field) fields[field[1]] = field[2].trim();
  }
  return fields;
}

test("every page has frontmatter with a layout, and a title unless it is the home page", () => {
  const problems = [];
  for (const file of pages) {
    const fields = frontmatter(readFileSync(file, "utf8"));
    if (!fields) {
      problems.push(`${rel(file)}: no frontmatter`);
      continue;
    }
    if (!fields.layout) problems.push(`${rel(file)}: no layout`);
    if (fields.layout !== "home" && !fields.title) problems.push(`${rel(file)}: no title`);
  }
  assert.deepEqual(problems, [], "Add the frontmatter that AGENTS.md 'Adding a page' asks for.");
});

// A root-relative URL to a file with an extension, such as /images/x.png or
// /report.pdf. Page links have no extension (cleanUrls), so they are not matched.
const ASSET = /(?<=["'(\s])\/((?:[\w.-]+\/)*[\w.-]+\.(?:png|jpe?g|gif|svg|webp|pdf|mp4|webm|js|ico|txt))(?=[)"'\s?#])/g;

test("every asset that a page or component names exists in docs/public", () => {
  const problems = [];
  let found = 0;
  for (const file of sources) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, index) => {
        for (const match of line.matchAll(ASSET)) {
          found++;
          if (!existsSync(path.join(PUBLIC, match[1]))) {
            problems.push(`${rel(file)}:${index + 1}: /${match[1]} is not in docs/public/`);
          }
        }
      });
  }
  assert.ok(found > 10, `expected pages to name assets, found ${found}`);
  assert.deepEqual(problems, []);
});

test("every file in docs/public is used by a page or component", () => {
  const text = sources.map((file) => readFileSync(file, "utf8")).join("\n");
  const unused = walk(PUBLIC, () => true)
    .map((file) => path.relative(PUBLIC, file).split(path.sep).join("/"))
    .filter((name) => {
      if (UNLINKED_PUBLIC_FILES.has(name)) return false;
      // Only a root-relative URL counts. A BobSim output path such as
      // results/report.pdf that ends in the same name does not.
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return !new RegExp(`["'(\\s=]/${escaped}(?=[)"'\\s?#]|$)`, "m").test(text);
    });
  assert.deepEqual(unused, [], "Delete unused files, or link them from a page.");
});

test("navigation covers the product guides and resolves to pages or public files", () => {
  const config = readFileSync(path.join(DOCS, ".vitepress", "config.ts"), "utf8");
  const links = [
    ...config.matchAll(/page\(\s*"[^"]*",\s*"(\/[^"]*)"\s*\)/g),
    ...config.matchAll(/link:\s*"(\/[^"]*)"/g),
  ].map((m) => m[1]);
  for (const path of ["/boblib/", "/bobsim/section-reference", "/bobdil/",
    "/api/equations", "/reference/vehicle-dynamics", "/reference/versions",
    "/bobsim/parameter-sweep"]) {
    assert.ok(links.includes(path), `missing guide in navigation: ${path}`);
  }
  const missing = links.filter((link) => {
    const bare = link.replace(/#.*$/, "");
    if (bare.endsWith(".pdf")) return !existsSync(path.join(PUBLIC, bare));
    const file = bare.endsWith("/") ? `${bare}index.md` : `${bare}.md`;
    return !existsSync(path.join(DOCS, file));
  });
  assert.deepEqual([...new Set(missing)], []);
});
