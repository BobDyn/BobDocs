<script setup lang="ts">
import { computed, ref } from 'vue'
import windows from './palm-beach.json'

const signals = {
  yaw: {label:'Yaw rate', unit:'°/s', ticks:[20, 0, -20], top:24, bottom:-34},
  speed: {label:'Speed', unit:'m/s', ticks:[26, 21, 16], top:28, bottom:14}
}
const signal = ref<keyof typeof signals>('yaw')
const axis = computed(() => signals[signal.value])
const pooled = computed(() => Math.sqrt(windows.reduce((sum,w) =>
  sum + w[signal.value].rmse ** 2, 0) / windows.length))
const x = (seconds:number) => 31 + 54 * seconds
const y = (value:number) => 8 + 112 * (axis.value.top - value)/(axis.value.top - axis.value.bottom)
const trace = (data:number[]) => data.map((v,i) =>
  x(4*i/(data.length-1)).toFixed(2)+','+y(v).toFixed(2)).join(' ')
</script>

<template>
  <article>
    <header>
      <h2>Corvette Grand Sport <span>at Palm Beach</span></h2>
      <div class="toggle" role="group" aria-label="Response channel">
        <button v-for="(s,id) in signals" :key="id" :aria-pressed="signal===id" @click="signal=id">{{s.label}}</button>
      </div>
    </header>
    <p>A full multibody model of the Grand Sport follows recorded steering, throttle and brake inputs over four selected turns. The model uses estimated suspension geometry, inertia and tire properties with a fixed second gear.</p>
    <div class="legend">
      <span>Measured</span><span>Full MBD</span>
      <strong aria-live="polite">{{axis.label}} RMSE &nbsp; {{pooled.toFixed(2)}} {{axis.unit}}</strong>
    </div>
    <div class="plots">
      <figure v-for="w in windows" :key="w.start">
        <figcaption>{{w.start}}–{{w.start+4}} s <span>{{w[signal].rmse.toFixed(2)}} {{axis.unit}} RMSE</span></figcaption>
        <svg viewBox="0 0 260 148" role="img" :aria-label="axis.label+' comparison from '+w.start+' s, in '+axis.unit+' over four seconds'">
          <g v-for="v in axis.ticks" :key="v">
            <line :x1="x(0)" :y1="y(v)" :x2="x(4)" :y2="y(v)" :class="{zero:v===0}"/>
            <text x="25" :y="y(v)+4" text-anchor="end">{{v}}</text>
          </g>
          <g v-for="s in [0,1,2,3,4]" :key="s">
            <line :x1="x(s)" y1="8" :x2="x(s)" y2="120"/>
            <text :x="x(s)" y="137" text-anchor="middle">{{s}}{{s===4?' s':''}}</text>
          </g>
          <polyline v-for="(points,i) in w[signal].traces" :key="i" :points="trace(points)" :class="{model:i===1}"/>
        </svg>
      </figure>
    </div>
    <p>Across 16 seconds of driving, the largest speed errors occur in the last two turns, where the model overpredicts exit speed by 3.36 and 3.28 m/s.</p>
    <small>John C. Kegelman and J. Christian Gerdes, <a href="https://purl.stanford.edu/yf219gg2055">Revs Vehicle Dynamics Database</a>, Stanford Digital Repository, <a href="https://opendatacommons.org/licenses/by/1-0/">ODC-By 1.0</a>. Plot spacing is 20 ms. Errors use 1 ms samples.</small>
  </article>
</template>
<style scoped>
article{--measured:var(--vp-c-text-1);--mbd:var(--bob-amber);font-size:14px;line-height:1.6}
header,.legend,figcaption,.toggle{display:flex;align-items:center;flex-wrap:wrap}
header,figcaption{justify-content:space-between;gap:8px}
h2{border:0;padding:0;margin:0;font-size:21px;font-weight:550;letter-spacing:-.01em}
h2 span,small,figcaption span{color:var(--vp-c-text-2);font-weight:400}
p{color:var(--bob-body);margin:8px 0 0;max-width:1050px;font-size:14px}
button{border:1px solid #445669;color:var(--bob-body);padding:4px 15px}
button[aria-pressed=true]{background:var(--bob-selected);color:var(--vp-c-text-1)}
button:hover,button:focus-visible{outline:1px solid var(--bob-link)}
.legend{gap:6px 22px;margin:18px 0 9px}
.legend span:before{content:'';display:inline-block;width:22px;border-top:2px solid var(--measured);vertical-align:middle;margin-right:7px}
.legend span+span:before{border-color:var(--mbd);border-top-style:dashed}
strong{margin-left:auto;font-weight:500}
.plots{display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
figure{margin:0;border-top:1px solid var(--bob-rule);min-width:0;padding-top:8px}
figcaption{font-size:13px;font-variant-numeric:tabular-nums}
svg{width:100%;display:block}
line{stroke:var(--bob-rule)}.zero{stroke:#526578}
text{fill:var(--vp-c-text-2);font-size:12px}
polyline{fill:none;stroke:var(--measured);stroke-width:1.8;stroke-linejoin:round}
.model{stroke:var(--mbd);stroke-dasharray:5 3;stroke-width:2}
a{color:var(--bob-link)}small{display:block;margin:7px 0;font-size:12px}
@media(max-width:980px){.plots{grid-template-columns:repeat(2,1fr)}}
@media(max-width:540px){.plots{grid-template-columns:1fr;gap:12px}strong{width:100%}}
</style>
