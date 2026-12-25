---
layout: doc
title: Contributing to BobDocs
section: BobDocs
---

# Contributing to BobDocs

BobDocs builds with VitePress and Node.js 24. From a clone of
[BobDyn/BobDocs](https://github.com/BobDyn/BobDocs), a local preview uses

```bash
npm ci
npm run dev
```

The [source versions](/reference/versions) identify the software revisions
behind the guides. The site uses the browser theme by default. Both palettes
support the setup screenshots, figures and interactive diagrams.

## Checks

`make ci` builds the site, runs the linters and tests, and checks paths
and Make targets against BobSim and its BobLib submodule. A sibling BobSim
checkout with initialized submodules is the default. The `BOBSIM_DIR` and
`BOBLIB_DIR` variables select other checkouts. `make links` also checks
external destinations.

Cloudflare builds branch previews for review. The production site follows
the protected `main` branch.
