---
layout: doc
title: Lotus SHARK import
---

# Lotus SHARK import

A SHARK `.shk` file supplies single-side suspension geometry in millimetres.
The importer mirrors the geometry across the vehicle and takes mass,
aerodynamics, tires and powertrain data from the baseline vehicle.

## Import

The import command depends on the BobSim checkout. From the repository
root in the configured Python environment, the package layout uses

```bash
python -m bobsim.vehicle.shark_import suspension.shk -o imported_vehicle.yml
```

Earlier checkouts with a top-level `common` directory use

```bash
python -m common.shark_import suspension.shk -o imported_vehicle.yml
```

`--baseline vehicle.yml` selects the starting vehicle. `--name` sets its name.
The importer checks required hardpoints, axle selection, and agreement with
the baseline x/y frame.

Anti-roll-bar geometry is dropped by default because SHARK does not supply it.
`--keep-arb` retains a coherent baseline bar. An incompatible pickup is rejected.

## Vertical datum

The rolling-radius field does not establish the vertical datum on its own.
The importer writes a `.datum.json` sidecar keyed to the geometry. Unverified
vertical references withhold z-dependent overlay metrics. Editing the geometry
invalidates a stale verification.

Roll-center and jacking curves require a verified vertical datum.

## Comparison report

```bash
make shark-overlay SHARK=suspension.shk ARGS="--out shark_overlay_report.pdf"
```

The report compares imported and baseline kinematics over jounce, roll, and
front rack displacement. Steering is plotted against rack travel in mm.
This command writes `shark_overlay_report.pdf` and `shark_overlay_report.md`
in the repository root.

`ARGS=--four-post` adds the experimental Modelica jacking comparison. It needs
the Docker-backed Linux build. The comparison holds baseline actuation force
elements constant so geometry differences can be interpreted separately.
