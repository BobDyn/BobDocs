<script setup lang="ts">
import { computed, ref } from 'vue'
import runs from './ggv-sweep.json'

const props = defineProps<{ variant?: number }>()
const speed = ref(15)
const selected = computed(() => props.variant === undefined ? speed.value : 15)
const curve = (i: number) => runs[i].curves.find(c => c.speed === selected.value)!
const outline = (i: number) => {
  const points = curve(i).points
  return 'M' + points.map(([ay, drive]) => project(ay, drive))
    .concat([...points].reverse().map(([ay, , brake]) => project(ay, brake))).join('L') + 'Z'
}
const project = (ay: number, ax: number) => (300 + 102 * ay) + ',' + (150 - 80 * ax)
const straight = computed(() => curve(0).points.find(([ay]) => ay === 0)!)
</script>

<template>
  <figure class="limits">
    <div class="legend" v-if="variant !== undefined">
      <span>7.823 kg baseline</span>
      <span class="trial">{{ runs[variant].mass }} kg at {{ selected }} m/s</span>
    </div>
    <label v-else for="studytour-speed">Speed
      <select id="studytour-speed" v-model.number="speed">
        <option v-for="c in runs[0].curves" :key="c.speed" :value="c.speed">{{ c.speed }} m/s</option>
      </select>
    </label>
    <svg viewBox="0 0 560 432" role="img" :aria-label="'Longitudinal versus lateral acceleration in g at ' + selected + ' m/s'">
      <g v-for="n in [-2,-1,0,1,2]" :key="n">
        <path :d="'M'+(300+102*n)+' 25V360'" stroke="currentColor" :opacity="n ? .15 : .48" />
        <text :x="300+102*n" y="385" text-anchor="middle">{{ n }}</text>
      </g>
      <g v-for="n in [-2,-1,0,1]" :key="n">
        <path :d="'M76 '+(150-80*n)+'H524'" stroke="currentColor" :opacity="n ? .15 : .48" />
        <text x="64" :y="156-80*n" text-anchor="end">{{ n }}</text>
      </g>
      <path :d="outline(variant ?? 0)" stroke="var(--vp-c-brand-1)" fill="var(--vp-c-brand-1)" fill-opacity=".09" stroke-width="3"/>
      <path v-if="variant !== undefined" :d="outline(0)" stroke="currentColor" stroke-dasharray="6 5" fill="none" stroke-width="2"/>
      <text x="300" y="420" text-anchor="middle">Lateral acceleration (g)</text>
      <text transform="translate(21 192) rotate(-90)" text-anchor="middle">Longitudinal acceleration (g)</text>
    </svg>
    <figcaption v-if="variant === undefined" aria-live="polite">
      At {{ speed }} m/s the straight-line limits are {{ straight[1].toFixed(3) }} g under power and {{ straight[2].toFixed(3) }} g under braking.
    </figcaption>
  </figure>
</template>

<style scoped>
.limits { margin:20px 0; font-size:14px; font-variant-numeric:tabular-nums; }
.legend, label { display:flex; align-items:center; flex-wrap:wrap; gap:8px 20px; }
.legend { justify-content:center; }
.legend span::before { content:''; display:inline-block; width:22px; margin-right:7px; vertical-align:middle; border-top:2px dashed; }
.legend .trial::before { border-top:3px solid var(--vp-c-brand-1); }
select { background:var(--vp-c-bg-soft); color:inherit; border:1px solid var(--vp-c-border); padding:4px 8px; border-radius:4px; appearance:auto; }
svg { display:block; width:100%; max-width:510px; margin:auto; }
text { fill:var(--vp-c-text-2); font-size:17px; }
figcaption { text-align:center; color:var(--vp-c-text-2); }
@media (max-width:540px) { text { font-size:21px; } }
</style>
