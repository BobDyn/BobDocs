#!/usr/bin/env node
// Fails when a page names a BobSim or BobLib path, or a `make` target, that
// does not exist in those repos.
//
// BobDocs describes two other repos, so its pages drift when code moves there
// and nothing here fails. The VitePress build checks links between pages. This
// check covers what the build cannot see:
//
// - A path in backticks, such as `simulations/response/mbd/build_vehicle_sim.mos`,
//   that matches no file or folder in BobSim, BobLib or BobDocs.
// - A `make <target>` that matches no rule in BobSim's, BobLib's or BobDocs's
//   makefile.
// - A folder name from the BobSim layout that BobSim #82 removed on
//   2026-10-10 (`_0_Utils` ... `_5_App`).
//
// Usage: node tests/docs-check.mjs [--bobsim DIR] [--boblib DIR]
// It needs local clones. See the "Docs check" section of docs/contributing.md.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const IGNORE_FILE = ".docs-check-ignore";

// A backticked token is a path only if it has a slash and ends in one of
// these, or in a slash. Anything else (`n/c`, `km/h`) is prose.
const PATH_SUFFIXES = [
  ".py", ".md", ".yml", ".yaml", ".json", ".toml", ".mo", ".mos", ".csv",
  ".txt", ".sh", ".ts", ".js", ".vue", ".ini", ".cfg", ".npz", ".html",
];
// These mark a pattern, a placeholder, a URL, an image tag or a command, not
// one real path.
const NOT_A_PATH = /[*?<>{}$|\s[\]=():@]|\.\.\./;
const INLINE_CODE = /(`+)(.+?)\1/g;
const FENCE = /^\s*(`{3,}|~{3,})/;
const MAKE_CALL = /(?:^|[\s(;&|])make\s+([^\n`]*)/g;
const TARGET = /^[A-Za-z0-9][A-Za-z0-9_.%/*-]*$/;
const MAKE_RULE = /^([A-Za-z0-9_.%/-][A-Za-z0-9_.%/\s-]*?)\s*::?(?!=)/;
const MAKE_VALUE_OPTIONS = new Set(["-C", "-f", "-I", "-o", "-W", "--directory", "--file"]);
// BobSim's top-level folders before BobSim #82, such as `_3_StandardSim`.
export const OLD_LAYOUT = /(?<![A-Za-z0-9])_[0-5]_[A-Z][A-Za-z]+/g;

/** Reads `.docs-check-ignore`: one glob per line, `#` starts a comment. */
export function readIgnore(text) {
  return text
    .split("\n")
    .map((line) => line.replace(/#.*/, "").trim())
    .filter(Boolean)
    .map(globToRegExp);
}

export function globToRegExp(glob) {
  let out = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        out += ".*";
        i++;
      } else {
        out += "[^/]*";
      }
    } else if (c === "?") {
      out += "[^/]";
    } else {
      out += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`^${out}$`);
}

/** Every rule name in a makefile. A pattern rule such as `%.o` is skipped. */
export function makeTargets(text) {
  const targets = new Set();
  for (const raw of text.split("\n")) {
    if (raw.startsWith("\t") || raw.startsWith("#")) continue;
    const match = MAKE_RULE.exec(raw);
    if (!match) continue;
    for (const name of match[1].split(/\s+/)) {
      if (name && !name.includes("%") && !name.startsWith(".")) targets.add(name);
    }
  }
  return targets;
}

/** The targets named by one `make ...` command line, without options or VAR=value. */
export function targetsInCall(args) {
  const words = args.split(/\s+/).filter(Boolean);
  const found = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i].replace(/[;,.)]+$/, "");
    if (MAKE_VALUE_OPTIONS.has(word)) {
      i++;
      continue;
    }
    if (word.startsWith("-") || word.includes("=")) continue;
    if (word === "&&" || word === "||" || word === "|" || word === "#") break;
    if (!TARGET.test(word)) break;
    found.push(word);
  }
  return found;
}

function looksLikePath(token) {
  if (!token.includes("/") || NOT_A_PATH.test(token)) return false;
  if (/^(?:\/|~|\.\.?\/|https?:|\.venv)/.test(token)) return false;
  return token.endsWith("/") || PATH_SUFFIXES.some((suffix) => token.endsWith(suffix));
}

/**
 * Finds the problems in one page.
 *
 * `repo` holds `roots` (folders a path can be relative to), `targets` (every
 * make target) and `ignore` (RegExps from `.docs-check-ignore`).
 */
