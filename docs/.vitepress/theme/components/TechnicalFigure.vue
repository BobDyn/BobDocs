<script setup lang="ts">
import { withBase } from 'vitepress'

defineProps<{
  src: string
  alt: string
  caption: string
  width: number
  height: number
}>()
</script>

<template>
  <figure class="technical-figure">
    <a :href="withBase(src)" target="_blank" rel="noreferrer" :aria-label="`Open full-size figure in a new tab: ${alt}`">
      <img :src="withBase(src)" :alt="alt" :width="width" :height="height" loading="lazy">
    </a>
    <figcaption>{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.technical-figure { margin: 30px 0; }
.technical-figure a { display: block; cursor: zoom-in; }
.technical-figure img { width: 100%; height: auto; background: #131922; }
figcaption { margin-top: 10px; color: var(--vp-c-text-2); font-size: 14px; line-height: 1.6; }
figcaption::before { counter-increment: figure; content: 'Figure ' counter(figure) '. '; color: var(--vp-c-text-1); font-weight: 550; }
</style>
