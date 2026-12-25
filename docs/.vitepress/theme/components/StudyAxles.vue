<script setup lang="ts">
import { computed } from 'vue'
import axles from './study-geometry.json'

const props = defineProps<{ focus: number, mass: number }>()
// Suspension coordinates in metres from the baseline vehicle.yml.
// Mirror the left-side hardpoints across the vehicle centre plane.
const corners = computed(() => {
  const t = props.focus
  const yaw = .83 * (1-t) + .035*t
  const pitch = .65 - t*.54
  const scale = 229 + t*125
  return [1,0].flatMap(index => [-1,1].map(side => {
    const axle = axles[index]
    function project([x,y,z]:number[]) {
      x += .775*(1-t)
      y *= side
      const u = y*Math.cos(yaw)-x*Math.sin(yaw)
      const v = x*Math.cos(yaw)+y*Math.sin(yaw)
      return [(300+scale*u).toFixed(2),(206+scale*(v*Math.sin(pitch)- (z-.25)*Math.cos(pitch))).toFixed(2)]
    }
    const path = (...keys:(keyof typeof axle)[]) => 'M'+keys.map(k=>project(axle[k])).join('L')
    const [cx,cy,cz] = axle.wheel_center_m
    // Project each circular sidewall directly instead of rebuilding a polygon per frame.
    function ring(offset:number, radius:number) {
      const [u,v] = project([cx,cy+offset,cz])
      const r = scale*radius
      return `matrix(${-r*Math.sin(yaw)} ${r*Math.cos(yaw)*Math.sin(pitch)} 0 ${-r*Math.cos(pitch)} ${u} ${v})`
    }
    const edges = [-1,1].map(sign => {
      const a = Math.atan2(-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
      const x = cx + sign*.2045*Math.sin(a)
      const z = cz + sign*.2045*Math.cos(a)
      return 'M'+project([x,cy-.095,z])+'L'+project([x,cy+.095,z])
    })
    return {
      index, center:project(axle.wheel_center_m),
      edges, rings:[ring(-.095,.2045),ring(.095,.2045),ring(.095,.128)],
      links:[path('upper_fore_i_m','upper_o_m','upper_aft_i_m'),path('lower_fore_i_m','lower_o_m','lower_aft_i_m'),
        path('upper_o_m','lower_o_m'),path('rack_pickup_m','tie_o_m'),path('rod_mount_m','rod','pivot_m','shock','rod')],
      damper:path('mount_m','shock'),
      joints:Object.values(axle).map(project)
    }
  }))
})
</script>

<template>
  <svg viewBox="0 0 600 458" role="img" aria-label="Study vehicle suspension geometry with both front wheels highlighted">
    <g v-for="(c,i) in corners" :key="i" :opacity="c.index ? Math.max(0,1-focus*2.5) : 1"
      :color="c.index ? 'light-dark(#476182, #8da2bd)' : 'var(--bob-teal)'" fill="none" stroke-linejoin="round">
      <circle v-for="(ring,j) in c.rings" :key="j" :transform="ring" r="1"
        stroke="currentColor" vector-effect="non-scaling-stroke" stroke-width="1.45" fill="currentColor" fill-opacity=".045"/>
      <path v-for="(edge,j) in c.edges" :key="j" :d="edge" stroke="currentColor" stroke-width="1.45"/>
      <path v-for="(link,j) in c.links" :key="j" :d="link" stroke="var(--bob-body)" stroke-width="2"/>
      <path :d="c.damper" stroke="var(--bob-amber)" stroke-width="5"/>
      <circle v-for="(joint,j) in c.joints" :key="j" :cx="joint[0]" :cy="joint[1]" r="2.5" fill="var(--vp-c-bg)" stroke="var(--bob-body)"/>
      <circle :cx="c.center[0]" :cy="c.center[1]" r="5" fill="currentColor"/>
    </g>
    <g fill="var(--bob-teal)" text-anchor="middle">
      <text x="300" y="427">Front unsprung mass ({{ mass }} kg)</text>
      <path v-for="(c,i) in corners.slice(2)" :key="i" :d="'M'+c.center+' V398 H300'" stroke="currentColor" fill="none" stroke-dasharray="3 5" opacity=".65"/>
    </g>
  </svg>
</template>
