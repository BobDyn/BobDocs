# BobDocs

Before starting work, pulling or pushing, run `python3 .github/scripts/bobdyn_migrate.py`
from the repository root. Repeat after switching branches. On failure, stop work, preserve
local changes and follow [checkout recovery](.github/checkout.md). Never merge
a superseded branch into a fresh checkout.

BobDocs publishes the VitePress site at [bobdyn.org](https://bobdyn.org).
Use the [writing guide](.agents/skills/docs-writing/SKILL.md) for page edits.

## Check the implementation

Match claims to the revisions in [Versions](docs/reference/versions.md).
Label unreleased features and distinguish source inspection from test results.

| Claim | Evidence |
| --- | --- |
| BobSim command or output | `make help`, `Makefile` and the target implementation |
| App labels, settings and files | `app/ui/static/index.html`, `app/ui/src/`, `app/server/registry.py` and the workspace paths used by the app and desktop packager |
| Studies and sweeps | Configuration and entry points in `bobsim/analyses/` and `bobsim/optimization/` |
| Model parameters and versions | Pinned BobLib declarations, build scripts and Dockerfile |
| BobDIL controls and telemetry | BobDIL runtime bindings and menu code |

## Adding a page

- Prefer an existing section when it covers the same workflow. New Markdown
  pages in `docs/` need a title, `layout: doc` and a link from a product
  overview or Resources. Use clean URLs without the Markdown extension.
- Navigation and search live in `docs/.vitepress/config.ts`. Preserve old
  paths in `docs/.vitepress/redirects.ts` and check incoming fragment links.
- Reuse components in `docs/.vitepress/theme/components/`. Reference assets
  in `docs/public/` from the site root. Check both themes and narrow screens.

## Checks

Use Node 24 and npm 11. Run `make install` and resolve peer dependency
conflicts in the version ranges. See [Contributing](docs/contributing.md).

Run `make ci` for build, lint, types, tests and source references. The
container equivalent is `make docker-ci`. Source checks default to
`../BobSim` and its pinned BobLib. Use `BOBSIM_DIR` and `BOBLIB_DIR` to
override those paths. Explain runtime-only exceptions in `.docs-check-ignore`.
Run `make links` separately with network access.

Open a PR against main. Group CI runs by PR or branch and cancel superseded
runs. Preserve release and tag runs.
