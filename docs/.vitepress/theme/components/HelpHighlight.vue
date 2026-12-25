<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

let observer: MutationObserver | undefined
let active: HTMLElement | null = null
let paragraph: Element | null = null
let pending = 0

function highlight() {
  let id: string
  try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { id = '' }
  const element = id ? document.getElementById(id) : null
  const target = element?.closest('.vp-doc') &&
    element.matches('.metric-anchor, h2, h3, h4') ? element : null
  if (target === active) return
  active?.classList.remove('help-heading-target')
  paragraph?.classList.remove('help-paragraph-target')
  active = target
  paragraph = null
  if (!target) return
  if (!target.classList.contains('metric-anchor')) target.classList.add('help-heading-target')
  if (target.nextElementSibling?.matches('p')) {
    paragraph = target.nextElementSibling
    paragraph.classList.add('help-paragraph-target')
  }
  target.scrollIntoView({ block: 'start', behavior: 'auto' })
}

function schedule() {
  cancelAnimationFrame(pending)
  pending = requestAnimationFrame(highlight)
}

onMounted(() => {
  // VitePress can insert the destination after the browser first reads the hash.
  // Observe content changes only, so highlighting itself does not retrigger us.
  observer = new MutationObserver(schedule)
  observer.observe(document.body, { childList: true, subtree: true })
  window.addEventListener('hashchange', schedule)
  window.addEventListener('popstate', schedule)
  document.addEventListener('click', schedule)
  schedule()
})
onUnmounted(() => {
  observer?.disconnect()
  cancelAnimationFrame(pending)
  window.removeEventListener('hashchange', schedule)
  window.removeEventListener('popstate', schedule)
  document.removeEventListener('click', schedule)
})
</script>

<template><span hidden aria-hidden="true"></span></template>
