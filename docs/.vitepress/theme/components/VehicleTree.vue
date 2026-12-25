<script setup lang="ts">
import { defineAsyncComponent, reactive } from 'vue'
import { withBase } from 'vitepress'
import VehicleDrawing from './VehicleDrawing.vue'
import { exampleSource } from './vehicleParameters'
const ParameterTable = defineAsyncComponent(() => import('./ParameterTable.vue'))

defineProps<{ lite: boolean, parameters: boolean }>()
const library = 'https://github.com/BobDyn/BobLib/blob/main/BobLib/'
const placementType = exampleSource + 'Brakes/Types/Placement.mo'
const differentialType = exampleSource + 'Drivelines/Types/DifferentialArchitecture.mo'
const suspension = 'Chassis/Suspension/'
const tires = suspension + 'Tires/'
const components = suspension + 'Components/'
const pairedBrakes = [
  ['Outboard', 'Outboard', 'Hub brakes react through the uprights.'],
  ['Inboard', 'Inboard', 'Halfshaft brakes react through the driveline mount.']
]
const paths = reactive([
  { label: 'Front brakes', key: 'frontBrakePlacement', source: 'Experiments/Standards/BaseClasses/PartialElectricVehicle',
    value: 'Outboard', choices: pairedBrakes },
  { label: 'Rear brakes', key: 'rearBrakePlacement', source: 'Brakes/Internal/BrakeActuation',
    value: 'Outboard', choices: [...pairedBrakes,
      ['DifferentialInput', 'Differential input', 'One input brake reacts through the driveline mount.']] },
  { label: 'Differential', key: 'differentialArchitecture', source: 'Drivelines/RearFinalDriveDifferential',
    value: 'ClutchLSD', choices: [
      ['Open', 'Open', 'Both outputs receive equal torque.'],
      ['ClutchLSD', 'Clutch LSD', 'Preload and input torque set clutch capacity.'],
      ['TorqueBiasing', 'Torque biasing', 'A torque ratio limits the bias between halfshafts.'],
      ['Locked', 'Locked', 'Both output shafts turn at the same speed.']
    ] }
])
const wheels = {
  name: 'Wheels and tires',
  caption: 'Four corners',
  parts: [
    ['Wheel assembly', 'A MultiBody revolute joint couples wheel inertia to drive, brake and tire torques.', tires + 'Wheels/PartialWheel'],
    ['Road contact', 'Vertical tire stiffness and damping determine normal load.', 'Utilities/Mechanics/MultiBody/ContactMechanics/RoadGround'],
    ['Transient slip', 'Two relaxation states per tire govern slip ratio κ and slip angle α.', tires + 'MF52/SlipModel/TransientSlip'],
    ['Magic Formula 5.2', 'Combined slip, camber and load determine tire forces and moments.', tires + 'MF52Tire'],
    ['Wheel compliance', 'Six-axis compliance between bearing and wheel is optional and off by default.', tires + 'Wheels/DampedWheelCompliance']
  ]
}
const systems = [
  {
    name: 'Chassis',
    caption: 'Sprung mass',
    parts: [
      ['Space frame', 'A torsional spring and damper couple the front and rear frame sections.', 'Chassis/Body/FrameCompX'],
      ['Steering', 'Tie rod loads return to the handwheel through the rack and pinion.', components + 'RackAndPinion'],
      ['Aerodynamics', 'Front and rear ride heights select the aerodynamic forces and moments.', 'Aero/CFDAeroMap']
    ]
  },
  {
    name: 'Suspension',
    caption: 'Front and rear axles',
    parts: [
      ['Joint constraints', 'Closed wishbone and tie rod loops determine wheel position, camber and toe.', suspension + 'BaseClasses/PartialDoubleWishboneAxle'],
      ['Link inertia', 'Each wishbone, upright and tie rod has its own mass and inertia tensor.', suspension + 'BaseClasses/PartialDoubleWishboneAxle'],
      ['Actuation', 'Pushrod and bellcrank geometry determine the instantaneous motion ratio.', components + 'Bellcrank3'],
      ['Springs and dampers', 'Force tables use spring compression and damper velocity at each corner.', suspension + 'DoubleWishboneBellcrankStabar'],
      ['Anti-roll bars', 'Drop links and rigid arms transmit loads through a compliant torsion bar.', components + 'Stabar']
    ]
  },
  wheels,
  {
    name: 'Powertrain',
    caption: 'Rear-wheel drive',
    parts: [
      ['Battery', 'Cell voltage and resistance vary with state of charge.', 'EnergyStorage/BatteryPack'],
      ['Inverter', 'The inverter limits power and accounts for conversion losses.', 'PowerElectronics/InverterDC'],
      ['Motor', 'Motor torque depends on shaft speed, current and available power.', 'ElectricDrives/Motor'],
      ['Transmission', 'A fixed gear ratio connects the motor to the final drive.', 'Transmissions/FixedRatioTransmission']
    ]
  },
  {
    name: 'Vehicle control',
    caption: 'Driver inputs',
    parts: [
      ['Commands', 'Handwheel angle and pedal positions enter through the driver interface.', 'Experiments/Standards/BaseClasses/PartialVehicleFMI'],
      ['Controller', 'The VCU maps pedal demand to motor torque and brake torque.', 'Controllers/VCU']
    ]
  }
]
</script>

