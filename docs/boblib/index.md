---
layout: doc
title: BobLib
---

# BobLib

BobLib is the Modelica vehicle library. It contains suspension, tire, aero,
powertrain, and control models connected through physical connectors and
VehicleInterfaces contracts.

| Task | Guide |
| --- | --- |
| Installation and first translation | [Setup](/boblib/setup) |
| Diagrams and interactive simulation | [OMEdit workflow](/boblib/omedit-workflow) |
| Scripted translation and simulation | [Command line](/boblib/cli-workflow) |
| Vehicle composition | [Records and templates](/boblib/generation) |
| Experiment inputs and outputs | [Entry points](/boblib/entry-points) |
| Regression checks | [Tests and checks](/boblib/testing) |
| Model selection | [Vehicle representations](/boblib/unreleased) |

## Library versions

The [source revisions](/reference/versions) distinguish standalone BobLib
from the version included with BobSim. Both use Modelica Standard Library
`4.1.0` and VehicleInterfaces `2.0.2`.

Standalone BobLib needs no YAML generation. [BobSim](/bobsim/) supplies a
separate vehicle editor and generator that writes records for its pinned
BobLib checkout. A standalone checkout and BobSim's submodule can be at
different revisions.

## Model structure

```mermaid
flowchart LR
    records["Vehicle records"] --> components["Subsystem models"]
    interfaces["Physical connectors and buses"] --> components
    components --> experiment["Vehicle, rig, or FMI experiment"]
    experiment --> results["Signals and animation"]
```

[Package map](/boblib/package-map) describes the source tree.
[Control bus](/boblib/control-bus) explains signal ownership.
`BobLib.UsersGuide` contains the guide shipped with each package revision.
