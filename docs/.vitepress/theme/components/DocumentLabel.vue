<script setup lang="ts">
import { useData, withBase } from 'vitepress'

const { frontmatter } = useData()
</script>

<template>
  <nav v-if="frontmatter.section" class="document-label" aria-label="Breadcrumb">
    <a :href="withBase('/')">BobDyn</a>
    <span aria-hidden="true">/</span>
    {{ frontmatter.section }}
  </nav>
</template>
