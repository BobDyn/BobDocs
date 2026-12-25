<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { withBase } from 'vitepress'
import Formulations from './Formulations.vue'
import baseline from './ggv-sweep.json'
const network = ref<HTMLElement>()
function onEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && event.target instanceof Node && network.value?.contains(event.target)) reset()
}
onMounted(() => window.addEventListener('keydown', onEscape))
onUnmounted(() => window.removeEventListener('keydown', onEscape))
const mode = defineModel<number>('mode', {required:true})
const sim='/bobsim/section-reference'
const cases=[
  {name:'Suspension', title:'Camber, toe and roll stiffness',via:0,
   text:'Axle sweeps give camber and toe through travel. Four Post measures roll stiffness.',
   op:'KnCSteerable, KnCLocked',link:sim+'#kinematics-and-four-post'},
  {name:'Maneuvers',title:'Steering response',via:0,
   text:'Yaw rate and lateral acceleration follow a prescribed steering input.',
   op:'',link:sim+'#vehicle-response'},
  {name:'Yaw moment',title:'Yaw moment diagram',via:1,
   text:'At fixed speed, steering and sideslip, the Lite equations give the yaw moment from the torque required to hold the turn.',
   op:'resources/bridge.so',link:sim+'#yaw-moment-diagram'},
  {name:'GGV envelope',title:'Acceleration limits',via:1,
   text:'BobSim uses the Lite driving FMU’s equation library to find acceleration, braking and cornering limits at each speed.',
   op:'resources/bridge.so',link:sim+'#ggv'},
  {name:'Lap time',title:'Quasi-steady lap',via:1,
   text:'Track boundaries, vehicle width and clearance constrain the racing line. The GGV limits acceleration and braking along it.',
   op:'',link:sim+'#qss-lap'},
  {name:'Driving',title:'Driver in the loop',via:3,
   text:'FMI 2.0 Co-Simulation carries steering and pedal inputs, vehicle motion, tire loads and handwheel torque.',
   op:'fmi2DoStep',link:'/boblib/#driving-comparison'}
]
const channels = [
  { name:'Native build', link:'/boblib/#native-binary-and-fmu' },
  { name:'Equation API', link:'/api/equations#vehicle-exports' },
  { name:'Racing line', link:sim+'#track-and-racing-line' },
  { name:'FMU archive', link:'/boblib/#exports' }
]
const builds = [
  { channel:0,
    path:'equations/_build/bridge.so',
    text:'A native executable integrates the model. The development export can also include a residual library.' },
  { channel:3,
    path:'resources/equations/_build/bridge.so',
    text:'Standard FMUs support FMI 2.0 Model Exchange and Co-Simulation. This library path belongs to the development export.' }
]
const active=ref<number|null>(null)
const inspected=ref<number|null>(null)
const item=computed(()=>active.value===null?null:cases[active.value])
const runtime=computed(()=>builds.find(b=>b.channel===inspected.value))
const apiSelected=computed(()=>inspected.value===1)
const nativeAPI=computed(()=>apiSelected.value || inspected.value===0)
const fmuAPI=computed(()=>apiSelected.value || item.value?.via===1 || inspected.value===3)
const nativeModel=computed(()=>nativeAPI.value || item.value?.via===0)
const fmuModel=computed(()=>fmuAPI.value || item.value?.via===3)
const rows = [40,108,176,244,312,380]
const branch = (i:number) => {
  if(i===4) return 'M474 244 C474 271 441 270 441 291 Q441 312 474 312'
  const y = [74,74,210,210,312,380][i]
  return 'M399 '+y+' C445 '+y+' 413 '+rows[i]+' 474 '+rows[i]
}
const slices=baseline[0].curves.map(({points},i)=>{
  const project=([ay,drive,brake]:number[],b=false)=>{
    const ax=b?brake:drive
    return (39+12*ay+6*ax).toFixed(1)+','+(35-3.3*i+2.9*ay-4*ax).toFixed(1)
  }
  return 'M'+points.map(p=>project(p)).concat([...points].reverse().map(p=>project(p,true))).join('L')+'Z'
})
function inspect(channel:number) {
  active.value = null
  inspected.value = inspected.value===channel ? null : channel
}
function reset() {
  active.value = null
  inspected.value = null
}
function select(i:number) {
  inspected.value = null
  active.value = active.value===i ? null : i
}
const top = (y:number) => (100*y/420)+'%'
</script>

