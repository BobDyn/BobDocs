<script setup lang="ts">
import car from './front-axle.svg'
import data from './chassis-inertia.csv?raw'

defineProps<{mode:number, indexed?:boolean}>()
const [header,...rows] = data.trim().split('\n').map(line => line.split(','))
const labels = header.slice(1).map(key => key.replaceAll('_', ' ').replace('cg', 'CG'))
const mass = rows.map(row => row.slice(1).map(Number))
// Normalize mixed translation and rotation coordinates by their own inertias.
const cells = mass.flatMap((row,i) => row.map((value,j) => {
  const k = value / Math.sqrt(mass[i][i] * mass[j][j])
  return {i,j,k,caption:labels[i]+' × '+labels[j]+'  '+(Math.abs(k)<.0005 ? '0.000' : k.toFixed(3))}
}))
</script>

<template>
  <img v-if="mode===0" class="car" :src="car" alt="Full MBD front elevation with bellcranks, pushrods and double wishbones" />
  <svg v-else :viewBox="indexed ? '-12 -12 146 134' : '0 0 132 120'" role="img" aria-label="Lite chassis mass matrix at the initial pose. Blue is positive and amber is negative.">
    <g v-if="indexed" fill="var(--vp-c-text-2)" font-size="6.6" text-anchor="middle" style="font-variant-numeric:tabular-nums">
      <g v-for="n in 12" :key="n">
        <text :x="4.25+9.5*n" y="-2">{{ n }}</text>
        <text x="-6" :y="-1.75+9.5*n" dominant-baseline="central">{{ n }}</text>
      </g>
    </g>
    <path d="M6 1H1V119H6 M126 1H131V119H126" stroke="#93adc6" stroke-width="1.5" fill="none"/>
    <rect x="9" y="3" width="114" height="114" fill="#101b29"/>
    <rect v-for="{i,j,k,caption} in cells" :key="12*i+j" :x="9.4+9.5*j" :y="3.4+9.5*i"
          width="8.7" height="8.7" :fill="k<0?'#ffb372':'#acd8ff'" :fill-opacity="Math.sqrt(Math.abs(k))">
      <title>{{ caption }}</title>
    </rect>
  </svg>
</template>

<style scoped>
img,svg{display:block;width:100%;object-fit:contain}
</style>
