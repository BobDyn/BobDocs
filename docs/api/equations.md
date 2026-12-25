---
layout: doc
title: Equation API
section: Developer reference
description: Evaluate a compiled Modelica system in Python or C. Trace a Lite operating point from vehicle equations to a BobSim study.
outline: [2, 3]
---

<script setup>
import EquationPattern from './EquationPattern.vue'
</script>

# Equation API

The experimental Equation API evaluates a compiled model at a trial state
without advancing time. It returns the residual of each equation.

```python
r = model.residual(t, x, xdot, z, inputs)
```

A residual measures how far an equation is from balance. The
[standalone circuit](#standalone-model) solves for current at a fixed voltage.
The [driving FMU](#vehicle-example) shows how steering changes the residuals.

BobSim’s Practice EV studies use a vehicle-specific library in the driving FMU.
The independent API exposes the same kind of evaluation for other compiled
systems. The two builds have [different library paths](#package-contents).

The examples use **bobdae 0.1.0**, an experimental C and Python interface on
the local BobLib branch `feat/independent-equation-api`. They were checked
on Linux x86-64 with OpenModelica 1.27 and Python 3.14.

## From model to study

| Layer | Responsibility |
| :--- | :--- |
| Modelica author | Defines the physical laws, connections, initial conditions and parameters. [BobLib](/boblib/#model-structure) supplies these for a vehicle. |
| OpenModelica | Reduces the differential index, orders the variables and generates C equations and a sparse dependency pattern. |
| bobdae | Builds a native library, exposes the residuals through [C](#native-c-interface) and adds named reads, sparse numerical derivatives and consistency solves in [Python](#python-reference). |
| [BobLib export](/boblib/#exports) | Selects the model and calibration and packages the equation library beside the executable or inside the FMU. |
| [BobSim](/bobsim/section-reference#litedirect-studies) | Adds the study constraints and searches for an operating point. A collection of acceleration limits supplies the GGV envelope. |
| [BobDIL](/bobdil/#drive-a-boblib-vehicle) | Sends driver commands and advances the vehicle using FMI 2.0 Co-Simulation. |

### What the solver receives

$$
r = F(t,x,\dot{x},z,u\mid p,m),\qquad r\in\mathbb{R}^{n_x+n_z}.
$$

The caller supplies time $t$, states $x$, their rates $\dot{x}$, algebraic
unknowns $z$ and inputs $u$. Initialization binds the parameters $p$. The
runtime holds the discrete mode $m$ fixed during a trial. Each entry of $r$
is the signed imbalance of one equation, with units and scaling set by the
compiled model.

A consistent point satisfies the equations within tolerance. A steady turn
also needs a prescribed speed, turn conditions and physically admissible tire
loads. Those conditions belong to the study.

## Standalone model

The source checkout contains the package in `Tools/native`. The build uses
Python 3.11 or later, OpenModelica with its C runtime, a C compiler and Make.
Run the example from the development checkout with a Python environment active.

```bash
python -m pip install ./Tools/native
python Tools/native/examples/circuit.py
```

The script creates `circuit/` and reports the current and maximum residual for two conductances.
The <a href="/examples/Circuit.mo" download>Modelica source</a> describes a unit capacitor
with a nonlinear shunt. It has one state, one algebraic unknown and one input.

<<< @/public/examples/Circuit.mo{text}

The <a href="/examples/circuit.py" download>Python example</a> compiles the circuit once and
initializes two independent instances. At unit voltage and zero supply,
$i+i^3=g$ and $\dot v=-i$.

<<< @/public/examples/circuit.py

| Conductance parameter $g$ | Current $i$ | Voltage rate $\dot v$ |
| ---: | ---: | ---: |
| 1 | 0.682328 | −0.682328 |
| 2 | 1.000000 | −1.000000 |

The largest absolute residual across the two solves was approximately
$2.22\times10^{-16}$. Each instance uses the same compiled equations with a different
initialization parameter.

## Vehicle exports

The development exporters for [Full MBD and Lite](/boblib/#formulations)
accept `--equations`. Both use the same Modelica wrapper for two translations.
The first builds the executable or FMI binary. The second generates an
implicit residual library with its own state order and runtime. The exporter
packages the two binaries separately, leaving the executable or FMI binary
unchanged when the equation library is added.

| Format | Standard build | Additional files with `--equations` |
| :--- | :--- | :--- |
| Native | Executable and initialization files | `equations/` beside the executable |
| FMU | FMI 2.0 Model Exchange and Co-Simulation | `resources/equations/` inside the archive |

The commands below use the default suspension and drivetrain. The
`--model` option accepts `full-mbd` or `lite` in either command.

```bash
python Tools/build_native.py --model full-mbd --equations --output build/native
python Tools/export_fmu.py --model lite --equations --output build/fmu
```

<details>
<summary>OpenModelica solver library paths on Linux</summary>

Some installations place the CVODE and serial vector archives outside
the CMake search directory. For an installation in `/usr/lib/omc`, the
FMU command accepts the following overrides.

```bash
python Tools/export_fmu.py --model lite --equations --output build/fmu \
  --cmake-option=-DSUNDIALS_CVODE_LIBRARY=/usr/lib/omc/libsundials_cvode.a \
  --cmake-option=-DSUNDIALS_NVECSERIAL_LIBRARY=/usr/lib/omc/libsundials_nvecserial.a
```

</details>

The <a href="/examples/vehicle.py" download>vehicle example</a> takes either
the executable path or the FMU path printed by the build. It opens an
isolated equation session with a starting speed of 2 m/s. The caller can
also pass the native folder containing `manifest.json`.

```bash
python Tools/native/examples/vehicle.py build/native/BobLibVehicle_DWBCStabar_DWBCStabar
python Tools/native/examples/vehicle.py build/fmu/BobLibVehicle_DWBCStabar_DWBCStabar_Compact/BobLibVehicle_DWBCStabar_DWBCStabar_Compact.fmu
```

<<< @/public/examples/vehicle.py{python}

### What changes between builds

The compiler retains 49 continuous states in all three default EV examples.
The number of algebraic unknowns depends on the formulation and the build.

| Build | States | Algebraic unknowns | Residuals |
| :--- | ---: | ---: | ---: |
| Full MBD | 49 | 2,032 | 2,081 |
| Lite | 49 | 90 | 139 |
| [Lite driving FMU](#vehicle-example) | 49 | 72 | 121 |

The numerical values and ordering of individual residuals depend on the
translation. [Agreement between models](/boblib/#formulation-parity) is
measured using named outputs in physical units.

### Package contents

With `--equations`, the native export places the shared library at
`equations/_build/bridge.so`. The FMU stores the same library layout under
`resources/equations/_build/bridge.so`. The [driving FMU](#vehicle-example)
uses the shorter path `resources/bridge.so`.

Both standard equation packages contain `system.json` and an `_build/` directory
with `bobdae.h`, `bridge.so`, the initialization XML, equation metadata
and compiler tables. The exporter compares driver ports and editable
vehicle calibrations across the two translations. The loader checks
source and wrapper identities and file hashes. A matching Linux runtime
and trusted binaries are required.

The FMU manifest maps higher derivatives to their Modelica names through
`fmi_to_modelica`. For example, `read` accepts both the
[FMI name](https://fmi-standard.org/assets/releases/FMI_for_ModelExchange_and_CoSimulation_v2.0.pdf#page=64)
`der(handwheelAngle,2)` and the compiler name `der(der(handwheelAngle))`
for handwheel angular acceleration.

The command `python Tests/check_equation_export.py "$ARTIFACT"` accepts a
standard FMU or native executable path. It compares the initial longitudinal
speed, tire loads and handwheel torque against the primary build, then
checks steering sensitivity and a 10 kg change in driver mass.

The equation session starts independently of any running executable or
FMI instance. Its overrides apply when the worker initializes. A host
using both interfaces supplies matching calibration to each.

## Driving FMU example {#vehicle-example}

The fixed-layout [driving build](/boblib/#litedirect-interfaces) has its own
archive layout and a dedicated loader. BobSim’s GGV and yaw moment examples
use this layout and its matching study adapter.

<a href="/examples/litedirect.py" download>Download litedirect.py</a> and place
it beside a trusted [Lite driving FMU](/boblib/#litedirect-interfaces). The example uses the
fixed EV layout with low-speed tire relaxation enabled. The build writes
`LiteDirect.fmu`. With the package installed, the command is

```bash
python litedirect.py LiteDirect.fmu
```

The loader checks the extracted files against `resources/boblib-build.json`,
loads `resources/bridge.so` and applies `recipe_calibration`. The archive
contains executable code. Its internal checksums establish file consistency
only. The Python binding also accepts earlier unversioned BobLib exports
through its legacy adapter.

### Change one input

The first solve finds rates and algebraic variables at the initialized
state with zero driver commands. A second trial changes the handwheel
command to 0.05 rad while holding every other quantity fixed.

<<< @/public/examples/litedirect.py#evaluate{python}

```text
States, algebraics, residuals: 49 72 121
Baseline max: 3.02225e-09
Largest change: 8818.39
Jacobian shape: (121, 72)
```

The baseline falls within the default tolerance of $10^{-7}$. The largest
change measures the disturbance to a single equation before another solve.
Reading handwheel torque or lateral acceleration requires a named physical output.

## Python reference

### System

```python
from bobdae import System

model = System(directory, overrides=calibration)
```

The directory comes from `export_system` or the vehicle loader. It contains
`system.json` and the native files in `_build/`. The manifest records file
hashes and the interface version. Calibration overrides apply at initialization.

A `System` occupies one process and runs on the thread that created it.
Each `Session` starts a dedicated worker and copies arguments and results
between processes. The circuit example uses a context manager to close
each worker and a main guard for process startup.

### residual

```python
model.residual(t, x, xdot, z, inputs=None)
```

Pass finite, one-dimensional arrays in the order reported by the loaded model.
The binding converts them to contiguous `float64` arrays.

| Argument | Size | Meaning |
| --- | --- | --- |
| `t` | scalar | Time in seconds |
| `x` | `nx` | Continuous states in `state_names` order |
| `xdot` | `nx` | Time derivatives in the same order |
| `z` | `nz` | Unknowns in `algebraic_names` order |
| `inputs` | `nu` | Commands in `input_names` order. Defaults to zeros |

**Returns** a NumPy array of length `nr = nx + nz`. The three native inputs
in the tested build are `acceleratorPedalCommand`, `brakePedalCommand` and
`steeringAngleCommand`. The compiler determines the order for each build.

### read

```python
values = model.read(["voltage", "current", "power"])
```

The circuit returns a dictionary of named quantities at the latest evaluation.
The numerical Jacobian restores the original trial after perturbing it.
After an evaluation error or checkpoint restore, a fresh evaluation establishes
the point for the next read.

### solve_consistent

```python
model.solve_consistent(t=0.0, *, x=None, xdot=None, z=None,
                       inputs=None, tolerance=1e-7, max_iterations=20)
```

Keeps `x` and the current discrete mode fixed while solving for `xdot` and
`z`. Omitted vectors use the initialized values. The returned dictionary
contains `x`, `xdot`, `z`, `residual_max`, `iterations` and `wall_s`.

A consistent state may still be accelerating. To solve a steady turn, the
host must also impose the speed, turn and balance constraints and check
physical limits such as tire contact.

### algebraic_jacobian

```python
Jz = model.algebraic_jacobian(t, x, xdot, z, inputs=None)
```

**Returns** a SciPy compressed sparse column matrix of shape `(nr, nz)`.
Each column gives the sensitivity of all residuals to one algebraic variable.
The binding computes finite differences using the compiler's sparsity pattern.

The highlighted column identifies every residual row that can depend on the
selected variable in the vehicle build. Indices start at zero. A stored
derivative can be zero at a particular state.

<EquationPattern />

### jacobian

```python
model.jacobian(t, x, xdot, z, inputs=None, *, state_factor=1.0,
               derivative_factor=0.0, algebraic_only=False)
```

For the residual function $F$, the full matrix is
$[aF_x + bF_{\dot{x}},\ F_z]$. The two factors set $a$ and $b$.

| Solve | `state_factor` | `derivative_factor` |
| --- | --- | --- |
| State correction at fixed derivative | 1 | 0 |
| Consistency at fixed state | 0 | 1 |
| Backward Euler with step size `h` | 1 | `1 / h` |

### update_mode

```python
x_reset = model.update_mode(t, x, xdot, z, inputs=None)
```

Runs event iteration and returns the state after any reset. This changes
the discrete mode for subsequent evaluations. Recompute consistent derivatives
and algebraic variables using `x=x_reset`. The host controls event timing.

## Native C interface

The <a href="/examples/bobdae.h" download>v1 header</a> defines four public functions.
The <a href="/examples/circuit.c" download>C client</a> links against the circuit build above.
From the same checkout root,

```bash
cd circuit/_build
cc -I. ../../Tools/native/examples/circuit.c ./bridge.so -o client
./client
```

The client checks the ABI, initializes once, obtains the initial vectors
and evaluates both equations. It also tests invalid arguments and a second
initialization attempt.

<<< @/public/examples/bobdae.h{c}

The initializing thread owns the runtime until process exit. Argument
storage stays alive throughout that lifetime. The caller allocates disjoint
buffers of contiguous doubles, with `nx` entries each for `x` and `dx`, `nz`
for `z`, `nu` for `u` and `nr` for `r`. The library checks the dimension
record. The caller remains responsible for actual buffer sizes.

| Result | Meaning |
| --- | --- |
| `BOBDAE_OK` | The output buffers contain valid results. |
| `BOBDAE_ESTATE` | Invalid lifecycle or calling thread. |
| `BOBDAE_EARG` | Invalid pointer, dimensions or nonfinite trial value. |
| `BOBDAE_ERUNTIME` | Evaluation failed or returned a nonfinite result. |

The Python layer also uses internal OpenModelica operations for variable
lookup, sparsity and event iteration. Porting those features to another
compiler would require an adapter for that compiler.

## BobSim integration

In the Practice EV bundle, the [Lite study adapter](/bobsim/section-reference#litedirect-studies)
loads `resources/bridge.so` through BobLib’s `native.dae_system.System`.
It maps the solver coordinates to the 49-state layout and checks the vehicle
calibration against the build. The bundled studies run without installing
`bobdae`. The Python examples above use the experimental package.

**Yaw moment.** The study adds a virtual fourth command, `yawHoldingTorque`.
It projects the world-vertical torque into body axes and subtracts it from
the three angular momentum residuals. In the example build, a 100 N·m
trial at the initialized point produced a residual difference with a
Euclidean norm of 100 N·m across those three rows. The native library receives only the
three driver commands.

**Acceleration envelope.** The [GGV study](/bobsim/section-reference#litedirect-studies)
uses radial searches to locate the limits in the acceleration plane. A fixed
lateral acceleration sweep instead traces drive and brake branches over a
specified interval. The [lap solver](/bobsim/section-reference#qss-lap) combines those limits
with a path from the [track geometry](/bobsim/section-reference#track-and-racing-line).

## Scope and compatibility

The driving FMU offers two paths. The FMI host advances the simulation
with `fmi2DoStep`. An equation client calls the separate native library in
`resources/` with its own trial derivatives. An arbitrary Co-Simulation FMU
may expose only the first path.

The [FMI-LS-DAE alpha 1 specification](https://modelica.github.io/fmi-ls-dae/v1.0.0-alpha.1/)
describes a semi-explicit index-1 interface for FMI 3.0 Model Exchange.
bobdae v1 uses an implicit residual and its own ABI. Support is currently
limited to square systems with compiler sparsity and a compatible
OpenModelica C runtime.

## Errors

| Symptom | Check |
| --- | --- |
| Missing build manifest or bridge | The driving build includes the equation library and metadata. |
| `ValueError` on evaluation | Check vector lengths, finite entries and time. |
| `RuntimeError` when loading | Check the native dependencies and start a fresh process for each instance. |
| Consistency solve fails | Inspect the starting point, calibration and discrete mode before increasing the iteration limit. |