<template>
  <section class="network" aria-label="BobLib vehicle models, interfaces and studies" ref="network">
    <div class="scene">
      <div class="vehicle" aria-live="polite">
        <Formulations v-if="!item && inspected===null" v-model="mode" />
        <div v-else-if="apiSelected" class="study">
          <span class="app">Development export</span>
          <button @click="reset" aria-label="Return to vehicle diagram">×</button>
          <a :href="withBase(channels[1].link)">Equation API</a>
          <p>The development tools can add a residual library to either export. The Lite driving FMU includes its own library.</p>
          <code>--equations</code>
        </div>
        <div v-else-if="runtime" class="study">
          <span class="app">BobLib</span>
          <button @click="reset" aria-label="Return to vehicle diagram">×</button>
          <a :href="withBase(channels[runtime.channel].link)">{{channels[runtime.channel].name}}</a>
          <p>{{runtime.text}}</p>
          <code>{{runtime.path}}</code>
        </div>
        <div v-else-if="item" class="study">
          <span class="app">{{ active===5?'BobDIL':'BobSim' }}</span>
          <button @click="reset" aria-label="Return to vehicle diagram">×</button>
          <a :href="withBase(item.link)">{{item.title}}</a>
          <p>{{ item.text }}</p>
          <i v-if="active===4">T = ∮ ds / v(s)</i>
          <i v-else-if="active===2">M<sub>z</sub> = −M<sub>hold</sub></i>
          <code v-else>{{active===1?(mode?'VehicleSimCompact':'VehicleSim'):item.op}}</code>
        </div>
      </div>
      <div class="links" role="group" aria-label="Vehicle studies and interfaces">
        <svg class="wires" viewBox="0 0 770 420" preserveAspectRatio="none" aria-hidden="true">
          <!-- Product regions follow the workflows, leaving the residual
               interface between the compiled model and its consumers. -->
          <path fill="var(--lib)" stroke="none" d="M0 0H267Q279 0 279 12V408Q279 420 267 420H0Z"/>
          <path stroke="none" fill="var(--sim)" d="M452 0H758Q770 0 770 12V330Q770 342 758 342H297Q285 342 285 330V294Q285 282 297 282H428Q440 282 440 270V12Q440 0 452 0Z"/>
          <path stroke="none" fill="var(--dil)" d="M452 352H758Q770 352 770 364V408Q770 420 758 420H452Q440 420 440 408V364Q440 352 452 352Z"/>
          <!-- Both builds take a model from the left. The dashed input adds
               equation access at build time. Only that library returns residuals. -->
          <path class="input native" d="M0 210 C50 210 17 74 94 74" :class="{on:nativeModel}"/>
          <path class="input fmu" d="M0 210 C50 210 17 380 94 380" :class="{on:fmuModel}"/>
          <path class="feed native" d="M174 186V109" :class="{on:nativeAPI}"/>
          <path class="feed fmu" d="M174 234V345" :class="{on:fmuAPI}"/>
          <path class="arrow" d="M168.5 112L174 101L179.5 112Z" :class="{lit:nativeAPI}"/>
          <path class="arrow" d="M168.5 342L174 353L179.5 342Z" :class="{lit:fmuAPI}"/>
          <path d="M255 74H399" :class="{on:item?.via===0}"/>
          <path d="M255 380H399" :class="{on:item?.via===3}"/>
          <path class="residual-wire native" d="M232 101 C232 163 350 121 350 180" :class="{on:nativeAPI}"/>
          <path class="residual-wire fmu" d="M232 353 C232 246 350 295 350 240" :class="{on:fmuAPI}"/>
          <path class="arrow" d="M344.5 178L350 189L355.5 178Z" :class="{lit:nativeAPI}"/>
          <path class="arrow" d="M344.5 242L350 231L355.5 242Z" :class="{lit:fmuAPI}"/>
          <path class="residual-wire" d="M350 210H399" :class="{on:nativeAPI||fmuAPI}"/>
          <path v-for="(y,i) in rows" :key="y" :d="branch(i)" :class="{on:active===i||i===3&&active===4}"/>
          <path class="track-wire" d="M323 312H474" :class="{joined:active===4}"/>
        </svg>
        <button v-for="build in builds" :key="build.channel" class="channel export" :aria-label="channels[build.channel].name"
                :class="{fmu:build.channel===3,on:build.channel===3?fmuModel:nativeModel}"
                :style="{top:top(build.channel===3?380:74)}"
                :aria-pressed="inspected===build.channel" @click="inspect(build.channel)">
          <strong class="wide">{{channels[build.channel].name}}</strong>
          <strong class="short">{{build.channel===0?'Native':'FMU'}}</strong>
        </button>
        <button class="api" aria-describedby="equation-flow" :class="{on:nativeAPI||fmuAPI}" @click="inspect(1)" :aria-pressed="apiSelected">
          <strong>Equation API</strong>
        </button>
        <span id="equation-flow" class="sr-only">The Equation API can be added to the native build or FMU archive. The chosen export’s model library evaluates the residuals.</span>
        <a class="channel residual" :class="{on:nativeAPI||fmuAPI}" :href="withBase('/api/equations#what-the-solver-receives')">
          <strong>Residuals</strong>
        </a>
        <a class="channel track" :class="{on:active===4}" :href="withBase(channels[2].link)">
          <svg viewBox="0 0 72 48" aria-hidden="true" class="corridor">
            <g fill="none" stroke="currentColor" stroke-linecap="round">
              <path d="M3 29C15 29 13 5 32 5S52 18 71 18 M3 43C29 43 22 19 34 19S51 31 71 31" opacity=".78" stroke-width="1.3"/>
              <path d="M3 36L3 29M3 36L3 43 M19 11L28 22 M34 5L34 19 M54 14L49 26 M69 18V31" opacity=".32"/>
              <path d="M3 39C16 33 23 14 36 14S52 24 71 24" stroke-width="2"/>
            </g>
          </svg>
          <strong>Racing line</strong>
        </a>
        <button class="use" v-for="(c,i) in cases" :key="c.name" :aria-pressed="active===i" :style="{top:top(rows[i])}" @click="select(i)">
          <span class="point" :class="{via:i===3 && active===4}"></span>
          <svg viewBox="0 0 78 48" aria-hidden="true">
            <g v-if="i===0">
              <g stroke-width="1.45"><path d="M7 12L57 8L61 35L7 31 M7 12L31 20L7 31 M25 32L18 6"/><rect x="53" y="4" width="17" height="39" rx="3" transform="rotate(-8 61 24)"/></g>
              <path d="M20 11l3 2 -5 3 6 2 -4 4 6 1 -5 4 5 2" stroke="var(--bob-amber)"/>
              <path d="M4 40H74M31 2V43" class="axis"/>
            </g>
            <g v-if="i===1">
              <path d="M4 24H75 M7 5V44" class="axis"/>
              <path d="M7 24C18 -1 27 -1 38 24S58 49 70 24"/>
              <path d="M7 24H13C24 4 33 4 44 24S64 44 75 24" stroke="var(--bob-amber)"/>
            </g>
            <g v-if="i===2">
              <path d="M4 24H74 M39 1V47" class="axis"/>
              <g transform="rotate(-23 39 24)">
                <path v-for="j in [-2,-1,0,1,2]" :key="j" :d="'M12 '+(24+2*j)+' Q36 '+(24+11*j)+' 66 '+(24+2*j)"/>
                <path v-for="j in [-2,-1,0,1,2]" :key="j" :d="'M'+(39+j*9)+' '+(11+1.6*j*j)+' L'+(39+j*10)+' '+(37-1.6*j*j)" opacity=".64"/>
              </g>
            </g>
            <g v-if="i===3" stroke-width="1.1">
              <path v-for="(d,k) in slices" :key="k" :d="d" :opacity=".48+.065*k"/>
            </g>
            <g v-if="i===4">
              <path d="M12 31Q6 24 12 14C19 4 25 15 30 16S47 10 57 6Q69 4 67 14L60 34Q57 46 49 40L39 31Q34 27 29 32Q20 43 12 31Z" stroke-width="2"/>
              <path d="M19 11L17 18M48 35L44 40" stroke="var(--bob-amber)" stroke-width="3"/>
            </g>
            <g v-if="i===5" stroke-width="1.7">
              <circle cx="39" cy="24" r="20"/><circle cx="39" cy="24" r="16"/>
              <path d="M23 20L34 21Q39 14 44 21L55 20 M23 25L33 27L36 40 M55 25L45 27L42 40"/>
              <circle cx="39" cy="24" r="3"/><path d="M39 4V8" stroke="var(--bob-amber)" stroke-width="3"/>
            </g>
          </svg>
          <span>{{c.name}}</span>
        </button>
        <a class="owner sim" :href="withBase(sim+'#analyses')">BobSim</a>
        <a class="owner dil" :href="withBase('/bobdil/#drive-a-boblib-vehicle')">BobDIL</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.network{--lib:light-dark(#eef4fb, #131e2c);--sim:light-dark(#e9f6f2, #102623);--dil:light-dark(#fcf2e7, #29221c);--amber:var(--bob-amber);--dim:var(--vp-c-text-2);--link:var(--bob-link);--hot:var(--bob-teal);--wire:light-dark(#58718b, #607991);display:grid;align-items:center;min-height:284px;padding:8px 0 12px}
.scene{display:grid;grid-template-columns:30% 70%;height:100%;max-height:40rem}
@media (min-width:1081px) and (min-height:901px) {
  .network {align-items:start;padding-block:var(--gap)}
}
.vehicle,.links{position:relative}
.vehicle{border-radius:12px 0 0 12px;background:var(--lib);display:grid;grid-template-rows:minmax(0,1fr);align-items:center;container-type:size}
.vehicle::after{content:"";position:absolute;right:0;top:50%;width:50%;border-top:1px solid var(--wire);z-index:0}
.vehicle:has(.study)::after{border-color:var(--hot)}
.study{box-sizing:border-box;position:relative;z-index:1;width:94%;margin-left:4%;background:var(--bob-selected);border:1px solid #527898;border-radius:5px;padding:clamp(10px,5cqw,18px);line-height:1.42;box-shadow:0 6px 18px #0003}
.study>a{display:block;font-size:1.125rem;font-weight:550;margin-top:4px;color:var(--vp-c-text-1)}
.study .app{display:block;font-size:0.8125rem;color:var(--hot)}
.study button{position:absolute;top:4px;right:4px;width:32px;height:32px;font-size:1.375rem;color:var(--vp-c-text-2)}
.study i{font:italic 19px Georgia,serif;color:var(--bob-body)}
.study p{font-size:0.9375rem;color:var(--vp-c-text-1);line-height:1.45;margin:7px 0}
.study code{font-size:0.75rem;white-space:normal;padding:0;background:none;color:var(--vp-c-text-2);overflow-wrap:anywhere}
.study button:focus-visible{outline:2px solid var(--link)}
.wires{position:absolute;inset:0;width:100%;height:100%;stroke:var(--wire);stroke-width:1.2;fill:none}
.wires path{vector-effect:non-scaling-stroke}
.links{container-type:inline-size}
.wires .feed{stroke:var(--bob-teal);stroke-dasharray:4 3}
.wires .arrow{fill:var(--bob-teal);stroke:none}
.wires .residual-wire{stroke:var(--bob-teal)}
.wires .on{stroke:var(--hot);stroke-width:1.8}
.wires .lit{fill:var(--hot)}
.wires .track-wire{stroke:var(--bob-amber);stroke-dasharray:5 4;stroke-width:1.4}
.wires .track-wire.joined{stroke:var(--bob-amber);stroke-width:2}
a{color:var(--link);text-decoration:none}
a:hover,.links button:hover strong{text-decoration:underline;text-underline-offset:4px}
.links #equation-flow{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.channel,.api{position:absolute;top:50%;transform:translateY(-50%);display:grid;place-items:center;line-height:1.25;color:var(--link);white-space:nowrap;text-align:center;gap:0.625rem}
.channel strong,.api strong{font-size:1rem;font-weight:500}
.channel span,.api span{font-size:0.8125rem;color:var(--dim)}
.export{left:12.21%;width:20.91%;height:12.857%;border:1px solid var(--wire);border-radius:5px;background:var(--vp-c-bg)}
.export.on{border-color:var(--hot)}
.export::before{content:"";position:absolute;inset:-6px 0}
.residual,.track{min-height:40px}
.track strong{background:var(--sim)}
.residual strong{background:var(--vp-c-bg)}
.channel strong{padding:3px min(.75cqw,6px)}
.export strong{padding:0}
.api{left:11.1%;width:23%;gap:0.25rem;line-height:1.25;color:var(--bob-teal);min-height:44px}
.api strong{font-size:1.0625rem}
.residual{left:38%;width:15%;color:var(--bob-teal)}
.track{left:42%;width:15%;top:74.286%;color:var(--amber)}
.track .corridor{position:absolute;top:50%;right:100%;width:29%;transform:translateY(-50%)}
.channel.on,.api.on{color:var(--hot)}
.track.on{color:var(--bob-amber)}
.links button:focus-visible{outline:2px solid var(--link);outline-offset:3px}
.short{display:none}
 .links .use{position:absolute;left:61.56%;width:38.44%;display:flex;align-items:center;gap:clamp(0.5rem,1vw,0.875rem);height:16%;transform:translateY(-50%);cursor:pointer;color:var(--vp-c-text-1);font-size:1rem;text-align:left;line-height:1.2}
 .links .use svg{flex-shrink:0;width:27%;max-width:5.25rem;max-height:82%;fill:none;stroke:var(--bob-link);stroke-width:1.3;stroke-linejoin:round;stroke-linecap:round}
 .links .use .axis{stroke:#536a82;stroke-width:1}
.point{box-sizing:content-box;width:8px;height:8px;margin-left:-5px;flex-shrink:0;border:1px solid light-dark(#486782, #96b3ce);background:var(--vp-c-bg);border-radius:50%;box-shadow:0 0 0 4px #7399bc19}
 .links .use:hover, .links .use[aria-pressed=true]{color:var(--hot)}
 .links .use:hover .point, .links .use[aria-pressed=true] .point,.point.via{background:var(--hot);border-color:var(--hot);box-shadow:0 0 0 5px #78dfc928}
 .links .use[aria-pressed=true] svg{stroke:var(--hot)}
 .links .use:focus-visible,a:focus-visible{outline:2px solid var(--link);outline-offset:4px}

.study>a {text-decoration:underline;text-underline-offset:4px;text-decoration-color:#59728a}
.owner{position:absolute;right:1.7%;font-size:0.875rem;font-weight:550;line-height:1.2;transform:translateY(-50%)}
.owner.sim{top:41%;color:var(--bob-teal)}
.owner.dil{top:91%;color:var(--bob-amber)}
@media(min-width:1081px){
  .links .use {width:28.7%;font-size:clamp(14px,1.23vw,1rem)}
  .links .use svg{width:30%}
}
@media(min-width:1081px) and (max-width:1220px){
  .links .use{gap:9px}
  .owner{font-size:13px}
}
@media(max-width:1080px){
  .owner{font-size:12px}
  .channel strong{font-size:14px}
  .links .use{font-size:14px;gap:10px}
}
@media(max-width:900px){
  .links .use{font-size:13px;gap:8px}

  .study p{font-size:14px}
}
@media(max-width:740px){
  .network{min-height:386px;min-width:0}
  .scene{grid-template-columns:100%;grid-template-rows:40% 60%;min-height:366px;max-height:700px}
  .vehicle::after{display:none}
  .links{margin:0}
  .study{width:98%;padding:8px 12px;font-size:13px;margin:auto}
  .study .app{font-size:12px}
  .study button{right:0}
  .study>a{font-size:16px;margin-top:2px}
  .study p{font-size:13px;margin:4px 0}
  .study code{font-size:11px}
}
@media(max-width:620px){

  .channel strong{font-size:clamp(11px,3.15vw,14px)}
  .links .use{font-size:clamp(11px,3.15vw,14px);gap:6px}
  .links .use svg{width:23%}
}
@media(max-width:375px){
  .links .use{font-size:11px;gap:5px}
  .links .use svg{width:18%}
}
@media(max-width:740px) and (max-height:715px){
  .scene {grid-template-rows:36% 64%}
  .network {padding:4px 0 8px;min-height:356px}
  .scene {min-height:344px}
  .study p{margin:1px 0;font-size:12px;line-height:1.3}
  .study>a{font-size:14px;margin:1px 0}
  .study .app,.study code{font-size:11px}
  .study{line-height:1.25}
  .channel {gap:7px}
  .channel strong{font-size:11px}
}
/* Short landscape screens */
@media(min-width:550px) and (max-height:540px) {
  .network {min-height:202px;padding:4px 0}
  .scene {grid-template-columns:30% 70%;grid-template-rows:1fr;min-height:194px}
  .vehicle::after{display:block}
  .links {margin:0}
  .links .use{gap:6px;font-size:12px}
  .links .use svg{width:23%}
  .channel{gap:6px}
  .api{gap:0;min-height:30px}
  .channel strong{font-size:11px}
  .study {width:96%;padding-right:8px;line-height:1.25}
  .study>a {font-size:14px;margin-top:2px}
  .study p {font-size:12px;line-height:1.3;margin:4px 0}
  .study .app,.study code {font-size:10px}
  .study .app{padding-right:20px}
}

@container (max-width:690px){
  .channel strong,.api strong{font-size:14px}
}
@container (max-width:575px){
  .channel strong,.api strong{font-size:12px}
  .links .use{font-size:12px;gap:7px}
}
@container (max-width:480px){
  .channel .wide{display:none}
  .channel .short{display:inline}
  .links .use{font-size:11px;gap:6px}
  .channel strong,.api strong{font-size:11px}
  .api{left:10.1%;width:25%}
  .residual,.track{left:35%;width:22%}
  .track .corridor{display:none}
}
@container (max-width:365px){
  .channel strong,.api strong{font-size:10px}
  .links .use{font-size:11px;gap:5px}
  .links .use svg{width:20%}
}
@container (max-width:305px){
  .channel strong,.api strong{font-size:9px}
  .links .use svg{width:17%}
  .links .use{gap:4px}
}

@container (max-width:690px){
  .links .use{width:28.5%;gap:1.2cqw;font-size:clamp(11px,2cqw,13px)}
  .links .use svg{width:25%}
  .owner{font-size:clamp(10px,1.75cqw,12px);right:1%}
}
@container (max-width:545px){
  .links .use{width:35%;gap:1.4cqw}
  .links .use svg{width:22%}
  .owner{font-size:9px;line-height:1;right:1.6%}
  .owner.sim{top:1%;transform:none}
  .owner.dil{top:99%;transform:translateY(-100%)}
}
@container (max-width:350px) {
  .links .use{gap:4px;font-size:10px}
  .links .use svg{width:18%}
  .owner{font-size:9px}
}
@container (max-width:265px) {
  .study{padding:9px;line-height:1.3}
  .study p{font-size:13px;line-height:1.4}
  .study>a{font-size:16px}
  .study code{font-size:11px}
}
@container (max-height:250px) {
  .study{padding:5px 8px;line-height:1.2}
  .study>a{font-size:14px;margin-top:1px}
  .study .app,.study code{font-size:10px}
  .study button{top:0;right:0;width:26px;height:26px}
  .study p{font-size:12px;line-height:1.3;margin:3px 0}
}
@container (max-width:205px) {
  .study{padding:6px;line-height:1.15}
  .study>a{font-size:13px;line-height:1.16;margin-top:3px}
  .study .app,.study code{font-size:10px}
  .study p{font-size:12px;line-height:1.25;margin:3px 0}
  .study i{font-size:15px}
  .study button{top:0;right:0;width:24px;height:24px}
}
@media(max-width:740px) and (min-height:541px), (max-width:549px) {
  .vehicle{border-radius:10px 10px 10px 0}
  .links{border-bottom-left-radius:9px;clip-path:inset(-2px -2px 0 0 round 0 0 0 9px)}
}
</style>
