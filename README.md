# BobDocs

[bobdyn.org](https://bobdyn.org) publishes the product guides and engineering reference.

| Change | Source |
| --- | --- |
| Homepage and system diagram | [Page](docs/index.md), [panel selection](docs/.vitepress/theme/components/WorkflowMap.vue) and [diagram](docs/.vitepress/theme/components/SystemMap.vue) |
| Vehicle parameters or release notes | [Parameter definitions](docs/.vitepress/theme/components/vehicleParameters.ts) and [changelog](docs/.vitepress/theme/components/changelog.ts) |
| Product guides | [BobLib](docs/boblib/index.md), [BobSim](docs/bobsim/section-reference.md) and [BobDIL](docs/bobdil/index.md) |
| Engineering reference | [Vehicle dynamics](docs/reference/vehicle-dynamics.md), [Equation API](docs/api/equations.md) and [source revisions](docs/reference/versions.md) |
| Site navigation and old URLs | [VitePress configuration](docs/.vitepress/config.ts) and [redirects](docs/.vitepress/redirects.ts) |

## Local preview

```bash
npm ci
npm run dev
```

Verify software behavior against the implementation at the documented revision.

## Checks

`make ci` runs the build, lint, type checks, tests and source checks.
`make docker-ci` runs the same checks in a pinned Node 24 container.
The build checks links and heading fragments against the generated HTML, including
redirect destinations and all routes in `tests/published-routes.json`. The external
link check skips local servers and leaves fragments to this rendered check.
The source checks read a sibling BobSim checkout and its BobLib submodule.
[Contributing](docs/contributing.md) describes the individual checks.

## Deployment

Cloudflare Workers Builds connects to `BobDyn/BobDocs`. The production branch
is `main`. The build runs `npm run build` from the repository root. Wrangler
serves the VitePress output directory configured in [wrangler.json](wrangler.json).

The production command is `npx wrangler deploy`. Other branches use
`npx wrangler preview`. The **Workers Builds: bobdocs** check on a commit links
to its build log. A successful preview gives reviewers a separate URL to test
before merging. The production Worker keeps earlier deployments for rollback.

The Practice EV guide follows a separate development checkout. After
`npm run build`, `python tools/check_workflows.py /path/to/BobSim` checks
the guide against a checkout with the Practice EV catalog fixture.

With Playwright and Chromium available, `node tools/check-homepage.cjs <url>`
checks keyboard navigation and dialog dismissal in both browser themes.
The URL can be a local preview or a Cloudflare branch preview.
