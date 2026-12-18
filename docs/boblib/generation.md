---
layout: doc
title: Records and templates
---

# Records and templates

BobLib vehicle architectures are checked-in Modelica classes and records.
Standalone BobLib uses these records directly. BobSim separately generates
records from its vehicle YAML for its pinned library.

## Vehicle assembly

The vehicle record supplies geometry, mass properties and subsystem calibration.
The experiment selects the components that use those data. Both the Modelica
record and the component choices are needed to reproduce a vehicle.

| Experiment | Base class in `Experiments.Standards.BaseClasses` | Role |
| --- | --- | --- |
| `VehicleSim` | `PartialVehicleSim` | Driver, vehicle and maneuver monitors |
| `VehicleFMI` | `PartialVehicleFMI` | Vehicle with external driver commands |
| `FourPostSim` | `PartialDoubleWishboneFourPost` | Suspension rig with independent axle selections |

## Suspension matrix

The nine vehicle records in `Records.VehicleDefn` combine three front and
three rear suspension configurations. The axle models live in
`BobLib.Chassis.Suspension`.

| Record suffix | Axle model |
| --- | --- |
| `DWDirect` | `DoubleWishboneDirect` |
| `DWBC` | `DoubleWishboneBellcrank` |
| `DWBCStabar` | `DoubleWishboneBellcrankStabar` |

## Architecture selection

The record name lists the front axle first. In
`Experiments.Standards.Examples.MixedSuspensionVehicle`, the record
`EVBatInvMotDiff_DWBC_DWDirectRecord` supplies a bellcrank front axle and
a direct-acting rear axle. The chassis uses the corresponding
`FrAxleModel` and `RrAxleModel` redeclarations.

The [entry points](/boblib/entry-points) describe the inputs and outputs of
each experiment. [Vehicle representations](/boblib/unreleased) lists the
available chassis formulations.
