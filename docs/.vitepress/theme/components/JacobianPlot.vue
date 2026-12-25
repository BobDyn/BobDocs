<script setup lang="ts">
import { nr, columns } from '../../../api/lite-pattern.json'

const column = defineModel<number>({ required: true })
function inspect(event: PointerEvent) {
  const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect()
  const i = Math.floor((event.clientX - rect.left) * columns.length / rect.width)
  column.value = Math.max(0, Math.min(columns.length - 1, i))
}
</script>

<template>
  <svg :viewBox="`0 0 ${columns.length} ${nr}`" preserveAspectRatio="none"
    role="img" :aria-label="`Algebraic Jacobian of the Lite EV. Highlighting ${columns[column].name}`"
    @pointermove="inspect" @pointerdown="inspect">
    <rect :x="column" width="1" :height="nr" fill="#275852"/>
    <rect v-for="r in columns[column].rows" :key="r" :y="r" height="1" :width="columns.length" fill="#203c45"/>
    <g v-for="(col,i) in columns" :key="i" :fill="i===column ? '#68ffdb' : '#8dbcf6'">
      <rect v-for="r in col.rows" :key="r" :x="i" :y="r" width=".86" height=".92"/>
    </g>
  </svg>
</template>

<style scoped>
svg { display:block; background:#10151d; outline:1px solid var(--vp-c-divider); cursor:crosshair; touch-action:pan-y; }
</style>
