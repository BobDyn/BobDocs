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
| [BobSim source](https://github.com/BobDyn/BobSim/tree/b9d385b10ff253e3487d87b03a7da8231152dbab) | Browser app and Linux Practice EV build with [BobLib 7870671](https://github.com/BobDyn/BobLib/tree/7870671fe919b0bb3cf78dcbe6d8568400e3c713) |
| [BobLib source](https://github.com/BobDyn/BobLib/tree/d081f38d3f7ced62e782656e86a065dfb9617dc8) | Standalone library, OMEdit example and checks |
| [Practice EV study records](/results/studies.json) | Linux development build from local BobSim `ead2a78` and BobLib `7870671` |
| [Equation API](/api/equations) | Experimental `bobdae` interface from a separate local BobLib checkout |

The [engineering notes](/reference/field-notes/) collect definitions and
derivations. The [contributor guide](/contributing) covers local previews
and the checks for a documentation change.
