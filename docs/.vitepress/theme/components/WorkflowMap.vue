<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import { changes } from './changelog'
import VehicleArchitecture from './VehicleArchitecture.vue'

const MeasuredResponse = defineAsyncComponent(() => import('./MeasuredResponse.vue'))
const titles = {
  formulations: 'Full MBD and Lite',
  parameters: 'Vehicle parameters',
  correlation: 'Measured response',
  'sine-steer': 'Sine steer replay',
  changelog: 'Changelog'
}
type Topic = keyof typeof titles
const topic = ref<Topic>('formulations')
const panel = ref<HTMLDialogElement>()
const replay = ref<HTMLVideoElement>()
const model = ref(0)
const models = computed(() => topic.value === 'formulations' || topic.value === 'parameters')
function showModel(index: number) {
  topic.value = index === 2 ? 'parameters' : 'formulations'
  if (index !== 2) model.value = index
  history.replaceState(history.state, '', '#' + topic.value)
  panel.value?.scrollTo(0, 0)
}
function showTopic() {
  const hash = location.hash.slice(1)
  if (!Object.hasOwn(titles, hash)) {
    closeTopic()
    return
  }
  topic.value = hash as Topic
  panel.value?.showModal()
  if (panel.value) panel.value.scrollTop = 0
}
function closeTopic() {
  panel.value?.close()
  replay.value?.pause()
  if (location.hash === '#' + topic.value)
    history.replaceState(history.state, '', location.pathname + location.search)
}
onMounted(() => {
  showTopic()
  window.addEventListener('hashchange', showTopic)
})
onUnmounted(() => window.removeEventListener('hashchange', showTopic))
</script>

<template>
  <main class="bob-home">
    <header class="home-intro">
      <h1><img :src="withBase('/bobdyn.png')" alt="" width="94" height="94">BobDyn</h1>
      <p>Open-source vehicle dynamics software</p>
    </header>

    <section class="capabilities" aria-label="BobDyn software">
      <div>
        <h2>BobLib <span>Vehicle modeling</span></h2>
        <p>BobLib is a Modelica library for formulating complete vehicle models.
          It defines the physical equations for each subsystem and connects the subsystems
          through the standard interfaces specified by
          <a href="https://github.com/modelica/VehicleInterfaces">VehicleInterfaces</a>.</p>
        <a class="product-action" :href="withBase('/boblib/#load-and-run')">Load BobLib</a>
      </div>
      <div>
        <h2>BobSim <span>Simulation and analysis</span></h2>
        <p>BobSim is a graphical interface for configuring vehicles, running
          <a :href="withBase('/bobsim/section-reference#analyses')">simulation studies</a>
          and comparing results. The Practice EV development bundle includes compiled
          BobLib models and a Michigan endurance study.</p>
        <a class="product-action" :href="withBase('/bobsim/section-reference#install')">Install BobSim</a>
      </div>
      <div>
        <h2>BobDIL <span>Driver-in-the-loop</span></h2>
        <p>BobDIL is a prototype driver-in-the-loop simulator for Unity.
          A steering wheel and pedals send driver inputs to a
          <a :href="withBase('/boblib/#bobdil-and-driver-inputs')">BobLib vehicle FMU</a>
          as you drive a practice course.</p>
        <a class="product-action" :href="withBase('/bobdil/')">Install BobDIL</a>
      </div>
    </section>

    <nav class="examples" aria-label="Explore vehicle models">
      <a href="#formulations">Full MBD and Lite</a>
      <a href="#parameters">Vehicle parameters</a>
      <a href="#correlation">Measured response</a>
    </nav>
    <dialog ref="panel" :class="{models,assembled:models && (model===0 || topic==='parameters')}" aria-labelledby="topic-name" closedby="any" @close="closeTopic" @cancel.prevent="closeTopic">
      <div class="dialog-heading">
        <div v-if="models" id="topic-name" class="choices" role="group" aria-label="Vehicle models and parameters">
          <button v-for="(label,i) in ['Full MBD','Lite','Parameters']" :key="label" :id="i === 2 ? 'parameters' : undefined" :aria-pressed="(topic==='parameters' ? 2 : model)===i" @click="showModel(i)">{{ label }}</button>
        </div>
        <h2 v-else id="topic-name">{{ titles[topic] }}</h2>
        <button @click="closeTopic">Close</button>
      </div>
      <section id="formulations" v-show="models">
        <VehicleArchitecture :mode="model" :parameters="topic==='parameters'" />
      </section>
      <section id="changelog" v-show="topic==='changelog'">
        <p>Selected changes on main</p>
        <div v-for="c in changes" :key="c.product+c.pr" class="change">
          <time :datetime="c.date">{{c.date}}</time>
          <a :href="'https://github.com/BobDyn/'+c.product+'/pull/'+c.pr">{{c.product}} #{{c.pr}}</a>
          <p>{{c.note}}</p>
        </div>
      </section>
      <section id="correlation" v-show="topic==='correlation'">
        <MeasuredResponse v-if="topic==='correlation'" />
      </section>
      <section id="sine-steer" v-show="topic==='sine-steer'">
        <div class="example">
          <div>
            <p>The driver reverses direction every second. The red cursor links suspension motion to steering input and lateral acceleration.</p>
            <a :href="withBase('/reference/vehicle-dynamics#transient-response')">Gain and phase</a>
            <a :href="withBase('/bobsim/section-reference#sweep-the-steering-angle')">Steering and speed</a>
          </div>
          <figure class="replay">
            <video ref="replay" controls muted playsinline preload="none" width="1456" height="640" aria-label="Sine steer simulation with front and rear suspension motion, lateral acceleration and steering traces">
              <source :src="withBase('/transient_eval.mp4')" type="video/mp4">
              <source :src="withBase('/transient_eval.webm')" type="video/webm">
            </video>
            <figcaption>
              <span>Sine steer replay in BobSim</span>
              <a :href="withBase('/transient_eval_report.pdf')">Transient response report (PDF)</a>
            </figcaption>
          </figure>
        </div>
      </section>
    </dialog>
  </main>
