---
layout: doc
title: Vehicle dynamics reference
section: Engineering reference
description: Interpret suspension measurements, steering response, tire forces and lap metrics with equations and worked examples.
outline: 2
---

<span id="vehicle-dynamics" class="metric-anchor" aria-hidden="true"></span>

<span id="engineering-reference" class="metric-anchor" aria-hidden="true"></span>

# Vehicle dynamics {#vdyn-reference}

[Suspension geometry](#suspension-kinematics) and [load transfer](#load-transfer)
determine the conditions at each tire. The resulting [forces and moments](#tires)
shape the vehicle’s [steering response](#understeer-gradient) and
[acceleration limits](#envelope-and-lap-metrics).

## Reading a metric

A [BobSim run archive](/bobsim/section-reference#results-and-archive) links a
reported value to its input signals, operating conditions and calculation.

| Context | Information |
| :-- | :-- |
| Source | Vehicle, model, experiment and numerical method |
| Input | Actual steering, speed, force or prescribed motion |
| Operating region | Accepted acceleration, load, speed and tire-state range |
| Extraction | Peak, gradient, fit, settled value or sampled boundary |
| Convention | Units, signs, axes and normalization |
| Validity | Convergence, settling, contact and tire-domain checks |
| Coverage | Missing cases, extrapolation and resolution |

A run can finish before the vehicle settles. For example, if the steering
input reaches its target while yaw rate is still rising, the final sample
describes a transient. A steady-state fit needs points that meet the
settling criteria.

<span id="models-and-reductions" class="metric-anchor" aria-hidden="true"></span>

## Model equations

In a differential-algebraic model, motion, forces and constraint reactions
are solved together. Algebraic variables retain the relationships that an
explicit ordinary differential equation would have to resolve.

$$
F(\dot{x}, x, z, u, p, t) = 0
$$

$$
y = g(x, z, u, p, t)
$$

Here $x$ contains dynamic states, $z$ algebraic variables, $u$ driver/actuator
inputs, $p$ design parameters and $y$ measured outputs. Constraint reactions,
contact conditions and tire/actuator relations participate in the coupled solve.
For a mechanical system the constraint reactions enter the equations of motion through the constraint Jacobian.

$$
M(q, p)\ddot{q} + \Phi_q(q, p, t)^T \lambda =
Q(q, \dot{q}, u, p, t)
$$

$$
\Phi(q, p, t) = 0
$$

Here $q$ are generalized coordinates, $M$ is the mass matrix, $\Phi$ the
kinematic constraints, $\Phi_q$ their Jacobian, $\lambda$ the reaction
multipliers and $Q$ the generalized forcing from the represented tire, aero,
spring, damper, actuator and contact forces, together with the remaining
velocity-dependent terms under the chosen formulation.

An independent set of coordinates can resolve the constraints. A reduced
model may also retain selected motions or simplify the force laws. When
the state derivatives can be isolated, the model has an explicit nonlinear
state-space form.

$$
\dot{x}_r = f_r(x_r, u, p, t)
$$

$$
y = g_r(x_r, u, p, t)
$$

Linearization about a trim point gives the local response to small perturbations.

$$
\delta \dot{x}_r = A\delta x_r + B\delta u
$$

$$
\delta y = C\delta x_r + D\delta u
$$

Bicycle models, handling gradients and frequency responses depend on the
assumptions and operating region of the reduction. Their correspondence with
physical tests is established through [correlation](#correlation).

<span id="geometry-is-not-the-goal" class="metric-anchor" aria-hidden="true"></span>

## Geometry and response

Suspension geometry sets motion ratios and force paths. Changes in tire
orientation, contact load and compliance affect steady-state balance,
transient yaw response and lateral acceleration buildup. Their sensitivity
to speed, ride height and load determines how consistently the car responds
across its operating range.

## Suspension kinematics

A kinematics sweep prescribes suspension pose and measures the resulting wheel
and linkage motion. BobSim's Modelica KnC rigs evaluate the front and rear axles
separately, retaining individual corner curves through independent heave, roll
and steer motions. Relating those curves to a free vehicle at a given acceleration
also involves the force equilibrium and tire states that determine its pose.

| Prescribed input | Measurement |
| :-- | :-- |
| Heave, roll or steer pose | Alignment, geometric roll center and motion ratios |
| Contact force at that pose | Incremental jacking, support moment and anti-geometry |

<TechnicalFigure
  src="/images/figures/prescribed-motions.svg"
  :width="960"
  :height="650"
  alt="Positive-down heave compresses a double-wishbone suspension, with the reference chassis position shown faintly and roll illustrated below"
  caption="Positive heave is downward in this illustration, lowering the chassis and compressing the suspension relative to the faint reference pose. BobSim’s Travel control uses the opposite convention. Positive heave there raises the chassis."
/>

### Sweep interpretation {#reading-a-sweep}

Sweep curves describe the operating travel range through common suspension
displacement in heave, opposing left/right displacement in roll, and changes
induced by steering. Pinion angle passes through the steering linkage to produce
road wheel angle, with individual-corner curves preserving the resulting asymmetry.
The signs and reference frames of those quantities establish how curves from
different tools correspond.

BobSim's Four Post jacking and anti-geometry report uses positive-down heave.
The native KnC actuator and geometry plots use positive heave along the local
upward z axis, so the report coordinate is the negative of the actuator coordinate.
At zero roll, this corresponds to downward chassis motion and suspension
compression, as shown in the figure.

### Camber and toe

<div id="camber" class="metric-anchor" aria-hidden="true"></div>

**Camber (degrees)** is the wheel's lateral inclination relative to the chosen
vertical reference, with negative camber conventionally placing the top of the
wheel inward. Its variation through heave and roll follows from the linkage
geometry, including wishbone lengths, pickup heights and static alignment, which
together determine the loaded tire's operating camber. The useful range depends on
force-versus-camber behavior at representative loads and on road-relative camber
through combined roll and steer. Excessive inclination can reduce braking or
traction performance and alter wear or inside-tire behavior.

<div id="toe" class="metric-anchor" aria-hidden="true"></div>

**Toe (degrees)** describes wheel heading relative to the vehicle's longitudinal
direction, with toe-in conventionally placing the fronts of an axle's wheels
closer together. Toe change through vertical travel produces bump steer, and its
variation through roll contributes to roll steer. Rack and toe-link pickup
positions shape these curves, while static toe also influences response, tire
scrub and wear. The handling effect of a
corner's toe change depends on the axle, tire load and signed wheel-heading convention.

A prediction at a particular lateral acceleration combines these prescribed-motion
curves with a solution for vehicle roll pose and individual tire forces, as in a
steady-state cornering analysis. The force-path measurements
below describe how the suspension transmits an applied load at a specified pose.

## Roll centers

A geometric roll center is a projected linkage construction. Front-view instant
centers describe local linkage motion, and a virtual link from the contact patch
toward an instant center approximates the force path in that projection. Spatial
rigid-body motion can be represented by a screw axis combining rotation about
and translation along an axis. The spatial description retains the motion and
reaction paths outside the planar projection.

The planar approximation helps estimate roll motion, spring/damper deflection
and geometric load transfer. Support-reaction measurements under applied tire
forces quantify net jacking, moment transmission and contact-load changes at
the corresponding poses.

<TechnicalFigure
  src="/images/figures/roll-center-construction.svg"
  :width="960"
  :height="560"
  alt="Projected links intersect at instant centers, with contact-patch lines meeting at the roll center"
  caption="Arm axes extend through the chassis and upright joints to the instant centers. The contact-patch lines then locate the geometric roll center for this symmetric double-wishbone example."
/>

### Geometric height and migration

Geometric RC height and lateral position follow from the linkage geometry at
each pose, independently of tire-force allocation. Near-parallel construction
lines can produce very large or undefined coordinates. These singularities belong
to the projected geometric construction.

<div id="geometric-rc-height" class="metric-anchor" aria-hidden="true"></div>

**Geometric RC height (mm)** is the vertical coordinate of the projected
roll-center construction relative to the contact plane. Its variation describes
changes in the front-view load-path approximation as the car moves. A negative
value places that construction below the contact plane. Camber, jacking and
support reactions provide the associated alignment and force-response information.

<div id="geometric-rc-lateral-position" class="metric-anchor" aria-hidden="true"></div>

**Geometric RC lateral position (mm)** is the sideways coordinate of the same
construction relative to the vehicle centerline. Its migration describes
left/right asymmetry and geometric sensitivity through roll. Large excursions
near a construction singularity indicate sensitivity of that construction.
The corresponding physical response is described by the support reactions.

### Equivalent height from forces

<div id="force-based-equivalent-rc-height" class="metric-anchor" aria-hidden="true"></div>

**Force-based equivalent RC height** represents the measured total support
moment as a lateral force acting on the vehicle centerline. With world +X as
the roll axis, +Z upward, and the moment taken about the world origin,
BobSim evaluates

$$
h_{\mathrm{eq}}=-\frac{\Delta M_{x,\mathrm{supports}}}{\Delta F_y}
-z_{\mathrm{contact}}.
$$

The support moment includes the separate front steering support where present.
$z_{\mathrm{contact}}$ is the mean unloaded contact-plane elevation at that pose.
The conversion uses total support moment, applied force and contact-plane elevation.
Its value depends on pose, force split and fixture conditions.

Variation in **force-based equivalent RC height** describes how the effective
support-moment arm changes with pose and lateral-force allocation. It can expose
differences between the projected construction and the modeled force paths.
A flat curve indicates a nearly constant effective moment arm over the sampled
conditions. Roll angle and roll stiffness additionally depend on the suspension's
force-displacement relationships and vehicle equilibrium.

## Jacking and anti-geometry

A tire force reaches the sprung body through reactions and moments whose paths
can be examined using front-view or side-view instant-center constructions.
The connecting lines describe the corner's projected motion and force transmission,
while a spatial screw axis or support wrench follows from the full three-dimensional
kinematics and constraints. Within this response, jacking describes the net
vertical reaction, and anti-dive, anti-squat and anti-roll express contributions
to attitude resistance relative to a reference moment scale.

### Measuring jacking and moment

<TechnicalFigure
  src="/images/dynamics-jacking-moment.svg"
  :width="840"
  :height="340"
  alt="Equal vertical reactions create net jacking, while opposing reactions create a roll moment"
  caption="Idealized reaction increments viewed along the roll axis. Equal upward reactions add to the net vertical force, while an opposing pair creates a roll moment about the midpoint."
/>

BobSim isolates the response to a test load by applying a contact-patch force at
a prescribed pose and subtracting the unloaded support reactions at that same
pose. The measurement depends on valid contact and sufficient excitation to
resolve the reaction increment.

<div id="jacking-per-applied-force" class="metric-anchor" aria-hidden="true"></div>

**Jacking / applied force (N/N)** is the incremental net vertical reaction onto
the frame divided by the applied tire force, with its sign indicating the
direction of the load-path contribution. Changes through travel describe the
sensitivity to suspension pose, while the resulting body displacement also
depends on springs, dampers, constraints and the other axle.

<div id="moment-per-applied-force" class="metric-anchor" aria-hidden="true"></div>

**Moment / applied force (m)** is incremental roll-axis support torque per unit
lateral force, expressed as a signed moment arm about a specified axis and
origin. It captures the roll moment produced by the left and right reactions,
including cases where their net vertical force cancels. Roll stiffness relates
this moment to angular displacement, while the
[force-based equivalent RC height](#force-based-equivalent-rc-height) expresses
total support moment relative to the contact plane.

### Lateral force distribution {#choosing-the-lateral-force-split}

The applied force distribution is part of the test. **Left (+) lateral-force
share** assigns a fraction $s$ of an axle's lateral force to its left tire.

$$
F_{y,L}=sF_{y,\mathrm{axle}},\qquad F_{y,R}=(1-s)F_{y,\mathrm{axle}}.
$$

The front and rear left-share settings can vary independently, allowing the
sweeps to represent different corner-force distributions at the same suspension
pose. Each curve then shows how the reactions change through travel for that
imposed loading. In a free vehicle, vertical load transfer influences the tire
states from which the lateral forces develop, and vehicle equilibrium determines
how those forces are distributed between the axles.

### Braking and acceleration

| Applied load | Relevant metric | Suspension response |
| --- | --- | --- |
| Front braking | Anti-dive | Front suspension geometry resists compression under braking. |
| Rear braking | Anti-lift | Rear suspension geometry resists extension under braking. |
| Rear traction | Anti-squat | Rear suspension geometry resists compression under acceleration. |

To compare a reaction with attitude resistance, a reference moment is needed.
For longitudinal loading, the reference vertical-force scale is

$$
F_{\mathrm{ref}}=F_x\frac{h_{\mathrm{CG}}}{L},
$$

Here $L$ is wheelbase and $h_{\mathrm{CG}}$ is CG height above the contact plane.
The axle-normalized anti percentage is the signed jacking-to-longitudinal-force
ratio multiplied by $100L/h_{\mathrm{CG}}$. Signs describe whether the load-path
contribution resists or assists the reference pitch tendency. At 100%, the
normalized contribution matches that reference scale. Whole-vehicle pitch and
load transfer also depend on force allocation, the remaining load paths and
suspension equilibrium.

<div id="front-anti-dive" class="metric-anchor" aria-hidden="true"></div>

**Front anti-dive (%)** measures the front braking load-path contribution
opposing nose-down pitch. BobSim's Four Post report weights the axle-normalized
result by front brake-force share, the front axle's fraction of total longitudinal
braking force. Wheel radii and brake gains determine its relationship to torque
or hydraulic-pressure split. A bias change can therefore change the reported
contribution at fixed geometry. Braking ride height, travel usage and contact-load
variation also depend on the full suspension response.

<div id="rear-anti-lift" class="metric-anchor" aria-hidden="true"></div>

**Rear anti-lift (%)** describes the rear braking contribution opposing rear rise,
with its vehicle-level contribution depending on rear braking-force share.
Together with front anti-dive, it describes the two axle contributions to braking
attitude for the modeled brake mounting and torque-reaction paths.

<div id="rear-anti-squat" class="metric-anchor" aria-hidden="true"></div>

**Rear anti-squat (%)** describes the rear traction load-path contribution opposing
rear compression. BobSim's RWD case assigns all propulsive force to the rear axle.
An AWD case requires its corresponding drive-force allocation. Braking and traction
produce distinct rear load cases through their respective reaction paths. Available
traction also depends on tire loading, compliance, damping and driveline behavior.

### Roll resistance

For roll, the relevant reference is the moment $F_yh_{\mathrm{CG}}$. A purely
vertical couple could provide it with opposing forces of magnitude
$F_yh_{\mathrm{CG}}/T$, separated by track width $T$.

$$
F_{\mathrm{ref,lateral}}=F_y\frac{h_{\mathrm{CG}}}{T}.
$$

Each force in the opposing vertical pair has this magnitude, producing a couple
that balances the reference roll moment with zero net vertical force. The full
support moment extends this description to general spatial load paths.

<div id="geometric-anti-roll" class="metric-anchor" aria-hidden="true"></div>

**Geometric anti-roll (%)** is $100h_{\mathrm{RC}}/h_{\mathrm{CG}}$. It normalizes
the projected RC height by the reference CG height, so migration and sign changes
follow from the geometry. A below-ground RC gives a negative value for positive
CG height. The calculation is independent of lateral tire-force allocation.

<div id="force-based-anti-roll" class="metric-anchor" aria-hidden="true"></div>

**Force-based anti-roll (%)** expresses the support-reaction contribution relative
to the axle's reference roll moment as $100h_{\mathrm{eq}}/h_{\mathrm{CG}}$.
The equivalent height and CG height are measured from the same contact plane at
the prescribed pose, so variation through roll and left/right force share describes
changes in the tested load path. Those reactions contribute to whole-vehicle roll
response together with the front/rear lateral-force distribution, springs and
chassis coupling.

## Load transfer

Whole-vehicle force and moment balance govern load transfer.

$$
\sum F = m a_G
$$

$$
\sum M_G = I_G \alpha + \omega \times I_G \omega
$$

Whole-vehicle force and moment balance constrains the total external loads.
Springs, bars, dampers, geometry and chassis stiffness influence their distribution
and the timing of the response.

<TechnicalFigure
  src="/images/figures/axle-load-transfer.svg"
  :width="960"
  :height="570"
  alt="An axle with equal and opposite changes in inside and outside vertical tire loads"
  caption="Vertical tire reactions for a fixed total axle load. The outside tire gains ΔFz while the inside loses the same amount, giving a change of 2ΔFz in their load difference. Arrow lengths illustrate the direction and relative change."
/>

**Example.** An axle starts with 600 N on each tire. In a turn the outside
tire carries 750 N and the inside tire carries 450 N. The axle still carries
1,200 N. The transferred load is 150 N, while the difference between the
two tire loads is 300 N.

The load paths can be separated into geometric, elastic and unsprung
contributions in a reduced steady-state model. Control-arm reactions carry the
geometric contribution, springs and anti-roll bars develop the elastic roll
moment, and the unsprung components contribute through their own inertia and CG
height. The resulting axle load transfer depends on their combined moments and
the track width, with chassis coupling connecting the front and rear responses.
A [steady-state derivation](https://racingcardynamics.com/weight-transfer/) develops
this decomposition and its relationship to setup.

<TechnicalFigure
  src="/images/figures/load-transfer-paths.svg"
  :width="960"
  :height="1030"
  alt="The same suspension with geometric link forces, elastic spring reactions and unsprung inertia highlighted in separate views"
  caption="Load-transfer contributions shown on a representative double-wishbone axle. The arrows show reaction increments and load paths. The complete response also includes the modeled transient and compliance effects."
/>

### Front / rear distribution

Lateral load transfer distribution (LLTD) is the front axle’s share of
total lateral load transfer. Multiplying the fraction by 100 gives the
percentage.

$$
LLTD = \frac{\Delta F_{z,\text{front}}}
{\Delta F_{z,\text{front}} + \Delta F_{z,\text{rear}}}
$$

<div id="lateral-load-transfer-distribution" class="metric-anchor" aria-hidden="true"></div>

**Lateral load-transfer distribution, LLTD (%)** expresses the front axle's share
of the vertical load transferred from the inside to the outside tires during
cornering. In the ratio above, the front and rear terms describe the transferred
load at each axle, linking the reported percentage to the changes in individual
tire loads.

The handling effect develops through the tire's load sensitivity. With otherwise
comparable tires, a greater vertical-load imbalance generally reduces an axle's
combined lateral capacity, while camber, aero and operating state also influence
the forces it can develop. The resulting front/rear lateral-force distribution
follows from those tire forces and vehicle equilibrium.

Relating a prescribed-pose Four Post sweep to LLTD at a specified lateral
acceleration requires a vehicle-equilibrium solution. As total transfer approaches
zero, small force changes can produce large percentage changes, and the ratio
becomes undefined at zero transfer.

BobSim derives a cornering-equilibrium curve from Four Post rig reactions by
closing roll moment balance with force-linear response at nominal ride height
and neutral track widths. Heave/jacking equilibrium, tire saturation, aero and
full-vehicle DAE trim lie outside this reduction. The
[Four Post procedure](/bobsim/section-reference#kinematics-and-four-post) sets
the fixture inputs used by the calculation.

Mass, CG height, track width and lateral acceleration largely set total lateral
load transfer. Springs and bars primarily change its front/rear distribution
within the whole-vehicle moment balance.

### Chassis compliance

<span id="torsional-rigidity" class="metric-anchor" aria-hidden="true"></span>

A rigid-frame model couples front and rear suspension motion through a common
body, while finite chassis torsional stiffness allows the axles to roll relative
to one another. The associated deformation stores energy and changes suspension
deflections, load-transfer distribution and transient response.

<TechnicalFigure
  src="/images/figures/roll-compliance.svg"
  :width="960"
  :height="575"
  alt="Front and rear roll coordinates connected by chassis torsion and supported by suspension roll stiffnesses"
  caption="The same double-wishbone axles and direct-acting coilovers are connected by the spaceframe. Relative axle roll produces a torsional reaction, represented here by the linear stiffness Kc."
/>

The three-spring analogy represents front suspension roll stiffness, chassis
torsional stiffness and rear suspension roll stiffness. A series sketch visualizes
twist between the axles. The equivalent stiffness network depends on applied
loads and supports. As chassis stiffness decreases, rigid-frame stiffness
distribution becomes a poorer predictor of LLTD. Geometry and other modeled
compliances also affect the coupled response.

Sensitivity to chassis stiffness appears in LLTD error relative to the rigid-frame
result, remaining bar-adjustment authority, roll gradient, contact loads, frequency
response and yaw/lateral-acceleration timing. A chosen 1% LLTD tolerance is a
study-specific criterion whose meaning depends on relative percent versus percentage
points. Numerical uncertainty and available adjustment range determine its
usefulness for the design decision.

Intentional compliance can filter disturbances, shape steering feel and protect
components. In an FSAE car, designed compliance and uncontrolled bearing, mount,
joint and structural deflection have different roles. These effects contribute to the
prediction only when represented.

## Damping

Dampers oppose motion and therefore affect load-transfer buildup, overshoot and
settling during steering, braking and combined maneuvers. A linear damper develops force proportional to its shaft velocity.

$$
F_d=c v_d
$$

Here $c$ is damping coefficient and $v_d$ damper velocity. The applied force
acts opposite to the relative motion under the chosen sign convention. Real force/velocity curves can
have different compression and rebound behavior and nonlinear slopes.

<TechnicalFigure
  src="/images/figures/damper-law.svg"
  :width="960"
  :height="540"
  alt="Two normalized linear damper force–velocity laws"
  caption="Analytical examples of F = cv for two damping coefficients, normalized by reference velocity v₀ and coefficient c₀. Applied damper force opposes relative motion under the chosen sign convention."
/>

The suspension motion ratio transforms damper force and velocity at the wheel.
Front/rear damping changes transient load distribution and can alter yaw response
before the steady roll state is reached. Corner-load, body-motion and achieved-input
histories describe this behavior. Excessive forces over rapid wheel motion can
increase contact-load variation, with grip consequences determined by tire load
sensitivity.

## Tires

<span id="force-as-a-map" class="metric-anchor" aria-hidden="true"></span>

Tire forces and moments depend on operating state. An effective friction
coefficient can be expressed as a function of the conditions at the contact patch.

$$
\mu = \mu(F_z, \alpha, \kappa, \gamma, T, p, \text{history}, \text{wear})
$$

where $F_z$ is normal load, $\alpha$ is slip angle, $\kappa$ is slip ratio,
$\gamma$ is camber, $T$ is temperature, and $p$ is pressure.

### Slip and force buildup

Slip angle and slip ratio describe the motion that drives tire deformation
and force buildup. For tire-frame velocities $V_x$ and $V_y$, a common
approximation for slip angle is the angle between the wheel plane and
the direction of travel.

$$
\alpha \approx \tan^{-1}\left(\frac{-V_y}{|V_x|}\right)
$$

Longitudinal slip ratio relates the difference between wheel circumferential
speed and forward speed to a reference speed.

$$
\kappa \approx \frac{R \omega - V_x}{\max(|V_x|, \epsilon)}
$$

Here $R$ is rolling radius, $\omega$ wheel speed and $\epsilon$ a low-speed
regularization. Reverse and standstill behavior require the tire model's complete
low-speed formulation and sign convention. At small slip angles, lateral
force is approximately proportional to slip angle.

$$
F_y \approx C_\alpha \alpha
$$

Cornering stiffness $C_\alpha$ is the local slope of the lateral force
curve, analogous to a spring rate. The slope decreases as the tire
approaches peak force.

The roughly linear small-slip region, nonlinear approach to the peak, and
saturated or falling-force region depend on the measured tire and conditions.
Adhesion, tread and carcass deformation, hysteresis, pressure, temperature,
surface and wear all influence the response.

### Combined slip

Longitudinal and lateral tire capacity share the same deforming contact patch.
Combined slip angle and slip ratio change the deformation pattern, available
force and generated moments together. The tire therefore produces a coupled
force-and-moment response.

<TechnicalFigure
  src="/images/figures/tire-force-relations.svg"
  :width="960"
  :height="590"
  alt="An illustrative saturating lateral-force curve and a friction-circle approximation"
  caption="Illustrative laws at fixed conditions. The left curve uses Fy/F₀ = tanh(α/α₀), while the right assumes a symmetric friction circle."
/>

## Steering geometry

Steering feel and wheel orientation depend on where the steering axis sits
relative to the contact patch. Caster and KPI describe its inclination.
Mechanical trail and scrub describe its ground-plane offsets. These dimensions
are coupled through wheel and upright geometry. A packaging change can alter
several together, changing both tire orientation and steering loads.

<TechnicalFigure
  src="/images/dynamics-steering-geometry.svg"
  :width="960"
  :height="510"
  alt="Side-view caster and mechanical trail, with front-view kingpin inclination and scrub radius"
  caption="Wheel and upright projections locate the steering axis through the ball joints. Caster and KPI describe its inclination, while trail and scrub radius measure its ground intersection relative to the contact center."
/>

### Steering-axis inclination

<div id="caster" class="metric-anchor" aria-hidden="true"></div>

**Caster (degrees)** is the steering axis's fore-aft inclination in side view.
Positive caster conventionally places its upper point rearward. Caster changes
camber through steering and contributes to body lift, steering effort and packaging
constraints. Its static value and travel variation both affect the steering geometry.
Self-centering arises from mechanical trail, tire forces, pneumatic trail and the
full steering-axis geometry acting together.

<div id="kingpin-inclination" class="metric-anchor" aria-hidden="true"></div>

**Kingpin inclination, KPI (degrees)** is the steering axis's lateral inclination
in front view, commonly inward at the top. It affects steering-induced camber and
vertical motion. Wheel offset, upright geometry and KPI together determine scrub
radius and influence upright, joint, brake and wheel packaging. Changes to KPI,
caster, trail and scrub alter the same coupled steering geometry.

### Contact-patch offsets

<div id="mechanical-trail" class="metric-anchor" aria-hidden="true"></div>

**Mechanical trail (mm)** is the fore-aft contact-plane separation between the
steering-axis intersection and the contact-patch reference point. Positive trail
conventionally puts the intersection ahead of the contact patch. Lateral force
acting through that offset contributes steering moment, with travel and steer
changing the geometry. Greater mechanical trail can increase steering effort
and return moment, changing the relative contribution of pneumatic aligning
behavior. Pneumatic trail follows from distributed tire contact stresses.

<div id="scrub-radius" class="metric-anchor" aria-hidden="true"></div>

**Scrub radius (mm)** is the lateral contact-plane separation between the
steering-axis intersection and the contact-patch reference point. The signed
convention determines the correspondence between left and right corners.
Longitudinal force acting through this offset contributes steering moment,
including braking feedback and response to unequal left/right forces. Wheel
offset and upright changes can alter the radius. Other reaction paths and
compliance also contribute to kickback and torque steer.

These dimensions describe rigid geometry. Distributed tire stresses add moment
channels, and steering compliance determines how those loads reach the driver.
Lateral force, tire moments and steering geometry together describe the relevant
upright and steering loads.

## Pneumatic trail and scrub

Pneumatic trail and pneumatic scrub are equivalent moment arms produced by tire
deformation. They describe shifts in the effective point of force application
relative to the tire origin.

Pneumatic trail $t_p$ gives the fore-aft offset of the lateral force
resultant. Its contribution to aligning moment combines with the
residual moment $M_{z,res}$.

$$
M_z \approx -F_y t_p + M_{z,res}
$$

Here $t_p$ is pneumatic trail and $M_{z,res}$ is the residual aligning moment
remaining after the equivalent offset contribution. The sign convention depends on the
tire coordinate system. Mechanical trail, pneumatic trail, scrub, caster, KPI,
and compliance all decide how that tire moment becomes steering torque and
upright load.

<TechnicalFigure
  src="/images/figures/tire-force-offsets.svg"
  :width="960"
  :height="530"
  alt="Longitudinal and lateral tire forces acting at offsets from a common tire origin"
  caption="Schematic equivalent force location in plan view. Fore-aft and lateral offsets contribute to yaw moment together with any residual moment about the tire origin."
/>

Pneumatic scrub is the same idea in the lateral direction: the effective force
application point can move sideways as the contact patch deforms. Under
braking, drive, and combined slip, that offset changes how longitudinal and
lateral forces feed moments back into the wheel, upright, steering system, and
suspension.

Many empirical tire models output forces and moments about a common tire origin.
Pneumatic trail and scrub may appear as internal fitted quantities or equivalent
moment behavior. The final force-and-moment system already contains any offset
contribution included in those moment channels.

Agreement in both tire forces and moments supports predictions of lateral
acceleration, steering torque and compliance loading across the operating range.
Near saturation, pneumatic trail can collapse while lateral force remains high,
changing steering feel and suspension loading as the tire approaches its limit.

## Relaxation, pressure, temperature, and wear

Relaxation length is a distance-domain time constant. It is commonly described
as the distance a tire must roll to build 63.2% of its steady-state force after
a slip input. In this first-order approximation, at nonzero rolling speed $V$,
that distance divided by speed gives the time constant.

$$
\tau \approx \frac{\sigma}{V}
$$

The force approaches its steady value with distance traveled.

$$
\frac{dF_y}{ds} =
\frac{F_{y,ss}(\alpha) - F_y}{\sigma}
$$

where $s$ is distance traveled and $\sigma$ is relaxation length.

Relaxation length can also be interpreted through stiffness. In simplified
terms, it relates the force buildup capability of the tire to the shear
stiffness of the tire structure.

$$
\sigma \sim \frac{C_\alpha}{k_y}
$$

<TechnicalFigure
  src="/images/figures/tire-relaxation.svg"
  :width="960"
  :height="540"
  alt="Force buildup reaching 63.2 percent after one relaxation length"
  caption="Analytical first-order response to a step in slip, with constant steady force and relaxation length. After distance σ, the force reaches 1 − exp(−1), or about 63.2%, of its steady value."
/>

Pressure changes carcass stiffness, deformation and force-buildup behavior. The
size and direction of these effects depend on the selected tire and operating
state. Temperature can alter peak force, stiffness, relaxation and wear at the
same time. Condition-dependent data or an explicit state model describes that variation.

For FSAE work, the [Tire Test Consortium](https://www.millikenresearch.com/fsaettc.html)
provides force and moment data. [Stackpole Engineering](https://stackpoleengineering.com/FSAE)
provides tire-modeling support for eligible teams. Test conditions and fit domains
include pressure, temperature and tire age.

Wear can improve or reduce capability depending on tire, compound, surface and
operating window. Tests at several life points describe that evolution. Drive-day
power histories and cumulative work or energy provide usage
measures for comparison with controlled tire tests. Power is a rate, so a lifetime
total requires time integration. Contact-patch dissipation and tire wear require
their own definitions and correlation. Heat cycles, distance, conditions and
measured response provide additional context for a usage relationship.

## Empirical tire models

Magic Formula and Pacejka-style fits reproduce measured force and moment behavior
within a domain described by normal load, camber, slip angle and ratio, pressure,
temperature, surface and tire condition. Operating-point records combine numerical
convergence with slip-validity and load-extrapolation information, allowing the
solution to be related to the data supporting the fit.

The validated range follows from those data and their fit, with results beyond
the measured domain representing extrapolation. Thermal and wear effects extend
that description when corresponding data and model structure are available.

## Aero

At constant density and force coefficient, dynamic pressure and aerodynamic force scale with speed squared.

$$
q = \frac{1}{2} \rho V^2
$$

$$
F_{\text{aero}} = q S C(\text{platform})
$$

For a race car, "platform" can include corner ride heights, pitch, roll, yaw,
body slip, road wheel angle, wheel wake, ground proximity, and upstream boundary
conditions. Geometry, mounting, surface quality and boundary-condition mismatch
can all change the applicable forces and moments.

A common practical approach is to compute steady-state CFD force outputs across
a range of attitudes, then interpolate the resulting aerodynamic map.

$$
F_{\text{aero}} =
F(V, h_{\text{FL}}, h_{\text{FR}}, h_{\text{RL}}, h_{\text{RR}},
\beta, \delta, ...)
$$

Map axes, coverage, force application points and interpolation/extrapolation
rules define the available predictions. Their validity depends on input fidelity
and correlation with the modeled conditions.

Aero balance can migrate with ride height and pitch. Speed and platform changes
can alter front/rear downforce, drag, pitch moment and roll/yaw moments, changing
tire loads and dynamic response.

Platform changes can produce delayed aerodynamic response. Force-generation
time constants or transient CFD-derived dynamics describe those delays. A static
map represents the force at each sampled platform condition.

<TechnicalFigure
  src="/images/figures/aero-platform.svg"
  :width="960"
  :height="520"
  alt="Side view of front and rear ride heights with downforce, drag and speed"
  caption="The shared spaceframe vehicle carries aerodynamic loads at the illustrated wings and ride-height datums on the floor. Translucent near-side wheels expose the direct-acting coilovers. A full force map can also depend on individual corner heights, speed and other state variables."
/>

## Suspension

The suspension serves the tire by keeping it in useful operating states through
motion and loading. Its geometry, rates and compliance change force generation,
moment generation and response timing.

The [kinematics](#suspension-kinematics) determine how wheel alignment changes
through motion. [Steering geometry](#steering-geometry) determines how contact
forces act about the steering axis, while [jacking and anti-geometry](#jacking-and-anti-geometry)
describe load transmission to the body. Springs, dampers, and bars act through
those linkages, so their component rates are only part of the design.

### Spring and damper motion ratio

**Spring motion ratio (wheel travel / spring travel)** describes the wheel
movement associated with a unit of spring movement. BobSim's Four Post report
uses this convention. For a locally constant ratio $m$, the spring contribution
to wheel rate is approximately $k_w=k_s/m^2$. A linear damper coefficient follows
the same transformation when it shares that motion ratio. A larger $m$ gives
less spring travel and a lower wheel rate for the same spring. The curve relates
spring selection, damper stroke, rocker geometry and progression. With variable
ratio, preload and the ratio derivative also contribute to incremental wheel
stiffness. Component stroke and bump-stop clearance depend on the actual mechanism
and travel limits.

<TechnicalFigure
  src="/images/figures/motion-ratio.svg"
  :width="960"
  :height="565"
  alt="Wheel and spring displacements at different lever arms about a pivot"
  caption="Wheel travel is related to spring compression through the lower-arm rotation and coilover angle. This example uses a direct-acting coilover, with the local motion ratio defined at the illustrated pose."
/>

**Example.** If 12 mm of wheel travel compresses the spring by 8 mm,
the local motion ratio is 1.5. A 90 N/mm spring contributes
$90 / 1.5^2 = 40$ N/mm at the wheel. If your measurements record spring
travel per unit wheel travel, invert that ratio before using the formula.

### Anti-roll-bar motion ratio

**Anti-roll-bar motion ratio (roll angle / bar twist angle)** describes the
conversion between body roll and bar deformation. BobSim evaluates the reciprocal
magnitude of the fitted local bar-twist slope versus roll. Both angles are in
radians, making the ratio dimensionless. A larger ratio gives less bar twist per
unit body roll. Its variation describes how lever arms and rocker geometry alter
roll coupling through travel. Differential left/right movement and common heave
both affect the linkage. Bar stiffness and linkage compliance complete the
relationship between body roll and axle roll stiffness.

### Suspension measurements {#checking-the-physical-suspension}

Kinematics and compliance measurements relate calculated wheel motion and
reaction forces to the physical suspension. Bearings, joints, tires and structural
interfaces can have different unloaded, seated and snubbed rates. The tested
travel/load range and represented compliances define the scope of that comparison.

<span id="vehicle-response" class="metric-anchor" aria-hidden="true"></span>

## Transient response

Driver confidence depends on the timing and consistency of yaw rate, lateral
acceleration, roll, steering torque, sideslip and tire capacity. Progressive yaw
response during lateral-acceleration buildup is one vehicle-response objective.
Delayed yaw followed by abrupt lateral response can reduce predictability.
Measured phase relationships and contact-load histories describe the response
for the particular vehicle and maneuver.

Yaw rate, lateral acceleration, roll and sideslip histories describe response to
steering at the achieved vehicle speed. Step-response metrics include rise time,
peak time, settled gain, overshoot and settling time. Amplitude, rise time,
extraction window and settling criterion define the reported result. Percentage
overshoot requires a meaningful reference value. Initial-condition settling can
also contribute to the early response, as described in the
[initialization method](/bobsim/section-reference#initialization-and-balance).

<TechnicalFigure
  src="/images/figures/step-response.svg"
  :width="960"
  :height="540"
  alt="Normalized step response with peak, overshoot and an example settling band"
  caption="Analytical second-order response with damping ratio 0.35. Time is normalized by natural frequency, and the ±2% band illustrates one possible settling criterion."
/>

Yaw rate gain relates the yaw rate response to handwheel angle at each frequency.

$$
G_r(j\omega) =
\frac{R(j\omega)}{\Delta_{\text{HWA}}(j\omega)}
$$

Lateral acceleration gain uses the same steering input.

$$
G_{a_y}(j\omega) =
\frac{A_y(j\omega)}{\Delta_{\text{HWA}}(j\omega)}
$$

Magnitude describes response amplitude relative to steering amplitude. Phase
describes the angular displacement between the response and input at that frequency.

Sine-response metrics include gain, phase, equivalent lag and fit error.
A single sine run describes one amplitude and frequency. Bandwidth or a response
peak needs coverage across frequency, with consistent phase conventions and
inspection of fit quality and nonlinear distortion.

Ramp, step and sine procedures isolate aspects of response under specified inputs.
Closed-loop driver results also depend on control gains, actuator limits and
tracking error. Those conditions form part of the experiment definition.

## Understeer gradient

The understeer gradient measures how much additional steering a car needs
as lateral acceleration increases. Subtract the steering angle required by
the path geometry, then fit the slope of the remaining angle over a locally
linear interval.

$$
K =
\left.
\frac{\partial \delta_{\text{excess}}}
{\partial a_y}
\right|_{\text{linear}}
$$

where $\delta_{\text{excess}}$ is the steering input above the simple geometric
curvature requirement.

In the example below, excess steering increases by 0.6° between 0.1 g and
0.4 g. Dividing by the 0.3 g change in acceleration gives **2°/g**.
The curve steepens beyond the fit interval. Extending the fit into that
region would change the reported gradient.

Report the steering convention, speed, tire state and fit interval with the
slope. A ramp test includes any lag during the sweep. For a steady-state
gradient, use points that meet the settling criteria at each target.
Distinguish handwheel angle from road wheel angle when comparing vehicles
with different steering ratios.

<TechnicalFigure
  src="/images/figures/understeer-fit.svg"
  :width="960"
  :height="540"
  alt="A local understeer slope fitted within a selected interval of an illustrative response"
  caption="Illustrative excess-steering curve with a local slope of 2 deg/g over 0.1–0.4 g. The shaded interval marks the samples used for the fit."
/>

## Envelope and lap metrics

**GGV.** Compare acceleration, braking and lateral limits at the same speeds.
Two maps with similar total volume can differ at the speeds a car reaches
on corner exit. Check the accepted boundary points there. Leave gaps where
the solver could not establish a valid limit.

**Yaw moment diagram (YMD).** A zero crossing identifies an input combination
with zero net yaw moment under the imposed constraints. Check the other force
balances before treating that point as a free cornering equilibrium. Stability
also depends on the response to a disturbance.

**Lap time.** Compare speed against distance on the same path. Use the saved
capability map and check that both laps completed. Operating-state usage
measures time spent in each region. To estimate tire utilization, you also
need the available force at each tire. See [QSS lap](/bobsim/section-reference#qss-lap)
for the assumptions behind the speed profile.

## Simulation studies {#why-simulation-matters}

A stiffer front anti-roll bar changes the axle's resistance to roll. Whether it
also changes the steering required in a turn depends on how the resulting
wheel loads and camber affect tire forces.

A [Four Post comparison](/bobsim/section-reference#first-comparison) measures
the stiffness change. A [steady-state maneuver](/bobsim/section-reference#vehicle-response)
at the same speed for both setups shows how roll angle, wheel loads and
steering vary across the range of lateral acceleration where both cars
settled. Missing points outside the shared range limit the comparison
of fitted gradients.

<span id="the-design-philosophy" class="metric-anchor" aria-hidden="true"></span>

## Study definition {#the-design-questions}

For the anti-roll bar test, record enough detail to repeat the comparison.

| Record | Example |
| :-- | :-- |
| Changed input | Front anti-roll bar rate, baseline and revised values with units |
| Fixed inputs | Springs, alignment, tire calibration, speed and steering procedure |
| Signals | Wheel loads, camber, roll angle, steering angle and lateral acceleration |
| Acceptance | Contact and settling checks for both setups |
| Reported difference | Front roll stiffness at a common pose and steering gradient over a common fit interval |

<span id="background-notes" class="metric-anchor" aria-hidden="true"></span>

## Correlation

An FSAE setup comparison relates a controlled input change to signals and summary
metrics under a fixed procedure. Each prediction requires a corresponding physical measurement.

| Prediction | Measurement |
| :-- | :-- |
| Alignment and motion ratios | Hardpoints, camber/toe and measured travel |
| Stiffness/load distribution | Installed rates, corner loads and suspension deflection |
| Steering response | Synchronized steering, speed, yaw rate and lateral acceleration |
| GGV/lap capability | Tire coverage, acceleration/braking and path/speed data |

Repeat the baseline test to estimate run-to-run variation. Record sensor
calibration, tire state, surface and operating conditions. If a predicted
setup change is smaller than the spread between baseline runs, report that
spread with the result.

A regression test compares software revisions. Correlation compares a prediction
with a measurement. Keep both records, including the range of speeds, loads
and inputs covered by the measurements.
