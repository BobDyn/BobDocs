<script setup lang="ts">
import { computed, ref } from 'vue'
import StudyTour from '../.vitepress/theme/components/StudyTour.vue'
import data from './front-unsprung-mass.csv?raw'

const rows = data.trim().split('\n').slice(1).map(line => {
  const [name, mass, speed, ...values] = line.split(',')
  return {name, mass: Number(mass), speed: Number(speed), values: values.map(Number)}
})
const choice = ref(2)
const trial = computed(() => rows[choice.value])
const metrics = ['Acceleration (g)', 'Braking magnitude (g)', 'Cornering (g)', 'Front roll stiffness (N·m/rad)']
function delta(i: number) {
  const value = (trial.value.values[i] / rows[0].values[i] - 1) * 100
  if (Math.abs(value) < 0.005) return '0.00%'
  return (value > 0 ? '+' : '') + value.toFixed(2) + '%'
}
const file = 'data:text/csv;charset=utf-8,' + encodeURIComponent(data)
</script>

<template>
  <div class="comparison">
    <label for="studycomparison-choice">Front unsprung mass
      <select id="studycomparison-choice" v-model.number="choice">
        <option v-for="(row,i) in rows.slice(1)" :key="row.name" :value="i+1">{{ row.mass }} kg ({{ row.name }})</option>
      </select>
    </label>
    <StudyTour :variant="choice" />
    <table aria-live="polite">
      <caption>GGV at {{ trial.speed }} m/s and Four Post</caption>
      <thead><tr><th>Metric</th><th>Baseline</th><th>{{ trial.name }}</th><th>Change</th></tr></thead>
      <tbody>
        <tr v-for="(metric,i) in metrics" :key="metric">
          <td>{{ metric }}</td>
          <td>{{ rows[0].values[i].toFixed(i === 3 ? 1 : 3) }}</td>
          <td>{{ trial.values[i].toFixed(i === 3 ? 1 : 3) }}</td>
          <td>{{ delta(i) }}</td>
        </tr>
      </tbody>
    </table>
    <a :href="file" download="front-unsprung-mass.csv">Download comparison data</a>
  </div>
</template>

<style scoped>
.comparison { font-variant-numeric:tabular-nums; margin:22px 0; }
label { display:flex; align-items:center; flex-wrap:wrap; gap:12px; }
select { appearance:auto; color:var(--vp-c-text-1); padding:6px 12px; border:1px solid var(--vp-c-border); border-radius:4px; background:var(--vp-c-bg-soft); }
caption { text-align:left; font-size:14px; margin:4px 0 10px; color:var(--vp-c-text-2); }
.comparison table { display:table; width:100%; }
.comparison table :is(td,th) { min-width:0; vertical-align:middle; }
.comparison table :is(td,th):not(:first-child) { text-align:right; white-space:nowrap; }
@media(max-width:600px){
  .comparison table :is(td,th) { padding:8px 3px; font-size:12px; line-height:1.5; }
  .comparison table tbody tr td, .comparison table tbody tr td:last-child { min-width:0; }
  .comparison table td:first-child { overflow-wrap:normal; }
}
@media(max-width:380px){
  .comparison table :is(th,td) { font-size:11px; padding:7px 2px; }
}
</style>