<template>
  <ParameterTable v-if="parameters">
    <tbody class="paths">
      <tr class="group"><th colspan="4" scope="rowgroup">
        <a :href="withBase('/boblib/#load-paths')">Load paths</a><code>VehicleFMI</code>
      </th></tr>
      <tr class="field" v-for="path in paths" :key="path.key">
        <th scope="row"><a :href="path.key==='differentialArchitecture' ? differentialType : placementType"><code>{{ path.key }}</code></a></th>
        <td><code>enumeration</code></td>
        <td></td>
        <td>
          <select v-model="path.value" :aria-label="path.label">
            <option v-for="[value] in path.choices" :key="value" :value="value">{{ value }}</option>
          </select>
        </td>
      </tr>
    </tbody>
  </ParameterTable>
  <div v-else :class="lite ? 'shared' : 'tree'">
    <figure v-if="!lite">
      <VehicleDrawing :mode="0" />
      <figcaption>Standard EV</figcaption>
    </figure>
    <div class="branches">
      <section v-for="system in lite ? [wheels] : systems" :key="system.name"
               :class="{wheels: system===wheels}" :aria-label="system.name">
        <h3 v-if="lite">Wheel and tire dynamics <span>Shared by Full MBD and Lite</span></h3>
        <h3 v-else>{{ system.name }}<span>{{ system.caption }}</span></h3>
        <dl>
          <div v-for="[part,detail,path] in system.parts" :key="part">
            <dt><a :href="library+path+'.mo'" :title="'BobLib.'+path.replaceAll('/','.')">{{ part }}</a></dt>
            <dd>{{ detail }}</dd>
          </div>
        </dl>
      </section>
      <section class="paths" aria-label="Load paths">
        <h3>Load paths<span><a :href="withBase('/boblib/#load-paths')">Build parameters</a></span></h3>
        <dl>
          <div v-for="path in paths" :key="path.key">
            <dt><a :href="library+path.source+'.mo'" :title="path.key">{{ path.label }}</a></dt>
            <dd>
              <select v-model="path.value" :aria-label="path.label" :title="path.key">
                <option v-for="[value,name] in path.choices" :key="value" :value="value">{{ name }}</option>
              </select>
              <span>{{ path.choices.find(choice => choice[0] === path.value)?.[2] }}</span>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tree{--line:#59758c;--fork:1.125rem;display:grid;grid-template-columns:18% 1fr;align-items:center;padding:0 0 16px}
figure{margin:0;position:relative;text-align:center;padding-right:calc(1.6 * var(--fork))}
figure img{width:100%}
figcaption{font-size:1rem;font-weight:550;color:var(--vp-c-text-1);margin-top:12px}
h3{font-size:0.9375rem;color:var(--vp-c-text-1);font-weight:550;line-height:1.35;margin:0}
h3 span{display:block;font-size:0.75rem;color:var(--vp-c-text-2);font-weight:400;margin-top:3px}
dl,dt,dd{margin:0}
dl>div{display:grid;grid-template-columns:9.0625rem 1fr;gap:10px;font-size:0.8125rem;color:var(--bob-body);line-height:1.45;padding:3px 0}
a{color:var(--bob-link);text-decoration:none}
a:hover,a:focus-visible{text-decoration:underline;text-underline-offset:3px;color:white}
.tree section{display:grid;grid-template-columns:9.25rem 1fr;align-items:center;padding:7px 0}
.tree :is(section,dl>div){position:relative;padding-left:calc(var(--fork) + 9px)}
.tree h3{position:relative}
.tree :is(figure,h3)::after{content:"";position:absolute;right:0;top:50%;width:var(--fork);border-top:1px solid var(--line)}
.tree :is(section,dl>div)::before,.tree :is(section,dl>div)::after{content:"";position:absolute;left:0;width:var(--fork);height:50%;border-left:1px solid var(--line);box-sizing:border-box}
.tree :is(section,dl>div)::before{top:0;border-bottom:1px solid var(--line)}
.tree :is(section,dl>div)::after{bottom:0}
.tree :is(section,dl>div):first-child::before{border-left:0}
.tree :is(section,dl>div):last-child::after{border-left:0}
.tree section:has(a:is(:hover,:focus-visible)) h3,.tree dl>div:has(a:is(:hover,:focus-visible)) dd{color:var(--vp-c-text-1)}
.tree section:has(a:is(:hover,:focus-visible)){--line:var(--bob-link)}
.shared{border-top:1px solid var(--bob-rule);padding:15px 0}
.shared h3{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 12px;font-size:1.0625rem;margin-bottom:7px}
.shared h3 span{font-size:0.8125rem}
.shared dl>div{font-size:0.875rem;grid-template-columns:8.4375rem 1fr;gap:16px}
.shared .paths{margin-top:12px;border-top:1px solid var(--bob-rule);padding-top:12px}
.paths dd{display:grid;grid-template-columns:8.75rem 1fr;align-items:baseline;gap:12px}
.paths dt{align-self:baseline;padding-top:2px}
.paths select{appearance:auto;min-width:0;font:inherit;color:var(--vp-c-text-1);background:var(--vp-c-bg);border:1px solid #47616d;border-radius:4px;padding:1px 4px;cursor:pointer}
.paths select:focus-visible{outline:2px solid var(--bob-link);outline-offset:2px}
.tree .paths dl>div{padding-block:2px}
@media(min-width:1091px) and (max-height:810px){
  .tree dl>div{padding-block:1.5px}
  .tree section{padding-block:5px}
  .tree{padding-bottom:9px}
}
@media(min-width:761px) and (max-height:810px){
  .shared{padding:9px 0}
  .shared h3{margin-bottom:4px}
  .shared dl>div{padding-block:2px;font-size:13px}
  .shared .paths{margin-top:8px;padding-top:8px}
}
@media(max-width:1090px){
  .tree{--fork:12px;grid-template-columns:15% 1fr}
  .tree section{grid-template-columns:136px 1fr}
  .tree dl>div{grid-template-columns:138px 1fr}
}
@media(max-width:950px){
  .tree{display:block;padding-left:6px}
  figure{display:flex;align-items:center;gap:10px;text-align:left;padding:0 0 0 20px}
  figure img{width:min(28vw,112px)}
  figcaption{margin:0}
  .tree figure::after{right:auto;left:0;height:50%;border-left:1px solid var(--line)}
  .tree .branches section:first-child::before{border-left:1px solid var(--line)}
}
@media(max-width:760px){
  .tree section{display:block}
  .tree h3{margin:5px 0}
  .tree h3::after{display:none}
  .tree .branches section::before{top:0;height:22px}
  .tree .branches section::after{height:calc(100% - 22px)}
  .tree dl{margin-top:6px}
  .tree dl>div{padding-block:5px}
}
@media(max-width:670px){
  .paths dd{grid-template-columns:1fr;gap:5px}
  .paths select{width:100%;max-width:200px;min-height:32px}
  .tree .paths dl>div,.shared .paths dl>div{padding-block:6px}
  dl>div,.tree dl>div,.shared dl>div{grid-template-columns:1fr;gap:1px;font-size:13px}
  .shared dl>div{padding:5px 0}
  .tree h3 span{margin-top:1px}
  .tree dl>div::before{height:15px}
  .tree dl>div::after{height:calc(100% - 15px)}
  .tree{padding-left:0}
}
</style>
