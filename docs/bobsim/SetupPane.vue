<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const images = {
  Architecture: { light: '/images/bobsim/architecture-light.png', dark: '/images/bobsim/architecture.png' },
  Geometry: { light: '/images/bobsim/geometry-light.png', dark: '/images/bobsim/geometry.png' },
  Mass: { light: '/images/bobsim/mass-light.png', dark: '/images/bobsim/mass.png' },
  Suspension: { light: '/images/bobsim/suspension-light.png', dark: '/images/bobsim/suspension.png' },
  Tires: { light: '/images/bobsim/tires-light.png', dark: '/images/bobsim/tires.png' },
  Aero: { light: '/images/bobsim/aero-light.png', dark: '/images/bobsim/aero.png' },
  Powertrain: { light: '/images/bobsim/powertrain-light.png', dark: '/images/bobsim/powertrain.png' },
} as const
const props = defineProps<{ name: keyof typeof images, alt: string }>()
const { isDark } = useData()
const src = computed(() => withBase(images[props.name][isDark.value ? 'dark' : 'light']))
const zoom = ref<HTMLDialogElement>()
</script>

<template>
  <div class="setup-pane">
    <div><slot /></div>
    <a :href="src" :aria-label="'Enlarge the ' + name + ' pane'" @click.prevent="zoom?.showModal()">
      <img :src="src" :alt="alt" width="1318" :height="name === 'Architecture' ? 631 : 580" loading="lazy">
    </a>
    <dialog ref="zoom" :aria-label="name + ' pane'" closedby="any">
      <header><strong>{{ name === 'Architecture' ? name : 'Setup / ' + name }}</strong><button type="button" @click="zoom?.close()">Close</button></header>
      <div class="capture"><img :src="src" :alt="alt" width="1318" :height="name === 'Architecture' ? 631 : 580" loading="lazy"></div>
    </dialog>
  </div>
</template>

<style scoped>
.setup-pane {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 34%;
  align-items: center;
  gap: 22px;
  padding: 20px 0;
  border-top: 1px solid var(--vp-c-divider);
}
.setup-pane :deep(h3) { margin: 0 0 8px; }
.setup-pane :deep(p) { margin: 0; font-size: 15px; }
.setup-pane :deep(p + p) { margin-top: 9px; }
.setup-pane > a { cursor: zoom-in; border: 1px solid var(--bob-rule); border-radius: 4px; overflow: hidden; }
.setup-pane > a:hover { border-color: var(--vp-c-brand-1); }
.setup-pane img { display: block; width: 100%; height: auto; }
dialog {
  margin: auto;
  padding: 0;
  width: min(96vw, 1340px);
  max-width: 96vw;
  max-height: 94svh;
  border: 1px solid var(--bob-rule);
  border-radius: 7px;
  background: var(--bob-dialog);
  color: var(--vp-c-text-1);
}
dialog::backdrop { background: #020509c9; }
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--vp-c-default-soft);
  padding: 6px 16px;
  font-size: 14px;
}
button { padding: 5px 2px; color: var(--bob-link); }
.capture { overflow: auto; max-height: calc(94svh - 55px); }
.capture img { min-width: min(960px, 135svh); max-width: none; }
@media (max-width: 680px) {
  .setup-pane { grid-template-columns: 1fr; gap: 12px; }
}
</style>
