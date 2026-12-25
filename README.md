# BobDocs

Documentation for [BobSim](https://github.com/BobDyn/BobSim) and
[BobLib](https://github.com/BobDyn/BobLib), published at [bobdyn.com](https://bobdyn.com).

## Local preview

```bash
npm ci
npm run dev
```

## Content

- `docs/index.md` and `docs/.vitepress/theme/components/` provide the product overview and model details.
- `docs/boblib/`, `docs/bobsim/` and `docs/bobdil/` cover installation and workflows.
- `docs/api/` documents the experimental Equation API.
- `docs/reference/` contains vehicle dynamics, source versions and engineering notes.
- `docs/.vitepress/redirects.ts` preserves earlier URLs and help anchors.

Claims about software behavior need verification against the corresponding
repository. The source versions page records the revisions used for the guides.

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
