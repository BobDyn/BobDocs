---
layout: doc
title: Source versions
section: Engineering reference
---

# Source versions

The application guides distinguish public releases, source builds and
development examples. Each example uses the model and interface available
at the time of its run.

| Source | Scope |
| --- | --- |
| [BobSim desktop release](https://github.com/BobDyn/BobSim/releases/tag/v2026.10.13) | Packaged interface for Windows, Linux and macOS |
| [BobSim source](https://github.com/BobDyn/BobSim/tree/8d60e47c5db4c1a4fcd59a4a287dd4fe119b0b94) | Browser app and Linux Practice EV build with [BobLib 7870671](https://github.com/BobDyn/BobLib/tree/6152838d47bce58acd94093f0e190f0102f82d97) |
| [BobLib source](https://github.com/BobDyn/BobLib/tree/b0999e7276f75fd2de98c96ae5d0533f63264ad2) | Standalone library, OMEdit example and checks |
| [Practice EV study records](/results/studies.json) | Linux development build from local BobSim `ead2a78` and BobLib `7870671` |
| [Equation API](/api/equations) | Experimental `bobdae` interface from a separate local BobLib checkout |

The [engineering notes](/reference/field-notes/) collect definitions and
derivations. The [contributor guide](/contributing) covers local previews
and the checks for a documentation change.
