---
layout: doc
title: BobLib
section: Model development
description: Load BobLib in OpenModelica, inspect a vehicle experiment and export a native binary or an FMU.
outline: [2, 3]
---

<span id="vehicle-model" class="metric-anchor" aria-hidden="true"></span>

# BobLib

BobLib connects vehicle subsystems in Modelica through VehicleInterfaces.
The [full multibody model (Full MBD) and Lite](#formulations) share the
same vehicle record and wheel models. Both run in OpenModelica and
[export as native executables or Functional Mock-up Units (FMUs)](#exports).

## Load and run

### OMEdit

The example uses [OpenModelica](https://openmodelica.org/download/) 1.27.1
with OMEdit, Modelica 4.1.0 and VehicleInterfaces 2.0.2. In a BobSim
checkout, `git submodule status` lists the BobLib directory and revision.
A standalone checkout uses the same Modelica package.

```bash
git clone https://github.com/BobDyn/BobLib.git
cd BobLib
```

From the BobLib directory, Make runs the OpenModelica dependency installer.

```bash
make modelica-deps
```

1. Open `BobLib/package.mo` in OMEdit, then **BobLib → Experiments →
   Standards → VehicleSim**.
2. Select **Check Model**. The Messages Browser reports the equation and variable counts.
   At `d081f38` both counts are 31,139. The warnings concern `Real`
   equality tests in `TabularDamper`.
3. Select **Simulate**. In the Plotting perspective, compare `handwheelAngle`
   with `yawVel` and `accY`. The [termination status](#experiments) and
   `minTireNormalLoad` show how the maneuver ended and whether a tire unloaded.

::: details Development checks and export tools
The test harness in BobLib `d081f38` uses [uv](https://docs.astral.sh/uv/)
and Make. Exports also require a C/C++ compiler, Clang and CMake.
From the BobLib root on Linux or macOS, the locked environment and checks
use the following commands.

```bash
uv sync --locked
source .venv/bin/activate
make test-python
make modelica-smoke
```

:::

### Command line

The same structural check runs with `omc check_model.mos` from the repository root
using the following `check_model.mos` file.

```txt
loadModel(Modelica, {"4.1.0"});
loadModel(VehicleInterfaces, {"2.0.2"});
loadFile("BobLib/package.mo");
checkModel(BobLib.Experiments.Standards.VehicleSim);
getErrorString();
```

To compile, replace `checkModel(...)` with `buildModel(...)`, set a scratch
working directory with `cd("/absolute/build/path")` after loading the library,
and run the generated executable there (`.exe` on Windows). Use forward-slash
paths in `.mos` files and keep runtime files together.

`checkModel` checks structure. The compiled experiment runs the maneuver
with its own calibration, independent of edits to a BobSim study.

<span id="repository-layout" class="metric-anchor" aria-hidden="true"></span>

## Model structure

| Package | Responsibility |
| :-- | :-- |
| `Chassis` | Frame, suspension, wheels, tires and load paths |
| `Brakes`, `Aero`, `Atmospheres` | Braking, aerodynamic loads and environment |
| `Drivers`, `DriverEnvironments` | Maneuver intent and vehicle interface |
| `Controllers` | Vehicle control unit (VCU) limits, blending and actuator requests |
| `EnergyStorage`, `PowerElectronics`, `ElectricDrives` | Battery, inverter and motor |
| `Transmissions`, `Drivelines` | Gearing, differential and halfshafts |
| `Records`, `Utilities` | Calibration schemas. Shared mechanics, math and interfaces |

<TechnicalFigure
  src="/images/figures/model-structure.svg"
  :width="760"
  :height="400"
  alt="An experiment and vehicle assembly with physical subsystems, calibration records and control buses"
  caption="Simplified model composition. Experiments select the vehicle and procedure, records provide calibration, and the assembly connects physical subsystems and typed signals."
/>

<span id="migrating-an-older-model" class="metric-anchor" aria-hidden="true"></span>

### Records and architectures

[Vehicle parameters](/#parameters) shows the standard EV’s `pVehicle` record
with values, units and Modelica declarations. Each field links to its source.
The record describes one calibration. Brake placement and differential type
are separate [build choices](#load-paths).

`Records.VehicleRecord` defines the subsystem records and `Records.VehicleDefn`
combines them. For example, the front upper wishbone uses the
[mass record](https://github.com/BobDyn/BobLib/blob/d081f38d3f7ced62e782656e86a065dfb9617dc8/BobLib/Records/VehicleRecord/Chassis/Suspension/Templates/MassRecord.mo)
at `pVehicle.chassis.frontAxle.masses.ucaMass`.

| Field | Modelica declaration | Base type and shape | Quantity |
| :-- | :-- | :-- | :-- |
| `m` | `SI.Mass m` | `Real` | Mass in kg |
| `rCM` | `SI.Position rCM[3]` | `Real[3]` | Center of mass in chassis coordinates, in m |
| `inertia` | `SI.Inertia inertia[3, 3]` | `Real[3, 3]` | Inertia tensor about the center of mass, in kg m² |

For `Real damperTable[:, 2]` the number of rows comes from the supplied
data. The standard EV front damper has 27 velocity and force pairs.
The rear record uses `rearAxle` in place of `frontAxle`.

`Chassis.DoubleWishbone` accepts a direct or bellcrank suspension at each
axle. The bellcrank version can include an anti-roll bar.
`Experiments.Standards.Examples.MixedSuspensionVehicle` combines axle types.

::: details Migrating an earlier model

The checkout's `MIGRATION.md` describes the replacement of the former
`Standards.Templates` and `Chassis_*` families. `pFrDW` and `pFrAxleDW` moved to axle
geometry/actuation, and `pQSSInitialization` moved to experiment `pInitialization`.

:::

### Control buses

`Utilities.Interfaces.ControlBus` aggregates typed buses from each domain's
`Interfaces` package. Physical frames, shafts and electrical pins carry forces
and power. Buses carry commands, measurements and limits.

| Bus | Publisher → consumer |
| :-- | :-- |
| `driverBus` | Driver → VCU |
| `chassisBus` | Chassis/axles → aero and driver feedback |
| `batteryBus`, `electricMotorBus` | Battery/motor → VCU |
| `electricMotorControlBus` | VCU requests and inverter availability → drive |
| `brakesControlBus`, `brakesBus` | VCU → brakes. Brakes → diagnostics |

<TechnicalFigure
  src="/images/figures/signal-physical-paths.svg"
  :width="760"
  :height="365"
  alt="Commands from driver through controller to actuators, with physical plant connections and measured feedback"
  caption="Signal paths carry commands, measurements and limits alongside the physical connections that transmit forces, motion and electrical power."
/>

Each signal has one producer. `longitudinalVelocity` is signed forward
speed and `vehicleSpeed` is the speed magnitude. The normal loads `Fz_1`
through `Fz_4` follow front left, front right, rear left and rear right.

::: details Connecting a replacement subsystem

`UsersGuide.BusArchitecture` describes the bus definitions and units.
If OMEdit disables an inherited field, a qualified `connect(...)` in Text
View can reference the existing port. An electric motor also needs a
chassis attachment to transmit the housing reaction torque.

:::

## Experiments

Choose an entry under `BobLib.Experiments.Standards` according to who supplies the inputs.

| Experiment | Inputs and purpose |
| :-- | :-- |
| `VehicleSim` | Vehicle with standard maneuver driver and termination monitor |
| `VehicleFMI` | External handwheel angle, accelerator and brake pedals. VCU retained |
| `ManeuverFMI` | Maneuver driver retained at the FMI boundary |
| `KnCSteerable`, `KnCLocked` | Prescribed-motion single-axle rigs |
| `FourPostSim` | Standalone combined front/rear rig |

`VehicleSim.driver.useMode` selects ramp (0), sine (1), step (2), or closed-loop
lateral-acceleration target (3). Its checked-in setup uses rear inboard brakes
and a calibration-specific saved pose in `pInitialization`.

| `terminationStatus` | Meaning |
| :-- | :-- |
| 0 | Running or stop time reached without monitored outcome |
| 1 | Mode-specific acceptance condition held |
| 2 | Steering lateral-gain loss limit |
| 3 | Settling timeout |
| 4 | Tire normal-load limit |
| 5 | Sustained sideslip limit |

Status 1 records acceptance for the selected maneuver mode. A steady-cornering
result additionally depends on the corresponding settled-condition signals.
Standalone `FourPostSim` defaults `pFrStabar` and `pRrStabar` to zero rate. BobSim
combines separate axle binaries. Matching wrappers, bar overrides, brake placement,
loads and initialization define a common basis for comparison.

## Full MBD and Lite {#formulations}

Both Modelica formulations share a vehicle record, driver commands and wheel
connections. **Full MBD** assembles the chassis and suspension from individual
bodies and joints. **Lite** replaces the coupled chassis and suspension
equations with a 12 × 12 mass matrix and associated force terms.

The [Lite mechanism](https://github.com/BobDyn/BobLib/blob/main/BobLib/Chassis/Internal/Lite/Mechanism.mo)
uses the link Jacobians to project the inertia of 17 bodies onto six sprung
mass motions, four lower wishbone angles, relative frame roll and rack travel.
Quintic fits map each lower wishbone angle to spring length and anti-roll bar
arm rotation.

The [wheel and tire models](#wheel-and-tire-dynamics) remain coupled to
the chassis through the upright frames. Each corner contributes its own
wheel rotation and tire deformation equations to the vehicle system.

| Source in BobLib | Full MBD | Lite |
| :--- | :--- | :--- |
| Chassis | `DoubleWishbone` | `Compact` |
| Prescribed maneuver | `VehicleSim` | `VehicleSimCompact` |
| External commands | `VehicleFMI` | `VehicleFMICompact` |
| Build option | `--implementation assembled` | `--implementation compact` |
| Development shorthand | `--model full-mbd` | `--model lite` |

The [experiment classes](https://github.com/BobDyn/BobLib/tree/main/BobLib/Experiments/Standards)
live under `BobLib.Experiments.Standards`. Both build tools accept the same
formulation option. Either model can run as a compiled executable or an FMU.

```bash
python Tools/build_native.py --implementation assembled --output build/full-run
python Tools/build_native.py --implementation compact --output build/lite-run
python Tools/export_fmu.py --implementation assembled --output build/full-fmu
python Tools/export_fmu.py --implementation compact --output build/lite-fmu
```

### Wheel and tire dynamics {#wheel-and-tire-dynamics}

Full MBD and Lite use the same wheel and tire components in the standard EV.
The [wheel model](https://github.com/BobDyn/BobLib/blob/main/BobLib/Chassis/Suspension/Tires/Wheels/PartialWheel.mo)
has a MultiBody revolute joint at the hub and a separate spin inertia.
The hub flange transmits torque. The [brake placement and differential](#load-paths)
determine where the caliper reaction enters the chassis and which wheel
speeds can vary independently.

[Road contact](https://github.com/BobDyn/BobLib/blob/main/BobLib/Utilities/Mechanics/MultiBody/ContactMechanics/RoadGround.mo)
uses vertical tire stiffness and damping to compute the compressive normal
load from tire deflection and its rate. The [tire model](https://github.com/BobDyn/BobLib/blob/main/BobLib/Chassis/Suspension/Tires/BaseTire.mo)
resolves wheel velocity in the road plane and camber relative to the road normal.

The difference between wheel circumferential speed and forward speed drives
longitudinal tire deformation. Lateral velocity drives the second deformation
state. The [transient slip model](https://github.com/BobDyn/BobLib/blob/main/BobLib/Chassis/Suspension/Tires/MF52/SlipModel/TransientSlip.mo)
uses the two relaxation lengths to compute slip ratio κ and slip angle α.
[Magic Formula 5.2](https://github.com/BobDyn/BobLib/blob/main/BobLib/Chassis/Suspension/Tires/MF52Tire.mo)
evaluates the combined longitudinal and lateral forces, overturning moment,
rolling resistance moment and aligning moment from these slips, normal load,
camber and forward speed.

Under **Tires** in [Vehicle parameters](/#parameters), each axle has 93
pure slip coefficients and 32 additional combined slip coefficients.
Overturning and rolling resistance reuse the pure slip moment models.
Their combined slip records contain no additional coefficients. **Slip relaxation** covers
the transient response. Vertical stiffness and damping appear under **Wheels**.

The optional [wheel compliance model](https://github.com/BobDyn/BobLib/blob/main/BobLib/Chassis/Suspension/Tires/Wheels/DampedWheelCompliance.mo)
adds stiffness and damping in three translations and three rotations between
the bearing frame and the wheel. Both standard builds use a rigid connection
there (`useWheelCompliance = false`) while retaining vertical tire compliance
at the road.

### Brake and differential load paths {#load-paths}

Full MBD and Lite share the same [vehicle connections](https://github.com/BobDyn/BobLib/blob/main/BobLib/Experiments/Standards/BaseClasses/PartialElectricVehicle.mo#L166-L270).
The structural parameters `frontBrakePlacement` and `rearBrakePlacement`
select the braked shaft and caliper support independently for each axle.

| Placement | Braked shaft | Caliper reaction |
| :--- | :--- | :--- |
| `Outboard` | Each wheel hub | Each upright carries its caliper load into the suspension. |
| `Inboard` | Each halfshaft | The driveline mount carries both caliper loads into the sprung frame. |
| `DifferentialInput` | Input shaft ahead of the final drive | The driveline mount carries a single caliper load. |

The standard EV has rear-wheel drive, so only the rear axle supports
`DifferentialInput`. Front inboard brakes add two undriven
[brake shafts](https://github.com/BobDyn/BobLib/blob/main/BobLib/Drivelines/RearFinalDriveDifferential.mo#L108-L129).
At the rear, `differentialArchitecture` selects an open differential,
a clutch limited-slip differential, a torque-biasing differential or a
locked axle. With a single input brake, the differential also governs how
braking torque reaches the rear wheels.

In the [four-post simulation](https://github.com/BobDyn/BobLib/blob/d081f38d3f7ced62e782656e86a065dfb9617dc8/Tests/test_brake_placement.py#L42-L84),
moving the brakes inboard changed the longitudinal force at the left front
upper wishbone mount from **+375 N to −266 N**. At the same prescribed pose
and 500 N longitudinal force per wheel, the front axle pitch moment remained
**165.83 N·m** to two decimal places when the caliper support was included.
The <a href="/results/brake-paths.csv" download>front and rear reaction data</a>
come from the bellcrank rig at 3 s with both anti-roll bar rates set to zero.

The [native and FMU builders](#native-binary-and-fmu) fix these connections
when they generate the Modelica wrapper. The default export uses outboard
brakes on both axles and a clutch limited-slip differential. The
`VehicleSim` maneuver example specifies inboard rear brakes.

### Agreement with Full MBD {#formulation-parity}

The standard FMUs shared driver commands over an 11-second launch, turn,
stop and relaunch. All nine signals met their limits at every 10 ms sample
on the default EV. The figures below are maximum absolute differences.

| Signal | Largest difference | Test limit |
| :--- | ---: | ---: |
| Longitudinal speed | 0.000130 m/s | 0.002 m/s |
| Lateral speed | 0.0000302 m/s | 0.002 m/s |
| Yaw rate | 0.000307 rad/s | 0.002 rad/s |
| Roll angle | 0.00000282 rad | 0.0002 rad |
| Handwheel torque | 0.0297 N·m | 0.05 N·m |
| Normal load, worst of four tires | 0.242 N | 5 N |

[Source test](https://github.com/BobDyn/BobLib/blob/d081f38d3f7ced62e782656e86a065dfb9617dc8/Tests/test_modelica_fmu_export.py#L696-L736) and
<a href="/results/standard-fmus.csv" download>all 1,101 samples</a>

The [GGV and yaw moment comparisons](/bobsim/section-reference#litedirect-studies)
cover equilibrium solutions. The driving example below tests the time
response of a separate FMU build. A change to the vehicle layout, calibration
or solver can affect agreement.

The [measured response](/#correlation) on the home page uses a Corvette Grand
Sport and estimated vehicle parameters. Physical accuracy for the example EV
remains unmeasured.

## Exports

Full MBD and Lite each support two export formats. On the experimental
`feat/independent-equation-api` branch, `--equations` adds the [Equation API](/api/equations#vehicle-exports)
to either format.

| Export | Standard | With equation access |
| :--- | :--- | :--- |
| Native | Executable with initialization and integration | An additional shared library beside the executable |
| FMU | FMI 2.0 Model Exchange and Co-Simulation | An additional shared library in the FMU resources |

The executable runs [prescribed maneuvers](/bobsim/section-reference#vehicle-response).
A Co-Simulation host supplies commands and communication steps. A Model Exchange
host supplies the integrator and handles events. The equation library lets
an external solver evaluate trial states at one instant.

### Driving FMU interfaces {#litedirect-interfaces}

The standard Lite build, `make build-lite`, exports `VehicleFMICompact`.
The driving example uses a fixed Lite EV layout with a separate CVODE
driver and equation library. Its Linux x86-64 build command is

```bash
make build-lite LITE_DIRECT_FMU=1 LITE_LOW_SPEED=1 LITE_OUTPUT_DIR=build/driving
```

The resulting file is `build/driving/LiteDirect.fmu`. The low-speed option
shortens tire relaxation below 2 m/s. Both sides of the driving comparison
use that setting.

BobDIL uses the FMU to follow the driver's inputs over time, while BobSim
uses the equations in the same archive to find the forces and moments the
vehicle can sustain at a given speed.

<TechnicalFigure
  src="/images/figures/export-boundaries.svg"
  :width="760"
  :height="320"
  alt="The driving FMU contains an FMI Co-Simulation binary for BobDIL and a BobLib equation library for BobSim."
  caption="The FMU declares the Co-Simulation interface in modelDescription.xml. The equation library in the resources directory is a BobLib extension."
/>

**FMI 2.0 Co-Simulation.** BobDIL supplies accelerator, brake and
handwheel commands. Each call to
[`fmi2DoStep`](https://fmi-standard.org/assets/releases/FMI_for_ModelExchange_and_CoSimulation_v2.0.pdf#page=99)
advances the vehicle through a specified time interval. BobDIL reads the
resulting vehicle motion, tire loads and handwheel torque.

**[Driving FMU equation library](/api/equations#vehicle-example).** The archive carries `resources/bridge.so`,
which exposes the [vehicle equations](#native-dae) to an external solver. At a trial state, the library returns the imbalance in each
equation. BobSim adjusts the state, its derivatives and the driver inputs
until those imbalances and the study constraints fall within tolerance.

The current Linux implementation uses the state ordering and equation
metadata from the 49-state driving build. A general Co-Simulation FMU
can support [driving](#bobdil-and-driver-inputs) with compatible inputs and
outputs. [BobSim's operating-point studies](/bobsim/section-reference#litedirect-studies)
also require the BobLib extension and matching calibration.

#### Driving comparison {#driving-comparison}

The driving FMU follows four input ramps on a flat road. Each replay uses
the same EV calibration and tire settings as the reference. The comparison
covers launch, braking with steering, steering alone and launch with steering.

Against Full MBD, all 52 signals stayed within their peak limits at both
sample rates. The handwheel check also integrates the absolute torque
difference over the maneuver. Braking exceeded the 0.002 N·m·s limit at
120 Hz. All four cases passed at 240 Hz.

| Driving FMU against Full MBD | 120 Hz | 240 Hz |
| :--- | ---: | ---: |
| Largest normal load difference | 0.00275 N | 0.00231 N |
| Largest handwheel torque difference | 0.00314 N·m | 0.00553 N·m |
| Integrated torque error during braking | 0.002127 N·m·s | 0.000623 N·m·s |

<TechnicalFigure
  src="/results/steering-error.svg"
  :width="700"
  :height="288"
  alt="Cumulative torque error reaches 2.127 millinewton metre seconds at 120 Hz and 0.623 at 240 Hz. The test limit is 2."
  caption="Braking from 8 m/s at 30% brake command and 0.08 rad handwheel angle. The dashed line marks the acceptance limit."
/>

At 120 Hz, 86% of the integrated torque error accumulated after 1.5 s,
when the Full MBD longitudinal speed stayed below 0.00025 m/s in magnitude.
The same braking test against the continuous Lite equations gave
0.002135 N·m·s at 120 Hz and 0.000620 N·m·s at 240 Hz. The discrepancy
persists with the same chassis formulation on both sides.

**Timing.** Three paced runs through the Linux BobDIL plugin completed
3,600 updates at a target of 120 Hz. Fourteen updates ran more than 25 ms
behind schedule, twelve during braking. Maximum lag was 29.94 ms. This test excludes Unity
rendering. The 240 Hz replay measures numerical agreement only.

<a href="/results/driving.json" download>Download the replay and timing results</a>

<details>
<summary>Reproduce the comparisons</summary>

The standard FMUs use the regression tests in BobLib. The commands use Bash.
The driving comparison
uses the output of the build command above, with a 240 Hz replay in a second
output directory. Both replays evaluate the same archive.

```bash
python -m pytest Tests/test_modelica_fmu_export.py -k 'lite_fmu_has_the_standard_interface or lite_fmu_reproduces'
python Tests/build_lite_references.py build/driving.native/model build/continuous
python Tests/check_lite_fmi_accuracy.py build/driving/LiteDirect.fmu build/driving/accuracy --references build/continuous --rate 120
python Tests/check_lite_fmi_mbd.py build/assembled build/driving --low-speed-relaxation
mkdir build/replay240
cp build/driving/{LiteDirect.fmu,build.json} build/replay240/
python Tests/check_lite_fmi_accuracy.py build/replay240/LiteDirect.fmu build/replay240/accuracy --references build/continuous --rate 240
python Tests/check_lite_fmi_mbd.py build/assembled build/replay240 --low-speed-relaxation --direct-build build/driving.native
```

The replay script reports a failed tolerance with a nonzero exit code and
retains the traces for comparison. The [BobDIL plugin test](https://github.com/BobDyn/BobLib/blob/d081f38d3f7ced62e782656e86a065dfb9617dc8/Tests/check_lite_bobdil_fmu.py)
measures scheduling separately.

</details>

### Check FMU compatibility {#fmi-validation}

The [Functional Mock-up Interface](https://fmi-standard.org/) defines how
a host discovers variables and exchanges data with a compiled model.
The vehicle and host also need to agree on the meaning and units of those variables.

| Check | Driving FMU |
| --- | --- |
| Interface | `modelDescription.xml` declares FMI 2.0 and `CoSimulation` with model identifier `LiteDirect`. |
| Platform | The Linux x86-64 build supplies `binaries/linux64/LiteDirect.so` and its runtime dependencies. |
| Driver inputs | `steeringAngleCommand`, `acceleratorPedalCommand`, `brakePedalCommand` |
| Vehicle outputs | Examples include `handwheelTorque`, `Fz_FL` and `chassis.bodyVelocity[1]`. |
| Equation access | BobSim's operating-point solver also needs the BobLib bridge, equation metadata and matching calibration. |

Run this static check with [FMPy](https://github.com/CATIA-Systems/FMPy)
installed in your Python environment. It inspects the archive without
starting a vehicle simulation.

```python
from fmpy.validation import validate_fmu

issues = validate_fmu("LiteDirect.fmu")
if issues:
    raise ValueError("\n".join(issues))
```

A clean result covers the checks performed by the validator. To verify
interoperability, run the FMU in the target host and compare a known input
sequence with the same maneuver in the reference model. Check the sign,
units and timing of the outputs, including handwheel torque and tire loads.

### Native binary and FMU

The following builds use inboard rear brakes.

```bash
python Tools/build_native.py --front stabar --rear stabar --rear-brakes Inboard --output build/native
python Tools/export_fmu.py --front stabar --rear stabar --rear-brakes Inboard --output build/fmu
```

The `--front-brakes`, `--rear-brakes`
and `--differential` options select the [mechanical load paths](#load-paths)
for either formulation.

Build for the host operating system and CPU. Keep the runtime libraries
with the artifact. Use `Tools/verify_fmu.py` to run the FMU and compare it
with a matching native build. See `Tools/architectures.json` and the export
script’s `--help` for the combinations supported by your checkout.

### BobDIL and driver inputs

[BobDIL](/bobdil/#drive-a-boblib-vehicle) supplies handwheel and pedal
commands to a vehicle FMU such as the [Lite driving example](#litedirect-interfaces).
The importer checks FMI 2.0 Co-Simulation, the platform binary and the
required signals. Real-time performance depends on the host and solver.

The `--driver` option builds the controller `ManeuverFMI`. It reads speed,
lateral acceleration and tire loads and **outputs** steering and pedal commands.

### Calibration contract

Manifests separate editable `parameters`, read-only `derived` values and fixed
`structural` choices. Apply independent calibration before initialization and use
fresh instances for new configurations. Derived aliases follow their independent inputs.
Table capacities are structural, with 64 rows per spring or damper table and 16 aero-map
points per axis. Changing capacity requires rebuilding. Preserve the manifest,
wrapper, logs and runtime files. Verify changed/default outputs as well as metadata.

### From components to equations {#native-dae}

In the `BaseVehicleFMI` template, the chassis and driveline are replaceable
Modelica components. Their declarations use the
[VehicleInterfaces](https://github.com/modelica/VehicleInterfaces)
base classes for two-axle vehicles. A replacement chassis can change the
suspension equations while retaining the wheel hub connections.

```txt
connect(driveline.wheelHub_1, chassis.wheelHub_1);
connect(driveline.wheelHub_2, chassis.wheelHub_2);
connect(driveline.wheelHub_3, chassis.wheelHub_3);
connect(driveline.wheelHub_4, chassis.wheelHub_4);
```

OpenModelica resolves the selected components and parameters, expands the
[connections](https://specification.modelica.org/maint/3.6/connectors-and-connections.html)
into equations and combines them with each component’s equations.
For a constrained multibody model, index reduction differentiates constraints
as needed to expose the relationships between derivatives that the solver needs.

The [Equation API](/api/equations) evaluates the residuals of this
differential-algebraic system (DAE) at a trial state. The driving example
has 49 states and 72 algebraic variables, giving 121 residual equations.

The standalone DAE export takes an experiment class and its source file.

```bash
python Tools/export_dae_system.py MyVehicle build/vehicle_dae --source MyVehicle.mo --lto --jobs 2
```

The export includes the index-reduced equations $F(t,x,\dot{x},z,u)=0$,
sparse Jacobian data, a compiled library and a Python runtime.
It requires Linux and a compatible OpenModelica C runtime.

A consistency solve finds derivatives and algebraic variables that satisfy
the equations. BobSim adds study constraints, such as the prescribed speed
and sideslip in a [yaw moment diagram](/bobsim/section-reference#yaw-moment-diagram).

## Model development {#change-and-verify}

Start from an example in `Experiments.Standards.Examples`. Keep each component
with its records and typed signals. Add the corresponding fixture under
`Tests/BobLibTest` and update `package.order`. The package's `BobLib.UsersGuide`
documents the conventions for that revision.

| Command | Checks |
| :-- | :-- |
| `make modelica-lint`, `make test-python` | Conventions and Python harness |
| `make modelica-coverage`, `make modelica-translation` | Fixture coverage and compilation |
| `make modelica-initialization`, `make modelica-physics` | Starting values and physics |
| `make modelica-regression`, `make modelica-components` | Signal histories and component contracts |
| `make modelica-fmu` | FMU export/execution |
| `make ci` | Full local gate |

Before replacing a regression baseline, inspect the failed and skipped cases
and record which signals should change. To test the revision in BobSim, update
the pinned BobLib commit, rebuild the affected binaries and repeat the same study.

If loading fails, check library versions and `package.order`. For initialization,
check assembly, spring installation, contact and calibration-specific starting
values in a smaller fixture. For ineffective overrides, inspect the manifest's
independent/derived/structural classification and compare default/changed/default runs.
