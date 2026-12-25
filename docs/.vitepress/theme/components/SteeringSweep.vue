<script setup lang="ts">
import { computed, ref } from 'vue'
import samples from './steering-sweep.json'

const speeds = [...new Set(samples.map(s => s.speed))]
const betas = [...new Set(samples.map(s => s.beta))]
const speed = ref(15)
const beta = ref(0)
const steer = ref(10)
const index = computed(() => (steer.value + 30) / 5)
const row = computed(() => samples.find(s => s.speed === speed.value && s.beta === beta.value)!)
const x = (i: number) => 53 + 40*i
const y = (ay: number) => 134 - 5.25*ay
const curve = computed(() => row.value.ay.map((ay, i) => x(i) + ',' + y(ay)).join(' '))
</script>

<template>
  <figure class="sweep">
    <div class="settings">
      <label for="steeringsweep-speed">Speed
        <select id="steeringsweep-speed" v-model.number="speed">
          <option v-for="s in speeds" :key="s" :value="s">{{ s }} m/s</option>
        </select>
      </label>
      <label for="steeringsweep-beta">Sideslip
        <select id="steeringsweep-beta" v-model.number="beta">
          <option v-for="b in betas" :key="b" :value="b">{{ b }}°</option>
        </select>
      </label>
    </div>
    <output aria-label="Steering response" aria-live="polite">
      <span>Lateral acceleration <b>{{ row.ay[index].toFixed(3) }} m/s²</b></span>
      <span>Yaw moment <b>{{ row.mz[index].toFixed(1) }} N·m</b></span>
    </output>
    <svg viewBox="0 0 560 285" role="img" :aria-label="'Lateral acceleration in metres per second squared versus handwheel angle at ' + speed + ' m/s and ' + beta + ' degrees sideslip'">
      <g v-for="tick in [-20,-10,0,10,20]" :key="tick">
        <line x1="53" x2="533" :y1="y(tick)" :y2="y(tick)" :stroke="tick ? 'var(--vp-c-divider)' : 'var(--vp-c-text-3)'" />
        <text x="41" :y="y(tick) + 5" text-anchor="end">{{ tick }}</text>
      </g>
      <text v-for="i in [0,2,4,6,8,10,12]" :key="i" :x="x(i)" y="274" text-anchor="middle">{{ 5*i-30 }}°</text>
      <polyline :points="curve" fill="none" stroke="currentColor" stroke-width="2.5" />
      <circle v-for="(ay,i) in row.ay" :key="i" :cx="x(i)" :cy="y(ay)" r="3" fill="currentColor" />
      <line :x1="x(index)" :x2="x(index)" y1="19" y2="249" stroke="currentColor" stroke-dasharray="4 4" />
      <circle :cx="x(index)" :cy="y(row.ay[index])" r="7" fill="currentColor" stroke="var(--vp-c-bg)" stroke-width="2" />
    </svg>
    <label for="steeringsweep-steer">Handwheel angle
      <input id="steeringsweep-steer" v-model.number="steer" type="range" min="-30" max="30" step="5" :aria-valuetext="steer + ' degrees'">
      <b>{{ steer }}°</b>
    </label>
    <figcaption>Lateral acceleration (m/s²) against handwheel angle (°) for the Lite model of the Practice EV.</figcaption>
  </figure>
</template>

<style scoped>
.sweep { margin:24px 0; padding:16px 0; border-block:1px solid var(--vp-c-divider); font-size:14px; font-variant-numeric:tabular-nums; }
label, output, .settings { display:flex; align-items:center; gap:10px; }
.settings, output { justify-content:space-between; flex-wrap:wrap; }
select { background:var(--vp-c-bg-soft); color:inherit; border:1px solid var(--vp-c-border); padding:4px 8px; border-radius:4px; appearance:auto; }
output { margin-top:14px; }
b { white-space:nowrap; }
input { flex:1; min-width:0; accent-color:var(--vp-c-brand-1); cursor:pointer; appearance:auto; }
input + b { width:3em; text-align:right; }
svg { display:block; width:100%; color:var(--vp-c-brand-1); }
text { fill:var(--vp-c-text-2); font-size:16px; }
figcaption { font-size:13px; color:var(--vp-c-text-2); margin-top:14px; }
@media (max-width:540px) {
  output { gap:2px; flex-direction:column; align-items:start; }
  text { font-size:21px; }
}
</style>
