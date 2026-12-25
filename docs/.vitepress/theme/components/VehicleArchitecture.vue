<script setup lang="ts">
import { withBase } from 'vitepress'
import VehicleDrawing from './VehicleDrawing.vue'
import VehicleTree from './VehicleTree.vue'
import { vehicleRecord } from './vehicleParameters'
import mass from './chassis-inertia.csv?raw'

defineProps<{mode:number, parameters:boolean}>()
const download = 'data:text/csv;charset=utf-8,' + encodeURIComponent(mass)
const chassis = ['DoubleWishbone', 'Compact']
const source = 'https://github.com/BobDyn/BobLib/blob/main/BobLib/Chassis/'
</script>

<template>
  <section aria-live="polite">
    <div v-if="mode && !parameters" class="comparison">
      <figure class="matrix">
        <div class="plot">
          <VehicleDrawing :mode="mode" indexed />
        </div>
        <figcaption>
          <span class="scale" aria-label="Negative one to positive one">−1 <i></i> +1</span>
          Normalized chassis mass matrix
        </figcaption>
      </figure>
      <div class="description">
        <h3>Chassis and suspension</h3>
        <p>Lite projects the inertia of 17 bodies onto 12 independent coordinates.</p>
        <dl aria-label="Mass matrix row and column order">
          <dt>1–3</dt><dd>Sprung mass translation along x, y, z</dd>
          <dt>4–6</dt><dd>Sprung mass rotation about x, y, z</dd>
          <dt>7–10</dt><dd>Lower wishbone angles (FL, FR, RL, RR)</dd>
          <dt>11</dt><dd>Rear frame roll relative to the front frame</dd>
          <dt>12</dt><dd>Front steering rack displacement</dd>
        </dl>
        <p class="axes">Entries 1–6 use a frame fixed to the sprung mass at its center of gravity.</p>
      </div>
    </div>
    <VehicleTree :lite="mode===1 && !parameters" :parameters="parameters" />
    <footer v-if="parameters">
      <a :href="vehicleRecord" class="model-source">Standard EV record</a>
      <a :href="withBase('/boblib/#records-and-architectures')">Parameter paths</a>
    </footer>
    <footer v-else>
      <a :href="source + chassis[mode] + '.mo'" class="model-source">BobLib.Chassis.{{ chassis[mode] }}</a>
      <a v-if="mode" :href="download" download="lite-chassis-mass.csv">Matrix data</a>
      <a :href="withBase('/boblib/#formulation-parity')">Model comparison</a>
    </footer>
  </section>
</template>

<style scoped>
.comparison{display:grid;grid-template-columns:43% 1fr;gap:5%;align-items:center;padding:9px 0 23px;min-height:280px}
figure{margin:0;text-align:center;color:var(--vp-c-text-2)}
figcaption{font-size:0.75rem;line-height:1.4;margin-top:13px}
.matrix .plot{width:min(100%,254px);margin:auto}
dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:13px 0;color:var(--vp-c-text-1);font-size:0.875rem;line-height:1.4}
dt{font-variant-numeric:tabular-nums;text-align:right;color:var(--bob-link)}
dd{margin:0}
p.axes{font-size:0.8125rem;color:var(--vp-c-text-2)}
.matrix figcaption,.scale{display:flex;align-items:center;justify-content:center;gap:13px}
.scale{gap:5px;font-variant-numeric:tabular-nums}
.scale i{width:62px;height:6px;background:linear-gradient(90deg,#ffb372,#b0805c 25%,#101b29,#7ea1c0 75%,#acd8ff)}
h3{margin:0 0 10px;color:var(--vp-c-text-1);font-size:1.1875rem;font-weight:550;line-height:1.32}
p{color:var(--bob-body);font-size:0.9375rem;line-height:1.55;margin:0}
footer{border-top:1px solid var(--bob-rule);padding-top:16px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px}
a{font-size:0.875rem;color:var(--bob-link);text-decoration:none}
a:hover{text-decoration:underline}
.model-source{margin-right:auto;font-family:var(--vp-font-family-mono);font-size:0.8125rem}
@media(min-width:761px) and (max-height:810px){
  .comparison{padding:0 0 10px;min-height:0}
  .matrix .plot{width:228px}
  dl{margin:8px 0;row-gap:2px}
  footer{padding-top:9px}
}
@media(max-width:670px){
  .comparison{grid-template-columns:1fr;gap:18px;padding:0 0 18px}
  .matrix .plot{width:min(100%,222px)}
  dl{font-size:13px;column-gap:10px}
  h3{font-size:17px}
  p{font-size:14px}
  footer{gap:6px 18px;padding-top:10px}
  .model-source{width:100%;overflow-wrap:anywhere}
  .matrix figcaption{gap:7px;flex-wrap:wrap}
}
</style>
