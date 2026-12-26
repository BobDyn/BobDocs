# BobDocs development targets. CI runs these same targets, so a green
# `make ci` on your machine means the same checks pass in CI.
#
# `make help` lists them.

NPM ?= npm
PYTHON ?= python3
# Vale is a Go binary, not an npm package. `make vale` puts a pinned copy in
# .tools/. Set VALE=vale to use one on your PATH instead.
VALE_VERSION := 3.30.0
TOOLS_DIR := .tools
VALE ?= $(TOOLS_DIR)/vale
# Where tests/docs-check.mjs finds BobSim and BobLib. CI checks them out here.
BOBSIM_DIR ?= ../BobSim
BOBLIB_DIR ?=

# `make docker-<target>` runs a check in a Node 24 container. The tag matches
# .nvmrc and the digest pins it. To move it, pull the tag and copy
# `docker image inspect --format '{{index .RepoDigests 0}}'`. The full image,
# not -slim, because -slim has no make.
NODE_IMAGE ?= node:24-bookworm@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624
DOCKER ?= docker
# Run as you, so the files the container writes in the repo are yours.
DOCKER_USER ?= $$(id -u):$$(id -g)
# Extra `docker run` options, for example a proxy: DOCKER_FLAGS='-e HTTPS_PROXY'.
DOCKER_FLAGS ?=

.PHONY: help install dev build preview lint lint-md lint-ts lint-prose typecheck test docs-check workflow-check links vale ci clean \
	docker-ci docker-build docker-lint docker-typecheck docker-test docker-docs-check

help:
	@printf '%s\n' \
		'BobDocs targets:' \
		'' \
		'  make install      Install the pinned npm packages (npm ci)' \
		'  make dev          Serve the site with live reload on http://localhost:5173' \
		'  make build        Build the site. Checks links, custom headings and published routes' \
		'  make preview      Serve the built site' \
		'' \
		'  make lint         Run every linter below' \
		'  make lint-md      markdownlint over docs/**/*.md' \
		'  make lint-ts      ESLint over docs/.vitepress' \
		'  make lint-prose   Vale prose lint over docs/ (rules in .vale/styles/BobDyn)' \
		'  make typecheck    vue-tsc over docs/.vitepress' \
		'  make test         node --test over tests/' \
		'  make docs-check   Fail on BobSim/BobLib paths and make targets that do not exist' \
		'                    BOBSIM_DIR=../BobSim and BOBLIB_DIR=<BobSim>/external/BobLib by default' \
		'  make links        Check external links (needs network, so not part of make ci)' \
		'' \
		'  make vale         Download Vale $(VALE_VERSION) to $(TOOLS_DIR)/' \
		'  make workflow-check  Build and verify the app guide against BobSim' \
		'  make ci           workflow-check, lint, typecheck, test and docs-check' \
		'  make clean        Remove everything make generates (build output, caches, node_modules, Vale)' \
		'' \
		'  make docker-<t>   make <t> in a pinned Node 24 container, so the host needs only Docker and make' \
		'                    <t> is ci, build, lint, typecheck, test or docs-check. Mounts BOBSIM_DIR read-only'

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
	node tests/docs-check.mjs --bobsim $(BOBSIM_DIR) $(if $(BOBLIB_DIR),--boblib $(BOBLIB_DIR))

links: node_modules
	$(NPM) run links

vale: $(TOOLS_DIR)/vale

$(TOOLS_DIR)/vale:
	node .vale/install-vale.mjs $(VALE_VERSION) $(TOOLS_DIR)

workflow-check: build
	$(PYTHON) tests/check_workflows.py "$(BOBSIM_DIR)"

ci: workflow-check lint typecheck test docs-check

clean:
	rm -rf docs/.vitepress/dist docs/.vitepress/cache docs/.vitepress/.temp node_modules $(TOOLS_DIR) .npm

# The container uses the node_modules
# in the repo. On macOS or Windows it is not the same platform as the host, so
# run make clean when you switch between the two. Vale goes in .tools/docker,
# apart from a host copy. The npm cache goes in .npm, not a named volume:
# Docker makes a new volume owned by root, and the container runs as you.
docker-ci docker-build docker-lint docker-typecheck docker-test docker-docs-check:
	$(DOCKER) run --rm --init --user $(DOCKER_USER) \
		-e HOME=/tmp -e npm_config_cache=/work/.npm -e npm_config_update_notifier=false \
		-v "$(CURDIR)":/work -w /work \
		$(if $(wildcard $(BOBSIM_DIR)),-v "$(abspath $(BOBSIM_DIR))":/deps/BobSim:ro) \
		$(if $(BOBLIB_DIR),-v "$(abspath $(BOBLIB_DIR))":/deps/BobLib:ro) \
		$(DOCKER_FLAGS) $(NODE_IMAGE) \
		make $(@:docker-%=%) TOOLS_DIR=.tools/docker \
		$(if $(wildcard $(BOBSIM_DIR)),BOBSIM_DIR=/deps/BobSim) \
		$(if $(BOBLIB_DIR),BOBLIB_DIR=/deps/BobLib)
