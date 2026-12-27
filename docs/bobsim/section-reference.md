---
layout: doc
title: BobSim
section: Simulation guide
description: Install BobSim, configure a vehicle and run a steering test. Explore each setup pane and compare vehicles in a study.
outline: [2, 3]
---

<script setup>
import SetupPane from './SetupPane.vue'
import StudyTour from '../.vitepress/theme/components/StudyTour.vue'
import SteeringSweep from '../.vitepress/theme/components/SteeringSweep.vue'
</script>

# BobSim

BobSim runs vehicle simulations locally. A saved vehicle supplies the
inputs for each run, and the results archive keeps the plots and signals.

## Install BobSim {#install}

<span id="desktop" class="metric-anchor" aria-hidden="true"></span>
<span id="local-python-or-desktop" class="metric-anchor" aria-hidden="true"></span>

The [public source](#run-from-source) runs in Docker or in a local Python
environment. Build the current example from source.

The demonstration tire provides initial guesses for fitting MF5.2 to your
own dry asphalt data. It has no measured performance rating.
Its 16 × 7.5 inch tire and 10 × 7 inch rim represent typical Formula SAE
geometry. Use your own tire file for a measured model. Keep private
`.tir` files outside public repositories and check study archives for
embedded inputs before sharing them.

The walkthrough uses the **Practice EV** example for Linux x86-64.
The [source build](#build-the-example) packages the desktop app, a writable
workspace, the Michigan study and compiled vehicle models.

1. Open the example directory containing `BobSim`, `desktop/` and `workspace/`.
2. From that directory, run `./BobSim`. The start screen offers a vehicle
   template for a [first simulation](#first-simulation) and a saved
   [Michigan study](#michigan-example).

## Simulation

### First simulation {#first-simulation}

A Full MBD steering step shows how yaw rate builds after a change in handwheel
angle. The BobLib steering mechanism determines the road wheel angles.

1. In the Linux [Practice EV bundle](#install), select **Create from a template**,
   choose **Practice EV**, enter a vehicle name and select **Create Vehicle**.
2. Open **Study → Study options → New study**, enter a name and select
   **Create study**. Under **Add simulation**, choose **Maneuver**.
3. Set **Maneuver** to **Step**. The defaults apply 5° at the handwheel
   over 0.02 s, starting at 1 s with a target speed of 15 m/s.
4. Select **Run → Run simulation**, then **View results**.
   **Export → Report PDF** saves the response plots.

The Practice EV run reported a **Yaw velocity rise time** of 0.05 s.
The simulation ended at 3.40 s when the response met the settling criteria,
ahead of the 6 s time limit.

## Setup

**Architecture** selects the assemblies on each axle. The six panes in
**Setup** define their geometry and calibration. **Files → Save As** creates
a vehicle copy. **Save Vehicle** updates the active library vehicle.

<SetupPane name="Architecture" alt="Front and rear suspension selections beside the two axle assemblies">

### Architecture

The Practice EV has an undriven front axle and one rear motor.
**Brake placement** and **Differential** determine the
[load paths](/boblib/#load-paths). Both axles support direct actuation
or a bellcrank with or without an anti-roll bar. **Rod target** selects
the upper or lower wishbone for the bellcrank linkage.

</SetupPane>

<SetupPane name="Geometry" alt="Front and rear camber plotted against prescribed chassis heave">

### Geometry

**Geometry → Setup** groups hardpoints by axle and component. Coordinates
are in millimeters, with positive X forward, Y left and Z up. **Travel**
moves the chassis in heave and roll and turns the front pinion. The rear rack stays fixed.

<span id="plot-camber-against-wheel-travel" class="metric-anchor" aria-hidden="true"></span>

In **Kinematics**, set X to **Heave (chassis up) (mm)** and Y to
**Camber**, then select **Add**. A positive X moves the chassis up,
toward suspension rebound. The [vehicle dynamics reference](/reference/vehicle-dynamics#suspension-kinematics)
uses positive heave downward.

</SetupPane>

<SetupPane name="Mass" alt="Component mass, center of gravity and inertia tensor beside a view of the mass distribution">

### Mass

Each **Component** has a mass, center of gravity and inertia tensor.
Moving the driver forward shifts the combined center of gravity and
increases the front share of the static load. The [mass sweep](/bobsim/parameter-sweep)
isolates front unsprung mass.

</SetupPane>

<SetupPane name="Suspension" alt="Front damper force plotted against shaft velocity">

### Suspension

**Spring** plots force against deflection, while **Damper** plots
force against shaft velocity. The local slope of the spring curve is
the spring rate. **Anti-roll bar** sets torsional rate at the selected
axle. [Motion ratios](/reference/vehicle-dynamics#suspension) relate these
properties to wheel motion.

<span id="compliances" class="metric-anchor" aria-hidden="true"></span>

**Wheel translation** and **Wheel rotation** describe compliance at each axle.
**Chassis torsion** sets frame stiffness. On the Öhlins TTX25 MkII,
low-speed settings count clicks from closed and high-speed settings count turns from open.

</SetupPane>

<SetupPane name="Tires" alt="Front lateral force against slip angle and normal load at zero camber">

### Tires

**Tires → Setup** specifies the tire file, alignment, radius
and wheel inertia for each axle. In **Tire curves**, select
**Pure** and **Fy** to see lateral force versus slip angle and normal load.
**Combined** shows the effect of [longitudinal slip](/reference/vehicle-dynamics#combined-slip)
at a chosen load. Changing **Preview conditions** updates the plot without editing the tire.

</SetupPane>

<SetupPane name="Aero" alt="Downforce map over front and rear ride height at the selected reference speed">

### Aero

The **Maps** view shows downforce, drag and moments against front and rear ride
height at the reference speed. In **Map table**, rows select rear
ride height and columns select front ride height. The [BobLib record](/#parameters)
uses the opposite order. **Reference points** shows where the
[aerodynamic loads](/reference/vehicle-dynamics#aero) act.

</SetupPane>

<SetupPane name="Powertrain" alt="Power flow from battery through inverter, motor and driveline with controller connections">

### Powertrain {#powertrain-and-brakes}

<span id="powertrain" class="metric-anchor" aria-hidden="true"></span>

The diagram follows power from **Battery** through **Inverter** and
**Motor** to **Driveline**. **VCU** contains the vehicle controller settings.
**Driveline** sets the final drive ratio and differential behavior.
**Driveline → Brakes** sets front brake bias.

</SetupPane>

## Study {#desktop-and-development-versions}

**Study options → New study** defaults to a copy of the active library vehicle.
Opening the Michigan example leaves the active library vehicle unchanged.
Edits to the library vehicle leave that snapshot intact.

| Tab | Workflow |
| :-- | :-- |
| Setup | **Add simulation** assigns a test to one or more vehicles. |
| Run | **Run simulation** executes the selected cases and their dependencies. **Run log** shows progress. |
| Results | **View results** opens the completed run. **Compare vehicles** overlays the selected cases against a reference. |

<TechnicalFigure
  src="/images/figures/study-snapshots.svg"
  :width="760"
  :height="350"
  alt="Reusable vehicle definitions copied into study snapshots and recorded run archives"
  caption="A study contains editable vehicle snapshots and simulations, while each run records the inputs and results associated with its execution."
/>

### Michigan example {#michigan-example}

The [Linux development bundle](#build-the-example) includes a Practice EV,
the 2019 endurance course, vehicle binaries and saved results.

1. Extract the bundle into a writable directory and run `./BobSim` there.
2. Select **Open Michigan example** and open the **QSS lap** in **Results**.
   The quasi-steady lap took **110.989 s**. Its archive includes the speed
   profile and the acceleration envelope (GGV) used by the solver.
3. Close the app and run `./BobSim --studies` to repeat the study.
   The command verifies that the lap used the new GGV and reports
   the simulated lap time as `lap_time_s`.

::: details Individual calculations and driver runs

| Command in the example directory | Result |
| :-- | :-- |
| `./BobSim --ggv` | Radial acceleration limits at seven speeds |
| `./BobSim --ymd` | Yaw moment diagram at 15 m/s |
| `./BobSim --lap` | QSS speed profile on the minimum-curvature line |
| `./BobSim --driver` | Two runs of the driver on the Michigan cone course, each with a fresh FMU |

:::

### Parameter sweeps {#studies-and-vehicle-review}

**Create parameter sweep** adds variants of a baseline vehicle.
The [eight-case example](/bobsim/parameter-sweep#create-the-sweep) uses
explicit mass values. A range takes a start, an end and a count.

| Mode | Generates |
| :-- | :-- |
| One at a time | Each parameter changed separately |
| Paired values | Corresponding values from equal-length lists |
| All combinations | Cartesian product |

The preview counts vehicles and cases, with limits of 200 vehicles and
1,000 cases. A simulation applies to all vehicles or to a fixed selection.
**Run** shows dependencies. A failed GGV or racing line blocks the affected
lap, and cancellation preserves completed cases. Concurrent command-line
jobs need independent workspaces.

<TechnicalFigure
  src="/images/figures/sweep-modes.svg"
  :width="960"
  :height="430"
  alt="One-at-a-time, paired and all-combinations parameter sweeps"
  caption="Each point represents one vehicle setup in a two-parameter sweep."
/>

#### Numerics and execution

The output interval sets the recorded resolution. Solver tolerances
govern the internal integration steps. When two runs differ only slightly,
a repeat with tighter tolerances and finer output sampling can reveal
numerical sensitivity. Closed-loop gains also affect the measured response.

<span id="results" class="metric-anchor" aria-hidden="true"></span>

### Compare and export {#results-and-archive}

Each archive records the setup and inputs used for the run.
Convergence, tire contact and sample coverage determine which points can
be compared over the same operating range. [Physical correlation](/reference/vehicle-dynamics#correlation)
also requires measurements.

**Compare vehicles** overlays up to 12 vehicles. The reference sets the
plot layout and baseline. Percent changes require a nonzero baseline.
Sensitivity defaults to one changed input, with an explicit selection for
combined changes.

<TechnicalFigure
  src="/images/figures/result-artifacts.svg"
  :width="760"
  :height="380"
  alt="Run archives supporting reports, replay and run packages alongside editable study packages"
  caption="Run archives preserve recorded evidence, while study packages also carry editable vehicle and simulation definitions. Reports and replay use the available archived signals and geometry."
/>

#### Report

Axis labels open the metric and unit selectors. Plot settings control limits,
legends and fits. Each report page holds one to four plots. Layout changes
use the recorded signals, and PDF export includes the enabled pages.

<span id="desktop-replay" class="metric-anchor" aria-hidden="true"></span>

#### Study replay {#replay}

Native runs with scene data support 3D replay. Four Post conversion uses
the archived calibration and artifacts. If conversion fails, numerical
results and diagnostics remain available. Scene files (`*_visual.yml` and
`.npz`) form a pair. The GGV and YMD archives describe operating points,
while a driver run records a time history.

#### Export and import

| File | Contains |
| :-- | :-- |
| PDF | Rendered report pages |
| `.run.bobsim` | Selected archive, captured inputs and available attachments |
| `.study.bobsim` | Editable vehicles, simulations and available run history |

Packages include referenced tire/track inputs and available signals, reports and
scenes. Missing referenced inputs fail export. Imports validate attachments,
rebase paths and create new identities. Reruns resolve or build native artifacts
on the receiving machine and require compatible software and runtime libraries.
Earlier studies retain their original settings and results. A new GGV or
YMD analysis on a supported vehicle uses the current compiled workflow.

## Study analyses {#analyses}

**Study → Add simulation** offers six analyses. The first four use
[BobLib models](/boblib/#formulations). The last two operate on track geometry
and saved results.

| Analysis | Inputs and output |
| :-- | :-- |
| [Maneuver](#vehicle-response) | Full MBD vehicle and handwheel command → time response |
| [Four Post](#kinematics-and-four-post) | Native axle rigs → alignment, loads and [roll stiffness](#first-comparison) |
| [GGV](#ggv) | Lite operating points → acceleration limits by speed and direction |
| [YMD](#yaw-moment-diagram) | Lite operating points → yaw moment and lateral acceleration |
| [Racing line](#track-and-racing-line) | Boundaries and vehicle clearance → minimum-curvature path |
| [QSS lap](#qss-lap) | Racing line and radial GGV → speed profile and lap time |

**Setup → Geometry → Kinematics** previews suspension motion directly.
The [Michigan driver](#transient-lap) runs separately under **Michigan driver & advanced studies**.

The packaged **Lite** build uses bellcranks and anti-roll bars at both
axles, a lower front rod attachment, an upper rear attachment, outboard
brakes and a plate limited-slip differential. Wheel-bearing compliance is
disabled. Other layouts can still support native [Full MBD maneuvers](#vehicle-response).

For GGV and YMD, BobSim checks the [calibration and grid](#litedirect-studies)
against Full MBD for each study vehicle.
A separate **YMD (registered vehicle)** uses its own calibration when a
compiled source is registered. Study variants apply to the standard **YMD**.

### Kinematics and Four Post

Four Post combines native front, rear-braking and rear-traction rig runs.
Prescribed heave/roll and contact-force probes produce alignment, motion ratios,
stiffness and reaction curves. The fixtures use zero world gravity with preload
and scheduled forces. Check assembly, supported-load balance and contact validity.

The [lateral load transfer distribution](/reference/vehicle-dynamics#lateral-load-transfer-distribution)
report estimates steady cornering equilibrium from these reactions.
Invalid, unstable or unloaded points remain missing.

#### Front roll stiffness in a four-post test {#first-comparison}

Both the springs and the front anti-roll bar resist roll. With both
contributing, a 10% increase in bar rate should raise total front elastic
roll stiffness by less than 10%.

1. Start a study with a nonzero front anti-roll bar rate. In **Create
   parameter sweep**, select that rate and enter 1.10 times its baseline
   value under **Explicit values**. Preview the sweep and create one variant.
2. Add **Four Post** for both setups and select **Run → Run simulation**.
   Check balance and tire contact for both cases.
3. In **Results → Compare vehicles**, select the original as the reference
   and compare front elastic roll stiffness at the same roll angle.

If the curves coincide, the archived inputs show whether each front axle
includes the bar and which rate and units it used.

#### Force-based analysis {#force-based}

Front brake-force share and each axle's **left (+) lateral-force share** specify
the applied-load distribution at the selected geometry. Rear anti-squat assumes
rear drive. Fixed shares provide a common loading condition for comparisons.
Varying the shares characterizes sensitivity to load distribution.
Definitions and normalization are in [force reactions](/reference/vehicle-dynamics#jacking-and-anti-geometry).

### Vehicle response

**Maneuver** drives the Full MBD vehicle at a target speed with a
prescribed handwheel angle. The steering linkage determines the angle
at each road wheel.

| Input | Response |
| :-- | :-- |
| Ramp and hold | Yaw rate and lateral acceleration as steering increases and settles |
| Step | Rise time, overshoot and settling after a rapid input |
| Sine | Gain and phase at the selected amplitude and frequency |

#### Initialization and balance

Native app runs solve effective spring free lengths from neutral axle support
reactions, with tolerance **2 N or 0.5% of supported corner load**, whichever is
larger. Failed or unsettled balance stops execution. Original and effective lengths,
targets and residuals are archived. Saved physical free lengths stay unchanged.

This balance applies to zero-speed, gravity-free axle fixtures. Full-vehicle
equilibrium also includes link weight, tire deflection and aero. Maneuvers inherit
a saved starting pose. Changes to geometry, mass or speed can introduce settling
into the early response.

<TechnicalFigure
  src="/images/figures/initialization-scope.svg"
  :width="760"
  :height="230"
  alt="Neutral axle support balance followed by full-vehicle initialization and response"
  caption="The axle fixture establishes spring preload. The vehicle then settles under its own weight and aerodynamic loads."
/>

### GGV

Each slice of the GGV describes the available longitudinal and lateral
acceleration at one speed. The Michigan study searches eight directions
in the acceleration plane at 6, 10, 13, 14, 15, 30 and 35 m/s. A radial
search includes the two pure cornering limits, which set the lateral
range for the [lap solver](#qss-lap).

At **15 m/s** and zero lateral acceleration, the baseline reaches
**+12.16 m/s²** under power and **−21.99 m/s²** under braking.
The [mass sweep](/bobsim/parameter-sweep) compares four calibrations
at this speed.

<StudyTour />

The advanced study also offers **Fixed lateral acceleration**. At each
requested lateral acceleration the solver follows the drive and brake
branches. The range of that section is an input and may end inside the
cornering limit.

### Yaw moment diagram

The yaw moment diagram (YMD) uses a [steering sweep](#sweep-the-steering-angle) at prescribed speed $V$,
sideslip and handwheel angle. BobSim adds a virtual holding torque about
the vertical axis. With the solved yaw rate $r$, the diagram coordinates are
$a_y=Vr$ and $M_z=-M_\mathrm{hold}$. At a zero crossing the vehicle sustains
the turn without an external yaw restraint.

#### Steering angle and speed {#sweep-the-steering-angle}

Each curve holds speed and body sideslip fixed while the handwheel moves
through 13 positions. The solver finds the steady yaw rate and the torque
required to hold each point. The vehicle's yaw moment has the opposite
sign to that torque.

<SteeringSweep />

<span id="run-the-full-sweep-in-bobsim" class="metric-anchor" aria-hidden="true"></span>

::: details Run the full sweep in BobSim

The saved study includes the 15 m/s slice. The three-speed comparison uses
**Study → Michigan driver & advanced studies** with the following settings.

| Control | Selection |
| :-- | :-- |
| Compiled vehicle | Current Setup with the original Practice EV calibration |
| Analysis | Yaw moment diagram |
| Speeds (m/s) | `10 12.5 15` |
| Validation | Compare with Full MBD |

Once the vehicle list loads, **Run analysis** evaluates both formulations. Each speed has nine sideslip
angles from −4° to 4° and handwheel angles from −30° to 30° in 5° steps.
A new grid can require a matching [Full MBD build](/boblib/#formulations).

:::

<span id="read-the-results" class="metric-anchor" aria-hidden="true"></span>

At 15 m/s, zero sideslip and 10° handwheel angle, the example develops
**7.475 m/s²** lateral acceleration and **−637.7 N·m** yaw moment. The
[yaw moment report](/bobsim-yaw-sweep.pdf) groups points by sideslip and steering
angle. The [351 operating points](/results/steering.csv) include yaw
rate, pedal position, holding torque and residuals.

The comparison covers three complete grids. The Full MBD reference left
unresolved points at 20 and 25 m/s, so those speeds are outside the
[verified range](#litedirect-studies).

#### Operating points and model agreement {#litedirect-studies}

The Lite driving FMU supplies a model-specific library at
`resources/bridge.so`. BobSim evaluates the vehicle residuals at trial
states and derivatives, adds the study constraints and solves for
equilibrium. A converged point seeds nearby inputs. The
[Equation API](/api/equations) describes the separate development
interface for exposing these operations across builds. The
[driver](#transient-lap) advances time through FMI Co-Simulation.

The [Full MBD and Lite](/boblib/#formulations) comparisons use matching
calibrations with scalar rotor inertias. The table gives the largest absolute differences over each grid.

| Study | Paired points | Acceleration (m/s²) | Yaw moment (N·m) |
| :-- | --: | --: | --: |
| Radial GGV | 56 | 6.23 × 10⁻⁹ | N/A |
| Yaw moment diagram | 351 | 3.07 × 10⁻⁹ | 2.48 × 10⁻⁶ |

BobSim records the comparison in `parity.json`. **Use qualification when
available** reuses prior checks for matching inputs and compares new
points as needed. A change to the calibration or grid can require a fresh
comparison. The [study records](/results/studies.json) identify the builds,
grids and tolerances. Agreement at these operating points is separate from
[transient agreement](/boblib/#formulation-parity) and
[correlation with measurements](/reference/vehicle-dynamics#correlation).

### Track and racing line

Track input consists of paired boundary points in metres, with one
`x1,y1,x2,y2` row per gate and consistent left and right sides.
The racing-line solver minimizes integrated squared curvature subject to
vehicle width and edge clearance. The Michigan example uses 150 gates
and 0.15 m of clearance on each side. These constraints apply at sampled
gates. Swept clearance between gates requires a separate check.

### QSS lap

The lap references two saved results, a **racing line** and a **radial GGV**.
Curvature determines lateral acceleration at a candidate speed. The solver
interpolates the envelope, then uses forward acceleration and backward
braking passes to close the speed profile around the circuit.

A change in tire parameters affects the envelope, while a change in track
boundaries affects the line. Changes to vehicle width can affect both.
The lap archive retains the map used for that run. The QSS approximation
assumes locally steady response and omits transient settling.

<TechnicalFigure
  src="/images/figures/lap-dependencies.svg"
  :width="760"
  :height="380"
  alt="Vehicle inputs producing GGV and track inputs producing a racing line, both feeding QSS lap analysis"
  caption="A new course requires a new line. The same acceleration envelope can serve multiple courses."
/>

### Transient lap

The Michigan driver uses the [BobDIL host](/bobdil/) and a Lite Co-Simulation FMU.
It follows a separate marker course with a fixed body footprint and
updates the controls at **120 Hz**. **Study → Michigan driver & advanced
studies** shows timing and telemetry. The command rate describes simulated
time. Wall-clock performance depends on the host and solver.

## Settings and files

A [Lotus SHARK import](/bobsim/lotus-shark-import) transfers suspension geometry into a copy of a baseline vehicle.

The Linux bundle stores vehicles, study snapshots, run archives and
cached builds under `workspace/app/user_data/`. A [study package](#export-and-import)
carries the editable setup and available results to another workspace.

### Multibody setup

BobSim reuses compatible compiled models. A change to the assembly or a
new calibration outside the supplied coverage can require a build or a
new comparison with Full MBD.

BobSim follows the browser theme. A light or dark choice in **Settings** stays in effect until **Use browser theme** restores automatic switching.

**Settings → OpenModelica** locates the compiler and libraries.
**Auto** uses the detected installation. For a custom installation,
set **omc executable** and **Library directory**, then select **Save**.

### Troubleshooting {#troubleshooting-and-source-work}

| Symptom | Check |
| :-- | :-- |
| A setup change is missing from a study | Compare the study snapshot with the saved library vehicle. |
| QSS lap is blocked | The assigned vehicle needs a completed radial GGV and racing line. The run log identifies failed inputs. |
| Missing points in a comparison | Case diagnostics record balance, contact and convergence failures. |
| No replay | A 3D replay needs recorded geometry and motion. GGV and YMD store operating points. |
| Missing BobLib in a source build | `make init` initializes the pinned submodule. |

## Run from source

The [BobSim repository](https://github.com/BobDyn/BobSim) contains the
browser app and the [Practice EV build](#build-the-example). The browser
app can run without preparing the example.

### Docker

Git, Make and Docker with Compose are the host requirements. The containers
provide Python, OpenModelica, the Modelica libraries and the frontend tools.

```bash
git clone https://github.com/BobDyn/BobSim.git
cd BobSim
make init
make docker-build
make app
```

Open [BobSim on port 8765](http://127.0.0.1:8765). To use another port,
stop the server with `Ctrl+C` and run `make app APP_PORT=8766`.

### Local Python

The current BobSim source uses [uv](https://docs.astral.sh/uv/), Make
and Node.js 22.12 or later with npm. In a recursive clone on Linux,
`uv sync` installs the locked Python environment. The app target builds the
frontend and starts the local server.

```bash
uv sync --locked
source .venv/bin/activate
make app RUN=
```

The [OpenModelica toolchain](#multibody-setup) is required for local MBD runs.

### Build the example

The [Practice EV build](https://github.com/BobDyn/BobSim/blob/main/app/desktop/practice-ev.md)
uses the BobLib revision pinned by BobSim. It requires Linux x86-64, the
[OpenModelica toolchain](#multibody-setup), a C/C++ compiler, CMake,
`patchelf` and the local Python and Node.js tools above.

From the BobSim root, the following commands build the BobDIL host in a
sibling checkout and prepare the example. An existing BobDIL checkout can
be selected with `BOBSIM_BOBDIL` instead of cloning it again.

```bash
git clone https://github.com/BobDyn/BobDIL.git ../BobDIL
cmake -S ../BobDIL/native -B ../BobDIL/build/native -DCMAKE_BUILD_TYPE=Release
cmake --build ../BobDIL/build/native
make init
uv sync --locked --group deploy
source .venv/bin/activate
make RUN= example
cd Build/distribution/BobSim-Linux-x86_64
./BobSim
```

The build checks the compiled models against the reference studies before
creating the example directory. A second build needs an unused destination,
selected with `EXAMPLE_OUTPUT`. The [published Michigan results](/results/studies.json)
retain their [original source revisions](/reference/versions).
