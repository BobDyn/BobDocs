---
layout: doc
title: Front unsprung mass
section: BobSim study
description: Compare four front unsprung masses using native Four Post rigs and a Lite acceleration envelope checked against Full MBD.
outline: 2
---

<script setup>
import StudyComparison from './StudyComparison.vue'
</script>

# Front unsprung mass

At 15 m/s, reducing the unsprung mass **per front wheel** from 7.823 to
5.5 kg increased straight-line acceleration by **1.76%**. The largest
sampled lateral acceleration changed by **−0.03%**. Front elastic roll
stiffness stayed at **35,295.1 N·m/rad** in all four cases.

<StudyComparison />

The outline connects eight acceleration limits. Its straight segments
interpolate between the sampled directions. Braking appears below zero
on the plot and as a positive magnitude in the table. Cornering is the
larger absolute lateral limit from the left and right turns.

## Create the sweep

The [Linux development bundle](/bobsim/section-reference#install) includes
the baseline. Repeating this sweep can require a compiler and a Full MBD
comparison for the changed calibrations.

1. In the [Michigan bundle](/bobsim/section-reference#michigan-example), choose
   **Create from a template → Practice EV**. Enter a name and select
   **Create Vehicle**. The front unsprung mass in **Setup → Mass** is
   `7.82268281` kg per wheel.
2. Under **Study → Study options → New study**, name the study and select
   **Create study**. The current setup becomes **Baseline**.
3. Use **Add simulation** for each test and include all vehicles.

| Test | Inputs |
| :-- | :-- |
| Four Post | 0° handwheel, 30 mm heave, 0.75° roll and 1,000 N force magnitude |
| GGV | 15 m/s, eight radial directions |

In **Create parameter sweep**, search for `unsprung`, select the front
mass (`front.masses.unsprung.mass_kg`) and choose **Add parameter**.
Enter `1, 5.5, 10` under **Explicit values**, then select **Preview sweep →
Create 3 variants**. Each variant keeps the original geometry, inertia
tensors, tires, spring rates and anti-roll bars.

## Compare the eight cases

**Run** should list four vehicles for each test. **Run simulation** starts
the eight cases. The native Four Post rigs measure elastic response and
the Lite GGV uses the vehicle’s [compiled equations](/api/equations#vehicle-example).

In **Results → Compare vehicles**, the original vehicle supplies the
reference for each percentage. The plots above use the saved solver
outputs with 1 g equal to 9.80665 m/s². All 32 radial limits passed
comparison with Full MBD. All four rigs retained tire contact throughout
the roll pulse.

Changing only mass leaves the elastic elements and their motion ratios
unchanged. The acceleration envelope also depends on inertia and tire
loading, so acceleration changes even when the measured elastic stiffness
stays constant. The 1 kg case tests sensitivity at an extreme value.

## Coverage

The [baseline envelope](/bobsim/section-reference#ggv) covers seven speeds.
The four-vehicle comparison uses **15 m/s**. Two wider runs explain why
the same conclusions cannot be extended across the entire grid.

- At **1 kg**, the 30 m/s braking and cornering search at 135° found
  different local peaks. Full MBD returned −4.50 m/s² longitudinally
  and Lite returned −14.18 m/s². Both solutions passed their local
  checks, and the paired comparison rejected the grid.
- At **10 kg**, the reference left one direction unresolved at 35 m/s.
  A second run through 30 m/s left gaps at 10 and 13 m/s in Lite.

The [envelope data](/results/ggv.csv) include the baseline and the three
15 m/s variants. The [comparison records](/results/studies.json) identify
the builds, acceptance limits and Four Post contact checks. These results
describe one simulated vehicle. [Physical correlation](/reference/vehicle-dynamics#correlation)
requires measurements from a matching setup.