export function checkPage(file, text, repo) {
  const problems = [];
  const report = (line, message) => problems.push({ file, line, message });
  let fence = null;

  text.split("\n").forEach((rawLine, index) => {
    const line = index + 1;
    const fenceMatch = FENCE.exec(rawLine);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (fence === null) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      return;
    }

    for (const old of rawLine.matchAll(OLD_LAYOUT)) {
      if (repo.ignore.some((re) => re.test(old[0]))) continue;
      report(
        line,
        `\`${old[0]}\` is a BobSim folder from before 2026-10-10. Use the current ` +
          "layout (bobsim/, app/, external/, tests/).",
      );
    }

    const code = fence !== null ? [rawLine] : [...rawLine.matchAll(INLINE_CODE)].map((m) => m[2]);
    for (const span of code) {
      for (const call of span.matchAll(MAKE_CALL)) {
        for (const target of targetsInCall(call[1])) {
          if (repo.ignore.some((re) => re.test(`make ${target}`))) continue;
          const pattern = globToRegExp(target);
          if (![...repo.targets].some((t) => pattern.test(t))) {
            report(line, `\`make ${target}\` is not a make target in BobSim, BobLib or BobDocs.`);
          }
        }
      }
      if (fence !== null) continue;
      const token = span.trim();
      if (!looksLikePath(token) || token.match(OLD_LAYOUT)) continue;
      if (repo.ignore.some((re) => re.test(token))) continue;
      const bare = token.replace(/\/$/, "");
      if (!repo.roots.some((root) => existsSync(path.join(root, bare)))) {
        report(line, `\`${token}\` is not a path in BobSim, BobLib or BobDocs.`);
      }
    }
  });
  return problems;
}

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === "public" || entry.name === ".vitepress" ? [] : markdownFiles(full);
    }
    return entry.name.endsWith(".md") ? [full] : [];
  });
}

function isDir(dir) {
  return Boolean(dir) && existsSync(dir) && statSync(dir).isDirectory();
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--bobsim") args.bobsim = argv[++i];
    else if (argv[i] === "--boblib") args.boblib = argv[++i];
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  return args;
}

// Older releases used engines/boblib. Always prefer the submodule belonging
// to the BobSim checkout being checked over a separate development clone.
export function defaultBobLib(bobsim) {
  for (const location of ["external/BobLib", "engines/boblib"]) {
    const candidate = path.join(bobsim, location);
    if (["BobLib/package.mo", "package.mo"].some(file => existsSync(path.join(candidate, file)))) {
      return candidate;
    }
  }
  return path.join(bobsim, "..", "BobLib");
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const args = parseArgs(process.argv.slice(2));
  const bobsim = path.resolve(args.bobsim ?? process.env.BOBSIM_DIR ?? path.join(root, "..", "BobSim"));
  const boblib = path.resolve(args.boblib ?? process.env.BOBLIB_DIR ?? defaultBobLib(bobsim));
  for (const [name, dir] of [["BobSim", bobsim], ["BobLib", boblib]]) {
    if (!isDir(dir) || readdirSync(dir).length === 0) {
      console.error(
        `docs-check: no ${name} clone at ${dir}. Clone it next to BobDocs, ` +
          `or pass --${name.toLowerCase()} DIR.`,
      );
      process.exit(2);
    }
  }

  const targets = new Set();
  for (const dir of [bobsim, boblib, root]) {
    for (const name of ["makefile", "Makefile", "GNUmakefile"]) {
      const file = path.join(dir, name);
      if (existsSync(file)) makeTargets(readFileSync(file, "utf8")).forEach((t) => targets.add(t));
    }
  }
  const ignorePath = path.join(root, IGNORE_FILE);
  const repo = {
    // BobLib pages name paths from the repo root (`Tests/`) and from inside
    // the package (`Records/VehicleRecord/`).
    roots: [bobsim, boblib, path.join(boblib, "BobLib"), root, path.join(root, "docs")],
    targets,
    ignore: existsSync(ignorePath) ? readIgnore(readFileSync(ignorePath, "utf8")) : [],
  };

  const problems = markdownFiles(path.join(root, "docs")).flatMap((file) =>
    checkPage(path.relative(root, file), readFileSync(file, "utf8"), repo),
  );
  for (const p of problems) console.log(`${p.file}:${p.line}: ${p.message}`);
  if (problems.length > 0) {
    console.log(
      `\n${problems.length} problem(s). Fix the page, or add a glob to ${IGNORE_FILE} ` +
        "with a comment that says why.",
    );
    process.exit(1);
  }
  console.log(`docs-check: no problems (BobSim ${bobsim}, BobLib ${boblib}).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
