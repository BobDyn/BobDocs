<script setup lang="ts">
import { withBase } from 'vitepress'
import VehicleDrawing from './VehicleDrawing.vue'

const mode = defineModel<number>({required:true})
</script>

<template>
  <div class="formulations">
    <div class="source">BobLib <span>Modelica</span></div>
    <div class="pair">
      <a class="model" aria-label="Full MBD, joint constraints" href="#formulations" aria-haspopup="dialog" @click="mode=0">
        <VehicleDrawing :mode="0" />
        <span>Full MBD<small>Joint constraints</small></span>
      </a>
      <a class="model" aria-label="Lite, reduced chassis coordinates" href="#formulations" aria-haspopup="dialog" @click="mode=1">
        <VehicleDrawing :mode="1" />
        <span>Lite<small>Reduced chassis coordinates</small></span>
      </a>
    </div>
    <a class="dae" :href="withBase('/boblib/#native-dae')" aria-label="Index-reduced differential-algebraic equations for either model">
      <span>Index-reduced DAE</span>
      <em>F(t, x, ẋ, z, u) = 0</em>
    </a>
  </div>
</template>

<style scoped>
.formulations{position:relative;z-index:1;width:88%;background:var(--lib);display:grid;margin-left:4%;justify-items:center;gap:clamp(0.375rem,3cqh,1rem);line-height:1.3}
.source{font-size:1.0625rem;font-weight:550;color:var(--vp-c-text-1)}
.source span,.model small,.dae span{font-size:0.8125rem;color:var(--dim);font-weight:400}
.source span{margin-left:5px}
.pair{position:relative;display:grid;width:100%;gap:clamp(0.375rem,3cqh,1rem)}
.pair:after{content:"";position:absolute;right:0;top:24%;height:52%;width:4%;border:1px solid var(--wire);border-left:0;border-radius:0 4px 4px 0}
.model{display:grid;grid-template-columns:46% 1fr;align-items:center;gap:3%;color:var(--link);text-decoration:none;font-size:1.0625rem;font-weight:550}
.model small{display:block;margin-top:3px;max-width:94%}
.model :is(svg,img){width:100%;height:clamp(54px,22cqh,99px)}
.dae{display:grid;justify-items:center;gap:0.125rem;color:var(--vp-c-text-1);text-decoration:none}
.dae em{font:italic 1.25rem/1.25 Georgia,serif}
.model:hover>span,.dae:hover em{text-decoration:underline;text-underline-offset:4px}
.model:hover small{color:var(--vp-c-text-1)}
@container (max-width:298px) {
  .formulations{width:91%}
  .source,.model{font-size:15px}
  .model small,.source span,.dae span{font-size:12px}
  .model{grid-template-columns:39% 1fr;gap:4%}
  .model small{max-width:92%}
  .dae em{font-size:18px}
}
@container (max-height:284px){
  .formulations,.pair{gap:5px}
  .model :is(svg,img){height:21cqh}
  .dae em{font-size:16px}
  .model small{margin:0}
}
@container (max-width:204px){
  .source,.model{font-size:13px}
  .model small,.source span,.dae span{font-size:11px}
  .dae em{font-size:15px}
}
@media(max-width:740px) and (min-height:541px), (max-width:549px) {
  .formulations{width:96%;margin:auto;gap:3cqh}
  .pair{grid-template-columns:repeat(2,1fr);gap:6px}
  .pair:after{display:none}
  .model{grid-template-columns:45% 1fr;gap:4%;font-size:14px}
  .model small{font-size:11px;max-width:106px}
  .model :is(svg,img){height:42cqh}
  .source{font-size:15px}
  .source span,.dae span{font-size:12px}
  .dae{display:flex;align-items:center;gap:12px}
}
@container (min-width:298px) and (min-height:285px) {
  .model small{max-width:94%;font-size:.8125rem}
  .model :is(svg,img){height:clamp(4.25rem,19cqh,7rem)}
}
</style>
