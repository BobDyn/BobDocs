# Agent Notes

BobDocs is the VitePress site published at [bobdyn.com](https://bobdyn.com). It
documents two other repos: **BobSim** (the analysis workspace) and **BobLib**
(the Modelica vehicle library). Nothing here is the source of truth for how
those work.

## The rule that matters most

**Verify claims against the code, not against this site.** Pages here drift
behind the repos they describe. Before editing a page that names a path, a
`make` target, a button, a config key, or a version, open the real thing:

| Claim about | Check |
| --- | --- |
| A `make` target, or what a command does | BobSim's `makefile` and `make help` — authoritative over any doc |
| App paths, saved files, UI labels | `app/storage.py`, `app/registry.py`, `app/static/index.html` |
| Study settings, solver options, sweeps | `simulations/` and `optimization/` configs |
| Modelica library versions | `simulations/response/mbd/build_vehicle_sim.mos` and the `Dockerfile` |
| Repo conventions | BobSim's `AGENTS.md`, `docs/architecture.md` |

If a doc and the code disagree, the code wins and the doc gets fixed.

`docs/reference/versions.md` records reviewed revisions. Unreleased BobLib
work belongs in `docs/boblib/unreleased.md`, clearly separated from published
interfaces. Local source inspection is not evidence of passing simulation tests.

## Layout

- `docs/**.md` — every page. Content is plain Markdown.
- `docs/.vitepress/config.ts` — nav, sidebar, markdown and mermaid settings.
- `docs/.vitepress/theme/components/` — Vue components usable inside Markdown:
  `PdfEmbed`, `PIDPlot`, `BangBangPlot`.
- `docs/public/` — static assets, served from the root. An image at
  `docs/public/images/bobsim/x.png` is referenced as `/images/bobsim/x.png`.

## Adding a page

1. Create `docs/<section>/<name>.md` with frontmatter:

   ```markdown
   ---
   layout: doc
   title: Page Title
   ---
   ```

   `prev:` and `next:` are optional and set the footer links.

2. **Add it to the sidebar in `docs/.vitepress/config.ts`.** `assertSidebarCoversDir`
   fails the build for any page under `startup-guide/`, `use-guide/`, `boblib/`,
   `bobsim/`, or `reference/` that no sidebar entry links to. This is the most
   common way to break the build.

Links are written without `.md` (`cleanUrls: true`), and a dead internal link
fails the build rather than warning.

## Conventions

- The site is dark-only (`appearance: "force-dark"`). Do not write copy or
  assets that assume a light background.
- Mermaid diagrams go in ` ```mermaid ` fences. `htmlLabels` is off; `<br/>`
  inside node labels works and is the house style for multi-line nodes.
- Math is MathJax: `$inline$` and `$$block$$`.
- `.markdownlint.json` turns off MD013 (line length), MD033 (inline HTML) and
  MD025 (multiple H1). Every other rule applies — keep blank lines around
  headings, lists and fences, and give every fence a language (`text` when it
  is not code).
- Prose wraps at roughly 80 columns in most existing pages. Match the file you
  are editing.
- CI runs only the newest commit. Every workflow that runs on pull requests
  or on pushes to `main` has a `concurrency` group per PR or branch with
  `cancel-in-progress: true`, so a new push cancels the run it replaces. Only
  release and tag workflows keep `cancel-in-progress: false`. Give a new
  workflow the same block.

## Dependencies

Use Node 24 (`.nvmrc`) and its npm 11. Install with `make install`, which
runs `npm ci`. To change a version, follow "Change A Dependency" in
[`docs/contributing.md`](docs/contributing.md). Fix an `ERESOLVE` error by
moving a version so the peer ranges agree. Do not add `legacy-peer-deps`.

## Before you push

CI runs one `make` target per job. Run them all before you push:

```bash
make ci      # build, lint (markdown, TypeScript/Vue, prose), typecheck, test, docs-check
make links   # external links; needs network, so it is not part of make ci
```

With no Node 24 on the host, run `make docker-ci`. It runs `make ci` in a
pinned Node 24 container and needs only Docker and make.

| Job | Target | Fails on |
| --- | --- | --- |
| Build | `make build` | dead internal links, a page missing from the sidebar, render errors |
| Lint | `make lint` | markdownlint (`.markdownlint.json`), ESLint over `docs/.vitepress`, and Vale errors from `.vale/styles/BobDyn` (the "Cut this" table of the docs-writing skill) |
| Type check | `make typecheck` | `vue-tsc` over `docs/.vitepress` |
| Tests | `make test` | `tests/`: frontmatter, assets in `docs/public`, sidebar links, and the docs-check script |
| Docs check | `make docs-check` | a BobSim/BobLib path or `make` target that a page names but that does not exist, or an old `_N_Name` folder |
| Broken Link Check | `make links` | dead external links (`.github/mlc-config.json`). Not required, because an outside site can fail it |

`make docs-check` reads a BobSim clone at `../BobSim` (set `BOBSIM_DIR` to
change it) and its `engines/boblib` submodule. A path that only exists at run
time goes in `.docs-check-ignore` with a reason.

`main` is protected. Branch, push, open a PR. See
[`docs/contributing.md`](docs/contributing.md) for the contributor-facing
version of this.
