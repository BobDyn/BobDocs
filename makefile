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

# `make docker-ci` runs the checks in a Node 24 container, so the host needs
# only Docker and make. The tag matches .nvmrc and the digest pins it. To move
# it, pull the tag and copy `docker image inspect --format '{{index .RepoDigests 0}}'`.
# The full image, not -slim, because -slim has no make.
NODE_IMAGE ?= node:24-bookworm@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624
DOCKER ?= docker
# Run as you, so the files the container writes in the repo are yours.
DOCKER_USER ?= $$(id -u):$$(id -g)
# Extra `docker run` options, for example a proxy: DOCKER_FLAGS='-e HTTPS_PROXY'.
DOCKER_FLAGS ?=
DOCKER_TARGETS := docker-ci docker-build docker-lint docker-typecheck docker-test docker-docs-check

.PHONY: help install dev build preview lint lint-md lint-ts lint-prose typecheck test docs-check links vale ci clean distclean $(DOCKER_TARGETS)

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
		'  make distclean    clean, then remove node_modules and the Vale download too' \
		'' \
		'  make docker-ci    make ci in a pinned Node 24 container. Needs only Docker and make' \
		'  make docker-<t>   One check in the container: build, lint, typecheck, test, docs-check' \
		'                    Mounts BOBSIM_DIR (and BOBLIB_DIR, if set) read-only when it exists'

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

# The container uses the node_modules in the repo. On macOS or Windows it is
# not the same platform as the host, so reinstall when you switch between the
# two. Vale goes in .tools/docker, apart from a host copy. The npm cache goes
# in .npm, not a named volume: Docker makes a new volume owned by root, and
# the container runs as you.
docker-ci docker-build docker-lint docker-typecheck docker-test docker-docs-check:
	$(if $(filter docker-ci docker-docs-check,$@),$(if $(wildcard $(BOBSIM_DIR)),,@echo 'No BobSim clone at $(BOBSIM_DIR), so docs-check will fail. Set BOBSIM_DIR.' >&2))
	$(DOCKER) run --rm --init --user $(DOCKER_USER) \
		-e HOME=/tmp -e npm_config_cache=/work/.npm -e npm_config_update_notifier=false \
		-v "$(CURDIR)":/work -w /work \
		$(if $(wildcard $(BOBSIM_DIR)),-v "$(abspath $(BOBSIM_DIR))":/deps/BobSim:ro) \
		$(if $(BOBLIB_DIR),-v "$(abspath $(BOBLIB_DIR))":/deps/BobLib:ro) \
		$(DOCKER_FLAGS) $(NODE_IMAGE) \
		make $(patsubst docker-%,%,$@) TOOLS_DIR=.tools/docker \
		$(if $(wildcard $(BOBSIM_DIR)),BOBSIM_DIR=/deps/BobSim) \
		$(if $(BOBLIB_DIR),BOBLIB_DIR=/deps/BobLib)