</template>

<style scoped>
:global(.bob-homepage .VPHome) { margin-bottom: 0 }
.bob-home {
  --line: var(--bob-rule);
  --gap: clamp(12px, 5svh - 24px, 38px);
  max-width: 1100px;
  margin: auto;
  min-height: calc(100svh - var(--vp-nav-height));
  display: grid;
  grid-template-rows: auto auto 1fr;
}
.examples { display:flex; flex-wrap:wrap; justify-content:center; gap:22px; align-items:start; padding-top:28px }
.home-intro { text-align:center; padding:var(--gap) 0; }
.home-intro h1 {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  font-size:clamp(40px,6svh,62px);
  font-weight:550;
  line-height:1.1;
  letter-spacing:-.04em;
}
.home-intro img { width:clamp(54px,8svh,90px); height:auto }
.home-intro p { margin:2px 0 0; color:var(--vp-c-text-1); font-size:clamp(18px,2.5svh,24px); line-height:1.35 }
.capabilities {
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:clamp(20px,3vw,46px);
  border-block:1px solid var(--line);
  padding:var(--gap) 0;
}
.capabilities > div { display:grid; grid-template-rows:auto 1fr auto; justify-items:start }
.capabilities h2, .dialog-heading h2 {
  font-size:21px;
  font-weight:550;
  margin:0 0 8px;
  padding:0;
  line-height:1.3;
  border:none;
}
.capabilities h2 span { margin-left:6px; font-size:14px; font-weight:400; color:var(--vp-c-text-2) }
.capabilities p,.example p { margin:0; font-size:16px; color:var(--bob-body); line-height:1.55 }
.bob-home a:hover {color:var(--vp-c-brand-1)}
.bob-home a {text-underline-offset:3px; text-decoration-color:var(--bob-rule)}
.bob-home :is(button,a):focus-visible{outline:2px solid var(--vp-c-brand-1);outline-offset:3px}
.product-action {
  margin-top:16px;
  line-height:24px;
  padding:7px 14px;
  border:1px solid #55718f;
  border-radius:4px;
  color:var(--bob-link);
  font-size:15px;
  font-weight:500;
  text-decoration:none;
}
.capabilities .product-action:is(:hover,:focus-visible){background:var(--bob-link);color:var(--vp-c-bg);text-decoration:none}
@media (max-height:900px), (max-width:1100px) {
  .capabilities {gap:24px}
  .capabilities p{font-size:15px;line-height:1.46}
  .product-action{margin-top:10px;padding:5px 13px}
}
@media (max-height:775px), (max-width:1000px) {
  .bob-home {--gap:clamp(8px,4svh - 18px,18px)}
  .capabilities {gap:18px}
  .capabilities h2 {font-size:19px;margin-bottom:5px}
  .capabilities h2 span {font-size:13px;margin-left:3px}
  .capabilities p {font-size:14px;line-height:1.43}
  .product-action{font-size:14px;padding:4px 12px}
}
@media (max-width:900px) {
  .capabilities h2 span {display:block;margin:2px 0 0}
}
@media (max-width:740px), (max-height:665px), (max-width:960px) and (max-height:740px), (max-width:1090px) and (max-height:700px) {
  .capabilities p {display:none}
  .capabilities > div {display:flex;flex-direction:column;align-items:center;text-align:center;justify-content:space-between}
  .capabilities h2 span {display:block;margin:3px 0 0}
  .product-action {margin-top:6px}
}
@media (max-width:740px) {
  .bob-home {--gap:clamp(8px,2svh - 4px,18px)}
  .home-intro h1 {font-size:34px}
  .home-intro img {width:46px}
  .home-intro p {font-size:clamp(13px,3.95vw,18px)}
  .capabilities {gap:6px}
  .capabilities h2 {font-size:clamp(15px,4vw,18px);letter-spacing:0}
  .capabilities h2 span {font-size:clamp(11px,2.8vw,13px);text-wrap:balance}
  .product-action {font-size:clamp(11px,3vw,14px);padding:2px 4px;margin-top:2px;white-space:nowrap}
}
dialog {margin:auto;width:min(1050px,94vw);max-height:85svh;padding:0 clamp(14px,3vw,32px) 20px;background:var(--bob-dialog);color:inherit;border:1px solid #496782;overscroll-behavior:contain}
dialog.models{width:min(792px,94vw);max-height:94svh;border-radius:12px;padding:0 clamp(18px,3vw,28px) 24px}
dialog.assembled{width:min(1110px,96vw)}
.models .dialog-heading{padding:0}
.choices{display:flex;gap:24px}
.choices button{font-size:16px;color:var(--vp-c-text-2);padding:17px 0 14px;border-bottom:2px solid transparent;font-weight:500}
.choices button[aria-pressed=true]{border-color:var(--bob-link);color:var(--vp-c-text-1)}
.choices button:hover{color:var(--vp-c-text-1)}
@media(max-width:450px){
  dialog.models{padding-inline:12px}
  .choices{gap:clamp(8px,3.2vw,14px)}
  .choices button,.models .dialog-heading>button{font-size:13px}
}
dialog::backdrop{background:#000a}
.dialog-heading {display:flex;align-items:center;justify-content:space-between;position:sticky;z-index:1;top:0;padding:16px 0;background:var(--bob-dialog);border-bottom:1px solid var(--bob-rule);margin-bottom:16px}
.dialog-heading h2{margin:0}
.dialog-heading button{color:var(--vp-c-brand-1)}
#changelog p,time{color:var(--vp-c-text-2);font-size:14px}
.change{display:grid;grid-template-columns:110px 110px 1fr;column-gap:14px;padding:11px 0;border-top:1px solid var(--bob-rule);font-size:14px;line-height:1.5}
.change p{color:var(--bob-body);margin:0;font:inherit}
.change a{color:var(--bob-link);text-decoration:none}
.change a:hover{text-decoration:underline}
@media(max-width:740px){.change{grid-template-columns:100px 1fr;row-gap:4px}.change p{grid-column:1/-1}}
.example {
  scroll-margin-top: 80px;
  display: grid;
  grid-template-columns: 2fr 3fr;
  align-items: center;
  gap: 6%;
  width:100%;
}
.example > div a { display: inline-block; margin: 12px 20px 0 0; }
.replay { margin: 0; min-width: 0; }
.replay video::-webkit-media-controls { filter:hue-rotate(180deg) invert(1); }
.replay video { filter:invert(1) hue-rotate(180deg) contrast(.88); width: 100%; height: auto; display: block; }
.replay figcaption { display: flex; flex-wrap: wrap; gap: 6px 22px; margin-top: 10px; justify-content: space-between; font-size: 14px; color: var(--vp-c-text-2); }
@media (max-width:800px){.example{grid-template-columns:1fr;gap:14px}}
@media (max-width:740px) and (max-height:620px){
  .home-intro p,.capabilities h2 span{display:none}
  .capabilities h2{margin:0}
  .capabilities .product-action{margin-top:4px}
}
@media (max-width:740px) and (max-height:655px) {
  .home-intro img{width:38px}
  .home-intro h1{font-size:29px}
}
/* Short landscape screens */
@media(min-width:550px) and (max-height:540px) {
  .bob-home {--gap:5px}
  .examples { display:flex; flex-wrap:wrap; justify-content:center; gap:22px; align-items:start; padding-top:28px }
.home-intro {display:flex;align-items:center;justify-content:center;gap:16px}
  .home-intro img {width:34px}
  .home-intro h1 {font-size:25px}
  .home-intro p {display:block;font-size:14px}
  .capabilities {gap:5px}
  .capabilities h2 {font-size:15px;margin-bottom:1px}
  .capabilities h2 span {display:none}
  .capabilities .product-action {margin-top:2px;font-size:12px;line-height:1.4;padding:3px 6px}
}
@media(min-width:550px) and (max-height:420px){
  .capabilities h2{display:none}
  .capabilities .product-action{margin-top:0}
}
@media(min-width:550px) and (max-height:360px){
  .home-intro{display:none}
  .bob-home{grid-template-rows:auto 1fr}
}
</style>
