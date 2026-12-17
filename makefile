# BobDocs development targets. CI runs these same targets, so a green
# `make ci` on your machine means the same checks pass in CI.
#
# `make help` lists them.

NPM ?= npm
# Vale is a Go binary, not an npm package. `make vale` puts a pinned copy in
# .tools/. Set VALE=vale to use one on your PATH instead.
VALE_VERSION := 3.30.0
TOOLS_DIR := .tools
VALE ?= $(TOOLS_DIR)/vale
# Where scripts/docs-check.mjs finds BobSim and BobLib. CI checks them out here.
BOBSIM_DIR ?= ../BobSim
BOBLIB_DIR ?=

.PHONY: help install dev build preview lint lint-md lint-ts lint-prose typecheck test docs-check links vale ci clean distclean

help:
	@printf '%s\n' \
		'BobDocs targets:' \
		'' \
		'  make install      Install the pinned npm packages (npm ci)' \
		'  make dev          Serve the site with live reload on http://localhost:5173' \
		'  make build        Build the site. Fails on dead internal links and pages missing from the sidebar' \
		'  make preview      Serve the built site' \
		'' \
		'  make lint         Run every linter below' \
		'  make lint-md      markdownlint over docs/**/*.md' \
		'  make lint-ts      ESLint over docs/.vitepress' \
		'  make lint-prose   Vale prose lint over docs/ (rules in .vale/styles/BobDyn)' \
		'  make typecheck    vue-tsc over docs/.vitepress' \
		'  make test         node --test over tests/' \
		'  make docs-check   Fail on BobSim/BobLib paths and make targets that do not exist' \
		'                    BOBSIM_DIR=../BobSim and BOBLIB_DIR=<BobSim>/engines/boblib by default' \
		'  make links        Check external links (needs network, so not part of make ci)' \
		'' \
		'  make vale         Download Vale $(VALE_VERSION) to $(TOOLS_DIR)/' \
		'  make ci           build, lint, typecheck, test and docs-check' \
		'  make clean        Remove the build output and VitePress caches' \
		'  make distclean    clean, then remove node_modules and the Vale download too'

node_modules: package-lock.json
	$(NPM) ci
	@touch node_modules

install:
	$(NPM) ci

dev: node_modules
	$(NPM) run dev

build: node_modules
	$(NPM) run build

preview: node_modules
	$(NPM) run preview

lint: lint-md lint-ts lint-prose

lint-md: node_modules
	$(NPM) run lint:md

lint-ts: node_modules
	$(NPM) run lint:ts

lint-prose: $(if $(filter $(TOOLS_DIR)/vale,$(VALE)),vale)
	$(VALE) docs

typecheck: node_modules
	$(NPM) run typecheck

test: node_modules
	$(NPM) test

docs-check:
	node scripts/docs-check.mjs --bobsim $(BOBSIM_DIR) $(if $(BOBLIB_DIR),--boblib $(BOBLIB_DIR))

links: node_modules
	$(NPM) run links

vale: $(TOOLS_DIR)/vale

$(TOOLS_DIR)/vale:
	node scripts/install-vale.mjs $(VALE_VERSION) $(TOOLS_DIR)

ci: build lint typecheck test docs-check

# clean keeps node_modules and .tools, so the next make runs offline and
# skips npm ci. distclean also removes them. Neither touches .deps/, because
# it can hold a BobSim clone with your own changes (BOBSIM_DIR).
clean:
	rm -rf docs/.vitepress/dist docs/.vitepress/cache docs/.vitepress/.temp

distclean: clean
	rm -rf node_modules $(TOOLS_DIR) .npm
