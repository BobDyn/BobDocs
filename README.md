# BobDocs

Documentation for [BobSim](https://github.com/BobDyn/BobSim) and
[BobLib](https://github.com/BobDyn/BobLib), published at [bobdyn.com](https://bobdyn.com).

## Local preview

```bash
npm ci
npm run dev
```

## Content

- `docs/startup-guide/`: installation and first runs
- `docs/bobsim/`: vehicle setup, models, analyses, and results
- `docs/boblib/`: Modelica interfaces, experiments, and checks
- `docs/reference/`: engineering reference and source-version scope
- `docs/.vitepress/config.ts`: navigation and site configuration

Claims about software behavior need verification against the corresponding
repository. The source versions page records the revisions used for the guides.

## Checks

`make ci` runs the build, lint, type checks, tests and source checks.
`make docker-ci` runs the same checks in a pinned Node 24 container.
The source checks read a sibling BobSim checkout and its BobLib submodule.
[Contributing](docs/contributing.md) describes the individual checks.

## Licenses

BobDyn licenses its documentation under
[Creative Commons Attribution 4.0 International](LICENSE-DOCS.txt) (`CC-BY-4.0`).
This covers the written guides, reference pages, README and original
documentation figures, screenshots, videos and reports.

When sharing the documentation, credit BobDyn, link to the original page and
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and indicate any
changes. For example, “Adapted from [BobDyn](https://bobdyn.com/) under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Labels translated.”

BobDyn's site code, scripts, tests and code examples remain under the
[GNU General Public License, version 3 only](LICENSE) (`GPL-3.0-only`).

Third-party code, assets and data retain their respective licenses and notices.
