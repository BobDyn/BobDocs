<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import JacobianPlot from './JacobianPlot.vue'
import { nr, columns } from '../../../api/lite-pattern.json'

const views = ['Modelica', 'FMI 2.0', 'Equation API']
const view = ref(0)
const pick = ref(1)
const links = [
  ['Battery', 'battery.pin_p', 'inverter.p'],
  ['Motor', 'motor.shaft_b', 'transmission.engineFlange'],
  ['Driveline', 'driveline.wheelHub_4', 'chassis.wheelHub_4']
]
const phase = ref(0)
const calls = [
  ['Set inputs', 'fmi2SetReal', 'BobDIL sends the handwheel angle and pedal commands to the driving FMU.'],
  ['Advance', 'fmi2DoStep', 'The solver inside the FMU advances the vehicle by one communication step.'],
  ['Read outputs', 'fmi2GetReal', 'BobDIL reads the updated vehicle motion, tire loads and handwheel torque.']
]
const column = ref(9)
const variable = computed(() => columns[column.value])
const expanded = ref<HTMLDialogElement>()
const entries = columns.reduce((total, col) => total + col.rows.length, 0)
</script>

<template>
  <div class="demo" :class="{ equations: view===2 }">
    <div class="copy">
      <div role="group" aria-label="Vehicle interfaces" class="modes">
        <button v-for="(name,i) in views" :key="name" :aria-pressed="view===i" @click="view=i">{{ name }}</button>
      </div>
      <template v-if="view===0">
        <h2>From components to equations</h2>
        <p>BobLib connects subsystems through <a href="https://github.com/modelica/VehicleInterfaces">VehicleInterfaces</a>. OpenModelica expands the vehicle model and reduces the differential index of the resulting equations.</p>
        <a :href="withBase('/boblib/#native-dae')">Modelica source and equation export</a>
      </template>
      <template v-else-if="view===1">
        <h2>One co-simulation step</h2>
        <p>A compatible <a href="https://fmi-standard.org/">FMI 2.0</a> host can drive the compiled vehicle without a Modelica compiler. BobDIL repeats these three calls throughout a run.</p>
        <a :href="withBase('/boblib/#fmi-validation')">Check FMU compatibility</a>
      </template>
      <template v-else>
        <h2>Algebraic Jacobian</h2>
        <p>Each column marks the equations that depend on one algebraic unknown in the driving FMU.</p>
        <label class="pick" for="model-column">Variable
          <select id="model-column" v-model.number="column">
            <option v-for="(col,i) in columns" :key="i" :value="i">{{ col.name }}</option>
          </select>
        </label>
        <div class="actions">
          <button class="expand" @click="expanded?.showModal()">Expand matrix</button>
          <a :href="withBase('/api/equations')">Equation API</a>
        </div>
      </template>
    </div>

    <div v-if="view===0" class="model">
      <svg viewBox="0 0 550 156" class="car" role="img" aria-label="Top view of the electric vehicle with the selected powertrain connection highlighted">
        <g stroke="#7288a3" fill="none" stroke-width="1.45" stroke-linejoin="round">
          <path d="M69 78L95 56H156L216 25H355L410 49L480 60V96L410 107L355 131H216L156 100H95Z" fill="#151e29"/>
          <path d="M96 56L170 100M96 100L170 56M155 56L216 131M155 100L216 25M355 25L424 106M355 131L424 50M410 49L410 107" opacity=".6"/>
          <g v-for="x in [107,452]" :key="x" :transform="'translate('+x+' 0)'">
            <g v-for="side in [1,-1]" :key="side" :transform="'translate(0 78) scale(1 '+side+')'">
              <path d="M-34 20L0 53L34 20M-11 20L0 53L10 20M-17 20L-17 51H0"/>
              <rect x="-27" y="49" width="54" height="22" rx="6" fill="#202c3a" stroke="#96abc4"/>
              <path d="M-24 55H24M-24 65H24" opacity=".65"/>
              <path d="M-11 45H11" stroke-width="3"/>
            </g>
          </g>
          <g :class="{lit:pick===0}">
            <rect x="219" y="42" width="85" height="72" rx="5" fill="#1a2a34"/>
            <path v-for="i in 9" :key="i" :d="'M'+(222+i*8)+' 48v60'" stroke-width="4" opacity=".65"/>
            <rect x="324" y="57" width="32" height="42" rx="3" fill="#16232d"/>
            <path d="M324 91L356 65M330 65H340M340 90q3-6 6 0t6 0M304 91H324"/>
            <path d="M304 65H324" class="wire"/>
          </g>
          <path d="M356 65H373M356 91H373"/>
          <g :class="{lit:pick===1}">
            <rect x="373" y="48" width="35" height="60" rx="7" fill="#1c2b35"/>
            <path d="M380 54V102M386 54V102M392 54V102M398 54V102" opacity=".7" stroke-width="2"/>
            <path d="M408 78H431" class="wire"/>
            <circle cx="438" cy="78" r="7"/>
          </g>
          <g :class="{lit:pick===2}">
            <circle cx="456" cy="78" r="11" fill="#1c2b35"/>
            <path d="M456 67V34" stroke-width="3"/>
            <path d="M456 89V123" class="wire"/>
          </g>
        </g>
      </svg>
      <div role="group" aria-label="Inspect a Modelica connection" class="choices">
        <button v-for="([name],i) in links" :key="name" :aria-pressed="pick===i" @click="pick=i">{{ name }}</button>
      </div>
      <code aria-live="polite"><b>connect</b>({{ links[pick][1] }}, {{ links[pick][2] }});</code>
    </div>

    <div v-else-if="view===1" class="exchange">
      <div role="group" aria-label="FMI call" class="choices">
        <button v-for="([name],i) in calls" :key="name" :aria-pressed="phase===i" @click="phase=i">{{ i+1 }}. {{ name }}</button>
      </div>
      <svg viewBox="0 0 500 94" role="img" :aria-label="calls[phase][1]">
        <text x="0" y="54">BobDIL</text>
        <text x="500" y="54" text-anchor="end">Driving FMU</text>
        <text x="221" y="26" text-anchor="middle" class="call">{{ calls[phase][1] }}</text>
        <g :key="phase" :transform="phase===2 ? 'translate(442 0) scale(-1 1)' : ''" stroke="var(--bob-teal)" fill="none" stroke-width="2">
          <path d="M90 48H350" class="signal"/>
          <path d="M340 39L350 48L340 57"/>
        </g>
      </svg>
      <p aria-live="polite">{{ calls[phase][2] }}</p>
    </div>

    <div v-else class="matrix">
      <JacobianPlot v-model="column" />
      <div class="legend">
        <span>Lite driving FMU ({{ nr }} × {{ columns.length }})</span>
        <output aria-label="Selected column">z[{{ column }}] has {{ variable.rows.length }} stored entries</output>
      </div>
      <dialog ref="expanded" aria-labelledby="matrix-title" closedby="any">
        <div class="inspector">
          <JacobianPlot v-model="column" />
          <div class="details">
            <button class="close" @click="expanded?.close()">Close ×</button>
            <h2 id="matrix-title">Algebraic Jacobian</h2>
            <p>Lite driving FMU ({{ nr }} × {{ columns.length }}) with {{ entries }} stored entries</p>
            <p>BobSim uses a BobLib extension to evaluate the index-reduced equations without advancing time. Select a column to highlight the residuals that can depend on that variable.</p>
            <label for="expanded-column">Algebraic variable
              <select id="expanded-column" v-model.number="column">
                <option v-for="(col,i) in columns" :key="i" :value="i">z[{{ i }}] {{ col.name }}</option>
              </select>
            </label>
            <div class="rows">Residual rows ({{ variable.rows.length }})</div>
            <output aria-label="Residual row numbers">{{ variable.rows.join(', ') || 'None' }}</output>
            <a :href="withBase('/api/equations')" @click="expanded?.close()">Equation API</a>
          </div>
        </div>
      </dialog>
    </div>
  </div>
