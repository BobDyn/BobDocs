---
layout: doc
title: Visualization
---

# Visualization

BobSim's first visualization path is the app preview in `Setup`. Use it while
editing architecture, hardpoints, mass properties, tires, aero, suspension, and
powertrain inputs.

![BobSim Geometry setup preview showing hardpoints, suspension links, and kinematic plot controls](/images/bobsim/app-setup-geometry.png)

The kinematic plots cover bump, roll, and steer sweeps. Steer plots are front
axle only. See [Overlay Report](/bobsim/lotus-shark-import#overlay-report) for
the sweep ranges.

Tire setup has a dedicated preview path for `.tir` data. The `Load maps` tab
renders pure longitudinal, pure lateral, combined longitudinal, and combined
lateral tire force surfaces from the active tire evaluation.

![BobSim Tires setup preview showing pure and combined slip tire load-map surfaces](/images/bobsim/app-setup-tires.png)

Use OMEdit when you want to inspect the integrated Modelica diagrams, view
Modelica animation, and verify vehicle motion through the standard Modelica
toolchain. See the BobLib [OMEdit Workflow](/boblib/omedit-workflow).

## Captured Scenes (BobVis)

BobVis records suspension links, tires, force vectors and tire loads from a
simulation run. The app plays the result in **Simulation → Captured scenes**.
The code is in `visualization/`.

```bash
make visual-maneuver   # capture a VehicleSim transient
make visual-rig        # capture a four-post run
make visual-demo       # make a synthetic scene, no simulation needed
make app               # open Simulation → Captured scenes
```

These targets run in Docker by default.

| Target | Input |
| :-- | :-- |
| `make visual-maneuver` | The VehicleSim maneuver that `VISUAL_MANEUVER` selects |
| `make visual-rig` | The four-post evaluation |
| `make visual-capture` | The evaluation that `VISUAL_EVAL` selects: `four_post`, `transient`, `ramp_steer` or `steady_state` |
| `make visual-demo` | Synthetic data |

Each target writes `<name>_visual.yml` and `<name>_visual.npz` to
`visualization/results/`. Captured scenes also lists saved DynPy ramp-steer,
step-steer and transient-lap runs that kept their state signals.

### What a scene holds

A scene has two parts:

- A YAML template with the points, links, tires, force vectors and camera.
- A signal file, `.npz` or `.csv`, with a `time` column and the point
  positions.

A normal evaluation saves only the signals its metrics need. `make
visual-capture` runs the evaluation again with the hardpoint frames too, then
converts the output to a scene pair. It also records tire `Fx`, `Fy`, `Fz` and
camber.

The older templates in `visualization/visual_templates/` name signals that the
current BobLib models do not have. Use `make visual-maneuver` to make a current
template and data pair. The app reports missing signal names when it loads a
template.

The template format, the camera rules and the module list are in the
[BobVis README](https://github.com/BobDyn/BobSim/blob/main/visualization/README.md).

### Limits

The tire panel draws a friction ellipse from pure-slip peak friction. It does
not show the full MF5.2 combined-slip envelope. Video export needs browser
recording support.
