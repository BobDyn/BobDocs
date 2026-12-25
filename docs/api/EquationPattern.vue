<script setup lang="ts">
import { computed, ref } from 'vue'
import { nr, columns } from './lite-pattern.json'

const index = ref(9)
const selected = computed(() => columns[index.value])
const entries = columns.reduce((n, c) => n + c.rows.length, 0)
function selectColumn(event: MouseEvent) {
  const bounds = (event.currentTarget as SVGSVGElement).getBoundingClientRect()
  const i = Math.floor((event.clientX - bounds.left) * columns.length / bounds.width)
  index.value = Math.max(0, Math.min(columns.length - 1, i))
}
</script>

<template>
  <figure class="pattern">
    <svg :viewBox="`0 0 ${columns.length} ${nr}`" aria-hidden="true" @click="selectColumn">
      <rect :x="index" width="1" :height="nr" fill="#254973" />
      <g v-for="(col,i) in columns" :key="i" :fill="i === index ? '#ffcd79' : '#8dbcf6'">
        <rect v-for="r in col.rows" :key="r" :x="i" :y="r" width="1" height="1" />
      </g>
    </svg>
    <figcaption>
      <strong>Algebraic Jacobian</strong>
      <div>{{ nr }} rows × {{ columns.length }} columns with {{ entries }} stored entries</div>
      <label for="equationpattern-index">Algebraic variable
        <select id="equationpattern-index" v-model.number="index">
          <option v-for="(col,i) in columns" :key="i" :value="i">z[{{ i }}] {{ col.name }}</option>
        </select>
      </label>
      <output aria-label="Equation column" aria-live="polite">
        <code>z[{{ index }}]</code> {{ selected.name }}
        <span>Residual rows ({{ selected.rows.length }})</span>
        {{ selected.rows.join(', ') || 'None' }}
      </output>
    </figcaption>
  </figure>
</template>

<style scoped>
.pattern { display: grid; grid-template-columns: 30% minmax(0, 1fr); gap: 6%; align-items: center; margin: 24px 0; padding: 18px 0; border-block: 1px solid var(--vp-c-divider); }
svg { width: 100%; background: #10151d; cursor: crosshair; outline: 1px solid var(--vp-c-divider); }
figcaption { font-size: 14px; line-height: 1.55; color: var(--vp-c-text-2); min-width: 0; }
strong { font-size: 17px; }
label, output, span { display: block; margin-top: 16px; }
select { display: block; appearance: auto; width: 100%; padding: 6px; border-radius: 4px; background: var(--vp-c-bg-soft); color: var(--vp-c-text-1); border: 1px solid var(--vp-c-border); margin-top: 4px; }
output { font-family: var(--vp-font-family-mono); color: var(--vp-c-text-1); overflow-wrap: anywhere; }
span { font-family: var(--vp-font-family-base); color: var(--vp-c-text-2); }
@media (max-width: 590px) {
  .pattern { grid-template-columns: 1fr; gap: 14px; }
  svg { width: 156px; justify-self: center; }
}
</style>