</template>

<style scoped>
.demo { display:grid; grid-template-columns:42% 52%; gap:6%; align-items:center; }
h2 { margin:14px 0 7px; padding:0; border:none; font-size:clamp(21px,1.9vw,27px); line-height:1.2; letter-spacing:-.025em; font-weight:550; }
p { color:var(--bob-body); line-height:1.5; font-size:16px; margin:0 0 12px; }
a { color:var(--vp-c-brand-1); text-underline-offset:3px; }
.modes,.choices { display:flex; align-items:center; gap:22px; }
button { color:var(--vp-c-text-2); font-size:15px; line-height:1.6; }
button:hover,button[aria-pressed=true],b,output { color:var(--bob-teal); }
.choices { justify-content:center; }
.model,.exchange { text-align:center; }
svg { display:block; margin:auto; width:100%; fill:currentColor; font-size:18px; }
.car { max-height:150px; margin-bottom:8px; }
.lit { stroke:var(--bob-teal); }
.lit .wire { stroke-width:5; }
code { display:block; margin-top:8px; font-size:14px; overflow-wrap:anywhere; }
.call { font-family:var(--vp-font-family-mono); fill:var(--bob-teal); }
.exchange svg { max-height:100px; }
.exchange p { min-height:3em; margin:0; }
.equations { grid-template-columns:36% 58%; }
.equations .copy, .details { min-width:0; }
.pick, .actions, .legend { display:flex; align-items:center; gap:14px; }
.pick, .legend, .rows, .details label { font-size:14px; color:var(--vp-c-text-2); }
select { display:block; min-width:0; width:100%; appearance:auto; background:var(--vp-c-bg-soft); color:var(--vp-c-text-1); padding:5px; }
.actions { margin-top:12px; gap:22px; font-size:15px; }
.expand { color:var(--bob-teal); }
.expand:hover, .close:hover { text-decoration:underline; }
.matrix > svg { height:min(calc(100cqh - 34px),400px); }
.legend { margin-top:8px; justify-content:space-between; font-variant-numeric:tabular-nums; }
dialog { margin:auto; background:var(--vp-c-bg); color:inherit; padding:0; border:1px solid var(--vp-c-divider); max-width:95vw; max-height:95svh; }
dialog::backdrop { background:#000c; }
.inspector { display:grid; grid-template-columns:min(46vw,49svh) minmax(0,345px); align-items:center; gap:4vw; padding:4svh 3vw; }
.inspector svg { aspect-ratio:72/121; width:100%; }
.close { position:absolute; right:20px; top:14px; }
.details select { margin-top:6px; }
.rows { margin:18px 0 4px; }
.details output { display:block; min-height:3em; font-family:var(--vp-font-family-mono); }
.details a { display:inline-block; margin-top:12px; }
@media(max-width:760px) {
  .inspector { grid-template-columns:minmax(0,1fr); width:90vw; padding:48px 20px 20px; }
  .inspector svg { width:min(100%,32svh); }
  .legend { flex-wrap:wrap; gap:4px 12px; }
  .details h2 { margin-top:0; }
}
@media(prefers-reduced-motion:no-preference) {
  .signal { stroke-dasharray:260; animation:send .55s ease-out; }
  @keyframes send { from { stroke-dashoffset:260; } to { stroke-dashoffset:0; } }
  .car g { transition:stroke .22s; }
}
@media(max-height:840px) and (min-width:981px) {
  p { font-size:15px; line-height:1.42; margin-bottom:8px; }
  .car { max-height:130px; }
  code { font-size:13px; }
}
@media(max-width:980px) {
  .demo { grid-template-columns:100%; gap:26px; }
  .matrix > svg { height:clamp(275px,72vw,430px); }
  button { font-size:14px; }
  .modes,.choices { gap:14px; }
  code { font-size:12px; }
}
</style>
