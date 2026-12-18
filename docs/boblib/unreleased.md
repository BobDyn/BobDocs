---
layout: doc
title: Vehicle representations
---

# Vehicle representations

The experiment selects the source of the driver commands. The chassis
selects the mechanical representation. Both choices affect which states and
measurements are available to the study.

| Chassis | Maneuver experiment | External driver |
| --- | --- | --- |
| Assembled double wishbone | `VehicleSim` | `VehicleFMI` |
| Independent coordinates | `VehicleSimIndependent` | `VehicleFMIIndependent` |
| Compact | `VehicleSimCompact` | `VehicleFMICompact` |

These classes live under `BobLib.Experiments.Standards`. The Compact
experiment and a compiled Lite FMU have different execution paths. Timing
measurements apply to the specific export, solver and host used in the run.

## Experiments

All names below are under `BobLib.Experiments.Standards`.

| Entry point | Purpose |
| --- | --- |
| `VehicleSim` | Vehicle response with a separate driver and explicit initialization record |
| `FourPostSim` | Double-wishbone four-post rig with replaceable axles |
| `KnCSteerable` | Single-axle kinematics and compliance with steering-angle sweeps |
| `KnCLocked` | Single-axle kinematics and compliance at a locked rack position |
| `VehicleFMI` | Vehicle plant interface for external integration |
| `ManeuverFMI` | Driver policy separated from the vehicle plant |

`ManeuverFMI` takes speed, lateral acceleration, and four normal loads. It
outputs steering angle, accelerator, brake, and maneuver status signals.
That separation allows a driver and a vehicle plant to be connected outside
one Modelica experiment.

The initialization record in `VehicleSim` supplies the chassis pose and
suspension angles for the starting operating point. The default `FourPostSim`
sets both stabilizer rates to zero. These settings affect comparisons between
vehicle and rig results.
