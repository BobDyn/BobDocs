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

## Deployment

Cloudflare Workers Builds connects to `BobDyn/BobDocs`. The production branch
is `main`. The build runs `npm run build` from the repository root. Wrangler
serves the VitePress output directory configured in [wrangler.json](wrangler.json).

The production command is `npx wrangler deploy`. Other branches use
`npx wrangler preview`. The **Workers Builds: bobdocs** check on a commit links
to its build log. A successful preview gives reviewers a separate URL to test
before merging. The production Worker keeps earlier deployments for rollback.
