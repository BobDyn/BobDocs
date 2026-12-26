import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import {
  checkPage,
  defaultBobLib,
  globToRegExp,
  makeTargets,
  readIgnore,
  targetsInCall,
} from "./docs-check.mjs";

// Every fake repo goes in the system temp folder. Remove them all when the
// file ends, so a test run leaves nothing behind.
const fakeRoots = [];
after(() => {
  for (const root of fakeRoots) rmSync(root, { recursive: true, force: true });
});

function fakeRepo({ files = [], targets = [], ignore = "" } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "docs-check-"));
  fakeRoots.push(root);
  for (const file of files) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), "");
  }
  return { roots: [root], targets: new Set(targets), ignore: readIgnore(ignore) };
}

const messages = (problems) => problems.map((p) => `${p.line}: ${p.message}`);

test("globToRegExp keeps * inside one folder and lets ** cross folders", () => {
  assert.ok(globToRegExp("user_data/*").test("user_data/cache"));
  assert.ok(!globToRegExp("user_data/*").test("user_data/cache/modelica"));
  assert.ok(globToRegExp("user_data/**").test("user_data/cache/modelica/"));
  assert.ok(globToRegExp("standard-eval-*").test("standard-eval-transient"));
  assert.ok(!globToRegExp("a.b").test("axb"), "a dot is literal");
});

test("readIgnore drops comments and blank lines", () => {
  const ignore = readIgnore("# why\n\nresults/  # build output\n");
  assert.equal(ignore.length, 1);
  assert.ok(ignore[0].test("results/"));
});

test("makeTargets reads rules and skips recipes, variables and pattern rules", () => {
  const text = [
    "PYTHON ?= python3",
    "X := 1",
    ".PHONY: lint test",
    "lint test: deps",
    "\tmake not-a-rule: x",
    "%.o: %.c",
    "double:: a",
    "# comment: no",
  ].join("\n");
  assert.deepEqual([...makeTargets(text)].sort(), ["double", "lint", "test"]);
});

test("targetsInCall skips options, variables and what follows a shell operator", () => {
  assert.deepEqual(targetsInCall("app RUN= APP_PORT=8766"), ["app"]);
  assert.deepEqual(targetsInCall("-C sub -j4 build test && echo done"), ["build", "test"]);
  assert.deepEqual(targetsInCall("ci PYTHON=.venv/bin/python"), ["ci"]);
  assert.deepEqual(targetsInCall("lint."), ["lint"]);
});

test("a path that exists passes and one that does not fails", () => {
  const repo = fakeRepo({ files: ["simulations/response/config.yml"] });
  const text = "Edit `simulations/response/config.yml`, not `simulations/gone/config.yml`.";
  assert.deepEqual(messages(checkPage("p.md", text, repo)), [
    "1: `simulations/gone/config.yml` is not a path in BobSim, BobLib or BobDocs.",
  ]);
});

test("a folder path with a trailing slash resolves", () => {
  const repo = fakeRepo({ files: ["app/static/index.html"] });
  assert.deepEqual(checkPage("p.md", "See `app/static/`.", repo), []);
});

test("tokens that are not one real path are skipped", () => {
  const repo = fakeRepo();
  const text = [
    "`km/h` `n/c` `/usr/bin/omc` `~/.openmodelica/libraries` `../x.md`",
    "`http://localhost:5173/a.md` `openmodelica/openmodelica:v1.26.3-ompython`",
    "`user_data/workspaces/vehicles/<vehicle>/` `*/config.yml` `PYTHONPATH=/workspace`",
  ].join("\n");
  assert.deepEqual(checkPage("p.md", text, repo), []);
});

test("an old BobSim folder name fails once, in prose or in code", () => {
  const repo = fakeRepo();
  const text = "Results go to `_3_StandardSim/results/`.\nThe _5_App folder.";
  const found = messages(checkPage("p.md", text, repo));
  assert.equal(found.length, 2);
  assert.match(found[0], /^1: `_3_StandardSim` is a BobSim folder from before 2026-10-10/);
  assert.match(found[1], /^2: `_5_App`/);
});

test("an old folder name inside a longer word does not match", () => {
  assert.deepEqual(checkPage("p.md", "`my_3_StandardSim` and x_0_Utils", fakeRepo()), []);
});

test("make targets are checked inline and in fenced blocks", () => {
  const repo = fakeRepo({ targets: ["app", "standard-eval-transient"] });
  const text = [
    "Run `make app RUN=` then `make gone`.",
    "```bash",
    "make standard-eval-*",
    "make also-gone",
    "```",
    "Prose that says make sure is not a command.",
  ].join("\n");
  assert.deepEqual(messages(checkPage("p.md", text, repo)), [
    "1: `make gone` is not a make target in BobSim, BobLib or BobDocs.",
    "4: `make also-gone` is not a make target in BobSim, BobLib or BobDocs.",
  ]);
});

test("paths inside fenced blocks are not checked", () => {
  const text = "```text\nsimulations/gone/config.yml\n```";
  assert.deepEqual(checkPage("p.md", text, fakeRepo()), []);
});

test("a fence closes only on the same marker at least as long", () => {
  const repo = fakeRepo();
  const text = ["````md", "```", "`gone/x.py`", "````", "`gone/y.py`"].join("\n");
  assert.deepEqual(messages(checkPage("p.md", text, repo)), [
    "5: `gone/y.py` is not a path in BobSim, BobLib or BobDocs.",
  ]);
});

test("the ignore file silences paths, targets and old names", () => {
  const repo = fakeRepo({ ignore: "results/\nmake legacy\n_1_VisualSim\n" });
  const text = "`results/` `make legacy` `_1_VisualSim/`";
  assert.deepEqual(checkPage("p.md", text, repo), []);
});

test("the BobSim checkout determines the BobLib model source", (t) => {
  const root = mkdtempSync(path.join(tmpdir(), "bobdocs-checkout-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const sim = path.join(root, "BobSim");
  const sibling = path.join(root, "BobLib", "BobLib");
  mkdirSync(sibling, { recursive: true });
  writeFileSync(path.join(sibling, "package.mo"), "package BobLib end BobLib;");
  const pin = path.join(sim, "external", "BobLib");
  assert.equal(defaultBobLib(sim), pin);
  mkdirSync(path.join(pin, "BobLib"), { recursive: true });
  writeFileSync(path.join(pin, "BobLib", "package.mo"), "package BobLib end BobLib;");
  assert.equal(defaultBobLib(sim), pin);
});
